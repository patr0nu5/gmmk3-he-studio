using System.Diagnostics;
using System.Runtime.Versioning;
using System.Text.Json;
using Gmmk3HeStudio;

[assembly: SupportedOSPlatform("windows")]

const int DefaultPort = 48271;
int port = DefaultPort;
bool openBrowser = !args.Contains("--no-open", StringComparer.OrdinalIgnoreCase);
for (int i = 0; i < args.Length - 1; i++)
{
    if (args[i].Equals("--port", StringComparison.OrdinalIgnoreCase) && int.TryParse(args[i + 1], out int parsed) && parsed is >= 1 and <= 65535)
    {
        port = parsed;
    }
}

static string ResolveContentRoot()
{
    string dir = AppContext.BaseDirectory;
    for (int i = 0; i < 6; i++)
    {
        if (Directory.Exists(Path.Combine(dir, "wwwroot"))) return dir;
        var parent = Directory.GetParent(dir);
        if (parent is null) break;
        dir = parent.FullName;
    }
    return Directory.GetCurrentDirectory();
}

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    ContentRootPath = ResolveContentRoot()
});

string url = $"http://127.0.0.1:{port}";
builder.WebHost.UseUrls(url);
builder.WebHost.ConfigureKestrel(opts => opts.Limits.MaxRequestBodySize = 5 * 1024 * 1024);
builder.Logging.SetMinimumLevel(LogLevel.Warning);

builder.Services.AddSingleton<EventBus>();
builder.Services.AddSingleton<ProfileStore>();
builder.Services.AddSingleton<HidTransport>();
builder.Services.AddSingleton<RawInputMonitor>();
builder.Services.ConfigureHttpJsonOptions(opts =>
{
    opts.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
});

var app = builder.Build();

app.Use(async (ctx, next) =>
{
    string host = ctx.Request.Host.Value ?? "";
    bool validHost = host.Equals($"127.0.0.1:{port}", StringComparison.OrdinalIgnoreCase) ||
                     host.Equals($"localhost:{port}", StringComparison.OrdinalIgnoreCase);
    if (!validHost)
    {
        ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
        await ctx.Response.WriteAsJsonAsync(new ApplyResultDto { Success = false, Message = "Invalid Host header." });
        return;
    }

    if (ctx.Request.Path.StartsWithSegments("/api") &&
        !HttpMethods.IsGet(ctx.Request.Method) &&
        !HttpMethods.IsHead(ctx.Request.Method))
    {
        static bool IsAllowedOrigin(string? value, int p)
        {
            if (string.IsNullOrEmpty(value)) return true;
            if (!Uri.TryCreate(value, UriKind.Absolute, out var uri)) return false;
            return uri.Scheme == "http" && (uri.Host == "127.0.0.1" || uri.Host == "localhost") && uri.Port == p;
        }

        string? secFetch = ctx.Request.Headers["Sec-Fetch-Site"].FirstOrDefault();
        bool badFetchSite = !string.IsNullOrEmpty(secFetch) &&
                            !secFetch.Equals("same-origin", StringComparison.OrdinalIgnoreCase) &&
                            !secFetch.Equals("none", StringComparison.OrdinalIgnoreCase);
        string? origin = ctx.Request.Headers.Origin.FirstOrDefault();
        string? referer = ctx.Request.Headers.Referer.FirstOrDefault();
        if (badFetchSite || !IsAllowedOrigin(origin, port) || (string.IsNullOrEmpty(origin) && !IsAllowedOrigin(referer, port)))
        {
            ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
            await ctx.Response.WriteAsJsonAsync(new ApplyResultDto { Success = false, Message = "Cross-origin API writes are forbidden." });
            return;
        }
    }
    await next();
});

app.UseDefaultFiles();
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx =>
    {
        ctx.Context.Response.Headers.CacheControl = "no-cache, no-store, must-revalidate";
    }
});

var jsonOpts = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

app.MapGet("/api/status", async (HidTransport hid, RawInputMonitor raw, bool? fw, bool? flash, CancellationToken ct) =>
{
    var status = await hid.GetStatusAsync(queryFirmware: fw ?? true, queryFlash: flash ?? true, ct);
    status.RawPollingActive = raw.IsActive;
    return Results.Ok(status);
});

app.MapGet("/api/hardware/probe", (HidTransport hid) => Results.Ok(hid.ProbeGloriousDevices()));

