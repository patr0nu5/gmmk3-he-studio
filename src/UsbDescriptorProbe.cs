using System.Runtime.InteropServices;
using System.Runtime.Versioning;

namespace Gmmk3HeStudio;

[SupportedOSPlatform("windows")]
public static class UsbDescriptorProbe
{
    [StructLayout(LayoutKind.Sequential)]
    private struct SP_DEVICE_INTERFACE_DATA
    {
        public int cbSize;
        public Guid InterfaceClassGuid;
        public int Flags;
        public IntPtr Reserved;
    }

    private static Guid GUID_DEVINTERFACE_USB_HUB = new("f18a0e88-c30c-11d0-8815-00a0c906bed8");
    private const uint IOCTL_USB_GET_NODE_INFORMATION = 0x00220408;
    private const uint IOCTL_USB_GET_NODE_CONNECTION_INFORMATION_EX = 0x00220448;
    private const uint IOCTL_USB_GET_DESCRIPTOR_FROM_NODE_CONNECTION = 0x00220410;

    [DllImport("setupapi.dll", CharSet = CharSet.Auto)]
    private static extern IntPtr SetupDiGetClassDevs(ref Guid g, IntPtr e, IntPtr hw, uint f);

    [DllImport("setupapi.dll")]
    private static extern bool SetupDiEnumDeviceInterfaces(IntPtr s, IntPtr d, ref Guid g, uint i, ref SP_DEVICE_INTERFACE_DATA data);

    [DllImport("setupapi.dll", CharSet = CharSet.Auto)]
    private static extern bool SetupDiGetDeviceInterfaceDetail(IntPtr s, ref SP_DEVICE_INTERFACE_DATA d, IntPtr detail, uint size, out uint req, IntPtr info);

    [DllImport("setupapi.dll")]
    private static extern bool SetupDiDestroyDeviceInfoList(IntPtr s);

    [DllImport("kernel32.dll", CharSet = CharSet.Auto, SetLastError = true)]
    private static extern IntPtr CreateFile(string name, uint access, uint share, IntPtr sec, uint disp, uint flags, IntPtr tmpl);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool DeviceIoControl(IntPtr h, uint ioctl, byte[] inBuf, int inSize, byte[] outBuf, int outSize, out int bytesRet, IntPtr ovl);

    [DllImport("kernel32.dll")]
    private static extern bool CloseHandle(IntPtr h);

