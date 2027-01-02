using System.Text.Json.Serialization;

namespace Gmmk3HeStudio;

public sealed class StudioData
{
    public int SchemaVersion { get; set; } = 1;
    public int ActiveProfileIndex { get; set; } = 0;
    public SleepTimerConfig SleepTimer { get; set; } = new();
    public List<MacroDefinition> Macros { get; set; } = [];
    public List<KeyboardProfile> Profiles { get; set; } = [];
}

public sealed class SleepTimerConfig
{
    public bool Enabled { get; set; } = false;
    public int IdleMinutes { get; set; } = 5;
}

public sealed class MacroDefinition
{
    public int Slot { get; set; } = 1;
    public string Name { get; set; } = "Macro 1";
    public string Mode { get; set; } = "NoRepeat";
    public int RepeatCount { get; set; } = 1;
    public List<MacroEvent> Events { get; set; } = [];
}

public sealed class MacroEvent
{
    public string Key { get; set; } = "";
    public bool Press { get; set; } = true;
    public int DelayMs { get; set; } = 20;
}

public sealed class KeyboardProfile
{
    public int Index { get; set; }
    public string Name { get; set; } = "Profile 1";
    public int ActiveLayerIndex { get; set; } = 0;
    public List<KeyboardLayer> Layers { get; set; } = [];
    public BaseLightingConfig BaseLighting { get; set; } = new();
    public PerKeyLightingConfig PerKeyLighting { get; set; } = new();
}

public sealed class KeyboardLayer
{
    public int Index { get; set; }
    public int PollingRateHz { get; set; } = 1000;
    public int DebounceMs { get; set; } = 15;
    public ActuationConfig Actuation { get; set; } = new();
    public KeybindingsConfig Keybindings { get; set; } = new();
}

public sealed class ActuationConfig
{
    public double DeadzoneMm { get; set; } = 3.7;
    public GlobalActuationConfig Global { get; set; } = new();
    public List<PerKeyActuationConfig> PerKey { get; set; } = [];
}

public sealed class GlobalActuationConfig
{
    public double PressMm { get; set; } = 2.0;
    public bool RapidTrigger { get; set; } = false;
    public double RtPressMm { get; set; } = 0.2;
    public double RtReleaseMm { get; set; } = 0.3;
}

public sealed class PerKeyActuationConfig
{
    public string Key { get; set; } = "";
    public double PressMm { get; set; } = 1.0;
    public bool RapidTrigger { get; set; } = false;
    public double RtPressMm { get; set; } = 0.1;
    public double RtReleaseMm { get; set; } = 0.3;
}

public sealed class BaseLightingConfig
{
    public string Effect { get; set; } = "NormallyOn";
    public bool Multicolor { get; set; } = false;
    public string Color { get; set; } = "#FFFFFF";
    public int Brightness { get; set; } = 80;
    public int Speed { get; set; } = 50;
}

public sealed class PerKeyLightingConfig
{
    public int Brightness { get; set; } = 100;
    public List<PerKeyLedEntry> Keys { get; set; } = [];
}

public sealed class PerKeyLedEntry
{
    public string Key { get; set; } = "";
    public string Color { get; set; } = "#FF2020";
    public bool Breathing { get; set; } = false;
}

public sealed class KeybindingsConfig
{
    public List<RemapBinding> Remaps { get; set; } = [];
    public List<ModTapBinding> ModTaps { get; set; } = [];
    public List<ToggleBinding> Toggles { get; set; } = [];
    public List<DksBinding> Dks { get; set; } = [];
    public List<MacroBinding> Macros { get; set; } = [];
}

public sealed class MacroBinding
{
    public string TriggerKey { get; set; } = "";
    public int MacroSlot { get; set; } = 1;
    public string Mode { get; set; } = "NoRepeat";
}

public sealed class RemapBinding
{
    public string SourceKey { get; set; } = "";
    public string TargetKey { get; set; } = "";
    public string? Modifier1 { get; set; }
    public string? Modifier2 { get; set; }
}

public sealed class ModTapBinding
{
    public string TriggerKey { get; set; } = "";
    public string TapKey { get; set; } = "";
    public string HoldKey { get; set; } = "";
    public int HoldTimeoutMs { get; set; } = 200;
}

public sealed class ToggleBinding
{
    public string TriggerKey { get; set; } = "";
    public string ToggleKey { get; set; } = "";
    public int ToggleType { get; set; } = 1;
}

public sealed class DksBinding
{
    public string TriggerKey { get; set; } = "";
    public double StageOneMm { get; set; } = 1.0;
    public DksPointAction? StageOnePress { get; set; }
    public DksPointAction? StageTwoPress { get; set; }
    public DksPointAction? StageTwoRelease { get; set; }
    public DksPointAction? StageOneRelease { get; set; }
}

public sealed class DksPointAction
{
    public string Key { get; set; } = "";
    public bool Continuous { get; set; } = false;
}

public sealed class BatteryStatusDto
{
    public int Percent { get; set; }
    public string State { get; set; } = "unknown";
}