app.MapPost("/api/hardware/sync", async (HidTransport hid, RawInputMonitor raw, ProfileStore store, EventBus bus, CancellationToken ct) =>
{
    var status = await hid.GetStatusAsync(queryFirmware: true, queryFlash: true, ct);
    status.RawPollingActive = raw.IsActive;
    if (!status.Connected || status.FlashState is null)
    {
        return Results.Ok(new HardwareSyncResultDto
        {
            Success = false,
            Message = status.Error ?? "Keyboard not connected; showing saved local profile.",
            Status = status,
            Data = store.Load()
        });
    }

    var flash = status.FlashState;
    var updated = store.Update(data =>
    {
        int p = Math.Clamp(flash.ProfileIndex ?? data.ActiveProfileIndex, 0, 2);
        int l = Math.Clamp(flash.LayerIndex ?? data.Profiles[p].ActiveLayerIndex, 0, 2);
        data.ActiveProfileIndex = p;
        data.Profiles[p].ActiveLayerIndex = l;

        if (flash.BaseLighting is not null)
        {
            data.Profiles[p].BaseLighting = new BaseLightingConfig
            {
                Effect = flash.BaseLighting.Effect,
                Multicolor = flash.BaseLighting.Multicolor,
                Color = flash.BaseLighting.Color,
                Brightness = flash.BaseLighting.Brightness,
                Speed = flash.BaseLighting.Speed
            };
        }

        if (flash.UsbPollingRateHz is int hz && Protocol.PollingRateMap.ContainsKey(hz))
        {
            data.Profiles[p].Layers[l].PollingRateHz = hz;
        }

        if (flash.DebounceMs is int deb)
        {
            data.Profiles[p].Layers[l].DebounceMs = Math.Clamp(deb, 0, 20);
        }

        if (flash.SleepTimer is not null)
        {
            data.SleepTimer = new SleepTimerConfig
            {
                Enabled = flash.SleepTimer.Enabled,
                IdleMinutes = flash.SleepTimer.IdleMinutes
            };
        }
    });

    var parts = new List<string>
    {
        $"Slot P{(flash.ProfileIndex ?? 0) + 1}/L{(flash.LayerIndex ?? 0) + 1}"
    };
    if (flash.ActuationModeName is not null)
        parts.Add($"Actuation={flash.ActuationModeName}");
    if (flash.BaseLighting is not null)
        parts.Add($"LED={flash.BaseLighting.Effect} {flash.BaseLighting.Color} ({flash.BaseLighting.Brightness}%)");
    if (flash.UsbPollingRateHz is int pHz)
        parts.Add($"Poll={pHz}Hz");
    if (flash.DebounceMs is int dMs)
        parts.Add($"Debounce={dMs}ms");
    if (flash.SleepTimer is not null)
        parts.Add(flash.SleepTimer.Enabled ? $"Sleep={flash.SleepTimer.IdleMinutes}m" : "Sleep=Off");
    if (status.Battery is not null)
        parts.Add($"Battery={status.Battery.Percent}%");

    string summary = $"Synced from onboard flash: {string.Join(", ", parts)}.";
    bus.Log(summary);

    return Results.Ok(new HardwareSyncResultDto
    {
        Success = true,
        Message = summary,
        Status = status,
        Data = updated
    });
});

app.MapGet("/api/polling", (RawInputMonitor raw) => Results.Ok(raw.GetSnapshot()));
app.MapPost("/api/polling/start", (RawInputMonitor raw) => Results.Ok(raw.Start()));
app.MapPost("/api/polling/stop", (RawInputMonitor raw) => Results.Ok(raw.Stop()));
app.MapPost("/api/polling/reset", (RawInputMonitor raw) => Results.Ok(raw.Reset()));
app.MapGet("/api/windows/ghost-controller", () => Results.Ok(GhostControllerFix.GetStatus()));
app.MapPost("/api/windows/ghost-controller", (GhostControllerToggleRequest req, EventBus bus) =>
    Results.Ok(GhostControllerFix.SetEnabled(req.Enable, bus)));

app.MapGet("/api/profiles", (ProfileStore store) =>
{
    return Results.Ok(store.Load());
});

app.MapPut("/api/profiles", (StudioData data, ProfileStore store) =>
{
    return Results.Ok(store.Save(data));
});

app.MapPost("/api/profiles/reset", (ProfileStore store) =>
{
    return Results.Ok(store.Save(ProfileStore.CreateDefaultData()));
});

app.MapGet("/api/export", (ProfileStore store) =>
{
    var data = store.Load();
    byte[] bytes = JsonSerializer.SerializeToUtf8Bytes(data, new JsonSerializerOptions
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    });
    return Results.File(bytes, "application/json", "gmmk3-he-studio-profiles.json");
});

app.MapPost("/api/import", async (HttpRequest req, ProfileStore store) =>
{
    if (req.ContentLength is > 5 * 1024 * 1024)
        return Results.BadRequest(new ApplyResultDto { Success = false, Message = "Import JSON exceeds 5 MB limit." });

    using var reader = new StreamReader(req.Body);
    string raw = await reader.ReadToEndAsync();
    if (raw.Length > 5 * 1024 * 1024)
        return Results.BadRequest(new ApplyResultDto { Success = false, Message = "Import JSON exceeds 5 MB limit." });
    if (string.IsNullOrWhiteSpace(raw))
        return Results.BadRequest(new ApplyResultDto { Success = false, Message = "Empty JSON payload." });

    try
    {
        using var doc = JsonDocument.Parse(raw);
        if (CoreImporter.LooksLikeCoreMacrosJson(doc.RootElement))
        {
            var current = store.Load();
            var macroRes = CoreImporter.ImportMacrosIntoData(raw, current);
            if (!macroRes.Success || macroRes.Data is null)
                return Results.BadRequest(new ApplyResultDto { Success = false, Message = macroRes.Message });
            return Results.Ok(store.Save(macroRes.Data));
        }
        if (CoreImporter.LooksLikeCoreProfilesJson(doc.RootElement))
        {
            var coreRes = CoreImporter.ImportFromJson(raw);
            if (!coreRes.Success || coreRes.Data is null)
                return Results.BadRequest(new ApplyResultDto { Success = false, Message = coreRes.Message });
            return Results.Ok(store.Save(coreRes.Data));
        }

        var data = JsonSerializer.Deserialize<StudioData>(raw, jsonOpts);
        if (data?.Profiles is null || data.Profiles.Count == 0 || data.Profiles.Count > 3)
        {
            return Results.BadRequest(new ApplyResultDto { Success = false, Message = "Invalid profile JSON: expected 1 to 3 profiles." });
        }
        return Results.Ok(store.Save(data));
    }
    catch (Exception ex)
    {
        return Results.BadRequest(new ApplyResultDto { Success = false, Message = $"Invalid JSON: {ex.Message}" });
    }
});

