/* garden.js — sezioni Garden / Vivaio / Magazzino / Balance / Osservatorio / Sfida / Faro + Sandbox (importate da Minute5).
   Collegamenti Gain: Sport = energia (barra a sinistra), Sonno = potenza kW (0,00–3,00), Cibo = gocce d'acqua, Habit = Talismani, Dedica = minuti Zen in blocchi da 10.
   I parametri di simulazione restano quelli preimpostati in GardenEngine (garden-engine.js copiato senza modifiche). */
(function () {
  'use strict';

  var KEY = 'gain.garden.v1';
  var ENERGY_MAX = 300;                 // unita' motore Minute5 (300 = 3,00 batterie); 100 min di Sport = 1 batteria
  var KW_MAX = 3;                       // potenza da Sonno (0,00–3,00 kW)
  var SEED_COST = 50;                   // Talismani (era 50 Z in Minute5)
  var FERT_COST = 10;                   // Talismani (concime al Vivaio)
  var DROPS_PER_MEAL = 2;               // gocce d'acqua per ogni pasto registrato nel Cibo
  var DROP_USE = 5, FERT_ADD = 35, WATER_USE = 15, FERT_USE = 35, FERT_WATER_USE = 20;
  var DEDICA_MIN = 10, DEDICA_MS = 600000;
  var TAL_CHEST = [
    { tier: 1, name: 'Baule Piccolo', cap: 3, cost: 5, ico: '🧰' },
    { tier: 2, name: 'Baule Medio', cap: 6, cost: 12, ico: '🧳' },
    { tier: 3, name: 'Baule Grande', cap: 99, cost: 25, ico: '👑' }
  ];
  var TAL_PERM = [
    { id: 'scarf', name: 'Sciarpa di lana', ico: '🧣', cost: 4, desc: 'Protegge dal freddo leggero' },
    { id: 'hat', name: 'Cappellino parasole', ico: '👒', cost: 4, desc: 'Protegge dal sole' },
    { id: 'greenhouse', name: 'Mini serra', ico: '🏡', cost: 10, desc: 'Resistenza alle variazioni termiche' },
    { id: 'umbrella', name: 'Ombrellino', ico: '⛱️', cost: 5, desc: 'Protegge dalla pioggia eccessiva' },
    { id: 'ladybug', name: 'Coccinella portafortuna', ico: '🐞', cost: 6, desc: 'Decorazione portafortuna' },
    { id: 'birdhouse', name: 'Casetta uccellini', ico: '🐦', cost: 8, desc: 'Decorazione nel Garden' }
  ];
  var TAL_TEMP = [
    { id: 'blanket', name: 'Coperta termica', ico: '🔌', cost: 3, charges: 3, desc: '3 usi contro il freddo' },
    { id: 'fan', name: 'Ventilatore portatile', ico: '🌀', cost: 3, charges: 3, desc: '3 usi contro il caldo' },
    { id: 'irrigator', name: 'Irrigatore automatico', ico: '💧', cost: 4, charges: 3, desc: '3 giorni di umidità' }
  ];
  var OBS_TH = [7, 14, 30, 90, 180, 365];
  var OBS_LABELS = ['7g', '14g', '1 Mese', '3 Mesi', '6 Mesi', '1 Anno'];
  var OBS_STAGE_DESC = [
    'Partenza: sigilla la giornata ogni volta che rispetti i tuoi habit!',
    'Tappa 1 (7 giorni): 7 giornate sigillate.',
    'Tappa 2 (14 giorni): 14 giornate sigillate.',
    'Tappa 3 (1 Mese): 30 giornate sigillate.',
    'Tappa 4 (3 Mesi): 90 giornate sigillate.',
    'Tappa 5 (6 Mesi): 180 giornate sigillate.',
    'Tappa 6 (1 Anno): 365 giornate sigillate.'
  ];
  var OBS_STAGE_LABELS = ['Inizio', '1 Settimana (7g)', '2 Settimane (14g)', '1 Mese (30g)', '3 Mesi (90g)', '6 Mesi (180g)', '1 Anno (365g)'];
  var LIGHTHOUSE_STAGES = [
    { id: 'lh1', req: 35, title: 'Scogliera della Luce (30gg)', bonus: 15, desc: 'Salute Globale ≥ 35%.' },
    { id: 'lh2', req: 50, title: 'Soglia del 50% (3 Mesi)', bonus: 35, desc: 'Salute Globale ≥ 50%.' },
    { id: 'lh3', req: 65, title: 'Torre del Faro (6 Mesi)', bonus: 60, desc: 'Salute Globale ≥ 65%.' },
    { id: 'lh4', req: 80, title: 'Luce Piena (10 Mesi)', bonus: 100, desc: 'Salute Globale ≥ 80%.' },
    { id: 'lh5', req: 95, title: 'Faro Supremo (1 Anno)', bonus: 200, desc: 'Salute Globale ≥ 95%.' }
  ];
  var CAMPS = [
    { id: '8h', n: 'Tappa 1: CO dimezzato (8h)', h: 8, pct: 0.05, meter: '80m', medShort: 'Carbossiemoglobina -50%' },
    { id: '24h', n: 'Tappa 2: Clearance CO (24h)', h: 24, pct: 0.10, meter: '180m', medShort: 'CO azzerato' },
    { id: '48h', n: 'Tappa 3: Recettori (48h)', h: 48, pct: 0.15, meter: '320m', medShort: 'Olfatto e gusto' },
    { id: '72h', n: 'Tappa 4: Bronchi (72h)', h: 72, pct: 0.20, meter: '500m', medShort: 'Broncodilatazione' },
    { id: '30d', n: 'Tappa 5: Ciglia (30g)', h: 720, pct: 0.50, meter: '1.200m', medShort: 'Epitelio ciliato' },
    { id: '360d', n: 'Cima: Cuore (360g)', h: 8640, pct: 1.00, meter: '3.600m', medShort: 'Rischio cardiaco -50%' }
  ];
  var BOOSTS = [
    { id: 'water', ico: '🧪', name: 'Elisir (+1h)', color: '#ff8a96', endKey: 'waterEnd', info: "Blocca il consumo normale d'acqua" },
    { id: 'gum', ico: '💊', name: 'Integratori (x1)', color: '#5aa9ff', endKey: 'gumEnd', info: 'Aumenta la barra acqua e riduce il consumo di concime' },
    { id: 'walk', ico: '🎵', name: 'Grammofono (+1h)', color: '#f5a524', endKey: 'walkEnd', info: 'Richiede Energia: aumenta la resa(+10%)' },
    { id: 'care', ico: '🌀', name: 'Ventilatore (+1h)', color: '#38bdf8', endKey: 'sunEnd', info: 'Richiede Energia: raffredda il microclima' },
    { id: 'mem', ico: '🍃', name: 'Rugiada (+1h)', color: '#22d46a', endKey: 'memEnd', info: 'Raffresca in ombra/sera; al sole diretto fa effetto lente' },
    { id: 'radio', ico: '📻', name: 'Frequenze (+1h)', color: '#a78bfa', endKey: 'radioEnd', info: 'Richiede Energia: stabilizza acqua, concime e temperatura' },
    { id: 'tv', ico: '🟣', name: 'Fito-UV (+1h)', color: '#c084fc', endKey: 'tvEnd', info: 'Richiede Energia: stabilizza luce e temperatura' }
  ];
  var APPLIANCE_ENDKEY = { radio: 'radioEnd', walk: 'walkEnd', care: 'sunEnd', tv: 'tvEnd' };
  var APPLIANCES = [
    { id: 'radio', ico: '📻', name: 'Radio (Frequenze)', kwh: 0.01, potion: 'radio' },
    { id: 'gramo', ico: '🎵', name: 'Grammofono', kwh: 0.02, potion: 'walk' },
    { id: 'neon', ico: '💡', name: 'Lampada al neon bianca', kwh: 0.03, potion: null },
    { id: 'fan', ico: '🌀', name: 'Ventilatore', kwh: 0.05, potion: 'care' },
    { id: 'uv', ico: '🟣', name: 'Lampada Fito-UV', kwh: 0.10, potion: 'tv' },
    { id: 'lampadario', ico: '🕯️', name: 'Lampadario', kwh: 0.05, potion: null }
  ];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function r2(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }
  function r1(n) { return Math.round((Number(n) + Number.EPSILON) * 10) / 10; }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function f1(n) { return (Math.round((Number(n) || 0) * 10) / 10).toFixed(1).replace('.', ','); }
  function f2(n) { return (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace('.', ','); }
  function fmtMin(n) { var v = Number(n) || 0; return Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','); }
  function gocceTxt(n) { n = Math.round(Number(n) || 0); return n + (Math.abs(n) === 1 ? ' goccia' : ' gocce'); }
  function dkey(d) {
    if (!d) {
      try { var _sd = localStorage.getItem('m5_sim_day'); if (_sd && /^\d{4}-\d{2}-\d{2}$/.test(_sd)) { var _pp = _sd.split('-'); d = new Date(Number(_pp[0]), Number(_pp[1]) - 1, Number(_pp[2])); } } catch (e) {}
    }
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function $(id) { return document.getElementById(id); }
  function setTxt(id, t) { var el = $(id); if (el && el.textContent !== String(t)) el.textContent = t; }
  function setHtml(id, h) { var el = $(id); if (el && el._gh !== h) { el._gh = h; el.innerHTML = h; } }
  function api() { return window.GainGardenAPI || null; }
  function GE() { return window.GardenEngine || null; }
  function SC() { return window.PiggyScenes || null; }
  function toast(m) { var a = api(); if (a && a.toast) a.toast(m); }
  function talismans() { var a = api(); return a && a.getTalismans ? Number(a.getTalismans()) || 0 : 0; }

  function defaults() {
    return {
      v: 1,
      plant: {
        seedPurchased: false, cycleDay: 1, cycleHours: 0, energyLevel: 0, waterLevel: 0, sunLevel: 50, internalTempC: 20,
        darkHours: 0, lightHours: 0, windExposure: 0, heatExposure: 0, stressLevel: 0, fertLevel: 0,
        lastStatusLabel: 'Vaso Vuoto', lastReasons: [], energyZeroSinceTs: null, energyZeroHours: 0,
        shutterLevel: 0, windowLevel: 0, shutterChangedTs: 0, windowChangedTs: 0,
        lastEnergyTs: 0, lastDecayTs: 0, lastWaterTs: 0, lastFertTs: 0,
        customStage: null, fertInvested: 0,
        potions: { waterEnd: 0, gumEnd: 0, walkEnd: 0, sunEnd: 0, memEnd: 0, radioEnd: 0, tvEnd: 0 }
      },
      warehouse: { water: 0, fert: 0 },
      sandbox: { timeMode: 'auto', skyHourOffset: 0, plantHot: false, plantCold: false, plantSad: false, windOverride: null, windAuto: false },
      simWeather: { cataniaTemp: 20, windSpeedKmh: 6, cloudCover: 15, humidity: 55 },
      gardenAccessUntil: 0, minutesSpent: 0,
      sportCreditedMin: 0, dropsCredited: [],
      kwhCredited: [], kwhTotal: 0, activeAppliances: [],
      talismanShop: { chestTier: 0, permItems: [], tempItems: {} },
      obs: { sealed: [], lastSealed: '' },
      challenge: { startTs: 0, failed: false, sessions: 0 },
      faroClaimed: [],
      lastTickTs: 0
    };
  }
  function load() {
    var d = defaults();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return d;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return d;
      ['plant', 'warehouse', 'sandbox', 'simWeather', 'talismanShop', 'obs', 'challenge'].forEach(function (k) {
        if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k])) {
          Object.keys(p[k]).forEach(function (kk) { d[k][kk] = p[k][kk]; });
        }
      });
      ['gardenAccessUntil', 'minutesSpent', 'sportCreditedMin', 'dropsCredited', 'kwhCredited', 'kwhTotal', 'activeAppliances', 'faroClaimed', 'lastTickTs'].forEach(function (k) {
        if (p[k] !== undefined) d[k] = p[k];
      });
    } catch (e) { /* storage blocked */ }
    if (!Array.isArray(d.plant.potions)) d.plant.potions = defaults().plant.potions;
    if (!Array.isArray(d.kwhCredited)) d.kwhCredited = [];
    if (!Array.isArray(d.dropsCredited)) d.dropsCredited = [];
    if (!Array.isArray(d.activeAppliances)) d.activeAppliances = [];
    if (!Array.isArray(d.faroClaimed)) d.faroClaimed = [];
    if (!Array.isArray(d.talismanShop.permItems)) d.talismanShop.permItems = [];
    if (!d.talismanShop.tempItems || typeof d.talismanShop.tempItems !== 'object') d.talismanShop.tempItems = {};
    if (!Array.isArray(d.obs.sealed)) d.obs.sealed = [];
    return d;
  }
  var g = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { /* storage blocked */ }
  }

  var current = { area: 'hub', room: null };
  var lastSave = 0;

  /* ---------------- Tempo / ambiente ---------------- */
  function realHour() { var n = new Date(); return n.getHours() + n.getMinutes() / 60 + n.getSeconds() / 3600; }
  function simHour() { return (((realHour() + (Number(g.sandbox.skyHourOffset) || 0)) % 24) + 24) % 24; }
  function setSimHour(h) { g.sandbox.skyHourOffset = ((h - realHour()) % 24 + 24) % 24; }
  function isIndoorDark() { return !g.plant.seedPurchased || (Number(g.plant.energyLevel) || 0) <= 0; }
  function atmoMode() {
    var h = simHour(), m = g.sandbox.timeMode || 'auto', night = h < 6 || h >= 20;
    if (m === 'clear-day') return 'morning';
    if (m === 'clear-night') return 'night';
    if (m === 'rain') return night ? 'rain-night' : 'rain-day';
    if (m === 'thunder') return night ? 'thunder-night' : 'thunder-day';
    if (m === 'snow') return night ? 'snow-night' : 'snow-day';
    if (m === 'snowfall') return night ? 'snowfall-night' : 'snowfall-day';
    if (g.plant.seedPurchased && (Number(g.plant.energyLevel) || 0) <= 0) return 'night';
    return night ? 'night' : 'morning';
  }
  function weatherOf(atmo) {
    if (atmo.indexOf('snowfall') >= 0) return 'snowfall';
    if (atmo.indexOf('snow') >= 0) return 'snow';
    if (atmo.indexOf('thunder') >= 0) return 'thunder';
    if (atmo.indexOf('rain') >= 0) return 'rain';
    return 'clear';
  }
  function windInfo() {
    var w = g.sandbox.windOverride, kmh = Number(g.simWeather.windSpeedKmh) || 6, type = null;
    if (w === false) { kmh = 0; type = 'none'; }
    else if (w === 'fan') { kmh = 4; type = 'fan'; }
    else if (w === 'medium') { kmh = 20; type = 'medium'; }
    else if (w === 'strong') { kmh = 42; type = 'strong'; }
    return { kmh: kmh, type: type };
  }
  function stageIdx() {
    if (!g.plant.seedPurchased) return -1;
    if (g.plant.customStage !== null && g.plant.customStage !== undefined) return Number(g.plant.customStage);
    return Math.min(3, Math.floor((Math.max(1, Number(g.plant.cycleDay) || 1) - 1) / 53));
  }
  function liveContext() {
    var ge = GE(), atmo = atmoMode(), isNight = atmo.indexOf('night') >= 0, weather = weatherOf(atmo), wi = windInfo();
    var simW = g.simWeather || {};
    var cloud = weather === 'clear' ? Number(simW.cloudCover) || 0 : Math.max(Number(simW.cloudCover) || 0, 72);
    var hum = weather === 'clear' ? Number(simW.humidity) || 55 : Math.max(Number(simW.humidity) || 55, 78);
    var env = {
      externalTempC: Number(simW.cataniaTemp) || 20, windSpeedKmh: wi.kmh, windType: wi.type,
      solarIntensity: null, cloudCover: cloud, humidity: hum, hour: simHour(), isNight: isNight, weather: weather
    };
    var winLevel = Number(g.plant.windowLevel) || 0, shutLevel = Number(g.plant.shutterLevel) || 0;
    var winPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(winLevel)) : Math.round((1 - winLevel) * 100);
    var shutPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(shutLevel)) : Math.round((1 - shutLevel) * 100);
    var now = Date.now(), p = g.plant.potions || {};
    var remH = {
      elisir: Math.max(0, ((p.waterEnd || 0) - now) / 3600000),
      integratori: Math.max(0, ((p.gumEnd || 0) - now) / 3600000),
      gramo: Math.max(0, ((p.walkEnd || 0) - now) / 3600000),
      fan: Math.max(0, ((p.sunEnd || 0) - now) / 3600000),
      dew: Math.max(0, ((p.memEnd || 0) - now) / 3600000),
      radio: Math.max(0, ((p.radioEnd || 0) - now) / 3600000),
      uv: Math.max(0, ((p.tvEnd || 0) - now) / 3600000)
    };
    var boosts = {
      elisir: remH.elisir > 0, integratori: remH.integratori > 0, gramo: remH.gramo > 0, fan: remH.fan > 0,
      dew: remH.dew > 0, radio: remH.radio > 0, uv: remH.uv > 0, remH: remH
    };
    return { env: env, controls: { windowOpenPct: winPct, shutterOpenPct: shutPct }, boosts: boosts, atmo: atmo, isNight: isNight };
  }
  function effCfg(ctx) {
    var ge = GE(), base = ge.cloneConfig();
    var combo = ge.getDefaultComboProfile(ctx.controls.windowOpenPct, ctx.controls.shutterOpenPct, ctx.isNight);
    if (combo) {
      if (combo.shutterTempPushC !== undefined) base.shutterTempPushC = Number(combo.shutterTempPushC);
      if (combo.windowTempPushC !== undefined) base.windowTempPushC = Number(combo.windowTempPushC);
    }
    return base;
  }
  function plantInput() {
    var temp = Number(g.plant.internalTempC);
    if (g.sandbox.plantHot) temp = 34;
    else if (g.sandbox.plantCold) temp = 5;
    return {
      waterLevel: Number(g.plant.waterLevel) || 0, fertLevel: Number(g.plant.fertLevel) || 0,
      sunLevel: Number(g.plant.sunLevel != null ? g.plant.sunLevel : 50),
      energyLevel: Number(g.plant.energyLevel) || 0, internalTempC: isFinite(temp) ? temp : 20,
      darkHours: Number(g.plant.darkHours) || 0, lightHours: Number(g.plant.lightHours) || 0,
      windExposure: Number(g.plant.windExposure) || 0, heatExposure: Number(g.plant.heatExposure) || 0,
      stressLevel: Number(g.plant.stressLevel) || 0, stageIdx: Math.max(0, stageIdx()), soilMult: 1.0,
      fertRecentlyApplied: ((Date.now() - (g.plant.lastFertTs || 0)) < 86400000) && (Number(g.plant.fertLevel) || 0) > 0
    };
  }
  function preview() {
    var ge = GE(); if (!ge) return null;
    var ctx = liveContext();
    return ge.stepGardenSimulation(plantInput(), ctx.env, ctx.controls, ctx.boosts, 0, effCfg(ctx));
  }
  function nudgeTemp(blend) {
    if (g.sandbox.plantHot || g.sandbox.plantCold) return;
    var ge = GE(); if (!ge) return;
    var ctx = liveContext(), res = ge.stepGardenSimulation(plantInput(), ctx.env, ctx.controls, ctx.boosts, 0, effCfg(ctx));
    var cur = Number(g.plant.internalTempC) || 20, eq = Number(res.metrics.tempEq) || 20;
    g.plant.internalTempC = r2(cur + (eq - cur) * clamp(blend == null ? 0.25 : blend, 0, 1));
    g.plant.sunLevel = r2(res.state.sunLevel);
  }
  function runStep(elapsedHours) {
    var ge = GE(); if (!ge || !g.plant.seedPurchased) return null;
    var h = Math.max(0, Number(elapsedHours) || 0), ctx = liveContext();
    var res = ge.stepGardenSimulation(plantInput(), ctx.env, ctx.controls, ctx.boosts, h, effCfg(ctx));
    g.plant.waterLevel = res.state.waterLevel;
    g.plant.fertLevel = res.state.fertLevel;
    g.plant.sunLevel = res.state.sunLevel;
    if (!g.sandbox.plantHot && !g.sandbox.plantCold) g.plant.internalTempC = res.state.internalTempC;
    g.plant.darkHours = res.state.darkHours;
    g.plant.lightHours = res.state.lightHours;
    g.plant.windExposure = res.state.windExposure;
    g.plant.heatExposure = res.state.heatExposure;
    g.plant.stressLevel = res.state.stressLevel;
    g.plant.energyLevel = res.state.energyLevel;
    g.plant.lastStatusLabel = res.status.label;
    g.plant.lastReasons = res.reasons || [];
    g.plant.cycleHours = (Number(g.plant.cycleHours) || 0) + h;
    while (g.plant.cycleHours >= 24 && (Number(g.plant.cycleDay) || 1) < 210) {
      g.plant.cycleHours -= 24;
      g.plant.cycleDay = (Number(g.plant.cycleDay) || 1) + 1;
    }
    if ((Number(g.plant.cycleDay) || 1) >= 210) g.plant.cycleHours = Math.min(g.plant.cycleHours, 24);
    if ((Number(g.plant.energyLevel) || 0) <= 0) {
      if (!g.plant.energyZeroSinceTs) g.plant.energyZeroSinceTs = Date.now();
      g.plant.energyZeroHours = (Number(g.plant.energyZeroHours) || 0) + h;
    } else {
      g.plant.energyZeroSinceTs = null;
      g.plant.energyZeroHours = 0;
    }
    return res;
  }
  function tickPlant() {
    var now = Date.now();
    if (!g.lastTickTs) { g.lastTickTs = now; return; }
    var h = Math.min(24, Math.max(0, (now - g.lastTickTs) / 3600000));
    g.lastTickTs = now;
    if (g.plant.seedPurchased && h > 0.00015) runStep(h);
  }
  /* Crediti Gain -> Garden: Sport riempie l'energia, ogni pasto del Cibo dà 2 gocce d'acqua. */
  function syncKwh() {
    var a = api(); if (!a) return;
    var changed = false;
    if (a.getStats) {
      var st = a.getStats() || {};
      var sportMin = Math.max(0, Math.round(Number(st.sportMin) || 0));
      var credited = Math.max(0, Math.round(Number(g.sportCreditedMin) || 0));
      if (sportMin > credited) {
        g.plant.energyLevel = Math.min(ENERGY_MAX, (Number(g.plant.energyLevel) || 0) + (sportMin - credited));
        g.sportCreditedMin = sportMin; changed = true;
      } else if (sportMin < credited) { g.sportCreditedMin = sportMin; changed = true; }
    }
    if (a.getMeals) {
      var meals = a.getMeals() || {}, seen = g.dropsCredited || [];
      Object.keys(meals).forEach(function (day) {
        var arr = Array.isArray(meals[day]) ? meals[day] : [];
        arr.forEach(function (m) {
          var id = String((m && m.id) || '');
          if (!id || seen.indexOf(id) !== -1) return;
          seen.push(id); changed = true;
          g.warehouse.water = Math.min(999, Math.round((Number(g.warehouse.water) || 0) + DROPS_PER_MEAL));
        });
      });
      g.dropsCredited = seen;
    }
    if (changed) save();
  }
  function availableMinutes() {
    var a = api(), st = a && a.getStats ? a.getStats() : {};
    var total = Number(st.zenMin) || 0;
    return Math.max(0, Math.floor(total - (Number(g.minutesSpent) || 0)));
  }
  function energyUnits() { return Math.max(0, Math.round(Number(g.plant.energyLevel) || 0)); }
  function currentKw() { var a = api(), st = a && a.getStats ? a.getStats() : {}; return clamp(Number(st.kw) || 0, 0, KW_MAX); }
  function applianceActive(id) {
    var ap = null;
    for (var i = 0; i < APPLIANCES.length; i++) { if (APPLIANCES[i].id === id) { ap = APPLIANCES[i]; break; } }
    if (!ap) return false;
    if (ap.potion) {
      var ek = APPLIANCE_ENDKEY[ap.potion];
      var end = Number(((g.plant.potions) || {})[ek]) || 0;
      return end > Date.now();
    }
    return (g.activeAppliances || []).indexOf(id) !== -1;
  }
  function applianceConsumptionKwh() {
    var t = 0;
    APPLIANCES.forEach(function (ap) { if (applianceActive(ap.id)) t += ap.kwh; });
    return Math.round(t * 1000) / 1000;
  }
  function toggleAppliance(id) {
    var ap = null;
    for (var i = 0; i < APPLIANCES.length; i++) { if (APPLIANCES[i].id === id) { ap = APPLIANCES[i]; break; } }
    if (!ap) return;
    if (ap.potion) {
      var now = Date.now();
      var p = g.plant.potions || {};
      var ek = APPLIANCE_ENDKEY[ap.potion];
      if ((Number(p[ek]) || 0) > now) p[ek] = 0;
      else p[ek] = now + 3600000;
      g.plant.potions = p;
    } else {
      if (!g.activeAppliances) g.activeAppliances = [];
      var idx = g.activeAppliances.indexOf(id);
      if (idx === -1) g.activeAppliances.push(id);
      else g.activeAppliances.splice(idx, 1);
    }
    save(); updateVisible();
    toast((applianceActive(id) ? '🔌' : '⏹️') + ' ' + ap.name);
  }
  function chipList() { return { icon: '⚡', label: 'kW' }; }

  /* ---------------- Azioni ---------------- */
  function ensureLivePlant() {
    g.plant.seedPurchased = true;
    if ((Number(g.plant.waterLevel) || 0) <= 0) g.plant.waterLevel = 60;
    if ((Number(g.plant.energyLevel) || 0) <= 0) g.plant.energyLevel = 120;
    g.sandbox.plantSad = false;
  }
  function cycle5(curLevel) {
    var ge = GE(), openPct = ge ? ge.snapOpenPct5(ge.levelToOpenPct(curLevel)) : Math.round((1 - (Number(curLevel) || 0)) * 100);
    var seq = [100, 75, 50, 25, 0], idx = seq.indexOf(openPct), nextOpen = seq[(idx + 1) % seq.length];
    return { nextOpen: nextOpen, nextLvl: ge ? ge.openPctToLevel(nextOpen) : (1 - nextOpen / 100) };
  }
  function cycleWindow(bypass) {
    if (!g.plant.seedPurchased || (Number(g.plant.energyLevel) || 0) <= 0) return;
    if (!bypass && (Number(g.gardenAccessUntil) || 0) <= Date.now()) { toast('🔒 Attiva Dedica 10 Minuti per spostare la Finestra!'); return; }
    var nx = cycle5(g.plant.windowLevel);
    g.plant.windowLevel = nx.nextLvl; g.plant.windowChangedTs = Date.now();
    nudgeTemp(0.32); save();
    toast('🪟 Finestra: ' + (nx.nextOpen === 0 ? 'Chiusa (0%)' : nx.nextOpen + '% aperta'));
    updateVisible();
  }
  function cycleShutter(bypass) {
    if (!g.plant.seedPurchased || (Number(g.plant.energyLevel) || 0) <= 0) return;
    if (!bypass && (Number(g.gardenAccessUntil) || 0) <= Date.now()) { toast('🔒 Attiva Dedica 10 Minuti per regolare la Serranda!'); return; }
    var nx = cycle5(g.plant.shutterLevel);
    g.plant.shutterLevel = nx.nextLvl; g.plant.shutterChangedTs = Date.now();
    nudgeTemp(0.32); save();
    toast('🎚️ Serranda: ' + (nx.nextOpen === 0 ? 'Chiusa (0%)' : nx.nextOpen + '% aperta'));
    updateVisible();
  }
  window.cycleGardenWindow = function () { cycleWindow(false); };
  window.cycleGardenShutter = function () { cycleShutter(false); };
  function spend(cost) {
    var a = api();
    if (!a || !a.spendTalismans) return false;
    if (talismans() + 0.0001 < cost) { toast('⚠️ Talismani insufficienti! Servono 🌀 ' + f2(cost)); return false; }
    return a.spendTalismans(cost);
  }
  function shop() {
    if (!g.talismanShop || typeof g.talismanShop !== 'object') g.talismanShop = { chestTier: 0, permItems: [], tempItems: {} };
    if (!Array.isArray(g.talismanShop.permItems)) g.talismanShop.permItems = [];
    if (!g.talismanShop.tempItems || typeof g.talismanShop.tempItems !== 'object') g.talismanShop.tempItems = {};
    return g.talismanShop;
  }
  function chestCap(tier) { var t = TAL_CHEST.find(function (x) { return x.tier === tier; }); return t ? t.cap : 0; }
  function timeStr(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return (h > 0 ? pad2(h) + ':' : '') + pad2(m) + ':' + pad2(ss);
  }

  function handleAction(act) {
    if (!act) return;
    var a = api();
    if (act.indexOf('go:') === 0) {
      var rk = act.slice(3);
      if (a && a.openRoom) a.openRoom(rk);
      return;
    }
    if (act === 'toggle-valute') { var _vp = $('gardenValutePanel'); if (_vp) _vp.style.display = _vp.style.display === 'none' ? 'block' : 'none'; return; }
    if (act === 'seed') {
      if (g.plant.seedPurchased) return;
      if (!spend(SEED_COST)) return;
      g.plant.seedPurchased = true; g.plant.cycleDay = 1; g.plant.cycleHours = 0;
      g.plant.waterLevel = 0; g.plant.fertLevel = 0; g.plant.internalTempC = 20;
      g.plant.darkHours = 0; g.plant.lightHours = 0; g.plant.stressLevel = 0;
      g.plant.customStage = null; g.plant.windExposure = 0; g.plant.heatExposure = 0;
      g.plant.fertInvested = SEED_COST; g.plant.lastTickTs = Date.now(); g.lastTickTs = Date.now();
      save(); updateVisible();
      toast((Number(g.plant.energyLevel) || 0) > 0 ? '🌱 Seme piantato!' : '🌱 Seme piantato! Fai Sport per ricaricare l\'energia.');
      return;
    }
    if (act === 'dedicate') {
      if (!g.plant.seedPurchased || (Number(g.plant.energyLevel) || 0) <= 0) return;
      if ((Number(g.gardenAccessUntil) || 0) > Date.now()) return;
      if (availableMinutes() < DEDICA_MIN) { toast('⚠️ Servono 10 minuti disponibili (Zen).'); return; }
      g.minutesSpent = (Number(g.minutesSpent) || 0) + DEDICA_MIN;
      g.gardenAccessUntil = Date.now() + DEDICA_MS;
      save(); updateVisible(); toast('⏳ Dedicati 10 minuti! Controlli sbloccati.');
      return;
    }
    if (act === 'water') {
      if ((Number(g.gardenAccessUntil) || 0) <= Date.now() || (Number(g.plant.energyLevel) || 0) <= 0) return;
      if ((Number(g.warehouse.water) || 0) < DROP_USE) { toast('💧 Gocce insufficienti: registra i pasti nel Cibo (2 gocce a pasto).'); return; }
      g.warehouse.water -= DROP_USE;
      g.plant.waterLevel = Math.min(150, Math.round((Number(g.plant.waterLevel) || 0) + WATER_USE));
      g.plant.lastWaterTs = Date.now(); save(); updateVisible(); toast('💧 Piantina innaffiata (+' + WATER_USE + '% con ' + DROP_USE + ' gocce)!');
      return;
    }
    if (act === 'fert') {
      if ((Number(g.gardenAccessUntil) || 0) <= Date.now() || (Number(g.plant.energyLevel) || 0) <= 0) return;
      if ((Number(g.plant.fertLevel) || 0) >= 100) return;
      if ((Number(g.warehouse.fert) || 0) < FERT_USE) { toast('🌾 Magazzino concime vuoto: compra al Vivaio.'); return; }
      if ((Number(g.plant.waterLevel) || 0) < FERT_WATER_USE) { toast('💧 Serve almeno il 20% di acqua nella pianta.'); return; }
      g.warehouse.fert -= FERT_USE; g.plant.waterLevel -= FERT_WATER_USE;
      g.plant.fertInvested = r2((Number(g.plant.fertInvested) || 0) + FERT_COST);
      g.plant.fertLevel = Math.min(100, Math.round((Number(g.plant.fertLevel) || 0) + FERT_USE));
      g.plant.lastFertTs = Date.now(); save(); updateVisible(); toast('🌾 Concimata!');
      return;
    }
    if (act === 'hud-window') { cycleWindow(false); return; }
    if (act === 'hud-shutter') { cycleShutter(false); return; }
    if (act === 'sb-hot') {
      g.sandbox.plantHot = !g.sandbox.plantHot;
      if (g.sandbox.plantHot) { g.sandbox.plantCold = false; ensureLivePlant(); g.plant.internalTempC = 34; }
      else g.plant.internalTempC = 20;
      save(); updateVisible(); toast(g.sandbox.plantHot ? '🥵 Pianta Calda: ON' : '🥵 Pianta Calda: OFF');
      return;
    }
    if (act === 'sb-cold') {
      g.sandbox.plantCold = !g.sandbox.plantCold;
      if (g.sandbox.plantCold) { g.sandbox.plantHot = false; ensureLivePlant(); g.plant.internalTempC = 5; }
      else g.plant.internalTempC = 20;
      save(); updateVisible(); toast(g.sandbox.plantCold ? '🥶 Pianta Fredda: ON' : '🥶 Pianta Fredda: OFF');
      return;
    }
    if (act === 'sb-sad') {
      g.sandbox.plantSad = !g.sandbox.plantSad;
      if (g.sandbox.plantSad) ensureLivePlant();
      save(); updateVisible(); toast(g.sandbox.plantSad ? '🥀 Pianta Triste: ON' : '🥀 Pianta Triste: OFF');
      return;
    }
    if (act.indexOf('sb-stage:') === 0) {
      var stg = Number(act.slice(9));
      if (stg === 0) { g.plant.seedPurchased = true; g.plant.customStage = -1; }
      else { ensureLivePlant(); g.plant.customStage = stg - 1; g.plant.cycleDay = 1 + (stg - 1) * 53; g.plant.cycleHours = 0; }
      save(); updateVisible(); toast('🪴 Stadio impostato: ' + stg);
      return;
    }
    if (act === 'sb-win') { ensureLivePlant(); cycleWindow(true); return; }
    if (act === 'sb-shut') { ensureLivePlant(); cycleShutter(true); return; }
    if (act.indexOf('sb-wind:') === 0) {
      var wv = act.slice(8);
      if (wv === 'toggle') g.sandbox.windOverride = g.sandbox.windOverride === false ? null : false;
      else g.sandbox.windOverride = g.sandbox.windOverride === wv ? null : wv;
      if (wv !== 'toggle') ensureLivePlant();
      nudgeTemp(0.75); save(); updateVisible();
      var wTxt = g.sandbox.windOverride === false ? 'OFF' : (g.sandbox.windOverride || 'AUTO');
      toast('💨 Vento: ' + wTxt);
      return;
    }
    if (act.indexOf('sb-time:') === 0) {
      var slot = act.slice(8);
      if (slot === 'auto') { g.sandbox.timeMode = 'auto'; g.sandbox.skyHourOffset = 0; }
      else if (slot === 'morning') { setSimHour(13); g.sandbox.timeMode = 'clear-day'; }
      else if (slot === 'night') { setSimHour(22); g.sandbox.timeMode = 'clear-night'; }
      else {
        var parts = slot.split('-'), kind = parts[0], isDaySlot = parts[1] === 'day';
        setSimHour(isDaySlot ? 13 : 22);
        g.sandbox.timeMode = kind;
      }
      if (slot !== 'auto') { g.sandbox.plantHot = false; g.sandbox.plantCold = false; }
      nudgeTemp(0.75); save(); updateVisible();
      return;
    }
    if (act === 'sb-sky3h') {
      g.sandbox.skyHourOffset = ((Number(g.sandbox.skyHourOffset) || 0) + 3) % 24;
      if (g.plant.seedPurchased) runStep(3);
      save(); updateVisible(); toast('🕒 +3 ore');
      return;
    }
    if (act === 'sb-tal') {
      awardTalismans(10, 'Sandbox');
      save(); updateVisible(); toast('🌀 +10 Talismani accreditati');
      return;
    }
    if (act === 'sb-energy:0') { ensureLivePlant(); g.plant.energyLevel = 0; g.plant.energyZeroSinceTs = Date.now(); save(); updateVisible(); toast('🌑 Energia 0'); return; }
    if (act === 'sb-energy:300') { ensureLivePlant(); g.plant.energyLevel = ENERGY_MAX; g.plant.energyZeroSinceTs = null; g.plant.energyZeroHours = 0; save(); updateVisible(); toast('🔋 Batteria piena (3,00)'); return; }
    if (act.indexOf('sb-appliance:') === 0) { toggleAppliance(act.slice(13)); return; }
    if (act === 'sb-boost-all') {
      ensureLivePlant();
      var now = Date.now(), p = g.plant.potions || {};
      Object.keys(p).forEach(function (k) { p[k] = now + 3600000; });
      g.plant.potions = p; save(); updateVisible(); toast('⚡ Tutti i Booster attivi (1h)!');
      return;
    }
    if (act === 'sb-tal') { if (a && a.addTalismans) a.addTalismans(10, 'Sandbox'); updateVisible(); return; }
    if (act === 'sb-chal30') {
      if (!(Number(g.challenge.startTs) > 0)) { g.challenge.startTs = Date.now(); g.challenge.failed = false; }
      g.challenge.startTs -= 30 * 86400000; save(); updateVisible(); toast('⏱️ +30gg Sfida!');
      return;
    }
    if (act === 'viv-water') {
      toast('💧 Le gocce d\'acqua arrivano dal Cibo: 2 gocce per ogni pasto registrato.');
      return;
    }
    if (act === 'viv-fert') {
      if (talismans() + 0.0001 < FERT_COST) { toast('⚠️ Servono 🌀 ' + f2(FERT_COST) + ' Talismani!'); return; }
      if (!spend(FERT_COST)) return;
      g.warehouse.fert = Math.min(350, Math.round((Number(g.warehouse.fert) || 0) + FERT_ADD));
      save(); updateVisible(); toast('🌾 Sacco messo in Magazzino!');
      return;
    }
    if (act === 'viv-chest') {
      var sh = shop(), tier = Number(sh.chestTier) || 0;
      var next = TAL_CHEST.find(function (x) { return x.tier === tier + 1; });
      if (!next) return;
      if (talismans() + 0.0001 < next.cost) { toast('⚠️ Servono 🌀 ' + next.cost + ' Talismani!'); return; }
      if (!spend(next.cost)) return;
      sh.chestTier = next.tier; save(); updateVisible(); toast(next.ico + ' ' + next.name + ' sbloccato!');
      return;
    }
    if (act.indexOf('viv-perm:') === 0) {
      var pid = act.slice(9), sh2 = shop(), it = TAL_PERM.find(function (x) { return x.id === pid; });
      if (!it) return;
      var used = sh2.permItems.length + Object.keys(sh2.tempItems).filter(function (k) { return Number(sh2.tempItems[k]) > 0; }).length;
      if (sh2.permItems.indexOf(pid) !== -1 || (Number(sh2.chestTier) || 0) === 0 || used >= chestCap(Number(sh2.chestTier) || 0)) return;
      if (talismans() + 0.0001 < it.cost) { toast('⚠️ Servono 🌀 ' + it.cost + ' Talismani!'); return; }
      if (!spend(it.cost)) return;
      sh2.permItems.push(pid); save(); updateVisible(); toast(it.ico + ' ' + it.name + ' aggiunto al Garden!');
      return;
    }
    if (act.indexOf('viv-temp:') === 0) {
      var tid = act.slice(9), sh3 = shop(), it2 = TAL_TEMP.find(function (x) { return x.id === tid; });
      if (!it2) return;
      var cur = Number(sh3.tempItems[tid]) || 0;
      var used3 = sh3.permItems.length + Object.keys(sh3.tempItems).filter(function (k) { return Number(sh3.tempItems[k]) > 0; }).length;
      if ((Number(sh3.chestTier) || 0) === 0 || (cur <= 0 && used3 >= chestCap(Number(sh3.chestTier) || 0))) return;
      if (talismans() + 0.0001 < it2.cost) { toast('⚠️ Servono 🌀 ' + it2.cost + ' Talismani!'); return; }
      if (!spend(it2.cost)) return;
      sh3.tempItems[tid] = cur + it2.charges; save(); updateVisible(); toast(it2.ico + ' ' + it2.name + ' (+' + it2.charges + ' usi)');
      return;
    }
    if (act === 'obs-seal') {
      var dk = dkey();
      if (g.obs.sealed.indexOf(dk) !== -1) return;
      g.obs.sealed.push(dk); g.obs.lastSealed = dk; save();
      if (a && a.addTalismans) a.addTalismans(15, 'Osservatorio Sigillato');
      updateVisible();
      return;
    }
    if (act === 'sfida-start') {
      g.challenge.startTs = Date.now(); g.challenge.failed = false; save(); updateVisible(); toast('🚀 Sfida 360 giorni avviata!');
      return;
    }
    if (act === 'sfida-fail') {
      g.challenge.startTs = 0; g.challenge.failed = true; save(); updateVisible(); toast('🚬 Sfida interrotta.');
      return;
    }
    if (act.indexOf('faro-claim:') === 0) {
      var idx = Number(act.slice(11)), stgF = LIGHTHOUSE_STAGES[idx];
      if (!stgF || g.faroClaimed.indexOf(stgF.id) !== -1) return;
      if (globalHealthPct() < stgF.req) return;
      g.faroClaimed.push(stgF.id); save();
      if (a && a.addTalismans) a.addTalismans(stgF.bonus, 'Faro');
      updateVisible();
      return;
    }
  }

  /* ---------------- Template Garden ---------------- */
  function gardenTemplate() {
    return '' +
      '<div class="gg-wrap" id="ggGardenWrap">' +
        '<div class="gg-valute-wrap" style="display:flex;justify-content:flex-end;margin-bottom:8px;position:relative;">' +
          '<button type="button" class="gg-small" data-gg="toggle-valute" id="btnGardenValute">💰 Valute ▾</button>' +
          '<div id="gardenValutePanel" style="display:none;position:absolute;right:0;top:34px;z-index:5;background:rgba(14,12,22,.95);border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:8px 10px;min-width:180px;">' +
            '<div class="gg-row"><span>⏱️ Minuti (Zen)</span><strong id="gardenValuteMin">0 min</strong></div>' +
            '<div class="gg-row"><span>🌀 Talismani (Habit)</span><strong id="gardenValuteTal">0,00</strong></div>' +
            '<div class="gg-row"><span>🔋 Batteria (Sport)</span><strong id="gardenValuteEnergy">0,00 / 3,00</strong></div>' +
            '<div class="gg-row"><span>🔌 Potenza (Sonno)</span><strong id="gardenValuteKw">0,00 kW</strong></div>' +
            '<div class="gg-row"><span>💧 Gocce (Cibo)</span><strong id="gardenValuteDrops">0</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="gg-pillbar">' +
          '<div class="gg-pillgrow"><span id="ggStageLabel">Vaso Vuoto • Compra un Seme</span><div class="gg-prog"><div id="ggStageFill"></div></div></div>' +
          '<span class="gg-tag green" id="gardenWeekPill">Sett. 0/30</span>' +
        '</div>' +
        '<div class="gg-scene" id="ggRoomBox">' +
          '<svg class="gg-scene-svg" id="gardenSceneSvg" viewBox="0 0 360 380" preserveAspectRatio="xMidYMid slice"></svg>' +
          '<div class="gg-lightning" id="gardenLightningFlash"></div>' +
          '<div class="gg-plant-fx" id="gardenPlantFx"></div>' +
          '<svg class="gg-wind-svg" id="gardenWindSvg" viewBox="0 0 360 380" preserveAspectRatio="xMidYMid slice"></svg>' +
          '<div class="gg-vmeter left">' +
            '<div class="gg-vcol"><div class="gg-vico" title="Batteria (da Sport)">🔋</div><div class="gg-vtrack"><div class="gg-vfill energy" id="gardenEnergyBar"></div></div><div class="gg-vpct" id="gardenEnergyMins">0,00/3,00</div></div>' +
            '<div class="gg-vcol"><div class="gg-vico" title="Acqua">💧</div><div class="gg-vtrack"><div class="gg-vfill water" id="gardenWaterBar"></div></div><div class="gg-vpct" id="gardenWaterPct">0%</div></div>' +
          '</div>' +
          '<div class="gg-vmeter right">' +
            '<div class="gg-vcol"><div class="gg-vico" title="Temperatura">☀️</div><div class="gg-vtrack temp"><div class="gg-temp-ind" id="gardenSunIndicator"></div></div><div class="gg-vico">❄️</div><div class="gg-vpct" id="gardenSunPct">20°</div></div>' +
            '<div class="gg-vcol"><div class="gg-vico" title="Concime">🌾</div><div class="gg-vtrack"><div class="gg-vfill fert" id="gardenFertBar"></div></div><div class="gg-vpct" id="gardenFertPct">0%</div></div>' +
          '</div>' +
          '<div class="gg-scene-top">' +
            '<span class="gg-chip" id="ggWeatherChip">🌤️ 20°</span>' +
            '<span class="gg-chip" id="gardenTimeChip">🕒 12:00</span>' +
            '<span class="gg-chip kw" id="ggKwChip" title="Potenza da Sonno (max 3,00 kW)">⚡ 0,00 kW</span>' +
          '</div>' +
          '<div class="gg-scene-bottom">' +
            '<span class="gg-status" id="ggPlantStatus">Vaso Vuoto</span>' +
            '<span class="gg-chip kwh" id="ggKwhTotal" title="Gocce d\'acqua da Cibo">💧 0 gocce</span>' +
          '</div>' +
        '</div>' +
        '<div class="gg-card" style="margin-bottom:12px;">' +
          '<div class="gg-ctit"><span> Azioni quotidiane anti-voglia</span><span class="gg-tag">raccogli nello scaffale Boost</span></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:6px 0;">' +
            '<button type="button" class="gg-small" id="btnActWater">💧<br><small>Acqua</small></button>' +
            '<button type="button" class="gg-small" id="btnActGum">🍬<br><small>Gomma</small></button>' +
            '<button type="button" class="gg-small" id="btnActWalk">🚶‍♂️<br><small>Passeggia</small></button>' +
            '<button type="button" class="gg-small" id="btnActCare">🌀<br><small>4-7-8</small></button>' +
            '<button type="button" class="gg-small" id="btnActMem">🃏<br><small>Memory</small></button>' +
            '<button type="button" class="gg-small" id="btnActRadio">📻<br><small>Radio</small></button>' +
            '<button type="button" class="gg-small" id="btnActTv">📺<br><small>TV</small></button>' +
          '</div>' +
        '</div>' +
        '<div class="gg-hud" id="gardenEnvHud">' +
          '<button type="button" class="gg-hud-btn" data-gg="hud-window" id="btnHudCycleWindow">🪟 Finestra: 100%</button>' +
          '<button type="button" class="gg-hud-btn" data-gg="hud-shutter" id="btnHudCycleShutter">🎚️ Serranda: 100%</button>' +
          '<span id="hudSunExpTxt">☀️ Sole: 50%</span>' +
          '<span id="hudWindHumTxt">💨 6 km/h • 💧 55%</span>' +
        '</div>' +
        '<button type="button" class="gg-btn gold" id="btnBuySeed" data-gg="seed">🌱 Compra Seme (' + SEED_COST + ' 🌀 Talismani)</button>' +
        '<div id="gardenUnlockedSections">' +
          '<section class="card gg-card" id="gardenDedicateCard">' +
            '<div class="gg-ctit"><span>⏱️ Dedica il tuo tempo</span><span class="gg-tag cyan" id="gardenAccessPill">🔒 In attesa</span></div>' +
            '<div class="gg-box"><div class="gg-lbl">Minuti disponibili (Zen)</div><div class="gg-val violet" id="gardenZenMinutesAvail">0 min</div><div class="gg-sub">Blocchi da 10 min • dal Zen</div></div>' +
            '<button type="button" class="gg-btn purple" id="btnDedicatePlant" data-gg="dedicate">⏳ DEDICA 10 MINUTI</button>' +
          '</section>' +
          '<section class="card gg-card" id="nutriCard">' +
            '<div class="gg-ctit"><span>💧 Nutri la Tua Piantina</span><span class="gg-tag" id="gardenAccessTimer">🔒 Bloccato</span></div>' +
            '<div class="gg-neon-grid">' +
              '<button type="button" class="gg-neon yellow" id="btnWaterPlant" data-gg="water"><strong>💧 INNAFFIA</strong><small id="gardenWhWaterBadge">Gocce: 0</small></button>' +
              '<button type="button" class="gg-neon green" id="btnFertilizePlant" data-gg="fert"><strong id="fertBtnLabel">🌾 CONCIMA</strong><small id="gardenWhFertBadge">Magazzino: 0%</small></button>' +
            '</div>' +
            '<div class="gg-grid2" style="margin-top:8px;">' +
              '<div class="gg-box"><div class="gg-lbl">💧 Gocce d\'acqua</div><div class="gg-val cyan" id="gardenWaterDisplay">0 gocce</div><div class="gg-sub">' + DROP_USE + ' gocce = +' + WATER_USE + '% barra</div></div>' +
              '<div class="gg-box"><div class="gg-lbl">Concime in Magazzino</div><div class="gg-val green" id="gardenFertDisplay">0%</div><div class="gg-sub">Usa ' + FERT_WATER_USE + '% dalla barra acqua</div></div>' +
            '</div>' +
            '<div class="gg-trail">' +
              '<div class="gg-trail-top"><span>Ciclo di Vita (210 Giorni)</span><span id="miniTrailDayText">Non piantato</span></div>' +
              '<div class="gg-trail-line"><div id="miniTrailFill"></div></div>' +
              '<div class="gg-trail-ico"><span>🌱 Seme</span><span>🌿 Germoglio</span><span>🪴 Piantina</span><span>🌸 Albero</span></div>' +
            '</div>' +
            '<div class="gg-row-btns"><button type="button" class="gg-small" data-gg="go:vivaio">🏪 Vivaio</button><button type="button" class="gg-small" data-gg="go:magazzino">🪵 Magazzino</button></div>' +
          '</section>' +
          '<section class="card gg-card" id="potionShelfCard">' +
            '<div class="gg-ctit"><span>🧪 Pozioni & Booster</span><span class="gg-tag" id="ggBoostTag">0 attivi</span></div>' +
            '<div class="gg-shelf" id="ggBoostShelf"></div>' +
          '</section>' +
        '</div>' +
        sandboxTemplate() +
      '</div>';
  }
  function sandboxTemplate() {
    return '' +
      '<section class="card gg-card" id="ggSandboxCard">' +
        '<div class="gg-ctit"><span>🧪 Sandbox Test & Simulazione</span><span class="gg-tag orange">parametri preimpostati</span></div>' +
        '<div class="gg-sub" style="text-align:left;margin:0 0 8px;">Comandi di simulazione Minute5: piantina caldo/freddo, serranda, finestra, vento, meteo e ora. I coefficienti del motore non si toccano.</div>' +
        '<div class="gg-sb-title">Piantina</div>' +
        '<div class="gg-grid2">' +
          '<button type="button" class="gg-sb" id="ggTestPlantHot" data-gg="sb-hot">🥵 Pianta Calda: OFF</button>' +
          '<button type="button" class="gg-sb" id="ggTestPlantCold" data-gg="sb-cold">🥶 Pianta Fredda: OFF</button>' +
          '<button type="button" class="gg-sb" id="ggTestPlantSad" data-gg="sb-sad">🥀 Triste: OFF</button>' +
          '<button type="button" class="gg-sb" id="ggSbWin" data-gg="sb-win">🪟 Finestra: 100%</button>' +
          '<button type="button" class="gg-sb" id="ggSbShut" data-gg="sb-shut">🎚️ Serranda: 100%</button>' +
          '<button type="button" class="gg-sb" id="ggSbEnergy0" data-gg="sb-energy:0">🌑 Energia 0</button>' +
          '<button type="button" class="gg-sb" id="ggSbEnergy300" data-gg="sb-energy:300">🔋 Batteria piena</button>' +
          '<button type="button" class="gg-sb" id="ggSbSky3h" data-gg="sb-sky3h">🕒 +3h Sole / Luna</button>' +
          '<button type="button" class="gg-sb" id="ggSbTal" data-gg="sb-tal">🌀 +10 Talismani</button>' +
        '</div>' +
        '<div class="gg-sb-title">Stadi</div>' +
        '<div class="gg-grid5">' +
          '<button type="button" class="gg-sb" id="ggTestStage0" data-gg="sb-stage:0">🪴 0: Vuoto</button>' +
          '<button type="button" class="gg-sb" id="ggTestStage1" data-gg="sb-stage:1">🌱 1: Seme</button>' +
          '<button type="button" class="gg-sb" id="ggTestStage2" data-gg="sb-stage:2">🌿 2: Germoglio</button>' +
          '<button type="button" class="gg-sb" id="ggTestStage3" data-gg="sb-stage:3">🪴 3: Piantina</button>' +
          '<button type="button" class="gg-sb" id="ggTestStage4" data-gg="sb-stage:4">🌸 4: Albero</button>' +
        '</div>' +
        '<div class="gg-sb-title">Vento</div>' +
        '<div class="gg-grid4">' +
          '<button type="button" class="gg-sb" id="ggTestWindFan" data-gg="sb-wind:fan">🌀 Fan</button>' +
          '<button type="button" class="gg-sb" id="ggTestWindMedium" data-gg="sb-wind:medium">🍃 Medio</button>' +
          '<button type="button" class="gg-sb" id="ggTestWindStrong" data-gg="sb-wind:strong">🌪️ Forte</button>' +
          '<button type="button" class="gg-sb" id="ggTestWindToggle" data-gg="sb-wind:toggle">💨 AUTO</button>' +
        '</div>' +
        '<div class="gg-sb-title">Meteo & Ora</div>' +
        '<div class="gg-grid2">' +
          '<button type="button" class="gg-sb" id="ggTestTimeMorning" data-gg="sb-time:morning">☀️ Giorno</button>' +
          '<button type="button" class="gg-sb" id="ggTestTimeNight" data-gg="sb-time:night">🌙 Sera</button>' +
          '<button type="button" class="gg-sb" id="ggTestRainDay" data-gg="sb-time:rain-day">🌧️ Pioggia Giorno</button>' +
          '<button type="button" class="gg-sb" id="ggTestRainNight" data-gg="sb-time:rain-night">🌧️ Pioggia Sera</button>' +
          '<button type="button" class="gg-sb" id="ggTestThunderDay" data-gg="sb-time:thunder-day">⛈️ Tuoni Giorno</button>' +
          '<button type="button" class="gg-sb" id="ggTestThunderNight" data-gg="sb-time:thunder-night">⛈️ Tuoni Sera</button>' +
          '<button type="button" class="gg-sb" id="ggTestSnowDay" data-gg="sb-time:snow-day">🏔️ Neve Giorno</button>' +
          '<button type="button" class="gg-sb" id="ggTestSnowNight" data-gg="sb-time:snow-night">🏔️ Neve Sera</button>' +
          '<button type="button" class="gg-sb" id="ggTestSnowfallDay" data-gg="sb-time:snowfall-day">❄️ Nevicata Giorno</button>' +
          '<button type="button" class="gg-sb" id="ggTestSnowfallNight" data-gg="sb-time:snowfall-night">❄️ Nevicata Sera</button>' +
          '<button type="button" class="gg-sb" id="ggTestTimeAuto" data-gg="sb-time:auto" style="grid-column:1 / -1;">🔄 Meteo & Ora Live</button>' +
        '</div>' +
        '<div class="gg-sb-title">Altri comandi</div>' +
        '<div class="gg-grid2">' +
          '<button type="button" class="gg-sb" id="ggTestBoostAll" data-gg="sb-boost-all">⚡ Attiva Tutti i Booster</button>' +
          '<button type="button" class="gg-sb" id="ggTestAddTalismans" data-gg="sb-tal">🌀 +10 Talismani</button>' +
          '<button type="button" class="gg-sb" id="ggTestAddChalDay" data-gg="sb-chal30">⏱️ +30gg Sfida</button>' +
        '</div>' +
        '<div class="gg-sb-title">Elettrodomestici (consumo energia)</div>' +
        '<div class="gg-grid2" id="ggSbAppliances">' +
          APPLIANCES.map(function (ap) { return '<button type="button" class="gg-sb" data-gg="sb-appliance:' + ap.id + '">' + ap.ico + ' ' + ap.name + '</button>'; }).join('') +
        '</div>' +
      '</section>';
  }

  function setSceneClass(el, cls, on) { if (el) el.classList.toggle(cls, !!on); }
  function updateGarden() {
    if (!$('ggGardenWrap')) return;
    var ge = GE(), ctx = liveContext(), prev = preview();
    var hasSeed = !!g.plant.seedPurchased, stage = stageIdx();
    var energy = clamp(Number(g.plant.energyLevel) || 0, 0, ENERGY_MAX);
    var noEnergy = hasSeed && energy <= 0;
    var darkModeState = !hasSeed ? 'flicker' : (noEnergy ? ((Number(g.plant.energyZeroHours) || 0) >= 6 ? 'blackout' : 'flicker') : 'none');
    var indoorDark = !hasSeed || noEnergy;
    var atmo = ctx.atmo;

    var box = $('ggRoomBox');
    if (box) {
      box.classList.remove('weather-rain-day', 'weather-rain-night', 'weather-thunder-day', 'weather-thunder-night');
      if (!indoorDark && atmo.indexOf('rain') >= 0) box.classList.add('weather-' + atmo);
      else if (!indoorDark && atmo.indexOf('thunder') >= 0) box.classList.add('weather-' + atmo);
    }

    var stageMap = { '-1': 'Vaso Vuoto • Compra un Seme', '0': 'Stadio 1 • Seme', '1': 'Stadio 2 • Germoglio', '2': 'Stadio 3 • Piantina', '3': 'Stadio 4 • Albero Imponente' };
    var label = stageMap[String(stage)] || stageMap['-1'];
    var statusObj = prev && prev.status ? prev.status : { label: '🌿 Stabile', isDead: false, isCold: false, isFreezing: false, isWarm: false, isFire: false, isHot: false, isDying: false, isThriving: false };
    if (g.sandbox.plantSad && hasSeed) label = '🥀 Triste (Sandbox)';
    else if (noEnergy) label = '🔋 Batteria 0 • Ricarica con lo Sport';
    else if (hasSeed && prev && prev.status) label = prev.status.label;
    else if (hasSeed && g.plant.lastStatusLabel) label = g.plant.lastStatusLabel;
    setTxt('ggStageLabel', label);
    setTxt('ggPlantStatus', label);

    var hasMinutes = (Number(g.gardenAccessUntil) || 0) > Date.now();
    var gardenOpen = hasMinutes && !noEnergy;

    // Barre a sinistra: Energia (da Sport) e Acqua della piantina
    var energyU = Math.round(energy);
    var energyFill = $('gardenEnergyBar'); if (energyFill) energyFill.style.height = (energy / ENERGY_MAX * 100).toFixed(1) + '%';
    setTxt('gardenEnergyMins', f2(energy / 100) + '/' + f2(ENERGY_MAX / 100));
    setTxt('ggKwhTotal', '💧 ' + gocceTxt(g.warehouse.water));
    setTxt('ggKwChip', '⚡ ' + f2(currentKw()) + ' kW');
    var rawWater = hasSeed ? Math.round(Number(g.plant.waterLevel) || 0) : 0;
    var waterFill = $('gardenWaterBar'); if (waterFill) waterFill.style.height = clamp(rawWater, 0, 100).toFixed(0) + '%';
    setTxt('gardenWaterPct', rawWater + '%');
    var rawSun = clamp(Math.round(Number(g.plant.sunLevel != null ? g.plant.sunLevel : 50)), 0, 100);
    var tempC = hasSeed ? Number(g.plant.internalTempC != null ? g.plant.internalTempC : 20) : 20;
    setTxt('gardenSunPct', Math.round(tempC) + '°');
    var ind = $('gardenSunIndicator'); if (ind) ind.style.bottom = clamp(((tempC + 10) / 50) * 100, 2, 98).toFixed(1) + '%';
    var fLvl = Math.round(Number(g.plant.fertLevel) || 0);
    var fertFill = $('gardenFertBar'); if (fertFill) fertFill.style.height = clamp(fLvl, 0, 100).toFixed(0) + '%';
    setTxt('gardenFertPct', fLvl + '%');

    // Chip meteo / ora / kW
    var simH = simHour(), hh = pad2(Math.floor(simH)), mm = pad2(Math.floor((simH % 1) * 60));
    var wIco = atmo.indexOf('thunder') >= 0 ? '⛈️' : (atmo.indexOf('rain') >= 0 ? '🌧️' : (atmo.indexOf('snowfall') >= 0 ? '❄️' : (atmo.indexOf('snow') >= 0 ? '🏔️' : (atmo === 'night' ? '🌙' : '☀️'))));
    setTxt('ggWeatherChip', wIco + ' ' + Math.round(ctx.env.externalTempC) + '°');
    var cIco = indoorDark ? '🌑' : (atmo.indexOf('snowfall') >= 0 ? '❄️' : (atmo.indexOf('snow') >= 0 ? '🏔️' : (atmo.indexOf('thunder') >= 0 ? '⛈️' : (atmo.indexOf('rain') >= 0 ? '🌧️' : (atmo === 'morning' ? '☀️' : '🌙')))));
    setTxt('gardenTimeChip', cIco + ' ' + hh + ':' + mm);

    // Ciclo
    var cyclePct = hasSeed ? Math.min(100, ((Number(g.plant.cycleDay) || 1) - 1) / 209 * 100) : 0;
    var sf = $('ggStageFill'); if (sf) sf.style.width = cyclePct.toFixed(2) + '%';
    setTxt('gardenWeekPill', 'Sett. ' + (hasSeed ? (Math.floor(((Number(g.plant.cycleDay) || 1) - 1) / 7) + 1) : 0) + '/30');
    setTxt('miniTrailDayText', hasSeed ? 'Giorno ' + (Number(g.plant.cycleDay) || 1) + ' / 210' : 'Non piantato');
    var mtf = $('miniTrailFill'); if (mtf) mtf.style.width = cyclePct.toFixed(2) + '%';

    // Sezioni e HUD
    var unlocked = $('gardenUnlockedSections'); if (unlocked) unlocked.style.display = hasSeed ? '' : 'none';
    var seedBtn = $('btnBuySeed'); if (seedBtn) seedBtn.style.display = hasSeed ? 'none' : '';
    var hud = $('gardenEnvHud'); if (hud) hud.style.display = hasSeed ? 'flex' : 'none';
    if (hasSeed) {
      setTxt('btnHudCycleWindow', '🪟 Finestra: ' + ctx.controls.windowOpenPct + '%');
      setTxt('btnHudCycleShutter', '🎚️ Serranda: ' + ctx.controls.shutterOpenPct + '%');
      setTxt('hudSunExpTxt', '☀️ Sole: ' + rawSun + '%');
      setTxt('hudWindHumTxt', '💨 ' + Math.round(ctx.env.windSpeedKmh) + ' km/h • 💧 ' + Math.round(ctx.env.humidity) + '%');
    }

    // Dedica / Nutri
    var availMin = availableMinutes();
    var rem = Math.max(0, (Number(g.gardenAccessUntil) || 0) - Date.now());
    var tStr = timeStr(rem);
    setTxt('gardenZenMinutesAvail', fmtMin(availMin) + ' min');
    setTxt('gardenValuteMin', fmtMin(availMin) + ' min');
    setTxt('gardenValuteTal', f2(talismans()));
    setTxt('gardenValuteEnergy', f2(energy / 100) + ' / ' + f2(ENERGY_MAX / 100));
    setTxt('gardenValuteKw', f2(currentKw()) + ' kW');
    setTxt('gardenValuteDrops', String(Math.round(Number(g.warehouse.water) || 0)));
    setTxt('gardenAccessPill', noEnergy ? '🔌 Spento' : (hasMinutes ? '⏳ ' + tStr : '🔒 In attesa'));
    setTxt('gardenAccessTimer', noEnergy ? '🔌 Energia 0' : (hasMinutes ? '⏳ Attivo: ' + tStr : '🔒 Dedica 10 min'));
    var dedBtn = $('btnDedicatePlant');
    if (dedBtn) {
      dedBtn.disabled = !hasSeed || noEnergy || hasMinutes || availMin < DEDICA_MIN;
      setTxt('btnDedicatePlant', hasMinutes ? '⏳ IN CORSO (' + tStr + ')' : '⏳ DEDICA 10 MINUTI');
    }
    var whW = Math.round(Number(g.warehouse.water) || 0), whF = Math.round(Number(g.warehouse.fert) || 0);
    setTxt('gardenWhWaterBadge', 'Gocce: ' + whW);
    setTxt('gardenWhFertBadge', 'Magazzino: ' + whF + '%');
    setTxt('gardenWaterDisplay', gocceTxt(whW));
    setTxt('gardenFertDisplay', whF + '%');
    var wb = $('btnWaterPlant'); if (wb) wb.disabled = !gardenOpen || noEnergy;
    var fb = $('btnFertilizePlant');
    if (fb) { fb.disabled = !gardenOpen || fLvl >= 100 || noEnergy; setTxt('fertBtnLabel', fLvl >= 100 ? '✓ CONCIME MAX' : '🌾 CONCIMA'); }

    // Booster
    var now = Date.now(), p = g.plant.potions || {}, activeCount = 0;
    var boostHtml = BOOSTS.map(function (b) {
      var end = Number(p[b.endKey]) || 0, r = Math.max(0, end - now), on = r > 0 && energy > 0;
      if (on) activeCount++;
      var timeTxt = r > 0 ? (Math.floor(r / 3600000) > 0 ? Math.floor(r / 3600000) + 'h ' + pad2(Math.floor((r % 3600000) / 60000)) + 'm' : Math.floor(r / 60000) + 'm ' + pad2(Math.floor((r % 60000) / 1000)) + 's') : 'Inattivo';
      return '<div class="gg-pcard' + (on ? ' on' : '') + '" title="' + b.info + '"><div class="gg-pcard-top"><span>' + b.ico + '</span><span class="gg-pstock">' + (energy > 0 ? (on ? 'ON' : '0') : 'OFF') + '</span></div><div class="gg-pnm" style="color:' + b.color + ';">' + b.name + '</div><div class="gg-ptm">' + timeTxt + '</div></div>';
    }).join('');
    setHtml('ggBoostShelf', boostHtml);
    setTxt('ggBoostTag', activeCount + ' attivi');

    // Sandbox sync
    syncSandboxUi(ctx);

    // Scena
    var sc = SC();
    if (sc && sc.drawGarden) {
      var mood = {
        isDead: !hasSeed || Boolean(g.sandbox.plantSad) || (hasSeed && rawWater <= 0),
        isDying: Boolean(statusObj.isDying), isCold: Boolean(statusObj.isCold) || g.sandbox.plantCold,
        isFreezing: Boolean(statusObj.isFreezing) || g.sandbox.plantCold, isWarm: Boolean(statusObj.isWarm),
        isFire: Boolean(statusObj.isFire) || g.sandbox.plantHot, isHot: Boolean(statusObj.isHot) || g.sandbox.plantHot,
        isThriving: Boolean(statusObj.isThriving)
      };
      var uvOn = energy > 0 && ((p.tvEnd || 0) > now), gramoOn = energy > 0 && ((p.walkEnd || 0) > now), fanOn = (energy > 0 && ((p.sunEnd || 0) > now)) || g.sandbox.windOverride === 'fan';
      sc.drawGarden('gardenSceneSvg', stage, atmo, uvOn, mood, gramoOn, darkModeState, null, simH, false, Number(g.plant.shutterLevel) || 0, Number(g.plant.windowLevel) || 0, fanOn, gardenOpen, null);
    }
    if (sc && sc.drawWindStreaks) {
      var wType = ctx.env.windType || (ctx.env.windSpeedKmh >= 12 ? 'strong' : 'normal');
      var windActive = !indoorDark && (ctx.env.windSpeedKmh >= 12 || ctx.env.windType === 'fan' || ctx.env.windType === 'medium' || ctx.env.windType === 'strong' || g.sandbox.windAuto);
      sc.drawWindStreaks('gardenWindSvg', windActive, wType === 'none' ? 'normal' : wType);
      setSceneClass(box, 'wind-on', windActive);
    }
  }

  function syncSandboxUi(ctx) {
    var wOv = g.sandbox.windOverride;
    setTxt('ggTestPlantHot', g.sandbox.plantHot ? '🥵 Pianta Calda: ON' : '🥵 Pianta Calda: OFF');
    setTxt('ggTestPlantCold', g.sandbox.plantCold ? '🥶 Pianta Fredda: ON' : '🥶 Pianta Fredda: OFF');
    setTxt('ggTestPlantSad', g.sandbox.plantSad ? '🥀 Triste: ON' : '🥀 Triste: OFF');
    var hot = $('ggTestPlantHot'); if (hot) hot.classList.toggle('active', !!g.sandbox.plantHot);
    var cold = $('ggTestPlantCold'); if (cold) cold.classList.toggle('active', !!g.sandbox.plantCold);
    var sad = $('ggTestPlantSad'); if (sad) sad.classList.toggle('active', !!g.sandbox.plantSad);
    setTxt('ggSbWin', '🪟 Finestra: ' + ctx.controls.windowOpenPct + '%');
    setTxt('ggSbShut', '🎚️ Serranda: ' + ctx.controls.shutterOpenPct + '%');
    var seq = [100, 75, 50, 25, 0];
    ['ggTestStage0', 'ggTestStage1', 'ggTestStage2', 'ggTestStage3', 'ggTestStage4'].forEach(function (id, i) { var b = $(id); if (b) b.classList.toggle('active', stageIdx() === i - 1); });
    var fan = $('ggTestWindFan'); if (fan) fan.classList.toggle('active', wOv === 'fan');
    var med = $('ggTestWindMedium'); if (med) med.classList.toggle('active', wOv === 'medium');
    var strong = $('ggTestWindStrong'); if (strong) strong.classList.toggle('active', wOv === 'strong');
    var tog = $('ggTestWindToggle'); if (tog) { tog.classList.toggle('active', wOv === false); setTxt('ggTestWindToggle', wOv === false ? '💨 Vento: OFF' : '💨 Vento: AUTO'); }
    var tm = g.sandbox.timeMode || 'auto';
    setTxt('ggTestTimeAuto', tm === 'auto' ? '🔄 Meteo & Ora Live ✓' : '🔄 Meteo & Ora Live');
    var autoB = $('ggTestTimeAuto'); if (autoB) autoB.classList.toggle('active', tm === 'auto');
    // Elettrodomestici
    var apBtns = document.querySelectorAll('[data-gg^="sb-appliance:"]');
    Array.prototype.forEach.call(apBtns, function (b) {
      var id = (b.getAttribute('data-gg') || '').slice(13);
      b.classList.toggle('active', applianceActive(id));
    });
  }

  /* ---------------- Stanze ---------------- */
  function roomTemplate(room) {
    if (room === 'vivaio') {
      return '' +
        '<div class="gg-wrap" id="ggRoomWrap">' +
          '<div class="gg-pillbar"><span class="gg-tag green" id="vivaioStockPill">🪵 Acqua: 0% • Concime: 0%</span><span class="gg-tag" id="ggVivTal">🌀 0,00</span></div>' +
          '<div class="gg-sub-line">Il Sacco di Concime si compra con i Talismani. Le gocce d\'acqua arrivano dal Cibo (2 per pasto).</div>' +
          '<div class="gg-scene mid"><svg class="gg-scene-svg" id="vivaioSceneSvg" viewBox="0 0 360 340" preserveAspectRatio="xMidYMid slice"></svg></div>' +
          '<section class="card gg-card">' +
            '<div class="gg-ctit"><span>🛒 Acquisto Rapido Scorte</span></div>' +
            '<div class="gg-neon-grid">' +
              '<button type="button" class="gg-neon yellow" id="btnVivaioBuyWater" data-gg="viv-water"><strong>💧 GOCCE D\'ACQUA</strong><small>dal Cibo: 2 gocce a pasto</small></button>' +
              '<button type="button" class="gg-neon green" id="btnVivaioBuyFert" data-gg="viv-fert"><strong>🌾 SACCO CONCIME</strong><small>+' + FERT_ADD + '% • ' + FERT_COST + ' 🌀</small></button>' +
            '</div>' +
            '<div class="gg-row-btns"><button type="button" class="gg-small" data-gg="go:magazzino">🪵 Vai al Magazzino</button><button type="button" class="gg-small" data-gg="go:garden">🌱 Vai al Garden</button></div>' +
          '</section>' +
          '<section class="card gg-card" id="vivaioTalismanShopCard">' +
            '<div class="gg-ctit"><span>🌀 Negozio Talismani • Baule & Accessori</span><span class="gg-tag" id="ggVivChestPill">🪵 Nessun Baule</span></div>' +
            '<div class="gg-sub" style="text-align:left;margin:0 0 10px;">Acquista prima il <strong>Baule</strong> per custodire gli oggetti permanenti e consumabili nel tuo Garden!</div>' +
            '<div id="ggVivChestBox" style="margin-bottom:10px;"></div>' +
            '<div class="gg-sb-title">🛡️ Accessori Permanenti</div>' +
            '<div class="gg-shop-grid" id="ggVivPermGrid"></div>' +
            '<div class="gg-sb-title">🔋 Dispositivi Consumabili</div>' +
            '<div class="gg-shop-grid" id="ggVivTempGrid"></div>' +
          '</section>' +
        '</div>';
    }
    if (room === 'magazzino') {
      return '' +
        '<div class="gg-wrap" id="ggRoomWrap">' +
          '<div class="gg-pillbar"><span class="gg-tag cyan" id="ggMagPill">Scorte pronte</span></div>' +
          '<div class="gg-sub-line">Gocce d\'acqua da Cibo e sacchi di concime sugli scaffali.</div>' +
          '<div class="gg-scene mid"><svg class="gg-scene-svg" id="magazzinoSceneSvg" viewBox="0 0 360 340" preserveAspectRatio="xMidYMid slice"></svg></div>' +
          '<section class="card gg-card">' +
            '<div class="gg-ctit"><span>📦 Inventario Magazzino</span></div>' +
            '<div class="gg-grid2">' +
              '<div class="gg-box"><div class="gg-lbl">💧 Gocce d\'Acqua</div><div class="gg-val cyan" id="ggMagWaterVal">0 gocce</div><div class="gg-sub" id="ggMagWaterSub">da Cibo</div></div>' +
              '<div class="gg-box"><div class="gg-lbl">🌾 Sacchi Concime</div><div class="gg-val green" id="ggMagFertVal">0%</div><div class="gg-sub" id="ggMagFertSub">0 sacchi</div></div>' +
            '</div>' +
            '<div class="gg-row-btns"><button type="button" class="gg-small" data-gg="go:vivaio">🏪 Compra al Vivaio</button><button type="button" class="gg-small" data-gg="go:garden">🌱 Usa nel Garden</button></div>' +
          '</section>' +
        '</div>';
    }
    if (room === 'balance') {
      return '' +
        '<div class="gg-wrap" id="ggRoomWrap">' +
          '<div class="gg-pillbar"><span class="gg-tag cyan" id="ggBalTitlePill">🏠 Balance Room</span><span class="gg-tag green" id="ggBalKwhPill">⚡ 0,00 kW</span></div>' +
          '<div class="gg-scene tall"><svg class="gg-scene-svg" id="balanceSceneSvg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet"></svg></div>' +
          '<section class="card gg-card">' +
            '<div class="gg-ctit"><span>🔋 Batteria & Potenza</span><span class="gg-tag" id="ggBalPlantPill">Vaso Vuoto</span></div>' +
            '<div class="gg-grid2">' +
              '<div class="gg-box"><div class="gg-lbl">Batteria</div><div class="gg-val green" id="ggBalKwh">0,00 / 3,00</div><div class="gg-sub">da Sport (100 min = 1 batteria)</div></div>' +
              '<div class="gg-box"><div class="gg-lbl">Potenza</div><div class="gg-val gold" id="ggBalKw">0,00 kW</div><div class="gg-sub">da Sonno (max 3,00 kW)</div></div>' +
            '</div>' +
            '<div class="gg-box" style="margin-top:8px;"><div class="gg-lbl">Piantina</div><div class="gg-val" id="ggBalPlant">Vaso Vuoto</div><div class="gg-sub" id="ggBalPlantSub">Compra un seme nel Garden</div></div>' +
            '<div class="gg-row-btns"><button type="button" class="gg-small" data-gg="go:garden">🌱 Vai al Garden</button></div>' +
          '</section>' +
        '</div>';
    }
    if (room === 'osservatorio') {
      return '' +
        '<div class="gg-wrap" id="ggRoomWrap">' +
          '<div class="gg-pillbar"><span class="gg-tag gold" id="ggObsBadge">Tappa 0 / 6</span><span class="gg-tag" id="ggObsStreakPill">Serie attiva: 0 gg</span></div>' +
          '<div class="gg-sub-line">Tocca "Sigilla" per ogni giornata rispettata: 6 piazzole fino a 1 Anno.</div>' +
          '<div class="gg-scene tall"><svg class="gg-scene-svg" id="dailySceneSvg" viewBox="0 0 360 425" preserveAspectRatio="xMidYMid slice"></svg></div>' +
          '<section class="card gg-card">' +
            '<div class="gg-ctit"><span>✨ Sentiero & Sigillo</span><span class="gg-tag" id="ggObsToday">Da sigillare</span></div>' +
            '<div class="gg-trail-top"><span>🔭 Osservatorio dell\'Alba</span><span id="ggObsTotal">0 / 365 gg</span></div>' +
            '<div class="gg-progline"><div id="ggObsFill"></div></div>' +
            '<div class="gg-obs-stages" id="ggObsStages"></div>' +
            '<div class="gg-sub" id="ggObsHint" style="margin:8px 0 10px;">Piazzole: 7g • 14g • 1 Mese • 3 Mesi • 6 Mesi • 1 Anno.</div>' +
            '<button type="button" class="gg-btn green" id="ggObsBtn" data-gg="obs-seal">🔭 Sigilla la Giornata di Oggi</button>' +
          '</section>' +
          '<section class="card gg-card"><div class="gg-ctit"><span>🎯 Piano Attivo</span></div><div id="ggObsPlan"></div></section>' +
        '</div>';
    }
    if (room === 'sfida') {
      return '' +
        '<div class="gg-wrap" id="ggRoomWrap">' +
          '<div class="gg-pillbar"><span class="gg-tag cyan" id="ggChalPill">Castello 0–100%</span><span class="gg-tag" id="ggChalTimePill">Non Avviata</span></div>' +
          '<div class="gg-scene tall"><svg class="gg-scene-svg" id="mountainSceneSvg" viewBox="0 0 360 350" preserveAspectRatio="xMidYMid slice"></svg></div>' +
          '<section class="card gg-card">' +
            '<div class="gg-trail-top"><span id="ggChalPos">🚩 Posizione • Tappa 0 di 6</span><span id="ggChalMeter">0m</span></div>' +
            '<div class="gg-progline"><div id="ggChalFill"></div></div>' +
            '<div class="gg-camps" id="ggChalCamps"></div>' +
          '</section>' +
          '<section class="card gg-card">' +
            '<div class="gg-ctit"><span>⏱️ Cronometro Sfida 360 Giorni</span><span class="gg-tag" id="ggChalStatus">Non Avviata</span></div>' +
            '<div class="gg-timer" id="ggChalTimer">00g 00h 00m 00s</div>' +
            '<button type="button" class="gg-btn green" id="ggChalStart" data-gg="sfida-start">🚀 INIZIA LA SFIDA 360 GIORNI</button>' +
            '<button type="button" class="gg-btn danger" id="ggChalFail" data-gg="sfida-fail" hidden>🚬 HO CEDUTO</button>' +
            '<div class="gg-clover"><div class="gg-trail-top"><span>🍀 Carte Quadrifoglio (Salva-Sfida)</span><span id="ggChalCloverTxt">0 / 5 Sbloccate</span></div><div class="gg-clover-row" id="ggChalClovers"></div></div>' +
          '</section>' +
          '<section class="card gg-card"><div class="gg-ctit"><span>🏰 Bunker</span><span class="gg-tag" id="ggBunkerDays">0 gg</span></div><div class="gg-sub" style="text-align:left;">Minuti Zen disponibili: <b id="ggChalSess">0</b> • Potenza (Sonno): <b id="ggChalKwh">0,00</b> kW</div></section>' +
        '</div>';
    }
    if (room === 'faro') {
      return '' +
        '<div class="gg-wrap" id="ggRoomWrap">' +
          '<div class="gg-pillbar"><span class="gg-tag cyan" id="ggFaroPill">0,0%</span><span class="gg-tag" id="ggFaroStageTxt">Tappa 0 di 5</span></div>' +
          '<div class="gg-sub-line">Salute Globale da Sonno, Sport/Zen (minuti) e Habit di oggi.</div>' +
          '<div class="gg-scene tall"><svg class="gg-scene-svg" id="lighthouseSceneSvg" viewBox="0 0 360 425" preserveAspectRatio="xMidYMid slice"></svg></div>' +
          '<section class="card gg-card">' +
            '<div class="gg-trail-top"><span>🛡️ Salute Globale • Tappa <b id="ggFaroTxt">0</b> di 5</span><span id="ggFaroPct">0,0%</span></div>' +
            '<div class="gg-progline"><div id="ggFaroFill"></div></div>' +
            '<div id="ggFaroStages"></div>' +
          '</section>' +
        '</div>';
    }
    return '<div class="gg-wrap" id="ggRoomWrap"><div class="gg-sub-line">Sezione non disponibile.</div></div>';
  }

  function renderRoom(room) {
    var host = $('roomView');
    if (!host) return;
    host.innerHTML = roomTemplate(room);
    updateRoom(room);
  }

  function updateVisible() {
    try { syncKwh(); } catch (e) {}
    if (current.area === 'garden' && !current.room) updateGarden();
    else if (current.room) updateRoom(current.room);
  }
  function updateRoom(room) {
    if (room === 'vivaio') updateVivaio();
    else if (room === 'magazzino') updateMagazzino();
    else if (room === 'balance') updateBalance();
    else if (room === 'osservatorio') updateOsservatorio();
    else if (room === 'sfida') updateSfida();
    else if (room === 'faro') updateFaro();
  }

  function updateVivaio() {
    if (!$('ggRoomWrap')) return;
    var whW = Math.round(Number(g.warehouse.water) || 0), whF = Math.round(Number(g.warehouse.fert) || 0);
    setTxt('vivaioStockPill', '💧 ' + gocceTxt(whW) + ' • 🌾 Concime: ' + whF + '%');
    setTxt('ggVivTal', '🌀 ' + f2(talismans()));
    var sc = SC();
    if (sc && sc.drawVivaio) sc.drawVivaio('vivaioSceneSvg', 'da Cibo', FERT_COST + ' 🌀', whW, whF);
    // Negozio Talismani
    var sh = shop(), tier = Number(sh.chestTier) || 0, maxCap = chestCap(tier);
    var used = sh.permItems.length + Object.keys(sh.tempItems).filter(function (k) { return Number(sh.tempItems[k]) > 0; }).length;
    setTxt('ggVivChestPill', tier === 0 ? '🪵 Nessun Baule' : '🧰 Baule Lv.' + tier + ' (' + used + '/' + (maxCap >= 99 ? '∞' : maxCap) + ')');
    var next = TAL_CHEST.find(function (x) { return x.tier === tier + 1; });
    setHtml('ggVivChestBox', next
      ? '<button type="button" class="gg-btn" data-gg="viv-chest" style="width:100%;">' + next.ico + ' ' + (tier === 0 ? 'Acquista ' : 'Potenzia a ') + next.name + ' (' + (next.cap >= 99 ? 'tutti gli oggetti' : 'max ' + next.cap + ' oggetti') + ') • 🌀 ' + next.cost + '</button>'
      : '<div class="gg-sub" style="color:var(--green);text-align:left;margin:0;">👑 Baule Grande attivo: puoi custodire tutti gli oggetti!</div>');
    setHtml('ggVivPermGrid', TAL_PERM.map(function (it) {
      var owned = sh.permItems.indexOf(it.id) !== -1, needChest = tier === 0, full = !owned && used >= maxCap;
      var lbl = owned ? '✅ Nel Garden' : (needChest ? '🔒 Devi acquistare il baule' : (full ? '🔒 Potenzia il baule' : '🌀 ' + it.cost + ' Tal'));
      return '<button type="button" class="gg-shop-btn' + (owned ? ' active' : '') + '" data-gg="viv-perm:' + it.id + '"' + ((owned || needChest || full) ? ' disabled' : '') + '><strong>' + it.ico + ' ' + it.name + '</strong><small>' + it.desc + '</small><small class="cost">' + lbl + '</small></button>';
    }).join(''));
    setHtml('ggVivTempGrid', TAL_TEMP.map(function (it) {
      var chg = Number(sh.tempItems[it.id]) || 0, needChest = tier === 0, full = chg <= 0 && used >= maxCap;
      var lbl = needChest ? '🔒 Devi acquistare il baule' : (full ? '🔒 Potenzia il baule' : '🌀 ' + it.cost + ' Tal (+' + it.charges + ' usi)');
      return '<button type="button" class="gg-shop-btn' + (chg > 0 ? ' active' : '') + '" data-gg="viv-temp:' + it.id + '"' + ((needChest || full) ? ' disabled' : '') + '><strong>' + it.ico + ' ' + it.name + (chg > 0 ? ' x' + chg : '') + '</strong><small>' + it.desc + '</small><small class="cost">' + lbl + '</small></button>';
    }).join(''));
  }
  function updateMagazzino() {
    if (!$('ggRoomWrap')) return;
    var whW = Math.round(Number(g.warehouse.water) || 0), whF = Math.round(Number(g.warehouse.fert) || 0);
    setTxt('ggMagPill', '💧 ' + gocceTxt(whW) + ' • 🌾 ' + whF + '%');
    setTxt('ggMagWaterVal', gocceTxt(whW)); setTxt('ggMagWaterSub', 'da Cibo • ' + DROP_USE + ' gocce per innaffiata');
    setTxt('ggMagFertVal', whF + '%'); setTxt('ggMagFertSub', Math.ceil(whF / 35) + ' sacchi pronti');
    var sc = SC(); if (sc && sc.drawMagazzino) sc.drawMagazzino('magazzinoSceneSvg', whW, whF);
  }
  function updateBalance() {
    if (!$('ggRoomWrap')) return;
    var ctx = liveContext(), prev = preview();
    var kw = currentKw();
    setTxt('ggBalKwhPill', '⚡ ' + f2(kw) + ' kW');
    setTxt('ggBalKwh', f2(energyUnits() / 100) + ' / ' + f2(ENERGY_MAX / 100)); setTxt('ggBalKw', f2(kw) + ' kW');
    var stage = stageIdx();
    var lbl = !g.plant.seedPurchased ? 'Vaso Vuoto' : (prev && prev.status ? prev.status.label : '🌿 Stabile');
    setTxt('ggBalPlantPill', lbl); setTxt('ggBalPlant', lbl);
    setTxt('ggBalPlantSub', g.plant.seedPurchased ? ('Giorno ' + (Number(g.plant.cycleDay) || 1) + ' / 210 • Temp ' + Math.round(Number(g.plant.internalTempC) || 20) + '°C') : 'Compra un seme nel Garden');
    var sc = SC();
    if (sc && sc.drawBalanceRoom) {
      var now = new Date();
      try { var _sd = localStorage.getItem('m5_sim_day'); if (_sd && /^\d{4}-\d{2}-\d{2}$/.test(_sd)) { var _pp = _sd.split('-'); now = new Date(Number(_pp[0]), Number(_pp[1]) - 1, Number(_pp[2])); } } catch (e) {}
      sc.drawBalanceRoom('balanceSceneSvg', {
        isDay: ctx.atmo.indexOf('night') < 0, atmoMode: ctx.atmo, habits: [{ stoneCount: 4 }], skills: [],
        calInfo: { monthAbbr: ['GEN', 'FEB', 'MAR', 'APR', 'MAG', 'GIU', 'LUG', 'AGO', 'SET', 'OTT', 'NOV', 'DIC'][now.getMonth()], dayNum: String(now.getDate()), weekday: ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'][now.getDay()] },
        pouchOpen: false, lightsOn: !isIndoorDark(), simHour: simHour()
      });
    }
  }
  function computeStreak(sealed) {
    var set = {}, count = 0;
    (sealed || []).forEach(function (k) { set[k] = true; });
    var d = new Date(), key = dkey(d);
    if (!set[key]) { d.setDate(d.getDate() - 1); key = dkey(d); if (!set[key]) return 0; }
    while (set[key]) { count++; d.setDate(d.getDate() - 1); key = dkey(d); }
    return count;
  }
  function updateOsservatorio() {
    if (!$('ggRoomWrap')) return;
    var sealed = g.obs.sealed || [], dk = dkey(), total = sealed.length, isToday = sealed.indexOf(dk) !== -1;
    var streak = computeStreak(sealed);
    var stage = 0; OBS_TH.forEach(function (req, i) { if (total >= req) stage = i + 1; });
    setTxt('ggObsBadge', 'Tappa ' + stage + ' / 6');
    setTxt('ggObsStreakPill', 'Serie attiva: ' + streak + ' gg');
    setTxt('ggObsTotal', total + ' / 365 gg');
    setTxt('ggObsToday', isToday ? '✓ Sigillata' : 'Da sigillare');
    var fill = $('ggObsFill'); if (fill) fill.style.width = Math.min(100, total / 365 * 100).toFixed(2) + '%';
    setHtml('ggObsStages', OBS_TH.map(function (req, i) {
      var ok = total >= req;
      return '<div class="gg-obs-stage' + (ok ? ' done' : '') + '"><span>' + OBS_LABELS[i] + '</span><strong>' + Math.min(total, req) + '/' + req + '</strong></div>';
    }).join(''));
    setTxt('ggObsHint', OBS_STAGE_DESC[stage] || OBS_STAGE_DESC[0]);
    var btn = $('ggObsBtn'); if (btn) { btn.disabled = isToday; setTxt('ggObsBtn', isToday ? '✅ Osservazione di Oggi Sigillata!' : '🔭 Sigilla la Giornata di Oggi (+15 🌀)'); }
    var st = (api() && api().getStats) ? api().getStats() : {};
    setHtml('ggObsPlan',
      '<div class="gg-row"><span>💪 Sport / Zen (minuti)</span><strong>' + (Number(st.sportMin) || 0) + ' + ' + (Number(st.zenMin) || 0) + ' min</strong></div>' +
      '<div class="gg-row"><span>😴 Sonno medio</span><strong>' + (st.sleepCount ? Math.round((Number(st.sleepAvgMin) || 0) / 60 * 10) / 10 + ' h' : 'Nessuna notte') + '</strong></div>' +
      '<div class="gg-row"><span>🌀 Talismani</span><strong>' + f2(talismans()) + '</strong></div>' +
      '<div class="gg-row"><span>🌱 Piantina</span><strong>' + (g.plant.seedPurchased ? (preview() && preview().status ? preview().status.label : '🌿 Stabile') : 'Vaso Vuoto') + '</strong></div>');
    var sc = SC();
    if (sc && sc.drawDailySanctuary) sc.drawDailySanctuary('dailySceneSvg', total, isToday, null, [], null);
  }
  function elapsedChallengeMs() {
    if (g.challenge.failed || !(Number(g.challenge.startTs) > 0)) return 0;
    return Math.max(0, Date.now() - g.challenge.startTs);
  }
  function updateSfida() {
    if (!$('ggRoomWrap')) return;
    var el = elapsedChallengeMs(), hrs = el / 3600000;
    var reached = 0; CAMPS.forEach(function (c) { if (hrs >= c.h) reached++; });
    var camp = CAMPS[Math.min(5, reached > 0 ? reached - 1 : 0)];
    setTxt('ggChalPos', '🚩 Posizione • Tappa ' + reached + ' di 6');
    setTxt('ggChalMeter', reached > 0 ? camp.meter : '0m');
    var fill = $('ggChalFill'); if (fill) fill.style.width = (reached / 6 * 100).toFixed(1) + '%';
    setTxt('ggChalPill', 'Castello ' + (reached / 6 * 100).toFixed(0) + '%');
    setHtml('ggChalCamps', CAMPS.map(function (c, i) {
      var ok = hrs >= c.h;
      return '<div class="gg-camp' + (ok ? ' done' : '') + '"><span>' + c.n + '</span><strong>' + (ok ? '✓' : c.medShort) + '</strong></div>';
    }).join(''));
    var started = !g.challenge.failed && (Number(g.challenge.startTs) > 0);
    setTxt('ggChalStatus', g.challenge.failed ? 'Interrotta' : (started ? 'In corso' : 'Non Avviata'));
    setTxt('ggChalTimePill', g.challenge.failed ? '🚬 Ceduto' : (started ? 'In corso' : 'Non Avviata'));
    var s = Math.floor(el / 1000), gg = Math.floor(s / 86400), hh = Math.floor((s % 86400) / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    setTxt('ggChalTimer', pad2(gg) + 'g ' + pad2(hh) + 'h ' + pad2(mm) + 'm ' + pad2(ss) + 's');
    var startBtn = $('ggChalStart'); if (startBtn) startBtn.hidden = started;
    var failBtn = $('ggChalFail'); if (failBtn) failBtn.hidden = !started;
    var days = el / 86400000;
    var clover = Math.min(5, Math.floor(days / 7));
    setTxt('ggChalCloverTxt', clover + ' / 5 Sbloccate');
    setHtml('ggChalClovers', [0, 1, 2, 3, 4].map(function (i) { return '<div class="gg-clv' + (i < clover ? ' on' : '') + '">' + (i < clover ? '🍀' : '🔒') + '</div>'; }).join(''));
    setTxt('ggBunkerDays', Math.floor(days) + ' gg');
    setTxt('ggChalSess', availableMinutes() + ' min');
    setTxt('ggChalKwh', f2(currentKw()));
    var sc = SC(); if (sc && sc.drawMountain) sc.drawMountain('mountainSceneSvg', reached, null);
  }
  function globalHealthPct() {
    var st = (api() && api().getStats) ? api().getStats() : {};
    var sleepPct = st.sleepCount ? clamp((Number(st.sleepAvgMin) || 0) / 480 * 100, 0, 100) : 0;
    var actPct = clamp(((Number(st.sportMin) || 0) + (Number(st.zenMin) || 0)) / 300 * 100, 0, 100);
    var habitPct = clamp(Number(st.habitTodayPct) || 0, 0, 100);
    return Math.round((sleepPct * 0.4 + actPct * 0.3 + habitPct * 0.3) * 10) / 10;
  }
  function updateFaro() {
    if (!$('ggRoomWrap')) return;
    var pct = globalHealthPct(), pctStr = f1(pct) + '%';
    setTxt('ggFaroPill', pctStr); setTxt('ggFaroPct', pctStr);
    var reached = 0;
    LIGHTHOUSE_STAGES.forEach(function (s) { if (pct >= s.req) reached++; });
    setTxt('ggFaroTxt', String(reached)); setTxt('ggFaroStageTxt', 'Tappa ' + reached + ' di 5');
    var fill = $('ggFaroFill'); if (fill) fill.style.width = Math.min(100, pct) + '%';
    setHtml('ggFaroStages', LIGHTHOUSE_STAGES.map(function (s, i) {
      var ok = pct >= s.req, claimed = g.faroClaimed.indexOf(s.id) !== -1;
      return '<div class="gg-camp' + (ok ? ' done' : '') + '"><span>' + s.title + ' • target ' + s.req + '%<br><small>' + s.desc + '</small></span>' +
        (claimed ? '<strong style="color:var(--green);">✓ Riscattato</strong>' : (ok ? '<button type="button" class="gg-small" data-gg="faro-claim:' + i + '">Riscatta +' + s.bonus + ' 🌀</button>' : '<strong>🔒</strong>')) + '</div>';
    }).join(''));
    var sc = SC(); if (sc && sc.drawLighthouse) sc.drawLighthouse('lighthouseSceneSvg', pct, reached, null, 0);
  }

  /* ---------------- Render principale ---------------- */
  function render(area, room) {
    current = { area: area || 'hub', room: room || null };
    if (current.area === 'hub' && !current.room) return; // Hub main: nessuna vista Garden visibile
    syncKwh();
    tickPlant();
    if (current.area === 'garden' && !current.room) {
      var host = $('gardenView');
      if (host) { host.innerHTML = gardenTemplate(); updateGarden(); }
    } else if (current.room) {
      renderRoom(current.room);
    }
  }
  window.GainGarden = { render: render, refresh: function () { updateVisible(); } };

  /* ---------------- Eventi ---------------- */
  window.vivaioBuyWater = function () { handleAction('viv-water'); };
  window.vivaioBuyFert = function () { handleAction('viv-fert'); };
  window.openGardenSoilInfo = function () { toast('🌱 ' + (preview() && preview().status ? preview().status.label : 'Vaso Vuoto')); };

  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-gg]') : null;
    if (!btn || btn.disabled) return;
    handleAction(btn.getAttribute('data-gg'));
  });

  /* ---------------- Tick ---------------- */
  setInterval(function () {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (!current || (current.area === 'hub' && !current.room)) return;
    syncKwh();
    tickPlant();
    updateVisible();
    var now = Date.now();
    if (now - lastSave > 4000) { save(); lastSave = now; }
  }, 1000);
})();
