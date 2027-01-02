const P = require("../wwwroot/protocol.js");

let passed = 0;
let failed = 0;

function assertEq(expected, actual, name) {
  if (expected === actual) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL [${name}]: expected=${expected}, actual=${actual}`);
  }
}

{
  const p = P.buildSetCustomActuationMode();
  assertEq(65, p.length, "0x1D len");
  assertEq(0, p[0], "0x1D reportId");
  assertEq(29, p[1], "0x1D op");
  assertEq(3, p[2], "0x1D mode");
  assertEq(0xDF, p[8], "0x1D checksum");
}

{
  const p = P.buildActuationReport(0, 0, false, 0, 2.0, false, 0.2, 0.3, 3.7);
  assertEq(65, p.length, "Global 0x1A len");
  assertEq(26, p[1], "Global op");
  assertEq(0, p[2], "Global packed P0/L0");
  assertEq(0, p[4], "Global RT off");
  assertEq(19, p[5], "Global 2.0mm travel=19");
  assertEq(1, p[6], "Global flag=1");
  assertEq(0, p[7], "Global key=0");
  assertEq(0xD1, p[8], "Global checksum");
  assertEq(19, p[9], "Global travel echo=19");
  assertEq(36, p[26], "Global deadzone 3.7mm=36");
}

{
  const p = P.buildActuationReport(0, 0, true, P.PHYSICAL_KEY_MAP_100.KeyW, 0.7, true, 0.1, 0.3, null);
  assertEq(128, p[4], "KeyW RT on=128");
  assertEq(6, p[5], "KeyW 0.7mm=6");
  assertEq(0, p[6], "KeyW perKey flag=0");
  assertEq(14, p[7], "KeyW phys=14");
  assertEq(0x51, p[8], "KeyW checksum");
  assertEq(6, p[9], "KeyW travel echo=6");
  assertEq(1, p[10], "KeyW rtPress 0.1mm=1");
  assertEq(2, p[11], "KeyW rtRelease 0.3mm=2");
  assertEq(40, p[26], "KeyW default deadzone=40");
}

{
  const { mainLed, sideLed } = P.buildBaseLightingReports({
    effect: "NormallyOn",
    multicolor: false,
    color: "#FFFFFF",
    brightness: 80,
    speed: 50
  });
  assertEq(65, mainLed.length, "Base main len");
  assertEq(7, mainLed[1], "Base main op=7");
  assertEq(7, mainLed[2], "Base NormallyOn eff=7");
  assertEq(10, mainLed[3], "Base speed 50%=10");
  assertEq(16, mainLed[4], "Base bri 80%=16");
  assertEq(9, mainLed[5], "Base Customize=9");
  assertEq(255, mainLed[6], "Base R=255");
  assertEq(255, mainLed[7], "Base G=255");
  assertEq(255, mainLed[8], "Base B=255");
  assertEq(P.calculateChecksum(mainLed, 1, 8), mainLed[9], "Base main chk at [9]");
  assertEq(8, sideLed[1], "Base side op=8");
  assertEq(P.calculateChecksum(sideLed, 1, 8), sideLed[9], "Base side chk at [9]");

  const maxBri = P.buildBaseLightingReports({ effect: "NormallyOn", multicolor: false, color: "#FFFFFF", brightness: 100, speed: 50 });
  assertEq(19, maxBri.mainLed[4], "100% brightness caps to firmware level 19");
  assertEq(19, maxBri.sideLed[4], "100% side brightness caps to firmware level 19");
}

for (let id = 0; id <= 18; id++) {
  const name = P.REVERSE_EFFECT_MAP[id];
  const built = P.buildBaseLightingReports({ effect: name, multicolor: false, color: "#123456", brightness: 100, speed: 50 });
  assertEq(id, built.mainLed[2], `Effect ${name} id=${id}`);
  const resp64 = new Uint8Array([0x87, id, built.mainLed[3], built.mainLed[4], built.mainLed[5], 0x12, 0x34, 0x56, 0x00]);
  const parsed64 = P.parseBaseLightingResponse(0x87, resp64);
  assertEq(name, parsed64.effect, `WebHID 64B parse ${name}`);
  assertEq(100, parsed64.brightness, `WebHID 64B bri=100 ${name}`);
  const resp65 = new Uint8Array([0x00, 0x87, id, built.mainLed[3], 20, built.mainLed[5], 0x12, 0x34, 0x56, 0x00]);
  const parsed65 = P.parseBaseLightingResponse(0x87, resp65);
  assertEq(100, parsed65.brightness, `Win32 65B legacy level 20 maps to 100 ${name}`);
}

{
  const { colorPages, modePages } = P.buildPerKeyLightingReports({
    brightness: 100,
    keys: [
      { key: "KeyW", color: "#112233", breathing: false },
      { key: "Badge", color: "#4F036A", breathing: true }
    ]
  }, "100");
  assertEq(9, colorPages.length, "PerKey 9 color pages");
  assertEq(3, modePages.length, "PerKey 3 mode pages");
  assertEq(0x11, colorPages[0][9 + 42], "100% KeyW R");
  assertEq(0x22, colorPages[0][9 + 43], "100% KeyW G");
  assertEq(0x33, colorPages[0][9 + 44], "100% KeyW B");
  assertEq(1, modePages[0][9 + 14], "100% KeyW static mode=1");
  assertEq(0x4F, colorPages[5][9 + 26], "100% Badge slot 102 R");
  assertEq(0x03, colorPages[5][9 + 27], "100% Badge slot 102 G");
  assertEq(0x6A, colorPages[5][9 + 28], "100% Badge slot 102 B");
  assertEq(2, modePages[1][9 + 46], "100% Badge breathing mode=2");

  const b75 = P.buildPerKeyLightingReports({ brightness: 100, keys: [{ key: "Badge", color: "#AA5500", breathing: false }] }, "75");
  assertEq(0xAA, b75.colorPages[4][9 + 28], "75% Badge slot 84 R");
  assertEq(1, b75.modePages[1][9 + 28], "75% Badge mode");

  const b65 = P.buildPerKeyLightingReports({ brightness: 100, keys: [{ key: "Badge", color: "#00BBCC", breathing: false }, { key: "Numpad0", color: "#FFFFFF", breathing: false }] }, "65");
  assertEq(0xBB, b65.colorPages[4][9 + 35], "65% Badge slot 86 G");
  assertEq(1, b65.modePages[1][9 + 30], "65% Badge mode");

  const mal = P.sanitizeStudioData({ profiles: ["bad", { baseLighting: "bad", perKeyLighting: 42, layers: ["x"] }] });
  assertEq(3, mal.profiles.length, "Malformed profiles sanitized to 3");
  assertEq("NormallyOn", mal.profiles[0].baseLighting.effect, "Malformed baseLighting fallback");
}

{
  const c1 = P.buildCalibration(1);
  const c2 = P.buildCalibration(2);
  const c3 = P.buildCalibration(3);
  const c4 = P.buildCalibration(4);
  assertEq(28, c1[1], "Cal1 op=28"); assertEq(1, c1[2], "Cal1 val=1");
  assertEq(28, c2[1], "Cal2 op=28"); assertEq(0, c2[2], "Cal2 val=0");
  assertEq(30, c3[1], "Cal3 op=30"); assertEq(1, c3[2], "Cal3 val=1");
  assertEq(30, c4[1], "Cal4 op=30"); assertEq(0, c4[2], "Cal4 val=0");
}

{
  const code4 = P.encodeDeviceKeyCode("KeyC", "ControlLeft");
  assertEq(0, code4[0], "Remap b0");
  assertEq(224, code4[1], "Remap mod=LCtrl");
  assertEq(6, code4[2], "Remap key=KeyC");
  assertEq(0, code4[3], "Remap b3");

  const ks = P.buildSetKeystroke(0, 1, 9, code4, 0);
  assertEq(19, ks[1], "Keystroke op=19");
  assertEq(9, ks[3], "Keystroke phys=9");
  assertEq(1, ks[4], "Keystroke layer=1");
  assertEq(224, ks[10], "Keystroke payload mod");

  const mt = P.buildModTapMagnetism(0, 0, 3, 200);
  assertEq(3, mt[4], "ModTap mode=3");
  assertEq(20, mt[17], "ModTap 200ms=20");

  const tg = P.buildToggleMagnetism(0, 0, 4, 1);
  assertEq(5, tg[4], "Toggle mode=5");

  const dks = P.buildDksMagnetism(0, 0, 14, {
    triggerKey: "KeyW",
    stageOneMm: 1.0,
    stageOnePress: { key: "KeyW", continuous: true },
    stageTwoPress: { key: "ShiftLeft", continuous: false }
  });
  assertEq(2, dks[4], "DKS mode=2");
  assertEq(9, dks[12], "DKS stage1 1.0mm=9");
  assertEq(2, dks[13], "DKS s1p continuous=2");
  assertEq(4, dks[14], "DKS s2p tap=1<<2=4");

  const volUp = P.encodeDeviceKeyCode("MediaVolumeUp");
  assertEq(3, volUp[0], "JS MediaVolumeUp b0=3");
  assertEq(233, volUp[2], "JS MediaVolumeUp b2=233");
  const play = P.encodeDeviceKeyCode("MediaPlayPause");
  assertEq(3, play[0], "JS MediaPlayPause b0=3");
  assertEq(205, play[2], "JS MediaPlayPause b2=205");
  const scrUp = P.encodeDeviceKeyCode("MouseScrollUp");
  assertEq(1, scrUp[0], "JS MouseScrollUp b0=1");
  assertEq(248, scrUp[2], "JS MouseScrollUp b2=248");
  assertEq(255, scrUp[3], "JS MouseScrollUp b3=255");
  const pUp = P.encodeDeviceKeyCode("ProfileCycleUp");
  assertEq(8, pUp[0], "JS ProfileCycleUp b0=8");
  assertEq(2, pUp[2], "JS ProfileCycleUp b2=2");
  const ledUp = P.encodeDeviceKeyCode("LedBrightnessUp");
  assertEq(13, ledUp[0], "JS LedBrightnessUp b0=13");
  assertEq(2, ledUp[1], "JS LedBrightnessUp b1=2");
  assertEq(1, ledUp[2], "JS LedBrightnessUp b2=1");
  const dis = P.encodeDeviceKeyCode("None");
  assertEq(0, dis[0], "JS None b0=0");
  assertEq(0, dis[2], "JS None b2=0");

  assertEq(108, P.getRemapPhysicalKey("100", "EncoderUp"), "JS 100% EncoderUp=108");
  assertEq(109, P.getRemapPhysicalKey("100", "EncoderDown"), "JS 100% EncoderDown=109");
  assertEq(102, P.getRemapPhysicalKey("100", "EncoderClick"), "JS 100% EncoderClick=102");
  assertEq(59, P.getRemapPhysicalKey("75", "EncoderUp"), "JS 75% EncoderUp=59");
  assertEq(65, P.getRemapPhysicalKey("75", "EncoderDown"), "JS 75% EncoderDown=65");
  assertEq(84, P.getRemapPhysicalKey("75", "EncoderClick"), "JS 75% EncoderClick=84");
  assertEq(245, P.encodeDeviceKeyCode("MouseScrollLeft")[2], "JS MouseScrollLeft=245");
  assertEq(111, P.encodeDeviceKeyCode("ScreenBrightnessUp")[2], "JS ScreenBrightnessUp=111");
  assertEq(233, P.getDefaultKeyCode("EncoderUp")[2], "JS EncoderUp default=233");
  assertEq(234, P.getDefaultKeyCode("EncoderDown")[2], "JS EncoderDown default=234");
  const mod2Only = P.encodeDeviceKeyCode("KeyC", null, "ShiftLeft");
  assertEq(225, mod2Only[1], "JS Mod2-only puts ShiftLeft in slot 1");
  assertEq(6, mod2Only[2], "JS Mod2-only puts KeyC in slot 2");
}

{
  const p65 = P.parseProfileIndexResponse(new Uint8Array([0x00, 0x85, 0x01, 0x02, 0x00, 0x00, 0x00, 0x00, 0x77]));
  assertEq(1, p65.profileIndex, "Parse 65B profile=1");
  assertEq(2, p65.layerIndex, "Parse 65B layer=2");

  const p64 = P.parseProfileIndexResponse(new Uint8Array([0x85, 0x02, 0x01, 0x00, 0x00, 0x00, 0x00, 0x77]));
  assertEq(2, p64.profileIndex, "Parse 64B profile=2");
  assertEq(1, p64.layerIndex, "Parse 64B layer=1");

  assertEq("KBv103", P.parseFwVersionResponse(new Uint8Array([0x00, 0xF0, 0x03, 0x01])), "Parse 65B KBv103");
  assertEq("KBv103", P.parseFwVersionResponse(new Uint8Array([0xF0, 0x03, 0x01])), "Parse 64B KBv103");
  assertEq("LEDv102", P.parseFwVersionResponse(new Uint8Array([0xAE, 0x02, 0x01])), "Parse 64B LEDv102");

  const am64 = P.parseActuationModeResponse(new Uint8Array([0x9D, 0x03, 0, 0, 0, 0, 0, 0x5F]));
  assertEq(3, am64.modeCode, "Parse 64B ActuationMode=3");
  assertEq("Custom", am64.modeName, "Parse 64B ActuationMode=Custom");

  const pollGet = P.buildGetPollingRate();
  assertEq(0x84, pollGet[1], "BuildGetPollingRate cmd=0x84");
  assertEq(0x7B, pollGet[8], "BuildGetPollingRate checksum=0x7B");
  assertEq(1000, P.parsePollingRateResponse(new Uint8Array([0, 0x84, 0, 3, 0, 0, 0, 0, 0x7B])), "Parse 65B 0x84 1000Hz");
  assertEq(8000, P.parsePollingRateResponse(new Uint8Array([0x84, 0, 0, 0, 0, 0, 0, 0x7B])), "Parse 64B 0x84 8000Hz");
  assertEq(null, P.parsePollingRateResponse(new Uint8Array([0x84, 0, 99, 0])), "Reject out-of-range 0x84 polling code");

  const debGet = P.buildGetDebounce();
  assertEq(0x91, debGet[1], "BuildGetDebounce cmd=0x91");
  assertEq(0x6E, debGet[8], "BuildGetDebounce checksum=0x6E");
  assertEq(15, P.parseDebounceResponse(new Uint8Array([0, 0x91, 0, 3, 0, 0, 0, 0, 0x6E])), "Parse 65B 0x91 15ms");
  assertEq(0, P.parseDebounceResponse(new Uint8Array([0x91, 0, 0, 0, 0, 0, 0, 0x6E])), "Parse 64B 0x91 0ms");
  assertEq(null, P.parseDebounceResponse(new Uint8Array([0x91, 0, 9, 0])), "Reject out-of-range 0x91 debounce code");
}

{
  assertEq(66, P.SUPPORTED_DEVICES.length, "66 supported VID:PIDs");
  assertEq(104, Object.keys(P.PHYSICAL_KEY_MAP_100).length, "100% 104 keys");
  assertEq(80, Object.keys(P.PHYSICAL_KEY_MAP_75).length, "75% 80 keys");
  assertEq(65, Object.keys(P.PHYSICAL_KEY_MAP_65).length, "65% 65 keys");

  const def = P.createDefaultStudioData();
  assertEq(3, def.profiles.length, "Default JS data has 3 profiles");
  assertEq(15, def.profiles[0].layers[0].debounceMs, "Default JS debounce is 15ms (fw step 3)");
  assertEq(2.0, def.profiles[0].layers[0].actuation.global.pressMm, "Default JS P1 global press is 2.0mm");
  assertEq(false, def.profiles[0].layers[0].actuation.global.rapidTrigger, "Default JS P1 RT is off");
  assertEq(0, def.profiles[0].layers[0].actuation.perKey.length, "Default JS P1 has 0 per-key actuation overrides");
  assertEq(0, def.profiles[0].perKeyLighting.keys.length, "Default JS P1 has 0 painted per-key LEDs");
}

{
  const fs = require("fs");
  const vm = require("vm");
  const store = new Map();
  const mockListeners = new Set();
  const hidEvents = { connect: new Set(), disconnect: new Set() };
  const sentReports = [];
  let lastFeatureCmd = 0;
  let staleProfileOnce = false;
  let failRfFw = false;
  const mockFeatDev = {
    vendorId: 0x342D,
    productId: 0xE3DF,
    opened: false,
    collections: [{ usagePage: 0xFFFF, usage: 0x0002 }],
    open: async function () { this.opened = true; },
    close: async function () { this.opened = false; },
    sendFeatureReport: async (_id, data) => {
      assertEq(0, data.byteOffset, "WebHID sendFeatureReport passes byteOffset=0 buffer");
      assertEq(64, data.byteLength, "WebHID sendFeatureReport passes 64B payload");
      const copy = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      sentReports.push(copy);
      lastFeatureCmd = copy[0];
    },
    receiveFeatureReport: async () => {
      const buf = new Uint8Array(64);
      if (lastFeatureCmd === 0x85) {
        if (staleProfileOnce) {
          staleProfileOnce = false;
          return new DataView(buf.buffer);
        }
        buf[0] = 0x85; buf[1] = 1; buf[2] = 2;
      } else if (lastFeatureCmd === 0xF0) {
        buf[0] = 0xF0; buf[1] = 0x03; buf[2] = 0x01;
      } else if (lastFeatureCmd === 0x80) {
        if (failRfFw) throw new Error("RF MCU not present");
        buf[0] = 0x80; buf[1] = 0x03; buf[2] = 0x01;
      } else if (lastFeatureCmd === 0xAE) {
        buf[0] = 0xAE; buf[1] = 0x02; buf[2] = 0x01;
      } else if (lastFeatureCmd === 0x87) {
        buf[0] = 0x87; buf[1] = 7; buf[2] = 10; buf[3] = 19; buf[4] = 9; buf[5] = 0x22; buf[6] = 0xAA; buf[7] = 0xFF;
      } else if (lastFeatureCmd === 0x88) {
        buf[0] = 0x88; buf[1] = 7; buf[2] = 10; buf[3] = 19; buf[4] = 9; buf[5] = 0xFF; buf[6] = 0xFF; buf[7] = 0xFF;
      } else if (lastFeatureCmd === 0x9D) {
        buf[0] = 0x9D; buf[1] = 3;
      } else if (lastFeatureCmd === 0x92) {
        buf[0] = 0x92; buf[9] = 0x2C; buf[10] = 0x01;
      } else if (lastFeatureCmd === 0x84) {
        buf[0] = 0x84; buf[1] = 1; buf[2] = 3;
      } else if (lastFeatureCmd === 0x91) {
        buf[0] = 0x91; buf[1] = 0; buf[2] = 3;
      }
      return new DataView(buf.buffer);
    }
  };
  const mockInDev = {
    vendorId: 0x342D,
    productId: 0xE3DF,
    opened: false,
    collections: [{ usagePage: 0xFFFF, usage: 0x0001 }],
    open: async function () { this.opened = true; },
    close: async function () { this.opened = false; },
    addEventListener: (ev, fn) => { if (ev === "inputreport") mockListeners.add(fn); },
    removeEventListener: (ev, fn) => { if (ev === "inputreport") mockListeners.delete(fn); }
  };
  const mockProbeDev = {
    vendorId: 0x342D,
    productId: 0xE999,
    productName: "GMMK 3 HE ISO Test",
    opened: false,
    collections: [{ usagePage: 0xFFFF, usage: 0x0002, featureReports: [{ items: [{ reportSize: 8, reportCount: 64 }] }], inputReports: [], outputReports: [] }],
    open: async function () { this.opened = true; },
    close: async function () { this.opened = false; },
    sendFeatureReport: async () => {},
    receiveFeatureReport: async () => new DataView(new Uint8Array([0xF0, 0x03, 0x01, 0]).buffer)
  };
  const sandbox = {
    window: { GMMK3_PROTOCOL: P },
    navigator: {
      platform: "Win32",
      userAgent: "Chrome/131",
      hid: {
        getDevices: async () => [mockFeatDev, mockInDev],
        requestDevice: async (opts) => {
          if (opts && Array.isArray(opts.filters) && opts.filters.some(f => f.vendorId === 0x342D && f.usagePage === undefined)) {
            return [mockProbeDev];
          }
          return [mockFeatDev];
        },
        addEventListener: (ev, fn) => { if (hidEvents[ev]) hidEvents[ev].add(fn); }
      }
    },
    localStorage: {
      getItem: (k) => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v))
    },
    structuredClone,
    URL,
    Date,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    Uint8Array,
    DataView,
    Promise,
    Error,
    setTimeout
  };
  vm.runInNewContext(fs.readFileSync(require("path").join(__dirname, "../wwwroot/webhid-backend.js"), "utf8"), sandbox);
  const backend = sandbox.window.GMMK3_WEBHID.create();
  const receivedEvents = [];
  backend.subscribe(evt => receivedEvents.push(evt));
  const coreSample = {
    profiles: [{
      order: 0,
      activeLayerIndex: 0,
      presetLightingRecord: { effectIdentifier: "NormallyOn", multicolorMode: false, colors: [[255, 16, 32, 1]], brightness: 90, speed: 50 },
      perKeyLightingRecord: { brightness: 100, keyLightingRecords: [{ keyIdentifier: "Badge", color: [0, 255, 128, 1], breathing: true }] },
      layers: {
        "0": {
          pollingRate: 8000,
          inputLatency: 2,
          HEProperties: {
            actuationDeadzoneValue: 3.8,
            globalActuationState: { actuationPressValue: 2.0, rapidTriggerEnabled: false, rapidTriggerPressValue: 0.2, rapidTriggerReleaseValue: 0.3 },
            perKeyAcutationStates: [{ keyIdentifier: "KeyW", actuationPressValue: 0.4, rapidTriggerEnabled: true, rapidTriggerPressValue: 0.1, rapidTriggerReleaseValue: 0.2 }]
          }
        }
      }
    }]
  };
  (async () => {
    const imported = await backend.send("POST", "/api/import", coreSample);
    assertEq("#FF1020", imported.profiles[0].baseLighting.color, "WebHID CORE import base color");
    assertEq(90, imported.profiles[0].baseLighting.brightness, "WebHID CORE import base brightness");
    assertEq("Badge", imported.profiles[0].perKeyLighting.keys[0].key, "WebHID CORE import Badge");
    assertEq("#00FF80", imported.profiles[0].perKeyLighting.keys[0].color, "WebHID CORE import Badge color");
    assertEq(true, imported.profiles[0].perKeyLighting.keys[0].breathing, "WebHID CORE import Badge breathing");
    assertEq(8000, imported.profiles[0].layers[0].pollingRateHz, "WebHID CORE import polling");
    assertEq(0.4, imported.profiles[0].layers[0].actuation.perKey[0].pressMm, "WebHID CORE import KeyW 0.4mm");
    assertEq(true, imported.profiles[0].layers[0].actuation.perKey[0].rapidTrigger, "WebHID CORE import KeyW RT");

    await backend.connect();
    assertEq(false, mockFeatDev.opened, "WebHID feature handle closed when idle after connect");
    const vizRes = await backend.send("POST", "/api/visualization", { enabled: true });
    assertEq(true, vizRes.success, "WebHID visualization enable");
    assertEq(true, mockInDev.opened, "WebHID input handle opened during live travel");
    for (const fn of mockListeners) {
      fn({ reportId: 5, data: new DataView(new Uint8Array([27, 24, 0]).buffer) });
      fn({ reportId: 5, data: new DataView(new Uint8Array([1, 2, 1]).buffer) });
    }
    const travelEvt = receivedEvents.find(e => e.type === "travel");
    assertEq(24, travelEvt && travelEvt.rawValue, "WebHID ReportID=5 travel rawValue=24");
    assertEq(2.4, travelEvt && travelEvt.travelMm, "WebHID ReportID=5 travelMm=2.4");
    assertEq(60, travelEvt && travelEvt.percent, "WebHID ReportID=5 percent=60");
    const profEvt = receivedEvents.find(e => e.type === "profile_changed");
    assertEq(2, profEvt && profEvt.profileIndex, "WebHID ReportID=5 profile_changed profile=2");
    assertEq(1, profEvt && profEvt.layerIndex, "WebHID ReportID=5 profile_changed layer=1");

    const vizOff = await backend.send("POST", "/api/visualization", { enabled: false });
    assertEq(true, vizOff.success, "WebHID visualization disable");
    assertEq(false, mockInDev.opened, "WebHID input handle closed after live travel off");
    assertEq(false, mockFeatDev.opened, "WebHID feature handle closed after live travel off");

    await backend.send("POST", "/api/profile/activate", { profileIndex: 0, layerIndex: 0 });
    sentReports.length = 0;
    const lightData = P.createDefaultStudioData();
    lightData.activeProfileIndex = 1;
    const lightRes1 = await backend.send("POST", "/api/apply/lighting?baseOnly=true", lightData);
    assertEq(true, lightRes1.success, "WebHID lighting apply to profile 2 succeeds");
    assertEq(0x05, sentReports[0][0], "WebHID lighting prepends 0x05 when hw profile differs");
    assertEq(1, sentReports[0][1], "WebHID lighting prepends target profile 1");
    assertEq(0x07, sentReports[1][0], "WebHID lighting sends 0x07 base LED after profile switch");

    sentReports.length = 0;
    const lightRes2 = await backend.send("POST", "/api/apply/lighting?baseOnly=true", lightData);
    assertEq(true, lightRes2.success, "WebHID lighting repeat apply on matching profile succeeds");
    assertEq(0x07, sentReports[0][0], "WebHID lighting skips redundant 0x05 when profile already active");

    await backend.disconnect();
    const afterDisc = await backend.get("/api/status?fw=false&flash=false");
    assertEq(false, afterDisc.connected, "WebHID disconnect stays disconnected");

    const resetData = await backend.send("POST", "/api/profiles/reset");
    assertEq(0, resetData.profiles[0].layers[0].actuation.perKey.length, "WebHID reset clears per-key actuation");
    assertEq(0, resetData.profiles[0].perKeyLighting.keys.length, "WebHID reset clears per-key LEDs");

    const mediaImp = await backend.send("POST", "/api/import", {
      profiles: [{
        order: 0,
        layers: {
          "0": {
            keybindingData: {
              boundKeys: [
                { componentIdentifier: "F11", target: { bindingValue: "Multimedia_Fun_6" } },
                { componentIdentifier: "RotaryEncoder", target: { bindingType: "Zoom" } }
              ]
            }
          }
        }
      }]
    });
    assertEq("MediaVolumeUp", mediaImp.profiles[0].layers[0].keybindings.remaps[0].targetKey, "WebHID CORE Multimedia_Fun_6 import");
    assertEq("EncoderUp", mediaImp.profiles[0].layers[0].keybindings.remaps[1].sourceKey, "WebHID CORE RotaryEncoder Zoom -> EncoderUp");
    assertEq("Equal", mediaImp.profiles[0].layers[0].keybindings.remaps[1].targetKey, "WebHID CORE RotaryEncoder Zoom -> Equal");

    await backend.connect();
    sentReports.length = 0;
    const knobRes = await backend.send("POST", "/api/apply/keybindings", mediaImp);
    assertEq(true, knobRes.success, "WebHID apply knob keybindings succeeds");
    assertEq(19, sentReports[1][0], "WebHID EncoderUp sends 0x13");
    assertEq(108, sentReports[1][2], "WebHID 100% EncoderUp phys=108");
    assertEq(224, sentReports[1][9], "WebHID EncoderUp Zoom mod=LCtrl");
    assertEq(46, sentReports[1][10], "WebHID EncoderUp Zoom key=Equal");

    sentReports.length = 0;
    const knobClr = await backend.send("POST", "/api/keybindings/clear", { profileIndex: 0, layerIndex: 0, key: "RotaryEncoder" });
    assertEq(true, knobClr.success, "WebHID reset RotaryEncoder succeeds");
    assertEq(3, sentReports.length, "WebHID 100% RotaryEncoder reset sends 3 packets (CW+CCW+Click)");
    assertEq(108, sentReports[0][2], "WebHID reset EncoderUp phys=108");
    assertEq(233, sentReports[0][10], "WebHID reset EncoderUp restores Vol+ 233");
    assertEq(109, sentReports[1][2], "WebHID reset EncoderDown phys=109");
    assertEq(234, sentReports[1][10], "WebHID reset EncoderDown restores Vol- 234");
    assertEq(102, sentReports[2][2], "WebHID reset EncoderClick phys=102");
    assertEq(226, sentReports[2][10], "WebHID reset EncoderClick restores Mute 226");

    staleProfileOnce = true;
    failRfFw = true;
    const syncRes = await backend.send("POST", "/api/hardware/sync");
    assertEq(true, syncRes.success, "WebHID hardware sync succeeds after stale 0x85 retry and RF error");
    assertEq(1, syncRes.status.hardwareProfileIndex, "WebHID sync reads profileIndex=1 after retry");
    assertEq(2, syncRes.status.hardwareLayerIndex, "WebHID sync reads layerIndex=2 after retry");
    assertEq("KBv103", syncRes.status.firmwareWired, "WebHID sync reads KBv103");
    assertEq(null, syncRes.status.firmwareRf, "WebHID sync tolerates missing RF firmware");
    assertEq("LEDv102", syncRes.status.firmwareLed, "WebHID sync still reads LEDv102 after RF skip");
    assertEq("Custom", syncRes.status.flashState.actuationModeName, "WebHID sync reads Custom actuation mode");
    assertEq("#22AAFF", syncRes.status.flashState.baseLighting.color, "WebHID sync reads base lighting color");
    assertEq(1, syncRes.data.activeProfileIndex, "WebHID sync updates activeProfileIndex in data");
    assertEq(2, syncRes.data.profiles[1].activeLayerIndex, "WebHID sync updates activeLayerIndex in data");
    assertEq("#22AAFF", syncRes.data.profiles[1].baseLighting.color, "WebHID sync updates profile baseLighting color");
    assertEq(true, syncRes.status.flashState.sleepTimer && syncRes.status.flashState.sleepTimer.enabled, "WebHID sync reads 0x92 sleep timer enabled");
    assertEq(5, syncRes.status.flashState.sleepTimer && syncRes.status.flashState.sleepTimer.idleMinutes, "WebHID sync reads 0x92 sleep timer 5m");
    assertEq(5, syncRes.data.sleepTimer && syncRes.data.sleepTimer.idleMinutes, "WebHID sync saves sleep timer to data");
    assertEq(1000, syncRes.status.flashState.usbPollingRateHz, "WebHID sync reads 0x84 polling rate 1000Hz");
    assertEq(15, syncRes.status.flashState.debounceMs, "WebHID sync reads 0x91 debounce 15ms");
    assertEq(1000, syncRes.data.profiles[1].layers[2].pollingRateHz, "WebHID sync saves 0x84 polling rate to active layer");
    assertEq(15, syncRes.data.profiles[1].layers[2].debounceMs, "WebHID sync saves 0x91 debounce to active layer");

    assertEq(66, P.SUPPORTED_DEVICES.length, "JS has all 66 supported VID:PIDs across 18 models");
    const iso100 = P.getPhysicalKeyMap("100-iso");
    assertEq(10, iso100.IntlBackslash, "JS ISO 100 IntlBackslash=10");
    assertEq(81, iso100.IntlHash, "JS ISO 100 IntlHash=81");
    assertEq(80, iso100.Enter, "JS ISO 100 Enter=80");
    assertEq(undefined, iso100.Backslash, "JS ISO 100 omits ANSI Backslash");
    const batParsed = P.parseBatteryStateResponse("USB", new Uint8Array([0, 131, 91, 1]));
    assertEq(91, batParsed && batParsed.percent, "JS battery USB percent=91");
    assertEq("charging", batParsed && batParsed.state, "JS battery USB state=charging");
    const batRec = P.parseBatteryStateResponse("Receiver", new Uint8Array([247, 48, 0, 0]));
    assertEq(48, batRec && batRec.percent, "JS battery Receiver percent=48");
    assertEq(null, P.parseBatteryStateResponse("Receiver", new Uint8Array([0, 0, 0, 0])), "JS battery Receiver rejects non-0xF7 report");

    sentReports.length = 0;
    const perfRes = await backend.send("POST", "/api/apply/performance", {
      profileIndex: 0, layerIndex: 0, applySleepTimer: true, sleepEnabled: true, sleepIdleMinutes: 15, applyActuationMode: true, actuationModeCode: 2
    });
    assertEq(true, perfRes.success, "WebHID apply sleep + actuation mode succeeds");
    assertEq(18, sentReports[0][0], "WebHID sleep sends 0x12");
    assertEq(900, sentReports[0][16] | (sentReports[0][17] << 8), "WebHID sleep 15m=900s at USB offset");
    assertEq(29, sentReports[1][0], "WebHID actuation mode sends 0x1D");
    assertEq(2, sentReports[1][1], "WebHID actuation mode Game=2");

    const macData = P.createDefaultStudioData();
    macData.macros = [{
      slot: 1,
      name: "Combo",
      mode: "Toggle",
      repeatCount: 1,
      events: [
        { key: "KeyG", press: true, delayMs: 30 },
        { key: "KeyG", press: false, delayMs: 250 }
      ]
    }];
    macData.profiles[0].layers[0].keybindings.macros = [{ triggerKey: "F1", macroSlot: 1, mode: "Toggle" }];
    sentReports.length = 0;
    const macApply = await backend.send("POST", "/api/apply/keybindings", macData);
    assertEq(true, macApply.success, "WebHID macro upload + bind succeeds");
    assertEq(22, sentReports[0][0], "WebHID macro page sends 0x16");
    assertEq(1, sentReports[0][1], "WebHID macro page slot=1");
    assertEq(1, sentReports[0][4], "WebHID macro page isLast=1");
    assertEq(19, sentReports[1][0], "WebHID macro bind sends 0x13");
    assertEq(9, sentReports[1][8], "WebHID macro bind keycode b0=9");
    assertEq(1, sentReports[1][9], "WebHID macro bind Toggle=1");
    assertEq(1, sentReports[1][10], "WebHID macro bind slot=1");

    sentReports.length = 0;
    const safeRst = await backend.send("POST", "/api/hardware/reset", { profileIndex: 0, layerIndex: 0, scope: "layer" });
    assertEq(true, safeRst.success, "WebHID safe layer reset succeeds");
    assertEq(false, sentReports.some(r => r[0] === 2), "Safe reset never sends freezing 0x02 opcode");
    assertEq(true, sentReports.some(r => r[0] === 26 && r[5] === 1), "Safe reset restores global actuation 0x1A");
    assertEq(true, sentReports.some(r => r[0] === 19 && r[2] === 12), "Safe reset restores bound F1 keystroke");

    const macImp = await backend.send("POST", "/api/import", {
      macros: [{ id: "cm1", value: 2, name: "CoreM", mode: "NoRepeat", schedule: { entries: [{ actions: [{ inputName: "KeyX", startTime: 0, endTime: 30 }] }] } }]
    });
    assertEq(1, macImp.macros.length, "WebHID standalone CORE Macros.json import");
    assertEq("CoreM", macImp.macros[0].name, "WebHID imported CORE macro name");

    const actOptData = P.createDefaultStudioData();
    actOptData.profiles[0].layers[0].actuation.global.pressMm = 2.0;
    actOptData.profiles[0].layers[0].actuation.perKey = Object.keys(P.PHYSICAL_KEY_MAP_100).map(k => ({
      key: k,
      pressMm: k === "KeyW" ? 0.5 : 1.4,
      rapidTrigger: k === "KeyW",
      rtPressMm: 0.1,
      rtReleaseMm: 0.2
    }));
    sentReports.length = 0;
    const actOptRes = await backend.send("POST", "/api/apply/actuation", actOptData);
    assertEq(true, actOptRes.success, "WebHID actuation majority-global optimization succeeds");
    assertEq(3, sentReports.length, "104 per-key overrides compress to 3 packets (0x1D + Global 1.4mm + KeyW 0.5mm)");
    assertEq(13, sentReports[1][4], "Optimized global actuation promotes majority 1.4mm (travel=13)");
    assertEq(14, sentReports[2][6], "Only outlier KeyW (#14) sent as per-key packet");

    const defFn = P.getDefaultKeyCode("Fn");
    assertEq(10, defFn[0], "JS Fn default keycode b0=10");
    assertEq(1, defFn[1], "JS Fn default keycode b1=1");
    assertEq(1, defFn[2], "JS Fn default keycode b2=1");

    const encFn = P.encodeDeviceKeyCode("Fn");
    assertEq(10, encFn[0], "JS relocatable Fn b0=10");
    assertEq(1, encFn[1], "JS relocatable Fn b1=1");
    assertEq(1, encFn[2], "JS relocatable Fn b2=1");
    assertEq(0, encFn[3], "JS relocatable Fn b3=0");

    const shortcutExpect = [
      ["ShortcutEmail", [3, 0, 138, 1]],
      ["ShortcutCalculator", [3, 0, 146, 1]],
      ["ShortcutExplorer", [3, 0, 148, 1]],
      ["BrowserHome", [3, 0, 35, 2]],
      ["BrowserRefresh", [3, 0, 39, 2]],
      ["BrowserStop", [3, 0, 38, 2]],
      ["BrowserBack", [3, 0, 36, 2]],
      ["BrowserForward", [3, 0, 37, 2]],
      ["BrowserSearch", [3, 0, 33, 2]]
    ];
    for (const [k, exp] of shortcutExpect) {
      assertEq(true, P.isValidOutputKey(k), `JS output key valid ${k}`);
      const got = P.encodeDeviceKeyCode(k);
      assertEq(exp[0], got[0], `JS ${k} b0`);
      assertEq(exp[1], got[1], `JS ${k} b1`);
      assertEq(exp[2], got[2], `JS ${k} b2`);
      assertEq(exp[3], got[3], `JS ${k} b3`);
    }

    const mouseMacro = P.buildMacroReports({
      slot: 3,
      name: "MouseClick",
      mode: "NoRepeat",
      repeatCount: 1,
      events: [
        { key: "MouseLeft", press: true, delayMs: 25 },
        { key: "MouseLeft", press: false, delayMs: 15 },
        { key: "MouseRight", press: true, delayMs: 10 },
        { key: "MouseRight", press: false, delayMs: 10 }
      ]
    });
    assertEq(1, mouseMacro.length, "JS mouse macro 1 report");
    assertEq(240, mouseMacro[0][11], "JS mouse macro MouseLeft=240");
    assertEq(128 | 25, mouseMacro[0][12], "JS mouse macro MouseLeft down+25ms");
    assertEq(240, mouseMacro[0][13], "JS mouse macro MouseLeft up code");
    assertEq(15, mouseMacro[0][14], "JS mouse macro MouseLeft up+15ms");
    assertEq(241, mouseMacro[0][15], "JS mouse macro MouseRight=241");

    const scImp = await backend.send("POST", "/api/import", {
      profiles: [{
        order: 0,
        layers: {
          "0": {
            keybindingData: {
              boundKeys: [
                { componentIdentifier: "CapsLock", target: { keyIdentifier: "Custom_Fnkey" } },
                { componentIdentifier: "F1", target: { keyIdentifier: "Shortcuts_Fun_26" } },
                { componentIdentifier: "F2", target: { keyIdentifier: "Shortcuts_Fun_32" } }
              ]
            }
          }
        }
      }]
    });
    assertEq("Fn", scImp.profiles[0].layers[0].keybindings.remaps[0].targetKey, "WebHID CORE Custom_Fnkey -> Fn");
    assertEq("ShortcutCalculator", scImp.profiles[0].layers[0].keybindings.remaps[1].targetKey, "WebHID CORE Shortcuts_Fun_26 -> ShortcutCalculator");
    assertEq("BrowserBack", scImp.profiles[0].layers[0].keybindings.remaps[2].targetKey, "WebHID CORE Shortcuts_Fun_32 -> BrowserBack");

    await backend.send("POST", "/api/visualization", { enabled: true });
    receivedEvents.length = 0;
    for (const fn of hidEvents.disconnect) fn({ device: mockInDev });
    assertEq(false, receivedEvents.some(e => e.type === "device_changed"), "Input-only disconnect does not emit bogus device_changed");
    assertEq(true, receivedEvents.some(e => e.type === "visualization_changed" && e.rawValue === 0), "Input-only disconnect disables visualization cleanly");
    assertEq(false, mockInDev.opened, "Input-only disconnect closes input handle");

    receivedEvents.length = 0;
    for (const fn of hidEvents.disconnect) fn({ device: mockFeatDev });
    const discEvt = receivedEvents.find(e => e.type === "device_changed");
    assertEq(false, discEvt && discEvt.connected, "WebHID USB disconnect emits device_changed connected=false");

    receivedEvents.length = 0;
    for (const fn of hidEvents.connect) await fn({ device: mockFeatDev });
    const reconnEvt = receivedEvents.find(e => e.type === "device_changed");
    assertEq(true, reconnEvt && reconnEvt.connected, "WebHID USB reconnect emits device_changed connected=true");

    await backend.disconnect();

    const probe = await backend.probeUnsupportedBoard();
    assertEq(true, probe && probe.success, "WebHID board probe succeeds");
    assertEq("0x342D:0xE999", probe.devices[0].vidPid, "WebHID board probe reads unmapped VID:PID");
    assertEq(false, probe.devices[0].supported, "WebHID board probe marks unmapped board unsupported");
    assertEq(false, mockProbeDev.opened, "WebHID board probe closes handle cleanly");
    assertEq(true, probe.issueMarkdown.includes("KBv103"), "WebHID board probe includes firmware readout");

    console.log(`ProtocolParityJS: ${passed} passed, ${failed} failed.`);
    process.exit(failed === 0 ? 0 : 1);
  })();
}