app.MapPost("/api/import/core", (ProfileStore store, EventBus bus) =>
{
    var imported = CoreImporter.ImportFromDefaultDatastore();
    if (!imported.Success || imported.Data is null)
    {
        return Results.BadRequest(imported);
    }

    imported.Data = store.Save(imported.Data);
    bus.Log(imported.Message);
    return Results.Ok(imported);
});

app.MapGet("/api/logs", (EventBus bus) => Results.Ok(bus.GetRecentLogs()));

app.MapPost("/api/profile/activate", async (ActivateProfileRequest req, ProfileStore store, HidTransport hid, CancellationToken ct) =>
{
    int p = Math.Clamp(req.ProfileIndex, 0, 2);
    int l = Math.Clamp(req.LayerIndex, 0, 2);

    var steps = new List<(byte[], int, string)>
    {
        (Protocol.BuildSetProfileIndex(p, l), Protocol.DefaultDelayMs, $"Activate Profile {p + 1} / Layer {l + 1}")
    };

    var res = await hid.ExecuteBatchAsync("Switch Profile/Layer", steps, 0, ct);
    if (res.Success)
    {
        store.Update(data =>
        {
            data.ActiveProfileIndex = p;
            data.Profiles[p].ActiveLayerIndex = l;
        });
    }
    return Results.Ok(res);
});

app.MapPost("/api/apply/actuation", async (StudioData data, ProfileStore store, HidTransport hid, CancellationToken ct) =>
{
    store.Save(data);
    int p = Math.Clamp(data.ActiveProfileIndex, 0, 2);
    var prof = data.Profiles[p];
    int l = Math.Clamp(prof.ActiveLayerIndex, 0, 2);
    var act = prof.Layers[l].Actuation;

    string layout = hid.GetConnectedLayout();
    var keyMap = Protocol.GetPhysicalKeyMap(layout);

    static string SigOf(double press, bool rt, double rtP, double rtR) =>
        rt ? $"{press:0.0}|1|{rtP:0.0}|{rtR:0.0}" : $"{press:0.0}|0";

    var perKeyById = act.PerKey.ToDictionary(k => k.Key, StringComparer.Ordinal);
    var counts = new Dictionary<string, (int N, double Press, bool Rt, double RtP, double RtR)>(StringComparer.Ordinal);
    foreach (string kName in keyMap.Keys)
    {
        var (pr, rt, rtP, rtR) = perKeyById.TryGetValue(kName, out var ov)
            ? (ov.PressMm, ov.RapidTrigger, ov.RtPressMm, ov.RtReleaseMm)
            : (act.Global.PressMm, act.Global.RapidTrigger, act.Global.RtPressMm, act.Global.RtReleaseMm);
        string sig = SigOf(pr, rt, rtP, rtR);
        counts[sig] = counts.TryGetValue(sig, out var cur) ? (cur.N + 1, pr, rt, rtP, rtR) : (1, pr, rt, rtP, rtR);
    }

    var best = counts.Values.OrderByDescending(x => x.N).FirstOrDefault();
    double effPress = best.N > 0 ? best.Press : act.Global.PressMm;
    bool effRt = best.N > 0 ? best.Rt : act.Global.RapidTrigger;
    double effRtP = best.N > 0 ? best.RtP : act.Global.RtPressMm;
    double effRtR = best.N > 0 ? best.RtR : act.Global.RtReleaseMm;
    string effSig = SigOf(effPress, effRt, effRtP, effRtR);

    var steps = new List<(byte[], int, string)>
    {
        (Protocol.BuildSetCustomActuationMode(), Protocol.DefaultDelayMs, "Set Custom Actuation Mode (0x1D)"),
        (Protocol.BuildActuationReport(
            p, l, isPerKey: false, physicalKey: 0,
            effPress, effRt, effRtP, effRtR,
            act.DeadzoneMm
        ), Protocol.DefaultDelayMs, $"Global Actuation {effPress:0.0}mm RT={(effRt ? "ON" : "OFF")}")
    };

    foreach (var kv in keyMap)
    {
        var (pr, rt, rtP, rtR) = perKeyById.TryGetValue(kv.Key, out var ov)
            ? (ov.PressMm, ov.RapidTrigger, ov.RtPressMm, ov.RtReleaseMm)
            : (act.Global.PressMm, act.Global.RapidTrigger, act.Global.RtPressMm, act.Global.RtReleaseMm);
        if (SigOf(pr, rt, rtP, rtR) == effSig) continue;
        steps.Add((
            Protocol.BuildActuationReport(
                p, l, isPerKey: true, physicalKey: kv.Value,
                pr, rt, rtP, rtR, null
            ),
            Protocol.DefaultDelayMs,
            $"Per-Key {kv.Key} (#{kv.Value}) {pr:0.0}mm RT={(rt ? $"{rtP:0.0}/{rtR:0.0}" : "OFF")}"
        ));
    }

    var res = await hid.ExecuteBatchAsync("Flash Actuation", steps, 0, ct);
    return Results.Ok(res);
});

