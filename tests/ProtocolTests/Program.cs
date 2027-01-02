using System.Text.RegularExpressions;
using Gmmk3HeStudio;

int passed = 0;
int failed = 0;

void AssertEq<T>(T expected, T actual, string name)
{
    if (EqualityComparer<T>.Default.Equals(expected, actual))
    {
        passed++;
    }
    else
    {
        failed++;
        Console.Error.WriteLine($"FAIL [{name}]: expected={expected}, actual={actual}");
    }
}

{
    byte[] p = Protocol.BuildSetCustomActuationMode();
    AssertEq(65, p.Length, "0x1D len");
    AssertEq((byte)0, p[0], "0x1D reportId");
    AssertEq((byte)29, p[1], "0x1D op");
    AssertEq((byte)3, p[2], "0x1D mode");
    AssertEq((byte)0xDF, p[8], "0x1D checksum");
}

{
    byte[] p = Protocol.BuildActuationReport(0, 0, false, 0, 2.0, false, 0.2, 0.3, 3.7);
    AssertEq(65, p.Length, "Global 0x1A len");
    AssertEq((byte)26, p[1], "Global op");
    AssertEq((byte)0, p[2], "Global packed P0/L0");
    AssertEq((byte)0, p[4], "Global RT off");
    AssertEq((byte)19, p[5], "Global 2.0mm travel=19");
    AssertEq((byte)1, p[6], "Global flag=1");
    AssertEq((byte)0, p[7], "Global key=0");
    AssertEq((byte)0xD1, p[8], "Global checksum");
    AssertEq((byte)19, p[9], "Global travel echo=19");
    AssertEq((byte)36, p[26], "Global deadzone 3.7mm=36");
}

{
    byte[] p = Protocol.BuildActuationReport(0, 0, true, Protocol.PhysicalKeyMap["KeyW"], 0.7, true, 0.1, 0.3, null);
    AssertEq((byte)128, p[4], "KeyW RT on=128");
    AssertEq((byte)6, p[5], "KeyW 0.7mm=6");
    AssertEq((byte)0, p[6], "KeyW perKey flag=0");
    AssertEq((byte)14, p[7], "KeyW phys=14");
    AssertEq((byte)0x51, p[8], "KeyW checksum");
    AssertEq((byte)6, p[9], "KeyW travel echo=6");
    AssertEq((byte)1, p[10], "KeyW rtPress 0.1mm=1");
    AssertEq((byte)2, p[11], "KeyW rtRelease 0.3mm=2");
    AssertEq((byte)40, p[26], "KeyW default deadzone=40");
}

{
    var (mainLed, sideLed) = Protocol.BuildBaseLightingReports(new BaseLightingConfig
    {
        Effect = "NormallyOn",
        Multicolor = false,
        Color = "#FFFFFF",
        Brightness = 80,
        Speed = 50
    });
    AssertEq(65, mainLed.Length, "Base main len");
    AssertEq((byte)7, mainLed[1], "Base main op=7");
    AssertEq((byte)7, mainLed[2], "Base NormallyOn eff=7");
    AssertEq((byte)10, mainLed[3], "Base speed 50%=10");
    AssertEq((byte)16, mainLed[4], "Base bri 80%=16");
    AssertEq((byte)9, mainLed[5], "Base Customize=9");
    AssertEq((byte)255, mainLed[6], "Base R=255");
    AssertEq((byte)255, mainLed[7], "Base G=255");
    AssertEq((byte)255, mainLed[8], "Base B=255");
    AssertEq(Protocol.CalculateChecksum(mainLed.AsSpan(1, 8)), mainLed[9], "Base main chk at [9]");
    AssertEq((byte)8, sideLed[1], "Base side op=8");
    AssertEq(Protocol.CalculateChecksum(sideLed.AsSpan(1, 8)), sideLed[9], "Base side chk at [9]");
}

{
    var (colors, modes) = Protocol.BuildPerKeyLightingReports(new PerKeyLightingConfig
    {
        Keys = [
            new PerKeyLedEntry { Key = "KeyW", Color = "#112233", Breathing = false },
            new PerKeyLedEntry { Key = "Badge", Color = "#4F036A", Breathing = true }
        ]
    });
    AssertEq(9, colors.Count, "PerKey 9 color pages");
    AssertEq(3, modes.Count, "PerKey 3 mode pages");
    AssertEq((byte)0x11, colors[0][9 + 42], "KeyW R");
    AssertEq((byte)0x22, colors[0][9 + 43], "KeyW G");
    AssertEq((byte)0x33, colors[0][9 + 44], "KeyW B");
    AssertEq((byte)1, modes[0][9 + 14], "KeyW static mode=1");
    AssertEq((byte)0x4F, colors[5][9 + 26], "Badge R");
    AssertEq((byte)0x03, colors[5][9 + 27], "Badge G");
    AssertEq((byte)0x6A, colors[5][9 + 28], "Badge B");
    AssertEq((byte)2, modes[1][9 + 46], "Badge breathing mode=2");
}

{
    byte[] c1 = Protocol.BuildCalibration(1);
    byte[] c2 = Protocol.BuildCalibration(2);
    byte[] c3 = Protocol.BuildCalibration(3);
    byte[] c4 = Protocol.BuildCalibration(4);
    AssertEq(65, c1.Length, "Cal1 len=65");
    AssertEq((byte)28, c1[1], "Cal1 op=28"); AssertEq((byte)1, c1[2], "Cal1 val=1");
    AssertEq((byte)28, c2[1], "Cal2 op=28"); AssertEq((byte)0, c2[2], "Cal2 val=0");
    AssertEq((byte)30, c3[1], "Cal3 op=30"); AssertEq((byte)1, c3[2], "Cal3 val=1");
    AssertEq((byte)30, c4[1], "Cal4 op=30"); AssertEq((byte)0, c4[2], "Cal4 val=0");
}

{
    byte[] code4 = Protocol.EncodeDeviceKeyCode("KeyC", "ControlLeft");
    AssertEq((byte)0, code4[0], "Remap b0");
    AssertEq((byte)224, code4[1], "Remap mod=LCtrl");
    AssertEq((byte)6, code4[2], "Remap key=KeyC");
    AssertEq((byte)0, code4[3], "Remap b3");

    byte[] ks = Protocol.BuildSetKeystroke(0, 1, 9, code4, 0);
    AssertEq((byte)19, ks[1], "Keystroke op=19");
    AssertEq((byte)9, ks[3], "Keystroke phys=9");
    AssertEq((byte)1, ks[4], "Keystroke layer=1");
    AssertEq((byte)224, ks[10], "Keystroke payload mod");

    byte[] mt = Protocol.BuildModTapMagnetism(0, 0, 3, 200);
    AssertEq((byte)3, mt[4], "ModTap mode=3");
    AssertEq((byte)20, mt[17], "ModTap 200ms=20");

    byte[] tg = Protocol.BuildToggleMagnetism(0, 0, 4, 1);
    AssertEq((byte)5, tg[4], "Toggle mode=5");

    byte[] dks = Protocol.BuildDksMagnetism(0, 0, 14, new DksBinding
    {
        TriggerKey = "KeyW",
        StageOneMm = 1.0,
        StageOnePress = new DksPointAction { Key = "KeyW", Continuous = true },
        StageTwoPress = new DksPointAction { Key = "ShiftLeft", Continuous = false }
    });
    AssertEq((byte)2, dks[4], "DKS mode=2");
    AssertEq((byte)9, dks[12], "DKS stage1 1.0mm=9");
    AssertEq((byte)2, dks[13], "DKS s1p continuous=2");
    AssertEq((byte)4, dks[14], "DKS s2p tap=1<<2=4");
}

