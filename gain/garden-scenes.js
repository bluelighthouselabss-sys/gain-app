window.PiggyScenes = (function () {
  function lerpHex(hexA, hexB, t) {
    const k = Math.max(0, Math.min(1, t)), a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
    const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k);
    const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k);
    const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * k);
    return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
  }

  function escXml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildScatteredCoins(count, minX, maxX, bottomY, rowH, fillUrl, strokeCol) {
    let out = ""; const span = maxX - minX;
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453, r1 = s1 - Math.floor(s1);
      const s2 = Math.sin((i + 7) * 78.233) * 43758.5453, r2 = s2 - Math.floor(s2);
      const layer = Math.floor(i / 5), cx = Math.round(minX + r1 * span), cy = Math.round(bottomY - layer * rowH - r2 * 7), ang = Math.round((r1 - 0.5) * 36);
      out += `<g transform="translate(${cx},${cy}) rotate(${ang})"><ellipse rx="13" ry="5.2" fill="${fillUrl}" stroke="${strokeCol}" stroke-width="0.9"/><ellipse cx="0" cy="-1.2" rx="10" ry="3.2" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="0.6"/></g>`;
    }
    return out;
  }
  function buildCubanChainSvg(cxOffset = 0, cyOffset = 16) {
    const leftLinks = [[191,148,76],[187,158,84],[186,168,88],[188,179,80],[193,190,68],[200,200,54],[208,209,40],[218,216,26],[228,221,12]];
    const underSnoutLinks = [[246,221,-8],[254,218,-14]];
    const renderLinks = arr => arr.map(([x,y,rot],idx) => `<g transform="translate(${x + cxOffset},${y + cyOffset}) rotate(${rot}) scale(${idx%2===0?1:0.94})"><rect x="-7" y="-4.8" width="14" height="9.6" rx="4.8" fill="#78350f"/><rect x="-6.1" y="-3.9" width="12.2" height="7.8" rx="3.9" fill="url(#pg_gold_metal)" stroke="#fef08a" stroke-width="0.8"/><rect x="-3" y="-1.5" width="6" height="3" rx="1.5" fill="#451a03" opacity="0.65"/><path d="M-3.8 -2.4 Q0 -3.4 3.8 -2.4" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" fill="none" opacity="0.9"/></g>`).join("");
    return `<g>${renderLinks(underSnoutLinks)}${renderLinks(leftLinks)}<rect x="${234 + cxOffset}" y="${217 + cyOffset}" width="8" height="14" rx="3.5" fill="url(#pg_gold_metal)" stroke="#78350f" stroke-width="1.2"/><line x1="${236 + cxOffset}" y1="${219 + cyOffset}" x2="${236 + cxOffset}" y2="${229 + cyOffset}" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/><g transform="translate(${238 + cxOffset},${244 + cyOffset})"><line x1="-3.2" y1="-16" x2="-3.2" y2="17" stroke="#78350f" stroke-width="3.6" stroke-linecap="round"/><line x1="3.2" y1="-16" x2="3.2" y2="17" stroke="#78350f" stroke-width="3.6" stroke-linecap="round"/><line x1="-3.2" y1="-16" x2="-3.2" y2="17" stroke="url(#pg_gold_metal)" stroke-width="2.2" stroke-linecap="round"/><line x1="3.2" y1="-16" x2="3.2" y2="17" stroke="url(#pg_gold_metal)" stroke-width="2.2" stroke-linecap="round"/><path d="M9 -8 C9 -14,-9 -14,-9 -5 C-9 4,9 2,9 11 C9 19,-9 19,-9 12" stroke="#78350f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M9 -8 C9 -14,-9 -14,-9 -5 C-9 4,9 2,9 11 C9 19,-9 19,-9 12" stroke="url(#pg_gold_metal)" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="0" cy="-11" r="1.4" fill="#fff"/><circle cx="6" cy="-8" r="1.3" fill="#e0f2fe"/><circle cx="-6" cy="-7" r="1.3" fill="#fff"/><circle cx="0" cy="2" r="1.5" fill="#fff"/><circle cx="6" cy="12" r="1.3" fill="#fff"/><circle cx="0" cy="15" r="1.4" fill="#fff"/></g></g>`;
  }

  function buildRainbowArcSvg(cx, baseY, rx = 28, ry = 20) {
    const bands = [{ dr: 7.5, col: "#ff2d55" }, { dr: 5.2, col: "#fb923c" }, { dr: 2.9, col: "#facc15" }, { dr: 0.6, col: "#4ade80" }, { dr: -1.7, col: "#38bdf8" }, { dr: -4.0, col: "#a855f7" }];
    return `<g filter="drop-shadow(0 0 6px rgba(255,255,255,0.55))">${bands.map(b => `<path d="M ${cx - (rx + b.dr)} ${baseY} A ${rx + b.dr} ${ry + b.dr} 0 0 1 ${cx + (rx + b.dr)} ${baseY}" fill="none" stroke="${b.col}" stroke-width="2.2" stroke-linecap="round" opacity="0.95"/>`).join("")}</g>`;
  }

  function buildGoldCrownSvg(cx, baseY, scale = 1) {
    return `<g transform="translate(${cx},${baseY}) scale(${scale})" filter="drop-shadow(0 0 7px rgba(250,204,21,0.65))">
      <path d="M-22 6 L-26 -14 L-12 -3 L0 -22 L12 -3 L26 -14 L22 6 Z" fill="url(#pg_gold_metal)" stroke="#fef9c3" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="-22" y="4" width="44" height="6" rx="2.5" fill="url(#pg_gold_metal)" stroke="#78350f" stroke-width="1"/>
      <circle cx="-26" cy="-15" r="2.6" fill="#fef08a" stroke="#fff" stroke-width="0.7"/><circle cx="0" cy="-23" r="3.2" fill="#fef08a" stroke="#fff" stroke-width="0.8"/>
      <circle cx="26" cy="-15" r="2.6" fill="#fef08a" stroke="#fff" stroke-width="0.7"/><circle cx="0" cy="-4" r="3.2" fill="#ef4444" stroke="#fecaca" stroke-width="0.8"/>
      <circle cx="-12" cy="1" r="2" fill="#38bdf8"/><circle cx="12" cy="1" r="2" fill="#38bdf8"/>
    </g>`;
  }

  function buildDiamondTopSvg(cx, baseY, scale = 1) {
    return `<g transform="translate(${cx},${baseY}) scale(${scale})" filter="drop-shadow(0 0 10px rgba(103,232,249,0.85))">
      <polygon points="-14,-18 14,-18 22,-5 0,18 -22,-5" fill="url(#pg_diamond_metal)" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="-14,-18 14,-18 8,-5 -8,-5" fill="rgba(255,255,255,0.65)"/><polygon points="-22,-5 -8,-5 0,18" fill="rgba(165,243,252,0.52)"/>
      <polygon points="8,-5 22,-5 0,18" fill="rgba(6,182,212,0.48)"/><polygon points="-8,-5 8,-5 0,18" fill="rgba(236,254,255,0.75)"/>
      <line x1="-22" y1="-5" x2="22" y2="-5" stroke="#ffffff" stroke-width="1"/><text x="-20" y="-14" font-size="9" fill="#ffffff">✦</text><text x="16" y="-14" font-size="8" fill="#cffafe">✦</text>
    </g>`;
  }

  function buildTableGadgetsSvg(unlocked) {
    if (!unlocked) return "";
    return `
      <g>
        <g transform="translate(68,286) scale(1.52) rotate(-6)" style="cursor:pointer;" onclick="window.openGadgetByMode && window.openGadgetByMode('smoke')">
          <ellipse cx="0" cy="15" rx="21" ry="4.5" fill="rgba(0,0,0,0.58)"/>
          <rect x="-19" y="-12" width="38" height="26" rx="5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.2"/><rect x="-15" y="-9" width="23" height="20" rx="2.5" fill="#090d16"/>
          <polyline points="-13,1 -9,1 -7,-4 -5,5 -3,-2 0,1 6,1" fill="none" stroke="#4ade80" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="1" y="-1" fill="#4ade80" font-size="6.5" font-weight="900" font-family="sans-serif">72</text><text x="-13" y="8" fill="#38bdf8" font-size="5.2" font-weight="900" font-family="sans-serif">98%</text>
          <rect x="11" y="-7" width="4" height="3.2" rx="1" fill="#475569"/><rect x="11" y="-2" width="4" height="3.2" rx="1" fill="#475569"/><rect x="11" y="3" width="4" height="3.2" rx="1" fill="#475569"/>
        </g>
        <g transform="translate(135,305) scale(1.52)" style="cursor:pointer;" onclick="window.openGadgetByMode && window.openGadgetByMode('sober')">
          <ellipse cx="2" cy="13" rx="20" ry="4" fill="rgba(0,0,0,0.55)"/>
          <g transform="translate(-7,-2) rotate(-28)">
            <ellipse cx="0" cy="0" rx="11" ry="15" fill="rgba(224,242,254,0.34)" stroke="#bae6fd" stroke-width="1.1"/>
            <path d="M-5 -7 Q-2 -11 2 -6" stroke="rgba(255,255,255,0.72)" stroke-width="1.3" fill="none" stroke-linecap="round"/>
            <rect x="-3" y="-19" width="6" height="5" rx="1.2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/><rect x="-2" y="14" width="4" height="4" rx="1" fill="#e2e8f0"/>
          </g>
          <g transform="translate(12,-1) rotate(12)">
            <rect x="-3.2" y="-11" width="6.4" height="22" rx="2.5" fill="rgba(255,255,255,0.22)" stroke="#e2e8f0" stroke-width="0.8"/>
            <rect x="-2.2" y="-7" width="4.4" height="3.5" fill="#16a34a"/><rect x="-2.2" y="-3.5" width="4.4" height="3.5" fill="#ef4444"/><rect x="-2.2" y="0" width="4.4" height="3.5" fill="#facc15"/><rect x="-2.2" y="3.5" width="4.4" height="4" fill="#22c55e"/><rect x="-3.6" y="-13.5" width="7.2" height="3" rx="1" fill="#f8fafc"/>
          </g>
        </g>
        <g transform="translate(226,305) scale(1.52) rotate(7)" style="cursor:pointer;" onclick="window.openGadgetByMode && window.openGadgetByMode('fitness')">
          <ellipse cx="0" cy="14" rx="20" ry="4.5" fill="rgba(0,0,0,0.58)"/>
          <polygon points="-16,-11 14,-14 18,12 -12,15" fill="#1e293b" stroke="#64748b" stroke-width="1"/><polygon points="-16,-11 -12,-11.4 -8,14.6 -12,15" fill="#facc15"/>
          <text x="1" y="-3" text-anchor="middle" fill="#ffffff" font-size="6" font-weight="900" font-family="sans-serif" transform="rotate(-4)">FITNESS</text>
          <circle cx="3" cy="5" r="3.6" fill="#fb7185" opacity="0.85"/><line x1="-11" y1="15" x2="17" y2="12.2" stroke="#f8fafc" stroke-width="2"/>
        </g>
        <g transform="translate(291,286) scale(1.52)" style="cursor:pointer;" onclick="window.openGadgetByMode && window.openGadgetByMode('zen')">
          <ellipse cx="-2" cy="17" rx="24" ry="5" fill="rgba(0,0,0,0.6)"/>
          <ellipse cx="-3" cy="7" rx="20" ry="12" fill="#92400e" stroke="#78350f" stroke-width="1.2"/><ellipse cx="-3" cy="2" rx="20" ry="12" fill="#f5d0a1" stroke="#b45309" stroke-width="1.4"/>
          <ellipse cx="-3" cy="2" rx="17" ry="9.5" fill="none" stroke="#92400e" stroke-width="0.9" stroke-dasharray="2 2"/><circle cx="-3" cy="2" r="5" fill="none" stroke="#78350f" stroke-width="1.3"/><circle cx="-3" cy="2" r="2.1" fill="#78350f"/>
          <path d="M-3 -5 L-3 -9 M-3 9 L-3 13 M-12 2 L-17 2 M6 2 L11 2 M-9 -3 L-13 -6 M3 7 L7 10 M3 -3 L7 -6 M-9 7 L-13 10" stroke="#78350f" stroke-width="1.1" stroke-linecap="round"/>
          <g transform="translate(18,5) rotate(22)"><line x1="0" y1="-6" x2="0" y2="14" stroke="#d97706" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="0" cy="-7" rx="3.6" ry="4.5" fill="#fef3c7" stroke="#b45309" stroke-width="0.8"/></g>
        </g>
      </g>`;
  }

  function buildWallCalendarSvg(calInfo, isDay) {
    const now = new Date(), fallbackMonths = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Sett", "Ott", "Nov", "Dic"], fallbackDays = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
    const cal = calInfo || { dayNum: String(now.getDate()), monthAbbr: fallbackMonths[now.getMonth()], weekday: fallbackDays[now.getDay()], isSunday: now.getDay() === 0 };
    const pageBg = isDay ? "#d6d3cd" : "#1c192b", pageStroke = isDay ? "#9ca3af" : "#475569", hdrBg = isDay ? "#b91c1c" : "#7f1d1d", hdrTxt = isDay ? "#f8fafc" : "#e2e8f0";
    const numCol = isDay ? "#1e293b" : "#e2e8f0", divCol = isDay ? "#a8a29e" : "#334155", wdCol = cal.isSunday ? (isDay ? "#dc2626" : "#f87171") : (isDay ? "#334155" : "#cbd5e1");
    return `
      <g transform="translate(8,49) scale(0.84)" style="cursor:pointer;" onclick="window.openMonthCalendar && window.openMonthCalendar()">
        <rect x="2" y="8" width="60" height="72" rx="7" fill="rgba(0,0,0,0.52)"/><rect x="0" y="5" width="60" height="72" rx="7" fill="${pageBg}" stroke="${pageStroke}" stroke-width="1.3"/>
        <path d="M0 12 C0 8.1 3.1 5 7 5 L53 5 C56.9 5 60 8.1 60 12 L60 22 L0 22 Z" fill="${hdrBg}"/>
        <rect x="12" y="0" width="5" height="9.5" rx="2.5" fill="${isDay ? "#cbd5e1" : "#64748b"}" stroke="#334155" stroke-width="0.9"/>
        <rect x="27.5" y="0" width="5" height="9.5" rx="2.5" fill="${isDay ? "#cbd5e1" : "#64748b"}" stroke="#334155" stroke-width="0.9"/>
        <rect x="43" y="0" width="5" height="9.5" rx="2.5" fill="${isDay ? "#cbd5e1" : "#64748b"}" stroke="#334155" stroke-width="0.9"/>
        <text x="30" y="18.2" text-anchor="middle" fill="${hdrTxt}" font-size="8.6" font-weight="900" letter-spacing="0.8" font-family="sans-serif">${String(cal.monthAbbr).toUpperCase()}</text>
        <text x="30" y="53" text-anchor="middle" fill="${numCol}" font-size="31" font-weight="900" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif">${cal.dayNum}</text>
        <line x1="9" y1="59" x2="51" y2="59" stroke="${divCol}" stroke-width="1"/>
        <text x="30" y="70.5" text-anchor="middle" fill="${wdCol}" font-size="${cal.weekday.length >= 9 ? "8.0" : "9.0"}" font-weight="900" font-family="sans-serif">${cal.weekday}</text>
      </g>`;
  }

  function buildWindowWeatherSvg(atmoMode = "morning") {
    const isRain = atmoMode.startsWith("rain") || atmoMode.startsWith("thunder");
    const isThunder = atmoMode.startsWith("thunder");
    const isSnow = atmoMode.startsWith("snow");
    const isSnowfall = atmoMode.startsWith("snowfall");
    let out = "";
    if (isRain) {
      for (let i = 0; i < 34; i++) {
        const s1 = Math.sin((i + 1) * 19.37) * 43758.5453, r1 = s1 - Math.floor(s1);
        const s2 = Math.sin((i + 7) * 73.13) * 43758.5453, r2 = s2 - Math.floor(s2);
        const x = Math.round(234 + r1 * 332);
        const delay = -(r2 * 1.1).toFixed(2);
        const tier = i % 3;
        const cls = tier === 0 ? "gd-rain-drop fast" : (tier === 1 ? "gd-rain-drop" : "gd-rain-drop slow");
        const len = tier === 0 ? 15 : (tier === 1 ? 11 : 8);
        const op = tier === 0 ? 0.78 : (tier === 1 ? 0.56 : 0.36);
        out += `<line x1="${x}" y1="44" x2="${x - 8}" y2="${44 + len}" stroke="#bae6fd" stroke-width="${tier === 0 ? "1.6" : "1.1"}" stroke-linecap="round" opacity="${op}" class="${cls}" style="animation-delay:${delay}s;"/>`;
      }
    }
    if (isThunder) {
      out += `<path d="M352 72 L374 138 L354 146 L382 228 L364 152 L380 144 Z" fill="#fef9c3" stroke="#93c5fd" stroke-width="1.4" opacity="0.92" filter="drop-shadow(0 0 12px #e0f2fe)"/>`;
    }
    if (isSnow) {
      const cnt = isSnowfall ? 42 : 24;
      for (let i = 0; i < cnt; i++) {
        const s1 = Math.sin((i + 3) * 23.17) * 43758.5453, r1 = s1 - Math.floor(s1);
        const s2 = Math.sin((i + 9) * 61.91) * 43758.5453, r2 = s2 - Math.floor(s2);
        const x = Math.round(234 + r1 * 332);
        const delay = -(r2 * 2.8).toFixed(2);
        const tier = i % 3;
        const cls = tier === 0 ? "gd-snow-flake fast" : (tier === 1 ? "gd-snow-flake" : "gd-snow-flake slow");
        const rad = tier === 0 ? 2.6 : (tier === 1 ? 1.9 : 1.3);
        const op = tier === 0 ? 0.92 : (tier === 1 ? 0.72 : 0.50);
        out += `<circle cx="${x}" cy="52" r="${rad}" fill="#ffffff" opacity="${op}" class="${cls}" style="animation-delay:${delay}s;"/>`;
      }
    }
    return out;
  }

  function drawBalanceRoom(svgId, opts = {}) {
    const svg = document.getElementById(svgId); if (!svg) return;
    const {
      isDay = true,
      atmoMode = "morning",
      habits = [],
      skills = [],
      calInfo = null,
      pouchOpen = false,
      lightsOn = true,
      simHour = null
    } = opts;

    svg.setAttribute("viewBox", "0 0 800 500");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.classList.toggle("room-day", isDay);
    svg.classList.toggle("room-night", !isDay);
    svg.classList.toggle("br-lights-off", !lightsOn);

    const nw = new Date();
    const curHour = (typeof simHour === "number" && !Number.isNaN(simHour))
      ? ((simHour % 24) + 24) % 24
      : (nw.getHours() + nw.getMinutes() / 60 + nw.getSeconds() / 3600);

    const tDay = isDay ? Math.max(0, Math.min(1, (curHour - 6) / 14)) : 0.5;
    const sunElevation = Math.sin(tDay * Math.PI);
    const sunWarmth = Math.pow(Math.max(0, 1 - sunElevation), 1.35);
    const sunX = Math.round(272 + tDay * 256);
    const sunY = Math.round(224 - sunElevation * 124);

    const tNight = !isDay ? Math.max(0, Math.min(1, ((curHour >= 20 ? curHour - 20 : curHour + 4) / 10))) : 0.5;
    const moonX = Math.round(276 + tNight * 248);
    const moonY = Math.round(186 - Math.sin(tNight * Math.PI) * 86);

    const lightX = isDay ? sunX : moonX;
    const shadowDx = Number((((400 - lightX) / 130) * 30).toFixed(1));
    const shadowScaleY = isDay ? Number((1.16 - sunElevation * 0.34).toFixed(2)) : 1.0;

    const calMonth = calInfo?.monthAbbr || "DIC";
    const calDay = calInfo?.dayNum || "14";
    const calWd = calInfo?.weekday || "Lunedì";

    const hSig = (habits || []).slice(0, 5).map(h => `${h.stoneCount || 4}`).join(",");
    const sSig = (skills || []).slice(0, 6).map(s => `${s.color || ""}:${Math.round((s.brightness ?? 0.5) * 20)}`).join(",");
    const hourQuant = Math.round(curHour * 12);
    const rKey = `br_cabin_v3|${isDay ? 1 : 0}|${atmoMode}|${hourQuant}|${hSig}|${sSig}|${calMonth}-${calDay}-${calWd}|${pouchOpen ? 1 : 0}`;
    if (svg.dataset.renderKey === rKey && svg.querySelector("#esotericPouchGroup")) return;
    svg.dataset.renderKey = rKey;

    const isRain = atmoMode.includes("rain") || atmoMode.includes("thunder");
    const isThunder = atmoMode.includes("thunder");
    const isSnow = atmoMode.includes("snow");

    const sunCoreCol = lerpHex("#fffef2", "#ffb347", sunWarmth);
    const sunHaloCol = lerpHex("#fde047", "#ff6b1a", sunWarmth);
    const sunBeamCol = lerpHex("#fef3c7", "#fb923c", sunWarmth);
    const cloudLitTop = isDay ? lerpHex("#ffffff", "#ffd7a8", sunWarmth) : "#e0f2fe";
    const cloudLitBot = isDay ? lerpHex("#bae6fd", "#fb923c", sunWarmth * 0.72) : "#1e3a8a";

    const skillSlots = [[282, 114], [358, 92], [442, 92], [518, 114], [336, 148], [464, 148]];
    const skillStarsSvg = (skills || []).slice(0, 6).map((sk, i) => {
      const [sx, sy] = skillSlots[i];
      const br = Math.max(0.25, Math.min(1, Number(sk.brightness ?? 0.55)));
      const col = sk.color || "#fde047";
      const r = 6.5 + br * 6.5;
      return `<g class="br-skill-star" data-skillidx="${i}" style="cursor:pointer;" opacity="${(0.45 + br * 0.55).toFixed(2)}">
        <circle cx="${sx}" cy="${sy}" r="${(r * 2.3).toFixed(1)}" fill="${col}" opacity="${(0.22 + br * 0.30).toFixed(2)}"/>
        <path d="M${sx} ${sy - r} Q${sx + 2} ${sy - 2} ${sx + r} ${sy} Q${sx + 2} ${sy + 2} ${sx} ${sy + r} Q${sx - 2} ${sy + 2} ${sx - r} ${sy} Q${sx - 2} ${sy - 2} ${sx} ${sy - r} Z" fill="#fffbeb" stroke="${col}" stroke-width="1"/>
        <circle cx="${sx}" cy="${sy}" r="${(r * 0.32).toFixed(1)}" fill="#ffffff"/>
      </g>`;
    }).join("");

    const dayVectorSky = `<g class="day-layer" pointer-events="none">
      ${isDay && sunWarmth > 0.14 ? `<rect x="225" y="50" width="350" height="290" fill="${sunHaloCol}" opacity="${(sunWarmth * 0.34).toFixed(2)}" style="mix-blend-mode:soft-light;"/>` : ""}
      ${isSnow ? `<rect x="225" y="50" width="350" height="290" fill="#e0f2fe" opacity="0.34" style="mix-blend-mode:soft-light;"/>` : ""}
      ${isRain ? `<rect x="225" y="50" width="350" height="290" fill="#1e293b" opacity="0.36"/>` : ""}
      <g transform="translate(${sunX}, ${sunY})" opacity="${isRain ? "0.28" : "1"}">
        <g class="br-celestial-drift">
          <g class="br-ray-pulse">
            <polygon points="0,0 -220,-120 -85,-135" fill="url(#brSunRayVec)"/>
            <polygon points="0,0 220,-120 85,-135" fill="url(#brSunRayVec)"/>
            <polygon points="0,0 -260,150 -115,175" fill="url(#brSunRayVec)" opacity="0.82"/>
            <polygon points="0,0 260,150 115,175" fill="url(#brSunRayVec)" opacity="0.82"/>
          </g>
          <circle cx="0" cy="0" r="96" fill="url(#brSunVecGlow)"/>
          <circle cx="0" cy="0" r="46" fill="${sunHaloCol}" opacity="0.48" filter="drop-shadow(0 0 24px ${sunHaloCol})"/>
          <circle cx="0" cy="0" r="28" fill="${sunCoreCol}" filter="drop-shadow(0 0 26px ${sunHaloCol})"/>
        </g>
      </g>
      <g class="br-cloud-1" opacity="${isRain ? "0.78" : "0.70"}">
        <path d="M210 154 Q230 120 266 128 Q294 102 336 124 Q366 120 382 154 Z" fill="url(#brCloudDayGrad)" filter="drop-shadow(0 4px 10px rgba(255,255,255,0.35))"/>
      </g>
      <g class="br-cloud-2" opacity="${isRain ? "0.80" : "0.66"}">
        <path d="M418 134 Q444 98 486 108 Q520 82 562 106 Q594 102 612 134 Z" fill="url(#brCloudDayGrad)" filter="drop-shadow(0 4px 10px rgba(255,255,255,0.35))"/>
      </g>
      <g class="br-cloud-3" opacity="0.54">
        <path d="M294 176 Q318 152 350 160 Q378 144 410 160 Q432 156 446 176 Z" fill="url(#brCloudDayGrad)"/>
      </g>
      <g class="br-lake-shimmer">
        <ellipse cx="${sunX}" cy="298" rx="54" ry="5.5" fill="${sunCoreCol}" opacity="0.55" filter="drop-shadow(0 0 8px ${sunHaloCol})"/>
        <ellipse cx="${sunX}" cy="314" rx="76" ry="4.5" fill="#ffffff" opacity="0.38"/>
      </g>
    </g>`;

    const nightVectorSky = `<g class="night-layer" pointer-events="none">
      ${isSnow ? `<rect x="225" y="50" width="350" height="290" fill="#bae6fd" opacity="0.24" style="mix-blend-mode:soft-light;"/>` : ""}
      ${isRain ? `<rect x="225" y="50" width="350" height="290" fill="#090d1c" opacity="0.42"/>` : ""}
      <g>
        <circle cx="268" cy="116" r="1.7" fill="#ffffff" class="mt-star-twinkle" style="animation-delay:0s"/>
        <circle cx="305" cy="96" r="2.0" fill="#e0f2fe" class="mt-star-twinkle" style="animation-delay:0.5s"/>
        <circle cx="352" cy="78" r="1.6" fill="#ffffff" class="mt-star-twinkle" style="animation-delay:1.1s"/>
        <circle cx="448" cy="80" r="1.9" fill="#fef9c3" class="mt-star-twinkle" style="animation-delay:0.8s"/>
        <circle cx="496" cy="98" r="1.6" fill="#e0f2fe" class="mt-star-twinkle" style="animation-delay:1.4s"/>
        <circle cx="536" cy="124" r="1.8" fill="#ffffff" class="mt-star-twinkle" style="animation-delay:0.3s"/>
        <circle cx="288" cy="146" r="1.4" fill="#bae6fd" class="mt-star-twinkle" style="animation-delay:1.7s"/>
        <circle cx="514" cy="152" r="1.5" fill="#ffffff" class="mt-star-twinkle" style="animation-delay:0.9s"/>
      </g>
      <g transform="translate(${moonX}, ${moonY})" opacity="${isRain ? "0.26" : "1"}">
        <g class="br-celestial-drift">
          <circle cx="0" cy="0" r="96" fill="url(#brMoonVecGlow)"/>
          <circle cx="0" cy="0" r="44" fill="#93c5fd" opacity="0.38" filter="drop-shadow(0 0 22px #bae6fd)"/>
          <circle cx="0" cy="0" r="30" fill="#f8fafc" filter="drop-shadow(0 0 24px #e0f2fe)"/>
          <circle cx="-9" cy="-8" r="6" fill="#cbd5e1" opacity="0.34"/>
          <circle cx="10" cy="6" r="7.5" fill="#cbd5e1" opacity="0.28"/>
          <circle cx="-6" cy="12" r="4.5" fill="#cbd5e1" opacity="0.25"/>
        </g>
      </g>
      <g class="br-cloud-1" opacity="${isRain ? "0.75" : "0.60"}">
        <path d="M214 162 Q238 128 274 136 Q304 112 344 134 Q374 130 390 162 Z" fill="url(#brCloudNightGrad)" filter="drop-shadow(0 2px 10px rgba(147,197,253,0.3))"/>
      </g>
      <g class="br-cloud-2" opacity="${isRain ? "0.76" : "0.56"}">
        <path d="M416 142 Q442 108 482 118 Q514 94 554 116 Q586 112 604 142 Z" fill="url(#brCloudNightGrad)" filter="drop-shadow(0 2px 10px rgba(147,197,253,0.28))"/>
      </g>
      <g class="br-cloud-3" opacity="0.46">
        <path d="M296 180 Q322 158 354 166 Q382 152 414 168 Q436 164 450 180 Z" fill="url(#brCloudNightGrad)"/>
      </g>
      <g class="br-lake-shimmer">
        <ellipse cx="${moonX}" cy="298" rx="52" ry="5.5" fill="#bae6fd" opacity="0.52" filter="drop-shadow(0 0 8px #93c5fd)"/>
        <ellipse cx="${moonX}" cy="314" rx="74" ry="4.5" fill="#e0f2fe" opacity="0.36"/>
      </g>
    </g>`;

    const floorBeamX = Math.round(400 + (400 - lightX) * 0.65);
    const beamOp = isRain ? 0.16 : (isDay ? (0.48 + sunWarmth * 0.24) : 0.44);
    const floorLightBeamSvg = `
      <g class="br-floor-beam" opacity="${beamOp.toFixed(2)}" pointer-events="none">
        <polygon points="234,180 566,180 ${floorBeamX + 245},474 ${floorBeamX - 245},474" fill="${isDay ? "url(#brRoomSunBeam)" : "url(#brRoomMoonBeam)"}" style="mix-blend-mode:screen;"/>
        <polygon points="282,126 518,126 ${floorBeamX + 165},446 ${floorBeamX - 165},446" fill="${isDay ? "url(#brRoomSunBeam)" : "url(#brRoomMoonBeam)"}" opacity="0.72" style="mix-blend-mode:screen;"/>
        <ellipse cx="${floorBeamX}" cy="396" rx="195" ry="52" fill="${isDay ? sunBeamCol : "#bae6fd"}" opacity="${isDay ? (0.16 + sunWarmth * 0.14).toFixed(2) : "0.18"}" style="mix-blend-mode:soft-light;"/>
      </g>`;

    const moteCol = isDay ? lerpHex("#fffbeb", "#fed7aa", sunWarmth) : "#e0f2fe";
    const dustPts = [
      [285, 220, 1.5, 0.0], [322, 265, 1.2, 1.2], [358, 198, 1.8, 2.4], [392, 245, 1.3, 0.7],
      [428, 212, 1.6, 3.1], [468, 258, 1.2, 1.8], [505, 224, 1.7, 2.9], [340, 315, 1.9, 0.4],
      [378, 342, 1.4, 2.1], [418, 298, 1.6, 4.0], [454, 336, 1.3, 1.5], [492, 304, 1.8, 3.6],
      [310, 370, 1.5, 2.7], [396, 385, 2.0, 1.1], [442, 368, 1.4, 4.5], [520, 355, 1.5, 0.9]
    ];
    const dustMotesSvg = isRain ? "" : `<g pointer-events="none" opacity="${isDay ? "0.78" : "0.62"}">
      ${dustPts.map(([dx, dy, dr, del]) => `<circle cx="${dx}" cy="${dy}" r="${dr}" fill="${moteCol}" filter="drop-shadow(0 0 4px ${moteCol})" class="br-dust-mote" style="animation-delay:-${del}s;"/>`).join("")}
    </g>`;

    let roomAtmoSvg = "";
    if (isSnow) {
      roomAtmoSvg = `<rect x="0" y="25" width="800" height="450" fill="#bae6fd" opacity="0.24" style="mix-blend-mode:soft-light;" pointer-events="none"/>
        <rect x="0" y="25" width="800" height="450" fill="#0f172a" opacity="0.12" style="mix-blend-mode:multiply;" pointer-events="none"/>`;
    } else if (isRain) {
      roomAtmoSvg = `<rect x="0" y="25" width="800" height="450" fill="#1e293b" opacity="0.34" style="mix-blend-mode:multiply;" pointer-events="none"/>
        ${isThunder ? `<rect x="0" y="25" width="800" height="450" fill="#e0f2fe" opacity="0.10" class="br-ray-pulse" pointer-events="none"/>` : ""}`;
    } else if (isDay) {
      roomAtmoSvg = `${sunWarmth > 0.12 ? `<rect x="0" y="25" width="800" height="450" fill="#fb923c" opacity="${(sunWarmth * 0.28).toFixed(2)}" style="mix-blend-mode:soft-light;" pointer-events="none"/>` : ""}
        <rect x="0" y="25" width="800" height="450" fill="#fef3c7" opacity="0.14" style="mix-blend-mode:soft-light;" pointer-events="none"/>`;
    } else {
      roomAtmoSvg = `<rect x="0" y="25" width="800" height="450" fill="#071230" opacity="0.32" style="mix-blend-mode:multiply;" pointer-events="none"/>`;
    }

    const scPos = [
      { x: 400, y: 386, s: 0.96 },
      { x: 318, y: 374, s: 0.76 },
      { x: 482, y: 374, s: 0.76 },
      { x: 276, y: 398, s: 0.80 },
      { x: 524, y: 398, s: 0.80 }
    ];
    const hList = (habits || []).slice(0, 5);
    const sculpturesSvg = (hList.length ? hList : [{ stoneCount: 5 }]).map((h, i) => {
      const pos = scPos[i];
      const count = Math.max(1, Math.min(6, Math.round(Number(h.stoneCount) || 4)));
      const stones = [
        { cy: 0, rx: 43, ry: 11.5 },
        { cy: -15, rx: 35, ry: 9.5 },
        { cy: -29, rx: 28, ry: 8 },
        { cy: -42, rx: 21, ry: 6.5 },
        { cy: -54, rx: 14, ry: 5.2 },
        { cy: -64, rx: 8.5, ry: 4.2 }
      ].slice(0, count);
      return `<g class="zen-balance-sculpture" data-sculpture="${i + 1}" data-habitidx="${i}" style="cursor:pointer;" transform="translate(${pos.x}, ${pos.y}) scale(${pos.s})">
        <ellipse cx="${shadowDx}" cy="7" rx="48" ry="${(12 * shadowScaleY).toFixed(1)}" fill="#040612" opacity="${isDay ? (0.36 + sunWarmth * 0.14).toFixed(2) : "0.56"}"/>
        ${stones.map(st => `<ellipse cx="0" cy="${st.cy}" rx="${st.rx}" ry="${st.ry}" fill="url(#zenStoneSurface)" stroke="#181a1f" stroke-width="1.3"/>`).join("")}
      </g>`;
    }).join("");

    const windowMullionsSvg = `<g stroke="#120b07" fill="none" pointer-events="none">
      <line x1="315" y1="88" x2="315" y2="335" stroke-width="5"/>
      <line x1="400" y1="54" x2="400" y2="335" stroke-width="5.5"/>
      <line x1="485" y1="88" x2="485" y2="335" stroke-width="5"/>
      <line x1="252" y1="127" x2="548" y2="127" stroke-width="5"/>
      <line x1="230" y1="180" x2="570" y2="180" stroke-width="6.5"/>
      <polygon points="230,335 230,180 252,127 315,88 400,54 485,88 548,127 570,180 570,335" stroke-width="6.5"/>
    </g>`;

    svg.innerHTML = `<defs>
      <clipPath id="brWindowClip"><polygon points="230,335 230,180 252,127 315,88 400,54 485,88 548,127 570,180 570,335"/></clipPath>
      <linearGradient id="skyNightGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#05091a"/><stop offset="55%" stop-color="#101d3b"/><stop offset="100%" stop-color="#1b315e"/></linearGradient>
      <linearGradient id="skyDayGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5da8e0"/><stop offset="60%" stop-color="#aedbf5"/><stop offset="100%" stop-color="#eaf3d4"/></linearGradient>
      <radialGradient id="brSunVecGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.88"/><stop offset="32%" stop-color="${sunHaloCol}" stop-opacity="0.56"/><stop offset="68%" stop-color="${sunHaloCol}" stop-opacity="0.18"/><stop offset="100%" stop-color="${sunHaloCol}" stop-opacity="0"/></radialGradient>
      <linearGradient id="brSunRayVec" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stop-color="${sunCoreCol}" stop-opacity="0.52"/><stop offset="100%" stop-color="${sunHaloCol}" stop-opacity="0"/></linearGradient>
      <radialGradient id="brMoonVecGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.82"/><stop offset="35%" stop-color="#bae6fd" stop-opacity="0.46"/><stop offset="72%" stop-color="#3b82f6" stop-opacity="0.16"/><stop offset="100%" stop-color="#1d4ed8" stop-opacity="0"/></radialGradient>
      <linearGradient id="brCloudDayGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${cloudLitTop}"/><stop offset="100%" stop-color="${cloudLitBot}"/></linearGradient>
      <linearGradient id="brCloudNightGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="45%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#172554"/></linearGradient>
      <linearGradient id="brRoomSunBeam" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stop-color="${sunBeamCol}" stop-opacity="0.34"/><stop offset="55%" stop-color="${sunBeamCol}" stop-opacity="0.18"/><stop offset="100%" stop-color="${sunBeamCol}" stop-opacity="0"/></linearGradient>
      <linearGradient id="brRoomMoonBeam" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stop-color="#dbeafe" stop-opacity="0.30"/><stop offset="55%" stop-color="#93c5fd" stop-opacity="0.14"/><stop offset="100%" stop-color="#60a5fa" stop-opacity="0"/></linearGradient>
      <radialGradient id="zenStoneSurface" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#7c828a"/><stop offset="60%" stop-color="#474c52"/><stop offset="100%" stop-color="#222529"/></radialGradient>
      <radialGradient id="piggyShellGrad" cx="42%" cy="35%" r="65%"><stop offset="0%" stop-color="#5e2991"/><stop offset="60%" stop-color="#351457"/><stop offset="100%" stop-color="#1b0830"/></radialGradient>
      <radialGradient id="piggyDomeGrad" cx="45%" cy="40%" r="60%"><stop offset="0%" stop-color="#8b3fd9" stop-opacity="0.88"/><stop offset="70%" stop-color="#33115c" stop-opacity="0.94"/><stop offset="100%" stop-color="#160529" stop-opacity="0.98"/></radialGradient>
      <linearGradient id="goldAccentGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe28a"/><stop offset="50%" stop-color="#db9c25"/><stop offset="100%" stop-color="#8f5c0c"/></linearGradient>
      <linearGradient id="hourglassSandGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff3b7f"/><stop offset="50%" stop-color="#9346ff"/><stop offset="100%" stop-color="#2b86ff"/></linearGradient>
      <radialGradient id="clothPouchGrad" cx="42%" cy="35%" r="65%"><stop offset="0%" stop-color="#f6e8d2"/><stop offset="65%" stop-color="#d7bc99"/><stop offset="100%" stop-color="#9e805d"/></radialGradient>
      <radialGradient id="talismanStoneGrad" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ebb262"/><stop offset="60%" stop-color="#ad702a"/><stop offset="100%" stop-color="#633a0e"/></radialGradient>
    </defs>

    <rect x="0" y="0" width="800" height="500" fill="#140b06"/>

    <image class="br-room-layer room-off" href="scenes/room_light_off.png" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.setAttribute('href','assets/scenes/room_light_off.png');}" x="0" y="25" width="800" height="450" preserveAspectRatio="xMidYMid slice"/>
    <image class="br-room-layer room-on" href="scenes/room_light_on.png" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.setAttribute('href','assets/scenes/room_light_on.png');}" x="0" y="25" width="800" height="450" preserveAspectRatio="xMidYMid slice"/>

    <g clip-path="url(#brWindowClip)">
      <rect class="night-layer" x="225" y="50" width="350" height="290" fill="url(#skyNightGrad)"/>
      <rect class="day-layer" x="225" y="50" width="350" height="290" fill="url(#skyDayGrad)"/>
      <image class="day-layer br-photo-drift" href="scenes/room_day.png" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.setAttribute('href','assets/scenes/room_day.png');}" x="220" y="50" width="360" height="290" preserveAspectRatio="xMidYMid slice"/>
      <image class="night-layer br-photo-drift" href="scenes/room_night.png" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.setAttribute('href','assets/scenes/room_night.png');}" x="220" y="50" width="360" height="290" preserveAspectRatio="xMidYMid slice"/>
      ${dayVectorSky}
      ${nightVectorSky}
      ${skillStarsSvg}
      ${buildWindowWeatherSvg(atmoMode)}
      <path d="M258 210 L300 170 L276 260 L324 218 M478 200 L520 165 L495 250 L544 212" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>
    </g>
    ${windowMullionsSvg}

    ${roomAtmoSvg}
    <rect class="br-lights-off-veil" x="0" y="25" width="800" height="450" fill="#060918" style="mix-blend-mode:multiply;" pointer-events="none"/>
    ${floorLightBeamSvg}
    ${dustMotesSvg}

    <g id="wallCalendar" style="cursor:pointer;" onclick="window.openMonthCalendar && window.openMonthCalendar()">
      <polyline points="82,158 102,135 124,166" fill="none" stroke="#d98a26" stroke-width="2.5"/><circle cx="102" cy="135" r="3.5" fill="#ffd269"/>
      <polygon points="74,154 128,164 128,234 74,224" fill="#f7f7f9"/><polygon points="74,154 128,164 128,180 74,170" fill="#d92b2b"/>
      <text x="101" y="170" fill="#fff" font-size="9.5" font-weight="800" text-anchor="middle" transform="rotate(10.5,101,170)">${calMonth}</text>
      <text x="101" y="207" fill="#141824" font-size="25" font-weight="900" text-anchor="middle" transform="rotate(10.5,101,207)">${calDay}</text>
      <text x="101" y="224" fill="#475066" font-size="9.5" font-weight="700" text-anchor="middle" transform="rotate(10.5,101,224)">${calWd}</text>
    </g>

    ${sculpturesSvg}

    <g id="esotericPouchGroup" class="${pouchOpen ? "is-open" : "is-closed"}" role="button" tabindex="0">
      <g id="pouchClosedView" transform="translate(400, 444) scale(1.02)">
        <ellipse cx="${(shadowDx * 0.4).toFixed(1)}" cy="11" rx="29" ry="${(8 * shadowScaleY).toFixed(1)}" fill="#08060f" opacity="0.58"/>
        <path d="M -21,8 C -25,-4 -16,-15 -10,-20 L 10,-20 C 16,-15 25,-4 21,8 C 16,13 -16,13 -21,8 Z" fill="url(#clothPouchGrad)" stroke="#9e805d" stroke-width="1.2"/>
        <path d="M -10,-20 L -16,-32 Q -6,-36 0,-32 Q 6,-36 16,-32 L 10,-20 Z" fill="#5b248c" stroke="#f6e8d2" stroke-width="1.3"/>
        <path d="M -12,-20 Q 0,-16 12,-20" fill="none" stroke="url(#goldAccentGrad)" stroke-width="4" stroke-linecap="round"/>
      </g>
      <g id="pouchOpenView" transform="translate(432, 442) scale(1.02)">
        <ellipse cx="${(shadowDx * 0.4).toFixed(1)}" cy="12" rx="38" ry="${(9 * shadowScaleY).toFixed(1)}" fill="#08060f" opacity="0.58"/>
        <path d="M -32,-14 C -12,-26 16,-22 26,-5 C 31,5 21,15 4,15 C -15,15 -29,8 -36,0 Z" fill="url(#clothPouchGrad)" stroke="#9e805d" stroke-width="1.2"/>
        <ellipse cx="-34" cy="-5" rx="11" ry="15" transform="rotate(-14, -34, -5)" fill="#4a1878" stroke="#f6e8d2" stroke-width="1.6"/>
      </g>
      <g class="talisman-stone ${pouchOpen ? "is-fallen" : ""}" style="--from-x:396px;--from-y:436px;--to-x:372px;--to-y:438px;--rot:-12deg;"><ellipse cx="0" cy="0" rx="9.5" ry="6.8" fill="url(#talismanStoneGrad)" stroke="#5c3714" stroke-width="1"/><path d="M -2.5,0 A 2.5,2.5 0 1,1 2.5,0 A 4.5,3.5 0 1,1 -4.5,-1" fill="none" stroke="#ffe47a" stroke-width="1.3"/></g>
      <g class="talisman-stone ${pouchOpen ? "is-fallen" : ""}" style="--from-x:396px;--from-y:436px;--to-x:351px;--to-y:441px;--rot:10deg;"><ellipse cx="0" cy="0" rx="10" ry="7" fill="url(#talismanStoneGrad)" stroke="#5c3714" stroke-width="1"/><path d="M -2.5,0 A 2.5,2.5 0 1,1 2.5,0 A 4.5,3.5 0 1,1 -4.5,-1" fill="none" stroke="#ffe47a" stroke-width="1.3"/></g>
    </g>

    <g id="esotericPiggy" style="cursor:pointer;" transform="translate(152, 405) scale(0.98)">
      <ellipse cx="${(shadowDx * 0.7).toFixed(1)}" cy="34" rx="50" ry="${(12 * shadowScaleY).toFixed(1)}" fill="#07050c" opacity="0.65"/>
      <g class="anim-piggy-inner">
        <rect x="-30" y="17" width="13" height="16" rx="5" fill="url(#goldAccentGrad)"/><rect x="13" y="17" width="13" height="16" rx="5" fill="url(#goldAccentGrad)"/>
        <ellipse cx="0" cy="0" rx="45" ry="33" fill="url(#piggyShellGrad)" stroke="url(#goldAccentGrad)" stroke-width="3.2"/>
        <circle cx="-4" cy="2" r="19.5" fill="url(#piggyDomeGrad)" stroke="url(#goldAccentGrad)" stroke-width="2.8"/>
        <ellipse cx="-8" cy="13" rx="6.5" ry="2.6" fill="#ffd25a"/><ellipse cx="2" cy="14" rx="6.5" ry="2.6" fill="#ffc436"/><ellipse cx="-3" cy="9" rx="6.5" ry="2.6" fill="#ffe38a"/>
        <circle cx="27" cy="-8" r="6" fill="#9c4dff" stroke="url(#goldAccentGrad)" stroke-width="1.6"/>
        <ellipse cx="44" cy="4" rx="10" ry="13" fill="url(#goldAccentGrad)" stroke="#8f5c0c" stroke-width="1.4"/>
      </g>
    </g>

    <g id="esotericHourglass" style="cursor:pointer;" transform="translate(646, 396) scale(0.98)">
      <ellipse cx="${(shadowDx * 0.7).toFixed(1)}" cy="52" rx="44" ry="${(11 * shadowScaleY).toFixed(1)}" fill="#07050c" opacity="0.65"/>
      <rect x="-32" y="-44" width="6" height="88" fill="url(#goldAccentGrad)"/><rect x="26" y="-44" width="6" height="88" fill="url(#goldAccentGrad)"/>
      <path d="M -23,-42 C -23,-14 -4,-6 -4,0 C -4,6 -23,14 -23,42 L 23,42 C 23,14 4,6 4,0 C 4,-6 23,-14 23,-42 Z" fill="#b8d8ff" fill-opacity="0.16" stroke="#fff" stroke-opacity="0.55" stroke-width="1.5"/>
      <path d="M -18,-22 Q 0,-18 18,-22 C 14,-9 4,-4 0,-2 C -4,-4 -14,-9 -18,-22 Z" fill="url(#hourglassSandGrad)"/>
      <line x1="0" y1="2" x2="0" y2="30" stroke="#c86bff" stroke-width="2" class="anim-sand"/>
      <path d="M -20,41 Q 0,22 20,41 Z" fill="url(#hourglassSandGrad)"/>
      <ellipse cx="0" cy="-46" rx="38" ry="8" fill="url(#goldAccentGrad)"/><ellipse cx="0" cy="48" rx="40" ry="9" fill="url(#goldAccentGrad)"/>
    </g>

    <rect class="br-light-toggle" x="4" y="340" width="62" height="92" rx="14" fill="rgba(255,255,255,0.001)" style="cursor:pointer;"/>
    <rect class="br-light-toggle" x="42" y="240" width="54" height="65" rx="12" fill="rgba(255,255,255,0.001)" style="cursor:pointer;"/>
    <rect class="br-light-toggle" x="154" y="260" width="40" height="44" rx="10" fill="rgba(255,255,255,0.001)" style="cursor:pointer;"/>
    <rect class="br-light-toggle" x="704" y="302" width="88" height="86" rx="14" fill="rgba(255,255,255,0.001)" style="cursor:pointer;"/>`;
  }
  function buildSoilDepositSvg(soilY, soilObjects) {
    if (!soilObjects) return "";
    const items = [], maxPerType = 8;
    const addType = (count, kind) => {
      const n = Math.min(maxPerType, Math.max(0, Math.round(Number(count) || 0)));
      for (let i = 0; i < n; i++) {
        const seeds = { butt: 13.7, cap: 35.4, pebble: 41.3, shell: 57.9, wrapper: 73.1, banana: 83.7, tissue: 103.9, chip: 121.3, custom: 139.7 };
        const s = Math.sin((i + 1) * (seeds[kind] || 17.3)) * 9999;
        const r = s - Math.floor(s), sx = Math.round((r - 0.5) * 48), sy = soilY + Math.round(Math.cos(i * 3.1) * 2.4);
        if (kind === "butt") items.push(`<g transform="translate(${sx},${sy}) rotate(${Math.round((r - 0.5) * 55)})"><rect x="-3.8" y="-1.1" width="3.8" height="2.2" rx="0.6" fill="#d97706"/><rect x="0" y="-1.1" width="3.0" height="2.2" fill="#f8fafc"/><rect x="2.6" y="-1.1" width="1.1" height="2.2" rx="0.4" fill="#334155"/></g>`);
        else if (kind === "cap") items.push(`<g transform="translate(${sx},${sy})"><circle cx="0" cy="0" r="3.4" fill="#7e22ce" stroke="#f3e8ff" stroke-width="0.65" stroke-dasharray="1.1 0.8"/><circle cx="0" cy="0" r="1.9" fill="#581c87"/></g>`);
        else if (kind === "wrapper") items.push(`<g transform="translate(${sx},${sy}) rotate(${Math.round((r - 0.5) * 65)})"><polygon points="-4.5,1.5 -1.5,-2.5 4.2,-1.2 2.5,2.5 -2.5,2.2" fill="#f59e0b" stroke="#92400e" stroke-width="0.5"/><line x1="-2" y1="-1" x2="2" y2="1" stroke="#fef3c7" stroke-width="0.6"/></g>`);
        else if (kind === "banana") items.push(`<g transform="translate(${sx},${sy}) rotate(${Math.round((r - 0.5) * 48)})"><path d="M-4.6 0.8 C-1.6 3.5, 2.2 2.8, 4.6 -1.4 C3.2 -2.2, -0.4 -0.4, -4.6 0.8 Z" fill="#fef9c3" stroke="#eab308" stroke-width="0.45"/><circle cx="-3.6" cy="0.6" r="0.6" fill="#fef08a"/></g>`);
        else if (kind === "tissue") items.push(`<g transform="translate(${sx},${sy}) rotate(${Math.round((r - 0.5) * 70)})"><path d="M-4 1.5 L-2 -2.5 L2 -1.8 L4.2 1.8 L0.5 2.8 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.55"/><line x1="-1.5" y1="-1" x2="1" y2="1.5" stroke="#cbd5e1" stroke-width="0.5"/></g>`);
        else if (kind === "chip") items.push(`<g transform="translate(${sx},${sy})"><circle cx="0" cy="0" r="3.6" fill="#09090b" stroke="#ff2d55" stroke-width="0.85" stroke-dasharray="1.2 0.8"/><circle cx="0" cy="0" r="1.6" fill="#881337"/></g>`);
        else if (kind === "custom") items.push(`<g transform="translate(${sx},${sy})"><polygon points="0,-3.5 3.5,0 0,3.5 -3.5,0" fill="#a855f7" stroke="#f3e8ff" stroke-width="0.6"/></g>`);
        else if (kind === "pebble") items.push(`<g transform="translate(${sx},${sy}) rotate(${Math.round((r - 0.5) * 40)})"><ellipse cx="0" cy="0" rx="3.5" ry="2.4" fill="#b43c29" stroke="#7c2d12" stroke-width="0.45"/><path d="M-2.2 -0.6 Q0 0.8 2.4 -0.3" stroke="rgba(254,226,226,0.6)" stroke-width="0.55" fill="none"/></g>`);
        else items.push(`<g transform="translate(${sx},${sy}) rotate(${Math.round((r - 0.5) * 32)})"><path d="M-4.2 1.2 Q-4.6 -1.4 -2.2 -2.6 Q0 -3.4 2.2 -2.6 Q4.6 -1.4 4.2 1.2 L1.6 2.8 L-1.6 2.8 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="0.5"/><line x1="-2.2" y1="-2.2" x2="-1.0" y2="2.4" stroke="#cbd5e1" stroke-width="0.45"/><line x1="0" y1="-3.0" x2="0" y2="2.6" stroke="#cbd5e1" stroke-width="0.45"/><line x1="2.2" y1="-2.2" x2="1.0" y2="2.4" stroke="#cbd5e1" stroke-width="0.45"/></g>`);
      }
    };
    addType(soilObjects.butts, "butt"); addType(soilObjects.caps, "cap");
    addType(soilObjects.wrappers, "wrapper"); addType(soilObjects.bananas, "banana");
    addType(soilObjects.tissues, "tissue"); addType(soilObjects.chips, "chip"); addType(soilObjects.custom, "custom");
    addType(soilObjects.pebbles, "pebble"); addType(soilObjects.shells, "shell");
    return items.join("");
  }

  function buildSnowflakeSvg(x, y, sc = 1) {
    return `<g transform="translate(${x},${y}) scale(${sc})" class="frost-snow-anim" stroke="#e0f2fe" stroke-width="1.35" stroke-linecap="round" filter="drop-shadow(0 0 6px #7dd3fc)">
      <line x1="0" y1="-7.5" x2="0" y2="7.5"/><line x1="-6.5" y1="-3.7" x2="6.5" y2="3.7"/><line x1="-6.5" y1="3.7" x2="6.5" y2="-3.7"/>
      <path d="M-1.9 -4.8 L0 -3.0 L1.9 -4.8 M-1.9 4.8 L0 3.0 L1.9 4.8 M-4.9 -1.2 L-2.9 -1.7 L-3.4 -3.7 M4.9 1.2 L2.9 1.7 L3.4 3.7 M-4.9 1.2 L-2.9 1.7 L-3.4 3.7 M4.9 -1.2 L2.9 -1.7 L3.4 -3.7" fill="none" stroke="#ffffff" stroke-width="0.95"/>
      <circle cx="0" cy="0" r="1.5" fill="#ffffff" stroke="none"/>
    </g>`;
  }

  function buildColdAuraAndIcicles(stageIdx, potRimY = 16, isFreezing = false) {
    const rimW = stageIdx >= 3 ? 38 : 34;
    const potIcicles = `<path d="M${-rimW + 1} ${potRimY + 1} L${-rimW + 3} ${potRimY + 13} L${-rimW + 7} ${potRimY + 2} L-24 ${potRimY + 17} L-20 ${potRimY + 3} L-14 ${potRimY + 11} L-10 ${potRimY + 3} L-4 ${potRimY + 19} L1 ${potRimY + 3} L7 ${potRimY + 14} L12 ${potRimY + 3} L19 ${potRimY + 18} L24 ${potRimY + 2} L${rimW - 6} ${potRimY + 12} L${rimW - 2} ${potRimY + 1} Z" fill="url(#gd_icicle)" stroke="rgba(255,255,255,0.88)" stroke-width="0.7" opacity="0.96"/>`;

    let leafIcicles = "";
    if (stageIdx === 1) {
      leafIcicles = `<path d="M-21 -12 L-19 2 L-16.5 -12 M21 -14 L19 0 L16.5 -14 M-13 -13 L-11.5 -3 L-10 -13 M13 -15 L11.5 -5 L10 -15" fill="url(#gd_icicle)" stroke="#e0f2fe" stroke-width="0.65" opacity="0.95"/>`;
    } else if (stageIdx === 2) {
      leafIcicles = `<path d="M-38 -17 L-36 -2 L-33 -17 M-25 -15 L-23 -3 L-20 -15 M38 -19 L36 -4 L33 -19 M25 -16 L23 -4 L20 -16 M-33 -46 L-31 -32 L-28 -46 M33 -48 L31 -34 L28 -48 M-16 -64 L-14 -51 L-12 -64" fill="url(#gd_icicle)" stroke="#e0f2fe" stroke-width="0.65" opacity="0.95"/>`;
    } else if (stageIdx >= 3) {
      leafIcicles = `<path d="M-54 -60 L-52 -43 L-49 -60 M-32 -52 L-30 -36 L-27 -52 M32 -54 L30 -38 L27 -54 M54 -62 L52 -45 L49 -62" fill="url(#gd_icicle)" stroke="#e0f2fe" stroke-width="0.65" opacity="0.94"/>`;
    }

    const tableFrost = `<ellipse cx="0" cy="57" rx="64" ry="11" fill="url(#gd_frost_table)" opacity="0.92"/><ellipse cx="0" cy="54" rx="41" ry="6.2" fill="rgba(224,242,254,0.52)" stroke="rgba(186,230,253,0.45)" stroke-width="0.8"/>`;

    const mistPlumes = `
      <g class="cold-aura-swirl" pointer-events="none">
        <ellipse cx="0" cy="-14" rx="66" ry="86" fill="url(#gd_cold_aura)"/>
        <path d="M-50 48 C-64 14, -44 -14, -32 -44 C-20 -72, -36 -96, -12 -118 C6 -134, 34 -120, 28 -90 C22 -62, 54 -36, 50 10 C46 38, 30 52, 0 54 C-26 54, -42 52, -50 48 Z" fill="url(#gd_cold_mist)" opacity="${isFreezing ? "0.94" : "0.78"}"/>
        <path d="M-38 44 C-50 14, -32 -14, -14 -40 C4 -66, -12 -92, 12 -114 C24 -92, 14 -64, 28 -38 C42 -10, 44 22, 32 44 Z" fill="rgba(186,230,253,0.24)"/>
        <path d="M-36 38 C-54 10, -40 -22, -22 -48 C-6 -72, -22 -96, 2 -116" fill="none" stroke="rgba(224,242,254,0.52)" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M36 40 C52 12, 38 -20, 22 -46 C8 -70, 26 -92, 8 -114" fill="none" stroke="rgba(125,211,252,0.48)" stroke-width="2.0" stroke-linecap="round"/>
      </g>`;

    const snowflakes = `
      <g pointer-events="none">
        ${buildSnowflakeSvg(-44, -56, 0.90)}
        ${buildSnowflakeSvg(48, -42, 0.95)}
        ${buildSnowflakeSvg(-54, -2, 0.84)}
        ${buildSnowflakeSvg(52, 16, 0.86)}
        ${buildSnowflakeSvg(-40, 36, 0.72)}
        ${isFreezing ? `${buildSnowflakeSvg(0, -88, 1.02)}${buildSnowflakeSvg(42, 38, 0.80)}` : ""}
      </g>`;
    return { back: `${tableFrost}${mistPlumes}`, front: `${potIcicles}${leafIcicles}${snowflakes}` };
  }

  function buildHotGoldenAura() {
    const tableWarm = `<ellipse cx="0" cy="57" rx="64" ry="11" fill="url(#gd_hot_table)" opacity="0.90"/><ellipse cx="0" cy="54" rx="40" ry="6" fill="rgba(253,224,71,0.34)"/>`;
    const bigAura = `
      <g pointer-events="none">
        <ellipse cx="0" cy="-14" rx="66" ry="86" fill="url(#gd_hot_aura)"/>
        <g class="hot-aura-wave">
          <path d="M-48 48 C-64 12, -48 -24, -36 -54 C-24 -84, -28 -110, -6 -130 C6 -104, 20 -124, 28 -104 C40 -78, 58 -46, 50 10 C46 38, 32 52, 0 54 C-28 54, -40 52, -48 48 Z" fill="url(#gd_hot_wave)" opacity="0.82"/>
        </g>
        <g class="hot-aura-wave-2">
          <path d="M-36 46 C-48 16, -34 -16, -22 -46 C-10 -74, -14 -98, 6 -116 C16 -90, 30 -66, 34 -32 C38 4, 34 34, 24 48 Z" fill="url(#gd_hot_inner)" opacity="0.64"/>
          <path d="M-34 36 C-48 10, -34 -24, -18 -56 C-6 -80, -16 -104, 0 -122" fill="none" stroke="rgba(253,224,71,0.52)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M34 38 C48 10, 34 -24, 18 -56 C8 -78, 18 -100, 4 -116" fill="none" stroke="rgba(251,146,60,0.48)" stroke-width="2.0" stroke-linecap="round"/>
        </g>
      </g>`;
    const embers = `
      <g pointer-events="none" fill="#fef08a" filter="drop-shadow(0 0 5px #f59e0b)">
        <circle cx="-42" cy="-36" r="1.8" class="hot-ember-rise" style="animation-delay:0s;"/>
        <circle cx="44" cy="-44" r="1.6" class="hot-ember-rise" style="animation-delay:0.55s;"/>
        <circle cx="-48" cy="12" r="1.5" class="hot-ember-rise" style="animation-delay:1.1s;"/>
        <circle cx="48" cy="8" r="1.8" class="hot-ember-rise" style="animation-delay:1.65s;"/>
        <circle cx="0" cy="-76" r="1.7" class="hot-ember-rise" style="animation-delay:0.85s;"/>
        <circle cx="-24" cy="-62" r="1.3" class="hot-ember-rise" style="animation-delay:2.05s;"/>
        <circle cx="26" cy="-66" r="1.4" class="hot-ember-rise" style="animation-delay:0.3s;"/>
      </g>`;
    return { back: `${tableWarm}${bigAura}`, front: `${embers}` };
  }

  function buildPlantMarkup(stageIdx, moodObj, soilObjects, darkModeState = "none", shadowShiftX = 0, hasDirectionalLight = true) {
    const mood = (typeof moodObj === "object" && moodObj !== null) ? moodObj : { isDead: Boolean(moodObj), isDying: false, isCold: false, isFreezing: false, isWarm: false, isFire: false, isHot: false };
    const isBlackout = darkModeState === "blackout", isFlicker = darkModeState === "flicker";
    const isDead = Boolean(mood.isDead) && !isBlackout && stageIdx >= 0;
    const isFreezing = Boolean(mood.isFreezing) && !isDead && !isBlackout && stageIdx >= 0;
    const isCold = Boolean(mood.isCold) && !isFreezing && !isDead && !isBlackout && stageIdx >= 0;
    const isFire = (Boolean(mood.isFire) || (Boolean(mood.isHot) && !Boolean(mood.isWarm))) && !isDead && !isBlackout && stageIdx >= 0;
    const isWarm = Boolean(mood.isWarm) && !isFire && !isDead && !isBlackout && stageIdx >= 0;
    const isDying = (Boolean(mood.isDying) || Boolean(mood.isLowLight)) && !isDead && !isFreezing && !isFire && !isCold && !isWarm && !isBlackout && stageIdx >= 0;

    const l1 = isBlackout ? "#13221a" : (isDead ? "#6b7280" : (isFreezing ? "url(#gd_leaf_cold1)" : (isCold ? "url(#gd_leaf_cool1)" : (isFire ? "url(#gd_leaf_hot1)" : ((isWarm || isDying) ? "url(#gd_leaf_dying1)" : "url(#gd_leaf1)")))));
    const l2 = isBlackout ? "#1b2e23" : (isDead ? "#4b5563" : (isFreezing ? "url(#gd_leaf_cold2)" : (isCold ? "url(#gd_leaf_cool2)" : (isFire ? "url(#gd_leaf_hot2)" : ((isWarm || isDying) ? "url(#gd_leaf_dying2)" : "url(#gd_leaf2)")))));
    const leafStroke = isBlackout ? "stroke='#2d4a3a' stroke-width='0.9'" : (isFreezing ? "stroke='#e0f2fe' stroke-width='1.0'" : (isCold ? "stroke='#bae6fd' stroke-width='0.95'" : (isFire ? "stroke='#fde047' stroke-width='0.95'" : (isWarm ? "stroke='#fef08a' stroke-width='0.8'" : ""))));
    const stemCol = isBlackout ? "#223426" : (isDead ? "#4b5563" : (isFreezing ? "#38bdf8" : (isCold ? "#0284c7" : (isFire ? "#ca8a04" : ((isWarm || isDying) ? "#854d0e" : "#4d7c0f")))));
    const potFill = isBlackout ? "#191826" : "url(#gd_pot)", potStroke = isBlackout ? "#475569" : (isFreezing ? "#bae6fd" : (isCold ? "#7dd3fc" : (isFire ? "#fde68a" : "#d6cfc2"))), saucerFill = isBlackout ? "#141320" : "#a46d42", soilFill = isBlackout ? "#0d0b14" : "#3e200e";
    const pf = isDead ? "filter='grayscale(0.82) brightness(0.74)'" : (isFire ? "filter='drop-shadow(0 0 8px rgba(251,146,60,0.68))'" : (isFreezing ? "filter='drop-shadow(0 0 8px rgba(56,189,248,0.64))'" : (isCold ? "filter='drop-shadow(0 0 5px rgba(56,189,248,0.38))'" : ((isWarm || isDying) ? "filter='saturate(0.92) brightness(0.96)'" : ""))));
    const soilY = (stageIdx <= 0) ? 20 : (stageIdx === 1 ? 16 : 12), soilHtml = isBlackout ? "" : buildSoilDepositSvg(soilY, soilObjects);
    const shX = hasDirectionalLight ? Math.round(shadowShiftX) : 0, shRx = (stageIdx >= 3 ? 46 : 42) + Math.round(Math.abs(shX) * 0.44);

    const potShadow = isBlackout
      ? `<ellipse cx="0" cy="58" rx="44" ry="8.5" fill="rgba(0,0,0,0.78)"/>`
      : (isFlicker
        ? `<g class="horror-flicker" transform="translate(5,61) rotate(3.5)"><ellipse cx="0" cy="0" rx="46" ry="11" fill="rgba(0,0,0,0.72)"/><ellipse cx="-2" cy="-1.5" rx="35" ry="7.5" fill="rgba(0,0,0,0.48)"/></g>`
        : (hasDirectionalLight
          ? `<g><ellipse cx="${shX}" cy="60" rx="${shRx}" ry="10.5" fill="rgba(0,0,0,0.64)"/><ellipse cx="${Math.round(shX * 0.55)}" cy="58.5" rx="${Math.round(shRx * 0.72)}" ry="7.5" fill="rgba(0,0,0,0.44)"/></g>`
          : `<ellipse cx="0" cy="58" rx="42" ry="8" fill="rgba(0,0,0,0.52)"/>`));

    const potShadeOverlay = (!isBlackout && !isFlicker && hasDirectionalLight && Math.abs(shX) > 3)
      ? (shX > 0 ? `<path d="M0 20 L34 20 C34 20 30 48 20 54 L0 54 Z" fill="rgba(0,0,0,${Math.min(0.34, 0.10 + Math.abs(shX) * 0.0046).toFixed(2)})"/>` : `<path d="M-34 20 L0 20 L0 54 L-20 54 C-30 48 -34 20 -34 20 Z" fill="rgba(0,0,0,${Math.min(0.34, 0.10 + Math.abs(shX) * 0.0046).toFixed(2)})"/>`) : "";

    const coldFx = isFreezing ? buildColdAuraAndIcicles(stageIdx, soilY, true) : { back: "", front: "" };
    const hotFx = isFire ? buildHotGoldenAura() : { back: "", front: "" };
    const isWilted = isDying || isWarm || isFire || isFreezing;
    const droopRot = isWilted ? "transform='scale(1, 0.90) translate(0, 5)'" : (isCold ? "transform='scale(0.80, 0.98) translate(0, 1)'" : "");

    let inner = "";
    if (stageIdx === -1) {
      inner = `${potShadow}<ellipse cx="0" cy="54" rx="38" ry="6" fill="${saucerFill}" stroke="${isBlackout?"#334155":"none"}"/><path d="M-34 20 C-34 20 -30 48 -20 54 L20 54 C30 48 34 20 34 20 Z" fill="${potFill}" stroke="${potStroke}" stroke-width="${isBlackout?"1.4":"1"}"/>${potShadeOverlay}<ellipse cx="0" cy="20" rx="34" ry="7" fill="${soilFill}" stroke="${isBlackout?"#334155":"none"}"/>${soilHtml}`;
    } else if (stageIdx === 0) {
      inner = `${coldFx.back}${hotFx.back}${potShadow}<ellipse cx="0" cy="54" rx="38" ry="6" fill="${saucerFill}" stroke="${isBlackout?"#334155":"none"}"/><path d="M-34 20 C-34 20 -30 48 -20 54 L20 54 C30 48 34 20 34 20 Z" fill="${potFill}" stroke="${potStroke}" stroke-width="${isBlackout?"1.4":"1"}"/>${potShadeOverlay}<ellipse cx="0" cy="20" rx="34" ry="7" fill="${soilFill}" stroke="${isBlackout?"#334155":"none"}"/>${soilHtml}<g ${pf}><ellipse cx="0" cy="14" rx="11" ry="7" transform="rotate(-12)" fill="${isBlackout?"#292524":(isDead?"#64748b":((isWarm||isDying)?"#eab308":(isCold?"#38bdf8":"url(#gd_seed)")))}" stroke="${potStroke}"/></g>${coldFx.front}${hotFx.front}`;
    } else if (stageIdx === 1) {
      const s1Leaves = isCold
        ? `<path d="M0 -8 C-11 -13 -15 -27 -5 -37 C-1 -28 -1 -16 0 -8 Z" fill="${l1}" ${leafStroke}/><path d="M0 -10 C11 -15 15 -29 5 -39 C1 -30 1 -18 0 -10 Z" fill="${l2}" ${leafStroke}/>`
        : `<path d="M0 -8 C-16 -12 -28 ${isWilted ? "-6" : "-26"} -16 ${isWilted ? "-14" : "-34"} C-4 ${isWilted ? "-14" : "-28"} -1 -16 0 -8 Z" fill="${l1}" ${leafStroke}/><path d="M0 -10 C16 -14 28 ${isWilted ? "-8" : "-28"} 16 ${isWilted ? "-16" : "-36"} C4 ${isWilted ? "-16" : "-30"} 1 -18 0 -10 Z" fill="${l2}" ${leafStroke}/>`;
      inner = `${coldFx.back}${hotFx.back}${potShadow}<ellipse cx="0" cy="54" rx="38" ry="6" fill="${saucerFill}" stroke="${isBlackout?"#334155":"none"}"/><path d="M-34 16 C-34 16 -30 48 -20 54 L20 54 C30 48 34 16 34 16 Z" fill="${potFill}" stroke="${potStroke}" stroke-width="1.3"/>${potShadeOverlay}<ellipse cx="0" cy="16" rx="34" ry="7" fill="${soilFill}" stroke="${isBlackout?"#334155":"none"}"/>${soilHtml}
        <g ${pf}><g class="sway" style="transform-origin:0px 16px;"><g ${droopRot}>
          <path d="M0 16 L0 -18" stroke="${stemCol}" stroke-width="4.5" stroke-linecap="round"/>
          ${s1Leaves}
        </g></g></g>${coldFx.front}${hotFx.front}`;
    } else if (stageIdx === 2) {
      inner = `${coldFx.back}${hotFx.back}${potShadow}
        <g transform="translate(-110,-165) scale(0.44)">
          <defs>
            <linearGradient id="s3_woodBase" x1="0" y1="0" x2="1" y2="0.15"><stop offset="0%" stop-color="#e3a45f"/><stop offset="50%" stop-color="#c98542"/><stop offset="100%" stop-color="#784216"/></linearGradient>
            <linearGradient id="s3_potBody" x1="0" y1="0" x2="1" y2="0.08"><stop offset="0%" stop-color="#fffdf8"/><stop offset="40%" stop-color="#f7ebd8"/><stop offset="100%" stop-color="#b89878"/></linearGradient>
            <linearGradient id="s3_leafL" x1="0" y1="0.1" x2="1" y2="0.9"><stop offset="0%" stop-color="#f2ff85"/><stop offset="40%" stop-color="#9ef01a"/><stop offset="100%" stop-color="#2b7a14"/></linearGradient>
            <linearGradient id="s3_leafR" x1="0.85" y1="0" x2="0.15" y2="1"><stop offset="0%" stop-color="#e4ff6b"/><stop offset="40%" stop-color="#80ed26"/><stop offset="100%" stop-color="#266e11"/></linearGradient>
          </defs>
          <path d="M 102,486 L 102,502 C 102,520 398,520 398,502 L 398,486 C 398,504 102,504 102,486 Z" fill="url(#s3_woodBase)" stroke="#5c310e" stroke-width="1.4"/>
          <ellipse cx="250" cy="486" rx="148" ry="22" fill="#cf8a46" stroke="#754116" stroke-width="1.4"/>
          <path d="M 152,374 L 175,456 C 178,468 322,468 325,456 L 348,374 Z" fill="url(#s3_potBody)" stroke="#9e7f63" stroke-width="1.5"/>
          <path d="M 142,344 C 142,364 358,364 358,344 L 354,370 C 352,385 148,385 146,370 Z" fill="#faefe0" stroke="#9e7f63" stroke-width="1.5"/>
          <ellipse cx="250" cy="346" rx="99" ry="16.5" fill="#542b0f"/>
          <g ${pf}><g class="sway" style="transform-origin:250px 346px;"><g ${droopRot}>
            <path d="M 244,346 C 245,305 247,245 249,192 L 255,192 C 254,245 256,305 257,346 Z" fill="#55a630" stroke="#1b540a" stroke-width="1.2"/>
            <path d="M 251,196 C 231,170 231,126 278,104 C 296,138 286,178 253,196 Z" fill="url(#s3_leafL)" stroke="#266e11" stroke-width="1.3"/>
            <path d="M 246,238 C 228,196 184,178 138,184 C 154,224 194,242 244,239 Z" fill="url(#s3_leafL)" stroke="#266e11" stroke-width="1.3"/>
            <path d="M 255,244 C 272,204 314,188 360,198 C 342,236 304,250 256,245 Z" fill="url(#s3_leafR)" stroke="#266e11" stroke-width="1.3"/>
            <path d="M 246,285 C 224,252 174,250 135,284 C 166,304 212,298 245,286 Z" fill="url(#s3_leafL)" stroke="#266e11" stroke-width="1.3"/>
            <path d="M 255,287 C 276,254 322,250 356,282 C 326,298 284,296 256,288 Z" fill="url(#s3_leafR)" stroke="#266e11" stroke-width="1.3"/>
          </g></g></g>
        </g>${coldFx.front}${hotFx.front}`;
    } else {
      const canopyScale = isCold ? "transform='scale(0.76, 1.02)'" : "";
      inner = `${coldFx.back}${hotFx.back}${potShadow}
        <g transform="translate(-126,-192) scale(0.42)">
          <defs>
            <linearGradient id="s4_saucer" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#9a4308"/><stop offset="50%" stop-color="#f38b2b"/><stop offset="100%" stop-color="#873805"/></linearGradient>
            <linearGradient id="s4_pot" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#d5be9c"/><stop offset="42%" stop-color="#fff8eb"/><stop offset="100%" stop-color="#b89166"/></linearGradient>
            <linearGradient id="s4_trunk" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#6b2c06"/><stop offset="58%" stop-color="#d96e18"/><stop offset="100%" stop-color="#8c3b07"/></linearGradient>
          </defs>
          <path d="M 196 604 L 196 620 C 196 635, 404 635, 404 620 L 404 604 Z" fill="url(#s4_saucer)" stroke="#5c2303" stroke-width="2"/>
          <ellipse cx="300" cy="604" rx="104" ry="20" fill="url(#s4_saucer)" stroke="#692904" stroke-width="2"/>
          <path d="M 212 522 C 216 565, 224 592, 232 603 C 242 614, 358 614, 368 603 C 376 592, 384 565, 388 522 Z" fill="url(#s4_pot)" stroke="#9e7952" stroke-width="2"/>
          <path d="M 204 494 L 204 516 C 204 533, 396 533, 396 516 L 396 494 Z" fill="#fbf0dc" stroke="#9e7f63" stroke-width="2"/>
          <ellipse cx="300" cy="494" rx="96" ry="18" fill="#4d2105"/>
          <g ${pf}><g class="sway" style="transform-origin:300px 494px;"><g ${droopRot}>
            <path d="M 268 498 C 260 475, 260 450, 274 426 C 288 402, 294 384, 282 366 C 264 344, 224 324, 198 310 L 210 294 C 238 308, 274 324, 298 338 C 312 345, 324 345, 336 334 C 350 320, 364 304, 376 290 L 394 304 C 376 326, 354 352, 342 374 C 352 396, 346 422, 332 444 C 320 464, 322 484, 338 498 Z" fill="url(#s4_trunk)" stroke="#542104" stroke-width="2.2"/>
            <g ${canopyScale}>
              <ellipse cx="300" cy="195" rx="125" ry="105" fill="#174508"/>
              <ellipse cx="182" cy="268" rx="112" ry="96" fill="#174508"/>
              <ellipse cx="418" cy="276" rx="108" ry="92" fill="#174508"/>
              <ellipse cx="300" cy="150" rx="95" ry="72" fill="${l1}"/>
              <ellipse cx="192" cy="238" rx="85" ry="66" fill="${l2}"/>
              <ellipse cx="408" cy="246" rx="82" ry="64" fill="${l1}"/>
              <ellipse cx="300" cy="108" rx="68" ry="48" fill="${l2}"/>
            </g>
          </g></g></g>
        </g>${coldFx.front}${hotFx.front}`;
    }
    return `<g id="gardenPlantTapTarget" style="cursor:pointer;" transform="translate(180,214)">${inner}</g>`;
  }
    function buildGardenWindowAndShutter(shutterLevel, windowLevel, mode, strikeBolt, darkModeState, controlsEditable = true) {
    if (darkModeState === "blackout" || darkModeState === "flicker") {
      return { sashHtml: "", slatsHtml: "", contrastOverlay: "", raysHtml: "", cordMarkup: "" };
    }

    const lvl = Math.max(0, Math.min(1, Number(shutterLevel) || 0));
    const wLvl = Math.max(0, Math.min(1, Number(windowLevel) || 0));
    const winX = 58, winW = 244;
    const cursorStyle = controlsEditable ? "grab" : "not-allowed";
    const lockAlpha = controlsEditable ? "1" : "0.74";

    const isFullClosed = lvl >= 0.90;
    const maxH = isFullClosed ? 256 : (lvl >= 0.65 ? 192 : (lvl >= 0.40 ? 128 : (lvl >= 0.15 ? 68 : 16)));
    const slitColor = mode === "morning" ? "#fef08a" : (mode === "night" ? "#e0f2fe" : (mode.includes("thunder") ? (strikeBolt ? "#ffffff" : "#94a3b8") : (mode === "rain-day" ? "#cbd5e1" : "#64748b")));
    const slatFill = mode === "morning" ? "#452715" : (mode === "night" ? "#161229" : (mode.includes("day") ? "#2d2a38" : "#0e101a"));
    const slatBorder = mode === "morning" ? "#261207" : "#090812";

    let slatsHtml = "", raysHtml = "", contrastOverlay = "";
    if (lvl > 0.12) {
      const slatStep = isFullClosed ? 12 : 13, slatH = isFullClosed ? 11.2 : 10.6;
      const count = Math.floor((maxH - 4) / slatStep);
      for (let i = 0; i < count; i++) {
        const y = 4 + i * slatStep, isCrooked = (i === 3 || i === 9), rot = isCrooked ? (i === 3 ? 1.55 : -1.25) : 0;
        const trans = isCrooked ? `transform="rotate(${rot} 180 ${y + 5})"` : "", slitH = isFullClosed ? (isCrooked ? 1.4 : 0.7) : (isCrooked ? 3.0 : 2.1);
        const slitOp = isFullClosed ? 0.28 : (mode === "morning" ? 0.88 : (mode === "night" ? 0.72 : 0.55));
        slatsHtml += `<rect x="${winX}" y="${y + slatH}" width="${winW}" height="${slitH}" fill="${slitColor}" opacity="${slitOp}"/>`;
        slatsHtml += `<g ${trans}><rect x="${winX}" y="${y}" width="${winW}" height="${slatH}" rx="1.2" fill="${slatFill}" stroke="${slatBorder}" stroke-width="0.85"/><line x1="${winX + 6}" y1="${y + 3}" x2="${winX + winW - 6}" y2="${y + 3}" stroke="rgba(255,255,255,0.09)" stroke-width="0.9"/></g>`;
      }
      slatsHtml += `<rect x="${winX - 1}" y="${maxH - 4}" width="${winW + 2}" height="7" rx="2" fill="${mode === "morning" ? "#2c160a" : "#0b0a14"}" stroke="${slitColor}" stroke-opacity="${isFullClosed ? "0.18" : "0.35"}" stroke-width="0.8"/>`;

      const beamCol = mode === "morning" ? "254, 240, 138" : (mode === "night" ? "224, 242, 254" : (strikeBolt ? "255, 255, 255" : "148, 163, 184"));
      const roomShadeOp = isFullClosed ? (mode === "morning" ? 0.68 : 0.76) : (lvl >= 0.65 ? (mode === "morning" ? 0.52 : 0.62) : (lvl >= 0.40 ? (mode === "morning" ? 0.30 : 0.38) : (mode === "morning" ? 0.14 : 0.20)));
      contrastOverlay = `<rect x="0" y="0" width="360" height="256" fill="rgba(4, 3, 10, ${roomShadeOp})" pointer-events="none"/><rect x="0" y="255" width="360" height="125" fill="rgba(3, 2, 8, ${(roomShadeOp * 0.88).toFixed(2)})" pointer-events="none"/>`;
      if (!isFullClosed) {
        const beamOp = mode === "morning" ? (lvl >= 0.65 ? 0.24 : 0.18) : (mode === "night" ? 0.15 : (strikeBolt ? 0.38 : 0.10));
        const slitY1 = Math.min(maxH - 14, 46), slitY2 = Math.min(maxH - 8, 104);
        raysHtml = `<g pointer-events="none"><polygon points="${winX + 12},${slitY1} ${winX + winW - 12},${slitY1} 338,${slitY1 + 115} 34,${slitY1 + 115}" fill="rgba(${beamCol},${(beamOp * 0.52).toFixed(2)})"/>${lvl >= 0.65 ? `<polygon points="${winX + 12},${slitY2} ${winX + winW - 12},${slitY2} 332,${slitY2 + 125} 42,${slitY2 + 125}" fill="rgba(${beamCol},${(beamOp * 0.45).toFixed(2)})"/>` : ""}<polygon points="${winX},${maxH + 3} ${winX + winW},${maxH + 3} 330,365 30,365" fill="rgba(${beamCol},${beamOp.toFixed(2)})"/><ellipse cx="180" cy="296" rx="${lvl >= 0.65 ? 88 : 115}" ry="28" fill="rgba(${beamCol},${(beamOp * 0.72).toFixed(2)})"/></g>`;
      } else raysHtml = `<line x1="${winX + 16}" y1="47" x2="${winX + winW - 16}" y2="47" stroke="rgba(${beamCol},0.22)" stroke-width="1.5" pointer-events="none"/>`;
    } else {
      slatsHtml = `<rect x="${winX}" y="0" width="${winW}" height="15" rx="2" fill="${slatFill}" stroke="${slatBorder}" stroke-width="1"/><line x1="${winX + 4}" y1="6" x2="${winX + winW - 4}" y2="6" stroke="rgba(255,255,255,0.12)" stroke-width="1.2"/>`;
    }

    const railY = Math.round(24 + wLvl * 230), sashTop = railY - 254, midY = sashTop + 127;
    const glassFill = mode === "morning" ? "rgba(186,230,253,0.14)" : "rgba(148,163,184,0.14)";
    const wLabel = wLvl >= 0.90 ? "0%" : (wLvl >= 0.65 ? "25%" : (wLvl >= 0.40 ? "50%" : (wLvl >= 0.15 ? "75%" : "100%")));
    const isRainGlass = mode.includes("rain") || mode.includes("thunder");
    const isSnowGlass = mode.includes("snow");
    const glassRainDrops = isRainGlass ? `
          <g opacity="0.55">
            <ellipse cx="98" cy="${sashTop + 88}" rx="1.2" ry="2.2" fill="#e0f2fe"/>
            <ellipse cx="136" cy="${sashTop + 142}" rx="1.4" ry="2.6" fill="#bae6fd"/>
            <ellipse cx="212" cy="${sashTop + 62}" rx="1.1" ry="2.0" fill="#e0f2fe"/>
            <ellipse cx="248" cy="${sashTop + 124}" rx="1.3" ry="2.4" fill="#bae6fd"/>
            <ellipse cx="272" cy="${sashTop + 196}" rx="1.2" ry="2.1" fill="#e0f2fe"/>
            <ellipse cx="116" cy="${sashTop + 198}" rx="1.0" ry="1.8" fill="#bae6fd"/>
          </g>` : (isSnowGlass ? `
          <g opacity="0.72">
            <path d="M60 ${sashTop + 252} Q120 ${sashTop + 245} 180 ${sashTop + 250} Q245 ${sashTop + 244} 298 ${sashTop + 252} L298 ${sashTop + 254} L60 ${sashTop + 254} Z" fill="#f8fafc"/>
            <circle cx="96" cy="${sashTop + 112}" r="1.4" fill="#ffffff" opacity="0.65"/>
            <circle cx="238" cy="${sashTop + 84}" r="1.6" fill="#e0f2fe" opacity="0.6"/>
            <circle cx="268" cy="${sashTop + 178}" r="1.3" fill="#ffffff" opacity="0.6"/>
          </g>` : "");
    const sashHtml = `
      <g id="gardenWindowHandleTarget" style="cursor:${cursorStyle};opacity:${lockAlpha};" pointer-events="all">
        <rect x="${winX}" y="0" width="${winW - 38}" height="52" fill="rgba(255,255,255,0.001)"/>
        <g clip-path="url(#gd_win_open_clip)">
          <rect x="${winX + 2}" y="${sashTop}" width="${winW - 4}" height="254" fill="${glassFill}" stroke="rgba(186,230,253,0.46)" stroke-width="1.4"/>
          <path d="M 80 ${sashTop + 44} L 116 ${sashTop + 36} L 84 ${sashTop + 76} L 124 ${sashTop + 68}" fill="none" stroke="rgba(255,255,255,0.26)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M 220 ${sashTop + 158} L 260 ${sashTop + 150} L 226 ${sashTop + 192} L 266 ${sashTop + 184}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
          ${glassRainDrops}
          <line x1="180" y1="${sashTop}" x2="180" y2="${railY}" stroke="#451a03" stroke-width="5.2"/>
          <line x1="${winX}" y1="${midY}" x2="${winX + winW}" y2="${midY}" stroke="#451a03" stroke-width="4.8"/>
        </g>
        <rect x="${winX - 2}" y="${railY - 12}" width="${winW - 34}" height="28" fill="rgba(255,255,255,0.001)"/>
        <rect x="${winX - 1}" y="${railY - 4}" width="${winW + 2}" height="11" rx="2.5" fill="url(#gd_wood_rail)" stroke="#451a03" stroke-width="1.1"/>
        <rect x="160" y="${railY - 2}" width="40" height="7" rx="3.5" fill="#d97706" stroke="#fef3c7" stroke-width="1"/>
        <rect x="74" y="${railY - 4}" width="26" height="11" rx="5.5" fill="rgba(9,7,18,0.90)" stroke="#7dd3fc" stroke-width="0.8"/>
        <text x="87" y="${railY + 3.6}" text-anchor="middle" fill="#bae6fd" font-size="6.0" font-weight="900" font-family="sans-serif">${wLabel}</text>
      </g>`;

    const cordX = 278, cordEndY = isFullClosed ? 228 : (lvl >= 0.65 ? 196 : (lvl >= 0.40 ? 148 : (lvl >= 0.15 ? 112 : 84)));
    const cordLabel = isFullClosed ? "0%" : (lvl >= 0.65 ? "25%" : (lvl >= 0.40 ? "50%" : (lvl >= 0.15 ? "75%" : "")));
    const cordMarkup = `
      <g id="gardenShutterCordTarget" style="cursor:${controlsEditable ? "pointer" : "not-allowed"};opacity:${lockAlpha};" onclick="window.cycleGardenShutter && window.cycleGardenShutter()">
        <rect x="${cordX - 18}" y="8" width="36" height="${cordEndY + 30}" fill="rgba(255,255,255,0.001)"/>
        <line x1="${cordX}" y1="8" x2="${cordX}" y2="${cordEndY}" stroke="#cbd5e1" stroke-width="2.4" stroke-dasharray="3 1.5"/>
        <rect x="${cordX - 5}" y="${cordEndY}" width="10" height="17" rx="4" fill="#d97706" stroke="#fef3c7" stroke-width="1.2"/>
        ${cordLabel ? `<rect x="${cordX - 13}" y="${cordEndY + 20}" width="26" height="12" rx="6" fill="rgba(9,7,18,0.88)" stroke="#fbbf24" stroke-width="0.9"/><text x="${cordX}" y="${cordEndY + 28.5}" text-anchor="middle" fill="#fef08a" font-size="6.5" font-weight="900" font-family="sans-serif">${cordLabel}</text>` : ""}
      </g>`;

    return { sashHtml, slatsHtml, contrastOverlay, raysHtml, cordMarkup };
  }

  function buildOutsideRainSvg(mode) {
    if (mode === "snowfall-day" || mode === "snowfall-night") {
      const isDay = mode.includes("day");
      const flakeCol = isDay ? "#ffffff" : "#e2e8f0";
      let flakes = "";
      for (let i = 0; i < 34; i++) {
        const s1 = Math.sin((i + 3) * 23.17) * 43758.5453, r1 = s1 - Math.floor(s1);
        const s2 = Math.sin((i + 7) * 61.91) * 43758.5453, r2 = s2 - Math.floor(s2);
        const x = Math.round(64 + r1 * 234);
        const delay = -(r2 * 2.8).toFixed(2);
        const tier = i % 3;
        const cls = tier === 0 ? "gd-snow-flake fast" : (tier === 1 ? "gd-snow-flake" : "gd-snow-flake slow");
        const rad = tier === 0 ? 2.1 : (tier === 1 ? 1.6 : 1.1);
        const op = tier === 0 ? 0.92 : (tier === 1 ? 0.72 : 0.52);
        flakes += `<circle cx="${x}" cy="0" r="${rad}" fill="${flakeCol}" opacity="${op}" class="${cls}" style="animation-delay:${delay}s;"/>`;
      }
      return `<g clip-path="url(#gd_win_open_clip)" pointer-events="none">
        <rect x="58" y="198" width="244" height="58" fill="url(#gd_rain_mist)" opacity="0.55"/>
        ${flakes}
      </g>`;
    }
    const isRain = mode === "rain-day" || mode === "rain-night" || mode === "thunder-day" || mode === "thunder-night";
    if (!isRain) return "";
    const isThunder = mode.includes("thunder");
    const isDay = mode.includes("day");
    const dropCol = isDay ? "#e0f2fe" : "#bae6fd";
    const farCol = isDay ? "#93c5fd" : "#7dd3fc";
    const total = isThunder ? 38 : 28;
    let drops = "";
    for (let i = 0; i < total; i++) {
      const s1 = Math.sin((i + 1) * 19.37) * 43758.5453, r1 = s1 - Math.floor(s1);
      const s2 = Math.sin((i + 11) * 73.13) * 43758.5453, r2 = s2 - Math.floor(s2);
      const x = Math.round(64 + r1 * 234);
      const delay = -(r2 * 1.15).toFixed(2);
      const tier = i % 3;
      const cls = tier === 0 ? "gd-rain-drop fast" : (tier === 1 ? "gd-rain-drop" : "gd-rain-drop slow");
      const len = tier === 0 ? 11 : (tier === 1 ? 8 : 5.5);
      const rx = tier === 0 ? 1.15 : (tier === 1 ? 0.9 : 0.65);
      const op = tier === 0 ? 0.82 : (tier === 1 ? 0.62 : 0.42);
      const col = tier === 2 ? farCol : dropCol;
      drops += `<g class="${cls}" style="animation-delay:${delay}s;" opacity="${op}">
        <path d="M ${x} 0 Q ${x - rx * 1.2} ${len * 0.72} ${x - rx * 0.25} ${len} A ${rx} ${rx} 0 1 0 ${x + rx * 0.9} ${len} Q ${x + rx * 0.4} ${len * 0.55} ${x} 0 Z" fill="${col}"/>
      </g>`;
    }
    const splashes = [86, 128, 174, 218, 266].map((sx, idx) => {
      const del = (idx * 0.23).toFixed(2);
      return `<ellipse cx="${sx}" cy="253" rx="3.2" ry="0.9" fill="none" stroke="${dropCol}" stroke-width="0.65" opacity="0.45" class="gd-rain-splash" style="animation-delay:${del}s;"/>`;
    }).join("");
    return `<g clip-path="url(#gd_win_open_clip)" pointer-events="none">
      <rect x="58" y="205" width="244" height="51" fill="url(#gd_rain_mist)"/>
      ${drops}
      ${splashes}
    </g>`;
  }

  function drawGarden(svgId, stageIdx, atmoMode, uvActive, moodObj, gramoActive, darkModeState = "none", soilObjects = null, skyHour = null, strikeBolt = false, shutterLevel = 0, windowLevel = 0, fanActive = false, controlsEditable = true, shopItems = null) {
    const svg = document.getElementById(svgId); if (!svg) return;
    const nw = new Date(), h = (typeof skyHour === "number" && !Number.isNaN(skyHour)) ? ((skyHour % 24) + 24) % 24 : (nw.getHours() + nw.getMinutes() / 60 + nw.getSeconds() / 3600);
    const mode = (atmoMode === "sunset") ? "morning" : atmoMode, shut = Number(shutterLevel) || 0, winL = Number(windowLevel) || 0;
    const mood = (typeof moodObj === "object" && moodObj !== null) ? moodObj : { isDead: Boolean(moodObj), isDying: false, isCold: false, isFreezing: false, isWarm: false, isFire: false, isHot: false };

    let shadowShiftX = 0, hasDirectionalLight = false, sunX = 180, sunY = 196, moonX = 82, moonY = 36, moonVisible = false, tDay = 0.5, pNight = 0.5;
    if (mode === "morning") {
      tDay = (h >= 6 && h < 20) ? Math.max(0, Math.min(1, (h - 6) / 14)) : 0.42;
      const u = 1 - tDay;
      sunX = Math.round(u * u * 178 + 2 * u * tDay * 158 + tDay * tDay * 276);
      sunY = Math.round(u * u * 198 + 2 * u * tDay * 96 + tDay * tDay * 36);
      hasDirectionalLight = shut < 0.7;
      shadowShiftX = Math.max(-52, Math.min(52, Math.round((180 - sunX) * 0.50)));
    } else if (mode === "night") {
      const nightElapsed = (h >= 20) ? (h - 20) : (h < 6 ? h + 4 : 2);
      if (nightElapsed < 8) {
        moonVisible = true; pNight = Math.max(0, Math.min(1, nightElapsed / 8));
        const u = 1 - pNight;
        moonX = Math.round(u * u * 82 + 2 * u * pNight * 172 + pNight * pNight * 178);
        moonY = Math.round(u * u * 36 + 2 * u * pNight * 94 + pNight * pNight * 198);
        hasDirectionalLight = shut < 0.7; shadowShiftX = Math.max(-52, Math.min(52, Math.round((180 - moonX) * 0.48)));
      } else { moonVisible = false; pNight = 1; hasDirectionalLight = false; shadowShiftX = 0; }
    }

    const soilKey = soilObjects ? `${Math.round(soilObjects.butts || 0)}-${Math.round(soilObjects.caps || 0)}-${Math.round(soilObjects.wrappers || 0)}-${Math.round(soilObjects.bananas || 0)}-${Math.round(soilObjects.tissues || 0)}-${Math.round(soilObjects.chips || 0)}-${Math.round(soilObjects.custom || 0)}-${Math.round(soilObjects.pebbles || 0)}-${Math.round(soilObjects.shells || 0)}` : "0";
    const moodKey = `${mood.isDead?1:0}${mood.isDying?1:0}${mood.isLowLight?1:0}${mood.isCold?1:0}${mood.isFreezing?1:0}${mood.isWarm?1:0}${mood.isFire?1:0}`;
    const rKey = `${stageIdx}|${mode}|${uvActive?1:0}|${fanActive?1:0}|${controlsEditable?1:0}|${moodKey}|${gramoActive?1:0}|${darkModeState}|${soilKey}|${sunX}|${sunY}|${moonX}|${moonY}|${moonVisible?1:0}|${Math.round(tDay*20)}|${Math.round(pNight*20)}|${strikeBolt?1:0}|${Math.round(shut*100)}|${Math.round(winL*100)}`;
    if (svg.dataset.renderKey === rKey) return;
    svg.dataset.renderKey = rKey;

    const isBlackout = darkModeState === "blackout";
    const pm = buildPlantMarkup(stageIdx, mood, soilObjects, darkModeState, shadowShiftX, hasDirectionalLight);
    const ws = buildGardenWindowAndShutter(shut, winL, mode, strikeBolt, darkModeState, controlsEditable);

    const commonDefs = `
      <clipPath id="gd_win_open_clip"><rect x="58" y="0" width="244" height="256"/></clipPath>
      <linearGradient id="gd_pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#dfd7ca"/><stop offset="40%" stop-color="#fff"/><stop offset="100%" stop-color="#cfc6b8"/></linearGradient>
      <linearGradient id="gd_wood_rail" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b45309"/><stop offset="50%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
      <linearGradient id="gd_leaf1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a3e635"/><stop offset="100%" stop-color="#365314"/></linearGradient>
      <linearGradient id="gd_leaf2" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bef264"/><stop offset="100%" stop-color="#1a2e05"/></linearGradient>
      <linearGradient id="gd_leaf_cool1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>
      <linearGradient id="gd_leaf_cool2" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>
      <linearGradient id="gd_leaf_cold1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="55%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient>
      <linearGradient id="gd_leaf_cold2" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#075985"/></linearGradient>
      <linearGradient id="gd_leaf_hot1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="60%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/></linearGradient>
      <linearGradient id="gd_leaf_hot2" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#ca8a04"/><stop offset="100%" stop-color="#713f12"/></linearGradient>
      <linearGradient id="gd_leaf_dying1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#facc15"/><stop offset="100%" stop-color="#854d0e"/></linearGradient>
      <linearGradient id="gd_leaf_dying2" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#713f12"/></linearGradient>
      <linearGradient id="gd_seed" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
      <radialGradient id="gd_cold_aura" cx="50%" cy="55%" r="55%"><stop offset="0%" stop-color="#bae6fd" stop-opacity="0.46"/><stop offset="52%" stop-color="#38bdf8" stop-opacity="0.28"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0"/></radialGradient>
      <linearGradient id="gd_cold_mist" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.54"/><stop offset="55%" stop-color="#bae6fd" stop-opacity="0.28"/><stop offset="100%" stop-color="#e0f2fe" stop-opacity="0"/></linearGradient>
      <linearGradient id="gd_icicle" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0.88"/></linearGradient>
      <radialGradient id="gd_frost_table" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.78"/><stop offset="60%" stop-color="#7dd3fc" stop-opacity="0.34"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
      <radialGradient id="gd_hot_aura" cx="50%" cy="55%" r="55%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.46"/><stop offset="50%" stop-color="#fb923c" stop-opacity="0.30"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
      <linearGradient id="gd_hot_wave" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.64"/><stop offset="52%" stop-color="#fb923c" stop-opacity="0.36"/><stop offset="100%" stop-color="#fde047" stop-opacity="0"/></linearGradient>
      <linearGradient id="gd_hot_inner" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#fde047" stop-opacity="0.54"/><stop offset="65%" stop-color="#fb923c" stop-opacity="0.25"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></linearGradient>
      <radialGradient id="gd_hot_table" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.72"/><stop offset="55%" stop-color="#f59e0b" stop-opacity="0.30"/><stop offset="100%" stop-color="#ea580c" stop-opacity="0"/></radialGradient>`;

    if (darkModeState === "blackout" || darkModeState === "flicker") {
      const darkBaseFloor = `<rect x="0" y="255" width="360" height="125" fill="#0b0a14"/>`;
      const lightGroup = isBlackout
        ? `<ellipse cx="180" cy="218" rx="95" ry="72" fill="url(#gd_dark_halo)" opacity="0.55"/><rect x="148" y="0" width="64" height="5" rx="2.5" fill="#1e293b" stroke="#334155" stroke-width="0.8"/>`
        : `<g class="horror-flicker">
            <rect x="0" y="255" width="360" height="125" fill="url(#gd_floor)"/>
            <rect x="0" y="255" width="360" height="125" fill="url(#gd_table_vignette)"/>
            <ellipse cx="180" cy="272" rx="108" ry="26" fill="rgba(255,255,255,0.24)"/>
            <polygon points="154,0 206,0 282,272 78,272" fill="url(#gd_white_cone)"/>
            <rect x="148" y="0" width="64" height="6" rx="3" fill="#f8fafc" filter="drop-shadow(0 0 12px #ffffff)"/>
          </g>`;
      svg.innerHTML = `<defs><linearGradient id="gd_floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#52301a"/><stop offset="100%" stop-color="#030205"/></linearGradient>${commonDefs}
        <linearGradient id="gd_white_cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.62"/><stop offset="45%" stop-color="#f1f5f9" stop-opacity="0.24"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.14"/></linearGradient>
        <radialGradient id="gd_dark_halo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#475569" stop-opacity="0.45"/><stop offset="100%" stop-color="#020205" stop-opacity="0"/></radialGradient>
        <radialGradient id="gd_table_vignette" cx="50%" cy="22%" r="65%"><stop offset="0%" stop-color="#334155" stop-opacity="0.25"/><stop offset="42%" stop-color="#000000" stop-opacity="0.22"/><stop offset="100%" stop-color="#000000" stop-opacity="0.96"/></radialGradient>
      </defs><rect width="360" height="256" fill="${isBlackout?"#05060f":"#020205"}"/>${darkBaseFloor}${lightGroup}<g>${pm}</g>`;
    } else {
      let skyStops = "", sunHtml = "", cloudHtml = "", treeBackCol = "#1e3a24", extraSkyDefs = "", tableMoonSheen = "";
      let floorTop = "#7c4b2a", floorBot = "#291408", mountainRim = "", mtnLightOverlay = "", boltMarkup = "";

      if (mode === "morning") {
        const dawnMix = Math.min(1, tDay / 0.28);
        skyStops = `<stop offset="0%" stop-color="${lerpHex("#2e1065", "#1d4ed8", dawnMix)}"/><stop offset="40%" stop-color="${lerpHex("#be185d", "#38bdf8", dawnMix)}"/><stop offset="74%" stop-color="${lerpHex("#f97316", "#7dd3fc", dawnMix)}"/><stop offset="100%" stop-color="${lerpHex("#fde047", "#fef3c7", dawnMix)}"/>`;
        const dawnStrength = Math.max(0, 1 - tDay / 0.36), mtnSpreadOp = (0.35 + 0.55 * dawnStrength).toFixed(2);
        extraSkyDefs = `<radialGradient id="gd_dawn_glow" cx="50%" cy="85%" r="65%"><stop offset="0%" stop-color="#fef08a" stop-opacity="${(0.85 * dawnStrength).toFixed(2)}"/><stop offset="45%" stop-color="#f97316" stop-opacity="${(0.55 * dawnStrength).toFixed(2)}"/><stop offset="100%" stop-color="#be185d" stop-opacity="0"/></radialGradient>
                        <radialGradient id="gd_mtn_light" gradientUnits="userSpaceOnUse" cx="${sunX}" cy="${Math.min(242, Math.max(175, sunY + 18))}" r="145"><stop offset="0%" stop-color="${dawnStrength > 0.12 ? "#fde047" : "#fef08a"}" stop-opacity="${mtnSpreadOp}"/><stop offset="38%" stop-color="${dawnStrength > 0.12 ? "#fb923c" : "#86efac"}" stop-opacity="${(Number(mtnSpreadOp) * 0.68).toFixed(2)}"/><stop offset="72%" stop-color="${dawnStrength > 0.12 ? "#ea580c" : "#15803d"}" stop-opacity="${(Number(mtnSpreadOp) * 0.25).toFixed(2)}"/><stop offset="100%" stop-color="#1e3a24" stop-opacity="0"/></radialGradient>`;
        const horizonGlow = dawnStrength > 0.04 ? `<ellipse cx="${sunX}" cy="208" rx="125" ry="72" fill="url(#gd_dawn_glow)"/>` : "";
        const sunCore = lerpHex("#fb923c", "#fffbeb", Math.min(1, tDay / 0.36)), sunHalo = lerpHex("#f97316", "#fde047", Math.min(1, tDay / 0.36));
        sunHtml = `${horizonGlow}${dawnStrength > 0.1 ? `<circle cx="${sunX}" cy="${sunY}" r="54" fill="#fb923c" opacity="${(0.28 * dawnStrength).toFixed(2)}"/>` : ""}<circle cx="${sunX}" cy="${sunY}" r="38" fill="${sunHalo}" opacity="0.42"/><circle cx="${sunX}" cy="${sunY}" r="21" fill="${sunCore}" filter="drop-shadow(0 0 14px ${sunHalo})"/>`;
        cloudHtml = `<ellipse cx="106" cy="74" rx="34" ry="10" fill="${dawnStrength > 0.2 ? "rgba(253,186,116,0.42)" : "rgba(255,255,255,0.28)"}"/><ellipse cx="238" cy="96" rx="28" ry="8" fill="${dawnStrength > 0.2 ? "rgba(251,146,60,0.36)" : "rgba(255,255,255,0.22)"}"/>`;
        treeBackCol = lerpHex("#2d112b", "#1e3a24", dawnMix);
        if (dawnStrength > 0.12) mountainRim = `stroke="rgba(251,146,60,${(0.75 * dawnStrength).toFixed(2)})" stroke-width="1.4"`;
        mtnLightOverlay = `<path d="M46 260 L96 196 L142 232 L182 192 L226 232 L270 190 L314 260 Z" fill="url(#gd_mtn_light)"/>`;
        floorTop = lerpHex("#7c4324", "#945d36", dawnMix); floorBot = lerpHex("#2c1309", "#3d2211", dawnMix);
      } else if (mode === "night") {
        const darkMix = Math.min(1, pNight / 0.45);
        skyStops = `<stop offset="0%" stop-color="${lerpHex("#1e1b4b", "#04020d", darkMix)}"/><stop offset="55%" stop-color="${lerpHex("#4338ca", "#110a29", darkMix)}"/><stop offset="100%" stop-color="${lerpHex("#7e22ce", "#221542", darkMix)}"/>`;
        const starOp = (0.35 + darkMix * 0.58).toFixed(2);
        const gdStars = [[74,36,1.4],[105,54,1.8],[132,28,1.3],[162,48,1.6],[198,26,1.9],[228,62,1.3],[264,34,1.7],[288,72,1.4],[88,92,1.2],[146,84,1.5],[214,96,1.3],[278,108,1.5]].map(([sx,sy,sr]) => `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#ffffff" opacity="${starOp}"/>`).join("");
        const moonHorizonIntensity = moonVisible ? (0.40 + 0.60 * Math.pow(pNight, 1.3)) : 0, mtnMoonOp = moonVisible ? (0.28 + 0.62 * pNight).toFixed(2) : "0";
        extraSkyDefs = `<radialGradient id="gd_moon_landscape" cx="50%" cy="78%" r="65%"><stop offset="0%" stop-color="#f8fafc" stop-opacity="${(0.62 * moonHorizonIntensity).toFixed(2)}"/><stop offset="45%" stop-color="#cbd5e1" stop-opacity="${(0.32 * moonHorizonIntensity).toFixed(2)}"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
                        <radialGradient id="gd_mtn_light" gradientUnits="userSpaceOnUse" cx="${moonX}" cy="${Math.min(244, Math.max(168, moonY + 18))}" r="150"><stop offset="0%" stop-color="#ffffff" stop-opacity="${mtnMoonOp}"/><stop offset="38%" stop-color="#e2e8f0" stop-opacity="${(Number(mtnMoonOp) * 0.64).toFixed(2)}"/><stop offset="72%" stop-color="#94a3b8" stop-opacity="${(Number(mtnMoonOp) * 0.24).toFixed(2)}"/><stop offset="100%" stop-color="#0e0a1c" stop-opacity="0"/></radialGradient>
                        <radialGradient id="gd_table_moonlight" cx="50%" cy="22%" r="72%"><stop offset="0%" stop-color="#f8fafc" stop-opacity="0.28"/><stop offset="55%" stop-color="#cbd5e1" stop-opacity="0.12"/><stop offset="100%" stop-color="#0f091c" stop-opacity="0"/></radialGradient>`;
        const moonLandscapeGlow = moonVisible ? `<ellipse cx="${moonX}" cy="202" rx="135" ry="74" fill="url(#gd_moon_landscape)"/>` : "";
        const moonSvg = moonVisible ? `${moonLandscapeGlow}<g transform="translate(${moonX},${moonY})"><circle r="38" fill="#f1f5f9" opacity="${(0.24 + pNight * 0.22).toFixed(2)}"/><circle r="19" fill="#f8fafc" filter="drop-shadow(0 0 18px #e2e8f0)"/></g>` : "";
        sunHtml = `${gdStars}${moonSvg}`; treeBackCol = lerpHex("#241547", "#0e0a1c", darkMix);
        if (moonVisible && pNight > 0.35) mountainRim = `stroke="rgba(241,245,249,${(0.62 * pNight).toFixed(2)})" stroke-width="1.2"`;
        if (moonVisible) mtnLightOverlay = `<path d="M46 260 L96 196 L142 232 L182 192 L226 232 L270 190 L314 260 Z" fill="url(#gd_mtn_light)"/>`;
        floorTop = moonVisible ? lerpHex("#5b4978", "#50466b", darkMix) : "#221633"; floorBot = moonVisible ? "#1a1326" : "#0b0712";
        tableMoonSheen = moonVisible ? `<rect x="0" y="255" width="360" height="125" fill="url(#gd_table_moonlight)"/>` : "";
      } else if (mode === "rain-day" || mode === "thunder-day") {
        const isT = mode === "thunder-day";
        skyStops = isT ? `<stop offset="0%" stop-color="#1e293b"/><stop offset="60%" stop-color="#334155"/><stop offset="100%" stop-color="#475569"/>` : `<stop offset="0%" stop-color="#334155"/><stop offset="60%" stop-color="#64748b"/><stop offset="100%" stop-color="#94a3b8"/>`;
        cloudHtml = `<ellipse cx="120" cy="64" rx="74" ry="22" fill="${isT ? "#0f172a" : "#475569"}"/><ellipse cx="235" cy="78" rx="78" ry="24" fill="${isT ? "#1e293b" : "#334155"}"/>`;
        treeBackCol = isT ? "#0f172a" : "#1e293b"; floorTop = isT ? "#3b2316" : "#5c3922"; floorBot = "#140b05";
        if (isT && strikeBolt) boltMarkup = `<path d="M210 22 L188 86 L212 92 L174 188 L198 106 L174 98 Z" fill="#ffffff" stroke="#bae6fd" stroke-width="1.6" filter="drop-shadow(0 0 14px #e0f2fe)"/>`;
      } else if (mode === "snow-day" || mode === "snowfall-day") {
        const isFall = mode === "snowfall-day";
        skyStops = isFall
          ? `<stop offset="0%" stop-color="#64748b"/><stop offset="55%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#e2e8f0"/>`
          : `<stop offset="0%" stop-color="#475569"/><stop offset="52%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#f1f5f9"/>`;
        cloudHtml = `<ellipse cx="118" cy="66" rx="76" ry="20" fill="rgba(241,245,249,0.52)"/><ellipse cx="234" cy="80" rx="78" ry="22" fill="rgba(226,232,240,0.46)"/>`;
        treeBackCol = "#cbd5e1";
        mountainRim = `stroke="rgba(255,255,255,0.85)" stroke-width="1.5"`;
        mtnLightOverlay = `<path d="M46 260 L96 196 L142 232 L182 192 L226 232 L270 190 L314 260 Z" fill="#f8fafc" opacity="0.72"/><path d="M46 254 Q110 242 180 250 Q250 242 314 254 L314 260 L46 260 Z" fill="#ffffff" opacity="0.95"/>`;
        floorTop = "#475569"; floorBot = "#181326";
      } else if (mode === "snow-night" || mode === "snowfall-night") {
        const isFall = mode === "snowfall-night";
        skyStops = isFall
          ? `<stop offset="0%" stop-color="#0f172a"/><stop offset="58%" stop-color="#1e293b"/><stop offset="100%" stop-color="#475569"/>`
          : `<stop offset="0%" stop-color="#090d1c"/><stop offset="55%" stop-color="#1e293b"/><stop offset="100%" stop-color="#64748b"/>`;
        sunHtml = isFall ? "" : `<circle cx="96" cy="48" r="14" fill="#f8fafc" opacity="0.78" filter="drop-shadow(0 0 12px #e2e8f0)"/>`;
        cloudHtml = `<ellipse cx="136" cy="68" rx="80" ry="22" fill="rgba(51,65,85,0.68)"/><ellipse cx="236" cy="82" rx="74" ry="20" fill="rgba(71,85,105,0.55)"/>`;
        treeBackCol = "#64748b";
        mountainRim = `stroke="rgba(226,232,240,0.68)" stroke-width="1.2"`;
        mtnLightOverlay = `<path d="M46 260 L96 196 L142 232 L182 192 L226 232 L270 190 L314 260 Z" fill="#cbd5e1" opacity="0.48"/><path d="M46 254 Q110 242 180 250 Q250 242 314 254 L314 260 L46 260 Z" fill="#e2e8f0" opacity="0.88"/>`;
        floorTop = "#28223d"; floorBot = "#0b0814";
      } else {
        const isT = mode === "thunder-night";
        skyStops = `<stop offset="0%" stop-color="#010206"/><stop offset="65%" stop-color="${isT ? "#090d1c" : "#0f172a"}"/><stop offset="100%" stop-color="#1e293b"/>`;
        sunHtml = isT ? "" : `<circle cx="90" cy="42" r="1.2" fill="#fff" opacity="0.5"/>`;
        cloudHtml = `<ellipse cx="140" cy="68" rx="82" ry="24" fill="#060914"/><ellipse cx="236" cy="82" rx="76" ry="22" fill="#0b1120"/>`;
        treeBackCol = "#05070e"; floorTop = "#1b1424"; floorBot = "#07050c";
        if (isT && strikeBolt) boltMarkup = `<path d="M148 18 L174 84 L150 92 L192 192 L166 106 L190 96 Z" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8" filter="drop-shadow(0 0 18px #93c5fd)"/>`;
      }

      const uvOverlay = uvActive ? `<polygon points="105,0 255,0 305,275 55,275" fill="url(#gd_uv_beam)" opacity="0.88" pointer-events="none"/>` : "";
      const gramoMarkup = gramoActive ? `<g transform="translate(285,224)"><ellipse cx="0" cy="48" rx="28" ry="6" fill="rgba(0,0,0,0.6)"/><rect x="-24" y="20" width="48" height="24" rx="4" fill="#451a03" stroke="#d4af37" stroke-width="1.6"/><ellipse cx="0" cy="18" rx="22" ry="5" fill="#09090b"/><path d="M12 18 Q22 2 16 -12" stroke="#eab308" stroke-width="4" fill="none"/><path d="M16 -12 L-16 -34 C-28 -26 -28 -2 -16 4 Z" fill="url(#gd_gramo_brass)" stroke="#fef08a"/><text x="-32" y="-32" font-size="14" fill="#fef08a" class="sway">🎵</text></g>` : "";
      const fanMarkup = fanActive ? `<g transform="translate(76,232)">
        <ellipse cx="0" cy="40" rx="24" ry="5.5" fill="rgba(0,0,0,0.58)"/>
        <rect x="-14" y="32" width="28" height="8" rx="4" fill="#0f172a" stroke="#7dd3fc" stroke-width="1.2"/>
        <rect x="-4" y="14" width="8" height="19" rx="2" fill="#334155"/>
        <circle cx="0" cy="0" r="21" fill="rgba(56,189,248,0.16)" stroke="#7dd3fc" stroke-width="2"/>
        <circle cx="0" cy="0" r="15" fill="none" stroke="#bae6fd" stroke-width="0.9" stroke-dasharray="3 3"/>
        <g class="fan-blades-spin"><ellipse cx="0" cy="-8" rx="4" ry="8" fill="#e0f2fe" opacity="0.85"/><ellipse cx="0" cy="8" rx="4" ry="8" fill="#e0f2fe" opacity="0.85"/><ellipse cx="-8" cy="0" rx="8" ry="4" fill="#7dd3fc" opacity="0.85"/><ellipse cx="8" cy="0" rx="8" ry="4" fill="#7dd3fc" opacity="0.85"/><circle cx="0" cy="0" r="4" fill="#0284c7" stroke="#fff" stroke-width="1"/></g>
        <path d="M24 -8 Q38 -12 50 -6 M26 2 Q42 0 54 6" stroke="#7dd3fc" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.72"/>
      </g>` : "";
      const mountainsMarkup = `<path d="M46 260 L96 196 L142 232 L182 192 L226 232 L270 190 L314 260 Z" fill="${treeBackCol}" ${mountainRim} opacity="0.96"/>${mtnLightOverlay}`;
      const outsideRainMarkup = buildOutsideRainSvg(mode);
      const shopMarkup = (() => {
        if (!shopItems) return "";
        const tier = Number(shopItems.chestTier || 0);
        const perms = Array.isArray(shopItems.permItems) ? shopItems.permItems : [];
        const temps = shopItems.tempItems || {};
        let out = "";
        if (tier > 0) {
          const cw = tier === 1 ? 26 : (tier === 2 ? 32 : 38), ch = tier === 1 ? 18 : (tier === 2 ? 22 : 26);
          const cx = 36, cy = 286 - ch;
          out += `<g><ellipse cx="${cx + cw/2}" cy="288" rx="${cw*0.58}" ry="4" fill="rgba(0,0,0,0.35)"/><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="3" fill="#92400e" stroke="#451a03" stroke-width="1.2"/><path d="M${cx} ${cy + 5} Q${cx + cw/2} ${cy - 4} ${cx + cw} ${cy + 5}" fill="#b45309" stroke="#451a03" stroke-width="1.1"/><rect x="${cx + cw/2 - 2.5}" y="${cy + 4}" width="5" height="6" rx="1" fill="#fbbf24"/></g>`;
        }
        if (perms.includes("greenhouse")) out += `<path d="M126 258 L126 142 Q180 112 234 142 L234 258" fill="rgba(186,230,253,0.12)" stroke="rgba(224,242,254,0.55)" stroke-width="1.5" pointer-events="none"/>`;
        if (perms.includes("scarf")) out += `<path d="M156 238 Q180 246 204 238 L206 248 Q180 256 154 248 Z" fill="#7c3aed" stroke="#c4b5fd" stroke-width="0.8"/><rect x="190" y="244" width="8" height="18" rx="2" fill="#6d28d9" stroke="#c4b5fd" stroke-width="0.7"/>`;
        if (perms.includes("hat")) out += `<g transform="translate(180,146)"><ellipse cx="0" cy="4" rx="18" ry="4" fill="#fde68a" stroke="#b45309" stroke-width="0.9"/><path d="M-10 3 Q0 -10 10 3 Z" fill="#f59e0b" stroke="#b45309" stroke-width="0.9"/></g>`;
        if (perms.includes("umbrella")) out += `<g transform="translate(228,156)"><line x1="0" y1="0" x2="0" y2="85" stroke="#cbd5e1" stroke-width="1.5"/><path d="M-22 2 Q0 -18 22 2 Z" fill="#ef4444" stroke="#fecaca" stroke-width="0.9"/></g>`;
        if (perms.includes("ladybug")) out += `<g transform="translate(166,222)"><circle cx="0" cy="0" r="4" fill="#ef4444" stroke="#111827" stroke-width="0.8"/><circle cx="-1.5" cy="-1" r="0.8" fill="#111827"/><circle cx="1.5" cy="1" r="0.8" fill="#111827"/></g>`;
        if (perms.includes("birdhouse")) out += `<g transform="translate(310,126)"><rect x="-10" y="0" width="20" height="18" rx="2" fill="#d97706" stroke="#78350f" stroke-width="1"/><polygon points="-13,0 0,-10 13,0" fill="#92400e"/><circle cx="0" cy="8" r="3" fill="#1c1917"/></g>`;
        if ((temps.blanket || 0) > 0) out += `<rect x="150" y="266" width="60" height="12" rx="3" fill="#ef4444" opacity="0.78" stroke="#fca5a5" stroke-width="0.8"/>`;
        if ((temps.irrigator || 0) > 0) out += `<g transform="translate(132,226)"><rect x="-4" y="0" width="8" height="24" rx="2" fill="#38bdf8" opacity="0.8"/><path d="M4 6 Q18 2 24 14" stroke="#7dd3fc" stroke-width="1.3" fill="none"/></g>`;
        if ((temps.fan || 0) > 0) out += `<g transform="translate(262,248)"><circle cx="0" cy="0" r="10" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/><circle cx="0" cy="0" r="3" fill="#7dd3fc"/></g>`;
        return out;
      })();

      svg.innerHTML = `<defs><linearGradient id="gd_sky" x1="0" y1="0" x2="0" y2="1">${skyStops}</linearGradient><linearGradient id="gd_floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${floorTop}"/><stop offset="100%" stop-color="${floorBot}"/></linearGradient><linearGradient id="gd_rain_mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd" stop-opacity="0"/><stop offset="100%" stop-color="#bae6fd" stop-opacity="0.18"/></linearGradient>${commonDefs}<linearGradient id="gd_uv_beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d946ef" stop-opacity="0.52"/><stop offset="100%" stop-color="#a855f7" stop-opacity="0.06"/></linearGradient><linearGradient id="gd_gramo_brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#854d0e"/></linearGradient>${extraSkyDefs}</defs>
        <rect width="360" height="270" fill="url(#gd_sky)"/><image href="scenes/garden_${mode.includes("night") ? "night" : "day"}.png" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.setAttribute('href','assets/scenes/garden_${mode.includes("night") ? "night" : "day"}.png');}else{this.style.display='none';}" x="46" y="0" width="268" height="262" preserveAspectRatio="xMidYMid slice"/>${sunHtml}${boltMarkup}${cloudHtml}${outsideRainMarkup}
        ${ws.slatsHtml}
        ${ws.sashHtml}
        <rect x="0" y="0" width="58" height="262" fill="#170f24" opacity="0.88" pointer-events="none"/>
        <rect x="302" y="0" width="58" height="262" fill="#170f24" opacity="0.88" pointer-events="none"/>
        <rect x="0" y="255" width="360" height="125" fill="url(#gd_floor)" pointer-events="none"/>${tableMoonSheen}
        <line x1="0" y1="255" x2="360" y2="255" stroke="rgba(255,250,235,${mode === "night" && moonVisible ? "0.45" : "0.28"})" stroke-width="1.4" pointer-events="none"/>
        ${ws.contrastOverlay}${ws.raysHtml}${uvOverlay}${fanMarkup}${gramoMarkup}${pm}${shopMarkup}${ws.cordMarkup}`;
    }

    const pt = document.getElementById("gardenPlantTapTarget"); if (pt) pt.onclick = () => window.openGardenSoilInfo && window.openGardenSoilInfo();
    const sc = document.getElementById("gardenShutterCordTarget"); if (sc) sc.onclick = () => window.cycleGardenShutter && window.cycleGardenShutter();
  }

  function drawWindStreaks(svgId, active, mode = "normal") {
    const svg = document.getElementById(svgId); if (!svg) return;
    if (!active) { if (svg.innerHTML) svg.innerHTML = ""; return; }
    const cls = mode === "fast" ? "wind-streak fast" : (mode === "gentle" ? "wind-streak gentle" : (mode === "fan" ? "wind-streak fan" : "wind-streak"));
    if (mode === "fan") {
      const fanLines = [
        { d: "M 92 224 Q 124 214 156 218", w: 1.3, del: "0s", op: 0.36 },
        { d: "M 96 236 Q 128 230 162 234", w: 1.1, del: "0.45s", op: 0.28 }
      ];
      svg.innerHTML = fanLines.map(l => `<path d="${l.d}" fill="none" stroke="rgba(186,230,253,${l.op})" stroke-width="${l.w}" stroke-linecap="round" class="${cls}" style="animation-delay:${l.del}"/>`).join("");
      return;
    }
    if (mode === "gentle") {
      const gentleLines = [
        { d: "M 54 198 C 132 216, 226 198, 250 166 C 262 146, 178 148, 212 122", w: 1.7, del: "0s", op: 0.56 },
        { d: "M 78 228 C 154 242, 240 222, 266 190", w: 1.5, del: "0.35s", op: 0.48 },
        { d: "M 118 168 C 176 178, 232 162, 276 136", w: 1.4, del: "0.62s", op: 0.42 }
      ];
      svg.innerHTML = gentleLines.map(l => `<path d="${l.d}" fill="none" stroke="rgba(224,242,254,${l.op})" stroke-width="${l.w}" stroke-linecap="round" class="${cls}" style="animation-delay:${l.del}"/>`).join("");
      return;
    }
    const opMult = mode === "fast" ? 1 : 0.88;
    const spirals = [
      { d: "M 45 232 C 125 256, 258 242, 248 202 C 238 168, 108 184, 114 148 C 120 116, 245 124, 326 98", w: 2.4, del: "0s", op: 0.90 * opMult },
      { d: "M 64 212 C 148 234, 246 218, 236 184 C 228 156, 126 168, 134 134 C 142 104, 228 112, 294 82", w: 1.9, del: "0.24s", op: 0.76 * opMult },
      { d: "M 92 246 C 170 264, 268 238, 260 198 C 254 166, 118 176, 122 142 C 126 112, 238 118, 308 114", w: 2.1, del: "0.46s", op: 0.70 * opMult },
      { d: "M 138 188 C 180 202, 224 188, 214 162 C 204 140, 148 150, 152 126 C 156 106, 206 112, 244 92", w: 1.7, del: "0.12s", op: 0.84 * opMult }
    ];
    svg.innerHTML = spirals.map(l => `<path d="${l.d}" fill="none" stroke="rgba(224,242,254,${l.op.toFixed(2)})" stroke-width="${l.w}" stroke-linecap="round" class="${cls}" style="animation-delay:${l.del}"/>`).join("");
  }

  function drawDailySanctuary(svgId, streakDays = 0, todaySealed = false, moonInfo = null, branches = [], selectedStageIdx = null) {
    const svg = document.getElementById(svgId); if (!svg) return;
    const count = Math.max(0, Math.min(365, Math.round(Number(streakDays) || 0)));
    const bSig = (branches || []).map(b => `${b.id}:${b.stage}:${b.bDays || 0}:${b.ok ? 1 : 0}`).join("|");
    const rKey = `obs_plaza_v6|${count}|${todaySealed ? 1 : 0}|${selectedStageIdx ?? "n"}|${bSig}`;
    if (svg.dataset.renderKey === rKey) return;
    svg.dataset.renderKey = rKey;

    const starsSvg = [[18,14,1.2,0],[46,28,1.5,0.3],[82,12,1.1,0.8],[118,24,1.3,1.1],[152,14,1.2,0.5],[208,18,1.3,0.9],[246,28,1.6,0.2],[282,14,1.2,1.4],[316,26,1.6,0.6],[344,16,1.3,1.0],[294,48,1.1,1.3],[332,58,1.2,0.4],[178,10,1.4,0.7]].map(([sx, sy, sr, del]) => `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#ffffff" class="mt-star-twinkle" style="animation-delay:${del}s"/>`).join("");
    const sunCx = 50, sunCy = 158;
    const skyRaysSvg = `<g opacity="0.78"><polygon points="${sunCx},${sunCy} 135,0 198,0" fill="url(#obs_ray_sky)" opacity="0.58"/><polygon points="${sunCx},${sunCy} 230,0 302,0" fill="url(#obs_ray_sky)" opacity="0.68"/><polygon points="${sunCx},${sunCy} 335,0 360,42" fill="url(#obs_ray_sky)" opacity="0.82"/><polygon points="${sunCx},${sunCy} 360,64 360,124" fill="url(#obs_ray_sky)" opacity="0.85"/><polygon points="${sunCx},${sunCy} 360,146 360,206" fill="url(#obs_ray_sky)" opacity="0.72"/><polygon points="${sunCx},${sunCy} 0,48 0,104" fill="url(#obs_ray_sky)" opacity="0.52"/></g>`;
    const landscapeRaysSvg = `<g pointer-events="none"><polygon points="${sunCx},${sunCy} 224,78 242,126 112,175" fill="url(#obs_ray_hill)" opacity="0.52"/><polygon points="${sunCx},${sunCy} 312,188 332,265 110,275" fill="url(#obs_ray_hill)" opacity="0.38"/><polygon points="${sunCx},${sunCy} 260,312 195,388 35,342" fill="url(#obs_ray_hill)" opacity="0.42"/></g>`;
    const cloudsSvg = `<g class="obs-cloud-drift-1" opacity="0.92"><path d="M-12 118 Q18 96 48 108 Q70 98 88 114 Q98 122 84 128 L-12 128 Z" fill="url(#obs_cloud_warm)"/></g><g class="obs-cloud-drift-2" opacity="0.94"><path d="M224 88 Q258 62 294 76 Q326 56 362 78 Q376 90 356 102 L224 102 Q212 96 224 88 Z" fill="url(#obs_cloud_pink)"/></g><g class="obs-cloud-drift-3" opacity="0.86"><path d="M248 140 Q276 120 306 130 Q332 118 358 134 Q370 144 352 152 L248 152 Q238 146 248 140 Z" fill="url(#obs_cloud_warm)"/></g>`;
    const birdShape = (bx, by, sc = 1) => `<path d="M${bx - 6 * sc} ${by + 2 * sc} Q${bx - 2.5 * sc} ${by - 3 * sc} ${bx} ${by + 1 * sc} Q${bx + 2.5 * sc} ${by - 3 * sc} ${bx + 6 * sc} ${by + 2 * sc}" fill="none" stroke="#31105e" stroke-width="${1.4 * sc}" stroke-linecap="round"/>`;
    const birdsSvg = `<g class="obs-bird-1">${birdShape(96, 80, 0.95)}${birdShape(110, 74, 0.78)}</g><g class="obs-bird-2" style="animation-delay:-7s;">${birdShape(264, 66, 0.88)}${birdShape(278, 73, 0.72)}</g>`;
    const leafyTree = (tx, ty, sc = 1, lit = false) => `<g transform="translate(${tx},${ty}) scale(${sc})"><ellipse cx="4" cy="12" rx="11" ry="4" fill="rgba(2,20,16,0.42)"/><rect x="-2.4" y="-1" width="4.8" height="14" rx="1.6" fill="#451a03"/><circle cx="-8" cy="-5" r="9.5" fill="${lit ? "#84cc16" : "#14532d"}"/><circle cx="8" cy="-4" r="9" fill="${lit ? "#4d7c0f" : "#064e3b"}"/><circle cx="0" cy="-12" r="11.5" fill="${lit ? "#bef264" : "#16a34a"}"/><circle cx="-5" cy="-13" r="6.5" fill="${lit ? "#fef08a" : "#86efac"}" opacity="${lit ? "0.68" : "0.24"}"/></g>`;
    const pineSil = (px, py, sc = 1) => `<g transform="translate(${px},${py}) scale(${sc})" fill="#041b17"><polygon points="0,-34 -14,-10 -6,-10 -18,12 -7,12 -22,36 22,36 7,12 18,12 6,-10 14,-10"/></g>`;

    const doorGlow = todaySealed ? "#4ade80" : "#fef08a";
    const observatorySvg = `
      <g id="observatoryClickGroup" transform="translate(180,104)" style="cursor:pointer;">
        <circle cx="-8" cy="-18" r="76" fill="url(#obs_aura)" class="mt-aura-pulse"/>
        <rect x="-48" y="4" width="96" height="7" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="1"/><rect x="-48" y="4" width="52" height="7" rx="3" fill="#fef08a" opacity="0.78"/>
        <rect x="-41" y="-28" width="82" height="32" rx="2" fill="url(#obs_wall_lit)" stroke="#64748b" stroke-width="1.2"/><rect x="-41" y="-28" width="10" height="32" fill="#fffbeb" opacity="0.65"/>
        <rect x="-46" y="-34" width="92" height="7" rx="2.5" fill="#f8fafc" stroke="#64748b" stroke-width="1"/><rect x="-46" y="-34" width="50" height="7" rx="2.5" fill="#fef08a" opacity="0.78"/>
        <path d="M-38 -34 A38 35 0 0 1 38 -34 Z" fill="url(#obs_dome_lit)" stroke="#475569" stroke-width="1.3"/><path d="M-36 -34 A36 33 0 0 1 -4 -66" fill="none" stroke="#fffbeb" stroke-width="3.6" stroke-linecap="round" opacity="0.96"/>
        <path d="M-6 -66 Q16 -62 24 -35 L8 -35 Q4 -56 -8 -66 Z" fill="#1e1b4b" stroke="#475569" stroke-width="1"/>
        <g transform="translate(8,-48) rotate(-46)"><rect x="-4" y="-6" width="42" height="12" rx="3" fill="url(#obs_scope)" stroke="#334155" stroke-width="1.1"/><rect x="33" y="-7.5" width="9" height="15" rx="2" fill="#f59e0b" stroke="#fef08a" stroke-width="1"/><ellipse cx="42" cy="0" rx="2.8" ry="6.6" fill="#38bdf8" stroke="#f8fafc" stroke-width="1.1"/></g>
        <path d="M-34 0 L-34 -15 A4.5 4.5 0 0 1 -25 -15 L-25 0 Z" fill="#fef08a" stroke="#b45309" stroke-width="0.9"/><path d="M-21 0 L-21 -15 A4.5 4.5 0 0 1 -12 -15 L-12 0 Z" fill="#fde047" stroke="#b45309" stroke-width="0.9"/>
        <path d="M12 0 L12 -15 A4.5 4.5 0 0 1 21 -15 L21 0 Z" fill="#fbbf24" stroke="#92400e" stroke-width="0.9"/><path d="M25 0 L25 -15 A4.5 4.5 0 0 1 34 -15 L34 0 Z" fill="#f59e0b" stroke="#92400e" stroke-width="0.9"/>
        <path d="M-11 4 L-11 -13 A11 11 0 0 1 11 -13 L11 4 Z" fill="${doorGlow}" stroke="#ffffff" stroke-width="1.4" filter="drop-shadow(0 0 12px ${doorGlow})"/>
        <polygon points="-7,4 7,4 18,24 -18,24" fill="${doorGlow}" opacity="0.58"/>
        <circle cx="-18" cy="4" r="3.6" fill="#fffbeb" filter="drop-shadow(0 0 8px #fde047)"/><circle cx="18" cy="4" r="3.6" fill="#fffbeb" filter="drop-shadow(0 0 8px #fde047)"/>
      </g>`;

    const sPathD = "M 180 112 C 218 122, 214 140, 178 152 C 130 168, 128 194, 212 214 C 266 228, 248 258, 166 274 C 102 288, 122 316, 224 334 C 264 342, 214 368, 134 384 C 98 392, 74 402, 58 412";
    const plazas = [
      { x: 64, y: 404, lbl: "", isStart: true },
      { x: 132, y: 382, lbl: "7g" },
      { x: 222, y: 342, lbl: "14g" },
      { x: 134, y: 290, lbl: "1m" },
      { x: 234, y: 234, lbl: "3m" },
      { x: 152, y: 178, lbl: "6m" },
      { x: 180, y: 122, lbl: "1a" }
    ];

    let plazasSvg = "";
    plazas.forEach((pz, i) => {
      if (pz.isStart) {
        plazasSvg += `<g transform="translate(${pz.x},${pz.y})"><ellipse rx="28" ry="12" fill="rgba(253,224,71,0.22)" stroke="#fbbf24" stroke-width="1.3" stroke-dasharray="3 2"/></g>`;
      } else {
        const reachedByAny = (branches || []).some(b => (b.stage || 0) >= i);
        const isSel = selectedStageIdx === i;
        const strokeC = isSel ? "#38bdf8" : (reachedByAny ? "#4ade80" : "#fde047");
        plazasSvg += `
          <g transform="translate(${pz.x},${pz.y})" style="cursor:pointer;" onclick="window.selectObsStage && window.selectObsStage(${i})">
            <ellipse cx="0" cy="4" rx="23" ry="11" fill="${isSel ? "rgba(56,189,248,0.34)" : (reachedByAny ? "rgba(74,222,128,0.28)" : "rgba(30,27,75,0.68)")}" stroke="${strokeC}" stroke-width="${isSel ? "2.4" : "1.6"}"/>
            <ellipse cx="0" cy="3" rx="16" ry="7" fill="${reachedByAny ? "rgba(254,249,195,0.45)" : "rgba(255,255,255,0.12)"}"/>
            <rect x="-14" y="8" width="28" height="11" rx="5.5" fill="rgba(7,6,11,0.92)" stroke="${strokeC}" stroke-width="0.95"/>
            <text x="0" y="16" text-anchor="middle" fill="${isSel ? "#bae6fd" : (reachedByAny ? "#bbf7d0" : "#fef08a")}" font-size="7" font-weight="900" font-family="sans-serif">${pz.lbl}</text>
          </g>`;
      }
    });

    const thr = [0, 7, 14, 30, 90, 180, 365];
    const list = branches || [];
    const groupedPos = {};
    const iconsWithPos = list.map(br => {
      const d = Math.max(0, Math.min(365, Number(br.bDays) || 0));
      let fPos = 0;
      for (let i = 0; i < 6; i++) {
        if (d >= thr[i + 1]) { fPos = i + 1; }
        else { fPos = i + (d - thr[i]) / (thr[i + 1] - thr[i]); break; }
      }
      const bucket = Math.round(fPos * 20);
      if (!groupedPos[bucket]) groupedPos[bucket] = [];
      const item = { br, fPos, bucket };
      groupedPos[bucket].push(item);
      return item;
    });

    let iconsSvg = "";
    iconsWithPos.forEach(({ br, fPos, bucket }) => {
      const grp = groupedPos[bucket], idxInGrp = grp.indexOf(grp.find(x => x.br.id === br.id)), n = grp.length;
      const i0 = Math.min(6, Math.floor(fPos)), i1 = Math.min(6, i0 + 1), frac = fPos - i0;
      const baseX = plazas[i0].x + (plazas[i1].x - plazas[i0].x) * frac;
      const baseY = plazas[i0].y + (plazas[i1].y - plazas[i0].y) * frac;
      const angle = n === 1 ? 0 : ((idxInGrp / (n - 1)) - 0.5) * Math.PI * 1.1;
      const radX = n === 1 ? 0 : (fPos < 0.3 ? 28 : 19), radY = n === 1 ? 0 : 10;
      const ix = Math.round(baseX + Math.sin(angle) * radX), iy = Math.round(baseY - 6 - Math.cos(angle) * (n === 1 ? 0 : radY * 0.45));
      const glowCol = br.ok ? "#4ade80" : (br.col || "#fbbf24");
      iconsSvg += `
        <g transform="translate(${ix},${iy})" style="cursor:pointer;" onclick="window.selectObsBranch && window.selectObsBranch('${br.id}')">
          <circle r="11.5" fill="#140f24" stroke="${glowCol}" stroke-width="2" filter="drop-shadow(0 0 5px ${glowCol})"/>
          <text x="0" y="4" text-anchor="middle" font-size="11.5">${br.ico}</text>
        </g>`;
    });

    svg.innerHTML = `
      <defs>
        <linearGradient id="obs_sky" x1="0.1" y1="0" x2="0.25" y2="1"><stop offset="0%" stop-color="#07031c"/><stop offset="28%" stop-color="#311068"/><stop offset="56%" stop-color="#be185d"/><stop offset="80%" stop-color="#f97316"/><stop offset="100%" stop-color="#fef08a"/></linearGradient>
        <radialGradient id="obs_sun_glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="18%" stop-color="#fef9c3" stop-opacity="0.98"/><stop offset="45%" stop-color="#fb923c" stop-opacity="0.68"/><stop offset="76%" stop-color="#ec4899" stop-opacity="0.25"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
        <linearGradient id="obs_ray_sky" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#fffbeb" stop-opacity="0.72"/><stop offset="38%" stop-color="#fdba74" stop-opacity="0.34"/><stop offset="100%" stop-color="#f472b6" stop-opacity="0"/></linearGradient>
        <linearGradient id="obs_ray_hill" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.58"/><stop offset="52%" stop-color="#fb923c" stop-opacity="0.22"/><stop offset="100%" stop-color="#fde047" stop-opacity="0"/></linearGradient>
        <linearGradient id="obs_cloud_warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="52%" stop-color="#fde047"/><stop offset="100%" stop-color="#fb923c"/></linearGradient>
        <linearGradient id="obs_cloud_pink" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="48%" stop-color="#f472b6"/><stop offset="100%" stop-color="#6b21a8"/></linearGradient>
        <linearGradient id="obs_hill_base" x1="0.06" y1="0.06" x2="0.94" y2="0.92"><stop offset="0%" stop-color="#ecfccb"/><stop offset="22%" stop-color="#bef264"/><stop offset="46%" stop-color="#65a30d"/><stop offset="74%" stop-color="#065f46"/><stop offset="100%" stop-color="#022c22"/></linearGradient>
        <radialGradient id="obs_hill_sunrise_light" cx="14%" cy="28%" r="64%"><stop offset="0%" stop-color="#fffbeb" stop-opacity="0.92"/><stop offset="30%" stop-color="#fde047" stop-opacity="0.65"/><stop offset="62%" stop-color="#84cc16" stop-opacity="0.32"/><stop offset="100%" stop-color="#15803d" stop-opacity="0"/></radialGradient>
        <linearGradient id="obs_hill_shadow_r" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0%" stop-color="#022c22" stop-opacity="0"/><stop offset="52%" stop-color="#042f2e" stop-opacity="0.55"/><stop offset="100%" stop-color="#031217" stop-opacity="0.88"/></linearGradient>
        <linearGradient id="obs_wall_lit" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fef08a"/><stop offset="40%" stop-color="#ffffff"/><stop offset="100%" stop-color="#64748b"/></linearGradient>
        <linearGradient id="obs_dome_lit" x1="0" y1="0.2" x2="1" y2="0.8"><stop offset="0%" stop-color="#fffbeb"/><stop offset="40%" stop-color="#fde68a"/><stop offset="72%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#312e81"/></linearGradient>
        <linearGradient id="obs_scope" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#475569"/></linearGradient>
        <radialGradient id="obs_aura" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${doorGlow}" stop-opacity="0.82"/><stop offset="55%" stop-color="#fb923c" stop-opacity="0.28"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
        <linearGradient id="obs_path_gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#fef9c3"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient>
      </defs>
      <rect width="360" height="240" fill="url(#obs_sky)"/>${starsSvg}${skyRaysSvg}
      <circle cx="${sunCx}" cy="${sunCy}" r="112" fill="url(#obs_sun_glow)"/><circle cx="${sunCx}" cy="${sunCy}" r="42" fill="#fde047" opacity="0.62"/><circle cx="${sunCx}" cy="${sunCy}" r="24" fill="#fffbeb" filter="drop-shadow(0 0 22px #fb923c)"/>
      ${cloudsSvg}${birdsSvg}
      <path d="M-20 200 Q40 170 90 180 Q140 160 200 175 Q260 155 320 170 Q380 155 400 190 L400 240 L-20 240 Z" fill="#4a2c6a" opacity="0.45"/>
      <path d="M-20 210 Q50 185 110 195 Q180 175 250 188 Q340 165 380 195 L380 242 L-20 242 Z" fill="#3a1f5a" opacity="0.65"/>
      <path d="M-20 280 Q60 210 140 150 Q220 120 300 155 Q380 140 420 280 L420 430 L-20 430 Z" fill="url(#obs_hill_base)"/>
      <path d="M-20 290 Q70 220 160 155 Q240 125 320 165 Q400 145 440 290 L440 430 L-20 430 Z" fill="url(#obs_hill_shadow_r)"/>
      <path d="M-20 280 Q60 210 140 150 L195 155 Q170 210 188 320 Q120 360 -20 360 Z" fill="url(#obs_hill_sunrise_light)"/>
      <path d="M-20 280 Q60 210 140 150" fill="none" stroke="#fef08a" stroke-width="2.8" opacity="0.85" filter="drop-shadow(0 0 8px #fde047)"/>
      ${leafyTree(102, 162, 1.0, true)}${leafyTree(80, 198, 0.85, true)}${leafyTree(258, 158, 1.0, false)}${leafyTree(296, 224, 1.15, false)}${leafyTree(48, 288, 1.05, true)}${leafyTree(320, 294, 1.0, false)}
      <path d="${sPathD}" fill="none" stroke="#f59e0b" stroke-width="22" stroke-linecap="round" opacity="0.40" filter="drop-shadow(0 0 14px #fbbf24)"/>
      <path d="${sPathD}" fill="none" stroke="#fb923c" stroke-width="12" stroke-linecap="round" opacity="0.65"/>
      <path d="${sPathD}" fill="none" stroke="url(#obs_path_gold)" stroke-width="6" stroke-linecap="round" filter="drop-shadow(0 0 8px #fef08a)"/>
      ${observatorySvg}${landscapeRaysSvg}${plazasSvg}${iconsSvg}
      ${pineSil(18, 392, 1.1)}${pineSil(52, 412, 0.85)}${pineSil(342, 388, 1.15)}${pineSil(308, 412, 0.9)}`;

    const og = document.getElementById("observatoryClickGroup");
    if (og) og.onclick = () => (window.openObsBodyView ? window.openObsBodyView() : (window.goTab && window.goTab("view-body")));
  }

  function drawMountain(svgId, reachedFlagsCount, moonInfo = null) {
    const svg = document.getElementById(svgId); if (!svg) return;
    const rKey = `mtn_day_v5_snowy|${reachedFlagsCount || 0}`;
    if (svg.dataset.renderKey === rKey) return;
    svg.dataset.renderKey = rKey;

    const flags = [[116,282],[142,248],[198,214],[144,178],[188,144],[180,114]], posIdx = Math.min(5, Math.max(0, (reachedFlagsCount || 0) - 1)), [hx, hy] = reachedFlagsCount <= 0 ? [84, 304] : flags[posIdx];
    const flagsSvg = flags.map(([fx, fy]) => `<g transform="translate(${fx},${fy})"><ellipse rx="10" ry="3.6" fill="#fde047" opacity="0.92" filter="drop-shadow(0 0 6px #f59e0b)"/><line y2="-22" stroke="#ffffff" stroke-width="2"/><path d="M0 -22 L15 -16 L0 -10 Z" fill="#ef4444" stroke="#fecaca" stroke-width="0.6"/></g>`).join("");

    const sunRaysSvg = `<g opacity="0.46" pointer-events="none">
      <polygon points="292,58 140,0 210,0" fill="url(#mt_day_ray)"/>
      <polygon points="292,58 0,110 0,180" fill="url(#mt_day_ray)"/>
      <polygon points="292,58 180,260 250,280" fill="url(#mt_day_ray)"/>
    </g>`;

    const cloudsSvg = `<g class="obs-cloud-drift-1" opacity="0.92"><ellipse cx="64" cy="64" rx="34" ry="12" fill="#ffffff"/><ellipse cx="86" cy="60" rx="26" ry="14" fill="#f8fafc"/><ellipse cx="44" cy="68" rx="22" ry="9" fill="#e0f2fe"/></g>
      <g class="obs-cloud-drift-2" opacity="0.88"><ellipse cx="192" cy="48" rx="30" ry="10" fill="#ffffff"/><ellipse cx="212" cy="44" rx="22" ry="12" fill="#f0f9ff"/></g>`;

    const pineSvg = (px, py, sc = 1) => `<g transform="translate(${px},${py}) scale(${sc})"><polygon points="0,-18 -7,-5 -3,-5 -10,8 10,8 3,-5 7,-5" fill="#0d2d1a"/><polygon points="0,-18 -2,-5 2,-5 6,8 10,8 3,-5 7,-5" fill="#166534" opacity="0.6"/><rect x="-1.2" y="6" width="2.4" height="4" fill="#451a03"/></g>`;

    const castleSvg = `<g id="castleClickGroup" style="cursor:pointer;" transform="translate(180,78)">
      <circle cx="0" cy="-6" r="42" fill="url(#mt_castle_aura)" class="mt-aura-pulse"/>
      <rect x="-26" y="-12" width="10" height="26" fill="#e8e8f0" stroke="#5a5a7a" stroke-width="0.9"/>
      <polygon points="-27,-12 -21,-28 -15,-12" fill="#9b1b1b" stroke="#fca5a5" stroke-width="0.7"/>
      <rect x="16" y="-12" width="10" height="26" fill="#e8e8f0" stroke="#5a5a7a" stroke-width="0.9"/>
      <polygon points="15,-12 21,-28 27,-12" fill="#9b1b1b" stroke="#fca5a5" stroke-width="0.7"/>
      <rect x="-18" y="-8" width="36" height="22" fill="#f0f0f5" stroke="#6a6a8a" stroke-width="0.9"/>
      <rect x="-10" y="-26" width="20" height="38" fill="#e8e8f0" stroke="#6a6a8a" stroke-width="0.9"/>
      <polygon points="-12,-26 0,-46 12,-26" fill="#9b1b1b" stroke="#fecaca" stroke-width="0.9"/>
      <path d="M-5 14 L-5 4 Q0 -2 5 4 L5 14 Z" fill="#fef08a" filter="drop-shadow(0 0 6px #f59e0b)"/>
      <rect x="-2" y="-17" width="4" height="7" rx="2" fill="#38bdf8"/><rect x="-23" y="-6" width="3" height="6" rx="1.5" fill="#38bdf8"/><rect x="20" y="-6" width="3" height="6" rx="1.5" fill="#38bdf8"/>
      <rect x="-23" y="-20" width="3" height="6" rx="1.5" fill="#38bdf8"/><rect x="20" y="-20" width="3" height="6" rx="1.5" fill="#38bdf8"/>
      <path d="M-28 -12 L-28 -14 L-16 -14 L-16 -12 M16 -12 L16 -14 L28 -14 L28 -12" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.9"/>
      <path d="M-18 -26 L-18 -28 L2 -28 L2 -26" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.9"/>
    </g>`;

    const snowParticles = `<g class="mt-snow-fall" opacity="0.85">
      <circle cx="40" cy="30" r="1.2" fill="#ffffff" animation="mtSnowFall 3.2s linear infinite"/><circle cx="85" cy="55" r="1.5" fill="#ffffff" animation="mtSnowFall 2.8s linear infinite 0.5s"/><circle cx="140" cy="25" r="1" fill="#ffffff" animation="mtSnowFall 3.5s linear infinite 1.2s"/><circle cx="200" cy="60" r="1.3" fill="#ffffff" animation="mtSnowFall 2.5s linear infinite 0.8s"/><circle cx="260" cy="40" r="1.1" fill="#ffffff" animation="mtSnowFall 3s linear infinite 1.5s"/><circle cx="320" cy="35" r="1.4" fill="#ffffff" animation="mtSnowFall 2.7s linear infinite 2s"/>
      <circle cx="60" cy="90" r="1" fill="#ffffff" animation="mtSnowFall 3.8s linear infinite 0.3s"/><circle cx="180" cy="110" r="1.2" fill="#ffffff" animation="mtSnowFall 3.1s linear infinite 1s"/><circle cx="300" cy="95" r="1" fill="#ffffff" animation="mtSnowFall 2.9s linear infinite 1.8s"/>
    </g>`;

    svg.innerHTML = `<defs>
        <linearGradient id="mt_day_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#014d6e"/><stop offset="35%" stop-color="#0ea5e9"/><stop offset="65%" stop-color="#7dd3fc"/><stop offset="85%" stop-color="#fef9c3"/><stop offset="100%" stop-color="#fef3c7"/></linearGradient>
        <radialGradient id="mt_sun_glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="25%" stop-color="#fef08a" stop-opacity="0.98"/><stop offset="60%" stop-color="#facc15" stop-opacity="0.42"/><stop offset="100%" stop-color="#fde047" stop-opacity="0"/></radialGradient>
        <linearGradient id="mt_day_ray" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef9c3" stop-opacity="0.7"/><stop offset="100%" stop-color="#fef9c3" stop-opacity="0"/></linearGradient>
        <linearGradient id="mt_day_body" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3a3a4a"/><stop offset="35%" stop-color="#4a4a5a"/><stop offset="65%" stop-color="#5a5a6a"/><stop offset="100%" stop-color="#2a2a3a"/></linearGradient>
        <linearGradient id="mt_day_lit" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.38"/><stop offset="50%" stop-color="#a3e635" stop-opacity="0.2"/><stop offset="100%" stop-color="#0d2d1a" stop-opacity="0"/></linearGradient>
        <linearGradient id="mt_day_snow" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#f0f8ff"/><stop offset="100%" stop-color="#d0e8ff"/></linearGradient>
        <linearGradient id="mt_rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4a4a5a"/><stop offset="50%" stop-color="#3a3a4a"/><stop offset="100%" stop-color="#2a2a3a"/></linearGradient>
        <linearGradient id="mt_snow_drift" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d0e8ff"/></linearGradient>
        <radialGradient id="mt_castle_aura" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/><stop offset="55%" stop-color="#fef08a" stop-opacity="0.32"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
        <linearGradient id="mt_trail" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#f59e0b"/><stop offset="60%" stop-color="#fde047"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
        <style>
          @keyframes mtSnowFall { 0% { transform: translateY(-20px) translateX(0); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(380px) translateX(15px); opacity: 0; } }
        </style>
      </defs>
      <rect width="360" height="350" fill="url(#mt_day_sky)"/>
      ${sunRaysSvg}
      <circle cx="292" cy="58" r="68" fill="url(#mt_sun_glow)"/>
      <circle cx="292" cy="58" r="24" fill="#fffbeb" filter="drop-shadow(0 0 20px #fde047)"/>
      ${cloudsSvg}
      ${snowParticles}
      <path d="M-10 240 L40 175 L85 210 L130 170 L160 220 L210 165 L250 205 L300 155 L340 200 L370 160 L370 350 L-10 350 Z" fill="url(#mt_rock)" opacity="0.55"/>
      <path d="M0 245 L360 245 L360 350 L0 350 Z" fill="#0f1a12"/>
      <path d="M10 350 L110 130 L150 75 L210 75 L240 130 L350 350 Z" fill="url(#mt_day_body)"/>
      <path d="M160 75 L195 75 L220 135 L350 350 L160 350 Z" fill="url(#mt_day_lit)"/>
      <polygon points="130,75 155,70 180,75 195,105 175,100 160,125 140,102 120,108" fill="url(#mt_day_snow)"/>
      <polygon points="195,75 215,72 235,75 245,108 225,105 210,128 190,105 175,112" fill="url(#mt_day_snow)"/>
      <ellipse cx="80" cy="200" rx="45" ry="18" fill="url(#mt_snow_drift)" opacity="0.6"/>
      <ellipse cx="280" cy="210" rx="50" ry="20" fill="url(#mt_snow_drift)" opacity="0.55"/>
      <ellipse cx="180" cy="280" rx="70" ry="25" fill="url(#mt_snow_drift)" opacity="0.5"/>
      ${pineSvg(28, 315, 1.1)}${pineSvg(48, 305, 0.95)}${pineSvg(65, 325, 1.15)}${pineSvg(280, 320, 1.05)}${pineSvg(300, 305, 0.9)}${pineSvg(320, 318, 1.2)}
      <path d="M 84 304 Q 100 294 116 282 T 142 248 T 198 214 T 144 178 T 188 144 T 180 114" stroke="url(#mt_trail)" stroke-width="4" stroke-linecap="round" fill="none" filter="drop-shadow(0 0 8px #fde047)"/>
      ${flagsSvg}${castleSvg}
      <g transform="translate(${hx},${hy})"><ellipse cx="0" cy="9" rx="11" ry="4" fill="#fde047" opacity="0.88" filter="drop-shadow(0 0 8px #f59e0b)"/><rect x="-5.5" y="-6" width="11" height="14" rx="4" fill="#f97316" stroke="#fff7ed" stroke-width="0.9"/><circle cy="-11" r="4.6" fill="#fef08a" stroke="#ffffff" stroke-width="0.8"/></g>`;

    const cg = document.getElementById("castleClickGroup");
    if (cg) cg.onclick = () => (window.openCastleBodyView ? window.openCastleBodyView() : (window.openCastleModal && window.openCastleModal()));
  }

  function drawLighthouse(svgId, globalPct = 0, reachedStage = 0, moonInfo = null, selectedStageIdx = 0) {
    const svg = document.getElementById(svgId); if (!svg) return;
    const mi = moonInfo && typeof moonInfo.phase === "number" ? moonInfo : calcSynodicMoonPhase(new Date());
    const pct = Math.max(0, Math.min(100, Number(globalPct) || 0));
    const rKey = `lh_v4_interactive|${Math.round(pct)}|${reachedStage}|${selectedStageIdx}|${Math.round(mi.phase * 100)}`;
    if (svg.dataset.renderKey === rKey) return;
    svg.dataset.renderKey = rKey;

    const starsSvg = [[24,22,1.2,0],[56,48,1.5,0.4],[88,18,1.3,1.1],[122,36,1.6,0.7],[158,16,1.2,1.5],[192,34,1.5,0.2],[228,18,1.6,1.8],[328,28,1.5,0.5],[344,78,1.3,1.6],[32,102,1.4,1.2],[318,118,1.2,0.8],[172,58,1.4,1.9],[45,55,1.4,0.8],[120,85,1.1,1.3],[200,75,1.3,0.6],[280,95,1.5,1.1],[310,45,1.2,0.9],[80,120,1.3,1.7]].map(([sx, sy, sr, del]) => `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#ffffff" class="mt-star-twinkle lh-interactive-star" style="animation-delay:${del}s;cursor:pointer;" onclick="window.lhStarClick&&window.lhStarClick(${sx},${sy})"/>`).join("");
    const sparkleStars = [[144, 24, 0.3], [312, 46, 1.1], [48, 72, 1.7], [174, 88, 0.7], [90, 40, 0.5], [250, 30, 0.8], [330, 110, 0.6], [60, 100, 1.2]].map(([sx, sy, del]) => `<g transform="translate(${sx},${sy})" class="mt-star-twinkle lh-interactive-sparkle" style="animation-delay:${del}s;cursor:pointer;" onclick="window.lhSparkleClick&&window.lhSparkleClick(${sx},${sy})"><path d="M0 -6 L1.3 -1.3 L6 0 L1.3 1.3 L0 6 L-1.3 1.3 L-6 0 L-1.3 -1.3 Z" fill="#e0f2fe" filter="drop-shadow(0 0 4px #93c5fd)"/></g>`).join("");

    const shootingStars = `<g class="mt-shoot-1"><line x1="22" y1="24" x2="66" y2="46" stroke="url(#lh_shoot_grad)" stroke-width="1.8" stroke-linecap="round"/><circle cx="66" cy="46" r="1.6" fill="#fff"/></g>
      <g class="mt-shoot-2"><line x1="336" y1="62" x2="296" y2="84" stroke="url(#lh_shoot_grad_rev)" stroke-width="1.5" stroke-linecap="round"/><circle cx="296" cy="84" r="1.4" fill="#e0f2fe"/></g>
      <g class="mt-shoot-3"><line x1="20" y1="120" x2="80" y2="180" stroke="url(#lh_shoot_grad)" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/><circle cx="80" cy="180" r="1.3" fill="#fff" opacity="0.7"/></g>
      <g class="mt-shoot-4"><line x1="340" y1="140" x2="270" y2="200" stroke="url(#lh_shoot_grad_rev)" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/><circle cx="270" cy="200" r="1.2" fill="#e0f2fe" opacity="0.6"/></g>`;

    const moonCx = 102, moonCy = 152, moonR = 28;
    const moonGlowOp = (0.20 + mi.illum * 0.45).toFixed(2);
    const k = Math.cos(mi.phase * 2 * Math.PI), rx = Math.max(0.2, moonR * Math.abs(k));
    let moonLit = "";
    if (mi.illum >= 0.96) moonLit = `<circle cx="${moonCx}" cy="${moonCy}" r="${moonR}" fill="url(#lh_moon_lit)"/>`;
    else if (mi.illum <= 0.04) moonLit = `<circle cx="${moonCx}" cy="${moonCy}" r="${moonR}" fill="none" stroke="rgba(226,232,240,0.35)" stroke-width="1.2"/>`;
    else if (mi.phase < 0.5) moonLit = `<path d="M ${moonCx} ${moonCy - moonR} A ${moonR} ${moonR} 0 0 1 ${moonCx} ${moonCy + moonR} A ${rx} ${moonR} 0 0 ${k > 0 ? 0 : 1} ${moonCx} ${moonCy - moonR} Z" fill="url(#lh_moon_lit)"/>`;
    else moonLit = `<path d="M ${moonCx} ${moonCy - moonR} A ${moonR} ${moonR} 0 0 0 ${moonCx} ${moonCy + moonR} A ${rx} ${moonR} 0 0 ${k > 0 ? 1 : 0} ${moonCx} ${moonCy - moonR} Z" fill="url(#lh_moon_lit)"/>`;
    const moonSvg = `<g><circle cx="${moonCx}" cy="${moonCy}" r="${moonR + 24}" fill="url(#lh_moon_halo)" opacity="${(0.18 + mi.illum * 0.48).toFixed(2)}"/><g clip-path="url(#lh_moon_clip)"><circle cx="${moonCx}" cy="${moonCy}" r="${moonR}" fill="#171636"/>${moonLit}<g opacity="0.22" fill="#94a3b8"><circle cx="${moonCx - 8}" cy="${moonCy - 7}" r="5"/><circle cx="${moonCx + 9}" cy="${moonCy + 4}" r="6.5"/><circle cx="${moonCx - 5}" cy="${moonCy + 11}" r="4"/></g></g><circle cx="${moonCx}" cy="${moonCy}" r="${moonR}" fill="none" stroke="rgba(255,250,220,${(0.22 + mi.illum * 0.48).toFixed(2)})" stroke-width="1"/></g>`;

    const cloudsSvg = `
      <path d="M0 198 Q28 178 52 198 Q74 188 92 212 Q112 208 124 234 L0 234 Z" fill="#1e1b4b" opacity="0.68"/>
      <path d="M298 206 Q326 184 360 192 L360 238 L280 238 Q282 218 298 206 Z" fill="#1e1b4b" opacity="0.62"/>`;

    const seaSvg = `
      <rect x="0" y="302" width="360" height="123" fill="url(#lh_sea_grad)"/>
      <ellipse cx="${moonCx}" cy="316" rx="46" ry="7" fill="#fef08a" opacity="${(Number(moonGlowOp) * 0.45).toFixed(2)}"/>
      <g class="lh-wave-drift">
        <path d="M0 324 Q45 316 90 324 T180 324 T270 324" fill="none" stroke="#6366f1" stroke-width="2.4" opacity="0.55"/>
        <path d="M0 344 Q50 334 100 344 T200 344" fill="none" stroke="#818cf8" stroke-width="2.6" opacity="0.45"/>
        <path d="M0 368 Q55 358 110 368 T220 368" fill="none" stroke="#a5b4fc" stroke-width="2.2" opacity="0.38"/>
        <path d="M0 395 Q60 384 120 395 T240 395" fill="none" stroke="#c7d2fe" stroke-width="2.5" opacity="0.32"/>
      </g>
      <path d="M84 336 Q102 322 118 332 Q128 320 138 336 Z" fill="#e0e7ff" opacity="0.88"/>
      <circle cx="108" cy="318" r="2.5" fill="#fff"/><circle cx="122" cy="322" r="2" fill="#fff"/>
      <path d="M148 366 Q168 350 188 362 Q198 348 210 366 Z" fill="#e0e7ff" opacity="0.82"/>`;

    const cliffSvg = `
      <polygon points="104,352 146,282 162,250 220,236 360,248 360,425 142,425 162,374" fill="#0f0c29" stroke="#1e1b4b" stroke-width="1.2"/>
      <polygon points="162,250 218,236 254,310 198,376 142,425 162,374 122,340" fill="#1e1b4b" opacity="0.88"/>
      <polygon points="218,236 320,248 360,318 360,425 232,425 254,310" fill="#09071a"/>
      <polygon points="162,250 192,243 182,315 142,350" fill="url(#lh_moon_cliff)" opacity="${moonGlowOp}"/>
      <path d="M168 250 L168 238 M184 247 L184 235 M200 244 L200 232 M164 242 L204 236 M164 246 L204 240" stroke="#09071a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M276 244 L276 232 M296 247 L296 235 M316 250 L316 238 M272 236 L320 242" stroke="#09071a" stroke-width="2.2" stroke-linecap="round"/>`;

    const trailD = "M 188 410 C 234 394, 248 370, 212 350 C 172 328, 178 300, 236 286 C 272 276, 266 256, 248 242";
    const stagePts = [
      { x: 196, y: 404, lbl: "35%" },
      { x: 224, y: 364, lbl: "50%" },
      { x: 190, y: 324, lbl: "65%" },
      { x: 242, y: 284, lbl: "80%" },
      { x: 248, y: 244, lbl: "95%" }
    ];

    const flagsSvg = stagePts.map((pt, i) => {
      const done = i < reachedStage;
      const sel = i === selectedStageIdx;
      const strokeC = sel ? "#38bdf8" : (done ? "#4ade80" : "#fbbf24");
      return `<g transform="translate(${pt.x},${pt.y})" style="cursor:pointer;" onclick="window.selectLighthouseStage && window.selectLighthouseStage(${i})">
        <ellipse rx="13.5" ry="6" fill="${done ? "rgba(74,222,128,0.34)" : "rgba(15,23,42,0.85)"}" stroke="${strokeC}" stroke-width="${sel ? "2.2" : "1.4"}"/>
        <text x="0" y="2.4" text-anchor="middle" fill="${done ? "#bbf7d0" : "#fef08a"}" font-size="6.4" font-weight="900" font-family="sans-serif">${pt.lbl}</text>
      </g>`;
    }).join("");

    const thresholds = [0, 35, 50, 65, 80, 95];
    let fPos = 0;
    for (let i = 0; i < 5; i++) {
      if (pct >= thresholds[i + 1]) fPos = i + 1;
      else { fPos = i + Math.max(0, (pct - thresholds[i]) / Math.max(1, thresholds[i + 1] - thresholds[i])); break; }
    }
    const pIdx = Math.min(4, Math.floor(fPos)), frac = Math.min(1, fPos - pIdx);
    const p0 = pIdx === 0 ? { x: 162, y: 416 } : stagePts[pIdx - 1];
    const p1 = stagePts[pIdx];
    const hx = Math.round(p0.x + (p1.x - p0.x) * frac), hy = Math.round(p0.y + (p1.y - p0.y) * frac) - 10;

    const lighthouseSvg = `
      <g id="lighthouseClickGroup" style="cursor:pointer;">
        <polygon points="240,104 240,126 0,152 0,32" fill="url(#lh_beam_grad)" class="lh-beam-pulse"/>
        <circle cx="250" cy="115" r="36" fill="url(#lh_lantern_aura)" class="mt-aura-pulse"/>
        <clipPath id="lh_tower_clip"><polygon points="233,134 267,134 282,244 218,244"/></clipPath>
        <g clip-path="url(#lh_tower_clip)">
          <rect x="216" y="134" width="68" height="20" fill="#f8fafc"/>
          <rect x="216" y="154" width="68" height="22" fill="#dc2626"/>
          <rect x="216" y="176" width="68" height="22" fill="#f8fafc"/>
          <rect x="216" y="198" width="68" height="24" fill="#dc2626"/>
          <rect x="216" y="222" width="68" height="24" fill="#f8fafc"/>
          <polygon points="256,134 284,134 284,246 254,246" fill="rgba(15,23,42,0.28)"/>
        </g>
        <path d="M256 172 L256 162 A4.5 4.5 0 0 1 265 162 L265 172 Z" fill="#facc15" stroke="#92400e" stroke-width="0.9"/>
        <path d="M258 214 L258 202 A4.5 4.5 0 0 1 267 202 L267 214 Z" fill="#facc15" stroke="#92400e" stroke-width="0.9"/>
        <path d="M241 244 L241 224 A9 9 0 0 1 259 224 L259 244 Z" fill="#1e1b4b" stroke="#cbd5e1" stroke-width="1.6"/>
        <circle cx="255" cy="234" r="1.4" fill="#fde047"/>
        <rect x="225" y="128" width="50" height="7" rx="3" fill="#0f172a" stroke="#475569" stroke-width="1"/>
        <line x1="228" y1="120" x2="228" y2="128" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="242" y1="120" x2="242" y2="128" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="258" y1="120" x2="258" y2="128" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="272" y1="120" x2="272" y2="128" stroke="#94a3b8" stroke-width="1.5"/>
        <path d="M227 120 Q250 116 273 120" fill="none" stroke="#94a3b8" stroke-width="1.6"/>
        <rect x="234" y="102" width="32" height="22" rx="2" fill="#fde047" stroke="#92400e" stroke-width="1.2"/>
        <circle cx="250" cy="113" r="8.5" fill="#ffffff" filter="drop-shadow(0 0 10px #fef08a)"/>
        <line x1="242" y1="102" x2="242" y2="124" stroke="#b45309" stroke-width="1.2"/>
        <line x1="258" y1="102" x2="258" y2="124" stroke="#b45309" stroke-width="1.2"/>
        <path d="M231 102 C233 88, 267 88, 269 102 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>
        <circle cx="250" cy="85" r="3.8" fill="#ef4444" stroke="#fecaca" stroke-width="0.8"/>
      </g>`;

    svg.innerHTML = `<defs>
        <linearGradient id="lh_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#050414"/><stop offset="42%" stop-color="#14103c"/><stop offset="78%" stop-color="#3b1d6e"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient>
        <radialGradient id="lh_moon_lit" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="65%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#cbd5e1"/></radialGradient>
        <radialGradient id="lh_moon_halo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef9c3" stop-opacity="0.78"/><stop offset="100%" stop-color="#fef08a" stop-opacity="0"/></radialGradient>
        <clipPath id="lh_moon_clip"><circle cx="${moonCx}" cy="${moonCy}" r="${moonR}"/></clipPath>
        <linearGradient id="lh_shoot_grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.95"/></linearGradient>
        <linearGradient id="lh_shoot_grad_rev" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="100%" stop-color="#e0f2fe" stop-opacity="0.95"/></linearGradient>
        <linearGradient id="lh_beam_grad" x1="1" y1="0.5" x2="0" y2="0.5"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.88"/><stop offset="45%" stop-color="#fbbf24" stop-opacity="0.38"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0.04"/></linearGradient>
        <radialGradient id="lh_lantern_aura" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/><stop offset="55%" stop-color="#fde047" stop-opacity="0.28"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
        <linearGradient id="lh_sea_grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="55%" stop-color="#312e81"/><stop offset="100%" stop-color="#1e103c"/></linearGradient>
        <radialGradient id="lh_moon_cliff" cx="25%" cy="35%" r="70%"><stop offset="0%" stop-color="#fef9c3" stop-opacity="0.45"/><stop offset="100%" stop-color="#0f0c29" stop-opacity="0"/></radialGradient>
        <linearGradient id="lh_path_grad" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#fde047"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      </defs>
      <rect width="360" height="310" fill="url(#lh_sky)"/>
      ${starsSvg}${sparkleStars}${shootingStars}${moonSvg}${cloudsSvg}${seaSvg}${cliffSvg}
      <path d="${trailD}" fill="none" stroke="rgba(56,189,248,0.28)" stroke-width="11" stroke-linecap="round"/>
      <path d="${trailD}" fill="none" stroke="url(#lh_path_grad)" stroke-width="4" stroke-linecap="round" filter="drop-shadow(0 0 6px #38bdf8)"/>
      ${flagsSvg}${lighthouseSvg}
      <g transform="translate(${hx},${hy})">
        <circle r="13" fill="#070d1f" stroke="#38bdf8" stroke-width="2.2" filter="drop-shadow(0 0 8px #38bdf8)"/>
        <text x="0" y="4.5" text-anchor="middle" font-size="13">🛡️</text>
      </g>`;

    const lhg = document.getElementById("lighthouseClickGroup");
    if (lhg) lhg.onclick = () => (window.openGlobalHealthView ? window.openGlobalHealthView() : (window.goTab && window.goTab("view-global-health")));
  }

    function drawVivaio(svgId, waterCostTxt = "0,25 €", fertCostTxt = "10 Z̸", whWater = 0, whFert = 0) {
    const svg = document.getElementById(svgId); if (!svg) return;
    svg.innerHTML = `<defs><linearGradient id="vv_wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b2313"/><stop offset="100%" stop-color="#1f1108"/></linearGradient><linearGradient id="vv_wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#854d0e"/><stop offset="30%" stop-color="#5c361f"/><stop offset="100%" stop-color="#291509"/></linearGradient><linearGradient id="vv_can" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="60%" stop-color="#0284c7"/><stop offset="100%" stop-color="#075985"/></linearGradient><linearGradient id="vv_sack" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="55%" stop-color="#d6cfc2"/><stop offset="100%" stop-color="#a8a29e"/></linearGradient></defs>
      <rect width="360" height="340" fill="url(#vv_wall)"/><rect x="115" y="42" width="130" height="96" rx="8" fill="#0c4a6e" stroke="#451a03" stroke-width="4"/><circle cx="145" cy="112" r="22" fill="#166534"/><circle cx="180" cy="102" r="28" fill="#22c55e" opacity="0.7"/><circle cx="215" cy="112" r="22" fill="#15803d"/><line x1="180" y1="42" x2="180" y2="138" stroke="#451a03" stroke-width="3"/>
      <rect x="122" y="14" width="116" height="22" rx="6" fill="#14532d" stroke="#86efac" stroke-width="1.3"/><text x="180" y="29" text-anchor="middle" fill="#dcfce7" font-size="11" font-weight="900" letter-spacing="1.4" font-family="sans-serif">🌿 VIVAIO</text>
      <rect x="0" y="216" width="360" height="124" fill="url(#vv_wood)"/><rect x="0" y="210" width="360" height="10" fill="#a16207" stroke="#451a03" stroke-width="1.2"/>
      <g id="vivaioWaterTarget" transform="translate(102,174)" style="cursor:pointer;">
        <ellipse cx="0" cy="46" rx="34" ry="8" fill="rgba(0,0,0,0.55)"/><rect x="-26" y="-26" width="52" height="68" rx="10" fill="url(#vv_can)" stroke="#bae6fd" stroke-width="1.8"/><rect x="-18" y="-36" width="16" height="11" rx="3" fill="#0369a1" stroke="#e0f2fe" stroke-width="1.2"/><rect x="6" y="-33" width="16" height="8" rx="3" fill="#0c4a6e" stroke="#7dd3fc" stroke-width="1"/><text x="0" y="12" text-anchor="middle" font-size="24">💧</text>
        <rect x="-34" y="48" width="68" height="20" rx="9" fill="#090d16" stroke="#38bdf8" stroke-width="1.2"/><text x="0" y="61" text-anchor="middle" fill="#bae6fd" font-size="9.5" font-weight="900" font-family="sans-serif">${waterCostTxt}</text><text x="0" y="80" text-anchor="middle" fill="#7dd3fc" font-size="8" font-weight="800" font-family="sans-serif">Scorta: ${Math.round(whWater)} gocce</text>
      </g>
      <g id="vivaioFertTarget" transform="translate(256,174)" style="cursor:pointer;">
        <ellipse cx="0" cy="46" rx="34" ry="8" fill="rgba(0,0,0,0.55)"/><path d="M-20 -34 L20 -34 L14 -22 L-14 -22 Z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.3"/><path d="M-16 -22 C-28 0,-28 34,-20 42 L20 42 C28 34,28 0,16 -22 Z" fill="url(#vv_sack)" stroke="#e2e8f0" stroke-width="1.6"/><text x="0" y="14" text-anchor="middle" font-size="23">🌾</text>
        <rect x="-34" y="48" width="68" height="20" rx="9" fill="#090d16" stroke="#4ade80" stroke-width="1.2"/><text x="0" y="61" text-anchor="middle" fill="#bbf7d0" font-size="9.5" font-weight="900" font-family="sans-serif">${fertCostTxt}</text><text x="0" y="80" text-anchor="middle" fill="#86efac" font-size="8" font-weight="800" font-family="sans-serif">Scorta: ${Math.round(whFert)}%</text>
      </g>`;
    const wt = document.getElementById("vivaioWaterTarget"), ft = document.getElementById("vivaioFertTarget");
    if (wt) wt.onclick = () => window.vivaioBuyWater && window.vivaioBuyWater();
    if (ft) ft.onclick = () => window.vivaioBuyFert && window.vivaioBuyFert();
  }

  function drawMagazzino(svgId, whWater = 0, whFert = 0) {
    const svg = document.getElementById(svgId); if (!svg) return;
    const wVal = Math.max(0, Math.min(100, Number(whWater) || 0));
    const fill1 = Math.max(0, Math.min(1, wVal / 50));
    const fill2 = Math.max(0, Math.min(1, (wVal - 50) / 50));

    const buildGiantDrum = (id, x, y, w, h, fillRatio, labelPct) => {
      const topY = y + 10, bodyH = h - 18, botY = topY + bodyH;
      const liqH = Math.round(fillRatio * bodyH), liqY = botY - liqH;
      const waterSvg = liqH > 0 ? `<g clip-path="url(#${id}_clip)">
        <rect x="${x}" y="${liqY}" width="${w}" height="${liqH + 6}" fill="url(#mg_water_liq)"/>
        <ellipse cx="${x + w / 2}" cy="${liqY}" rx="${w / 2 - 2}" ry="4.5" fill="#7dd3fc" opacity="0.92"/>
        <circle cx="${x + w * 0.34}" cy="${liqY + Math.min(liqH - 6, 16)}" r="2.2" fill="#e0f2fe" opacity="0.7"/>
        <circle cx="${x + w * 0.68}" cy="${liqY + Math.min(liqH - 6, 28)}" r="1.6" fill="#bae6fd" opacity="0.6"/>
      </g>` : "";
      return `
        <g>
          <ellipse cx="${x + w / 2}" cy="${botY + 6}" rx="${w / 2 + 5}" ry="7" fill="rgba(0,0,0,0.62)"/>
          <rect x="${x + w * 0.22}" y="${topY - 9}" width="12" height="8" rx="2.5" fill="#0369a1" stroke="#bae6fd" stroke-width="1.1"/>
          <rect x="${x + w * 0.62}" y="${topY - 7}" width="9" height="6" rx="2" fill="#334155" stroke="#94a3b8" stroke-width="0.9"/>
          <rect x="${x}" y="${topY}" width="${w}" height="${bodyH}" rx="10" fill="url(#mg_drum_glass)" stroke="#bae6fd" stroke-width="1.8"/>
          ${waterSvg}
          <rect x="${x - 1}" y="${topY + Math.round(bodyH * 0.28)}" width="${w + 2}" height="5" rx="2" fill="#334155" stroke="#94a3b8" stroke-width="0.8"/>
          <rect x="${x - 1}" y="${topY + Math.round(bodyH * 0.68)}" width="${w + 2}" height="5" rx="2" fill="#334155" stroke="#94a3b8" stroke-width="0.8"/>
          <line x1="${x + 8}" y1="${topY + 10}" x2="${x + 8}" y2="${botY - 10}" stroke="rgba(255,255,255,0.48)" stroke-width="3.2" stroke-linecap="round"/>
          <rect x="${x + w / 2 - 17}" y="${botY - 22}" width="34" height="13" rx="6.5" fill="rgba(7,12,24,0.88)" stroke="#38bdf8" stroke-width="0.9"/>
          <text x="${x + w / 2}" y="${botY - 13}" text-anchor="middle" fill="#e0f2fe" font-size="7.2" font-weight="900" font-family="sans-serif">${labelPct}</text>
        </g>`;
    };

    const drum1 = buildGiantDrum("mgd1", 40, 174, 52, 128, fill1, Math.min(50, Math.round(wVal)));
    const drum2 = buildGiantDrum("mgd2", 98, 184, 46, 118, fill2, Math.max(0, Math.round(wVal - 50)));
    const sacksCount = Math.min(8, Math.ceil(Math.max(0, whFert) / 35));
    let shelfSacks = "";
    for (let i = 0; i < sacksCount; i++) {
      const row = Math.floor(i / 4), col = i % 4, sx = 186 + col * 30, sy = row === 0 ? 112 : 170;
      shelfSacks += `<g transform="translate(${sx},${sy})"><path d="M-11 -16 C-14 0,-12 13,-9 16 L9 16 C12 13,14 0,11 -16 Z" fill="#e7e5e4" stroke="#a8a29e" stroke-width="1"/><path d="M-7 -19 L7 -19 L5 -14 L-5 -14 Z" fill="#cbd5e1"/><text x="0" y="5" text-anchor="middle" font-size="11">🌾</text></g>`;
    }

    svg.innerHTML = `<defs>
        <linearGradient id="mg_back" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5c361f"/><stop offset="100%" stop-color="#3b2010"/></linearGradient>
        <linearGradient id="mg_side" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7c4724"/><stop offset="100%" stop-color="#452512"/></linearGradient>
        <linearGradient id="mg_floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#452613"/><stop offset="100%" stop-color="#291408"/></linearGradient>
        <linearGradient id="mg_drum_glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="rgba(56,189,248,0.22)"/><stop offset="30%" stop-color="rgba(224,242,254,0.10)"/><stop offset="75%" stop-color="rgba(14,165,233,0.12)"/><stop offset="100%" stop-color="rgba(7,89,133,0.34)"/></linearGradient>
        <linearGradient id="mg_water_liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#0284c7"/><stop offset="100%" stop-color="#075985"/></linearGradient>
        <clipPath id="mgd1_clip"><rect x="42" y="186" width="48" height="106" rx="8"/></clipPath>
        <clipPath id="mgd2_clip"><rect x="100" y="196" width="42" height="96" rx="8"/></clipPath>
      </defs>
      <rect width="360" height="340" fill="url(#mg_back)"/>
      <polygon points="0,0 52,36 52,256 0,340" fill="url(#mg_side)"/>
      <polygon points="360,0 314,36 314,256 360,340" fill="url(#mg_side)"/>
      <polygon points="0,0 360,0 314,36 52,36" fill="#422411"/>
      <polygon points="52,256 314,256 360,340 0,340" fill="url(#mg_floor)"/>
      <rect x="164" y="64" width="136" height="186" fill="none" stroke="#361a09" stroke-width="5"/>
      <line x1="164" y1="128" x2="300" y2="128" stroke="#78350f" stroke-width="6"/>
      <line x1="164" y1="186" x2="300" y2="186" stroke="#78350f" stroke-width="6"/>
      ${shelfSacks}${drum2}${drum1}
      <rect x="0" y="0" width="16" height="340" fill="#925a2b" stroke="#451a03" stroke-width="1.5"/>
      <rect x="344" y="0" width="16" height="340" fill="#925a2b" stroke="#451a03" stroke-width="1.5"/>`;
  }

  function calcSynodicMoonPhase(d = new Date()) {
    const ref = Date.UTC(2000, 0, 6, 18, 14, 0), days = (d.getTime() - ref) / 86400000;
    let p = (days / 29.53058867) % 1; if (p < 0) p += 1;
    return { phase: p, illum: (1 - Math.cos(p * 2 * Math.PI)) / 2 };
  }

  return { drawBalanceRoom, drawGarden, drawWindStreaks, drawDailySanctuary, drawMountain, drawLighthouse, drawVivaio, drawMagazzino };
})();
