using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Runtime.Versioning;
using System.Text;
using Microsoft.Win32.SafeHandles;

namespace Gmmk3HeStudio;

[SupportedOSPlatform("windows")]
public sealed class HidTransport : IDisposable
{
    private const ushort VendorUsagePage = 0xFFFF;
    private const ushort FeatureUsage = 0x0002;
    private const ushort InputUsage = 0x0001;

    private sealed record UsbPollingCacheEntry(UsbEndpointPollingInfo Info, string Key, long TimestampMs);

    private readonly SemaphoreSlim _ioGate = new(1, 1);
    private readonly EventBus _bus;
    private CancellationTokenSource? _vizCts;
    private CancellationTokenSource? _vizIdleCts;
    private Task? _vizTask;
    private volatile bool _vizActive;
    private volatile bool _disposed;
    private int? _lastHwProfile;
    private volatile UsbPollingCacheEntry? _usbPollingCache;

    public HidTransport(EventBus bus)
    {
        _bus = bus;
        _bus.AllSubscribersDisconnected += ScheduleVisualizationAutoStop;
    }

    private void ScheduleVisualizationAutoStop()
    {
        if (!_vizActive || _disposed) return;
        var cts = new CancellationTokenSource();
        var prev = Interlocked.Exchange(ref _vizIdleCts, cts);
        prev?.Cancel();
        prev?.Dispose();
        _ = Task.Run(async () =>
        {
            try
            {
                await Task.Delay(2500, cts.Token);
                if (_vizActive && !_disposed && _bus.SubscriberCount == 0)
                {
                    await SetVisualizationAsync(false);
                }
            }
            catch (OperationCanceledException) { }
            catch (ObjectDisposedException) { }
        });
    }

    public bool VisualizationActive => _vizActive;
    public int? LastHardwareProfileIndex => _lastHwProfile;

    public SupportedDeviceSpec? GetConnectedSpec()
    {
        var (_, _, spec) = FindInterface(VendorUsagePage, FeatureUsage);
        return spec;
    }

    public string GetConnectedLayout()
    {
        return GetConnectedSpec()?.Layout ?? "100";
    }