{
    var (pr, ly) = Protocol.ParseProfileIndexResponse([0x00, 0x85, 0x01, 0x02, 0x00, 0x00, 0x00, 0x00, 0x77]);
    AssertEq(1, pr, "Parse profile=1");
    AssertEq(2, ly, "Parse layer=2");
    AssertEq("KBv103", Protocol.ParseFwVersionResponse([0x00, 0xF0, 0x03, 0x01]), "Parse KBv103");
}

{
    var (dimColors, _) = Protocol.BuildPerKeyLightingReports(new PerKeyLightingConfig
    {
        Brightness = 50,
        Keys = [new PerKeyLedEntry { Key = "KeyW", Color = "#C86432", Breathing = false }]
    });
    AssertEq((byte)100, dimColors[0][9 + 42], "50% bri KeyW R=100");
    AssertEq((byte)50, dimColors[0][9 + 43], "50% bri KeyW G=50");
    AssertEq((byte)25, dimColors[0][9 + 44], "50% bri KeyW B=25");

    AssertEq("#FFFFFF", Protocol.SanitizeHexColor("not-a-color", "#FFFFFF"), "Sanitize bad hex");
    AssertEq("#AABBCC", Protocol.SanitizeHexColor("aabbcc"), "Sanitize lowercase hex");

    var dirty = new StudioData
    {
        ActiveProfileIndex = 99,
        Profiles =
        [
            new KeyboardProfile
            {
                Index = 0,
                Name = "   ",
                ActiveLayerIndex = -5,
                BaseLighting = new BaseLightingConfig { Effect = "InvalidEffect", Color = "bad", Brightness = 200, Speed = -10 },
                PerKeyLighting = new PerKeyLightingConfig
                {
                    Brightness = 150,
                    Keys = [
                        new PerKeyLedEntry { Key = "KeyW", Color = "ff00aa" },
                        new PerKeyLedEntry { Key = "FakeKey", Color = "#111111" }
                    ]
                },
                Layers =
                [
                    new KeyboardLayer
                    {
                        Index = 0,
                        PollingRateHz = 9999,
                        DebounceMs = 50,
                        Actuation = new ActuationConfig
                        {
                            DeadzoneMm = 9.0,
                            Global = new GlobalActuationConfig { PressMm = 0.0, RtPressMm = 5.0, RtReleaseMm = -1.0 },
                            PerKey = [new PerKeyActuationConfig { Key = "FakeKey", PressMm = 1.0 }, new PerKeyActuationConfig { Key = "KeyW", PressMm = 0.05 }]
                        }
                    }
                ]
            }
        ]
    };
    Protocol.SanitizeStudioData(dirty);
    AssertEq(2, dirty.ActiveProfileIndex, "Clamp ActiveProfileIndex");
    AssertEq("Profile 1", dirty.Profiles[0].Name, "Default empty profile name");
    AssertEq("NormallyOn", dirty.Profiles[0].BaseLighting.Effect, "Sanitize invalid effect");
    AssertEq("#E6EDF7", dirty.Profiles[0].BaseLighting.Color, "Sanitize invalid base color");
    AssertEq(100, dirty.Profiles[0].BaseLighting.Brightness, "Clamp base brightness");
    AssertEq(1, dirty.Profiles[0].PerKeyLighting.Keys.Count, "Drop invalid lighting key");
    AssertEq("#FF00AA", dirty.Profiles[0].PerKeyLighting.Keys[0].Color, "Normalize per-key color");
    AssertEq(1000, dirty.Profiles[0].Layers[0].PollingRateHz, "Sanitize polling rate");
    AssertEq(20, dirty.Profiles[0].Layers[0].DebounceMs, "Clamp debounce");
    AssertEq(0.1, dirty.Profiles[0].Layers[0].Actuation.Global.PressMm, "Clamp global press min");
    AssertEq(1, dirty.Profiles[0].Layers[0].Actuation.PerKey.Count, "Drop invalid actuation key");
    AssertEq(0.1, dirty.Profiles[0].Layers[0].Actuation.PerKey[0].PressMm, "Clamp per-key press min");

    dirty.Profiles[0].Layers[0].Keybindings.ModTaps = [
        new ModTapBinding { TriggerKey = "KeyW", TapKey = "KeyW", HoldKey = "BadKey", HoldTimeoutMs = 9999 }
    ];
    dirty.Profiles[0].Layers[0].Keybindings.Dks = [
        new DksBinding
        {
            TriggerKey = "KeyA",
            StageOneMm = 5.0,
            StageOnePress = new DksPointAction { Key = "BadKey" },
            StageTwoPress = new DksPointAction { Key = "KeyB", Continuous = true }
        }
    ];
    dirty.Profiles[0].Layers[0].Keybindings.Toggles = [
        new ToggleBinding { TriggerKey = "Fn", ToggleKey = "KeyC" }
    ];
    Protocol.SanitizeStudioData(dirty);
    AssertEq("KeyW", dirty.Profiles[0].Layers[0].Keybindings.ModTaps[0].HoldKey, "Fallback invalid ModTap HoldKey");
    AssertEq(1000, dirty.Profiles[0].Layers[0].Keybindings.ModTaps[0].HoldTimeoutMs, "Clamp ModTap timeout");
    AssertEq((DksPointAction?)null, dirty.Profiles[0].Layers[0].Keybindings.Dks[0].StageOnePress, "Strip invalid DKS point");
    AssertEq("KeyB", dirty.Profiles[0].Layers[0].Keybindings.Dks[0].StageTwoPress?.Key, "Keep valid DKS point");
    AssertEq(0, dirty.Profiles[0].Layers[0].Keybindings.Toggles.Count, "Reject Fn toggle trigger");
}

