using System.Collections.Concurrent;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Runtime.Versioning;
using System.Text;

namespace Gmmk3HeStudio;

[SupportedOSPlatform("windows")]
public sealed class RawInputMonitor : IDisposable
{
    private const uint WM_INPUT = 0x00FF;
    private const uint WM_QUIT = 0x0012;
    private const uint RID_INPUT = 0x10000003;
    private const uint RIDI_DEVICENAME = 0x20000007;
    private const uint RIM_TYPEKEYBOARD = 1;
    private const uint RIDEV_INPUTSINK = 0x00000100;
    private const uint RIDEV_REMOVE = 0x00000001;
    private const uint PM_NOREMOVE = 0x0000;
    private const int RawInputBufferSize = 512;

    private const int MaxStoredDeltas = 4096;
    private readonly EventBus _bus;
    private readonly object _gate = new();
    private readonly ConcurrentDictionary<IntPtr, bool> _deviceMatchCache = new();
    private readonly Queue<double> _sub20MsDeltas = new();
    private readonly Queue<double> _recentDeltas = new();
    private readonly Dictionary<string, int> _buckets = CreateEmptyBuckets();

    private Thread? _msgThread;
    private uint _msgThreadId;
    private volatile bool _active;
    private long _lastTimestamp;
    private long _lastBroadcastMs;
    private bool _skipNextDelta;
    private int _totalEvents;
    private int _filteredEvents;
    private double? _minDeltaMs;

    public RawInputMonitor(EventBus bus)
    {
        _bus = bus;
    }

    public bool IsActive => _active;

    private static Dictionary<string, int> CreateEmptyBuckets() => new()
    {
        ["<=0.18ms (8k)"] = 0,
        ["0.18-0.35ms (4k)"] = 0,
        ["0.35-0.65ms (2k)"] = 0,
        ["0.65-1.30ms (1k)"] = 0,
        ["1.30-4.00ms"] = 0,
        [">4.00ms"] = 0
    };

    #region Win32 Interop

