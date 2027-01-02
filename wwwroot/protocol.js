((root, factory) => {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.GMMK3_PROTOCOL = api;
})(typeof window !== "undefined" ? window : globalThis, () => {
  const SUPPORTED_DEVICES = [
    { vid: 0x342D, pid: 0xE3DF, name: "GMMK 3 HE 100 Wired ANSI", layout: "100", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB31B, name: "GMMK 3 HE 100 Wired ANSI (Rev 2)", layout: "100", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB308, name: "GMMK 3 HE 100 Wired ANSI (Rev 3)", layout: "100", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3DC, name: "GMMK 3 PRO HE 100 Wired ANSI", layout: "100", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB312, name: "GMMK 3 PRO HE 100 Wired ANSI (Rev 2)", layout: "100", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB302, name: "GMMK 3 PRO HE 100 Wired ANSI (Rev 3)", layout: "100", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3F4, name: "GMMK 3 HE 100 Wired ISO", layout: "100-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB33B, name: "GMMK 3 HE 100 Wired ISO (Rev 2)", layout: "100-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB328, name: "GMMK 3 HE 100 Wired ISO (Rev 3)", layout: "100-iso", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3F1, name: "GMMK 3 PRO HE 100 Wired ISO", layout: "100-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB332, name: "GMMK 3 PRO HE 100 Wired ISO (Rev 2)", layout: "100-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB322, name: "GMMK 3 PRO HE 100 Wired ISO (Rev 3)", layout: "100-iso", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3D9, name: "GMMK 3 PRO HE 100 Wireless ANSI", layout: "100", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB317, name: "GMMK 3 PRO HE 100 Wireless ANSI (Rev 2)", layout: "100", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB305, name: "GMMK 3 PRO HE 100 Wireless ANSI (Rev 3)", layout: "100", wireless: true, connection: "USB" },
    { vid: 0x342D, pid: 0xE3E2, name: "GMMK 3 PRO HE 100 Wireless ANSI (2.4 GHz)", layout: "100", wireless: true, connection: "Receiver" },
    { vid: 0x3794, pid: 0xB318, name: "GMMK 3 PRO HE 100 Wireless ANSI (2.4 GHz Rev 2)", layout: "100", wireless: true, connection: "Receiver" },
    { vid: 0x342D, pid: 0xE3EE, name: "GMMK 3 PRO HE 100 Wireless ISO", layout: "100-iso", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB337, name: "GMMK 3 PRO HE 100 Wireless ISO (Rev 2)", layout: "100-iso", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB325, name: "GMMK 3 PRO HE 100 Wireless ISO (Rev 3)", layout: "100-iso", wireless: true, connection: "USB" },
    { vid: 0x342D, pid: 0xE3F7, name: "GMMK 3 PRO HE 100 Wireless ISO (2.4 GHz)", layout: "100-iso", wireless: true, connection: "Receiver" },
    { vid: 0x3794, pid: 0xB338, name: "GMMK 3 PRO HE 100 Wireless ISO (2.4 GHz Rev 2)", layout: "100-iso", wireless: true, connection: "Receiver" },

    { vid: 0x342D, pid: 0xE3DE, name: "GMMK 3 HE 75 Wired ANSI", layout: "75", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB31A, name: "GMMK 3 HE 75 Wired ANSI (Rev 2)", layout: "75", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB307, name: "GMMK 3 HE 75 Wired ANSI (Rev 3)", layout: "75", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3DB, name: "GMMK 3 PRO HE 75 Wired ANSI", layout: "75", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB311, name: "GMMK 3 PRO HE 75 Wired ANSI (Rev 2)", layout: "75", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB301, name: "GMMK 3 PRO HE 75 Wired ANSI (Rev 3)", layout: "75", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3F3, name: "GMMK 3 HE 75 Wired ISO", layout: "75-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB33A, name: "GMMK 3 HE 75 Wired ISO (Rev 2)", layout: "75-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB327, name: "GMMK 3 HE 75 Wired ISO (Rev 3)", layout: "75-iso", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3F0, name: "GMMK 3 PRO HE 75 Wired ISO", layout: "75-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB331, name: "GMMK 3 PRO HE 75 Wired ISO (Rev 2)", layout: "75-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB321, name: "GMMK 3 PRO HE 75 Wired ISO (Rev 3)", layout: "75-iso", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3D8, name: "GMMK 3 PRO HE 75 Wireless ANSI", layout: "75", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB315, name: "GMMK 3 PRO HE 75 Wireless ANSI (Rev 2)", layout: "75", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB304, name: "GMMK 3 PRO HE 75 Wireless ANSI (Rev 3)", layout: "75", wireless: true, connection: "USB" },
    { vid: 0x342D, pid: 0xE3E1, name: "GMMK 3 PRO HE 75 Wireless ANSI (2.4 GHz)", layout: "75", wireless: true, connection: "Receiver" },
    { vid: 0x3794, pid: 0xB316, name: "GMMK 3 PRO HE 75 Wireless ANSI (2.4 GHz Rev 2)", layout: "75", wireless: true, connection: "Receiver" },
    { vid: 0x342D, pid: 0xE3ED, name: "GMMK 3 PRO HE 75 Wireless ISO", layout: "75-iso", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB335, name: "GMMK 3 PRO HE 75 Wireless ISO (Rev 2)", layout: "75-iso", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB324, name: "GMMK 3 PRO HE 75 Wireless ISO (Rev 3)", layout: "75-iso", wireless: true, connection: "USB" },
    { vid: 0x342D, pid: 0xE3F6, name: "GMMK 3 PRO HE 75 Wireless ISO (2.4 GHz)", layout: "75-iso", wireless: true, connection: "Receiver" },
    { vid: 0x3794, pid: 0xB336, name: "GMMK 3 PRO HE 75 Wireless ISO (2.4 GHz Rev 2)", layout: "75-iso", wireless: true, connection: "Receiver" },

    { vid: 0x342D, pid: 0xE3DD, name: "GMMK 3 HE 65 Wired ANSI", layout: "65", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB319, name: "GMMK 3 HE 65 Wired ANSI (Rev 2)", layout: "65", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB306, name: "GMMK 3 HE 65 Wired ANSI (Rev 3)", layout: "65", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3DA, name: "GMMK 3 PRO HE 65 Wired ANSI", layout: "65", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB310, name: "GMMK 3 PRO HE 65 Wired ANSI (Rev 2)", layout: "65", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB300, name: "GMMK 3 PRO HE 65 Wired ANSI (Rev 3)", layout: "65", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3F2, name: "GMMK 3 HE 65 Wired ISO", layout: "65-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB339, name: "GMMK 3 HE 65 Wired ISO (Rev 2)", layout: "65-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB326, name: "GMMK 3 HE 65 Wired ISO (Rev 3)", layout: "65-iso", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3EF, name: "GMMK 3 PRO HE 65 Wired ISO", layout: "65-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB330, name: "GMMK 3 PRO HE 65 Wired ISO (Rev 2)", layout: "65-iso", wireless: false, connection: "USB" },
    { vid: 0x3794, pid: 0xB320, name: "GMMK 3 PRO HE 65 Wired ISO (Rev 3)", layout: "65-iso", wireless: false, connection: "USB" },
    { vid: 0x342D, pid: 0xE3D7, name: "GMMK 3 PRO HE 65 Wireless ANSI", layout: "65", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB313, name: "GMMK 3 PRO HE 65 Wireless ANSI (Rev 2)", layout: "65", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB303, name: "GMMK 3 PRO HE 65 Wireless ANSI (Rev 3)", layout: "65", wireless: true, connection: "USB" },
    { vid: 0x342D, pid: 0xE3E0, name: "GMMK 3 PRO HE 65 Wireless ANSI (2.4 GHz)", layout: "65", wireless: true, connection: "Receiver" },
    { vid: 0x3794, pid: 0xB314, name: "GMMK 3 PRO HE 65 Wireless ANSI (2.4 GHz Rev 2)", layout: "65", wireless: true, connection: "Receiver" },
    { vid: 0x342D, pid: 0xE3EC, name: "GMMK 3 PRO HE 65 Wireless ISO", layout: "65-iso", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB333, name: "GMMK 3 PRO HE 65 Wireless ISO (Rev 2)", layout: "65-iso", wireless: true, connection: "USB" },
    { vid: 0x3794, pid: 0xB323, name: "GMMK 3 PRO HE 65 Wireless ISO (Rev 3)", layout: "65-iso", wireless: true, connection: "USB" },
    { vid: 0x342D, pid: 0xE3F5, name: "GMMK 3 PRO HE 65 Wireless ISO (2.4 GHz)", layout: "65-iso", wireless: true, connection: "Receiver" },
    { vid: 0x3794, pid: 0xB334, name: "GMMK 3 PRO HE 65 Wireless ISO (2.4 GHz Rev 2)", layout: "65-iso", wireless: true, connection: "Receiver" }
  ].map(d => ({
    ...d,
    filter: `VID_${d.vid.toString(16).toUpperCase().padStart(4, "0")}&PID_${d.pid.toString(16).toUpperCase().padStart(4, "0")}`
  }));

  const VENDOR_USAGE_PAGE = 0xFFFF;
  const FEATURE_USAGE = 0x0002;
  const INPUT_USAGE = 0x0001;
  const REPORT_LENGTH = 65;
  const TOTAL_LED_SLOTS = 168;
  const BADGE_LED_INDEX = 102;
  const BADGE_LED_INDEX_75 = 84;
  const BADGE_LED_INDEX_65 = 86;
  const SIDELIGHT_START_INDEX = 128;
  const SIDELIGHT_LED_COUNT = 30;

  const DEFAULT_DELAY_MS = 550;
  const PER_KEY_INITIAL_DELAY_MS = 750;
  const PER_KEY_COLOR_DELAY_MS = 150;
  const PER_KEY_MODE_DELAY_MS = 100;
  const PER_KEY_WIRELESS_INITIAL_DELAY_MS = 2000;
  const PER_KEY_WIRELESS_COLOR_DELAY_MS = 350;
  const PER_KEY_WIRELESS_MODE_DELAY_MS = 350;
  const COMPLEX_KEYSTROKE_DELAY_MS = 650;
  const DKS_KEYSTROKE_DELAY_MS = 750;

  const PHYSICAL_KEY_MAP_100 = {
    Escape: 0, Backquote: 1, Tab: 2, CapsLock: 3, ShiftLeft: 4, ControlLeft: 5,
    F1: 12, Digit1: 7, KeyQ: 8, KeyA: 9, KeyZ: 16, MetaLeft: 17,
    F2: 18, Digit2: 13, KeyW: 14, KeyS: 15, KeyX: 22, AltLeft: 23,
    Digit3: 19, KeyE: 20, KeyD: 21, KeyC: 28,
    F3: 24, Digit4: 25, KeyR: 26, KeyF: 27, KeyV: 34, Space: 35,
    F4: 30, F5: 36, Digit5: 31, KeyT: 32, KeyG: 33, KeyB: 40,
    F6: 42, Digit6: 37, KeyY: 38, KeyH: 39, KeyN: 46,
    F7: 48, Digit7: 43, KeyU: 44, KeyJ: 45, KeyM: 52,
    F8: 54, Digit8: 49, KeyI: 50, KeyK: 51, Comma: 58, AltRight: 47,
    F9: 60, Digit9: 55, KeyO: 56, KeyL: 57, Period: 64,
    Digit0: 61, KeyP: 62, Semicolon: 63, Slash: 70, Fn: 53,
    F10: 66, Minus: 67, BracketLeft: 68, Quote: 69, ShiftRight: 76,
    F11: 72, Equal: 73, BracketRight: 74,
    F12: 78, Backspace: 79, Backslash: 80, Enter: 81,
    ContextMenu: 59, ControlRight: 65,
    PrintScreen: 84, Insert: 85, Delete: 86,
    ArrowLeft: 71, ScrollLock: 90, Home: 91, End: 92,
    ArrowUp: 82, ArrowDown: 77, Pause: 96, PageUp: 97, PageDown: 98, ArrowRight: 83,
    NumLock: 104, Numpad7: 87, Numpad4: 88, Numpad1: 89, Numpad0: 107,
    NumpadDivide: 110, Numpad8: 93, Numpad5: 94, Numpad2: 95,
    NumpadMultiply: 105, Numpad9: 99, Numpad6: 100, Numpad3: 101, NumpadDecimal: 106,
    NumpadSubtract: 111, NumpadAdd: 112, NumpadEnter: 113
  };

  const PHYSICAL_KEY_MAP_75 = {
    Escape: 0, Backquote: 1, Tab: 2, CapsLock: 3, ShiftLeft: 4, ControlLeft: 5,
    F1: 12, Digit1: 7, KeyQ: 8, KeyA: 9, KeyZ: 16, MetaLeft: 17,
    F2: 18, Digit2: 13, KeyW: 14, KeyS: 15, KeyX: 22, AltLeft: 23,
    Digit3: 19, KeyE: 20, KeyD: 21, KeyC: 28,
    F3: 24, Digit4: 25, KeyR: 26, KeyF: 27, KeyV: 34, Space: 35,
    F4: 30, F5: 36, Digit5: 31, KeyT: 32, KeyG: 33, KeyB: 40,
    F6: 42, Digit6: 37, KeyY: 38, KeyH: 39, KeyN: 46,
    F7: 48, Digit7: 43, KeyU: 44, KeyJ: 45, KeyM: 52,
    F8: 54, Digit8: 49, KeyI: 50, KeyK: 51, Comma: 58, AltRight: 47,
    F9: 60, Digit9: 55, KeyO: 56, KeyL: 57, Period: 64,
    Digit0: 61, KeyP: 62, Semicolon: 63, Slash: 70, Fn: 53,
    F10: 66, Minus: 67, BracketLeft: 68, Quote: 69, ShiftRight: 76, ArrowLeft: 77,
    F11: 72, Equal: 73, BracketRight: 74,
    F12: 78, Backspace: 79, Backslash: 80, Enter: 81, ArrowUp: 82, ArrowDown: 83,
    Delete: 85, PageUp: 86, PageDown: 87, End: 88, ArrowRight: 89
  };

  const PHYSICAL_KEY_MAP_65 = {
    Escape: 1, Tab: 2, CapsLock: 3, ShiftLeft: 4, ControlLeft: 5,
    Digit1: 7, KeyQ: 8, KeyA: 9, KeyZ: 16, MetaLeft: 17,
    Digit2: 13, KeyW: 14, KeyS: 15, KeyX: 22, AltLeft: 23,
    Digit3: 19, KeyE: 20, KeyD: 21, KeyC: 28,
    Digit4: 25, KeyR: 26, KeyF: 27, KeyV: 34, Space: 35,
    Digit5: 31, KeyT: 32, KeyG: 33, KeyB: 40,
    Digit6: 37, KeyY: 38, KeyH: 39, KeyN: 46,
    Digit7: 43, KeyU: 44, KeyJ: 45, KeyM: 52,
    Digit8: 49, KeyI: 50, KeyK: 51, Comma: 58, AltRight: 47,
    Digit9: 55, KeyO: 56, KeyL: 57, Period: 64,
    Digit0: 61, KeyP: 62, Semicolon: 63, Slash: 70, Fn: 53,
    Minus: 67, BracketLeft: 68, Quote: 69, ShiftRight: 76, ArrowLeft: 77,
    Equal: 73, BracketRight: 74,
    Backspace: 79, Backslash: 80, Enter: 81, ArrowUp: 82, ArrowDown: 83,
    PageUp: 87, PageDown: 88, ArrowRight: 89
  };

  function buildIsoMap(base) {
    const out = { ...base };
    delete out.Backslash;
    out.IntlBackslash = 10;
    out.IntlHash = 81;
    out.Enter = 80;
    return out;
  }

  const PHYSICAL_KEY_MAP_100_ISO = buildIsoMap(PHYSICAL_KEY_MAP_100);
  const PHYSICAL_KEY_MAP_75_ISO = buildIsoMap(PHYSICAL_KEY_MAP_75);
  const PHYSICAL_KEY_MAP_65_ISO = buildIsoMap(PHYSICAL_KEY_MAP_65);

  function isKnownPhysicalKey(key) {
    return typeof key === "string" && key.length > 0 && (
      Object.prototype.hasOwnProperty.call(PHYSICAL_KEY_MAP_100, key) ||
      key === "IntlBackslash" ||
      key === "IntlHash"
    );
  }

  const HID_KEY_CODE_MAP = {
    KeyA: 4, KeyB: 5, KeyC: 6, KeyD: 7, KeyE: 8, KeyF: 9, KeyG: 10,
    KeyH: 11, KeyI: 12, KeyJ: 13, KeyK: 14, KeyL: 15, KeyM: 16, KeyN: 17,
    KeyO: 18, KeyP: 19, KeyQ: 20, KeyR: 21, KeyS: 22, KeyT: 23, KeyU: 24,
    KeyV: 25, KeyW: 26, KeyX: 27, KeyY: 28, KeyZ: 29,
    Digit1: 30, Digit2: 31, Digit3: 32, Digit4: 33, Digit5: 34,
    Digit6: 35, Digit7: 36, Digit8: 37, Digit9: 38, Digit0: 39,
    Enter: 40, Escape: 41, Backspace: 42, Tab: 43, Space: 44,
    Minus: 45, Equal: 46, BracketLeft: 47, BracketRight: 48, Backslash: 49,
    IntlHash: 50, IntlBackslash: 100,
    Semicolon: 51, Quote: 52, Backquote: 53, Comma: 54, Period: 55, Slash: 56,
    CapsLock: 57,
    F1: 58, F2: 59, F3: 60, F4: 61, F5: 62, F6: 63,
    F7: 64, F8: 65, F9: 66, F10: 67, F11: 68, F12: 69,
    PrintScreen: 70, ScrollLock: 71, Pause: 72, Insert: 73, Home: 74,
    PageUp: 75, Delete: 76, End: 77, PageDown: 78,
    ArrowRight: 79, ArrowLeft: 80, ArrowDown: 81, ArrowUp: 82,
    NumLock: 83, NumpadDivide: 84, NumpadMultiply: 85, NumpadSubtract: 86,
    NumpadAdd: 87, NumpadEnter: 88,
    Numpad1: 89, Numpad2: 90, Numpad3: 91, Numpad4: 92, Numpad5: 93,
    Numpad6: 94, Numpad7: 95, Numpad8: 96, Numpad9: 97, Numpad0: 98, NumpadDecimal: 99,
    ControlLeft: 224, ShiftLeft: 225, AltLeft: 226, MetaLeft: 227,
    ControlRight: 228, ShiftRight: 229, AltRight: 230, MetaRight: 231, ContextMenu: 101,
    MouseLeft: 240, MouseRight: 241, MouseMiddle: 242, MouseForward: 243, MouseBack: 244,
    None: 0
  };

  const SPECIAL_KEY_CODE_MAP = {
    MediaPlayPause: [3, 0, 205, 0],
    MediaStop: [3, 0, 183, 0],
    MediaMute: [3, 0, 226, 0],
    MediaVolumeUp: [3, 0, 233, 0],
    MediaVolumeDown: [3, 0, 234, 0],
    MediaTrackNext: [3, 0, 181, 0],
    MediaTrackPrevious: [3, 0, 182, 0],
    MediaPlayer: [3, 0, 131, 1],
    MouseScrollUp: [1, 0, 248, 255],
    MouseScrollDown: [1, 0, 248, 1],
    MouseScrollLeft: [1, 0, 245, 1],
    MouseScrollRight: [1, 0, 245, 255],
    ScreenBrightnessUp: [3, 0, 111, 0],
    ScreenBrightnessDown: [3, 0, 112, 0],
    ProfileCycleUp: [8, 0, 2, 0],
    ProfileCycleDown: [8, 0, 1, 0],
    LayerCycleUp: [8, 0, 4, 0],
    LayerCycleDown: [8, 0, 3, 0],
    LedBrightnessUp: [13, 2, 1, 0],
    LedBrightnessDown: [13, 2, 2, 0],
    Fn: [10, 1, 1, 0],
    ShortcutEmail: [3, 0, 138, 1],
    ShortcutCalculator: [3, 0, 146, 1],
    ShortcutExplorer: [3, 0, 148, 1],
    BrowserHome: [3, 0, 35, 2],
    BrowserRefresh: [3, 0, 39, 2],
    BrowserStop: [3, 0, 38, 2],
    BrowserBack: [3, 0, 36, 2],
    BrowserForward: [3, 0, 37, 2],
    BrowserSearch: [3, 0, 33, 2]
  };

  const ROTARY_KEY_MAP_100 = { EncoderUp: 108, EncoderDown: 109, EncoderClick: 102 };
  const ROTARY_KEY_MAP_COMPACT = { EncoderUp: 59, EncoderDown: 65, EncoderClick: 84 };

  function getRotaryKeyMap(layout) {
    if (layout === "75" || layout === "75-iso" || layout === "65" || layout === "65-iso") return ROTARY_KEY_MAP_COMPACT;
    return ROTARY_KEY_MAP_100;
  }

  function isRotaryKey(key) {
    return key === "EncoderUp" || key === "EncoderDown" || key === "EncoderClick";
  }

  function getRemapPhysicalKey(layout, key) {
    if (!key) return null;
    const km = getPhysicalKeyMap(layout);
    if (Object.prototype.hasOwnProperty.call(km, key)) return km[key];
    const rm = getRotaryKeyMap(layout);
    if (Object.prototype.hasOwnProperty.call(rm, key)) return rm[key];
    return null;
  }

  function getDefaultKeyCode(key) {
    if (key === "Fn") return new Uint8Array([10, 1, 1, 0]);
    if (key === "EncoderUp") return encodeDeviceKeyCode("MediaVolumeUp");
    if (key === "EncoderDown") return encodeDeviceKeyCode("MediaVolumeDown");
    if (key === "EncoderClick") return encodeDeviceKeyCode("MediaMute");
    if (key && Object.prototype.hasOwnProperty.call(HID_KEY_CODE_MAP, key)) return encodeDeviceKeyCode(key);
    return new Uint8Array(4);
  }

  function isValidOutputKey(key) {
    return typeof key === "string" && key.length > 0 && (
      Object.prototype.hasOwnProperty.call(HID_KEY_CODE_MAP, key) ||
      Object.prototype.hasOwnProperty.call(SPECIAL_KEY_CODE_MAP, key)
    );
  }

  const EFFECT_MAP = {
    ledoff: 0,
    none: 0,
    gloriousmode: 1,
    wave1: 2,
    wave2: 3,
    spiralingwave: 4,
    acidmode: 5,
    breathing: 6,
    normallyon: 7,
    singlecolor: 7,
    ripplegraff: 8,
    passwithouttrace: 9,
    fastrunwithouttrace: 10,
    matrix2: 11,
    matrix3: 12,
    rainbow: 13,
    heartbeatsensor: 14,
    digitaltimes: 15,
    kamehemeha: 16,
    pingpong: 17,
    surmount: 18
  };

  const REVERSE_EFFECT_MAP = {
    0: "LEDOFF",
    1: "GloriousMode",
    2: "Wave1",
    3: "Wave2",
    4: "SpiralingWave",
    5: "AcidMode",
    6: "Breathing",
    7: "NormallyOn",
    8: "RippleGraff",
    9: "PassWithoutTrace",
    10: "FastRunWithoutTrace",
    11: "Matrix2",
    12: "Matrix3",
    13: "Rainbow",
    14: "HeartbeatSensor",
    15: "DigitalTimes",
    16: "Kamehemeha",
    17: "Pingpong",
    18: "Surmount"
  };

  const MULTICOLOR_ONLY_EFFECTS = new Set(["gloriousmode", "acidmode", "rainbow", "heartbeatsensor"]);

  const ACTUATION_MODE_NAMES = {
    0: "Comfort",
    1: "Sensitive",
    2: "Game",
    3: "Custom"
  };

  const POLLING_RATE_MAP = {
    8000: 0,
    4000: 1,
    2000: 2,
    1000: 3,
    500: 4,
    250: 5,
    125: 6
  };

  const REVERSE_POLLING_RATE_MAP = {
    0: 8000,
    1: 4000,
    2: 2000,
    3: 1000,
    4: 500,
    5: 250,
    6: 125
  };

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function roundHalfEven(val) {
    const fl = Math.floor(val);
    const diff = val - fl;
    if (diff > 0.5) return fl + 1;
    if (diff < 0.5) return fl;
    return fl % 2 === 0 ? fl : fl + 1;
  }

  function getPhysicalKeyMap(layout) {
    if (layout === "100-iso") return PHYSICAL_KEY_MAP_100_ISO;
    if (layout === "75") return PHYSICAL_KEY_MAP_75;
    if (layout === "75-iso") return PHYSICAL_KEY_MAP_75_ISO;
    if (layout === "65") return PHYSICAL_KEY_MAP_65;
    if (layout === "65-iso") return PHYSICAL_KEY_MAP_65_ISO;
    return PHYSICAL_KEY_MAP_100;
  }

  function getBadgeLedIndex(layout) {
    if (layout === "75" || layout === "75-iso") return BADGE_LED_INDEX_75;
    if (layout === "65" || layout === "65-iso") return BADGE_LED_INDEX_65;
    return BADGE_LED_INDEX;
  }

  function findSupportedSpec(vid, pid) {
    return SUPPORTED_DEVICES.find(d => d.vid === vid && d.pid === pid) || null;
  }

  function calculateChecksum(bytes, start = 0, length = bytes.length - start) {
    let sum = 0;
    for (let i = start; i < start + length; i++) sum += bytes[i] & 0xFF;
    return (255 - (sum & 255)) & 0xFF;
  }

  function packProfileAndLayer(profileIndex, layerIndex) {
    if (profileIndex < 0 || profileIndex > 2) throw new RangeError("profileIndex out of range");
    if (layerIndex < 0 || layerIndex > 2) throw new RangeError("layerIndex out of range");
    return (((layerIndex & 0x0F) << 4) | (profileIndex & 0x0F)) & 0xFF;
  }

  function actuationToTravel(mm) {
    const fw = Math.round(mm * 10.0) - 1;
    return clamp(fw, 1, 40);
  }

  function actuationToDeadzone(mm) {
    if (mm === null || mm === undefined) return 40;
    return actuationToTravel(mm);
  }

  function actuationToDks(mm) {
    if (mm === null || mm === undefined) return 4;
    const fw = Math.round(mm * 10.0) - 1;
    return clamp(fw, 4, 24);
  }

  function parseHexColor(hex) {
    const clean = String(hex ?? "#FFFFFF").trim().replace(/^#/, "");
    if (!/^[0-9A-Fa-f]{6}$/.test(clean)) throw new Error(`Invalid hex color: ${hex}`);
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  function sanitizeHexColor(hex, fallback = "#FFFFFF") {
    if (typeof hex !== "string") return fallback;
    const clean = hex.trim().replace(/^#/, "");
    if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return fallback;
    return `#${clean.toUpperCase()}`;
  }

  function encodeDeviceKeyCode(targetKey, modifier1 = null, modifier2 = null) {
    if (targetKey && Object.prototype.hasOwnProperty.call(SPECIAL_KEY_CODE_MAP, targetKey)) {
      return new Uint8Array(SPECIAL_KEY_CODE_MAP[targetKey]);
    }
    let mapped = 0;
    let isMouse = false;
    if (targetKey) {
      if (!Object.prototype.hasOwnProperty.call(HID_KEY_CODE_MAP, targetKey)) {
        throw new Error(`Unknown target key: ${targetKey}`);
      }
      mapped = HID_KEY_CODE_MAP[targetKey];
      isMouse = targetKey.startsWith("Mouse");
    }
    const mod1 = modifier1 && Object.prototype.hasOwnProperty.call(HID_KEY_CODE_MAP, modifier1) ? HID_KEY_CODE_MAP[modifier1] : 0;
    const mod2 = modifier2 && Object.prototype.hasOwnProperty.call(HID_KEY_CODE_MAP, modifier2) ? HID_KEY_CODE_MAP[modifier2] : 0;

    let data;
    if (mod1 !== 0 && mod2 !== 0) data = [0, mod1, mod2, mapped];
    else if (mod1 !== 0) data = [0, mod1, mapped, 0];
    else if (mod2 !== 0) data = [0, mod2, mapped, 0];
    else data = [0, 0, mapped, 0];
    if (isMouse) data[0] = 1;
    return new Uint8Array(data);
  }

  function buildGetProfileIndex() {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 133;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function parseProfileIndexResponse(report) {
    const offset = report.length >= 4 && report[0] === 0 && report[1] === 133 ? 1 : 0;
    if (report.length < offset + 3 || report[offset] !== 133) {
      throw new Error("Unexpected GetProfileIndex response");
    }
    return {
      profileIndex: clamp(report[offset + 1], 0, 2),
      layerIndex: clamp(report[offset + 2], 0, 2)
    };
  }

  function buildSetProfileIndex(profileIndex, layerIndex) {
    if (profileIndex < 0 || profileIndex > 2) throw new RangeError("profileIndex out of range");
    if (layerIndex < 0 || layerIndex > 2) throw new RangeError("layerIndex out of range");
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 5;
    pkt[2] = profileIndex;
    pkt[3] = layerIndex;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function buildGetFwVersion(opcode) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = opcode & 0xFF;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function parseFwVersionResponse(report) {
    const offset = report.length >= 4 && report[0] === 0 && (report[1] === 240 || report[1] === 128 || report[1] === 174) ? 1 : 0;
    if (report.length < offset + 3) return null;
    const cmd = report[offset];
    const ver = (report[offset + 1] | (report[offset + 2] << 8)) & 0xFFFF;
    if (cmd === 240) return `KBv${ver.toString(16)}`;
    if (cmd === 128) return `RFv${ver.toString(16)}`;
    if (cmd === 174) return `LEDv${ver.toString(16)}`;
    return null;
  }

  function buildSetActuationMode(modeCode) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 29;
    pkt[2] = clamp(Math.trunc(modeCode ?? 3), 0, 3);
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function buildSetCustomActuationMode() {
    return buildSetActuationMode(3);
  }

  function buildGetActuationMode() {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 0x9D;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function parseActuationModeResponse(report) {
    const offset = report.length >= 9 && report[0] === 0 && report[1] === 0x9D ? 1 : 0;
    if (report.length < offset + 8 || report[offset] !== 0x9D) return null;
    const mode = report[offset + 1];
    const echoChecksum = calculateChecksum([0x9D, 0, 0, 0, 0, 0, 0]);
    if (mode === 0 && report[offset + 7] === echoChecksum) return null;
    if (mode > 10) return null;
    return {
      modeCode: mode,
      modeName: Object.prototype.hasOwnProperty.call(ACTUATION_MODE_NAMES, mode) ? ACTUATION_MODE_NAMES[mode] : `Mode ${mode}`
    };
  }

  function buildGetBaseLighting(readOpcode) {
    if (readOpcode !== 0x87 && readOpcode !== 0x88) {
      throw new RangeError("Expected 0x87 (Base LED) or 0x88 (Side LED).");
    }
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = readOpcode;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function parseBaseLightingResponse(expectedOpcode, report) {
    const offset = report.length >= 9 && report[0] === 0 && report[1] === expectedOpcode ? 1 : 0;
    if (report.length < offset + 8 || report[offset] !== expectedOpcode) return null;
    const effectByte = report[offset + 1];
    const speedRaw = report[offset + 2];
    const brightRaw = report[offset + 3];
    const option = report[offset + 4];
    const r = report[offset + 5];
    const g = report[offset + 6];
    const b = report[offset + 7];

    const echoChecksum = calculateChecksum([expectedOpcode, 0, 0, 0, 0, 0, 0]);
    if (effectByte === 0 && speedRaw === 0 && brightRaw === 0 && option === 0 && r === 0 && g === 0 && b === echoChecksum) {
      return null;
    }

    const effectName = REVERSE_EFFECT_MAP[effectByte];
    if (!effectName) return null;
    const speedPct = clamp((20 - clamp(speedRaw, 0, 20)) * 5, 0, 100);
    const brightPct = brightRaw >= 19 ? 100 : clamp(brightRaw * 5, 0, 100);
    const multicolor = (option & 0x0F) === 8 || MULTICOLOR_ONLY_EFFECTS.has(effectName.toLowerCase());
    const hex = `#${[r, g, b].map(x => x.toString(16).toUpperCase().padStart(2, "0")).join("")}`;
    return {
      effect: effectName,
      multicolor,
      color: hex,
      brightness: brightPct,
      speed: speedPct
    };
  }

  function buildActuationReport(profileIndex, layerIndex, isPerKey, physicalKey, pressMm, rapidTrigger, rtPressMm, rtReleaseMm, deadzoneMm) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    const travel = actuationToTravel(pressMm);
    pkt[1] = 26;
    pkt[2] = packProfileAndLayer(profileIndex, layerIndex);
    pkt[3] = 0;
    pkt[4] = rapidTrigger ? 128 : 0;
    pkt[5] = travel;
    pkt[6] = isPerKey ? 0 : 1;
    pkt[7] = isPerKey ? (physicalKey & 0xFF) : 0;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    pkt[9] = travel;
    if (rapidTrigger) {
      pkt[10] = actuationToTravel(rtPressMm);
      pkt[11] = actuationToTravel(rtReleaseMm);
    }
    pkt[26] = actuationToDeadzone(deadzoneMm);
    return pkt;
  }

  function buildBaseLightingReports(cfg) {
    const key = String(cfg.effect || "").toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(EFFECT_MAP, key)) {
      throw new Error(`Unknown lighting effect: ${cfg.effect}`);
    }
    const effect = EFFECT_MAP[key];
    const speedPct = clamp(Math.trunc(cfg.speed ?? 50), 0, 100);
    const brightPct = clamp(Math.trunc(cfg.brightness ?? 75), 0, 100);
    const speed = 20 - Math.ceil((speedPct / 100.0) * 20.0);
    const brightness = brightPct === 0 ? 0 : clamp(Math.ceil((brightPct / 100.0) * 20.0), 1, 19);
    const useRgbMode = Boolean(cfg.multicolor) || MULTICOLOR_ONLY_EFFECTS.has(key);
    const option = useRgbMode ? 8 : 9;
    const [r, g, b] = parseHexColor(cfg.color);

    const buildOp = (op) => {
      const pkt = new Uint8Array(REPORT_LENGTH);
      pkt[1] = op;
      pkt[2] = effect;
      pkt[3] = speed;
      pkt[4] = brightness;
      pkt[5] = option;
      pkt[6] = r;
      pkt[7] = g;
      pkt[8] = b;
      pkt[9] = calculateChecksum(pkt, 1, 8);
      return pkt;
    };

    return { mainLed: buildOp(7), sideLed: buildOp(8) };
  }

  function buildPerKeyLightingReports(cfg, layout = "100") {
    const keyMap = getPhysicalKeyMap(layout);
    const badgeIdx = getBadgeLedIndex(layout);
    const colorFlat = new Uint8Array(TOTAL_LED_SLOTS * 3);
    const modes = new Uint8Array(TOTAL_LED_SLOTS);
    const scale = clamp(cfg.brightness ?? 100, 0, 100) / 100.0;

    for (const entry of (cfg.keys || [])) {
      const [rawR, rawG, rawB] = parseHexColor(entry.color);
      const r = roundHalfEven(rawR * scale) & 0xFF;
      const g = roundHalfEven(rawG * scale) & 0xFF;
      const b = roundHalfEven(rawB * scale) & 0xFF;
      const mode = entry.breathing ? 2 : 1;

      if (entry.key === "Badge") {
        colorFlat[badgeIdx * 3] = r;
        colorFlat[badgeIdx * 3 + 1] = g;
        colorFlat[badgeIdx * 3 + 2] = b;
        modes[badgeIdx] = mode;
      } else if (entry.key === "Sidelight") {
        for (let i = SIDELIGHT_START_INDEX; i < SIDELIGHT_START_INDEX + SIDELIGHT_LED_COUNT; i++) {
          colorFlat[i * 3] = r;
          colorFlat[i * 3 + 1] = g;
          colorFlat[i * 3 + 2] = b;
          modes[i] = mode;
        }
      } else if (entry.key && Object.prototype.hasOwnProperty.call(keyMap, entry.key)) {
        const idx = keyMap[entry.key];
        colorFlat[idx * 3] = r;
        colorFlat[idx * 3 + 1] = g;
        colorFlat[idx * 3 + 2] = b;
        modes[idx] = mode;
      }
    }

    const colorPages = [];
    for (let page = 0; page < 9; page++) {
      const pkt = new Uint8Array(REPORT_LENGTH);
      pkt[1] = 12;
      pkt[3] = 128;
      pkt[4] = 1;
      pkt[5] = page;
      pkt[8] = calculateChecksum(pkt, 1, 7);
      pkt.set(colorFlat.subarray(page * 56, page * 56 + 56), 9);
      colorPages.push(pkt);
    }

    const modePages = [];
    for (let page = 0; page < 3; page++) {
      const pkt = new Uint8Array(REPORT_LENGTH);
      pkt[1] = 81;
      pkt[2] = page;
      pkt[8] = calculateChecksum(pkt, 1, 7);
      pkt.set(modes.subarray(page * 56, page * 56 + 56), 9);
      modePages.push(pkt);
    }

    return { colorPages, modePages };
  }

  function buildSetKeystroke(profileIndex, layerIndex, physicalKey, keyCode4, subIndex) {
    if (keyCode4.length !== 4) throw new Error("keycode must be 4 bytes");
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 19;
    pkt[2] = profileIndex & 0xFF;
    pkt[3] = physicalKey & 0xFF;
    pkt[4] = layerIndex & 0xFF;
    pkt[5] = subIndex & 0xFF;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    pkt.set(keyCode4, 9);
    return pkt;
  }

  function buildModTapMagnetism(profileIndex, layerIndex, physicalKey, holdTimeoutMs) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 26;
    pkt[2] = packProfileAndLayer(profileIndex, layerIndex);
    pkt[3] = 0;
    pkt[4] = 3;
    pkt[7] = physicalKey & 0xFF;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    const clamped = clamp(holdTimeoutMs, 10, 1000);
    pkt[17] = Math.ceil((clamped / 1000.0) * 100.0);
    return pkt;
  }

  function buildToggleMagnetism(profileIndex, layerIndex, physicalKey, toggleType) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 26;
    pkt[2] = packProfileAndLayer(profileIndex, layerIndex);
    pkt[3] = 0;
    pkt[4] = 4 + clamp(toggleType, 0, 1);
    pkt[7] = physicalKey & 0xFF;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function buildDksMagnetism(profileIndex, layerIndex, physicalKey, dks) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 26;
    pkt[2] = packProfileAndLayer(profileIndex, layerIndex);
    pkt[3] = 0;
    pkt[4] = 2;
    pkt[6] = 0;
    pkt[7] = physicalKey & 0xFF;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    pkt[12] = actuationToDks(dks.stageOneMm);
    const actionMode = (a) => (!a || !a.key ? 0 : (a.continuous ? 2 : 1));
    pkt[13] = actionMode(dks.stageOnePress);
    pkt[14] = (actionMode(dks.stageTwoPress) << 2) & 0xFF;
    pkt[15] = (actionMode(dks.stageTwoRelease) << 4) & 0xFF;
    pkt[16] = (actionMode(dks.stageOneRelease) << 6) & 0xFF;
    return pkt;
  }

  function buildClearHeKey(profileIndex, layerIndex, physicalKey) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 26;
    pkt[2] = packProfileAndLayer(profileIndex, layerIndex);
    pkt[7] = physicalKey & 0xFF;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function buildPollingRate(profileIndex, pollingRateHz) {
    if (!Object.prototype.hasOwnProperty.call(POLLING_RATE_MAP, pollingRateHz)) {
      throw new Error(`Unsupported polling rate: ${pollingRateHz}`);
    }
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 4;
    pkt[2] = profileIndex & 0xFF;
    pkt[3] = POLLING_RATE_MAP[pollingRateHz];
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function buildGetPollingRate() {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 0x84;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function parsePollingRateResponse(report) {
    const offset = report.length >= 4 && report[0] === 0 && report[1] === 0x84 ? 1 : 0;
    if (report.length < offset + 3 || report[offset] !== 0x84) return null;
    const code = report[offset + 2];
    return Object.prototype.hasOwnProperty.call(REVERSE_POLLING_RATE_MAP, code) ? REVERSE_POLLING_RATE_MAP[code] : null;
  }

  function buildDebounce(debounceMs) {
    const clamped = clamp(debounceMs, 0, 20);
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 17;
    pkt[3] = Math.round(clamped / 5.0);
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function buildGetDebounce() {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 0x91;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function parseDebounceResponse(report) {
    const offset = report.length >= 4 && report[0] === 0 && report[1] === 0x91 ? 1 : 0;
    if (report.length < offset + 3 || report[offset] !== 0x91) return null;
    const code = report[offset + 2];
    if (code > 4) return null;
    return code * 5;
  }

  function buildVisualization(enabled) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 27;
    pkt[2] = enabled ? 1 : 0;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function buildCalibration(stage) {
    if (stage < 1 || stage > 4) throw new RangeError("stage out of range");
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = (stage === 1 || stage === 2) ? 28 : 30;
    pkt[2] = (stage === 1 || stage === 3) ? 1 : 0;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function buildGetSleepTimer() {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 146;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function parseSleepTimerResponse(report, connection = "USB") {
    const offset = report.length >= 14 && report[0] === 0 && report[1] === 146 ? 1 : 0;
    if (report.length < offset + 13 || report[offset] !== 146) return null;
    const fieldOffset = String(connection || "").toLowerCase() === "receiver" ? 3 : 9;
    const seconds = (report[offset + fieldOffset] | (report[offset + fieldOffset + 1] << 8)) & 0xFFFF;
    if (seconds === 0 || seconds === 65535) {
      return { enabled: false, idleMinutes: 5 };
    }
    return { enabled: true, idleMinutes: clamp(Math.round(seconds / 60), 1, 254) };
  }

  function buildSetSleepTimer(enabled, idleMinutes, includeWirelessLinks = false) {
    const pkt = new Uint8Array(REPORT_LENGTH);
    pkt[1] = 18;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    const timerVal = enabled ? (clamp(Math.trunc(idleMinutes ?? 5), 1, 254) * 60) : 0;
    const writeU16Le = (cmdIdx, val) => {
      pkt[1 + cmdIdx] = val & 0xFF;
      pkt[1 + cmdIdx + 1] = (val >> 8) & 0xFF;
    };
    if (includeWirelessLinks) {
      writeU16Le(8, timerVal);
      writeU16Le(12, 65535);
      writeU16Le(10, timerVal);
      writeU16Le(14, 65535);
    }
    writeU16Le(16, timerVal);
    writeU16Le(18, 65535);
    return pkt;
  }

  function buildGetBatteryState(connection = "USB") {
    const pkt = new Uint8Array(REPORT_LENGTH);
    if (String(connection || "").toLowerCase() === "receiver") {
      pkt[1] = 247;
      return pkt;
    }
    pkt[1] = 131;
    pkt[8] = calculateChecksum(pkt, 1, 7);
    return pkt;
  }

  function parseBatteryStateResponse(connection, report) {
    if (String(connection || "").toLowerCase() === "receiver") {
      const off = report.length >= 4 && report[0] === 0 && report[1] === 247 ? 1 : 0;
      if (report.length < off + 2 || report[off] !== 247) return null;
      const pct = report[off + 1];
      if (pct > 100) return null;
      return { percent: pct, state: "discharging" };
    }
    const offset = report.length >= 4 && report[0] === 0 && report[1] === 131 ? 1 : 0;
    if (report.length < offset + 3 || report[offset] !== 131) return null;
    const states = ["discharging", "charging", "full", "error"];
    return {
      percent: clamp(report[offset + 1], 0, 100),
      state: states[report[offset + 2]] || "unknown"
    };
  }

  function getMacroRepeatType(mode) {
    if (mode === "Toggle") return 1;
    if (mode === "RepeatWhileHolding") return 2;
    return 0;
  }

  function encodeMacroKeyCode(macroSlot, mode) {
    return new Uint8Array([9, getMacroRepeatType(mode), clamp(Math.trunc(macroSlot ?? 1), 1, 16), 0]);
  }

  function buildMacroReports(macro) {
    const slot = clamp(Math.trunc(macro.slot ?? 1), 1, 16);
    const repeatCount = clamp(Math.trunc(macro.repeatCount ?? 1), 1, 255);
    const seq = [repeatCount, 0];
    for (const ev of (Array.isArray(macro.events) ? macro.events : [])) {
      if (!ev || !ev.key || ev.key === "None" || !Object.prototype.hasOwnProperty.call(HID_KEY_CODE_MAP, ev.key)) continue;
      const kc = HID_KEY_CODE_MAP[ev.key];
      const delay = clamp(Math.trunc(ev.delayMs ?? 20), 1, 65535);
      seq.push(kc);
      if (delay <= 127) {
        seq.push((ev.press ? 128 : 0) | (delay & 127));
      } else {
        seq.push(ev.press ? 128 : 0);
        seq.push(delay & 0xFF);
        seq.push((delay >> 8) & 0xFF);
      }
    }
    if (seq.length <= 2) return [];
    seq.push(0, 0);

    const pageSize = 56;
    const maxPages = 5;
    const pageCount = Math.ceil(seq.length / pageSize);
    if (pageCount > maxPages) {
      throw new Error(`Macro '${macro.name || slot}' exceeds 5-page firmware limit (${seq.length} bytes / max 280 bytes).`);
    }

    const reports = [];
    for (let p = 0; p < pageCount; p++) {
      const pkt = new Uint8Array(REPORT_LENGTH);
      pkt[1] = 22;
      pkt[2] = slot;
      pkt[3] = p;
      pkt[4] = pageSize;
      pkt[5] = p === pageCount - 1 ? 1 : 0;
      pkt[8] = calculateChecksum(pkt, 1, 7);
      const offset = p * pageSize;
      const count = Math.min(pageSize, seq.length - offset);
      for (let i = 0; i < count; i++) pkt[9 + i] = seq[offset + i];
      reports.push(pkt);
    }
    return reports;
  }

  function createDefaultStudioData() {
    const profiles = [];
    for (let p = 0; p < 3; p++) {
      const layers = [];
      for (let l = 0; l < 3; l++) {
        layers.push({
          index: l,
          pollingRateHz: 1000,
          debounceMs: 15,
          actuation: {
            deadzoneMm: 3.7,
            global: { pressMm: 2.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
            perKey: []
          },
          keybindings: { remaps: [], modTaps: [], toggles: [], dks: [], macros: [] }
        });
      }
      profiles.push({
        index: p,
        name: `Profile ${p + 1}`,
        activeLayerIndex: 0,
        layers,
        baseLighting: {
          effect: "NormallyOn",
          multicolor: false,
          color: "#E6EDF7",
          brightness: 75,
          speed: 50
        },
        perKeyLighting: {
          brightness: 100,
          keys: []
        }
      });
    }
    return {
      schemaVersion: 1,
      activeProfileIndex: 0,
      sleepTimer: { enabled: false, idleMinutes: 5 },
      macros: [],
      profiles
    };
  }

  function isPlainObj(v) {
    return Boolean(v) && typeof v === "object" && !Array.isArray(v);
  }

  function sanitizeStudioData(data) {
    const out = isPlainObj(data) ? data : createDefaultStudioData();
    out.schemaVersion = 1;
    out.activeProfileIndex = clamp(Math.trunc(out.activeProfileIndex ?? 0), 0, 2);
    out.sleepTimer = isPlainObj(out.sleepTimer)
      ? { enabled: Boolean(out.sleepTimer.enabled), idleMinutes: clamp(Math.trunc(out.sleepTimer.idleMinutes ?? 5), 1, 254) }
      : { enabled: false, idleMinutes: 5 };
    const macroList = [];
    const usedSlots = new Set();
    for (const m of (Array.isArray(out.macros) ? out.macros : [])) {
      if (!isPlainObj(m)) continue;
      const slot = clamp(Math.trunc(m.slot ?? 1), 1, 16);
      if (usedSlots.has(slot)) continue;
      usedSlots.add(slot);
      const name = typeof m.name === "string" && m.name.trim() ? m.name.trim().slice(0, 32) : `Macro ${slot}`;
      const mode = (m.mode === "NoRepeat" || m.mode === "Toggle" || m.mode === "RepeatWhileHolding") ? m.mode : "NoRepeat";
      const repeatCount = clamp(Math.trunc(m.repeatCount ?? 1), 1, 255);
      const events = [];
      let encodedBytes = 4;
      for (const ev of (Array.isArray(m.events) ? m.events : [])) {
        if (!isPlainObj(ev) || typeof ev.key !== "string" || !ev.key || ev.key === "None") continue;
        if (!Object.prototype.hasOwnProperty.call(HID_KEY_CODE_MAP, ev.key)) continue;
        const delayMs = clamp(Math.trunc(ev.delayMs ?? 20), 1, 65535);
        const cost = delayMs <= 127 ? 2 : 4;
        if (encodedBytes + cost > 280) break;
        encodedBytes += cost;
        events.push({
          key: ev.key,
          press: Boolean(ev.press),
          delayMs
        });
      }
      macroList.push({ slot, name, mode, repeatCount, events });
    }
    out.macros = macroList.sort((a, b) => a.slot - b.slot);
    const rawProfs = Array.isArray(out.profiles) ? out.profiles.filter(isPlainObj).slice(0, 3) : [];
    const def = createDefaultStudioData();
    while (rawProfs.length < 3) rawProfs.push(def.profiles[rawProfs.length]);
    out.profiles = rawProfs;

    const round1 = (v, fb) => {
      const n = Number(v);
      return Math.round(clamp(Number.isFinite(n) ? n : fb, 0.1, 4.0) * 10) / 10;
    };

    for (let p = 0; p < 3; p++) {
      const prof = out.profiles[p];
      prof.index = p;
      prof.name = typeof prof.name === "string" && prof.name.trim() ? prof.name.trim().slice(0, 40) : `Profile ${p + 1}`;
      prof.activeLayerIndex = clamp(Math.trunc(prof.activeLayerIndex ?? 0), 0, 2);
      prof.baseLighting = isPlainObj(prof.baseLighting) ? prof.baseLighting : {};
      const effKey = String(prof.baseLighting.effect || "").toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(EFFECT_MAP, effKey)) prof.baseLighting.effect = "NormallyOn";
      else prof.baseLighting.effect = REVERSE_EFFECT_MAP[EFFECT_MAP[effKey]];
      prof.baseLighting.multicolor = Boolean(prof.baseLighting.multicolor);
      prof.baseLighting.color = sanitizeHexColor(prof.baseLighting.color, "#E6EDF7");
      prof.baseLighting.brightness = clamp(Math.trunc(prof.baseLighting.brightness ?? 75), 0, 100);
      prof.baseLighting.speed = clamp(Math.trunc(prof.baseLighting.speed ?? 50), 0, 100);

      prof.perKeyLighting = isPlainObj(prof.perKeyLighting) ? prof.perKeyLighting : { brightness: 100, keys: [] };
      prof.perKeyLighting.brightness = clamp(Math.trunc(prof.perKeyLighting.brightness ?? 100), 0, 100);
      const ledMap = new Map();
      for (const k of (Array.isArray(prof.perKeyLighting.keys) ? prof.perKeyLighting.keys : [])) {
        if (!isPlainObj(k) || typeof k.key !== "string" || !k.key) continue;
        if (k.key !== "Badge" && k.key !== "Sidelight" && !isKnownPhysicalKey(k.key)) continue;
        ledMap.set(k.key, {
          key: k.key,
          color: sanitizeHexColor(k.color, "#FF3B30"),
          breathing: Boolean(k.breathing)
        });
      }
      prof.perKeyLighting.keys = Array.from(ledMap.values());

      const rawLayers = Array.isArray(prof.layers) ? prof.layers.filter(isPlainObj).slice(0, 3) : [];
      while (rawLayers.length < 3) rawLayers.push(def.profiles[p].layers[rawLayers.length]);
      prof.layers = rawLayers;

      for (let l = 0; l < 3; l++) {
        const layer = prof.layers[l];
        layer.index = l;
        if (!Object.prototype.hasOwnProperty.call(POLLING_RATE_MAP, layer.pollingRateHz)) layer.pollingRateHz = 1000;
        layer.debounceMs = clamp(Math.trunc(layer.debounceMs ?? 15), 0, 20);
        layer.actuation = isPlainObj(layer.actuation) ? layer.actuation : {};
        layer.actuation.deadzoneMm = round1(layer.actuation.deadzoneMm, 3.7);
        layer.actuation.global = isPlainObj(layer.actuation.global) ? layer.actuation.global : {};
        layer.actuation.global.pressMm = round1(layer.actuation.global.pressMm, 2.0);
        layer.actuation.global.rapidTrigger = Boolean(layer.actuation.global.rapidTrigger);
        layer.actuation.global.rtPressMm = round1(layer.actuation.global.rtPressMm, 0.2);
        layer.actuation.global.rtReleaseMm = round1(layer.actuation.global.rtReleaseMm, 0.3);

        const actMap = new Map();
        for (const k of (Array.isArray(layer.actuation.perKey) ? layer.actuation.perKey : [])) {
          if (!isPlainObj(k) || !isKnownPhysicalKey(k.key)) continue;
          actMap.set(k.key, {
            key: k.key,
            pressMm: round1(k.pressMm, 1.0),
            rapidTrigger: Boolean(k.rapidTrigger),
            rtPressMm: round1(k.rtPressMm, 0.1),
            rtReleaseMm: round1(k.rtReleaseMm, 0.3)
          });
        }
        layer.actuation.perKey = Array.from(actMap.values());

        layer.keybindings = isPlainObj(layer.keybindings) ? layer.keybindings : {};
        const hasPhys = (k) => isKnownPhysicalKey(k);
        const hasHid = (k) => Object.prototype.hasOwnProperty.call(HID_KEY_CODE_MAP, k);
        const hasOut = (k) => isValidOutputKey(k);

        const rMap = new Map();
        for (const r of (Array.isArray(layer.keybindings.remaps) ? layer.keybindings.remaps : [])) {
          if (!r || (!hasPhys(r.sourceKey) && !isRotaryKey(r.sourceKey)) || !hasOut(r.targetKey)) continue;
          const allowMods = !Object.prototype.hasOwnProperty.call(SPECIAL_KEY_CODE_MAP, r.targetKey) && r.targetKey !== "None" && !r.targetKey.startsWith("Mouse");
          rMap.set(r.sourceKey, {
            sourceKey: r.sourceKey,
            targetKey: r.targetKey,
            modifier1: allowMods && r.modifier1 && hasHid(r.modifier1) ? r.modifier1 : null,
            modifier2: allowMods && r.modifier2 && hasHid(r.modifier2) ? r.modifier2 : null
          });
        }
        layer.keybindings.remaps = Array.from(rMap.values());

        const mtMap = new Map();
        for (const m of (Array.isArray(layer.keybindings.modTaps) ? layer.keybindings.modTaps : [])) {
          if (!m || !hasPhys(m.triggerKey) || !hasOut(m.tapKey)) continue;
          const holdKey = m.holdKey && hasOut(m.holdKey) ? m.holdKey : (hasHid(m.triggerKey) ? m.triggerKey : m.tapKey);
          mtMap.set(m.triggerKey, {
            triggerKey: m.triggerKey,
            tapKey: m.tapKey,
            holdKey,
            holdTimeoutMs: clamp(Math.trunc(m.holdTimeoutMs ?? 200), 10, 1000)
          });
        }
        layer.keybindings.modTaps = Array.from(mtMap.values());

        const tgMap = new Map();
        for (const t of (Array.isArray(layer.keybindings.toggles) ? layer.keybindings.toggles : [])) {
          if (!t || !hasPhys(t.triggerKey) || !hasOut(t.toggleKey) || !hasHid(t.triggerKey)) continue;
          tgMap.set(t.triggerKey, {
            triggerKey: t.triggerKey,
            toggleKey: t.toggleKey,
            toggleType: clamp(Math.trunc(t.toggleType ?? 1), 0, 1)
          });
        }
        layer.keybindings.toggles = Array.from(tgMap.values());

        const dksMap = new Map();
        const cleanPt = (pt) => (pt && pt.key && hasOut(pt.key) ? { key: pt.key, continuous: Boolean(pt.continuous) } : null);
        for (const d of (Array.isArray(layer.keybindings.dks) ? layer.keybindings.dks : [])) {
          if (!d || !hasPhys(d.triggerKey)) continue;
          const s1 = Number(d.stageOneMm);
          dksMap.set(d.triggerKey, {
            triggerKey: d.triggerKey,
            stageOneMm: Math.round(clamp(Number.isFinite(s1) ? s1 : 1.0, 0.5, 2.5) * 10) / 10,
            stageOnePress: cleanPt(d.stageOnePress),
            stageTwoPress: cleanPt(d.stageTwoPress),
            stageTwoRelease: cleanPt(d.stageTwoRelease),
            stageOneRelease: cleanPt(d.stageOneRelease)
          });
        }
        layer.keybindings.dks = Array.from(dksMap.values());

        const mbMap = new Map();
        for (const mb of (Array.isArray(layer.keybindings.macros) ? layer.keybindings.macros : [])) {
          if (!mb || (!hasPhys(mb.triggerKey) && !isRotaryKey(mb.triggerKey))) continue;
          const mode = (mb.mode === "NoRepeat" || mb.mode === "Toggle" || mb.mode === "RepeatWhileHolding") ? mb.mode : "NoRepeat";
          mbMap.set(mb.triggerKey, {
            triggerKey: mb.triggerKey,
            macroSlot: clamp(Math.trunc(mb.macroSlot ?? 1), 1, 16),
            mode
          });
        }
        layer.keybindings.macros = Array.from(mbMap.values());
      }
    }
    return out;
  }

  return {
    SUPPORTED_DEVICES,
    VENDOR_USAGE_PAGE,
    FEATURE_USAGE,
    INPUT_USAGE,
    REPORT_LENGTH,
    TOTAL_LED_SLOTS,
    BADGE_LED_INDEX,
    BADGE_LED_INDEX_75,
    BADGE_LED_INDEX_65,
    SIDELIGHT_START_INDEX,
    SIDELIGHT_LED_COUNT,
    DEFAULT_DELAY_MS,
    PER_KEY_INITIAL_DELAY_MS,
    PER_KEY_COLOR_DELAY_MS,
    PER_KEY_MODE_DELAY_MS,
    PER_KEY_WIRELESS_INITIAL_DELAY_MS,
    PER_KEY_WIRELESS_COLOR_DELAY_MS,
    PER_KEY_WIRELESS_MODE_DELAY_MS,
    COMPLEX_KEYSTROKE_DELAY_MS,
    DKS_KEYSTROKE_DELAY_MS,
    PHYSICAL_KEY_MAP_100,
    PHYSICAL_KEY_MAP_75,
    PHYSICAL_KEY_MAP_65,
    PHYSICAL_KEY_MAP_100_ISO,
    PHYSICAL_KEY_MAP_75_ISO,
    PHYSICAL_KEY_MAP_65_ISO,
    isKnownPhysicalKey,
    ROTARY_KEY_MAP_100,
    ROTARY_KEY_MAP_COMPACT,
    HID_KEY_CODE_MAP,
    SPECIAL_KEY_CODE_MAP,
    EFFECT_MAP,
    REVERSE_EFFECT_MAP,
    MULTICOLOR_ONLY_EFFECTS,
    ACTUATION_MODE_NAMES,
    POLLING_RATE_MAP,
    REVERSE_POLLING_RATE_MAP,
    getRotaryKeyMap,
    isRotaryKey,
    getRemapPhysicalKey,
    getDefaultKeyCode,
    isValidOutputKey,
    getPhysicalKeyMap,
    getBadgeLedIndex,
    findSupportedSpec,
    calculateChecksum,
    packProfileAndLayer,
    actuationToTravel,
    actuationToDeadzone,
    actuationToDks,
    parseHexColor,
    sanitizeHexColor,
    encodeDeviceKeyCode,
    buildGetProfileIndex,
    parseProfileIndexResponse,
    buildSetProfileIndex,
    buildGetFwVersion,
    parseFwVersionResponse,
    buildSetActuationMode,
    buildSetCustomActuationMode,
    buildGetActuationMode,
    parseActuationModeResponse,
    buildGetBaseLighting,
    parseBaseLightingResponse,
    buildActuationReport,
    buildBaseLightingReports,
    buildPerKeyLightingReports,
    buildSetKeystroke,
    buildModTapMagnetism,
    buildToggleMagnetism,
    buildDksMagnetism,
    buildClearHeKey,
    buildPollingRate,
    buildGetPollingRate,
    parsePollingRateResponse,
    buildDebounce,
    buildGetDebounce,
    parseDebounceResponse,
    buildVisualization,
    buildCalibration,
    buildGetSleepTimer,
    parseSleepTimerResponse,
    buildSetSleepTimer,
    buildGetBatteryState,
    parseBatteryStateResponse,
    getMacroRepeatType,
    encodeMacroKeyCode,
    buildMacroReports,
    createDefaultStudioData,
    sanitizeStudioData
  };
});