    public HardwareProbeResultDto ProbeGloriousDevices()
    {
        var byVidPid = new Dictionary<string, HidProbeDeviceDto>(StringComparer.OrdinalIgnoreCase);
        HidD_GetHidGuid(out Guid hidGuid);
        IntPtr set = SetupDiGetClassDevs(ref hidGuid, IntPtr.Zero, IntPtr.Zero, DIGCF_PRESENT | DIGCF_DEVICEINTERFACE);
        if (set != IntPtr.Zero && set != (IntPtr)(-1))
        {
            try
            {
                var did = new SP_DEVICE_INTERFACE_DATA { cbSize = Marshal.SizeOf<SP_DEVICE_INTERFACE_DATA>() };
                for (uint i = 0; SetupDiEnumDeviceInterfaces(set, IntPtr.Zero, ref hidGuid, i, ref did); i++)
                {
                    SetupDiGetDeviceInterfaceDetail(set, ref did, IntPtr.Zero, 0, out uint req, IntPtr.Zero);
                    if (req == 0) continue;

                    IntPtr mem = Marshal.AllocHGlobal((int)req);
                    try
                    {
                        Marshal.WriteInt32(mem, IntPtr.Size == 8 ? 8 : 6);
                        if (!SetupDiGetDeviceInterfaceDetail(set, ref did, mem, req, out _, IntPtr.Zero))
                            continue;

                        string? path = Marshal.PtrToStringAuto(IntPtr.Add(mem, 4));
                        if (string.IsNullOrEmpty(path)) continue;
                        string upper = path.ToUpperInvariant();
                        int vIdx = upper.IndexOf("VID_", StringComparison.Ordinal);
                        int pIdx = upper.IndexOf("PID_", StringComparison.Ordinal);
                        if (vIdx < 0 || pIdx < 0 || vIdx + 8 > upper.Length || pIdx + 8 > upper.Length) continue;

                        string vidHex = upper.Substring(vIdx + 4, 4);
                        string pidHex = upper.Substring(pIdx + 4, 4);
                        if (vidHex != "342D" && vidHex != "3794") continue;

                        string vidPid = $"0x{vidHex}:0x{pidHex}";
                        string filterKey = $"VID_{vidHex}&PID_{pidHex}";
                        var known = Protocol.SupportedDevices.FirstOrDefault(s => s.Filter.Equals(filterKey, StringComparison.OrdinalIgnoreCase));

                        using var handle = CreateFile(path, 0, FILE_SHARE_READ | FILE_SHARE_WRITE, IntPtr.Zero, OPEN_EXISTING, 0, IntPtr.Zero);
                        if (handle.IsInvalid) continue;

                        if (!byVidPid.TryGetValue(vidPid, out var entry))
                        {
                            var prodBuf = new StringBuilder(256);
                            string prod = HidD_GetProductString(handle.DangerousGetHandle(), prodBuf, 512) ? prodBuf.ToString().Trim() : "";
                            entry = new HidProbeDeviceDto
                            {
                                VidPid = vidPid,
                                ProductName = string.IsNullOrEmpty(prod) ? "Glorious HID Device" : prod,
                                Supported = known is not null,
                                KnownModel = known?.Name
                            };
                            byVidPid[vidPid] = entry;
                        }

                        if (HidD_GetPreparsedData(handle.DangerousGetHandle(), out IntPtr pp))
                        {
                            try
                            {
                                if (HidP_GetCaps(pp, out HIDP_CAPS caps) == HIDP_STATUS_SUCCESS)
                                {
                                    string up = $"0x{caps.UsagePage:X4}";
                                    string u = $"0x{caps.Usage:X4}";
                                    if (!entry.Collections.Any(c => c.UsagePage == up && c.Usage == u && c.FeatureBytes == caps.FeatureReportByteLength && c.InputBytes == caps.InputReportByteLength))
                                    {
                                        entry.Collections.Add(new HidProbeCollectionDto
                                        {
                                            UsagePage = up,
                                            Usage = u,
                                            FeatureBytes = caps.FeatureReportByteLength,
                                            InputBytes = caps.InputReportByteLength,
                                            OutputBytes = caps.OutputReportByteLength
                                        });
                                    }
                                }
                            }
                            finally
                            {
                                HidD_FreePreparsedData(pp);
                            }
                        }
                    }
                    finally
                    {
                        Marshal.FreeHGlobal(mem);
                    }
                }
            }
            finally
            {
                SetupDiDestroyDeviceInfoList(set);
            }
        }

        var devices = byVidPid.Values.ToList();
        var sb = new StringBuilder();
        sb.AppendLine("### Board Probe (Windows Desktop)");
        sb.AppendLine($"- OS: {Environment.OSVersion}");
        if (devices.Count == 0)
        {
            sb.AppendLine("- Detected Glorious HID devices: none (VID 0x342D / 0x3794)");
        }
        else
        {
            foreach (var d in devices)
            {
                sb.AppendLine($"- Device: `{d.ProductName}` (`{d.VidPid}`) - {(d.Supported ? $"Supported ({d.KnownModel})" : "Not yet mapped")}");
                foreach (var c in d.Collections)
                {
                    sb.AppendLine($"  - `UP={c.UsagePage} U={c.Usage}` (Feature={c.FeatureBytes}B, Input={c.InputBytes}B, Output={c.OutputBytes}B)");
                }
            }
        }

        return new HardwareProbeResultDto
        {
            Success = true,
            Message = devices.Count > 0 ? $"Found {devices.Count} Glorious HID device(s)." : "No Glorious HID devices (VID 0x342D / 0x3794) found on USB.",
            Devices = devices,
            IssueMarkdown = sb.ToString().TrimEnd()
        };
    }

    #region Win32 Interop

    [StructLayout(LayoutKind.Sequential)]
    private struct SP_DEVICE_INTERFACE_DATA
    {
        public int cbSize;
        public Guid InterfaceClassGuid;
        public int Flags;
        public IntPtr Reserved;
    }

    [StructLayout(LayoutKind.Sequential, Pack = 1)]
    private struct HIDP_CAPS
    {
        public ushort Usage;
        public ushort UsagePage;
        public ushort InputReportByteLength;
        public ushort OutputReportByteLength;
        public ushort FeatureReportByteLength;
        [MarshalAs(UnmanagedType.ByValArray, SizeConst = 17)]
        public ushort[] Reserved;
        public ushort NumberLinkCollectionNodes;
        public ushort NumberInputButtonCaps;
        public ushort NumberInputValueCaps;
        public ushort NumberInputDataIndices;
        public ushort NumberOutputButtonCaps;
        public ushort NumberOutputValueCaps;
        public ushort NumberOutputDataIndices;
        public ushort NumberFeatureButtonCaps;
        public ushort NumberFeatureValueCaps;
        public ushort NumberFeatureDataIndices;
    }

