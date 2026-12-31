window.GardenEngine = (function () {
  "use strict";

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r2 = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

  const STRESS_EMOJIS = ["🤬", "😡", "😩", "😞", "😐", "🙂", "😊", "😁", "😀"];

  const DEFAULT_CONFIG = {
    configVersion: 6,
    tempIndicatorSensitivity: 1.65,
    windowBaseExchangePerHour: 1.65,
    windExchangeMultiplier: 0.08,
    shutterSolarFactor: 1.0,
    solarHeatingGainC: 11.0,
    directSunPlantHeatC: 10.5,
    closedWindowGreenhouseC: 5.0,
    nightDraftCoolingC: 2.8,
    windPushFanC: 3.5,
    windPushMediumC: 7.0,
    windPushStrongC: 12.0,
    nightWindBoostEnabled: false,
    nightWindBoostMult: 1.25,
    windDampensSunEnabled: false,
    windSunDampenFactor: 0.78,
    thunderPushDayC: -3.0,
    thunderPushNightC: -4.0,
    snowPushDayC: -5.75,
    snowPushNightC: -6.75,
    snowfallPushDayC: -8.25,
    snowfallPushNightC: -9.25,
    shutterTempPushC: 0.0,
    windowTempPushC: 0.0,
    indoorThermalRate: 2.20,
    solarExposureSmoothRate: 6.0,
    baseWaterDrainPerHour: 1.15,
    tempWaterSensitivity: 0.06,
    sunWaterEffect: 0.85,
    airflowEvapFactor: 0.45,
    humidityWaterDamping: 0.55,
    overwaterDrainMult: 2.0,
    fertActiveWaterMult: 1.35,
    baseFertDrainPerHour: 0.625,
    fanCoolingC: 3.25,
    fanWindEvapPerHour: 0.15,
    dewShadeCoolingC: 2.0,
    dewLensHeatingC: 2.25,
    dewWaterGainPerHour: 0.45,
    integratoriActivationWater: 6.0,
    integratoriWaterPerHour: 0.9,
    integratoriFertReduction: 0.55,
    freqStabilizeRate: 0.40,
    freqTargetWater: 65.0,
    freqTargetFert: 60.0,
    freqTargetSun: 50.0,
    uvSunTarget: 55.0,
    uvBurnTempC: 5.0,
    gramoYieldBonus: 0.15,
    // 5 Fasce termiche: Gelo (<10), Freddo (10-15.9), Ottimale (16-24.9), Caldo (25-30), Fuoco (>30)
    freezeThresholdC: 10.0,
    coldThresholdC: 16.0,
    warmThresholdC: 25.0,
    heatThresholdC: 30.0,
    optimalTempC: 20.0,
    // Regole Luce / Buio
    lowLightThreshold: 15.0,
    maxDarkHoursBeforeStress: 16.0,
    minLightHoursNeeded: 4.0,
    tempMinC: -25.0,
    tempMaxC: 50.0,
    energyMax: 300.0
  };

  const DEFAULT_COMBO_PROFILES = {
    // Giorno (Day)
    "0_0_day":     { shutterTempPushC: -1.0, windowTempPushC: -1.0, windPushFanC: 0.5, windPushMediumC: 1.0, windPushStrongC: 2.0 },
    "0_25_day":    { shutterTempPushC: -0.5, windowTempPushC: -0.5, windPushFanC: 0.5, windPushMediumC: 1.5, windPushStrongC: 2.5 },
    "0_50_day":    { shutterTempPushC:  0.0, windowTempPushC:  0.0, windPushFanC: 1.0, windPushMediumC: 2.0, windPushStrongC: 3.0 },
    "0_75_day":    { shutterTempPushC:  1.0, windowTempPushC:  0.5, windPushFanC: 1.0, windPushMediumC: 2.0, windPushStrongC: 3.5 },
    "0_100_day":   { shutterTempPushC:  2.0, windowTempPushC:  1.0, windPushFanC: 1.0, windPushMediumC: 2.5, windPushStrongC: 4.0 },
    "25_0_day":    { shutterTempPushC: -2.0, windowTempPushC: -1.5, windPushFanC: 1.0, windPushMediumC: 2.5, windPushStrongC: 4.5 },
    "25_25_day":   { shutterTempPushC: -1.0, windowTempPushC: -1.0, windPushFanC: 1.0, windPushMediumC: 2.5, windPushStrongC: 4.5 },
    "25_50_day":   { shutterTempPushC:  0.0, windowTempPushC:  0.0, windPushFanC: 1.5, windPushMediumC: 3.0, windPushStrongC: 5.0 },
    "25_75_day":   { shutterTempPushC:  1.5, windowTempPushC:  1.0, windPushFanC: 1.5, windPushMediumC: 3.5, windPushStrongC: 5.5 },
    "25_100_day":  { shutterTempPushC:  3.0, windowTempPushC:  2.0, windPushFanC: 1.5, windPushMediumC: 3.5, windPushStrongC: 6.0 },
    "50_0_day":    { shutterTempPushC: -4.0, windowTempPushC: -3.5, windPushFanC: 1.5, windPushMediumC: 3.5, windPushStrongC: 6.0 },
    "50_25_day":   { shutterTempPushC: -2.5, windowTempPushC: -2.0, windPushFanC: 1.5, windPushMediumC: 4.0, windPushStrongC: 6.5 },
    "50_50_day":   { shutterTempPushC:  0.0, windowTempPushC:  0.0, windPushFanC: 2.0, windPushMediumC: 4.5, windPushStrongC: 7.5 },
    "50_75_day":   { shutterTempPushC:  2.5, windowTempPushC:  2.0, windPushFanC: 2.0, windPushMediumC: 4.5, windPushStrongC: 8.0 },
    "50_100_day":  { shutterTempPushC:  4.5, windowTempPushC:  3.5, windPushFanC: 2.5, windPushMediumC: 5.0, windPushStrongC: 8.5 },
    "75_0_day":    { shutterTempPushC: -6.0, windowTempPushC: -5.0, windPushFanC: 2.0, windPushMediumC: 4.5, windPushStrongC: 8.0 },
    "75_25_day":   { shutterTempPushC: -4.0, windowTempPushC: -3.5, windPushFanC: 2.0, windPushMediumC: 5.0, windPushStrongC: 8.5 },
    "75_50_day":   { shutterTempPushC:  0.0, windowTempPushC:  1.0, windPushFanC: 2.5, windPushMediumC: 5.0, windPushStrongC: 9.0 },
    "75_75_day":   { shutterTempPushC:  4.0, windowTempPushC:  3.0, windPushFanC: 2.5, windPushMediumC: 5.5, windPushStrongC: 9.5 },
    "75_100_day":  { shutterTempPushC:  6.0, windowTempPushC:  5.0, windPushFanC: 3.0, windPushMediumC: 6.0, windPushStrongC: 10.0 },
    "100_0_day":   { shutterTempPushC: -7.0, windowTempPushC: -6.0, windPushFanC: 2.5, windPushMediumC: 5.5, windPushStrongC: 9.5 },
    "100_25_day":  { shutterTempPushC: -5.0, windowTempPushC: -4.0, windPushFanC: 2.5, windPushMediumC: 5.5, windPushStrongC: 10.0 },
    "100_50_day":  { shutterTempPushC:  0.0, windowTempPushC:  1.0, windPushFanC: 3.0, windPushMediumC: 6.0, windPushStrongC: 10.5 },
    "100_75_day":  { shutterTempPushC:  5.0, windowTempPushC:  4.0, windPushFanC: 3.0, windPushMediumC: 6.5, windPushStrongC: 11.0 },
    "100_100_day": { shutterTempPushC:  7.5, windowTempPushC:  6.5, windPushFanC: 3.5, windPushMediumC: 7.0, windPushStrongC: 12.0 },
    // Sera (Night)
    "0_0_night":     { shutterTempPushC: -1.0, windowTempPushC: -1.0, windPushFanC: 0.5, windPushMediumC: 1.0, windPushStrongC: 2.0 },
    "0_25_night":    { shutterTempPushC: -1.0, windowTempPushC: -0.5, windPushFanC: 0.5, windPushMediumC: 1.5, windPushStrongC: 2.5 },
    "0_50_night":    { shutterTempPushC: -0.5, windowTempPushC: -0.5, windPushFanC: 1.0, windPushMediumC: 2.0, windPushStrongC: 3.0 },
    "0_75_night":    { shutterTempPushC:  0.0, windowTempPushC: -0.5, windPushFanC: 1.0, windPushMediumC: 2.0, windPushStrongC: 3.5 },
    "0_100_night":   { shutterTempPushC:  0.5, windowTempPushC: -0.5, windPushFanC: 1.0, windPushMediumC: 2.5, windPushStrongC: 4.0 },
    "25_0_night":    { shutterTempPushC: -2.5, windowTempPushC: -2.0, windPushFanC: 1.0, windPushMediumC: 2.5, windPushStrongC: 4.5 },
    "25_25_night":   { shutterTempPushC: -2.0, windowTempPushC: -2.0, windPushFanC: 1.0, windPushMediumC: 2.5, windPushStrongC: 4.5 },
    "25_50_night":   { shutterTempPushC: -1.5, windowTempPushC: -1.5, windPushFanC: 1.5, windPushMediumC: 3.0, windPushStrongC: 5.0 },
    "25_75_night":   { shutterTempPushC: -1.0, windowTempPushC: -1.0, windPushFanC: 1.5, windPushMediumC: 3.5, windPushStrongC: 5.5 },
    "25_100_night":  { shutterTempPushC: -0.5, windowTempPushC: -1.0, windPushFanC: 1.5, windPushMediumC: 3.5, windPushStrongC: 6.0 },
    "50_0_night":    { shutterTempPushC: -5.0, windowTempPushC: -4.5, windPushFanC: 1.5, windPushMediumC: 3.5, windPushStrongC: 6.0 },
    "50_25_night":   { shutterTempPushC: -4.0, windowTempPushC: -4.0, windPushFanC: 1.5, windPushMediumC: 4.0, windPushStrongC: 6.5 },
    "50_50_night":   { shutterTempPushC: -3.0, windowTempPushC: -3.0, windPushFanC: 2.0, windPushMediumC: 4.5, windPushStrongC: 7.5 },
    "50_75_night":   { shutterTempPushC: -2.0, windowTempPushC: -2.5, windPushFanC: 2.0, windPushMediumC: 4.5, windPushStrongC: 8.0 },
    "50_100_night":  { shutterTempPushC: -1.5, windowTempPushC: -2.0, windPushFanC: 2.5, windPushMediumC: 5.0, windPushStrongC: 8.5 },
    "75_0_night":    { shutterTempPushC: -7.5, windowTempPushC: -6.5, windPushFanC: 2.0, windPushMediumC: 4.5, windPushStrongC: 8.0 },
    "75_25_night":   { shutterTempPushC: -6.5, windowTempPushC: -6.0, windPushFanC: 2.0, windPushMediumC: 5.0, windPushStrongC: 8.5 },
    "75_50_night":   { shutterTempPushC: -5.5, windowTempPushC: -5.5, windPushFanC: 2.5, windPushMediumC: 5.0, windPushStrongC: 9.0 },
    "75_75_night":   { shutterTempPushC: -4.5, windowTempPushC: -5.0, windPushFanC: 2.5, windPushMediumC: 5.5, windPushStrongC: 9.5 },
    "75_100_night":  { shutterTempPushC: -4.0, windowTempPushC: -4.5, windPushFanC: 3.0, windPushMediumC: 6.0, windPushStrongC: 10.0 },
    "100_0_night":   { shutterTempPushC: -8.5, windowTempPushC: -7.5, windPushFanC: 2.5, windPushMediumC: 5.5, windPushStrongC: 9.5 },
    "100_25_night":  { shutterTempPushC: -8.0, windowTempPushC: -7.0, windPushFanC: 2.5, windPushMediumC: 5.5, windPushStrongC: 10.0 },
    "100_50_night":  { shutterTempPushC: -7.5, windowTempPushC: -7.0, windPushFanC: 3.0, windPushMediumC: 6.0, windPushStrongC: 10.5 },
    "100_75_night":  { shutterTempPushC: -7.0, windowTempPushC: -6.5, windPushFanC: 3.0, windPushMediumC: 6.5, windPushStrongC: 11.0 },
    "100_100_night": { shutterTempPushC: -4.5, windowTempPushC: -4.5, windPushFanC: 3.5, windPushMediumC: 7.0, windPushStrongC: 12.0 }
  };

  function getDefaultComboProfile(winPct, shutPct, isNight) {
    const w = snapOpenPct5(winPct);
    const s = snapOpenPct5(shutPct);
    const key = `${w}_${s}_${isNight ? "night" : "day"}`;
    const prof = DEFAULT_COMBO_PROFILES[key];
    return prof ? Object.assign({}, prof) : { shutterTempPushC: 0.0, windowTempPushC: 0.0 };
  }

  function cloneConfig(custom) {
    if (!custom) return Object.assign({}, DEFAULT_CONFIG);
    const merged = Object.assign({}, DEFAULT_CONFIG, custom);
    if (Number(custom.configVersion || 0) < DEFAULT_CONFIG.configVersion) {
      merged.freezeThresholdC = DEFAULT_CONFIG.freezeThresholdC;
      merged.coldThresholdC = DEFAULT_CONFIG.coldThresholdC;
      merged.warmThresholdC = DEFAULT_CONFIG.warmThresholdC;
      merged.heatThresholdC = DEFAULT_CONFIG.heatThresholdC;
      merged.optimalTempC = DEFAULT_CONFIG.optimalTempC;
      merged.lowLightThreshold = DEFAULT_CONFIG.lowLightThreshold;
      merged.maxDarkHoursBeforeStress = DEFAULT_CONFIG.maxDarkHoursBeforeStress;
      merged.minLightHoursNeeded = DEFAULT_CONFIG.minLightHoursNeeded;
      merged.configVersion = DEFAULT_CONFIG.configVersion;
    }
    return merged;
  }

  function levelToOpenPct(level) {
    return clamp(Math.round((1 - (Number(level) || 0)) * 100), 0, 100);
  }

  function openPctToLevel(openPct) {
    return clamp(1 - (Number(openPct) || 0) / 100, 0, 1);
  }

  function snapOpenPct5(pct) {
    const steps = [0, 25, 50, 75, 100];
    const v = clamp(Number(pct) || 0, 0, 100);
    return steps.reduce((best, cur) => Math.abs(cur - v) < Math.abs(best - v) ? cur : best, 0);
  }

  function computeAmbientSolar(env) {
    const h = ((Number(env.hour ?? 12) % 24) + 24) % 24;
    const isDay = !env.isNight && h >= 6 && h < 20;
    if (!isDay) return { isDay: false, ambientSolar: 0 };

    let rawSolar = env.solarIntensity;
    if (rawSolar === null || rawSolar === undefined || Number.isNaN(Number(rawSolar))) {
      rawSolar = Math.sin(((h - 6) / 14) * Math.PI) * 95;
      if (env.weather === "rain") rawSolar *= 0.45;
      else if (env.weather === "thunder") rawSolar *= 0.25;
      else if (env.weather === "snow") rawSolar *= 0.35;
      else if (env.weather === "snowfall") rawSolar *= 0.20;
    }
    const cloud = clamp(Number(env.cloudCover ?? 0), 0, 100);
    const cloudFactor = 1 - (cloud / 100) * 0.78;
    return { isDay: true, ambientSolar: clamp(Number(rawSolar) * cloudFactor, 0, 100) };
  }

  function resolveWindTierAndCool(env, cfg) {
    const explicit = env.windType;
    const kmh = Math.max(0, Number(env.windSpeedKmh ?? 0));
    if (explicit === "none" || (explicit !== "fan" && explicit !== "medium" && explicit !== "strong" && kmh < 1)) {
      return { tier: "none", coolC: 0 };
    }
    if (explicit === "strong" || (!explicit && kmh >= 28)) {
      return { tier: "strong", coolC: Math.max(0, Number(cfg.windPushStrongC ?? 12.0)) };
    }
    if (explicit === "medium" || (!explicit && kmh >= 12)) {
      return { tier: "medium", coolC: Math.max(0, Number(cfg.windPushMediumC ?? 7.0)) };
    }
    return { tier: "fan", coolC: Math.max(0, Number(cfg.windPushFanC ?? 3.5)) };
  }

  function stepSingleSlice(s, env, controls, boosts, dt, cfg) {
    const { isDay, ambientSolar } = computeAmbientSolar(env);
    const shutterOpenPct = clamp(Number(controls.shutterOpenPct ?? 50), 0, 100);
    const windowOpenPct = clamp(Number(controls.windowOpenPct ?? 0), 0, 100);
    const extTempC = clamp(Number(env.externalTempC ?? 20), -30, 55);
    const windSpeedKmh = Math.max(0, Number(env.windSpeedKmh ?? 0));
    const humidity = clamp(Number(env.humidity ?? 50), 5, 100);

    const energyBefore = clamp(Number(s.energyLevel ?? 0), 0, cfg.energyMax);
    const powered = energyBefore > 0.0001;

    const elisirOn = Boolean(boosts.elisir);
    const integratoriOn = Boolean(boosts.integratori);
    const gramoOn = powered && Boolean(boosts.gramo);
    const fanOn = powered && Boolean(boosts.fan);
    const dewOn = Boolean(boosts.dew);
    const radioOn = powered && Boolean(boosts.radio);
    const uvOn = powered && Boolean(boosts.uv);

    // 1. Esposizione solare in base alla serranda + meteo/orario
    const shutterRatio = shutterOpenPct / 100;
    const shutterPass = shutterRatio <= 0 ? 0.02 : clamp(shutterRatio * cfg.shutterSolarFactor, 0.02, 1.0);
    let targetSun = clamp(ambientSolar * shutterPass, 0, 100);
    const uvBurn = uvOn && isDay && shutterOpenPct >= 75 && ambientSolar > 55;
    if (uvOn) {
      targetSun = uvBurn ? Math.min(100, targetSun + 18) : Math.max(targetSun, cfg.uvSunTarget);
    }
    const alphaSun = dt <= 0 ? 0 : (1 - Math.exp(-cfg.solarExposureSmoothRate * dt));
    s.sunLevel = clamp((Number(s.sunLevel ?? 50)) + (targetSun - (Number(s.sunLevel ?? 50))) * alphaSun, 0, 100);
    const effectiveSun = dt <= 0 ? (0.4 * Number(s.sunLevel ?? 50) + 0.6 * targetSun) : s.sunLevel;

    // 2. Ricambio d'aria in base alla finestra e vento
    const windowRatio = windowOpenPct / 100;
    const airExchangeRate = windowRatio <= 0
      ? 0.04
      : windowRatio * cfg.windowBaseExchangePerHour * (1 + windSpeedKmh * cfg.windExchangeMultiplier);

    const effIndoorRate = cfg.indoorThermalRate * (1 - 0.78 * windowRatio);

    // 3. Temperatura ambiente + spinte regolabili + microclima
    const windInfo = resolveWindTierAndCool(env, cfg);
    const hasWind = windInfo.tier !== "none";
    const sunWindDampen = (cfg.windDampensSunEnabled && isDay && hasWind)
      ? clamp(Number(cfg.windSunDampenFactor ?? 0.78) * (windInfo.tier === "strong" ? 0.90 : (windInfo.tier === "fan" ? 1.08 : 1.0)), 0.45, 0.96)
      : 1.0;

    const solarHeatDelta = (effectiveSun / 100) * cfg.solarHeatingGainC * sunWindDampen;
    const greenhouseBonus = (windowRatio <= 0.25 && effectiveSun >= 45) ? cfg.closedWindowGreenhouseC * sunWindDampen : 0;
    const directSunPlantHeat = isDay ? (effectiveSun / 100) * (cfg.directSunPlantHeatC ?? 10.5) * sunWindDampen : 0;

    const isCoolWeatherOrNight = !isDay || env.weather === "rain" || env.weather === "thunder" || env.weather === "snow" || env.weather === "snowfall";
    const naturalDraftCool = (isCoolWeatherOrNight && windowRatio >= 0.25)
      ? windowRatio * (cfg.nightDraftCoolingC ?? 2.8)
      : 0;

    let windowWindCool = hasWind ? windInfo.coolC : 0;
    if (hasWind && !isDay && cfg.nightWindBoostEnabled) {
      windowWindCool *= Math.max(1.0, Number(cfg.nightWindBoostMult ?? 1.25));
    }

    let baseWeatherPush = 0;
    if (env.weather === "thunder") baseWeatherPush = isDay ? Number(cfg.thunderPushDayC ?? -3.0) : Number(cfg.thunderPushNightC ?? -4.0);
    else if (env.weather === "snow") baseWeatherPush = isDay ? Number(cfg.snowPushDayC ?? -5.75) : Number(cfg.snowPushNightC ?? -6.75);
    else if (env.weather === "snowfall") baseWeatherPush = isDay ? Number(cfg.snowfallPushDayC ?? -8.25) : Number(cfg.snowfallPushNightC ?? -9.25);

    const weatherExposureMod = (windowOpenPct === 0 && shutterOpenPct === 0) ? 0.55 : (windowOpenPct <= 50 ? 0.80 : 1.0);
    const weatherTempDeltaC = baseWeatherPush * weatherExposureMod;

    const shutterCustomPush = Number(cfg.shutterTempPushC ?? 0);
    const windowCustomPush = Number(cfg.windowTempPushC ?? 0);

    let microclimateOffsetC = directSunPlantHeat - naturalDraftCool - windowWindCool + weatherTempDeltaC + shutterCustomPush + windowCustomPush;
    const isDirectSun = isDay && ambientSolar >= 45 && shutterOpenPct >= 50;

    if (fanOn) microclimateOffsetC -= cfg.fanCoolingC;
    if (dewOn) {
      if (isDirectSun) microclimateOffsetC += cfg.dewLensHeatingC * Math.max(0.5, effectiveSun / 100);
      else microclimateOffsetC -= cfg.dewShadeCoolingC;
    }
    if (uvBurn) microclimateOffsetC += cfg.uvBurnTempC;

    const ambientBaseTarget = 20.0 + solarHeatDelta + greenhouseBonus;
    const kTotal = effIndoorRate + airExchangeRate;
    const roomBaseEq = (effIndoorRate * ambientBaseTarget + airExchangeRate * extTempC) / kTotal;
    const tempEq = clamp(
      radioOn
        ? ((roomBaseEq + microclimateOffsetC) * 0.45 + cfg.optimalTempC * 0.55)
        : (roomBaseEq + microclimateOffsetC),
      cfg.tempMinC,
      cfg.tempMaxC
    );

    if (dt > 0) {
      const rate = kTotal + (radioOn ? cfg.freqStabilizeRate : 0);
      s.internalTempC = (Number(s.internalTempC ?? 20)) + (tempEq - Number(s.internalTempC ?? 20)) * (1 - Math.exp(-rate * dt));
      s.internalTempC = clamp(s.internalTempC, cfg.tempMinC, cfg.tempMaxC);
    }

    // 4. Ore consecutive di buio vs ore di luce
    const lowLightThr = Number(cfg.lowLightThreshold ?? 15.0);
    const maxDarkH = Math.max(1, Number(cfg.maxDarkHoursBeforeStress ?? 16.0));
    const minLightH = Math.max(0.5, Number(cfg.minLightHoursNeeded ?? 4.0));
    if (dt > 0) {
      if (effectiveSun < lowLightThr) {
        s.darkHours = clamp((Number(s.darkHours) || 0) + dt, 0, 240);
        s.lightHours = Math.max(0, (Number(s.lightHours) || 0) - dt * 0.25);
      } else if (effectiveSun >= 20) {
        s.lightHours = clamp((Number(s.lightHours) || 0) + dt, 0, 24);
        const recRate = maxDarkH / minLightH;
        s.darkHours = Math.max(0, (Number(s.darkHours) || 0) - dt * recRate);
      }
    }

    // 5. Consumo d'acqua
    const tempFactor = s.internalTempC >= 20
      ? 1 + (s.internalTempC - 20) * cfg.tempWaterSensitivity
      : Math.max(0.30, 1 - (20 - s.internalTempC) * 0.035);
    const sunFactor = 1 + (effectiveSun / 100) * cfg.sunWaterEffect;
    const indoorAirflow = airExchangeRate + (fanOn ? cfg.fanWindEvapPerHour : 0);
    const windEvapFactor = 1 + indoorAirflow * cfg.airflowEvapFactor * 0.35;
    const humidityFactor = clamp(1 + ((50 - humidity) / 100) * cfg.humidityWaterDamping, 0.65, 1.40);
    const soilMult = clamp(Number(s.soilMult ?? 1.0), 0.5, 2.0);
    const overwaterMult = s.waterLevel > 100 ? cfg.overwaterDrainMult : 1.0;
    const fertWaterMult = (s.fertLevel > 0 && s.fertRecentlyApplied) ? cfg.fertActiveWaterMult : 1.0;

    const waterDrainPerHour = elisirOn
      ? 0
      : cfg.baseWaterDrainPerHour * tempFactor * sunFactor * windEvapFactor * humidityFactor * soilMult * overwaterMult * fertWaterMult;
    const waterGainPerHour = (integratoriOn ? cfg.integratoriWaterPerHour : 0) + (dewOn ? cfg.dewWaterGainPerHour : 0);

    if (dt > 0) {
      s.waterLevel = clamp(s.waterLevel - waterDrainPerHour * dt + waterGainPerHour * dt, 0, 150);
      if (radioOn) {
        s.waterLevel = clamp(s.waterLevel + (cfg.freqTargetWater - s.waterLevel) * (1 - Math.exp(-cfg.freqStabilizeRate * dt)), 0, 150);
      }
    }

    // 6. Concime & Energia
    const stageIdx = clamp(Number(s.stageIdx ?? 1), 0, 3);
    const stageFactor = 0.85 + stageIdx * 0.12;
    const fertMult = integratoriOn ? (1 - cfg.integratoriFertReduction) : 1.0;
    const fertDrainPerHour = s.fertLevel > 0 ? cfg.baseFertDrainPerHour * stageFactor * fertMult : 0;

    if (dt > 0) {
      s.fertLevel = clamp(s.fertLevel - fertDrainPerHour * dt, 0, 100);
      if (radioOn) {
        s.fertLevel = clamp(s.fertLevel + (cfg.freqTargetFert - s.fertLevel) * (1 - Math.exp(-cfg.freqStabilizeRate * dt)), 0, 100);
        s.sunLevel = clamp(s.sunLevel + (cfg.freqTargetSun - s.sunLevel) * (1 - Math.exp(-cfg.freqStabilizeRate * dt)), 0, 100);
      }
    }

    const electricCount = (gramoOn ? 1 : 0) + (fanOn ? 1 : 0) + (radioOn ? 1 : 0) + (uvOn ? 1 : 0);
    const energyDrainPerHour = powered ? Math.min(3, 1 + electricCount) : 0;
    if (dt > 0) {
      s.energyLevel = Math.max(0, energyBefore - energyDrainPerHour * dt);
    }

    // 7. Esposizioni e Stress nelle 5 fasce + buio prolungato
    const isFreezing = s.internalTempC < Number(cfg.freezeThresholdC ?? 10.0);
    const isCold = !isFreezing && s.internalTempC < Number(cfg.coldThresholdC ?? 16.0);
    const isFire = s.internalTempC > Number(cfg.heatThresholdC ?? 30.0);
    const isWarm = !isFire && s.internalTempC >= Number(cfg.warmThresholdC ?? 25.0);
    const isLowLightStress = (s.darkHours || 0) >= maxDarkH;
    const isBadWater = s.waterLevel < 15 || s.waterLevel > 115;
    const isScorched = s.sunLevel > 94 && s.internalTempC >= Number(cfg.warmThresholdC ?? 25.0);

    if (dt > 0) {
      s.windExposure = ((windowOpenPct >= 25 && windInfo.tier !== "none" && (isCold || isFreezing)) || (fanOn && (isCold || isFreezing)))
        ? clamp((s.windExposure || 0) + dt * 24, 0, 100)
        : clamp((s.windExposure || 0) - dt * 16, 0, 100);
      s.heatExposure = isFire
        ? clamp((s.heatExposure || 0) + dt * 24, 0, 100)
        : clamp((s.heatExposure || 0) - dt * 18, 0, 100);

      let stressRate = 0;
      if (isFreezing || isFire) stressRate += 10.0;
      else if (isCold || isWarm) stressRate += 4.5;
      if (isLowLightStress) stressRate += 7.5;
      if (isBadWater) stressRate += 9.0;
      if (isScorched) stressRate += 5.0;

      if (stressRate > 0) {
        s.stressLevel = clamp((s.stressLevel || 0) + dt * stressRate * (radioOn ? 0.5 : 1), 0, 100);
      } else {
        s.stressLevel = clamp((s.stressLevel || 0) - dt * 12, 0, 100);
      }
    }

    return {
      isDay, ambientSolar, targetSun, airExchangeRate, tempEq,
      waterDrainPerHour, waterGainPerHour, netWaterPerHour: waterGainPerHour - waterDrainPerHour,
      fertDrainPerHour, energyDrainPerHour, electricCount, isDirectSun, uvBurn, naturalDraftCool,
      windTier: windInfo.tier, windowWindCool, weatherTempDeltaC, shutterCustomPush, windowCustomPush,
      isLowLightStress,
      activeBoostNames: [
        elisirOn && "Elisir", integratoriOn && "Integratori", gramoOn && "Grammofono",
        fanOn && "Ventilatore", dewOn && "Rugiada", radioOn && "Frequenze", uvOn && "Fito-UV"
      ].filter(Boolean)
    };
  }

  function evaluatePlantStatus(s, cfg) {
    const isDead = s.waterLevel <= 0;
    const freezeThr = Number(cfg.freezeThresholdC ?? 10.0);
    const coldThr = Number(cfg.coldThresholdC ?? 16.0);
    const warmThr = Number(cfg.warmThresholdC ?? 25.0);
    const heatThr = Number(cfg.heatThresholdC ?? 30.0);
    const maxDark = Number(cfg.maxDarkHoursBeforeStress ?? 16.0);

    const isFreezing = !isDead && s.internalTempC < freezeThr;
    const isCold = !isDead && !isFreezing && s.internalTempC < coldThr;
    const isFire = !isDead && s.internalTempC > heatThr;
    const isWarm = !isDead && !isFire && s.internalTempC >= warmThr;
    const isHot = isFire || isWarm;
    const isLowLight = !isDead && Number(s.darkHours || 0) >= maxDark;
    const isLowWater = !isDead && s.waterLevel < 15;
    const isOverWater = !isDead && s.waterLevel > 115;
    const isDying = !isDead && (isLowLight || isLowWater || isOverWater || (s.stressLevel || 0) >= 65 || s.internalTempC > 37 || s.internalTempC < 0);
    const isThriving = !isDead && !isDying && !isCold && !isFreezing && !isHot && s.waterLevel >= 35 && s.waterLevel <= 100 && s.internalTempC >= coldThr && s.internalTempC < warmThr;

    let label = "🌿 Stabile";
    if (isDead) label = "🥀 Secca (Acqua 0%)";
    else if (isFreezing) label = "🧊 Gelo (<10°C)";
    else if (isFire) label = "🔥 Fuoco (>30°C)";
    else if (isLowLight) label = "🌑 Sofferente: Poca luce!";
    else if (isLowWater) label = "💧 Sofferente: Poca acqua!";
    else if (isOverWater) label = "🌊 Sofferente: Troppa acqua!";
    else if (isDying) label = isWarm ? "🥵 Sofferente: Troppo caldo!" : (isCold ? "🥶 Sofferente: Troppo freddo!" : "🍂 Sofferente: Stress!");
    else if (isCold) label = "🥶 Freddo (11–15°C)";
    else if (isWarm) label = "🥵 Caldo (25–30°C)";
    else if (isThriving) label = "🌿 Rigogliosa";

    return {
      isDead, isFreezing, isCold, isWarm, isFire, isHot,
      isLowLight, isLowWater, isOverWater, isDying, isThriving, label
    };
  }

  function getPlantStressEmoji(plantState, statusObj, customCfg) {
    const cfg = cloneConfig(customCfg);
    const s = plantState || {};
    const st = statusObj || evaluatePlantStatus(s, cfg);
    if (st.isDead) return { emoji: "🤬", idx: 0, discomfort: 100 };

    const tempC = Number(s.internalTempC ?? 20);
    const water = Number(s.waterLevel ?? 60);
    const fert = Number(s.fertLevel ?? 0);
    const darkH = Number(s.darkHours ?? 0);
    let discomfort = clamp(Number(s.stressLevel ?? 0), 0, 100);

    if (st.isFreezing || st.isFire) {
      const extreme = (tempC < 2 || tempC > 35) ? 92 : 78;
      discomfort = Math.max(discomfort, extreme);
    } else if (st.isLowLight || st.isLowWater || st.isOverWater) {
      discomfort = Math.max(discomfort, 68);
    } else if (st.isCold || st.isWarm) {
      discomfort = Math.max(discomfort, 44);
    } else if (water < 35) {
      discomfort = Math.max(discomfort, 28);
    }

    let idx;
    if (discomfort >= 90) idx = 0;       // 🤬
    else if (discomfort >= 75) idx = 1;  // 😡
    else if (discomfort >= 58) idx = 2;  // 😩
    else if (discomfort >= 42) idx = 3;  // 😞
    else if (discomfort >= 26) idx = 4;  // 😐
    else if (discomfort >= 12) idx = 5;  // 🙂
    else {
      const isPeakTemp = tempC >= 18 && tempC <= 23.5;
      if (discomfort <= 2 && isPeakTemp && water >= 55 && water <= 95 && fert >= 40 && darkH < 2) {
        idx = 8; // 😀
      } else if (discomfort <= 5 && st.isThriving && water >= 45 && fert >= 20 && darkH < 6) {
        idx = 7; // 😁
      } else {
        idx = 6; // 😊
      }
    }
    return { emoji: STRESS_EMOJIS[idx], idx, discomfort: r2(discomfort) };
  }

  function stepGardenSimulation(plantState, env, controls, boosts, elapsedHours, customCfg) {
    const cfg = cloneConfig(customCfg);
    const s = {
      waterLevel: Number(plantState.waterLevel ?? 60),
      fertLevel: Number(plantState.fertLevel ?? 60),
      sunLevel: Number(plantState.sunLevel ?? 50),
      energyLevel: Number(plantState.energyLevel ?? 100),
      internalTempC: Number(plantState.internalTempC ?? 20),
      darkHours: Number(plantState.darkHours ?? 0),
      lightHours: Number(plantState.lightHours ?? 0),
      windExposure: Number(plantState.windExposure ?? 0),
      heatExposure: Number(plantState.heatExposure ?? 0),
      stressLevel: Number(plantState.stressLevel ?? 0),
      stageIdx: Number(plantState.stageIdx ?? 1),
      soilMult: Number(plantState.soilMult ?? 1.0),
      fertRecentlyApplied: Boolean(plantState.fertRecentlyApplied)
    };

    const totalH = Math.max(0, Number(elapsedHours) || 0);
    let lastMetrics;
    if (totalH <= 0) {
      lastMetrics = stepSingleSlice(s, env, controls, boosts, 0, cfg);
    } else {
      const steps = Math.max(1, Math.min(480, Math.ceil(totalH / 0.25)));
      const subDt = totalH / steps;
      for (let i = 0; i < steps; i++) {
        const elapsedSoFar = i * subDt;
        const activeBoostsNow = {
          elisir: boosts.elisir && (!boosts.remH || (boosts.remH.elisir ?? totalH) > elapsedSoFar),
          integratori: boosts.integratori && (!boosts.remH || (boosts.remH.integratori ?? totalH) > elapsedSoFar),
          gramo: boosts.gramo && (!boosts.remH || (boosts.remH.gramo ?? totalH) > elapsedSoFar),
          fan: boosts.fan && (!boosts.remH || (boosts.remH.fan ?? totalH) > elapsedSoFar),
          dew: boosts.dew && (!boosts.remH || (boosts.remH.dew ?? totalH) > elapsedSoFar),
          radio: boosts.radio && (!boosts.remH || (boosts.remH.radio ?? totalH) > elapsedSoFar),
          uv: boosts.uv && (!boosts.remH || (boosts.remH.uv ?? totalH) > elapsedSoFar)
        };
        lastMetrics = stepSingleSlice(s, env, controls, activeBoostsNow, subDt, cfg);
      }
    }

    const status = evaluatePlantStatus(s, cfg);
    const stressFace = getPlantStressEmoji(s, status, cfg);
    const reasons = [];
    if (status.isFire) reasons.push(`Zona Fuoco (> ${cfg.heatThresholdC}°C)`);
    else if (status.isWarm) reasons.push(`Zona Caldo (${cfg.warmThresholdC}–${cfg.heatThresholdC}°C)`);
    else if (status.isFreezing) reasons.push(`Zona Gelo (< ${cfg.freezeThresholdC}°C)`);
    else if (status.isCold) reasons.push(`Zona Freddo (11–15°C)`);

    if (status.isLowLight) reasons.push(`Poca luce: ${r2(s.darkHours)}h / ${cfg.maxDarkHoursBeforeStress}h max buio`);
    if (lastMetrics.ambientSolar >= 50 && (controls.shutterOpenPct ?? 50) >= 75) reasons.push("Sole forte con serranda aperta (+calore)");
    if ((controls.shutterOpenPct ?? 50) <= 25 && lastMetrics.ambientSolar >= 50) reasons.push("Serranda bassa/chiusa scherma il sole");
    if (lastMetrics.naturalDraftCool > 0.5) reasons.push(`Aria notturna/pioggia (-${r2(lastMetrics.naturalDraftCool)}°C)`);
    if (lastMetrics.windowWindCool > 0.5) reasons.push(`Vento ${lastMetrics.windTier} (-${r2(lastMetrics.windowWindCool)}°C)`);
    if (Math.abs(lastMetrics.shutterCustomPush) >= 0.3) reasons.push(`Spinta serranda (${lastMetrics.shutterCustomPush > 0 ? "+" : ""}${r2(lastMetrics.shutterCustomPush)}°C)`);
    if (Math.abs(lastMetrics.windowCustomPush) >= 0.3) reasons.push(`Spinta finestra (${lastMetrics.windowCustomPush > 0 ? "+" : ""}${r2(lastMetrics.windowCustomPush)}°C)`);
    if (boosts.elisir) reasons.push("Elisir blocca il normale consumo d'acqua");
    if (boosts.integratori) reasons.push("Integratori aggiunge +0,9%/h acqua e riduce del 55% il concime");
    if (boosts.fan && s.energyLevel > 0) reasons.push(`Ventilatore raffredda il microclima (-${cfg.fanCoolingC}°C)`);
    if (boosts.dew) reasons.push(lastMetrics.isDirectSun ? "Rugiada al sole diretto fa effetto lente (+calore)" : "Rugiada in ombra/sera raffresca (-7°C)");
    if (boosts.radio && s.energyLevel > 0) reasons.push("Frequenze stabilizzano acqua, concime e temperatura");
    if (boosts.gramo && s.energyLevel > 0) reasons.push("Grammofono aumenta la resa finale in Z̸ (+10%)");
    if (s.energyLevel <= 0 && (boosts.fan || boosts.radio || boosts.gramo || boosts.uv)) reasons.push("Energia esaurita: dispositivi elettrici spenti");

    return {
      state: {
        waterLevel: r2(s.waterLevel),
        fertLevel: r2(s.fertLevel),
        sunLevel: r2(s.sunLevel),
        energyLevel: r2(s.energyLevel),
        internalTempC: r2(s.internalTempC),
        darkHours: r2(s.darkHours),
        lightHours: r2(s.lightHours),
        windExposure: r2(s.windExposure),
        heatExposure: r2(s.heatExposure),
        stressLevel: r2(s.stressLevel),
        stageIdx: s.stageIdx,
        soilMult: s.soilMult,
        fertRecentlyApplied: s.fertRecentlyApplied
      },
      metrics: lastMetrics,
      status,
      stressFace,
      reasons
    };
  }

  function runMandatoryScenarios(customCfg) {
    const baseState = { waterLevel: 60, fertLevel: 60, sunLevel: 50, energyLevel: 100, internalTempC: 20, darkHours: 0, lightHours: 0, stressLevel: 0, stageIdx: 1, soilMult: 1.0 };
    const noBoosts = { elisir: false, integratori: false, gramo: false, fan: false, dew: false, radio: false, uv: false };
    const cases = [
      { id: 1, name: "Finestra 100%, serranda 100%, sole giorno (Caldo/Fuoco)", h: 3, state: baseState, env: { externalTempC: 24, windSpeedKmh: 5, solarIntensity: 90, cloudCover: 0, humidity: 45, hour: 13 }, ctrl: { windowOpenPct: 100, shutterOpenPct: 100 }, b: noBoosts },
      { id: 2, name: "Finestra 100%, serranda 100%, notte/pioggia 11°C (Gelo)", h: 3, state: baseState, env: { externalTempC: 11, windSpeedKmh: 5, solarIntensity: 0, cloudCover: 80, humidity: 89, hour: 1, isNight: true, weather: "rain" }, ctrl: { windowOpenPct: 100, shutterOpenPct: 100 }, b: noBoosts },
      { id: 3, name: "Finestra 100%, vento forte, aria gelida", h: 3, state: baseState, env: { externalTempC: -10, windSpeedKmh: 40, solarIntensity: 20, cloudCover: 60, humidity: 60, hour: 14 }, ctrl: { windowOpenPct: 100, shutterOpenPct: 50 }, b: noBoosts },
      { id: 4, name: "Finestra 100%, vento forte, aria calda", h: 3, state: baseState, env: { externalTempC: 36, windSpeedKmh: 40, solarIntensity: 80, cloudCover: 10, humidity: 35, hour: 14 }, ctrl: { windowOpenPct: 100, shutterOpenPct: 75 }, b: noBoosts },
      { id: 5, name: "Finestra chiusa, serranda chiusa, notte (Riparo ideale)", h: 3, state: baseState, env: { externalTempC: 11, windSpeedKmh: 15, solarIntensity: 0, cloudCover: 0, humidity: 65, hour: 2, isNight: true }, ctrl: { windowOpenPct: 0, shutterOpenPct: 0 }, b: noBoosts },
      { id: 6, name: "Sole intenso, finestra 25%, serranda 100%", h: 3, state: baseState, env: { externalTempC: 24, windSpeedKmh: 8, solarIntensity: 100, cloudCover: 0, humidity: 40, hour: 13 }, ctrl: { windowOpenPct: 25, shutterOpenPct: 100 }, b: noBoosts },
      { id: 7, name: "Ventilatore con finestra chiusa (20°C)", h: 3, state: baseState, env: { externalTempC: 20, windSpeedKmh: 0, solarIntensity: 30, cloudCover: 50, humidity: 50, hour: 15 }, ctrl: { windowOpenPct: 0, shutterOpenPct: 25 }, b: { ...noBoosts, fan: true } },
      { id: 8, name: "Ventilatore + Rugiada in ombra/sera (Gelo)", h: 3, state: baseState, env: { externalTempC: 18, windSpeedKmh: 10, solarIntensity: 0, cloudCover: 40, humidity: 55, hour: 21, isNight: true }, ctrl: { windowOpenPct: 50, shutterOpenPct: 25 }, b: { ...noBoosts, fan: true, dew: true } },
      { id: 9, name: "Rugiada con sole diretto", h: 3, state: baseState, env: { externalTempC: 22, windSpeedKmh: 5, solarIntensity: 90, cloudCover: 0, humidity: 45, hour: 13 }, ctrl: { windowOpenPct: 0, shutterOpenPct: 100 }, b: { ...noBoosts, dew: true } },
      { id: 10, name: "Rugiada in ombra e di sera", h: 3, state: baseState, env: { externalTempC: 17, windSpeedKmh: 5, solarIntensity: 0, cloudCover: 0, humidity: 60, hour: 21, isNight: true }, ctrl: { windowOpenPct: 25, shutterOpenPct: 0 }, b: { ...noBoosts, dew: true } },
      { id: 11, name: "Elisir + Integratori (+6% attivazione)", h: 6, state: { ...baseState, waterLevel: 66 }, env: { externalTempC: 22, windSpeedKmh: 5, solarIntensity: 50, cloudCover: 20, humidity: 50, hour: 13 }, ctrl: { windowOpenPct: 25, shutterOpenPct: 50 }, b: { ...noBoosts, elisir: true, integratori: true } },
      { id: 12, name: "Frequenze con acqua e concime bassi", h: 6, state: { ...baseState, waterLevel: 15, fertLevel: 15 }, env: { externalTempC: 20, windSpeedKmh: 5, solarIntensity: 50, cloudCover: 20, humidity: 50, hour: 13 }, ctrl: { windowOpenPct: 25, shutterOpenPct: 50 }, b: { ...noBoosts, radio: true } },
      { id: 13, name: "Tutti i 6 boost attivi insieme", h: 6, state: { ...baseState, waterLevel: 66 }, env: { externalTempC: 22, windSpeedKmh: 10, solarIntensity: 60, cloudCover: 20, humidity: 50, hour: 14 }, ctrl: { windowOpenPct: 25, shutterOpenPct: 50 }, b: { elisir: true, integratori: true, gramo: true, fan: true, dew: true, radio: true, uv: false } },
      { id: 14, name: "Buio prolungato (20h) — Poca luce", h: 20, state: baseState, env: { externalTempC: 20, windSpeedKmh: 0, solarIntensity: 0, cloudCover: 100, humidity: 55, hour: 12 }, ctrl: { windowOpenPct: 0, shutterOpenPct: 0 }, b: noBoosts }
    ];
    return cases.map(c => {
      const res = stepGardenSimulation(c.state, c.env, c.ctrl, c.b, c.h, customCfg);
      return { id: c.id, name: c.name, initial: c.state, final: res.state, status: `${res.stressFace.emoji} ${res.status.label}`, reasons: res.reasons, metrics: res.metrics };
    });
  }

  return {
    STRESS_EMOJIS,
    DEFAULT_CONFIG,
    DEFAULT_COMBO_PROFILES,
    getDefaultComboProfile,
    cloneConfig,
    levelToOpenPct,
    openPctToLevel,
    snapOpenPct5,
    computeAmbientSolar,
    evaluatePlantStatus,
    getPlantStressEmoji,
    stepGardenSimulation,
    runMandatoryScenarios
  };
})();
