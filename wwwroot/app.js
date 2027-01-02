(() => {
  const LAYOUTS = window.GMMK3_LAYOUTS;
  const MULTICOLOR_ONLY_EFFECTS = new Set(["GloriousMode", "AcidMode", "Rainbow", "HeartbeatSensor"]);
  const REACTIVE_EFFECTS = new Set(["RippleGraff", "PassWithoutTrace", "FastRunWithoutTrace", "Kamehemeha"]);
  const DEMO_PULSE_KEYS = ["KeyG", "KeyD", "KeyJ", "KeyW", "KeyK", "Space", "KeyF", "KeyL", "KeyR", "KeyH"];

  const ACTUATION_PRESETS = {
    balanced: {
      label: "Balanced",
      deadzoneMm: 3.7,
      global: { pressMm: 2.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
      perKey: [
        { key: "KeyW", pressMm: 0.7, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.3 },
        { key: "KeyA", pressMm: 0.7, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.3 },
        { key: "KeyS", pressMm: 0.7, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.3 },
        { key: "KeyD", pressMm: 0.7, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.3 },
        { key: "KeyQ", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyE", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyR", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyF", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyG", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "ShiftLeft", pressMm: 0.7, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "Space", pressMm: 0.7, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 }
      ]
    },
    fps: {
      label: "FPS Competitive",
      deadzoneMm: 3.8,
      global: { pressMm: 2.2, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
      perKey: [
        { key: "KeyW", pressMm: 0.4, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.2 },
        { key: "KeyA", pressMm: 0.4, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.2 },
        { key: "KeyS", pressMm: 0.4, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.2 },
        { key: "KeyD", pressMm: 0.4, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.2 },
        { key: "ShiftLeft", pressMm: 0.6, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "ControlLeft", pressMm: 0.6, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "Space", pressMm: 0.6, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyQ", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyE", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyR", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyF", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "KeyG", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "Digit1", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "Digit2", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "Digit3", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
        { key: "Digit4", pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 }
      ]
    },
    moba: {
      label: "MOBA / ARPG",
      deadzoneMm: 3.7,
      global: { pressMm: 2.2, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
      perKey: [
        ...["KeyQ", "KeyW", "KeyE", "KeyR", "KeyD", "KeyF"].map(key => ({ key, pressMm: 0.6, rapidTrigger: true, rtPressMm: 0.2, rtReleaseMm: 0.3 })),
        ...["Digit1", "Digit2", "Digit3", "Digit4", "Digit5"].map(key => ({ key, pressMm: 1.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 })),
        { key: "Space", pressMm: 0.8, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 }
      ]
    },
    typing: {
      label: "Safe Typing",
      deadzoneMm: 3.7,
      global: { pressMm: 2.4, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 },
      perKey: []
    },
    hair: {
      label: "Hair-Trigger",
      deadzoneMm: 3.9,
      global: { pressMm: 1.6, rapidTrigger: false, rtPressMm: 0.1, rtReleaseMm: 0.2 },
      perKey: ["KeyW", "KeyA", "KeyS", "KeyD"].map(key => ({ key, pressMm: 0.1, rapidTrigger: true, rtPressMm: 0.1, rtReleaseMm: 0.1 }))
    }
  };

  const LIGHTING_PRESETS = {
    studio: {
      label: "White + Red WASD",
      base: { effect: "NormallyOn", multicolor: false, color: "#E6EDF7", brightness: 75, speed: 50 },
      perKey: { brightness: 100, keys: ["KeyW", "KeyA", "KeyS", "KeyD"].map(key => ({ key, color: "#FF3B30", breathing: false })) }
    },
    stealth: {
      label: "Stealth + Amber",
      base: { effect: "LEDOFF", multicolor: false, color: "#000000", brightness: 0, speed: 50 },
      perKey: { brightness: 70, keys: ["KeyW", "KeyA", "KeyS", "KeyD"].map(key => ({ key, color: "#F59E0B", breathing: false })) }
    },
    cyber: {
      label: "Cyber Cyan",
      base: { effect: "NormallyOn", multicolor: false, color: "#BF5AF2", brightness: 75, speed: 50 },
      perKey: {
        brightness: 100,
        keys: [
          ...["KeyW", "KeyA", "KeyS", "KeyD"].map(key => ({ key, color: "#FF2D55", breathing: false })),
          ...["Escape", "Tab", "CapsLock", "ShiftLeft", "ControlLeft", "Space", "Enter", "Backspace"].map(key => ({ key, color: "#00D4FF", breathing: false }))
        ]
      }
    },
    rainbow: {
      label: "Rainbow Wave",
      base: { effect: "GloriousMode", multicolor: true, color: "#FF0000", brightness: 80, speed: 50 },
      perKey: { brightness: 100, keys: [] }
    },
    off: {
      label: "All Off",
      base: { effect: "LEDOFF", multicolor: false, color: "#000000", brightness: 0, speed: 50 },
      perKey: { brightness: 100, keys: [] }
    }
  };

  const QUICK_GROUPS = [
    { id: "WASD", label: "WASD" },
    { id: "QERFG", label: "QERFG" },
    { id: "Modifiers", label: "Mods" },
    { id: "Arrows", label: "Arrows" },
    { id: "FKeys", label: "F-Row" },
    { id: "Numbers", label: "1-0" },
    { id: "Numpad", label: "Numpad" },
    { id: "All", label: "All" }
  ];

  const state = {
    data: null,
    status: null,
    lastPollStats: null,
    layoutId: "100",
    activeTab: "actuation",
    selectedKeys: new Set(),
    showKeyValues: true,
    livePreview: true,
    brushMode: "paint",
    brushColor: "#FF3B30",
    brushBreathing: false,
    isDraggingPaint: false,
    kbSelectedKey: null,
    pendingClearedKeys: new Set(),
    busy: false,
    dirty: { actuation: new Set(), lighting: new Set(), keybindings: new Set() }
  };

  const history = {
    undo: [],
    redo: [],
    gestureActive: false,
    max: 40
  };

  const keyTest = {
    active: false,
    down: new Set(),
    tested: new Set(),
    counts: new Map(),
    chatter: new Map(),
    lastUpTs: new Map(),
    totalPresses: 0,
    lastKey: "--",
    lastChatterMsg: ""
  };

  const cal = {
    stage: "idle",
    marked: new Set(),
    isDraggingMark: false,
    restTimerId: 0
  };

  const macroUi = {
    selectedSlot: null,
    recording: false,
    lastTs: 0,
    didPushHistory: false,
    mouseDownButtons: new Set()
  };

  const KNOB_PRESETS = {
    volume: { label: "Volume", cw: ["MediaVolumeUp", "", ""], ccw: ["MediaVolumeDown", "", ""], click: ["MediaMute", "", ""] },
    led: { label: "LED Brightness", cw: ["LedBrightnessUp", "", ""], ccw: ["LedBrightnessDown", "", ""] },
    scrollV: { label: "Scroll Vertical", cw: ["MouseScrollDown", "", ""], ccw: ["MouseScrollUp", "", ""] },
    scrollH: { label: "Scroll Horizontal", cw: ["MouseScrollRight", "", ""], ccw: ["MouseScrollLeft", "", ""] },
    zoom: { label: "Zoom", cw: ["Equal", "ControlLeft", ""], ccw: ["Minus", "ControlLeft", ""] },
    video: { label: "Video Scrub", cw: ["ArrowRight", "ControlLeft", ""], ccw: ["ArrowLeft", "ControlLeft", ""] },
    apps: { label: "Switch Apps", cw: ["Escape", "AltLeft", ""], ccw: ["Escape", "AltLeft", "ShiftLeft"] },
    screen: { label: "Display Brightness", cw: ["ScreenBrightnessUp", "", ""], ccw: ["ScreenBrightnessDown", "", ""] },
    profile: { label: "Profile Cycle", cw: ["ProfileCycleUp", "", ""], ccw: ["ProfileCycleDown", "", ""] },
    layer: { label: "Layer Cycle", cw: ["LayerCycleUp", "", ""], ccw: ["LayerCycleDown", "", ""] },
    off: { label: "Disabled", cw: ["None", "", ""], ccw: ["None", "", ""], click: ["None", "", ""] }
  };

  const SHORT_KEY_TAGS = {
    None: "OFF",
    MediaPlayPause: "PLAY",
    MediaStop: "STOP",
    MediaTrackNext: "NEXT",
    MediaTrackPrevious: "PREV",
    MediaVolumeUp: "VOL+",
    MediaVolumeDown: "VOL-",
    MediaMute: "MUTE",
    MediaPlayer: "MED",
    MouseLeft: "M1",
    MouseRight: "M2",
    MouseMiddle: "M3",
    MouseForward: "M5",
    MouseBack: "M4",
    MouseScrollUp: "SCR+",
    MouseScrollDown: "SCR-",
    MouseScrollLeft: "SCRL",
    MouseScrollRight: "SCRR",
    ScreenBrightnessUp: "BRI+",
    ScreenBrightnessDown: "BRI-",
    ProfileCycleUp: "P+",
    ProfileCycleDown: "P-",
    LayerCycleUp: "L+",
    LayerCycleDown: "L-",
    LedBrightnessUp: "LED+",
    LedBrightnessDown: "LED-",
    Fn: "FN",
    ShortcutEmail: "MAIL",
    ShortcutCalculator: "CALC",
    ShortcutExplorer: "FILE",
    BrowserHome: "HOME",
    BrowserBack: "BACK",
    BrowserForward: "FWD",
    BrowserRefresh: "REFR",
    BrowserStop: "BSTOP",
    BrowserSearch: "SRCH"
  };

  function shortKeyTag(id) {
    if (Object.prototype.hasOwnProperty.call(SHORT_KEY_TAGS, id)) return SHORT_KEY_TAGS[id];
    return String(id || "").replace("Key", "").replace("Digit", "").replace("Arrow", "");
  }

  const fx = {
    rafId: 0,
    lastTs: 0,
    lastRenderTs: 0,
    phase: 0,
    breathPhase: 0,
    pulses: [],
    lastUserPulseTs: 0,
    lastDemoPulseTs: 0,
    demoSeq: 0,
    keys: [],
    badge: null,
    keyMap: new Map()
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeHex(hex, fallback = "#FFFFFF") {
    return /^#[0-9A-Fa-f]{6}$/.test(hex || "") ? hex : fallback;
  }

  function wrap01(v) {
    return ((v % 1) + 1) % 1;
  }

  function keySeed(id) {
    let h = 2166136261;
    for (let i = 0; i < id.length; i++) {
      h ^= id.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 10000) / 10000;
  }

  function hexToRgb(hex, fallback = "#FFFFFF") {
    const h = safeHex(hex, fallback);
    return [
      parseInt(h.slice(1, 3), 16),
      parseInt(h.slice(3, 5), 16),
      parseInt(h.slice(5, 7), 16)
    ];
  }

  function hslToRgb(h, s, l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const hp = wrap01(h) * 6;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r = 0, g = 0, b = 0;
    if (hp < 1) { r = c; g = x; }
    else if (hp < 2) { r = x; g = c; }
    else if (hp < 3) { g = c; b = x; }
    else if (hp < 4) { g = x; b = c; }
    else if (hp < 5) { r = x; b = c; }
    else { r = c; b = x; }
    const m = l - c * 0.5;
    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255)
    ];
  }

  function mixStripColor(rgb, intensity) {
    const a = Math.max(0, Math.min(1, intensity));
    const r = Math.round(35 + (rgb[0] - 35) * a);
    const g = Math.round(42 + (rgb[1] - 42) * a);
    const b = Math.round(58 + (rgb[2] - 58) * a);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function paintKeyGlow(el, rgb, intensity, isOverride) {
    if (intensity <= 0.015) {
      if (isOverride) {
        el.style.borderColor = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.38)`;
        el.style.background = "";
        el.style.boxShadow = "";
      } else {
        el.style.borderColor = "";
        el.style.background = "";
        el.style.boxShadow = "";
      }
      return;
    }
    const v = Math.pow(Math.min(1, intensity), 0.85);
    const [r, g, b] = rgb;
    const borderA = isOverride ? (0.48 + 0.52 * v) : (0.28 + 0.72 * v);
    const bgA = isOverride ? (0.12 + 0.30 * v) : (0.06 + 0.26 * v);
    const inBlur = Math.round(7 + 9 * v);
    const inA = (isOverride ? 0.18 : 0.12) + 0.40 * v;
    const outBlur = Math.round(3 + 8 * v);
    const outA = 0.06 + 0.22 * v;
    el.style.borderColor = `rgba(${r}, ${g}, ${b}, ${borderA.toFixed(3)})`;
    el.style.background = `rgba(${r}, ${g}, ${b}, ${bgA.toFixed(3)})`;
    el.style.boxShadow = `inset 0 0 ${inBlur}px rgba(${r}, ${g}, ${b}, ${inA.toFixed(3)}), 0 0 ${outBlur}px rgba(${r}, ${g}, ${b}, ${outA.toFixed(3)})`;
  }

  function sampleBaseEffect(effect, nx, ny, cx, cy, col, row, seed, board, phase, isMulti, baseRgb, pulses) {
    if (effect === "LEDOFF") return [0, 0, 0, 0];
    if (effect === "NormallyOn") return [baseRgb[0], baseRgb[1], baseRgb[2], 1];

    const pick = (hue) => (isMulti ? hslToRgb(hue, 1, 0.54) : baseRgb);

    if (effect === "GloriousMode") {
      const rgb = hslToRgb(nx * 0.85 + ny * 0.25 - phase * 0.48, 1, 0.54);
      return [rgb[0], rgb[1], rgb[2], 1];
    }
    if (effect === "Rainbow") {
      const rgb = hslToRgb(phase * 0.24 - nx * 0.22, 1, 0.54);
      return [rgb[0], rgb[1], rgb[2], 1];
    }
    if (effect === "AcidMode") {
      const dx = cx - board.widthU * 0.5;
      const dy = (cy - board.heightU * 0.5) * 1.4;
      const d = Math.hypot(dx, dy);
      const plasma = Math.sin(nx * 5.2 + phase * 1.5) + Math.cos(ny * 4.5 - phase * 1.2) + Math.sin(d * 0.55 - phase * 1.8);
      const rgb = hslToRgb(plasma * 0.22 + phase * 0.16, 1, 0.54);
      const inten = 0.65 + 0.35 * (0.5 + 0.5 * Math.sin(d * 0.45 - phase * 2.0));
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "Wave1") {
      const w = 0.5 + 0.5 * Math.sin(nx * Math.PI * 2.2 - phase * 2.8);
      const inten = isMulti ? (0.45 + 0.55 * w) : (0.10 + 0.90 * w * w);
      const rgb = pick(nx * 0.9 - phase * 0.42);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "Wave2") {
      const w = 0.5 + 0.5 * Math.sin(ny * Math.PI * 2.0 + nx * 1.4 - phase * 2.6);
      const inten = isMulti ? (0.45 + 0.55 * w) : (0.10 + 0.90 * w * w);
      const rgb = pick(ny * 0.85 + nx * 0.2 - phase * 0.4);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "SpiralingWave") {
      const dx = cx - board.widthU * 0.5;
      const dy = (cy - board.heightU * 0.5) * 1.6;
      const ang = Math.atan2(dy, dx);
      const dist = Math.hypot(dx, dy);
      const sp = ang / (Math.PI * 2) + dist * 0.032 - phase * 0.45;
      const w = 0.5 + 0.5 * Math.sin(sp * Math.PI * 4);
      const inten = isMulti ? (0.55 + 0.45 * w) : (0.08 + 0.92 * w * w);
      const rgb = pick(sp);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "Breathing") {
      const t = phase * 1.65;
      const cycle = Math.floor(t / (Math.PI * 2));
      const raw = 0.5 - 0.5 * Math.cos(t);
      const inten = Math.pow(raw, 1.35);
      const rgb = pick(cycle * 0.1618);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "HeartbeatSensor") {
      const t = wrap01(phase * 0.48 - Math.abs(nx - 0.5) * 0.35);
      const b1 = Math.exp(-Math.pow((t - 0.16) / 0.055, 2));
      const b2 = 0.78 * Math.exp(-Math.pow((t - 0.31) / 0.065, 2));
      const inten = Math.min(1, 0.10 + Math.max(b1, b2));
      const rgb = hslToRgb(0.96 - Math.abs(nx - 0.5) * 0.5 + phase * 0.08, 0.95, 0.52);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "DigitalTimes") {
      const rate = 0.45 + (seed % 0.35);
      const cyc = phase * rate + seed * 11.7;
      const frac = wrap01(cyc);
      const epoch = Math.floor(cyc);
      const active = wrap01(Math.sin(epoch * 12.9898 + seed * 78.233) * 43758.5453);
      const inten = active < 0.44 ? Math.pow(Math.max(0, 1 - frac * 1.65), 1.8) : 0;
      const rgb = pick(seed + epoch * 0.19);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "Matrix2") {
      const colSeed = wrap01(Math.sin(col * 17.31 + 1.9) * 43758.5453);
      const colSpd = 2.6 + colSeed * 2.2;
      const span = board.heightU + 4.5;
      const head = ((phase * colSpd + colSeed * 19.3) % span) - 1.0;
      const behind = head - cy;
      let inten = 0;
      if (behind >= -0.35 && behind < 3.6) {
        inten = Math.max(0, 1 - Math.abs(behind) / (behind < 0 ? 0.5 : 3.6));
        inten = Math.pow(inten, 1.3);
      }
      const rgb = pick(col * 0.045 + phase * 0.12);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "Matrix3") {
      const c1 = wrap01(Math.sin(col * 23.7 + 0.5) * 29311.1);
      const span = board.heightU + 3.2;
      const d1 = ((phase * (3.1 + c1 * 1.8) + c1 * 13.7) % span) - 0.6 - cy;
      const d2 = ((phase * (2.4 + (1 - c1) * 1.6) + c1 * 7.1 + span * 0.5) % span) - 0.6 - cy;
      const tail = (d) => (d >= -0.3 && d < 2.6 ? Math.pow(Math.max(0, 1 - Math.abs(d) / (d < 0 ? 0.45 : 2.6)), 1.25) : 0);
      const inten = Math.max(tail(d1), tail(d2));
      const rgb = pick(nx * 0.7 - ny * 0.3 + phase * 0.2);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "Pingpong") {
      const p = Math.abs(wrap01(phase * 0.38) * 2 - 1) * board.widthU;
      const inten = Math.exp(-Math.pow((cx - p) / 2.2, 2));
      const rgb = pick(p / board.widthU + phase * 0.15);
      return [rgb[0], rgb[1], rgb[2], inten];
    }
    if (effect === "Surmount") {
      const edgeDist = Math.abs(nx - 0.5) * 2;
      const front = 1 - wrap01(phase * 0.55);
      const diff = edgeDist - front;
      const wave = Math.exp(-Math.pow(diff / 0.16, 2));
      const trail = (diff > 0 && diff < 0.38) ? (1 - diff / 0.38) * 0.45 : 0;
      const inten = Math.min(1, Math.max(wave, trail));
      const rgb = pick(edgeDist * 0.55 - phase * 0.3);
      return [rgb[0], rgb[1], rgb[2], inten];
    }

    if (REACTIVE_EFFECTS.has(effect)) {
      let ar = 0, ag = 0, ab = 0, sumI = 0;
      for (const p of pulses) {
        const age = phase - p.phase;
        if (age < 0 || age > 3.2) continue;
        let c = 0;
        let hueShift = 0;
        if (effect === "RippleGraff") {
          const radius = age * 9.5;
          const d = Math.hypot(cx - p.x, (cy - p.y) * 1.15);
          const ring = Math.exp(-Math.pow((d - radius) / 1.15, 2));
          const fade = Math.max(0, 1 - age / 2.6);
          c = ring * fade;
          hueShift = d * 0.04;
        } else if (effect === "PassWithoutTrace") {
          const d = Math.hypot(cx - p.x, cy - p.y);
          const hit = d < 0.45 ? 1.0 : (d < 1.15 ? 0.25 * (1 - d / 1.15) : 0);
          const fade = Math.max(0, 1 - age / 1.75);
          c = hit * fade * fade;
        } else if (effect === "FastRunWithoutTrace") {
          if (Math.abs(cy - p.y) < 0.65) {
            const dx = Math.abs(cx - p.x);
            const front = age * 14.0;
            const behind = front - dx;
            const streak = (behind >= -0.6 && behind < 4.5) ? Math.max(0, 1 - Math.abs(behind) / (behind < 0 ? 0.7 : 4.5)) : 0;
            const fade = Math.max(0, 1 - age / 2.2);
            c = streak * fade;
            hueShift = dx * 0.035;
          }
        } else if (effect === "Kamehemeha") {
          const onRow = Math.abs(cy - p.y) < 0.65;
          const onCol = Math.abs(cx - p.x) < 0.75;
          if (onRow || onCol) {
            const dist = onRow && onCol ? 0 : (onRow ? Math.abs(cx - p.x) : Math.abs(cy - p.y) * 1.4);
            const front = age * 16.0;
            const core = dist < 0.6 ? Math.max(0, 1 - age / 1.1) : 0;
            const beam = dist <= front + 0.8 ? Math.exp(-Math.max(0, front - dist) * 0.22) * Math.max(0, 1 - age / 1.8) : 0;
            c = Math.min(1, Math.max(core, beam));
            hueShift = dist * 0.03;
          }
        }
        if (c > 0.01) {
          const prgb = pick(p.hue + hueShift);
          ar += prgb[0] * c;
          ag += prgb[1] * c;
          ab += prgb[2] * c;
          sumI += c;
        }
      }
      if (sumI <= 0.01) return [0, 0, 0, 0];
      return [Math.round(ar / sumI), Math.round(ag / sumI), Math.round(ab / sumI), Math.min(1, sumI)];
    }

    return [baseRgb[0], baseRgb[1], baseRgb[2], 1];
  }

  function pushReactivePulse(keyItem, now, isUser) {
    if (!keyItem) return;
    fx.pulses.push({
      x: keyItem.cx,
      y: keyItem.cy,
      phase: fx.phase,
      hue: wrap01(isUser ? (fx.phase * 0.25 + keyItem.nx * 0.5) : (fx.demoSeq * 0.19))
    });
    if (fx.pulses.length > 16) fx.pulses.shift();
    if (isUser) fx.lastUserPulseTs = now;
    else fx.lastDemoPulseTs = now;
  }

  function spawnDemoPulse(now, centerFirst) {
    if (!fx.keys.length) return;
    let target = null;
    if (centerFirst) {
      target = fx.keyMap.get("KeyG") || fx.keyMap.get("KeyH") || fx.keys[Math.floor(fx.keys.length / 2)];
    } else {
      for (let i = 0; i < DEMO_PULSE_KEYS.length; i++) {
        const id = DEMO_PULSE_KEYS[(fx.demoSeq + i) % DEMO_PULSE_KEYS.length];
        const hit = fx.keyMap.get(id);
        if (hit) {
          target = hit;
          break;
        }
      }
      if (!target) target = fx.keys[fx.demoSeq % fx.keys.length];
    }
    fx.demoSeq++;
    pushReactivePulse(target, now, false);
  }

  function needsLightingAnimation() {
    if (state.activeTab !== "lighting" || !state.data || !state.livePreview || document.hidden) return false;
    const prof = curProfile();
    const b = prof.baseLighting;
    const hasAnimatedBase = b.effect !== "LEDOFF" && b.effect !== "NormallyOn" && b.brightness > 0;
    const hasBreathingPerKey = (prof.perKeyLighting.brightness ?? 100) > 0
      && prof.perKeyLighting.keys.some(k => k.breathing);
    return hasAnimatedBase || hasBreathingPerKey;
  }

  function stopLightingPreview() {
    if (fx.rafId) {
      cancelAnimationFrame(fx.rafId);
      fx.rafId = 0;
    }
    fx.lastTs = 0;
    const frame = $(".keyboard-frame");
    if (frame) frame.classList.remove("fx-animating");
  }

  function renderLightingFrame(now) {
    if (state.activeTab !== "lighting" || !state.data) return;
    const prof = curProfile();
    const board = curBoard();
    const b = prof.baseLighting;
    const baseIsOn = b.effect !== "LEDOFF";
    const baseBright = Math.max(0, Math.min(1, (b.brightness ?? 0) / 100));
    const isMulti = baseIsOn && (MULTICOLOR_ONLY_EFFECTS.has(b.effect) || (b.effect !== "NormallyOn" && b.multicolor));
    const baseRgb = hexToRgb(b.color, "#FFFFFF");
    const pkBright = Math.max(0, Math.min(1, (prof.perKeyLighting.brightness ?? 100) / 100));
    const perKeyLedMap = new Map(prof.perKeyLighting.keys.map(k => [k.key, k]));
    const breathMul = 0.16 + 0.84 * Math.pow(0.5 - 0.5 * Math.cos(fx.breathPhase), 1.3);
    const live = state.livePreview;

    if (live && REACTIVE_EFFECTS.has(b.effect) && baseBright > 0) {
      const spd = 0.25 + ((b.speed ?? 50) / 100) * 1.95;
      const demoGap = Math.max(480, 1250 / spd);
      if (now - fx.lastUserPulseTs > 2500 && (fx.pulses.length === 0 || now - fx.lastDemoPulseTs >= demoGap)) {
        spawnDemoPulse(now, fx.pulses.length === 0);
      }
      fx.pulses = fx.pulses.filter(p => fx.phase - p.phase <= 3.5);
    }

    const stripSpecs = [
      { sel: "#sideStripLeft", cx: 0, nx: 0, col: 0 },
      { sel: "#sideStripRight", cx: board.widthU, nx: 1, col: Math.floor(board.widthU) }
    ];
    for (const sp of stripSpecs) {
      const strip = $(sp.sel);
      if (!strip) continue;
      if (!baseIsOn || baseBright <= 0) {
        strip.style.background = "";
        strip.style.boxShadow = "";
      } else if (!live) {
        if (isMulti) {
          strip.style.background = "linear-gradient(180deg, #ff3b30, #ffd60a, #30d158, #0a84ff, #bf5af2)";
          strip.style.boxShadow = `0 0 ${Math.round(10 * baseBright)}px rgba(10, 132, 255, ${(0.55 * baseBright).toFixed(3)})`;
        } else {
          strip.style.background = mixStripColor(baseRgb, baseBright);
          strip.style.boxShadow = `0 0 ${Math.round(10 * baseBright)}px rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, ${(0.65 * baseBright).toFixed(3)})`;
        }
      } else {
        const yFracs = [0.12, 0.5, 0.88];
        const stops = yFracs.map(yf => {
          const cy = yf * board.heightU;
          const s = sampleBaseEffect(b.effect, sp.nx, yf, sp.cx, cy, sp.col, Math.round(cy), sp.nx * 0.5 + yf * 0.3, board, fx.phase, isMulti, baseRgb, fx.pulses);
          return { rgb: [s[0], s[1], s[2]], i: s[3] * baseBright };
        });
        strip.style.background = `linear-gradient(180deg, ${mixStripColor(stops[0].rgb, stops[0].i)}, ${mixStripColor(stops[1].rgb, stops[1].i)}, ${mixStripColor(stops[2].rgb, stops[2].i)})`;
        const mid = stops[1];
        strip.style.boxShadow = mid.i > 0.02
          ? `0 0 ${Math.round(12 * mid.i)}px rgba(${mid.rgb[0]}, ${mid.rgb[1]}, ${mid.rgb[2]}, ${(0.72 * mid.i).toFixed(3)})`
          : "";
      }
    }

    if (fx.badge) {
      const badgeLed = perKeyLedMap.get("Badge");
      const bar = fx.badge.bar;
      if (badgeLed) {
        const rgb = hexToRgb(badgeLed.color, "#FF3B30");
        const bi = pkBright * (live && badgeLed.breathing ? breathMul : 1);
        fx.badge.el.style.borderColor = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.38 + 0.62 * bi).toFixed(3)})`;
        if (bar) {
          bar.style.background = mixStripColor(rgb, bi);
          bar.style.boxShadow = bi > 0.02
            ? `0 0 ${Math.round(9 * bi)}px rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.82 * bi).toFixed(3)})`
            : "";
        }
      } else {
        fx.badge.el.style.borderColor = "";
        if (bar) {
          if (!baseIsOn || baseBright <= 0) {
            bar.style.background = "";
            bar.style.boxShadow = "";
          } else if (!live) {
            if (isMulti) {
              bar.style.background = "linear-gradient(90deg, #ff3b30, #ffd60a, #30d158, #0a84ff, #bf5af2)";
              bar.style.boxShadow = `0 0 ${Math.round(8 * baseBright)}px rgba(10, 132, 255, ${(0.6 * baseBright).toFixed(3)})`;
            } else {
              bar.style.background = mixStripColor(baseRgb, baseBright);
              bar.style.boxShadow = `0 0 ${Math.round(8 * baseBright)}px rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, ${(0.75 * baseBright).toFixed(3)})`;
            }
          } else {
            const s = sampleBaseEffect(b.effect, fx.badge.nx, fx.badge.ny, fx.badge.cx, fx.badge.cy, fx.badge.col, fx.badge.row, fx.badge.seed, board, fx.phase, isMulti, baseRgb, fx.pulses);
            const bi = s[3] * baseBright;
            bar.style.background = mixStripColor([s[0], s[1], s[2]], bi);
            bar.style.boxShadow = bi > 0.02
              ? `0 0 ${Math.round(9 * bi)}px rgba(${s[0]}, ${s[1]}, ${s[2]}, ${(0.82 * bi).toFixed(3)})`
              : "";
          }
        }
      }
    }

    for (const item of fx.keys) {
      const led = perKeyLedMap.get(item.id);
      if (led) {
        const rgb = hexToRgb(led.color, "#FF3B30");
        const ki = pkBright * (live && led.breathing ? breathMul : 1);
        paintKeyGlow(item.el, rgb, ki, true);
      } else if (!baseIsOn || baseBright <= 0) {
        paintKeyGlow(item.el, [0, 0, 0], 0, false);
      } else if (!live) {
        if (b.effect === "NormallyOn") {
          paintKeyGlow(item.el, baseRgb, baseBright * 0.72, false);
        } else {
          paintKeyGlow(item.el, [0, 0, 0], 0, false);
        }
      } else {
        const s = sampleBaseEffect(b.effect, item.nx, item.ny, item.cx, item.cy, item.col, item.row, item.seed, board, fx.phase, isMulti, baseRgb, fx.pulses);
        paintKeyGlow(item.el, [s[0], s[1], s[2]], s[3] * baseBright, false);
      }
    }
  }

  function lightingTick(now) {
    if (!needsLightingAnimation()) {
      stopLightingPreview();
      if (state.activeTab === "lighting" && state.data) renderLightingFrame(now);
      return;
    }
    if (fx.lastTs) {
      const dt = Math.min(0.1, (now - fx.lastTs) / 1000);
      const spd = 0.25 + ((curProfile().baseLighting.speed ?? 50) / 100) * 1.95;
      fx.phase += dt * spd;
      fx.breathPhase += dt * 2.2;
    }
    fx.lastTs = now;
    if (now - fx.lastRenderTs >= 32) {
      fx.lastRenderTs = now;
      renderLightingFrame(now);
    }
    fx.rafId = requestAnimationFrame(lightingTick);
  }

  function syncLightingPreviewLoop() {
    const animate = needsLightingAnimation();
    const frame = $(".keyboard-frame");
    if (animate) {
      if (frame) frame.classList.add("fx-animating");
      if (!fx.rafId) {
        fx.lastTs = 0;
        fx.lastRenderTs = 0;
        fx.rafId = requestAnimationFrame(lightingTick);
      }
    } else {
      stopLightingPreview();
    }
  }

  function dirtySlotKey(section) {
    if (!state.data) return "0:0";
    const p = state.data.activeProfileIndex;
    if (section === "lighting") return String(p);
    return `${p}:${curProfile().activeLayerIndex}`;
  }

  function refreshDirtyButtons() {
    const dAct = state.dirty.actuation.has(dirtySlotKey("actuation"));
    const dLight = state.dirty.lighting.has(dirtySlotKey("lighting"));
    const dKb = state.dirty.keybindings.has(dirtySlotKey("keybindings"));
    $("#btnFlashActuation").classList.toggle("btn-dirty", dAct);
    $("#btnFlashAllLight").classList.toggle("btn-dirty", dLight);
    $("#btnFlashKeybindings").classList.toggle("btn-dirty", dKb);
    const dirtyCount = (dAct ? 1 : 0) + (dLight ? 1 : 0) + (dKb ? 1 : 0);
    const btnAll = $("#btnSaveAllDirty");
    if (btnAll) {
      btnAll.hidden = dirtyCount === 0;
      btnAll.textContent = dirtyCount > 1 ? `Save All (${dirtyCount})` : "Save All";
    }
  }

  function markDirty(section, isDirty = true) {
    const key = dirtySlotKey(section);
    if (isDirty) state.dirty[section].add(key);
    else state.dirty[section].delete(key);
    refreshDirtyButtons();
  }

  function takeSnapshot() {
    return {
      data: structuredClone(state.data),
      dirty: {
        actuation: [...state.dirty.actuation],
        lighting: [...state.dirty.lighting],
        keybindings: [...state.dirty.keybindings]
      },
      pendingClearedKeys: [...state.pendingClearedKeys]
    };
  }

  function pushSnapshot(snap) {
    if (!snap) return;
    history.undo.push(snap);
    if (history.undo.length > history.max) history.undo.shift();
    history.redo.length = 0;
    updateUndoRedoButtons();
  }

  function pushHistory() {
    if (!state.data) return;
    pushSnapshot(takeSnapshot());
  }

  function beginGestureHistory() {
    if (!history.gestureActive) {
      pushHistory();
      history.gestureActive = true;
    }
  }

  function endGestureHistory() {
    history.gestureActive = false;
  }

  function updateUndoRedoButtons() {
    const u = $("#btnUndo");
    const r = $("#btnRedo");
    if (u) u.disabled = state.busy || history.undo.length === 0;
    if (r) r.disabled = state.busy || history.redo.length === 0;
  }

  function restoreSnapshot(snap) {
    stopMacroRecording();
    state.data = structuredClone(snap.data);
    state.dirty.actuation = new Set(snap.dirty.actuation);
    state.dirty.lighting = new Set(snap.dirty.lighting);
    state.dirty.keybindings = new Set(snap.dirty.keybindings);
    state.pendingClearedKeys = new Set(snap.pendingClearedKeys || []);
    saveLocalOnly().catch(() => {});
    renderAll();
    updateUndoRedoButtons();
  }

  function applyUndo() {
    if (state.busy || !state.data || history.undo.length === 0) return;
    history.redo.push(takeSnapshot());
    const snap = history.undo.pop();
    restoreSnapshot(snap);
    toast("Undone.");
  }

  function applyRedo() {
    if (state.busy || !state.data || history.redo.length === 0) return;
    history.undo.push(takeSnapshot());
    const snap = history.redo.pop();
    restoreSnapshot(snap);
    toast("Redone.");
  }

  function openModal(sectionId, title) {
    if (keyTest.active) {
      keyTest.active = false;
      keyTest.down.clear();
      const tgl = $("#toggleKeyTest");
      if (tgl) tgl.checked = false;
      if (state.activeTab === "performance") renderKeyboard();
    }
    $("#modalTitle").textContent = title;
    ["modalSectionProbe", "modalSectionUdev", "modalSectionCopy"].forEach(id => {
      $(`#${id}`).hidden = id !== sectionId;
    });
    $("#modalBackdrop").hidden = false;
  }

  function closeModal() {
    $("#modalBackdrop").hidden = true;
  }

  async function copyText(str, okMsg) {
    try {
      await navigator.clipboard.writeText(str);
      toast(okMsg || "Copied to clipboard.", "ok");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        toast(okMsg || "Copied to clipboard.", "ok");
      } catch {
        toast("Copy failed. Select the text manually.", "err");
      }
      ta.remove();
    }
  }

  function resetKeyTest() {
    keyTest.down.clear();
    keyTest.tested.clear();
    keyTest.counts.clear();
    keyTest.chatter.clear();
    keyTest.lastUpTs.clear();
    keyTest.totalPresses = 0;
    keyTest.lastKey = "--";
    keyTest.lastChatterMsg = "";
    renderKeyTestStats();
    if (state.activeTab === "performance") renderKeyboard();
  }

  function renderKeyTestStats() {
    const boardKeys = curBoard().keys.filter(k => !k.decor && k.id !== "Fn");
    const totalKeys = boardKeys.length;
    const testedEl = $("#ktTested");
    if (!testedEl) return;
    let testedCount = 0;
    const missing = [];
    for (const k of boardKeys) {
      if (keyTest.tested.has(k.id)) testedCount++;
      else missing.push(k.label);
    }
    testedEl.textContent = `${testedCount} / ${totalKeys}`;
    $("#ktPresses").textContent = String(keyTest.totalPresses);
    $("#ktLastKey").textContent = keyTest.lastKey;
    const chatterCount = keyTest.chatter.size;
    $("#ktChatter").textContent = String(chatterCount);
    $("#ktChatterBox").classList.toggle("danger", chatterCount > 0);

    const remEl = $("#ktRemaining");
    if (remEl) {
      if (testedCount > 0 && missing.length > 0 && missing.length <= 14) {
        remEl.hidden = false;
        remEl.textContent = `Missing (${missing.length}): ${missing.join(", ")}`;
      } else if (totalKeys > 0 && missing.length === 0) {
        remEl.hidden = false;
        remEl.textContent = `All ${totalKeys} keys verified!`;
      } else {
        remEl.hidden = true;
      }
    }

    const alertEl = $("#ktAlert");
    alertEl.hidden = !keyTest.lastChatterMsg;
    alertEl.textContent = keyTest.lastChatterMsg;
  }

  function updateKeyTestVisual(code) {
    const el = $(`.keycap[data-key="${code}"]`);
    if (!el) return;
    const cnt = keyTest.counts.get(code) || 0;
    const isDown = keyTest.down.has(code);
    const hasChatter = keyTest.chatter.has(code);
    el.classList.toggle("cal-down", isDown);
    el.classList.toggle("cal-pending", keyTest.active && cnt === 0 && !isDown && !hasChatter);
    el.classList.toggle("cal-hit-1", !hasChatter && cnt === 1);
    el.classList.toggle("cal-hit-2", !hasChatter && cnt === 2);
    el.classList.toggle("cal-hit-3", !hasChatter && cnt >= 3);
    el.classList.toggle("kt-chatter", hasChatter);
    const valEl = el.querySelector(".key-val");
    if (valEl) {
      if (hasChatter) {
        valEl.innerHTML = `<span style="color:#fca5a5;font-size:8.5px">${keyTest.chatter.get(code).toFixed(0)}ms</span>`;
      } else if (cnt > 0) {
        valEl.innerHTML = `<span class="mono" style="font-size:8.5px">${cnt}x</span>`;
      } else {
        valEl.innerHTML = "";
      }
    }
    const keyMeta = curBoard().keys.find(k => k.id === code);
    const lbl = keyMeta ? keyMeta.label : code;
    if (hasChatter) {
      el.title = `${lbl}: chatter detected (${keyTest.chatter.get(code).toFixed(1)} ms)`;
    } else if (cnt > 0) {
      el.title = `${lbl}: pressed ${cnt}x`;
    } else {
      el.title = lbl;
    }
  }

  function clearCalTimers() {
    if (cal.restTimerId) {
      clearInterval(cal.restTimerId);
      cal.restTimerId = 0;
    }
  }

  function resetCalHeatmap() {
    cal.marked.clear();
    renderCalibrationStats();
    if (state.activeTab === "performance") renderKeyboard();
  }

  function updateCalVisual(code) {
    const el = $(`.keycap[data-key="${code}"]`);
    if (!el) return;
    const marked = cal.marked.has(code);
    el.classList.toggle("cal-pending", !marked);
    el.classList.toggle("cal-hit-1", marked);
    const valEl = el.querySelector(".key-val");
    if (valEl) {
      valEl.innerHTML = marked ? `<span class="mono" style="font-size:8.5px">OK</span>` : "";
    }
    const keyMeta = curBoard().keys.find(k => k.id === code);
    const lbl = keyMeta ? keyMeta.label : code;
    el.title = marked ? `${lbl}: marked (Ctrl+click to clear)` : `${lbl}: click or drag to mark row progress`;
  }

  function renderCalibrationStats() {
    const cntEl = $("#calScanCount");
    if (!cntEl) return;
    const boardKeys = curBoard().keys.filter(k => !k.decor);
    const total = boardKeys.length;
    let marked = 0;
    for (const k of boardKeys) {
      if (cal.marked.has(k.id)) marked++;
    }
    const pct = total > 0 ? Math.round((marked / total) * 100) : 0;
    $("#calScanFill").style.width = `${pct}%`;
    cntEl.textContent = `Marked: ${marked} / ${total}`;
  }

  function renderCalibrationPanel() {
    const badge = $("#calStepBadge");
    if (!badge) return;
    const connected = Boolean(state.status?.connected);
    const st = cal.stage;

    const labels = { idle: "Ready", rest: "Step 1/2", scan: "Step 2/2", done: "Saved" };
    badge.textContent = labels[st] || "Ready";
    badge.className = `mono badge-pill ${st === "done" ? "ok" : (st === "rest" || st === "scan" ? "warn" : "")}`;

    $$("[data-cal-step]").forEach(el => {
      const s = el.dataset.calStep;
      const isActive = (st === "rest" && s === "rest") || (st === "scan" && s === "scan");
      const isDone = (st === "scan" && s === "rest") || (st === "done");
      el.classList.toggle("active", isActive);
      el.classList.toggle("done", isDone);
    });

    $("#calViewIdle").hidden = st !== "idle";
    $("#calViewRest").hidden = st !== "rest";
    $("#calViewScan").hidden = st !== "scan";
    $("#calViewDone").hidden = st !== "done";

    const btnStart = $("#btnCalStart");
    if (btnStart) btnStart.disabled = state.busy || !connected;
    const tglKt = $("#toggleKeyTest");
    if (tglKt) tglKt.disabled = state.busy || st === "rest" || st === "scan";

    renderCalibrationStats();
  }

  function enterCalScanMode() {
    clearCalTimers();
    if (document.activeElement && document.activeElement.tagName === "BUTTON") {
      document.activeElement.blur();
    }
    if (keyTest.active) {
      keyTest.active = false;
      keyTest.down.clear();
      const tgl = $("#toggleKeyTest");
      if (tgl) tgl.checked = false;
    }
    cal.stage = "scan";
    cal.marked.clear();
    cal.isDraggingMark = false;
    renderCalibrationPanel();
    renderToolbarAndQuickBar();
    renderKeyboard();
  }

  async function startGuidedCalibration() {
    if (!state.status?.connected) {
      toast("Connect keyboard first.", "err");
      return;
    }
    clearCalTimers();
    if (keyTest.active) {
      keyTest.active = false;
      keyTest.down.clear();
      $("#toggleKeyTest").checked = false;
    }
    cal.stage = "rest";
    cal.marked.clear();
    renderCalibrationPanel();
    renderToolbarAndQuickBar();
    renderKeyboard();

    const startTs = performance.now();
    const estMs = 3100;
    $("#calRestFill").style.width = "4%";
    $("#calRestStatus").textContent = "3.0s";
    cal.restTimerId = setInterval(() => {
      const elapsed = performance.now() - startTs;
      const pct = Math.min(96, Math.round((elapsed / estMs) * 100));
      const rem = Math.max(0.1, (estMs - elapsed) / 1000);
      $("#calRestFill").style.width = `${pct}%`;
      $("#calRestStatus").textContent = `${rem.toFixed(1)}s`;
    }, 80);

    setBusy(true, "Step 1/2: Measuring rest baseline (hands off)...");
    try {
      const res1 = await api.send("POST", "/api/calibration/1");
      if (!res1.success) throw new Error(res1.message || "Resting baseline failed.");
      clearCalTimers();
      $("#calRestFill").style.width = "100%";
      $("#calRestStatus").textContent = "Starting scan...";
      setBusy(true, "Step 2/2: Entering full-press scan...");
      const res3 = await api.send("POST", "/api/calibration/3");
      if (!res3.success) throw new Error(res3.message || "Failed to enter full-press scan.");
      enterCalScanMode();
      toast("Scan active! Press every key all the way down, then click Finish & Save.", "ok");
    } catch (err) {
      clearCalTimers();
      cal.stage = "idle";
      toast(err.message || "Calibration failed.", "err");
    } finally {
      setBusy(false);
      renderCalibrationPanel();
      renderToolbarAndQuickBar();
      renderKeyboard();
    }
  }

  async function finishGuidedCalibration(isAbort = false) {
    clearCalTimers();
    cal.isDraggingMark = false;
    setBusy(true, isAbort ? "Exiting calibration scan..." : "Saving calibration to flash...");
    try {
      const res = await api.send("POST", "/api/calibration/4");
      if (!res.success) throw new Error(res.message || "Failed to save calibration.");
      cal.stage = isAbort ? "idle" : "done";
      toast(isAbort ? "Exited calibration scan." : "Calibration saved to keyboard flash.", "ok");
      return true;
    } catch (err) {
      toast(err.message || "Failed to exit calibration scan.", "err");
      return false;
    } finally {
      setBusy(false);
      renderCalibrationPanel();
      renderToolbarAndQuickBar();
      renderKeyboard();
    }
  }

  function pickColorFromKey(keyId) {
    if (!state.data) return;
    const prof = curProfile();
    const painted = prof.perKeyLighting.keys.find(k => k.key === keyId);
    const col = painted ? safeHex(painted.color, "#FF3B30") : safeHex(prof.baseLighting.color, "#E6EDF7");
    state.brushColor = col.toUpperCase();
    state.brushBreathing = painted ? Boolean(painted.breathing) : false;
    state.brushMode = "paint";
    renderLightingPanel();
    renderToolbarAndQuickBar();
    toast(`Picked ${state.brushColor}${state.brushBreathing ? " (Breathing)" : ""}.`);
  }

  let webHid = null;

  const api = {
    async get(path) {
      if (webHid) return webHid.get(path);
      const r = await fetch(path);
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    },
    async send(method, path, body) {
      if (webHid) return webHid.send(method, path, body);
      const r = await fetch(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.message || `HTTP ${r.status}`);
      return data;
    }
  };

  function toast(msg, kind = "ok") {
    const el = document.createElement("div");
    el.className = `toast ${kind}`;
    el.textContent = msg;
    $("#toastStack").appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }

  function appendLog(line) {
    const body = $("#logBody");
    const ts = new Date().toLocaleTimeString();
    body.textContent += `[${ts}] ${line}\n`;
    body.scrollTop = body.scrollHeight;
  }

  function setBusy(busy, label = "") {
    state.busy = busy;
    $$("button").forEach(b => {
      if (b.id !== "btnToggleLog" && b.id !== "btnClearLog" && b.id !== "btnCloseLog" && b.id !== "modalClose") {
        if (b.dataset.layout && state.status?.connected) b.disabled = true;
        else if (b.id === "btnWebHidConnect" && state.status?.webHidSupported === false) b.disabled = true;
        else if (b.id === "btnGhostCtrlToggle" && !state.lastGhostCtrl?.found) b.disabled = true;
        else b.disabled = busy;
      }
    });
    const imp = $("#inputImport");
    if (imp) imp.disabled = busy;
    const viz = $("#toggleViz");
    if (viz) viz.disabled = busy;
    $("#progressWrap").hidden = !busy;
    if (busy) {
      $("#progressFill").style.width = "5%";
      $("#progressText").textContent = label || "Working...";
    } else {
      if (state.lastPollStats) renderPollingStats(state.lastPollStats);
      if (state.lastGhostCtrl) renderGhostControllerStatus(state.lastGhostCtrl);
      updateUndoRedoButtons();
      renderCalibrationPanel();
      if (state.data) renderMacroPanel();
    }
  }

  function curBoard() {
    return LAYOUTS.boards[state.layoutId] || LAYOUTS.boards["100"];
  }

  function setActiveLayout(layoutId) {
    if (!LAYOUTS.boards[layoutId] || state.layoutId === layoutId) {
      $$("[data-layout]").forEach(b => b.classList.toggle("active", b.dataset.layout === state.layoutId));
      return;
    }
    state.layoutId = layoutId;
    const validIds = new Set(curBoard().keys.filter(k => !k.decor).map(k => k.id));
    for (const k of [...state.selectedKeys]) {
      if (!validIds.has(k)) state.selectedKeys.delete(k);
    }
    if (state.kbSelectedKey && state.kbSelectedKey !== "RotaryEncoder" && !validIds.has(state.kbSelectedKey)) state.kbSelectedKey = null;
    $$("[data-layout]").forEach(b => b.classList.toggle("active", b.dataset.layout === state.layoutId));
    initKeyboardGrid();
    renderAll();
  }

  function curProfile() {
    return state.data.profiles[state.data.activeProfileIndex];
  }

  function curLayer() {
    const p = curProfile();
    return p.layers[p.activeLayerIndex];
  }

  async function saveLocalOnly() {
    await api.send("PUT", "/api/profiles", state.data);
  }

  function closeMoreMenu() {
    $("#moreMenu").hidden = true;
    $("#btnMoreMenu").setAttribute("aria-expanded", "false");
  }

  function renderStatus() {
    const s = state.status;
    if (!s) return;

    if (s.connected && s.layout && LAYOUTS.boards[s.layout] && state.layoutId !== s.layout) {
      setActiveLayout(s.layout);
    }
    $$("[data-layout]").forEach(b => {
      b.classList.toggle("active", b.dataset.layout === state.layoutId);
      b.disabled = !!(s.connected && s.layout);
    });

    const isWebHid = Boolean(s.webHidMode || webHid);
    const btnConn = $("#btnWebHidConnect");
    if (btnConn) {
      btnConn.hidden = !isWebHid;
      if (isWebHid) {
        btnConn.textContent = s.connected ? "Disconnect" : "Connect Keyboard";
        btnConn.className = s.connected ? "btn btn-ghost btn-sm" : "btn btn-primary btn-sm";
        btnConn.disabled = state.busy || s.webHidSupported === false;
      }
    }
    const rawCard = $("#cardRawPolling");
    if (rawCard) rawCard.hidden = isWebHid;
    const ghostCard = $("#cardGhostController");
    if (ghostCard) ghostCard.hidden = isWebHid;
    const desktopNote = $("#cardWebHidDesktopNote");
    if (desktopNote) desktopNote.hidden = !isWebHid;

    $("#connDot").className = `brand-dot ${s.connected ? "online" : "offline"}`;
    const shortModel = (s.model || "GMMK 3 HE").replace(" Wired ANSI", "").replace(" Wired ISO", " ISO");
    const hz = s.usbPolling ? `${s.usbPolling.pollingRateHz} Hz` : (isWebHid ? (s.connection === "Receiver" ? "2.4 GHz" : "WebHID") : "");
    const fw = s.firmwareWired || "";
    $("#connMeta").textContent = s.connected
      ? [shortModel, hz, fw].filter(Boolean).join("  ·  ")
      : (isWebHid ? (s.webHidSupported === false ? "WebHID Unsupported" : "WebHID · Click Connect Keyboard") : "Disconnected");

    $("#btnImportCore").hidden = !s.gloriousCoreProfilesAvailable;
    $("#toggleViz").checked = !!s.visualizationActive;
    $("#travelBody").hidden = !s.visualizationActive;

    const batEl = $("#batteryBadge");
    if (batEl) {
      if (s.connected && s.wireless && s.battery) {
        const b = s.battery;
        const prefix = b.state === "charging" ? "CHG" : (b.state === "full" ? "FULL" : "BAT");
        batEl.hidden = false;
        batEl.textContent = `${prefix} ${b.percent}%`;
        batEl.className = `flash-pill mono ${b.percent <= 20 && b.state !== "charging" ? "warn" : "ok"}`;
        batEl.title = `Wireless battery: ${b.percent}% (${b.state})`;
      } else {
        batEl.hidden = true;
      }
    }

    const pill = $("#flashStatusPill");
    const fl = s.flashState;
    if (!s.connected) {
      pill.textContent = isWebHid ? "WebHID · Not connected" : "Offline · Local profile";
      pill.className = "flash-pill mono warn";
      pill.title = s.error || "Keyboard disconnected";
    } else if (!fl) {
      pill.textContent = s.error ? "Flash read error" : "Connected · Click Read Flash";
      pill.className = "flash-pill mono warn";
      pill.title = s.error || "Keyboard connected, onboard flash not yet synced.";
    } else {
      const isCustom = fl.actuationModeCode === 3;
      const modeTxt = fl.actuationModeName || "Unknown";
      const slotTxt = `P${(fl.profileIndex ?? 0) + 1}/L${(fl.layerIndex ?? 0) + 1}`;
      pill.textContent = `Flash: ${modeTxt} · ${slotTxt}`;
      pill.className = `flash-pill mono ${isCustom ? "ok" : "warn"}`;
      const ledSummary = fl.baseLighting
        ? `${fl.baseLighting.effect} ${fl.baseLighting.color} (${fl.baseLighting.brightness}%)`
        : "n/a";
      const pollSummary = fl.usbPollingRateHz != null ? `${fl.usbPollingRateHz}Hz` : "n/a";
      const debSummary = fl.debounceMs != null ? `${fl.debounceMs}ms` : "n/a";
      const sleepSummary = fl.sleepTimer ? (fl.sleepTimer.enabled ? `${fl.sleepTimer.idleMinutes}m` : "Off") : "n/a";
      pill.title = `Synced from onboard flash: ${slotTxt}, Actuation=${modeTxt}, Poll=${pollSummary}, Debounce=${debSummary}, Base LED=${ledSummary}, Sleep=${sleepSummary}. Per-key mm and per-key RGB are write-only on firmware.`;
    }

    if (s.connected) {
      const activePollHz = fl?.usbPollingRateHz ?? s.usbPolling?.pollingRateHz ?? null;
      $("#hwPollingBadge").textContent = activePollHz != null ? `${activePollHz} Hz` : (s.connection === "Receiver" ? "2.4 GHz" : (isWebHid ? "WebHID" : "-- Hz"));
      $("#hwPollingBadge").className = "mono badge-pill ok";
      const flashPerfLine = (fl && (fl.usbPollingRateHz != null || fl.debounceMs != null))
        ? `Onboard: ${fl.usbPollingRateHz != null ? `${fl.usbPollingRateHz} Hz` : "-- Hz"} polling · ${fl.debounceMs != null ? `${fl.debounceMs} ms` : "-- ms"} debounce`
        : "";
      const lines = [
        `${s.model} (${s.vidPid || ""})`,
        `Firmware: ${[s.firmwareWired, s.firmwareRf, s.firmwareLed].filter(Boolean).join(" / ") || "Unknown"}`,
        flashPerfLine,
        s.wireless ? `Link: ${s.connection === "Receiver" ? "2.4 GHz Wireless Receiver" : "USB Wired (Wireless Board)"}${s.battery ? ` · Battery ${s.battery.percent}% (${s.battery.state})` : ""}` : "",
        s.usbPolling
          ? `USB Bus: ${s.usbPolling.speed}, Port ${s.usbPolling.port}, bInterval=${s.usbPolling.bInterval} (bus max ${s.usbPolling.pollingRateHz} Hz)`
          : (isWebHid ? "Transport: Browser WebHID (65-byte vendor feature reports)" : "USB descriptor unavailable"),
        s.usbController ? `Host: ${s.usbController}` : ""
      ].filter(Boolean);
      $("#hwDeviceInfo").textContent = lines.join("\n");
    } else {
      $("#hwPollingBadge").textContent = isWebHid ? "WebHID" : "Offline";
      $("#hwPollingBadge").className = "mono badge-pill warn";
      $("#hwDeviceInfo").textContent = s.error || "No supported GMMK 3 HE keyboard detected.";
    }

    if (state.data && s.connected && s.hardwareProfileIndex != null) {
      const slotDiff = state.data.activeProfileIndex !== s.hardwareProfileIndex ||
        curProfile().activeLayerIndex !== s.hardwareLayerIndex;
      $("#btnSwitchHw").classList.toggle("btn-sync-needed", slotDiff);
    }

    const warns = [];
    if (isWebHid && s.webHidSupported === false) {
      warns.push("WebHID requires Chrome, Edge, Brave, or Opera. You can still preview layouts and effects, or grab the Windows exe from GitHub Releases.");
    }
    if (s.gloriousCoreRunning) warns.push("Close Glorious CORE so it does not conflict with HID writes.");
    if (s.chipsetUsbWarning) warns.push("AMD Chipset USB (DEV_43F7) detected. If you see freezes, blinks, or stuck keys, try a different rear USB controller bank.");
    if (s.connected && fl && fl.actuationModeCode != null && fl.actuationModeCode !== 3) {
      warns.push(`Board is in built-in "${fl.actuationModeName}" actuation mode. Click Save Actuation to enable custom settings.`);
    }
    const bar = $("#warningsBar");
    bar.innerHTML = warns.map(w => `<div class="warn-pill">${escHtml(w)}</div>`).join("");
    bar.hidden = warns.length === 0;

    if (!s.connected && cal.stage !== "idle") {
      clearCalTimers();
      cal.stage = "idle";
      cal.isDraggingMark = false;
      if (state.activeTab === "performance") {
        renderToolbarAndQuickBar();
        renderKeyboard();
      }
    }
    renderCalibrationPanel();
    if (state.data) {
      renderLightingPanel();
      renderPerformancePanel();
    }
  }

  function renderProfileSelectors() {
    if (!state.data) return;
    const pIdx = state.data.activeProfileIndex;
    const lIdx = curProfile().activeLayerIndex;
    $$("[data-profile]").forEach(b => b.classList.toggle("active", Number(b.dataset.profile) === pIdx));
    $$("[data-layer]").forEach(b => b.classList.toggle("active", Number(b.dataset.layer) === lIdx));
    if (state.status?.connected && state.status.hardwareProfileIndex != null) {
      const slotDiff = pIdx !== state.status.hardwareProfileIndex || lIdx !== state.status.hardwareLayerIndex;
      $("#btnSwitchHw").classList.toggle("btn-sync-needed", slotDiff);
    }
  }

  function initKeyboardGrid() {
    const board = curBoard();
    const frame = $(".keyboard-frame");
    frame.className = `keyboard-frame layout-${board.id}`;
    const grid = $("#keyboardGrid");
    grid.style.width = `calc(${board.widthU} * (var(--u) + var(--gap)) - var(--gap))`;
    grid.style.height = `calc(${board.heightU} * (var(--u) + var(--gap)) + 6px)`;
    grid.innerHTML = "";
    fx.keys = [];
    fx.badge = null;
    fx.keyMap.clear();
    fx.pulses = [];

    for (const k of board.keys) {
      const el = document.createElement("div");
      el.className = "keycap" + (k.decor ? ` decor-${k.decor}` : "");
      el.dataset.key = k.id;
      el.style.left = `calc(${k.x} * (var(--u) + var(--gap)))`;
      el.style.top = `calc(${k.y} * (var(--u) + var(--gap)) + 6px)`;
      el.style.width = `calc(${k.w} * var(--u) + ${k.w - 1} * var(--gap))`;
      el.style.height = `calc(${k.h} * var(--u) + ${k.h - 1} * var(--gap))`;

      const cx = k.x + k.w * 0.5;
      const cy = k.y + k.h * 0.5;
      const nx = cx / board.widthU;
      const ny = cy / board.heightU;
      const col = Math.floor(cx);
      const row = Math.round(k.y);

      if (k.decor === "badge") {
        el.innerHTML = `<span>${escHtml(k.label)}</span><span class="badge-led" id="badgeLedBar"></span>`;
        el.title = "Badge LED (click on Lighting tab to paint or right-click to pick color)";
        el.addEventListener("mousedown", (e) => {
          if (state.activeTab !== "lighting" || e.button !== 0) return;
          e.preventDefault();
          if (e.altKey) {
            pickColorFromKey("Badge");
            return;
          }
          beginGestureHistory();
          state.isDraggingPaint = true;
          applyBrushToKey("Badge");
        });
        el.addEventListener("contextmenu", (e) => {
          if (state.activeTab !== "lighting") return;
          e.preventDefault();
          pickColorFromKey("Badge");
        });
        el.addEventListener("mouseenter", () => {
          if (state.isDraggingPaint && state.activeTab === "lighting") {
            applyBrushToKey("Badge");
          }
        });
        fx.badge = { id: k.id, el, bar: el.querySelector("#badgeLedBar"), cx, cy, nx, ny, col, row, seed: keySeed(k.id) };
      } else if (k.decor === "knob") {
        el.textContent = k.label;
        el.title = "Rotary Knob (click on Keybindings tab to rebind rotation)";
        el.addEventListener("mousedown", (e) => {
          if (state.activeTab !== "keybindings" || e.button !== 0) return;
          e.preventDefault();
          state.kbSelectedKey = "RotaryEncoder";
          renderKeyboard();
          renderKeybindingsPanel();
        });
      } else if (k.decor) {
        el.textContent = k.label;
      } else {
        el.innerHTML = `<div class="key-top"><span>${escHtml(k.label)}</span><span class="key-bolt"></span></div><div class="key-val"></div>`;
        el.addEventListener("mousedown", (e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          onKeyMouseDown(k.id, e);
        });
        el.addEventListener("contextmenu", (e) => {
          if (state.activeTab !== "lighting") return;
          e.preventDefault();
          pickColorFromKey(k.id);
        });
        el.addEventListener("mouseenter", () => {
          if (state.isDraggingPaint && state.activeTab === "lighting") {
            applyBrushToKey(k.id);
          } else if (cal.isDraggingMark && state.activeTab === "performance" && cal.stage === "scan") {
            cal.marked.add(k.id);
            updateCalVisual(k.id);
            renderCalibrationStats();
          }
        });
        const item = { id: k.id, el, cx, cy, nx, ny, col, row, seed: keySeed(k.id) };
        fx.keys.push(item);
        fx.keyMap.set(k.id, item);
      }
      grid.appendChild(el);
    }
  }

  function onKeyMouseDown(keyId, e) {
    if (state.activeTab === "actuation") {
      if (e.ctrlKey || e.shiftKey) {
        if (state.selectedKeys.has(keyId)) state.selectedKeys.delete(keyId);
        else state.selectedKeys.add(keyId);
      } else {
        if (state.selectedKeys.size === 1 && state.selectedKeys.has(keyId)) {
          state.selectedKeys.clear();
        } else {
          state.selectedKeys.clear();
          state.selectedKeys.add(keyId);
        }
      }
      renderKeyboard();
      renderActuationPanel();
    } else if (state.activeTab === "lighting") {
      if (e.altKey) {
        pickColorFromKey(keyId);
        return;
      }
      beginGestureHistory();
      state.isDraggingPaint = true;
      applyBrushToKey(keyId);
    } else if (state.activeTab === "keybindings") {
      state.kbSelectedKey = keyId;
      renderKeyboard();
      renderKeybindingsPanel();
    } else if (state.activeTab === "performance" && cal.stage === "scan") {
      if (e.ctrlKey) {
        cal.marked.delete(keyId);
      } else {
        cal.isDraggingMark = true;
        cal.marked.add(keyId);
      }
      updateCalVisual(keyId);
      renderCalibrationStats();
    }
  }

  function mutateBrushKey(keyId) {
    const pk = curProfile().perKeyLighting;
    const idx = pk.keys.findIndex(x => x.key === keyId);
    if (state.brushMode === "paint") {
      if ((pk.brightness ?? 100) === 0) pk.brightness = 100;
      const entry = { key: keyId, color: state.brushColor, breathing: state.brushBreathing };
      if (idx >= 0) pk.keys[idx] = entry;
      else pk.keys.push(entry);
    } else if (idx >= 0) {
      pk.keys.splice(idx, 1);
    }
  }

  function applyBrushToKey(keyId) {
    mutateBrushKey(keyId);
    markDirty("lighting", true);
    renderKeyboard();
    renderLightingPanel();
  }

  function applyBrushToKeys(keyIds) {
    if (!keyIds.length) return;
    keyIds.forEach(mutateBrushKey);
    markDirty("lighting", true);
    renderKeyboard();
    renderLightingPanel();
  }

  function renderKeyboard() {
    if (!state.data) return;
    const prof = curProfile();
    const layer = curLayer();
    const act = layer.actuation;
    const perKeyActMap = new Map(act.perKey.map(k => [k.key, k]));
    const perKeyLedMap = new Map(prof.perKeyLighting.keys.map(k => [k.key, k]));
    const kb = layer.keybindings;
    const kbMap = new Map();
    kb.remaps.forEach(x => kbMap.set(x.sourceKey, shortKeyTag(x.targetKey)));
    kb.modTaps.forEach(x => kbMap.set(x.triggerKey, "MT"));
    kb.toggles.forEach(x => kbMap.set(x.triggerKey, "TGL"));
    kb.dks.forEach(x => kbMap.set(x.triggerKey, "DKS"));
    (kb.macros || []).forEach(x => kbMap.set(x.triggerKey, `M#${x.macroSlot}`));

    if (state.activeTab !== "lighting") {
      stopLightingPreview();
      ["#sideStripLeft", "#sideStripRight"].forEach(sel => {
        const strip = $(sel);
        if (!strip) return;
        strip.style.background = "";
        strip.style.boxShadow = "";
      });
    }

    for (const k of curBoard().keys) {
      const el = $(`.keycap[data-key="${k.id}"]`);
      if (!el) continue;

      if (k.decor === "badge") {
        el.classList.toggle("interactive", state.activeTab === "lighting");
        const bar = $("#badgeLedBar");
        const badgeLed = perKeyLedMap.get("Badge");
        if (state.activeTab === "lighting" && badgeLed) {
          const bCol = safeHex(badgeLed.color, "#FF3B30");
          el.title = `Badge LED: ${bCol}${badgeLed.breathing ? " (Breathing)" : ""}`;
        } else {
          el.title = state.activeTab === "lighting"
            ? "Badge LED (follows Base; click to paint custom color)"
            : "Badge LED";
          if (state.activeTab !== "lighting") {
            el.style.borderColor = "";
            if (bar) {
              bar.style.background = "";
              bar.style.boxShadow = "";
            }
          }
        }
        continue;
      }
      if (k.decor === "knob") {
        const isKbTab = state.activeTab === "keybindings";
        const cw = kb.remaps.find(x => x.sourceKey === "EncoderUp");
        const ccw = kb.remaps.find(x => x.sourceKey === "EncoderDown");
        const clk = kb.remaps.find(x => x.sourceKey === "EncoderClick");
        const hasKnobBind = Boolean(cw || ccw || clk);
        el.classList.toggle("interactive", isKbTab);
        el.classList.toggle("selected", isKbTab && state.kbSelectedKey === "RotaryEncoder");
        el.classList.toggle("kb-bound", isKbTab && hasKnobBind);
        if (isKbTab) {
          const parts = [
            `CW: ${cw ? shortKeyTag(cw.targetKey) : "VOL+"}`,
            `CCW: ${ccw ? shortKeyTag(ccw.targetKey) : "VOL-"}`,
            `Click: ${clk ? shortKeyTag(clk.targetKey) : "MUTE"}`
          ];
          el.title = `Rotary Knob (${parts.join(" | ")}) - click to rebind`;
        } else {
          el.title = "Rotary Knob (rebind on Keybindings tab)";
        }
        continue;
      }
      if (k.decor) continue;

      el.className = "keycap";
      if (state.activeTab !== "lighting") {
        el.style.background = "";
        el.style.boxShadow = "";
        el.style.borderColor = "";
      }
      el.title = k.label;
      const boltEl = el.querySelector(".key-bolt");
      const valEl = el.querySelector(".key-val");
      boltEl.className = "key-bolt";
      valEl.innerHTML = "";

      if (state.activeTab === "actuation") {
        if (state.selectedKeys.has(k.id)) el.classList.add("selected");
        const ov = perKeyActMap.get(k.id);
        const press = ov ? ov.pressMm : act.global.pressMm;
        const rt = ov ? ov.rapidTrigger : act.global.rapidTrigger;
        const rtP = ov ? ov.rtPressMm : act.global.rtPressMm;
        const rtR = ov ? ov.rtReleaseMm : act.global.rtReleaseMm;

        el.title = rt
          ? `${k.label}: ${press.toFixed(1)}mm | Rapid Trigger ${rtP.toFixed(1)}/${rtR.toFixed(1)}mm`
          : `${k.label}: ${press.toFixed(1)}mm${ov ? " (custom)" : " (global)"}`;

        if (rt) {
          el.classList.add("act-rt");
          boltEl.classList.add("on");
        } else if (press <= 0.8) {
          el.classList.add("act-fast");
        } else if (press <= 1.5) {
          el.classList.add("act-mid");
        } else {
          el.classList.add("act-deep");
        }

        if (state.showKeyValues) {
          valEl.innerHTML = rt
            ? `<span>${press.toFixed(1)}</span><span class="key-rt-sub">${rtP.toFixed(1)}/${rtR.toFixed(1)}</span>`
            : `<span>${press.toFixed(1)}</span>`;
        }
      } else if (state.activeTab === "lighting") {
        const led = perKeyLedMap.get(k.id);
        if (led) {
          const col = safeHex(led.color, "#FF3B30");
          el.title = `${k.label}: ${col}${led.breathing ? " (Breathing)" : ""}`;
          valEl.innerHTML = `<span style="color:${col};font-size:8.5px">${led.breathing ? "BRTH" : "LED"}</span>`;
        }
      } else if (state.activeTab === "keybindings") {
        if (state.kbSelectedKey === k.id) el.classList.add("selected");
        const tag = kbMap.get(k.id);
        if (tag) {
          el.classList.add("kb-bound");
          el.title = `${k.label}: ${tag}`;
          valEl.innerHTML = `<span class="key-kb-tag">${escHtml(tag)}</span>`;
        }
      } else if (state.activeTab === "performance") {
        if (cal.stage === "scan") {
          const marked = cal.marked.has(k.id);
          el.classList.add(marked ? "cal-hit-1" : "cal-pending");
          el.title = marked ? `${k.label}: marked (Ctrl+click to clear)` : `${k.label}: click or drag to mark row progress`;
          if (marked) {
            valEl.innerHTML = `<span class="mono" style="font-size:8.5px">OK</span>`;
          }
        } else {
          const cnt = keyTest.counts.get(k.id) || 0;
          const isDown = keyTest.down.has(k.id);
          const hasChatter = keyTest.chatter.has(k.id);
          if (isDown) el.classList.add("cal-down");
          else if (hasChatter) el.classList.add("kt-chatter");
          else if (cnt === 1) el.classList.add("cal-hit-1");
          else if (cnt === 2) el.classList.add("cal-hit-2");
          else if (cnt >= 3) el.classList.add("cal-hit-3");
          else if (keyTest.active) el.classList.add("cal-pending");

          if (hasChatter) {
            const ms = keyTest.chatter.get(k.id);
            el.title = `${k.label}: chatter detected (${ms.toFixed(1)} ms)`;
            valEl.innerHTML = `<span style="color:#fca5a5;font-size:8.5px">${ms.toFixed(0)}ms</span>`;
          } else if (cnt > 0) {
            el.title = `${k.label}: pressed ${cnt}x`;
            valEl.innerHTML = `<span class="mono" style="font-size:8.5px">${cnt}x</span>`;
          }
        }
      }
    }

    if (state.activeTab === "lighting") {
      renderLightingFrame(performance.now());
      syncLightingPreviewLoop();
    }
  }

  function renderToolbarAndQuickBar() {
    const left = $("#boardToolbarLeft");
    const right = $("#boardToolbarRight");
    const quick = $("#quickBar");
    left.innerHTML = "";
    right.innerHTML = "";
    quick.innerHTML = "";

    const attachHistoryButtons = () => {
      const wrap = document.createElement("div");
      wrap.className = "toolbar-actions";
      wrap.innerHTML = `<button class="btn btn-ghost btn-xs" id="btnUndo" title="Undo (Ctrl+Z)">Undo</button><button class="btn btn-ghost btn-xs" id="btnRedo" title="Redo (Ctrl+Y)">Redo</button>`;
      right.appendChild(wrap);
      $("#btnUndo").onclick = applyUndo;
      $("#btnRedo").onclick = applyRedo;
      updateUndoRedoButtons();
    };

    if (state.activeTab === "actuation") {
      left.innerHTML = `<label class="chk"><input type="checkbox" id="chkShowVals" ${state.showKeyValues ? "checked" : ""}/> Show Values</label>`;
      $("#chkShowVals").onchange = (e) => { state.showKeyValues = e.target.checked; renderKeyboard(); };
      right.innerHTML = `<div class="legend-row"><span><i class="legend-dot" style="background:#4f772d"></i>Deep</span><span><i class="legend-dot" style="background:#d97706"></i>Mid</span><span><i class="legend-dot" style="background:#ea580c"></i>Fast</span><span><i class="legend-dot" style="background:#f43f5e"></i>Rapid Trigger</span></div>`;
      attachHistoryButtons();

      const lbl = document.createElement("span");
      lbl.className = "quick-label";
      lbl.textContent = "Select:";
      quick.appendChild(lbl);

      const boardKeys = curBoard().keys.filter(k => !k.decor);
      QUICK_GROUPS.forEach(g => {
        if (!boardKeys.some(k => k.groups.includes(g.id))) return;
        const b = document.createElement("button");
        b.className = "btn btn-ghost btn-xs";
        b.textContent = g.label;
        b.onclick = () => {
          state.selectedKeys.clear();
          boardKeys.filter(k => k.groups.includes(g.id)).forEach(k => state.selectedKeys.add(k.id));
          renderKeyboard();
          renderActuationPanel();
        };
        quick.appendChild(b);
      });
      const clr = document.createElement("button");
      clr.className = "btn btn-ghost btn-xs";
      clr.textContent = "Clear";
      clr.onclick = () => { state.selectedKeys.clear(); renderKeyboard(); renderActuationPanel(); };
      quick.appendChild(clr);
    } else if (state.activeTab === "lighting") {
      const isReactive = state.data && state.livePreview && REACTIVE_EFFECTS.has(curProfile().baseLighting.effect);
      const verb = state.brushMode === "paint" ? "paint" : "erase";
      left.innerHTML = isReactive
        ? `<span class="muted">Type any key to preview - click/drag to ${verb}, right-click to pick color</span>`
        : `<span class="muted">Click or drag to ${verb} overrides - right-click or Alt-click any key to pick color</span>`;
      right.innerHTML = `<label class="chk"><input type="checkbox" id="chkLivePreview" ${state.livePreview ? "checked" : ""}/> Live Preview</label>`;
      $("#chkLivePreview").onchange = (e) => {
        state.livePreview = e.target.checked;
        renderToolbarAndQuickBar();
        renderKeyboard();
      };
      attachHistoryButtons();
      const lbl = document.createElement("span");
      lbl.className = "quick-label";
      lbl.textContent = state.brushMode === "paint" ? "Paint:" : "Erase:";
      quick.appendChild(lbl);

      const boardKeys = curBoard().keys.filter(k => !k.decor);
      QUICK_GROUPS.forEach(g => {
        if (!boardKeys.some(k => k.groups.includes(g.id))) return;
        const b = document.createElement("button");
        b.className = "btn btn-ghost btn-xs";
        b.textContent = g.label;
        b.onclick = () => {
          pushHistory();
          applyBrushToKeys(boardKeys.filter(k => k.groups.includes(g.id)).map(k => k.id));
          saveLocalOnly().catch(() => {});
        };
        quick.appendChild(b);
      });
      const badgeBtn = document.createElement("button");
      badgeBtn.className = "btn btn-ghost btn-xs";
      badgeBtn.textContent = "Badge";
      badgeBtn.onclick = () => { pushHistory(); applyBrushToKey("Badge"); saveLocalOnly().catch(() => {}); };
      quick.appendChild(badgeBtn);
    } else if (state.activeTab === "keybindings") {
      left.innerHTML = `<span class="muted">Click any key or the Knob to edit its binding</span>`;
      attachHistoryButtons();
    } else if (cal.stage === "scan") {
      left.innerHTML = `<span class="muted">Calibration Scan Active (USB typing muted) - press every key down on your keyboard</span>`;
      right.innerHTML = `<div class="legend-row"><span><i class="legend-dot" style="background:#3a4660"></i>Unmarked</span><span><i class="legend-dot" style="background:#10b981"></i>Marked</span></div>`;
    } else if (keyTest.active) {
      left.innerHTML = `<span class="muted">Key Heatmap Active - press keys to verify matrix and catch chatter</span>`;
      right.innerHTML = `<div class="legend-row"><span><i class="legend-dot" style="background:#3a4660"></i>Unpressed</span><span><i class="legend-dot" style="background:#10b981"></i>1x</span><span><i class="legend-dot" style="background:#06b6d4"></i>2x</span><span><i class="legend-dot" style="background:#f59e0b"></i>3x+</span><span><i class="legend-dot" style="background:#38bdf8"></i>Held</span><span><i class="legend-dot" style="background:#ef4444"></i>Chatter</span></div>`;
    } else {
      left.innerHTML = `<span class="muted">Hardware diagnostics, calibration, key heatmap, and polling</span>`;
    }
  }

  function getCurrentActuationValues() {
    const act = curLayer().actuation;
    if (state.selectedKeys.size === 0) {
      return {
        pressMm: act.global.pressMm,
        rapidTrigger: act.global.rapidTrigger,
        rtPressMm: act.global.rtPressMm,
        rtReleaseMm: act.global.rtReleaseMm
      };
    }
    const firstId = [...state.selectedKeys][0];
    const ov = act.perKey.find(x => x.key === firstId);
    return {
      pressMm: ov ? ov.pressMm : act.global.pressMm,
      rapidTrigger: ov ? ov.rapidTrigger : act.global.rapidTrigger,
      rtPressMm: ov ? ov.rtPressMm : act.global.rtPressMm,
      rtReleaseMm: ov ? ov.rtReleaseMm : act.global.rtReleaseMm
    };
  }

  function actMatchesGlobal(rec, g) {
    if (!rec || !g) return false;
    if (Number(rec.pressMm) !== Number(g.pressMm)) return false;
    if (Boolean(rec.rapidTrigger) !== Boolean(g.rapidTrigger)) return false;
    if (!g.rapidTrigger) return true;
    return Number(rec.rtPressMm) === Number(g.rtPressMm) && Number(rec.rtReleaseMm) === Number(g.rtReleaseMm);
  }

  function updateCurrentActuationValues(patch) {
    const act = curLayer().actuation;
    const boardKeys = curBoard().keys.filter(k => !k.decor);
    const allSelected = state.selectedKeys.size > 0 && boardKeys.length > 0 && boardKeys.every(k => state.selectedKeys.has(k.id));

    if (state.selectedKeys.size === 0 || allSelected) {
      Object.assign(act.global, patch);
      if (allSelected) {
        act.perKey = act.perKey
          .map(rec => ({
            ...rec,
            pressMm: patch.pressMm !== undefined ? patch.pressMm : rec.pressMm,
            rapidTrigger: patch.rapidTrigger !== undefined ? patch.rapidTrigger : rec.rapidTrigger,
            rtPressMm: patch.rtPressMm !== undefined ? patch.rtPressMm : rec.rtPressMm,
            rtReleaseMm: patch.rtReleaseMm !== undefined ? patch.rtReleaseMm : rec.rtReleaseMm
          }))
          .filter(rec => !actMatchesGlobal(rec, act.global));
      } else {
        act.perKey = act.perKey.filter(rec => !actMatchesGlobal(rec, act.global));
      }
    } else {
      for (const keyId of state.selectedKeys) {
        const idx = act.perKey.findIndex(x => x.key === keyId);
        const base = idx >= 0
          ? act.perKey[idx]
          : {
              key: keyId,
              pressMm: act.global.pressMm,
              rapidTrigger: act.global.rapidTrigger,
              rtPressMm: act.global.rtPressMm,
              rtReleaseMm: act.global.rtReleaseMm
            };
        const rec = {
          key: keyId,
          pressMm: patch.pressMm !== undefined ? patch.pressMm : base.pressMm,
          rapidTrigger: patch.rapidTrigger !== undefined ? patch.rapidTrigger : base.rapidTrigger,
          rtPressMm: patch.rtPressMm !== undefined ? patch.rtPressMm : base.rtPressMm,
          rtReleaseMm: patch.rtReleaseMm !== undefined ? patch.rtReleaseMm : base.rtReleaseMm
        };
        if (actMatchesGlobal(rec, act.global)) {
          if (idx >= 0) act.perKey.splice(idx, 1);
        } else if (idx >= 0) {
          act.perKey[idx] = rec;
        } else {
          act.perKey.push(rec);
        }
      }
    }
    markDirty("actuation", true);
    renderActuationPanel();
    renderKeyboard();
  }

  function renderActuationPanel() {
    const act = curLayer().actuation;
    const count = state.selectedKeys.size;
    const vals = getCurrentActuationValues();

    if (count === 0) {
      $("#actEditorTitle").textContent = "All Keys (Global)";
      $("#actEditorHint").hidden = false;
      $("#btnClearSelection").hidden = true;
      $("#actGlobalExtra").hidden = false;
      $("#actSelectedExtra").hidden = true;
    } else {
      const singleLabel = count === 1
        ? (curBoard().keys.find(k => k.id === [...state.selectedKeys][0])?.label || [...state.selectedKeys][0])
        : `${count} Keys`;
      $("#actEditorTitle").textContent = `Selected: ${singleLabel}`;
      $("#actEditorHint").hidden = true;
      $("#btnClearSelection").hidden = false;
      $("#actGlobalExtra").hidden = true;
      $("#actSelectedExtra").hidden = false;
    }

    $("#actPress").value = vals.pressMm;
    $("#lblActPress").textContent = `${vals.pressMm.toFixed(1)} mm`;
    $("#actRt").checked = vals.rapidTrigger;
    $("#actRtFields").hidden = !vals.rapidTrigger;
    $("#actRtPress").value = vals.rtPressMm;
    $("#lblActRtPress").textContent = `${vals.rtPressMm.toFixed(1)} mm`;
    $("#actRtRelease").value = vals.rtReleaseMm;
    $("#lblActRtRelease").textContent = `${vals.rtReleaseMm.toFixed(1)} mm`;

    $("#globalDeadzone").value = act.deadzoneMm;
    $("#lblDeadzone").textContent = `${act.deadzoneMm.toFixed(1)} mm`;
    const btnClrAll = $("#btnClearAllOverrides");
    if (btnClrAll) {
      btnClrAll.hidden = act.perKey.length === 0;
      btnClrAll.textContent = `Clear Per-Key Overrides (${act.perKey.length})`;
    }
    $("#travelThreshold").style.left = `${Math.min(100, Math.max(0, (vals.pressMm / 4.0) * 100))}%`;
  }

  function renderLightingPanel() {
    const prof = curProfile();
    const b = prof.baseLighting;
    const isOff = b.effect === "LEDOFF";
    const isStatic = b.effect === "NormallyOn";
    const isFixedRainbow = MULTICOLOR_ONLY_EFFECTS.has(b.effect);
    const baseCol = safeHex(b.color, "#E6EDF7").toUpperCase();

    $("#baseEffect").value = b.effect;
    $("#baseColor").value = baseCol;
    $("#baseColorHex").value = baseCol;
    $("#baseMulticolor").checked = isFixedRainbow || b.multicolor;
    $("#baseBrightness").value = b.brightness;
    $("#lblBaseBright").textContent = `${b.brightness}%`;
    $("#baseSpeed").value = b.speed;
    $("#lblBaseSpeed").textContent = `${b.speed}%`;

    $("#rowBaseMulticolor").hidden = isOff || isStatic || isFixedRainbow;
    $("#rowBaseColor").hidden = isOff || isFixedRainbow || (!isStatic && b.multicolor);
    $("#rowBaseBright").hidden = isOff;
    $("#rowBaseSpeed").hidden = isOff || isStatic;

    const badge = $("#baseFlashBadge");
    const fl = state.status?.flashState;
    const briStep = (pct) => (pct <= 0 ? 0 : Math.min(19, Math.ceil(pct / 5)));
    if (!state.status?.connected || !fl?.baseLighting) {
      badge.textContent = "Local";
      badge.className = "mono badge-pill";
    } else if (fl.profileIndex === state.data.activeProfileIndex) {
      const hwBase = fl.baseLighting;
      const hwCol = hwBase.color.toUpperCase();
      const colorMatches = hwCol === baseCol || (baseCol === "#FFFFFF" && hwCol === "#B4B4B4");
      const matches = hwBase.effect === b.effect
        && (isOff || isFixedRainbow || (!isStatic && b.multicolor) || colorMatches)
        && (isOff || briStep(hwBase.brightness) === briStep(b.brightness))
        && (isStatic || isOff || hwBase.speed === b.speed)
        && (isStatic || isOff || isFixedRainbow || hwBase.multicolor === b.multicolor);
      badge.textContent = matches ? "Synced" : "Unsaved";
      badge.className = `mono badge-pill ${matches ? "ok" : "warn"}`;
    } else {
      badge.textContent = `Slot P${state.data.activeProfileIndex + 1}`;
      badge.className = "mono badge-pill";
    }

    const paintedCount = prof.perKeyLighting.keys.filter(k => k.key !== "Sidelight").length;
    $("#perKeyLedCount").textContent = `${paintedCount} keys`;
    $("#btnClearPerKeyLed").hidden = paintedCount === 0;
    $("#perKeyBrightness").value = prof.perKeyLighting.brightness ?? 100;
    $("#lblPerKeyBright").textContent = `${prof.perKeyLighting.brightness ?? 100}%`;
    $("#btnBrushAdd").classList.toggle("active", state.brushMode === "paint");
    $("#btnBrushErase").classList.toggle("active", state.brushMode === "erase");
    $("#brushColor").value = state.brushColor;
    $("#brushColorHex").value = state.brushColor.toUpperCase();
    $("#brushBreathing").checked = state.brushBreathing;
  }

  function populateKeySelects() {
    const keyHtml = LAYOUTS.assignableKeys.map(k => `<option value="${k.id}">${k.label}</option>`).join("");
    const optKeyHtml = `<option value="">-- None --</option>` + keyHtml;
    const modHtml = LAYOUTS.modifiers.map(m => `<option value="${m.id}">${m.label}</option>`).join("");
    $$(".key-select").forEach(s => s.innerHTML = keyHtml);
    $$(".key-select-opt").forEach(s => s.innerHTML = optKeyHtml);
    $$(".mod-select").forEach(s => s.innerHTML = modHtml);
    const P = window.GMMK3_PROTOCOL;
    const macroKeyHtml = LAYOUTS.assignableKeys
      .filter(k => k.id !== "None" && P && Object.prototype.hasOwnProperty.call(P.HID_KEY_CODE_MAP, k.id))
      .map(k => `<option value="${k.id}">${k.label}</option>`)
      .join("");
    $$(".macro-key-select").forEach(s => s.innerHTML = macroKeyHtml);
  }

  function calcMacroByteLength(macro) {
    if (!macro || !Array.isArray(macro.events) || macro.events.length === 0) return 0;
    let bytes = 4;
    for (const ev of macro.events) {
      const d = Math.max(1, Math.trunc(Number(ev.delayMs) || 1));
      bytes += d <= 127 ? 2 : 4;
    }
    return bytes;
  }

  function getSelectedMacro() {
    const list = state.data?.macros || [];
    if (list.length === 0) {
      macroUi.selectedSlot = null;
      return null;
    }
    let found = list.find(m => m.slot === macroUi.selectedSlot);
    if (!found) {
      found = list[0];
      macroUi.selectedSlot = found.slot;
    }
    return found;
  }

  function stopMacroRecording() {
    if (!macroUi.recording) return;
    macroUi.recording = false;
    macroUi.lastTs = 0;
    macroUi.didPushHistory = false;
    macroUi.mouseDownButtons.clear();
    const btn = $("#btnMacroRecord");
    if (btn) {
      btn.textContent = "Record";
      btn.classList.remove("btn-rec-active");
    }
    const pad = $("#macroMousePad");
    if (pad) pad.hidden = true;
  }

  function markMacroDirtyIfBound(slot) {
    if (!state.data) return;
    let changed = false;
    state.data.profiles.forEach((prof, pIdx) => {
      prof.layers.forEach((lay, lIdx) => {
        if ((lay.keybindings.macros || []).some(m => m.macroSlot === slot)) {
          state.dirty.keybindings.add(`${pIdx}:${lIdx}`);
          changed = true;
        }
      });
    });
    if (changed) refreshDirtyButtons();
  }

  function renderMacroPanel() {
    if (!state.data) return;
    const list = state.data.macros || (state.data.macros = []);
    $("#macroCountBadge").textContent = `${list.length} / 16`;
    $("#btnMacroNew").disabled = state.busy || list.length >= 16;

    const pickerRow = $("#macroPickerRow");
    const body = $("#macroEditorBody");
    const sel = $("#macroSelect");
    const m = getSelectedMacro();

    if (!m) {
      stopMacroRecording();
      pickerRow.hidden = true;
      body.hidden = true;
      return;
    }

    pickerRow.hidden = false;
    body.hidden = false;
    sel.innerHTML = list.map(item => `<option value="${item.slot}">#${item.slot}: ${escHtml(item.name)} (${item.events.length})</option>`).join("");
    sel.value = String(m.slot);

    if (document.activeElement !== $("#macroName")) $("#macroName").value = m.name;
    $("#macroMode").value = m.mode || "NoRepeat";
    $("#macroRepeatCount").value = String(m.repeatCount ?? 1);
    $("#macroRepeatWrap").hidden = m.mode !== "NoRepeat";

    const bytes = calcMacroByteLength(m);
    const budgetEl = $("#macroByteBudget");
    budgetEl.textContent = `${bytes} / 280 B`;
    budgetEl.style.color = bytes > 280 ? "#f87171" : "";

    const recBtn = $("#btnMacroRecord");
    recBtn.textContent = macroUi.recording ? "Stop Recording" : "Record";
    recBtn.classList.toggle("btn-rec-active", macroUi.recording);
    const mousePad = $("#macroMousePad");
    if (mousePad) mousePad.hidden = !macroUi.recording;

    const evList = $("#macroEventsList");
    if (m.events.length === 0) {
      evList.innerHTML = `<div class="hint">No steps yet. Click Record or add steps above.</div>`;
    } else {
      evList.innerHTML = m.events.map((ev, idx) =>
        `<div class="macro-ev-row" data-idx="${idx}">` +
        `<span class="macro-ev-kind ${ev.press ? "down" : "up"}">${ev.press ? "DN" : "UP"}</span>` +
        `<span class="mono">${escHtml(shortKeyTag(ev.key))}</span>` +
        `<input type="number" class="macro-ev-delay mono" data-ev-delay="${idx}" min="1" max="65535" value="${ev.delayMs}" title="Delay ms" />` +
        `<button class="macro-ev-btn" data-ev-up="${idx}" title="Move up">&#9650;</button>` +
        `<button class="macro-ev-btn" data-ev-dn="${idx}" title="Move down">&#9660;</button>` +
        `<button class="macro-ev-btn" data-ev-del="${idx}" title="Delete">&times;</button>` +
        `</div>`
      ).join("");

      evList.querySelectorAll("[data-ev-delay]").forEach(inp => {
        inp.onchange = () => {
          const i = Number(inp.dataset.evDelay);
          const prevVal = m.events[i].delayMs;
          const v = Math.min(65535, Math.max(1, Math.trunc(Number(inp.value) || 1)));
          const extraBytes = (prevVal <= 127 && v > 127) ? 2 : 0;
          if (calcMacroByteLength(m) + extraBytes > 280) {
            inp.value = String(prevVal);
            toast("Delay over 127 ms would exceed 280-byte firmware limit.", "err");
            return;
          }
          pushHistory();
          m.events[i].delayMs = v;
          inp.value = String(v);
          markMacroDirtyIfBound(m.slot);
          saveLocalOnly().catch(() => {});
          renderMacroPanel();
        };
      });
      evList.querySelectorAll("[data-ev-up]").forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.evUp);
          if (i <= 0) return;
          pushHistory();
          [m.events[i - 1], m.events[i]] = [m.events[i], m.events[i - 1]];
          markMacroDirtyIfBound(m.slot);
          saveLocalOnly().catch(() => {});
          renderMacroPanel();
        };
      });
      evList.querySelectorAll("[data-ev-dn]").forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.evDn);
          if (i >= m.events.length - 1) return;
          pushHistory();
          [m.events[i], m.events[i + 1]] = [m.events[i + 1], m.events[i]];
          markMacroDirtyIfBound(m.slot);
          saveLocalOnly().catch(() => {});
          renderMacroPanel();
        };
      });
      evList.querySelectorAll("[data-ev-del]").forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.evDel);
          pushHistory();
          m.events.splice(i, 1);
          markMacroDirtyIfBound(m.slot);
          saveLocalOnly().catch(() => {});
          renderMacroPanel();
        };
      });
    }
  }

  function syncTargetModPair(targetSel, mod1Sel, mod2Sel) {
    const tgt = $(targetSel).value;
    const noMods = LAYOUTS.nonModifiableOutputKeys && LAYOUTS.nonModifiableOutputKeys.has(tgt);
    $(mod1Sel).disabled = noMods;
    $(mod2Sel).disabled = noMods;
    if (noMods) {
      $(mod1Sel).value = "";
      $(mod2Sel).value = "";
    }
  }

  function renderKeybindingsPanel() {
    const kb = curLayer().keybindings;
    const keyId = state.kbSelectedKey;
    const isKnob = keyId === "RotaryEncoder";
    $("#kbKeyBadge").textContent = isKnob ? "Rotary Knob" : (keyId || "None");
    $("#kbHint").hidden = !!keyId;
    $("#kbEditor").hidden = !keyId || isKnob;
    $("#kbKnobEditor").hidden = !isKnob;

    const rotLabels = { EncoderUp: "Knob CW", EncoderDown: "Knob CCW", EncoderClick: "Knob Click" };
    const items = [];
    kb.remaps.forEach(x => {
      const isRot = Object.prototype.hasOwnProperty.call(rotLabels, x.sourceKey);
      const mods = [x.modifier1, x.modifier2].filter(Boolean).join("+");
      items.push({
        key: isRot ? "RotaryEncoder" : x.sourceKey,
        text: `${isRot ? rotLabels[x.sourceKey] : x.sourceKey} -> ${x.targetKey}${mods ? ` (+${mods})` : ""}`,
        tag: isRot ? "KNOB" : "MAP"
      });
    });
    kb.modTaps.forEach(x => items.push({ key: x.triggerKey, text: `${x.triggerKey}: Tap ${x.tapKey} / Hold ${x.holdKey}`, tag: "MT" }));
    kb.toggles.forEach(x => items.push({ key: x.triggerKey, text: `${x.triggerKey}: Toggle ${x.toggleKey}`, tag: "TGL" }));
    kb.dks.forEach(x => items.push({ key: x.triggerKey, text: `${x.triggerKey}: DKS @ ${x.stageOneMm}mm`, tag: "DKS" }));
    (kb.macros || []).forEach(x => {
      const def = (state.data.macros || []).find(m => m.slot === x.macroSlot);
      items.push({ key: x.triggerKey, text: `${x.triggerKey}: Macro #${x.macroSlot}${def ? ` (${def.name})` : ""}`, tag: "MAC" });
    });

    renderMacroPanel();

    $("#kbTotalBadge").textContent = String(items.length);
    const list = $("#bindingsList");
    if (items.length === 0) {
      list.innerHTML = `<div class="hint">No custom bindings on this layer.</div>`;
    } else {
      list.innerHTML = items.map(it =>
        `<div class="binding-item" data-jump="${escHtml(it.key)}"><span>${escHtml(it.text)}</span><span class="badge-pill mono">${escHtml(it.tag)}</span></div>`
      ).join("");
      list.querySelectorAll("[data-jump]").forEach(el => {
        el.onclick = () => { state.kbSelectedKey = el.dataset.jump; renderKeyboard(); renderKeybindingsPanel(); };
      });
    }

    if (!keyId) return;

    if (isKnob) {
      const cw = kb.remaps.find(x => x.sourceKey === "EncoderUp");
      const ccw = kb.remaps.find(x => x.sourceKey === "EncoderDown");
      const clk = kb.remaps.find(x => x.sourceKey === "EncoderClick");
      $("#knobCwTarget").value = cw?.targetKey || "MediaVolumeUp";
      $("#knobCwMod1").value = cw?.modifier1 || "";
      $("#knobCwMod2").value = cw?.modifier2 || "";
      $("#knobCcTarget").value = ccw?.targetKey || "MediaVolumeDown";
      $("#knobCcMod1").value = ccw?.modifier1 || "";
      $("#knobCcMod2").value = ccw?.modifier2 || "";
      $("#knobClickTarget").value = clk?.targetKey || "MediaMute";
      $("#knobClickMod1").value = clk?.modifier1 || "";
      $("#knobClickMod2").value = clk?.modifier2 || "";
      syncTargetModPair("#knobCwTarget", "#knobCwMod1", "#knobCwMod2");
      syncTargetModPair("#knobCcTarget", "#knobCcMod1", "#knobCcMod2");
      syncTargetModPair("#knobClickTarget", "#knobClickMod1", "#knobClickMod2");
      return;
    }

    const remap = kb.remaps.find(x => x.sourceKey === keyId);
    const mt = kb.modTaps.find(x => x.triggerKey === keyId);
    const tg = kb.toggles.find(x => x.triggerKey === keyId);
    const dks = kb.dks.find(x => x.triggerKey === keyId);
    const mac = (kb.macros || []).find(x => x.triggerKey === keyId);

    let type = "default";
    if (remap) type = "remap";
    else if (mt) type = "modtap";
    else if (tg) type = "toggle";
    else if (dks) type = "dks";
    else if (mac) type = "macro";

    $("#kbType").value = type;
    const canToggle = LAYOUTS.assignableKeys.some(x => x.id === keyId);
    const toggleOpt = $("#kbType").querySelector('option[value="toggle"]');
    if (toggleOpt) toggleOpt.disabled = !canToggle;
    if (!canToggle && type === "toggle") {
      $("#kbType").value = "default";
      type = "default";
    }
    showKbSubSection(type);

    const macroList = state.data.macros || [];
    const slotSel = $("#kbMacroSlot");
    if (macroList.length === 0) {
      slotSel.innerHTML = `<option value="">-- Create a macro below --</option>`;
      $("#kbMacroEmptyHint").hidden = false;
    } else {
      slotSel.innerHTML = macroList.map(m => `<option value="${m.slot}">#${m.slot}: ${escHtml(m.name)} (${m.events.length} steps)</option>`).join("");
      slotSel.value = String(mac?.macroSlot || macroList[0].slot);
      $("#kbMacroEmptyHint").hidden = true;
    }
    $("#kbMacroMode").value = mac?.mode || (macroList.find(m => m.slot === Number(slotSel.value))?.mode || "NoRepeat");

    const fallbackKey = canToggle ? keyId : LAYOUTS.assignableKeys[0].id;
    $("#remapTarget").value = remap?.targetKey || fallbackKey;
    $("#remapMod1").value = remap?.modifier1 || "";
    $("#remapMod2").value = remap?.modifier2 || "";
    syncRemapModifiersState();

    $("#mtTap").value = mt?.tapKey || fallbackKey;
    $("#mtHold").value = mt?.holdKey || "ShiftLeft";
    $("#mtTimeout").value = mt?.holdTimeoutMs || 200;
    $("#lblMtTimeout").textContent = `${$("#mtTimeout").value} ms`;

    $("#tgAction").value = tg?.toggleKey || fallbackKey;
    $("#tgType").value = String(tg?.toggleType ?? 1);

    $("#dksDepth").value = dks?.stageOneMm ?? 1.0;
    $("#lblDksDepth").textContent = `${Number($("#dksDepth").value).toFixed(1)} mm`;
    $("#dksS1P").value = dks?.stageOnePress?.key || "";
    $("#dksS1PC").checked = !!dks?.stageOnePress?.continuous;
    $("#dksS2P").value = dks?.stageTwoPress?.key || "";
    $("#dksS2PC").checked = !!dks?.stageTwoPress?.continuous;
    $("#dksS2R").value = dks?.stageTwoRelease?.key || "";
    $("#dksS2RC").checked = !!dks?.stageTwoRelease?.continuous;
    $("#dksS1R").value = dks?.stageOneRelease?.key || "";
    $("#dksS1RC").checked = !!dks?.stageOneRelease?.continuous;
  }

  function showKbSubSection(type) {
    ["remap", "modtap", "toggle", "dks", "macro"].forEach(t => {
      $(`#kbSection-${t}`).hidden = t !== type;
    });
  }

  function syncRemapModifiersState() {
    const tgt = $("#remapTarget").value;
    const noMods = LAYOUTS.nonModifiableOutputKeys && LAYOUTS.nonModifiableOutputKeys.has(tgt);
    $("#remapMod1").disabled = noMods;
    $("#remapMod2").disabled = noMods;
    if (noMods) {
      $("#remapMod1").value = "";
      $("#remapMod2").value = "";
    }
  }

  function renderPerformancePanel() {
    const l = curLayer();
    const pollHz = l.pollingRateHz ?? 1000;
    const rawDeb = l.debounceMs ?? 15;
    const snapDeb = Math.round(Math.min(20, Math.max(0, rawDeb)) / 5) * 5;
    $("#perfPolling").value = String(pollHz);
    $("#perfDebounce").value = String(snapDeb);
    $("#lblDebounce").textContent = snapDeb === 0 ? "0 ms (Off)" : `${snapDeb} ms`;

    const sl = state.data.sleepTimer || { enabled: false, idleMinutes: 5 };
    $("#perfSleepEnabled").checked = Boolean(sl.enabled);
    $("#perfSleepMins").value = String(Math.min(60, Math.max(1, sl.idleMinutes || 5)));
    $("#lblSleepMins").textContent = `${sl.idleMinutes || 5} min`;
    $("#perfSleepMinsRow").hidden = !sl.enabled;
    const flSl = state.status?.flashState?.sleepTimer;
    const slBadge = $("#sleepFlashBadge");
    if (slBadge) {
      if (flSl) {
        slBadge.textContent = flSl.enabled ? `${flSl.idleMinutes}m` : "Off";
        slBadge.className = `mono badge-pill ${flSl.enabled ? "ok" : ""}`;
      } else {
        slBadge.textContent = sl.enabled ? `${sl.idleMinutes}m` : "Off";
        slBadge.className = "mono badge-pill";
      }
    }
    const flMode = state.status?.flashState?.actuationModeCode;
    if (flMode != null && flMode >= 0 && flMode <= 3) {
      $("#perfActMode").value = String(flMode);
    }

    renderKeyTestStats();
    renderCalibrationPanel();
  }

  function renderPollingStats(st) {
    if (!st) return;
    state.lastPollStats = st;
    $("#btnPollStart").disabled = state.busy || st.active;
    $("#btnPollStop").disabled = state.busy || !st.active;
    $("#pollMinMs").textContent = st.minDeltaMs != null ? `${st.minDeltaMs.toFixed(3)} ms` : "-- ms";
    $("#pollP5Ms").textContent = st.p5DeltaMs != null ? `${st.p5DeltaMs.toFixed(3)} ms` : "-- ms";
    $("#pollPeakHz").textContent = st.peakHz != null ? `${st.peakHz} Hz` : "-- Hz";
    $("#pollCount").textContent = `${st.filteredEvents} (${st.totalEvents})`;
    const estBadge = $("#pollEstBadge");
    if (estBadge) {
      estBadge.textContent = st.estimatedRateHz != null ? `~${st.estimatedRateHz} Hz` : "-- Hz";
      estBadge.className = `mono badge-pill ${st.estimatedRateHz != null ? "ok" : ""}`;
    }

    const buckets = st.buckets || {};
    const maxLog = Math.log10(Math.max(1, ...Object.values(buckets)) + 1);
    $("#pollBuckets").innerHTML = Object.entries(buckets).map(([lbl, cnt]) => {
      const pct = cnt > 0 ? Math.max(4, Math.round((Math.log10(cnt + 1) / maxLog) * 100)) : 0;
      return `<div class="bucket-row"><span>${escHtml(lbl)}</span><div class="bucket-track"><div class="bucket-fill" style="width:${pct}%"></div></div><span style="text-align:right">${cnt}</span></div>`;
    }).join("");
  }

  function renderAll() {
    renderProfileSelectors();
    renderToolbarAndQuickBar();
    renderKeyboard();
    renderActuationPanel();
    renderLightingPanel();
    renderKeybindingsPanel();
    renderPerformancePanel();
    refreshDirtyButtons();
  }

  function bindEvents() {
    $("#btnMoreMenu").onclick = (e) => {
      e.stopPropagation();
      const open = $("#moreMenu").hidden;
      $("#moreMenu").hidden = !open;
      $("#btnMoreMenu").setAttribute("aria-expanded", String(open));
    };
    window.addEventListener("click", (e) => {
      if (!e.target.closest(".menu-wrap")) closeMoreMenu();
    });

    $$("[data-layout]").forEach(btn => {
      btn.onclick = () => {
        closeMoreMenu();
        setActiveLayout(btn.dataset.layout);
      };
    });

    $$(".tab-btn").forEach(btn => {
      btn.onclick = async () => {
        if (btn.dataset.tab === state.activeTab) return;
        if (cal.stage === "scan") {
          if (!confirm("Calibration scan is still active on the keyboard. Save and finish calibration before switching tabs?")) return;
          const ok = await finishGuidedCalibration(false);
          if (!ok) return;
        }
        if (state.activeTab === "keybindings" && btn.dataset.tab !== "keybindings") {
          stopMacroRecording();
        }
        if (state.activeTab === "performance" && btn.dataset.tab !== "performance" && keyTest.active) {
          keyTest.active = false;
          keyTest.down.clear();
          $("#toggleKeyTest").checked = false;
        }
        state.activeTab = btn.dataset.tab;
        $$(".tab-btn").forEach(b => b.classList.toggle("active", b === btn));
        $$(".panel").forEach(p => p.classList.toggle("active", p.id === `panel-${state.activeTab}`));
        renderToolbarAndQuickBar();
        renderKeyboard();
      };
    });

    $$("[data-profile]").forEach(btn => {
      btn.onclick = () => {
        state.data.activeProfileIndex = Number(btn.dataset.profile);
        state.selectedKeys.clear();
        state.kbSelectedKey = null;
        saveLocalOnly().catch(() => {});
        renderAll();
      };
    });
    $$("[data-layer]").forEach(btn => {
      btn.onclick = () => {
        curProfile().activeLayerIndex = Number(btn.dataset.layer);
        state.selectedKeys.clear();
        state.kbSelectedKey = null;
        saveLocalOnly().catch(() => {});
        renderAll();
      };
    });

    $("#btnSwitchHw").onclick = async () => {
      setBusy(true, "Switching hardware slot...");
      try {
        const res = await api.send("POST", "/api/profile/activate", {
          profileIndex: state.data.activeProfileIndex,
          layerIndex: curProfile().activeLayerIndex
        });
        toast(res.message, res.success ? "ok" : "err");
        await refreshStatus(false, true);
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#btnWebHidConnect").onclick = async () => {
      if (!webHid) return;
      try {
        if (webHid.isConnected()) {
          if (cal.stage === "scan") {
            await finishGuidedCalibration(true);
          }
          await webHid.disconnect();
          await refreshStatus(false, false);
          toast("Keyboard disconnected.");
        } else {
          const ok = await webHid.connect();
          if (ok) await syncFromHardware(true);
        }
      } catch (err) {
        if (err && err.isLinuxUdev) {
          openModal("modalSectionUdev", "Linux WebHID Permission Setup");
        }
        toast(err.message || "WebHID connection failed.", "err");
      }
    };

    $("#modalClose").onclick = closeModal;
    $("#modalBackdrop").onclick = (e) => {
      if (e.target === $("#modalBackdrop")) closeModal();
    };
    $("#btnCopyProbe").onclick = () => copyText($("#probeOutput").textContent, "Diagnostic report copied.");
    $("#btnCopyUdev").onclick = () => copyText($("#udevCmd").textContent, "udev setup command copied.");

    $("#btnProbeBoard").onclick = async () => {
      closeMoreMenu();
      try {
        let res;
        if (webHid) {
          res = await webHid.probeUnsupportedBoard();
          if (!res) return;
        } else {
          res = await api.get("/api/hardware/probe");
        }
        $("#probeSummary").textContent = `${res.message} Copy this block into a Board Support issue on GitHub to help add ISO, Wireless, or new board revisions.`;
        $("#probeOutput").textContent = res.issueMarkdown || "No devices found.";
        openModal("modalSectionProbe", "Board Probe (VID:PID & HID Collections)");
      } catch (err) {
        toast(`Board probe failed: ${err.message || err}`, "err");
      }
    };

    $("#btnCopySlot").onclick = () => {
      closeMoreMenu();
      const pIdx = state.data.activeProfileIndex;
      const lIdx = curProfile().activeLayerIndex;
      $("#copySourceLbl").textContent = `Source: Profile ${pIdx + 1} / Layer ${lIdx + 1}`;
      $("#copyScope").value = "layer";
      $("#copyTargetProfile").value = String(pIdx);
      $("#copyTargetLayer").value = String((lIdx + 1) % 3);
      $("#copyTargetLayerWrap").hidden = false;
      openModal("modalSectionCopy", "Copy Profile / Layer");
    };
    $("#copyScope").onchange = (e) => {
      $("#copyTargetLayerWrap").hidden = e.target.value === "profile";
    };
    $("#btnConfirmCopy").onclick = () => {
      const scope = $("#copyScope").value;
      const srcP = state.data.activeProfileIndex;
      const srcL = curProfile().activeLayerIndex;
      const dstP = Number($("#copyTargetProfile").value);
      const dstL = Number($("#copyTargetLayer").value);
      if (scope === "profile") {
        if (dstP === srcP) {
          toast("Pick a different target profile.", "err");
          return;
        }
        pushHistory();
        const cloned = structuredClone(state.data.profiles[srcP]);
        cloned.index = dstP;
        cloned.name = `Profile ${dstP + 1}`;
        state.data.profiles[dstP] = cloned;
        state.dirty.lighting.add(String(dstP));
        for (let i = 0; i < 3; i++) {
          state.dirty.actuation.add(`${dstP}:${i}`);
          state.dirty.keybindings.add(`${dstP}:${i}`);
        }
        saveLocalOnly().catch(() => {});
        closeModal();
        renderAll();
        toast(`Copied Profile ${srcP + 1} to Profile ${dstP + 1}.`, "ok");
      } else {
        if (dstP === srcP && dstL === srcL) {
          toast("Pick a different target profile or layer.", "err");
          return;
        }
        pushHistory();
        const clonedLayer = structuredClone(state.data.profiles[srcP].layers[srcL]);
        clonedLayer.index = dstL;
        state.data.profiles[dstP].layers[dstL] = clonedLayer;
        state.dirty.actuation.add(`${dstP}:${dstL}`);
        state.dirty.keybindings.add(`${dstP}:${dstL}`);
        saveLocalOnly().catch(() => {});
        closeModal();
        renderAll();
        toast(`Copied P${srcP + 1}/L${srcL + 1} to P${dstP + 1}/L${dstL + 1}.`, "ok");
      }
    };

    $("#btnResetLocalProfiles").onclick = async () => {
      closeMoreMenu();
      if (!confirm("Reset all 3 local profiles back to clean 2.0 mm stock defaults? Nothing is written to the keyboard until you save.")) return;
      const prevSnap = takeSnapshot();
      try {
        state.data = await api.send("POST", "/api/profiles/reset");
        pushSnapshot(prevSnap);
        state.selectedKeys.clear();
        state.kbSelectedKey = null;
        state.pendingClearedKeys.clear();
        state.dirty.actuation.clear();
        state.dirty.lighting.clear();
        state.dirty.keybindings.clear();
        renderAll();
        toast("Local profiles reset to stock 2.0 mm defaults.", "ok");
      } catch (err) {
        toast(`Reset failed: ${err.message}`, "err");
      }
    };

    $("#toggleKeyTest").onchange = (e) => {
      keyTest.active = e.target.checked;
      if (keyTest.active) e.target.blur();
      if (!keyTest.active) keyTest.down.clear();
      renderToolbarAndQuickBar();
      renderKeyboard();
      renderKeyTestStats();
    };
    $("#btnKeyTestReset").onclick = resetKeyTest;

    $("#btnReadFlash").onclick = () => syncFromHardware(true);
    $("#btnImportCore").onclick = async () => {
      closeMoreMenu();
      if (state.busy) return;
      if (!confirm("Import profiles, actuation, per-key RGB, and keybindings from Glorious CORE? Local Studio profiles will be replaced (nothing is written to the keyboard until you save).")) return;
      setBusy(true, "Importing Glorious CORE datastore...");
      try {
        const res = await api.send("POST", "/api/import/core");
        if (!res.success || !res.data) throw new Error(res.message || "CORE import failed");
        pushHistory();
        state.data = res.data;
        state.selectedKeys.clear();
        state.kbSelectedKey = null;
        state.pendingClearedKeys.clear();
        state.dirty.actuation.clear();
        state.dirty.lighting.clear();
        state.dirty.keybindings.clear();
        markDirty("actuation", true);
        markDirty("lighting", true);
        markDirty("keybindings", true);
        renderAll();
        toast(res.message, "ok");
      } catch (err) { toast(`CORE import failed: ${err.message}`, "err"); }
      finally { setBusy(false); }
    };
    $("#btnExport").onclick = () => {
      closeMoreMenu();
      if (webHid) webHid.exportProfiles();
      else window.location.href = "/api/export";
    };
    $("#inputImport").onchange = async (e) => {
      closeMoreMenu();
      if (state.busy) {
        e.target.value = "";
        return;
      }
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        const imported = await api.send("POST", "/api/import", parsed);
        pushHistory();
        state.data = imported;
        state.selectedKeys.clear();
        state.kbSelectedKey = null;
        state.pendingClearedKeys.clear();
        state.dirty.actuation.clear();
        state.dirty.lighting.clear();
        state.dirty.keybindings.clear();
        markDirty("actuation", true);
        markDirty("lighting", true);
        markDirty("keybindings", true);
        renderAll();
        toast("Imported profiles JSON.");
      } catch (err) { toast(`Import failed: ${err.message}`, "err"); }
      e.target.value = "";
    };

    $("#btnToggleLog").onclick = () => { closeMoreMenu(); $("#logDrawer").hidden = !$("#logDrawer").hidden; };
    $("#btnCloseLog").onclick = () => { $("#logDrawer").hidden = true; };
    $("#btnClearLog").onclick = () => { $("#logBody").textContent = ""; };

    $("#toggleViz").onchange = async (e) => {
      const enabled = e.target.checked;
      if (state.busy) {
        e.target.checked = !enabled;
        return;
      }
      $("#travelBody").hidden = !enabled;
      try {
        const res = await api.send("POST", "/api/visualization", { enabled });
        if (!res.success) {
          e.target.checked = !enabled;
          $("#travelBody").hidden = enabled;
          toast(res.message, "err");
        } else {
          if (state.status) state.status.visualizationActive = enabled;
          if (!enabled) {
            $("#travelFill").style.width = "0%";
            $("#travelMm").textContent = "0.0 mm";
            $("#travelRaw").textContent = "raw 0 / 40";
          }
        }
      } catch (err) {
        e.target.checked = !enabled;
        $("#travelBody").hidden = enabled;
        toast(err.message, "err");
      }
    };

    window.addEventListener("mouseup", () => {
      endGestureHistory();
      cal.isDraggingMark = false;
      if (state.isDraggingPaint) {
        state.isDraggingPaint = false;
        saveLocalOnly().catch(() => {});
      }
    });

    document.addEventListener("visibilitychange", () => {
      syncLightingPreviewLoop();
    });

    window.addEventListener("beforeunload", (e) => {
      if (cal.stage === "scan") {
        e.preventDefault();
        e.returnValue = "";
      }
    });

    window.addEventListener("blur", () => {
      stopMacroRecording();
      if (keyTest.active && keyTest.down.size > 0) {
        const held = [...keyTest.down];
        keyTest.down.clear();
        if (state.activeTab === "performance") held.forEach(updateKeyTestVisual);
      }
    });

    const MOUSE_BUTTON_TO_KEY = {
      0: "MouseLeft",
      1: "MouseMiddle",
      2: "MouseRight",
      3: "MouseBack",
      4: "MouseForward"
    };

    const recordMacroInput = (keyId, isPress) => {
      const P = window.GMMK3_PROTOCOL;
      const m = getSelectedMacro();
      if (!m || !P || !Object.prototype.hasOwnProperty.call(P.HID_KEY_CODE_MAP, keyId) || keyId === "None") return false;
      const now = performance.now();
      const prev = m.events.length > 0 ? m.events[m.events.length - 1] : null;
      const nextPrevDelay = (prev && macroUi.lastTs > 0) ? Math.min(65535, Math.max(1, Math.round(now - macroUi.lastTs))) : null;
      const curBytes = calcMacroByteLength(m);
      const prevExtra = (prev && nextPrevDelay !== null && prev.delayMs <= 127 && nextPrevDelay > 127) ? 2 : 0;
      const projected = (curBytes === 0 ? 4 : curBytes) + prevExtra + 2;
      if (projected > 280) {
        stopMacroRecording();
        toast("Macro reached 280-byte firmware limit.", "warn");
        return true;
      }
      if (!macroUi.didPushHistory) {
        pushHistory();
        macroUi.didPushHistory = true;
      }
      if (prev && nextPrevDelay !== null) prev.delayMs = nextPrevDelay;
      m.events.push({ key: keyId, press: isPress, delayMs: 20 });
      macroUi.lastTs = now;
      markMacroDirtyIfBound(m.slot);
      saveLocalOnly().catch(() => {});
      renderMacroPanel();
      return true;
    };

    const recordMacroKey = (e, isPress) => {
      const tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
      if (!recordMacroInput(e.code, isPress)) return false;
      e.preventDefault();
      return true;
    };

    const mousePadEl = $("#macroMousePad");
    if (mousePadEl) {
      mousePadEl.addEventListener("mousedown", (e) => {
        if (!macroUi.recording || state.activeTab !== "keybindings") return;
        const keyId = MOUSE_BUTTON_TO_KEY[e.button];
        if (!keyId) return;
        e.preventDefault();
        macroUi.mouseDownButtons.add(e.button);
        recordMacroInput(keyId, true);
      });
      mousePadEl.addEventListener("contextmenu", (e) => {
        if (macroUi.recording && state.activeTab === "keybindings") e.preventDefault();
      });
      mousePadEl.addEventListener("auxclick", (e) => {
        if (macroUi.recording && state.activeTab === "keybindings") e.preventDefault();
      });
    }

    window.addEventListener("mouseup", (e) => {
      if (!macroUi.mouseDownButtons.has(e.button)) return;
      macroUi.mouseDownButtons.delete(e.button);
      if (!macroUi.recording || state.activeTab !== "keybindings") return;
      const keyId = MOUSE_BUTTON_TO_KEY[e.button];
      if (!keyId) return;
      e.preventDefault();
      recordMacroInput(keyId, false);
    });

    window.addEventListener("keyup", (e) => {
      if (macroUi.recording && state.activeTab === "keybindings") {
        if (recordMacroKey(e, false)) return;
      }
      if (!keyTest.active || state.activeTab !== "performance") return;
      keyTest.down.delete(e.code);
      if (fx.keyMap.has(e.code)) {
        e.preventDefault();
        keyTest.lastUpTs.set(e.code, performance.now());
        updateKeyTestVisual(e.code);
      }
    });

    window.addEventListener("keydown", (e) => {
      if (!$("#modalBackdrop").hidden) {
        if (e.key === "Escape") closeModal();
        return;
      }
      if (macroUi.recording && state.activeTab === "keybindings") {
        if (e.repeat) {
          const tag = e.target && e.target.tagName;
          if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") e.preventDefault();
          return;
        }
        if (recordMacroKey(e, true)) return;
      }
      if (cal.stage === "scan" && state.activeTab === "performance") {
        if (e.code === "F12" && (e.ctrlKey || e.shiftKey)) return;
        if (fx.keyMap.has(e.code) || e.code === "F5" || e.code === "Enter" || e.code === "Space" || e.code === "NumpadEnter") {
          e.preventDefault();
        }
        return;
      }
      if (keyTest.active && state.activeTab === "performance") {
        if (e.code === "F12" && (e.ctrlKey || e.shiftKey)) return;
        if (fx.keyMap.has(e.code) || e.code === "F5" || e.code === "Enter" || e.code === "Space" || e.code === "NumpadEnter") {
          e.preventDefault();
        }
        if (e.repeat) return;
        const now = performance.now();
        const prevUp = keyTest.lastUpTs.get(e.code);
        if (prevUp !== undefined) {
          const dt = now - prevUp;
          if (dt >= 0 && dt < 20) {
            keyTest.chatter.set(e.code, dt);
            keyTest.lastChatterMsg = `Chatter on ${e.code}: ${dt.toFixed(1)} ms after release`;
            appendLog(keyTest.lastChatterMsg);
          }
        }
        keyTest.down.add(e.code);
        if (fx.keyMap.has(e.code)) {
          keyTest.tested.add(e.code);
          keyTest.counts.set(e.code, (keyTest.counts.get(e.code) || 0) + 1);
        }
        keyTest.totalPresses++;
        keyTest.lastKey = e.code;
        updateKeyTestVisual(e.code);
        renderKeyTestStats();
        return;
      }
      if (e.key === "Escape") {
        closeMoreMenu();
        if (state.activeTab === "actuation" && state.selectedKeys.size > 0) {
          state.selectedKeys.clear();
          renderKeyboard();
          renderActuationPanel();
        }
      }
      const isTextInput = (e.target.tagName === "INPUT" && (e.target.type === "text" || e.target.type === "search")) || e.target.tagName === "TEXTAREA";
      if (!isTextInput && (e.ctrlKey || e.metaKey) && !e.altKey) {
        const kLow = e.key.toLowerCase();
        if (kLow === "z" && !e.shiftKey) {
          e.preventDefault();
          applyUndo();
          return;
        }
        if (kLow === "y" || (kLow === "z" && e.shiftKey)) {
          e.preventDefault();
          applyRedo();
          return;
        }
      }
      const isBaseEffectSelect = e.target.id === "baseEffect";
      if (e.target.tagName === "INPUT" || (e.target.tagName === "SELECT" && !isBaseEffectSelect)) return;
      if (!isBaseEffectSelect && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && state.activeTab === "actuation") {
        e.preventDefault();
        curBoard().keys.filter(k => !k.decor).forEach(k => state.selectedKeys.add(k.id));
        renderKeyboard();
        renderActuationPanel();
      } else if (state.activeTab === "lighting" && state.livePreview && state.data && !e.repeat) {
        if (REACTIVE_EFFECTS.has(curProfile().baseLighting.effect)) {
          if (isBaseEffectSelect && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Escape", "Tab"].includes(e.key)) return;
          const hit = fx.keyMap.get(e.code);
          if (hit) {
            if (isBaseEffectSelect) e.preventDefault();
            pushReactivePulse(hit, performance.now(), true);
            renderLightingFrame(performance.now());
          }
        }
      }
    });

    $$("[data-act-preset]").forEach(btn => {
      btn.onclick = () => {
        const p = ACTUATION_PRESETS[btn.dataset.actPreset];
        if (!p) return;
        pushHistory();
        curLayer().actuation = {
          deadzoneMm: p.deadzoneMm,
          global: { ...p.global },
          perKey: p.perKey.map(x => ({ ...x }))
        };
        state.selectedKeys.clear();
        markDirty("actuation", true);
        saveLocalOnly().catch(() => {});
        renderKeyboard();
        renderActuationPanel();
        toast(`Loaded ${p.label} preset.`);
      };
    });

    $$("[data-light-preset]").forEach(btn => {
      btn.onclick = () => {
        const p = LIGHTING_PRESETS[btn.dataset.lightPreset];
        if (!p) return;
        pushHistory();
        curProfile().baseLighting = { ...p.base };
        curProfile().perKeyLighting = {
          brightness: p.perKey.brightness,
          keys: p.perKey.keys.map(x => ({ ...x }))
        };
        markDirty("lighting", true);
        saveLocalOnly().catch(() => {});
        renderToolbarAndQuickBar();
        renderKeyboard();
        renderLightingPanel();
        toast(`Loaded ${p.label} preset.`);
      };
    });

    $("#actPress").oninput = (e) => { beginGestureHistory(); updateCurrentActuationValues({ pressMm: Number(e.target.value) }); };
    $("#actPress").onchange = () => { endGestureHistory(); saveLocalOnly().catch(() => {}); };

    $("#actRt").onchange = (e) => {
      pushHistory();
      updateCurrentActuationValues({ rapidTrigger: e.target.checked });
      saveLocalOnly().catch(() => {});
    };
    $("#actRtPress").oninput = (e) => { beginGestureHistory(); updateCurrentActuationValues({ rtPressMm: Number(e.target.value) }); };
    $("#actRtPress").onchange = () => { endGestureHistory(); saveLocalOnly().catch(() => {}); };

    $("#actRtRelease").oninput = (e) => { beginGestureHistory(); updateCurrentActuationValues({ rtReleaseMm: Number(e.target.value) }); };
    $("#actRtRelease").onchange = () => { endGestureHistory(); saveLocalOnly().catch(() => {}); };

    $("#globalDeadzone").oninput = (e) => {
      beginGestureHistory();
      curLayer().actuation.deadzoneMm = Number(e.target.value);
      markDirty("actuation", true);
      renderActuationPanel();
    };
    $("#globalDeadzone").onchange = () => { endGestureHistory(); saveLocalOnly().catch(() => {}); };

    $("#btnClearSelection").onclick = () => {
      state.selectedKeys.clear();
      renderKeyboard();
      renderActuationPanel();
    };

    $("#btnClearKeyOverride").onclick = () => {
      pushHistory();
      const act = curLayer().actuation;
      act.perKey = act.perKey.filter(x => !state.selectedKeys.has(x.key));
      markDirty("actuation", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderActuationPanel();
      toast("Selected keys reset to Global.");
    };

    $("#btnClearAllOverrides").onclick = () => {
      const act = curLayer().actuation;
      if (act.perKey.length === 0) return;
      pushHistory();
      act.perKey = [];
      markDirty("actuation", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderActuationPanel();
      toast("Cleared all per-key overrides.");
    };

    $("#btnFlashActuation").onclick = async () => {
      setBusy(true, "Flashing actuation...");
      try {
        const res = await api.send("POST", "/api/apply/actuation", state.data);
        if (res.success) {
          markDirty("actuation", false);
          await refreshStatus(false, true);
        }
        toast(res.message, res.success ? "ok" : "err");
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#baseEffect").onchange = (e) => {
      pushHistory();
      const b = curProfile().baseLighting;
      b.effect = e.target.value;
      if (b.effect === "LEDOFF") {
        b.brightness = 0;
      } else {
        if ((b.brightness ?? 0) === 0) b.brightness = 75;
        if (!MULTICOLOR_ONLY_EFFECTS.has(b.effect) && safeHex(b.color, "#000000").toUpperCase() === "#000000") {
          b.color = "#E6EDF7";
        }
      }
      if (b.effect === "NormallyOn") b.multicolor = false;
      else if (MULTICOLOR_ONLY_EFFECTS.has(b.effect)) b.multicolor = true;
      fx.pulses = [];
      if (REACTIVE_EFFECTS.has(b.effect)) {
        fx.lastUserPulseTs = 0;
        spawnDemoPulse(performance.now(), true);
      }
      markDirty("lighting", true);
      saveLocalOnly().catch(() => {});
      renderToolbarAndQuickBar();
      renderKeyboard();
      renderLightingPanel();
    };
    $("#baseColor").oninput = (e) => {
      beginGestureHistory();
      curProfile().baseLighting.color = e.target.value.toUpperCase();
      $("#baseColorHex").value = curProfile().baseLighting.color;
      markDirty("lighting", true);
      renderKeyboard();
      renderLightingPanel();
    };
    $("#baseColor").onchange = () => { endGestureHistory(); saveLocalOnly().catch(() => {}); };
    $("#baseColorHex").onchange = (e) => {
      if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
        pushHistory();
        curProfile().baseLighting.color = e.target.value.toUpperCase();
        $("#baseColor").value = curProfile().baseLighting.color;
        markDirty("lighting", true);
        saveLocalOnly().catch(() => {});
        renderKeyboard();
        renderLightingPanel();
      } else {
        e.target.value = safeHex(curProfile().baseLighting.color, "#E6EDF7").toUpperCase();
      }
    };
    $("#baseMulticolor").onchange = (e) => {
      pushHistory();
      curProfile().baseLighting.multicolor = e.target.checked;
      markDirty("lighting", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderLightingPanel();
    };
    $("#baseBrightness").oninput = (e) => {
      beginGestureHistory();
      curProfile().baseLighting.brightness = Number(e.target.value);
      $("#lblBaseBright").textContent = `${e.target.value}%`;
      markDirty("lighting", true);
      renderKeyboard();
      renderLightingPanel();
    };
    $("#baseBrightness").onchange = () => { endGestureHistory(); saveLocalOnly().catch(() => {}); };
    $("#baseSpeed").oninput = (e) => {
      beginGestureHistory();
      curProfile().baseLighting.speed = Number(e.target.value);
      $("#lblBaseSpeed").textContent = `${e.target.value}%`;
      markDirty("lighting", true);
      renderLightingPanel();
    };
    $("#baseSpeed").onchange = () => { endGestureHistory(); saveLocalOnly().catch(() => {}); };

    $("#btnBrushAdd").onclick = () => { state.brushMode = "paint"; renderLightingPanel(); renderToolbarAndQuickBar(); };
    $("#btnBrushErase").onclick = () => { state.brushMode = "erase"; renderLightingPanel(); renderToolbarAndQuickBar(); };
    $("#brushColor").oninput = (e) => { state.brushColor = e.target.value.toUpperCase(); $("#brushColorHex").value = state.brushColor; };
    $("#brushColorHex").onchange = (e) => {
      if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
        state.brushColor = e.target.value.toUpperCase();
        $("#brushColor").value = state.brushColor;
      } else {
        e.target.value = state.brushColor.toUpperCase();
      }
    };
    $("#brushBreathing").onchange = (e) => { state.brushBreathing = e.target.checked; };
    $("#perKeyBrightness").oninput = (e) => {
      beginGestureHistory();
      curProfile().perKeyLighting.brightness = Number(e.target.value);
      $("#lblPerKeyBright").textContent = `${e.target.value}%`;
      markDirty("lighting", true);
      renderKeyboard();
    };
    $("#perKeyBrightness").onchange = () => { endGestureHistory(); saveLocalOnly().catch(() => {}); };

    const swatches = ["#FF3B30", "#FF9500", "#FFD60A", "#30D158", "#0A84FF", "#BF5AF2", "#FF2D55", "#FFFFFF", "#00E5FF"];
    $("#brushSwatches").innerHTML = swatches.map(c => `<button class="swatch" style="background:${c}" data-sw="${c}" title="${c}"></button>`).join("");
    $$("[data-sw]").forEach(btn => {
      btn.onclick = () => {
        state.brushColor = btn.dataset.sw;
        state.brushMode = "paint";
        renderLightingPanel();
        renderToolbarAndQuickBar();
      };
    });

    $("#btnPaintAllKeys").onclick = () => {
      const keys = curBoard().keys.filter(k => !k.decor).map(k => k.id);
      if (keys.length === 0) return;
      state.brushMode = "paint";
      pushHistory();
      applyBrushToKeys(keys);
      saveLocalOnly().catch(() => {});
      renderLightingPanel();
      renderToolbarAndQuickBar();
      toast(`Painted all ${keys.length} keys ${state.brushColor}. Adjust Base above for separate sidebar color and brightness.`);
    };

    $("#btnClearPerKeyLed").onclick = () => {
      if (curProfile().perKeyLighting.keys.length === 0) return;
      pushHistory();
      curProfile().perKeyLighting.keys = [];
      markDirty("lighting", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderLightingPanel();
    };

    const flashLight = async (query, label) => {
      setBusy(true, label);
      try {
        const res = await api.send("POST", `/api/apply/lighting${query}`, state.data);
        if (res.success) {
          if (!query) markDirty("lighting", false);
          if (query !== "?perKeyOnly=true") await refreshStatus(false, true);
        }
        toast(res.message, res.success ? "ok" : "err");
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };
    $("#btnFlashAllLight").onclick = () => flashLight("", "Flashing lighting...");

    $("#kbType").onchange = (e) => showKbSubSection(e.target.value);
    $("#remapTarget").onchange = syncRemapModifiersState;
    $("#mtTimeout").oninput = (e) => { $("#lblMtTimeout").textContent = `${e.target.value} ms`; };
    $("#dksDepth").oninput = (e) => { $("#lblDksDepth").textContent = `${Number(e.target.value).toFixed(1)} mm`; };

    $("#btnSaveKbLocal").onclick = () => {
      const keyId = state.kbSelectedKey;
      if (!keyId) return;
      const kb = curLayer().keybindings;
      const wasBound = kb.remaps.some(x => x.sourceKey === keyId)
        || kb.modTaps.some(x => x.triggerKey === keyId)
        || kb.toggles.some(x => x.triggerKey === keyId)
        || kb.dks.some(x => x.triggerKey === keyId)
        || (kb.macros || []).some(x => x.triggerKey === keyId);
      const slotScope = `${state.data.activeProfileIndex}:${curProfile().activeLayerIndex}:${keyId}`;
      const t = $("#kbType").value;
      if (t === "remap" && !$("#remapTarget").value) {
        toast("Pick an output key for Key Remap.", "err");
        return;
      }
      if (t === "modtap" && !$("#mtTap").value) {
        toast("Pick a tap action for Mod-Tap.", "err");
        return;
      }
      if (t === "toggle" && (!$("#tgAction").value || !LAYOUTS.assignableKeys.some(x => x.id === keyId))) {
        toast("Toggle mode is not supported on this key.", "err");
        return;
      }
      if (t === "dks") {
        const hasAny = Boolean($("#dksS1P").value || $("#dksS2P").value || $("#dksS2R").value || $("#dksS1R").value);
        if (!hasAny) {
          toast("Assign at least one DKS stage action (or pick Default).", "err");
          return;
        }
      }
      if (t === "macro") {
        const slot = Number($("#kbMacroSlot").value);
        const def = (state.data.macros || []).find(m => m.slot === slot);
        if (!def || def.events.length === 0) {
          toast("Create a macro with at least one key step below first.", "err");
          return;
        }
      }

      pushHistory();
      kb.remaps = kb.remaps.filter(x => x.sourceKey !== keyId);
      kb.modTaps = kb.modTaps.filter(x => x.triggerKey !== keyId);
      kb.toggles = kb.toggles.filter(x => x.triggerKey !== keyId);
      kb.dks = kb.dks.filter(x => x.triggerKey !== keyId);
      kb.macros = (kb.macros || []).filter(x => x.triggerKey !== keyId);

      if (t === "default") {
        if (wasBound) state.pendingClearedKeys.add(slotScope);
      } else {
        state.pendingClearedKeys.delete(slotScope);
      }
      if (t === "remap") {
        const tgt = $("#remapTarget").value;
        const noMods = LAYOUTS.nonModifiableOutputKeys && LAYOUTS.nonModifiableOutputKeys.has(tgt);
        kb.remaps.push({
          sourceKey: keyId,
          targetKey: tgt,
          modifier1: noMods ? null : ($("#remapMod1").value || null),
          modifier2: noMods ? null : ($("#remapMod2").value || null)
        });
      } else if (t === "modtap") {
        kb.modTaps.push({
          triggerKey: keyId,
          tapKey: $("#mtTap").value,
          holdKey: $("#mtHold").value,
          holdTimeoutMs: Number($("#mtTimeout").value)
        });
      } else if (t === "toggle") {
        kb.toggles.push({
          triggerKey: keyId,
          toggleKey: $("#tgAction").value,
          toggleType: Number($("#tgType").value)
        });
      } else if (t === "dks") {
        const pt = (sel, chk) => {
          const k = $(sel).value;
          return k ? { key: k, continuous: $(chk).checked } : null;
        };
        kb.dks.push({
          triggerKey: keyId,
          stageOneMm: Number($("#dksDepth").value),
          stageOnePress: pt("#dksS1P", "#dksS1PC"),
          stageTwoPress: pt("#dksS2P", "#dksS2PC"),
          stageTwoRelease: pt("#dksS2R", "#dksS2RC"),
          stageOneRelease: pt("#dksS1R", "#dksS1RC")
        });
      } else if (t === "macro") {
        kb.macros.push({
          triggerKey: keyId,
          macroSlot: Number($("#kbMacroSlot").value),
          mode: $("#kbMacroMode").value || "NoRepeat"
        });
      }

      markDirty("keybindings", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderKeybindingsPanel();
      toast(`Updated ${keyId}.`);
    };

    $("#btnResetKeyHw").onclick = async () => {
      if (!state.kbSelectedKey || state.kbSelectedKey === "RotaryEncoder") return;
      setBusy(true, `Resetting ${state.kbSelectedKey}...`);
      try {
        const res = await api.send("POST", "/api/keybindings/clear", {
          profileIndex: state.data.activeProfileIndex,
          layerIndex: curProfile().activeLayerIndex,
          key: state.kbSelectedKey
        });
        if (res.success) {
          state.pendingClearedKeys.delete(`${state.data.activeProfileIndex}:${curProfile().activeLayerIndex}:${state.kbSelectedKey}`);
        }
        toast(res.message, res.success ? "ok" : "err");
        state.data = await api.get("/api/profiles");
        renderAll();
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#knobCwTarget").onchange = () => syncTargetModPair("#knobCwTarget", "#knobCwMod1", "#knobCwMod2");
    $("#knobCcTarget").onchange = () => syncTargetModPair("#knobCcTarget", "#knobCcMod1", "#knobCcMod2");
    $("#knobClickTarget").onchange = () => syncTargetModPair("#knobClickTarget", "#knobClickMod1", "#knobClickMod2");

    $$("[data-knob-preset]").forEach(btn => {
      btn.onclick = () => {
        const p = KNOB_PRESETS[btn.dataset.knobPreset];
        if (!p) return;
        $("#knobCwTarget").value = p.cw[0];
        $("#knobCwMod1").value = p.cw[1];
        $("#knobCwMod2").value = p.cw[2];
        $("#knobCcTarget").value = p.ccw[0];
        $("#knobCcMod1").value = p.ccw[1];
        $("#knobCcMod2").value = p.ccw[2];
        if (p.click) {
          $("#knobClickTarget").value = p.click[0];
          $("#knobClickMod1").value = p.click[1];
          $("#knobClickMod2").value = p.click[2];
          syncTargetModPair("#knobClickTarget", "#knobClickMod1", "#knobClickMod2");
        }
        syncTargetModPair("#knobCwTarget", "#knobCwMod1", "#knobCwMod2");
        syncTargetModPair("#knobCcTarget", "#knobCcMod1", "#knobCcMod2");
        toast(`Selected ${p.label} knob preset. Click Update Knob to apply.`);
      };
    });

    $("#btnSaveKnobLocal").onclick = () => {
      const kb = curLayer().keybindings;
      const cwTgt = $("#knobCwTarget").value;
      const ccTgt = $("#knobCcTarget").value;
      const clkTgt = $("#knobClickTarget").value;
      if (!cwTgt || !ccTgt || !clkTgt) {
        toast("Pick output actions for Rotate Right, Rotate Left, and Knob Press.", "err");
        return;
      }
      pushHistory();
      kb.remaps = kb.remaps.filter(x => x.sourceKey !== "EncoderUp" && x.sourceKey !== "EncoderDown" && x.sourceKey !== "EncoderClick");
      const addKnobBind = (src, tgtSel, m1Sel, m2Sel) => {
        const tgt = $(tgtSel).value;
        if (!tgt) return;
        const noMods = LAYOUTS.nonModifiableOutputKeys && LAYOUTS.nonModifiableOutputKeys.has(tgt);
        kb.remaps.push({
          sourceKey: src,
          targetKey: tgt,
          modifier1: noMods ? null : ($(m1Sel).value || null),
          modifier2: noMods ? null : ($(m2Sel).value || null)
        });
      };
      addKnobBind("EncoderUp", "#knobCwTarget", "#knobCwMod1", "#knobCwMod2");
      addKnobBind("EncoderDown", "#knobCcTarget", "#knobCcMod1", "#knobCcMod2");
      addKnobBind("EncoderClick", "#knobClickTarget", "#knobClickMod1", "#knobClickMod2");
      const prefix = `${state.data.activeProfileIndex}:${curProfile().activeLayerIndex}:`;
      state.pendingClearedKeys.delete(`${prefix}RotaryEncoder`);
      state.pendingClearedKeys.delete(`${prefix}EncoderUp`);
      state.pendingClearedKeys.delete(`${prefix}EncoderDown`);
      state.pendingClearedKeys.delete(`${prefix}EncoderClick`);
      markDirty("keybindings", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderKeybindingsPanel();
      toast("Updated Knob bindings. Click Save Keybindings to flash.");
    };

    $("#btnResetKnobHw").onclick = async () => {
      setBusy(true, "Restoring Knob defaults (Volume)...");
      try {
        const res = await api.send("POST", "/api/keybindings/clear", {
          profileIndex: state.data.activeProfileIndex,
          layerIndex: curProfile().activeLayerIndex,
          key: "RotaryEncoder"
        });
        toast(res.message, res.success ? "ok" : "err");
        state.data = await api.get("/api/profiles");
        renderAll();
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#btnFlashKeybindings").onclick = async () => {
      stopMacroRecording();
      setBusy(true, "Flashing keybindings...");
      try {
        const prefix = `${state.data.activeProfileIndex}:${curProfile().activeLayerIndex}:`;
        for (const entry of [...state.pendingClearedKeys]) {
          if (!entry.startsWith(prefix)) continue;
          const clearedKey = entry.slice(prefix.length);
          const clrRes = await api.send("POST", "/api/keybindings/clear", {
            profileIndex: state.data.activeProfileIndex,
            layerIndex: curProfile().activeLayerIndex,
            key: clearedKey
          });
          if (!clrRes.success) throw new Error(clrRes.message);
          state.pendingClearedKeys.delete(entry);
        }
        const res = await api.send("POST", "/api/apply/keybindings", state.data);
        if (res.success) markDirty("keybindings", false);
        toast(res.message, res.success ? "ok" : "err");
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#btnMacroNew").onclick = () => {
      stopMacroRecording();
      const list = state.data.macros || (state.data.macros = []);
      if (list.length >= 16) return;
      let slot = 1;
      while (list.some(m => m.slot === slot) && slot <= 16) slot++;
      pushHistory();
      list.push({ slot, name: `Macro ${slot}`, mode: "NoRepeat", repeatCount: 1, events: [] });
      list.sort((a, b) => a.slot - b.slot);
      macroUi.selectedSlot = slot;
      saveLocalOnly().catch(() => {});
      renderKeybindingsPanel();
      toast(`Created Macro #${slot}.`);
    };
    $("#macroSelect").onchange = (e) => {
      stopMacroRecording();
      macroUi.selectedSlot = Number(e.target.value);
      renderMacroPanel();
    };
    $("#btnMacroDelete").onclick = () => {
      stopMacroRecording();
      const m = getSelectedMacro();
      if (!m) return;
      if (!confirm(`Delete Macro #${m.slot} (${m.name})? Any keybindings referencing it will also be removed.`)) return;
      pushHistory();
      state.data.macros = state.data.macros.filter(x => x.slot !== m.slot);
      state.data.profiles.forEach((prof, pIdx) => {
        prof.layers.forEach((lay, lIdx) => {
          const removed = (lay.keybindings.macros || []).filter(x => x.macroSlot === m.slot);
          if (removed.length > 0) {
            removed.forEach(mb => state.pendingClearedKeys.add(`${pIdx}:${lIdx}:${mb.triggerKey}`));
            state.dirty.keybindings.add(`${pIdx}:${lIdx}`);
          }
          lay.keybindings.macros = (lay.keybindings.macros || []).filter(x => x.macroSlot !== m.slot);
        });
      });
      macroUi.selectedSlot = null;
      refreshDirtyButtons();
      saveLocalOnly().catch(() => {});
      renderAll();
      toast(`Deleted Macro #${m.slot}.`);
    };
    $("#macroName").onchange = (e) => {
      const m = getSelectedMacro();
      if (!m) return;
      pushHistory();
      m.name = e.target.value.trim().slice(0, 32) || `Macro ${m.slot}`;
      saveLocalOnly().catch(() => {});
      renderKeybindingsPanel();
    };
    $("#macroMode").onchange = (e) => {
      const m = getSelectedMacro();
      if (!m) return;
      pushHistory();
      m.mode = e.target.value;
      markMacroDirtyIfBound(m.slot);
      saveLocalOnly().catch(() => {});
      renderMacroPanel();
    };
    $("#macroRepeatCount").onchange = (e) => {
      const m = getSelectedMacro();
      if (!m) return;
      pushHistory();
      m.repeatCount = Math.min(255, Math.max(1, Math.trunc(Number(e.target.value) || 1)));
      e.target.value = String(m.repeatCount);
      markMacroDirtyIfBound(m.slot);
      saveLocalOnly().catch(() => {});
    };
    $("#btnMacroRecord").onclick = () => {
      const m = getSelectedMacro();
      if (!m) return;
      if (macroUi.recording) {
        stopMacroRecording();
      } else {
        if (document.activeElement && document.activeElement.tagName === "BUTTON") document.activeElement.blur();
        macroUi.recording = true;
        macroUi.lastTs = 0;
        macroUi.didPushHistory = false;
        macroUi.mouseDownButtons.clear();
        renderMacroPanel();
        toast("Recording... press keys or click inside the mouse capture pad, then click Stop Recording.");
      }
    };
    $("#btnMacroClearSteps").onclick = () => {
      stopMacroRecording();
      const m = getSelectedMacro();
      if (!m || m.events.length === 0) return;
      pushHistory();
      m.events = [];
      state.data.profiles.forEach((prof, pIdx) => {
        prof.layers.forEach((lay, lIdx) => {
          const removed = (lay.keybindings.macros || []).filter(x => x.macroSlot === m.slot);
          if (removed.length > 0) {
            removed.forEach(mb => state.pendingClearedKeys.add(`${pIdx}:${lIdx}:${mb.triggerKey}`));
            state.dirty.keybindings.add(`${pIdx}:${lIdx}`);
          }
          lay.keybindings.macros = (lay.keybindings.macros || []).filter(x => x.macroSlot !== m.slot);
        });
      });
      refreshDirtyButtons();
      saveLocalOnly().catch(() => {});
      renderAll();
    };
    $("#btnMacroAddStep").onclick = () => {
      stopMacroRecording();
      const m = getSelectedMacro();
      if (!m) return;
      const key = $("#macroAddKey").value;
      const kind = $("#macroAddKind").value;
      const delayMs = Math.min(65535, Math.max(1, Math.trunc(Number($("#macroAddDelay").value) || 25)));
      if (!key) return;
      const addCost = kind === "tap" ? (delayMs <= 127 ? 4 : 8) : (delayMs <= 127 ? 2 : 4);
      if (calcMacroByteLength(m) + addCost > 280) {
        toast("Macro would exceed 280-byte firmware limit.", "err");
        return;
      }
      pushHistory();
      if (kind === "tap") {
        m.events.push({ key, press: true, delayMs });
        m.events.push({ key, press: false, delayMs });
      } else {
        m.events.push({ key, press: kind === "down", delayMs });
      }
      markMacroDirtyIfBound(m.slot);
      saveLocalOnly().catch(() => {});
      renderMacroPanel();
    };

    $("#btnMacPreset").onclick = () => {
      const kb = curLayer().keybindings;
      const isSwapped = kb.remaps.some(r => r.sourceKey === "AltLeft" && r.targetKey === "MetaLeft")
        && kb.remaps.some(r => r.sourceKey === "MetaLeft" && r.targetKey === "AltLeft");
      pushHistory();
      kb.remaps = kb.remaps.filter(r => r.sourceKey !== "AltLeft" && r.sourceKey !== "MetaLeft");
      const prefix = `${state.data.activeProfileIndex}:${curProfile().activeLayerIndex}:`;
      if (isSwapped) {
        state.pendingClearedKeys.add(`${prefix}AltLeft`);
        state.pendingClearedKeys.add(`${prefix}MetaLeft`);
        toast("Restored Windows Left Win / Alt layout. Save Keybindings to flash.");
      } else {
        state.pendingClearedKeys.delete(`${prefix}AltLeft`);
        state.pendingClearedKeys.delete(`${prefix}MetaLeft`);
        kb.remaps.push(
          { sourceKey: "AltLeft", targetKey: "MetaLeft", modifier1: null, modifier2: null },
          { sourceKey: "MetaLeft", targetKey: "AltLeft", modifier1: null, modifier2: null }
        );
        toast("Swapped Left Alt <-> Left Win (Mac Cmd/Opt) on this layer. Save Keybindings to flash.");
      }
      markDirty("keybindings", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderKeybindingsPanel();
    };

    $("#btnSaveAllDirty").onclick = async () => {
      stopMacroRecording();
      const dLight = state.dirty.lighting.has(dirtySlotKey("lighting"));
      const dAct = state.dirty.actuation.has(dirtySlotKey("actuation"));
      const dKb = state.dirty.keybindings.has(dirtySlotKey("keybindings"));
      if (!dLight && !dAct && !dKb) return;
      setBusy(true, "Flashing all unsaved changes...");
      try {
        if (dLight) {
          const r = await api.send("POST", "/api/apply/lighting", state.data);
          if (!r.success) throw new Error(r.message);
          markDirty("lighting", false);
        }
        if (dAct) {
          const r = await api.send("POST", "/api/apply/actuation", state.data);
          if (!r.success) throw new Error(r.message);
          markDirty("actuation", false);
        }
        if (dKb) {
          const prefix = `${state.data.activeProfileIndex}:${curProfile().activeLayerIndex}:`;
          for (const entry of [...state.pendingClearedKeys]) {
            if (!entry.startsWith(prefix)) continue;
            const clr = await api.send("POST", "/api/keybindings/clear", {
              profileIndex: state.data.activeProfileIndex,
              layerIndex: curProfile().activeLayerIndex,
              key: entry.slice(prefix.length)
            });
            if (!clr.success) throw new Error(clr.message);
            state.pendingClearedKeys.delete(entry);
          }
          const r = await api.send("POST", "/api/apply/keybindings", state.data);
          if (!r.success) throw new Error(r.message);
          markDirty("keybindings", false);
        }
        await refreshStatus(false, true);
        toast("All unsaved changes flashed to keyboard.", "ok");
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#btnPollStart").onclick = async () => {
      try {
        const st = await api.send("POST", "/api/polling/start");
        renderPollingStats(st);
        toast("Capture started. Mash several keys.");
      } catch (e) { toast(e.message, "err"); }
    };
    $("#btnPollStop").onclick = async () => {
      try {
        const st = await api.send("POST", "/api/polling/stop");
        renderPollingStats(st);
      } catch (e) { toast(e.message, "err"); }
    };
    $("#btnPollReset").onclick = async () => {
      try {
        const st = await api.send("POST", "/api/polling/reset");
        renderPollingStats(st);
      } catch (e) { toast(e.message, "err"); }
    };

    const ghostBtn = $("#btnGhostCtrlToggle");
    if (ghostBtn) {
      ghostBtn.onclick = async () => {
        if (webHid || state.busy) return;
        const enable = ghostBtn.dataset.nextEnable === "true";
        setBusy(true, enable ? "Enabling virtual game controller..." : "Disabling virtual game controller...");
        try {
          const res = await api.send("POST", "/api/windows/ghost-controller", { enable });
          renderGhostControllerStatus(res);
          toast(res.message, res.success ? "ok" : "err");
        } catch (e) {
          toast(e.message, "err");
        } finally {
          setBusy(false);
        }
      };
    }
    const ghostRefreshBtn = $("#btnGhostCtrlRefresh");
    if (ghostRefreshBtn) {
      ghostRefreshBtn.onclick = () => refreshGhostControllerStatus(true);
    }

    $("#btnCalStart").onclick = startGuidedCalibration;
    $("#btnCalFinish").onclick = () => finishGuidedCalibration(false);
    $("#btnCalResetMap").onclick = resetCalHeatmap;
    $("#btnCalAbort").onclick = () => finishGuidedCalibration(true);
    $("#btnCalDone").onclick = () => {
      cal.stage = "idle";
      renderCalibrationPanel();
      renderToolbarAndQuickBar();
      renderKeyboard();
    };
    $("#btnCalVerifyHeatmap").onclick = () => {
      cal.stage = "idle";
      renderCalibrationPanel();
      resetKeyTest();
      keyTest.active = true;
      $("#toggleKeyTest").checked = true;
      if (document.activeElement && document.activeElement.tagName === "BUTTON") {
        document.activeElement.blur();
      }
      renderToolbarAndQuickBar();
      renderKeyboard();
      renderKeyTestStats();
      toast("Heatmap Tester active! Press every key to verify switches.", "ok");
    };
    $("#btnCalVerifyTravel").onclick = () => {
      cal.stage = "idle";
      renderCalibrationPanel();
      state.activeTab = "actuation";
      $$(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === "actuation"));
      $$(".panel").forEach(p => p.classList.toggle("active", p.id === "panel-actuation"));
      renderToolbarAndQuickBar();
      renderKeyboard();
      const viz = $("#toggleViz");
      if (viz && !viz.checked && state.status?.connected) {
        viz.checked = true;
        viz.onchange({ target: viz });
      }
    };

    const runCal = async (stage, label) => {
      setBusy(true, label);
      try {
        const res = await api.send("POST", `/api/calibration/${stage}`);
        toast(res.message, res.success ? "ok" : "err");
        if (res.success && stage === 1) {
          clearCalTimers();
          cal.isDraggingMark = false;
          cal.stage = "idle";
          renderCalibrationPanel();
          renderToolbarAndQuickBar();
          renderKeyboard();
        } else if (res.success && stage === 3) {
          enterCalScanMode();
        } else if (res.success && stage === 4) {
          clearCalTimers();
          cal.isDraggingMark = false;
          cal.stage = "done";
          renderCalibrationPanel();
          renderToolbarAndQuickBar();
          renderKeyboard();
        }
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };
    $("#btnCal1").onclick = () => runCal(1, "Calibrating rest baseline...");
    $("#btnCal3").onclick = () => runCal(3, "Starting full-press scan...");
    $("#btnCal4").onclick = () => runCal(4, "Saving calibration...");

    $("#perfDebounce").oninput = (e) => {
      const v = Number(e.target.value);
      $("#lblDebounce").textContent = v === 0 ? "0 ms (Off)" : `${v} ms`;
    };
    $("#btnApplyDebounce").onclick = async () => {
      setBusy(true, "Applying debounce...");
      try {
        const res = await api.send("POST", "/api/apply/performance", {
          profileIndex: state.data.activeProfileIndex,
          layerIndex: curProfile().activeLayerIndex,
          pollingRateHz: Number($("#perfPolling").value),
          debounceMs: Number($("#perfDebounce").value),
          applyPollingRate: false,
          applyDebounce: true
        });
        toast(res.message, res.success ? "ok" : "err");
        if (res.success) {
          curLayer().debounceMs = Number($("#perfDebounce").value);
          await refreshStatus(false, true);
          renderPerformancePanel();
        }
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };
    $("#btnApplyPolling").onclick = async () => {
      if (!confirm("Apply USB polling rate (0x04) now? If you see random disconnects at 4000-8000 Hz, try another rear motherboard USB port or 1000 Hz.")) return;
      setBusy(true, "Applying USB polling rate...");
      try {
        const res = await api.send("POST", "/api/apply/performance", {
          profileIndex: state.data.activeProfileIndex,
          layerIndex: curProfile().activeLayerIndex,
          pollingRateHz: Number($("#perfPolling").value),
          debounceMs: Number($("#perfDebounce").value),
          applyPollingRate: true,
          applyDebounce: false
        });
        toast(res.message, res.success ? "ok" : "err");
        if (res.success) {
          curLayer().pollingRateHz = Number($("#perfPolling").value);
          await refreshStatus(false, true);
          renderPerformancePanel();
        }
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#perfSleepEnabled").onchange = (e) => {
      state.data.sleepTimer = state.data.sleepTimer || { enabled: false, idleMinutes: 5 };
      state.data.sleepTimer.enabled = e.target.checked;
      $("#perfSleepMinsRow").hidden = !e.target.checked;
    };
    $("#perfSleepMins").oninput = (e) => {
      state.data.sleepTimer = state.data.sleepTimer || { enabled: true, idleMinutes: 5 };
      state.data.sleepTimer.idleMinutes = Number(e.target.value);
      $("#lblSleepMins").textContent = `${e.target.value} min`;
    };
    $("#btnApplySleep").onclick = async () => {
      setBusy(true, "Applying sleep timer...");
      try {
        const enabled = $("#perfSleepEnabled").checked;
        const mins = Number($("#perfSleepMins").value) || 5;
        const res = await api.send("POST", "/api/apply/performance", {
          profileIndex: state.data.activeProfileIndex,
          layerIndex: curProfile().activeLayerIndex,
          applySleepTimer: true,
          sleepEnabled: enabled,
          sleepIdleMinutes: mins
        });
        toast(res.message, res.success ? "ok" : "err");
        if (res.success) {
          state.data.sleepTimer = { enabled, idleMinutes: mins };
          await refreshStatus(false, true);
          renderPerformancePanel();
        }
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#btnApplyActMode").onclick = async () => {
      setBusy(true, "Applying actuation mode...");
      try {
        const modeCode = Number($("#perfActMode").value);
        const res = await api.send("POST", "/api/apply/performance", {
          profileIndex: state.data.activeProfileIndex,
          layerIndex: curProfile().activeLayerIndex,
          applyActuationMode: true,
          actuationModeCode: modeCode
        });
        toast(res.message, res.success ? "ok" : "err");
        if (res.success) {
          await refreshStatus(false, true);
          renderPerformancePanel();
        }
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    const runSafeReset = async (scope) => {
      const pIdx = state.data.activeProfileIndex;
      const lIdx = curProfile().activeLayerIndex;
      const msg = scope === "profile"
        ? `Safe-reset Profile ${pIdx + 1} (all 3 layers + base/per-key lighting + knob) on the keyboard using paced writes?`
        : `Safe-reset Profile ${pIdx + 1} / Layer ${lIdx + 1} (2.0 mm global actuation + native keybindings + knob) on the keyboard?`;
      if (!confirm(msg)) return;
      setBusy(true, scope === "profile" ? `Safe-resetting Profile ${pIdx + 1}...` : `Safe-resetting P${pIdx + 1}/L${lIdx + 1}...`);
      try {
        const res = await api.send("POST", "/api/hardware/reset", {
          profileIndex: pIdx,
          layerIndex: lIdx,
          scope
        });
        toast(res.message, res.success ? "ok" : "err");
        if (res.success) {
          state.data = await api.get("/api/profiles");
          if (scope === "profile") {
            state.dirty.lighting.delete(String(pIdx));
            for (let i = 0; i < 3; i++) {
              state.dirty.actuation.delete(`${pIdx}:${i}`);
              state.dirty.keybindings.delete(`${pIdx}:${i}`);
            }
            for (const entry of [...state.pendingClearedKeys]) {
              if (entry.startsWith(`${pIdx}:`)) state.pendingClearedKeys.delete(entry);
            }
          } else {
            state.dirty.actuation.delete(`${pIdx}:${lIdx}`);
            state.dirty.keybindings.delete(`${pIdx}:${lIdx}`);
            for (const entry of [...state.pendingClearedKeys]) {
              if (entry.startsWith(`${pIdx}:${lIdx}:`)) state.pendingClearedKeys.delete(entry);
            }
          }
          await refreshStatus(false, true);
          renderAll();
        }
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };
    $("#btnSafeResetLayer").onclick = () => runSafeReset("layer");
    $("#btnSafeResetProfile").onclick = () => runSafeReset("profile");
  }

  function handleLiveEvent(evt) {
    if (!evt) return;
    if (evt.type === "travel") {
      $("#travelFill").style.width = `${evt.percent ?? 0}%`;
      $("#travelMm").textContent = `${(evt.travelMm ?? 0).toFixed(1)} mm`;
      $("#travelRaw").textContent = `raw ${evt.rawValue ?? 0} / 40`;
    } else if (evt.type === "progress") {
      const pct = evt.progressTotal ? Math.round((evt.progressCurrent / evt.progressTotal) * 100) : 0;
      $("#progressFill").style.width = `${pct}%`;
      $("#progressText").textContent = `${evt.message} (${evt.progressCurrent}/${evt.progressTotal})`;
    } else if (evt.type === "log") {
      appendLog(evt.message);
    } else if (evt.type === "profile_changed") {
      appendLog(`Hardware switched to Profile ${evt.profileIndex + 1} / Layer ${evt.layerIndex + 1}`);
      if (!state.busy && !state.dirty.lighting.has(String(evt.profileIndex))) {
        syncFromHardware(false);
      } else {
        refreshStatus(false, true);
      }
    } else if (evt.type === "raw_polling") {
      renderPollingStats(evt.pollingStats);
    } else if (evt.type === "device_changed") {
      if (evt.connected === false) {
        refreshStatus(false, false);
      } else if (!state.busy) {
        syncFromHardware(true);
      } else {
        refreshStatus(true, true);
      }
      if (!webHid) refreshGhostControllerStatus(false);
    } else if (evt.type === "visualization_changed") {
      const on = Boolean(evt.rawValue);
      $("#toggleViz").checked = on;
      $("#travelBody").hidden = !on;
      if (!on) {
        $("#travelFill").style.width = "0%";
        $("#travelMm").textContent = "0.0 mm";
        $("#travelRaw").textContent = "raw 0 / 40";
      }
    }
  }

  function connectEvents() {
    if (webHid) {
      webHid.subscribe(handleLiveEvent);
      return;
    }
    const es = new EventSource("/api/events");
    es.onmessage = (e) => {
      try { handleLiveEvent(JSON.parse(e.data)); } catch {}
    };
  }

  async function initTransportMode() {
    const params = new URLSearchParams(window.location.search);
    const forceWebHid = params.get("mode") === "webhid";
    const isLocalHost = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";
    if (!forceWebHid && isLocalHost && window.location.protocol === "http:") {
      try {
        const r = await fetch("/api/status?fw=false&flash=false", { cache: "no-store" });
        const ct = r.headers.get("content-type") || "";
        if (r.ok && ct.includes("application/json")) {
          webHid = null;
          return;
        }
      } catch {}
    }
    webHid = window.GMMK3_WEBHID.create();
  }

  async function refreshStatus(queryFw, queryFlash = true) {
    try {
      const prev = state.status;
      const next = await api.get(`/api/status?fw=${queryFw ? "true" : "false"}&flash=${queryFlash ? "true" : "false"}`);
      const sameBoard = Boolean(prev && prev.connected && next && next.connected && prev.vidPid && prev.vidPid === next.vidPid);
      if (sameBoard) {
        if (!queryFw) {
          if (!next.firmwareWired && prev.firmwareWired) next.firmwareWired = prev.firmwareWired;
          if (!next.firmwareRf && prev.firmwareRf) next.firmwareRf = prev.firmwareRf;
          if (!next.firmwareLed && prev.firmwareLed) next.firmwareLed = prev.firmwareLed;
        }
        if (!queryFlash && !next.flashState && prev.flashState) {
          next.flashState = prev.flashState;
        }
      }
      state.status = next;
      renderStatus();
    } catch (e) {
      toast(`Status check failed: ${e.message}`, "err");
    }
  }

  async function syncFromHardware(showToast = true) {
    if (state.busy) return;
    setBusy(true, "Reading onboard flash...");
    try {
      const res = await api.send("POST", "/api/hardware/sync");
      if (res.status) state.status = res.status;
      if (res.data) state.data = res.data;
      state.selectedKeys.clear();
      state.kbSelectedKey = null;
      if (res.success) markDirty("lighting", false);
      renderStatus();
      renderAll();
      if (showToast) toast(res.message, res.success ? "ok" : "err");
    } catch (e) {
      toast(`Flash sync failed: ${e.message}`, "err");
    } finally {
      setBusy(false);
    }
  }

  function renderGhostControllerStatus(res) {
    state.lastGhostCtrl = res;
    const badge = $("#ghostCtrlBadge");
    const btn = $("#btnGhostCtrlToggle");
    if (!badge || !btn) return;
    if (!res || !res.found) {
      badge.textContent = "Not Detected";
      badge.className = "mono badge-pill";
      btn.disabled = true;
      btn.textContent = "Disable Ghost Controller";
      btn.dataset.nextEnable = "false";
      return;
    }
    if (res.disabled) {
      badge.textContent = "Disabled";
      badge.className = "mono badge-pill ok";
      btn.disabled = state.busy;
      btn.textContent = "Re-Enable Ghost Controller";
      btn.dataset.nextEnable = "true";
    } else {
      badge.textContent = "Active";
      badge.className = "mono badge-pill warn";
      btn.disabled = state.busy;
      btn.textContent = "Disable Ghost Controller";
      btn.dataset.nextEnable = "false";
    }
  }

  async function refreshGhostControllerStatus(showToast = false) {
    if (webHid) return;
    try {
      const res = await api.get("/api/windows/ghost-controller");
      renderGhostControllerStatus(res);
      if (showToast && res?.message) toast(res.message, res.success ? "ok" : "err");
    } catch (e) {
      if (showToast) toast(e.message, "err");
    }
  }

  async function boot() {
    await initTransportMode();
    initKeyboardGrid();
    populateKeySelects();
    bindEvents();
    connectEvents();

    const [syncRes, logs, pollStats] = await Promise.all([
      api.send("POST", "/api/hardware/sync").catch(err => ({ success: false, message: err.message || "Sync failed", status: null, data: null })),
      api.get("/api/logs").catch(() => []),
      api.get("/api/polling").catch(() => null)
    ]);
    state.data = syncRes.data || await api.get("/api/profiles");
    state.status = syncRes.status || await api.get("/api/status?fw=false&flash=false").catch(() => null);
    logs.forEach(l => appendLog(l.message));
    renderStatus();
    renderAll();
    if (pollStats) renderPollingStats(pollStats);
    if (!webHid) refreshGhostControllerStatus(false);
    if (syncRes.success) {
      toast(syncRes.message, "ok");
    }
  }

  boot().catch(err => toast(`Startup error: ${err.message}`, "err"));
})();