    private delegate IntPtr WndProcDelegate(IntPtr hWnd, uint msg, IntPtr wParam, IntPtr lParam);

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct WNDCLASSEX
    {
        public uint cbSize;
        public uint style;
        public WndProcDelegate lpfnWndProc;
        public int cbClsExtra;
        public int cbWndExtra;
        public IntPtr hInstance;
        public IntPtr hIcon;
        public IntPtr hCursor;
        public IntPtr hbrBackground;
        public string? lpszMenuName;
        public string lpszClassName;
        public IntPtr hIconSm;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MSG
    {
        public IntPtr hwnd;
        public uint message;
        public IntPtr wParam;
        public IntPtr lParam;
        public uint time;
        public int ptX;
        public int ptY;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct RAWINPUTDEVICE
    {
        public ushort usUsagePage;
        public ushort usUsage;
        public uint dwFlags;
        public IntPtr hwndTarget;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct RAWINPUTHEADER
    {
        public uint dwType;
        public uint dwSize;
        public IntPtr hDevice;
        public IntPtr wParam;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct RAWKEYBOARD
    {
        public ushort MakeCode;
        public ushort Flags;
        public ushort Reserved;
        public ushort VKey;
        public uint Message;
        public uint ExtraInformation;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct RAWINPUT
    {
        public RAWINPUTHEADER header;
        public RAWKEYBOARD keyboard;
    }

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern ushort RegisterClassEx(ref WNDCLASSEX lpwcx);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool UnregisterClass(string lpClassName, IntPtr hInstance);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr CreateWindowEx(
        uint dwExStyle, string lpClassName, string lpWindowName, uint dwStyle,
        int x, int y, int nWidth, int nHeight, IntPtr hWndParent, IntPtr hMenu, IntPtr hInstance, IntPtr lpParam);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool DestroyWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    private static extern IntPtr DefWindowProc(IntPtr hWnd, uint msg, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll")]
    private static extern int GetMessage(out MSG lpMsg, IntPtr hWnd, uint wMsgFilterMin, uint wMsgFilterMax);

    [DllImport("user32.dll")]
    private static extern bool PeekMessage(out MSG lpMsg, IntPtr hWnd, uint wMsgFilterMin, uint wMsgFilterMax, uint wRemoveMsg);

    [DllImport("user32.dll")]
    private static extern bool TranslateMessage(ref MSG lpMsg);

    [DllImport("user32.dll")]
    private static extern IntPtr DispatchMessage(ref MSG lpMsg);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool PostThreadMessage(uint idThread, uint msg, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool RegisterRawInputDevices(RAWINPUTDEVICE[] pRawInputDevices, uint uiNumDevices, uint cbSize);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern uint GetRawInputData(IntPtr hRawInput, uint uiCommand, IntPtr pData, ref uint pcbSize, uint cbSizeHeader);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern uint GetRawInputDeviceInfo(IntPtr hDevice, uint uiCommand, StringBuilder? pData, ref uint pcbSize);

    [DllImport("kernel32.dll")]
    private static extern uint GetCurrentThreadId();

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    private static extern IntPtr GetModuleHandle(string? lpModuleName);

    #endregion

    public RawPollingStatsDto Start()
    {
        lock (_gate)
        {
            if (_active) return SnapshotFromState(CopyStateNoLock());
            _deviceMatchCache.Clear();
            ResetNoLock();
            _active = true;

            var ready = new ManualResetEventSlim(false);
            int readyRefs = 2;
            void ReleaseReady()
            {
                if (Interlocked.Decrement(ref readyRefs) == 0) ready.Dispose();
            }
            bool aborted = false;
            string? initError = null;

            _msgThread = new Thread(() =>
            {
                IntPtr rawBuf = IntPtr.Zero;
                WndProcDelegate wndProc = (h, m, w, l) => HandleWndProc(h, m, w, l, rawBuf);
                try
                {
                    _msgThreadId = GetCurrentThreadId();
                    IntPtr hInst = GetModuleHandle(null);
                    string clsName = $"Gmmk3RawInput_{Guid.NewGuid():N}";

                    var wc = new WNDCLASSEX
                    {
                        cbSize = (uint)Marshal.SizeOf<WNDCLASSEX>(),
                        lpfnWndProc = wndProc,
                        hInstance = hInst,
                        lpszClassName = clsName
                    };

                    if (RegisterClassEx(ref wc) == 0)
                    {
                        initError = $"RegisterClassEx failed (err={Marshal.GetLastWin32Error()})";
                        ready.Set();
                        return;
                    }

                    IntPtr hwnd = CreateWindowEx(0, clsName, "", 0, 0, 0, 0, 0, (IntPtr)(-3), IntPtr.Zero, hInst, IntPtr.Zero);
                    if (hwnd == IntPtr.Zero)
                    {
                        initError = $"CreateWindowEx failed (err={Marshal.GetLastWin32Error()})";
                        UnregisterClass(clsName, hInst);
                        ready.Set();
                        return;
                    }

                    var rid = new[]
                    {
                        new RAWINPUTDEVICE
                        {
                            usUsagePage = 0x01,
                            usUsage = 0x06,
                            dwFlags = RIDEV_INPUTSINK,
                            hwndTarget = hwnd
                        }
                    };

                    if (!RegisterRawInputDevices(rid, 1, (uint)Marshal.SizeOf<RAWINPUTDEVICE>()))
                    {
                        initError = $"RegisterRawInputDevices failed (err={Marshal.GetLastWin32Error()})";
                        DestroyWindow(hwnd);
                        UnregisterClass(clsName, hInst);
                        ready.Set();
                        return;
                    }

                    rawBuf = Marshal.AllocHGlobal(RawInputBufferSize);
                    ready.Set();

                    try
                    {
                        if (!Volatile.Read(ref aborted))
                        {
                            while (GetMessage(out MSG msg, IntPtr.Zero, 0, 0) > 0)
                            {
                                TranslateMessage(ref msg);
                                DispatchMessage(ref msg);
                            }
                        }
                    }
                    finally
                    {
                        if (rawBuf != IntPtr.Zero)
                        {
                            Marshal.FreeHGlobal(rawBuf);
                            rawBuf = IntPtr.Zero;
                        }
                    }

                    rid[0].dwFlags = RIDEV_REMOVE;
                    rid[0].hwndTarget = IntPtr.Zero;
                    RegisterRawInputDevices(rid, 1, (uint)Marshal.SizeOf<RAWINPUTDEVICE>());
                    DestroyWindow(hwnd);
                    UnregisterClass(clsName, hInst);
                    GC.KeepAlive(wndProc);
                }
                finally
                {
                    ReleaseReady();
                }
            })
            {
                IsBackground = true,
                Priority = ThreadPriority.AboveNormal,
                Name = "RawInputPollingMonitor"
            };
            _msgThread.Start();
            bool signaled = ready.Wait(3000);
            if (!signaled || initError is not null)
            {
                Volatile.Write(ref aborted, true);
                if (_msgThreadId != 0)
                {
                    PostThreadMessage(_msgThreadId, WM_QUIT, IntPtr.Zero, IntPtr.Zero);
                }
                _active = false;
                _msgThread = null;
                _msgThreadId = 0;
                ReleaseReady();
                throw new InvalidOperationException(initError ?? "Timed out starting Raw Input message loop.");
            }
            ReleaseReady();

            _bus.Log("Native WM_INPUT Raw Input polling monitor started (filtered to supported GMMK 3 HE devices).");
            return SnapshotFromState(CopyStateNoLock());
        }
    }

    public RawPollingStatsDto Stop()
    {
        Thread? toJoin = null;
        RawPollingStatsDto snap;
        lock (_gate)
        {
            if (_active && _msgThreadId != 0)
            {
                PostThreadMessage(_msgThreadId, WM_QUIT, IntPtr.Zero, IntPtr.Zero);
                toJoin = _msgThread;
            }
            _active = false;
            _msgThread = null;
            _msgThreadId = 0;
            snap = SnapshotFromState(CopyStateNoLock());
        }
        toJoin?.Join(1000);
        _bus.Log("Native WM_INPUT Raw Input polling monitor stopped.");
        return snap;
    }

    public RawPollingStatsDto Reset()
    {
        lock (_gate)
        {
            ResetNoLock();
            return SnapshotFromState(CopyStateNoLock());
        }
    }

    public RawPollingStatsDto GetSnapshot()
    {
        (bool Active, int Total, int Filtered, double? Min, double[] Sub20, Dictionary<string, int> Buckets, List<double> Recent) copy;
        lock (_gate)
        {
            copy = CopyStateNoLock();
        }
        return SnapshotFromState(copy);
    }

    private void ResetNoLock()
    {
        _lastTimestamp = 0;
        _skipNextDelta = false;
        _totalEvents = 0;
        _filteredEvents = 0;
        _minDeltaMs = null;
        _sub20MsDeltas.Clear();
        _recentDeltas.Clear();
        foreach (string k in _buckets.Keys.ToList()) _buckets[k] = 0;
    }

    private bool IsTargetKeyboard(IntPtr hDevice)
    {
        if (hDevice == IntPtr.Zero) return false;
        return _deviceMatchCache.GetOrAdd(hDevice, dev =>
        {
            uint chars = 0;
            GetRawInputDeviceInfo(dev, RIDI_DEVICENAME, null, ref chars);
            if (chars == 0) return false;
            var sb = new StringBuilder((int)chars + 1);
            if (GetRawInputDeviceInfo(dev, RIDI_DEVICENAME, sb, ref chars) == uint.MaxValue) return false;
            string name = sb.ToString();
            foreach (var spec in Protocol.SupportedDevices)
            {
                if (name.Contains(spec.Filter, StringComparison.OrdinalIgnoreCase)) return true;
            }
            return false;
        });
    }

    private IntPtr HandleWndProc(IntPtr hWnd, uint msg, IntPtr wParam, IntPtr lParam, IntPtr rawBuf)
    {
        if (msg == WM_INPUT)
        {
            long now = Stopwatch.GetTimestamp();
            bool moreQueued = PeekMessage(out _, IntPtr.Zero, WM_INPUT, WM_INPUT, PM_NOREMOVE);
            bool matchedTarget = false;
            uint size = 0;
            uint hdrSize = (uint)Marshal.SizeOf<RAWINPUTHEADER>();
            uint rawKbSize = (uint)Marshal.SizeOf<RAWINPUT>();
            GetRawInputData(lParam, RID_INPUT, IntPtr.Zero, ref size, hdrSize);
            if (size >= hdrSize && size <= RawInputBufferSize && rawBuf != IntPtr.Zero)
            {
                if (GetRawInputData(lParam, RID_INPUT, rawBuf, ref size, hdrSize) == size)
                {
                    var hdr = Marshal.PtrToStructure<RAWINPUTHEADER>(rawBuf);
                    if (hdr.dwType == RIM_TYPEKEYBOARD && size >= rawKbSize && IsTargetKeyboard(hdr.hDevice))
                    {
                        matchedTarget = true;
                        RecordTimestamp(now, Stopwatch.Frequency, moreQueued);
                    }
                }
            }
            if (!matchedTarget)
            {
                lock (_gate)
                {
                    _skipNextDelta = false;
                }
            }
            return IntPtr.Zero;
        }
        return DefWindowProc(hWnd, msg, wParam, lParam);
    }

    internal void RecordTimestamp(long now, long ticksPerSecond, bool moreQueued)
    {
        (bool Active, int Total, int Filtered, double? Min, double[] Sub20, Dictionary<string, int> Buckets, List<double> Recent)? copy = null;
        lock (_gate)
        {
            _totalEvents++;
            bool coalesced = _skipNextDelta;
            _skipNextDelta = moreQueued;

            if (!coalesced)
            {
                if (_lastTimestamp != 0)
                {
                    double deltaMs = (now - _lastTimestamp) * 1000.0 / ticksPerSecond;
                    if (deltaMs >= 0.05)
                    {
                        _filteredEvents++;
                        if (_minDeltaMs is null || deltaMs < _minDeltaMs.Value) _minDeltaMs = deltaMs;
                        if (deltaMs <= 20.0)
                        {
                            _sub20MsDeltas.Enqueue(deltaMs);
                            while (_sub20MsDeltas.Count > MaxStoredDeltas) _sub20MsDeltas.Dequeue();
                        }

                        string bucket = deltaMs <= 0.18 ? "<=0.18ms (8k)"
                            : deltaMs <= 0.35 ? "0.18-0.35ms (4k)"
                            : deltaMs <= 0.65 ? "0.35-0.65ms (2k)"
                            : deltaMs <= 1.30 ? "0.65-1.30ms (1k)"
                            : deltaMs <= 4.00 ? "1.30-4.00ms"
                            : ">4.00ms";
                        _buckets[bucket]++;

                        _recentDeltas.Enqueue(Math.Round(deltaMs, 3));
                        while (_recentDeltas.Count > 24) _recentDeltas.Dequeue();
                        _lastTimestamp = now;
                    }
                }
                else
                {
                    _lastTimestamp = now;
                }
            }

            long ms = Environment.TickCount64;
            if (ms - _lastBroadcastMs >= 100)
            {
                _lastBroadcastMs = ms;
                copy = CopyStateNoLock();
            }
        }

        if (copy is not null)
        {
            var snap = SnapshotFromState(copy.Value);
            _bus.Publish(new LiveEventDto { Type = "raw_polling", PollingStats = snap });
        }
    }

    private (bool Active, int Total, int Filtered, double? Min, double[] Sub20, Dictionary<string, int> Buckets, List<double> Recent) CopyStateNoLock() =>
        (_active, _totalEvents, _filteredEvents, _minDeltaMs, _sub20MsDeltas.ToArray(), new Dictionary<string, int>(_buckets), _recentDeltas.ToList());

    private static RawPollingStatsDto SnapshotFromState(
        (bool Active, int Total, int Filtered, double? Min, double[] Sub20, Dictionary<string, int> Buckets, List<double> Recent) st)
    {
        double? p5 = null;
        int? estHz = null;
        if (st.Sub20.Length >= 5)
        {
            Array.Sort(st.Sub20);
            int idx = Math.Max(0, (int)Math.Floor(st.Sub20.Length * 0.05));
            p5 = Math.Round(st.Sub20[idx], 3);
        }

        double? basis = p5 ?? st.Min;
        if (basis is not null)
        {
            estHz = basis.Value <= 0.18 ? 8000
                : basis.Value <= 0.35 ? 4000
                : basis.Value <= 0.65 ? 2000
                : basis.Value <= 1.30 ? 1000
                : basis.Value <= 2.50 ? 500
                : basis.Value <= 5.00 ? 250
                : 125;
        }

        return new RawPollingStatsDto
        {
            Active = st.Active,
            TotalEvents = st.Total,
            FilteredEvents = st.Filtered,
            MinDeltaMs = st.Min is not null ? Math.Round(st.Min.Value, 3) : null,
            P5DeltaMs = p5,
            PeakHz = st.Min is not null && st.Min.Value > 0 ? Math.Round(1000.0 / st.Min.Value, 0) : null,
            EstimatedRateHz = estHz,
            Buckets = st.Buckets,
            RecentDeltasMs = st.Recent
        };
    }

    public void Dispose()
    {
        if (_active) Stop();
    }
}
