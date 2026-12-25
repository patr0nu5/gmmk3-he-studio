# gmmk3-he-studio

Web UI and native Windows HID tool for the Glorious GMMK 3 HE 100% Wired ANSI keyboard.

I wrote this because Glorious CORE is genuinely awful spaghetti code. On my board it refused to save lighting, kept snapping back to Glorious Mode, froze the whole keyboard whenever I hit reset, and even sends 64-byte buffers on Windows where the HID feature report is 65 bytes (so switch calibration just fails). Got sick of fighting an Electron tray app that silently drops writes and made a small local .NET tool instead.

## What works

- Actuation (0.1 to 4.0 mm), Rapid Trigger press/release sensitivity, bottom deadzone, and per-key overrides
- Live Hall Effect travel readout so you can see if a switch is actually triggering early
- Whole-keyboard base lighting plus a drag-to-paint per-key editor that actually works on the Badge LED too (Glorious CORE writes the badge to the wrong slot, so badge color never saves there)
- Key remaps, Mod-Tap, Toggle keys, and 4-point DKS
- 3-step switch calibration using proper 65-byte HID reports
- Onboard flash sync on startup for what the firmware lets you read (active slot, base lighting, actuation mode, firmware version, USB polling rate)
- 1-click import from Glorious CORE's `DeviceProfiles.json`
- Native Win32 `WM_INPUT` polling tester and USB polling descriptor check

## Supported boards

Only 100% Wired ANSI boards are mapped right now (no wireless/BT, no 65%/75%, no ISO):

- GMMK 3 HE 100 Wired ANSI: `0x342D:0xE3DF` (tested on `KBv103` / `LEDv102`), `0x3794:0xB31B`, `0x3794:0xB308`
- GMMK 3 PRO HE 100 Wired ANSI: `0x342D:0xE3DC`, `0x3794:0xB312`

## Running it

Close Glorious CORE completely (check the system tray) and turn off Windows Dynamic Lighting (`Settings -> Personalization -> Dynamic Lighting`), otherwise Windows fights the keyboard for RGB control.

**From GitHub Releases (no .NET install needed):**
Grab the zip from Releases, extract it, and run `Gmmk3HeStudio.exe`. It serves the UI locally at `http://127.0.0.1:48271`. Since the binary isn't code-signed, Windows SmartScreen will complain the first time (`More info -> Run anyway`). You can check the zip against `SHA256SUMS.txt` or just compile it yourself.

**From source (needs .NET 10 SDK on Windows x64):**
```powershell
dotnet run --project Gmmk3HeStudio.csproj
```

Tests:
```powershell
dotnet run --project tests\ProtocolTests\ProtocolTests.csproj
```

## Quirks I ran into on KBv103

- **AMD chipset USB ports**: On my B650 board, plugging the keyboard into the chipset USB 3.20 controller caused it to soft-lock on polling-rate changes and resets until unplugged. Moving it to a rear CPU-direct USB port fixed it immediately.
- **Badge LED**: Glorious CORE tries to set the badge at the wrong hardware slot, which is why badge lighting never saves in CORE. On 100% ANSI `KBv103`, the real badge LED is an unused matrix slot right above NumLock, so clicking the Badge in Per-Key Paint works for both static and breathing colors.
- **Sidelights**: On `KBv103` / `LEDv102`, the side strips always follow Whole Keyboard Base Lighting (there is no working independent sidelight command on stock firmware). If you want the sidelights a different color than your keys, set Base Lighting to the sidelight color, click Paint -> All for your keys, and paint the Badge separately.
- **100% brightness quirk**: Setting base brightness to 100% actually clamps max white down to `#B4B4B4` (~71% gain) in firmware, making 95% slightly brighter than 100%.
- **Reading flash**: The board only lets you read back active profile/layer, base lighting, actuation mode, sleep timer, firmware versions, and live key travel. Per-key actuation, per-key RGB, and keybindings are write-only on firmware, so those live in `%AppData%\GMMK3-HE-Studio\profiles.json`.
- No firmware flashing here.

## HID notes (`UsagePage 0xFFFF`)

Config writes go over `Usage 0x02` as 65-byte Feature Reports (`ReportId = 0`). Live travel and hardware slot switches come in on `Usage 0x01` as 4-byte Input Reports (`0x05 0x1B <0..40>`). Checksum is `255 - (sum & 0xFF)` at byte `8` (byte `9` for `0x07`/`0x08`).

- `0x1D` / `0x9D`: set (`mode=3`) or get actuation mode (`0` Comfort, `1` Sensitive, `2` Game, `3` Custom)
- `0x1A` / `0x9A`: global/per-key actuation, Rapid Trigger, Mod-Tap, Toggle, DKS, clear HE (`0x9A` echoes request on `KBv103`)
- `0x13` / `0x93`: keystroke remap (`0x93` echoes request on `KBv103`)
- `0x07`, `0x08` / `0x87`, `0x88`: base and side LED reports (on `LEDv102`, `0x07` clamps `#FFFFFF` -> `#B4B4B4` and drives keys + sidelights + badge; `0x08` persists to `0x88` without affecting physical sidelights)
- `0x0C` (9 pages) + `0x51` (3 pages): per-key RGB colors and modes (real 100% ANSI Badge LED is slot `102`, not CORE's `158`; slots `128..158` are ignored on `LEDv102`; `0x8C`/`0xD1` read-back unsupported)
- `0x05` / `0x85`: active profile & layer
- `0x1B`: live travel stream
- `0x1C` / `0x1E`: calibration stages 1-4
- `0x04` / `0x11`: polling rate and debounce (`0x84`/`0x91` echo request; polling rate read from USB `bInterval`)
- `0x92`, `0xF0`, `0x80`, `0xAE`: sleep timer and USB/RF/LED firmware versions

Not affiliated with Glorious. MIT licensed, see [LICENSE](LICENSE).