{
    string layoutPath = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "..", "wwwroot", "keyboard-layout.js"));
    string js = File.ReadAllText(layoutPath);
    (string VarName, string LayoutId)[] boards = [("keys100", "100"), ("keys75", "75"), ("keys65", "65")];
    foreach (var (varName, layoutId) in boards)
    {
        var block = Regex.Match(js, $@"const\s+{varName}\s*=\s*\[(.*?)\];", RegexOptions.Singleline);
        AssertEq(true, block.Success, $"Found {varName} in keyboard-layout.js");
        var keyMap = Protocol.GetPhysicalKeyMap(layoutId);
        int count = 0;
        foreach (Match m in Regex.Matches(block.Groups[1].Value, @"\{\s*id:\s*""([^""]+)""([^}]*)\}"))
        {
            string id = m.Groups[1].Value;
            string rest = m.Groups[2].Value;
            if (rest.Contains("decor:")) continue;
            count++;
            AssertEq(true, keyMap.ContainsKey(id), $"Layout {layoutId} key {id} in PhysicalKeyMap");
            if (id != "Fn")
            {
                AssertEq(true, Protocol.HidKeyCodeMap.ContainsKey(id), $"Layout {layoutId} key {id} in HidKeyCodeMap");
            }
        }
        AssertEq(keyMap.Count, count, $"Layout {layoutId} key count matches PhysicalKeyMap");
    }

    AssertEq((byte)77, Protocol.GetPhysicalKeyMap("75")["ArrowLeft"], "75% ArrowLeft=77");
    AssertEq((byte)83, Protocol.GetPhysicalKeyMap("75")["ArrowDown"], "75% ArrowDown=83");
    AssertEq((byte)89, Protocol.GetPhysicalKeyMap("75")["ArrowRight"], "75% ArrowRight=89");
    AssertEq((byte)85, Protocol.GetPhysicalKeyMap("75")["Delete"], "75% Delete=85");
    AssertEq((byte)88, Protocol.GetPhysicalKeyMap("75")["End"], "75% End=88");
    AssertEq((byte)1, Protocol.GetPhysicalKeyMap("65")["Escape"], "65% Escape=1");
    AssertEq((byte)87, Protocol.GetPhysicalKeyMap("65")["PageUp"], "65% PageUp=87");
    AssertEq((byte)88, Protocol.GetPhysicalKeyMap("65")["PageDown"], "65% PageDown=88");
    AssertEq(102, Protocol.GetBadgeLedIndex("100"), "100% Badge=102");
    AssertEq(84, Protocol.GetBadgeLedIndex("75"), "75% Badge=84");
    AssertEq(86, Protocol.GetBadgeLedIndex("65"), "65% Badge=86");

    var (c75, m75) = Protocol.BuildPerKeyLightingReports(new PerKeyLightingConfig
    {
        Keys = [new PerKeyLedEntry { Key = "Badge", Color = "#112233", Breathing = false }]
    }, "75");
    AssertEq((byte)0x11, c75[4][9 + 28], "75% Badge R at slot 84");
    AssertEq((byte)1, m75[1][9 + 28], "75% Badge mode at slot 84");
}

{
    var (maxMain, _) = Protocol.BuildBaseLightingReports(new BaseLightingConfig
    {
        Effect = "NormallyOn",
        Color = "#FFFFFF",
        Brightness = 100,
        Speed = 50
    });
    AssertEq((byte)19, maxMain[4], "100% brightness sends level 19 (avoids dimmer level 20)");
    var parsed19 = Protocol.ParseBaseLightingResponse(0x87, [0x00, 0x87, 0x07, 0x0A, 19, 0x09, 0xFF, 0xFF, 0xFF]);
    AssertEq(100, parsed19?.Brightness, "Parse level 19 -> 100%");
    var parsed20 = Protocol.ParseBaseLightingResponse(0x87, [0x00, 0x87, 0x07, 0x0A, 20, 0x09, 0xB4, 0xB4, 0xB4]);
    AssertEq(100, parsed20?.Brightness, "Parse legacy level 20 -> 100%");

    foreach (var kv in Protocol.ReverseEffectMap)
    {
        var (pkt, _) = Protocol.BuildBaseLightingReports(new BaseLightingConfig
        {
            Effect = kv.Value,
            Color = "#123456",
            Brightness = 75,
            Speed = 50
        });
        AssertEq(kv.Key, pkt[2], $"Effect {kv.Value} wire byte={kv.Key}");
        byte[] resp = new byte[65];
        resp[1] = 0x87;
        Array.Copy(pkt, 2, resp, 2, 7);
        var back = Protocol.ParseBaseLightingResponse(0x87, resp);
        AssertEq(kv.Value, back?.Effect, $"Effect {kv.Value} round-trip");
    }
}

{
    byte[] getBase = Protocol.BuildGetBaseLighting(0x87);
    AssertEq(65, getBase.Length, "GetBaseLED length");
    AssertEq((byte)0x87, getBase[1], "GetBaseLED op");
    AssertEq((byte)0x78, getBase[8], "GetBaseLED checksum");

    byte[] getSide = Protocol.BuildGetBaseLighting(0x88);
    AssertEq((byte)0x88, getSide[1], "GetSideLED op");
    AssertEq((byte)0x77, getSide[8], "GetSideLED checksum");

    var parsedBase = Protocol.ParseBaseLightingResponse(0x87, [0x00, 0x87, 0x07, 0x0A, 0x14, 0x09, 0xB4, 0xB4, 0xB4]);
    AssertEq("NormallyOn", parsedBase?.Effect, "Parse 0x87 effect");
    AssertEq("#B4B4B4", parsedBase?.Color, "Parse 0x87 color");
    AssertEq(100, parsedBase?.Brightness, "Parse 0x87 brightness");
    AssertEq(50, parsedBase?.Speed, "Parse 0x87 speed");
    AssertEq(false, parsedBase?.Multicolor, "Parse 0x87 single-color");

    var parsedSide = Protocol.ParseBaseLightingResponse(0x88, [0x00, 0x88, 0x07, 0x0A, 0x14, 0x09, 0xFF, 0xFF, 0xFF]);
    AssertEq("#FFFFFF", parsedSide?.Color, "Parse 0x88 side color");

    var parsedRainbow = Protocol.ParseBaseLightingResponse(0x87, [0x00, 0x87, 0x01, 0x00, 0x10, 0x08, 0xFF, 0x00, 0x00]);
    AssertEq("GloriousMode", parsedRainbow?.Effect, "Parse 0x87 rainbow effect");
    AssertEq(true, parsedRainbow?.Multicolor, "Parse 0x87 multicolor=true");
    AssertEq(100, parsedRainbow?.Speed, "Parse 0x87 speed=100%");
    AssertEq(80, parsedRainbow?.Brightness, "Parse 0x87 brightness=80%");

    AssertEq((BaseLightingConfig?)null, Protocol.ParseBaseLightingResponse(0x87, [0x00, 0x87, 0, 0, 0, 0, 0, 0, 0x78]), "Reject 0x87 raw echo");

    byte[] getMode = Protocol.BuildGetActuationMode();
    AssertEq((byte)0x9D, getMode[1], "GetMagMode op");
    AssertEq((byte)0x62, getMode[8], "GetMagMode checksum");

    var modeCustom = Protocol.ParseActuationModeResponse([0x00, 0x9D, 0x03, 0, 0, 0, 0, 0, 0]);
    AssertEq(3, modeCustom?.ModeCode, "Parse 0x9D Custom code");
    AssertEq("Custom", modeCustom?.ModeName, "Parse 0x9D Custom name");

    var modeComfort = Protocol.ParseActuationModeResponse([0x00, 0x9D, 0x00, 0, 0, 0, 0, 0, 0]);
    AssertEq("Comfort", modeComfort?.ModeName, "Parse 0x9D Comfort name");

    AssertEq(((int, string)?)null, Protocol.ParseActuationModeResponse([0x00, 0x9D, 0, 0, 0, 0, 0, 0, 0x62]), "Reject 0x9D raw echo");
}