app.MapPost("/api/apply/lighting", async (StudioData data, bool? baseOnly, bool? perKeyOnly, ProfileStore store, HidTransport hid, CancellationToken ct) =>
{
    store.Save(data);
    int p = Math.Clamp(data.ActiveProfileIndex, 0, 2);
    var prof = data.Profiles[p];

    bool doBase = perKeyOnly != true;
    bool doPerKey = baseOnly != true;
    var spec = hid.GetConnectedSpec();
    bool isWirelessLink = string.Equals(spec?.Connection, "Receiver", StringComparison.OrdinalIgnoreCase);
    int prePerKeyDelay = isWirelessLink ? Protocol.PerKeyWirelessInitialDelayMs : Protocol.PerKeyInitialDelayMs;
    int pkColorDelay = isWirelessLink ? Protocol.PerKeyWirelessColorDelayMs : Protocol.PerKeyColorDelayMs;
    int pkModeDelay = isWirelessLink ? Protocol.PerKeyWirelessModeDelayMs : Protocol.PerKeyModeDelayMs;
    var steps = new List<(byte[], int, string)>();
    bool switchedProfile = hid.LastHardwareProfileIndex != p;

    if (switchedProfile)
    {
        int l = Math.Clamp(prof.ActiveLayerIndex, 0, 2);
        steps.Add((Protocol.BuildSetProfileIndex(p, l), (!doBase && doPerKey) ? prePerKeyDelay : Protocol.DefaultDelayMs, $"Activate Profile {p + 1} / Layer {l + 1}"));
    }

    if (doBase)
    {
        var (mainLed, sideLed) = Protocol.BuildBaseLightingReports(prof.BaseLighting);
        steps.Add((mainLed, Protocol.DefaultDelayMs, $"Base Lighting ({prof.BaseLighting.Effect} {prof.BaseLighting.Color})"));
        steps.Add((sideLed, doPerKey ? prePerKeyDelay : Protocol.DefaultDelayMs, $"Side LED Sync ({prof.BaseLighting.Effect} {prof.BaseLighting.Color})"));
    }

    if (doPerKey)
    {
        var (colorPages, modePages) = Protocol.BuildPerKeyLightingReports(prof.PerKeyLighting, hid.GetConnectedLayout());
        for (int i = 0; i < colorPages.Count; i++)
        {
            steps.Add((colorPages[i], pkColorDelay, $"Per-Key Color Page {i + 1}/9"));
        }
        for (int i = 0; i < modePages.Count; i++)
        {
            bool isLast = i == modePages.Count - 1;
            steps.Add((modePages[i], isLast ? Math.Max(pkModeDelay, Protocol.DefaultDelayMs) : pkModeDelay, $"Per-Key Mode Page {i + 1}/3"));
        }
    }

    int initDelay = (doPerKey && !doBase && !switchedProfile) ? prePerKeyDelay : 0;
    var res = await hid.ExecuteBatchAsync("Flash Lighting", steps, initDelay, ct);
    return Results.Ok(res);
});