    private const uint DIGCF_PRESENT = 0x02;
    private const uint DIGCF_DEVICEINTERFACE = 0x10;
    private const uint GENERIC_READ = 0x80000000;
    private const uint GENERIC_WRITE = 0x40000000;
    private const uint FILE_SHARE_READ = 0x01;
    private const uint FILE_SHARE_WRITE = 0x02;
    private const uint OPEN_EXISTING = 3;
    private const uint FILE_FLAG_OVERLAPPED = 0x40000000;
    private const int HIDP_STATUS_SUCCESS = 0x00110000;

    [DllImport("hid.dll")]
    private static extern void HidD_GetHidGuid(out Guid hidGuid);

    [DllImport("hid.dll")]
    private static extern bool HidD_GetPreparsedData(IntPtr handle, out IntPtr preparsedData);

    [DllImport("hid.dll")]
    private static extern bool HidD_FreePreparsedData(IntPtr preparsedData);

    [DllImport("hid.dll")]
    private static extern int HidP_GetCaps(IntPtr preparsedData, out HIDP_CAPS caps);

    [DllImport("hid.dll", SetLastError = true)]
    private static extern bool HidD_SetFeature(IntPtr handle, byte[] reportBuffer, int reportBufferLength);

    [DllImport("hid.dll", SetLastError = true)]
    private static extern bool HidD_GetFeature(IntPtr handle, byte[] reportBuffer, int reportBufferLength);

    [DllImport("hid.dll", CharSet = CharSet.Unicode)]
    private static extern bool HidD_GetProductString(IntPtr handle, StringBuilder buffer, uint bufferLength);

    [DllImport("setupapi.dll", CharSet = CharSet.Auto)]
    private static extern IntPtr SetupDiGetClassDevs(ref Guid classGuid, IntPtr enumerator, IntPtr hwndParent, uint flags);

    [DllImport("setupapi.dll")]
    private static extern bool SetupDiEnumDeviceInterfaces(
        IntPtr deviceInfoSet, IntPtr deviceInfoData, ref Guid interfaceClassGuid,
        uint memberIndex, ref SP_DEVICE_INTERFACE_DATA deviceInterfaceData);

    [DllImport("setupapi.dll", CharSet = CharSet.Auto)]
    private static extern bool SetupDiGetDeviceInterfaceDetail(
        IntPtr deviceInfoSet, ref SP_DEVICE_INTERFACE_DATA deviceInterfaceData,
        IntPtr deviceInterfaceDetailData, uint deviceInterfaceDetailDataSize,
        out uint requiredSize, IntPtr deviceInfoData);

    [DllImport("setupapi.dll")]
    private static extern bool SetupDiDestroyDeviceInfoList(IntPtr deviceInfoSet);

    [DllImport("kernel32.dll", CharSet = CharSet.Auto, SetLastError = true)]
    private static extern SafeFileHandle CreateFile(
        string fileName, uint desiredAccess, uint shareMode, IntPtr securityAttributes,
        uint creationDisposition, uint flagsAndAttributes, IntPtr templateFile);

    [DllImport("cfgmgr32.dll", CharSet = CharSet.Unicode)]
    private static extern int CM_Locate_DevNodeW(out uint devInst, string deviceId, uint flags);

    [DllImport("cfgmgr32.dll")]
    private static extern int CM_Get_Parent(out uint parentDevInst, uint devInst, uint flags);

    [DllImport("cfgmgr32.dll", CharSet = CharSet.Unicode)]
    private static extern int CM_Get_Device_IDW(uint devInst, StringBuilder buffer, int bufferLen, uint flags);

    #endregion

