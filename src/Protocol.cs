namespace Gmmk3HeStudio;

public sealed record SupportedDeviceSpec(ushort Vid, ushort Pid, string Name, string Layout)
{
    public string Filter => $"VID_{Vid:X4}&PID_{Pid:X4}";
}

public static class Protocol
{
    public static readonly IReadOnlyList<SupportedDeviceSpec> SupportedDevices =
    [
        new(0x342D, 0xE3DF, "GMMK 3 HE 100 Wired ANSI", "100"),
        new(0x3794, 0xB31B, "GMMK 3 HE 100 Wired ANSI (Rev 2)", "100"),
        new(0x3794, 0xB308, "GMMK 3 HE 100 Wired ANSI (Rev 3)", "100"),
        new(0x342D, 0xE3DC, "GMMK 3 PRO HE 100 Wired ANSI", "100"),
        new(0x3794, 0xB312, "GMMK 3 PRO HE 100 Wired ANSI (Rev 2)", "100"),
        new(0x3794, 0xB302, "GMMK 3 PRO HE 100 Wired ANSI (Rev 3)", "100"),
        new(0x342D, 0xE3DE, "GMMK 3 HE 75 Wired ANSI", "75"),
        new(0x3794, 0xB31A, "GMMK 3 HE 75 Wired ANSI (Rev 2)", "75"),
        new(0x3794, 0xB307, "GMMK 3 HE 75 Wired ANSI (Rev 3)", "75"),
        new(0x342D, 0xE3DB, "GMMK 3 PRO HE 75 Wired ANSI", "75"),
        new(0x3794, 0xB311, "GMMK 3 PRO HE 75 Wired ANSI (Rev 2)", "75"),
        new(0x3794, 0xB301, "GMMK 3 PRO HE 75 Wired ANSI (Rev 3)", "75"),
        new(0x342D, 0xE3DD, "GMMK 3 HE 65 Wired ANSI", "65"),
        new(0x3794, 0xB319, "GMMK 3 HE 65 Wired ANSI (Rev 2)", "65"),
        new(0x3794, 0xB306, "GMMK 3 HE 65 Wired ANSI (Rev 3)", "65"),
        new(0x342D, 0xE3DA, "GMMK 3 PRO HE 65 Wired ANSI", "65"),
        new(0x3794, 0xB310, "GMMK 3 PRO HE 65 Wired ANSI (Rev 2)", "65"),
        new(0x3794, 0xB300, "GMMK 3 PRO HE 65 Wired ANSI (Rev 3)", "65")
    ];

    public const int ReportLength = 65;
    public const int TotalLedSlots = 168;
    public const int BadgeLedIndex = 102;
    public const int BadgeLedIndex75 = 84;
    public const int BadgeLedIndex65 = 86;
    public const int SidelightStartIndex = 128;
    public const int SidelightLedCount = 30;

    public const int DefaultDelayMs = 550;
    public const int PerKeyInitialDelayMs = 750;
    public const int PerKeyColorDelayMs = 150;
    public const int PerKeyModeDelayMs = 100;
    public const int ComplexKeystrokeDelayMs = 650;
    public const int DksKeystrokeDelayMs = 750;

    public static readonly IReadOnlyDictionary<string, byte> PhysicalKeyMap75 = new Dictionary<string, byte>(StringComparer.Ordinal)
    {
        ["Escape"] = 0, ["Backquote"] = 1, ["Tab"] = 2, ["CapsLock"] = 3, ["ShiftLeft"] = 4, ["ControlLeft"] = 5,
        ["F1"] = 12, ["Digit1"] = 7, ["KeyQ"] = 8, ["KeyA"] = 9, ["KeyZ"] = 16, ["MetaLeft"] = 17,
        ["F2"] = 18, ["Digit2"] = 13, ["KeyW"] = 14, ["KeyS"] = 15, ["KeyX"] = 22, ["AltLeft"] = 23,
        ["Digit3"] = 19, ["KeyE"] = 20, ["KeyD"] = 21, ["KeyC"] = 28,
        ["F3"] = 24, ["Digit4"] = 25, ["KeyR"] = 26, ["KeyF"] = 27, ["KeyV"] = 34, ["Space"] = 35,
        ["F4"] = 30, ["F5"] = 36, ["Digit5"] = 31, ["KeyT"] = 32, ["KeyG"] = 33, ["KeyB"] = 40,
        ["F6"] = 42, ["Digit6"] = 37, ["KeyY"] = 38, ["KeyH"] = 39, ["KeyN"] = 46,
        ["F7"] = 48, ["Digit7"] = 43, ["KeyU"] = 44, ["KeyJ"] = 45, ["KeyM"] = 52,
        ["F8"] = 54, ["Digit8"] = 49, ["KeyI"] = 50, ["KeyK"] = 51, ["Comma"] = 58, ["AltRight"] = 47,
        ["F9"] = 60, ["Digit9"] = 55, ["KeyO"] = 56, ["KeyL"] = 57, ["Period"] = 64,
        ["Digit0"] = 61, ["KeyP"] = 62, ["Semicolon"] = 63, ["Slash"] = 70, ["Fn"] = 53,
        ["F10"] = 66, ["Minus"] = 67, ["BracketLeft"] = 68, ["Quote"] = 69, ["ShiftRight"] = 76, ["ArrowLeft"] = 77,
        ["F11"] = 72, ["Equal"] = 73, ["BracketRight"] = 74,
        ["F12"] = 78, ["Backspace"] = 79, ["Backslash"] = 80, ["Enter"] = 81, ["ArrowUp"] = 82, ["ArrowDown"] = 83,
        ["Delete"] = 85, ["PageUp"] = 86, ["PageDown"] = 87, ["End"] = 88, ["ArrowRight"] = 89
    };