app.MapPost("/api/apply/keybindings", async (StudioData data, ProfileStore store, HidTransport hid, CancellationToken ct) =>
{
    store.Save(data);
    int p = Math.Clamp(data.ActiveProfileIndex, 0, 2);
    var prof = data.Profiles[p];
    int l = Math.Clamp(prof.ActiveLayerIndex, 0, 2);
    var kb = prof.Layers[l].Keybindings;

    var steps = new List<(byte[], int, string)>();
    string layout = hid.GetConnectedLayout();
    var keyMap = Protocol.GetPhysicalKeyMap(layout);
    byte[] zero4 = [0, 0, 0, 0];

    foreach (var r in kb.Remaps)
    {
        if (!Protocol.TryGetRemapPhysicalKey(layout, r.SourceKey, out byte phys)) continue;
        byte[] code4 = Protocol.EncodeDeviceKeyCode(r.TargetKey, r.Modifier1, r.Modifier2);
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, code4, 0), Protocol.DefaultDelayMs, $"Remap {r.SourceKey} -> {r.TargetKey}"));
    }

    foreach (var mt in kb.ModTaps)
    {
        if (!keyMap.TryGetValue(mt.TriggerKey, out byte phys)) continue;
        byte[] hold4 = Protocol.EncodeDeviceKeyCode(string.IsNullOrEmpty(mt.HoldKey) ? mt.TriggerKey : mt.HoldKey);
        byte[] tap4 = Protocol.EncodeDeviceKeyCode(mt.TapKey);
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, hold4, 0), Protocol.ComplexKeystrokeDelayMs, $"Mod-Tap {mt.TriggerKey} hold={mt.HoldKey}"));
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, tap4, 1), Protocol.ComplexKeystrokeDelayMs, $"Mod-Tap {mt.TriggerKey} tap={mt.TapKey}"));
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, zero4, 2), Protocol.ComplexKeystrokeDelayMs, $"Mod-Tap {mt.TriggerKey} slot2"));
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, zero4, 3), Protocol.ComplexKeystrokeDelayMs, $"Mod-Tap {mt.TriggerKey} slot3"));
        steps.Add((Protocol.BuildModTapMagnetism(p, l, phys, mt.HoldTimeoutMs), Protocol.DefaultDelayMs, $"Mod-Tap {mt.TriggerKey} enable ({mt.HoldTimeoutMs}ms)"));
    }

    foreach (var tg in kb.Toggles)
    {
        if (!keyMap.TryGetValue(tg.TriggerKey, out byte phys)) continue;
        byte[] tog4 = Protocol.EncodeDeviceKeyCode(tg.ToggleKey);
        byte[] base4 = Protocol.EncodeDeviceKeyCode(tg.TriggerKey);
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, tog4, 0), Protocol.ComplexKeystrokeDelayMs, $"Toggle {tg.TriggerKey} action={tg.ToggleKey}"));
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, base4, 1), Protocol.ComplexKeystrokeDelayMs, $"Toggle {tg.TriggerKey} base"));
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, zero4, 2), Protocol.ComplexKeystrokeDelayMs, $"Toggle {tg.TriggerKey} slot2"));
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, zero4, 3), Protocol.ComplexKeystrokeDelayMs, $"Toggle {tg.TriggerKey} slot3"));
        steps.Add((Protocol.BuildToggleMagnetism(p, l, phys, tg.ToggleType), Protocol.DefaultDelayMs, $"Toggle {tg.TriggerKey} enable"));
    }

    foreach (var dks in kb.Dks)
    {
        if (!keyMap.TryGetValue(dks.TriggerKey, out byte phys)) continue;
        (byte Sub, DksPointAction? Act, string Name)[] points =
        [
            (0, dks.StageOnePress, "Stage1Press"),
            (1, dks.StageTwoPress, "Stage2Press"),
            (2, dks.StageTwoRelease, "Stage2Release"),
            (3, dks.StageOneRelease, "Stage1Release")
        ];
        foreach (var (sub, act, name) in points)
        {
            if (act is not null && !string.IsNullOrEmpty(act.Key))
            {
                byte[] code4 = Protocol.EncodeDeviceKeyCode(act.Key);
                steps.Add((Protocol.BuildSetKeystroke(p, l, phys, code4, sub), Protocol.DksKeystrokeDelayMs, $"DKS {dks.TriggerKey} {name}={act.Key}"));
            }
        }
        steps.Add((Protocol.BuildDksMagnetism(p, l, phys, dks), Protocol.DefaultDelayMs, $"DKS {dks.TriggerKey} enable (stage1={dks.StageOneMm:0.0}mm)"));
    }

    var macroSlotsUsed = kb.Macros.Select(m => m.MacroSlot).Distinct().ToList();
    foreach (int slot in macroSlotsUsed)
    {
        var def = data.Macros.FirstOrDefault(m => m.Slot == slot);
        if (def is null || def.Events.Count == 0) continue;
        List<byte[]> pages;
        try
        {
            pages = Protocol.BuildMacroReports(def);
        }
        catch (InvalidOperationException ex)
        {
            return Results.BadRequest(new ApplyResultDto { Success = false, Message = ex.Message });
        }
        for (int i = 0; i < pages.Count; i++)
        {
            int delay = i == pages.Count - 1 ? Protocol.DefaultDelayMs + 300 : Protocol.DefaultDelayMs;
            steps.Add((pages[i], delay, $"Macro #{slot} ({def.Name}) Page {i + 1}/{pages.Count}"));
        }
    }

    foreach (var mb in kb.Macros)
    {
        if (!Protocol.TryGetRemapPhysicalKey(layout, mb.TriggerKey, out byte phys)) continue;
        var def = data.Macros.FirstOrDefault(m => m.Slot == mb.MacroSlot);
        if (def is null || def.Events.Count == 0) continue;
        string mode = string.IsNullOrEmpty(mb.Mode) ? def.Mode : mb.Mode;
        byte[] code4 = Protocol.EncodeMacroKeyCode(mb.MacroSlot, mode);
        steps.Add((Protocol.BuildSetKeystroke(p, l, phys, code4, 0), Protocol.DefaultDelayMs, $"Bind Macro #{mb.MacroSlot} -> {mb.TriggerKey} ({mode})"));
    }

    if (steps.Count == 0)
    {
        return Results.Ok(new ApplyResultDto { Success = true, PacketsSent = 0, Message = "No custom keybindings configured on this layer." });
    }

    var res = await hid.ExecuteBatchAsync("Flash Keybindings", steps, 0, ct);
    return Results.Ok(res);
});