{
    string coreProfiles = """
    {
      "profiles": [
        {
          "id": "p-two",
          "order": 1,
          "activeLayerIndex": 0,
          "presetLightingRecord": { "effectIdentifier": "GloriousMode", "colors": [[255,0,0,100]], "multicolorMode": true, "speed": 50, "brightness": 90 },
          "perKeyLightingRecord": { "brightness": 80, "keyLightingRecords": [] },
          "layers": { "0": { "pollingRate": 1000, "inputLatency": 4, "HEProperties": { "actuationDeadzoneValue": 3.7, "globalActuationState": { "actuationPressValue": 2.0 }, "perKeyAcutationStates": [] } } }
        },
        {
          "id": "p-one",
          "order": 0,
          "activeLayerIndex": 1,
          "presetLightingRecord": { "effectIdentifier": "NormallyOn", "colors": [[180,180,180,100]], "multicolorMode": false, "speed": 45, "brightness": 100 },
          "perKeyLightingRecord": { "brightness": 70, "keyLightingRecords": [{ "keyIdentifier": "KeyW", "color": [255, 59, 48, 100], "breathing": true }] },
          "layers": {
            "0": {
              "pollingRate": 8000,
              "inputLatency": 2,
              "HEProperties": {
                "actuationDeadzoneValue": 3.8,
                "globalActuationState": { "actuationPressValue": 2.0, "rapidTriggerEnabled": false, "rapidTriggerPressValue": 0.2, "rapidTriggerReleaseValue": 0.3 },
                "perKeyAcutationStates": [
                  { "keyIdentifier": "KeyW", "actuationPressValue": 0.658, "rapidTriggerEnabled": true, "rapidTriggerPressValue": 0.1, "rapidTriggerReleaseValue": 0.3 }
                ]
              }
            }
          }
        }
      ]
    }
    """;
    string coreDevices = """
    {
      "deviceInstances": [
        {
          "productId": "GMMK3HE100WiredANSI",
          "currentDeviceProfileId": "p-one",
          "iterableProfileIds": ["p-one", "p-two"]
        }
      ]
    }
    """;
    var res = CoreImporter.ImportFromJson(coreProfiles, coreDevices);
    AssertEq(true, res.Success, "CORE import success");
    AssertEq(2, res.ProfilesImported, "CORE import profile count");
    AssertEq(0, res.Data?.ActiveProfileIndex, "CORE active profile from Devices.json");
    AssertEq(1, res.Data?.Profiles[0].ActiveLayerIndex, "CORE active layer index");
    AssertEq("#B4B4B4", res.Data?.Profiles[0].BaseLighting.Color, "CORE base LED RGB->Hex");
    AssertEq(70, res.Data?.Profiles[0].PerKeyLighting.Brightness, "CORE per-key brightness");
    AssertEq(1, res.Data?.Profiles[0].PerKeyLighting.Keys.Count, "CORE per-key LED count");
    AssertEq("#FF3B30", res.Data?.Profiles[0].PerKeyLighting.Keys[0].Color, "CORE per-key KeyW color");
    AssertEq(true, res.Data?.Profiles[0].PerKeyLighting.Keys[0].Breathing, "CORE per-key KeyW breathing");
    AssertEq(8000, res.Data?.Profiles[0].Layers[0].PollingRateHz, "CORE polling rate");
    AssertEq(0.7, res.Data?.Profiles[0].Layers[0].Actuation.PerKey[0].PressMm, "CORE 0.658 rounds to 0.7mm");
    AssertEq(true, res.Data?.Profiles[0].Layers[0].Actuation.PerKey[0].RapidTrigger, "CORE KeyW RT enabled");
    AssertEq("GloriousMode", res.Data?.Profiles[1].BaseLighting.Effect, "CORE profile 2 order preserved");
}

