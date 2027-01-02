using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Runtime.Versioning;
using System.Text;
using System.Text.RegularExpressions;

namespace Gmmk3HeStudio;

[SupportedOSPlatform("windows")]
public static partial class GhostControllerFix
{
    private static Guid GuidDevClassHid = new("745a17a0-74d3-11d0-b6fe-00a0c90f57da");
    private const uint DIGCF_PRESENT = 0x00000002;
    private const uint SPDRP_HARDWAREID = 0x00000001;
    private const uint DN_HAS_PROBLEM = 0x00000400;
    private const uint CM_PROB_DISABLED = 22;
    private const int ErrorCancelled = 1223;

    [GeneratedRegex(@"^HID\\VID_[0-9A-F]{4}&PID_[0-9A-F]{4}&[A-Z0-9&_\\\-]+$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex SafeHidInstanceIdRegex();

    [StructLayout(LayoutKind.Sequential)]
    private struct SP_DEVINFO_DATA
    {
        public int cbSize;
        public Guid ClassGuid;
        public uint DevInst;
        public IntPtr Reserved;
    }

    [DllImport("setupapi.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr SetupDiGetClassDevs(ref Guid classGuid, IntPtr enumerator, IntPtr hwndParent, uint flags);

    [DllImport("setupapi.dll", SetLastError = true)]
    private static extern bool SetupDiEnumDeviceInfo(IntPtr deviceInfoSet, uint memberIndex, ref SP_DEVINFO_DATA deviceInfoData);

    [DllImport("setupapi.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool SetupDiGetDeviceInstanceId(IntPtr deviceInfoSet, ref SP_DEVINFO_DATA deviceInfoData, StringBuilder? deviceInstanceId, int deviceInstanceIdSize, out int requiredSize);

    [DllImport("setupapi.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool SetupDiGetDeviceRegistryProperty(IntPtr deviceInfoSet, ref SP_DEVINFO_DATA deviceInfoData, uint property, out uint propertyRegDataType, byte[]? propertyBuffer, int propertyBufferSize, out int requiredSize);

    [DllImport("setupapi.dll", SetLastError = true)]
    private static extern bool SetupDiDestroyDeviceInfoList(IntPtr deviceInfoSet);

    [DllImport("cfgmgr32.dll")]
    private static extern uint CM_Get_DevNode_Status(out uint pulStatus, out uint pulProblemNumber, uint dnDevInst, uint ulFlags);

    public static GhostControllerStatusDto GetStatus()
    {
        var devices = EnumerateGhostControllers();
        if (devices.Count == 0)
        {
            return new GhostControllerStatusDto
            {
                Success = true,
                Found = false,
                Disabled = false,
                Devices = devices,
                Message = "No connected GMMK 3 HE virtual game controller detected."
            };
        }

        bool allDisabled = devices.All(d => d.Disabled);
        return new GhostControllerStatusDto
        {
            Success = true,
            Found = true,
            Disabled = allDisabled,
            Devices = devices,
            Message = allDisabled
                ? $"Disabled ({devices.Count} virtual gamepad interface{(devices.Count == 1 ? "" : "s")})."
                : $"Active ({devices.Count} virtual gamepad interface{(devices.Count == 1 ? "" : "s")} enabled)."
        };
    }

    public static GhostControllerStatusDto SetEnabled(bool enable, EventBus? bus = null)
    {
        var devices = EnumerateGhostControllers();
        if (devices.Count == 0)
        {
            return new GhostControllerStatusDto
            {
                Success = false,
                Found = false,
                Disabled = false,
                Devices = devices,
                Message = "No connected GMMK 3 HE virtual game controller found."
            };
        }

        var targets = devices
            .Where(d => enable ? d.Disabled : !d.Disabled)
            .Select(d => d.InstanceId)
            .Where(id => SafeHidInstanceIdRegex().IsMatch(id))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (targets.Count == 0)
        {
            var cur = GetStatus();
            cur.Message = enable ? "Virtual game controller is already enabled." : "Virtual game controller is already disabled.";
            return cur;
        }

        string verbArg = enable ? "/enable-device" : "/disable-device";
        string pnputilPath = Path.Combine(Environment.SystemDirectory, "pnputil.exe");

        foreach (string id in targets)
        {
            try
            {
                using var proc = Process.Start(new ProcessStartInfo
                {
                    FileName = pnputilPath,
                    Arguments = $"{verbArg} \"{id}\"",
                    UseShellExecute = true,
                    Verb = "runas",
                    WindowStyle = ProcessWindowStyle.Hidden
                });
                if (proc is null)
                {
                    return FailureWithCurrentStatus("Could not launch pnputil.exe.");
                }
                if (!proc.WaitForExit(15000))
                {
                    return FailureWithCurrentStatus("Timed out waiting for pnputil.exe.");
                }
                if (proc.ExitCode != 0 && proc.ExitCode != 3010)
                {
                    return FailureWithCurrentStatus($"pnputil exited with code {proc.ExitCode}.");
                }
                bus?.Log($"Ghost game controller {(enable ? "enabled" : "disabled")}: {id}");
            }
            catch (Win32Exception ex) when (ex.NativeErrorCode == ErrorCancelled)
            {
                return FailureWithCurrentStatus("UAC elevation was cancelled.");
            }
            catch (Exception ex)
            {
                return FailureWithCurrentStatus($"Failed to toggle virtual game controller: {ex.Message}");
            }
        }

        var updated = GetStatus();
        updated.Message = enable
            ? "Enabled GMMK 3 HE virtual game controller."
            : "Disabled GMMK 3 HE virtual game controller. Real gamepads and joysticks will no longer conflict.";
        return updated;
    }

    private static GhostControllerStatusDto FailureWithCurrentStatus(string message)
    {
        var cur = GetStatus();
        cur.Success = false;
        cur.Message = message;
        return cur;
    }

    private static List<GhostControllerDeviceDto> EnumerateGhostControllers()
    {
        var results = new List<GhostControllerDeviceDto>();
        Guid hidClass = GuidDevClassHid;
        IntPtr set = SetupDiGetClassDevs(ref hidClass, IntPtr.Zero, IntPtr.Zero, DIGCF_PRESENT);
        if (set == IntPtr.Zero || set == (IntPtr)(-1)) return results;

        try
        {
            var devInfo = new SP_DEVINFO_DATA { cbSize = Marshal.SizeOf<SP_DEVINFO_DATA>() };
            for (uint i = 0; SetupDiEnumDeviceInfo(set, i, ref devInfo); i++)
            {
                string? instanceId = GetInstanceId(set, ref devInfo);
                if (string.IsNullOrEmpty(instanceId) || !instanceId.StartsWith("HID\\", StringComparison.OrdinalIgnoreCase)) continue;
                if (!MatchesSupportedDevice(instanceId)) continue;
                if (!HasGameControllerHardwareId(set, ref devInfo)) continue;

                bool disabled = false;
                if (CM_Get_DevNode_Status(out uint status, out uint problem, devInfo.DevInst, 0) == 0)
                {
                    disabled = (status & DN_HAS_PROBLEM) != 0 && problem == CM_PROB_DISABLED;
                }

                results.Add(new GhostControllerDeviceDto
                {
                    InstanceId = instanceId,
                    Disabled = disabled
                });
            }
        }
        finally
        {
            SetupDiDestroyDeviceInfoList(set);
        }

        return results;
    }

    private static bool MatchesSupportedDevice(string instanceId)
    {
        foreach (var spec in Protocol.SupportedDevices)
        {
            if (instanceId.Contains(spec.Filter, StringComparison.OrdinalIgnoreCase)) return true;
        }
        return false;
    }

    private static string? GetInstanceId(IntPtr set, ref SP_DEVINFO_DATA devInfo)
    {
        SetupDiGetDeviceInstanceId(set, ref devInfo, null, 0, out int req);
        if (req <= 0 || req > 1024) return null;
        var sb = new StringBuilder(req);
        return SetupDiGetDeviceInstanceId(set, ref devInfo, sb, sb.Capacity, out _) ? sb.ToString() : null;
    }

    private static bool HasGameControllerHardwareId(IntPtr set, ref SP_DEVINFO_DATA devInfo)
    {
        SetupDiGetDeviceRegistryProperty(set, ref devInfo, SPDRP_HARDWAREID, out _, null, 0, out int req);
        if (req <= 0 || req > 8192) return false;
        byte[] buf = new byte[req];
        if (!SetupDiGetDeviceRegistryProperty(set, ref devInfo, SPDRP_HARDWAREID, out _, buf, buf.Length, out _)) return false;
        string multi = Encoding.Unicode.GetString(buf);
        foreach (string entry in multi.Split('\0', StringSplitOptions.RemoveEmptyEntries))
        {
            if (entry.Equals("HID_DEVICE_SYSTEM_GAME", StringComparison.OrdinalIgnoreCase)) return true;
        }
        return false;
    }
}