public sealed class DeviceStatusDto
{
    public bool Connected { get; set; }
    public string Model { get; set; } = "GMMK 3 HE 100 Wired ANSI";
    public string Layout { get; set; } = "100";
    public bool Wireless { get; set; }
    public string Connection { get; set; } = "USB";
    public string? VidPid { get; set; }
    public string? FeaturePath { get; set; }
    public string? InputPath { get; set; }
    public int? HardwareProfileIndex { get; set; }
    public int? HardwareLayerIndex { get; set; }
    public string? FirmwareWired { get; set; }
    public string? FirmwareRf { get; set; }
    public string? FirmwareLed { get; set; }
    public BatteryStatusDto? Battery { get; set; }
    public bool GloriousCoreRunning { get; set; }
    public bool DynamicLightingEnabled { get; set; }
    public string? UsbController { get; set; }
    public bool ChipsetUsbWarning { get; set; }
    public UsbEndpointPollingInfo? UsbPolling { get; set; }
    public HardwareFlashStateDto? FlashState { get; set; }
    public bool GloriousCoreProfilesAvailable { get; set; }
    public bool VisualizationActive { get; set; }
    public bool RawPollingActive { get; set; }
    public string? Error { get; set; }
}

public sealed class HardwareFlashStateDto
{
    public int? ProfileIndex { get; set; }
    public int? LayerIndex { get; set; }
    public int? ActuationModeCode { get; set; }
    public string? ActuationModeName { get; set; }
    public BaseLightingConfig? BaseLighting { get; set; }
    public BaseLightingConfig? SideLighting { get; set; }
    public SleepTimerConfig? SleepTimer { get; set; }
    public int? UsbPollingRateHz { get; set; }
    public int? DebounceMs { get; set; }
    public bool PerKeyActuationReadable { get; set; }
    public bool PerKeyLightingReadable { get; set; }
    public long SyncedAtMs { get; set; }
}

public sealed class HardwareSyncResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = "";
    public DeviceStatusDto? Status { get; set; }
    public StudioData? Data { get; set; }
}

public sealed class CoreImportResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = "";
    public int ProfilesImported { get; set; }
    public int PerKeyActuationCount { get; set; }
    public int PerKeyLedCount { get; set; }
    public int KeybindingsCount { get; set; }
    public StudioData? Data { get; set; }
}

public sealed class ApplyResultDto
{
    public bool Success { get; set; }
    public int PacketsSent { get; set; }
    public string Message { get; set; } = "";
    public List<string> Logs { get; set; } = [];
}

public sealed class ActivateProfileRequest
{
    public int ProfileIndex { get; set; }
    public int LayerIndex { get; set; }
}

public sealed class ApplyPerformanceRequest
{
    public int ProfileIndex { get; set; }
    public int LayerIndex { get; set; }
    public int PollingRateHz { get; set; }
    public int DebounceMs { get; set; }
    public bool ApplyPollingRate { get; set; }
    public bool ApplyDebounce { get; set; }
    public bool ApplySleepTimer { get; set; }
    public bool SleepEnabled { get; set; }
    public int SleepIdleMinutes { get; set; } = 5;
    public bool ApplyActuationMode { get; set; }
    public int ActuationModeCode { get; set; } = 3;
}

public sealed class ResetHardwareRequest
{
    public int ProfileIndex { get; set; }
    public int LayerIndex { get; set; }
    public string Scope { get; set; } = "layer";
}

public sealed class ClearBindingRequest
{
    public int ProfileIndex { get; set; }
    public int LayerIndex { get; set; }
    public string Key { get; set; } = "";
}

public sealed class VisualizationRequest
{
    public bool Enabled { get; set; }
}

public sealed class LiveEventDto
{
    public string Type { get; set; } = "";
    public long TimestampMs { get; set; }
    public int? RawValue { get; set; }
    public double? TravelMm { get; set; }
    public int? Percent { get; set; }
    public int? ProfileIndex { get; set; }
    public int? LayerIndex { get; set; }
    public string? Message { get; set; }
    public int? ProgressCurrent { get; set; }
    public int? ProgressTotal { get; set; }
    public RawPollingStatsDto? PollingStats { get; set; }
}

public sealed class UsbEndpointPollingInfo
{
    public string Speed { get; set; } = "";
    public int Port { get; set; }
    public int BInterval { get; set; }
    public double PollingRateHz { get; set; }
    public double IntervalMs { get; set; }
}

public sealed class RawPollingStatsDto
{
    public bool Active { get; set; }
    public int TotalEvents { get; set; }
    public int FilteredEvents { get; set; }
    public double? MinDeltaMs { get; set; }
    public double? P5DeltaMs { get; set; }
    public double? PeakHz { get; set; }
    public int? EstimatedRateHz { get; set; }
    public Dictionary<string, int> Buckets { get; set; } = new();
    public List<double> RecentDeltasMs { get; set; } = [];
}

public sealed class HidProbeCollectionDto
{
    public string UsagePage { get; set; } = "";
    public string Usage { get; set; } = "";
    public int FeatureBytes { get; set; }
    public int InputBytes { get; set; }
    public int OutputBytes { get; set; }
}

public sealed class HidProbeDeviceDto
{
    public string VidPid { get; set; } = "";
    public string ProductName { get; set; } = "";
    public bool Supported { get; set; }
    public string? KnownModel { get; set; }
    public List<HidProbeCollectionDto> Collections { get; set; } = [];
}

public sealed class HardwareProbeResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = "";
    public List<HidProbeDeviceDto> Devices { get; set; } = [];
    public string IssueMarkdown { get; set; } = "";
}

public sealed class GhostControllerDeviceDto
{
    public string InstanceId { get; set; } = "";
    public bool Disabled { get; set; }
}

public sealed class GhostControllerStatusDto
{
    public bool Success { get; set; }
    public bool Found { get; set; }
    public bool Disabled { get; set; }
    public string Message { get; set; } = "";
    public List<GhostControllerDeviceDto> Devices { get; set; } = [];
}

public sealed class GhostControllerToggleRequest
{
    public bool Enable { get; set; }
}