{
    var (c65, m65) = Protocol.BuildPerKeyLightingReports(new PerKeyLightingConfig
    {
        Keys = [
            new PerKeyLedEntry { Key = "Badge", Color = "#00BBCC", Breathing = false },
            new PerKeyLedEntry { Key = "Numpad0", Color = "#FFFFFF", Breathing = false }
        ]
    }, "65");
    AssertEq(9, c65.Count, "65% skips 100%-only Numpad0 cleanly");
    AssertEq((byte)1, m65[1][9 + 30], "65% Badge still mapped after skipping Numpad0");

    var dirty = ProfileStore.CreateDefaultData();
    AssertEq(3, dirty.Profiles.Count, "Default data has 3 profiles");
    AssertEq(2.0, dirty.Profiles[0].Layers[0].Actuation.Global.PressMm, "Default P1 global press is 2.0mm");
    AssertEq(false, dirty.Profiles[0].Layers[0].Actuation.Global.RapidTrigger, "Default P1 RT is off");
    AssertEq(0, dirty.Profiles[0].Layers[0].Actuation.PerKey.Count, "Default P1 has 0 per-key actuation overrides");
    AssertEq(0, dirty.Profiles[0].PerKeyLighting.Keys.Count, "Default P1 has 0 painted per-key LEDs");

    dirty.Profiles[0].BaseLighting.Effect = "SingleColor";
    dirty.Profiles[1].BaseLighting.Effect = "None";
    dirty.Profiles[0].PerKeyLighting.Keys.Add(new PerKeyLedEntry { Key = null!, Color = "#FF0000" });
    dirty.Profiles[0].Layers[0].Actuation.PerKey.Add(new PerKeyActuationConfig { Key = null!, PressMm = 1.0 });
    dirty.Profiles[0].Layers[0].Keybindings.Remaps.Add(new RemapBinding { SourceKey = null!, TargetKey = null! });
    dirty.Profiles[0].Layers[0].Keybindings.Remaps.Add(new RemapBinding { SourceKey = "F12", TargetKey = "MediaVolumeUp", Modifier1 = "ControlLeft" });
    dirty.Profiles[0].Layers[0].Keybindings.Remaps.Add(new RemapBinding { SourceKey = "CapsLock", TargetKey = "None", Modifier1 = "ShiftLeft" });
    Protocol.SanitizeStudioData(dirty);
    AssertEq("NormallyOn", dirty.Profiles[0].BaseLighting.Effect, "Canonicalize SingleColor alias to NormallyOn");
    AssertEq("LEDOFF", dirty.Profiles[1].BaseLighting.Effect, "Canonicalize None alias to LEDOFF");
    AssertEq(true, dirty.Profiles[0].PerKeyLighting.Keys.All(k => !string.IsNullOrEmpty(k.Key)), "SanitizeStudioData drops null keys safely");
    AssertEq(2, dirty.Profiles[0].Layers[0].Keybindings.Remaps.Count, "Keep valid media and disabled remaps");
    AssertEq((string?)null, dirty.Profiles[0].Layers[0].Keybindings.Remaps[0].Modifier1, "Strip modifiers on media output key");
    AssertEq((string?)null, dirty.Profiles[0].Layers[0].Keybindings.Remaps[1].Modifier1, "Strip modifiers on None output key");

    byte[] volUp = Protocol.EncodeDeviceKeyCode("MediaVolumeUp");
    AssertEq((byte)3, volUp[0], "MediaVolumeUp b0=3");
    AssertEq((byte)233, volUp[2], "MediaVolumeUp b2=233");
    byte[] play = Protocol.EncodeDeviceKeyCode("MediaPlayPause");
    AssertEq((byte)3, play[0], "MediaPlayPause b0=3");
    AssertEq((byte)205, play[2], "MediaPlayPause b2=205");
    byte[] scrUp = Protocol.EncodeDeviceKeyCode("MouseScrollUp");
    AssertEq((byte)1, scrUp[0], "MouseScrollUp b0=1");
    AssertEq((byte)248, scrUp[2], "MouseScrollUp b2=248");
    AssertEq((byte)255, scrUp[3], "MouseScrollUp b3=255");
    byte[] pUp = Protocol.EncodeDeviceKeyCode("ProfileCycleUp");
    AssertEq((byte)8, pUp[0], "ProfileCycleUp b0=8");
    AssertEq((byte)2, pUp[2], "ProfileCycleUp b2=2");
    byte[] ledUp = Protocol.EncodeDeviceKeyCode("LedBrightnessUp");
    AssertEq((byte)13, ledUp[0], "LedBrightnessUp b0=13");
    AssertEq((byte)2, ledUp[1], "LedBrightnessUp b1=2");
    AssertEq((byte)1, ledUp[2], "LedBrightnessUp b2=1");
    byte[] dis = Protocol.EncodeDeviceKeyCode("None");
    AssertEq((byte)0, dis[0], "None b0=0");
    AssertEq((byte)0, dis[2], "None b2=0");

    string mediaCore = """
    {
      "profiles": [{
        "order": 0,
        "layers": {
          "0": {
            "keybindingData": {
              "boundKeys": [
                { "componentIdentifier": "F11", "target": { "bindingValue": "Multimedia_Fun_6" } },
                { "componentIdentifier": "F12", "target": { "bindingValue": "KEYBOARD_Fun_10" } }
              ]
            }
          }
        }
      }]
    }
    """;
    var mediaRes = CoreImporter.ImportFromJson(mediaCore);
    AssertEq(true, mediaRes.Success, "CORE media remap import succeeds");
    AssertEq("MediaVolumeUp", mediaRes.Data?.Profiles[0].Layers[0].Keybindings.Remaps[0].TargetKey, "CORE Multimedia_Fun_6 -> MediaVolumeUp");
    AssertEq("ProfileCycleUp", mediaRes.Data?.Profiles[0].Layers[0].Keybindings.Remaps[1].TargetKey, "CORE KEYBOARD_Fun_10 -> ProfileCycleUp");

    AssertEq(true, Protocol.TryGetRemapPhysicalKey("100", "EncoderUp", out byte encUp100) && encUp100 == 108, "100% EncoderUp=108");
    AssertEq(true, Protocol.TryGetRemapPhysicalKey("100", "EncoderDown", out byte encDn100) && encDn100 == 109, "100% EncoderDown=109");
    AssertEq(true, Protocol.TryGetRemapPhysicalKey("100", "EncoderClick", out byte encClk100) && encClk100 == 102, "100% EncoderClick=102");
    AssertEq(true, Protocol.TryGetRemapPhysicalKey("75", "EncoderUp", out byte encUp75) && encUp75 == 59, "75% EncoderUp=59");
    AssertEq(true, Protocol.TryGetRemapPhysicalKey("75", "EncoderDown", out byte encDn75) && encDn75 == 65, "75% EncoderDown=65");
    AssertEq(true, Protocol.TryGetRemapPhysicalKey("75", "EncoderClick", out byte encClk75) && encClk75 == 84, "75% EncoderClick=84");
    AssertEq(true, Protocol.TryGetRemapPhysicalKey("65", "EncoderClick", out byte encClk65) && encClk65 == 84, "65% EncoderClick=84");

    byte[] scrL = Protocol.EncodeDeviceKeyCode("MouseScrollLeft");
    AssertEq((byte)1, scrL[0], "MouseScrollLeft b0=1");
    AssertEq((byte)245, scrL[2], "MouseScrollLeft b2=245");
    AssertEq((byte)1, scrL[3], "MouseScrollLeft b3=1");
    byte[] briUp = Protocol.EncodeDeviceKeyCode("ScreenBrightnessUp");
    AssertEq((byte)3, briUp[0], "ScreenBrightnessUp b0=3");
    AssertEq((byte)111, briUp[2], "ScreenBrightnessUp b2=111");
    byte[] defUp = Protocol.GetDefaultKeyCode("EncoderUp");
    AssertEq((byte)233, defUp[2], "EncoderUp default is VolumeUp 233");
    byte[] defDn = Protocol.GetDefaultKeyCode("EncoderDown");
    AssertEq((byte)234, defDn[2], "EncoderDown default is VolumeDown 234");
    byte[] mod2Only = Protocol.EncodeDeviceKeyCode("KeyC", null, "ShiftLeft");
    AssertEq((byte)225, mod2Only[1], "Mod2-only puts ShiftLeft in slot 1");
    AssertEq((byte)6, mod2Only[2], "Mod2-only puts KeyC in slot 2");

    var rotData = ProfileStore.CreateDefaultData();
    rotData.Profiles[0].Layers[0].Keybindings.Remaps.Add(new RemapBinding { SourceKey = "EncoderUp", TargetKey = "Equal", Modifier1 = "ControlLeft" });
    rotData.Profiles[0].Layers[0].Keybindings.Remaps.Add(new RemapBinding { SourceKey = "EncoderDown", TargetKey = "Minus", Modifier1 = "ControlLeft" });
    Protocol.SanitizeStudioData(rotData);
    AssertEq(2, rotData.Profiles[0].Layers[0].Keybindings.Remaps.Count, "Sanitize preserves rotary remaps");
    AssertEq("ControlLeft", rotData.Profiles[0].Layers[0].Keybindings.Remaps[0].Modifier1, "Sanitize preserves modifier on keyboard-key rotary remap");

    string rotCore = """
    {
      "profiles": [{
        "order": 0,
        "layers": {
          "0": {
            "keybindingData": {
              "boundKeys": [
                { "componentIdentifier": "RotaryEncoder", "target": { "bindingType": "Zoom" } }
              ]
            }
          }
        }
      }]
    }
    """;
    var rotImp = CoreImporter.ImportFromJson(rotCore);
    AssertEq(true, rotImp.Success, "CORE RotaryEncoder Zoom import succeeds");
    AssertEq("EncoderUp", rotImp.Data?.Profiles[0].Layers[0].Keybindings.Remaps[0].SourceKey, "CORE Zoom -> EncoderUp");
    AssertEq("Equal", rotImp.Data?.Profiles[0].Layers[0].Keybindings.Remaps[0].TargetKey, "CORE Zoom CW -> Equal");
    AssertEq("ControlLeft", rotImp.Data?.Profiles[0].Layers[0].Keybindings.Remaps[0].Modifier1, "CORE Zoom CW -> LCtrl");

    AssertEq(66, Protocol.SupportedDevices.Count, "66 supported VID:PID entries across all 18 models");
    var wireless100 = Protocol.SupportedDevices.FirstOrDefault(d => d.Vid == 0x342D && d.Pid == 0xE3E2);
    AssertEq(true, wireless100 is not null && wireless100.Wireless && wireless100.Connection == "Receiver" && wireless100.Layout == "100", "100% Wireless ANSI Receiver mapped");
    var iso75 = Protocol.SupportedDevices.FirstOrDefault(d => d.Vid == 0x342D && d.Pid == 0xE3F3);
    AssertEq(true, iso75 is not null && !iso75.Wireless && iso75.Layout == "75-iso", "75% Wired ISO mapped");

    var isoMap100 = Protocol.GetPhysicalKeyMap("100-iso");
    AssertEq(false, isoMap100.ContainsKey("Backslash"), "ISO 100 omits ANSI Backslash");
    AssertEq((byte)10, isoMap100["IntlBackslash"], "ISO 100 IntlBackslash=10");
    AssertEq((byte)81, isoMap100["IntlHash"], "ISO 100 IntlHash=81");
    AssertEq((byte)80, isoMap100["Enter"], "ISO 100 Enter=80");
    AssertEq(84, Protocol.GetBadgeLedIndex("75-iso"), "ISO 75 Badge LED=84");
    AssertEq(86, Protocol.GetBadgeLedIndex("65-iso"), "ISO 65 Badge LED=86");

    byte[] sleepGet = Protocol.BuildGetSleepTimer();
    AssertEq((byte)146, sleepGet[1], "GetSleepTimer cmd=0x92");
    AssertEq((byte)(255 - 146), sleepGet[8], "GetSleepTimer checksum");

    byte[] sleepSetWired = Protocol.BuildSetSleepTimer(true, 10, false);
    AssertEq((byte)18, sleepSetWired[1], "SetSleepTimer cmd=0x12");
    AssertEq((byte)(255 - 18), sleepSetWired[8], "SetSleepTimer checksum");
    AssertEq(600, sleepSetWired[17] | (sleepSetWired[18] << 8), "SetSleepTimer USB 10m=600s");
    AssertEq(65535, sleepSetWired[19] | (sleepSetWired[20] << 8), "SetSleepTimer USB deepSleep=65535");
    AssertEq(0, sleepSetWired[9] | (sleepSetWired[10] << 8), "SetSleepTimer wired leaves BT slot 0");

    byte[] sleepSetWireless = Protocol.BuildSetSleepTimer(true, 5, true);
    AssertEq(300, sleepSetWireless[9] | (sleepSetWireless[10] << 8), "SetSleepTimer wireless BT 5m=300s");
    AssertEq(300, sleepSetWireless[11] | (sleepSetWireless[12] << 8), "SetSleepTimer wireless 2.4G 5m=300s");
    AssertEq(300, sleepSetWireless[17] | (sleepSetWireless[18] << 8), "SetSleepTimer wireless USB 5m=300s");

    byte[] sleepRespUsb = new byte[65];
    sleepRespUsb[0] = 0; sleepRespUsb[1] = 146; sleepRespUsb[10] = 0x58; sleepRespUsb[11] = 0x02;
    var parsedSleepUsb = Protocol.ParseSleepTimerResponse(sleepRespUsb, "USB");
    AssertEq(true, parsedSleepUsb is not null && parsedSleepUsb.Enabled && parsedSleepUsb.IdleMinutes == 10, "ParseSleepTimer USB 600s -> 10m");
    byte[] sleepRespOff = new byte[64];
    sleepRespOff[0] = 146; sleepRespOff[3] = 0; sleepRespOff[4] = 0;
    var parsedSleepOff = Protocol.ParseSleepTimerResponse(sleepRespOff, "Receiver");
    AssertEq(true, parsedSleepOff is not null && !parsedSleepOff.Enabled, "ParseSleepTimer Receiver 0s -> disabled");

    byte[] batUsbReq = Protocol.BuildGetBatteryState("USB");
    AssertEq((byte)131, batUsbReq[1], "Battery USB cmd=0x83");
    AssertEq((byte)(255 - 131), batUsbReq[8], "Battery USB checksum");
    byte[] batRecReq = Protocol.BuildGetBatteryState("Receiver");
    AssertEq((byte)247, batRecReq[1], "Battery Receiver cmd=0xF7");
    var batUsbRes = Protocol.ParseBatteryStateResponse("USB", [0, 131, 84, 1]);
    AssertEq(true, batUsbRes is not null && batUsbRes.Percent == 84 && batUsbRes.State == "charging", "ParseBattery USB 84% charging");
    var batRecRes = Protocol.ParseBatteryStateResponse("Receiver", [247, 63, 0, 0]);
    AssertEq(true, batRecRes is not null && batRecRes.Percent == 63 && batRecRes.State == "discharging", "ParseBattery Receiver 63%");
    AssertEq((BatteryStatusDto?)null, Protocol.ParseBatteryStateResponse("Receiver", [0, 0, 0, 0]), "ParseBattery Receiver rejects non-0xF7 report");

    byte[] actModeGame = Protocol.BuildSetActuationMode(2);
    AssertEq((byte)29, actModeGame[1], "SetActuationMode cmd=0x1D");
    AssertEq((byte)2, actModeGame[2], "SetActuationMode Game=2");

    byte[] macCode = Protocol.EncodeMacroKeyCode(3, "Toggle");
    AssertEq((byte)9, macCode[0], "Macro keycode b0=9");
    AssertEq((byte)1, macCode[1], "Macro keycode Toggle=1");
    AssertEq((byte)3, macCode[2], "Macro keycode slot=3");
    var sampleMacro = new MacroDefinition
    {
        Slot = 2,
        Name = "GG",
        Mode = "NoRepeat",
        RepeatCount = 1,
        Events =
        [
            new MacroEvent { Key = "KeyG", Press = true, DelayMs = 25 },
            new MacroEvent { Key = "KeyG", Press = false, DelayMs = 300 }
        ]
    };
    var macPages = Protocol.BuildMacroReports(sampleMacro);
    AssertEq(1, macPages.Count, "Short macro fits in 1 page");
    AssertEq((byte)22, macPages[0][1], "Macro page cmd=0x16");
    AssertEq((byte)2, macPages[0][2], "Macro page slot=2");
    AssertEq((byte)0, macPages[0][3], "Macro page index=0");
    AssertEq((byte)56, macPages[0][4], "Macro page size=56");
    AssertEq((byte)1, macPages[0][5], "Macro page isLast=1");
    AssertEq((byte)1, macPages[0][9], "Macro header repeatCount=1");
    AssertEq((byte)10, macPages[0][11], "Macro ev0 KeyG=10");
    AssertEq((byte)(128 | 25), macPages[0][12], "Macro ev0 press+25ms");
    AssertEq((byte)10, macPages[0][13], "Macro ev1 KeyG=10");
    AssertEq((byte)0, macPages[0][14], "Macro ev1 release extended delay flag=0");
    AssertEq((byte)(300 & 0xFF), macPages[0][15], "Macro ev1 delay lo");
    AssertEq((byte)((300 >> 8) & 0xFF), macPages[0][16], "Macro ev1 delay hi");
    AssertEq((byte)0, macPages[0][17], "Macro terminator b0=0");
    AssertEq((byte)0, macPages[0][18], "Macro terminator b1=0");

    string coreMacrosJson = """
    {
      "macros": [{
        "id": "m-1",
        "value": 1,
        "name": "TestMacro",
        "mode": "RepeatWhileHolding",
        "schedule": {
          "entries": [{
            "actions": [
              { "inputName": "KeyA", "startTime": 0, "endTime": 40 }
            ]
          }]
        }
      }]
    }
    """;
    string isoAndMacroProfiles = """
    {
      "profiles": [{
        "order": 0,
        "layers": {
          "0": {
            "keybindingData": {
              "boundKeys": [
                { "componentIdentifier": "BackslashLeft", "target": { "keyIdentifier": "Hashtag" } },
                { "componentIdentifier": "F1", "target": { "bindingType": "Macro", "macroId": "m-1" } }
              ]
            }
          }
        }
      }]
    }
    """;
    var isoMacImp = CoreImporter.ImportFromJson(isoAndMacroProfiles, null, coreMacrosJson);
    AssertEq(true, isoMacImp.Success, "CORE ISO + Macro import succeeds");
    AssertEq(1, isoMacImp.Data?.Macros.Count, "CORE macro imported");
    AssertEq("TestMacro", isoMacImp.Data?.Macros[0].Name, "CORE macro name");
    AssertEq("IntlBackslash", isoMacImp.Data?.Profiles[0].Layers[0].Keybindings.Remaps[0].SourceKey, "CORE BackslashLeft -> IntlBackslash");
    AssertEq("IntlHash", isoMacImp.Data?.Profiles[0].Layers[0].Keybindings.Remaps[0].TargetKey, "CORE Hashtag -> IntlHash");
    AssertEq("F1", isoMacImp.Data?.Profiles[0].Layers[0].Keybindings.Macros[0].TriggerKey, "CORE Macro binding linked to F1");
    AssertEq(1, isoMacImp.Data?.Profiles[0].Layers[0].Keybindings.Macros[0].MacroSlot, "CORE Macro binding slot=1");

    byte[] defFn = Protocol.GetDefaultKeyCode("Fn");
    AssertEq((byte)10, defFn[0], "Fn default keycode b0=10");
    AssertEq((byte)1, defFn[1], "Fn default keycode b1=1");
    AssertEq((byte)1, defFn[2], "Fn default keycode b2=1");
    AssertEq((byte)0, defFn[3], "Fn default keycode b3=0");

    string floatMacrosJson = """
    {
      "macros": [{
        "id": "m-flt",
        "value": 1,
        "name": "FloatTiming",
        "mode": "NoRepeat",
        "schedule": {
          "entries": [{
            "actions": [
              { "inputName": "KeyB", "startTime": 10.5, "endTime": 65.8 }
            ]
          }]
        }
      }]
    }
    """;
    var floatData = ProfileStore.CreateDefaultData();
    var floatRes = CoreImporter.ImportMacrosIntoData(floatMacrosJson, floatData);
    AssertEq(true, floatRes.Success, "CORE float macro timestamp import succeeds");
    AssertEq(55, floatRes.Data?.Macros[0].Events[0].DelayMs, "CORE float macro 65.8 - 10.5 truncates cleanly to 55ms");

    AssertEq(15, floatData.Profiles[0].Layers[0].DebounceMs, "Default C# layer debounce is 15ms (fw step 3)");
    byte[] pollGet = Protocol.BuildGetPollingRate();
    AssertEq((byte)0x84, pollGet[1], "BuildGetPollingRate cmd=0x84");
    AssertEq((byte)0x7B, pollGet[8], "BuildGetPollingRate checksum=0x7B");
    AssertEq(1000, Protocol.ParsePollingRateResponse([0, 0x84, 0, 3, 0, 0, 0, 0, 0x7B]), "ParsePollingRateResponse 65B 1000Hz");
    AssertEq(8000, Protocol.ParsePollingRateResponse([0x84, 0, 0, 0, 0, 0, 0, 0x7B]), "ParsePollingRateResponse 64B 8000Hz");
    AssertEq((int?)null, Protocol.ParsePollingRateResponse([0x84, 0, 99, 0]), "ParsePollingRateResponse rejects invalid code");

    byte[] debGet = Protocol.BuildGetDebounce();
    AssertEq((byte)0x91, debGet[1], "BuildGetDebounce cmd=0x91");
    AssertEq((byte)0x6E, debGet[8], "BuildGetDebounce checksum=0x6E");
    AssertEq(15, Protocol.ParseDebounceResponse([0, 0x91, 0, 3, 0, 0, 0, 0, 0x6E]), "ParseDebounceResponse 65B 15ms");
    AssertEq(0, Protocol.ParseDebounceResponse([0x91, 0, 0, 0, 0, 0, 0, 0x6E]), "ParseDebounceResponse 64B 0ms");
    AssertEq((int?)null, Protocol.ParseDebounceResponse([0x91, 0, 9, 0]), "ParseDebounceResponse rejects invalid code");

    byte[] encFn = Protocol.EncodeDeviceKeyCode("Fn");
    AssertEq((byte)10, encFn[0], "Relocatable Fn b0=10");
    AssertEq((byte)1, encFn[1], "Relocatable Fn b1=1");
    AssertEq((byte)1, encFn[2], "Relocatable Fn b2=1");
    AssertEq((byte)0, encFn[3], "Relocatable Fn b3=0");
    AssertEq(true, Protocol.IsValidOutputKey("Fn"), "Fn is valid output key");

    (string Key, byte[] Exp)[] coreShortcuts =
    [
        ("ShortcutEmail", [3, 0, 138, 1]),
        ("ShortcutCalculator", [3, 0, 146, 1]),
        ("ShortcutExplorer", [3, 0, 148, 1]),
        ("BrowserHome", [3, 0, 35, 2]),
        ("BrowserRefresh", [3, 0, 39, 2]),
        ("BrowserStop", [3, 0, 38, 2]),
        ("BrowserBack", [3, 0, 36, 2]),
        ("BrowserForward", [3, 0, 37, 2]),
        ("BrowserSearch", [3, 0, 33, 2])
    ];
    foreach (var (key, exp) in coreShortcuts)
    {
        AssertEq(true, Protocol.IsValidOutputKey(key), $"Output key valid {key}");
        byte[] got = Protocol.EncodeDeviceKeyCode(key);
        AssertEq(exp[0], got[0], $"{key} b0");
        AssertEq(exp[1], got[1], $"{key} b1");
        AssertEq(exp[2], got[2], $"{key} b2");
        AssertEq(exp[3], got[3], $"{key} b3");
    }

    var mouseMacroReports = Protocol.BuildMacroReports(new MacroDefinition
    {
        Slot = 3,
        Name = "MouseClick",
        Mode = "NoRepeat",
        RepeatCount = 1,
        Events =
        [
            new MacroEvent { Key = "MouseLeft", Press = true, DelayMs = 25 },
            new MacroEvent { Key = "MouseLeft", Press = false, DelayMs = 15 },
            new MacroEvent { Key = "MouseRight", Press = true, DelayMs = 10 },
            new MacroEvent { Key = "MouseRight", Press = false, DelayMs = 10 }
        ]
    });
    AssertEq(1, mouseMacroReports.Count, "C# mouse macro 1 report");
    AssertEq((byte)240, mouseMacroReports[0][11], "C# mouse macro MouseLeft=240");
    AssertEq((byte)(128 | 25), mouseMacroReports[0][12], "C# mouse macro MouseLeft down+25ms");
    AssertEq((byte)240, mouseMacroReports[0][13], "C# mouse macro MouseLeft up code");
    AssertEq((byte)15, mouseMacroReports[0][14], "C# mouse macro MouseLeft up+15ms");
    AssertEq((byte)241, mouseMacroReports[0][15], "C# mouse macro MouseRight=241");

    string shortcutProfilesJson = """
    {
      "profiles": [{
        "order": 0,
        "layers": {
          "0": {
            "keybindingData": {
              "boundKeys": [
                { "componentIdentifier": "CapsLock", "target": { "keyIdentifier": "Custom_Fnkey" } },
                { "componentIdentifier": "F1", "target": { "keyIdentifier": "Shortcuts_Fun_26" } },
                { "componentIdentifier": "F2", "target": { "keyIdentifier": "Shortcuts_Fun_32" } }
              ]
            }
          }
        }
      }]
    }
    """;
    var scRes = CoreImporter.ImportFromJson(shortcutProfilesJson);
    AssertEq(true, scRes.Success, "CORE Fn + shortcut import succeeds");
    AssertEq("Fn", scRes.Data?.Profiles[0].Layers[0].Keybindings.Remaps[0].TargetKey, "CORE Custom_Fnkey -> Fn");
    AssertEq("ShortcutCalculator", scRes.Data?.Profiles[0].Layers[0].Keybindings.Remaps[1].TargetKey, "CORE Shortcuts_Fun_26 -> ShortcutCalculator");
    AssertEq("BrowserBack", scRes.Data?.Profiles[0].Layers[0].Keybindings.Remaps[2].TargetKey, "CORE Shortcuts_Fun_32 -> BrowserBack");

    if (OperatingSystem.IsWindows())
    {
        const long TicksPerSec = 10_000_000;
        const long TicksPerMs = 10_000;
        using var mon125 = new RawInputMonitor(new EventBus());
        long t = 100 * TicksPerMs;
        for (int frame = 0; frame < 8; frame++)
        {
            long frameStart = t + frame * 8 * TicksPerMs;
            mon125.RecordTimestamp(frameStart, TicksPerSec, moreQueued: true);
            mon125.RecordTimestamp(frameStart + (long)(0.25 * TicksPerMs), TicksPerSec, moreQueued: true);
            mon125.RecordTimestamp(frameStart + (long)(0.50 * TicksPerMs), TicksPerSec, moreQueued: false);
        }
        var s125 = mon125.GetSnapshot();
        AssertEq(24, s125.TotalEvents, "125Hz multi-key burst counts all 24 raw events");
        AssertEq(7, s125.FilteredEvents, "125Hz multi-key burst coalesces to 7 inter-frame deltas");
        AssertEq(125, s125.EstimatedRateHz, "125Hz multi-key burst stays 125Hz (no 4k spike)");
        AssertEq(8.0, s125.MinDeltaMs, "125Hz multi-key burst min delta stays 8.0ms");

        using var mon4k = new RawInputMonitor(new EventBus());
        for (int frame = 0; frame < 10; frame++)
        {
            mon4k.RecordTimestamp(t + (long)(frame * 0.25 * TicksPerMs), TicksPerSec, moreQueued: false);
        }
        var s4k = mon4k.GetSnapshot();
        AssertEq(4000, s4k.EstimatedRateHz, "4000Hz distinct USB frames report 4000Hz");
        AssertEq(0.25, s4k.MinDeltaMs, "4000Hz distinct USB frames min delta 0.25ms");

        using var mon8k = new RawInputMonitor(new EventBus());
        for (int frame = 0; frame < 10; frame++)
        {
            mon8k.RecordTimestamp(t + (long)(frame * 0.125 * TicksPerMs), TicksPerSec, moreQueued: false);
        }
        var s8k = mon8k.GetSnapshot();
        AssertEq(8000, s8k.EstimatedRateHz, "8000Hz distinct USB frames report 8000Hz");
        AssertEq(0.125, s8k.MinDeltaMs, "8000Hz distinct USB frames min delta 0.125ms");
    }
}

Console.WriteLine($"ProtocolTests: {passed} passed, {failed} failed.");
return failed == 0 ? 0 : 1;