    private static (string? Path, HIDP_CAPS Caps, SupportedDeviceSpec? Spec) FindInterface(ushort usagePage, ushort usage)
    {
        HidD_GetHidGuid(out Guid hidGuid);
        IntPtr set = SetupDiGetClassDevs(ref hidGuid, IntPtr.Zero, IntPtr.Zero, DIGCF_PRESENT | DIGCF_DEVICEINTERFACE);
        if (set == IntPtr.Zero || set == (IntPtr)(-1)) return (null, default, null);

        try
        {
            var did = new SP_DEVICE_INTERFACE_DATA { cbSize = Marshal.SizeOf<SP_DEVICE_INTERFACE_DATA>() };
            for (uint i = 0; SetupDiEnumDeviceInterfaces(set, IntPtr.Zero, ref hidGuid, i, ref did); i++)
            {
                SetupDiGetDeviceInterfaceDetail(set, ref did, IntPtr.Zero, 0, out uint req, IntPtr.Zero);
                if (req == 0) continue;

                IntPtr mem = Marshal.AllocHGlobal((int)req);
                try
                {
                    Marshal.WriteInt32(mem, IntPtr.Size == 8 ? 8 : 6);
                    if (!SetupDiGetDeviceInterfaceDetail(set, ref did, mem, req, out _, IntPtr.Zero))
                        continue;

                    string? path = Marshal.PtrToStringAuto(IntPtr.Add(mem, 4));
                    if (string.IsNullOrEmpty(path)) continue;

                    SupportedDeviceSpec? matched = null;
                    foreach (var spec in Protocol.SupportedDevices)
                    {
                        if (path.Contains(spec.Filter, StringComparison.OrdinalIgnoreCase))
                        {
                            matched = spec;
                            break;
                        }
                    }
                    if (matched is null) continue;

                    using var handle = CreateFile(path, 0, FILE_SHARE_READ | FILE_SHARE_WRITE, IntPtr.Zero, OPEN_EXISTING, 0, IntPtr.Zero);
                    if (handle.IsInvalid) continue;

                    if (HidD_GetPreparsedData(handle.DangerousGetHandle(), out IntPtr pp))
                    {
                        try
                        {
                            if (HidP_GetCaps(pp, out HIDP_CAPS caps) == HIDP_STATUS_SUCCESS &&
                                caps.UsagePage == usagePage && caps.Usage == usage)
                            {
                                return (path, caps, matched);
                            }
                        }
                        finally
                        {
                            HidD_FreePreparsedData(pp);
                        }
                    }
                }
                finally
                {
                    Marshal.FreeHGlobal(mem);
                }
            }
        }
        finally
        {
            SetupDiDestroyDeviceInfoList(set);
        }

        return (null, default, null);
    }

    private static SafeFileHandle OpenFeatureHandle(string path)
    {
        var handle = CreateFile(
            path,
            GENERIC_READ | GENERIC_WRITE,
            FILE_SHARE_READ | FILE_SHARE_WRITE,
            IntPtr.Zero,
            OPEN_EXISTING,
            0,
            IntPtr.Zero
        );
        if (handle.IsInvalid)
        {
            int err = Marshal.GetLastWin32Error();
            throw new IOException($"Failed to open HID interface (Win32 error {err}): {path}");
        }
        return handle;
    }

