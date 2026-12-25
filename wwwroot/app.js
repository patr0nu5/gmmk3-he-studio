(() => {
  const LAYOUTS = window.GMMK3_LAYOUTS;
  const MULTICOLOR_ONLY_EFFECTS = new Set(["GloriousMode", "AcidMode", "Rainbow", "HeartbeatSensor"]);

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
    brushMode: "paint",
    brushColor: "#FF3B30",
    brushBreathing: false,
    isDraggingPaint: false,
    kbSelectedKey: null,
    pendingClearedKeys: new Set(),
    busy: false,
    dirty: { actuation: false, lighting: false, keybindings: false }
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

  function markDirty(section, isDirty = true) {
    state.dirty[section] = isDirty;
    $("#btnFlashActuation").classList.toggle("btn-dirty", state.dirty.actuation);
    $("#btnFlashAllLight").classList.toggle("btn-dirty", state.dirty.lighting);
    $("#btnFlashKeybindings").classList.toggle("btn-dirty", state.dirty.keybindings);
  }

  const api = {
    async get(path) {
      const r = await fetch(path);
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    },
    async send(method, path, body) {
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
      if (b.id !== "btnToggleLog" && b.id !== "btnClearLog" && b.id !== "btnCloseLog") {
        if (b.dataset.layout && state.status?.connected) b.disabled = true;
        else b.disabled = busy;
      }
    });
    $("#progressWrap").hidden = !busy;
    if (busy) {
      $("#progressFill").style.width = "5%";
      $("#progressText").textContent = label || "Working...";
    } else if (state.lastPollStats) {
      renderPollingStats(state.lastPollStats);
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
    if (state.kbSelectedKey && !validIds.has(state.kbSelectedKey)) state.kbSelectedKey = null;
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

    $("#connDot").className = `brand-dot ${s.connected ? "online" : "offline"}`;
    const shortModel = (s.model || "GMMK 3 HE").replace(" Wired ANSI", "");
    const hz = s.usbPolling ? `${s.usbPolling.pollingRateHz} Hz` : "";
    const fw = s.firmwareWired || "";
    $("#connMeta").textContent = s.connected
      ? [shortModel, hz, fw].filter(Boolean).join("  ·  ")
      : "Disconnected";

    $("#btnImportCore").hidden = !s.gloriousCoreProfilesAvailable;
    $("#toggleViz").checked = !!s.visualizationActive;
    $("#travelBody").hidden = !s.visualizationActive;

    const pill = $("#flashStatusPill");
    const fl = s.flashState;
    if (!s.connected || !fl) {
      pill.textContent = "Offline · Local profile";
      pill.className = "flash-pill mono warn";
      pill.title = s.error || "Keyboard disconnected";
    } else {
      const isCustom = fl.actuationModeCode === 3;
      const modeTxt = fl.actuationModeName || "Unknown";
      const slotTxt = `P${(fl.profileIndex ?? 0) + 1}/L${(fl.layerIndex ?? 0) + 1}`;
      pill.textContent = `Flash: ${modeTxt} · ${slotTxt}`;
      pill.className = `flash-pill mono ${isCustom ? "ok" : "warn"}`;
      const ledSummary = fl.baseLighting
        ? `${fl.baseLighting.effect} ${fl.baseLighting.color} (${fl.baseLighting.brightness}%)`
        : "n/a";
      pill.title = `Synced from onboard flash: ${slotTxt}, Actuation=${modeTxt}, Base LED=${ledSummary}. Per-key mm and per-key RGB are write-only on KBv103 firmware.`;
    }

    if (s.connected) {
      $("#hwPollingBadge").textContent = s.usbPolling ? `${s.usbPolling.pollingRateHz} Hz` : "-- Hz";
      const lines = [
        `${s.model} (${s.vidPid || ""})`,
        `Firmware: ${[s.firmwareWired, s.firmwareRf, s.firmwareLed].filter(Boolean).join(" / ") || "Unknown"}`,
        s.usbPolling
          ? `USB: ${s.usbPolling.speed}, Port ${s.usbPolling.port}, bInterval=${s.usbPolling.bInterval} (${s.usbPolling.intervalMs} ms)`
          : "USB descriptor unavailable",
        s.usbController ? `Host: ${s.usbController}` : ""
      ].filter(Boolean);
      $("#hwDeviceInfo").textContent = lines.join("\n");
    } else {
      $("#hwPollingBadge").textContent = "Offline";
      $("#hwDeviceInfo").textContent = s.error || "No supported GMMK 3 HE keyboard detected.";
    }

    if (state.data && s.connected && s.hardwareProfileIndex != null) {
      const slotDiff = state.data.activeProfileIndex !== s.hardwareProfileIndex ||
        curProfile().activeLayerIndex !== s.hardwareLayerIndex;
      $("#btnSwitchHw").classList.toggle("btn-sync-needed", slotDiff);
    }

    const warns = [];
    if (s.gloriousCoreRunning) warns.push("Close Glorious CORE so it does not conflict with HID writes.");
    if (s.dynamicLightingEnabled) warns.push("Turn off Windows Dynamic Lighting in Personalization settings.");
    if (s.chipsetUsbWarning) warns.push("AMD Chipset USB (DEV_43F7) detected. Move the keyboard to a rear CPU-direct USB port.");
    if (s.connected && fl && fl.actuationModeCode != null && fl.actuationModeCode !== 3) {
      warns.push(`Board is in built-in "${fl.actuationModeName}" actuation mode. Click Save Actuation to enable custom settings.`);
    }
    const bar = $("#warningsBar");
    bar.innerHTML = warns.map(w => `<div class="warn-pill">${escHtml(w)}</div>`).join("");
    bar.hidden = warns.length === 0;

    if (state.data) renderLightingPanel();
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

    for (const k of board.keys) {
      const el = document.createElement("div");
      el.className = "keycap" + (k.decor ? ` decor-${k.decor}` : "");
      el.dataset.key = k.id;
      el.style.left = `calc(${k.x} * (var(--u) + var(--gap)))`;
      el.style.top = `calc(${k.y} * (var(--u) + var(--gap)) + 6px)`;
      el.style.width = `calc(${k.w} * var(--u) + ${k.w - 1} * var(--gap))`;
      el.style.height = `calc(${k.h} * var(--u) + ${k.h - 1} * var(--gap))`;

      if (k.decor === "badge") {
        el.innerHTML = `<span>${escHtml(k.label)}</span><span class="badge-led" id="badgeLedBar"></span>`;
        el.title = "Badge LED (click on Lighting tab to paint or erase)";
        el.addEventListener("mousedown", (e) => {
          if (state.activeTab !== "lighting") return;
          e.preventDefault();
          state.isDraggingPaint = true;
          applyBrushToKey("Badge");
        });
        el.addEventListener("mouseenter", () => {
          if (state.isDraggingPaint && state.activeTab === "lighting") {
            applyBrushToKey("Badge");
          }
        });
      } else if (k.decor) {
        el.textContent = k.label;
      } else {
        el.innerHTML = `<div class="key-top"><span>${escHtml(k.label)}</span><span class="key-bolt"></span></div><div class="key-val"></div>`;
        el.addEventListener("mousedown", (e) => {
          e.preventDefault();
          onKeyMouseDown(k.id, e);
        });
        el.addEventListener("mouseenter", () => {
          if (state.isDraggingPaint && state.activeTab === "lighting") {
            applyBrushToKey(k.id);
          }
        });
      }
      grid.appendChild(el);
    }

    window.addEventListener("mouseup", () => {
      if (state.isDraggingPaint) {
        state.isDraggingPaint = false;
        saveLocalOnly().catch(() => {});
      }
    });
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
      state.isDraggingPaint = true;
      applyBrushToKey(keyId);
    } else if (state.activeTab === "keybindings") {
      state.kbSelectedKey = keyId;
      renderKeyboard();
      renderKeybindingsPanel();
    }
  }

  function applyBrushToKey(keyId) {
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
    kb.remaps.forEach(x => kbMap.set(x.sourceKey, `MAP ${x.targetKey.replace("Key", "")}`));
    kb.modTaps.forEach(x => kbMap.set(x.triggerKey, "MT"));
    kb.toggles.forEach(x => kbMap.set(x.triggerKey, "TGL"));
    kb.dks.forEach(x => kbMap.set(x.triggerKey, "DKS"));

    const b = prof.baseLighting;
    const baseIsOn = b.effect !== "LEDOFF";
    const baseIsRainbow = baseIsOn && (MULTICOLOR_ONLY_EFFECTS.has(b.effect) || (b.effect !== "NormallyOn" && b.multicolor));
    const chassisCol = safeHex(b.color, "#FFFFFF");

    ["#sideStripLeft", "#sideStripRight"].forEach(sel => {
      const strip = $(sel);
      if (!strip) return;
      if (state.activeTab === "lighting" && baseIsOn) {
        if (baseIsRainbow) {
          strip.style.background = "linear-gradient(180deg, #ff3b30, #ffd60a, #30d158, #0a84ff, #bf5af2)";
          strip.style.boxShadow = "0 0 10px rgba(10, 132, 255, 0.55)";
        } else {
          strip.style.background = chassisCol;
          strip.style.boxShadow = `0 0 10px ${chassisCol}aa`;
        }
      } else {
        strip.style.background = "";
        strip.style.boxShadow = "";
      }
    });

    for (const k of curBoard().keys) {
      const el = $(`.keycap[data-key="${k.id}"]`);
      if (!el) continue;

      if (k.decor === "badge") {
        el.classList.toggle("interactive", state.activeTab === "lighting");
        const bar = $("#badgeLedBar");
        const badgeLed = perKeyLedMap.get("Badge");
        if (state.activeTab === "lighting" && badgeLed) {
          const bCol = safeHex(badgeLed.color, "#FF3B30");
          el.style.borderColor = bCol;
          el.title = `Badge LED: ${bCol}${badgeLed.breathing ? " (Breathing)" : ""}`;
          if (bar) {
            bar.style.background = bCol;
            bar.style.boxShadow = `0 0 8px ${bCol}cc`;
          }
        } else {
          el.style.borderColor = "";
          el.title = state.activeTab === "lighting"
            ? "Badge LED (follows Base; click to paint custom color)"
            : "Badge LED";
          if (bar) {
            if (state.activeTab === "lighting" && baseIsOn) {
              if (baseIsRainbow) {
                bar.style.background = "linear-gradient(90deg, #ff3b30, #ffd60a, #30d158, #0a84ff, #bf5af2)";
                bar.style.boxShadow = "0 0 8px rgba(10, 132, 255, 0.6)";
              } else {
                bar.style.background = chassisCol;
                bar.style.boxShadow = `0 0 8px ${chassisCol}cc`;
              }
            } else {
              bar.style.background = "";
              bar.style.boxShadow = "";
            }
          }
        }
        continue;
      }
      if (k.decor) continue;

      el.className = "keycap";
      el.style.background = "";
      el.style.boxShadow = "";
      el.style.borderColor = "";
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
          el.style.borderColor = col;
          el.style.background = `${col}33`;
          el.style.boxShadow = `inset 0 0 10px ${col}55`;
          el.title = `${k.label}: ${col}${led.breathing ? " (Breathing)" : ""}`;
          valEl.innerHTML = `<span style="color:${col};font-size:8.5px">${led.breathing ? "BRTH" : "LED"}</span>`;
        } else if (prof.baseLighting.effect === "NormallyOn") {
          const baseCol = safeHex(prof.baseLighting.color, "#FFFFFF");
          el.style.borderColor = `${baseCol}66`;
          el.style.background = `${baseCol}18`;
        }
      } else if (state.activeTab === "keybindings") {
        if (state.kbSelectedKey === k.id) el.classList.add("selected");
        const tag = kbMap.get(k.id);
        if (tag) {
          el.classList.add("kb-bound");
          el.title = `${k.label}: ${tag}`;
          valEl.innerHTML = `<span class="key-kb-tag">${escHtml(tag)}</span>`;
        }
      }
    }
  }

  function renderToolbarAndQuickBar() {
    const left = $("#boardToolbarLeft");
    const right = $("#boardToolbarRight");
    const quick = $("#quickBar");
    left.innerHTML = "";
    right.innerHTML = "";
    quick.innerHTML = "";

    if (state.activeTab === "actuation") {
      left.innerHTML = `<label class="chk"><input type="checkbox" id="chkShowVals" ${state.showKeyValues ? "checked" : ""}/> Show Values</label>`;
      $("#chkShowVals").onchange = (e) => { state.showKeyValues = e.target.checked; renderKeyboard(); };
      right.innerHTML = `<div class="legend-row"><span><i class="legend-dot" style="background:#4f772d"></i>Deep</span><span><i class="legend-dot" style="background:#d97706"></i>Mid</span><span><i class="legend-dot" style="background:#ea580c"></i>Fast</span><span><i class="legend-dot" style="background:#f43f5e"></i>Rapid Trigger</span></div>`;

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
      left.innerHTML = `<span class="muted">Click or drag keys (or Badge) to ${state.brushMode === "paint" ? "paint" : "erase"} per-key overrides</span>`;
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
          boardKeys.filter(k => k.groups.includes(g.id)).forEach(k => applyBrushToKey(k.id));
          saveLocalOnly().catch(() => {});
        };
        quick.appendChild(b);
      });
      const badgeBtn = document.createElement("button");
      badgeBtn.className = "btn btn-ghost btn-xs";
      badgeBtn.textContent = "Badge";
      badgeBtn.onclick = () => { applyBrushToKey("Badge"); saveLocalOnly().catch(() => {}); };
      quick.appendChild(badgeBtn);
    } else if (state.activeTab === "keybindings") {
      left.innerHTML = `<span class="muted">Click any key to edit its binding</span>`;
    } else {
      left.innerHTML = `<span class="muted">Hardware diagnostics, calibration, and polling</span>`;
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
      rtPressMm: ov ? ov.rtPressMm : 0.1,
      rtReleaseMm: ov ? ov.rtReleaseMm : 0.3
    };
  }

  function updateCurrentActuationValues(patch) {
    const act = curLayer().actuation;
    if (state.selectedKeys.size === 0) {
      Object.assign(act.global, patch);
    } else {
      const cur = getCurrentActuationValues();
      const next = { ...cur, ...patch };
      for (const keyId of state.selectedKeys) {
        const idx = act.perKey.findIndex(x => x.key === keyId);
        const rec = {
          key: keyId,
          pressMm: next.pressMm,
          rapidTrigger: next.rapidTrigger,
          rtPressMm: next.rtPressMm,
          rtReleaseMm: next.rtReleaseMm
        };
        if (idx >= 0) act.perKey[idx] = rec;
        else act.perKey.push(rec);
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
    $("#travelThreshold").style.left = `${Math.min(100, Math.max(0, (vals.pressMm / 4.0) * 100))}%`;
  }

  function renderLightingPanel() {
    const prof = curProfile();
    prof.perKeyLighting.keys = prof.perKeyLighting.keys.filter(k => k.key !== "Sidelight");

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
    if (!state.status?.connected || !fl?.baseLighting) {
      badge.textContent = "Local";
      badge.className = "mono badge-pill";
    } else if (fl.profileIndex === state.data.activeProfileIndex) {
      const hwBase = fl.baseLighting;
      const hwCol = hwBase.color.toUpperCase();
      const colorMatches = hwCol === baseCol || (baseCol === "#FFFFFF" && hwCol === "#B4B4B4");
      const matches = hwBase.effect === b.effect
        && (isOff || isFixedRainbow || (!isStatic && b.multicolor) || colorMatches)
        && hwBase.brightness === b.brightness
        && (isStatic || isOff || hwBase.speed === b.speed)
        && (isStatic || isOff || isFixedRainbow || hwBase.multicolor === b.multicolor);
      badge.textContent = matches ? "Synced" : "Unsaved";
      badge.className = `mono badge-pill ${matches ? "ok" : "warn"}`;
    } else {
      badge.textContent = `Slot P${state.data.activeProfileIndex + 1}`;
      badge.className = "mono badge-pill";
    }

    const paintedCount = prof.perKeyLighting.keys.length;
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
  }

  function renderKeybindingsPanel() {
    const kb = curLayer().keybindings;
    const keyId = state.kbSelectedKey;
    $("#kbKeyBadge").textContent = keyId || "None";
    $("#kbHint").hidden = !!keyId;
    $("#kbEditor").hidden = !keyId;

    const items = [];
    kb.remaps.forEach(x => items.push({ key: x.sourceKey, text: `${x.sourceKey} -> ${x.targetKey}${x.modifier1 ? ` (+${x.modifier1})` : ""}`, tag: "MAP" }));
    kb.modTaps.forEach(x => items.push({ key: x.triggerKey, text: `${x.triggerKey}: Tap ${x.tapKey} / Hold ${x.holdKey}`, tag: "MT" }));
    kb.toggles.forEach(x => items.push({ key: x.triggerKey, text: `${x.triggerKey}: Toggle ${x.toggleKey}`, tag: "TGL" }));
    kb.dks.forEach(x => items.push({ key: x.triggerKey, text: `${x.triggerKey}: DKS @ ${x.stageOneMm}mm`, tag: "DKS" }));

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

    const remap = kb.remaps.find(x => x.sourceKey === keyId);
    const mt = kb.modTaps.find(x => x.triggerKey === keyId);
    const tg = kb.toggles.find(x => x.triggerKey === keyId);
    const dks = kb.dks.find(x => x.triggerKey === keyId);

    let type = "default";
    if (remap) type = "remap";
    else if (mt) type = "modtap";
    else if (tg) type = "toggle";
    else if (dks) type = "dks";

    $("#kbType").value = type;
    showKbSubSection(type);

    $("#remapTarget").value = remap?.targetKey || keyId;
    $("#remapMod1").value = remap?.modifier1 || "";
    $("#remapMod2").value = remap?.modifier2 || "";

    $("#mtTap").value = mt?.tapKey || keyId;
    $("#mtHold").value = mt?.holdKey || "ShiftLeft";
    $("#mtTimeout").value = mt?.holdTimeoutMs || 200;
    $("#lblMtTimeout").textContent = `${$("#mtTimeout").value} ms`;

    $("#tgAction").value = tg?.toggleKey || keyId;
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
    ["remap", "modtap", "toggle", "dks"].forEach(t => {
      $(`#kbSection-${t}`).hidden = t !== type;
    });
  }

  function renderPerformancePanel() {
    const l = curLayer();
    $("#perfPolling").value = String(l.pollingRateHz || 1000);
    $("#perfDebounce").value = String(l.debounceMs ?? 2);
    $("#lblDebounce").textContent = `${l.debounceMs ?? 2} ms`;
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
      btn.onclick = () => {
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

    $("#btnReadFlash").onclick = () => syncFromHardware(true);
    $("#btnImportCore").onclick = async () => {
      closeMoreMenu();
      if (!confirm("Import profiles, actuation, per-key RGB, and keybindings from Glorious CORE? Local Studio profiles will be replaced (nothing is written to the keyboard until you save).")) return;
      setBusy(true, "Importing Glorious CORE datastore...");
      try {
        const res = await api.send("POST", "/api/import/core");
        if (!res.success || !res.data) throw new Error(res.message || "CORE import failed");
        state.data = res.data;
        state.selectedKeys.clear();
        state.kbSelectedKey = null;
        state.pendingClearedKeys.clear();
        markDirty("actuation", true);
        markDirty("lighting", true);
        renderAll();
        toast(res.message, "ok");
      } catch (err) { toast(`CORE import failed: ${err.message}`, "err"); }
      finally { setBusy(false); }
    };
    $("#btnExport").onclick = () => { closeMoreMenu(); window.location.href = "/api/export"; };
    $("#inputImport").onchange = async (e) => {
      closeMoreMenu();
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        state.data = await api.send("POST", "/api/import", parsed);
        state.selectedKeys.clear();
        state.kbSelectedKey = null;
        state.pendingClearedKeys.clear();
        markDirty("actuation", true);
        markDirty("lighting", true);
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
      $("#travelBody").hidden = !enabled;
      try {
        const res = await api.send("POST", "/api/visualization", { enabled });
        if (!res.success) {
          e.target.checked = !enabled;
          $("#travelBody").hidden = enabled;
          toast(res.message, "err");
        } else {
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

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMoreMenu();
        if (state.activeTab === "actuation" && state.selectedKeys.size > 0) {
          state.selectedKeys.clear();
          renderKeyboard();
          renderActuationPanel();
        }
      }
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && state.activeTab === "actuation") {
        e.preventDefault();
        curBoard().keys.filter(k => !k.decor).forEach(k => state.selectedKeys.add(k.id));
        renderKeyboard();
        renderActuationPanel();
      }
    });

    $$("[data-act-preset]").forEach(btn => {
      btn.onclick = () => {
        const p = ACTUATION_PRESETS[btn.dataset.actPreset];
        if (!p) return;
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
        curProfile().baseLighting = { ...p.base };
        curProfile().perKeyLighting = {
          brightness: p.perKey.brightness,
          keys: p.perKey.keys.map(x => ({ ...x }))
        };
        markDirty("lighting", true);
        saveLocalOnly().catch(() => {});
        renderKeyboard();
        renderLightingPanel();
        toast(`Loaded ${p.label} preset.`);
      };
    });

    $("#actPress").oninput = (e) => updateCurrentActuationValues({ pressMm: Number(e.target.value) });
    $("#actPress").onchange = () => saveLocalOnly().catch(() => {});

    $("#actRt").onchange = (e) => {
      updateCurrentActuationValues({ rapidTrigger: e.target.checked });
      saveLocalOnly().catch(() => {});
    };
    $("#actRtPress").oninput = (e) => updateCurrentActuationValues({ rtPressMm: Number(e.target.value) });
    $("#actRtPress").onchange = () => saveLocalOnly().catch(() => {});

    $("#actRtRelease").oninput = (e) => updateCurrentActuationValues({ rtReleaseMm: Number(e.target.value) });
    $("#actRtRelease").onchange = () => saveLocalOnly().catch(() => {});

    $("#globalDeadzone").oninput = (e) => {
      curLayer().actuation.deadzoneMm = Number(e.target.value);
      markDirty("actuation", true);
      renderActuationPanel();
    };
    $("#globalDeadzone").onchange = () => saveLocalOnly().catch(() => {});

    $("#btnClearSelection").onclick = () => {
      state.selectedKeys.clear();
      renderKeyboard();
      renderActuationPanel();
    };

    $("#btnClearKeyOverride").onclick = () => {
      const act = curLayer().actuation;
      act.perKey = act.perKey.filter(x => !state.selectedKeys.has(x.key));
      markDirty("actuation", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderActuationPanel();
      toast("Selected keys reset to Global.");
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
      const b = curProfile().baseLighting;
      b.effect = e.target.value;
      if (b.effect === "NormallyOn") b.multicolor = false;
      else if (MULTICOLOR_ONLY_EFFECTS.has(b.effect)) b.multicolor = true;
      markDirty("lighting", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderLightingPanel();
    };
    $("#baseColor").oninput = (e) => {
      curProfile().baseLighting.color = e.target.value.toUpperCase();
      $("#baseColorHex").value = curProfile().baseLighting.color;
      markDirty("lighting", true);
      renderKeyboard();
      renderLightingPanel();
    };
    $("#baseColor").onchange = () => saveLocalOnly().catch(() => {});
    $("#baseColorHex").onchange = (e) => {
      if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
        curProfile().baseLighting.color = e.target.value.toUpperCase();
        $("#baseColor").value = curProfile().baseLighting.color;
        markDirty("lighting", true);
        saveLocalOnly().catch(() => {});
        renderKeyboard();
        renderLightingPanel();
      }
    };
    $("#baseMulticolor").onchange = (e) => {
      curProfile().baseLighting.multicolor = e.target.checked;
      markDirty("lighting", true);
      saveLocalOnly().catch(() => {});
      renderLightingPanel();
    };
    $("#baseBrightness").oninput = (e) => {
      curProfile().baseLighting.brightness = Number(e.target.value);
      $("#lblBaseBright").textContent = `${e.target.value}%`;
      markDirty("lighting", true);
      renderLightingPanel();
    };
    $("#baseBrightness").onchange = () => saveLocalOnly().catch(() => {});
    $("#baseSpeed").oninput = (e) => {
      curProfile().baseLighting.speed = Number(e.target.value);
      $("#lblBaseSpeed").textContent = `${e.target.value}%`;
      markDirty("lighting", true);
      renderLightingPanel();
    };
    $("#baseSpeed").onchange = () => saveLocalOnly().catch(() => {});

    $("#btnBrushAdd").onclick = () => { state.brushMode = "paint"; renderLightingPanel(); renderToolbarAndQuickBar(); };
    $("#btnBrushErase").onclick = () => { state.brushMode = "erase"; renderLightingPanel(); renderToolbarAndQuickBar(); };
    $("#brushColor").oninput = (e) => { state.brushColor = e.target.value.toUpperCase(); $("#brushColorHex").value = state.brushColor; };
    $("#brushColorHex").onchange = (e) => {
      if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
        state.brushColor = e.target.value.toUpperCase();
        $("#brushColor").value = state.brushColor;
      }
    };
    $("#brushBreathing").onchange = (e) => { state.brushBreathing = e.target.checked; };
    $("#perKeyBrightness").oninput = (e) => {
      curProfile().perKeyLighting.brightness = Number(e.target.value);
      $("#lblPerKeyBright").textContent = `${e.target.value}%`;
      markDirty("lighting", true);
    };
    $("#perKeyBrightness").onchange = () => saveLocalOnly().catch(() => {});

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

    $("#btnClearPerKeyLed").onclick = () => {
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
    $("#mtTimeout").oninput = (e) => { $("#lblMtTimeout").textContent = `${e.target.value} ms`; };
    $("#dksDepth").oninput = (e) => { $("#lblDksDepth").textContent = `${Number(e.target.value).toFixed(1)} mm`; };

    $("#btnSaveKbLocal").onclick = () => {
      const keyId = state.kbSelectedKey;
      if (!keyId) return;
      const kb = curLayer().keybindings;
      const wasBound = kb.remaps.some(x => x.sourceKey === keyId)
        || kb.modTaps.some(x => x.triggerKey === keyId)
        || kb.toggles.some(x => x.triggerKey === keyId)
        || kb.dks.some(x => x.triggerKey === keyId);
      kb.remaps = kb.remaps.filter(x => x.sourceKey !== keyId);
      kb.modTaps = kb.modTaps.filter(x => x.triggerKey !== keyId);
      kb.toggles = kb.toggles.filter(x => x.triggerKey !== keyId);
      kb.dks = kb.dks.filter(x => x.triggerKey !== keyId);

      const t = $("#kbType").value;
      if (t === "default") {
        if (wasBound) state.pendingClearedKeys.add(keyId);
      } else {
        state.pendingClearedKeys.delete(keyId);
      }
      if (t === "remap") {
        kb.remaps.push({
          sourceKey: keyId,
          targetKey: $("#remapTarget").value,
          modifier1: $("#remapMod1").value || null,
          modifier2: $("#remapMod2").value || null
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
      }

      markDirty("keybindings", true);
      saveLocalOnly().catch(() => {});
      renderKeyboard();
      renderKeybindingsPanel();
      toast(`Updated ${keyId}.`);
    };

    $("#btnResetKeyHw").onclick = async () => {
      if (!state.kbSelectedKey) return;
      setBusy(true, `Resetting ${state.kbSelectedKey}...`);
      try {
        const res = await api.send("POST", "/api/keybindings/clear", {
          profileIndex: state.data.activeProfileIndex,
          layerIndex: curProfile().activeLayerIndex,
          key: state.kbSelectedKey
        });
        toast(res.message, res.success ? "ok" : "err");
        state.data = await api.get("/api/profiles");
        renderAll();
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };

    $("#btnFlashKeybindings").onclick = async () => {
      setBusy(true, "Flashing keybindings...");
      try {
        for (const clearedKey of [...state.pendingClearedKeys]) {
          const clrRes = await api.send("POST", "/api/keybindings/clear", {
            profileIndex: state.data.activeProfileIndex,
            layerIndex: curProfile().activeLayerIndex,
            key: clearedKey
          });
          if (!clrRes.success) throw new Error(clrRes.message);
          state.pendingClearedKeys.delete(clearedKey);
        }
        const res = await api.send("POST", "/api/apply/keybindings", state.data);
        if (res.success) markDirty("keybindings", false);
        toast(res.message, res.success ? "ok" : "err");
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

    const runCal = async (stage, label) => {
      setBusy(true, label);
      try {
        const res = await api.send("POST", `/api/calibration/${stage}`);
        toast(res.message, res.success ? "ok" : "err");
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };
    $("#btnCal1").onclick = () => runCal(1, "Calibrating rest baseline...");
    $("#btnCal3").onclick = () => runCal(3, "Starting full-press scan...");
    $("#btnCal4").onclick = () => runCal(4, "Saving calibration...");

    $("#perfDebounce").oninput = (e) => { $("#lblDebounce").textContent = `${e.target.value} ms`; };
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
        if (res.success) curLayer().debounceMs = Number($("#perfDebounce").value);
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };
    $("#btnApplyPolling").onclick = async () => {
      if (!confirm("Apply USB polling rate (0x04) now? Make sure the keyboard is on a rear CPU-direct USB port.")) return;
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
        }
      } catch (e) { toast(e.message, "err"); }
      finally { setBusy(false); }
    };
  }

  function connectEvents() {
    const es = new EventSource("/api/events");
    es.onmessage = (e) => {
      try {
        const evt = JSON.parse(e.data);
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
          refreshStatus(false, true);
        } else if (evt.type === "raw_polling") {
          renderPollingStats(evt.pollingStats);
        }
      } catch {}
    };
  }

  async function refreshStatus(queryFw, queryFlash = true) {
    try {
      state.status = await api.get(`/api/status?fw=${queryFw ? "true" : "false"}&flash=${queryFlash ? "true" : "false"}`);
      renderStatus();
    } catch (e) {
      toast(`Status check failed: ${e.message}`, "err");
    }
  }

  async function syncFromHardware(showToast = true) {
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

  async function boot() {
    initKeyboardGrid();
    populateKeySelects();
    bindEvents();
    connectEvents();

    const [syncRes, logs, pollStats] = await Promise.all([
      api.send("POST", "/api/hardware/sync"),
      api.get("/api/logs"),
      api.get("/api/polling")
    ]);
    state.data = syncRes.data || await api.get("/api/profiles");
    state.status = syncRes.status;
    logs.forEach(l => appendLog(l.message));
    renderStatus();
    renderAll();
    renderPollingStats(pollStats);
    if (syncRes.success) {
      toast(syncRes.message, "ok");
    }
  }

  boot().catch(err => toast(`Startup error: ${err.message}`, "err"));
})();
