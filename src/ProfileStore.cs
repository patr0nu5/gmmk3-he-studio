using System.Text.Json;

namespace Gmmk3HeStudio;

public sealed class ProfileStore
{
    private readonly string _filePath;
    private readonly object _gate = new();
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public ProfileStore()
    {
        string dir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
            "GMMK3-HE-Studio"
        );
        Directory.CreateDirectory(dir);
        _filePath = Path.Combine(dir, "profiles.json");
    }

    public string FilePath => _filePath;

    public StudioData Load()
    {
        lock (_gate)
        {
            if (File.Exists(_filePath))
            {
                try
                {
                    var loaded = JsonSerializer.Deserialize<StudioData>(File.ReadAllText(_filePath), JsonOpts);
                    if (loaded is not null && loaded.Profiles is { Count: > 0 })
                    {
                        EnsureStructure(loaded);
                        Protocol.SanitizeStudioData(loaded);
                        return loaded;
                    }
                }
                catch
                {
                }
            }

            var created = CreateDefaultData();
            SaveInternal(created);
            return created;
        }
    }

    public StudioData Save(StudioData data)
    {
        lock (_gate)
        {
            EnsureStructure(data);
            Protocol.SanitizeStudioData(data);
            SaveInternal(data);
            return data;
        }
    }

    public StudioData Update(Action<StudioData> mutator)
    {
        lock (_gate)
        {
            var data = LoadNoLock();
            mutator(data);
            EnsureStructure(data);
            Protocol.SanitizeStudioData(data);
            SaveInternal(data);
            return data;
        }
    }

    private StudioData LoadNoLock()
    {
        if (File.Exists(_filePath))
        {
            try
            {
                var loaded = JsonSerializer.Deserialize<StudioData>(File.ReadAllText(_filePath), JsonOpts);
                if (loaded is not null && loaded.Profiles is { Count: > 0 })
                {
                    EnsureStructure(loaded);
                    Protocol.SanitizeStudioData(loaded);
                    return loaded;
                }
            }
            catch { }
        }
        return CreateDefaultData();
    }

    private void SaveInternal(StudioData data)
    {
        string tmp = _filePath + ".tmp";
        File.WriteAllText(tmp, JsonSerializer.Serialize(data, JsonOpts));
        File.Move(tmp, _filePath, overwrite: true);
    }

    public static StudioData CreateDefaultData()
    {
        var data = new StudioData { ActiveProfileIndex = 0 };
        for (int p = 0; p < 3; p++)
        {
            var profile = new KeyboardProfile
            {
                Index = p,
                Name = p == 0 ? "Gaming (Profile 1)" : $"Profile {p + 1}",
                ActiveLayerIndex = 0,
                BaseLighting = new BaseLightingConfig
                {
                    Effect = "NormallyOn",
                    Multicolor = false,
                    Color = "#E6EDF7",
                    Brightness = 75,
                    Speed = 50
                },
                PerKeyLighting = new PerKeyLightingConfig
                {
                    Brightness = 100,
                    Keys = p == 0
                        ? [
                            new PerKeyLedEntry { Key = "KeyW", Color = "#FF3B30" },
                            new PerKeyLedEntry { Key = "KeyA", Color = "#FF3B30" },
                            new PerKeyLedEntry { Key = "KeyS", Color = "#FF3B30" },
                            new PerKeyLedEntry { Key = "KeyD", Color = "#FF3B30" }
                        ]
                        : []
                }
            };

            for (int l = 0; l < 3; l++)
            {
                var layer = new KeyboardLayer
                {
                    Index = l,
                    PollingRateHz = 1000,
                    DebounceMs = 2,
                    Actuation = new ActuationConfig
                    {
                        DeadzoneMm = 3.7,
                        Global = new GlobalActuationConfig
                        {
                            PressMm = 2.0,
                            RapidTrigger = false,
                            RtPressMm = 0.2,
                            RtReleaseMm = 0.3
                        },
                        PerKey = (p == 0 && l == 0)
                            ? [
                                new PerKeyActuationConfig { Key = "KeyW", PressMm = 0.7, RapidTrigger = true, RtPressMm = 0.1, RtReleaseMm = 0.3 },
                                new PerKeyActuationConfig { Key = "KeyA", PressMm = 0.7, RapidTrigger = true, RtPressMm = 0.1, RtReleaseMm = 0.3 },
                                new PerKeyActuationConfig { Key = "KeyS", PressMm = 0.7, RapidTrigger = true, RtPressMm = 0.1, RtReleaseMm = 0.3 },
                                new PerKeyActuationConfig { Key = "KeyD", PressMm = 0.7, RapidTrigger = true, RtPressMm = 0.1, RtReleaseMm = 0.3 },
                                new PerKeyActuationConfig { Key = "KeyQ", PressMm = 1.0, RapidTrigger = false },
                                new PerKeyActuationConfig { Key = "KeyE", PressMm = 1.0, RapidTrigger = false },
                                new PerKeyActuationConfig { Key = "KeyR", PressMm = 1.0, RapidTrigger = false },
                                new PerKeyActuationConfig { Key = "KeyF", PressMm = 1.0, RapidTrigger = false },
                                new PerKeyActuationConfig { Key = "KeyG", PressMm = 1.0, RapidTrigger = false },
                                new PerKeyActuationConfig { Key = "ShiftLeft", PressMm = 0.7, RapidTrigger = false },
                                new PerKeyActuationConfig { Key = "Space", PressMm = 0.7, RapidTrigger = false }
                            ]
                            : []
                    }
                };
                profile.Layers.Add(layer);
            }

            data.Profiles.Add(profile);
        }
        return data;
    }

    private static void EnsureStructure(StudioData data)
    {
        data.ActiveProfileIndex = Math.Clamp(data.ActiveProfileIndex, 0, 2);
        data.Profiles = (data.Profiles ?? []).Where(p => p is not null).Take(3).ToList();
        while (data.Profiles.Count < 3)
        {
            int idx = data.Profiles.Count;
            data.Profiles.Add(new KeyboardProfile { Index = idx, Name = $"Profile {idx + 1}" });
        }
        for (int p = 0; p < 3; p++)
        {
            var prof = data.Profiles[p];
            prof.Index = p;
            prof.ActiveLayerIndex = Math.Clamp(prof.ActiveLayerIndex, 0, 2);
            prof.BaseLighting ??= new BaseLightingConfig();
            prof.PerKeyLighting ??= new PerKeyLightingConfig();
            prof.PerKeyLighting.Keys = (prof.PerKeyLighting.Keys ?? []).Where(k => k is not null).ToList();
            prof.Layers = (prof.Layers ?? []).Where(l => l is not null).Take(3).ToList();
            while (prof.Layers.Count < 3)
            {
                prof.Layers.Add(new KeyboardLayer { Index = prof.Layers.Count });
            }
            for (int l = 0; l < 3; l++)
            {
                prof.Layers[l].Index = l;
                prof.Layers[l].Actuation ??= new ActuationConfig();
                prof.Layers[l].Actuation.Global ??= new GlobalActuationConfig();
                prof.Layers[l].Actuation.PerKey = (prof.Layers[l].Actuation.PerKey ?? []).Where(k => k is not null).ToList();
                prof.Layers[l].Keybindings ??= new KeybindingsConfig();
                prof.Layers[l].Keybindings.Remaps = (prof.Layers[l].Keybindings.Remaps ?? []).Where(x => x is not null).ToList();
                prof.Layers[l].Keybindings.ModTaps = (prof.Layers[l].Keybindings.ModTaps ?? []).Where(x => x is not null).ToList();
                prof.Layers[l].Keybindings.Toggles = (prof.Layers[l].Keybindings.Toggles ?? []).Where(x => x is not null).ToList();
                prof.Layers[l].Keybindings.Dks = (prof.Layers[l].Keybindings.Dks ?? []).Where(x => x is not null).ToList();
            }
        }
    }
}