    public static readonly IReadOnlyDictionary<string, byte> PhysicalKeyMap65 = new Dictionary<string, byte>(StringComparer.Ordinal)
    {
        ["Escape"] = 1, ["Tab"] = 2, ["CapsLock"] = 3, ["ShiftLeft"] = 4, ["ControlLeft"] = 5,
        ["Digit1"] = 7, ["KeyQ"] = 8, ["KeyA"] = 9, ["KeyZ"] = 16, ["MetaLeft"] = 17,
        ["Digit2"] = 13, ["KeyW"] = 14, ["KeyS"] = 15, ["KeyX"] = 22, ["AltLeft"] = 23,
        ["Digit3"] = 19, ["KeyE"] = 20, ["KeyD"] = 21, ["KeyC"] = 28,
        ["Digit4"] = 25, ["KeyR"] = 26, ["KeyF"] = 27, ["KeyV"] = 34, ["Space"] = 35,
        ["Digit5"] = 31, ["KeyT"] = 32, ["KeyG"] = 33, ["KeyB"] = 40,
        ["Digit6"] = 37, ["KeyY"] = 38, ["KeyH"] = 39, ["KeyN"] = 46,
        ["Digit7"] = 43, ["KeyU"] = 44, ["KeyJ"] = 45, ["KeyM"] = 52,
        ["Digit8"] = 49, ["KeyI"] = 50, ["KeyK"] = 51, ["Comma"] = 58, ["AltRight"] = 47,
        ["Digit9"] = 55, ["KeyO"] = 56, ["KeyL"] = 57, ["Period"] = 64,
        ["Digit0"] = 61, ["KeyP"] = 62, ["Semicolon"] = 63, ["Slash"] = 70, ["Fn"] = 53,
        ["Minus"] = 67, ["BracketLeft"] = 68, ["Quote"] = 69, ["ShiftRight"] = 76, ["ArrowLeft"] = 77,
        ["Equal"] = 73, ["BracketRight"] = 74,
        ["Backspace"] = 79, ["Backslash"] = 80, ["Enter"] = 81, ["ArrowUp"] = 82, ["ArrowDown"] = 83,
        ["PageUp"] = 87, ["PageDown"] = 88, ["ArrowRight"] = 89
    };

    public static IReadOnlyDictionary<string, byte> GetPhysicalKeyMap(string? layout) => layout switch
    {
        "75" => PhysicalKeyMap75,
        "65" => PhysicalKeyMap65,
        _ => PhysicalKeyMap
    };

    public static int GetBadgeLedIndex(string? layout) => layout switch
    {
        "75" => BadgeLedIndex75,
        "65" => BadgeLedIndex65,
        _ => BadgeLedIndex
    };

    public static readonly IReadOnlyDictionary<string, byte> PhysicalKeyMap = new Dictionary<string, byte>(StringComparer.Ordinal)
    {
        ["Escape"] = 0, ["Backquote"] = 1, ["Tab"] = 2, ["CapsLock"] = 3, ["ShiftLeft"] = 4, ["ControlLeft"] = 5,
        ["F1"] = 12, ["Digit1"] = 7, ["KeyQ"] = 8, ["KeyA"] = 9, ["KeyZ"] = 16, ["MetaLeft"] = 17,
        ["F2"] = 18, ["Digit2"] = 13, ["KeyW"] = 14, ["KeyS"] = 15, ["KeyX"] = 22, ["AltLeft"] = 23,
        ["Digit3"] = 19, ["KeyE"] = 20, ["KeyD"] = 21, ["KeyC"] = 28,
        ["F3"] = 24, ["Digit4"] = 25, ["KeyR"] = 26, ["KeyF"] = 27, ["KeyV"] = 34, ["Space"] = 35,
        ["F4"] = 30, ["F5"] = 36, ["Digit5"] = 31, ["KeyT"] = 32, ["KeyG"] = 33, ["KeyB"] = 40,
        ["F6"] = 42, ["Digit6"] = 37, ["KeyY"] = 38, ["KeyH"] = 39, ["KeyN"] = 46,
        ["F7"] = 48, ["Digit7"] = 43, ["KeyU"] = 44, ["KeyJ"] = 45, ["KeyM"] = 52,
        ["F8"] = 54, ["Digit8"] = 49, ["KeyI"] = 50, ["KeyK"] = 51, ["Comma"] = 58, ["AltRight"] = 47,
        ["F9"] = 60, ["Digit9"] = 55, ["KeyO"] = 56, ["KeyL"] = 57, ["Period"] = 64,
        ["Digit0"] = 61, ["KeyP"] = 62, ["Semicolon"] = 63, ["Slash"] = 70, ["Fn"] = 53,
        ["F10"] = 66, ["Minus"] = 67, ["BracketLeft"] = 68, ["Quote"] = 69, ["ShiftRight"] = 76,
        ["F11"] = 72, ["Equal"] = 73, ["BracketRight"] = 74,
        ["F12"] = 78, ["Backspace"] = 79, ["Backslash"] = 80, ["Enter"] = 81,
        ["ContextMenu"] = 59, ["ControlRight"] = 65,
        ["PrintScreen"] = 84, ["Insert"] = 85, ["Delete"] = 86,
        ["ArrowLeft"] = 71, ["ScrollLock"] = 90, ["Home"] = 91, ["End"] = 92,
        ["ArrowUp"] = 82, ["ArrowDown"] = 77, ["Pause"] = 96, ["PageUp"] = 97, ["PageDown"] = 98, ["ArrowRight"] = 83,
        ["NumLock"] = 104, ["Numpad7"] = 87, ["Numpad4"] = 88, ["Numpad1"] = 89, ["Numpad0"] = 107,
        ["NumpadDivide"] = 110, ["Numpad8"] = 93, ["Numpad5"] = 94, ["Numpad2"] = 95,
        ["NumpadMultiply"] = 105, ["Numpad9"] = 99, ["Numpad6"] = 100, ["Numpad3"] = 101, ["NumpadDecimal"] = 106,
        ["NumpadSubtract"] = 111, ["NumpadAdd"] = 112, ["NumpadEnter"] = 113
    };