    private static (string? Controller, bool IsChipsetWarning) DetectUsbController(string? hidPath)
    {
        if (string.IsNullOrEmpty(hidPath)) return (null, false);
        try
        {
            string trimmed = hidPath.StartsWith(@"\\?\", StringComparison.Ordinal) ? hidPath[4..] : hidPath;
            int guidIdx = trimmed.LastIndexOf("#{", StringComparison.Ordinal);
            if (guidIdx > 0) trimmed = trimmed[..guidIdx];
            string devInstanceId = trimmed.Replace('#', '\\').ToUpperInvariant();

            if (CM_Locate_DevNodeW(out uint cur, devInstanceId, 0) != 0) return (null, false);
            var sb = new StringBuilder(512);
            for (int depth = 0; depth < 8; depth++)
            {
                if (CM_Get_Parent(out uint parent, cur, 0) != 0) break;
                cur = parent;
                sb.Clear();
                if (CM_Get_Device_IDW(cur, sb, sb.Capacity, 0) == 0)
                {
                    string id = sb.ToString();
                    if (id.StartsWith("PCI\\", StringComparison.OrdinalIgnoreCase))
                    {
                        bool chipset = id.Contains("DEV_43F7", StringComparison.OrdinalIgnoreCase);
                        string label = chipset
                            ? $"AMD Chipset USB 3.20 ({id[..Math.Min(21, id.Length)]})"
                            : $"PCIe USB Controller ({id[..Math.Min(21, id.Length)]})";
                        return (label, chipset);
                    }
                }
            }
        }
        catch
        {
        }
        return (null, false);
    }

    private static bool IsGloriousCoreRunning()
    {
        try
        {
            return Process.GetProcessesByName("Glorious Core").Length > 0;
        }
        catch
        {
            return false;
        }
    }

    public async Task<DeviceStatusDto> GetStatusAsync(bool queryFirmware = true, bool queryFlash = true, CancellationToken ct = default)
    {
        var (featPath, _, spec) = FindInterface(VendorUsagePage, FeatureUsage);
        var (inPath, _, _) = FindInterface(VendorUsagePage, InputUsage);
        var (usbCtrl, chipsetWarn) = DetectUsbController(featPath);

        UsbEndpointPollingInfo? usbPolling = null;
        if (spec is not null)
        {
            long nowMs = Environment.TickCount64;
            var cached = _usbPollingCache;
            if (!queryFirmware && !queryFlash && cached is not null && cached.Key == spec.Filter && nowMs - cached.TimestampMs < 5000)
            {
                usbPolling = cached.Info;
            }
            else
            {
                usbPolling = await Task.Run(() => UsbDescriptorProbe.Probe(spec.Vid, spec.Pid), ct);
                if (usbPolling is not null)
                {
                    _usbPollingCache = new UsbPollingCacheEntry(usbPolling, spec.Filter, nowMs);
                }
            }
        }

        var status = new DeviceStatusDto
        {
            Connected = featPath is not null,
            Model = spec?.Name ?? "GMMK 3 HE Wired ANSI",
            Layout = spec?.Layout ?? "100",
            Wireless = spec?.Wireless ?? false,
            Connection = spec?.Connection ?? "USB",
            VidPid = spec?.Filter,
            FeaturePath = featPath,
            InputPath = inPath,
            GloriousCoreRunning = IsGloriousCoreRunning(),
            GloriousCoreProfilesAvailable = CoreImporter.IsLocalDatastoreAvailable(),
            DynamicLightingEnabled = false,
            UsbController = usbCtrl,
            ChipsetUsbWarning = chipsetWarn,
            UsbPolling = usbPolling,
            VisualizationActive = _vizActive
        };

        if (featPath is null)
        {
            _lastHwProfile = null;
            status.Error = "No supported GMMK 3 HE / PRO HE (100%, 75%, or 65% ANSI/ISO, Wired or 2.4 GHz) keyboard detected.";
            return status;
        }

        await _ioGate.WaitAsync(ct);
        try
        {
            using var handle = OpenFeatureHandle(featPath);

            int prof = 0;
            int layer = 0;
            for (int attempt = 0; attempt < 2; attempt++)
            {
                SendFeatureNoLock(handle, Protocol.BuildGetProfileIndex());
                await Task.Delay(150, ct);
                try
                {
                    byte[] profResp = GetFeatureNoLock(handle);
                    (prof, layer) = Protocol.ParseProfileIndexResponse(profResp);
                    break;
                }
                catch (InvalidDataException) when (attempt == 0)
                {
                    await Task.Delay(150, ct);
                }
            }
            _lastHwProfile = prof;
            status.HardwareProfileIndex = prof;
            status.HardwareLayerIndex = layer;

            if (queryFirmware)
            {
                async Task<string?> ReadFwAsync(byte op, string label)
                {
                    try
                    {
                        SendFeatureNoLock(handle, Protocol.BuildGetFwVersion(op));
                        await Task.Delay(150, ct);
                        return Protocol.ParseFwVersionResponse(GetFeatureNoLock(handle));
                    }
                    catch (Exception ex) when (ex is not OperationCanceledException)
                    {
                        _bus.Log($"Firmware read 0x{op:X2} ({label}) skipped: {ex.Message}");
                        return null;
                    }
                }

                status.FirmwareWired = await ReadFwAsync(240, "KB");
                status.FirmwareRf = await ReadFwAsync(128, "RF");
                status.FirmwareLed = await ReadFwAsync(174, "LED");
            }

            if (queryFlash)
            {
                var flash = new HardwareFlashStateDto
                {
                    ProfileIndex = prof,
                    LayerIndex = layer,
                    UsbPollingRateHz = null,
                    PerKeyActuationReadable = false,
                    PerKeyLightingReadable = false,
                    SyncedAtMs = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()
                };

                try
                {
                    SendFeatureNoLock(handle, Protocol.BuildGetBaseLighting(0x87));
                    await Task.Delay(150, ct);
                    flash.BaseLighting = Protocol.ParseBaseLightingResponse(0x87, GetFeatureNoLock(handle));
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _bus.Log($"Flash read 0x87 (Base LED) skipped: {ex.Message}");
                }

                try
                {
                    SendFeatureNoLock(handle, Protocol.BuildGetBaseLighting(0x88));
                    await Task.Delay(150, ct);
                    flash.SideLighting = Protocol.ParseBaseLightingResponse(0x88, GetFeatureNoLock(handle));
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _bus.Log($"Flash read 0x88 (Side LED) skipped: {ex.Message}");
                }

                try
                {
                    SendFeatureNoLock(handle, Protocol.BuildGetActuationMode());
                    await Task.Delay(150, ct);
                    var mode = Protocol.ParseActuationModeResponse(GetFeatureNoLock(handle));
                    if (mode is not null)
                    {
                        flash.ActuationModeCode = mode.Value.ModeCode;
                        flash.ActuationModeName = mode.Value.ModeName;
                    }
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _bus.Log($"Flash read 0x9D (Actuation Mode) skipped: {ex.Message}");
                }

                try
                {
                    SendFeatureNoLock(handle, Protocol.BuildGetSleepTimer());
                    await Task.Delay(150, ct);
                    flash.SleepTimer = Protocol.ParseSleepTimerResponse(GetFeatureNoLock(handle), spec?.Connection);
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _bus.Log($"Flash read 0x92 (Sleep Timer) skipped: {ex.Message}");
                }

                try
                {
                    SendFeatureNoLock(handle, Protocol.BuildGetPollingRate());
                    await Task.Delay(150, ct);
                    int? fwPoll = Protocol.ParsePollingRateResponse(GetFeatureNoLock(handle));
                    if (fwPoll is int hz)
                    {
                        flash.UsbPollingRateHz = hz;
                    }
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _bus.Log($"Flash read 0x84 (Polling Rate) skipped: {ex.Message}");
                }

                try
                {
                    SendFeatureNoLock(handle, Protocol.BuildGetDebounce());
                    await Task.Delay(150, ct);
                    flash.DebounceMs = Protocol.ParseDebounceResponse(GetFeatureNoLock(handle));
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _bus.Log($"Flash read 0x91 (Debounce) skipped: {ex.Message}");
                }

                status.FlashState = flash;
            }

            if (spec is { Wireless: true })
            {
                try
                {
                    SendFeatureNoLock(handle, Protocol.BuildGetBatteryState(spec.Connection));
                    await Task.Delay(150, ct);
                    status.Battery = Protocol.ParseBatteryStateResponse(spec.Connection, GetFeatureNoLock(handle));
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _bus.Log($"Battery read skipped: {ex.Message}");
                }
            }
        }
        catch (Exception ex)
        {
            status.Error = ex.Message;
            _bus.Log($"Status read error: {ex.Message}");
        }
        finally
        {
            _ioGate.Release();
        }

        return status;
    }

    public async Task<ApplyResultDto> ExecuteBatchAsync(
        string operationName,
        IReadOnlyList<(byte[] Packet, int DelayMs, string Label)> steps,
        int initialDelayMs = 0,
        CancellationToken ct = default)
    {
        var result = new ApplyResultDto();
        var (featPath, _, _) = FindInterface(VendorUsagePage, FeatureUsage);
        if (featPath is null)
        {
            result.Success = false;
            result.Message = "Supported GMMK 3 HE keyboard not found on USB.";
            return result;
        }

        if (_disposed)
        {
            result.Success = false;
            result.Message = "HID transport is shutting down.";
            return result;
        }

        await _ioGate.WaitAsync(ct);
        bool resumeViz = false;
        try
        {
            resumeViz = _vizActive;
            if (resumeViz)
            {
                StopVisualizationReader();
                using var vizOffHandle = OpenFeatureHandle(featPath);
                SendFeatureNoLock(vizOffHandle, Protocol.BuildVisualization(false));
                _vizActive = false;
                await Task.Delay(150, ct);
            }

            using var handle = OpenFeatureHandle(featPath);
            if (initialDelayMs > 0)
            {
                await Task.Delay(initialDelayMs, ct);
            }

            int total = steps.Count;
            for (int i = 0; i < total; i++)
            {
                ct.ThrowIfCancellationRequested();
                var (pkt, delayMs, label) = steps[i];
                SendFeatureNoLock(handle, pkt);
                if (pkt.Length > 2 && pkt[1] == 0x05)
                {
                    _lastHwProfile = pkt[2];
                }
                result.PacketsSent++;
                string line = $"[{i + 1}/{total}] OK {label} (cmd=0x{pkt[1]:X2})";
                result.Logs.Add(line);
                _bus.Log(line);
                _bus.Progress(i + 1, total, $"{operationName}: {label}");
                if (delayMs > 0)
                {
                    await Task.Delay(delayMs, ct);
                }
            }

            result.Success = true;
            result.Message = $"{operationName}: sent {result.PacketsSent} packet(s).";
            _bus.Progress(total, total, result.Message);

            if (resumeViz && !_disposed)
            {
                try
                {
                    if (StartVisualizationReader())
                    {
                        SendFeatureNoLock(handle, Protocol.BuildVisualization(true));
                        await Task.Delay(150, CancellationToken.None);
                        _vizActive = true;
                    }
                    else
                    {
                        _vizActive = false;
                        _bus.Publish(new LiveEventDto { Type = "visualization_changed", RawValue = 0 });
                    }
                }
                catch (Exception vizEx)
                {
                    StopVisualizationReader();
                    _vizActive = false;
                    _bus.Publish(new LiveEventDto { Type = "visualization_changed", RawValue = 0 });
                    _bus.Log($"Live travel resume failed after {operationName}: {vizEx.Message}");
                }
            }
        }
        catch (Exception ex)
        {
            if (resumeViz || _vizActive)
            {
                _vizActive = false;
                _bus.Publish(new LiveEventDto { Type = "visualization_changed", RawValue = 0 });
            }
            result.Success = false;
            result.Message = $"{operationName} failed: {ex.Message}";
            result.Logs.Add($"ERROR: {ex.Message}");
            _bus.Log(result.Message);
        }
        finally
        {
            _ioGate.Release();
        }

        return result;
    }

    public async Task<ApplyResultDto> SetVisualizationAsync(bool enabled, CancellationToken ct = default)
    {
        var result = new ApplyResultDto();
        if (_disposed)
        {
            result.Success = false;
            result.Message = "HID transport is shutting down.";
            return result;
        }

        var (featPath, _, _) = FindInterface(VendorUsagePage, FeatureUsage);
        if (featPath is null)
        {
            result.Success = false;
            result.Message = "Keyboard not found.";
            return result;
        }

        await _ioGate.WaitAsync(ct);
        try
        {
            if (!enabled)
            {
                StopVisualizationReader();
            }
            else if (!StartVisualizationReader())
            {
                _vizActive = false;
                result.Success = false;
                result.Message = "Could not open keyboard travel sensor interface (UP=0xFFFF U=0x0001).";
                return result;
            }

            using var handle = OpenFeatureHandle(featPath);
            SendFeatureNoLock(handle, Protocol.BuildVisualization(enabled));
            await Task.Delay(150, ct);
            _vizActive = enabled;

            result.Success = true;
            result.PacketsSent = 1;
            result.Message = enabled ? "Live travel sensor enabled." : "Live travel sensor disabled.";
            _bus.Log(result.Message);
        }
        catch (Exception ex)
        {
            StopVisualizationReader();
            _vizActive = false;
            result.Success = false;
            result.Message = $"Visualization toggle failed: {ex.Message}";
            _bus.Log(result.Message);
        }
        finally
        {
            _ioGate.Release();
        }

        return result;
    }

    private bool StartVisualizationReader()
    {
        StopVisualizationReader();
        var (inPath, caps, _) = FindInterface(VendorUsagePage, InputUsage);
        if (inPath is null)
        {
            _vizActive = false;
            _bus.Log("Input HID endpoint (UP=0xFFFF U=0x0001) not found for live travel.");
            return false;
        }

        var handle = CreateFile(
            inPath,
            GENERIC_READ,
            FILE_SHARE_READ | FILE_SHARE_WRITE,
            IntPtr.Zero,
            OPEN_EXISTING,
            FILE_FLAG_OVERLAPPED,
            IntPtr.Zero
        );
        if (handle.IsInvalid)
        {
            handle.Dispose();
            _vizActive = false;
            _bus.Log($"Live travel reader open failed (Win32 error {Marshal.GetLastWin32Error()}).");
            return false;
        }

        int readLen = Math.Max(4, (int)caps.InputReportByteLength);
        var cts = new CancellationTokenSource();
        _vizCts = cts;
        _vizTask = Task.Run(async () =>
        {
            try
            {
                using (handle)
                using (var fs = new FileStream(handle, FileAccess.Read, readLen, isAsync: true))
                {
                    byte[] buf = new byte[readLen];
                    bool loggedSample = false;

                    while (!cts.Token.IsCancellationRequested)
                    {
                        int n = await fs.ReadAsync(buf.AsMemory(0, readLen), cts.Token);
                        if (n <= 0) continue;

                        int start = (buf[0] == 0 && n >= 4 && buf[1] == 5) ? 1 : 0;
                        if (n >= start + 3 && buf[start] == 5 && buf[start + 1] == 27)
                        {
                            int raw = buf[start + 2];
                            int clamped = Math.Clamp(raw, 0, 40);
                            int pct = (int)Math.Round(clamped / 40.0 * 100.0);
                            double mm = Math.Round(clamped / 10.0, 2);
                            _bus.Publish(new LiveEventDto
                            {
                                Type = "travel",
                                RawValue = raw,
                                TravelMm = mm,
                                Percent = pct
                            });
                        }
                        else if (n >= start + 4 && buf[start] == 5 && buf[start + 1] == 1)
                        {
                            _bus.Publish(new LiveEventDto
                            {
                                Type = "profile_changed",
                                ProfileIndex = buf[start + 2],
                                LayerIndex = buf[start + 3]
                            });
                        }
                        else if (!loggedSample)
                        {
                            loggedSample = true;
                            _bus.Log($"Input report sample ({n}B): {Convert.ToHexString(buf, 0, n)}");
                        }
                    }
                }
            }
            catch (OperationCanceledException)
            {
            }
            catch (ObjectDisposedException)
            {
            }
            catch (Exception ex)
            {
                if (ReferenceEquals(_vizCts, cts))
                {
                    _vizActive = false;
                    _bus.Publish(new LiveEventDto { Type = "visualization_changed", RawValue = 0 });
                }
                _bus.Log($"Live travel reader stopped: {ex.Message}");
            }
        }, cts.Token);
        return true;
    }

    private void StopVisualizationReader()
    {
        var cts = Interlocked.Exchange(ref _vizCts, null);
        if (cts is not null)
        {
            bool completed = false;
            try { cts.Cancel(); } catch { }
            try { completed = _vizTask?.Wait(500) ?? true; } catch { completed = true; }
            if (completed) cts.Dispose();
            _vizTask = null;
        }
    }

    private static void SendFeatureNoLock(SafeFileHandle handle, byte[] report)
    {
        if (report.Length != Protocol.ReportLength)
            throw new ArgumentException($"Feature report must be {Protocol.ReportLength} bytes, got {report.Length}");

        if (!HidD_SetFeature(handle.DangerousGetHandle(), report, report.Length))
        {
            int err = Marshal.GetLastWin32Error();
            throw new IOException($"HidD_SetFeature failed for cmd 0x{report[1]:X2} (Win32 error {err})");
        }
    }

    private static byte[] GetFeatureNoLock(SafeFileHandle handle)
    {
        byte[] buf = new byte[Protocol.ReportLength];
        buf[0] = 0;
        if (!HidD_GetFeature(handle.DangerousGetHandle(), buf, buf.Length))
        {
            int err = Marshal.GetLastWin32Error();
            throw new IOException($"HidD_GetFeature failed (Win32 error {err})");
        }
        return buf;
    }

    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        _bus.AllSubscribersDisconnected -= ScheduleVisualizationAutoStop;
        var idleCts = Interlocked.Exchange(ref _vizIdleCts, null);
        try { idleCts?.Cancel(); } catch { }
        idleCts?.Dispose();
        StopVisualizationReader();
        bool gateAcquired = false;
        try
        {
            gateAcquired = _ioGate.Wait(500);
            if (gateAcquired && _vizActive)
            {
                var (featPath, _, _) = FindInterface(VendorUsagePage, FeatureUsage);
                if (featPath is not null)
                {
                    using var handle = OpenFeatureHandle(featPath);
                    SendFeatureNoLock(handle, Protocol.BuildVisualization(false));
                }
                _vizActive = false;
            }
        }
        catch { }
        finally
        {
            if (gateAcquired)
            {
                _ioGate.Release();
                _ioGate.Dispose();
            }
        }
    }
}
