# GMMK 3 HE Studio - Open-Source Glorious CORE Alternative (WebHID)

Zero-install WebHID configurator and native Windows HID tool for all 18 Glorious GMMK 3 HE and PRO HE keyboards (100%, 75%, and 65%, ANSI and ISO, Wired and Wireless PRO HE via USB or 2.4 GHz receiver) on Windows, Linux, and macOS.

**Use it in Chrome/Edge with no install:** https://patr0nu5.github.io/gmmk3-he-studio/

I wrote this because Glorious CORE is genuinely awful spaghetti code. On my board it refused to save lighting, kept snapping back to Glorious Mode, froze the whole keyboard whenever I hit reset, and even sends 64-byte buffers on Windows where the HID feature report is 65 bytes (so switch calibration just fails). Got sick of fighting an Electron tray app that silently drops writes and built a small .NET tool + WebHID frontend instead.

![Live RGB Lighting Preview](assets/lighting-preview.gif)

![Actuation and Rapid Trigger](assets/actuation.png)

![Reactive Ripple Preview](assets/reactive-preview.gif)

## What works

- Actuation (0.1 to 4.0 mm), Rapid Trigger press/release sensitivity, bottom deadzone, and per-key overrides
- Live Hall Effect travel readout so you can see if a switch is actually triggering early
- Whole-keyboard base lighting (all 19 built-in firmware effects with a live animated preview right on the UI board, plus the 100% brightness clamping bug fixed) and a drag-to-paint per-key editor with right-click eyedropper and `Ctrl+Z` / `Ctrl+Y` undo/redo that actually works on the Badge LED too (Glorious CORE writes the badge to the wrong slot, so badge color never saves there)
- Key remaps (including Media controls, Mouse scroll/buttons, Display brightness, Profile/Layer cycle, LED brightness, relocatable `Fn`, OS/Browser shortcuts, and Disabled/Off), **full Rotary Knob rebinding** (presets or any custom key/modifier for Rotate Right, Rotate Left, and Knob Press across 100%, 75%, and 65%), **Onboard Hardware Macros** (live key + mouse click recorder and editable step timeline with exact ms delays, Play Once / While Held / Toggle modes, up to 16 flash slots, plus CORE `Macros.json` import), Mod-Tap, Toggle keys, 4-point DKS, and 1-click Mac `Cmd`/`Opt` swap
- Guided switch calibration wizard (with hands-off rest countdown, optional manual row checklist, and post-calibration Live Heatmap & Travel verification using proper 65-byte HID reports)
- Built-in live Key Heatmap (`1x/2x/3x+` press counts + missing keys list) & Chatter Tester (< 20 ms double-press detection), plus a 1-click Board Probe (`Tools -> Probe Board (VID:PID)`)
- Onboard flash sync on startup and USB reconnect for what the firmware lets you read (active slot, base lighting, actuation mode, sleep timer, firmware versions, wireless battery % + charging status, and USB polling rate)
- Sleep / Standby idle timer, built-in firmware actuation mode switcher, **Safe Paced Hardware Reset** (resets a layer or full profile cleanly without triggering Glorious CORE's freeze-on-reset bug), and a 1-click `Save All` button for unsaved tabs
- Copy Profile/Layer, Reset Local Profiles, and 1-click import from Glorious CORE's `DeviceProfiles.json` and `Macros.json`
- Native Win32 `WM_INPUT` polling tester (with multi-key packet coalescing), USB polling descriptor check, and 1-click **Ghost Game Controller (`COL06`)** disable/re-enable toggle

## Supported boards

All 18 GMMK 3 HE & PRO HE models (66 USB and 2.4 GHz wireless receiver revisions) are mapped and auto-detected on connect (Bluetooth mode is not yet supported):

- **100% ANSI & ISO**: GMMK 3 HE 100 Wired, GMMK 3 PRO HE 100 Wired, and GMMK 3 PRO HE 100 Wireless (USB + 2.4 GHz receiver + live battery % & charge state)
- **75% ANSI & ISO**: GMMK 3 HE 75 Wired, GMMK 3 PRO HE 75 Wired, and GMMK 3 PRO HE 75 Wireless (USB + 2.4 GHz receiver + live battery % & charge state)
- **65% ANSI & ISO**: GMMK 3 HE 65 Wired, GMMK 3 PRO HE 65 Wired, and GMMK 3 PRO HE 65 Wireless (USB + 2.4 GHz receiver + live battery % & charge state)
- Tested personally on 100% Wired ANSI (`KBv103` / `RFv200` / `LEDv102` and `LEDv104`). All other layouts, ISO mappings, and wireless IDs come directly from Glorious CORE's protocol tables.

## Running it

Close Glorious CORE completely (check the system tray) before connecting, otherwise it fights over the USB HID interface.

**In the browser (WebHID, no install - Windows, Linux, macOS):**
Open https://patr0nu5.github.io/gmmk3-he-studio/ in Chrome, Edge, Brave, or Opera and click `Connect Keyboard` (you can also install it as a standalone desktop-style PWA from the browser address bar). Everything runs locally in your browser (profiles save to `localStorage`, and export/import JSON works as usual). On Linux, add a udev rule so Chromium can open `hidraw` without root:
```udev
KERNEL=="hidraw*", ATTRS{idVendor}=="342d", MODE="0666", TAG+="uaccess"
KERNEL=="hidraw*", ATTRS{idVendor}=="3794", MODE="0666", TAG+="uaccess"
```

**Windows desktop exe (from GitHub Releases, no .NET install needed):**
Grab the zip from Releases, extract it, and run `Gmmk3HeStudio.exe` if you also want the Windows-only extras (native Win32 `WM_INPUT` 8000 Hz polling tester, 1-click Ghost Game Controller toggle, USB descriptor check, and 1-click Glorious CORE import). It serves the UI locally at `http://127.0.0.1:48271`. Since the binary isn't code-signed, Windows SmartScreen will complain the first time (`More info -> Run anyway`). You can check the zip against `SHA256SUMS.txt` or just compile it yourself.

**From source (needs .NET 10 SDK on Windows x64):**
```powershell
dotnet run --project Gmmk3HeStudio.csproj
```

Tests:
```powershell
dotnet run --project tests\ProtocolTests\ProtocolTests.csproj
node tests\protocol-parity.js
```

## FAQ & common Glorious CORE issues fixed

- **Does this work without Glorious CORE installed (including Linux and macOS)?** Yes. Everything writes directly to onboard flash over WebHID in Chrome, Edge, Brave, or Opera with no background tray app. On Linux, add the `udev` rule above once and replug.
- **Why does Glorious CORE fail to save my GMMK 3 HE Badge LED or snap lighting back to Glorious Mode?** CORE writes the Badge LED to hardware slot `158` instead of the real slot (`102` on 100%, `84` on 75%, `86` on 65%), and its brightness level `20` hits a firmware clamping bug that makes 100% dimmer than 95%. Studio writes the real Badge slot and caps firmware brightness at level `19` (true peak output).
- **Can I rebind the GMMK 3 HE rotary knob (turn and press)?** Yes. Studio supports presets or any custom key/modifier/media/mouse binding for Rotate Right, Rotate Left, and Knob Press on 100%, 75%, and 65% layouts.
- **Can I turn off the auto LED sleep / idle timer?** Yes. Open the Performance tab and toggle **Idle Sleep / Standby** off (writes `0` to `0x12`), or pick any idle timeout from 1 to 60 minutes.
- **Why does switch calibration fail in Glorious CORE on Windows?** CORE sends 64-byte feature reports where Windows `hid.dll` expects 65 bytes (`ReportId 0` + 64-byte payload). Studio sends proper 65-byte reports with a guided 3-step wizard.
- **Does the GMMK 3 HE support QMK or VIA?** No, the Hall Effect GMMK 3 HE / PRO HE boards use proprietary Glorious firmware with no official QMK/VIA support. Studio talks directly to the stock firmware protocol so you can configure the board without CORE.
- **Why does plugging in a GMMK 3 HE break my Xbox/PlayStation controller or joystick in older games?** Stock firmware unconditionally exposes a phantom `HID-compliant game controller` interface (`MI_01&COL06`, Hardware ID `HID_DEVICE_SYSTEM_GAME`) that older DirectInput games pick as Controller #1. Use the **Ghost Game Controller** toggle in the Windows desktop app's Performance tab (or disable `HID-compliant game controller` under the keyboard in Device Manager) without affecting typing, RGB, knob, or Studio.

## Hardware & firmware notes

- **USB port stability (random LED blinks or dropped keys)**: The GMMK 3 HE enumerates as a USB 2.0 High-Speed (`bInterval=1`) device pulling close to 500 mA at full white brightness. If you see random LED blinks, stuck keys, or polling-change soft-locks on a specific rear port, move the keyboard to a different motherboard USB controller bank (for example switching between CPU-direct and chipset/hub rear ports), disable USB/HID power saving in Device Manager, or drop from `8000 Hz` to `4000 Hz` / `1000 Hz`.
- **Sidelights**: On `KBv103` with both `LEDv102` and `LEDv104`, the side strips always follow Whole Keyboard Base Lighting (there is no working independent sidelight command on stock firmware). For separate sidebar color and brightness, set Base Lighting for the sidebars, click **Two-Tone: Paint All Keys with Brush** (and adjust Per-Key Brightness independently), and paint the Badge separately.
- **Reading flash**: The board exposes active profile/layer, base lighting, actuation mode, polling rate (`0x84`), debounce (`0x91`), sleep timer (`0x92`), wireless battery %, firmware versions, and live key travel for read-back. Per-key actuation, per-key RGB, keybindings, and macros are write-only in firmware, so Studio saves them locally in browser `localStorage` or `%AppData%\GMMK3-HE-Studio\profiles.json`.
- No firmware flashing here.

## HID notes (`UsagePage 0xFFFF`)

Config writes go over `Usage 0x02` as 65-byte Feature Reports (`ReportId = 0`). Live travel and hardware slot switches come in on `Usage 0x01` as 4-byte Input Reports (`0x05 0x1B <0..40>`). Checksum is `255 - (sum & 0xFF)` at byte `8` (byte `9` for `0x07`/`0x08`).

- `0x1D` / `0x9D`: set (`mode=3`) or get actuation mode (`0` Comfort, `1` Sensitive, `2` Game, `3` Custom)
- `0x1A` / `0x9A`: global/per-key actuation, Rapid Trigger, Mod-Tap, Toggle, DKS, clear HE (`0x9A` echoes request on `KBv103`)
- `0x13` / `0x93`: keystroke remap including Rotary Knob (`EncoderUp`/`EncoderDown`/`EncoderClick` = `108`/`109`/`102` on 100%, `59`/`65`/`84` on 75% and 65%; `0x93` echoes request on `KBv103`)
- `0x07`, `0x08` / `0x87`, `0x88`: base and side LED reports (`0..18` effect IDs; brightness capped at level `19` to avoid level `20` dimming bug on both `LEDv102` and `LEDv104`; `0x07` drives keys + sidelights + un-overridden badge while `0x08` persists to `0x88` without affecting physical sidelights)
- `0x0C` (9 pages) + `0x51` (3 pages): per-key RGB colors and modes (Badge LED slots: `102` on 100%, `84` on 75%, `86` on 65%; slots `128..158` are ignored on `LEDv102`/`LEDv104`; `0x8C`/`0xD1` read-back unsupported)
- `0x05` / `0x85`: active profile & layer
- `0x1B`: live travel stream
- `0x1C` / `0x1E`: calibration stages 1-4
- `0x04` / `0x84` and `0x11` / `0x91`: set/get polling rate (`0..6` -> `8000..125 Hz`) and debounce (`0..4` -> `0..20 ms` in 5 ms steps; USB descriptor `bInterval` stays fixed at `1`)
- `0x16`: onboard macro pages (up to 5 pages of 56 bytes per slot, slots `1..16`, bound via `0x13` keycode `[0x09, repeatType, slot, 0x00]`)
- `0x12` / `0x92`: sleep / standby idle timer (uint16 LE seconds per link)
- `0x83` (USB) / `0xF7` (2.4 GHz receiver): wireless battery percentage and charge state
- `0xF0`, `0x80`, `0xAE`: USB, RF, and LED firmware versions

Not affiliated with Glorious. MPL-2.0 licensed, see [LICENSE](LICENSE).