app.MapPost("/api/keybindings/clear", async (ClearBindingRequest req, ProfileStore store, HidTransport hid, CancellationToken ct) =>
{
    string layout = hid.GetConnectedLayout();
    int p = Math.Clamp(req.ProfileIndex, 0, 2);
    int l = Math.Clamp(req.LayerIndex, 0, 2);

    if (req.Key == "RotaryEncoder")
    {
        var rotMap = Protocol.GetRotaryKeyMap(layout);
        var rotSteps = new List<(byte[], int, string)>();
        foreach (var kv in rotMap)
        {
            rotSteps.Add((Protocol.BuildSetKeystroke(p, l, kv.Value, Protocol.GetDefaultKeyCode(kv.Key), 0), Protocol.DefaultDelayMs, $"Restore {kv.Key} default"));
        }
        var rotRes = await hid.ExecuteBatchAsync("Reset Knob Bindings", rotSteps, 0, ct);
        if (rotRes.Success)
        {
            store.Update(data =>
            {
                data.Profiles[p].Layers[l].Keybindings.Remaps.RemoveAll(x => Protocol.IsRotaryKey(x.SourceKey));
                data.Profiles[p].Layers[l].Keybindings.Macros.RemoveAll(x => Protocol.IsRotaryKey(x.TriggerKey));
            });
        }
        return Results.Ok(rotRes);
    }

    if (string.IsNullOrEmpty(req.Key) || !Protocol.TryGetRemapPhysicalKey(layout, req.Key, out byte phys))
        return Results.BadRequest(new ApplyResultDto { Success = false, Message = $"Unknown key for active layout: {req.Key}" });

    byte[] zero4 = [0, 0, 0, 0];
    byte[] def4 = Protocol.GetDefaultKeyCode(req.Key);

    List<(byte[], int, string)> steps = Protocol.IsRotaryKey(req.Key)
        ? [(Protocol.BuildSetKeystroke(p, l, phys, def4, 0), Protocol.DefaultDelayMs, $"Restore {req.Key} default")]
        : [
            (Protocol.BuildSetKeystroke(p, l, phys, def4, 0), Protocol.ComplexKeystrokeDelayMs, $"Restore {req.Key} default"),
            (Protocol.BuildSetKeystroke(p, l, phys, zero4, 1), Protocol.ComplexKeystrokeDelayMs, $"Clear {req.Key} slot1"),
            (Protocol.BuildSetKeystroke(p, l, phys, zero4, 2), Protocol.ComplexKeystrokeDelayMs, $"Clear {req.Key} slot2"),
            (Protocol.BuildSetKeystroke(p, l, phys, zero4, 3), Protocol.ComplexKeystrokeDelayMs, $"Clear {req.Key} slot3"),
            (Protocol.BuildClearHeKey(p, l, phys), Protocol.DefaultDelayMs, $"Clear HE mode on {req.Key}")
        ];

    var res = await hid.ExecuteBatchAsync($"Reset {req.Key} Binding", steps, 0, ct);
    if (res.Success)
    {
        store.Update(data =>
        {
            var kb = data.Profiles[p].Layers[l].Keybindings;
            kb.Remaps.RemoveAll(x => x.SourceKey == req.Key);
            kb.ModTaps.RemoveAll(x => x.TriggerKey == req.Key);
            kb.Toggles.RemoveAll(x => x.TriggerKey == req.Key);
            kb.Dks.RemoveAll(x => x.TriggerKey == req.Key);
            kb.Macros.RemoveAll(x => x.TriggerKey == req.Key);
        });
    }
    return Results.Ok(res);
});

app.MapPost("/api/apply/performance", async (ApplyPerformanceRequest req, ProfileStore store, HidTransport hid, CancellationToken ct) =>
{
    int p = Math.Clamp(req.ProfileIndex, 0, 2);
    int l = Math.Clamp(req.LayerIndex, 0, 2);
    if (req.ApplyPollingRate && !Protocol.PollingRateMap.ContainsKey(req.PollingRateHz))
    {
        return Results.BadRequest(new ApplyResultDto { Success = false, Message = $"Unsupported polling rate: {req.PollingRateHz} Hz." });
    }

    var steps = new List<(byte[], int, string)>();
    var spec = hid.GetConnectedSpec();

    if (req.ApplyDebounce)
    {
        steps.Add((Protocol.BuildDebounce(req.DebounceMs), Protocol.DefaultDelayMs, $"Set Debounce {req.DebounceMs}ms (0x11)"));
    }
    if (req.ApplyPollingRate)
    {
        steps.Add((Protocol.BuildPollingRate(p, req.PollingRateHz), Protocol.DefaultDelayMs, $"Set Polling Rate {req.PollingRateHz}Hz (0x04)"));
    }
    if (req.ApplySleepTimer)
    {
        int mins = Math.Clamp(req.SleepIdleMinutes, 1, 254);
        steps.Add((Protocol.BuildSetSleepTimer(req.SleepEnabled, mins, spec?.Wireless ?? false), Protocol.DefaultDelayMs, req.SleepEnabled ? $"Set Sleep Timer {mins}m (0x12)" : "Disable Sleep Timer (0x12)"));
    }
    if (req.ApplyActuationMode)
    {
        int modeCode = Math.Clamp(req.ActuationModeCode, 0, 3);
        string modeName = Protocol.ActuationModeNames.TryGetValue(modeCode, out string? n) ? n : $"Mode {modeCode}";
        steps.Add((Protocol.BuildSetActuationMode(modeCode), Protocol.DefaultDelayMs, $"Set Actuation Mode {modeName} (0x1D)"));
    }

    if (steps.Count == 0)
    {
        return Results.Ok(new ApplyResultDto { Success = true, PacketsSent = 0, Message = "Nothing selected to apply." });
    }

    var res = await hid.ExecuteBatchAsync("Apply Performance", steps, 0, ct);
    if (res.Success)
    {
        store.Update(data =>
        {
            if (req.ApplyPollingRate) data.Profiles[p].Layers[l].PollingRateHz = req.PollingRateHz;
            if (req.ApplyDebounce) data.Profiles[p].Layers[l].DebounceMs = Math.Clamp(req.DebounceMs, 0, 20);
            if (req.ApplySleepTimer)
            {
                data.SleepTimer.Enabled = req.SleepEnabled;
                data.SleepTimer.IdleMinutes = Math.Clamp(req.SleepIdleMinutes, 1, 254);
            }
        });
    }
    return Results.Ok(res);
});

