window.GMMK3_LAYOUTS = (() => {
  const keys100 = [
    { id: "Escape", label: "Esc", x: 0, y: 0, w: 1, h: 1, groups: ["All"] },
    { id: "F1", label: "F1", x: 2, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F2", label: "F2", x: 3, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F3", label: "F3", x: 4, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F4", label: "F4", x: 5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F5", label: "F5", x: 6.5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F6", label: "F6", x: 7.5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F7", label: "F7", x: 8.5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F8", label: "F8", x: 9.5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F9", label: "F9", x: 11, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F10", label: "F10", x: 12, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F11", label: "F11", x: 13, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F12", label: "F12", x: 14, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "PrintScreen", label: "PrtSc", x: 15.5, y: 0, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "ScrollLock", label: "ScrLk", x: 16.5, y: 0, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "Pause", label: "Pause", x: 17.5, y: 0, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "Badge", label: "Badge", x: 19.3, y: -0.1, w: 1, h: 1.15, decor: "badge", groups: [] },
    { id: "RotaryEncoder", label: "Knob", x: 21.1, y: -0.15, w: 1.3, h: 1.3, decor: "knob", groups: [] },

    { id: "Backquote", label: "`", x: 0, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit1", label: "1", x: 1, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit2", label: "2", x: 2, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit3", label: "3", x: 3, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit4", label: "4", x: 4, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit5", label: "5", x: 5, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit6", label: "6", x: 6, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit7", label: "7", x: 7, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit8", label: "8", x: 8, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit9", label: "9", x: 9, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit0", label: "0", x: 10, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Minus", label: "-", x: 11, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Equal", label: "=", x: 12, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Backspace", label: "Bksp", x: 13, y: 1.3, w: 2, h: 1, groups: ["All", "Modifiers"] },
    { id: "Insert", label: "Ins", x: 15.5, y: 1.3, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "Home", label: "Home", x: 16.5, y: 1.3, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "PageUp", label: "PgUp", x: 17.5, y: 1.3, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "NumLock", label: "Num", x: 19, y: 1.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "NumpadDivide", label: "/", x: 20, y: 1.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "NumpadMultiply", label: "*", x: 21, y: 1.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "NumpadSubtract", label: "-", x: 22, y: 1.3, w: 1, h: 1, groups: ["All", "Numpad"] },

    { id: "Tab", label: "Tab", x: 0, y: 2.3, w: 1.5, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyQ", label: "Q", x: 1.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyW", label: "W", x: 2.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyE", label: "E", x: 3.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyR", label: "R", x: 4.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyT", label: "T", x: 5.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyY", label: "Y", x: 6.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyU", label: "U", x: 7.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyI", label: "I", x: 8.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyO", label: "O", x: 9.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyP", label: "P", x: 10.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "BracketLeft", label: "[", x: 11.5, y: 2.3, w: 1, h: 1, groups: ["All"] },
    { id: "BracketRight", label: "]", x: 12.5, y: 2.3, w: 1, h: 1, groups: ["All"] },
    { id: "Backslash", label: "\\", x: 13.5, y: 2.3, w: 1.5, h: 1, groups: ["All"] },
    { id: "Delete", label: "Del", x: 15.5, y: 2.3, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "End", label: "End", x: 16.5, y: 2.3, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "PageDown", label: "PgDn", x: 17.5, y: 2.3, w: 1, h: 1, groups: ["All", "Nav"] },
    { id: "Numpad7", label: "7", x: 19, y: 2.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "Numpad8", label: "8", x: 20, y: 2.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "Numpad9", label: "9", x: 21, y: 2.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "NumpadAdd", label: "+", x: 22, y: 2.3, w: 1, h: 2, groups: ["All", "Numpad"] },

    { id: "CapsLock", label: "Caps", x: 0, y: 3.3, w: 1.75, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyA", label: "A", x: 1.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyS", label: "S", x: 2.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyD", label: "D", x: 3.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyF", label: "F", x: 4.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyG", label: "G", x: 5.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyH", label: "H", x: 6.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyJ", label: "J", x: 7.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyK", label: "K", x: 8.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyL", label: "L", x: 9.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "Semicolon", label: ";", x: 10.75, y: 3.3, w: 1, h: 1, groups: ["All"] },
    { id: "Quote", label: "'", x: 11.75, y: 3.3, w: 1, h: 1, groups: ["All"] },
    { id: "Enter", label: "Enter", x: 12.75, y: 3.3, w: 2.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "Numpad4", label: "4", x: 19, y: 3.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "Numpad5", label: "5", x: 20, y: 3.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "Numpad6", label: "6", x: 21, y: 3.3, w: 1, h: 1, groups: ["All", "Numpad"] },

    { id: "ShiftLeft", label: "Shift", x: 0, y: 4.3, w: 2.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyZ", label: "Z", x: 2.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyX", label: "X", x: 3.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyC", label: "C", x: 4.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyV", label: "V", x: 5.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyB", label: "B", x: 6.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyN", label: "N", x: 7.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyM", label: "M", x: 8.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "Comma", label: ",", x: 9.25, y: 4.3, w: 1, h: 1, groups: ["All"] },
    { id: "Period", label: ".", x: 10.25, y: 4.3, w: 1, h: 1, groups: ["All"] },
    { id: "Slash", label: "/", x: 11.25, y: 4.3, w: 1, h: 1, groups: ["All"] },
    { id: "ShiftRight", label: "Shift", x: 12.25, y: 4.3, w: 2.75, h: 1, groups: ["All", "Modifiers"] },
    { id: "ArrowUp", label: "Up", x: 16.5, y: 4.3, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "Numpad1", label: "1", x: 19, y: 4.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "Numpad2", label: "2", x: 20, y: 4.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "Numpad3", label: "3", x: 21, y: 4.3, w: 1, h: 1, groups: ["All", "Numpad"] },
    { id: "NumpadEnter", label: "Ent", x: 22, y: 4.3, w: 1, h: 2, groups: ["All", "Numpad"] },

    { id: "ControlLeft", label: "Ctrl", x: 0, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "MetaLeft", label: "Win", x: 1.25, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "AltLeft", label: "Alt", x: 2.5, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "Space", label: "Space", x: 3.75, y: 5.3, w: 6.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "AltRight", label: "Alt", x: 10, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "Fn", label: "Fn", x: 11.25, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "ContextMenu", label: "Menu", x: 12.5, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "ControlRight", label: "Ctrl", x: 13.75, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "ArrowLeft", label: "Left", x: 15.5, y: 5.3, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "ArrowDown", label: "Down", x: 16.5, y: 5.3, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "ArrowRight", label: "Right", x: 17.5, y: 5.3, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "Numpad0", label: "0", x: 19, y: 5.3, w: 2, h: 1, groups: ["All", "Numpad"] },
    { id: "NumpadDecimal", label: ".", x: 21, y: 5.3, w: 1, h: 1, groups: ["All", "Numpad"] }
  ];

  const keys75 = [
    { id: "Escape", label: "Esc", x: 0, y: 0, w: 1, h: 1, groups: ["All"] },
    { id: "F1", label: "F1", x: 1.5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F2", label: "F2", x: 2.5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F3", label: "F3", x: 3.5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F4", label: "F4", x: 4.5, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F5", label: "F5", x: 5.75, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F6", label: "F6", x: 6.75, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F7", label: "F7", x: 7.75, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F8", label: "F8", x: 8.75, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F9", label: "F9", x: 10, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F10", label: "F10", x: 11, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F11", label: "F11", x: 12, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "F12", label: "F12", x: 13, y: 0, w: 1, h: 1, groups: ["All", "FKeys"] },
    { id: "Badge", label: "Badge", x: 14.15, y: -0.05, w: 0.9, h: 1.1, decor: "badge", groups: [] },
    { id: "RotaryEncoder", label: "Knob", x: 15.45, y: -0.1, w: 1.05, h: 1.05, decor: "knob", groups: [] },

    { id: "Backquote", label: "`", x: 0, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit1", label: "1", x: 1, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit2", label: "2", x: 2, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit3", label: "3", x: 3, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit4", label: "4", x: 4, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit5", label: "5", x: 5, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit6", label: "6", x: 6, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit7", label: "7", x: 7, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit8", label: "8", x: 8, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit9", label: "9", x: 9, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit0", label: "0", x: 10, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Minus", label: "-", x: 11, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Equal", label: "=", x: 12, y: 1.3, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Backspace", label: "Bksp", x: 13, y: 1.3, w: 2, h: 1, groups: ["All", "Modifiers"] },
    { id: "Delete", label: "Del", x: 15.5, y: 1.3, w: 1, h: 1, groups: ["All", "Nav"] },

    { id: "Tab", label: "Tab", x: 0, y: 2.3, w: 1.5, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyQ", label: "Q", x: 1.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyW", label: "W", x: 2.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyE", label: "E", x: 3.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyR", label: "R", x: 4.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyT", label: "T", x: 5.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyY", label: "Y", x: 6.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyU", label: "U", x: 7.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyI", label: "I", x: 8.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyO", label: "O", x: 9.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyP", label: "P", x: 10.5, y: 2.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "BracketLeft", label: "[", x: 11.5, y: 2.3, w: 1, h: 1, groups: ["All"] },
    { id: "BracketRight", label: "]", x: 12.5, y: 2.3, w: 1, h: 1, groups: ["All"] },
    { id: "Backslash", label: "\\", x: 13.5, y: 2.3, w: 1.5, h: 1, groups: ["All"] },
    { id: "PageUp", label: "PgUp", x: 15.5, y: 2.3, w: 1, h: 1, groups: ["All", "Nav"] },

    { id: "CapsLock", label: "Caps", x: 0, y: 3.3, w: 1.75, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyA", label: "A", x: 1.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyS", label: "S", x: 2.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyD", label: "D", x: 3.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyF", label: "F", x: 4.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyG", label: "G", x: 5.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyH", label: "H", x: 6.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyJ", label: "J", x: 7.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyK", label: "K", x: 8.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyL", label: "L", x: 9.75, y: 3.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "Semicolon", label: ";", x: 10.75, y: 3.3, w: 1, h: 1, groups: ["All"] },
    { id: "Quote", label: "'", x: 11.75, y: 3.3, w: 1, h: 1, groups: ["All"] },
    { id: "Enter", label: "Enter", x: 12.75, y: 3.3, w: 2.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "PageDown", label: "PgDn", x: 15.5, y: 3.3, w: 1, h: 1, groups: ["All", "Nav"] },

    { id: "ShiftLeft", label: "Shift", x: 0, y: 4.3, w: 2.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyZ", label: "Z", x: 2.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyX", label: "X", x: 3.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyC", label: "C", x: 4.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyV", label: "V", x: 5.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyB", label: "B", x: 6.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyN", label: "N", x: 7.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyM", label: "M", x: 8.25, y: 4.3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "Comma", label: ",", x: 9.25, y: 4.3, w: 1, h: 1, groups: ["All"] },
    { id: "Period", label: ".", x: 10.25, y: 4.3, w: 1, h: 1, groups: ["All"] },
    { id: "Slash", label: "/", x: 11.25, y: 4.3, w: 1, h: 1, groups: ["All"] },
    { id: "ShiftRight", label: "Shift", x: 12.25, y: 4.3, w: 1.75, h: 1, groups: ["All", "Modifiers"] },
    { id: "ArrowUp", label: "Up", x: 14.25, y: 4.3, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "End", label: "End", x: 15.5, y: 4.3, w: 1, h: 1, groups: ["All", "Nav"] },

    { id: "ControlLeft", label: "Ctrl", x: 0, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "MetaLeft", label: "Win", x: 1.25, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "AltLeft", label: "Alt", x: 2.5, y: 5.3, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "Space", label: "Space", x: 3.75, y: 5.3, w: 6.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "AltRight", label: "Alt", x: 10, y: 5.3, w: 1, h: 1, groups: ["All", "Modifiers"] },
    { id: "Fn", label: "Fn", x: 11, y: 5.3, w: 1, h: 1, groups: ["All", "Modifiers"] },
    { id: "ArrowLeft", label: "Left", x: 13.25, y: 5.3, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "ArrowDown", label: "Down", x: 14.25, y: 5.3, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "ArrowRight", label: "Right", x: 15.25, y: 5.3, w: 1, h: 1, groups: ["All", "Arrows"] }
  ];

  const keys65 = [
    { id: "Escape", label: "Esc", x: 0, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit1", label: "1", x: 1, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit2", label: "2", x: 2, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit3", label: "3", x: 3, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit4", label: "4", x: 4, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit5", label: "5", x: 5, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit6", label: "6", x: 6, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit7", label: "7", x: 7, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit8", label: "8", x: 8, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit9", label: "9", x: 9, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Digit0", label: "0", x: 10, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Minus", label: "-", x: 11, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Equal", label: "=", x: 12, y: 0, w: 1, h: 1, groups: ["All", "Numbers"] },
    { id: "Backspace", label: "Bksp", x: 13, y: 0, w: 2, h: 1, groups: ["All", "Modifiers"] },
    { id: "RotaryEncoder", label: "Knob", x: 15.45, y: -0.1, w: 1.05, h: 1.05, decor: "knob", groups: [] },

    { id: "Tab", label: "Tab", x: 0, y: 1, w: 1.5, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyQ", label: "Q", x: 1.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyW", label: "W", x: 2.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyE", label: "E", x: 3.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyR", label: "R", x: 4.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyT", label: "T", x: 5.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyY", label: "Y", x: 6.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyU", label: "U", x: 7.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyI", label: "I", x: 8.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyO", label: "O", x: 9.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyP", label: "P", x: 10.5, y: 1, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "BracketLeft", label: "[", x: 11.5, y: 1, w: 1, h: 1, groups: ["All"] },
    { id: "BracketRight", label: "]", x: 12.5, y: 1, w: 1, h: 1, groups: ["All"] },
    { id: "Backslash", label: "\\", x: 13.5, y: 1, w: 1.5, h: 1, groups: ["All"] },
    { id: "Badge", label: "Badge", x: 15.5, y: 1.0, w: 1, h: 1, decor: "badge", groups: [] },

    { id: "CapsLock", label: "Caps", x: 0, y: 2, w: 1.75, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyA", label: "A", x: 1.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyS", label: "S", x: 2.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyD", label: "D", x: 3.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas", "WASD"] },
    { id: "KeyF", label: "F", x: 4.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyG", label: "G", x: 5.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas", "QERFG"] },
    { id: "KeyH", label: "H", x: 6.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyJ", label: "J", x: 7.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyK", label: "K", x: 8.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyL", label: "L", x: 9.75, y: 2, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "Semicolon", label: ";", x: 10.75, y: 2, w: 1, h: 1, groups: ["All"] },
    { id: "Quote", label: "'", x: 11.75, y: 2, w: 1, h: 1, groups: ["All"] },
    { id: "Enter", label: "Enter", x: 12.75, y: 2, w: 2.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "PageUp", label: "PgUp", x: 15.5, y: 2, w: 1, h: 1, groups: ["All", "Nav"] },

    { id: "ShiftLeft", label: "Shift", x: 0, y: 3, w: 2.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "KeyZ", label: "Z", x: 2.25, y: 3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyX", label: "X", x: 3.25, y: 3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyC", label: "C", x: 4.25, y: 3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyV", label: "V", x: 5.25, y: 3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyB", label: "B", x: 6.25, y: 3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyN", label: "N", x: 7.25, y: 3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "KeyM", label: "M", x: 8.25, y: 3, w: 1, h: 1, groups: ["All", "Alphas"] },
    { id: "Comma", label: ",", x: 9.25, y: 3, w: 1, h: 1, groups: ["All"] },
    { id: "Period", label: ".", x: 10.25, y: 3, w: 1, h: 1, groups: ["All"] },
    { id: "Slash", label: "/", x: 11.25, y: 3, w: 1, h: 1, groups: ["All"] },
    { id: "ShiftRight", label: "Shift", x: 12.25, y: 3, w: 1.75, h: 1, groups: ["All", "Modifiers"] },
    { id: "ArrowUp", label: "Up", x: 14.25, y: 3, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "PageDown", label: "PgDn", x: 15.5, y: 3, w: 1, h: 1, groups: ["All", "Nav"] },

    { id: "ControlLeft", label: "Ctrl", x: 0, y: 4, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "MetaLeft", label: "Win", x: 1.25, y: 4, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "AltLeft", label: "Alt", x: 2.5, y: 4, w: 1.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "Space", label: "Space", x: 3.75, y: 4, w: 6.25, h: 1, groups: ["All", "Modifiers"] },
    { id: "AltRight", label: "Alt", x: 10, y: 4, w: 1, h: 1, groups: ["All", "Modifiers"] },
    { id: "Fn", label: "Fn", x: 11, y: 4, w: 1, h: 1, groups: ["All", "Modifiers"] },
    { id: "ArrowLeft", label: "Left", x: 13.25, y: 4, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "ArrowDown", label: "Down", x: 14.25, y: 4, w: 1, h: 1, groups: ["All", "Arrows"] },
    { id: "ArrowRight", label: "Right", x: 15.25, y: 4, w: 1, h: 1, groups: ["All", "Arrows"] }
  ];

  function toIsoLayout(ansiKeys) {
    const out = [];
    const bs = ansiKeys.find(k => k.id === "Backslash");
    const ent = ansiKeys.find(k => k.id === "Enter");
    const lsh = ansiKeys.find(k => k.id === "ShiftLeft");
    const qwertyY = bs ? bs.y : 2.3;
    const homeY = ent ? ent.y : 3.3;
    const shiftY = lsh ? lsh.y : 4.3;

    for (const k of ansiKeys) {
      if (k.id === "Backslash") continue;
      if (k.id === "Enter") {
        out.push({ id: "IntlHash", label: "#", x: 12.75, y: homeY, w: 1, h: 1, groups: ["All"] });
        out.push({ id: "Enter", label: "Enter", x: 13.75, y: qwertyY, w: 1.25, h: 2, groups: ["All", "Modifiers"] });
        continue;
      }
      if (k.id === "ShiftLeft") {
        out.push({ ...k, w: 1.25 });
        out.push({ id: "IntlBackslash", label: "\\", x: 1.25, y: shiftY, w: 1, h: 1, groups: ["All"] });
        continue;
      }
      out.push({ ...k });
    }
    return out;
  }

  const keys100Iso = toIsoLayout(keys100);
  const keys75Iso = toIsoLayout(keys75);
  const keys65Iso = toIsoLayout(keys65);

  const assignableKeys = keys100.filter(k => !k.decor && k.id !== "Fn").map(k => ({ id: k.id, label: `${k.label} (${k.id})` }));
  assignableKeys.push(
    { id: "IntlBackslash", label: "\\ | (ISO Left)" },
    { id: "IntlHash", label: "# ~ (ISO Hash)" },
    { id: "MetaRight", label: "Right Win / Cmd (MetaRight)" },
    { id: "None", label: "Disabled (Off)" },
    { id: "MediaPlayPause", label: "Media: Play / Pause" },
    { id: "MediaStop", label: "Media: Stop" },
    { id: "MediaTrackNext", label: "Media: Next Track" },
    { id: "MediaTrackPrevious", label: "Media: Previous Track" },
    { id: "MediaVolumeUp", label: "Media: Volume Up" },
    { id: "MediaVolumeDown", label: "Media: Volume Down" },
    { id: "MediaMute", label: "Media: Mute" },
    { id: "MediaPlayer", label: "Media: Open Player" },
    { id: "MouseLeft", label: "Mouse: Left Click" },
    { id: "MouseRight", label: "Mouse: Right Click" },
    { id: "MouseMiddle", label: "Mouse: Middle Click" },
    { id: "MouseForward", label: "Mouse: Forward" },
    { id: "MouseBack", label: "Mouse: Back" },
    { id: "MouseScrollUp", label: "Mouse: Scroll Up" },
    { id: "MouseScrollDown", label: "Mouse: Scroll Down" },
    { id: "MouseScrollLeft", label: "Mouse: Scroll Left" },
    { id: "MouseScrollRight", label: "Mouse: Scroll Right" },
    { id: "ScreenBrightnessUp", label: "Display: Brightness +" },
    { id: "ScreenBrightnessDown", label: "Display: Brightness -" },
    { id: "ProfileCycleUp", label: "Board: Next Profile" },
    { id: "ProfileCycleDown", label: "Board: Previous Profile" },
    { id: "LayerCycleUp", label: "Board: Next Layer" },
    { id: "LayerCycleDown", label: "Board: Previous Layer" },
    { id: "LedBrightnessUp", label: "Board: LED Brightness +" },
    { id: "LedBrightnessDown", label: "Board: LED Brightness -" }
  );

  const nonModifiableOutputKeys = new Set([
    "None",
    "MediaPlayPause", "MediaStop", "MediaTrackNext", "MediaTrackPrevious",
    "MediaVolumeUp", "MediaVolumeDown", "MediaMute", "MediaPlayer",
    "MouseLeft", "MouseRight", "MouseMiddle", "MouseForward", "MouseBack",
    "MouseScrollUp", "MouseScrollDown", "MouseScrollLeft", "MouseScrollRight",
    "ScreenBrightnessUp", "ScreenBrightnessDown",
    "ProfileCycleUp", "ProfileCycleDown", "LayerCycleUp", "LayerCycleDown",
    "LedBrightnessUp", "LedBrightnessDown"
  ]);

  const modifiers = [
    { id: "", label: "None" },
    { id: "ControlLeft", label: "Left Ctrl" },
    { id: "ShiftLeft", label: "Left Shift" },
    { id: "AltLeft", label: "Left Alt" },
    { id: "MetaLeft", label: "Left Win" },
    { id: "ControlRight", label: "Right Ctrl" },
    { id: "ShiftRight", label: "Right Shift" },
    { id: "AltRight", label: "Right Alt" },
    { id: "MetaRight", label: "Right Win" }
  ];

  return {
    boards: {
      "100": { id: "100", label: "100% ANSI", widthU: 23.0, heightU: 6.45, keys: keys100 },
      "75": { id: "75", label: "75% ANSI", widthU: 16.5, heightU: 6.45, keys: keys75 },
      "65": { id: "65", label: "65% ANSI", widthU: 16.5, heightU: 5.15, keys: keys65 },
      "100-iso": { id: "100-iso", label: "100% ISO", widthU: 23.0, heightU: 6.45, keys: keys100Iso },
      "75-iso": { id: "75-iso", label: "75% ISO", widthU: 16.5, heightU: 6.45, keys: keys75Iso },
      "65-iso": { id: "65-iso", label: "65% ISO", widthU: 16.5, heightU: 5.15, keys: keys65Iso }
    },
    assignableKeys,
    nonModifiableOutputKeys,
    modifiers
  };
})();
