using System.Text.Json;

namespace Gmmk3HeStudio;

public static class CoreImporter
{
    public static string DefaultDatastoreDir => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
        "Glorious Core",
        "datastore"
    );

    public static string DefaultProfilesPath => Path.Combine(DefaultDatastoreDir, "DeviceProfiles.json");
    public static string DefaultDevicesPath => Path.Combine(DefaultDatastoreDir, "Devices.json");
    public static string DefaultMacrosPath => Path.Combine(DefaultDatastoreDir, "Macros.json");

    public static bool IsLocalDatastoreAvailable() => File.Exists(DefaultProfilesPath);

    public static bool LooksLikeCoreMacrosJson(JsonElement root)
    {
        if (root.ValueKind != JsonValueKind.Object) return false;
        if (!root.TryGetProperty("macros", out var macros) || macros.ValueKind != JsonValueKind.Array)
            return false;
        if (root.TryGetProperty("schemaVersion", out _) || root.TryGetProperty("profiles", out _))
            return false;
        return true;
    }

    public static bool LooksLikeCoreProfilesJson(JsonElement root)
    {
        if (root.ValueKind != JsonValueKind.Object) return false;
        if (!root.TryGetProperty("profiles", out var profiles) || profiles.ValueKind != JsonValueKind.Array)
            return false;
        if (root.TryGetProperty("schemaVersion", out _)) return false;

        foreach (var item in profiles.EnumerateArray())
        {
            if (item.ValueKind == JsonValueKind.Object &&
                (item.TryGetProperty("presetLightingRecord", out _) ||
                 item.TryGetProperty("perKeyLightingRecord", out _) ||
                 (item.TryGetProperty("layers", out var layers) && layers.ValueKind == JsonValueKind.Object)))
            {
                return true;
            }
        }
        return false;
    }

    public static CoreImportResultDto ImportFromDefaultDatastore()
    {
        if (!File.Exists(DefaultProfilesPath))
        {
            return new CoreImportResultDto
            {
                Success = false,
                Message = $"Glorious CORE profile file not found at {DefaultProfilesPath}."
            };
        }

        string profilesJson = File.ReadAllText(DefaultProfilesPath);
        string? devicesJson = File.Exists(DefaultDevicesPath) ? File.ReadAllText(DefaultDevicesPath) : null;
        string? macrosJson = File.Exists(DefaultMacrosPath) ? File.ReadAllText(DefaultMacrosPath) : null;
        return ImportFromJson(profilesJson, devicesJson, macrosJson);
    }

    public static CoreImportResultDto ImportMacrosIntoData(string macrosJson, StudioData target)
    {
        try
        {
            using var doc = JsonDocument.Parse(macrosJson);
            if (!LooksLikeCoreMacrosJson(doc.RootElement))
            {
                return new CoreImportResultDto { Success = false, Message = "JSON is not a Glorious CORE Macros.json file." };
            }
            var (macros, _) = ParseCoreMacros(doc.RootElement);
            target.Macros = macros;
            Protocol.SanitizeStudioData(target);
            return new CoreImportResultDto
            {
                Success = true,
                Data = target,
                Message = $"Imported {target.Macros.Count} macro(s) from Glorious CORE Macros.json."
            };
        }
        catch (Exception ex)
        {
            return new CoreImportResultDto { Success = false, Message = $"CORE macro import failed: {ex.Message}" };
        }
    }

    public static CoreImportResultDto ImportFromJson(string profilesJson, string? devicesJson = null, string? macrosJson = null)
    {
        try
        {
            using var doc = JsonDocument.Parse(profilesJson);
            if (!LooksLikeCoreProfilesJson(doc.RootElement))
            {
                return new CoreImportResultDto
                {
                    Success = false,
                    Message = "JSON does not appear to be a Glorious CORE DeviceProfiles.json file."
                };
            }

            List<string> orderedIds = [];
            string? currentProfileId = null;

            if (!string.IsNullOrWhiteSpace(devicesJson))
            {
                try
                {
                    using var devDoc = JsonDocument.Parse(devicesJson);
                    if (devDoc.RootElement.TryGetProperty("deviceInstances", out var instances) &&
                        instances.ValueKind == JsonValueKind.Array)
                    {
                        JsonElement? matched = null;
                        JsonElement? fallback = null;
                        foreach (var inst in instances.EnumerateArray())
                        {
                            if (inst.ValueKind != JsonValueKind.Object) continue;
                            if (fallback is null && inst.TryGetProperty("iterableProfileIds", out _))
                                fallback = inst;

                            string prod = GetString(inst, "productId") ?? "";
                            if (prod.Contains("GMMK3", StringComparison.OrdinalIgnoreCase) &&
                                prod.Contains("HE", StringComparison.OrdinalIgnoreCase))
                            {
                                matched = inst;
                                break;
                            }
                        }

                        var chosen = matched ?? fallback;
                        if (chosen is JsonElement dev)
                        {
                            currentProfileId = GetString(dev, "currentDeviceProfileId");
                            if (dev.TryGetProperty("iterableProfileIds", out var idsEl) &&
                                idsEl.ValueKind == JsonValueKind.Array)
                            {
                                foreach (var idEl in idsEl.EnumerateArray())
                                {
                                    if (idEl.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(idEl.GetString()))
                                        orderedIds.Add(idEl.GetString()!);
                                }
                            }
                        }
                    }
                }
                catch
                {
                }
            }

            var allProfiles = new List<JsonElement>();
            var byId = new Dictionary<string, JsonElement>(StringComparer.Ordinal);
            foreach (var pEl in doc.RootElement.GetProperty("profiles").EnumerateArray())
            {
                if (pEl.ValueKind != JsonValueKind.Object) continue;
                allProfiles.Add(pEl);
                string? id = GetString(pEl, "id");
                if (!string.IsNullOrWhiteSpace(id)) byId[id] = pEl;
            }

            var selectedProfiles = new List<JsonElement>();
            if (orderedIds.Count > 0)
            {
                foreach (var id in orderedIds)
                {
                    if (byId.TryGetValue(id, out var found) && selectedProfiles.Count < 3)
                        selectedProfiles.Add(found);
                }
            }

            if (selectedProfiles.Count == 0)
            {
                selectedProfiles = allProfiles
                    .OrderBy(p => GetInt(p, "order", 99))
                    .Take(3)
                    .ToList();
            }

            var data = ProfileStore.CreateDefaultData();
            var macroIdToInfo = new Dictionary<string, (int Slot, string Mode)>(StringComparer.Ordinal);
            if (!string.IsNullOrWhiteSpace(macrosJson))
            {
                try
                {
                    using var mDoc = JsonDocument.Parse(macrosJson);
                    if (LooksLikeCoreMacrosJson(mDoc.RootElement))
                    {
                        var (macros, idMap) = ParseCoreMacros(mDoc.RootElement);
                        data.Macros = macros;
                        macroIdToInfo = idMap;
                    }
                }
                catch { }
            }
            int perKeyActCount = 0;
            int perKeyLedCount = 0;
            int bindingsCount = 0;

            for (int pIdx = 0; pIdx < selectedProfiles.Count && pIdx < 3; pIdx++)
            {
                var src = selectedProfiles[pIdx];
                var dst = data.Profiles[pIdx];
                dst.Index = pIdx;
                dst.Name = $"CORE Profile {pIdx + 1}";
                dst.ActiveLayerIndex = Math.Clamp(GetInt(src, "activeLayerIndex", 0), 0, 2);

                string? pid = GetString(src, "id");
                if (!string.IsNullOrWhiteSpace(currentProfileId) &&
                    string.Equals(pid, currentProfileId, StringComparison.Ordinal))
                {
                    data.ActiveProfileIndex = pIdx;
                }

                if (src.TryGetProperty("presetLightingRecord", out var preset) && preset.ValueKind == JsonValueKind.Object)
                {
                    string eff = GetString(preset, "effectIdentifier") ?? "NormallyOn";
                    dst.BaseLighting = new BaseLightingConfig
                    {
                        Effect = Protocol.EffectMap.ContainsKey(eff) ? eff : "NormallyOn",
                        Multicolor = GetBool(preset, "multicolorMode", false),
                        Color = ReadRgbaFirstColor(preset, "colors", "#E6EDF7"),
                        Brightness = Math.Clamp(GetInt(preset, "brightness", 80), 0, 100),
                        Speed = Math.Clamp(GetInt(preset, "speed", 50), 0, 100)
                    };
                }

                dst.PerKeyLighting = new PerKeyLightingConfig { Brightness = 100, Keys = [] };
                if (src.TryGetProperty("perKeyLightingRecord", out var pkLed) && pkLed.ValueKind == JsonValueKind.Object)
                {
                    dst.PerKeyLighting.Brightness = Math.Clamp(GetInt(pkLed, "brightness", 100), 0, 100);
                    if (pkLed.TryGetProperty("keyLightingRecords", out var ledList) && ledList.ValueKind == JsonValueKind.Array)
                    {
                        foreach (var item in ledList.EnumerateArray())
                        {
                            if (item.ValueKind != JsonValueKind.Object) continue;
                            string? keyId = NormalizeCorePhysicalKey(GetString(item, "keyIdentifier"));
                            if (string.IsNullOrWhiteSpace(keyId)) continue;
                            if (keyId != "Badge" && keyId != "Sidelight" && !Protocol.IsKnownPhysicalKey(keyId))
                                continue;

                            dst.PerKeyLighting.Keys.Add(new PerKeyLedEntry
                            {
                                Key = keyId,
                                Color = ReadRgbaArray(item, "color", "#FF3B30"),
                                Breathing = GetBool(item, "breathing", false)
                            });
                            perKeyLedCount++;
                        }
                    }
                }

                int fallbackPolling = 1000;
                int fallbackDebounce = 15;
                if (src.TryGetProperty("keyboardPerformanceRecord", out var perf) && perf.ValueKind == JsonValueKind.Object)
                {
                    fallbackPolling = GetInt(perf, "pollingRate", 1000);
                    fallbackDebounce = GetInt(perf, "inputLatency", 15);
                }

                if (src.TryGetProperty("layers", out var layersEl) && layersEl.ValueKind == JsonValueKind.Object)
                {
                    for (int lIdx = 0; lIdx < 3; lIdx++)
                    {
                        var dstLayer = dst.Layers[lIdx];
                        dstLayer.Index = lIdx;
                        dstLayer.Actuation.PerKey = [];
                        dstLayer.Keybindings = new KeybindingsConfig();

                        if (!layersEl.TryGetProperty(lIdx.ToString(), out var srcLayer) || srcLayer.ValueKind != JsonValueKind.Object)
                            continue;

                        int poll = GetInt(srcLayer, "pollingRate", fallbackPolling);
                        dstLayer.PollingRateHz = Protocol.PollingRateMap.ContainsKey(poll) ? poll : 1000;
                        dstLayer.DebounceMs = Math.Clamp(GetInt(srcLayer, "inputLatency", fallbackDebounce), 0, 20);

                        if (srcLayer.TryGetProperty("HEProperties", out var he) && he.ValueKind == JsonValueKind.Object)
                        {
                            dstLayer.Actuation.DeadzoneMm = RoundMm(GetDouble(he, "actuationDeadzoneValue", 3.7), 3.7);

                            if (he.TryGetProperty("globalActuationState", out var glob) && glob.ValueKind == JsonValueKind.Object)
                            {
                                dstLayer.Actuation.Global = new GlobalActuationConfig
                                {
                                    PressMm = RoundMm(GetDouble(glob, "actuationPressValue", 2.0), 2.0),
                                    RapidTrigger = GetBool(glob, "rapidTriggerEnabled", false),
                                    RtPressMm = RoundMm(GetDouble(glob, "rapidTriggerPressValue", 0.2), 0.2),
                                    RtReleaseMm = RoundMm(GetDouble(glob, "rapidTriggerReleaseValue", 0.3), 0.3)
                                };
                            }

                            JsonElement perKeyArr = default;
                            bool hasPerKey =
                                (he.TryGetProperty("perKeyAcutationStates", out perKeyArr) && perKeyArr.ValueKind == JsonValueKind.Array) ||
                                (he.TryGetProperty("perKeyActuationStates", out perKeyArr) && perKeyArr.ValueKind == JsonValueKind.Array);

                            if (hasPerKey)
                            {
                                foreach (var item in perKeyArr.EnumerateArray())
                                {
                                    if (item.ValueKind != JsonValueKind.Object) continue;
                                    string? keyId = NormalizeCorePhysicalKey(GetString(item, "keyIdentifier"));
                                    if (string.IsNullOrWhiteSpace(keyId) || !Protocol.IsKnownPhysicalKey(keyId))
                                        continue;

                                    dstLayer.Actuation.PerKey.Add(new PerKeyActuationConfig
                                    {
                                        Key = keyId,
                                        PressMm = RoundMm(GetDouble(item, "actuationPressValue", 1.0), 1.0),
                                        RapidTrigger = GetBool(item, "rapidTriggerEnabled", false),
                                        RtPressMm = RoundMm(GetDouble(item, "rapidTriggerPressValue", 0.2), 0.2),
                                        RtReleaseMm = RoundMm(GetDouble(item, "rapidTriggerReleaseValue", 0.3), 0.3)
                                    });
                                    perKeyActCount++;
                                }
                            }

                            if (he.TryGetProperty("keyBindings_modTap", out var mtArr) && mtArr.ValueKind == JsonValueKind.Array)
                            {
                                foreach (var item in mtArr.EnumerateArray())
                                {
                                    string? trigger = NormalizeCorePhysicalKey(GetString(item, "triggerKeyIdentifier"));
                                    string? tap = NormalizeCoreOutputKey(ExtractKeyIdentifier(item, "tapAction"));
                                    string? hold = NormalizeCoreOutputKey(ExtractKeyIdentifier(item, "holdAction")) ?? trigger;
                                    if (IsValidTriggerAndTarget(trigger, tap) && Protocol.IsValidOutputKey(hold))
                                    {
                                        dstLayer.Keybindings.ModTaps.Add(new ModTapBinding
                                        {
                                            TriggerKey = trigger!,
                                            TapKey = tap!,
                                            HoldKey = hold!,
                                            HoldTimeoutMs = Math.Clamp(GetInt(item, "holdTimeout", 200), 10, 1000)
                                        });
                                        bindingsCount++;
                                    }
                                }
                            }

                            if (he.TryGetProperty("keyBindings_toggle", out var tgArr) && tgArr.ValueKind == JsonValueKind.Array)
                            {
                                foreach (var item in tgArr.EnumerateArray())
                                {
                                    string? trigger = NormalizeCorePhysicalKey(GetString(item, "triggerKeyIdentifier"));
                                    string? action = NormalizeCoreOutputKey(ExtractKeyIdentifier(item, "toggleAction"));
                                    if (IsValidTriggerAndTarget(trigger, action) && Protocol.HidKeyCodeMap.ContainsKey(trigger!))
                                    {
                                        dstLayer.Keybindings.Toggles.Add(new ToggleBinding
                                        {
                                            TriggerKey = trigger!,
                                            ToggleKey = action!,
                                            ToggleType = Math.Clamp(GetInt(item, "toggleType", 1), 0, 1)
                                        });
                                        bindingsCount++;
                                    }
                                }
                            }

                            if (he.TryGetProperty("keyBindings_dynamicKeystroke", out var dksArr) && dksArr.ValueKind == JsonValueKind.Array)
                            {
                                foreach (var item in dksArr.EnumerateArray())
                                {
                                    string? trigger = NormalizeCorePhysicalKey(GetString(item, "triggerKeyIdentifier"));
                                    if (string.IsNullOrWhiteSpace(trigger) || !Protocol.IsKnownPhysicalKey(trigger))
                                        continue;
                                    if (!item.TryGetProperty("keys", out var keysObj) || keysObj.ValueKind != JsonValueKind.Object)
                                        continue;

                                    var dks = new DksBinding
                                    {
                                        TriggerKey = trigger,
                                        StageOneMm = RoundMm(GetDouble(item, "stageOneActuation", 1.0), 1.0),
                                        StageOnePress = ReadDksPoint(keysObj, "0"),
                                        StageTwoPress = ReadDksPoint(keysObj, "1"),
                                        StageTwoRelease = ReadDksPoint(keysObj, "2"),
                                        StageOneRelease = ReadDksPoint(keysObj, "3")
                                    };
                                    if (dks.StageOnePress is not null || dks.StageTwoPress is not null ||
                                        dks.StageTwoRelease is not null || dks.StageOneRelease is not null)
                                    {
                                        dstLayer.Keybindings.Dks.Add(dks);
                                        bindingsCount++;
                                    }
                                }
                            }
                        }

                        if (srcLayer.TryGetProperty("keybindingData", out var kbData) &&
                            kbData.ValueKind == JsonValueKind.Object &&
                            kbData.TryGetProperty("boundKeys", out var boundArr) &&
                            boundArr.ValueKind == JsonValueKind.Array)
                        {
                            foreach (var item in boundArr.EnumerateArray())
                            {
                                string? source = NormalizeCorePhysicalKey(GetString(item, "componentIdentifier"));
                                if (string.IsNullOrWhiteSpace(source)) continue;
                                if (!item.TryGetProperty("target", out var tgt) || tgt.ValueKind != JsonValueKind.Object)
                                    continue;
                                if (source == "RotaryEncoder")
                                {
                                    string? bType = GetString(tgt, "bindingType");
                                    var pair = MapCoreRotaryBinding(bType);
                                    if (pair is not null)
                                    {
                                        dstLayer.Keybindings.Remaps.Add(pair.Value.Up);
                                        dstLayer.Keybindings.Remaps.Add(pair.Value.Down);
                                        bindingsCount += 2;
                                    }
                                    continue;
                                }
                                if (!Protocol.IsKnownPhysicalKey(source) && !Protocol.IsRotaryKey(source))
                                    continue;
                                if (string.Equals(GetString(tgt, "bindingType"), "Macro", StringComparison.OrdinalIgnoreCase))
                                {
                                    string? mId = GetString(tgt, "macroId");
                                    if (!string.IsNullOrEmpty(mId) && macroIdToInfo.TryGetValue(mId, out var mInfo))
                                    {
                                        dstLayer.Keybindings.Macros.Add(new MacroBinding
                                        {
                                            TriggerKey = source,
                                            MacroSlot = mInfo.Slot,
                                            Mode = mInfo.Mode
                                        });
                                        bindingsCount++;
                                    }
                                    continue;
                                }
                                string? targetKey = NormalizeCoreOutputKey(GetString(tgt, "keyIdentifier") ?? GetString(tgt, "key") ?? GetString(tgt, "bindingValue"));
                                if (string.IsNullOrWhiteSpace(targetKey) || !Protocol.IsValidOutputKey(targetKey))
                                    continue;

                                dstLayer.Keybindings.Remaps.Add(new RemapBinding
                                {
                                    SourceKey = source,
                                    TargetKey = targetKey
                                });
                                bindingsCount++;
                            }
                        }
                    }
                }
            }

            Protocol.SanitizeStudioData(data);

            return new CoreImportResultDto
            {
                Success = true,
                ProfilesImported = selectedProfiles.Count,
                PerKeyActuationCount = perKeyActCount,
                PerKeyLedCount = perKeyLedCount,
                KeybindingsCount = bindingsCount,
                Data = data,
                Message = $"Imported {selectedProfiles.Count} profile(s) from Glorious CORE ({perKeyActCount} per-key actuation, {perKeyLedCount} per-key LED, {bindingsCount} binding(s), {data.Macros.Count} macro(s))."
            };
        }
        catch (Exception ex)
        {
            return new CoreImportResultDto
            {
                Success = false,
                Message = $"Glorious CORE import failed: {ex.Message}"
            };
        }
    }

    private static string? NormalizeCorePhysicalKey(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;
        return raw switch
        {
            "BackslashLeft" => "IntlBackslash",
            "Hashtag" => "IntlHash",
            "Return" => "Enter",
            "Menu" => "ContextMenu",
            "Custom_Fnkey" => "Fn",
            _ => raw
        };
    }

    private static (List<MacroDefinition> Macros, Dictionary<string, (int Slot, string Mode)> IdMap) ParseCoreMacros(JsonElement root)
    {
        var macros = new List<MacroDefinition>();
        var idMap = new Dictionary<string, (int Slot, string Mode)>(StringComparer.Ordinal);
        if (!root.TryGetProperty("macros", out var arr) || arr.ValueKind != JsonValueKind.Array)
            return (macros, idMap);

        int nextSlot = 1;
        foreach (var item in arr.EnumerateArray())
        {
            if (item.ValueKind != JsonValueKind.Object || macros.Count >= 16) continue;
            int rawSlot = GetInt(item, "value", nextSlot);
            int slot = Math.Clamp(rawSlot, 1, 16);
            if (macros.Any(x => x.Slot == slot))
            {
                slot = Enumerable.Range(1, 16).FirstOrDefault(s => macros.All(x => x.Slot != s));
                if (slot == 0) continue;
            }
            nextSlot = Math.Min(16, slot + 1);

            string name = GetString(item, "name") ?? $"CORE Macro {slot}";
            string rawMode = GetString(item, "mode") ?? "NoRepeat";
            string mode = rawMode switch
            {
                "Toggle" => "Toggle",
                "RepeatWhileHolding" => "RepeatWhileHolding",
                _ => "NoRepeat"
            };

            var rawPoints = new List<(string Key, int Time, bool Press)>();
            if (item.TryGetProperty("schedule", out var sched) && sched.ValueKind == JsonValueKind.Object &&
                sched.TryGetProperty("entries", out var entries) && entries.ValueKind == JsonValueKind.Array)
            {
                foreach (var entry in entries.EnumerateArray())
                {
                    if (entry.ValueKind != JsonValueKind.Object) continue;
                    if (!entry.TryGetProperty("actions", out var actions) || actions.ValueKind != JsonValueKind.Array) continue;
                    foreach (var act in actions.EnumerateArray())
                    {
                        if (act.ValueKind != JsonValueKind.Object) continue;
                        string? k = NormalizeCoreOutputKey(NormalizeCorePhysicalKey(GetString(act, "inputName")));
                        if (string.IsNullOrEmpty(k) || !Protocol.HidKeyCodeMap.ContainsKey(k) || k == "None") continue;
                        int start = Math.Max(0, GetInt(act, "startTime", 0));
                        int end = Math.Max(start + 10, GetInt(act, "endTime", start + 20));
                        rawPoints.Add((k, start, true));
                        rawPoints.Add((k, end, false));
                    }
                }
            }

            rawPoints.Sort((a, b) => a.Time.CompareTo(b.Time));
            var events = new List<MacroEvent>();
            for (int i = 0; i < rawPoints.Count; i++)
            {
                int delay = i + 1 < rawPoints.Count ? Math.Max(1, rawPoints[i + 1].Time - rawPoints[i].Time) : 10;
                events.Add(new MacroEvent { Key = rawPoints[i].Key, Press = rawPoints[i].Press, DelayMs = Math.Clamp(delay, 1, 65535) });
            }

            if (events.Count == 0) continue;
            macros.Add(new MacroDefinition { Slot = slot, Name = name, Mode = mode, RepeatCount = 1, Events = events });
            string? id = GetString(item, "id");
            if (!string.IsNullOrEmpty(id)) idMap[id] = (slot, mode);
        }

        return (macros, idMap);
    }

    private static string? NormalizeCoreOutputKey(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;
        return raw switch
        {
            "BackslashLeft" => "IntlBackslash",
            "Hashtag" => "IntlHash",
            "Return" => "Enter",
            "Multimedia_Fun_0" or "OpenMediaPlayer" => "MediaPlayer",
            "Multimedia_Fun_1" or "PlayPause" => "MediaPlayPause",
            "Multimedia_Fun_4" or "Stop" => "MediaStop",
            "Multimedia_Fun_5" or "Mute" or "AudioVolumeMute" => "MediaMute",
            "Multimedia_Fun_6" or "VolumeUp" or "AudioVolumeUp" or "Volume_Increase" => "MediaVolumeUp",
            "Multimedia_Fun_7" or "VolumeDown" or "AudioVolumeDown" or "Volume_Decrease" => "MediaVolumeDown",
            "Multimedia_Fun_8" or "NextTrack" => "MediaTrackNext",
            "Multimedia_Fun_9" or "PreviousTrack" => "MediaTrackPrevious",
            "KEYBOARD_Fun_10" or "ProfileCycleUp" => "ProfileCycleUp",
            "KEYBOARD_Fun_11" or "ProfileCycleDown" => "ProfileCycleDown",
            "KEYBOARD_Fun_12" or "LayerCycleUp" => "LayerCycleUp",
            "KEYBOARD_Fun_13" or "LayerCycleDown" => "LayerCycleDown",
            "LED_Brightness_Increase" => "LedBrightnessUp",
            "LED_Brightness_Decrease" => "LedBrightnessDown",
            "MOUSE_Fun_14" or "mouse_left" => "MouseLeft",
            "MOUSE_Fun_15" or "mouse_right" => "MouseRight",
            "MOUSE_Fun_16" or "mouse_middle" => "MouseMiddle",
            "MOUSE_Fun_17" or "mouse_back" => "MouseBack",
            "MOUSE_Fun_18" or "mouse_forward" => "MouseForward",
            "MOUSE_Fun_19" or "MouseScrollUp" => "MouseScrollUp",
            "MOUSE_Fun_20" or "MouseScrollDown" => "MouseScrollDown",
            "MouseScrollLeft" => "MouseScrollLeft",
            "MouseScrollRight" => "MouseScrollRight",
            "Brightness_Increase" => "ScreenBrightnessUp",
            "Brightness_Decrease" => "ScreenBrightnessDown",
            "Custom_Fnkey" => "Fn",
            "Shortcuts_Fun_25" or "Email" => "ShortcutEmail",
            "Shortcuts_Fun_26" or "Calculator" => "ShortcutCalculator",
            "Shortcuts_Fun_27" or "Shortcuts_Fun_28" or "MyComputer" or "Explorer" => "ShortcutExplorer",
            "Shortcuts_Fun_29" or "BrowserHome" => "BrowserHome",
            "Shortcuts_Fun_30" or "BrowserRefresh" => "BrowserRefresh",
            "Shortcuts_Fun_31" or "BrowserStop" => "BrowserStop",
            "Shortcuts_Fun_32" or "BrowserBack" => "BrowserBack",
            "Shortcuts_Fun_33" or "BrowserForward" => "BrowserForward",
            "Shortcuts_Fun_34" or "BrowserSearch" => "BrowserSearch",
            _ => raw
        };
    }

    private static (RemapBinding Up, RemapBinding Down)? MapCoreRotaryBinding(string? bindingType) => bindingType switch
    {
        "LightingBrightness" => (new RemapBinding { SourceKey = "EncoderUp", TargetKey = "LedBrightnessUp" }, new RemapBinding { SourceKey = "EncoderDown", TargetKey = "LedBrightnessDown" }),
        "Zoom" => (new RemapBinding { SourceKey = "EncoderUp", TargetKey = "Equal", Modifier1 = "ControlLeft" }, new RemapBinding { SourceKey = "EncoderDown", TargetKey = "Minus", Modifier1 = "ControlLeft" }),
        "ScrollX" => (new RemapBinding { SourceKey = "EncoderUp", TargetKey = "MouseScrollDown" }, new RemapBinding { SourceKey = "EncoderDown", TargetKey = "MouseScrollUp" }),
        "ScrollY" => (new RemapBinding { SourceKey = "EncoderUp", TargetKey = "MouseScrollRight" }, new RemapBinding { SourceKey = "EncoderDown", TargetKey = "MouseScrollLeft" }),
        "ScrubVideo" => (new RemapBinding { SourceKey = "EncoderUp", TargetKey = "ArrowRight", Modifier1 = "ControlLeft" }, new RemapBinding { SourceKey = "EncoderDown", TargetKey = "ArrowLeft", Modifier1 = "ControlLeft" }),
        "SwitchApplications" => (new RemapBinding { SourceKey = "EncoderUp", TargetKey = "Escape", Modifier1 = "AltLeft" }, new RemapBinding { SourceKey = "EncoderDown", TargetKey = "Escape", Modifier1 = "AltLeft", Modifier2 = "ShiftLeft" }),
        "SoundControl" => (new RemapBinding { SourceKey = "EncoderUp", TargetKey = "MediaVolumeUp" }, new RemapBinding { SourceKey = "EncoderDown", TargetKey = "MediaVolumeDown" }),
        _ => null
    };

    private static bool IsValidTriggerAndTarget(string? trigger, string? target) =>
        !string.IsNullOrWhiteSpace(trigger) &&
        Protocol.IsKnownPhysicalKey(trigger) &&
        Protocol.IsValidOutputKey(target);

    private static DksPointAction? ReadDksPoint(JsonElement keysObj, string slot)
    {
        if (!keysObj.TryGetProperty(slot, out var pt) || pt.ValueKind != JsonValueKind.Object)
            return null;
        string? key = NormalizeCoreOutputKey(GetString(pt, "keyIdentifier") ?? GetString(pt, "key") ?? GetString(pt, "bindingValue"));
        if (string.IsNullOrWhiteSpace(key) || !Protocol.IsValidOutputKey(key))
            return null;
        return new DksPointAction
        {
            Key = key,
            Continuous = GetBool(pt, "continuous", false)
        };
    }

    private static string? ExtractKeyIdentifier(JsonElement obj, string prop)
    {
        if (!obj.TryGetProperty(prop, out var el)) return null;
        if (el.ValueKind == JsonValueKind.String) return el.GetString();
        if (el.ValueKind == JsonValueKind.Object)
            return GetString(el, "keyIdentifier") ?? GetString(el, "key");
        return null;
    }

    private static string ReadRgbaFirstColor(JsonElement obj, string prop, string fallback)
    {
        if (!obj.TryGetProperty(prop, out var arr) || arr.ValueKind != JsonValueKind.Array) return fallback;
        foreach (var first in arr.EnumerateArray())
        {
            return ParseRgbaElement(first, fallback);
        }
        return fallback;
    }

    private static string ReadRgbaArray(JsonElement obj, string prop, string fallback)
    {
        if (!obj.TryGetProperty(prop, out var el)) return fallback;
        return ParseRgbaElement(el, fallback);
    }

    private static string ParseRgbaElement(JsonElement el, string fallback)
    {
        if (el.ValueKind == JsonValueKind.String)
            return Protocol.SanitizeHexColor(el.GetString(), fallback);
        if (el.ValueKind != JsonValueKind.Array) return fallback;

        int[] ch = [0, 0, 0];
        int i = 0;
        foreach (var v in el.EnumerateArray())
        {
            if (i >= 3) break;
            if (v.ValueKind == JsonValueKind.Number && v.TryGetInt32(out int num))
                ch[i] = Math.Clamp(num, 0, 255);
            i++;
        }
        return i >= 3 ? $"#{ch[0]:X2}{ch[1]:X2}{ch[2]:X2}" : fallback;
    }

    private static double RoundMm(double val, double fallback)
    {
        if (double.IsNaN(val) || double.IsInfinity(val)) return fallback;
        return Math.Round(Math.Clamp(val, 0.1, 4.0), 1, MidpointRounding.AwayFromZero);
    }

    private static string? GetString(JsonElement obj, string prop) =>
        obj.TryGetProperty(prop, out var el) && el.ValueKind == JsonValueKind.String ? el.GetString() : null;

    private static int GetInt(JsonElement obj, string prop, int fallback)
    {
        if (!obj.TryGetProperty(prop, out var el) || el.ValueKind != JsonValueKind.Number) return fallback;
        if (el.TryGetInt32(out int v)) return v;
        if (el.TryGetDouble(out double d) && double.IsFinite(d)) return (int)Math.Clamp(Math.Truncate(d), int.MinValue, int.MaxValue);
        return fallback;
    }

    private static double GetDouble(JsonElement obj, string prop, double fallback) =>
        obj.TryGetProperty(prop, out var el) && el.ValueKind == JsonValueKind.Number && el.TryGetDouble(out double v) ? v : fallback;

    private static bool GetBool(JsonElement obj, string prop, bool fallback) =>
        obj.TryGetProperty(prop, out var el) && (el.ValueKind == JsonValueKind.True || el.ValueKind == JsonValueKind.False) ? el.GetBoolean() : fallback;
}