app.MapPost("/api/hardware/reset", async (ResetHardwareRequest req, ProfileStore store, HidTransport hid, CancellationToken ct) =>
{
    int p = Math.Clamp(req.ProfileIndex, 0, 2);
    int l = Math.Clamp(req.LayerIndex, 0, 2);
    bool fullProfile = string.Equals(req.Scope, "profile", StringComparison.OrdinalIgnoreCase);
    string layout = hid.GetConnectedLayout();
    var data = store.Load();
    var prof = data.Profiles[p];
    var steps = new List<(byte[], int, string)>();
    byte[] zero4 = [0, 0, 0, 0];

    int[] targetLayers = fullProfile ? [0, 1, 2] : [l];
    steps.Add((Protocol.BuildSetCustomActuationMode(), Protocol.DefaultDelayMs, "Set Custom Actuation Mode (0x1D)"));
    foreach (int lIdx in targetLayers)
    {
        var layer = prof.Layers[lIdx];
        steps.Add((Protocol.BuildActuationReport(p, lIdx, false, 0, 2.0, false, 0.2, 0.3, 3.7), Protocol.DefaultDelayMs, $"Reset P{p + 1}/L{lIdx + 1} Global Actuation 2.0mm"));

        var keysToClear = new HashSet<string>(StringComparer.Ordinal);
        foreach (var r in layer.Keybindings.Remaps) keysToClear.Add(r.SourceKey);
        foreach (var m in layer.Keybindings.ModTaps) keysToClear.Add(m.TriggerKey);
        foreach (var t in layer.Keybindings.Toggles) keysToClear.Add(t.TriggerKey);
        foreach (var d in layer.Keybindings.Dks) keysToClear.Add(d.TriggerKey);
        foreach (var mb in layer.Keybindings.Macros) keysToClear.Add(mb.TriggerKey);
        foreach (var rk in Protocol.GetRotaryKeyMap(layout).Keys) keysToClear.Add(rk);

        foreach (string key in keysToClear)
        {
            if (!Protocol.TryGetRemapPhysicalKey(layout, key, out byte phys)) continue;
            byte[] def4 = Protocol.GetDefaultKeyCode(key);
            if (Protocol.IsRotaryKey(key))
            {
                steps.Add((Protocol.BuildSetKeystroke(p, lIdx, phys, def4, 0), Protocol.DefaultDelayMs, $"Restore P{p + 1}/L{lIdx + 1} {key}"));
            }
            else
            {
                steps.Add((Protocol.BuildSetKeystroke(p, lIdx, phys, def4, 0), Protocol.ComplexKeystrokeDelayMs, $"Restore P{p + 1}/L{lIdx + 1} {key}"));
                steps.Add((Protocol.BuildSetKeystroke(p, lIdx, phys, zero4, 1), Protocol.ComplexKeystrokeDelayMs, $"Clear {key} slot1"));
                steps.Add((Protocol.BuildSetKeystroke(p, lIdx, phys, zero4, 2), Protocol.ComplexKeystrokeDelayMs, $"Clear {key} slot2"));
                steps.Add((Protocol.BuildSetKeystroke(p, lIdx, phys, zero4, 3), Protocol.ComplexKeystrokeDelayMs, $"Clear {key} slot3"));
                steps.Add((Protocol.BuildClearHeKey(p, lIdx, phys), Protocol.DefaultDelayMs, $"Clear HE mode {key}"));
            }
        }
    }

    if (fullProfile)
    {
        if (hid.LastHardwareProfileIndex != p)
        {
            steps.Add((Protocol.BuildSetProfileIndex(p, l), Protocol.DefaultDelayMs, $"Activate Profile {p + 1} / Layer {l + 1}"));
        }
        var resetSpec = hid.GetConnectedSpec();
        bool isWirelessLink = string.Equals(resetSpec?.Connection, "Receiver", StringComparison.OrdinalIgnoreCase);
        int prePerKeyDelay = isWirelessLink ? Protocol.PerKeyWirelessInitialDelayMs : Protocol.PerKeyInitialDelayMs;
        int pkColorDelay = isWirelessLink ? Protocol.PerKeyWirelessColorDelayMs : Protocol.PerKeyColorDelayMs;
        int pkModeDelay = isWirelessLink ? Protocol.PerKeyWirelessModeDelayMs : Protocol.PerKeyModeDelayMs;
        var stockBase = new BaseLightingConfig { Effect = "NormallyOn", Multicolor = false, Color = "#E6EDF7", Brightness = 75, Speed = 50 };
        var (mainLed, sideLed) = Protocol.BuildBaseLightingReports(stockBase);
        steps.Add((mainLed, Protocol.DefaultDelayMs, "Reset Base Lighting (Single Color #E6EDF7 75%)"));
        steps.Add((sideLed, prePerKeyDelay, "Reset Side Lighting"));
        var (cPages, mPages) = Protocol.BuildPerKeyLightingReports(new PerKeyLightingConfig { Brightness = 100, Keys = [] }, layout);
        for (int i = 0; i < cPages.Count; i++) steps.Add((cPages[i], pkColorDelay, $"Clear Per-Key Colors {i + 1}/9"));
        for (int i = 0; i < mPages.Count; i++)
        {
            bool isLast = i == mPages.Count - 1;
            steps.Add((mPages[i], isLast ? Math.Max(pkModeDelay, Protocol.DefaultDelayMs) : pkModeDelay, $"Clear Per-Key Modes {i + 1}/3"));
        }
    }

    var res = await hid.ExecuteBatchAsync(fullProfile ? $"Safe Reset Profile {p + 1}" : $"Safe Reset P{p + 1}/L{l + 1}", steps, 0, ct);
    if (res.Success)
    {
        store.Update(d =>
        {
            var dp = d.Profiles[p];
            foreach (int lIdx in targetLayers)
            {
                dp.Layers[lIdx].Actuation = new ActuationConfig();
                dp.Layers[lIdx].Keybindings = new KeybindingsConfig();
            }
            if (fullProfile)
            {
                dp.BaseLighting = new BaseLightingConfig { Effect = "NormallyOn", Multicolor = false, Color = "#E6EDF7", Brightness = 75, Speed = 50 };
                dp.PerKeyLighting = new PerKeyLightingConfig { Brightness = 100, Keys = [] };
            }
        });
    }
    return Results.Ok(res);
});