    public static readonly IReadOnlyDictionary<string, byte> HidKeyCodeMap = new Dictionary<string, byte>(StringComparer.Ordinal)
    {
        ["KeyA"] = 4, ["KeyB"] = 5, ["KeyC"] = 6, ["KeyD"] = 7, ["KeyE"] = 8, ["KeyF"] = 9, ["KeyG"] = 10,
        ["KeyH"] = 11, ["KeyI"] = 12, ["KeyJ"] = 13, ["KeyK"] = 14, ["KeyL"] = 15, ["KeyM"] = 16, ["KeyN"] = 17,
        ["KeyO"] = 18, ["KeyP"] = 19, ["KeyQ"] = 20, ["KeyR"] = 21, ["KeyS"] = 22, ["KeyT"] = 23, ["KeyU"] = 24,
        ["KeyV"] = 25, ["KeyW"] = 26, ["KeyX"] = 27, ["KeyY"] = 28, ["KeyZ"] = 29,
        ["Digit1"] = 30, ["Digit2"] = 31, ["Digit3"] = 32, ["Digit4"] = 33, ["Digit5"] = 34,
        ["Digit6"] = 35, ["Digit7"] = 36, ["Digit8"] = 37, ["Digit9"] = 38, ["Digit0"] = 39,
        ["Enter"] = 40, ["Escape"] = 41, ["Backspace"] = 42, ["Tab"] = 43, ["Space"] = 44,
        ["Minus"] = 45, ["Equal"] = 46, ["BracketLeft"] = 47, ["BracketRight"] = 48, ["Backslash"] = 49,
        ["Semicolon"] = 51, ["Quote"] = 52, ["Backquote"] = 53, ["Comma"] = 54, ["Period"] = 55, ["Slash"] = 56,
        ["CapsLock"] = 57,
        ["F1"] = 58, ["F2"] = 59, ["F3"] = 60, ["F4"] = 61, ["F5"] = 62, ["F6"] = 63,
        ["F7"] = 64, ["F8"] = 65, ["F9"] = 66, ["F10"] = 67, ["F11"] = 68, ["F12"] = 69,
        ["PrintScreen"] = 70, ["ScrollLock"] = 71, ["Pause"] = 72, ["Insert"] = 73, ["Home"] = 74,
        ["PageUp"] = 75, ["Delete"] = 76, ["End"] = 77, ["PageDown"] = 78,
        ["ArrowRight"] = 79, ["ArrowLeft"] = 80, ["ArrowDown"] = 81, ["ArrowUp"] = 82,
        ["NumLock"] = 83, ["NumpadDivide"] = 84, ["NumpadMultiply"] = 85, ["NumpadSubtract"] = 86,
        ["NumpadAdd"] = 87, ["NumpadEnter"] = 88,
        ["Numpad1"] = 89, ["Numpad2"] = 90, ["Numpad3"] = 91, ["Numpad4"] = 92, ["Numpad5"] = 93,
        ["Numpad6"] = 94, ["Numpad7"] = 95, ["Numpad8"] = 96, ["Numpad9"] = 97, ["Numpad0"] = 98, ["NumpadDecimal"] = 99,
        ["ControlLeft"] = 224, ["ShiftLeft"] = 225, ["AltLeft"] = 226, ["MetaLeft"] = 227,
        ["ControlRight"] = 228, ["ShiftRight"] = 229, ["AltRight"] = 230, ["ContextMenu"] = 101,
        ["MouseLeft"] = 240, ["MouseRight"] = 241, ["MouseMiddle"] = 242, ["MouseForward"] = 243, ["MouseBack"] = 244,
        ["None"] = 0
    };

    public static readonly IReadOnlyDictionary<string, byte[]> SpecialKeyCodeMap = new Dictionary<string, byte[]>(StringComparer.Ordinal)
    {
        ["MediaPlayPause"] = [3, 0, 205, 0],
        ["MediaStop"] = [3, 0, 183, 0],
        ["MediaMute"] = [3, 0, 226, 0],
        ["MediaVolumeUp"] = [3, 0, 233, 0],
        ["MediaVolumeDown"] = [3, 0, 234, 0],
        ["MediaTrackNext"] = [3, 0, 181, 0],
        ["MediaTrackPrevious"] = [3, 0, 182, 0],
        ["MediaPlayer"] = [3, 0, 131, 1],
        ["MouseScrollUp"] = [1, 0, 248, 255],
        ["MouseScrollDown"] = [1, 0, 248, 1],
        ["MouseScrollLeft"] = [1, 0, 245, 1],
        ["MouseScrollRight"] = [1, 0, 245, 255],
        ["ScreenBrightnessUp"] = [3, 0, 111, 0],
        ["ScreenBrightnessDown"] = [3, 0, 112, 0],
        ["ProfileCycleUp"] = [8, 0, 2, 0],
        ["ProfileCycleDown"] = [8, 0, 1, 0],
        ["LayerCycleUp"] = [8, 0, 4, 0],
        ["LayerCycleDown"] = [8, 0, 3, 0],
        ["LedBrightnessUp"] = [13, 2, 1, 0],
        ["LedBrightnessDown"] = [13, 2, 2, 0]
    };

    public static readonly IReadOnlyDictionary<string, byte> RotaryKeyMap100 = new Dictionary<string, byte>(StringComparer.Ordinal)
    {
        ["EncoderUp"] = 108,
        ["EncoderDown"] = 109,
        ["EncoderClick"] = 102
    };

