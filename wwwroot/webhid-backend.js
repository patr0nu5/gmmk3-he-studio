(() => {
  const P = window.GMMK3_PROTOCOL;
  const STORAGE_KEY = "gmmk3-he-studio-profiles-v1";

  const FEATURE_FILTERS = [
    { vendorId: 0x342D, usagePage: P.VENDOR_USAGE_PAGE, usage: P.FEATURE_USAGE },
    { vendorId: 0x3794, usagePage: P.VENDOR_USAGE_PAGE, usage: P.FEATURE_USAGE }
  ];

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function hasCollection(dev, usagePage, usage) {
    if (!dev || !Array.isArray(dev.collections)) return false;
    return dev.collections.some(c => c.usagePage === usagePage && c.usage === usage);
  }

  function createWebHidBackend() {
    let featureDev = null;
    let inputDev = null;
    let connectedSpec = null;
    let lastHwProfile = null;
    let vizActive = false;
    let manualDisconnect = false;
    let ioChain = Promise.resolve();
    const listeners = new Set();
    const recentLogs = [];

    function emit(evt) {
      const payload = { timestampMs: Date.now(), ...evt };
      if (payload.type === "log") {
        recentLogs.push(payload);
        if (recentLogs.length > 200) recentLogs.shift();
      }
      for (const fn of listeners) {
        try { fn(payload); } catch {}
      }
    }

    function log(message) {
      emit({ type: "log", message });
    }

    function progress(current, total, message) {
      emit({ type: "progress", progressCurrent: current, progressTotal: total, message });
    }

    function enqueueIo(fn) {
      const run = ioChain.then(fn, fn);
      ioChain = run.catch(() => {});
      return run;
    }

    function loadData() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
            return P.sanitizeStudioData(parsed);
          }
        }
      } catch {}
      const def = P.createDefaultStudioData();
      saveData(def);
      return def;
    }

    function saveData(data) {
      const clean = P.sanitizeStudioData(structuredClone(data));
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(clean)); } catch {}
      return clean;
    }

    function updateData(mutator) {
      const data = loadData();
      mutator(data);
      return saveData(data);
    }

    function onInputReport(e) {
      const view = e.data;
      const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
      let cmd = -1;
      let b1 = 0;
      let b2 = 0;
      if (e.reportId === 5 && bytes.length >= 2) {
        cmd = bytes[0];
        b1 = bytes[1];
        b2 = bytes.length >= 3 ? bytes[2] : 0;
      } else {
        const start = bytes.length >= 4 && bytes[0] === 0 && bytes[1] === 5 ? 1 : 0;
        if (bytes.length >= start + 3 && bytes[start] === 5) {
          cmd = bytes[start + 1];
          b1 = bytes[start + 2];
          b2 = bytes.length >= start + 4 ? bytes[start + 3] : 0;
        }
      }

      if (cmd === 27) {
        const raw = b1;
        const clamped = Math.min(40, Math.max(0, raw));
        emit({
          type: "travel",
          rawValue: raw,
          travelMm: Math.round((clamped / 10.0) * 100) / 100,
          percent: Math.round((clamped / 40.0) * 100)
        });
      } else if (cmd === 1) {
        emit({
          type: "profile_changed",
          profileIndex: b1,
          layerIndex: b2
        });
      }
    }

    function detachInput() {
      if (inputDev) {
        inputDev.removeEventListener("inputreport", onInputReport);
      }
    }

    async function ensureOpen(dev) {
      if (!dev) return false;
      if (!dev.opened) await dev.open();
      return dev.opened;
    }

    async function closeQuietly(dev) {
      if (dev && dev.opened) {
        try { await dev.close(); } catch {}
      }
    }

    async function sendFeatureNoLock(pkt65) {
      if (!featureDev) throw new Error("Keyboard not connected.");
      await ensureOpen(featureDev);
      await featureDev.sendFeatureReport(0, pkt65.slice(1));
    }

    async function getFeatureNoLock() {
      if (!featureDev) throw new Error("Keyboard not connected.");
      await ensureOpen(featureDev);
      const view = await featureDev.receiveFeatureReport(0);
      return new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
    }

    async function bindPairedDevices(preferredFeat = null) {
      if (!("hid" in navigator)) return false;
      let devs = [];
      try {
        devs = await navigator.hid.getDevices();
      } catch {
        return false;
      }
      if (manualDisconnect) return false;
      let foundFeat = null;
      let foundSpec = null;
      if (preferredFeat && hasCollection(preferredFeat, P.VENDOR_USAGE_PAGE, P.FEATURE_USAGE)) {
        const prefSpec = P.findSupportedSpec(preferredFeat.vendorId, preferredFeat.productId);
        if (prefSpec) {
          foundFeat = preferredFeat;
          foundSpec = prefSpec;
        }
      }
      if (!foundFeat) {
        for (const d of devs) {
          const spec = P.findSupportedSpec(d.vendorId, d.productId);
          if (!spec) continue;
          if (hasCollection(d, P.VENDOR_USAGE_PAGE, P.FEATURE_USAGE)) {
            foundFeat = d;
            foundSpec = spec;
            break;
          }
        }
      }
      if (!foundFeat) {
        featureDev = null;
        connectedSpec = null;
        lastHwProfile = null;
        detachInput();
        inputDev = null;
        return false;
      }

      featureDev = foundFeat;
      connectedSpec = foundSpec;

      let foundIn = hasCollection(foundFeat, P.VENDOR_USAGE_PAGE, P.INPUT_USAGE) ? foundFeat : null;
      if (!foundIn) {
        for (const d of devs) {
          if (d.vendorId === foundFeat.vendorId && d.productId === foundFeat.productId && hasCollection(d, P.VENDOR_USAGE_PAGE, P.INPUT_USAGE)) {
            foundIn = d;
            break;
          }
        }
      }
      if (foundIn !== inputDev) {
        detachInput();
        inputDev = foundIn;
      }
      return true;
    }

    function isLinuxHost() {
      const ua = typeof navigator !== "undefined" ? (navigator.userAgent || "") : "";
      const plat = typeof navigator !== "undefined" ? (navigator.platform || "") : "";
      return /Linux/i.test(`${ua} ${plat}`) && !/Android/i.test(ua);
    }

    async function requestConnect() {
      if (!("hid" in navigator)) {
        throw new Error("WebHID is not supported in this browser. Use Chrome, Edge, Brave, or Opera.");
      }
      const picked = await navigator.hid.requestDevice({ filters: FEATURE_FILTERS });
      if (!picked || picked.length === 0) return false;
      const dev = picked.find(d => hasCollection(d, P.VENDOR_USAGE_PAGE, P.FEATURE_USAGE)) || picked[0];
      const spec = P.findSupportedSpec(dev.vendorId, dev.productId);
      if (!spec) throw new Error("Unsupported HID device selected.");
      try {
        await ensureOpen(dev);
        await closeQuietly(dev);
      } catch (err) {
        if (isLinuxHost()) {
          const wrapped = new Error("Linux blocked hidraw access. Add the udev rule for Glorious VIDs (0x342D / 0x3794) and replug the keyboard.");
          wrapped.isLinuxUdev = true;
          throw wrapped;
        }
        throw err;
      }
      manualDisconnect = false;
      featureDev = dev;
      connectedSpec = spec;
      await bindPairedDevices(dev);
      log(`WebHID connected: ${spec.name} (${spec.filter})`);
      return true;
    }

    async function probeUnsupportedBoard() {
      if (!("hid" in navigator)) {
        throw new Error("WebHID is not supported in this browser. Use Chrome, Edge, Brave, or Opera.");
      }
      const picked = await navigator.hid.requestDevice({
        filters: [{ vendorId: 0x342D }, { vendorId: 0x3794 }]
      });
      if (!picked || picked.length === 0) return null;

      const allPaired = await navigator.hid.getDevices().catch(() => []);
      const pickedKeys = new Set(picked.map(d => `${d.vendorId}:${d.productId}`));
      const grouped = new Map();

      const addDev = (d) => {
        const key = `${d.vendorId}:${d.productId}`;
        if (!pickedKeys.has(key)) return;
        const vidHex = d.vendorId.toString(16).toUpperCase().padStart(4, "0");
        const pidHex = d.productId.toString(16).toUpperCase().padStart(4, "0");
        const vidPid = `0x${vidHex}:0x${pidHex}`;
        const spec = P.findSupportedSpec(d.vendorId, d.productId);
        if (!grouped.has(key)) {
          grouped.set(key, {
            vidPid,
            productName: d.productName || "Glorious HID Device",
            supported: Boolean(spec),
            knownModel: spec ? spec.name : null,
            collections: [],
            featureDevice: null
          });
        }
        const entry = grouped.get(key);
        for (const c of (d.collections || [])) {
          const up = `0x${(c.usagePage || 0).toString(16).toUpperCase().padStart(4, "0")}`;
          const u = `0x${(c.usage || 0).toString(16).toUpperCase().padStart(4, "0")}`;
          const fLen = Array.isArray(c.featureReports) && c.featureReports.length > 0
            ? Math.max(...c.featureReports.map(r => (r.items || []).reduce((acc, it) => acc + Math.ceil(((it.reportSize || 0) * (it.reportCount || 0)) / 8), 0)))
            : 0;
          const iLen = Array.isArray(c.inputReports) && c.inputReports.length > 0
            ? Math.max(...c.inputReports.map(r => (r.items || []).reduce((acc, it) => acc + Math.ceil(((it.reportSize || 0) * (it.reportCount || 0)) / 8), 0)))
            : 0;
          const oLen = Array.isArray(c.outputReports) && c.outputReports.length > 0
            ? Math.max(...c.outputReports.map(r => (r.items || []).reduce((acc, it) => acc + Math.ceil(((it.reportSize || 0) * (it.reportCount || 0)) / 8), 0)))
            : 0;
          if (!entry.collections.some(x => x.usagePage === up && x.usage === u && x.featureBytes === fLen && x.inputBytes === iLen)) {
            entry.collections.push({ usagePage: up, usage: u, featureBytes: fLen, inputBytes: iLen, outputBytes: oLen });
          }
        }
        if (!entry.featureDevice && hasCollection(d, P.VENDOR_USAGE_PAGE, P.FEATURE_USAGE)) {
          entry.featureDevice = d;
        }
      };

      for (const d of picked) addDev(d);
      for (const d of allPaired) addDev(d);

      const fwLines = [];
      for (const entry of grouped.values()) {
        if (!entry.featureDevice) continue;
        const fdev = entry.featureDevice;
        await enqueueIo(async () => {
          try {
            await ensureOpen(fdev);
            const readOne = async (op) => {
              await fdev.sendFeatureReport(0, P.buildGetFwVersion(op).slice(1));
              await sleep(120);
              const view = await fdev.receiveFeatureReport(0);
              return P.parseFwVersionResponse(new Uint8Array(view.buffer, view.byteOffset, view.byteLength));
            };
            const versions = [await readOne(0xF0), await readOne(0x80), await readOne(0xAE)].filter(Boolean);
            if (versions.length > 0) fwLines.push(`${entry.vidPid}: ${versions.join(" / ")}`);
          } catch {
          } finally {
            if (fdev !== featureDev || !vizActive) await closeQuietly(fdev);
          }
        });
      }

      const devices = Array.from(grouped.values()).map(({ featureDevice, ...rest }) => rest);
      const lines = [
        "### Board Probe (WebHID)",
        `- Platform: ${navigator.platform || "Unknown"}`,
        `- Browser: ${navigator.userAgent || "Unknown"}`
      ];
      for (const d of devices) {
        lines.push(`- Device: \`${d.productName}\` (\`${d.vidPid}\`) - ${d.supported ? `Supported (${d.knownModel})` : "Not yet mapped"}`);
        for (const c of d.collections) {
          lines.push(`  - \`UP=${c.usagePage} U=${c.usage}\` (Feature=${c.featureBytes}B, Input=${c.inputBytes}B, Output=${c.outputBytes}B)`);
        }
      }
      if (fwLines.length > 0) {
        lines.push(`- Firmware: ${fwLines.join("; ")}`);
      }
      const report = lines.join("\n");
      log(`Board probe completed (${devices.length} device(s)).`);
      return {
        success: true,
        message: `Probed ${devices.length} Glorious HID device(s).`,
        devices,
        issueMarkdown: report
      };
    }

    async function disconnect() {
      manualDisconnect = true;
      return enqueueIo(async () => {
        detachInput();
        if (vizActive && featureDev) {
          try { await sendFeatureNoLock(P.buildVisualization(false)); } catch {}
        }
        if (inputDev && inputDev !== featureDev) {
          await closeQuietly(inputDev);
        }
        await closeQuietly(featureDev);
        featureDev = null;
        inputDev = null;
        connectedSpec = null;
        lastHwProfile = null;
        vizActive = false;
        log("WebHID disconnected.");
      });
    }

    async function getStatus(queryFirmware = true, queryFlash = true) {
      const supported = "hid" in navigator;
      if (supported && !featureDev && !manualDisconnect) {
        await bindPairedDevices();
      }
      const status = {
        connected: Boolean(featureDev && connectedSpec),
        webHidMode: true,
        webHidSupported: supported,
        model: connectedSpec ? connectedSpec.name : "GMMK 3 HE",
        layout: connectedSpec ? connectedSpec.layout : "100",
        wireless: connectedSpec ? Boolean(connectedSpec.wireless) : false,
        connection: connectedSpec ? (connectedSpec.connection || "USB") : "USB",
        vidPid: connectedSpec ? connectedSpec.filter : null,
        hardwareProfileIndex: null,
        hardwareLayerIndex: null,
        firmwareWired: null,
        firmwareRf: null,
        firmwareLed: null,
        battery: null,
        gloriousCoreRunning: false,
        gloriousCoreProfilesAvailable: false,
        dynamicLightingEnabled: false,
        usbController: "WebHID (Browser)",
        chipsetUsbWarning: false,
        usbPolling: null,
        flashState: null,
        visualizationActive: vizActive,
        rawPollingActive: false,
        error: null
      };

      if (!supported) {
        status.error = "WebHID requires Chrome, Edge, Brave, or Opera (or download the Windows desktop exe).";
        return status;
      }
      if (!featureDev || !connectedSpec) {
        status.error = "Click Connect Keyboard to grant browser access to your GMMK 3 HE.";
        return status;
      }

      return enqueueIo(async () => {
        try {
          let profRes = null;
          for (let attempt = 0; attempt < 2; attempt++) {
            await sendFeatureNoLock(P.buildGetProfileIndex());
            await sleep(150);
            try {
              profRes = P.parseProfileIndexResponse(await getFeatureNoLock());
              break;
            } catch (parseErr) {
              if (attempt === 1) throw parseErr;
              await sleep(150);
            }
          }
          lastHwProfile = profRes.profileIndex;
          status.hardwareProfileIndex = profRes.profileIndex;
          status.hardwareLayerIndex = profRes.layerIndex;

          if (queryFirmware) {
            const readFw = async (op, label) => {
              try {
                await sendFeatureNoLock(P.buildGetFwVersion(op));
                await sleep(150);
                return P.parseFwVersionResponse(await getFeatureNoLock());
              } catch (ex) {
                log(`Firmware read 0x${op.toString(16).toUpperCase()} (${label}) skipped: ${ex.message}`);
                return null;
              }
            };
            status.firmwareWired = await readFw(240, "KB");
            status.firmwareRf = await readFw(128, "RF");
            status.firmwareLed = await readFw(174, "LED");
          }

          if (queryFlash) {
            const flash = {
              profileIndex: profRes.profileIndex,
              layerIndex: profRes.layerIndex,
              actuationModeCode: null,
              actuationModeName: null,
              baseLighting: null,
              sideLighting: null,
              sleepTimer: null,
              usbPollingRateHz: null,
              debounceMs: null,
              perKeyActuationReadable: false,
              perKeyLightingReadable: false,
              syncedAtMs: Date.now()
            };

            try {
              await sendFeatureNoLock(P.buildGetBaseLighting(0x87));
              await sleep(150);
              flash.baseLighting = P.parseBaseLightingResponse(0x87, await getFeatureNoLock());
            } catch (ex) {
              log(`Flash read 0x87 (Base LED) skipped: ${ex.message}`);
            }

            try {
              await sendFeatureNoLock(P.buildGetBaseLighting(0x88));
              await sleep(150);
              flash.sideLighting = P.parseBaseLightingResponse(0x88, await getFeatureNoLock());
            } catch (ex) {
              log(`Flash read 0x88 (Side LED) skipped: ${ex.message}`);
            }

            try {
              await sendFeatureNoLock(P.buildGetActuationMode());
              await sleep(150);
              const mode = P.parseActuationModeResponse(await getFeatureNoLock());
              if (mode) {
                flash.actuationModeCode = mode.modeCode;
                flash.actuationModeName = mode.modeName;
              }
            } catch (ex) {
              log(`Flash read 0x9D (Actuation Mode) skipped: ${ex.message}`);
            }

            try {
              await sendFeatureNoLock(P.buildGetSleepTimer());
              await sleep(150);
              flash.sleepTimer = P.parseSleepTimerResponse(await getFeatureNoLock(), connectedSpec?.connection);
            } catch (ex) {
              log(`Flash read 0x92 (Sleep Timer) skipped: ${ex.message}`);
            }

            try {
              await sendFeatureNoLock(P.buildGetPollingRate());
              await sleep(150);
              flash.usbPollingRateHz = P.parsePollingRateResponse(await getFeatureNoLock());
            } catch (ex) {
              log(`Flash read 0x84 (Polling Rate) skipped: ${ex.message}`);
            }

            try {
              await sendFeatureNoLock(P.buildGetDebounce());
              await sleep(150);
              flash.debounceMs = P.parseDebounceResponse(await getFeatureNoLock());
            } catch (ex) {
              log(`Flash read 0x91 (Debounce) skipped: ${ex.message}`);
            }

            status.flashState = flash;
          }

          if (connectedSpec && connectedSpec.wireless) {
            try {
              await sendFeatureNoLock(P.buildGetBatteryState(connectedSpec.connection));
              await sleep(150);
              status.battery = P.parseBatteryStateResponse(connectedSpec.connection, await getFeatureNoLock());
            } catch (ex) {
              log(`Battery read skipped: ${ex.message}`);
            }
          }
        } catch (ex) {
          status.error = ex.message || String(ex);
          log(`Status read error: ${status.error}`);
        } finally {
          if (!vizActive) await closeQuietly(featureDev);
        }
        return status;
      });
    }

    async function executeBatch(operationName, steps, initialDelayMs = 0) {
      const result = { success: false, packetsSent: 0, message: "", logs: [] };
      if (!featureDev) {
        result.message = "Keyboard not connected. Click Connect Keyboard first.";
        return result;
      }

      return enqueueIo(async () => {
        let resumeViz = false;
        try {
          resumeViz = vizActive;
          if (resumeViz) {
            detachInput();
            if (inputDev && inputDev !== featureDev) await closeQuietly(inputDev);
            await sendFeatureNoLock(P.buildVisualization(false));
            vizActive = false;
            await sleep(150);
          }

          if (initialDelayMs > 0) await sleep(initialDelayMs);

          const total = steps.length;
          for (let i = 0; i < total; i++) {
            const [pkt, delayMs, label] = steps[i];
            await sendFeatureNoLock(pkt);
            if (pkt.length > 2 && pkt[1] === 0x05) lastHwProfile = pkt[2];
            result.packetsSent++;
            const line = `[${i + 1}/${total}] OK ${label} (cmd=0x${pkt[1].toString(16).toUpperCase().padStart(2, "0")})`;
            result.logs.push(line);
            log(line);
            progress(i + 1, total, `${operationName}: ${label}`);
            if (delayMs > 0) await sleep(delayMs);
          }

          result.success = true;
          result.message = `${operationName}: sent ${result.packetsSent} packet(s).`;
          progress(total, total, result.message);

          if (resumeViz && featureDev) {
            try {
              if (inputDev) {
                await ensureOpen(inputDev);
                inputDev.removeEventListener("inputreport", onInputReport);
                inputDev.addEventListener("inputreport", onInputReport);
              }
              await sendFeatureNoLock(P.buildVisualization(true));
              await sleep(150);
              vizActive = true;
            } catch (vizEx) {
              detachInput();
              if (inputDev && inputDev !== featureDev) await closeQuietly(inputDev);
              vizActive = false;
              emit({ type: "visualization_changed", rawValue: 0 });
              log(`Live travel resume failed after ${operationName}: ${vizEx.message || vizEx}`);
            }
          }
        } catch (ex) {
          if (resumeViz || vizActive) {
            detachInput();
            if (inputDev && inputDev !== featureDev) await closeQuietly(inputDev);
            vizActive = false;
            emit({ type: "visualization_changed", rawValue: 0 });
          }
          result.success = false;
          result.message = `${operationName} failed: ${ex.message || ex}`;
          result.logs.push(`ERROR: ${ex.message || ex}`);
          log(result.message);
        } finally {
          if (!vizActive) await closeQuietly(featureDev);
        }
        return result;
      });
    }

    async function setVisualization(enabled) {
      if (!featureDev) {
        return { success: false, packetsSent: 0, message: "Keyboard not connected.", logs: [] };
      }

      if (enabled && !inputDev && "hid" in navigator && connectedSpec) {
        try {
          const picked = await navigator.hid.requestDevice({
            filters: [{
              vendorId: connectedSpec.vid,
              productId: connectedSpec.pid,
              usagePage: P.VENDOR_USAGE_PAGE,
              usage: P.INPUT_USAGE
            }]
          });
          if (picked && picked.length > 0) {
            inputDev = picked.find(d => hasCollection(d, P.VENDOR_USAGE_PAGE, P.INPUT_USAGE)) || picked[0];
          }
        } catch (ex) {
          log(`Travel input permission error: ${ex.message || ex}`);
        }
        if (!inputDev) {
          await bindPairedDevices();
        }
        if (!inputDev) {
          return {
            success: false,
            packetsSent: 0,
            message: "Select the keyboard sensor interface in the browser prompt to enable Live Travel Test.",
            logs: []
          };
        }
      }

      return enqueueIo(async () => {
        try {
          if (!enabled) {
            detachInput();
            if (inputDev && inputDev !== featureDev) await closeQuietly(inputDev);
          }
          if (enabled && inputDev) {
            await ensureOpen(inputDev);
            inputDev.removeEventListener("inputreport", onInputReport);
            inputDev.addEventListener("inputreport", onInputReport);
          }
          await sendFeatureNoLock(P.buildVisualization(enabled));
          await sleep(150);
          vizActive = enabled;
          const msg = enabled ? "Live travel sensor enabled." : "Live travel sensor disabled.";
          log(msg);
          return { success: true, packetsSent: 1, message: msg, logs: [] };
        } catch (ex) {
          detachInput();
          if (inputDev && inputDev !== featureDev) await closeQuietly(inputDev);
          vizActive = false;
          const msg = `Visualization toggle failed: ${ex.message || ex}`;
          log(msg);
          return { success: false, packetsSent: 0, message: msg, logs: [] };
        } finally {
          if (!vizActive) await closeQuietly(featureDev);
        }
      });
    }

    function exportProfiles() {
      const data = loadData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gmmk3-he-studio-profiles.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function looksLikeCoreProfilesJson(root) {
      if (!root || typeof root !== "object" || !Array.isArray(root.profiles)) return false;
      if (Object.prototype.hasOwnProperty.call(root, "schemaVersion")) return false;
      return root.profiles.some(item =>
        item && typeof item === "object" && (
          Object.prototype.hasOwnProperty.call(item, "presetLightingRecord") ||
          Object.prototype.hasOwnProperty.call(item, "perKeyLightingRecord") ||
          (item.layers && typeof item.layers === "object" && !Array.isArray(item.layers))
        )
      );
    }

    function parseRgbaColor(val, fallback) {
      if (typeof val === "string") return P.sanitizeHexColor(val, fallback);
      if (Array.isArray(val) && val.length >= 3) {
        const ch = [0, 1, 2].map(i => Math.min(255, Math.max(0, Math.trunc(Number(val[i]) || 0))));
        return `#${ch.map(c => c.toString(16).toUpperCase().padStart(2, "0")).join("")}`;
      }
      return fallback;
    }

    function roundMm(val, fallback) {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.round(Math.min(4.0, Math.max(0.1, n)) * 10) / 10;
    }

    function extractCoreKeyId(obj, prop) {
      const v = obj && obj[prop];
      if (typeof v === "string") return v;
      if (v && typeof v === "object") return v.keyIdentifier || v.key || null;
      return null;
    }

    function looksLikeCoreMacrosJson(root) {
      if (!root || typeof root !== "object" || !Array.isArray(root.macros)) return false;
      if (Object.prototype.hasOwnProperty.call(root, "schemaVersion") || Object.prototype.hasOwnProperty.call(root, "profiles")) return false;
      return true;
    }

    function normalizeCorePhysicalKey(raw) {
      if (!raw) return null;
      const map = { BackslashLeft: "IntlBackslash", Hashtag: "IntlHash", Return: "Enter", Menu: "ContextMenu", Custom_Fnkey: "Fn" };
      return Object.prototype.hasOwnProperty.call(map, raw) ? map[raw] : raw;
    }

    function importCoreMacrosIntoData(root, data) {
      const macros = [];
      let nextSlot = 1;
      for (const item of root.macros) {
        if (!item || typeof item !== "object" || macros.length >= 16) continue;
        let slot = Math.min(16, Math.max(1, Math.trunc(Number(item.value ?? nextSlot) || nextSlot)));
        if (macros.some(m => m.slot === slot)) {
          slot = 0;
          for (let s = 1; s <= 16; s++) {
            if (!macros.some(m => m.slot === s)) { slot = s; break; }
          }
          if (slot === 0) continue;
        }
        nextSlot = Math.min(16, slot + 1);
        const name = String(item.name || `CORE Macro ${slot}`).slice(0, 32);
        const mode = (item.mode === "Toggle" || item.mode === "RepeatWhileHolding") ? item.mode : "NoRepeat";
        const points = [];
        const entries = item.schedule && Array.isArray(item.schedule.entries) ? item.schedule.entries : [];
        for (const ent of entries) {
          if (!ent || !Array.isArray(ent.actions)) continue;
          for (const act of ent.actions) {
            if (!act) continue;
            const k = normalizeCorePhysicalKey(act.inputName);
            if (!k || k === "None" || !Object.prototype.hasOwnProperty.call(P.HID_KEY_CODE_MAP, k)) continue;
            const start = Math.max(0, Math.trunc(Number(act.startTime ?? 0) || 0));
            const end = Math.max(start + 10, Math.trunc(Number(act.endTime ?? (start + 20)) || (start + 20)));
            points.push({ key: k, time: start, press: true });
            points.push({ key: k, time: end, press: false });
          }
        }
        points.sort((a, b) => a.time - b.time);
        const events = points.map((pt, i) => ({
          key: pt.key,
          press: pt.press,
          delayMs: Math.min(65535, Math.max(1, i + 1 < points.length ? (points[i + 1].time - pt.time) : 10))
        }));
        if (events.length === 0) continue;
        macros.push({ slot, name, mode, repeatCount: 1, events });
      }
      data.macros = macros;
      return P.sanitizeStudioData(data);
    }

    function importCoreProfilesJson(root) {
      const hasPhys = (k) => P.isKnownPhysicalKey(k);
      const hasHid = (k) => Boolean(k) && Object.prototype.hasOwnProperty.call(P.HID_KEY_CODE_MAP, k);
      const selected = root.profiles
        .filter(p => p && typeof p === "object")
        .sort((a, b) => (Number(a.order ?? 99) - Number(b.order ?? 99)))
        .slice(0, 3);
      const data = P.createDefaultStudioData();
      const normalizeCoreKey = (raw) => {
        if (!raw) return null;
        const aliases = {
          BackslashLeft: "IntlBackslash", Hashtag: "IntlHash", Return: "Enter",
          Multimedia_Fun_0: "MediaPlayer", OpenMediaPlayer: "MediaPlayer",
          Multimedia_Fun_1: "MediaPlayPause", PlayPause: "MediaPlayPause",
          Multimedia_Fun_4: "MediaStop", Stop: "MediaStop",
          Multimedia_Fun_5: "MediaMute", Mute: "MediaMute", AudioVolumeMute: "MediaMute",
          Multimedia_Fun_6: "MediaVolumeUp", VolumeUp: "MediaVolumeUp", AudioVolumeUp: "MediaVolumeUp", Volume_Increase: "MediaVolumeUp",
          Multimedia_Fun_7: "MediaVolumeDown", VolumeDown: "MediaVolumeDown", AudioVolumeDown: "MediaVolumeDown", Volume_Decrease: "MediaVolumeDown",
          Multimedia_Fun_8: "MediaTrackNext", NextTrack: "MediaTrackNext",
          Multimedia_Fun_9: "MediaTrackPrevious", PreviousTrack: "MediaTrackPrevious",
          KEYBOARD_Fun_10: "ProfileCycleUp", ProfileCycleUp: "ProfileCycleUp",
          KEYBOARD_Fun_11: "ProfileCycleDown", ProfileCycleDown: "ProfileCycleDown",
          KEYBOARD_Fun_12: "LayerCycleUp", LayerCycleUp: "LayerCycleUp",
          KEYBOARD_Fun_13: "LayerCycleDown", LayerCycleDown: "LayerCycleDown",
          LED_Brightness_Increase: "LedBrightnessUp",
          LED_Brightness_Decrease: "LedBrightnessDown",
          MOUSE_Fun_14: "MouseLeft", mouse_left: "MouseLeft",
          MOUSE_Fun_15: "MouseRight", mouse_right: "MouseRight",
          MOUSE_Fun_16: "MouseMiddle", mouse_middle: "MouseMiddle",
          MOUSE_Fun_17: "MouseBack", mouse_back: "MouseBack",
          MOUSE_Fun_18: "MouseForward", mouse_forward: "MouseForward",
          MOUSE_Fun_19: "MouseScrollUp", MouseScrollUp: "MouseScrollUp",
          MOUSE_Fun_20: "MouseScrollDown", MouseScrollDown: "MouseScrollDown",
          MouseScrollLeft: "MouseScrollLeft", MouseScrollRight: "MouseScrollRight",
          Brightness_Increase: "ScreenBrightnessUp", Brightness_Decrease: "ScreenBrightnessDown",
          Custom_Fnkey: "Fn",
          Shortcuts_Fun_25: "ShortcutEmail", Email: "ShortcutEmail",
          Shortcuts_Fun_26: "ShortcutCalculator", Calculator: "ShortcutCalculator",
          Shortcuts_Fun_27: "ShortcutExplorer", Shortcuts_Fun_28: "ShortcutExplorer", MyComputer: "ShortcutExplorer", Explorer: "ShortcutExplorer",
          Shortcuts_Fun_29: "BrowserHome", BrowserHome: "BrowserHome",
          Shortcuts_Fun_30: "BrowserRefresh", BrowserRefresh: "BrowserRefresh",
          Shortcuts_Fun_31: "BrowserStop", BrowserStop: "BrowserStop",
          Shortcuts_Fun_32: "BrowserBack", BrowserBack: "BrowserBack",
          Shortcuts_Fun_33: "BrowserForward", BrowserForward: "BrowserForward",
          Shortcuts_Fun_34: "BrowserSearch", BrowserSearch: "BrowserSearch"
        };
        return Object.prototype.hasOwnProperty.call(aliases, raw) ? aliases[raw] : raw;
      };
      const mapCoreRotary = (bType) => {
        if (bType === "LightingBrightness") return [{ sourceKey: "EncoderUp", targetKey: "LedBrightnessUp", modifier1: null, modifier2: null }, { sourceKey: "EncoderDown", targetKey: "LedBrightnessDown", modifier1: null, modifier2: null }];
        if (bType === "Zoom") return [{ sourceKey: "EncoderUp", targetKey: "Equal", modifier1: "ControlLeft", modifier2: null }, { sourceKey: "EncoderDown", targetKey: "Minus", modifier1: "ControlLeft", modifier2: null }];
        if (bType === "ScrollX") return [{ sourceKey: "EncoderUp", targetKey: "MouseScrollDown", modifier1: null, modifier2: null }, { sourceKey: "EncoderDown", targetKey: "MouseScrollUp", modifier1: null, modifier2: null }];
        if (bType === "ScrollY") return [{ sourceKey: "EncoderUp", targetKey: "MouseScrollRight", modifier1: null, modifier2: null }, { sourceKey: "EncoderDown", targetKey: "MouseScrollLeft", modifier1: null, modifier2: null }];
        if (bType === "ScrubVideo") return [{ sourceKey: "EncoderUp", targetKey: "ArrowRight", modifier1: "ControlLeft", modifier2: null }, { sourceKey: "EncoderDown", targetKey: "ArrowLeft", modifier1: "ControlLeft", modifier2: null }];
        if (bType === "SwitchApplications") return [{ sourceKey: "EncoderUp", targetKey: "Escape", modifier1: "AltLeft", modifier2: null }, { sourceKey: "EncoderDown", targetKey: "Escape", modifier1: "AltLeft", modifier2: "ShiftLeft" }];
        if (bType === "SoundControl") return [{ sourceKey: "EncoderUp", targetKey: "MediaVolumeUp", modifier1: null, modifier2: null }, { sourceKey: "EncoderDown", targetKey: "MediaVolumeDown", modifier1: null, modifier2: null }];
        return null;
      };
      const hasOut = (k) => P.isValidOutputKey(k);

      for (let pIdx = 0; pIdx < selected.length && pIdx < 3; pIdx++) {
        const src = selected[pIdx];
        const dst = data.profiles[pIdx];
        dst.index = pIdx;
        dst.name = `CORE Profile ${pIdx + 1}`;
        dst.activeLayerIndex = Math.min(2, Math.max(0, Math.trunc(src.activeLayerIndex ?? 0)));

        const preset = src.presetLightingRecord;
        if (preset && typeof preset === "object") {
          const eff = String(preset.effectIdentifier || "NormallyOn");
          const effKey = eff.toLowerCase();
          dst.baseLighting = {
            effect: Object.prototype.hasOwnProperty.call(P.EFFECT_MAP, effKey) ? P.REVERSE_EFFECT_MAP[P.EFFECT_MAP[effKey]] : "NormallyOn",
            multicolor: Boolean(preset.multicolorMode),
            color: Array.isArray(preset.colors) && preset.colors.length > 0 ? parseRgbaColor(preset.colors[0], "#E6EDF7") : "#E6EDF7",
            brightness: Math.min(100, Math.max(0, Math.trunc(preset.brightness ?? 80))),
            speed: Math.min(100, Math.max(0, Math.trunc(preset.speed ?? 50)))
          };
        }

        dst.perKeyLighting = { brightness: 100, keys: [] };
        const pkLed = src.perKeyLightingRecord;
        if (pkLed && typeof pkLed === "object") {
          dst.perKeyLighting.brightness = Math.min(100, Math.max(0, Math.trunc(pkLed.brightness ?? 100)));
          if (Array.isArray(pkLed.keyLightingRecords)) {
            for (const item of pkLed.keyLightingRecords) {
              if (!item || typeof item !== "object") continue;
              const keyId = normalizeCorePhysicalKey(item.keyIdentifier);
              if (!keyId || (keyId !== "Badge" && keyId !== "Sidelight" && !hasPhys(keyId))) continue;
              dst.perKeyLighting.keys.push({
                key: keyId,
                color: parseRgbaColor(item.color, "#FF3B30"),
                breathing: Boolean(item.breathing)
              });
            }
          }
        }

        const perf = src.keyboardPerformanceRecord && typeof src.keyboardPerformanceRecord === "object" ? src.keyboardPerformanceRecord : {};
        const fallbackPoll = Number(perf.pollingRate ?? 1000);
        const fallbackDeb = Number(perf.inputLatency ?? 15);
        const layersObj = src.layers && typeof src.layers === "object" ? src.layers : {};

        for (let lIdx = 0; lIdx < 3; lIdx++) {
          const dstLayer = dst.layers[lIdx];
          dstLayer.index = lIdx;
          dstLayer.actuation.perKey = [];
          dstLayer.keybindings = { remaps: [], modTaps: [], toggles: [], dks: [] };
          const srcLayer = layersObj[String(lIdx)];
          if (!srcLayer || typeof srcLayer !== "object") continue;

          const poll = Number(srcLayer.pollingRate ?? fallbackPoll);
          dstLayer.pollingRateHz = Object.prototype.hasOwnProperty.call(P.POLLING_RATE_MAP, poll) ? poll : 1000;
          dstLayer.debounceMs = Math.min(20, Math.max(0, Math.trunc(srcLayer.inputLatency ?? fallbackDeb)));

          const he = srcLayer.HEProperties;
          if (he && typeof he === "object") {
            dstLayer.actuation.deadzoneMm = roundMm(he.actuationDeadzoneValue, 3.7);
            if (he.globalActuationState && typeof he.globalActuationState === "object") {
              const g = he.globalActuationState;
              dstLayer.actuation.global = {
                pressMm: roundMm(g.actuationPressValue, 2.0),
                rapidTrigger: Boolean(g.rapidTriggerEnabled),
                rtPressMm: roundMm(g.rapidTriggerPressValue, 0.2),
                rtReleaseMm: roundMm(g.rapidTriggerReleaseValue, 0.3)
              };
            }
            const perKeyArr = Array.isArray(he.perKeyAcutationStates) ? he.perKeyAcutationStates
              : (Array.isArray(he.perKeyActuationStates) ? he.perKeyActuationStates : []);
            for (const item of perKeyArr) {
              const keyId = item && normalizeCorePhysicalKey(item.keyIdentifier);
              if (!keyId || !hasPhys(keyId)) continue;
              dstLayer.actuation.perKey.push({
                key: keyId,
                pressMm: roundMm(item.actuationPressValue, 1.0),
                rapidTrigger: Boolean(item.rapidTriggerEnabled),
                rtPressMm: roundMm(item.rapidTriggerPressValue, 0.2),
                rtReleaseMm: roundMm(item.rapidTriggerReleaseValue, 0.3)
              });
            }
            if (Array.isArray(he.keyBindings_modTap)) {
              for (const item of he.keyBindings_modTap) {
                const trigger = normalizeCorePhysicalKey(item && item.triggerKeyIdentifier);
                const tap = normalizeCoreKey(extractCoreKeyId(item, "tapAction"));
                const hold = normalizeCoreKey(extractCoreKeyId(item, "holdAction")) || trigger;
                if (hasPhys(trigger) && hasOut(tap) && hasOut(hold)) {
                  dstLayer.keybindings.modTaps.push({
                    triggerKey: trigger,
                    tapKey: tap,
                    holdKey: hold,
                    holdTimeoutMs: Math.min(1000, Math.max(10, Math.trunc(item.holdTimeout ?? 200)))
                  });
                }
              }
            }
            if (Array.isArray(he.keyBindings_toggle)) {
              for (const item of he.keyBindings_toggle) {
                const trigger = normalizeCorePhysicalKey(item && item.triggerKeyIdentifier);
                const action = normalizeCoreKey(extractCoreKeyId(item, "toggleAction"));
                if (hasPhys(trigger) && hasHid(trigger) && hasOut(action)) {
                  dstLayer.keybindings.toggles.push({
                    triggerKey: trigger,
                    toggleKey: action,
                    toggleType: Math.min(1, Math.max(0, Math.trunc(item.toggleType ?? 1)))
                  });
                }
              }
            }
            if (Array.isArray(he.keyBindings_dynamicKeystroke)) {
              for (const item of he.keyBindings_dynamicKeystroke) {
                const trigger = normalizeCorePhysicalKey(item && item.triggerKeyIdentifier);
                if (!hasPhys(trigger) || !item.keys || typeof item.keys !== "object") continue;
                const readPt = (slot) => {
                  const pt = item.keys[slot];
                  const k = normalizeCoreKey(pt && (pt.keyIdentifier || pt.key || pt.bindingValue));
                  return hasOut(k) ? { key: k, continuous: Boolean(pt.continuous) } : null;
                };
                const dks = {
                  triggerKey: trigger,
                  stageOneMm: roundMm(item.stageOneActuation, 1.0),
                  stageOnePress: readPt("0"),
                  stageTwoPress: readPt("1"),
                  stageTwoRelease: readPt("2"),
                  stageOneRelease: readPt("3")
                };
                if (dks.stageOnePress || dks.stageTwoPress || dks.stageTwoRelease || dks.stageOneRelease) {
                  dstLayer.keybindings.dks.push(dks);
                }
              }
            }
          }

          const bound = srcLayer.keybindingData && Array.isArray(srcLayer.keybindingData.boundKeys) ? srcLayer.keybindingData.boundKeys : [];
          for (const item of bound) {
            const source = normalizeCorePhysicalKey(item && item.componentIdentifier);
            if (source === "RotaryEncoder") {
              const pair = mapCoreRotary(item && item.target && item.target.bindingType);
              if (pair) dstLayer.keybindings.remaps.push(pair[0], pair[1]);
              continue;
            }
            const rawTarget = item && item.target && (item.target.keyIdentifier || item.target.key || item.target.bindingValue);
            const targetKey = normalizeCoreKey(rawTarget);
            if ((hasPhys(source) || P.isRotaryKey(source)) && P.isValidOutputKey(targetKey)) {
              dstLayer.keybindings.remaps.push({ sourceKey: source, targetKey, modifier1: null, modifier2: null });
            }
          }
        }
      }
      return P.sanitizeStudioData(data);
    }

    function importProfiles(parsed) {
      if (looksLikeCoreMacrosJson(parsed)) {
        return saveData(importCoreMacrosIntoData(parsed, loadData()));
      }
      if (looksLikeCoreProfilesJson(parsed)) {
        return saveData(importCoreProfilesJson(parsed));
      }
      if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0 || parsed.profiles.length > 3) {
        throw new Error("Invalid profile JSON: expected a Studio export or Glorious CORE DeviceProfiles.json / Macros.json.");
      }
      return saveData(parsed);
    }

    async function handleRequest(method, path, body) {
      const url = new URL(path, "http://local");
      const route = url.pathname;

      if (method === "GET" && route === "/api/status") {
        const fw = url.searchParams.get("fw") !== "false";
        const flash = url.searchParams.get("flash") !== "false";
        return getStatus(fw, flash);
      }

      if (method === "POST" && route === "/api/hardware/sync") {
        const status = await getStatus(true, true);
        if (!status.connected || !status.flashState) {
          return {
            success: false,
            message: status.error || "Keyboard not connected; showing saved browser profile.",
            status,
            data: loadData()
          };
        }
        const flash = status.flashState;
        const updated = updateData(data => {
          const p = Math.min(2, Math.max(0, flash.profileIndex ?? data.activeProfileIndex));
          const l = Math.min(2, Math.max(0, flash.layerIndex ?? data.profiles[p].activeLayerIndex));
          data.activeProfileIndex = p;
          data.profiles[p].activeLayerIndex = l;
          if (flash.baseLighting) {
            data.profiles[p].baseLighting = { ...flash.baseLighting };
          }
          if (flash.sleepTimer) {
            data.sleepTimer = { ...flash.sleepTimer };
          }
          if (flash.usbPollingRateHz != null && Object.prototype.hasOwnProperty.call(P.POLLING_RATE_MAP, flash.usbPollingRateHz)) {
            data.profiles[p].layers[l].pollingRateHz = flash.usbPollingRateHz;
          }
          if (flash.debounceMs != null) {
            data.profiles[p].layers[l].debounceMs = Math.min(20, Math.max(0, Math.trunc(flash.debounceMs)));
          }
        });
        const parts = [`Slot P${(flash.profileIndex ?? 0) + 1}/L${(flash.layerIndex ?? 0) + 1}`];
        if (flash.actuationModeName) parts.push(`Actuation=${flash.actuationModeName}`);
        if (flash.baseLighting) parts.push(`LED=${flash.baseLighting.effect} ${flash.baseLighting.color} (${flash.baseLighting.brightness}%)`);
        if (flash.usbPollingRateHz != null) parts.push(`Poll=${flash.usbPollingRateHz}Hz`);
        if (flash.debounceMs != null) parts.push(`Debounce=${flash.debounceMs}ms`);
        if (flash.sleepTimer) parts.push(flash.sleepTimer.enabled ? `Sleep=${flash.sleepTimer.idleMinutes}m` : "Sleep=Off");
        if (status.battery) parts.push(`Battery=${status.battery.percent}%`);
        const summary = `Synced from onboard flash: ${parts.join(", ")}.`;
        log(summary);
        return { success: true, message: summary, status, data: updated };
      }

      if (method === "GET" && route === "/api/profiles") return loadData();
      if (method === "PUT" && route === "/api/profiles") return saveData(body);
      if (method === "POST" && route === "/api/profiles/reset") return saveData(P.createDefaultStudioData());
      if (method === "POST" && route === "/api/import") return importProfiles(body);
      if (method === "GET" && route === "/api/logs") return [...recentLogs];
      if (method === "GET" && route === "/api/polling") {
        return { active: false, totalEvents: 0, filteredEvents: 0, minDeltaMs: null, p5DeltaMs: null, peakHz: null, estimatedRateHz: null, buckets: {}, recentDeltasMs: [] };
      }

      if (method === "POST" && route === "/api/profile/activate") {
        const p = Math.min(2, Math.max(0, body.profileIndex ?? 0));
        const l = Math.min(2, Math.max(0, body.layerIndex ?? 0));
        const res = await executeBatch("Switch Profile/Layer", [
          [P.buildSetProfileIndex(p, l), P.DEFAULT_DELAY_MS, `Activate Profile ${p + 1} / Layer ${l + 1}`]
        ]);
        if (res.success) {
          lastHwProfile = p;
          updateData(d => { d.activeProfileIndex = p; d.profiles[p].activeLayerIndex = l; });
        }
        return res;
      }

      if (method === "POST" && route === "/api/apply/actuation") {
        const data = saveData(body);
        const p = data.activeProfileIndex;
        const prof = data.profiles[p];
        const l = prof.activeLayerIndex;
        const act = prof.layers[l].actuation;
        const layout = connectedSpec ? connectedSpec.layout : "100";
        const keyMap = P.getPhysicalKeyMap(layout);

        const sigOf = (v) => `${Number(v.pressMm).toFixed(1)}|${v.rapidTrigger ? 1 : 0}|${v.rapidTrigger ? `${Number(v.rtPressMm).toFixed(1)}|${Number(v.rtReleaseMm).toFixed(1)}` : ""}`;
        const perKeyById = new Map(act.perKey.map(k => [k.key, k]));
        const counts = new Map();
        for (const kName of Object.keys(keyMap)) {
          const v = perKeyById.get(kName) || act.global;
          const sig = sigOf(v);
          const cur = counts.get(sig);
          if (cur) cur.n++;
          else counts.set(sig, { n: 1, val: v });
        }
        let effGlobal = act.global;
        let bestN = -1;
        for (const entry of counts.values()) {
          if (entry.n > bestN) {
            bestN = entry.n;
            effGlobal = entry.val;
          }
        }
        const effSig = sigOf(effGlobal);

        const steps = [
          [P.buildSetCustomActuationMode(), P.DEFAULT_DELAY_MS, "Set Custom Actuation Mode (0x1D)"],
          [P.buildActuationReport(p, l, false, 0, effGlobal.pressMm, effGlobal.rapidTrigger, effGlobal.rtPressMm, effGlobal.rtReleaseMm, act.deadzoneMm),
            P.DEFAULT_DELAY_MS, `Global Actuation ${effGlobal.pressMm.toFixed(1)}mm RT=${effGlobal.rapidTrigger ? "ON" : "OFF"}`]
        ];
        for (const [kName, phys] of Object.entries(keyMap)) {
          const v = perKeyById.get(kName) || act.global;
          if (sigOf(v) === effSig) continue;
          steps.push([
            P.buildActuationReport(p, l, true, phys, v.pressMm, v.rapidTrigger, v.rtPressMm, v.rtReleaseMm, null),
            P.DEFAULT_DELAY_MS,
            `Per-Key ${kName} (#${phys}) ${v.pressMm.toFixed(1)}mm RT=${v.rapidTrigger ? `${v.rtPressMm.toFixed(1)}/${v.rtReleaseMm.toFixed(1)}` : "OFF"}`
          ]);
        }
        return executeBatch("Flash Actuation", steps);
      }

      if (method === "POST" && route === "/api/apply/lighting") {
        const data = saveData(body);
        const p = data.activeProfileIndex;
        const prof = data.profiles[p];
        const doBase = url.searchParams.get("perKeyOnly") !== "true";
        const doPerKey = url.searchParams.get("baseOnly") !== "true";
        const layout = connectedSpec ? connectedSpec.layout : "100";
        const isWirelessLink = Boolean(connectedSpec && connectedSpec.connection === "Receiver");
        const prePerKeyDelay = isWirelessLink ? P.PER_KEY_WIRELESS_INITIAL_DELAY_MS : P.PER_KEY_INITIAL_DELAY_MS;
        const pkColorDelay = isWirelessLink ? P.PER_KEY_WIRELESS_COLOR_DELAY_MS : P.PER_KEY_COLOR_DELAY_MS;
        const pkModeDelay = isWirelessLink ? P.PER_KEY_WIRELESS_MODE_DELAY_MS : P.PER_KEY_MODE_DELAY_MS;
        const steps = [];
        const switchedProfile = lastHwProfile !== p;

        if (switchedProfile) {
          const l = Math.min(2, Math.max(0, prof.activeLayerIndex ?? 0));
          steps.push([P.buildSetProfileIndex(p, l), (!doBase && doPerKey) ? prePerKeyDelay : P.DEFAULT_DELAY_MS, `Activate Profile ${p + 1} / Layer ${l + 1}`]);
        }

        if (doBase) {
          const { mainLed, sideLed } = P.buildBaseLightingReports(prof.baseLighting);
          steps.push([mainLed, P.DEFAULT_DELAY_MS, `Base Lighting (${prof.baseLighting.effect} ${prof.baseLighting.color})`]);
          steps.push([sideLed, doPerKey ? prePerKeyDelay : P.DEFAULT_DELAY_MS, `Side LED Sync (${prof.baseLighting.effect} ${prof.baseLighting.color})`]);
        }
        if (doPerKey) {
          const { colorPages, modePages } = P.buildPerKeyLightingReports(prof.perKeyLighting, layout);
          for (let i = 0; i < colorPages.length; i++) {
            steps.push([colorPages[i], pkColorDelay, `Per-Key Color Page ${i + 1}/9`]);
          }
          for (let i = 0; i < modePages.length; i++) {
            const isLast = i === modePages.length - 1;
            steps.push([modePages[i], isLast ? Math.max(pkModeDelay, P.DEFAULT_DELAY_MS) : pkModeDelay, `Per-Key Mode Page ${i + 1}/3`]);
          }
        }
        const initDelay = (doPerKey && !doBase && !switchedProfile) ? prePerKeyDelay : 0;
        const res = await executeBatch("Flash Lighting", steps, initDelay);
        if (res.success) lastHwProfile = p;
        return res;
      }

      if (method === "POST" && route === "/api/apply/keybindings") {
        const data = saveData(body);
        const p = data.activeProfileIndex;
        const prof = data.profiles[p];
        const l = prof.activeLayerIndex;
        const kb = prof.layers[l].keybindings;
        const layout = connectedSpec ? connectedSpec.layout : "100";
        const keyMap = P.getPhysicalKeyMap(layout);
        const zero4 = new Uint8Array(4);
        const steps = [];

        for (const r of kb.remaps) {
          const phys = P.getRemapPhysicalKey(layout, r.sourceKey);
          if (phys === null) continue;
          steps.push([P.buildSetKeystroke(p, l, phys, P.encodeDeviceKeyCode(r.targetKey, r.modifier1, r.modifier2), 0), P.DEFAULT_DELAY_MS, `Remap ${r.sourceKey} -> ${r.targetKey}`]);
        }
        for (const mt of kb.modTaps) {
          if (!Object.prototype.hasOwnProperty.call(keyMap, mt.triggerKey)) continue;
          const phys = keyMap[mt.triggerKey];
          steps.push([P.buildSetKeystroke(p, l, phys, P.encodeDeviceKeyCode(mt.holdKey || mt.triggerKey), 0), P.COMPLEX_KEYSTROKE_DELAY_MS, `Mod-Tap ${mt.triggerKey} hold=${mt.holdKey}`]);
          steps.push([P.buildSetKeystroke(p, l, phys, P.encodeDeviceKeyCode(mt.tapKey), 1), P.COMPLEX_KEYSTROKE_DELAY_MS, `Mod-Tap ${mt.triggerKey} tap=${mt.tapKey}`]);
          steps.push([P.buildSetKeystroke(p, l, phys, zero4, 2), P.COMPLEX_KEYSTROKE_DELAY_MS, `Mod-Tap ${mt.triggerKey} slot2`]);
          steps.push([P.buildSetKeystroke(p, l, phys, zero4, 3), P.COMPLEX_KEYSTROKE_DELAY_MS, `Mod-Tap ${mt.triggerKey} slot3`]);
          steps.push([P.buildModTapMagnetism(p, l, phys, mt.holdTimeoutMs), P.DEFAULT_DELAY_MS, `Mod-Tap ${mt.triggerKey} enable (${mt.holdTimeoutMs}ms)`]);
        }
        for (const tg of kb.toggles) {
          if (!Object.prototype.hasOwnProperty.call(keyMap, tg.triggerKey)) continue;
          const phys = keyMap[tg.triggerKey];
          steps.push([P.buildSetKeystroke(p, l, phys, P.encodeDeviceKeyCode(tg.toggleKey), 0), P.COMPLEX_KEYSTROKE_DELAY_MS, `Toggle ${tg.triggerKey} action=${tg.toggleKey}`]);
          steps.push([P.buildSetKeystroke(p, l, phys, P.encodeDeviceKeyCode(tg.triggerKey), 1), P.COMPLEX_KEYSTROKE_DELAY_MS, `Toggle ${tg.triggerKey} base`]);
          steps.push([P.buildSetKeystroke(p, l, phys, zero4, 2), P.COMPLEX_KEYSTROKE_DELAY_MS, `Toggle ${tg.triggerKey} slot2`]);
          steps.push([P.buildSetKeystroke(p, l, phys, zero4, 3), P.COMPLEX_KEYSTROKE_DELAY_MS, `Toggle ${tg.triggerKey} slot3`]);
          steps.push([P.buildToggleMagnetism(p, l, phys, tg.toggleType), P.DEFAULT_DELAY_MS, `Toggle ${tg.triggerKey} enable`]);
        }
        for (const dks of kb.dks) {
          if (!Object.prototype.hasOwnProperty.call(keyMap, dks.triggerKey)) continue;
          const phys = keyMap[dks.triggerKey];
          const points = [
            [0, dks.stageOnePress, "Stage1Press"],
            [1, dks.stageTwoPress, "Stage2Press"],
            [2, dks.stageTwoRelease, "Stage2Release"],
            [3, dks.stageOneRelease, "Stage1Release"]
          ];
          for (const [sub, act, name] of points) {
            if (act && act.key) {
              steps.push([P.buildSetKeystroke(p, l, phys, P.encodeDeviceKeyCode(act.key), sub), P.DKS_KEYSTROKE_DELAY_MS, `DKS ${dks.triggerKey} ${name}=${act.key}`]);
            }
          }
          steps.push([P.buildDksMagnetism(p, l, phys, dks), P.DEFAULT_DELAY_MS, `DKS ${dks.triggerKey} enable (stage1=${Number(dks.stageOneMm).toFixed(1)}mm)`]);
        }
        const macroBindings = Array.isArray(kb.macros) ? kb.macros : [];
        const usedSlots = [...new Set(macroBindings.map(m => m.macroSlot))];
        for (const slot of usedSlots) {
          const def = (data.macros || []).find(m => m.slot === slot);
          if (!def || !def.events || def.events.length === 0) continue;
          const pages = P.buildMacroReports(def);
          for (let i = 0; i < pages.length; i++) {
            const delay = i === pages.length - 1 ? P.DEFAULT_DELAY_MS + 300 : P.DEFAULT_DELAY_MS;
            steps.push([pages[i], delay, `Macro #${slot} (${def.name}) Page ${i + 1}/${pages.length}`]);
          }
        }
        for (const mb of macroBindings) {
          const phys = P.getRemapPhysicalKey(layout, mb.triggerKey);
          if (phys === null) continue;
          const def = (data.macros || []).find(m => m.slot === mb.macroSlot);
          if (!def || !def.events || def.events.length === 0) continue;
          const mode = mb.mode || def.mode || "NoRepeat";
          steps.push([P.buildSetKeystroke(p, l, phys, P.encodeMacroKeyCode(mb.macroSlot, mode), 0), P.DEFAULT_DELAY_MS, `Bind Macro #${mb.macroSlot} -> ${mb.triggerKey} (${mode})`]);
        }
        if (steps.length === 0) {
          return { success: true, packetsSent: 0, message: "No custom keybindings configured on this layer.", logs: [] };
        }
        return executeBatch("Flash Keybindings", steps);
      }

      if (method === "POST" && route === "/api/keybindings/clear") {
        const layout = connectedSpec ? connectedSpec.layout : "100";
        const p = Math.min(2, Math.max(0, body.profileIndex ?? 0));
        const l = Math.min(2, Math.max(0, body.layerIndex ?? 0));

        if (body.key === "RotaryEncoder") {
          const rotMap = P.getRotaryKeyMap(layout);
          const rotSteps = Object.entries(rotMap).map(([k, phys]) => [
            P.buildSetKeystroke(p, l, phys, P.getDefaultKeyCode(k), 0),
            P.DEFAULT_DELAY_MS,
            `Restore ${k} default`
          ]);
          const rotRes = await executeBatch("Reset Knob Bindings", rotSteps);
          if (rotRes.success) {
            updateData(d => {
              d.profiles[p].layers[l].keybindings.remaps = d.profiles[p].layers[l].keybindings.remaps.filter(x => !P.isRotaryKey(x.sourceKey));
              d.profiles[p].layers[l].keybindings.macros = (d.profiles[p].layers[l].keybindings.macros || []).filter(x => !P.isRotaryKey(x.triggerKey));
            });
          }
          return rotRes;
        }

        const phys = P.getRemapPhysicalKey(layout, body.key);
        if (phys === null) {
          throw new Error(`Unknown key for active layout: ${body.key}`);
        }
        const zero4 = new Uint8Array(4);
        const def4 = P.getDefaultKeyCode(body.key);
        const steps = P.isRotaryKey(body.key)
          ? [[P.buildSetKeystroke(p, l, phys, def4, 0), P.DEFAULT_DELAY_MS, `Restore ${body.key} default`]]
          : [
              [P.buildSetKeystroke(p, l, phys, def4, 0), P.COMPLEX_KEYSTROKE_DELAY_MS, `Restore ${body.key} default`],
              [P.buildSetKeystroke(p, l, phys, zero4, 1), P.COMPLEX_KEYSTROKE_DELAY_MS, `Clear ${body.key} slot1`],
              [P.buildSetKeystroke(p, l, phys, zero4, 2), P.COMPLEX_KEYSTROKE_DELAY_MS, `Clear ${body.key} slot2`],
              [P.buildSetKeystroke(p, l, phys, zero4, 3), P.COMPLEX_KEYSTROKE_DELAY_MS, `Clear ${body.key} slot3`],
              [P.buildClearHeKey(p, l, phys), P.DEFAULT_DELAY_MS, `Clear HE mode on ${body.key}`]
            ];
        const res = await executeBatch(`Reset ${body.key} Binding`, steps);
        if (res.success) {
          updateData(d => {
            const kb = d.profiles[p].layers[l].keybindings;
            kb.remaps = kb.remaps.filter(x => x.sourceKey !== body.key);
            kb.modTaps = kb.modTaps.filter(x => x.triggerKey !== body.key);
            kb.toggles = kb.toggles.filter(x => x.triggerKey !== body.key);
            kb.dks = kb.dks.filter(x => x.triggerKey !== body.key);
            kb.macros = (kb.macros || []).filter(x => x.triggerKey !== body.key);
          });
        }
        return res;
      }

      if (method === "POST" && route === "/api/apply/performance") {
        const p = Math.min(2, Math.max(0, body.profileIndex ?? 0));
        const l = Math.min(2, Math.max(0, body.layerIndex ?? 0));
        const steps = [];
        if (body.applyDebounce) {
          steps.push([P.buildDebounce(body.debounceMs), P.DEFAULT_DELAY_MS, `Set Debounce ${body.debounceMs}ms (0x11)`]);
        }
        if (body.applyPollingRate) {
          steps.push([P.buildPollingRate(p, body.pollingRateHz), P.DEFAULT_DELAY_MS, `Set Polling Rate ${body.pollingRateHz}Hz (0x04)`]);
        }
        if (body.applySleepTimer) {
          const mins = Math.min(254, Math.max(1, Math.trunc(body.sleepIdleMinutes ?? 5)));
          steps.push([P.buildSetSleepTimer(Boolean(body.sleepEnabled), mins, Boolean(connectedSpec && connectedSpec.wireless)), P.DEFAULT_DELAY_MS, body.sleepEnabled ? `Set Sleep Timer ${mins}m (0x12)` : "Disable Sleep Timer (0x12)"]);
        }
        if (body.applyActuationMode) {
          const modeCode = Math.min(3, Math.max(0, Math.trunc(body.actuationModeCode ?? 3)));
          const modeName = P.ACTUATION_MODE_NAMES[modeCode] || `Mode ${modeCode}`;
          steps.push([P.buildSetActuationMode(modeCode), P.DEFAULT_DELAY_MS, `Set Actuation Mode ${modeName} (0x1D)`]);
        }
        if (steps.length === 0) return { success: true, packetsSent: 0, message: "Nothing selected to apply.", logs: [] };
        const res = await executeBatch("Apply Performance", steps);
        if (res.success) {
          updateData(d => {
            if (body.applyPollingRate) d.profiles[p].layers[l].pollingRateHz = body.pollingRateHz;
            if (body.applyDebounce) d.profiles[p].layers[l].debounceMs = Math.min(20, Math.max(0, body.debounceMs));
            if (body.applySleepTimer) {
              d.sleepTimer = { enabled: Boolean(body.sleepEnabled), idleMinutes: Math.min(254, Math.max(1, Math.trunc(body.sleepIdleMinutes ?? 5))) };
            }
          });
        }
        return res;
      }

      if (method === "POST" && route === "/api/hardware/reset") {
        const p = Math.min(2, Math.max(0, body.profileIndex ?? 0));
        const l = Math.min(2, Math.max(0, body.layerIndex ?? 0));
        const fullProfile = String(body.scope || "layer").toLowerCase() === "profile";
        const layout = connectedSpec ? connectedSpec.layout : "100";
        const data = loadData();
        const prof = data.profiles[p];
        const steps = [[P.buildSetCustomActuationMode(), P.DEFAULT_DELAY_MS, "Set Custom Actuation Mode (0x1D)"]];
        const zero4 = new Uint8Array(4);
        const targetLayers = fullProfile ? [0, 1, 2] : [l];
        for (const lIdx of targetLayers) {
          const layer = prof.layers[lIdx];
          steps.push([P.buildActuationReport(p, lIdx, false, 0, 2.0, false, 0.2, 0.3, 3.7), P.DEFAULT_DELAY_MS, `Reset P${p + 1}/L${lIdx + 1} Global Actuation 2.0mm`]);
          const keysToClear = new Set([
            ...layer.keybindings.remaps.map(x => x.sourceKey),
            ...layer.keybindings.modTaps.map(x => x.triggerKey),
            ...layer.keybindings.toggles.map(x => x.triggerKey),
            ...layer.keybindings.dks.map(x => x.triggerKey),
            ...(layer.keybindings.macros || []).map(x => x.triggerKey),
            ...Object.keys(P.getRotaryKeyMap(layout))
          ]);
          for (const key of keysToClear) {
            const phys = P.getRemapPhysicalKey(layout, key);
            if (phys === null) continue;
            const def4 = P.getDefaultKeyCode(key);
            if (P.isRotaryKey(key)) {
              steps.push([P.buildSetKeystroke(p, lIdx, phys, def4, 0), P.DEFAULT_DELAY_MS, `Restore P${p + 1}/L${lIdx + 1} ${key}`]);
            } else {
              steps.push([P.buildSetKeystroke(p, lIdx, phys, def4, 0), P.COMPLEX_KEYSTROKE_DELAY_MS, `Restore P${p + 1}/L${lIdx + 1} ${key}`]);
              steps.push([P.buildSetKeystroke(p, lIdx, phys, zero4, 1), P.COMPLEX_KEYSTROKE_DELAY_MS, `Clear ${key} slot1`]);
              steps.push([P.buildSetKeystroke(p, lIdx, phys, zero4, 2), P.COMPLEX_KEYSTROKE_DELAY_MS, `Clear ${key} slot2`]);
              steps.push([P.buildSetKeystroke(p, lIdx, phys, zero4, 3), P.COMPLEX_KEYSTROKE_DELAY_MS, `Clear ${key} slot3`]);
              steps.push([P.buildClearHeKey(p, lIdx, phys), P.DEFAULT_DELAY_MS, `Clear HE mode ${key}`]);
            }
          }
        }
        if (fullProfile) {
          if (lastHwProfile !== p) {
            steps.push([P.buildSetProfileIndex(p, l), P.DEFAULT_DELAY_MS, `Activate Profile ${p + 1} / Layer ${l + 1}`]);
          }
          const isWirelessLink = Boolean(connectedSpec && connectedSpec.connection === "Receiver");
          const prePerKeyDelay = isWirelessLink ? P.PER_KEY_WIRELESS_INITIAL_DELAY_MS : P.PER_KEY_INITIAL_DELAY_MS;
          const pkColorDelay = isWirelessLink ? P.PER_KEY_WIRELESS_COLOR_DELAY_MS : P.PER_KEY_COLOR_DELAY_MS;
          const pkModeDelay = isWirelessLink ? P.PER_KEY_WIRELESS_MODE_DELAY_MS : P.PER_KEY_MODE_DELAY_MS;
          const stockBase = { effect: "NormallyOn", multicolor: false, color: "#E6EDF7", brightness: 75, speed: 50 };
          const { mainLed, sideLed } = P.buildBaseLightingReports(stockBase);
          steps.push([mainLed, P.DEFAULT_DELAY_MS, "Reset Base Lighting (Single Color #E6EDF7 75%)"]);
          steps.push([sideLed, prePerKeyDelay, "Reset Side Lighting"]);
          const { colorPages, modePages } = P.buildPerKeyLightingReports({ brightness: 100, keys: [] }, layout);
          for (let i = 0; i < colorPages.length; i++) steps.push([colorPages[i], pkColorDelay, `Clear Per-Key Colors ${i + 1}/9`]);
          for (let i = 0; i < modePages.length; i++) {
            const isLast = i === modePages.length - 1;
            steps.push([modePages[i], isLast ? Math.max(pkModeDelay, P.DEFAULT_DELAY_MS) : pkModeDelay, `Clear Per-Key Modes ${i + 1}/3`]);
          }
        }
        const res = await executeBatch(fullProfile ? `Safe Reset Profile ${p + 1}` : `Safe Reset P${p + 1}/L${l + 1}`, steps);
        if (res.success) {
          if (fullProfile) lastHwProfile = p;
          updateData(d => {
            const dp = d.profiles[p];
            for (const lIdx of targetLayers) {
              dp.layers[lIdx].actuation = { deadzoneMm: 3.7, global: { pressMm: 2.0, rapidTrigger: false, rtPressMm: 0.2, rtReleaseMm: 0.3 }, perKey: [] };
              dp.layers[lIdx].keybindings = { remaps: [], modTaps: [], toggles: [], dks: [], macros: [] };
            }
            if (fullProfile) {
              dp.baseLighting = { effect: "NormallyOn", multicolor: false, color: "#E6EDF7", brightness: 75, speed: 50 };
              dp.perKeyLighting = { brightness: 100, keys: [] };
            }
          });
        }
        return res;
      }

      if (method === "POST" && route.startsWith("/api/calibration/")) {
        const stage = Number(route.split("/").pop());
        if (stage !== 1 && stage !== 3 && stage !== 4) {
          throw new Error("Use stage 1, 3, or 4.");
        }
        const steps = stage === 1
          ? [
              [P.buildCalibration(1), 2500, "Calibration Stage 1 (resting start, keep hands off keys)"],
              [P.buildCalibration(2), P.DEFAULT_DELAY_MS, "Calibration Stage 2 (resting complete)"]
            ]
          : stage === 3
            ? [[P.buildCalibration(3), P.DEFAULT_DELAY_MS, "Calibration Stage 3 (press every key all the way down)"]]
            : [[P.buildCalibration(4), P.DEFAULT_DELAY_MS, "Calibration Stage 4 (save calibration)"]];
        return executeBatch(`Switch Calibration Stage ${stage}`, steps);
      }

      if (method === "POST" && route === "/api/visualization") {
        return setVisualization(Boolean(body.enabled));
      }

      throw new Error(`Endpoint not available in WebHID mode: ${method} ${route}`);
    }

    if ("hid" in navigator) {
      navigator.hid.addEventListener("disconnect", (e) => {
        if (e.device === featureDev || e.device === inputDev) {
          const wasConnected = Boolean(featureDev && connectedSpec);
          const wasViz = vizActive;
          detachInput();
          if (e.device === featureDev) {
            if (inputDev && inputDev !== featureDev) closeQuietly(inputDev);
            featureDev = null;
            connectedSpec = null;
            lastHwProfile = null;
            vizActive = false;
          }
          if (e.device === inputDev) {
            closeQuietly(inputDev);
            inputDev = null;
            vizActive = false;
          }
          if (wasViz && !vizActive) {
            emit({ type: "visualization_changed", rawValue: 0 });
          }
          const isNowConnected = Boolean(featureDev && connectedSpec);
          if (wasConnected !== isNowConnected) {
            log("USB keyboard disconnected.");
            emit({ type: "device_changed", connected: false });
          }
        }
      });
      navigator.hid.addEventListener("connect", async () => {
        if (!manualDisconnect && (!featureDev || !inputDev)) {
          const hadFeat = Boolean(featureDev);
          if (await bindPairedDevices(featureDev)) {
            if (!hadFeat && connectedSpec) {
              log(`WebHID reconnected: ${connectedSpec.name}`);
              emit({ type: "device_changed", connected: true });
            }
          }
        }
      });
    }

    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      const stopVizOnUnload = () => {
        if (!vizActive || !featureDev || !featureDev.opened) return;
        vizActive = false;
        detachInput();
        try {
          featureDev.sendFeatureReport(0, P.buildVisualization(false).slice(1)).catch(() => {});
        } catch {}
        if (inputDev && inputDev !== featureDev && inputDev.opened) {
          try { inputDev.close().catch(() => {}); } catch {}
        }
        try { featureDev.close().catch(() => {}); } catch {}
      };
      window.addEventListener("pagehide", stopVizOnUnload);
      window.addEventListener("beforeunload", stopVizOnUnload);
    }

    return {
      get: (path) => handleRequest("GET", path),
      send: (method, path, body) => handleRequest(method, path, body),
      connect: requestConnect,
      disconnect,
      probeUnsupportedBoard,
      exportProfiles,
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
      isConnected: () => Boolean(featureDev && connectedSpec)
    };
  }

  window.GMMK3_WEBHID = { create: createWebHidBackend };
})();