    public static UsbEndpointPollingInfo? Probe(ushort targetVid = 0x342D, ushort targetPid = 0xE3DF)
    {
        Guid g = GUID_DEVINTERFACE_USB_HUB;
        IntPtr set = SetupDiGetClassDevs(ref g, IntPtr.Zero, IntPtr.Zero, 0x12);
        if (set == IntPtr.Zero || set == (IntPtr)(-1)) return null;

        try
        {
            var did = new SP_DEVICE_INTERFACE_DATA { cbSize = Marshal.SizeOf<SP_DEVICE_INTERFACE_DATA>() };
            for (uint hi = 0; SetupDiEnumDeviceInterfaces(set, IntPtr.Zero, ref g, hi, ref did); hi++)
            {
                SetupDiGetDeviceInterfaceDetail(set, ref did, IntPtr.Zero, 0, out uint req, IntPtr.Zero);
                if (req == 0) continue;

                IntPtr mem = Marshal.AllocHGlobal((int)req);
                string? hubPath = null;
                try
                {
                    Marshal.WriteInt32(mem, IntPtr.Size == 8 ? 8 : 6);
                    if (SetupDiGetDeviceInterfaceDetail(set, ref did, mem, req, out _, IntPtr.Zero))
                        hubPath = Marshal.PtrToStringAuto(IntPtr.Add(mem, 4));
                }
                finally
                {
                    Marshal.FreeHGlobal(mem);
                }

                if (string.IsNullOrEmpty(hubPath)) continue;

                IntPtr h = CreateFile(hubPath, 0x40000000, 3, IntPtr.Zero, 3, 0, IntPtr.Zero);
                if (h == (IntPtr)(-1)) h = CreateFile(hubPath, 0, 3, IntPtr.Zero, 3, 0, IntPtr.Zero);
                if (h == (IntPtr)(-1)) continue;

                try
                {
                    byte[] nodeBuf = new byte[128];
                    if (!DeviceIoControl(h, IOCTL_USB_GET_NODE_INFORMATION, nodeBuf, nodeBuf.Length, nodeBuf, nodeBuf.Length, out _, IntPtr.Zero))
                        continue;

                    int numPorts = nodeBuf[6];
                    for (uint port = 1; port <= numPorts; port++)
                    {
                        byte[] connBuf = new byte[512];
                        BitConverter.GetBytes(port).CopyTo(connBuf, 0);
                        if (!DeviceIoControl(h, IOCTL_USB_GET_NODE_CONNECTION_INFORMATION_EX, connBuf, connBuf.Length, connBuf, connBuf.Length, out _, IntPtr.Zero))
                            continue;

                        ushort vid = BitConverter.ToUInt16(connBuf, 12);
                        ushort pid = BitConverter.ToUInt16(connBuf, 14);
                        if (vid != targetVid || pid != targetPid) continue;

                        byte speed = connBuf[23];
                        string speedName = speed switch
                        {
                            0 => "Low-Speed (1.5 Mbps)",
                            1 => "Full-Speed (12 Mbps)",
                            2 => "High-Speed (480 Mbps)",
                            3 => "SuperSpeed (5 Gbps)",
                            _ => $"Unknown ({speed})"
                        };

                        byte[] descReq = new byte[12 + 512];
                        BitConverter.GetBytes(port).CopyTo(descReq, 0);
                        BitConverter.GetBytes((ushort)0x0200).CopyTo(descReq, 6);
                        BitConverter.GetBytes((ushort)0).CopyTo(descReq, 8);
                        BitConverter.GetBytes((ushort)512).CopyTo(descReq, 10);

                        if (!DeviceIoControl(h, IOCTL_USB_GET_DESCRIPTOR_FROM_NODE_CONNECTION, descReq, descReq.Length, descReq, descReq.Length, out int ret, IntPtr.Zero))
                            continue;

                        int totalLen = BitConverter.ToUInt16(descReq, 14);
                        int end = Math.Min(ret, 12 + totalLen);
                        int off = 12;
                        int currentInterface = -1;
                        while (off + 2 <= end)
                        {
                            int bLen = descReq[off];
                            int bType = descReq[off + 1];
                            if (bLen == 0 || off + bLen > end) break;
                            if (bType == 4 && bLen >= 9)
                            {
                                currentInterface = descReq[off + 2];
                            }
                            else if (bType == 5 && bLen >= 7 && currentInterface == 0)
                            {
                                byte addr = descReq[off + 2];
                                byte attr = descReq[off + 3];
                                if ((addr & 0x80) != 0 && (attr & 0x03) == 3)
                                {
                                    byte bInterval = descReq[off + 6];
                                    double hz;
                                    if (speed >= 2)
                                    {
                                        double us = 125.0 * Math.Pow(2, Math.Max(0, bInterval - 1));
                                        hz = 1_000_000.0 / us;
                                    }
                                    else
                                    {
                                        hz = bInterval > 0 ? 1000.0 / bInterval : 0;
                                    }
                                    return new UsbEndpointPollingInfo
                                    {
                                        Speed = speedName,
                                        Port = (int)port,
                                        BInterval = bInterval,
                                        PollingRateHz = Math.Round(hz, 2),
                                        IntervalMs = hz > 0 ? Math.Round(1000.0 / hz, 4) : 0
                                    };
                                }
                            }
                            off += bLen;
                        }
                    }
                }
                finally
                {
                    CloseHandle(h);
                }
            }
        }
        finally
        {
            SetupDiDestroyDeviceInfoList(set);
        }

        return null;
    }
}