    public static readonly IReadOnlyDictionary<string, byte> RotaryKeyMapCompact = new Dictionary<string, byte>(StringComparer.Ordinal)
    {
        ["EncoderUp"] = 59,
        ["EncoderDown"] = 65,
        ["EncoderClick"] = 84
    };

    public static IReadOnlyDictionary<string, byte> GetRotaryKeyMap(string? layout) => layout switch
    {
        "75" => RotaryKeyMapCompact,
        "65" => RotaryKeyMapCompact,
        _ => RotaryKeyMap100
    };

    public static bool IsRotaryKey(string? key) =>
        key is "EncoderUp" or "EncoderDown" or "EncoderClick";

    public static bool TryGetRemapPhysicalKey(string? layout, string? key, out byte phys)
    {
        phys = 0;
        if (string.IsNullOrEmpty(key)) return false;
        if (GetPhysicalKeyMap(layout).TryGetValue(key, out phys)) return true;
        return GetRotaryKeyMap(layout).TryGetValue(key, out phys);
    }

    public static byte[] GetDefaultKeyCode(string? key) => key switch
    {
        "EncoderUp" => EncodeDeviceKeyCode("MediaVolumeUp"),
        "EncoderDown" => EncodeDeviceKeyCode("MediaVolumeDown"),
        "EncoderClick" => EncodeDeviceKeyCode("MediaMute"),
        _ when !string.IsNullOrEmpty(key) && HidKeyCodeMap.ContainsKey(key) => EncodeDeviceKeyCode(key),
        _ => [0, 0, 0, 0]
    };

    public static bool IsValidOutputKey(string? key) =>
        !string.IsNullOrEmpty(key) && (HidKeyCodeMap.ContainsKey(key) || SpecialKeyCodeMap.ContainsKey(key));

    public static readonly IReadOnlyDictionary<string, byte> EffectMap = new Dictionary<string, byte>(StringComparer.OrdinalIgnoreCase)
    {
        ["LEDOFF"] = 0,
        ["None"] = 0,
        ["GloriousMode"] = 1,
        ["Wave1"] = 2,
        ["Wave2"] = 3,
        ["SpiralingWave"] = 4,
        ["AcidMode"] = 5,
        ["Breathing"] = 6,
        ["NormallyOn"] = 7,
        ["SingleColor"] = 7,
        ["RippleGraff"] = 8,
        ["PassWithoutTrace"] = 9,
        ["FastRunWithoutTrace"] = 10,
        ["Matrix2"] = 11,
        ["Matrix3"] = 12,
        ["Rainbow"] = 13,
        ["HeartbeatSensor"] = 14,
        ["DigitalTimes"] = 15,
        ["Kamehemeha"] = 16,
        ["Pingpong"] = 17,
        ["Surmount"] = 18
    };

    public static readonly IReadOnlyDictionary<byte, string> ReverseEffectMap = new Dictionary<byte, string>
    {
        [0] = "LEDOFF",
        [1] = "GloriousMode",
        [2] = "Wave1",
        [3] = "Wave2",
        [4] = "SpiralingWave",
        [5] = "AcidMode",
        [6] = "Breathing",
        [7] = "NormallyOn",
        [8] = "RippleGraff",
        [9] = "PassWithoutTrace",
        [10] = "FastRunWithoutTrace",
        [11] = "Matrix2",
        [12] = "Matrix3",
        [13] = "Rainbow",
        [14] = "HeartbeatSensor",
        [15] = "DigitalTimes",
        [16] = "Kamehemeha",
        [17] = "Pingpong",
        [18] = "Surmount"
    };

    public static readonly IReadOnlySet<string> MulticolorOnlyEffects = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    {
        "GloriousMode",
        "AcidMode",
        "Rainbow",
        "HeartbeatSensor"
    };

    public static readonly IReadOnlyDictionary<int, string> ActuationModeNames = new Dictionary<int, string>
    {
        [0] = "Comfort",
        [1] = "Sensitive",
        [2] = "Game",
        [3] = "Custom"
    };

    public static readonly IReadOnlyDictionary<int, byte> PollingRateMap = new Dictionary<int, byte>
    {
        [8000] = 0,
        [4000] = 1,
        [2000] = 2,
        [1000] = 3,
        [500] = 4,
        [250] = 5,
        [125] = 6
    };

    public static byte CalculateChecksum(ReadOnlySpan<byte> data)
    {
        int sum = 0;
        for (int i = 0; i < data.Length; i++)
        {
            sum += data[i];
        }
        return (byte)(255 - (sum & 255));
    }

    public static byte PackProfileAndLayer(int profileIndex, int layerIndex)
    {
        if (profileIndex < 0 || profileIndex > 2) throw new ArgumentOutOfRangeException(nameof(profileIndex));
        if (layerIndex < 0 || layerIndex > 2) throw new ArgumentOutOfRangeException(nameof(layerIndex));
        return (byte)(((layerIndex & 0x0F) << 4) | (profileIndex & 0x0F));
    }

    public static byte ActuationToTravel(double mm)
    {
        int fw = (int)Math.Round(mm * 10.0, MidpointRounding.AwayFromZero) - 1;
        return (byte)Math.Clamp(fw, 1, 40);
    }

    public static byte ActuationToDeadzone(double? mm)
    {
        if (mm is null) return 40;
        return ActuationToTravel(mm.Value);
    }

    public static byte ActuationToDks(double? mm)
    {
        if (mm is null) return 4;
        int fw = (int)Math.Round(mm.Value * 10.0, MidpointRounding.AwayFromZero) - 1;
        return (byte)Math.Clamp(fw, 4, 24);
    }