app.MapPost("/api/calibration/{stage:int}", async (int stage, HidTransport hid, CancellationToken ct) =>
{
    if (stage is not (1 or 3 or 4))
    {
        return Results.BadRequest(new ApplyResultDto { Success = false, Message = "Use stage 1 (resting baseline), 3 (start full-press), or 4 (finish full-press)." });
    }

    var steps = new List<(byte[], int, string)>();
    if (stage == 1)
    {
        steps.Add((Protocol.BuildCalibration(1), 2500, "Calibration Stage 1 (resting start, keep hands off keys)"));
        steps.Add((Protocol.BuildCalibration(2), Protocol.DefaultDelayMs, "Calibration Stage 2 (resting complete)"));
    }
    else if (stage == 3)
    {
        steps.Add((Protocol.BuildCalibration(3), Protocol.DefaultDelayMs, "Calibration Stage 3 (press every key all the way down)"));
    }
    else
    {
        steps.Add((Protocol.BuildCalibration(4), Protocol.DefaultDelayMs, "Calibration Stage 4 (save calibration)"));
    }

    var res = await hid.ExecuteBatchAsync($"Switch Calibration Stage {stage}", steps, 0, ct);
    return Results.Ok(res);
});

app.MapPost("/api/visualization", async (VisualizationRequest req, HidTransport hid, CancellationToken ct) =>
{
    var res = await hid.SetVisualizationAsync(req.Enabled, ct);
    return Results.Ok(res);
});

app.MapGet("/api/events", async (HttpContext ctx, EventBus bus, IHostApplicationLifetime lifetime, CancellationToken ct) =>
{
    ctx.Response.Headers.ContentType = "text/event-stream";
    ctx.Response.Headers.CacheControl = "no-cache";
    ctx.Response.Headers.Connection = "keep-alive";

    using var linked = CancellationTokenSource.CreateLinkedTokenSource(ct, lifetime.ApplicationStopping);
    var (subId, reader) = bus.Subscribe();
    try
    {
        await ctx.Response.WriteAsync(": connected\n\n", linked.Token);
        await ctx.Response.Body.FlushAsync(linked.Token);

        await foreach (var evt in reader.ReadAllAsync(linked.Token))
        {
            string payload = JsonSerializer.Serialize(evt, jsonOpts);
            await ctx.Response.WriteAsync($"data: {payload}\n\n", linked.Token);
            await ctx.Response.Body.FlushAsync(linked.Token);
        }
    }
    catch (OperationCanceledException)
    {
    }
    finally
    {
        bus.Unsubscribe(subId);
    }
});

app.Lifetime.ApplicationStarted.Register(() =>
{
    Console.WriteLine($"GMMK 3 HE Studio running at {url}");
    if (openBrowser)
    {
        try
        {
            Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
        }
        catch { }
    }
});

app.Run();