    public static (byte R, byte G, byte B) ParseHexColor(string hex)
    {
        string clean = (hex ?? "#FFFFFF").Trim().TrimStart('#');
        if (clean.Length != 6) throw new ArgumentException($"Invalid hex color: {hex}");
        return (
            Convert.ToByte(clean[0..2], 16),
            Convert.ToByte(clean[2..4], 16),
            Convert.ToByte(clean[4..6], 16)
        );
    }

    public static string SanitizeHexColor(string? hex, string fallback = "#FFFFFF")
    {
        if (string.IsNullOrWhiteSpace(hex)) return fallback;
        string clean = hex.Trim().TrimStart('#');
        if (clean.Length != 6) return fallback;
        for (int i = 0; i < 6; i++)
        {
            char c = clean[i];
            bool ok = (c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F');
            if (!ok) return fallback;
        }
        return "#" + clean.ToUpperInvariant();
    }

    public static void SanitizeStudioData(StudioData data)
    {
        data.ActiveProfileIndex = Math.Clamp(data.ActiveProfileIndex, 0, 2);
        foreach (var prof in data.Profiles)
        {
            prof.Name = string.IsNullOrWhiteSpace(prof.Name)
                ? $"Profile {prof.Index + 1}"
                : prof.Name.Trim()[..Math.Min(40, prof.Name.Trim().Length)];
            prof.ActiveLayerIndex = Math.Clamp(prof.ActiveLayerIndex, 0, 2);

            if (EffectMap.TryGetValue(prof.BaseLighting.Effect ?? "", out byte effByte) && ReverseEffectMap.TryGetValue(effByte, out string? canonEff))
                prof.BaseLighting.Effect = canonEff;
            else
                prof.BaseLighting.Effect = "NormallyOn";
            prof.BaseLighting.Color = SanitizeHexColor(prof.BaseLighting.Color, "#E6EDF7");
            prof.BaseLighting.Brightness = Math.Clamp(prof.BaseLighting.Brightness, 0, 100);
            prof.BaseLighting.Speed = Math.Clamp(prof.BaseLighting.Speed, 0, 100);

            prof.PerKeyLighting.Brightness = Math.Clamp(prof.PerKeyLighting.Brightness, 0, 100);
            prof.PerKeyLighting.Keys = prof.PerKeyLighting.Keys
                .Where(k => k is not null && !string.IsNullOrEmpty(k.Key) && (k.Key == "Badge" || k.Key == "Sidelight" || PhysicalKeyMap.ContainsKey(k.Key)))
                .GroupBy(k => k.Key)
                .Select(g =>
                {
                    var last = g.Last();
                    last.Color = SanitizeHexColor(last.Color, "#FF3B30");
                    return last;
                })
                .ToList();

            foreach (var layer in prof.Layers)
            {
                if (!PollingRateMap.ContainsKey(layer.PollingRateHz)) layer.PollingRateHz = 1000;
                layer.DebounceMs = Math.Clamp(layer.DebounceMs, 0, 20);
                layer.Actuation.DeadzoneMm = Math.Round(Math.Clamp(layer.Actuation.DeadzoneMm, 0.1, 4.0), 1);
                layer.Actuation.Global.PressMm = Math.Round(Math.Clamp(layer.Actuation.Global.PressMm, 0.1, 4.0), 1);
                layer.Actuation.Global.RtPressMm = Math.Round(Math.Clamp(layer.Actuation.Global.RtPressMm, 0.1, 4.0), 1);
                layer.Actuation.Global.RtReleaseMm = Math.Round(Math.Clamp(layer.Actuation.Global.RtReleaseMm, 0.1, 4.0), 1);

                layer.Actuation.PerKey = layer.Actuation.PerKey
                    .Where(k => k is not null && !string.IsNullOrEmpty(k.Key) && PhysicalKeyMap.ContainsKey(k.Key))
                    .GroupBy(k => k.Key)
                    .Select(g =>
                    {
                        var last = g.Last();
                        last.PressMm = Math.Round(Math.Clamp(last.PressMm, 0.1, 4.0), 1);
                        last.RtPressMm = Math.Round(Math.Clamp(last.RtPressMm, 0.1, 4.0), 1);
                        last.RtReleaseMm = Math.Round(Math.Clamp(last.RtReleaseMm, 0.1, 4.0), 1);
                        return last;
                    })
                    .ToList();

                layer.Keybindings.Remaps = layer.Keybindings.Remaps
                    .Where(r => r is not null && !string.IsNullOrEmpty(r.SourceKey) && (PhysicalKeyMap.ContainsKey(r.SourceKey) || IsRotaryKey(r.SourceKey)) && IsValidOutputKey(r.TargetKey))
                    .GroupBy(r => r.SourceKey)
                    .Select(g =>
                    {
                        var last = g.Last();
                        bool allowMods = !SpecialKeyCodeMap.ContainsKey(last.TargetKey) && last.TargetKey != "None" && !last.TargetKey.StartsWith("Mouse", StringComparison.Ordinal);
                        if (!allowMods || string.IsNullOrEmpty(last.Modifier1) || !HidKeyCodeMap.ContainsKey(last.Modifier1)) last.Modifier1 = null;
                        if (!allowMods || string.IsNullOrEmpty(last.Modifier2) || !HidKeyCodeMap.ContainsKey(last.Modifier2)) last.Modifier2 = null;
                        return last;
                    })
                    .ToList();
                layer.Keybindings.ModTaps = layer.Keybindings.ModTaps
                    .Where(m => m is not null && !string.IsNullOrEmpty(m.TriggerKey) && PhysicalKeyMap.ContainsKey(m.TriggerKey) && IsValidOutputKey(m.TapKey))
                    .GroupBy(m => m.TriggerKey)
                    .Select(g =>
                    {
                        var last = g.Last();
                        last.HoldTimeoutMs = Math.Clamp(last.HoldTimeoutMs, 10, 1000);
                        if (!IsValidOutputKey(last.HoldKey))
                            last.HoldKey = HidKeyCodeMap.ContainsKey(last.TriggerKey) ? last.TriggerKey : last.TapKey;
                        return last;
                    })
                    .ToList();
                layer.Keybindings.Toggles = layer.Keybindings.Toggles
                    .Where(t => t is not null && !string.IsNullOrEmpty(t.TriggerKey) && PhysicalKeyMap.ContainsKey(t.TriggerKey) && IsValidOutputKey(t.ToggleKey) && HidKeyCodeMap.ContainsKey(t.TriggerKey))
                    .GroupBy(t => t.TriggerKey)
                    .Select(g =>
                    {
                        var last = g.Last();
                        last.ToggleType = Math.Clamp(last.ToggleType, 0, 1);
                        return last;
                    })
                    .ToList();
                layer.Keybindings.Dks = layer.Keybindings.Dks
                    .Where(d => d is not null && !string.IsNullOrEmpty(d.TriggerKey) && PhysicalKeyMap.ContainsKey(d.TriggerKey))
                    .GroupBy(d => d.TriggerKey)
                    .Select(g =>
                    {
                        var last = g.Last();
                        last.StageOneMm = Math.Round(Math.Clamp(last.StageOneMm, 0.5, 2.5), 1);
                        static DksPointAction? CleanPt(DksPointAction? pt) =>
                            pt is not null && IsValidOutputKey(pt.Key) ? pt : null;
                        last.StageOnePress = CleanPt(last.StageOnePress);
                        last.StageTwoPress = CleanPt(last.StageTwoPress);
                        last.StageTwoRelease = CleanPt(last.StageTwoRelease);
                        last.StageOneRelease = CleanPt(last.StageOneRelease);
                        return last;
                    })
                    .ToList();
            }
        }
    }

    public static byte[] EncodeDeviceKeyCode(string? targetKey, string? modifier1 = null, string? modifier2 = null)
    {
        if (!string.IsNullOrEmpty(targetKey) && SpecialKeyCodeMap.TryGetValue(targetKey, out byte[]? special))
        {
            return [special[0], special[1], special[2], special[3]];
        }

        byte mapped = 0;
        bool isMouse = false;
        if (!string.IsNullOrEmpty(targetKey))
        {
            if (!HidKeyCodeMap.TryGetValue(targetKey, out mapped))
                throw new ArgumentException($"Unknown target key: {targetKey}");
            isMouse = targetKey.StartsWith("Mouse", StringComparison.Ordinal);
        }

        byte mod1 = 0;
        byte mod2 = 0;
        if (!string.IsNullOrEmpty(modifier1) && HidKeyCodeMap.TryGetValue(modifier1, out var m1)) mod1 = m1;
        if (!string.IsNullOrEmpty(modifier2) && HidKeyCodeMap.TryGetValue(modifier2, out var m2)) mod2 = m2;

        byte[] data;
        if (mod1 != 0 && mod2 != 0)
            data = [0, mod1, mod2, mapped];
        else if (mod1 != 0)
            data = [0, mod1, mapped, 0];
        else if (mod2 != 0)
            data = [0, mod2, mapped, 0];
        else
            data = [0, 0, mapped, 0];

        if (isMouse) data[0] = 1;
        return data;
    }

    public static byte[] BuildGetProfileIndex()
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 133;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static (int ProfileIndex, int LayerIndex) ParseProfileIndexResponse(ReadOnlySpan<byte> report)
    {
        int offset = report.Length >= 4 && report[0] == 0 && report[1] == 133 ? 1 : 0;
        if (report.Length < offset + 3 || report[offset] != 133)
            throw new InvalidDataException($"Unexpected GetProfileIndex response: {Convert.ToHexString(report[..Math.Min(10, report.Length)])}");
        int profile = Math.Clamp((int)report[offset + 1], 0, 2);
        int layer = Math.Clamp((int)report[offset + 2], 0, 2);
        return (profile, layer);
    }

    public static byte[] BuildSetProfileIndex(int profileIndex, int layerIndex)
    {
        if (profileIndex < 0 || profileIndex > 2) throw new ArgumentOutOfRangeException(nameof(profileIndex));
        if (layerIndex < 0 || layerIndex > 2) throw new ArgumentOutOfRangeException(nameof(layerIndex));
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 5;
        pkt[2] = (byte)profileIndex;
        pkt[3] = (byte)layerIndex;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static byte[] BuildGetFwVersion(byte opcode)
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = opcode;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static string? ParseFwVersionResponse(ReadOnlySpan<byte> report)
    {
        int offset = report.Length >= 4 && report[0] == 0 && (report[1] is 240 or 128 or 174) ? 1 : 0;
        if (report.Length < offset + 3) return null;
        byte cmd = report[offset];
        ushort ver = (ushort)(report[offset + 1] | (report[offset + 2] << 8));
        return cmd switch
        {
            240 => $"KBv{ver:x}",
            128 => $"RFv{ver:x}",
            174 => $"LEDv{ver:x}",
            _ => null
        };
    }

    public static byte[] BuildSetCustomActuationMode()
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 29;
        pkt[2] = 3;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static byte[] BuildGetActuationMode()
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 0x9D;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static (int ModeCode, string ModeName)? ParseActuationModeResponse(ReadOnlySpan<byte> report)
    {
        int offset = report.Length >= 9 && report[0] == 0 && report[1] == 0x9D ? 1 : 0;
        if (report.Length < offset + 8 || report[offset] != 0x9D) return null;

        byte mode = report[offset + 1];
        byte echoChecksum = CalculateChecksum([0x9D, 0, 0, 0, 0, 0, 0]);
        if (mode == 0 && report[offset + 7] == echoChecksum) return null;
        if (mode > 10) return null;

        string name = ActuationModeNames.TryGetValue(mode, out string? known) ? known : $"Mode {mode}";
        return (mode, name);
    }

    public static byte[] BuildGetBaseLighting(byte readOpcode)
    {
        if (readOpcode is not (0x87 or 0x88))
            throw new ArgumentOutOfRangeException(nameof(readOpcode), "Expected 0x87 (Base LED) or 0x88 (Side LED).");
        byte[] pkt = new byte[ReportLength];
        pkt[1] = readOpcode;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static BaseLightingConfig? ParseBaseLightingResponse(byte expectedOpcode, ReadOnlySpan<byte> report)
    {
        int offset = report.Length >= 9 && report[0] == 0 && report[1] == expectedOpcode ? 1 : 0;
        if (report.Length < offset + 8 || report[offset] != expectedOpcode) return null;

        byte effectByte = report[offset + 1];
        byte speedRaw = report[offset + 2];
        byte brightRaw = report[offset + 3];
        byte option = report[offset + 4];
        byte r = report[offset + 5];
        byte g = report[offset + 6];
        byte b = report[offset + 7];

        byte echoChecksum = CalculateChecksum([expectedOpcode, 0, 0, 0, 0, 0, 0]);
        if (effectByte == 0 && speedRaw == 0 && brightRaw == 0 && option == 0 && r == 0 && g == 0 && b == echoChecksum)
            return null;

        if (!ReverseEffectMap.TryGetValue(effectByte, out string? effectName)) return null;
        int speedPct = Math.Clamp((20 - Math.Clamp((int)speedRaw, 0, 20)) * 5, 0, 100);
        int brightPct = brightRaw >= 19 ? 100 : Math.Clamp((int)brightRaw * 5, 0, 100);
        bool multicolor = (option & 0x0F) == 8 || MulticolorOnlyEffects.Contains(effectName);

        return new BaseLightingConfig
        {
            Effect = effectName,
            Multicolor = multicolor,
            Color = $"#{r:X2}{g:X2}{b:X2}",
            Brightness = brightPct,
            Speed = speedPct
        };
    }

    public static byte[] BuildActuationReport(
        int profileIndex,
        int layerIndex,
        bool isPerKey,
        byte physicalKey,
        double pressMm,
        bool rapidTrigger,
        double rtPressMm,
        double rtReleaseMm,
        double? deadzoneMm)
    {
        byte[] pkt = new byte[ReportLength];
        byte travel = ActuationToTravel(pressMm);
        pkt[1] = 26;
        pkt[2] = PackProfileAndLayer(profileIndex, layerIndex);
        pkt[3] = 0;
        pkt[4] = (byte)(rapidTrigger ? 128 : 0);
        pkt[5] = travel;
        pkt[6] = (byte)(isPerKey ? 0 : 1);
        pkt[7] = isPerKey ? physicalKey : (byte)0;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        pkt[9] = travel;
        if (rapidTrigger)
        {
            pkt[10] = ActuationToTravel(rtPressMm);
            pkt[11] = ActuationToTravel(rtReleaseMm);
        }
        pkt[26] = ActuationToDeadzone(deadzoneMm);
        return pkt;
    }

    public static (byte[] MainLed, byte[] SideLed) BuildBaseLightingReports(BaseLightingConfig cfg)
    {
        if (!EffectMap.TryGetValue(cfg.Effect, out byte effect))
            throw new ArgumentException($"Unknown lighting effect: {cfg.Effect}");

        int speedPct = Math.Clamp(cfg.Speed, 0, 100);
        int brightPct = Math.Clamp(cfg.Brightness, 0, 100);
        byte speed = (byte)(20 - (int)Math.Ceiling(speedPct / 100.0 * 20.0));
        byte brightness = brightPct == 0 ? (byte)0 : (byte)Math.Clamp((int)Math.Ceiling(brightPct / 100.0 * 20.0), 1, 19);
        bool useRgbMode = cfg.Multicolor || MulticolorOnlyEffects.Contains(cfg.Effect);
        byte option = (byte)(useRgbMode ? 8 : 9);
        var (r, g, b) = ParseHexColor(cfg.Color);

        byte[] BuildOp(byte op)
        {
            byte[] pkt = new byte[ReportLength];
            pkt[1] = op;
            pkt[2] = effect;
            pkt[3] = speed;
            pkt[4] = brightness;
            pkt[5] = option;
            pkt[6] = r;
            pkt[7] = g;
            pkt[8] = b;
            pkt[9] = CalculateChecksum(pkt.AsSpan(1, 8));
            return pkt;
        }

        return (BuildOp(7), BuildOp(8));
    }

    public static (List<byte[]> ColorPages, List<byte[]> ModePages) BuildPerKeyLightingReports(PerKeyLightingConfig cfg, string? layout = "100")
    {
        var keyMap = GetPhysicalKeyMap(layout);
        int badgeIdx = GetBadgeLedIndex(layout);
        byte[] colorFlat = new byte[TotalLedSlots * 3];
        byte[] modes = new byte[TotalLedSlots];
        double scale = Math.Clamp(cfg.Brightness, 0, 100) / 100.0;

        foreach (var entry in cfg.Keys)
        {
            var (rawR, rawG, rawB) = ParseHexColor(entry.Color);
            byte r = (byte)Math.Round(rawR * scale);
            byte g = (byte)Math.Round(rawG * scale);
            byte b = (byte)Math.Round(rawB * scale);
            byte mode = (byte)(entry.Breathing ? 2 : 1);

            if (entry.Key == "Badge")
            {
                colorFlat[badgeIdx * 3] = r;
                colorFlat[badgeIdx * 3 + 1] = g;
                colorFlat[badgeIdx * 3 + 2] = b;
                modes[badgeIdx] = mode;
            }
            else if (entry.Key == "Sidelight")
            {
                for (int i = SidelightStartIndex; i < SidelightStartIndex + SidelightLedCount; i++)
                {
                    colorFlat[i * 3] = r;
                    colorFlat[i * 3 + 1] = g;
                    colorFlat[i * 3 + 2] = b;
                    modes[i] = mode;
                }
            }
            else if (!string.IsNullOrEmpty(entry.Key) && keyMap.TryGetValue(entry.Key, out byte idx))
            {
                colorFlat[idx * 3] = r;
                colorFlat[idx * 3 + 1] = g;
                colorFlat[idx * 3 + 2] = b;
                modes[idx] = mode;
            }
            else
            {
                continue;
            }
        }

        var colorPages = new List<byte[]>(9);
        for (int page = 0; page < 9; page++)
        {
            byte[] pkt = new byte[ReportLength];
            pkt[1] = 12;
            pkt[3] = 128;
            pkt[4] = 1;
            pkt[5] = (byte)page;
            pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
            Buffer.BlockCopy(colorFlat, page * 56, pkt, 9, 56);
            colorPages.Add(pkt);
        }

        var modePages = new List<byte[]>(3);
        for (int page = 0; page < 3; page++)
        {
            byte[] pkt = new byte[ReportLength];
            pkt[1] = 81;
            pkt[2] = (byte)page;
            pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
            Buffer.BlockCopy(modes, page * 56, pkt, 9, 56);
            modePages.Add(pkt);
        }

        return (colorPages, modePages);
    }

    public static byte[] BuildSetKeystroke(
        int profileIndex,
        int layerIndex,
        byte physicalKey,
        byte[] keyCode4,
        byte subIndex)
    {
        if (keyCode4.Length != 4) throw new ArgumentException("keycode must be 4 bytes");
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 19;
        pkt[2] = (byte)profileIndex;
        pkt[3] = physicalKey;
        pkt[4] = (byte)layerIndex;
        pkt[5] = subIndex;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        Buffer.BlockCopy(keyCode4, 0, pkt, 9, 4);
        return pkt;
    }

    public static byte[] BuildModTapMagnetism(int profileIndex, int layerIndex, byte physicalKey, int holdTimeoutMs)
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 26;
        pkt[2] = PackProfileAndLayer(profileIndex, layerIndex);
        pkt[3] = 0;
        pkt[4] = 3;
        pkt[7] = physicalKey;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        int clamped = Math.Clamp(holdTimeoutMs, 10, 1000);
        pkt[17] = (byte)Math.Ceiling(clamped / 1000.0 * 100.0);
        return pkt;
    }

    public static byte[] BuildToggleMagnetism(int profileIndex, int layerIndex, byte physicalKey, int toggleType)
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 26;
        pkt[2] = PackProfileAndLayer(profileIndex, layerIndex);
        pkt[3] = 0;
        pkt[4] = (byte)(4 + Math.Clamp(toggleType, 0, 1));
        pkt[7] = physicalKey;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static byte[] BuildDksMagnetism(int profileIndex, int layerIndex, byte physicalKey, DksBinding dks)
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 26;
        pkt[2] = PackProfileAndLayer(profileIndex, layerIndex);
        pkt[3] = 0;
        pkt[4] = 2;
        pkt[6] = 0;
        pkt[7] = physicalKey;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        pkt[12] = ActuationToDks(dks.StageOneMm);

        static byte ActionMode(DksPointAction? a) => a is null || string.IsNullOrEmpty(a.Key) ? (byte)0 : (a.Continuous ? (byte)2 : (byte)1);
        pkt[13] = ActionMode(dks.StageOnePress);
        pkt[14] = (byte)(ActionMode(dks.StageTwoPress) << 2);
        pkt[15] = (byte)(ActionMode(dks.StageTwoRelease) << 4);
        pkt[16] = (byte)(ActionMode(dks.StageOneRelease) << 6);
        return pkt;
    }

    public static byte[] BuildClearHeKey(int profileIndex, int layerIndex, byte physicalKey)
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 26;
        pkt[2] = PackProfileAndLayer(profileIndex, layerIndex);
        pkt[7] = physicalKey;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static byte[] BuildPollingRate(int profileIndex, int pollingRateHz)
    {
        if (!PollingRateMap.TryGetValue(pollingRateHz, out byte fwRate))
            throw new ArgumentException($"Unsupported polling rate: {pollingRateHz}");
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 4;
        pkt[2] = (byte)profileIndex;
        pkt[3] = fwRate;
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static byte[] BuildDebounce(int debounceMs)
    {
        int clamped = Math.Clamp(debounceMs, 0, 20);
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 17;
        pkt[3] = (byte)Math.Round(clamped / 5.0, MidpointRounding.AwayFromZero);
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static byte[] BuildVisualization(bool enabled)
    {
        byte[] pkt = new byte[ReportLength];
        pkt[1] = 27;
        pkt[2] = (byte)(enabled ? 1 : 0);
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }

    public static byte[] BuildCalibration(int stage)
    {
        if (stage < 1 || stage > 4) throw new ArgumentOutOfRangeException(nameof(stage));
        byte[] pkt = new byte[ReportLength];
        pkt[1] = (byte)(stage is 1 or 2 ? 28 : 30);
        pkt[2] = (byte)(stage is 1 or 3 ? 1 : 0);
        pkt[8] = CalculateChecksum(pkt.AsSpan(1, 7));
        return pkt;
    }
}
