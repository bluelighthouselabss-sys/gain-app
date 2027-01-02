/* app.js — Nutrition control (weight-gain mode): profile, targets, meal log, ring gauge. */
(function () {
  'use strict';

  var S = window.SCENES;
  var $ = function (sel) { return document.querySelector(sel); };
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ESC[c]; }); }

  var KEY_PROFILE = 'gain.profile.v1';
  var KEY_MEALS = 'gain.meals.v1';
  var KEY_AI = 'gain.ai.v1';
  var KEY_WORKOUTS = 'gain.workouts.v1';
  var KEY_SESSIONS = 'gain.wsessions.v1';
  var KEY_ZEN = 'gain.zen.v1';
  var KEY_ZEN_SESSIONS = 'gain.zsessions.v1';
  var KEY_AIMAP = 'gain.aimap.v1';
  var KEY_SLEEP = 'gain.sleep.v1';
  var KEY_SLEEP_ACTIVE = 'gain.sleep.active.v1';
  var KEY_WSESSION_ACTIVE = 'gain.wsession.active.v1';
  var KEY_ZSESSION_ACTIVE = 'gain.zsession.active.v1';
  var KEY_SKIPPED_WORKOUTS = 'gain.wskipped.v1';
  var KEY_SKIPPED_ZEN = 'gain.zskipped.v1';
  var KEY_PRESETS = 'gain.presets.v1';
  var KEY_CHAT = 'gain.chat.v1';
  var KEY_HABITS = 'gain.habits.v1';
  var KEY_ACTIVE_ROUTINES = 'gain.activeRoutine.v1';
  var KEY_GHC_PERKS = 'gain.ghcPerk.v1';
  var KEY_TALISMANS = 'gain.talismans.v1';
  function loadNum(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      var v = Number(JSON.parse(raw));
      return isFinite(v) ? v : fallback;
    } catch (e) { return fallback; }
  }
  var DAY_ABBR = ['Do', 'Lu', 'Ma', 'Me', 'Gi', 'Ve', 'Sa'];
  var DAY_FULL = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  var MONTHS = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
  var MONTHS_FULL = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  var ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];

  function pad(n) { return String(n).padStart(2, '0'); }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function sessionDayKey(s) { if (s && s.dayKey) return String(s.dayKey); try { return keyOf(new Date((s && s.ts) || Date.now())); } catch (e) { return TODAY_KEY; } }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function parseDayKey(key) {
    var p = String(key || '').split('-');
    return new Date(Number(p[0]) || 1970, (Number(p[1]) || 1) - 1, Number(p[2]) || 1);
  }
  function dayDiffKeys(aKey, bKey) {
    var a = String(aKey || '').split('-'), b = String(bKey || '').split('-');
    if (a.length !== 3 || b.length !== 3) return 0;
    return Math.round((Date.UTC(Number(b[0]), Number(b[1]) - 1, Number(b[2])) - Date.UTC(Number(a[0]), Number(a[1]) - 1, Number(a[2]))) / 86400000);
  }
  function normDays(days) {
    var out = [];
    if (Array.isArray(days)) {
      days.forEach(function (d) { d = Number(d); if (d >= 1 && d <= 7 && out.indexOf(d) === -1) out.push(d); });
    }
    return out.sort(function (a, b) { return a - b; });
  }
  function getSimDayOverride() {
    try {
      var q = null;
      try { q = new URLSearchParams(location.search).get('simDay'); } catch (e) { q = null; }
      if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
      var ls = null;
      try { ls = localStorage.getItem('m5_sim_day'); } catch (e) { ls = null; }
      if (ls && /^\d{4}-\d{2}-\d{2}$/.test(ls)) return ls;
    } catch (e) { /* ignore */ }
    return null;
  }
  var _simOverride = getSimDayOverride();
  var TODAY = _simOverride ? parseDayKey(_simOverride) : new Date();
  var TODAY_KEY = _simOverride || keyOf(TODAY);
  window.applySimDay = function (day) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(day || ''))) return;
    try { localStorage.setItem('m5_sim_day', day); } catch (e) {}
    TODAY = parseDayKey(day);
    TODAY_KEY = day;
    try { if (typeof renderAll === 'function') renderAll(); } catch (e) {}
    try { if (window.GainGarden && window.GainGarden.refresh) window.GainGarden.refresh(); } catch (e) {}
  };

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var val = JSON.parse(raw);
      return val && typeof val === 'object' ? val : fallback;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage full or blocked */ }
  }

  function awardTalismans(amount, reason) {
    amount = Number(amount) || 0;
    if (!isFinite(amount) || amount === 0) return;
    talismansTotal = Math.round((talismansTotal + amount) * 100) / 100;
    try { localStorage.setItem(KEY_TALISMANS, JSON.stringify(talismansTotal)); } catch (e) { /* storage blocked */ }
    var sign = amount > 0 ? '+' : '';
    toast('🌀 ' + sign + amount.toFixed(2) + ' Talismani' + (reason ? ' · ' + reason : ''));
    renderTalismans();
    try { if (window.GainGarden && window.GainGarden.refresh) window.GainGarden.refresh(); } catch (e) { /* ignore */ }
  }
  var activeTab = 'food';
  var hubArea = 'hub'; // 'hub' | 'garden' | 'room'
  var hubRoom = null; // chiave stanza attiva (es. 'balance')
  var roomsOpen = { hub: false, garden: false };
  var ROOM_GROUP = { balance: 'hub', osservatorio: 'hub', sfida: 'hub', faro: 'hub', vivaio: 'garden', magazzino: 'garden' };
  var ROOM_LABELS = { balance: 'Balance', osservatorio: 'Osservatorio', sfida: 'Sfida', faro: 'Faro', vivaio: 'Vivaio', magazzino: 'Magazzino' };
  var TAB_TITLES = { workout: 'Sport', zen: 'Zen', habit: 'Habit', food: 'Cibo', sleep: 'Sonno' };
  function sportTotalMinutes() {
    var t = 0;
    (state.sessions || []).forEach(function (s) { t += (Number(s.minutes) || 0) || (Number(s.seconds) || 0) / 60; });
    return Math.round(t);
  }
  function zenTotalMinutes() {
    var t = 0;
    (state.zenSessions || []).forEach(function (s) {
      var sec = typeof sessionSec === 'function' ? sessionSec(s) : ((Number(s.minutes) || 0) * 60);
      t += sec / 60;
    });
    return Math.round(t);
  }
  /* Cibo -> Gocce d'acqua: ogni pasto registrato vale 2 gocce (si danno alla piantina nel Garden). */
  var DROPS_PER_MEAL = 2;
  function foodDropsForDay(k) {
    var list = (state.meals && state.meals[k]) || [];
    return Array.isArray(list) ? list.length * DROPS_PER_MEAL : 0;
  }
  function foodDropsTotal() {
    var n = 0;
    Object.keys(state.meals || {}).forEach(function (k) { n += foodDropsForDay(k); });
    return n;
  }
  /* Sonno -> Potenza kW (0,00–3,00). Ogni notte sposta il valore di ±0,01/0,02/0,03 in base a durata, orari e continuità. */
  var SLEEP_KW_KEY = 'gain.sleepKw.v1';
  var SLEEP_KW_MAX = 3;
  var sleepKwState = loadJSON(SLEEP_KW_KEY, null);
  if (!sleepKwState || typeof sleepKwState !== 'object') sleepKwState = { kw: 0, credited: [] };
  if (!Array.isArray(sleepKwState.credited)) sleepKwState.credited = [];
  if (!isFinite(Number(sleepKwState.kw))) sleepKwState.kw = 0;
  function saveSleepKw() { saveJSON(SLEEP_KW_KEY, sleepKwState); }
  function f2it(n) { return (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace('.', ','); }
  function sleepNightKey(s) { return keyOf(new Date(Number(s.start) || Number(s.ts) || Date.now())); }
  function sleepNightSessions(entry) {
    var k = sleepNightKey(entry), n = 0;
    (state.sleep || []).forEach(function (s) { if (sleepNightKey(s) === k) n++; });
    return Math.max(1, n);
  }
  /* Qualità della notte 0–100: 55% durata (ideale 7,5–8,5 h), 35% orari (centro alle 03:00), 10% continuità (nessun rumore, una sola sessione). */
  function sleepNightQuality(entry, sessions) {
    var mins = Math.max(0, Number(entry.minutes) || 0);
    var dur = clampScore(100 - Math.max(0, Math.abs(mins - 480) - 30) / 210 * 100);
    var st = Number(entry.start) || 0;
    var en = Number(entry.end) || (st + mins * 60000);
    var midH = 3;
    if (st) {
      var md = new Date((st + en) / 2);
      midH = md.getHours() + md.getMinutes() / 60;
    }
    var dev = Math.abs(midH - 3); if (dev > 12) dev = 24 - dev;
    var time = clampScore(100 - dev / 3 * 100);
    var noise = Math.max(0, Number(entry.noiseCount) || 0);
    var extra = Math.max(0, (Number(sessions) || sleepNightSessions(entry)) - 1);
    var cont = clampScore(100 - noise * 8 - extra * 30);
    var score = clampScore(Math.round(dur * 0.55 + time * 0.35 + cont * 0.10));
    var delta = 0;
    if (score >= 95) delta = 0.03;
    else if (score >= 85) delta = 0.02;
    else if (score >= 70) delta = 0.01;
    else if (score >= 50) delta = 0;
    else if (score >= 35) delta = -0.01;
    else delta = -0.02;
    return { score: score, delta: delta, dur: Math.round(dur), time: Math.round(time), cont: Math.round(cont) };
  }
  function syncSleepKw() {
    var nights = (state.sleep || []).slice().sort(function (a, b) { return (Number(a.end) || Number(a.start) || 0) - (Number(b.end) || Number(b.start) || 0); });
    var changed = false;
    nights.forEach(function (s) {
      var id = String((s && s.id) || '');
      if (!id || sleepKwState.credited.indexOf(id) !== -1) return;
      sleepKwState.credited.push(id);
      changed = true;
      var q = sleepNightQuality(s);
      var next = (Number(sleepKwState.kw) || 0) + q.delta;
      sleepKwState.kw = Math.max(0, Math.min(SLEEP_KW_MAX, Math.round(next * 100) / 100));
    });
    if (changed) saveSleepKw();
    return Number(sleepKwState.kw) || 0;
  }
  function sleepKwValue() { return syncSleepKw(); }
  /* Cibo: la giornata si termina; il guadagno in kW viene accreditato a mezzanotte. */
  var KEY_FOOD_DAYS = 'gain.foodDays.v1';
  var foodDays = loadJSON(KEY_FOOD_DAYS, {});
  function foodDayRec(k) { var r = foodDays[k]; return r && typeof r === 'object' ? r : null; }
  function processFoodDayCredits() {
    var changed = false;
    Object.keys(foodDays).forEach(function (k) {
      var r = foodDays[k];
      if (!r || r.credited || k >= TODAY_KEY) return;
      r.credited = true;
      changed = true;
      toast('🌙 Cibo ' + k + ': +' + (Number(r.drops) || 0) + ' 💧 gocce accreditate');
    });
    if (changed) saveJSON(KEY_FOOD_DAYS, foodDays);
  }
  function endFoodDay() {
    var k = state.selected || TODAY_KEY;
    if (foodDayRec(k)) return;
    var drops = foodDropsForDay(k);
    foodDays[k] = { drops: drops, ts: Date.now(), credited: k < TODAY_KEY };
    saveJSON(KEY_FOOD_DAYS, foodDays);
    toast(k === TODAY_KEY ? '🍎 Giornata terminata: +' + drops + ' 💧 gocce per la piantina' : '🍎 Giornata terminata: +' + drops + ' 💧 gocce');
    renderFoodDayCard();
    renderFoodPortaPranzo();
    renderMeals();
  }
  function renderFoodDayCard() {
    var box = document.getElementById('foodDayCard');
    if (!box) return;
    var sel = state.selected || TODAY_KEY;
    var rec = foodDayRec(sel);
    var ended = !!rec;
    var drops = ended ? (Number(rec.drops) || foodDropsForDay(sel)) : foodDropsForDay(sel);
    var consumed = dayTotals(sel);
    var plan = computePlan(state.profile);
    var pC = consumed.protein || 0, fC = consumed.fats || 0, cC = consumed.carbs || 0;
    var kcal = consumed.kcal || 0;
    box.innerHTML = '<section class="food-card card" id="foodDayCardInner">' +
      '<div class="food-top">' +
        '<div class="food-tl">' +
          '<div class="food-cal-block">' +
            '<div class="fcb-lbl">calorie</div>' +
            '<div class="fcb-val"><span class="fcb-cur">' + kcal + '</span><span class="fcb-sep">/</span><span class="fcb-tgt">' + plan.target + '</span></div>' +
          '</div>' +
          '<div class="food-macro-v">' +
            '<div class="fmv-group">' +
              '<div class="fmv-head"><span class="fm-ico m-pink"><svg class="ic"><use href="#i-meat"/></svg></span><span class="fm-lbl">Proteine</span></div>' +
              '<div class="fmv-val">' + pC + ' g</div>' +
            '<div class="fmv-left">' + leftText(pC, plan.protein) + '</div>' +
            '</div>' +
            '<div class="fmv-group">' +
              '<div class="fmv-head"><span class="fm-ico m-yellow"><svg class="ic"><use href="#i-drop"/></svg></span><span class="fm-lbl">Grassi</span></div>' +
              '<div class="fmv-val">' + fC + ' g</div>' +
            '<div class="fmv-left">' + leftText(fC, plan.fats) + '</div>' +
            '</div>' +
            '<div class="fmv-group">' +
              '<div class="fmv-head"><span class="fm-ico m-blue"><svg class="ic"><use href="#i-wheat"/></svg></span><span class="fm-lbl">Carboidrati</span></div>' +
              '<div class="fmv-val">' + cC + ' g</div>' +
            '<div class="fmv-left">' + leftText(cC, plan.carbs) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="food-gain">' +
          '<div class="sg-val">+' + drops + ' 💧</div>' +
        '</div>' +
      '</div>' +
      '<div class="food-meals" id="foodMeals"></div>' +
      '<button type="button" class="save-btn food-btn" id="foodAddBtn">Aggiungi piatto</button>' +
    '</section>';
    var ab = box.querySelector('#foodAddBtn');
    if (ab) ab.addEventListener('click', function () { var ob = document.getElementById('addBtn'); if (ob) ob.click(); });
    updateSmokeCountdowns();
  }
  function renderFoodPortaPranzo() {
    var box = document.getElementById('foodPortaPranzo');
    if (!box) return;
    var sel = state.selected || TODAY_KEY;
    var rec = foodDayRec(sel);
    var ended = !!rec;
    var drops = ended ? (Number(rec.drops) || foodDropsForDay(sel)) : foodDropsForDay(sel);
    var consumed = dayTotals(sel);
    var plan = computePlan(state.profile);
    var kcal = consumed.kcal || 0;
    box.innerHTML = '<section class="fzc food-album-card">' +
      '<div class="fzc-egrid rt-acc rt-acc-album">' +
        '<div class="fzc-ebox"><div class="fzc-elbl">Accredito</div><div class="fzc-eval" style="color:#f97316;">+' + drops + ' 💧</div><div class="fzc-esub">gocce</div></div>' +
        '<button type="button" class="album-btn album-pp" data-album-pp aria-label="Porta pranzo"><img class="album-tilt" src="../scenes/portapranzo.png?v=20270102-107" alt=""><span class="album-lbl">Porta pranzo</span></button>' +
        '<div class="fzc-ebox"><div class="fzc-elbl">Calorie</div><div class="fzc-eval" style="color:#3ee38a;">' + kcal + ' / ' + plan.target + '</div><div class="fzc-esub">kcal</div></div>' +
      '</div>' +
    '</section>';
  }
  function aidsCardHtml(color) {
    color = color || '#38bdf8';
    var hid = 'aids';
    var html = '<div class="fzc aids-card">';
    html += '<div class="fzc-mbar"><span>🌙 Conversione automatica tra:</span><strong data-smoke-countdown>--:--:--</strong></div>';
    html += '<button type="button" class="fzc-postpone" data-fzc-postpone="' + hid + '">⏭️ Posticipa sessione di oggi</button>';
    html += '<div class="fzc-perks">' +
      '<button type="button" class="fzc-perk locked" data-fzc-quick15="' + hid + '"><strong style="color:' + color + ';">⚡ 15 Minuti Rapidi</strong><span>Sblocca al Lv.2 (Argento)</span><div class="fzc-half-bar"><div class="fzc-half-fill" style="background:' + color + ';"></div></div></button>' +
      '<button type="button" class="fzc-perk locked" data-fzc-iceberg="' + hid + '"><strong style="color:#00fff9;">🧊 Carta Iceberg</strong><span>Sblocca al Lv.3 (Oro)</span></button>' +
      '<button type="button" class="fzc-perk locked" data-fzc-peak="' + hid + '"><strong style="color:#f0abfc;">⏰ Ora di Punta AI</strong><span>Sblocca al Lv.4 (Diamante)</span></button>' +
      '<button type="button" class="fzc-perk locked" data-fzc-clessidra="' + hid + '"><strong style="color:#67e8f9;">🔄 Gira la Clessidra</strong><span>Sblocca al Lv.5 (Supremo)</span></button>' +
      '<button type="button" class="fzc-perk fzc-full locked" data-fzc-gadget="' + hid + '"><strong style="color:#cbd5e1;">🔒 Gadget Bloccato</strong><span>Oggetto misterioso (???)</span></button>' +
    '</div>';
    html += '</div>';
    return html;
  }
  /* Sonno: riepilogo potenza kW (0,00–3,00). Ogni notte aggiunge o toglie qualche centesimo in base alla qualità. */
  function renderSleepGainCard() {
    var box = document.getElementById('sleepGainCard');
    if (!box) return;
    var active = sleepRunning();
    var kw = sleepKwValue();
    var list = state.sleep.slice().sort(function (a, b) { return (Number(b.end) || Number(b.start) || 0) - (Number(a.end) || Number(a.start) || 0); });
    var last = list[0] || null;
    var q = last ? sleepNightQuality(last) : null;
    var deltaTxt = q ? ((q.delta > 0 ? '+' : (q.delta < 0 ? '-' : '')) + f2it(Math.abs(q.delta)) + ' kW') : '--';
    var accTxt = active ? f2it(kw) + ' kW' : deltaTxt;
    var accSub = active ? 'notte in corso' : (q ? 'qualità ' + q.score + '/100' : 'dormi una notte');
    var metaName = 'Sonno';
    if (last) {
      var sd = new Date(last.start), nd = new Date();
      var today = sd.getFullYear() === nd.getFullYear() && sd.getMonth() === nd.getMonth() && sd.getDate() === nd.getDate();
      metaName = today ? 'Oggi' : 'Sonno · ' + esc(fmtDay(last.start));
    }
    box.innerHTML = '<div class="fzc rt-card sleep">' +
      '<div class="rt-meta rt-meta-top"><span class="rt-name">' + metaName + (last && !active ? '<span class="rt-done">accreditato</span>' : '') + '</span><span>🌙 +0,01 buona · -0,01 cattiva</span></div>' +
      '<div class="fzc-egrid rt-acc">' +
        '<div class="fzc-ebox"><div class="fzc-elbl">' + (active ? 'Potenza ora' : 'Ultima notte') + '</div><div class="fzc-eval" style="color:#8fb7ff;" id="sgAcc">' + accTxt + '</div><div class="fzc-esub">' + accSub + '</div></div>' +
        '<div class="fzc-ebox"><div class="fzc-elbl">Potenza</div><div class="fzc-eval" style="color:#f5a524;">' + f2it(kw) + ' kW</div><div class="fzc-esub">' + f2it(kw) + ' / 3,00 kW</div></div>' +
      '</div>' +
    '</div>';
  }
  function renderSleepAidsCard() {
    var box = $('#sleepAidsCard');
    if (!box) return;
    box.innerHTML = aidsCardHtml('#8fb7ff');
    updateSmokeCountdowns();
  }
  /* Sonno: ultima sessione in cronologia (durata in minuti + clip audio). */
  function renderSleepLast() {
    var box = document.getElementById('sleepLast');
    if (!box) return;
    var list = state.sleep.slice().sort(function (a, b) { return (Number(b.end) || Number(b.start) || 0) - (Number(a.end) || Number(a.start) || 0); });
    var last = list[0] || null;
    if (!last) {
      box.innerHTML = '<div class="sleep-last-empty">Nessuna sessione precedente</div>';
      return;
    }
    var mins = Math.max(0, Math.round(Number(last.minutes) || 0));
    var dur = fmtDurShort(mins);
    var asc = state.sleep.slice().sort(function (a, b) { return (Number(a.start) || 0) - (Number(b.start) || 0); });
    var n = 1;
    for (var i = 0; i < asc.length; i++) { if (asc[i].id === last.id) { n = i + 1; break; } }
    box.innerHTML = '<div class="sleep-last-overlay">' +
        '<span class="slo-text">notte ' + n + '   ' + dur + '</span>' +
        '<button type="button" class="sl-audio" data-audio="' + esc(last.audioId || last.id) + '" aria-label="Ascolta clip audio">🔊</button>' +
      '</div>';
  }
  function renderTalismans() {
    var el = document.getElementById('talismanTotal');
    if (!el) return;
    var txt, label;
    if (hubArea !== 'hub' || hubRoom) {
      txt = '🌀 ' + talismansTotal.toFixed(2); label = 'Talismani totali';
    } else if (activeTab === 'workout') {
      txt = '🔋 ' + f2it(sportTotalMinutes() / 100) + ' batteria'; label = 'Batterie da Sport';
    } else if (activeTab === 'zen') {
      txt = '⌛ ' + zenTotalMinutes() + ' min'; label = 'Minuti zen (Dedica Garden)';
    } else if (activeTab === 'food') {
      txt = '💧 ' + foodDropsTotal() + ' gocce'; label = 'Gocce d\'acqua da Cibo';
    } else if (activeTab === 'sleep') {
      txt = '🔌 ' + f2it(sleepKwValue()) + ' kW'; label = 'Potenza da Sonno';
    } else {
      txt = '🌀 ' + talismansTotal.toFixed(2); label = 'Talismani totali';
    }
    el.textContent = txt;
    el.setAttribute('aria-label', label);
  }
  function updatePageHead() {
    var head = document.getElementById('pageHead');
    var title = document.getElementById('pageTitle');
    if (!head || !title) return;
    var view = 'hubroom', txt = '';
    if (hubRoom) {
      view = ROOM_GROUP[hubRoom] === 'garden' ? 'garden' : 'hubroom';
      txt = ROOM_LABELS[hubRoom] || '';
    } else if (hubArea === 'garden') {
      view = 'garden'; txt = 'Garden';
    } else {
      view = activeTab; txt = TAB_TITLES[activeTab] || '';
    }
    head.setAttribute('data-view', view);
    title.textContent = txt;
    if (document.body) {
      document.body.classList.toggle('view-habit', view === 'habit');
      document.body.classList.toggle('view-tab', view === 'workout' || view === 'zen' || view === 'habit' || view === 'food' || view === 'sleep');
    }
    layoutHero();
    updateHeroBanner();
    updateHubClock();
  }
  // Banner meteo/ora: stessa logica della piantina (ora reale + meteo Catania, oppure sandbox del Garden).
  var BANNER_WEATHER_KEY = 'gain.bannerWeather.v1';
  var bannerWx = null; // 'pioggia' | 'neve' | null
  var bannerWxTs = 0;
  function loadBannerWeather() {
    try {
      var c = JSON.parse(localStorage.getItem(BANNER_WEATHER_KEY) || 'null');
      if (c && typeof c === 'object') { bannerWx = c.wx === 'pioggia' || c.wx === 'neve' ? c.wx : null; bannerWxTs = Number(c.ts) || 0; }
    } catch (e) { /* storage blocked */ }
  }
  function saveBannerWeather() {
    try { localStorage.setItem(BANNER_WEATHER_KEY, JSON.stringify({ wx: bannerWx, ts: bannerWxTs })); } catch (e) { /* storage blocked */ }
  }
  function fetchBannerWeather() {
    if (bannerWxTs && Date.now() - bannerWxTs < 10 * 60 * 1000) return;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=37.5079&longitude=15.0830&current=weather_code&timezone=Europe%2FRome')
      .then(function (r) { return r.json(); })
      .then(function (w) {
        var c = w && w.current ? Number(w.current.weather_code) : NaN;
        if (!isFinite(c)) return;
        bannerWx = (c === 71 || c === 73 || c === 75 || c === 77 || c === 85 || c === 86) ? 'neve'
          : ((c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95) ? 'pioggia' : null;
        bannerWxTs = Date.now();
        saveBannerWeather();
        updateHeroBanner();
      }).catch(function () { /* offline: resta l'ultimo meteo salvato */ });
  }
  function gardenSandbox() {
    try {
      var g = JSON.parse(localStorage.getItem('gain.garden.v1') || 'null');
      return g && g.sandbox ? g.sandbox : null;
    } catch (e) { return null; }
  }
  function updateHeroBanner() {
    var banner = document.getElementById('nightBanner');
    if (!banner) return;
    var sb = gardenSandbox() || {};
    var mode = String(sb.timeMode || 'auto');
    var d = new Date();
    var hour = d.getHours() + d.getMinutes() / 60 + (Number(sb.skyHourOffset) || 0);
    hour = ((hour % 24) + 24) % 24;
    var slot = (hour >= 5 && hour < 8) ? 'alba' : (hour >= 8 && hour < 18) ? 'giorno' : (hour >= 18 && hour < 20) ? 'tramonto' : 'sera';
    var wx = bannerWx;
    if (mode !== 'auto') {
      if (mode.indexOf('snow') >= 0) wx = 'neve';
      else if (mode.indexOf('rain') >= 0 || mode.indexOf('thunder') >= 0) wx = 'pioggia';
      else wx = null;
    }
    var file = 'banner_' + slot + (wx ? '_' + wx : '') + '.png';
    if (banner.getAttribute('data-file') === file) return;
    banner.setAttribute('data-file', file);
    banner.style.setProperty('--banner-img', 'url("scenes/' + file + '?v=20270101-1")');
  }
  // Orario in Hub: stessa ora della piantina/Garden (ora locale + offset Sandbox).
  function updateHubClock() {
    var el = document.getElementById('hubClock');
    if (!el) return;
    var sb = gardenSandbox() || {};
    var mode = String(sb.timeMode || 'auto');
    var d = new Date();
    var hour = d.getHours() + d.getMinutes() / 60 + (Number(sb.skyHourOffset) || 0);
    hour = ((hour % 24) + 24) % 24;
    var hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
    var ico;
    if (mode.indexOf('snow') >= 0) ico = '❄️';
    else if (mode.indexOf('thunder') >= 0) ico = '⛈️';
    else if (mode.indexOf('rain') >= 0) ico = '🌧️';
    else if (mode === 'clear-day') ico = '☀️';
    else if (mode === 'clear-night') ico = '🌙';
    else if (hour >= 5 && hour < 8) ico = '🌅';
    else if (hour >= 8 && hour < 18) ico = '☀️';
    else if (hour >= 18 && hour < 20) ico = '🌇';
    else ico = '🌙';
    var txt = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    el.textContent = ico + ' ' + txt;
    var off = Number(sb.skyHourOffset) || 0;
    el.title = 'Ora' + (off ? ' (Sandbox +' + (Math.abs(off) === 1 ? '1 ora' : off + ' ore') + ')' : ' (segue la Sandbox del Garden)');
  }
  // Mini foto in cima: la stringo in altezza e la faccio arrivare fino ai giorni del calendario.
  function layoutHero() {
    var body = document.body;
    if (!body) return;
    var banner = document.getElementById('nightBanner');
    var page = body.classList.contains('view-tab') ? document.querySelector('.tabpage:not([hidden])') : null;
    var week = page ? page.querySelector('.week') : null;
    body.style.removeProperty('--hero-h');
    body.style.removeProperty('--hero-pull');
    if (!banner || !week) return;
    var br = banner.getBoundingClientRect(), wr = week.getBoundingClientRect();
    if (!br.height) return;
    var pull = Math.round(wr.top - br.bottom);
    if (pull < 0) pull = 0;
    body.style.setProperty('--hero-pull', pull + 'px');
    body.style.setProperty('--hero-h', Math.max(104, pull + 56) + 'px');
  }
  function showHubView() {
    var ids = { workout: '#tabWorkout', zen: '#tabZen', habit: '#tabHabit', food: '#tabFood', sleep: '#tabSleep' };
    var inHubMain = hubArea === 'hub' && !hubRoom;
    Object.keys(ids).forEach(function (t) {
      var p = $(ids[t]);
      if (p) p.hidden = !(inHubMain && t === activeTab);
    });
    var gv = $('#gardenView'); if (gv) gv.hidden = !(hubArea === 'garden' && !hubRoom);
    var rv = $('#roomView'); if (rv) rv.hidden = !hubRoom;
    if (document.body) document.body.classList.toggle('hub-other', !inHubMain);
    var groupNow = hubRoom ? (ROOM_GROUP[hubRoom] || 'hub') : hubArea;
    document.querySelectorAll('.hub-panel').forEach(function (p) {
      var g = p.getAttribute('data-panel');
      var on = g === groupNow;
      p.classList.toggle('on', on);
      var b = p.querySelector('[data-hub-panel]');
      if (b) b.setAttribute('aria-expanded', (roomsOpen[g] && on) ? 'true' : 'false');
    });
    document.querySelectorAll('.hub-rooms').forEach(function (row) {
      var g = row.getAttribute('data-rooms');
      row.hidden = !(roomsOpen[g] && g === groupNow);
    });
    document.querySelectorAll('.hub-room').forEach(function (b) {
      b.classList.toggle('on', !!hubRoom && b.getAttribute('data-hub-room') === hubRoom);
    });
    updatePageHead();
    renderTalismans();
    if (window.GainGarden) {
      try { window.GainGarden.render(hubArea, hubRoom); } catch (e) { /* modulo garden non disponibile */ }
    }
  }
  function handleHubPanelClick(btn) {
    if (!btn || !btn.closest) return false;
    var panelBtn = btn.closest('[data-hub-panel]');
    if (panelBtn) {
      var name = panelBtn.getAttribute('data-hub-panel') === 'garden' ? 'garden' : 'hub';
      var groupNow = hubRoom ? (ROOM_GROUP[hubRoom] || 'hub') : hubArea;
      if (groupNow === name && !hubRoom) {
        roomsOpen[name] = !roomsOpen[name];
      } else if (groupNow === name && hubRoom) {
        hubRoom = null; roomsOpen[name] = true;
      } else {
        hubArea = name; hubRoom = null; roomsOpen[name] = false;
      }
      showHubView();
      return true;
    }
    var roomBtn = btn.closest('[data-hub-room]');
    if (roomBtn) {
      var rk = roomBtn.getAttribute('data-hub-room');
      if (!ROOM_GROUP[rk]) return true;
      hubArea = ROOM_GROUP[rk]; hubRoom = rk;
      roomsOpen[hubArea] = true;
      showHubView();
      return true;
    }
    return false;
  }
  function defaultHabits() {
    return [
      { id: 'h-sport', name: 'Fitness', kind: 'good', link: 'sport', days: [], time: '', difficulty: 5, done: {} },
      { id: 'h-zen', name: 'Zen', kind: 'good', link: 'zen', days: [], time: '', difficulty: 5, done: {} }
    ];
  }
  function normHabit(h) {
    h = h && typeof h === 'object' ? h : {};
    if (!h.id) h.id = 'h' + Date.now() + Math.floor(Math.random() * 1000);
    if (typeof h.name !== 'string') h.name = '';
    if (typeof h.time !== 'string') h.time = '';
    h.days = normDays(h.days);
    if (!h.done || typeof h.done !== 'object' || Array.isArray(h.done)) h.done = {};
    h.kind = h.kind === 'bad' ? 'bad' : 'good';
    h.link = (h.link === 'sport' || h.link === 'zen') ? h.link : null;
    if (h.link === 'sport' && (h.name === 'Sport' || !h.name)) h.name = 'Fitness';
    if (h.link) h.kind = 'good';
    h.difficulty = (h.difficulty === undefined || h.difficulty === null) ? 5 : Math.max(0, Math.min(10, Number(h.difficulty) || 0));
    if (!h.smoke || typeof h.smoke !== 'object') delete h.smoke;
    if (!h.preset) h.preset = h.smoke ? 'sigarette' : 'altro';
    if (h.kind === 'bad') {
      h.days = ALL_DAYS.slice();
      if (!h.counts || typeof h.counts !== 'object' || Array.isArray(h.counts)) h.counts = {};
      h.badMode = h.badMode === 'avoid' ? 'avoid' : 'limit';
      var legacyAvg = h.smoke && Number(h.smoke.avgDailyCigs) > 0 ? Math.round(Number(h.smoke.avgDailyCigs)) : 7;
      var avg = (h.avg !== undefined && h.avg !== null && isFinite(Number(h.avg))) ? Number(h.avg) : legacyAvg;
      avg = Math.max(1, Math.round(avg));
      var goal = (h.goal !== undefined && h.goal !== null && isFinite(Number(h.goal))) ? Number(h.goal) : Math.min(3, avg);
      goal = Math.max(0, Math.round(goal));
      goal = Math.min(goal, h.badMode === 'avoid' ? avg * 7 : avg);
      h.avg = avg;
      h.goal = goal;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(h.badStart || ''))) h.badStart = TODAY_KEY;
      if (h.smoke) h.smoke.avgDailyCigs = Math.max(1, Math.round(Number(h.smoke.avgDailyCigs) || avg));
      if (!isFinite(Number(h.savedTotal))) h.savedTotal = 0;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(h.lastCreditDay || ''))) h.lastCreditDay = TODAY_KEY;
    }
    if (!Array.isArray(h.extraDays)) h.extraDays = [];
    if (!h.postponeMap || typeof h.postponeMap !== 'object' || Array.isArray(h.postponeMap)) h.postponeMap = {};
    h.extraDays.forEach(function (k) {
      if (!h.postponeMap[k]) {
        var prev = keyOf(addDays(parseDayKey(k), -1));
        if (h.postponed && h.postponed[prev]) h.postponeMap[k] = prev;
      }
    });
    return h;
  }
  function loadHabits() {
    var raw = null;
    try { raw = localStorage.getItem(KEY_HABITS); } catch (e) { /* storage blocked */ }
    if (raw === null) {
      var seed = defaultHabits();
      saveJSON(KEY_HABITS, seed);
      return seed;
    }
    var arr = loadJSON(KEY_HABITS, []);
    if (!Array.isArray(arr)) arr = [];
    return arr.map(normHabit);
  }

  var state = {
    profile: loadJSON(KEY_PROFILE, S.DEFAULT_PROFILE),
    meals: loadJSON(KEY_MEALS, {}),
    ai: loadJSON(KEY_AI, { base: '', model: '', key: '' }),
    workouts: loadJSON(KEY_WORKOUTS, []),
    sleep: loadJSON(KEY_SLEEP, []),
    sleepActive: loadJSON(KEY_SLEEP_ACTIVE, null),
    sessions: loadJSON(KEY_SESSIONS, []),
    zen: loadJSON(KEY_ZEN, []),
    zenSessions: loadJSON(KEY_ZEN_SESSIONS, []),
    skippedWorkouts: loadJSON(KEY_SKIPPED_WORKOUTS, []),
    skippedZen: loadJSON(KEY_SKIPPED_ZEN, []),
    presets: loadJSON(KEY_PRESETS, {}),
    chat: loadJSON(KEY_CHAT, []),
    habits: loadHabits(),
    aimap: loadJSON(KEY_AIMAP, { muscle: {}, chakra: {} }),
    selected: TODAY_KEY,
    pendingPhoto: null,
    pendingReview: null
  };
  if (!Array.isArray(state.workouts)) state.workouts = [];
  if (!Array.isArray(state.sessions)) state.sessions = [];
  if (!Array.isArray(state.zen)) state.zen = [];
  if (!Array.isArray(state.zenSessions)) state.zenSessions = [];
  if (!Array.isArray(state.skippedWorkouts)) state.skippedWorkouts = [];
  if (!Array.isArray(state.skippedZen)) state.skippedZen = [];
  if (!state.presets || typeof state.presets !== 'object' || Array.isArray(state.presets)) state.presets = {};
  if (!state.aimap || typeof state.aimap !== 'object') state.aimap = { muscle: {}, chakra: {} };
  if (!Array.isArray(state.sleep)) state.sleep = [];
  if (!Array.isArray(state.chat)) state.chat = [];
  if (!Array.isArray(state.habits)) state.habits = [];
  if (!state.sleepActive || typeof state.sleepActive !== 'object' || !(Number(state.sleepActive.start) > 0)) state.sleepActive = null;
  // Fill missing profile fields with defaults (older stored data).
  Object.keys(S.DEFAULT_PROFILE).forEach(function (k) {
    if (state.profile[k] === undefined) state.profile[k] = S.DEFAULT_PROFILE[k];
  });
  if (!state.ai || typeof state.ai !== 'object') state.ai = { base: '', model: '', key: '' };
  var activeRoutineIds = loadJSON(KEY_ACTIVE_ROUTINES, { sport: '', zen: '' });
  if (!activeRoutineIds || typeof activeRoutineIds !== 'object') activeRoutineIds = { sport: '', zen: '' };
  var ghcPerkUse = loadJSON(KEY_GHC_PERKS, {});
  if (!ghcPerkUse || typeof ghcPerkUse !== 'object' || Array.isArray(ghcPerkUse)) ghcPerkUse = {};
  var talismansTotal = loadNum(KEY_TALISMANS, 0);
  var ghcSelId = null;
  var ghcCalYM = null;
  var ghcCalAnchor = '';
  if (typeof activeRoutineIds.sport !== 'string') activeRoutineIds.sport = '';
  if (typeof activeRoutineIds.zen !== 'string') activeRoutineIds.zen = '';

  /* ---------------- Calculations ---------------- */

  function computePlan(p) {
    var w = Number(p.weight) || 0;
    var h = Number(p.height) || 0;
    var age = Number(p.age) || 0;
    var rate = Number(p.rate) || 0;
    var act = Number(p.activity) || 1.2;
    var bmr = 10 * w + 6.25 * h - 5 * age + (p.sex === 'female' ? -161 : 5);
    var tdee = bmr * act;
    var surplus = rate * 7700 / 7;
    var target = Math.round((tdee + surplus) / 10) * 10;
    var protein = Math.round(1.8 * w);
    var fats = Math.round(target * 0.25 / 9);
    var carbs = Math.max(50, Math.round((target - protein * 4 - fats * 9) / 4));
    var leftKcal = target - (protein * 4 + fats * 9 + carbs * 4);
    if (leftKcal > 20) fats += Math.round(leftKcal / 9); // absorb rounding into fats
    var toGoal = Math.max(0, (Number(p.goal) || 0) - w);
    var weeks = rate > 0 && toGoal > 0 ? toGoal / rate : 0;
    return {
      bmr: bmr, tdee: tdee, surplus: surplus, target: target,
      protein: protein, fats: fats, carbs: carbs,
      toGoal: toGoal, weeks: weeks
    };
  }

  function dayMeals(key) { return state.meals[key] || []; }

  function dayTotals(key) {
    var t = { kcal: 0, protein: 0, fats: 0, carbs: 0 };
    dayMeals(key).forEach(function (m) {
      t.kcal += Number(m.kcal) || 0;
      t.protein += Number(m.p) || 0;
      t.fats += Number(m.f) || 0;
      t.carbs += Number(m.c) || 0;
    });
    return {
      kcal: Math.round(t.kcal),
      protein: Math.round(t.protein),
      fats: Math.round(t.fats),
      carbs: Math.round(t.carbs)
    };
  }

  /* ---------------- Ring gauge ---------------- */

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var CX = 100, CY = 100, RING_R = 72;

  function polar(ang) {
    var rad = ang * Math.PI / 180;
    return { x: CX + RING_R * Math.sin(rad), y: CY - RING_R * Math.cos(rad) };
  }

  function buildTicks() {
    var g = $('#ringTicks');
    if (!g) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 72; i++) {
      var a = i * 5;
      var r1 = 49, r2 = 55;
      var rad = a * Math.PI / 180;
      var line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', (CX + r1 * Math.sin(rad)).toFixed(2));
      line.setAttribute('y1', (CY - r1 * Math.cos(rad)).toFixed(2));
      line.setAttribute('x2', (CX + r2 * Math.sin(rad)).toFixed(2));
      line.setAttribute('y2', (CY - r2 * Math.cos(rad)).toFixed(2));
      line.setAttribute('opacity', i % 3 === 0 ? '0.95' : '0.55');
      frag.appendChild(line);
    }
    g.appendChild(frag);
  }

  function arcPath(start, sweep) {
    var a = polar(start);
    var b = polar(start + sweep);
    var large = sweep > 180 ? 1 : 0;
    return 'M ' + a.x.toFixed(2) + ' ' + a.y.toFixed(2) +
      ' A ' + RING_R + ' ' + RING_R + ' 0 ' + large + ' 1 ' + b.x.toFixed(2) + ' ' + b.y.toFixed(2);
  }

  function renderRing(consumed, plan) {
    var g = $('#ringArcs');
    if (!g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    var targets = { cal: plan.target, protein: plan.protein, fats: plan.fats, carbs: plan.carbs };
    S.RING.forEach(function (seg) {
      var target = targets[seg.key] || 0;
      var have = consumed[seg.key] || 0;
      if (target <= 0 || have <= 0) return;
      var frac = Math.max(0, Math.min(1, have / target));
      var sweep = Math.max(2, seg.sweep * frac);
      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', arcPath(seg.start, sweep));
      path.setAttribute('stroke', seg.color);
      g.appendChild(path);
    });
  }

  /* ---------------- Main screen rendering ---------------- */

  function renderWeek() {
    var wrap = $('#weekStrip');
    var html = '';
    for (var i = -3; i <= 3; i++) {
      var d = addDays(TODAY, i);
      var k = keyOf(d);
      var future = k > TODAY_KEY;
      html += '<button class="day' + (k === state.selected ? ' sel' : '') + (future ? ' future' : '') + '"' +
        (future ? ' disabled' : '') + ' data-key="' + k + '" aria-label="' + DAY_FULL[d.getDay()] + ' ' + d.getDate() + '">' +
        '<span class="dnum">' + d.getDate() + '</span>' +
        '<span class="dow">' + DAY_ABBR[d.getDay()] + '</span></button>';
    }
    wrap.innerHTML = html;
  }

  function dayLabel(key) {
    if (key === TODAY_KEY) return 'Oggi';
    var parts = key.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return DAY_FULL[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }

  function macroPills(p, f, c) {
    return '' +
      '<span class="pill"><i class="p-pink"><svg class="ic"><use href="#i-meat"/></svg></i>' + Math.round(p) + ' g</span>' +
      '<span class="pill"><i class="p-yellow"><svg class="ic"><use href="#i-drop"/></svg></i>' + Math.round(f) + ' g</span>' +
      '<span class="pill"><i class="p-blue"><svg class="ic"><use href="#i-wheat"/></svg></i>' + Math.round(c) + ' g</span>';
  }

  function renderMeals() {
    var box = document.getElementById('foodMeals') || $('#meals');
    if (!box) return;
    var list = dayMeals(state.selected);
    if (!list.length) {
      box.innerHTML = '<div class="empty">Nessun pasto registrato' + (state.selected === TODAY_KEY ? ' oggi' : '') +
        '.<br>Tocca “Aggiungi piatto” per iniziare.</div>';
      return;
    }
    var html = '';
    list.forEach(function (m) {
      var t = String(m.time || '').replace(':', '.');
      var photoBtn = '<button type="button" class="fmi-photo' + (m.photo ? '' : ' no-photo') + '" data-photo="' + esc(m.photo || '') + '" aria-label="Foto piatto">📷</button>';
      html += '<div class="food-meal-item" data-id="' + esc(m.id) + '" title="' + esc(m.name || '') + ' · Tocca per rimuovere">' +
        '<span class="fmi-name">' + esc(m.name || 'Piatto') + '</span>' +
        '<span class="fmi-text">' + esc(t) + '     ' + Math.round(m.kcal) + ' kcal</span>' +
        photoBtn +
      '</div>';
    });
    box.innerHTML = html;
  }

  function leftText(have, target) {
    var diff = Math.round(target - have);
    var n = diff >= 0 ? diff : -diff;
    return n + ' g';
  }

  function renderSummary() {
    renderFoodScore();
    renderFoodCharts();
    renderFoodDayCard();
    renderFoodPortaPranzo();
    var ac = document.getElementById('foodAidsCard');
    if (ac) ac.innerHTML = aidsCardHtml('#f97316');
    updateSmokeCountdowns();
  }

  function setLeft(el, have, target) {
    el.textContent = leftText(have, target);
    el.classList.toggle('over', have > target);
  }

  function renderAll() {
    renderWeek();
    renderSummary();
    renderMeals();
    $('#dayTitle').textContent = dayLabel(state.selected);
    $('#setupBanner').hidden = !!state.profile.saved;
    renderSportWeek();
    renderZenWeek();
    renderSleepWeek();
    renderSportDaySessions();
    renderZenDaySessions();
    renderHabits();
  }

  /* ---------------- Week strips for Sport / Zen / Sleep ---------------- */

  function dayStatusClass(status) {
    return status ? ' ' + status : '';
  }

  function foodDayStatus(k) {
    var meals = dayMeals(k);
    if (!meals.length) return 'red';
    var consumed = dayTotals(k);
    var plan = computePlan(state.profile);
    var frac = plan.target > 0 ? consumed.kcal / plan.target : 0;
    if (frac >= 0.9) return 'green';
    if (frac >= 0.4) return 'orange';
    return 'red';
  }

  function isSportFull(s) {
    if (s && s.full === true) return true;
    if (s && s.full === false) return false;
    var reps = Number(s && s.reps) || 0;
    if (reps >= 20) return true;
    var secs = Number(s && s.seconds) || (Number(s && s.minutes) || 0) * 60;
    if (secs >= 60) return true;
    return false;
  }
  function sportDayStatus(k) {
    var sess = state.sessions.filter(function (s) { return sessionDayKey(s) === k; });
    if (!sess.length) {
      var skips = state.skippedWorkouts.filter(function (s) { return sessionDayKey(s) === k; });
      if (skips.length) return 'red';
      return '';
    }
    if (sess.some(function (s) { return !isSportFull(s); })) return 'orange';
    return 'green';
  }

  function isZenFull(s) {
    if (s && s.full === true) return true;
    if (s && s.full === false) return false;
    return (Number(s && s.minutes) || 0) >= 10;
  }
  function zenDayStatus(k) {
    var sess = state.zenSessions.filter(function (s) { return sessionDayKey(s) === k; });
    if (!sess.length) {
      var skips = state.skippedZen.filter(function (s) { return sessionDayKey(s) === k; });
      if (skips.length) return 'red';
      return '';
    }
    if (sess.some(function (s) { return !isZenFull(s); })) return 'orange';
    return 'green';
  }

  function sleepDayStatus(k) {
    var entries = state.sleep.filter(function (s) { return keyOf(new Date(s.start || s.ts || Date.now())) === k; });
    // sleep entries may store date differently; fallback: entries with start in that day
    if (!entries.length) return 'red';
    var mins = 0;
    entries.forEach(function (s) { mins += Number(s.minutes) || 0; });
    if (mins >= 360) return 'green';
    if (mins >= 240) return 'orange';
    return 'red';
  }

  function renderWeekStripGeneric(stripId, statusFn) {
    var wrap = $(stripId);
    if (!wrap) return;
    var monday = new Date(TODAY);
    var dow = monday.getDay();
    monday.setDate(monday.getDate() + (dow === 0 ? -6 : 1 - dow));
    monday.setHours(0, 0, 0, 0);
    var html = '';
    for (var i = 0; i < 7; i++) {
      var d = addDays(monday, i);
      var k = keyOf(d);
      var future = k > TODAY_KEY;
      var status = future ? '' : (statusFn ? statusFn(k) : '');
      html += '<button class="day' + (k === state.selected ? ' sel' : '') + (status ? ' ' + status : '') + (k === TODAY_KEY ? ' today' : '') + (future ? ' future' : '') + '"' +
        ' data-key="' + k + '" aria-label="' + DAY_FULL[d.getDay()] + ' ' + d.getDate() + '">' +
        '<span class="dnum">' + d.getDate() + '</span>' +
        '<span class="dow">' + DAY_ABBR[d.getDay()] + '</span></button>';
    }
    wrap.innerHTML = html;
  }

  function renderSportWeek() { renderWeekStripGeneric('#sportWeek', sportDayStatus); }
  function renderZenWeek() { renderWeekStripGeneric('#zenWeek', zenDayStatus); }
  function renderSleepWeek() { renderWeekStripGeneric('#sleepWeek', sleepDayStatus); }

  // also color food week strip
  var _origRenderWeek = renderWeek;
  renderWeek = function () {
    var wrap = $('#weekStrip');
    var monday = new Date(TODAY);
    var dow = monday.getDay();
    monday.setDate(monday.getDate() + (dow === 0 ? -6 : 1 - dow));
    monday.setHours(0, 0, 0, 0);
    var html = '';
    for (var i = 0; i < 7; i++) {
      var d = addDays(monday, i);
      var k = keyOf(d);
      var future = k > TODAY_KEY;
      var status = future ? '' : foodDayStatus(k);
      html += '<button class="day' + (k === state.selected ? ' sel' : '') + (status ? ' ' + status : '') + (k === TODAY_KEY ? ' today' : '') + (future ? ' future' : '') + '"' +
        ' data-key="' + k + '" aria-label="' + DAY_FULL[d.getDay()] + ' ' + d.getDate() + '">' +
        '<span class="dnum">' + d.getDate() + '</span>' +
        '<span class="dow">' + DAY_ABBR[d.getDay()] + '</span></button>';
    }
    wrap.innerHTML = html;
  };

  /* Routine attiva Sport/Zen: dati e helper. */
  function routinesOf(link) { return link === 'sport' ? state.workouts : (link === 'zen' ? state.zen : []); }
  function saveActiveRoutines() { saveJSON(KEY_ACTIVE_ROUTINES, activeRoutineIds); }
  function activeRoutineId(link) { return activeRoutineIds && typeof activeRoutineIds[link] === 'string' ? activeRoutineIds[link] : ''; }
  function activeRoutineOf(link) {
    var id = activeRoutineId(link);
    if (!id) return null;
    var r = routinesOf(link).find(function (x) { return x.id === id; });
    if (!r) { activeRoutineIds[link] = ''; saveActiveRoutines(); return null; }
    return r;
  }
  function setActiveRoutine(link, id) {
    activeRoutineIds[link] = id || '';
    saveActiveRoutines();
  }
  function activateRoutine(link, r) {
    if (!r) return;
    setActiveRoutine(link, r.id);
    if (link === 'sport') renderWorkouts(); else renderZen();
    renderHabits();
    toast((link === 'sport' ? '💪' : '🧘') + ' Routine «' + r.name + '» attivata');
  }
  function routineIsOnDay(r, dow) { return !!r && (r.days || []).indexOf(dow) !== -1; }
  function doneSessionsOn(link, key) {
    var list = link === 'zen' ? state.zenSessions : state.sessions;
    return list.filter(function (s) { return sessionDayKey(s) === key; });
  }
  function routineDoneOn(link, routineId, key) {
    return doneSessionsOn(link, key).filter(function (s) { return s.routineId === routineId; });
  }
  function linkedHabitFor(link) {
    return linkedHabit(link) || { id: link === 'sport' ? 'h-sport' : 'h-zen', name: linkName(link), kind: 'good', link: link, days: [], time: '', difficulty: 5, done: {} };
  }
  function routineItemMeta(link, item) {
    if (link === 'zen') return asanaSec(item) + ' s';
    return exMeta(item) || ((Number(item && item.reps) || 0) + ' reps');
  }
  function activeRoutinePanelHtml(link, r) {
    var isFit = link !== 'zen';
    var all = isFit ? (r.exercises || []) : (r.asanas || []);
    var shown = all.slice(0, 6);
    var items = shown.map(function (it) {
      return '<div class="ar-item"><span>' + esc(it.name || (isFit ? 'Esercizio' : 'Asana')) + '</span><b>' + esc(routineItemMeta(link, it)) + '</b></div>';
    }).join('');
    if (all.length > shown.length) items += '<div class="ar-more">… e ' + (all.length - shown.length) + ' ' + (isFit ? 'esercizi' : 'asana') + ' in più</div>';
    return '<div class="day-sess active-routine' + (isFit ? '' : ' zen') + '">' +
      '<div class="day-sess-head"><span class="meal-name">' + esc(r.name) + '<span class="routine-active-badge">Routine attiva</span></span>' +
      '<div class="meal-kcal">🗓️ ' + esc(routineDaysLabel(r)) + '</div></div>' +
      '<div class="ar-list">' + (items || '<div class="empty">Nessun ' + (isFit ? 'esercizio' : 'asana') + ' nella routine</div>') + '</div>' +
      '<button type="button" class="ar-start" data-start-active="' + link + '">▶ Avvia sessione</button>' +
      '</div>';
  }
  function restScreenHtml(link) {
    var isToday = state.selected === TODAY_KEY;
    return '<div class="rest-screen' + (link === 'zen' ? ' zen' : '') + '">' +
      '<div class="rest-ico">🛌</div>' +
      '<strong>Giorno di riposo</strong>' +
      '<span>' + (isToday ? 'Oggi non è prevista una sessione in programma.' : 'In questo giorno non è prevista una sessione in programma.') + '</span>' +
      '<button type="button" class="rest-anticipate" data-start-active="' + link + '">' + (isToday ? '⏩ Anticipa sessione oggi' : '⏩ Avvia sessione') + '</button>' +
      '</div>';
  }
  function plannedOrActiveHtml(link, sessions, dow) {
    var act = activeRoutineOf(link);
    if (act) return '';
    return plannedRoutinesHtml(link, sessions, dow);
  }

  function renderSportDaySessions() {
    var box = $('#sportDaySessions');
    if (!box) return;
    var title = $('#sportDayTitle');
    var act = activeRoutineOf('sport');
    var sess = state.sessions.filter(function (s) { return sessionDayKey(s) === state.selected; });
    if (act) {
      box.innerHTML = '';
      if (title) title.hidden = true;
      return;
    }
    var html = plannedOrActiveHtml('sport', sess, isoDow(state.selected));
    if (!sess.length) { box.innerHTML = html || '<div class="empty">Nessuna sessione</div>'; if (title) title.hidden = false; return; }
    sess.forEach(function (s) {
      var rows = (s.exercises || []).map(function (ex, i) {
        return '<div class="sess-item" data-id="' + esc(s.id) + '" data-idx="' + i + '">' +
          '<span class="sess-item-name">' + esc(ex.name || 'Esercizio') + '</span>' +
          '<b>' + esc(exMeta(ex) || ((Number(ex.reps) || 0) + ' reps')) + '</b>' +
          '<button class="sess-item-edit" aria-label="Modifica esercizio" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button>' +
          '<button class="sess-item-del" aria-label="Elimina esercizio" title="Elimina"><svg class="ic"><use href="#i-close"/></svg></button></div>';
      }).join('');
      html += '<div class="day-sess done' + (s.manual ? ' manual' : '') + '">' +
        '<div class="day-sess-head"><span class="meal-name"><span class="sess-done-ico">✅</span>' + esc(s.name || 'Allenamento') + '</span>' +
        '<div class="meal-kcal">' + (Number(s.reps) || 0) + ' reps · ' + (Number(s.sets) || 0) + ' serie · ' + (Number(s.minutes) || 0) + ' min</div></div>' +
        '<div class="sess-items">' + (rows || '<div class="empty">Nessun esercizio</div>') + '</div></div>';
    });
    box.innerHTML = html;
    if (title) title.hidden = false;
  }

  function renderZenDaySessions() {
    var box = $('#zenDaySessions');
    if (!box) return;
    var title = $('#zenDayTitle');
    var act = activeRoutineOf('zen');
    var sess = state.zenSessions.filter(function (s) { return sessionDayKey(s) === state.selected; });
    if (act) {
      box.innerHTML = '';
      if (title) title.hidden = true;
      return;
    }
    var html = plannedOrActiveHtml('zen', sess, isoDow(state.selected));
    if (!sess.length) { box.innerHTML = html || '<div class="empty">Nessuna sessione</div>'; if (title) title.hidden = false; return; }
    sess.forEach(function (s) {
      var rows = (s.asanas || []).map(function (a, i) {
        return '<div class="sess-item" data-id="' + esc(s.id) + '" data-idx="' + i + '">' +
          '<span class="sess-item-name">' + esc(a.name || 'Asana') + '</span>' +
          '<b>' + esc(asanaSec(a)) + ' s</b>' +
          '<button class="sess-item-edit" aria-label="Modifica asana" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button>' +
          '<button class="sess-item-del" aria-label="Elimina asana" title="Elimina"><svg class="ic"><use href="#i-close"/></svg></button></div>';
      }).join('');
      html += '<div class="day-sess zen done' + (s.manual ? ' manual' : '') + '">' +
        '<div class="day-sess-head"><span class="meal-name"><span class="sess-done-ico">✅</span>' + esc(s.name || 'Yoga') + '</span>' +
        '<div class="meal-kcal">' + fmtTotalSec(sessionSec(s)) + ' · ' + (Number(s.count) || 0) + ' asana</div></div>' +
        '<div class="sess-items">' + (rows || '<div class="empty">Nessuna asana</div>') + '</div></div>';
    });
    box.innerHTML = html;
    if (title) title.hidden = false;
  }

  function editWorkoutSession(sid) {
    var s = state.sessions.find(function (x) { return x.id === sid; });
    if (!s) return;
    var r = state.workouts.find(function (x) { return x.id === s.routineId; });
    var exs = [];
    if (r && Array.isArray(r.exercises) && r.exercises.length) {
      r.exercises.forEach(function (ex) {
        var sessEx = (s.exercises || []).find(function (e) { return mapKey(e.name) === mapKey(ex.name); });
        var planned = Array.isArray(ex.sets) ? ex.sets : [];
        var doneSets = (sessEx && Array.isArray(sessEx.sets)) ? sessEx.sets : [];
        var n = Math.max(planned.length, doneSets.length);
        if (n === 0) n = 1;
        var sets = [];
        for (var i = 0; i < n; i++) {
          var ps = planned[i] || planned[planned.length - 1] || { kg: 0, reps: 0, sec: 0 };
          var ds = doneSets[i];
          if (ds) {
            sets.push({ kg: ds.kg || 0, reps: ds.reps || 0, sec: ds.sec || 0, done: true });
          } else {
            sets.push({ kg: ps.kg || 0, reps: ps.reps || 0, sec: ps.sec || 0, done: false });
          }
        }
        exs.push({ name: ex.name, rest: ex.rest || 0, note: ex.note || '', sets: sets });
      });
    } else {
      (s.exercises || []).forEach(function (ex) {
        exs.push({ name: ex.name, rest: 0, note: '', sets: (ex.sets || []).map(function (st) { return { kg: st.kg || 0, reps: st.reps || 0, sec: st.sec || 0, done: true }; }) });
        if (!exs[exs.length - 1].sets.length) exs[exs.length - 1].sets = [{ kg: 0, reps: 0, sec: 0, done: false }];
      });
    }
    wActive = { routineId: s.routineId, name: s.name, start: Date.now(), manualSeconds: null, editId: sid, originalTs: s.ts, originalMinutes: s.minutes, exercises: exs };
    saveWActive();
    $('#wSessName').textContent = s.name || 'Allenamento';
    $('#wSessErr').hidden = true;
    renderWSession();
    wSessionScreen.classList.add('on');
    wSessionScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (wClockInt) clearInterval(wClockInt);
    updateWClock();
    if (wActive.manualSeconds == null) wClockInt = setInterval(updateWClock, 1000);
    saveWActive();
    startRoutineClockTick();
  }

  function editZenSession(sid) {
    var s = state.zenSessions.find(function (x) { return x.id === sid; });
    if (!s) return;
    var r = state.zen.find(function (x) { return x.id === s.routineId; });
    var asanas = [];
    if (r && Array.isArray(r.asanas) && r.asanas.length) {
      r.asanas.forEach(function (a) {
        var sessA = (s.asanas || []).find(function (x) { return mapKey(x.name) === mapKey(a.name); });
        asanas.push({ name: a.name, sec: sessA ? (Number(sessA.sec) || asanaSec(a) || 30) : (asanaSec(a) || 30), done: !!sessA });
      });
      // keep asanas done in session but not in routine
      (s.asanas || []).forEach(function (a) {
        if (r.asanas.some(function (x) { return mapKey(x.name) === mapKey(a.name); })) return;
        asanas.push({ name: a.name, sec: Number(a.sec) || 30, done: true });
      });
    } else {
      (s.asanas || []).forEach(function (a) { asanas.push({ name: a.name, sec: Number(a.sec) || 30, done: true }); });
    }
    if (!asanas.length) asanas = [{ name: 'Asana', sec: 30, done: false }];
    zActive = { routineId: s.routineId, name: s.name, ts: s.ts, start: Date.now(), manualSeconds: null, editId: sid, originalTs: s.ts, originalMinutes: s.minutes, asanas: asanas };
    $('#zSessName').textContent = s.name || 'Yoga';
    $('#zSessErr').hidden = true;

    renderZSession();
    zSessionScreen.classList.add('on');
    zSessionScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    saveZActive();
    if (zClockInt) clearInterval(zClockInt);
    updateZClock();
    zClockInt = setInterval(updateZClock, 1000);
    startRoutineClockTick();
  }

  /* ---------------- Habit: good habits, bad habits, sport/zen links ---------------- */

  var HABIT_DAYS_SHORT = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
  var HABIT_PRESETS = { sigarette: 'Sigarette', alcol: 'Alcol', dolci: 'Dolci', caffe: 'Caffè', altro: '' };
  var SMOKE_DEFAULT = { mode: 'pouch', avgDailyCigs: 12, gramsPerDay: 9, gramsPerCig: 0.75, packPrice: 6, packGrams: 30, packCigs: 20 };

  function isoDow(key) {
    var p = String(key || '').split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var w = d.getDay();
    return w === 0 ? 7 : w;
  }
  function fmtEur(v) {
    var n = Math.max(0, Number(v) || 0);
    return n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }
  function smokeUnit(sm) {
    var s = sm || SMOKE_DEFAULT;
    if (s.mode === 'pack') return Math.max(0, +s.packPrice || 0) / Math.max(1, +s.packCigs || 20);
    return (Math.max(0, +s.packPrice || 0) / Math.max(0.1, +s.packGrams || 30)) * Math.max(0.05, +s.gramsPerCig || 0.75);
  }
  function smokePerDay(sm) {
    var s = sm || SMOKE_DEFAULT;
    return smokeUnit(s) * Math.max(0, +s.avgDailyCigs || 0);
  }
  function difficultyLabel(v) {
    var n = Number(v) || 0;
    if (n <= 3) return 'Facile';
    if (n <= 6) return 'Media';
    return 'Difficile';
  }
  function linkName(link) { return link === 'sport' ? 'Fitness' : (link === 'zen' ? 'Zen' : ''); }
  function linkedHabit(link) {
    return state.habits.find(function (h) { return h.link === link; }) || null;
  }
  function linkedHabitDays(link) {
    var list = link === 'sport' ? state.workouts : (link === 'zen' ? state.zen : []);
    var out = [];
    (list || []).forEach(function (r) {
      (r.days || []).forEach(function (d) {
        d = Number(d);
        if (d >= 1 && d <= 7 && out.indexOf(d) === -1) out.push(d);
      });
    });
    return out.sort(function (a, b) { return a - b; });
  }
  function syncLinkedHabitDays(link) {
    var d = linkedHabitDays(link);
    var changed = false;
    state.habits.forEach(function (h) {
      if (h.link !== link) return;
      if ((h.days || []).join(',') !== d.join(',')) { h.days = d.slice(); changed = true; }
    });
    if (changed) saveJSON(KEY_HABITS, state.habits);
  }
  function effectiveHabitDays(h) {
    if (h.link) {
      var d = linkedHabitDays(h.link);
      if (d.length) return d;
    }
    if (h.kind === 'bad') return ALL_DAYS.slice();
    return h.days || [];
  }
  function routineDaysLabel(r) {
    var days = normDays(r && r.days);
    if (!days.length) return 'Nessun giorno';
    if (days.length === 7) return 'Tutti i giorni';
    return days.map(function (d) { return HABIT_DAYS_SHORT[d - 1]; }).join(' · ');
  }
  function habitDaysLabel(h) {
    var days = effectiveHabitDays(h);
    if (!days.length) return 'Nessun giorno';
    if (days.length === 7) return 'Tutti i giorni';
    return days.slice().sort(function (a, b) { return a - b; }).map(function (d) { return HABIT_DAYS_SHORT[d - 1]; }).join(' · ');
  }
  function habitTimeLabel(h) { return h.time ? h.time : 'Orario da impostare'; }
  function habitDone(h, key) {
    if (h.frozen && h.frozen[key]) return true;
    if (h.link === 'sport') return state.sessions.some(function (s) { return sessionDayKey(s) === key; }) || !!(h.done && h.done[key]);
    if (h.link === 'zen') return state.zenSessions.some(function (s) { return sessionDayKey(s) === key; }) || !!(h.done && h.done[key]);
    return !!(h.done && h.done[key]);
  }
  function habitTimeMinutes(h) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(h && h.time || ''));
    if (!m) return 24 * 60 + 1;
    return Math.min(23, Number(m[1])) * 60 + Math.min(59, Number(m[2]));
  }
  function habitsForDay(key) {
    var wd = isoDow(key);
    return state.habits.filter(function (h) {
      if (effectiveHabitDays(h).indexOf(wd) !== -1) return true;
      if (h.done && h.done[key]) return true;
      if (h.frozen && h.frozen[key]) return true;
      if (h.postponed && h.postponed[key]) return true;
      if (h.extraDays && h.extraDays.indexOf(key) !== -1) return true;
      return false;
    })
      .sort(function (a, b) {
        var ta = habitTimeMinutes(a), tb = habitTimeMinutes(b);
        if (ta !== tb) return ta - tb;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });
  }
  function habitDayStatus(key) {
    var list = habitsForDay(key).filter(function (h) { return h.kind !== 'bad' && !h.link; });
    if (!list.length) return '';
    var done = list.filter(function (h) { return habitDone(h, key); }).length;
    if (done === list.length) return 'green';
    if (done > 0) return 'orange';
    return '';
  }
  function plannedRoutinesHtml(link, sessions, dow) {
    var list = link === 'sport' ? state.workouts : state.zen;
    return (list || []).filter(function (r) { return (r.days || []).indexOf(dow) !== -1; }).map(function (r) {
      return routineProgramCardHtml(link, r);
    }).join('');
  }
  function habitDiffHtml(h) {
    var v = Math.max(0, Math.min(10, Number(h.difficulty) || 0));
    return '<div class="habit-diff"><span>Difficoltà</span><div class="habit-diff-track"><i style="width:' + (v * 10) + '%"></i></div><b>' + esc(difficultyLabel(v)) + '</b></div>';
  }

  function badModeOf(h) { return h && h.badMode === 'avoid' ? 'avoid' : 'limit'; }
  function badModeLabel(h) { return badModeOf(h) === 'avoid' ? 'Da evitare' : 'Da limitare'; }
  function clampNum(v, a, b) { v = Number(v); if (!isFinite(v)) v = a; return Math.max(a, Math.min(b, v)); }
  function badDaysPerStep(diff) { return Math.max(1, Math.round(1 + (10 - clampNum(diff, 0, 10)) * 2)); }
  function badLimitAllowed(h, dayIndex) {
    var avg = Math.max(1, Math.round(Number(h.avg) || 7));
    var goal = Math.max(0, Math.min(avg, Math.round(Number(h.goal) || 0)));
    if (goal >= avg) return avg;
    if (dayIndex < 0) return avg;
    return Math.max(goal, avg - Math.floor(dayIndex / badDaysPerStep(h.difficulty)));
  }
  function badLimitReachedKey(h) {
    var avg = Math.max(1, Math.round(Number(h.avg) || 7));
    var goal = Math.max(0, Math.min(avg, Math.round(Number(h.goal) || 0)));
    var steps = Math.max(0, avg - goal);
    return keyOf(addDays(parseDayKey(h.badStart || TODAY_KEY), steps * badDaysPerStep(h.difficulty)));
  }
  function badAvoidMap(h) {
    var goal = Math.max(0, Math.round(Number(h.goal) || 0));
    var map = {};
    ALL_DAYS.forEach(function (d) { map[d] = 0; });
    if (!goal) return map;
    var t = clampNum(h.difficulty, 0, 10) / 10;
    function placeDistinct(n) {
      var res = [];
      if (n <= 0) return res;
      if (n === 1) { res.push(1 + Math.round(t * 6)); return res; }
      var step = 1 + t * (6 / (n - 1) - 1);
      for (var k = 0; k < n; k++) {
        var pos = Math.min(7, Math.max(1, 1 + Math.round(k * step)));
        while (res.indexOf(pos) !== -1 && pos < 7) pos++;
        res.push(pos);
      }
      return res;
    }
    var base = Math.floor(goal / 7), rem = goal % 7;
    ALL_DAYS.forEach(function (d) { map[d] = base; });
    placeDistinct(rem).forEach(function (d) { map[d] += 1; });
    return map;
  }
  function badAllowedForDate(h, date) {
    if (badModeOf(h) === 'avoid') return badAvoidMap(h)[isoDow(keyOf(date))] || 0;
    return badLimitAllowed(h, dayDiffKeys(h.badStart || TODAY_KEY, keyOf(date)));
  }
  function badShortSummary(h) {
    var avg = Math.max(1, Math.round(Number(h.avg) || 7));
    var goal = Math.max(0, Math.round(Number(h.goal) || 0));
    if (badModeOf(h) === 'avoid') return 'Media ' + avg + '/giorno → obiettivo ' + goal + '/settimana';
    return 'Media ' + avg + '/giorno → obiettivo ' + goal + '/giorno';
  }
  function badQuotaPlural(n) { return n === 1 ? 'consentita' : 'consentite'; }
  function badMonthCardHtml(h, y, m) {
    var first = new Date(y, m, 1);
    var offset = (first.getDay() + 6) % 7;
    var dim = new Date(y, m + 1, 0).getDate();
    var avoid = badModeOf(h) === 'avoid';
    var cells = '';
    for (var b = 0; b < offset; b++) cells += '<span class="bad-cal-blank"></span>';
    for (var d = 1; d <= dim; d++) {
      var dt = new Date(y, m, d);
      var k = keyOf(dt);
      var allowed = badAllowedForDate(h, dt);
      var cls = 'bad-cal-day' + (k === TODAY_KEY ? ' today' : '') + (k < TODAY_KEY ? ' past' : '') + (allowed === 0 ? ' zero' : '');
      var label = avoid ? (allowed > 0 ? String(allowed) : '—') : String(allowed);
      cells += '<span class="' + cls + '" title="' + d + ' ' + MONTHS_FULL[m] + ': ' + allowed + ' ' + (avoid ? 'volte consentite' : 'consentite') + '">' +
        '<span class="bad-cal-num">' + d + '</span><span class="bad-cal-qty">' + label + '</span></span>';
    }
    return '<div class="bad-month">' +
      '<div class="bad-month-head"><span>' + MONTHS_FULL[m] + ' ' + y + '</span><small>' + (avoid ? 'volte/settimana' : 'consentite/giorno') + '</small></div>' +
      '<div class="bad-cal-week">' + ['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
      '<div class="bad-cal-grid">' + cells + '</div></div>';
  }
  function badMonthsHtml(h, baseKey) {
    var sel = parseDayKey(baseKey || state.selected || TODAY_KEY);
    var startY = sel.getFullYear(), startM = sel.getMonth();
    var count = 3;
    if (badModeOf(h) === 'limit') {
      var reached = parseDayKey(badLimitReachedKey(h));
      var diff = (reached.getFullYear() - startY) * 12 + (reached.getMonth() - startM);
      count = Math.max(3, Math.min(12, diff + 2));
    }
    var html = '<div class="bad-cal-wrap">';
    for (var i = 0; i < count; i++) {
      var md = new Date(startY, startM + i, 1);
      html += badMonthCardHtml(h, md.getFullYear(), md.getMonth());
    }
    return html + '</div>';
  }
  function fmtEurSigned(v) {
    var n = Math.round((Number(v) || 0) * 100) / 100;
    var abs = Math.abs(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? '-' : '') + abs + ' €';
  }
  /* Colori contatore come Minute5: verde, giallo, arancione, rosso acceso al limite, rosso spento oltre. */
  function badCounterColor(count, allowed) {
    var ratio = allowed > 0 ? (count / allowed) : (count > 0 ? 1.5 : 0);
    if (count > allowed) return { col: '#9f1239', glow: 'none' };
    if (count === allowed && allowed > 0) return { col: '#ff2d55', glow: '0 0 16px #ff2d55' };
    if (ratio >= 0.70) return { col: '#f97316', glow: '0 0 12px rgba(249,115,22,0.55)' };
    if (ratio >= 0.40) return { col: '#eab308', glow: '0 0 12px rgba(234,179,8,0.55)' };
    return { col: '#22c55e', glow: '0 0 12px rgba(34,197,94,0.55)' };
  }
  /* Esplosione del contatore al tocco di + (scintille; fumo se il limite è già superato). */
  function badCounterFx(id, over) {
    var cards = document.querySelectorAll('#habitDayList .habit-card.bad, #habitGoodCard .habit-card.bad');
    var card = null;
    for (var c = 0; c < cards.length; c++) {
      if (cards[c].getAttribute('data-id') === id) { card = cards[c]; break; }
    }
    var wrap = card ? card.querySelector('.bad-count-ico') : null;
    if (!wrap) return;
    wrap.classList.remove('ico-pop');
    void wrap.offsetWidth;
    wrap.classList.add('ico-pop');
    setTimeout(function () { wrap.classList.remove('ico-pop'); }, 220);
    var burst = document.createElement('div');
    burst.className = 'ico-burst';
    if (over) {
      for (var i = 0; i < 12; i++) {
        var sm = document.createElement('div');
        sm.className = 'bad-smoke-p';
        sm.style.animationDelay = ((i % 4) * 0.06) + 's';
        sm.style.setProperty('--tx', Math.round((Math.random() - 0.5) * 48) + 'px');
        sm.style.setProperty('--ty', Math.round(-16 - Math.random() * 36) + 'px');
        burst.appendChild(sm);
      }
      wrap.appendChild(burst);
      setTimeout(function () { burst.remove(); }, 980);
      return;
    }
    var cols = ['#fde047', '#fb923c', '#facc15', '#ffffff', '#f97316'];
    for (var j = 0; j < 16; j++) {
      var a = (Math.PI * 2 / 16) * j + (Math.random() - 0.5) * 0.25;
      var dist = 22 + Math.random() * 24;
      var sp = document.createElement('div');
      sp.className = 'bad-spark-p';
      sp.style.background = cols[j % cols.length];
      sp.style.setProperty('--tx', Math.round(Math.cos(a) * dist) + 'px');
      sp.style.setProperty('--ty', Math.round(Math.sin(a) * dist) + 'px');
      sp.style.setProperty('--ang', Math.round((a * 180) / Math.PI) + 'deg');
      burst.appendChild(sp);
    }
    wrap.appendChild(burst);
    setTimeout(function () { burst.remove(); }, 750);
  }
  /* ---------------- v14: contatore sigarette stile Minute5 ---------------- */

  var CICCA_SM_SVG = '<svg width="24" height="24" viewBox="0 0 24 24" style="vertical-align:-0.16em;display:inline-block;"><g transform="rotate(-22 12 12)"><rect x="3" y="8.8" width="10" height="6.4" rx="1.8" fill="#d97706" stroke="#92400e" stroke-width="0.9"/><rect x="13" y="8.8" width="5.5" height="6.4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8"/><path d="M18.5 8.8 L21 9.8 L20.2 12 L21.2 14.2 L18.5 15.2 Z" fill="#334155"/><circle cx="19.8" cy="11.2" r="0.9" fill="#94a3b8"/></g></svg>';
  var BROKEN_CIG_SVG = '<svg width="22" height="14" viewBox="0 0 26 16" style="vertical-align:-0.12em;display:inline-block;"><g transform="rotate(-14 6 8)"><rect x="1" y="5" width="6.5" height="5" rx="1.2" fill="#d97706" stroke="#92400e" stroke-width="0.7"/><rect x="7.5" y="5" width="4" height="5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.7"/></g><g transform="rotate(16 19 8)"><rect x="14" y="5" width="8.5" height="5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.7"/><rect x="21.5" y="5" width="2" height="5" fill="#334155"/></g></svg>';

  function smokeCigSvg(count, allowed, extraOver) {
    if (count > allowed) {
      return CICCA_SM_SVG + (extraOver > 0 ? '<span class="smk-extra">+' + extraOver + '</span>' : '');
    }
    var ratio = allowed > 0 ? Math.max(0, Math.min(1, count / allowed)) : 0;
    var paperW = Math.max(3.5, Math.round((27 * (1 - 0.85 * ratio)) * 10) / 10);
    return '<svg width="44" height="24" viewBox="0 0 44 24" style="vertical-align:-0.14em;display:inline-block;"><g transform="rotate(-14 22 12)"><rect x="2" y="8.8" width="10" height="6.4" rx="1.6" fill="#d97706" stroke="#92400e" stroke-width="0.8"/><rect x="12" y="8.8" width="' + paperW + '" height="6.4" rx="0.6" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.8"/><rect x="' + (12 + paperW - 1.6) + '" y="8.8" width="2.2" height="6.4" rx="0.5" fill="' + (ratio > 0 ? '#fb923c' : '#e2e8f0') + '"/></g></svg>';
  }

  var smokeOpen = {};
  var PEBBLE_SVG_GAIN = '<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><ellipse cx="13" cy="14" rx="10" ry="7" transform="rotate(-10 13 14)" fill="#b43c29" stroke="#7c2d12" stroke-width="1.1"/><path d="M6 12 Q13 16 20 12" stroke="rgba(254,226,226,0.75)" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>';
  var SHELL_SVG_GAIN = '<svg width="26" height="26" viewBox="0 0 26 26" style="vertical-align:-0.18em;display:inline-block;"><path d="M3 13 C3 6.5,8 4.2,13 4.2 C18 4.2,23 6.5,23 13 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="1.1"/><path d="M3 13 C3 19.5,8 21.8,13 21.8 C18 21.8,23 19.5,23 13 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.1"/><path d="M3 13 Q6.5 11.4 9.5 13 T16.5 13 T23 13" fill="none" stroke="#64748b" stroke-width="1.2" stroke-linecap="round"/></svg>';
  var fitOpen = {};
  var zenOpen = {};
  var zenRadioGainState = loadJSON('gain.zenradio.v1', { mode: 'binaural', band: 1, song: 0, freqIdx: -1 });
  if (!zenRadioGainState || typeof zenRadioGainState !== 'object') zenRadioGainState = { mode: 'binaural', band: 1, song: 0, freqIdx: -1 };
  if (zenRadioGainState.mode !== 'music') zenRadioGainState.mode = 'binaural';
  zenRadioGainState.band = Math.max(0, Math.min(4, Number(zenRadioGainState.band) || 0));
  zenRadioGainState.song = Math.max(0, Math.min(6, Number(zenRadioGainState.song) || 0));
  zenRadioGainState.freqIdx = Number(zenRadioGainState.freqIdx);
  if (isNaN(zenRadioGainState.freqIdx)) zenRadioGainState.freqIdx = -1;
  function saveZenRadioGain() { saveJSON('gain.zenradio.v1', zenRadioGainState); }
  var gainToastT = null;
  function toast(msg) {
    var el = document.getElementById('gainToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gainToast';
      el.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:rgba(12,16,20,.96);border:1px solid #2a3440;color:#e8eef4;padding:10px 14px;border-radius:12px;font-size:12.5px;font-weight:700;z-index:99;max-width:88vw;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.55);';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    if (gainToastT) clearTimeout(gainToastT);
    gainToastT = setTimeout(function () { el.style.display = 'none'; }, 2200);
  }
  var zenAudioPlayingGain = false;
  var zenAudioCtxGain = null;
  var zenNodesGain = [];
  var zenSongTimerGain = null;
  var zenStepCounterGain = 0;
  var zenAudioSecGain = 0;
  var ZEN_AUDIO_DAY_KEY = 'gain.zenaudio.v1';
  try {
    var zenAudioSavedGain = JSON.parse(localStorage.getItem(ZEN_AUDIO_DAY_KEY) || 'null');
    if (zenAudioSavedGain && zenAudioSavedGain.day === TODAY_KEY) zenAudioSecGain = Math.max(0, Math.round(Number(zenAudioSavedGain.sec) || 0));
  } catch (e) { /* storage blocked */ }
  function saveZenAudioSecGain() {
    try { localStorage.setItem(ZEN_AUDIO_DAY_KEY, JSON.stringify({ day: TODAY_KEY, sec: zenAudioSecGain })); } catch (e) { /* storage blocked */ }
  }
  function zenAudioTodayMinGain() { return Math.floor(Math.max(0, zenAudioSecGain) / 60); }
  /* Passi indipendenti: 100 passi = 1 minuto (stessa regola del Fitness di Minute5). */
  function passiStatsGain() {
    var steps = 0;
    try {
      var ps = JSON.parse(localStorage.getItem('piggysmoke_v2') || 'null');
      if (ps && typeof ps === 'object') steps = Math.max(0, Math.round(Number(ps.stepsToday) || 0));
    } catch (e) { /* storage blocked */ }
    return { steps: steps, durMin: Math.round(steps / 100), mins: Math.floor(steps / 100) };
  }
  var zenAudioTimerGain = null;
  var smokeHalf = {};
  var smokeStash = loadJSON('gain.smokestash.v1', {});
  if (!smokeStash || typeof smokeStash !== 'object' || Array.isArray(smokeStash)) smokeStash = {};
  var smokeCtx = { id: '', key: '' };
  var smokeStashOpen = false;
  var smokeStashTilt = 0;
  var smokeSensorOn = false;
  var smokePackModal = null;
  var smokeSosModal = null;

  function badCountOf(h, key) {
    var v = h && h.counts && typeof h.counts === 'object' ? Number(h.counts[key]) : 0;
    if (!isFinite(v) || v < 0) v = 0;
    return Math.round(v * 100) / 100;
  }
  function fmtCigCount(n) {
    n = Math.round((Number(n) || 0) * 100) / 100;
    return Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',');
  }
  function smokeSpezzate(h, allowed) {
    if (badModeOf(h) !== 'limit') return 0;
    var avg = Math.max(1, Math.round(Number(h.avg) || 7));
    return Math.max(0, avg - allowed);
  }
  function smokeStashKey(id, key) { return String(id) + '|' + String(key); }
  function smokeStashGet(id, key) {
    var v = smokeStash[smokeStashKey(id, key)];
    v = Number(v);
    if (!isFinite(v) || v < 0) v = 0;
    return Math.min(20, Math.round(v * 2) / 2);
  }
  function smokeStashSet(id, key, val) {
    val = Number(val);
    if (!isFinite(val) || val < 0) val = 0;
    val = Math.min(20, Math.round(val * 2) / 2);
    smokeStash[smokeStashKey(id, key)] = val;
    saveJSON('gain.smokestash.v1', smokeStash);
  }
  function smokeConserved(allowed, count) {
    return 0;
  }
  function smokeCtxHabit() {
    var h = state.habits.find(function (x) { return x.id === smokeCtx.id; }) || null;
    return h && h.smoke ? h : null;
  }
  function smokeCardHtml(h) {
    var selKey = state.selected || TODAY_KEY;
    var allowed = badAllowedForDate(h, parseDayKey(selKey));
    var unit = smokeUnit(h.smoke);
    var avg = Math.max(1, Math.round(Number(h.avg) || 7));
    var goal = Math.max(0, Math.round(Number(h.goal) || 0));
    var count = badCountOf(h, selKey);
    var over = count > allowed;
    var cInfo = badCounterColor(count, allowed);
    var ratio = allowed > 0 ? count / allowed : (count > 0 ? 1.5 : 0);
    var extraOver = over ? Math.max(1, Math.ceil(count - allowed)) : 0;
    var earned = Math.round((avg - count) * unit * 100) / 100;
    var maxOggi = Math.round(allowed * unit * 100) / 100;
    var spezzate = smokeSpezzate(h, allowed);
    var left = Math.round((allowed - count) * 100) / 100;
    var open = !!smokeOpen[h.id];
    var avoid = badModeOf(h) === 'avoid';
    var halfKey = h.id + '|' + selKey;
    var half = smokeHalf[halfKey] || { open: false, done: false };
    var halfSpezzata = (half.open || half.done) ? 1 : 0;
    var spezzateTotal = spezzate + halfSpezzata;
    var cig = allowed === 1 ? 'sigaretta' : 'sigarette';
    var limitLine = avoid
      ? (allowed > 0 ? 'Oggi: <strong>' + allowed + '</strong> ' + (allowed === 1 ? 'consentita' : 'consentite') : 'Oggi: <strong>nessuna</strong> consentita')
      : 'Limite oggi: <strong>' + (half.done ? (allowed - 1) + ' (-1 ½)' : allowed) + '</strong> ' + cig;
    var finalLine = avoid
      ? 'Obiettivo: <strong>' + goal + '</strong> a settimana'
      : 'Finale: <strong>' + goal + '</strong> ' + (goal === 1 ? 'sigaretta' : 'sigarette');
    var halfBarW = half.done ? '0%' : (half.open ? '50%' : '100%');
    return '<div class="bad-day smk' + (open ? ' smk-open' : '') + '" data-smoke-card="' + esc(h.id) + '">' +
      '<div class="smk-crow">' +
      '<button type="button" class="smk-bcir smk-minus" data-bad-step="-1" aria-label="Togli una sigaretta">−</button>' +
      '<div class="smk-ccnt">' +
      '<div class="smk-ccount" style="color:' + cInfo.col + ';text-shadow:' + cInfo.glow + '"><span>' + fmtCigCount(count) + '</span><span class="bad-count-ico smk-ico-wrap">' + smokeCigSvg(count, allowed, extraOver) + '</span></div>' +
      '<div class="smk-ctarg"><div>' + limitLine + '</div><div>' + finalLine + '</div>' +
      (spezzateTotal > 0 ? '<div class="smk-stack"><span class="smk-stack-plus">+</span><strong>' + spezzateTotal + '</strong> ' + BROKEN_CIG_SVG + ' spezzat' + (spezzateTotal === 1 ? 'a' : 'e') + '</div>' : '') +
      '</div></div>' +
      '<button type="button" class="smk-bcir smk-plus" data-bad-step="1" aria-label="Aggiungi una sigaretta">+</button>' +
      '</div>' +
      '<button type="button" class="smk-toggle" data-smoke-toggle="' + esc(h.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-label="' + (open ? 'Chiudi' : 'Apri') + ' il contatore completo">' +
      '<svg class="ic smk-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>' + (open ? 'Mostra meno' : 'Mostra altro') + '</span></button>' +
      '<div class="smk-more">' +
      '<div class="smk-ptrack"><div class="smk-pfill" style="width:' + Math.max(0, Math.min(100, ratio * 100)).toFixed(1) + '%;background:' + cInfo.col + ';box-shadow:' + cInfo.glow + '"></div></div>' +
      '<div class="smk-salario"><span>💼 Salario settimanale</span><strong>+' + fmtEur(spezzateTotal * unit * 7) + ' (+' + fmtEur(spezzateTotal * unit) + '/gg)</strong></div>' +
      '<div class="smk-egrid">' +
      '<div class="smk-ebox"><div class="smk-elbl">Risparmiato</div><div class="smk-eval' + (earned < 0 ? ' neg' : '') + '">' + fmtEurSigned(earned) + '</div><div class="smk-esub">' + (left > 0 ? fmtCigCount(left) + ' risp.' : (over ? fmtCigCount(count - allowed) + ' oltre!' : '0 risp.')) + '</div><div class="smk-esub">🌀 ' + (Math.round(earned * 0.05 * 100) / 100).toFixed(2) + '</div></div>' +
      '<button type="button" class="smk-pack-btn" data-smoke-pack="' + esc(h.id) + '" aria-label="Apri il pacchetto delle sigarette conservate"><svg id="smkPackMini_' + esc(h.id) + '" viewBox="0 0 140 160"></svg></button>' +
      '<div class="smk-ebox"><div class="smk-elbl">Totale</div><div class="smk-eval' + ((Number(h.savedTotal)||0) < 0 ? ' neg' : '') + '">' + fmtEurSigned(Number(h.savedTotal)||0) + '</div><div class="smk-esub">accumulato</div></div>' +
      '</div>' +
      '<div class="smk-mbar"><span>🌙 Conversione automatica tra:</span><strong data-smoke-countdown>--:--:--</strong></div>' +
      '<button type="button" class="smk-sos" data-smoke-sos="' + esc(h.id) + '">🆘 SOS Voglia</button>' +
      '<div class="smk-perks">' +
      '<button type="button" class="smk-perk" data-smoke-half="' + esc(h.id) + '"><strong>🚬½ Mezza Sigaretta</strong><span>Spezza una sigaretta</span><div class="smk-half-bar"><div class="smk-half-fill" style="width:' + halfBarW + ';background:#fbbf24;"></div></div></button>' +
      '<button type="button" class="smk-perk" data-smoke-iceberg="' + esc(h.id) + '"><strong style="color:var(--cyan);">🧊 Carta Iceberg</strong><span>Sblocca al Lv.3 (Oro)</span></button>' +
      '<button type="button" class="smk-perk" data-smoke-peak="' + esc(h.id) + '"><strong style="color:#f0abfc;">⏰ Ora di Punta AI</strong><span>Analisi AI</span></button>' +
      '<button type="button" class="smk-perk" data-smoke-gadget="' + esc(h.id) + '"><strong style="color:#cbd5e1;">🔒 Gadget Bloccato</strong><span>Oggetto misterioso</span></button>' +
      '</div>' +
      '</div></div>';
  }

  /* Pacchetto sigarette conservate: disegno preso da Minute5 (drawStashPack). */
  function drawSmokePack(svgId, count, isOpen, tiltDeg) {
    var svg = document.getElementById(svgId);
    if (!svg) return;
    var rawC = Math.max(0, Math.min(20, Number(count) || 0));
    var fullN = Math.floor(rawC), hasHalf = (rawC - fullN) >= 0.45, totItems = fullN + (hasHalf ? 1 : 0);
    var rawTilt = Math.max(-35, Math.min(35, Number(tiltDeg) || 0));
    var effTilt = Math.abs(rawTilt) < 3.5 ? 0 : rawTilt;
    var shiftX = Math.round((effTilt / 35) * 26);
    var cigsSvg = '';
    if (isOpen && totItems > 0) {
      for (var i = 0; i < totItems; i++) {
        var isHalfCig = hasHalf && i === totItems - 1;
        var row = Math.floor(i / 7), rowCount = Math.min(7, totItems - row * 7), col = i % 7;
        var startX = 70 - ((rowCount - 1) * 9) / 2;
        var cx = Math.max(36, Math.min(104, startX + col * 9 + (row % 2) * 2 + shiftX));
        var cy = (isHalfCig ? 56 : 50) - row * 4.5, rot = Math.round(effTilt * 0.85), hCig = isHalfCig ? 15 : 25;
        cigsSvg += '<g transform="translate(' + cx + ',' + cy + ') rotate(' + rot + ')"><rect x="-3.8" y="-12" width="7.6" height="' + hCig + '" rx="2.2" fill="#d97706" stroke="#92400e" stroke-width="0.8"/><ellipse cx="0" cy="-12" rx="3.8" ry="2" fill="#fde68a" stroke="#b45309" stroke-width="0.7"/><circle cx="0" cy="-12" r="1.4" fill="' + (isHalfCig ? '#334155' : '#f8fafc') + '" opacity="0.65"/></g>';
      }
    }
    var backLidOpen = isOpen ? '<g><polygon points="30,56 38,34 102,34 110,56" fill="#cbd5e1" stroke="#64748b" stroke-width="1.3"/><polygon points="34,54 40,37 100,37 106,54" fill="#e2e8f0"/><polygon points="32,56 108,56 104,64 36,64" fill="#0f172a" stroke="#475569" stroke-width="1.1"/><rect x="35" y="56" width="70" height="5" fill="#94a3b8" opacity="0.35"/></g>' : '';
    var frontLidClosed = !isOpen ? '<g><path d="M30 40 C30 35,34 32,39 32 L101 32 C106 32,110 35,110 40 L110 56 L30 56 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/><line x1="30" y1="56" x2="110" y2="56" stroke="#64748b" stroke-width="1.6"/></g>' : '';
    svg.innerHTML = '<defs><linearGradient id="sp_body" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="25%" stop-color="#f8fafc"/><stop offset="75%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient><linearGradient id="sp_band" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#334155"/><stop offset="50%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>' +
      '<ellipse cx="70" cy="144" rx="44" ry="7" fill="rgba(0,0,0,0.5)"/>' + backLidOpen + cigsSvg +
      '<path d="M30 56 L110 56 L110 134 C110 139,106 142,101 142 L39 142 C34 142,30 139,30 134 Z" fill="url(#sp_body)" stroke="#94a3b8" stroke-width="1.6"/>' +
      '<rect x="30" y="78" width="80" height="14" fill="url(#sp_band)" opacity="0.88"/><line x1="36" y1="62" x2="36" y2="134" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-linecap="round"/>' + frontLidClosed;
  }
  function renderSmokePackModal() {
    if (!smokePackModal) return;
    var h = smokeCtxHabit();
    if (!h) return;
    var key = smokeCtx.key || state.selected || TODAY_KEY;
    var allowed = badAllowedForDate(h, parseDayKey(key));
    var count = badCountOf(h, key);
    var conserved = smokeStashGet(h.id, key);
    var unit = smokeUnit(h.smoke);
    drawSmokePack('smokePackBig', conserved, smokeStashOpen, smokeStashTilt);
    var sub = $('#smokePackSub');
    if (sub) sub.textContent = 'Sigarette del limite di oggi non fumate • ' + dayLabel(key) + ' • Tocca il pacchetto per aprirlo o chiuderlo.';
    var cnt = $('#smokePackCount');
    if (cnt) cnt.textContent = fmtCigCount(conserved) + ' / 20 conservate';
    var val = $('#smokePackVal');
    if (val) val.textContent = 'Valore: ' + fmtEur(conserved * unit);
    var tg = $('#smokePackToggle');
    if (tg) tg.textContent = smokeStashOpen ? '🔒 Chiudi' : '🔓 Apri';
  }
  function openSmokePack(id) {
    var h = state.habits.find(function (x) { return x.id === id; });
    if (!h || !h.smoke || !smokePackModal) return;
    smokeCtx = { id: id, key: state.selected || TODAY_KEY };
    smokeStashOpen = false; smokeStashTilt = 0;
    smokePackModal.classList.add('on');
    smokePackModal.setAttribute('aria-hidden', 'false');
    renderSmokePackModal();
  }
  function closeSmokePack() {
    if (!smokePackModal) return;
    smokePackModal.classList.remove('on');
    smokePackModal.setAttribute('aria-hidden', 'true');
  }
  function onSmokeOrient(e) {
    if (typeof e.gamma !== 'number') return;
    smokeStashTilt = Math.max(-35, Math.min(35, e.gamma * 1.1));
    renderSmokePackModal();
  }
  function enableSmokeSensor() {
    if (smokeSensorOn) return;
    var mark = function () {
      smokeSensorOn = true;
      var b = $('#smokePackSensor');
      if (b) b.textContent = '📱 Sensore Movimento Attivo ✓';
    };
    try {
      var D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function') {
        D.requestPermission().then(function (res) {
          if (res === 'granted') { window.addEventListener('deviceorientation', onSmokeOrient); mark(); }
        }).catch(function () {});
        return;
      }
      window.addEventListener('deviceorientation', onSmokeOrient);
      mark();
    } catch (e) { /* sensor not available */ }
  }

  /* SOS Voglia: respirazione 4-7-8 (5 cicli), come il minigioco di Minute5. */
  var SMOKE_BREATH = [
    { n: 'INSPIRA', s: 4, sc: 1.3, c: 'in' },
    { n: 'TRATTIENI', s: 7, sc: 1.3, c: 'hold' },
    { n: 'ESPIRA', s: 8, sc: 0.8, c: 'out' }
  ];
  var smokeBreathT = null, smokeBreathRun = false, smokeBreathCyc = 0, smokeBreathIdx = 0, smokeBreathLeft = 4;

  function renderSmokeBreath() {
    var p = SMOKE_BREATH[smokeBreathIdx];
    var c = $('#smokeBreathCircle');
    if (c) {
      c.className = 'smk-bcirc' + (smokeBreathRun ? ' ' + p.c : '');
      c.style.transform = smokeBreathRun ? 'scale(' + p.sc + ')' : 'scale(1)';
    }
    var ph = $('#smokeBreathPhase');
    if (ph) ph.textContent = smokeBreathRun ? p.n : 'PRONTO';
    var sec = $('#smokeBreathSec');
    if (sec) sec.textContent = smokeBreathRun ? String(smokeBreathLeft) : '4';
    var cyc = $('#smokeBreathCycles');
    if (cyc) cyc.textContent = 'Cicli: ' + smokeBreathCyc + ' / 5';
    var btn = $('#smokeBreathToggle');
    if (btn) btn.textContent = smokeBreathRun ? '⏸ Ferma' : (smokeBreathCyc >= 5 ? '↻ Ricomincia' : '▶ Inizia');
    var done = $('#smokeBreathDone');
    if (done) done.hidden = smokeBreathCyc < 5;
  }
  function stopSmokeBreath() {
    if (smokeBreathT) clearInterval(smokeBreathT);
    smokeBreathT = null; smokeBreathRun = false;
    renderSmokeBreath();
  }
  function resetSmokeBreath() {
    if (smokeBreathT) clearInterval(smokeBreathT);
    smokeBreathT = null; smokeBreathRun = false; smokeBreathCyc = 0; smokeBreathIdx = 0; smokeBreathLeft = SMOKE_BREATH[0].s;
    renderSmokeBreath();
  }
  function toggleSmokeBreath() {
    if (smokeBreathRun) { stopSmokeBreath(); return; }
    if (smokeBreathCyc >= 5) { smokeBreathCyc = 0; smokeBreathIdx = 0; }
    smokeBreathRun = true; smokeBreathIdx = 0; smokeBreathLeft = SMOKE_BREATH[0].s;
    if (smokeBreathT) clearInterval(smokeBreathT);
    smokeBreathT = setInterval(function () {
      smokeBreathLeft--;
      if (smokeBreathLeft <= 0) {
        smokeBreathIdx = (smokeBreathIdx + 1) % SMOKE_BREATH.length;
        if (smokeBreathIdx === 0) smokeBreathCyc++;
        smokeBreathLeft = SMOKE_BREATH[smokeBreathIdx].s;
        if (smokeBreathCyc >= 5) {
          clearInterval(smokeBreathT); smokeBreathT = null; smokeBreathRun = false; smokeBreathIdx = 0; smokeBreathLeft = SMOKE_BREATH[0].s;
          renderSmokeBreath();
          return;
        }
      }
      renderSmokeBreath();
    }, 1000);
    renderSmokeBreath();
  }
  function openSmokeSos(title) {
    if (!smokeSosModal) return;
    var tt = smokeSosModal.querySelector('.smk-mtitle');
    if (tt) tt.textContent = title || '🆘 Supera la Voglia';
    smokeSosModal.classList.add('on');
    smokeSosModal.setAttribute('aria-hidden', 'false');
    resetSmokeBreath();
  }
  function closeSmokeSos() {
    if (smokeBreathT) { clearInterval(smokeBreathT); smokeBreathT = null; }
    smokeBreathRun = false;
    if (smokeSosModal) {
      smokeSosModal.classList.remove('on');
      smokeSosModal.setAttribute('aria-hidden', 'true');
    }
  }

  function processSmokeCredits() {
    var now = new Date();
    var todayKey = keyOf(now);
    var yesterdayKey = keyOf(addDays(now, -1));
    var changed = false;
    (state.habits || []).forEach(function (h) {
      if (!h || h.kind !== 'bad' || !h.smoke) return;
      if (!isFinite(Number(h.savedTotal))) h.savedTotal = 0;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(h.lastCreditDay || ''))) h.lastCreditDay = todayKey;
      var cur = addDays(parseDayKey(h.lastCreditDay), 1);
      while (keyOf(cur) <= yesterdayKey) {
        var k = keyOf(cur);
        var unit = smokeUnit(h.smoke);
        var avg = Math.max(1, Math.round(Number(h.avg) || 7));
        var count = badCountOf(h, k);
        var earned = Math.round((avg - count) * unit * 100) / 100;
        h.savedTotal = Math.round((Number(h.savedTotal) + earned) * 100) / 100;
        awardTalismans(Math.round(earned * 0.05 * 100) / 100, 'Sigarette risparmiate');
        cur = addDays(cur, 1);
        changed = true;
      }
      h.lastCreditDay = yesterdayKey;
    });
    if (changed) saveJSON(KEY_HABITS, state.habits);
  }

  /* Conversione automatica: tempo a mezzanotte. */
  function smokeCountdownText() {
    var now = new Date();
    var end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    var s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
    return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60);
  }
  function updateSmokeCountdowns() {
    var els = document.querySelectorAll('[data-smoke-countdown]');
    if (!els.length) return;
    var t = smokeCountdownText();
    els.forEach(function (el) { el.textContent = t; });
  }
  function smokeAfterRender() {
    updateSmokeCountdowns();
    var cards = document.querySelectorAll('#habitDayList .smk, #habitGoodCard .smk');
    cards.forEach(function (card) {
      var id = card.getAttribute('data-smoke-card');
      var h = state.habits.find(function (x) { return x.id === id; });
      if (!h || !h.smoke) return;
      var key = state.selected || TODAY_KEY;
      var allowed = badAllowedForDate(h, parseDayKey(key));
      var conserved = smokeStashGet(h.id, key);
      drawSmokePack('smkPackMini_' + id, conserved, false, 0);
    });
    if (smokePackModal && smokePackModal.classList.contains('on')) renderSmokePackModal();
  }

  function triggerFitZenBurst(id, isFit) {
    var wrap = document.getElementById('fitZenIco_' + id);
    if (!wrap) return;
    wrap.classList.remove('ico-pop'); void wrap.offsetWidth; wrap.classList.add('ico-pop');
    setTimeout(function () { wrap.classList.remove('ico-pop'); }, 220);
    var burst = document.createElement('div'); burst.className = 'ico-burst'; burst.style.position = 'absolute'; burst.style.inset = '0';
    if (isFit) {
      var ring = document.createElement('div'); ring.className = 'vib-ring'; ring.style.borderColor = 'rgba(251, 113, 133, 0.95)'; burst.appendChild(ring);
      var ring2 = document.createElement('div'); ring2.className = 'vib-ring'; ring2.style.borderColor = 'rgba(251, 113, 133, 0.95)'; ring2.style.animationDelay = '0.14s'; burst.appendChild(ring2);
      var pCols = ['#fb7185', '#ff2d55', '#fda4af', '#f43f5e', '#fde047'];
      for (var i = 0; i < 12; i++) {
        var d = document.createElement('div'); var a = (Math.PI * 2 / 12) * i; var dist = 18 + Math.random() * 16;
        d.className = 'ash-p'; d.style.background = pCols[i % pCols.length];
        d.style.setProperty('--tx', Math.round(Math.cos(a) * dist) + 'px');
        d.style.setProperty('--ty', Math.round(Math.sin(a) * dist) + 'px');
        d.style.setProperty('--rot', Math.round(Math.random() * 180) + 'deg');
        burst.appendChild(d);
      }
    } else {
      var ringz = document.createElement('div'); ringz.className = 'vib-ring'; ringz.style.borderColor = 'rgba(56, 189, 248, 0.9)'; burst.appendChild(ringz);
      var wCols = ['#38bdf8', '#7dd3fc', '#e0f2fe', '#0ea5e9'];
      for (var j = 0; j < 14; j++) {
        var dr = document.createElement('div'); var a2 = (Math.PI * 2 / 14) * j + (Math.random() - 0.5) * 0.25; var dist2 = 20 + Math.random() * 22;
        dr.className = 'splash-p'; dr.style.background = wCols[j % wCols.length];
        dr.style.setProperty('--tx', Math.round(Math.cos(a2) * dist2) + 'px');
        dr.style.setProperty('--ty', Math.round(Math.sin(a2) * dist2) + 'px');
        dr.style.setProperty('--ang', Math.round((a2 * 180) / Math.PI - 45) + 'deg');
        burst.appendChild(dr);
      }
    }
    wrap.style.position = 'relative'; wrap.appendChild(burst);
    setTimeout(function () { burst.remove(); }, 650);
  }

  /* Audio Zen semplificato per Gain (portato da Minute5). */
  var DAY_FREQ_MAP_GAIN = { 1: { freq: 396, idx: 0 }, 2: { freq: 417, idx: 1 }, 3: { freq: 528, idx: 2 }, 4: { freq: 639, idx: 3 }, 5: { freq: 741, idx: 4 }, 6: { freq: 852, idx: 5 }, 0: { freq: 963, idx: 6 } };
  var SOLF_FREQS_GAIN = [396, 417, 528, 639, 741, 852, 963];
  var BINAURAL_BANDS_GAIN = [
    { name: 'Delta', hz: 2.5, desc: 'Sonno profondo' },
    { name: 'Theta', hz: 6, desc: 'Meditazione' },
    { name: 'Alpha', hz: 10, desc: 'Calma vigile' },
    { name: 'Beta', hz: 18, desc: 'Focus attivo' },
    { name: 'Gamma', hz: 40, desc: 'Chiarezza' }
  ];
  var ZEN_SONGS_GAIN = [
    { name: 'Alba sul Tibet', ms: 1850, ratios: [1, 9/8, 5/4, 3/2, 5/3, 2, 5/4], pat: [0, 2, 3, 5, 4, 3, 1, 2] },
    { name: 'Pioggia sui Ciliegi', ms: 1650, ratios: [1, 9/8, 5/4, 45/32, 3/2, 15/8, 2], pat: [0, 3, 4, 6, 5, 4, 2, 1] },
    { name: 'Respiro Profondo', ms: 2150, ratios: [1, 9/8, 4/3, 3/2, 16/9, 2], pat: [0, 2, 3, 5, 3, 2, 1, 0] },
    { name: 'Bosco di Bambù', ms: 1750, ratios: [1, 6/5, 4/3, 3/2, 9/5, 2], pat: [0, 1, 3, 4, 5, 3, 2, 1] },
    { name: "Campane d'Oro", ms: 2350, ratios: [0.5, 1, 3/2, 2, 9/4, 3], pat: [1, 2, 3, 5, 4, 2, 1, 0] },
    { name: "Onde dell'Oceano", ms: 1900, ratios: [1, 9/8, 6/5, 4/3, 3/2, 5/3, 2], pat: [0, 2, 4, 6, 5, 3, 2, 1] },
    { name: 'Notte Stellata', ms: 2450, ratios: [0.5, 1, 5/4, 3/2, 2, 5/2], pat: [0, 1, 2, 3, 4, 5, 3, 2] }
  ];
  function zenWeekdayGain(k) { var d = new Date(String(k || TODAY_KEY) + 'T12:00:00'); return isNaN(d.getTime()) ? 1 : d.getDay(); }
  function getZenFreqGain(k) {
    if (zenRadioGainState.freqIdx === SOLF_FREQS_GAIN.length) return null;
    if (zenRadioGainState.freqIdx >= 0 && zenRadioGainState.freqIdx < SOLF_FREQS_GAIN.length) return SOLF_FREQS_GAIN[zenRadioGainState.freqIdx];
    return (DAY_FREQ_MAP_GAIN[zenWeekdayGain(k)] || DAY_FREQ_MAP_GAIN[1]).freq;
  }
  function getZenFreqInfoGain(k) {
    if (zenRadioGainState.freqIdx === SOLF_FREQS_GAIN.length) return { freq: null, idx: zenRadioGainState.freqIdx, off: true };
    if (zenRadioGainState.freqIdx >= 0 && zenRadioGainState.freqIdx < SOLF_FREQS_GAIN.length) return { freq: SOLF_FREQS_GAIN[zenRadioGainState.freqIdx], idx: zenRadioGainState.freqIdx };
    return DAY_FREQ_MAP_GAIN[zenWeekdayGain(k)] || DAY_FREQ_MAP_GAIN[1];
  }
  function triggerHangNoteGain(ctx, dest, freq, dur, amp) {
    try {
      var now = ctx.currentTime, o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), ng = ctx.createGain(), g2 = ctx.createGain();
      o1.type = 'sine'; o1.frequency.setValueAtTime(freq, now);
      o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.setValueAtTime(0.18, now);
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(amp, now + 0.045);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o1.connect(ng); o2.connect(g2); g2.connect(ng); ng.connect(dest);
      o1.start(now); o2.start(now); o1.stop(now + dur + 0.06); o2.stop(now + dur + 0.06);
    } catch (e) {}
  }
  function stopZenAudioGain() {
    zenAudioPlayingGain = false;
    if (zenAudioTimerGain) saveZenAudioSecGain();
    if (zenSongTimerGain) { clearInterval(zenSongTimerGain); zenSongTimerGain = null; }
    if (zenAudioTimerGain) { clearInterval(zenAudioTimerGain); zenAudioTimerGain = null; }
    zenNodesGain.forEach(function (n) { try { if (n.stop) n.stop(); if (n.disconnect) n.disconnect(); } catch (e) {} });
    zenNodesGain = [];
    try { if (zenAudioCtxGain) { zenAudioCtxGain.close(); zenAudioCtxGain = null; } } catch (e) {}
    updateZenAudioGainUI();
  }
  function startZenAudioGain() {
    stopZenAudioGain();
    try {
      var C = window.AudioContext || window.webkitAudioContext; zenAudioCtxGain = new C();
      var root = getZenFreqGain(state.selected || TODAY_KEY);
      if (!root) { zenAudioPlayingGain = false; updateZenAudioGainUI(); return; }
      root = root > 550 ? root / 2 : root;
      if ((zenRadioGainState.mode || 'binaural') === 'binaural' && (Number(zenRadioGainState.band) || 0) >= BINAURAL_BANDS_GAIN.length) { zenAudioPlayingGain = false; updateZenAudioGainUI(); return; }
      var warmFilter = zenAudioCtxGain.createBiquadFilter();
      warmFilter.type = 'lowpass'; warmFilter.frequency.value = 540; warmFilter.Q.value = 0.6;
      var masterGain = zenAudioCtxGain.createGain();
      masterGain.gain.setValueAtTime(0.0001, zenAudioCtxGain.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.11, zenAudioCtxGain.currentTime + 1.8);
      warmFilter.connect(masterGain); masterGain.connect(zenAudioCtxGain.destination);
      zenNodesGain.push(warmFilter, masterGain);
      if ((zenRadioGainState.mode || 'binaural') === 'binaural') {
        var band = BINAURAL_BANDS_GAIN[zenRadioGainState.band] || BINAURAL_BANDS_GAIN[1];
        var merger = zenAudioCtxGain.createChannelMerger(2);
        merger.connect(warmFilter); zenNodesGain.push(merger);
        [{ mult: 0.5, gain: 0.34, type: 'sine', bin: 0 }, { mult: 1.0, gain: 0.45, type: 'sine', bin: band.hz }, { mult: 1.5, gain: 0.22, type: 'triangle', bin: 0 }].forEach(function (ly) {
          var oL = zenAudioCtxGain.createOscillator(), oR = zenAudioCtxGain.createOscillator();
          var gL = zenAudioCtxGain.createGain(), gR = zenAudioCtxGain.createGain();
          oL.type = ly.type; oR.type = ly.type;
          oL.frequency.value = root * ly.mult; oR.frequency.value = root * ly.mult + ly.bin;
          gL.gain.value = ly.gain; gR.gain.value = ly.gain;
          oL.connect(gL); gL.connect(merger, 0, 0);
          oR.connect(gR); gR.connect(merger, 0, 1);
          oL.start(); oR.start(); zenNodesGain.push(oL, oR, gL, gR);
        });
      } else {
        var song = ZEN_SONGS_GAIN[zenRadioGainState.song] || ZEN_SONGS_GAIN[0];
        var hangBus = zenAudioCtxGain.createGain();
        hangBus.gain.value = 0.78; hangBus.connect(masterGain);
        zenNodesGain.push(hangBus); zenStepCounterGain = 0;
        var playStep = function () {
          if (!zenAudioPlayingGain || !zenAudioCtxGain) return;
          var idx = song.pat[zenStepCounterGain % song.pat.length];
          triggerHangNoteGain(zenAudioCtxGain, hangBus, root * song.ratios[idx % song.ratios.length], 2.8, 0.065);
          zenStepCounterGain++;
        };
        playStep(); zenSongTimerGain = setInterval(playStep, song.ms);
      }
      zenAudioPlayingGain = true;
      if (zenAudioTimerGain) clearInterval(zenAudioTimerGain);
      zenAudioTimerGain = setInterval(function () {
        if (!zenAudioPlayingGain) return;
        zenAudioSecGain++;
        if (zenAudioSecGain % 5 === 0) saveZenAudioSecGain();
        updateZenAudioGainUI();
      }, 1000);
    } catch (e) { zenAudioPlayingGain = false; }
    updateZenAudioGainUI();
  }
  function toggleZenAudioGain() {
    if (zenAudioPlayingGain) stopZenAudioGain(); else startZenAudioGain();
  }
  function fmtZenDurGain(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return pad(m) + ':' + pad(s);
  }
  /* Zen: cumulo di sabbia accanto ai minuti guadagnati (20 -> 20 + icona). */
  function sandIco() { return '<svg class="sand-ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-sand"/></svg>'; }
  function updateZenAudioGainUI() {
    var stateTxt = zenAudioPlayingGain ? '⏸️ In pausa' : '▶ Avvia';
    var durTxt = fmtZenDurGain(zenAudioSecGain);
    var earned = zenAudioTodayMinGain();
    var earnedTxt = earned + sandIco();
    var els = document.querySelectorAll('[data-zen-card]');
    els.forEach(function (card) {
      var id = card.getAttribute('data-zen-card');
      var stEl = document.getElementById('zenAudioState_' + id);
      var duEl = document.getElementById('zenAudioDur_' + id);
      var eaEl = document.getElementById('zenAudioEarned_' + id);
      var fixed = card.hasAttribute('data-rt-fixed');
      if (stEl) stEl.textContent = stateTxt;
      if (duEl && !fixed) duEl.textContent = durTxt;
      if (eaEl && !fixed) eaEl.innerHTML = earnedTxt;
      card.classList.toggle('fzc-playing', zenAudioPlayingGain);
    });
    if (typeof updateRoutineAccreditoUI === 'function') updateRoutineAccreditoUI();
  }

  function habitBadCardHtml(h) {
    if (h.smoke) return smokeCardHtml(h);
    var avoid = badModeOf(h) === 'avoid';
    var selKey = state.selected || TODAY_KEY;
    var allowed = badAllowedForDate(h, parseDayKey(selKey));
    var allowedTxt = allowed > 0
      ? allowed + ' ' + badQuotaPlural(allowed)
      : (avoid ? 'nessuna consentita' : '0 consentite');
    var count = h.counts && typeof h.counts === 'object'
      ? Math.max(0, Math.round(Number(h.counts[selKey]) || 0)) : 0;
    var over = count > allowed;
    var cInfo = badCounterColor(count, allowed);
    var html = '';
    html += '<div class="bad-day">' +
      '<div class="bad-day-top"><span>' + esc(dayLabel(selKey)) + '</span><strong>' + esc(allowedTxt) + '</strong></div>' +
      '<div class="bad-counter">' +
      '<button type="button" class="bad-step bad-minus" data-bad-step="-1" aria-label="Togli una volta">−</button>' +
      '<div class="bad-count-box"><span class="bad-count-ico"><span class="bad-count' + (over ? ' over' : '') + '" style="color:' + cInfo.col + ';text-shadow:' + cInfo.glow + '">' + count + '</span></span>' +
      '<span class="bad-count-lbl">' + (count === 1 ? 'volta' : 'volte') + '</span></div>' +
      '<button type="button" class="bad-step bad-plus" data-bad-step="1" aria-label="Aggiungi una volta">+</button>' +
      '</div>' +
      (over ? '<div class="bad-over-note">Limite superato di ' + (count - allowed) + ' ' + ((count - allowed) === 1 ? 'volta' : 'volte') + '.</div>' : '') +
      '</div>';
    return html;
  }

  function renderHabitWeek() { renderWeekStripGeneric('#habitWeek', habitDayStatus); }

  /* Scheda Fitness/Zen stile Minute5 (time-mode) per gli habit collegati. */
  function fmtFxMin(v) {
    v = Math.round((Number(v) || 0) * 10) / 10;
    if (!isFinite(v) || v < 0) v = 0;
    return Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',');
  }
  function fxTimeColor(done, target) {
    if (done <= 0) return { col: '#9f1239', glow: 'none' };
    var ratio = target > 0 ? done / target : 0;
    if (ratio > 1) return { col: '#38bdf8', glow: '0 0 14px rgba(56,189,248,0.65)' };
    if (ratio >= 1) return { col: '#22c55e', glow: '0 0 14px rgba(34,197,94,0.55)' };
    if (ratio >= 0.70) return { col: '#eab308', glow: '0 0 12px rgba(234,179,8,0.55)' };
    if (ratio >= 0.45) return { col: '#f97316', glow: '0 0 12px rgba(249,115,22,0.55)' };
    return { col: '#ff2d55', glow: '0 0 14px rgba(255,45,85,0.6)' };
  }
  function fitZenStats(h) {
    var isFit = h.link === 'sport';
    var sel = state.selected || TODAY_KEY;
    var sd = parseDayKey(sel);
    var wd = isoDow(sel);
    var monday = addDays(sd, -(wd - 1));
    var weekKeys = [];
    for (var i = 0; i < 7; i++) weekKeys.push(keyOf(addDays(monday, i)));
    var monthPrefix = sel.slice(0, 7);
    var list = isFit ? state.sessions : state.zenSessions;
    var todayMin = 0, weekMin = 0, monthMin = 0;
    list.forEach(function (s) {
      var k = sessionDayKey(s);
      var m = isFit ? (Number(s.minutes) || 0) : (sessionSec(s) / 60);
      if (k === sel) todayMin += m;
      if (weekKeys.indexOf(k) !== -1) weekMin += m;
      if (k.slice(0, 7) === monthPrefix) monthMin += m;
    });
    var schedDays = effectiveHabitDays(h);
    var planMin = isFit ? 45 : 20;
    var weekTarget = Math.max(1, schedDays.length || 3);
    var weekGoalMin = planMin * weekTarget;
    var weekDone = 0;
    weekKeys.forEach(function (k) { if (habitDone(h, k)) weekDone++; });
    var dim = new Date(sd.getFullYear(), sd.getMonth() + 1, 0).getDate();
    var monthDone = 0, monthGoal = 0;
    for (var d = 1; d <= dim; d++) {
      var kk = monthPrefix + '-' + pad(d);
      if (schedDays.indexOf(isoDow(kk)) !== -1) monthGoal++;
      if (habitDone(h, kk)) monthDone++;
    }
    return {
      isFit: isFit, sel: sel, planMin: planMin, weekTarget: weekTarget, weekGoalMin: weekGoalMin,
      todayMin: Math.round(todayMin * 10) / 10, weekMin: Math.round(weekMin * 10) / 10, monthMin: Math.round(monthMin * 10) / 10,
      weekDone: weekDone, monthDone: monthDone, monthGoal: Math.max(1, monthGoal)
    };
  }
  function zenRadioHtml(h, fixed) {
    var hid = esc(h.id);
    return '<div class="fzc-zenbox" data-zen-card="' + hid + '"' + (fixed ? ' data-rt-fixed' : '') + '>' +
      '<button type="button" class="fzc-lbanner fzc-zenbanner" data-zen-play="' + hid + '">' +
        '<div><span>Frequenze</span><strong id="zenAudioState_' + hid + '" style="color:#fff;">▶ Avvia</strong></div>' +
        '<div><span>Durata</span><strong id="zenAudioDur_' + hid + '" style="color:#00fff9;">' + (fixed ? fixed.dur : fmtZenDurGain(zenAudioSecGain)) + '</strong></div>' +
        '<div><span>Guadagno</span><strong id="zenAudioEarned_' + hid + '" style="color:#00ff88;">' + (fixed ? fixed.gain : zenAudioTodayMinGain() + sandIco()) + '</strong></div>' +
      '</button>' +
      '<div class="fzc-deck fzc-walkie-deck">' +
        '<div class="fzc-walkie-wrap">' +
          '<img class="fzc-walkie-img" src="../scenes/walkie.png?v=20270102-111" alt="Walkie">' +
          '<button type="button" class="fzc-walkie-hot fzc-walkie-hot-top" data-zen-freq="' + hid + '" title="Cambia frequenza" aria-label="Frequenza"></button>' +
          '<button type="button" class="fzc-walkie-hot fzc-walkie-hot-bot" data-zen-wave="' + hid + '" title="Cambia onda" aria-label="Onda"></button>' +
        '</div>' +
      '</div>' +
      '<div class="fzc-readout" data-fzc-readout></div>' +
    '</div>';
  }
  function fitZenCardHtml(h) {
    var st = fitZenStats(h);
    var isFit = st.isFit;
    var mCol = isFit ? '#fb7185' : '#38bdf8';
    var pInfo = fxTimeColor(st.weekMin, st.weekGoalMin);
    var weekRatio = st.weekGoalMin > 0 ? st.weekMin / st.weekGoalMin : 0;
    var todayRem = Math.max(0, st.planMin - st.todayMin);
    var hid = esc(h.id);
    var html = '<div class="fzc" data-fzc-card="' + (isFit ? 'sport' : 'zen') + '" data-fzc-id="' + hid + '">';
    html += activeRoutineCardHtml(h.link);
    html += isFit ? passiBannerHtml() : zenRadioHtml(h);
    html += '<div class="fzc-wk"><span>Settimana: <b>' + fmtFxMin(st.weekMin) + '/' + st.weekGoalMin + ' min</b></span><span>Oggi: <b>' + fmtFxMin(st.todayMin) + '/' + st.planMin + ' min</b></span>' +
      (todayRem > 0 ? '<span>Mancano: <b>' + fmtFxMin(todayRem) + ' min</b></span>' : '<span>✓ Completata</span>') + '</div>';
    html += '<div class="fzc-ptrack"><div class="fzc-pfill" style="width:' + Math.max(0, Math.min(100, weekRatio * 100)).toFixed(1) + '%;background:' + pInfo.col + ';box-shadow:' + pInfo.glow + '"></div></div>';
    html += '<div class="fzc-mbar"><span>🌙 Conversione automatica tra:</span><strong data-smoke-countdown>--:--:--</strong></div>';
    html += '<button type="button" class="fzc-postpone" data-fzc-postpone="' + hid + '">⏭️ Posticipa sessione di oggi</button>';
    html += '<div class="fzc-perks">' +
        '<button type="button" class="fzc-perk locked" data-fzc-quick15="' + hid + '"><strong style="color:' + mCol + '">⚡ 15 Minuti Rapidi</strong><span>Sblocca al Lv.2 (Argento)</span><div class="fzc-half-bar"><div class="fzc-half-fill" style="background:' + mCol + '"></div></div></button>' +
        '<button type="button" class="fzc-perk locked" data-fzc-iceberg="' + hid + '"><strong style="color:#00fff9;">🧊 Carta Iceberg</strong><span>Sblocca al Lv.3 (Oro)</span></button>' +
        '<button type="button" class="fzc-perk locked" data-fzc-peak="' + hid + '"><strong style="color:#f0abfc;">⏰ Ora di Punta AI</strong><span>Sblocca al Lv.4 (Diamante)</span></button>' +
        '<button type="button" class="fzc-perk locked" data-fzc-clessidra="' + hid + '"><strong style="color:#67e8f9;">🔄 Gira la Clessidra</strong><span>Sblocca al Lv.5 (Supremo)</span></button>' +
        '<button type="button" class="fzc-perk fzc-full locked" data-fzc-gadget="' + hid + '"><strong style="color:#cbd5e1;">🔒 Gadget Bloccato</strong><span>Oggetto misterioso (???)</span></button>' +
      '</div>';
    html += '</div>';
    return html;
  }
  function routineProgramMin(link, r) {
    var sec = 0;
    if (link === 'zen') {
      (r.asanas || []).forEach(function (a) { sec += Number(asanaSec(a)) || 0; });
    } else {
      (r.exercises || []).forEach(function (ex) {
        var sets = ex.sets || [];
        sets.forEach(function (s) {
          var t = Number(s.sec) || 0;
          if (!t) t = (Number(s.reps) || 0) > 0 ? Math.max(20, (Number(s.reps) || 0) * 3) : 30;
          sec += t;
        });
        sec += (Number(ex.rest) || 0) * Math.max(0, sets.length - 1);
      });
    }
    var mins = Math.round(sec / 60);
    return mins > 0 ? mins : (link === 'zen' ? 20 : 40);
  }
  function routineProgramStats(link, r) {
    var sel = state.selected || TODAY_KEY;
    var monthPrefix = sel.slice(0, 7);
    var list = link === 'zen' ? state.zenSessions : state.sessions;
    var todayMin = 0, monthMin = 0, monthCount = 0;
    list.forEach(function (s) {
      if (s.routineId !== r.id) return;
      var k = sessionDayKey(s);
      var m = link === 'zen' ? ((typeof sessionSec === 'function' ? sessionSec(s) : (Number(s.minutes) || 0) * 60) / 60) : (Number(s.minutes) || 0);
      if (k === sel) todayMin += m;
      if (k.slice(0, 7) === monthPrefix) { monthMin += m; monthCount++; }
    });
    var days = normDays(r.days);
    var sd = parseDayKey(sel);
    var dim = new Date(sd.getFullYear(), sd.getMonth() + 1, 0).getDate();
    var goal = 0;
    for (var d = 1; d <= dim; d++) { if (days.indexOf(isoDow(monthPrefix + '-' + pad(d))) !== -1) goal++; }
    return {
      sel: sel, todayMin: Math.round(todayMin * 10) / 10, monthMin: Math.round(monthMin * 10) / 10,
      monthDone: monthCount, monthGoal: Math.max(1, goal), planMin: routineProgramMin(link, r)
    };
  }
  /* Sezione Passi/Frequenze sempre visibile (anche senza routine), con guadagni in minuti indipendenti:
     Passi = passi/100, Frequenze = minuti di ascolto della radio. */
  function passiBannerHtml() {
    var ps = passiStatsGain();
    return '<div class="fzc-lbanner rt-aux" id="sportPassiBox">' +
      '<div><span>Passi</span><strong id="passiCount" style="color:#fff;">' + ps.steps.toLocaleString('it-IT') + '</strong></div>' +
      '<div><span>Durata</span><strong id="passiDur" style="color:#00fff9;">' + ps.durMin + ' min</strong></div>' +
      '<div><span>Guadagno</span><strong id="passiGain" style="color:#00ff88;">+' + ps.mins + ' min</strong></div>' +
    '</div>';
  }
  function updatePassiBannerUI() {
    var box = document.getElementById('sportPassiBox');
    if (box) {
      var ps = passiStatsGain();
      var c = document.getElementById('passiCount'); if (c) c.textContent = ps.steps.toLocaleString('it-IT');
      var d = document.getElementById('passiDur'); if (d) d.textContent = ps.durMin + ' min';
      var g = document.getElementById('passiGain'); if (g) g.textContent = '+' + ps.mins + ' min';
    }
    updateRoutineAccreditoUI();
  }
  /* Accredito Convalida: somma unificata in minuti di sessione + passi/frequenze (per il giorno selezionato). */
  function updateRoutineAccreditoUI() {
    var boxes = document.querySelectorAll('[data-rt-acc]');
    if (!boxes.length) return;
    boxes.forEach(function (box) {
      var link = box.getAttribute('data-rt-link') || 'sport';
      var base = Number(box.getAttribute('data-acc-base')) || 0;
      var sel = box.getAttribute('data-acc-sel') || '';
      var planMin = Number(box.getAttribute('data-acc-plan')) || 0;
      var extra = sel === TODAY_KEY ? (link === 'sport' ? passiStatsGain().mins : zenAudioTodayMinGain()) : 0;
      var total = Math.round((base + extra) * 10) / 10;
      var evalEl = box.querySelector('.fzc-eval'), subEl = box.querySelector('.fzc-esub');
      if (evalEl) { if (link === 'zen') evalEl.innerHTML = fmtFxMin(total) + sandIco(); else evalEl.textContent = (total > 0 ? '+' : '') + fmtFxMin(total) + ' min'; }
      if (subEl) {
        var qty = link === 'sport' ? 'passi' : 'frequenze';
        subEl.textContent = base > 0 && extra > 0 ? '✓ sessione + ' + qty : (base > 0 ? '✓ sessione' : (extra > 0 ? '✓ ' + qty : '+ per ' + fmtFxMin(planMin) + 'm'));
      }
    });
  }
  /* Stato sessione in corso (sport/zen), come Sonno: start > 0 quando il timer avanza. */
  function routineLiveStart(link) {
    var a = link === 'zen' ? zActive : wActive;
    if (!a || a.editId || !(Number(a.start) > 0)) return 0;
    return Number(a.start);
  }
  function routineLiveElapsedSec(link) {
    var a = link === 'zen' ? zActive : wActive;
    if (!a || a.editId || !(Number(a.start) > 0)) return 0;
    if (a.manualSeconds != null) return Math.max(0, Number(a.manualSeconds) || 0);
    return Math.max(0, Math.floor((Date.now() - Number(a.start)) / 1000));
  }
  var rtClockTick = null;
  function updateRoutineHeroClocks() {
    document.querySelectorAll('[data-rt-clock]').forEach(function (el) {
      var lk = el.getAttribute('data-rt-clock') === 'zen' ? 'zen' : 'sport';
      var running = routineLiveStart(lk) > 0;
      var lbl = el.querySelector('[data-rt-state]');
      var tm = el.querySelector('[data-rt-time]');
      if (lbl) lbl.textContent = running ? 'In sessione' : 'Non in sessione';
      if (tm) tm.textContent = running ? fmtHMS(routineLiveElapsedSec(lk) * 1000) : '0h 00m 00s';
    });
  }
  function startRoutineClockTick() {
    if (rtClockTick) { clearInterval(rtClockTick); rtClockTick = null; }
    if (routineLiveStart('sport') > 0 || routineLiveStart('zen') > 0) {
      updateRoutineHeroClocks();
      rtClockTick = setInterval(updateRoutineHeroClocks, 1000);
    }
  }
  /* Card routine: stato sessione + timer | guadagno · avvia | nome+esercizi · Accredito Convalida + Sessione Mese. */
  function routineProgramCardHtml(link, r) {
    if (!r) return '';
    var isFit = link !== 'zen';
    var stt = routineProgramStats(link, r);
    var lh = linkedHabitFor(link);
    var sessSel = doneSessionsOn(link, stt.sel).filter(function (s) { return s.routineId === r.id; });
    var scheduledToday = (r.days || []).indexOf(isoDow(stt.sel)) !== -1;
    var isRest = !scheduledToday && !sessSel.length;
    var isDone = sessSel.length > 0 || stt.todayMin > 0;
    var isToday = stt.sel === TODAY_KEY;
    var durMin = stt.todayMin > 0 ? stt.todayMin : stt.planMin;
    var sportDayMin = 0;
    if (isFit) {
      doneSessionsOn('sport', stt.sel).forEach(function (s) { sportDayMin += (Number(s.minutes) || 0) || (Number(s.seconds) || 0) / 60; });
    }
    var gainTxt = isFit ? ('🔋 ' + f2it(sportDayMin / 100)) : (fmtFxMin(durMin) + sandIco());
    var live = routineLiveStart(link) > 0;
    var liveTxt = live ? fmtHMS(routineLiveElapsedSec(link) * 1000) : '0h 00m 00s';
    var qty = isFit ? 'passi' : 'frequenze';
    var mCol = isFit ? '#fb7185' : '#38bdf8';
    var startLabel = isRest ? (isToday ? '⏩ Anticipa sessione' : '⏩ Avvia sessione') : 'Avvia routine';
    var extraToday = stt.sel === TODAY_KEY ? (isFit ? passiStatsGain().mins : zenAudioTodayMinGain()) : 0;
    var accMin = Math.round((stt.todayMin + extraToday) * 10) / 10;
    var accTxt = isFit ? ((accMin > 0 ? '+' : '') + fmtFxMin(accMin) + ' min') : (fmtFxMin(accMin) + sandIco());
    var accSub = stt.todayMin > 0 && extraToday > 0 ? '✓ sessione + ' + qty : (stt.todayMin > 0 ? '✓ sessione' : (extraToday > 0 ? '✓ ' + qty : '+ per ' + fmtFxMin(stt.planMin) + 'm'));
    var exNames = (isFit ? (r.exercises || []) : (r.asanas || [])).map(function (x) { return x && x.name; }).filter(Boolean);
    return '<div class="fzc rt-card' + (isFit ? '' : ' zen') + '" data-rt-id="' + esc(r.id) + '">' +
      '<div class="rt-hero">' +
        '<div class="rt-hero-top">' +
          '<div class="rt-hero-tl" data-rt-clock="' + link + '">' +
            '<div class="rt-hero-state" data-rt-state>' + (live ? 'In sessione' : 'Non in sessione') + '</div>' +
            '<div class="rt-hero-time" data-rt-time>' + liveTxt + '</div>' +
          '</div>' +
          '<div class="rt-hero-gain">' +
            '<div class="rt-hero-lbl">Guadagno</div>' +
            '<div class="rt-hero-val">' + gainTxt + '</div>' +
            '<div class="rt-hero-sub">' + (isFit ? 'batteria di oggi' : '🎧 frequenze') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="rt-hero-box">' +
          '<div class="rt-hero-namerow">' +
            '<span class="rt-hero-name">' + esc(r.name) + (isDone ? '<span class="rt-done">fatta</span>' : '') + '</span>' +
            '<button type="button" class="fzc-ar-edit" data-edit-linked="' + link + '">🕒 ' + (lh.time ? 'Orario ' + esc(lh.time) : 'Imposta orario') + '</button>' +
          '</div>' +
          '<div class="rt-hero-ex">' + (exNames.length ? exNames.map(function (n) { return esc(n); }).join(' · ') : 'Nessun esercizio') + '</div>' +
          (isRest ? '<div class="rt-hero-rest">🛌 Giorno di riposo' + (isToday ? ' · puoi anticipare la sessione' : '') + '</div>' : '') +
        '</div>' +
        '<button type="button" class="save-btn rt-hero-start" data-start-active="' + link + '">' + startLabel + '</button>' +
      '</div>' +
      '<div class="fzc-egrid rt-acc' + (isFit ? ' rt-acc-album' : '') + '">' +
        '<div class="fzc-ebox" data-rt-acc data-rt-link="' + link + '" data-acc-base="' + stt.todayMin + '" data-acc-sel="' + esc(stt.sel) + '" data-acc-plan="' + stt.planMin + '"><div class="fzc-elbl">Accredito Convalida</div><div class="fzc-eval" style="color:' + mCol + '">' + accTxt + '</div><div class="fzc-esub">' + accSub + '</div></div>' +
        (isFit ? '<button type="button" class="album-btn album-album" aria-label="Album"><img src="../scenes/album.png?v=20270102-107" alt=""><span class="album-lbl">Album</span></button>' : '') +
        '<div class="fzc-ebox"><div class="fzc-elbl">Sessione Mese</div><div class="fzc-eval" style="color:' + mCol + '">' + stt.monthDone + ' / ' + stt.monthGoal + '</div><div class="fzc-esub">' + fmtFxMin(stt.monthMin) + ' min mese</div></div>' +
      '</div>' +
    '</div>';
  }
  function activeRoutineCardHtml(link) {
    var r = activeRoutineOf(link);
    if (!r) {
      return '<div class="fzc-ar fzc-ar-empty"><strong>Nessuna routine attiva</strong><span>Tocca «Attiva» su una scheda qui sotto per scegliere la routine del giorno.</span></div>';
    }
    return routineProgramCardHtml(link, r);
  }
  function renderZenRadioGain() {
    var cards = document.querySelectorAll('[data-zen-card]');
    if (!cards.length) return;
    var dk = state.selected || TODAY_KEY;
    var info = getZenFreqInfoGain(dk);
    var wd = (zenRadioGainState.freqIdx >= 0) ? ((zenRadioGainState.freqIdx + 1) % 7) : zenWeekdayGain(dk);
    var isMusic = (zenRadioGainState.mode || 'binaural') === 'music';
    cards.forEach(function (card) {
      card.querySelectorAll('[data-fzc-solf] span').forEach(function (sp) {
        sp.classList.toggle('active', Number(sp.getAttribute('data-day')) === wd);
      });
      var needle = card.querySelector('[data-fzc-needle]');
      if (needle) needle.style.left = (((info.idx + 0.5) / 7) * 100) + '%';
      var sub = card.querySelector('[data-fzc-sub]');
      var bandLbl = card.querySelector('[data-fzc-bandlbl]');
      var unitLbl = card.querySelector('[data-fzc-unitlbl]');
      var leverLbl = card.querySelector('[data-fzc-leverlbl]');
      var lever = card.querySelector('[data-zen-lever]');
      var kptr = card.querySelector('[data-fzc-knobptr]');
      var readout = card.querySelector('[data-fzc-readout]');
      if (lever) lever.classList.toggle('music', isMusic);
      if (bandLbl) bandLbl.textContent = isMusic ? 'SONG' : 'BIN';
      if (unitLbl) unitLbl.textContent = isMusic ? '1-7' : 'Hz';
      if (leverLbl) leverLbl.textContent = isMusic ? '🎵 Musica' : '🎧 Bin.';
      if (sub) {
        if (!isMusic) {
          sub.classList.remove('fzc-music-7');
          var curB = Math.max(0, Math.min(4, Number(zenRadioGainState.band) || 0));
          sub.innerHTML = BINAURAL_BANDS_GAIN.map(function (b, i) {
            return '<button type="button" data-zen-subidx="' + i + '" class="fzc-subbtn' + (i === curB ? ' active' : '') + '">' + b.name + '</button>';
          }).join('');
          if (kptr) kptr.style.transform = 'rotate(' + (-100 + curB * 50) + 'deg)';
        } else {
          sub.classList.add('fzc-music-7');
          var curS = Math.max(0, Math.min(6, Number(zenRadioGainState.song) || 0));
          sub.innerHTML = ZEN_SONGS_GAIN.map(function (s, i) {
            return '<button type="button" data-zen-subidx="' + i + '" class="fzc-subbtn' + (i === curS ? ' active' : '') + '">' + (i + 1) + '</button>';
          }).join('');
          if (kptr) kptr.style.transform = 'rotate(' + (-108 + curS * 36) + 'deg)';
        }
      }
      if (readout) {
        if (!isMusic) {
          var freqOff = (zenRadioGainState.freqIdx === SOLF_FREQS_GAIN.length);
          var bandOff = (Number(zenRadioGainState.band) === BINAURAL_BANDS_GAIN.length);
          var curB2 = Math.max(0, Math.min(4, Number(zenRadioGainState.band) || 0));
          var band2 = BINAURAL_BANDS_GAIN[curB2];
          var freqTxt = freqOff ? 'Off' : (info.freq + ' Hz');
          var bandTxt = bandOff ? 'Off' : (band2.name + ' (' + band2.hz + ' Hz • ' + band2.desc + ' • Auricolari)');
          readout.textContent = freqTxt + ' • ' + bandTxt;
        } else {
          var curS2 = Math.max(0, Math.min(6, Number(zenRadioGainState.song) || 0));
          readout.textContent = info.freq + ' Hz • Traccia ' + (curS2 + 1) + '/7: ' + ZEN_SONGS_GAIN[curS2].name;
        }
      }
    });
  }

  /* Comandi della scheda Fitness/Zen (radio, pausa relax, perk). */
  function handleFzcButton(btn) {
    if (!btn || !btn.closest) return false;
    if (btn.closest('[data-zen-play]')) {
      toggleZenAudioGain();
      return true;
    }
    if (btn.closest('[data-zen-freq]')) {
      if (zenRadioGainState.freqIdx < 0) {
        var curInfo = getZenFreqInfoGain(state.selected || TODAY_KEY);
        zenRadioGainState.freqIdx = (curInfo && typeof curInfo.idx === 'number') ? curInfo.idx : 0;
      }
      zenRadioGainState.freqIdx = (zenRadioGainState.freqIdx + 1) % (SOLF_FREQS_GAIN.length + 1);
      saveZenRadioGain();
      renderZenRadioGain();
      return true;
    }
    if (btn.closest('[data-zen-wave]')) {
      zenRadioGainState.band = ((Number(zenRadioGainState.band) || 0) + 1) % (BINAURAL_BANDS_GAIN.length + 1);
      saveZenRadioGain();
      renderZenRadioGain();
      return true;
    }
    if (btn.closest('[data-zen-knob]')) {
      if ((zenRadioGainState.mode || 'binaural') === 'binaural') zenRadioGainState.band = ((Number(zenRadioGainState.band) || 0) + 1) % BINAURAL_BANDS_GAIN.length;
      else zenRadioGainState.song = ((Number(zenRadioGainState.song) || 0) + 1) % ZEN_SONGS_GAIN.length;
      saveZenRadioGain();
      if (zenAudioPlayingGain) startZenAudioGain();
      renderZenRadioGain();
      return true;
    }
    if (btn.closest('[data-zen-lever]')) {
      zenRadioGainState.mode = (zenRadioGainState.mode || 'binaural') === 'binaural' ? 'music' : 'binaural';
      saveZenRadioGain();
      if (zenAudioPlayingGain) startZenAudioGain();
      renderZenRadioGain();
      return true;
    }
    var fzcSub = btn.closest('[data-zen-subidx]');
    if (fzcSub) {
      var subIdx = Number(fzcSub.getAttribute('data-zen-subidx')) || 0;
      if ((zenRadioGainState.mode || 'binaural') === 'binaural') zenRadioGainState.band = Math.max(0, Math.min(4, subIdx));
      else zenRadioGainState.song = Math.max(0, Math.min(6, subIdx));
      saveZenRadioGain();
      if (zenAudioPlayingGain) startZenAudioGain();
      renderZenRadioGain();
      return true;
    }
    if (btn.closest('[data-fzc-postpone]')) { toast('⏭️ Posticipa sessione: prossimamente in Gain.'); return true; }
    if (btn.closest('[data-fzc-quick15]')) { toast('⚡ 15 Minuti Rapidi: prossimamente in Gain.'); return true; }
    if (btn.closest('[data-fzc-iceberg]')) { toast('🧊 Carta Iceberg: prossimamente in Gain.'); return true; }
    if (btn.closest('[data-fzc-peak]')) { toast('⏰ Ora di Punta AI: prossimamente in Gain.'); return true; }
    if (btn.closest('[data-fzc-clessidra]')) { toast('🔄 Gira la Clessidra: prossimamente in Gain.'); return true; }
    if (btn.closest('[data-fzc-gadget]')) { toast('🔒 Gadget: prossimamente in Gain.'); return true; }
    return false;
  }

  function ghcCalendarHtml() {
    var sel = state.selected || TODAY_KEY;
    if (!ghcCalYM || ghcCalAnchor !== sel) {
      ghcCalAnchor = sel;
      ghcCalYM = { y: Number(sel.slice(0, 4)) || new Date().getFullYear(), m: (Number(sel.slice(5, 7)) || 1) - 1 };
    }
    var y = ghcCalYM.y, m = ghcCalYM.m;
    var first = new Date(y, m, 1);
    var offset = (first.getDay() + 6) % 7;
    var dim = new Date(y, m + 1, 0).getDate();
    var mk = y + '-' + pad(m + 1);
    var html = '<div class="ghc-cal">' +
      '<div class="ghc-cal-head">' +
        '<button type="button" class="ghc-cal-nav" data-ghc-calnav="-1" aria-label="Mese precedente">‹</button>' +
        '<span class="ghc-cal-title">📅 ' + MONTHS_FULL[m] + ' ' + y + '</span>' +
        '<button type="button" class="ghc-cal-nav" data-ghc-calnav="1" aria-label="Mese successivo">›</button>' +
      '</div>' +
      '<div class="ghc-cal-week"><span>L</span><span>M</span><span>M</span><span>G</span><span>V</span><span>S</span><span>D</span></div>' +
      '<div class="ghc-cal-grid">';
    for (var i = 0; i < offset; i++) html += '<span class="ghc-cal-cell empty" aria-hidden="true"></span>';
    for (var d = 1; d <= dim; d++) {
      var k = mk + '-' + pad(d);
      var future = k > TODAY_KEY;
      var dayList = habitsForDay(k).filter(function (h) { return h.kind !== 'bad' && !h.link; });
      var doneN = 0;
      dayList.forEach(function (h) { if (habitDone(h, k)) doneN++; });
      var stCls = '';
      if (!future && dayList.length) stCls = doneN === dayList.length ? ' all' : (doneN > 0 ? ' some' : ' none');
      var cls = 'ghc-cal-cell' + stCls + (k === sel ? ' sel' : '') + (k === TODAY_KEY ? ' today' : '') + (future ? ' future' : '');
      html += '<button type="button" class="' + cls + '" data-ghc-day="' + k + '" aria-label="' + esc(dayLabel(k)) + '">' + d + '</button>';
    }
    html += '</div></div>';
    return html;
  }

  function tryUndoPostpone(h, key) {
    if (!h || !h.postponed || !h.postponed[key]) return false;
    var nowK = keyOf(new Date());
    if (key !== nowK) return false;
    var used = ghcPerkUse[key];
    if (used && !(used.perk === 'postpone' && used.habitId === h.id)) return false;
    delete h.postponed[key];
    var tmrKey = keyOf(addDays(parseDayKey(key), 1));
    if (h.postponeMap && h.postponeMap[tmrKey] === key) delete h.postponeMap[tmrKey];
    if (!h.postponeMap || !h.postponeMap[tmrKey]) h.extraDays = (h.extraDays || []).filter(function (k) { return k !== tmrKey; });
    if (used && used.perk === 'postpone' && used.habitId === h.id) delete ghcPerkUse[key];
    saveJSON(KEY_HABITS, state.habits);
    saveJSON(KEY_GHC_PERKS, ghcPerkUse);
    renderAll();
    toast('↩️ Rimanda annullato: «' + h.name + '» torna da fare.');
    return true;
  }

  function badHabitHeroRow(h) {
    return '<div class="habit-card bad ghc-bad" data-id="' + esc(h.id) + '">' +
      '<div class="ghc-bad-head">' +
        '<span class="ghc-bad-name">🚫 ' + esc(h.name || 'Bad habit') + '</span>' +
        '<button type="button" class="habit-edit habit-edit-btn ghc-bad-edit" aria-label="Modifica habit" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button>' +
      '</div>' +
      habitBadCardHtml(h) +
    '</div>';
  }

  function habitGoodCardHtml() {
    var sel = state.selected || TODAY_KEY;
    var list = habitsForDay(sel).filter(function (h) { return h.kind !== 'bad' && !h.link; });
    var badList = habitsForDay(sel).filter(function (h) { return h.kind === 'bad' && !h.link; });
    if (ghcSelId && !list.some(function (h) { return h.id === ghcSelId; })) ghcSelId = null;
    var done = list.filter(function (h) { return habitDone(h, sel); }).length;
    var allDone = list.length > 0 && done === list.length;
    var pct = list.length ? Math.round((done / list.length) * 100) : 0;
    var usedToday = ghcPerkUse[sel] || null;
    var yesterdayKey = keyOf(addDays(parseDayKey(sel), -1));
    var postponeUsedYesterday = !usedToday && !!(ghcPerkUse[yesterdayKey] && ghcPerkUse[yesterdayKey].perk === 'postpone');
    var postponeUsedYesterdayForSel = postponeUsedYesterday && !!ghcSelId && ghcPerkUse[yesterdayKey].habitId === ghcSelId;
    var selHabit = ghcSelId ? list.filter(function (h) { return h.id === ghcSelId; })[0] : null;
    var rows = list.map(function (h) {
      var on = habitDone(h, sel);
      var frozen = !!(h.frozen && h.frozen[sel]);
      var post = !!(h.postponed && h.postponed[sel]);
      var isSel = ghcSelId === h.id;
      var stateTxt = frozen ? '❄️ Congelato' : (post ? '⏭️ Domani' : (on ? 'Fatto!' : 'Da fare'));
      var checkTxt = frozen ? '❄️' : (post ? '⏭️' : '✓');
      var timeTxt = h.time ? '🕒 ' + esc(h.time) : '🕒 Orario da impostare';
      return '<div class="ghc-habit' + (on ? ' done' : '') + (post ? ' postponed' : '') + (isSel ? ' selected' : '') + '" data-ghc-id="' + esc(h.id) + '">' +
        '<button type="button" class="ghc-check" data-ghc-toggle="' + esc(h.id) + '" aria-label="' + (post ? 'Annulla rimando' : (on ? 'Segna da fare' : 'Segna fatto')) + '"><span>' + checkTxt + '</span></button>' +
        '<button type="button" class="ghc-info" data-ghc-select="' + esc(h.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
          '<span class="ghc-line1"><span class="ghc-name">' + esc(h.name || 'Habit') + '</span>' +
          '<span class="ghc-state">' + stateTxt + '</span></span>' +
          '<span class="ghc-meta">' + timeTxt + '</span>' +
          '<span class="ghc-hbar"><i style="width:' + (on ? 100 : 0) + '%"></i></span>' +
        '</button>' +
        '<button type="button" class="ghc-edit" data-ghc-edit="' + esc(h.id) + '" aria-label="Modifica habit" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button>' +
        '</div>';
    }).join('');
    rows += badList.map(badHabitHeroRow).join('');
    var nowKeyUi = keyOf(new Date());
    var canUndoPostpone = !!(selHabit && sel === nowKeyUi && selHabit.postponed && selHabit.postponed[sel]);
    var disabled = (!selHabit || !!usedToday) ? ' disabled' : '';
    var postponeDisabled = (!selHabit || (!!usedToday && !canUndoPostpone) || (!usedToday && !canUndoPostpone && postponeUsedYesterdayForSel)) ? ' disabled' : '';
    var undoHint = '↩️ Rimanda attivo su «' + esc(selHabit ? selHabit.name : '') + '»: premi di nuovo ⏭️ Rimanda (o l\'icona ⏭️ sulla card) per annullare (prima di mezzanotte).';
    var hint = canUndoPostpone
      ? undoHint
      : (usedToday
        ? 'Aiuto di oggi già usato' + (usedToday.habitName ? ' su «' + esc(usedToday.habitName) + '»' : '') + '. Torna domani.'
        : (postponeUsedYesterdayForSel
          ? '⏭️ Rimanda già usato ieri per questo habit. Gli altri aiuti restano disponibili.'
          : (postponeUsedYesterday
            ? '⏭️ Rimanda già usato ieri su un altro habit.'
            : (selHabit ? 'Aiuti per «' + esc(selHabit.name) + '» · max 1 al giorno' : (list.length ? 'Tocca un habit per selezionarlo, poi usa un aiuto (max 1 al giorno)' : '')))));
    var html = '<div class="habit-card ghc-card" data-ghc-card><div class="fzc ghc">';
    html += '<div class="ghc-hero">' +
      '<div class="ghc-hero-top">' +
        '<div class="ghc-hero-tl">' +
          '<div class="ghc-hero-state">🌟 Good Habit <span>· ' + esc(dayLabel(sel)) + '</span></div>' +
          '<div class="ghc-hero-count">' + done + '/' + list.length + '</div>' +
          '<div class="ghc-hero-sub">' + (list.length ? pct + '% fatto' : 'Nessun habit oggi') + '</div>' +
        '</div>' +
        '<div class="ghc-hero-gain">' +
          '<div class="ghc-hero-lbl">Giornata</div>' +
          '<div class="ghc-hero-val">' + pct + '%</div>' +
          '<div class="ghc-hero-sub">' + (allDone ? '✅ completa' : 'da completare') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ghc-hero-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="ghc-list">' + (rows || '<div class="ghc-empty">Nessun habit da mostrare in questo giorno.</div>') + '</div>' +
    '</div>';
    html += '<div class="ghc-body">';
    html += '<div class="fzc-mbar"><span>🌙 Conversione automatica tra:</span><strong data-smoke-countdown>--:--:--</strong></div>';
    html += '<button type="button" class="fzc-validate" data-ghc-validate' + (allDone || !list.length ? ' disabled' : '') + '>' + (allDone ? '✅ Giornata Good Habit convalidata' : '✅ Convalida giornata Good Habit') + '</button>';
    html += '<div class="ghc-aiuti-hint">' + hint + '</div>';
    html += '<div class="fzc-perks ghc-perks' + (usedToday && !canUndoPostpone ? ' used' : '') + '">' +
        '<button type="button" class="fzc-perk ghc-perk' + (disabled ? ' locked' : ' ready') + '" data-ghc-perk="half"' + disabled + '><strong style="color:#fbbf24;">🌟½ Mezza Unità</strong><span>Segna l\'habit come fatto</span><div class="fzc-half-bar"><div class="fzc-half-fill" style="background:#fbbf24"></div></div></button>' +
        '<button type="button" class="fzc-perk ghc-perk' + (disabled ? ' locked' : ' ready') + '" data-ghc-perk="iceberg"' + disabled + '><strong style="color:#00fff9;">🧊 Carta Iceberg</strong><span>Congela l\'habit per oggi</span></button>' +
        '<button type="button" class="fzc-perk ghc-perk' + (postponeDisabled ? ' locked' : ' ready') + '" data-ghc-perk="postpone"' + postponeDisabled + '><strong style="color:#f0abfc;">⏭️ Rimanda</strong><span>Rimanda l\'habit a domani</span></button>' +
        '<button type="button" class="fzc-perk ghc-perk' + (disabled ? ' locked' : ' ready') + '" data-ghc-perk="clessidra"' + disabled + '><strong style="color:#67e8f9;">🔄 Gira la Clessidra</strong><span>Gira il tempo: habit fatto</span></button>' +
        '<button type="button" class="fzc-perk ghc-perk fzc-full locked" data-ghc-perk="gadget"><strong style="color:#cbd5e1;">🔒 Gadget Bloccato</strong><span>Oggetto misterioso (???)</span></button>' +
      '</div>';
    html += '</div>';
    html += '</div></div>';
    return html;
  }

  function renderHabitDay() {
    var box = $('#habitDayList');
    if (!box) return;
    var title = $('#habitDayTitle');
    if (title) title.hidden = true;
    box.innerHTML = '';
    var gbox = $('#habitGoodCard');
    if (gbox) gbox.innerHTML = habitGoodCardHtml();
    smokeAfterRender();
  }

  function renderHabitAll() {
    var box = $('#habitAllList');
    if (!box) return;
    var manList = state.habits.filter(function (h) { return !h.link; });
    if (!manList.length) {
      box.innerHTML = '<div class="empty">Nessun habit salvato.</div>';
      return;
    }
    box.innerHTML = manList.map(function (h) {
      var bad = h.kind === 'bad';
      var icon = bad ? '🚫 ' : (h.link === 'sport' ? '💪 ' : (h.link === 'zen' ? '🧘 ' : '✅ '));
      var meta = bad ? ((h.time ? '🕒 ' + h.time + ' · ' : '') + habitDaysLabel(h) + ' · ' + badShortSummary(h)) : ('🕒 ' + habitTimeLabel(h) + ' · ' + habitDaysLabel(h));
      if (bad && h.smoke) meta += ' · ' + fmtEur(smokeUnit(h.smoke)) + '/sigaretta';
      var badge = bad ? '<span class="habit-badge bad">Bad habit · ' + badModeLabel(h) + '</span>' : (h.link ? '<span class="habit-badge link">Collegato a ' + linkName(h.link) + '</span>' : '');
      return '<div class="habit-card habit-manage' + (bad ? ' bad' : '') + '" data-id="' + esc(h.id) + '">' +
        '<div class="habit-head"><div class="habit-info">' +
        '<div class="habit-name">' + icon + esc(h.name) + badge + '</div>' +
        '<div class="habit-meta">' + esc(meta) + '</div>' +
        (bad ? habitDiffHtml(h) : '') +
        '</div><div class="habit-row-btns">' +
        '<button type="button" class="habit-edit habit-edit-btn" aria-label="Modifica habit" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button>' +
        '<button type="button" class="habit-del habit-del-btn" aria-label="Elimina habit" title="Elimina"><svg class="ic"><use href="#i-close"/></svg></button>' +
        '</div></div></div>';
    }).join('');
  }

  function renderHabits() {
    renderHabitWeek();
    renderHabitScore();
    renderHabitDay();
    renderHabitAll();
  }

  /* Habit editor */
  var habitScreen = $('#habitScreen');
  var habitEditId = null;
  var habitDraftLink = null;
  var habitDraftKind = 'good';
  var habitDraftPreset = 'sigarette';
  var habitDraftSmokeMode = 'pouch';
  var habitDraftBadMode = 'limit';
  var habitDraftStart = TODAY_KEY;

  function daysSelectedIn(sel) {
    var out = [];
    document.querySelectorAll(sel + ' .habit-day.on').forEach(function (b) { out.push(Number(b.getAttribute('data-d'))); });
    return out.sort(function (a, b) { return a - b; });
  }
  function setDaysIn(sel, days) {
    document.querySelectorAll(sel + ' .habit-day').forEach(function (b) {
      b.classList.toggle('on', (days || []).indexOf(Number(b.getAttribute('data-d'))) !== -1);
    });
  }
  function habitDaysSelected() { return daysSelectedIn('#habitDays'); }
  function setHabitDays(days) { setDaysIn('#habitDays', days); }
  function routineDaysSelected() { return daysSelectedIn('#routineDays'); }
  function setRoutineDays(days) { setDaysIn('#routineDays', days); }
  function zenDaysSelected() { return daysSelectedIn('#zenDays'); }
  function setZenDays(days) { setDaysIn('#zenDays', days); }
  function readHabitSmoke() {
    return {
      mode: habitDraftSmokeMode,
      avgDailyCigs: Math.max(1, Math.round(num($('#hsAvg').value) || SMOKE_DEFAULT.avgDailyCigs)),
      gramsPerDay: Math.max(0.1, num($('#hsGramsDay').value) || SMOKE_DEFAULT.gramsPerDay),
      gramsPerCig: Math.max(0.05, num($('#hsGramsCig').value) || SMOKE_DEFAULT.gramsPerCig),
      packPrice: Math.max(0.5, num($('#hsPrice').value) || SMOKE_DEFAULT.packPrice),
      packGrams: Math.max(5, num($('#hsPackGrams').value) || SMOKE_DEFAULT.packGrams),
      packCigs: Math.max(5, Math.round(num($('#hsPackCigs').value) || SMOKE_DEFAULT.packCigs))
    };
  }
  function setHabitSmokeMode(mode) {
    habitDraftSmokeMode = mode === 'pack' ? 'pack' : 'pouch';
    document.querySelectorAll('#habitSmokeMode button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-v') === habitDraftSmokeMode);
    });
    if ($('#hsPackGramsRow')) $('#hsPackGramsRow').hidden = habitDraftSmokeMode !== 'pouch';
    if ($('#hsPackCigsRow')) $('#hsPackCigsRow').hidden = habitDraftSmokeMode !== 'pack';
    renderHabitCalc();
  }
  function fillHabitSmoke(sm) {
    var s = sm || SMOKE_DEFAULT;
    habitDraftSmokeMode = s.mode === 'pack' ? 'pack' : 'pouch';
    $('#hsAvg').value = s.avgDailyCigs;
    $('#hsGramsDay').value = s.gramsPerDay;
    $('#hsGramsCig').value = s.gramsPerCig;
    $('#hsPrice').value = s.packPrice;
    $('#hsPackGrams').value = s.packGrams;
    $('#hsPackCigs').value = s.packCigs;
    setHabitSmokeMode(habitDraftSmokeMode);
  }
  function readBadQuota() {
    var smoke = habitDraftPreset === 'sigarette';
    var avgEl = smoke ? $('#hsAvg') : $('#hbAvg');
    var goalEl = smoke ? $('#hsGoal') : $('#hbGoal');
    var avgRaw = avgEl ? num(avgEl.value) : 0;
    var goalRaw = goalEl ? num(goalEl.value) : 0;
    return {
      avg: Math.max(0, Math.round(isFinite(avgRaw) ? avgRaw : 0)),
      goal: Math.max(0, Math.round(isFinite(goalRaw) ? goalRaw : 0))
    };
  }
  function fillHabitQuota(avg, goal) {
    var a = Math.max(1, Math.round(Number(avg) || 7));
    var g = Math.max(0, Math.round(Number(goal) || 0));
    if ($('#hsGoal')) $('#hsGoal').value = String(Math.min(g, 100));
    if ($('#hbAvg')) $('#hbAvg').value = String(a);
    if ($('#hbGoal')) $('#hbGoal').value = String(Math.min(g, 100));
  }
  function renderHabitCalc() {
    var sm = readHabitSmoke();
    var unit = smokeUnit(sm), day = smokePerDay(sm), month = day * 30;
    var u = $('#hcUnit'), d = $('#hcDay'), m = $('#hcMonth'), note = $('#hcNote');
    if (u) u.textContent = fmtEur(unit);
    if (d) d.textContent = fmtEur(day);
    if (m) m.textContent = fmtEur(month);
    if (note) note.textContent = 'Ogni sigaretta non fumata fa risparmiare ' + fmtEur(unit) + '.';
  }
  function renderHabitDiff() {
    var sl = $('#habitDiff');
    if (!sl) return;
    var lbl = $('#habitDiffLbl');
    if (lbl) lbl.textContent = difficultyLabel(sl.value);
  }
  function readHabitBadDraft() {
    var quota = readBadQuota();
    var mode = habitDraftBadMode === 'avoid' ? 'avoid' : 'limit';
    var avg = Math.max(1, Math.round(Number(quota.avg) || 1));
    var goal = Math.max(0, Math.round(Number(quota.goal) || 0));
    goal = Math.min(goal, mode === 'avoid' ? avg * 7 : avg);
    var diffEl = $('#habitDiff');
    var diff = diffEl ? Number(diffEl.value) : 5;
    return {
      kind: 'bad', badMode: mode, avg: avg, goal: goal,
      difficulty: Math.max(0, Math.min(10, isFinite(diff) ? diff : 5)),
      badStart: habitDraftStart || TODAY_KEY
    };
  }
  function renderHabitMonths() {
    var wrap = $('#habitMonthsBox');
    var box = $('#habitMonths');
    if (!wrap || !box) return;
    var bad = !habitDraftLink && habitDraftKind === 'bad';
    wrap.hidden = !bad;
    if (!bad) { box.innerHTML = ''; return; }
    box.innerHTML = badMonthsHtml(readHabitBadDraft(), TODAY_KEY);
  }
  function updateHabitForm() {
    if (!habitScreen) return;
    var linked = !!habitDraftLink;
    var bad = !linked && habitDraftKind === 'bad';
    document.querySelectorAll('#habitKind button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-v') === habitDraftKind);
    });
    if ($('#habitKindRow')) $('#habitKindRow').hidden = linked;
    var note = $('#habitLinkNote');
    if (note) {
      note.hidden = !linked;
      note.textContent = linked ? 'Collegato a ' + linkName(habitDraftLink) + ': i giorni si scelgono nella modifica delle routine; l\'orario si imposta qui.' : '';
    }
    if ($('#habitDaysBox')) $('#habitDaysBox').hidden = linked || bad;
    if ($('#habitBadBox')) $('#habitBadBox').hidden = !bad;
    document.querySelectorAll('#habitPresets .mchip').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-preset') === habitDraftPreset);
    });
    document.querySelectorAll('#habitBadMode button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-v') === habitDraftBadMode);
    });
    var isSmoke = habitDraftPreset === 'sigarette';
    if ($('#habitSmokeBox')) $('#habitSmokeBox').hidden = !(bad && isSmoke);
    if ($('#habitQuotaBox')) $('#habitQuotaBox').hidden = !(bad && !isSmoke);
    var avoid = habitDraftBadMode === 'avoid';
    if ($('#hsGoalLbl')) $('#hsGoalLbl').textContent = avoid ? 'Obiettivo (sigarette/settimana)' : 'Obiettivo (sigarette/giorno)';
    if ($('#hbAvgLbl')) $('#hbAvgLbl').textContent = 'Media volte abituale (al giorno)';
    if ($('#hbGoalLbl')) $('#hbGoalLbl').textContent = avoid ? 'Obiettivo (volte a settimana)' : 'Obiettivo (volte al giorno)';
    var mn = $('#habitModeNote');
    if (mn) mn.textContent = avoid
      ? 'Da evitare: imposta l\'obiettivo di volte a settimana. La difficoltà distribuisce le volte consentite nella settimana, senza superare l\'obiettivo.'
      : 'Da limitare: imposta quante volte al giorno puoi permetterti il bad habit. La difficoltà decide quanto in fretta il limite scende dalla media all\'obiettivo.';
    renderHabitDiff();
    renderHabitMonths();
  }
  function setHabitBadMode(mode) {
    habitDraftBadMode = mode === 'avoid' ? 'avoid' : 'limit';
    updateHabitForm();
  }
  var BAD_PRESET_DEFAULTS = {
    sigarette: { avg: 12, goal: 3 },
    alcol: { avg: 4, goal: 1 },
    dolci: { avg: 5, goal: 2 },
    caffe: { avg: 4, goal: 2 },
    altro: { avg: 7, goal: 3 }
  };
  function applyHabitPreset(preset) {
    habitDraftPreset = preset;
    var nameEl = $('#habitName');
    if (preset === 'sigarette') {
      if (nameEl) nameEl.value = 'Sigarette';
      fillHabitSmoke(SMOKE_DEFAULT);
      if ($('#hsGoal')) $('#hsGoal').value = '3';
    } else {
      var label = HABIT_PRESETS[preset] || '';
      if (nameEl && (!nameEl.value.trim() || ['Sigarette', 'Alcol', 'Dolci', 'Caffè'].indexOf(nameEl.value.trim()) !== -1)) nameEl.value = label;
      var d = BAD_PRESET_DEFAULTS[preset] || BAD_PRESET_DEFAULTS.altro;
      if ($('#hbAvg')) $('#hbAvg').value = String(d.avg);
      if ($('#hbGoal')) $('#hbGoal').value = String(d.goal);
    }
    updateHabitForm();
  }
  function openHabit(h, kind) {
    habitEditId = h ? h.id : null;
    habitDraftLink = h && h.link ? h.link : null;
    habitDraftKind = h ? (h.kind === 'bad' ? 'bad' : 'good') : (kind === 'bad' ? 'bad' : 'good');
    if (habitDraftLink) habitDraftKind = 'good';
    habitDraftBadMode = h && h.kind === 'bad' && h.badMode === 'avoid' ? 'avoid' : 'limit';
    $('#habitTitle').textContent = h ? 'Modifica habit' : (habitDraftKind === 'bad' ? 'Nuovo bad habit' : 'Nuovo habit');
    $('#habitSave').textContent = h ? 'Salva modifiche' : 'Salva habit';
    $('#habitName').value = h ? h.name : '';
    $('#habitTime').value = h && h.time ? h.time : '';
    $('#habitErr').hidden = true;
    setHabitDays(h ? effectiveHabitDays(h) : []);
    $('#habitDiff').value = String(h && h.difficulty != null ? h.difficulty : 5);
    habitDraftStart = h && h.kind === 'bad' && h.badStart ? h.badStart : TODAY_KEY;
    habitDraftPreset = h && h.kind === 'bad' ? (h.smoke ? 'sigarette' : (h.preset && h.preset !== 'sigarette' ? h.preset : 'altro')) : 'sigarette';
    var sm = h && h.smoke ? JSON.parse(JSON.stringify(h.smoke)) : null;
    if (sm && h.avg != null) sm.avgDailyCigs = h.avg;
    fillHabitSmoke(sm || SMOKE_DEFAULT);
    fillHabitQuota(h && h.kind === 'bad' && h.avg != null ? h.avg : SMOKE_DEFAULT.avgDailyCigs,
      h && h.kind === 'bad' && h.goal != null ? h.goal : 3);
    if (!h && habitDraftKind === 'bad') {
      $('#habitName').value = 'Sigarette';
      habitDraftPreset = 'sigarette';
    }
    updateHabitForm();
    habitScreen.classList.add('on');
    habitScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeHabit() {
    habitEditId = null;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    habitScreen.classList.remove('on');
    habitScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function saveHabit() {
    var errEl = $('#habitErr');
    errEl.hidden = true;
    var name = $('#habitName').value.trim();
    if (!name) { errEl.textContent = 'Scrivi un nome per l\'habit.'; errEl.hidden = false; return; }
    var linked = !!habitDraftLink;
    var kind = linked ? 'good' : habitDraftKind;
    var bad = kind === 'bad';
    var prev = habitEditId ? state.habits.find(function (x) { return x.id === habitEditId; }) : null;
    var quota = null;
    if (bad) {
      quota = readBadQuota();
      var mode = habitDraftBadMode === 'avoid' ? 'avoid' : 'limit';
      if (quota.avg < 1) { errEl.textContent = 'Scrivi una media abituale maggiore di zero.'; errEl.hidden = false; return; }
      if (mode === 'limit' && quota.goal > quota.avg) { errEl.textContent = 'L\'obiettivo non può superare la media abituale.'; errEl.hidden = false; return; }
      if (mode === 'avoid' && quota.goal > quota.avg * 7) { errEl.textContent = 'L\'obiettivo settimanale non può superare la media giornaliera per 7.'; errEl.hidden = false; return; }
    }
    var days;
    if (bad) days = ALL_DAYS.slice();
    else if (linked) {
      days = linkedHabitDays(habitDraftLink);
      if (!days.length && prev && prev.days && prev.days.length) days = prev.days.slice();
    } else days = habitDaysSelected();
    var time = $('#habitTime').value || '';
    var obj = {
      id: habitEditId || ('h' + Date.now() + Math.floor(Math.random() * 1000)),
      name: shorten(name, 40),
      kind: kind,
      link: linked ? habitDraftLink : null,
      days: days,
      time: time,
      done: prev && prev.done ? prev.done : {},
      counts: prev && prev.counts && typeof prev.counts === 'object' && !Array.isArray(prev.counts) ? prev.counts : {}
    };
    if (bad) {
      obj.preset = habitDraftPreset;
      obj.difficulty = Math.max(0, Math.min(10, Number($('#habitDiff').value) || 0));
      obj.badMode = habitDraftBadMode === 'avoid' ? 'avoid' : 'limit';
      obj.avg = quota.avg;
      obj.goal = quota.goal;
      obj.badStart = prev && prev.badStart ? prev.badStart : TODAY_KEY;
      if (habitDraftPreset === 'sigarette') {
        obj.smoke = readHabitSmoke();
        obj.smoke.avgDailyCigs = quota.avg;
      }
    }
    var idx = prev ? state.habits.indexOf(prev) : -1;
    if (idx !== -1) state.habits[idx] = obj; else state.habits.push(obj);
    saveJSON(KEY_HABITS, state.habits);
    closeHabit();
    renderAll();
    renderWorkouts();
    renderZen();
  }

  if (habitScreen) {
    $('#newHabit').addEventListener('click', function () { openHabit(null, 'good'); });
    $('#newBadHabit').addEventListener('click', function () { openHabit(null, 'bad'); });
    $('#habitClose').addEventListener('click', closeHabit);
    $('#habitSave').addEventListener('click', saveHabit);
    $('#habitKind').addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b || habitDraftLink) return;
      var nk = b.getAttribute('data-v') === 'bad' ? 'bad' : 'good';
      var was = habitDraftKind;
      habitDraftKind = nk;
      if (nk === 'bad' && was !== 'bad') {
        if (!$('#habitName').value.trim()) {
          applyHabitPreset('sigarette');
        } else {
          habitDraftPreset = 'sigarette';
          fillHabitSmoke(readHabitSmoke());
          updateHabitForm();
        }
      } else {
        updateHabitForm();
      }
    });
    $('#habitPresets').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-preset]');
      if (!b) return;
      applyHabitPreset(b.getAttribute('data-preset'));
    });
    $('#habitSmokeMode').addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      setHabitSmokeMode(b.getAttribute('data-v') === 'pack' ? 'pack' : 'pouch');
    });
    $('#habitDays').addEventListener('click', function (ev) {
      var b = ev.target.closest('.habit-day');
      if (b) b.classList.toggle('on');
    });
    var badModeBox = $('#habitBadMode');
    if (badModeBox) badModeBox.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (b) setHabitBadMode(b.getAttribute('data-v') === 'avoid' ? 'avoid' : 'limit');
    });
    ['#routineDays', '#zenDays'].forEach(function (sel) {
      var box = $(sel);
      if (box) box.addEventListener('click', function (ev) {
        var b = ev.target.closest('.habit-day');
        if (b) b.classList.toggle('on');
      });
    });
    $('#habitDiff').addEventListener('input', renderHabitDiff);
    var badBoxEl = $('#habitBadBox');
    if (badBoxEl) badBoxEl.addEventListener('input', function () { renderHabitMonths(); });
    ['#hsAvg', '#hsGramsCig'].forEach(function (sel) {
      $(sel).addEventListener('input', function () {
        var avg = Math.max(1, Math.round(num($('#hsAvg').value) || 1));
        var gc = Math.max(0.05, num($('#hsGramsCig').value) || 0.05);
        $('#hsGramsDay').value = Math.round(avg * gc * 100) / 100;
        renderHabitCalc();
      });
    });
    $('#hsGramsDay').addEventListener('input', function () {
      var gd = Math.max(0.1, num($('#hsGramsDay').value) || 0.1);
      var gc = Math.max(0.05, num($('#hsGramsCig').value) || 0.05);
      $('#hsAvg').value = Math.max(1, Math.round(gd / gc));
      renderHabitCalc();
    });
    ['#hsPrice', '#hsPackGrams', '#hsPackCigs'].forEach(function (sel) {
      $(sel).addEventListener('input', renderHabitCalc);
    });
    $('#tabHabit').addEventListener('click', function (ev) {
      var btn = ev.target.closest('button');
      if (!btn) return;
      var card = btn.closest('.habit-card');
      var id = card ? card.getAttribute('data-id') : '';
      var h = id ? state.habits.find(function (x) { return x.id === id; }) : null;
      if (btn.classList.contains('habit-edit-btn')) { if (h) openHabit(h); return; }
      if (btn.classList.contains('habit-del-btn')) {
        if (!h) return;
        if (!window.confirm('Eliminare l\'habit "' + h.name + '"?')) return;
        state.habits = state.habits.filter(function (x) { return x.id !== h.id; });
        saveJSON(KEY_HABITS, state.habits);
        renderAll(); renderWorkouts(); renderZen();
        return;
      }
      if (btn.classList.contains('habit-goto')) {
        switchTab(btn.getAttribute('data-link') === 'zen' ? 'zen' : 'workout');
        return;
      }
      var fitToggle = btn.closest('[data-fit-toggle]');
      if (fitToggle && h) {
        fitOpen[h.id] = !fitOpen[h.id];
        var fitCard = btn.closest('.fitx');
        if (fitCard) fitCard.classList.toggle('fx-open', !!fitOpen[h.id]);
        fitToggle.setAttribute('aria-expanded', fitOpen[h.id] ? 'true' : 'false');
        var fitLbl = fitToggle.querySelector('span');
        if (fitLbl) fitLbl.textContent = fitOpen[h.id] ? 'Mostra meno' : 'Mostra altro';
        return;
      }
      var zenToggle = btn.closest('[data-zen-toggle]');
      if (zenToggle && h) {
        zenOpen[h.id] = !zenOpen[h.id];
        var zenCard = btn.closest('.zenx');
        if (zenCard) zenCard.classList.toggle('fx-open', !!zenOpen[h.id]);
        zenToggle.setAttribute('aria-expanded', zenOpen[h.id] ? 'true' : 'false');
        var zenLbl = zenToggle.querySelector('span');
        if (zenLbl) zenLbl.textContent = zenOpen[h.id] ? 'Mostra meno' : 'Mostra altro';
        return;
      }
      if (handleFzcButton(btn)) return;
      var smokeToggle = btn.closest('[data-smoke-toggle]');
      if (smokeToggle && h) {
        smokeOpen[h.id] = !smokeOpen[h.id];
        var smkCard = btn.closest('.smk');
        if (smkCard) smkCard.classList.toggle('smk-open', !!smokeOpen[h.id]);
        smokeToggle.setAttribute('aria-expanded', smokeOpen[h.id] ? 'true' : 'false');
        smokeToggle.setAttribute('aria-label', (smokeOpen[h.id] ? 'Chiudi' : 'Apri') + ' il contatore completo');
        var smkLbl = smokeToggle.querySelector('span');
        if (smkLbl) smkLbl.textContent = smokeOpen[h.id] ? 'Mostra meno' : 'Mostra altro';
        return;
      }
      if (btn.closest('[data-smoke-pack]') && h) { openSmokePack(h.id); return; }
      if (btn.closest('[data-smoke-sos]') && h) { openSmokeSos(); return; }
      if (btn.closest('[data-smoke-half]') && h && h.kind === 'bad' && h.smoke) {
        var halfKey2 = state.selected || TODAY_KEY;
        var halfStateKey = h.id + '|' + halfKey2;
        var hs = smokeHalf[halfStateKey] || { open: false, done: false };
        if (hs.done) { if (typeof toast === 'function') toast('Mezza sigaretta già usata oggi.'); return; }
        h.counts = h.counts && typeof h.counts === 'object' ? h.counts : {};
        var halfCur = badCountOf(h, halfKey2);
        var halfNext2 = Math.round((halfCur + 0.5) * 100) / 100;
        h.counts[halfKey2] = halfNext2;
        if (!hs.open) { hs.open = true; } else { hs.done = true; }
        smokeHalf[halfStateKey] = hs;
        saveJSON(KEY_HABITS, state.habits);
        var halfAllowed2 = badAllowedForDate(h, parseDayKey(halfKey2));
        renderAll();
        badCounterFx(h.id, halfNext2 > halfAllowed2);
        return;
      }
      if (btn.closest('[data-smoke-iceberg]') && h) { if (typeof toast === 'function') toast('🧊 Carta Iceberg: prossimamente in Gain.'); return; }
      if (btn.closest('[data-smoke-peak]') && h) { if (typeof toast === 'function') toast('⏰ Ora di Punta AI: prossimamente in Gain.'); return; }
      if (btn.closest('[data-smoke-gadget]') && h) { if (typeof toast === 'function') toast('🔒 Gadget: prossimamente in Gain.'); return; }
      var stepBtn = btn.closest('[data-bad-step]');
      if (stepBtn && h && h.link) {
        var dlt = Number(stepBtn.getAttribute('data-bad-step')) || 0;
        h.done = h.done && typeof h.done === 'object' ? h.done : {};
        if (dlt > 0) h.done[state.selected] = true; else if (dlt < 0) delete h.done[state.selected];
        saveJSON(KEY_HABITS, state.habits);
        var _burstId = h.id, _burstFit = h.link === 'sport';
        renderAll();
        if (dlt > 0) setTimeout(function () { triggerFitZenBurst(_burstId, _burstFit); }, 0);
        return;
      }
      if (stepBtn && h && h.kind === 'bad') {
        var delta = Number(stepBtn.getAttribute('data-bad-step')) || 0;
        var selKey = state.selected || TODAY_KEY;
        h.counts = h.counts && typeof h.counts === 'object' ? h.counts : {};
        var isSmk = !!h.smoke;
        var curCount = isSmk ? badCountOf(h, selKey) : Math.max(0, Math.round(Number(h.counts[selKey]) || 0));
        var nextCount = Math.max(0, curCount + delta);
        if (isSmk) nextCount = Math.round(nextCount * 100) / 100;
        if (nextCount > 0) h.counts[selKey] = nextCount; else delete h.counts[selKey];
        saveJSON(KEY_HABITS, state.habits);
        var nextOver = delta > 0 ? nextCount > badAllowedForDate(h, parseDayKey(selKey)) : false;
        renderAll();
        if (delta > 0) badCounterFx(h.id, nextOver);
        return;
      }
      if (btn.classList.contains('habit-toggle') && h) {
        h.done = h.done && typeof h.done === 'object' ? h.done : {};
        if (h.done[state.selected]) delete h.done[state.selected]; else h.done[state.selected] = true;
        saveJSON(KEY_HABITS, state.habits);
        renderAll();
        return;
      }
      if (btn.closest('[data-ghc-calnav]')) {
        var calDir = Number(btn.closest('[data-ghc-calnav]').getAttribute('data-ghc-calnav')) || 0;
        var calSel = state.selected || TODAY_KEY;
        var calY = ghcCalYM ? ghcCalYM.y : Number(calSel.slice(0, 4));
        var calM = ghcCalYM ? ghcCalYM.m : Number(calSel.slice(5, 7)) - 1;
        calM += calDir;
        if (calM < 0) { calM = 11; calY--; } else if (calM > 11) { calM = 0; calY++; }
        ghcCalYM = { y: calY, m: calM };
        ghcCalAnchor = calSel;
        var calBox = $('#habitGoodCard');
        if (calBox) calBox.innerHTML = habitGoodCardHtml();
        return;
      }
      if (btn.closest('[data-ghc-day]')) {
        var calDay = btn.closest('[data-ghc-day]').getAttribute('data-ghc-day');
        if (!calDay) return;
        state.selected = calDay;
        ghcCalAnchor = calDay;
        ghcCalYM = { y: Number(calDay.slice(0, 4)), m: Number(calDay.slice(5, 7)) - 1 };
        renderAll();
        renderWorkouts();
        renderZen();
        renderSleep();
        return;
      }
      if (btn.closest('[data-ghc-edit]')) {
        var geId = btn.closest('[data-ghc-edit]').getAttribute('data-ghc-edit');
        var ge = state.habits.find(function (x) { return x.id === geId; });
        if (ge) openHabit(ge);
        return;
      }
      if (btn.closest('[data-ghc-select]')) {
        var gsId = btn.closest('[data-ghc-select]').getAttribute('data-ghc-select');
        ghcSelId = ghcSelId === gsId ? null : gsId;
        var gsBox = $('#habitGoodCard');
        if (gsBox) gsBox.innerHTML = habitGoodCardHtml();
        return;
      }
      if (btn.closest('[data-ghc-toggle]')) {
        var ghId = btn.getAttribute('data-ghc-toggle');
        var gh = state.habits.find(function (x) { return x.id === ghId; });
        if (!gh) return;
        var ghKey = state.selected || TODAY_KEY;
        gh.done = gh.done && typeof gh.done === 'object' ? gh.done : {};
        gh.frozen = gh.frozen && typeof gh.frozen === 'object' ? gh.frozen : {};
        gh.postponed = gh.postponed && typeof gh.postponed === 'object' ? gh.postponed : {};
        gh.extraDays = Array.isArray(gh.extraDays) ? gh.extraDays : [];
        gh.postponeMap = gh.postponeMap && typeof gh.postponeMap === 'object' && !Array.isArray(gh.postponeMap) ? gh.postponeMap : {};
        if (gh.postponed[ghKey]) {
          if (!tryUndoPostpone(gh, ghKey)) toast('Rimanda non annullabile: è passata la mezzanotte.');
          return;
        }
        if (gh.done[ghKey] || gh.frozen[ghKey]) {
          delete gh.done[ghKey]; delete gh.frozen[ghKey];
        } else if (gh.postponeMap[ghKey]) {
          var originKey = gh.postponeMap[ghKey];
          gh.done = gh.done && typeof gh.done === 'object' ? gh.done : {};
          if (!gh.done[originKey]) awardTalismans(0.10, 'Habit rimandato completato');
          gh.done[originKey] = true;
          gh.done[ghKey] = true;
          if (gh.postponed) delete gh.postponed[originKey];
          gh.extraDays = gh.extraDays.filter(function (k) { return k !== ghKey; });
          delete gh.postponeMap[ghKey];
        } else {
          gh.done[ghKey] = true;
          awardTalismans(0.10, 'Habit completato');
        }
        saveJSON(KEY_HABITS, state.habits);
        renderAll();
        return;
      }
      if (btn.closest('[data-ghc-validate]')) {
        var selV = state.selected || TODAY_KEY;
        var gl = habitsForDay(selV).filter(function (x) { return x.kind !== 'bad' && !x.link; });
        if (!gl.length) { toast('Nessun good habit da convalidare.'); return; }
        gl.forEach(function (x) {
          x.done = x.done && typeof x.done === 'object' ? x.done : {};
          x.frozen = x.frozen && typeof x.frozen === 'object' ? x.frozen : {};
          x.postponed = x.postponed && typeof x.postponed === 'object' ? x.postponed : {};
          x.extraDays = Array.isArray(x.extraDays) ? x.extraDays : [];
          x.postponeMap = x.postponeMap && typeof x.postponeMap === 'object' && !Array.isArray(x.postponeMap) ? x.postponeMap : {};
          if (x.postponeMap[selV]) {
            var oKey = x.postponeMap[selV];
            if (!x.done[oKey]) awardTalismans(0.10, 'Habit rimandato completato');
            x.done[oKey] = true;
            x.done[selV] = true;
            delete x.postponed[oKey];
            x.extraDays = x.extraDays.filter(function (k) { return k !== selV; });
            delete x.postponeMap[selV];
          } else {
            x.done[selV] = true;
            if (x.frozen) delete x.frozen[selV];
            if (x.postponed) delete x.postponed[selV];
          }
        });
        saveJSON(KEY_HABITS, state.habits);
        renderAll();
        toast('✅ Giornata Good Habit convalidata!');
        return;
      }
      var ghPerk = btn.closest('[data-ghc-perk]');
      if (ghPerk) {
        var pk = ghPerk.getAttribute('data-ghc-perk');
        if (pk === 'gadget') { toast('🔒 Gadget: prossimamente in Gain.'); return; }
        var gpk = state.selected || TODAY_KEY;
        if (!ghcSelId) { toast('Tocca prima un habit per selezionarlo.'); return; }
        var gpH = state.habits.find(function (x) { return x.id === ghcSelId && x.kind !== 'bad' && !x.link; });
        if (!gpH) { toast('Tocca prima un habit per selezionarlo.'); return; }
        gpH.done = gpH.done && typeof gpH.done === 'object' ? gpH.done : {};
        gpH.frozen = gpH.frozen && typeof gpH.frozen === 'object' ? gpH.frozen : {};
        gpH.postponed = gpH.postponed && typeof gpH.postponed === 'object' ? gpH.postponed : {};
        gpH.extraDays = Array.isArray(gpH.extraDays) ? gpH.extraDays : [];
        gpH.postponeMap = gpH.postponeMap && typeof gpH.postponeMap === 'object' && !Array.isArray(gpH.postponeMap) ? gpH.postponeMap : {};
        var nowKeyPerk = keyOf(new Date());
        var undoPostpone = !!(pk === 'postpone' && gpk === nowKeyPerk && gpH.postponed[gpk] && (!ghcPerkUse[gpk] || (ghcPerkUse[gpk].perk === 'postpone' && ghcPerkUse[gpk].habitId === gpH.id)));
        if (undoPostpone) { tryUndoPostpone(gpH, gpk); return; }
        if (ghcPerkUse[gpk]) { toast('Aiuto di oggi già usato. Torna domani.'); return; }
        if (pk === 'half' || pk === 'clessidra') {
          gpH.done[gpk] = true; delete gpH.frozen[gpk]; delete gpH.postponed[gpk];
        } else if (pk === 'iceberg') {
          gpH.frozen[gpk] = true; delete gpH.done[gpk]; delete gpH.postponed[gpk];
        } else if (pk === 'postpone') {
          gpH.postponed[gpk] = true;
          delete gpH.done[gpk]; delete gpH.frozen[gpk];
          var tmrKey2 = keyOf(addDays(parseDayKey(gpk), 1));
          if (gpH.extraDays.indexOf(tmrKey2) === -1) gpH.extraDays.push(tmrKey2);
          gpH.postponeMap[tmrKey2] = gpk;
        } else { return; }
        ghcPerkUse[gpk] = { perk: pk, habitId: gpH.id, habitName: gpH.name, at: Date.now() };
        saveJSON(KEY_HABITS, state.habits);
        saveJSON(KEY_GHC_PERKS, ghcPerkUse);
        renderAll();
        var ghMsgs = {
          half: '🌟½ Mezza Unità: «' + gpH.name + '» segnato come fatto.',
          iceberg: '🧊 Carta Iceberg: «' + gpH.name + '» congelato per oggi.',
          postpone: '⏭️ Rimandato a domani: «' + gpH.name + '».',
          clessidra: '🔄 Clessidra girata: «' + gpH.name + '» fatto, tempo bonus!'
        };
        toast(ghMsgs[pk] || 'Aiuto usato.');
      }
    });
  }

  /* ---------------- Meal text parser ---------------- */

  // Build alias index once: longest alias first.
  var ALIASES = [];
  S.FOODS.forEach(function (food) {
    food.a.forEach(function (alias) { ALIASES.push({ alias: alias.toLowerCase(), food: food }); });
  });
  ALIASES.sort(function (a, b) { return b.alias.length - a.alias.length; });

  function findFood(piece) {
    for (var i = 0; i < ALIASES.length; i++) {
      var a = ALIASES[i].alias;
      var re = new RegExp('(^|[^a-zàèéìòù])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-zàèéìòù])');
      if (re.test(piece)) return ALIASES[i].food;
    }
    return null;
  }

  function normalizeText(text) {
    var t = String(text).toLowerCase();
    t = t.replace(/½/g, ' 0.5 ').replace(/¼/g, ' 0.25 ').replace(/¾/g, ' 0.75 ');
    t = t.replace(/(\d),(\d)/g, '$1.$2'); // decimal comma -> dot
    t = t.replace(/(\d)\s*\/\s*(\d)/g, function (_, a, b) {
      var v = Number(b) ? Number(a) / Number(b) : 0;
      return ' ' + v.toFixed(2) + ' ';
    });
    t = t.replace(/[’']/g, "'");
    return t;
  }

  function num(s) { return parseFloat(String(s).replace(',', '.')); }

  function parsePiece(pieceRaw) {
    var piece = pieceRaw.trim();
    if (!piece) return null;
    var food = findFood(piece);
    if (!food) return { unknown: piece };

    var grams = null;
    var m;
    if ((m = piece.match(/(\d+(?:\.\d+)?)\s*(kg|kilos?|chilogrammi?|chilogrammo|chili|chilo)\b/))) grams = num(m[1]) * 1000;
    else if ((m = piece.match(/(\d+(?:\.\d+)?)\s*(g|gr|grams?|grammi|grammo)\b/))) grams = num(m[1]);
    else if ((m = piece.match(/(\d+(?:\.\d+)?)\s*(ml|millilitri?|millilitro)\b/))) grams = num(m[1]);
    else if ((m = piece.match(/(\d+(?:\.\d+)?)\s*(l|litri?|litro|liters?|liter)\b/))) grams = num(m[1]) * 1000;
    else if ((m = piece.match(/(\d+(?:\.\d+)?)\s*(tbsp|tablespoons?|tablespoon|cucchiai?|cucchiaio|tsp|teaspoons?|teaspoon|cucchiaini?|cucchiaino|cup|cups|tazze?|tazza)\b/))) {
      var unitWord = m[2];
      var per = S.UNITS[unitWord];
      if (!per) {
        // singular/plural normalization fallback
        var base = unitWord.replace(/s$/, '');
        per = S.UNITS[base] || (unitWord.indexOf('cucchia') === 0 ? 15 : unitWord.indexOf('cucchiain') === 0 ? 5 : unitWord.indexOf('tazz') === 0 ? 240 : 15);
      }
      grams = num(m[1]) * per;
    } else if ((m = piece.match(/(\d+(?:\.\d+)?)\s*(slices?|fette?|fetta|pieces?|pezzi?|pezzo|pcs|units?|unit|eggs?|uovo|uova|portions?|porzion[ei]|servings?)\b/))) {
      grams = num(m[1]) * (food.serving || 100);
    } else {
      // count word ("a banana", "two eggs", "half avocado")
      var count = null;
      var words = Object.keys(S.COUNT_WORDS).sort(function (a, b) { return b.length - a.length; });
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        var wre = new RegExp('(^|[^a-z])' + w.replace(/ /g, '\\s+') + '(?=$|[^a-z])');
        if (wre.test(piece)) { count = S.COUNT_WORDS[w]; break; }
      }
      if (count !== null) {
        grams = count * (food.serving || 100);
      } else if ((m = piece.match(/(\d+(?:\.\d+)?)/))) {
        var n = num(m[1]);
        // bare number: large values are grams, small values are pieces
        grams = n >= 50 ? n : n * (food.serving || 100);
      } else {
        grams = food.serving || 100;
      }
    }
    if (!isFinite(grams) || grams <= 0) return null;
    var f = grams / 100;
    return {
      label: piece.charAt(0).toUpperCase() + piece.slice(1),
      food: food.n,
      grams: Math.round(grams),
      kcal: food.kcal * f,
      p: food.p * f,
      f: food.f * f,
      c: food.c * f
    };
  }

  function parseMeal(text) {
    var norm = normalizeText(text);
    var pieces = norm.split(/[,;\n+]|\s+(?:and|e|with|con)\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var items = [];
    var unknown = [];
    pieces.forEach(function (p) {
      // strip leading article/preposition noise that breaks nothing but keeps labels clean
      var res = parsePiece(p);
      if (!res) return;
      if (res.unknown) unknown.push(res.unknown);
      else items.push(res);
    });
    var tot = { kcal: 0, p: 0, f: 0, c: 0 };
    items.forEach(function (it) { tot.kcal += it.kcal; tot.p += it.p; tot.f += it.f; tot.c += it.c; });
    return { items: items, unknown: unknown, kcal: tot.kcal, p: tot.p, f: tot.f, c: tot.c };
  }

  function qtyLabel(label) {
    var s = String(label || '').trim();
    var m = s.match(/^(\d+(?:[.,]\d+)?)\s+(.+)$/);
    if (m) return '×' + m[1] + ' ' + m[2];
    return s;
  }

  function shorten(str, max) {
    var s = String(str).replace(/\s+/g, ' ').trim();
    if (s.length > max) s = s.slice(0, max - 1).trimEnd() + '…';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ---------------- Add dish sheet ---------------- */

  function openSheet() {
    $('#addSheet').classList.add('on');
    $('#backdrop').classList.add('on');
    $('#addSheet').setAttribute('aria-hidden', 'false');
  }
  function closeSheet() {
    $('#addSheet').classList.remove('on');
    $('#backdrop').classList.remove('on');
    $('#addSheet').setAttribute('aria-hidden', 'true');
  }

  /* ---------------- Log a meal screen ---------------- */

  var logScreen = $('#logScreen');

  function resetLogScreen() {
    state.pendingPhoto = null;
    state.pendingReview = null;
    $('#mealText').value = '';
    $('#scanPreview').hidden = true;
    $('#scanPreview').removeAttribute('src');
    $('#scanNote').hidden = true;
    $('#review').hidden = true;
    $('#logErr').hidden = true;
    $('#analyzeBtn').hidden = false;
    $('#confirmAddBtn').hidden = true;
    $('#logHint').hidden = false;
    $('#addDayLabel').textContent = dayLabel(state.selected);
  }

  function openLog(photo) {
    resetLogScreen();
    $('#logHint').textContent = aiConfigured()
      ? 'Descrivi il pasto a parole: l\'AI stima calorie e macro'
      : 'Indica porzione e ingredienti per calcolare calorie e macro';
    if (photo) {
      state.pendingPhoto = photo;
      $('#scanPreview').src = photo;
      $('#scanPreview').hidden = false;
      $('#scanNote').hidden = false;
    }
    logScreen.classList.add('on');
    logScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { $('#mealText').focus(); }, 260);
  }

  function closeLog() {
    logScreen.classList.remove('on');
    logScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function showLogError(msg) {
    var el = $('#logErr');
    el.textContent = msg;
    el.hidden = false;
  }

  var analyzing = false;

  function showReview(rev, extraWarn) {
    $('#logErr').hidden = true;
    state.pendingReview = rev;

    $('#revKcal').textContent = rev.kcal;
    $('#revPills').innerHTML = macroPills(rev.p, rev.f, rev.c);
    $('#revItems').innerHTML = rev.items.map(function (it) {
      var right = Math.round(it.kcal) + ' kcal' + (it.grams > 0 ? ' · ' + it.grams + ' g' : '');
      return '<div class="review-item"><span>' + esc(shorten(qtyLabel(it.label), 42)) + '</span><b>' + right + '</b></div>';
    }).join('');
    var warn = $('#revWarn');
    var msgs = [];
    if (extraWarn) msgs.push(extraWarn);
    if (rev.unknown && rev.unknown.length) msgs.push('Non contati: ' + rev.unknown.join(', ') + '.');
    if (msgs.length) {
      warn.textContent = msgs.join(' ');
      warn.hidden = false;
    } else {
      warn.hidden = true;
    }

    $('#review').hidden = false;
    $('#analyzeBtn').hidden = true;
    $('#logHint').hidden = true;
    $('#confirmAddBtn').hidden = false;
    $('#addDayLabel').textContent = dayLabel(state.selected);
    $('#scanNote').hidden = true;
    logScreen.scrollTop = logScreen.scrollHeight;
  }

  function buildFromLocal(text) {
    var res = parseMeal(text);
    if (!res.items.length) {
      var what = res.unknown.length ? 'Not recognized: ' + res.unknown.join(', ') + '. ' : '';
      showLogError(what + 'Prova con nomi semplici, esempio: 150 g petto di pollo, 200 g pasta, 1 banana.');
      return null;
    }
    return {
      id: 'm' + Date.now() + Math.floor(Math.random() * 1000),
      name: shorten(text, 46),
      kcal: Math.round(res.kcal),
      p: Math.round(res.p),
      f: Math.round(res.f),
      c: Math.round(res.c),
      photo: state.pendingPhoto || null,
      items: res.items,
      unknown: res.unknown
    };
  }

  function analyze() {
    if (analyzing) return;
    var text = $('#mealText').value.trim();
    if (!text) {
      showLogError('Scrivi prima cosa hai mangiato, esempio: 2 uova, 100 g avena, 1 banana.');
      $('#mealText').focus();
      return;
    }
    if (!aiConfigured()) {
      var rev = buildFromLocal(text);
      if (rev) showReview(rev);
      return;
    }
    analyzing = true;
    var btn = $('#analyzeBtn');
    var oldHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = 'Analisi con AI…';
    $('#logErr').hidden = true;
    aiAnalyze(text, null, state.pendingPhoto).then(function (ai) {
      showReview({
        id: 'm' + Date.now() + Math.floor(Math.random() * 1000),
        name: shorten(ai.name || text, 46),
        kcal: Math.round(ai.kcal),
        p: Math.round(ai.p),
        f: Math.round(ai.f),
        c: Math.round(ai.c),
        photo: state.pendingPhoto || null,
        items: ai.items,
        unknown: []
      });
    }).catch(function (err) {
      var why = err && err.message ? err.message : 'network error';
      var rev = buildFromLocal(text);
      if (rev) {
        showReview(rev, 'AI non disponibile (' + why + '). Usato database alimenti locale.');
      } else {
        showLogError('AI non disponibile (' + why + ').');
      }
    }).then(function () {
      analyzing = false;
      btn.disabled = false;
      btn.innerHTML = oldHtml;
    });
  }

  function editAgain() {
    $('#review').hidden = true;
    $('#analyzeBtn').hidden = false;
    $('#logHint').hidden = false;
    $('#confirmAddBtn').hidden = true;
    if (state.pendingPhoto) $('#scanNote').hidden = false;
    $('#mealText').focus();
  }

  function confirmAdd() {
    var m = state.pendingReview;
    if (!m) return;
    var now = new Date();
    var meal = {
      id: m.id,
      name: m.name,
      kcal: m.kcal,
      p: m.p,
      f: m.f,
      c: m.c,
      photo: m.photo,
      time: pad(now.getHours()) + ':' + pad(now.getMinutes())
    };
    if (!state.meals[state.selected]) state.meals[state.selected] = [];
    state.meals[state.selected].push(meal);
    saveJSON(KEY_MEALS, state.meals);
    closeLog();
    renderAll();
  }

  /* ---------------- Scan (photo -> thumbnail) ---------------- */

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('read failed')); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('bad image')); };
        img.onload = function () {
          var max = 144;
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var cv = document.createElement('canvas');
          cv.width = cw;
          cv.height = ch;
          var ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0, cw, ch);
          try { resolve(cv.toDataURL('image/jpeg', 0.72)); }
          catch (e) { reject(e); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------------- Profile screen ---------------- */

  var profileScreen = $('#profileScreen');
  var formSex = 'male';

  function fillProfileForm() {
    var p = state.profile;
    $('#fAge').value = p.age;
    $('#fHeight').value = p.height;
    $('#fWeight').value = p.weight;
    $('#fGoal').value = p.goal;
    $('#fRate').value = p.rate;
    $('#fRateVal').textContent = Number(p.rate).toFixed(2) + ' kg';
    formSex = p.sex === 'female' ? 'female' : 'male';
    document.querySelectorAll('#fSex button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-v') === formSex);
    });
    var sel = $('#fActivity');
    var ACTIVITY_IT = {
      'Sedentary (little exercise)': 'Sedentario (poco esercizio)',
      'Light (1-3 days/week)': 'Leggero (1-3 giorni/sett.)',
      'Moderate (3-5 days/week)': 'Moderato (3-5 giorni/sett.)',
      'Active (6-7 days/week)': 'Attivo (6-7 giorni/sett.)',
      'Very active (physical job)': 'Molto attivo (lavoro fisico)'
    };
    sel.innerHTML = S.ACTIVITY.map(function (a) {
      var v = String(a.v);
      var lbl = ACTIVITY_IT[a.label] || a.label;
      return '<option value="' + v + '"' + (Math.abs(Number(p.activity) - a.v) < 0.01 ? ' selected' : '') + '>' + esc(lbl) + '</option>';
    }).join('');
    renderPlanPreview();
  }

  function readProfileForm() {
    var age = num($('#fAge').value);
    var height = num($('#fHeight').value);
    var weight = num($('#fWeight').value);
    var goal = num($('#fGoal').value);
    var rate = num($('#fRate').value);
    var activity = num($('#fActivity').value) || S.DEFAULT_PROFILE.activity;
    return { age: age, sex: formSex, height: height, weight: weight, goal: goal, rate: rate, activity: activity };
  }

  function validateProfile(p) {
    if (!(p.age >= 10 && p.age <= 100)) return 'L\'età deve essere tra 10 e 100.';
    if (!(p.height >= 120 && p.height <= 230)) return 'L\'altezza deve essere tra 120 e 230 cm.';
    if (!(p.weight >= 35 && p.weight <= 300)) return 'Il peso deve essere tra 35 e 300 kg.';
    if (!(p.goal >= 35 && p.goal <= 300)) return 'Il peso obiettivo deve essere tra 35 e 300 kg.';
    if (p.goal <= p.weight) return 'Il peso obiettivo deve essere maggiore del peso attuale.';
    if (!(p.rate >= 0.1 && p.rate <= 1)) return 'L\'aumento a settimana deve essere tra 0.1 e 1 kg.';
    return '';
  }

  function renderPlanPreview() {
    var p = readProfileForm();
    var box = $('#sumBox');
    var err = validateProfile(p);
    if (err) {
      box.innerHTML = '<div class="sum-row note">' + esc(err) + '</div>';
      return;
    }
    var plan = computePlan(p);
    var rows = [
      ['BMR (riposo)', Math.round(plan.bmr) + ' kcal'],
      ['Mantenimento', Math.round(plan.tdee) + ' kcal'],
      ['Surplus giornaliero', '+' + Math.round(plan.surplus) + ' kcal'],
      ['Proteine', plan.protein + ' g'],
      ['Grassi', plan.fats + ' g'],
      ['Carboidrati', plan.carbs + ' g']
    ];
    var html = rows.map(function (r) {
      return '<div class="sum-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
    }).join('');
    html += '<div class="sum-row big"><span>Obiettivo giornaliero</span><b>' + plan.target + ' kcal</b></div>';
    if (plan.toGoal > 0) {
      var wks = Math.ceil(plan.weeks);
      html += '<div class="sum-row note">+' + plan.toGoal.toFixed(1).replace(/\.0$/, '') + ' kg all\'obiettivo · circa ' + wks + ' settiman' + (wks === 1 ? 'a' : 'e') + '</div>';
      if (p.rate > 0.5) html += '<div class="sum-row note">Più di 0.5 kg/settimana è veloce: 0.25–0.5 è un intervallo più sicuro.</div>';
    }
    box.innerHTML = html;
  }

  function openProfile() {
    fillProfileForm();
    fillAiForm();
    setAiMsg(aiConfigured() ? 'AI salvata: ' + state.ai.model : '', aiConfigured() ? 'ok' : '');
    $('#profErr').textContent = '';
    profileScreen.classList.add('on');
    profileScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProfile() {
    profileScreen.classList.remove('on');
    profileScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function saveProfile() {
    var p = readProfileForm();
    var err = validateProfile(p);
    if (err) {
      $('#profErr').textContent = err;
      return;
    }
    p.saved = true;
    state.profile = p;
    saveJSON(KEY_PROFILE, p);
    closeProfile();
    renderAll();
  }

  /* ---------------- AI (OpenAI-compatible endpoint) ---------------- */

  function aiConfigured() {
    return !!(state.ai && state.ai.base && state.ai.model);
  }

  function aiChatUrl(base) {
    var b = String(base || '').trim().replace(/\/+$/, '');
    if (/\/chat\/completions$/.test(b)) return b;
    return b + '/chat/completions';
  }

  function aiNetError(err, cfg) {
    if (err && err.name === 'AbortError') return 'timeout';
    var raw = err && err.message ? err.message : '';
    if (/failed to fetch|networkerror|load failed/i.test(raw)) {
      var url = aiChatUrl(cfg && cfg.base);
      if (/api\.reflection\.ai/i.test(url)) {
        return 'connessione bloccata dal browser (CORS): api.reflection.ai non accetta chiamate da una pagina web. Usa Endpoint https://ai-gateway.vercel.sh/v1, Model reflection/beam-contributor e una chiave Vercel AI Gateway.';
      }
      return 'fetch non riuscito (' + url + '): controlla endpoint e connessione. Il servizio potrebbe bloccare le chiamate dal browser (CORS).';
    }
    return raw || 'errore di rete';
  }

  var aiActive = 0;
  var aiWaiting = [];

  function aiLimited(task) {
    return new Promise(function (resolve, reject) {
      aiWaiting.push({ task: task, resolve: resolve, reject: reject });
      aiPump();
    });
  }

  function aiPump() {
    while (aiActive < 2 && aiWaiting.length) {
      var job = aiWaiting.shift();
      aiActive++;
      Promise.resolve().then(job.task).then(job.resolve, job.reject).then(function () {
        aiActive--;
        aiPump();
      });
    }
  }

  function aiHttpError(res) {
    return res.text().then(function (t) {
      var msg = t;
      try {
        var j = JSON.parse(t);
        if (j && j.error && j.error.message) msg = j.error.message;
        else if (j && j.message) msg = j.message;
      } catch (e) { /* plain text error */ }
      var m = String(msg).replace(/\s+/g, ' ').slice(0, 180);
      if (res.status === 429) {
        var ra = res.headers.get('Retry-After');
        m += ' (limite del servizio' + (ra ? ', riprova tra ' + ra + ' s' : '') + ')';
      }
      if (res.status === 503 || res.status === 529 || /high demand|overloaded|over capacity|UNAVAILABLE/i.test(m)) {
        m += ' (modello sovraccarico: riprova tra poco)';
      }
      throw new Error('HTTP ' + res.status + ' ' + m);
    });
  }

  function extractJson(text) {
    var s = String(text || '').trim();
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
    try { return JSON.parse(s); } catch (e) { /* try the braces below */ }
    var a = s.indexOf('{');
    var b = s.lastIndexOf('}');
    if (a !== -1 && b > a) {
      try { return JSON.parse(s.slice(a, b + 1)); } catch (e2) { /* invalid */ }
    }
    return null;
  }

  function numField(o, keys) {
    for (var i = 0; i < keys.length; i++) {
      var v = o[keys[i]];
      if (v !== undefined && v !== null && v !== '' && isFinite(Number(v))) return Number(v);
    }
    return null;
  }

  // One chat POST with queue limit and retries (429 rate limit, 503 high demand).
  function aiPostChat(messages, cfg, ms, temperature) {
    var c = cfg || state.ai;
    var headers = { 'Content-Type': 'application/json' };
    if (c.key) headers['Authorization'] = 'Bearer ' + c.key;
    var url = aiChatUrl(c.base);
    var body = JSON.stringify({
      model: c.model,
      temperature: temperature == null ? 0.2 : temperature,
      messages: messages
    });
    function call(n) {
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, ms || 20000);
      return fetch(url, { method: 'POST', headers: headers, signal: ctrl.signal, body: body })
        .then(function (res) {
          clearTimeout(timer);
          if (!res.ok) {
            var st = res.status;
            var retryable = st === 429 || st === 500 || st === 502 || st === 503 || st === 504 || st === 529;
            var maxN = st === 429 ? 2 : 3;
            if (retryable && n < maxN) {
              var ra = Number(res.headers.get('Retry-After'));
              var waitSec;
              if (st === 429) waitSec = isFinite(ra) && ra > 0 ? Math.min(ra, 30) : 6;
              else waitSec = [1.2, 3, 6][n] || 6;
              return new Promise(function (resolve) { setTimeout(resolve, waitSec * 1000); })
                .then(function () { return call(n + 1); });
            }
            return aiHttpError(res);
          }
          return res.json();
        }, function (err) {
          clearTimeout(timer);
          throw new Error(aiNetError(err, c));
        });
    }
    return aiLimited(function () { return call(0); }).then(function (data) {
      var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (Array.isArray(content)) content = content.map(function (x) { return x && x.text ? x.text : ''; }).join('');
      return content == null ? '' : String(content);
    });
  }

  function aiAnalyze(text, cfgOpt, photo) {
    var cfg = cfgOpt || state.ai;
    var system = 'Sei un nutrizionista. Stima calorie e macronutrienti del pasto descritto dall\'utente. Se ricevi una foto, stima visivamente le quantita e i grammi degli alimenti visibili; se l\'utente scrive quantita, usale, altrimenti stima dalla foto. Combina voci uguali in una sola voce con quantita totale e prefisso "×N" nel nome (es. "×5 biscotti"). Se le quantita non sono indicate, usa porzioni tipiche. Rispondi SOLO con un oggetto JSON valido, senza altro testo, con questa forma: {"nome": "nome breve del pasto", "calorie": numero, "proteine_g": numero, "carboidrati_g": numero, "grassi_g": numero, "voci": [{"nome": "alimento", "grammi": numero, "calorie": numero}]}';
    var userContent = text || '';
    if (photo) {
      userContent = [
        { type: 'text', text: (text && text.trim()) ? text : 'Stima il pasto dalla foto allegata.' },
        { type: 'image_url', image_url: { url: photo } }
      ];
    }
    return aiPostChat([
      { role: 'system', content: system },
      { role: 'user', content: userContent }
    ], cfg, 60000, 0.2).then(function (content) {
      var j = extractJson(content);
      if (!j) throw new Error('risposta del modello non valida');
      var kcal = numField(j, ['calorie', 'kcal', 'calories', 'energy']);
      var prot = numField(j, ['proteine_g', 'proteine', 'proteins', 'protein', 'protein_g']);
      var carb = numField(j, ['carboidrati_g', 'carboidrati', 'carbs', 'carbohydrates', 'carbs_g']);
      var fat = numField(j, ['grassi_g', 'grassi', 'fats', 'fat', 'fat_g']);
      if (kcal === null || prot === null || carb === null || fat === null) throw new Error('calorie o macro mancanti nella risposta');
      var items = [];
      if (Array.isArray(j.voci)) {
        j.voci.forEach(function (v) {
          if (!v) return;
          items.push({
            label: String(v.nome || v.name || 'Food'),
            grams: Math.round(Number(v.grammi || v.grams) || 0),
            kcal: Number(v.calorie || v.kcal) || 0
          });
        });
      }
      return {
        name: String(j.nome || j.name || '').trim(),
        kcal: kcal, p: prot, f: fat, c: carb, items: items
      };
    });
  }

  function fillAiForm() {
    var a = state.ai || {};
    $('#fAiBase').value = a.base || '';
    $('#fAiModel').value = a.model || '';
    $('#fAiKey').value = a.key || '';
  }

  function setAiMsg(text, kind) {
    var el = $('#aiMsg');
    el.textContent = text || '';
    el.className = 'ai-msg' + (kind ? ' ' + kind : '');
  }

  function readAiForm() {
    return {
      base: $('#fAiBase').value.trim(),
      model: $('#fAiModel').value.trim(),
      key: $('#fAiKey').value.trim()
    };
  }

  function saveAi() {
    var cfg = readAiForm();
    if (!cfg.base && !cfg.model) {
      state.ai = { base: '', model: '', key: '' };
      saveJSON(KEY_AI, state.ai);
      setAiMsg('AI disattivata: l\'app usa il database alimenti locale.', '');
      return;
    }
    if (!/^https?:\/\//i.test(cfg.base)) { setAiMsg('Endpoint non valido: inizia con https://', 'err'); return; }
    if (!cfg.model) { setAiMsg('Scrivi il nome del modello.', 'err'); return; }
    state.ai = cfg;
    saveJSON(KEY_AI, state.ai);
    setAiMsg('AI salvata: ' + cfg.model, 'ok');
    queueAllAi();
  }

  function testAi() {
    var cfg = readAiForm();
    if (!/^https?:\/\//i.test(cfg.base) || !cfg.model) { setAiMsg('Compila endpoint e modello, poi premi Testa AI.', 'err'); return; }
    setAiMsg('Test del modello…', '');
    aiAnalyze('2 eggs and one slice of bread', cfg)
      .then(function (r) {
        setAiMsg('OK: ' + Math.round(r.kcal) + ' kcal, proteine ' + Math.round(r.p) + ' g, grassi ' + Math.round(r.f) + ' g, carboidrati ' + Math.round(r.c) + ' g', 'ok');
      })
      .catch(function (err) {
        setAiMsg('Errore: ' + (err && err.message ? err.message : 'sconosciuto'), 'err');
      });
  }

  /* ---------------- Bottom tabs ---------------- */

  function switchTab(tab) {
    var ids = { workout: '#tabWorkout', zen: '#tabZen', habit: '#tabHabit', food: '#tabFood', sleep: '#tabSleep' };
    if (!ids[tab]) return;
    activeTab = tab;
    hubArea = 'hub';
    hubRoom = null;
    showHubView();
    document.querySelectorAll('#tabbar .tab-btn').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === tab);
    });
    if (tab === 'workout') renderWorkouts();
    if (tab === 'zen') renderZen();
    if (tab === 'habit') renderHabits();
    if (tab === 'sleep') renderSleep();
    showHubView();
    try {
      document.dispatchEvent(new CustomEvent('gain:tab', { detail: { tab: tab } }));
    } catch (e) { /* CustomEvent not available */ }
    window.scrollTo(0, 0);
  }

  /* ---------------- Sport & Zen: data ---------------- */

  var MUSCLES = [
    { key: 'chest', label: 'Petto', color: '#ff5d7a' },
    { key: 'back', label: 'Schiena', color: '#ffa14a' },
    { key: 'shoulders', label: 'Spalle', color: '#ffd166' },
    { key: 'arms', label: 'Braccia', color: '#3fe0c8' },
    { key: 'core', label: 'Core', color: '#5aa9ff' },
    { key: 'legs', label: 'Gambe', color: '#a78bfa' }
  ];

  var CHAKRAS = [
    { key: 'root', label: 'Radice', color: '#ff6b6b' },
    { key: 'sacral', label: 'Sacro', color: '#ff9f43' },
    { key: 'solar', label: 'Plesso solare', color: '#ffd43b' },
    { key: 'heart', label: 'Cuore', color: '#51cf66' },
    { key: 'throat', label: 'Gola', color: '#4fa8f8' },
    { key: 'thirdEye', label: 'Terzo occhio', color: '#7c6cff' },
    { key: 'crown', label: 'Corona', color: '#b07cff' }
  ];

  var SPORT_CATALOG = [
    { name: 'Piegamenti', img: '💪', w: { chest: .4, back: .05, shoulders: .15, arms: .25, core: .12, legs: .03 } },
    { name: 'Piegamenti declinanti', img: '💪', w: { chest: .35, back: .05, shoulders: .28, arms: .22, core: .08, legs: .02 } },
    { name: 'Trazione', img: '🏋️', w: { back: .55, shoulders: .12, arms: .25, core: .08 } },
    { name: 'Trazione presa supina', img: '🏋️', w: { chest: .08, back: .42, shoulders: .05, arms: .4, core: .05 } },
    { name: 'Knee raise appesi alla barra', img: '🦵', w: { back: .08, shoulders: .12, arms: .1, core: .55, legs: .15 } },
    { name: 'Wall sit', img: '🧱', w: { back: .08, core: .22, legs: .7 } },
    { name: 'Squat', img: '🦵', w: { back: .05, core: .15, legs: .8 } },
    { name: 'Affondo', img: '🚶', w: { back: .05, core: .15, legs: .8 } },
    { name: 'Plank', img: '🧱', w: { back: .05, shoulders: .1, arms: .05, core: .65, legs: .15 } },
    { name: 'Plank laterale', img: '🧱', w: { back: .08, shoulders: .12, arms: .05, core: .6, legs: .15 } },
    { name: 'Hollow rock', img: '🔄', w: { back: .05, shoulders: .05, arms: .05, core: .75, legs: .1 } },
    { name: 'Dips', img: '🪜', w: { chest: .25, back: .05, shoulders: .15, arms: .4, core: .1, legs: .05 } },
    { name: 'Crunches', img: '🔄', w: { core: .9, legs: .1 } },
    { name: 'Glute bridge', img: '🌉', w: { back: .1, core: .25, legs: .65 } },
    { name: 'Pike push up', img: '🤸', w: { chest: .05, back: .05, shoulders: .4, arms: .25, core: .2, legs: .05 } },
    { name: 'Mountain climbers', img: '⛰️', w: { chest: .05, back: .05, shoulders: .15, arms: .1, core: .35, legs: .3 } },
    { name: 'Burpees', img: '🔥', w: { chest: .2, back: .05, shoulders: .1, arms: .1, core: .2, legs: .35 } },
    { name: 'Calf raises', img: '🦶', w: { core: .05, legs: .95 } }
  ];
  var ZEN_CATALOG = [
    { name: 'Ghirlanda (Fronte)', img: '🪷', sec: 30, w: { root: .3, sacral: .35, solar: .2, heart: .15 } },
    { name: 'Montagna (Fronte)', img: '🏔️', sec: 30, w: { root: .4, solar: .2, heart: .15, throat: .15, thirdEye: .05, crown: .05 } },
    { name: 'Farfalla (Fronte)', img: '🦋', sec: 30, w: { root: .3, sacral: .4, heart: .2, throat: .1 } },
    { name: 'Albero (Destra)', img: '🌳', sec: 30, w: { root: .55, heart: .2, thirdEye: .1, crown: .15 } },
    { name: 'Albero (Sinistra)', img: '🌳', sec: 30, w: { root: .55, heart: .2, thirdEye: .1, crown: .15 } },
    { name: 'Guerriero II (Destra)', img: '⚔️', sec: 30, w: { root: .3, sacral: .2, solar: .35, heart: .1, throat: .05 } },
    { name: 'Guerriero II (Sinistra)', img: '⚔️', sec: 30, w: { root: .3, sacral: .2, solar: .35, heart: .1, throat: .05 } },
    { name: 'Mezza torsione del signore dei pesci (Destra)', img: '🔄', sec: 30, w: { root: .2, sacral: .25, solar: .25, heart: .15, throat: .15 } },
    { name: 'Mezza torsione del signore dei pesci (Sinistra)', img: '🔄', sec: 30, w: { root: .2, sacral: .25, solar: .25, heart: .15, throat: .15 } },
    { name: 'Mezza barca (Fronte)', img: '🚣', sec: 30, w: { root: .2, solar: .45, heart: .2, throat: .15 } },
    { name: 'Cobra (Fronte)', img: '🐍', sec: 30, w: { sacral: .2, solar: .2, heart: .35, throat: .2, crown: .05 } },
    { name: 'Testa di mucca (Destra)', img: '🐄', sec: 30, w: { root: .25, sacral: .2, heart: .2, throat: .2, thirdEye: .1, crown: .05 } },
    { name: 'Testa di mucca (Sinistra)', img: '🐄', sec: 30, w: { root: .25, sacral: .2, heart: .2, throat: .2, thirdEye: .1, crown: .05 } },
    { name: 'Ponte (Fronte)', img: '🌉', sec: 30, w: { sacral: .25, solar: .2, heart: .35, throat: .2 } },
    { name: 'Cane a testa in giù (Fronte)', img: '🐕', sec: 30, w: { root: .3, solar: .2, heart: .2, throat: .1, thirdEye: .1, crown: .1 } },
    { name: 'Pesce (Fronte)', img: '🐟', sec: 30, w: { heart: .4, throat: .4, crown: .2 } },
    { name: 'Gambe al muro (Fronte)', img: '🦵', sec: 30, w: { root: .3, sacral: .15, solar: .1, heart: .25, throat: .1, thirdEye: .1 } },
    { name: 'Posizione del bambino (Fronte)', img: '👶', sec: 30, w: { root: .35, sacral: .15, heart: .25, throat: .05, thirdEye: .15, crown: .05 } },
    { name: 'Coniglio (Fronte)', img: '🐰', sec: 30, w: { root: .15, heart: .3, throat: .25, thirdEye: .2, crown: .1 } },
    { name: 'Mezzo loto (Destra)', img: '🧘', sec: 60, w: { root: .35, sacral: .15, solar: .05, heart: .1, throat: .05, thirdEye: .15, crown: .15 } },
    { name: 'Mezzo loto (Sinistra)', img: '🧘', sec: 60, w: { root: .35, sacral: .15, solar: .05, heart: .1, throat: .05, thirdEye: .15, crown: .15 } },
    { name: 'Posizione del cadavere (Fronte)', img: '😌', sec: 120, w: { root: .1, heart: .25, thirdEye: .3, crown: .35 } },
    { name: 'Guerriero I (Fronte)', img: '⚔️', sec: 30, w: { root: .4, sacral: .1, solar: .3, heart: .2 } },
    { name: 'Guerriero III (Fronte)', img: '⚔️', sec: 30, w: { root: .35, solar: .25, heart: .15, throat: .1, thirdEye: .15 } },
    { name: 'Triangolo (Fronte)', img: '🔺', sec: 30, w: { root: .2, sacral: .2, solar: .3, heart: .3 } },
    { name: 'Pinza (Fronte)', img: '🧘', sec: 30, w: { root: .3, sacral: .3, solar: .2, heart: .2 } },
    { name: 'Saluto al sole (Fronte)', img: '☀️', sec: 60, w: { root: .1, sacral: .1, solar: .25, heart: .2, throat: .1, thirdEye: .15, crown: .1 } },
    { name: 'Verticale sulla testa (Fronte)', img: '🙃', sec: 30, w: { crown: .5, thirdEye: .3, throat: .2 } },
    { name: 'Posizione facile (Fronte)', img: '🧘', sec: 60, w: { root: .4, heart: .2, thirdEye: .2, crown: .2 } }
  ];

  var MUSCLE_MAP = [
    { a: ['piegamenti declinanti', 'decline push up', 'decline push-up', 'decline pushup'], w: { chest: .38, shoulders: .28, arms: .22, core: .08, back: .04 } },
    { a: ['trazione presa supina', 'presa supina', 'supinated pull up', 'chin up', 'chin-up'], w: { back: .42, arms: .4, chest: .08, shoulders: .05, core: .05 } },
    { a: ['trazione', 'trazioni', 'pull up', 'pull-up', 'pullup', 'lat pulldown', 'lat machine'], w: { back: .58, arms: .24, shoulders: .1, core: .08 } },
    { a: ['knee raise appesi alla barra', 'knee raise', 'hanging knee raise', 'sollevamento ginocchia'], w: { core: .55, legs: .18, shoulders: .12, arms: .1, back: .05 } },
    { a: ['wall sit', 'sedia al muro', 'squat isometrico al muro'], w: { legs: .7, core: .22, back: .08 } },
    { a: ['hollow rock', 'hollow hold', 'hollow'], w: { core: .78, legs: .1, back: .06, shoulders: .03, arms: .03 } },
    { a: ['plank laterale', 'side plank'], w: { core: .6, shoulders: .12, legs: .15, back: .08, arms: .05 } },
    { a: ['piegamenti', 'piegamento', 'push up', 'push-up', 'pushup'], w: { chest: .4, shoulders: .15, arms: .25, core: .12, back: .05, legs: .03 } },
    { a: ['bench press', 'panca piana', 'incline bench', 'dumbbell bench', 'chest press', 'chest fly', 'cable fly', 'pec deck', 'croci'], w: { chest: .7, shoulders: .15, arms: .15 } },
    { a: ['dip', 'dips', 'parallele'], w: { chest: .5, arms: .4, shoulders: .1 } },
    { a: ['close grip bench'], w: { arms: .5, chest: .35, shoulders: .15 } },
    { a: ['pull up', 'pull-up', 'pullup', 'lat pulldown', 'lat machine'], w: { back: .72, arms: .2, core: .08 } },
    { a: ['chin up', 'chin-up'], w: { back: .45, arms: .45, core: .1 } },
    { a: ['row', 'rematore', 'remata'], w: { back: .68, arms: .17, shoulders: .1, core: .05 } },
    { a: ['deadlift', 'stacco'], w: { back: .42, legs: .33, core: .15, arms: .1 } },
    { a: ['romanian deadlift', 'stacco rumeno'], w: { legs: .5, back: .25, core: .15, arms: .1 } },
    { a: ['shrug', 'scrollate'], w: { back: .6, shoulders: .4 } },
    { a: ['face pull'], w: { back: .6, shoulders: .4 } },
    { a: ['hyperextension', 'iperestensioni'], w: { back: .7, core: .2, legs: .1 } },
    { a: ['overhead press', 'military press', 'shoulder press', 'lento avanti', 'arnold press'], w: { shoulders: .7, arms: .2, core: .1 } },
    { a: ['lateral raise', 'alzate laterali', 'front raise', 'alzate frontali'], w: { shoulders: .82, arms: .18 } },
    { a: ['rear delt', 'deltoide posteriore'], w: { shoulders: .7, back: .3 } },
    { a: ['upright row', 'tirate al mento'], w: { shoulders: .6, arms: .3, back: .1 } },
    { a: ['leg curl', 'leg extension', 'leg press', 'pressa', 'hack squat', 'affondi', 'affondo', 'lunge', 'bulgarian', 'squat', 'accosciata', 'step up', 'calf raise', 'calf', 'polpacci', 'glute bridge', 'hip thrust', 'ponte glutei', 'kickback', 'slanci'], w: { legs: .7, core: .18, back: .12 } },
    { a: ['squat', 'accosciata'], w: { legs: .68, core: .17, back: .15 } },
    { a: ['leg extension'], w: { legs: .9, core: .1 } },
    { a: ['leg curl'], w: { legs: .9, core: .1 } },
    { a: ['hip thrust', 'glute bridge', 'ponte glutei'], w: { legs: .62, core: .23, back: .15 } },
    { a: ['calf', 'polpacci', 'calf raise'], w: { legs: .92, core: .08 } },
    { a: ['curl', 'bicep', 'bicipiti', 'hammer curl', 'preacher curl', 'concentration curl'], w: { arms: .85, shoulders: .15 } },
    { a: ['tricep', 'tricipiti', 'pushdown', 'push down', 'skull crusher', 'french press', 'kickback', 'wrist curl'], w: { arms: .88, chest: .06, shoulders: .06 } },
    { a: ['plank', 'placca'], w: { core: .8, shoulders: .1, legs: .1 } },
    { a: ['crunch', 'sit up', 'sit-up', 'addominali', 'russian twist', 'ab wheel', 'hollow'], w: { core: .85, back: .1, legs: .05 } },
    { a: ['leg raise', 'alzate gambe'], w: { core: .8, legs: .2 } },
    { a: ['mountain climber', 'burpee', 'burpees', 'jumping jack'], w: { legs: .38, core: .3, shoulders: .17, arms: .15 } },
    { a: ['run', 'running', 'corsa', 'treadmill', 'tapis', 'walk', 'camminata', 'bike', 'cycling', 'bici', 'ellittica', 'elliptical'], w: { legs: .65, core: .25, shoulders: .1 } },
    { a: ['rowing', 'vogatore'], w: { back: .4, legs: .3, core: .2, arms: .1 } }
  ];

  var CHAKRA_MAP = [
    { a: ['ghirlanda', 'malasana', 'garland'], w: { root: .3, sacral: .35, solar: .2, heart: .15 } },
    { a: ['mezza torsione', 'signore dei pesci', 'matsyendrasana', 'ardha matsyendra'], w: { root: .2, sacral: .25, solar: .25, heart: .15, throat: .15 } },
    { a: ['testa di mucca', 'gomukhasana'], w: { root: .25, sacral: .2, heart: .2, throat: .2, thirdEye: .1, crown: .05 } },
    { a: ['coniglio', 'sasangasana'], w: { root: .15, heart: .3, throat: .25, thirdEye: .2, crown: .1 } },
    { a: ['mezzo loto', 'ardha padmasana'], w: { root: .35, sacral: .15, solar: .05, heart: .1, throat: .05, thirdEye: .15, crown: .15 } },
    { a: ['mezza barca', 'ardha navasana'], w: { root: .2, solar: .45, heart: .2, throat: .15 } },
    { a: ['mountain', 'tadasana', 'montagna'], w: { root: .45, solar: .2, heart: .15, throat: .1, crown: .1 } },
    { a: ['tree', 'vrikshasana', 'albero'], w: { root: .55, heart: .2, thirdEye: .1, crown: .15 } },
    { a: ['warrior iii', 'warrior 3', 'guerriero iii', 'guerriero 3'], w: { root: .35, solar: .25, heart: .15, throat: .1, thirdEye: .15 } },
    { a: ['warrior ii', 'warrior 2', 'guerriero ii', 'guerriero 2'], w: { root: .25, sacral: .2, solar: .3, heart: .15, throat: .1 } },
    { a: ['warrior', 'virabhadrasana', 'guerriero'], w: { root: .3, sacral: .15, solar: .3, heart: .15, throat: .1 } },
    { a: ['downward dog', 'downward facing dog', 'adho mukha', 'cane a testa in giu', 'cane'], w: { root: .3, solar: .2, heart: .2, throat: .1, thirdEye: .1, crown: .1 } },
    { a: ['cobra', 'bhujangasana'], w: { sacral: .2, solar: .2, heart: .35, throat: .2, crown: .05 } },
    { a: ['child', 'balasana', 'bambino'], w: { root: .35, sacral: .2, heart: .25, thirdEye: .15, crown: .05 } },
    { a: ['lotus', 'padmasana', 'loto'], w: { root: .35, sacral: .15, solar: .1, heart: .1, throat: .1, thirdEye: .1, crown: .1 } },
    { a: ['bridge', 'setu bandha', 'ponte'], w: { sacral: .25, solar: .2, heart: .35, throat: .2 } },
    { a: ['cat cow', 'cat-cow', 'marjaryasana', 'gatto'], w: { root: .05, sacral: .3, solar: .15, heart: .2, throat: .3 } },
    { a: ['triangle', 'trikonasana', 'triangolo'], w: { root: .2, sacral: .2, solar: .3, heart: .3 } },
    { a: ['eagle', 'garudasana', 'aquila'], w: { root: .3, solar: .2, heart: .15, throat: .15, thirdEye: .1, crown: .1 } },
    { a: ['corpse', 'savasana', 'cadavere'], w: { heart: .3, thirdEye: .3, crown: .4 } },
    { a: ['headstand', 'sirsasana', 'verticale sulla testa'], w: { crown: .5, thirdEye: .3, throat: .2 } },
    { a: ['shoulderstand', 'sarvangasana', 'candela'], w: { throat: .5, thirdEye: .3, crown: .2 } },
    { a: ['chair', 'utkatasana', 'sedia'], w: { root: .4, solar: .3, heart: .2, throat: .1 } },
    { a: ['seated forward bend', 'paschimottanasana', 'pinza'], w: { root: .3, sacral: .3, solar: .2, heart: .2 } },
    { a: ['camel', 'ustrasana', 'cammello'], w: { heart: .4, throat: .35, solar: .25 } },
    { a: ['fish', 'matsyasana', 'pesce'], w: { heart: .4, throat: .4, crown: .2 } },
    { a: ['easy pose', 'sukhasana', 'posizione facile'], w: { root: .4, heart: .2, thirdEye: .2, crown: .2 } },
    { a: ['sun salutation', 'surya namaskar', 'saluto al sole'], w: { root: .1, sacral: .1, solar: .25, heart: .2, throat: .1, thirdEye: .15, crown: .1 } },
    { a: ['twist', 'matsyendrasana', 'torcitura'], w: { root: .2, sacral: .25, solar: .25, heart: .15, throat: .15 } },
    { a: ['butterfly', 'baddha konasana', 'farfalla'], w: { root: .3, sacral: .35, heart: .2, throat: .15 } },
    { a: ['pigeon', 'kapotasana', 'piccione'], w: { root: .35, sacral: .3, heart: .25, throat: .1 } },
    { a: ['legs up the wall', 'viparita karani', 'gambe al muro'], w: { root: .3, sacral: .15, heart: .25, throat: .15, thirdEye: .15 } },
    { a: ['boat', 'navasana', 'barca'], w: { root: .3, solar: .4, heart: .15, throat: .15 } },
    { a: ['forward fold', 'uttanasana', 'piegamento in avanti'], w: { root: .35, sacral: .15, solar: .15, heart: .2, throat: .15 } },
    { a: ['wheel', 'chakrasana', 'ruota'], w: { solar: .2, heart: .4, throat: .25, crown: .15 } },
    { a: ['plank', 'placca', 'phalakasana'], w: { root: .3, solar: .4, heart: .3 } }
  ];

  function mapKey(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9àèéìòù ]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function findAlias(table, key) {
    var best = null, bestLen = 0;
    if (!key) return null;
    for (var i = 0; i < table.length; i++) {
      for (var j = 0; j < table[i].a.length; j++) {
        var a = table[i].a[j];
        if (key.indexOf(a) !== -1 && a.length > bestLen) { best = table[i]; bestLen = a.length; }
      }
    }
    return best;
  }

  function guessMuscle(key) {
    if (/wall sit|sedia al muro/.test(key)) return { legs: .7, core: .22, back: .08 };
    if (/hollow/.test(key)) return { core: .78, legs: .1, back: .06, shoulders: .03, arms: .03 };
    if (/knee raise|ginocchia/.test(key)) return { core: .55, legs: .18, shoulders: .12, arms: .1, back: .05 };
    if (/plank laterale|side plank/.test(key)) return { core: .6, shoulders: .12, legs: .15, back: .08, arms: .05 };
    if (/curl|bicep|tricip|pushdown|extension.*bracc/.test(key)) return { arms: .85, shoulders: .15 };
    if (/squat|lunge|leg|gamb|calf|polpacc|glute|pressa|affond|step/.test(key)) return { legs: .68, core: .18, back: .14 };
    if (/plank|crunch|ab|core|addom|twist/.test(key)) return { core: .85, back: .1, legs: .05 };
    if (/row|pull|traz|lat|back|schien|dors|shrug/.test(key)) return { back: .68, arms: .2, shoulders: .12 };
    if (/press|shoulder|spall|raise|alzat|deltoid/.test(key)) return { shoulders: .65, arms: .25, chest: .1 };
    if (/push|panca|chest|pett|bench|fly|croci|dip/.test(key)) return { chest: .6, shoulders: .15, arms: .25 };
    if (/run|corsa|walk|cammin|bike|bici|cycle|cardio/.test(key)) return { legs: .65, core: .25, shoulders: .1 };
    return { chest: .2, back: .2, shoulders: .12, arms: .12, core: .2, legs: .16 };
  }

  function guessChakra(key) {
    if (/ghirlanda|malasana/.test(key)) return { root: .3, sacral: .35, solar: .2, heart: .15 };
    if (/testa di mucca|gomukhasana/.test(key)) return { root: .25, sacral: .2, heart: .2, throat: .2, thirdEye: .1, crown: .05 };
    if (/coniglio|sasangasana/.test(key)) return { root: .15, heart: .3, throat: .25, thirdEye: .2, crown: .1 };
    if (/mezzo loto|ardha padmasana/.test(key)) return { root: .35, sacral: .15, solar: .05, heart: .1, throat: .05, thirdEye: .15, crown: .15 };
    if (/mezza barca|ardha navasana/.test(key)) return { root: .2, solar: .45, heart: .2, throat: .15 };
    if (/head|vertical|invers|testa/.test(key)) return { crown: .5, thirdEye: .3, throat: .2 };
    if (/shoulder|candela|spall/.test(key)) return { throat: .5, thirdEye: .3, crown: .2 };
    if (/backbend|cobra|camel|bridge|wheel|ponte|cammello|ruota|pesce/.test(key)) return { heart: .38, throat: .3, solar: .2, crown: .12 };
    if (/twist|torc/.test(key)) return { sacral: .25, solar: .3, heart: .15, throat: .2, root: .1 };
    if (/forward|child|pinza|bambino|fold/.test(key)) return { root: .35, sacral: .2, heart: .25, thirdEye: .12, crown: .08 };
    if (/balance|tree|albero|warrior|guerriero/.test(key)) return { root: .4, solar: .25, heart: .17, throat: .1, thirdEye: .08 };
    if (/rest|corpse|cadavere|savasana|medit|lotus|loto|easy/.test(key)) return { heart: .28, thirdEye: .28, crown: .3, root: .14 };
    if (/sun|surya|saluto/.test(key)) return { root: .1, sacral: .1, solar: .25, heart: .2, throat: .1, thirdEye: .15, crown: .1 };
    return { root: .25, sacral: .12, solar: .22, heart: .2, throat: .1, thirdEye: .07, crown: .04 };
  }

  function catalogItem(kind, name) {
    var key = mapKey(name);
    if (!key) return null;
    var cat = kind === 'muscle' ? SPORT_CATALOG : ZEN_CATALOG;
    var best = null, bestLen = 0;
    for (var i = 0; i < cat.length; i++) {
      var ck = mapKey(cat[i].name);
      if (!ck) continue;
      if (key === ck) return cat[i];
      if (key.indexOf(ck) !== -1 && ck.length > bestLen) { best = cat[i]; bestLen = ck.length; }
    }
    return best;
  }
  function localWeights(kind, name) {
    var key = mapKey(name);
    var ci = catalogItem(kind, name);
    if (ci) return ci.w;
    var table = kind === 'muscle' ? MUSCLE_MAP : CHAKRA_MAP;
    var hit = findAlias(table, key);
    if (hit) return hit.w;
    return kind === 'muscle' ? guessMuscle(key) : guessChakra(key);
  }
  function localKnown(kind, name) {
    if (catalogItem(kind, name)) return true;
    return !!findAlias(kind === 'muscle' ? MUSCLE_MAP : CHAKRA_MAP, mapKey(name));
  }
  function aiMapGet(kind, name) {
    var m = state.aimap && state.aimap[kind];
    return m ? m[mapKey(name)] || null : null;
  }
  function weightsFor(kind, name) {
    return aiMapGet(kind, name) || localWeights(kind, name);
  }

  function aiJsonChat(system, user, cfg, ms) {
    return aiPostChat([
      { role: 'system', content: system },
      { role: 'user', content: user }
    ], cfg, ms || 20000, 0.1).then(function (content) {
      var j = extractJson(content);
      if (!j) throw new Error('risposta del modello non valida');
      return j;
    });
  }

  var aiTried = {};
  var aiQueue = { muscle: {}, chakra: {} };
  var aiFlushTimer = null;

  function aiWeightKeys(kind) {
    return (kind === 'muscle' ? MUSCLES : CHAKRAS).map(function (x) { return x.key; });
  }

  function parseAiWeights(kind, raw) {
    var keys = aiWeightKeys(kind);
    var w = {}, any = false, sum = 0;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    keys.forEach(function (k) {
      var v = Number(raw[k]);
      if (isFinite(v) && v > 0) { w[k] = v; sum += v; any = true; }
    });
    if (!any || sum <= 0) return null;
    keys.forEach(function (k) { w[k] = (w[k] || 0) / sum; });
    return w;
  }

  function looseKey(s) {
    var k = mapKey(s);
    try { k = k.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* old browser */ }
    return k;
  }

  function aiLookupName(j, name) {
    if (Object.prototype.hasOwnProperty.call(j, name)) return j[name];
    var mk = looseKey(name);
    var keys = Object.keys(j);
    for (var i = 0; i < keys.length; i++) {
      if (looseKey(keys[i]) === mk) return j[keys[i]];
    }
    return null;
  }

  function aiAskWeightsMany(kind, names) {
    var keys = aiWeightKeys(kind);
    var sys = kind === 'muscle'
      ? 'Sei un preparatore atletico. Ricevi una lista JSON di esercizi. Per ogni esercizio indica quanto influisce su ogni gruppo muscolare. Rispondi SOLO con un oggetto JSON valido, senza altro testo: una chiave per ogni nome esatto della lista e, come valore, un oggetto con le chiavi ' + keys.join(', ') + ' e valori numerici da 0 a 1 con somma 1. Esempio: {"Piegamenti":{"chest":0.4,"back":0.05,"shoulders":0.15,"arms":0.25,"core":0.1,"legs":0.05}}.'
      : 'Sei un insegnante di yoga. Ricevi una lista JSON di asana. Per ogni asana indica quanto attiva ogni chakra. Rispondi SOLO con un oggetto JSON valido, senza altro testo: una chiave per ogni nome esatto della lista e, come valore, un oggetto con le chiavi ' + keys.join(', ') + ' e valori numerici da 0 a 1 con somma 1. Esempio: {"Cobra (Fronte)":{"root":0.1,"sacral":0.2,"solar":0.2,"heart":0.3,"throat":0.15,"thirdEye":0.025,"crown":0.025}}.';
    return aiJsonChat(sys, JSON.stringify(names), state.ai, 90000).then(function (j) {
      var out = {};
      names.forEach(function (name) {
        var w = parseAiWeights(kind, aiLookupName(j, name));
        if (w) out[name] = w;
      });
      return out;
    });
  }

  function flushAiQueue() {
    aiFlushTimer = null;
    ['muscle', 'chakra'].forEach(function (kind) {
      var q = aiQueue[kind];
      var keysQ = Object.keys(q);
      if (!keysQ.length) return;
      aiQueue[kind] = {};
      for (var i = 0; i < keysQ.length; i += 30) {
        (function (chunkNames) {
          aiAskWeightsMany(kind, chunkNames).then(function (out) {
            if (!isPlainObject(state.aimap)) state.aimap = { muscle: {}, chakra: {} };
            if (!isPlainObject(state.aimap[kind])) state.aimap[kind] = {};
            var changed = false;
            chunkNames.forEach(function (name) {
              if (out[name]) {
                state.aimap[kind][mapKey(name)] = out[name];
                changed = true;
              }
            });
            if (!changed) return;
            saveJSON(KEY_AIMAP, state.aimap);
            updateFocusChips();
            if (routineScreen && routineScreen.classList.contains('on')) renderRoutineDraft();
            if (zenScreen && zenScreen.classList.contains('on')) renderZenDraft();
            renderWorkouts();
            renderZen();
          }, function () { /* keep the local estimate */ });
        })(keysQ.slice(i, i + 30).map(function (k) { return q[k]; }));
      }
    });
  }

  function queueAiMap(kind, name) {
    var key = mapKey(name);
    if (!key || !aiConfigured()) return;
    var id = kind + ':' + key;
    if (aiTried[id] || aiMapGet(kind, name)) return;
    aiTried[id] = true;
    aiQueue[kind][key] = String(name);
    if (!aiFlushTimer) aiFlushTimer = setTimeout(flushAiQueue, 80);
  }

  function queueAllAi() {
    if (!aiConfigured()) return;
    state.workouts.forEach(function (r) {
      (r.exercises || []).forEach(function (ex) { queueAiMap('muscle', ex.name); });
    });
    state.sessions.forEach(function (s) {
      (s.exercises || []).forEach(function (ex) { queueAiMap('muscle', ex.name); });
    });
    state.zen.forEach(function (r) {
      (r.asanas || []).forEach(function (a) { queueAiMap('chakra', a.name); });
    });
    state.zenSessions.forEach(function (s) {
      (s.asanas || []).forEach(function (a) { queueAiMap('chakra', a.name); });
    });
  }

  function updateFocusChips() {
    var en = $('#exName');
    if (en) {
      $('#exFocus').textContent = en.value.trim() ? focusLabel('muscle', en.value.trim()) : 'Auto';
      updateChips('muscle');
    }
    var an = $('#asanaName');
    if (an) {
      $('#asanaFocus').textContent = an.value.trim() ? focusLabel('chakra', an.value.trim()) : 'Auto';
      updateChips('chakra');
    }
  }

  function focusLabel(kind, name) {
    var w = weightsFor(kind, name);
    var list = kind === 'muscle' ? MUSCLES : CHAKRAS;
    var best = null, bv = 0;
    list.forEach(function (a) { var v = w[a.key] || 0; if (v > bv) { bv = v; best = a; } });
    return best ? best.label : 'Auto';
  }

  function chipsHtml(kind, name) {
    if (!name || !String(name).trim()) return '';
    var w = weightsFor(kind, name);
    var list = kind === 'muscle' ? MUSCLES : CHAKRAS;
    var items = list.map(function (a) { return { a: a, v: w[a.key] || 0 }; }).filter(function (x) { return x.v > 0; });
    items.sort(function (a, b) { return b.v - a.v; });
    return items.map(function (x, idx) {
      var tier = idx === 0 ? 'chip-green' : (idx === 1 ? 'chip-orange' : 'chip-red');
      var pct = Math.round(x.v * 100);
      return '<span class="mchip ' + tier + '">' + esc(x.a.label) + ' ' + pct + '%</span>';
    }).join('');
  }

  function updateChips(kind) {
    var el = kind === 'muscle' ? $('#exChips') : $('#asanaChips');
    if (!el) return;
    var name = kind === 'muscle' ? ($('#exName') ? $('#exName').value.trim() : '') : ($('#asanaName') ? $('#asanaName').value.trim() : '');
    el.innerHTML = name ? chipsHtml(kind, name) : '';
  }

  /* ---------------- Sport & Zen: charts ---------------- */

  var CHART_NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var el = document.createElementNS(CHART_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  function renderDistribution(box, axes, values, opts) {
    if (!box) return;
    opts = opts || {};
    var sum = 0;
    values.forEach(function (v) { var n = Number(v) || 0; if (n > 0) sum += n; });
    var order = axes.map(function (_, i) { return i; });
    order.sort(function (a, b) { return (Number(values[b]) || 0) - (Number(values[a]) || 0); });
    var html = '';
    if (sum > 0) {
      html += '<div class="dist-bar">';
      order.forEach(function (i) {
        var v = Number(values[i]) || 0;
        if (v <= 0) return;
        html += '<span class="dist-seg" style="flex-grow:' + (v / sum * 100).toFixed(2) + ';background:' + axes[i].color + '"></span>';
      });
      html += '</div>';
    } else {
      html += '<div class="dist-bar"><span class="dist-seg empty"></span></div>';
    }
    if (sum <= 0 && opts.empty) html += '<div class="dist-empty">' + esc(opts.empty) + '</div>';
    html += '<div class="dist-list">';
    order.forEach(function (i) {
      var v = Number(values[i]) || 0;
      var pct = sum > 0 ? Math.round(v / sum * 100) : 0;
      var w = sum > 0 ? (v / sum * 100).toFixed(1) : '0';
      html += '<div class="dist-row' + (pct ? '' : ' off') + '">' +
        '<span class="dist-dot" style="background:' + axes[i].color + '"></span>' +
        '<span class="dist-name">' + esc(axes[i].label) + '</span>' +
        '<span class="dist-track"><i style="width:' + w + '%;background:' + axes[i].color + '"></i></span>' +
        '<span class="dist-pct" style="color:' + axes[i].color + '">' + pct + '%</span>' +
        '</div>';
    });
    html += '</div>';
    box.innerHTML = html;
  }

  function drawStock(svg, points, opts) {
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var W = 320, H = 170, L = 8, Rt = 8, T = 18, B = 26;
    var defs = svgEl('defs');
    var gid = 'st-' + opts.id;
    var lg = svgEl('linearGradient', { id: gid, x1: '0', y1: '0', x2: '0', y2: '1' });
    lg.appendChild(svgEl('stop', { offset: '0', 'stop-color': opts.c1, 'stop-opacity': '.32' }));
    lg.appendChild(svgEl('stop', { offset: '1', 'stop-color': opts.c1, 'stop-opacity': '0' }));
    defs.appendChild(lg);
    svg.appendChild(defs);
    for (var g = 0; g <= 3; g++) {
      var gy = T + (H - T - B) * g / 3;
      svg.appendChild(svgEl('line', { x1: L, y1: gy.toFixed(1), x2: W - Rt, y2: gy.toFixed(1), stroke: '#222932', 'stroke-width': '1', 'stroke-dasharray': g === 3 ? 'none' : '3 5' }));
    }
    if (!points.length) {
      var hint = svgEl('text', { x: W / 2, y: H / 2 + 4, 'text-anchor': 'middle', fill: '#6f7883', 'font-size': '11.5' });
      hint.textContent = opts.empty || 'Nessuna sessione confermata';
      svg.appendChild(hint);
      return;
    }
    var maxV = 0;
    points.forEach(function (p) { if (p.v > maxV) maxV = p.v; });
    var yMax = Math.max(1, maxV * 1.12);
    var x0 = L + 8, x1 = W - Rt - 8, n = points.length;
    var baseY = H - B;
    function px(i) { return n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1); }
    function py(v) { return T + (baseY - T) * (1 - v / yMax); }
    var coords = points.map(function (p, i) { return { x: px(i), y: py(p.v) }; });
    var startY = py(0);
    if (n === 1) {
      svg.appendChild(svgEl('path', { d: 'M ' + coords[0].x.toFixed(1) + ' ' + startY.toFixed(1) + ' L ' + coords[0].x.toFixed(1) + ' ' + coords[0].y.toFixed(1) + ' L ' + coords[0].x.toFixed(1) + ' ' + baseY.toFixed(1), stroke: 'none', fill: 'none' }));
    }
    function smoothLine(pts) {
      if (pts.length === 1) return 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i === 0 ? 0 : i - 1];
        var p1 = pts[i];
        var p2 = pts[i + 1];
        var p3 = pts[i + 2 < pts.length ? i + 2 : pts.length - 1];
        var cp1x = p1.x + (p2.x - p0.x) / 6;
        var cp1y = p1.y + (p2.y - p0.y) / 6;
        var cp2x = p2.x - (p3.x - p1.x) / 6;
        var cp2y = p2.y - (p3.y - p1.y) / 6;
        d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ' ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ' ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
      }
      return d;
    }
    var areaD;
    if (n === 1) {
      areaD = 'M ' + coords[0].x.toFixed(1) + ' ' + baseY + ' L ' + coords[0].x.toFixed(1) + ' ' + coords[0].y.toFixed(1) + ' L ' + (coords[0].x + 6).toFixed(1) + ' ' + coords[0].y.toFixed(1) + ' L ' + (coords[0].x + 6).toFixed(1) + ' ' + baseY + ' Z';
      svg.appendChild(svgEl('path', { d: areaD, fill: 'url(#' + gid + ')' }));
      svg.appendChild(svgEl('line', { x1: (coords[0].x - 26).toFixed(1), y1: coords[0].y.toFixed(1), x2: coords[0].x.toFixed(1), y2: coords[0].y.toFixed(1), stroke: opts.c1, 'stroke-width': '2.6', 'stroke-linecap': 'round' }));
    } else {
      var linePath = smoothLine(coords);
      areaD = linePath + ' L ' + coords[n - 1].x.toFixed(1) + ' ' + baseY + ' L ' + coords[0].x.toFixed(1) + ' ' + baseY + ' Z';
      svg.appendChild(svgEl('path', { d: areaD, fill: 'url(#' + gid + ')' }));
      svg.appendChild(svgEl('path', { d: linePath, fill: 'none', stroke: opts.c1, 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    }
    coords.forEach(function (c, i) {
      var last = i === n - 1;
      svg.appendChild(svgEl('circle', { cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: last ? '4.6' : '2.8', fill: last ? opts.c2 : '#10141a', stroke: last ? opts.c1 : '#5aa9ff', 'stroke-width': '2' }));
    });
    var t0 = svgEl('text', { x: px(0).toFixed(1), y: H - 8, 'text-anchor': n === 1 ? 'middle' : 'start', fill: '#7e8792', 'font-size': '10' });
    t0.textContent = points[0].label;
    svg.appendChild(t0);
    if (n > 1) {
      var t1 = svgEl('text', { x: px(n - 1).toFixed(1), y: H - 8, 'text-anchor': 'end', fill: '#c3ccd6', 'font-size': '10', 'font-weight': '700' });
      t1.textContent = points[n - 1].label;
      svg.appendChild(t1);
    }
    var tv = svgEl('text', { x: W - Rt, y: T - 5, 'text-anchor': 'end', fill: opts.c1, 'font-size': '10.5', 'font-weight': '800' });
    tv.textContent = opts.fmt ? opts.fmt(maxV) : String(Math.round(maxV));
    svg.appendChild(tv);
  }

  function shortDate(ts) {
    var d = new Date(ts);
    return d.getDate() + ' ' + MONTHS[d.getMonth()];
  }

  function parseSec(v) {
    var s = String(v == null ? '' : v).trim().replace(',', '.');
    if (!s) return 0;
    if (s.indexOf(':') !== -1) {
      var p = s.split(':');
      return Math.max(0, Math.round((Number(p[0]) || 0) * 60 + (Number(p[1]) || 0)));
    }
    return Math.max(0, Math.round(Number(s) || 0));
  }

  function fmtSecShort(sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    if (sec >= 60) return Math.floor(sec / 60) + ':' + pad(sec % 60);
    return String(sec);
  }

  function fmtTotalSec(sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    if (sec < 60) return sec + ' s';
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ' min' + (s ? ' ' + s + ' s' : '');
  }

  /* ---------------- Sport: routines and sessions ---------------- */

  function normEx(ex) {
    var sets;
    if (Array.isArray(ex.sets)) {
      sets = ex.sets.map(function (s) {
        return { kg: Number(s.kg) || 0, reps: Math.round(Number(s.reps) || 0), sec: Math.round(Number(s.sec) || 0) };
      });
    } else {
      sets = [];
      var cnt = Math.max(1, Math.round(Number(ex.sets) || 1));
      var each = Math.round((Number(ex.minutes) || 0) * 60 / cnt);
      for (var i = 0; i < cnt; i++) sets.push({ kg: 0, reps: Math.round(Number(ex.reps) || 0), sec: each });
    }
    return {
      id: ex.id || ('e' + Math.random().toString(36).slice(2, 8)),
      name: String(ex.name || 'Exercise'),
      rest: Math.round(Number(ex.rest) || 0),
      note: String(ex.note || ''),
      sets: sets
    };
  }

  function normAsana(a) {
    var sec;
    if (a && a.sec !== undefined && a.sec !== null && isFinite(Number(a.sec))) sec = Number(a.sec);
    else sec = (Number(a && a.minutes) || 2) * 60;
    return {
      id: (a && a.id) || ('a' + Math.random().toString(36).slice(2, 8)),
      name: String((a && a.name) || 'Asana'),
      sec: Math.max(1, Math.min(7200, Math.round(sec)))
    };
  }

  function asanaSec(a) {
    if (a && a.sec !== undefined && a.sec !== null && isFinite(Number(a.sec))) return Math.max(0, Number(a.sec));
    return Math.max(0, (Number(a && a.minutes) || 0) * 60);
  }

  function sessionSec(s) {
    if (s && s.seconds !== undefined && s.seconds !== null && isFinite(Number(s.seconds))) return Math.max(0, Number(s.seconds));
    return Math.max(0, (Number(s && s.minutes) || 0) * 60);
  }

  state.workouts.forEach(function (r) { r.days = normDays(r.days); r.exercises = (r.exercises || []).map(normEx); });
  state.zen.forEach(function (r) {
    r.days = normDays(r.days);
    r.asanas = (r.asanas || []).map(normAsana);
  });

  /* Preloaded routines (added once, then the user can keep or delete them). */
  function presetSets(count, reps, sec) {
    var sets = [];
    for (var i = 0; i < count; i++) sets.push({ kg: 0, reps: reps || 0, sec: sec || 0 });
    return sets;
  }

  var PRESET_SPORT_ROUTINES = [
    { id: 'preset-sport-1', name: 'Routine 1', exercises: [
      { id: 'ps1e1', name: 'Piegamenti', rest: 0, note: '', sets: presetSets(3, 10, 0) },
      { id: 'ps1e2', name: 'Knee raise appesi alla barra', rest: 0, note: '', sets: presetSets(3, 10, 0) },
      { id: 'ps1e3', name: 'Wall sit', rest: 0, note: '', sets: presetSets(3, 0, 30) }
    ] },
    { id: 'preset-sport-2', name: 'Routine 2', exercises: [
      { id: 'ps2e1', name: 'Trazione', rest: 0, note: '', sets: presetSets(3, 8, 0) },
      { id: 'ps2e2', name: 'Plank', rest: 0, note: '', sets: presetSets(3, 0, 30) },
      { id: 'ps2e3', name: 'Squat', rest: 0, note: '', sets: presetSets(3, 12, 0) }
    ] },
    { id: 'preset-sport-3', name: 'Routine 3', exercises: [
      { id: 'ps3e1', name: 'Piegamenti declinanti', rest: 0, note: '', sets: presetSets(3, 10, 0) },
      { id: 'ps3e2', name: 'Hollow rock', rest: 0, note: '', sets: presetSets(3, 15, 0) },
      { id: 'ps3e3', name: 'Wall sit', rest: 0, note: '', sets: presetSets(3, 0, 30) }
    ] },
    { id: 'preset-sport-4', name: 'Routine 4', exercises: [
      { id: 'ps4e1', name: 'Trazione presa supina', rest: 0, note: '', sets: presetSets(3, 8, 0) },
      { id: 'ps4e2', name: 'Plank laterale', rest: 0, note: '', sets: presetSets(3, 0, 30) },
      { id: 'ps4e3', name: 'Affondo', rest: 0, note: '', sets: presetSets(3, 10, 0) }
    ] }
  ];

  var PRESET_ZEN_ASANAS = [
    ['Ghirlanda (Fronte)', 30],
    ['Montagna (Fronte)', 30],
    ['Farfalla (Fronte)', 30],
    ['Albero (Destra)', 30],
    ['Albero (Sinistra)', 30],
    ['Guerriero II (Destra)', 30],
    ['Guerriero II (Sinistra)', 30],
    ['Mezza torsione del signore dei pesci (Destra)', 30],
    ['Mezza torsione del signore dei pesci (Sinistra)', 30],
    ['Mezza barca (Fronte)', 30],
    ['Cobra (Fronte)', 30],
    ['Testa di mucca (Destra)', 30],
    ['Testa di mucca (Sinistra)', 30],
    ['Ponte (Fronte)', 30],
    ['Cane a testa in giù (Fronte)', 30],
    ['Pesce (Fronte)', 30],
    ['Gambe al muro (Fronte)', 30],
    ['Posizione del bambino (Fronte)', 30],
    ['Coniglio (Fronte)', 30],
    ['Mezzo loto (Destra)', 60],
    ['Mezzo loto (Sinistra)', 60],
    ['Posizione del cadavere (Fronte)', 120]
  ];
  var PRESET_ZEN_ROUTINE = {
    id: 'preset-zen-1', name: 'Routine 1',
    asanas: PRESET_ZEN_ASANAS.map(function (p, i) {
      return { id: 'pz1a' + (i + 1), name: p[0], sec: p[1] };
    })
  };

  function ensurePresets() {
    var changedW = false, changedZ = false, changedMark = false;
    if (!isPlainObject(state.presets)) state.presets = {};
    function hasRoutine(list, id) {
      return list.some(function (r) { return r.id === id; });
    }
    for (var i = PRESET_SPORT_ROUTINES.length - 1; i >= 0; i--) {
      var markW = 'sport-' + (i + 1);
      if (state.presets[markW]) continue;
      var sw = PRESET_SPORT_ROUTINES[i];
      if (!hasRoutine(state.workouts, sw.id, sw.name)) {
        state.workouts.unshift(JSON.parse(JSON.stringify(sw)));
        changedW = true;
      }
      state.presets[markW] = true;
      changedMark = true;
    }
    if (!state.presets['zen-1']) {
      if (!hasRoutine(state.zen, PRESET_ZEN_ROUTINE.id, PRESET_ZEN_ROUTINE.name)) {
        state.zen.unshift(JSON.parse(JSON.stringify(PRESET_ZEN_ROUTINE)));
        changedZ = true;
      }
      state.presets['zen-1'] = true;
      changedMark = true;
    }
    if (changedW) saveJSON(KEY_WORKOUTS, state.workouts);
    if (changedZ) saveJSON(KEY_ZEN, state.zen);
    if (changedMark) saveJSON(KEY_PRESETS, state.presets);
  }

  ensurePresets();
  ['sport', 'zen'].forEach(function (link) {
    if (linkedHabitDays(link).length) syncLinkedHabitDays(link);
  });

  function muscleTotals() {
    var tot = {};
    MUSCLES.forEach(function (m) { tot[m.key] = 0; });
    state.sessions.forEach(function (s) {
      (s.exercises || []).forEach(function (ex) {
        var w = weightsFor('muscle', ex.name);
        (ex.sets || []).forEach(function (st) {
          var reps = Number(st.reps) || 0, kg = Number(st.kg) || 0, sec = Number(st.sec) || 0;
          var load = reps > 0 ? reps * (kg > 0 ? kg : 1) : Math.max(1, Math.round(sec / 3));
          MUSCLES.forEach(function (m) { tot[m.key] += load * (w[m.key] || 0); });
        });
      });
    });
    return tot;
  }

  function chakraTotals() {
    var tot = {};
    CHAKRAS.forEach(function (c) { tot[c.key] = 0; });
    state.zenSessions.forEach(function (s) {
      (s.asanas || []).forEach(function (a) {
        var w = weightsFor('chakra', a.name);
        var mins = asanaSec(a) / 60;
        CHAKRAS.forEach(function (c) { tot[c.key] += mins * (w[c.key] || 0); });
      });
    });
    return tot;
  }

  function renderSportFitCard() {
    var box = $('#sportFitCard');
    if (!box) return;
    box.innerHTML = fitZenCardHtml(linkedHabitFor('sport'));
    updateSmokeCountdowns();
    if (typeof updatePassiBannerUI === 'function') updatePassiBannerUI();
    if (wActive) updateWClock();
    startRoutineClockTick();
  }
  function renderZenFitCard() {
    var box = $('#zenFitCard');
    if (!box) return;
    box.innerHTML = fitZenCardHtml(linkedHabitFor('zen'));
    updateSmokeCountdowns();
    if (typeof renderZenRadioGain === 'function') renderZenRadioGain();
    updateZenAudioGainUI();
    startRoutineClockTick();
  }

  function renderWorkouts() {
    renderSportWeek();
    renderSportScore();
    renderSportDaySessions();
    renderSportCharts();
    renderRoutineList();
    renderSportFitCard();
  }

  function renderSportCharts() {
    var tot = muscleTotals();
    var arr = MUSCLES.map(function (m) { return tot[m.key]; });
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    renderDistribution($('#muscleChart'), MUSCLES, arr, { empty: 'Registra un allenamento per vedere i muscoli' });
    var totalReps = 0, totalSets = 0, totalMin = 0;
    state.sessions.forEach(function (s) {
      var r = Number(s.reps) || 0;
      if (!r && (Number(s.seconds) || 0) > 0) r = Math.round((Number(s.seconds) || 0) / 3);
      totalReps += r;
      totalSets += Number(s.sets) || 0;
      totalMin += Number(s.minutes) || 0;
    });
    var nS = state.sessions.length;
    $('#muscleSub').textContent = nS ? nS + ' allenamento' + (nS === 1 ? '' : 'i') + ' confermato' + (nS === 1 ? '' : 'i') + ' · ' + totalSets + ' serie' : 'Nessun allenamento confermato';
    $('#repsTotal').textContent = totalReps;
    $('#repsSub').textContent = totalSets + ' serie · ' + totalMin + ' min totali';
    var sorted = state.sessions.slice().sort(function (a, b) { return a.ts - b.ts; });
    var cum = 0;
    var series = sorted.map(function (s) {
      var r = Number(s.reps) || 0;
      if (!r && (Number(s.seconds) || 0) > 0) r = Math.round((Number(s.seconds) || 0) / 3);
      cum += r; return { label: shortDate(s.ts), v: cum };
    });
    drawStock($('#repsChart'), series, { id: 'reps', c1: '#5aa9ff', c2: '#ffffff', empty: 'Termina un allenamento per iniziare la linea', fmt: function (v) { return Math.round(v) + ' reps'; } });
  }

  function exMeta(ex) {
    var sets = ex.sets || [];
    if (!sets.length) return '';
    function u(k, suffix, label) {
      var a = sets.map(function (s) { return s[k]; });
      var same = a.every(function (v) { return v === a[0]; });
      return same ? (a[0] + suffix) : (label + ' varied');
    }
    var parts = [];
    if (sets.some(function (s) { return s.reps > 0; })) parts.push(sets.length + ' × ' + u('reps', '', 'reps'));
    else parts.push(sets.length + ' set' + (sets.length === 1 ? '' : 's'));
    if (sets.some(function (s) { return s.kg > 0; })) parts.push(u('kg', ' kg', 'kg'));
    if (sets.some(function (s) { return s.sec > 0; })) parts.push(u('sec', ' s', 'time'));
    if (Number(ex.rest) > 0) parts.push('Riposo ' + Math.round(Number(ex.rest)) + ' s');
    return parts.join(' · ');
  }

  function renderRoutineList() {
    var box = $('#routineList');
    if (!box) return;
    if (!state.workouts.length) {
      box.innerHTML = '<div class="empty">Nessuna routine.<br>Tocca “Nuova routine” per crearne una.</div>';
      return;
    }
    var act = activeRoutineOf('sport');
    box.innerHTML = state.workouts.map(function (r) {
      var rows = (r.exercises || []).map(function (ex) {
        return '<div class="ex-row"><span>' + esc(ex.name) + '</span><b>' + esc(exMeta(ex)) + '</b></div>';
      }).join('');
      var n = (r.exercises || []).length, ns = 0;
      (r.exercises || []).forEach(function (ex) { ns += (ex.sets || []).length; });
      var isActive = !!act && act.id === r.id;
      var cls = 'routine' + (isActive ? ' active-routine' : '') + (act && !isActive ? ' dimmed' : '');
      var name = esc(r.name) + (routineDoneOn('sport', r.id, TODAY_KEY).length ? '<span class="routine-done-badge">✅ Fatta oggi</span>' : '');
      return '<div class="' + cls + '" data-id="' + esc(r.id) + '">' +
        '<div class="routine-head"><div class="routine-info"><div class="routine-name">' + name + '</div>' +
        '<div class="routine-count">' + n + ' exercise' + (n === 1 ? '' : 's') + ' · ' + ns + ' sets · 🗓️ ' + esc(routineDaysLabel(r)) + '</div></div>' +
        '<div class="routine-actions"><button class="routine-edit" aria-label="Modifica routine" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button><button class="routine-go' + (isActive ? ' on' : '') + '">' + (isActive ? '✓ Attiva' : 'Attiva') + '</button><button class="routine-skip">Salta</button><button class="routine-del">Delete</button></div></div>' +
        '<div class="ex-list">' + rows + '</div></div>';
    }).join('');
  }

  /* Routine editor */

  var routineScreen = $('#routineScreen');
  var routineDraft = [];
  var routineEditId = null;
  var routineEditExId = null;

  function buildSetRows(count) {
    var wrap = $('#exSetsWrap');
    if (!wrap) return;
    var prev = [];
    wrap.querySelectorAll('.set-edit-row').forEach(function (r) {
      prev.push({ kg: r.querySelector('.s-kg').value, reps: r.querySelector('.s-reps').value, sec: r.querySelector('.s-sec').value });
    });
    count = Math.max(1, Math.min(20, Math.round(count) || 1));
    var html = '';
    for (var i = 0; i < count; i++) {
      var v = prev[i] || (prev.length ? prev[prev.length - 1] : { kg: '', reps: '', sec: '' });
      html += '<div class="set-edit-row">' +
        '<span class="set-n">' + (i + 1) + '</span>' +
        '<input class="s-kg" type="number" inputmode="decimal" min="0" step="0.5" placeholder="0" value="' + esc(v.kg) + '">' +
        '<input class="s-reps" type="number" inputmode="numeric" min="0" step="1" placeholder="0" value="' + esc(v.reps) + '">' +
        '<input class="s-sec" type="text" inputmode="numeric" placeholder="0" value="' + esc(v.sec) + '">' +
        '</div>';
    }
    wrap.innerHTML = html;
  }

  function fillSetRows(sets) {
    sets = (sets && sets.length) ? sets : [{ kg: 0, reps: 0, sec: 0 }];
    $('#exSets').value = String(sets.length);
    buildSetRows(sets.length);
    var rows = $('#exSetsWrap').querySelectorAll('.set-edit-row');
    rows.forEach(function (r, i) {
      var s = sets[i] || sets[sets.length - 1] || { kg: 0, reps: 0, sec: 0 };
      r.querySelector('.s-kg').value = s.kg ? s.kg : '';
      r.querySelector('.s-reps').value = s.reps ? s.reps : '';
      r.querySelector('.s-sec').value = s.sec ? s.sec : '';
    });
  }

  function resetExForm() {
    routineEditExId = null;
    $('#exName').value = '';
    $('#exRest').value = '0';
    $('#exNote').value = '';
    $('#exFocus').textContent = 'Auto';
    if ($('#exChips')) $('#exChips').innerHTML = '';
    $('#exErr').hidden = true;
    fillSetRows(null);
    $('#exAdd').textContent = '+ Aggiungi esercizio';
  }

  function renderRoutineDraft() {
    var box = $('#rExercises');
    if (!box) return;
    if (!routineDraft.length) {
             box.innerHTML = '<div class="empty">Nessun esercizio.<br>Aggiungine uno sopra.</div>';
      return;
    }
    box.innerHTML = routineDraft.map(function (ex) {
      return '<div class="ex-item" data-id="' + esc(ex.id) + '">' +
        '<div class="ex-main"><div class="ex-title">' + esc(ex.name) + '</div>' +
        '<div class="chip-row inline">' + chipsHtml('muscle', ex.name) + '</div>' +
        '<div class="ex-meta">' + esc(exMeta(ex)) + (ex.note ? ' · ' + esc(ex.note) : '') + '</div></div>' +
        '<div class="ex-actions"><button class="ex-edit" aria-label="Modifica esercizio" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button>' +
        '<button class="ex-remove" aria-label="Remove"><svg class="ic"><use href="#i-close"/></svg></button></div></div>';
    }).join('');
  }

  function openRoutine(r) {
    routineEditId = r && r.id ? r.id : null;
    routineDraft = r ? (r.exercises || []).map(function (ex) { return JSON.parse(JSON.stringify(normEx(ex))); }) : [];
    $('#routineTitle').textContent = r ? 'Modifica routine' : 'Nuova routine';
    $('#routineSave').textContent = r ? 'Salva modifiche' : 'Salva routine';
    $('#rName').value = r ? r.name : '';
    setRoutineDays(r ? r.days : []);
    $('#exSets').value = '3';
    $('#routineErr').hidden = true;
    resetExForm();
    renderRoutineDraft();
    routineScreen.classList.add('on');
    routineScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { $('#rName').focus(); }, 260);
  }

  function closeRoutine() {
    routineEditId = null;
    routineEditExId = null;
    routineScreen.classList.remove('on');
    routineScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function addExercise() {
    var errEl = $('#exErr');
    errEl.hidden = true;
    var name = $('#exName').value.trim();
         if (!name) { errEl.textContent = 'Scrivi il nome dell\'esercizio.'; errEl.hidden = false; return; }
    var rows = $('#exSetsWrap').querySelectorAll('.set-edit-row');
    var sets = [];
    var neg = false;
    rows.forEach(function (r) {
      var kg = num(r.querySelector('.s-kg').value) || 0;
      var reps = Math.round(num(r.querySelector('.s-reps').value)) || 0;
      var sec = parseSec(r.querySelector('.s-sec').value);
      if (kg < 0 || reps < 0 || sec < 0) neg = true;
      sets.push({ kg: kg, reps: reps, sec: sec });
    });
         if (neg) { errEl.textContent = 'I valori non possono essere negativi.'; errEl.hidden = false; return; }
    var anyWork = sets.some(function (s) { return s.reps > 0 || s.sec > 0; });
         if (!anyWork) { errEl.textContent = 'Aggiungi reps o tempo (secondi) per almeno una serie.'; errEl.hidden = false; return; }
    var exObj = {
      id: routineEditExId || ('e' + Date.now() + Math.floor(Math.random() * 1000)),
      name: shorten(name, 40),
      rest: Math.round(num($('#exRest').value)) || 0,
      note: shorten($('#exNote').value.trim(), 60),
      sets: sets
    };
    if (routineEditExId) {
      var idx = routineDraft.findIndex(function (x) { return x.id === routineEditExId; });
      if (idx !== -1) routineDraft[idx] = exObj; else routineDraft.push(exObj);
    } else {
      routineDraft.push(exObj);
    }
    resetExForm();
    $('#exName').focus();
    renderRoutineDraft();
  }

  function saveRoutine() {
    var errEl = $('#routineErr');
    errEl.hidden = true;
    var name = $('#rName').value.trim();
         if (!name) { errEl.textContent = 'Scrivi un nome per la routine.'; errEl.hidden = false; return; }
    if (!routineDraft.length) { errEl.textContent = 'Aggiungi almeno un esercizio.'; errEl.hidden = false; return; }
    var days = routineDaysSelected();
    if (routineEditId) {
      var idx = state.workouts.findIndex(function (x) { return x.id === routineEditId; });
      var updated = { id: routineEditId, name: shorten(name, 40), days: days, exercises: routineDraft.slice() };
      if (idx !== -1) state.workouts[idx] = updated; else state.workouts.push(updated);
    } else {
      state.workouts.push({
        id: 'r' + Date.now() + Math.floor(Math.random() * 1000),
        name: shorten(name, 40),
        days: days,
        exercises: routineDraft.slice()
      });
    }
    routineDraft.forEach(function (ex) { queueAiMap('muscle', ex.name); });
    saveJSON(KEY_WORKOUTS, state.workouts);
    syncLinkedHabitDays('sport');
    closeRoutine();
    renderWorkouts();
    renderHabits();
  }

  /* Workout session */

  var wSessionScreen = $('#wSession');
  var wActive = loadJSON(KEY_WSESSION_ACTIVE, null);
  if (!wActive || typeof wActive !== 'object' || !Array.isArray(wActive.exercises)) wActive = null;
  var wClockInt = null;
  function saveWActive() {
    if (wActive) saveJSON(KEY_WSESSION_ACTIVE, wActive);
    else { try { localStorage.removeItem(KEY_WSESSION_ACTIVE); } catch (e) { /* blocked */ } }
  }

  function lastSetsMap() {
    var map = {};
    state.sessions.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (s) {
      (s.exercises || []).forEach(function (ex) { map[mapKey(ex.name)] = ex.sets || []; });
    });
    return map;
  }

  function prevLabel(st) {
    if (!st) return '–';
    if (st.kg > 0) return st.kg + '×' + (st.reps || 0);
    if (st.reps > 0) return '×' + st.reps;
    if (st.sec > 0) return fmtSecShort(st.sec) + 's';
    return '–';
  }

  function startWorkout(r) {
    if (wActive) {
      $('#wSessName').textContent = wActive.name || 'Allenamento';
      $('#wSessErr').hidden = true;
      renderWSession();
      wSessionScreen.classList.add('on');
      wSessionScreen.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (wClockInt) clearInterval(wClockInt);
      updateWClock();
      if (wActive.manualSeconds == null) wClockInt = setInterval(updateWClock, 1000);
      startRoutineClockTick();
      return;
    }
    wActive = { routineId: r.id, name: r.name, start: Date.now(), exercises: [], manualSeconds: null };
    (r.exercises || []).forEach(function (ex) {
      wActive.exercises.push({
        name: ex.name, rest: ex.rest || 0, note: ex.note || '',
        sets: (ex.sets || []).map(function (s) { return { kg: s.kg || 0, reps: s.reps || 0, sec: s.sec || 0, done: false }; })
      });
    });
    $('#wSessName').textContent = r.name;
    $('#wSessErr').hidden = true;
    renderWSession();
    wSessionScreen.classList.add('on');
    wSessionScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (wClockInt) clearInterval(wClockInt);
    updateWClock();
    wClockInt = setInterval(updateWClock, 1000);
    saveWActive();
    startRoutineClockTick();
  }

  function updateWClock() {
    if (!wActive) return;
    var s;
    if (wActive.manualSeconds != null) s = Math.max(0, Number(wActive.manualSeconds) || 0);
    else s = Math.max(0, Math.floor((Date.now() - wActive.start) / 1000));
    var m = Math.floor(s / 60);
    var txt = pad(m) + ':' + pad(s % 60);
    var wEl = $('#wSessTimer');
    if (wEl) wEl.textContent = txt;
    document.querySelectorAll('[data-fzc-timer]').forEach(function (el) { el.textContent = txt; });
  }

  function hideWSession() {
    wSessionScreen.classList.remove('on');
    wSessionScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (typeof renderWorkouts === 'function') renderWorkouts();
  }
  function closeWSession() {
    wActive = null;
    if (wClockInt) { clearInterval(wClockInt); wClockInt = null; }
    try { localStorage.removeItem(KEY_WSESSION_ACTIVE); } catch (e) { /* blocked */ }
    wSessionScreen.classList.remove('on');
    wSessionScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    startRoutineClockTick();
  }

  function renderWSession() {
    if (!wActive) return;
    var prev = lastSetsMap();
    var box = $('#wSessList');
    box.innerHTML = wActive.exercises.map(function (ex, ei) {
      var psets = prev[mapKey(ex.name)] || [];
      var rows = ex.sets.map(function (st, si) {
        return '<div class="set-row' + (st.done ? ' done' : '') + '" data-ex="' + ei + '" data-set="' + si + '">' +
          '<span class="set-n">' + (si + 1) + '</span>' +
          '<span class="set-prev">' + esc(prevLabel(psets[si])) + '</span>' +
          '<input class="s-kg" type="number" inputmode="decimal" min="0" step="0.5" placeholder="0" value="' + (st.kg ? st.kg : '') + '">' +
          '<input class="s-reps" type="number" inputmode="numeric" min="0" step="1" placeholder="0" value="' + (st.reps ? st.reps : '') + '">' +
          '<input class="s-sec" type="text" inputmode="numeric" placeholder="0" value="' + (st.sec ? esc(fmtSecShort(st.sec)) : '') + '">' +
          '<button class="set-check' + (st.done ? ' on' : '') + '" aria-label="Confirm set"><svg class="ic"><use href="#i-check"/></svg></button>' +
          '</div>';
      }).join('');
      var info = [];
      if (ex.rest) info.push('Riposo ' + ex.rest + ' s');
      if (ex.note) info.push(ex.note);
      return '<div class="sess-ex" data-ex="' + ei + '">' +
        '<div class="sess-ex-head"><div class="sess-ex-name">' + esc(ex.name) + '</div>' +
        '<button class="ex-all">All ✓</button></div>' +
        (info.length ? '<div class="sess-ex-meta">' + esc(info.join(' · ')) + '</div>' : '') +
        '<div class="set-head"><span>Set</span><span>Prev</span><span>Kg</span><span>Reps</span><span>Durata (s)</span><span></span></div>' +
        rows +
        '<button class="add-set" data-ex="' + ei + '">+ Add set</button>' +
        '</div>';
    }).join('');
    if (wActive) saveWActive();
  }

  function finishWorkout() {
    if (!wActive) return;
    var errEl = $('#wSessErr');
    errEl.hidden = true;
    var exercises = [], totalSets = 0, totalReps = 0, totalVol = 0;
    var plannedSets = 0;
    wActive.exercises.forEach(function (ex) { plannedSets += (ex.sets || []).length; });
    wActive.exercises.forEach(function (ex) {
      var done = ex.sets.filter(function (s) { return s.done; });
      if (!done.length) return;
      done.forEach(function (s) {
        totalSets++;
        var rr = Number(s.reps) || 0;
        if (!rr && (Number(s.sec) || 0) > 0) rr = Math.round((Number(s.sec) || 0) / 3);
        totalReps += rr;
        totalVol += (s.kg || 0) * (Number(s.reps) || 0);
      });
      exercises.push({ name: ex.name, sets: done.map(function (s) { return { kg: s.kg || 0, reps: s.reps || 0, sec: s.sec || 0 }; }) });
    });
    if (!exercises.length) {
             errEl.textContent = 'Conferma almeno una serie con ✓ prima di terminare.';
      errEl.hidden = false;
      return;
    }
    var now = Date.now();
    var full = plannedSets > 0 && totalSets >= plannedSets;
    if (wActive.editId) {
      var es = state.sessions.find(function (x) { return x.id === wActive.editId; });
      if (es) {
        es.routineId = wActive.routineId;
        es.name = wActive.name;
        es.ts = wActive.originalTs || es.ts;
        es.exercises = exercises;
        es.sets = totalSets;
        es.reps = totalReps;
        es.volume = Math.round(totalVol);
        es.minutes = (wActive.originalMinutes != null) ? wActive.originalMinutes : (wActive.manualSeconds != null ? Math.max(1, Math.round((Number(wActive.manualSeconds) || 0) / 60)) : Math.max(1, Math.round((now - wActive.start) / 60000)));
        es.full = full;
      }
    } else {
      state.sessions.push({
        id: 'w' + now, ts: now, dayKey: TODAY_KEY, routineId: wActive.routineId, name: wActive.name,
        exercises: exercises, sets: totalSets, reps: totalReps, volume: Math.round(totalVol),
        minutes: (wActive.manualSeconds != null ? Math.max(1, Math.round((Number(wActive.manualSeconds) || 0) / 60)) : Math.max(1, Math.round((now - wActive.start) / 60000))), full: full
      });
    }
    saveJSON(KEY_SESSIONS, state.sessions);
    // Sport guadagna minuti (sessione.minutes), non talismani.
    exercises.forEach(function (ex) { queueAiMap('muscle', ex.name); });
    closeWSession();
    renderWorkouts();
    try { if (window.GainGarden && window.GainGarden.refresh) window.GainGarden.refresh(); } catch (e) { /* ignore */ }
  }

  function skipWorkout(r) {
    var now = Date.now();
    state.skippedWorkouts.push({ id: 'wsk' + now, ts: now, dayKey: TODAY_KEY, routineId: r.id, name: r.name });
    saveJSON(KEY_SKIPPED_WORKOUTS, state.skippedWorkouts);
    renderSportWeek();
    renderWorkouts();
  }

  /* ---------------- Zen: routines and sessions ---------------- */

  function renderZen() {
    renderZenWeek();
    renderZenScore();
    renderZenDaySessions();
    renderZenCharts();
    renderZenList();
    renderZenFitCard();
  }

  function renderZenCharts() {
    var tot = chakraTotals();
    var arr = CHAKRAS.map(function (c) { return tot[c.key]; });
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    renderDistribution($('#chakraChart'), CHAKRAS, arr, { empty: 'Fai yoga per equilibrare i chakra' });
    var totalSec = 0;
    state.zenSessions.forEach(function (s) { totalSec += sessionSec(s); });
    var nS = state.zenSessions.length;
    $('#chakraSub').textContent = nS ? nS + ' sessione' + (nS === 1 ? '' : 'i') + ' confermat' + (nS === 1 ? 'a' : 'e') : 'Nessuna sessione yoga confermata';
    $('#zenTimeTotal').textContent = fmtTotalSec(totalSec);
    $('#zenTimeSub').textContent = nS + ' sessione' + (nS === 1 ? '' : 'i') + ' confermat' + (nS === 1 ? 'a' : 'e');
    var sorted = state.zenSessions.slice().sort(function (a, b) { return a.ts - b.ts; });
    var cum = 0;
    var series = sorted.map(function (s) { cum += sessionSec(s) / 60; return { label: shortDate(s.ts), v: cum }; });
    drawStock($('#zenChart'), series, { id: 'zen', c1: '#c084fc', c2: '#ffffff', empty: 'Termina una sessione yoga per iniziare la linea', fmt: function (v) { return Math.round(v) + ' min'; } });
  }

  function renderZenList() {
    var box = $('#zenList');
    if (!box) return;
    if (!state.zen.length) {
             box.innerHTML = '<div class="empty">Nessuna routine yoga.<br>Tocca “Nuova routine yoga” per crearne una.</div>';
      return;
    }
    var act = activeRoutineOf('zen');
    box.innerHTML = state.zen.map(function (r) {
      var rows = (r.asanas || []).map(function (a) {
        return '<div class="ex-row"><span>' + esc(a.name) + '</span><b>' + esc(asanaSec(a)) + ' s</b></div>';
      }).join('');
      var n = (r.asanas || []).length, secs = 0;
      (r.asanas || []).forEach(function (a) { secs += asanaSec(a); });
      var isActive = !!act && act.id === r.id;
      var cls = 'routine zen' + (isActive ? ' active-routine' : '') + (act && !isActive ? ' dimmed' : '');
      var name = esc(r.name) + (routineDoneOn('zen', r.id, TODAY_KEY).length ? '<span class="routine-done-badge">✅ Fatta oggi</span>' : '');
      return '<div class="' + cls + '" data-id="' + esc(r.id) + '">' +
        '<div class="routine-head"><div class="routine-info"><div class="routine-name">' + name + '</div>' +
        '<div class="routine-count">' + n + ' asana' + (n === 1 ? '' : 's') + ' · ' + fmtTotalSec(secs) + ' · 🗓️ ' + esc(routineDaysLabel(r)) + '</div></div>' +
        '<div class="routine-actions"><button class="routine-edit" aria-label="Modifica routine" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button><button class="routine-go' + (isActive ? ' on' : '') + '">' + (isActive ? '✓ Attiva' : 'Attiva') + '</button><button class="routine-skip">Salta</button><button class="routine-del">Delete</button></div></div>' +
        '<div class="ex-list">' + rows + '</div></div>';
    }).join('');
  }

  /* Yoga routine editor */

  var zenScreen = $('#zenScreen');
  var zenDraft = [];
  var zenEditId = null;
  var zenEditAsanaId = null;

  function renderZenDraft() {
    var box = $('#zAsanas');
    if (!box) return;
    if (!zenDraft.length) {
             box.innerHTML = '<div class="empty">Nessuna asana.<br>Aggiungine una sopra.</div>';
      return;
    }
    box.innerHTML = zenDraft.map(function (a) {
      return '<div class="ex-item" data-id="' + esc(a.id) + '">' +
        '<div class="ex-main"><div class="ex-title">' + esc(a.name) + '</div>' +
        '<div class="chip-row inline">' + chipsHtml('chakra', a.name) + '</div>' +
        '<div class="ex-meta">' + esc(asanaSec(a)) + ' s</div></div>' +
        '<div class="ex-actions"><button class="ex-edit" aria-label="Modifica asana" title="Modifica"><svg class="ic"><use href="#i-edit"/></svg></button>' +
        '<button class="ex-remove" aria-label="Remove"><svg class="ic"><use href="#i-close"/></svg></button></div></div>';
    }).join('');
  }

  function resetAsanaForm() {
    zenEditAsanaId = null;
    $('#asanaName').value = '';
    $('#asanaSec').value = '30';
    $('#asanaFocus').textContent = 'Auto';
    if ($('#asanaChips')) $('#asanaChips').innerHTML = '';
    $('#asanaErr').hidden = true;
    $('#asanaAdd').textContent = '+ Aggiungi asana';
  }

  function openZen(r) {
    zenEditId = r && r.id ? r.id : null;
    zenDraft = r ? (r.asanas || []).map(function (a) { return JSON.parse(JSON.stringify(normAsana(a))); }) : [];
    $('#zenTitle').textContent = r ? 'Modifica routine yoga' : 'Nuova routine yoga';
    $('#zenSave').textContent = r ? 'Salva modifiche' : 'Salva routine yoga';
    $('#zName').value = r ? r.name : '';
    setZenDays(r ? r.days : []);
    $('#zenErr').hidden = true;
    resetAsanaForm();
    renderZenDraft();
    zenScreen.classList.add('on');
    zenScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { $('#zName').focus(); }, 260);
  }

  function closeZen() {
    zenEditId = null;
    zenEditAsanaId = null;
    zenScreen.classList.remove('on');
    zenScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function addAsana() {
    var errEl = $('#asanaErr');
    errEl.hidden = true;
    var name = $('#asanaName').value.trim();
         if (!name) { errEl.textContent = 'Scrivi il nome dell\'asana.'; errEl.hidden = false; return; }
    var sec = num($('#asanaSec').value);
         if (!(sec >= 5 && sec <= 7200)) { errEl.textContent = 'La durata deve essere tra 5 e 7200 secondi.'; errEl.hidden = false; return; }
    sec = Math.round(sec);
    var aObj = { id: zenEditAsanaId || ('a' + Date.now() + Math.floor(Math.random() * 1000)), name: shorten(name, 60), sec: sec };
    if (zenEditAsanaId) {
      var idx = zenDraft.findIndex(function (x) { return x.id === zenEditAsanaId; });
      if (idx !== -1) zenDraft[idx] = aObj; else zenDraft.push(aObj);
    } else {
      zenDraft.push(aObj);
    }
    resetAsanaForm();
    $('#asanaName').focus();
    renderZenDraft();
  }

  function saveZen() {
    var errEl = $('#zenErr');
    errEl.hidden = true;
    var name = $('#zName').value.trim();
         if (!name) { errEl.textContent = 'Scrivi un nome per la routine.'; errEl.hidden = false; return; }
    if (!zenDraft.length) { errEl.textContent = 'Aggiungi almeno un asana.'; errEl.hidden = false; return; }
    var days = zenDaysSelected();
    if (zenEditId) {
      var idx = state.zen.findIndex(function (x) { return x.id === zenEditId; });
      var updated = { id: zenEditId, name: shorten(name, 40), days: days, asanas: zenDraft.slice() };
      if (idx !== -1) state.zen[idx] = updated; else state.zen.push(updated);
    } else {
      state.zen.push({ id: 'z' + Date.now() + Math.floor(Math.random() * 1000), name: shorten(name, 40), days: days, asanas: zenDraft.slice() });
    }
    zenDraft.forEach(function (a) { queueAiMap('chakra', a.name); });
    saveJSON(KEY_ZEN, state.zen);
    syncLinkedHabitDays('zen');
    closeZen();
    renderZen();
    renderHabits();
  }

  /* Yoga session */

  var zSessionScreen = $('#zSession');
  var zActive = loadJSON(KEY_ZSESSION_ACTIVE, null);
  if (!zActive || typeof zActive !== 'object' || !Array.isArray(zActive.asanas) || zActive.editId) zActive = null;
  var zClockInt = null;
  function saveZActive() {
    if (zActive) saveJSON(KEY_ZSESSION_ACTIVE, zActive);
    else { try { localStorage.removeItem(KEY_ZSESSION_ACTIVE); } catch (e) { /* blocked */ } }
  }

  function startZen(r) {
    if (zActive) {
      $('#zSessName').textContent = zActive.name || 'Yoga';
      $('#zSessErr').hidden = true;
      renderZSession();
      zSessionScreen.classList.add('on');
      zSessionScreen.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (zClockInt) clearInterval(zClockInt);
      updateZClock();
      if (zActive.manualSeconds == null) zClockInt = setInterval(updateZClock, 1000);
      startRoutineClockTick();
      return;
    }
    zActive = {
      routineId: r.id, name: r.name, ts: Date.now(), start: Date.now(), manualSeconds: null,
      asanas: (r.asanas || []).map(function (a) { return { name: a.name, sec: asanaSec(a) || 30, done: false }; })
    };
    saveZActive();
    $('#zSessName').textContent = r.name;
    $('#zSessErr').hidden = true;
    renderZSession();
    zSessionScreen.classList.add('on');
    zSessionScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (zClockInt) clearInterval(zClockInt);
    updateZClock();
    zClockInt = setInterval(updateZClock, 1000);
    startRoutineClockTick();
  }

  function closeZSession() {
    zActive = null;
    saveZActive();
    if (zClockInt) { clearInterval(zClockInt); zClockInt = null; }
    zSessionScreen.classList.remove('on');
    zSessionScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    startRoutineClockTick();
  }

  function renderZSession() {
    if (!zActive) return;
    var box = $('#zSessList');
    box.innerHTML = zActive.asanas.map(function (a, ai) {
      var label = focusLabel('chakra', a.name);
      return '<div class="set-row zen-row' + (a.done ? ' done' : '') + '" data-asana="' + ai + '">' +
        '<span class="set-n">' + (ai + 1) + '</span>' +
        '<div class="zen-main"><div class="zen-name">' + esc(a.name) + '</div>' +
        '<div class="zen-focus">' + esc(label) + '</div></div>' +
        '<span class="zen-sec-box"><input class="z-sec" type="number" inputmode="numeric" min="5" max="7200" step="5" value="' + a.sec + '" aria-label="Durata in secondi"><span>s</span></span>' +
        '<button class="set-check' + (a.done ? ' on' : '') + '" aria-label="Confirm asana"><svg class="ic"><use href="#i-check"/></svg></button>' +
        '</div>';
    }).join('');
    updateZClock();
  }

  function updateZClock() {
    if (!zActive) return;
    var s;
    if (zActive.manualSeconds != null) s = Math.max(0, Number(zActive.manualSeconds) || 0);
    else s = Math.max(0, Math.floor((Date.now() - zActive.start) / 1000));
    var el = $('#zSessTimer');
    if (el) el.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  }

  function finishZen() {
    if (!zActive) return;
    var errEl = $('#zSessErr');
    errEl.hidden = true;
    var done = zActive.asanas.filter(function (a) { return a.done; });
    if (!done.length) {        errEl.textContent = 'Conferma almeno un asana con ✓ prima di terminare.'; errEl.hidden = false; return; }
    var now = Date.now();
    var mins = (zActive.editId && zActive.originalMinutes != null) ? zActive.originalMinutes : (zActive.manualSeconds != null ? Math.max(1, Math.round((Number(zActive.manualSeconds) || 0) / 60)) : Math.max(1, Math.round((now - zActive.start) / 60000)));
    var durSec = mins * 60;
    var full = done.length >= (zActive.asanas || []).length && (zActive.asanas || []).length > 0;
    var asanaList = done.map(function (a) { return { name: a.name, sec: Number(a.sec) || 0 }; });
    if (zActive.editId) {
      var zs = state.zenSessions.find(function (x) { return x.id === zActive.editId; });
      if (zs) {
        zs.routineId = zActive.routineId;
        zs.name = zActive.name;
        zs.ts = zActive.originalTs || zs.ts;
        zs.asanas = asanaList;
        zs.seconds = durSec;
        zs.minutes = mins;
        zs.count = done.length;
        zs.full = full;
      }
    } else {
      state.zenSessions.push({
        id: 'zs' + now, ts: now, dayKey: TODAY_KEY, routineId: zActive.routineId, name: zActive.name,
        asanas: asanaList,
        seconds: durSec, minutes: mins, count: done.length, full: full
      });
    }
    saveJSON(KEY_ZEN_SESSIONS, state.zenSessions);
    // Zen guadagna minuti, non talismani.
    done.forEach(function (a) { queueAiMap('chakra', a.name); });
    closeZSession();
    renderZen();
    try { if (window.GainGarden && window.GainGarden.refresh) window.GainGarden.refresh(); } catch (e) { /* ignore */ }
  }

  function skipZen(r) {
    var now = Date.now();
    state.skippedZen.push({ id: 'zsk' + now, ts: now, dayKey: TODAY_KEY, routineId: r.id, name: r.name });
    saveJSON(KEY_SKIPPED_ZEN, state.skippedZen);
    renderZenWeek();
    renderZen();
  }

  /* ---------------- Sport & Zen: inserimento manuale minuti ---------------- */
  var manualLink = null;
  function openManualSess(link) {
    var r = activeRoutineOf(link);
    if (!r) { toast('Attiva prima una routine.'); return; }
    var modal = $('#manualSessModal');
    if (!modal) return;
    manualLink = link;
    var ex = routineDoneOn(link, r.id, TODAY_KEY)[0];
    var curMin = ex ? Math.max(1, Math.round(link === 'zen' ? sessionSec(ex) / 60 : (Number(ex.minutes) || 0))) : 0;
    $('#msTitle').textContent = link === 'zen' ? '⏱️ Tempo sessione yoga' : '⏱️ Tempo allenamento';
    $('#msSub').textContent = 'Quanti minuti è durata «' + r.name + '» oggi?' + (ex ? ' Puoi correggere la sessione già salvata.' : '');
    $('#msMinutes').value = curMin ? String(curMin) : '';
    $('#msErr').hidden = true;
    modal.classList.add('on');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(function () { var inp = $('#msMinutes'); if (inp) { inp.focus(); if (inp.select) inp.select(); } }, 120);
  }
  function closeManualSess() {
    manualLink = null;
    var modal = $('#manualSessModal');
    if (!modal) return;
    modal.classList.remove('on');
    modal.setAttribute('aria-hidden', 'true');
  }
  function saveManualSess() {
    if (!manualLink) return;
    var errEl = $('#msErr');
    errEl.hidden = true;
    var minutes = Math.round(num($('#msMinutes').value));
    if (!minutes || minutes < 1) { errEl.textContent = 'Inserisci un numero di minuti maggiore di zero.'; errEl.hidden = false; return; }
    if (minutes > 600) minutes = 600;
    var link = manualLink;
    var r = activeRoutineOf(link);
    if (!r) { closeManualSess(); return; }
    var now = Date.now();
    var existing = routineDoneOn(link, r.id, TODAY_KEY)[0];
    if (link === 'zen') {
      if (existing) {
        existing.seconds = minutes * 60;
        existing.minutes = minutes;
        existing.manual = true;
      } else {
        var asanas = (r.asanas || []).map(function (a) { return { name: a.name, sec: asanaSec(a) || 30 }; });
        state.zenSessions.push({
          id: 'zs' + now, ts: now, dayKey: TODAY_KEY, routineId: r.id, name: r.name,
          asanas: asanas, seconds: minutes * 60, minutes: minutes, count: asanas.length, full: false, manual: true
        });
      }
      saveJSON(KEY_ZEN_SESSIONS, state.zenSessions);
    } else {
      if (existing) {
        existing.minutes = minutes;
        existing.manual = true;
      } else {
        var exercises = (r.exercises || []).map(function (ex) {
          return { name: ex.name, sets: (ex.sets || []).map(function (s) { return { kg: s.kg || 0, reps: s.reps || 0, sec: s.sec || 0 }; }) };
        });
        var totalSets = 0, totalReps = 0, totalVol = 0;
        exercises.forEach(function (ex) {
          (ex.sets || []).forEach(function (st) {
            totalSets++;
            var rr = Number(st.reps) || 0;
            if (!rr && (Number(st.sec) || 0) > 0) rr = Math.round((Number(st.sec) || 0) / 3);
            totalReps += rr;
            totalVol += (Number(st.kg) || 0) * (Number(st.reps) || 0);
          });
        });
        state.sessions.push({
          id: 'w' + now, ts: now, dayKey: TODAY_KEY, routineId: r.id, name: r.name,
          exercises: exercises, sets: totalSets, reps: totalReps, volume: Math.round(totalVol),
          minutes: minutes, full: false, manual: true
        });
      }
      saveJSON(KEY_SESSIONS, state.sessions);
    }
    closeManualSess();
    renderAll();
    if (link === 'sport') renderWorkouts(); else renderZen();
    toast('✅ Sessione salvata: ' + minutes + ' min');
  }

  /* ---------------- Sport & Zen: events ---------------- */

  function bindSportZen() {
    ['#sportDaySessions', '#zenDaySessions', '#sportFitCard', '#zenFitCard'].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      el.addEventListener('click', function (ev) {
        var startBtn = ev.target.closest ? ev.target.closest('[data-start-active]') : null;
        if (startBtn) {
          var lk = startBtn.getAttribute('data-start-active') === 'zen' ? 'zen' : 'sport';
          var ar = activeRoutineOf(lk);
          if (!ar) { toast('Attiva prima una routine.'); return; }
          if (lk === 'sport') startWorkout(ar); else startZen(ar);
          return;
        }
        var editBtn2 = ev.target.closest ? ev.target.closest('[data-edit-linked]') : null;
        if (editBtn2) {
          var lk2 = editBtn2.getAttribute('data-edit-linked') === 'zen' ? 'zen' : 'sport';
          var lh2 = linkedHabit(lk2);
          if (lh2) openHabit(lh2);
          return;
        }
      });
    });
    ['#tabWorkout', '#tabZen'].forEach(function (sel) {
      var page = $(sel);
      if (!page) return;
      page.addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('button') : null;
        if (b && handleFzcButton(b)) return;
      });
    });
    $('#newRoutine').addEventListener('click', function () { openRoutine(); });
    $('#routineClose').addEventListener('click', closeRoutine);
    $('#exAdd').addEventListener('click', addExercise);
    $('#routineSave').addEventListener('click', saveRoutine);

    $('#exSets').addEventListener('input', function () { buildSetRows(num($('#exSets').value) || 1); });
    $('#exName').addEventListener('input', function () {
      var v = $('#exName').value.trim();
      $('#exFocus').textContent = v ? focusLabel('muscle', v) : 'Auto';
      updateChips('muscle');
    });

    function renderSportCatalog() {
      var box = $('#sportCatalog');
      if (!box) return;
      box.innerHTML = SPORT_CATALOG.map(function (c) {
        return '<button type="button" class="cat-item" data-name="' + esc(c.name) + '">' +
          '<span class="cat-img">' + c.img + '</span>' +
          '<span class="cat-name">' + esc(c.name) + '</span>' +
          '<span class="cat-chips">' + chipsHtml('muscle', c.name) + '</span>' +
          '</button>';
      }).join('');
    }
    renderSportCatalog();

    $('#sportCatalog').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.cat-item');
      if (!btn) return;
      var name = btn.getAttribute('data-name');
      $('#exName').value = name;
      $('#exFocus').textContent = focusLabel('muscle', name);
      updateChips('muscle');
      $('#exSets').focus();
    });

    $('#rExercises').addEventListener('click', function (ev) {
      var item = ev.target.closest('.ex-item');
      if (!item) return;
      var id = item.getAttribute('data-id');
      if (ev.target.closest('.ex-edit')) {
        var ex = routineDraft.find(function (x) { return x.id === id; });
        if (!ex) return;
        routineEditExId = id;
        $('#exName').value = ex.name;
        $('#exRest').value = String(ex.rest || 0);
        $('#exNote').value = ex.note || '';
        $('#exErr').hidden = true;
        $('#exFocus').textContent = focusLabel('muscle', ex.name);
        updateChips('muscle');
        fillSetRows(ex.sets);
        $('#exAdd').textContent = 'Aggiorna esercizio';
        $('#exName').focus();
        return;
      }
      if (!ev.target.closest('.ex-remove')) return;
      routineDraft = routineDraft.filter(function (ex) { return ex.id !== id; });
      if (routineEditExId === id) resetExForm();
      renderRoutineDraft();
    });

    $('#routineList').addEventListener('click', function (ev) {
      var card = ev.target.closest('.routine');
      if (!card) return;
      var id = card.getAttribute('data-id');
      var r = state.workouts.find(function (x) { return x.id === id; });
      if (!r) return;
      if (ev.target.closest('.routine-edit')) { openRoutine(r); return; }
      if (ev.target.closest('.routine-go')) { activateRoutine('sport', r); return; }
      if (ev.target.closest('.routine-skip')) { skipWorkout(r); return; }
      if (!ev.target.closest('.routine-del')) return;
      if (!window.confirm('Delete routine "' + r.name + '"? This cannot be undone.')) return;
      state.workouts = state.workouts.filter(function (x) { return x.id !== id; });
      saveJSON(KEY_WORKOUTS, state.workouts);
      if (activeRoutineId('sport') === id) setActiveRoutine('sport', '');
      syncLinkedHabitDays('sport');
      renderWorkouts();
      renderHabits();
    });

    $('#wSessClose').addEventListener('click', hideWSession);
    var wManualBtn = $('#wSessManual');
    if (wManualBtn) wManualBtn.addEventListener('click', function () {
      if (!wActive) return;
      var curMin = (wActive.manualSeconds != null) ? Math.max(1, Math.round(Number(wActive.manualSeconds) / 60)) : Math.max(0, Math.floor((Date.now() - wActive.start) / 60000));
      var val = window.prompt('Minuti totali della sessione (manuale):', String(curMin));
      if (val === null) return;
      var n = Math.round(Number(String(val).trim().replace(',', '.')));
      if (!isFinite(n) || n < 1) { toast('Valore non valido.'); return; }
      wActive.manualSeconds = n * 60;
      if (wClockInt) { clearInterval(wClockInt); wClockInt = null; }
      updateWClock();
      saveWActive();
      updateRoutineHeroClocks();
      toast('Durata impostata: ' + n + ' min');
    });
    $('#wSessFinish').addEventListener('click', finishWorkout);

    $('#wSessList').addEventListener('input', function (ev) {
      if (!wActive) return;
      var row = ev.target.closest('.set-row');
      if (!row) return;
      var ex = wActive.exercises[Number(row.getAttribute('data-ex'))];
      var st = ex && ex.sets[Number(row.getAttribute('data-set'))];
      if (!st) return;
      if (ev.target.classList.contains('s-kg')) st.kg = Math.max(0, num(ev.target.value) || 0);
      else if (ev.target.classList.contains('s-reps')) st.reps = Math.max(0, Math.round(num(ev.target.value)) || 0);
      else if (ev.target.classList.contains('s-sec')) st.sec = parseSec(ev.target.value);
    });

    $('#wSessList').addEventListener('click', function (ev) {
      if (!wActive) return;
      var row = ev.target.closest('.set-row');
      if (row) {
        var ei = Number(row.getAttribute('data-ex'));
        var si = Number(row.getAttribute('data-set'));
        var ex = wActive.exercises[ei];
        if (!ex) return;
        if (ev.target.closest('.set-check')) {
          ex.sets[si].done = !ex.sets[si].done;
          renderWSession();
        }
        return;
      }
      var allBtn = ev.target.closest('.ex-all');
      if (allBtn) {
        var card = allBtn.closest('.sess-ex');
        var ei2 = Number(card.getAttribute('data-ex'));
        var ex2 = wActive.exercises[ei2];
        if (!ex2) return;
        var allOn = ex2.sets.every(function (s) { return s.done; });
        ex2.sets.forEach(function (s) { s.done = !allOn; });
        renderWSession();
        return;
      }
      var addBtn = ev.target.closest('.add-set');
      if (addBtn) {
        var card2 = addBtn.closest('.sess-ex');
        var ex3 = wActive.exercises[Number(card2.getAttribute('data-ex'))];
        if (!ex3) return;
        var last = ex3.sets[ex3.sets.length - 1];
        ex3.sets.push({ kg: last ? last.kg : 0, reps: last ? last.reps : 0, sec: last ? last.sec : 0, done: false });
        renderWSession();
      }
    });

    /* Zen */
    $('#newZen').addEventListener('click', function () { openZen(); });
    $('#zenClose').addEventListener('click', closeZen);
    $('#asanaAdd').addEventListener('click', addAsana);
    $('#zenSave').addEventListener('click', saveZen);
    $('#asanaName').addEventListener('input', function () {
      var v = $('#asanaName').value.trim();
      $('#asanaFocus').textContent = v ? focusLabel('chakra', v) : 'Auto';
      updateChips('chakra');
    });

    function renderZenCatalog() {
      var box = $('#zenCatalog');
      if (!box) return;
      box.innerHTML = ZEN_CATALOG.map(function (c) {
        return '<button type="button" class="cat-item zen" data-name="' + esc(c.name) + '" data-sec="' + esc(c.sec || 30) + '">' +
          '<span class="cat-img">' + c.img + '</span>' +
          '<span class="cat-name">' + esc(c.name) + '</span>' +
          '<span class="cat-chips">' + chipsHtml('chakra', c.name) + '</span>' +
          '</button>';
      }).join('');
    }
    renderZenCatalog();

    $('#zenCatalog').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.cat-item');
      if (!btn) return;
      var name = btn.getAttribute('data-name');
      $('#asanaName').value = name;
      $('#asanaSec').value = btn.getAttribute('data-sec') || '30';
      $('#asanaFocus').textContent = focusLabel('chakra', name);
      updateChips('chakra');
      $('#asanaSec').focus();
    });

    $('#zAsanas').addEventListener('click', function (ev) {
      var item = ev.target.closest('.ex-item');
      if (!item) return;
      var id = item.getAttribute('data-id');
      if (ev.target.closest('.ex-edit')) {
        var a = zenDraft.find(function (x) { return x.id === id; });
        if (!a) return;
        zenEditAsanaId = id;
        $('#asanaName').value = a.name;
        $('#asanaSec').value = String(asanaSec(a));
        $('#asanaErr').hidden = true;
        $('#asanaFocus').textContent = focusLabel('chakra', a.name);
        updateChips('chakra');
        $('#asanaAdd').textContent = 'Aggiorna asana';
        $('#asanaName').focus();
        return;
      }
      if (!ev.target.closest('.ex-remove')) return;
      zenDraft = zenDraft.filter(function (a) { return a.id !== id; });
      if (zenEditAsanaId === id) resetAsanaForm();
      renderZenDraft();
    });

    $('#zenList').addEventListener('click', function (ev) {
      var card = ev.target.closest('.routine');
      if (!card) return;
      var id = card.getAttribute('data-id');
      var r = state.zen.find(function (x) { return x.id === id; });
      if (!r) return;
      if (ev.target.closest('.routine-edit')) { openZen(r); return; }
      if (ev.target.closest('.routine-go')) { activateRoutine('zen', r); return; }
      if (ev.target.closest('.routine-skip')) { skipZen(r); return; }
      if (!ev.target.closest('.routine-del')) return;
      if (!window.confirm('Delete yoga routine "' + r.name + '"? This cannot be undone.')) return;
      state.zen = state.zen.filter(function (x) { return x.id !== id; });
      saveJSON(KEY_ZEN, state.zen);
      if (activeRoutineId('zen') === id) setActiveRoutine('zen', '');
      syncLinkedHabitDays('zen');
      renderZen();
      renderHabits();
    });

    $('#zSessClose').addEventListener('click', closeZSession);
    $('#zSessFinish').addEventListener('click', finishZen);
    var zManualBtn = $('#zSessManual');
    if (zManualBtn) zManualBtn.addEventListener('click', function () {
      if (!zActive) return;
      var curMin = (zActive.manualSeconds != null) ? Math.max(1, Math.round(Number(zActive.manualSeconds) / 60)) : Math.max(0, Math.floor((Date.now() - zActive.start) / 60000));
      var val = window.prompt('Minuti totali della sessione yoga (manuale):', String(curMin));
      if (val === null) return;
      var n = Math.round(Number(String(val).trim().replace(',', '.')));
      if (!isFinite(n) || n < 1) { toast('Valore non valido.'); return; }
      zActive.manualSeconds = n * 60;
      if (zClockInt) { clearInterval(zClockInt); zClockInt = null; }
      updateZClock();
      saveZActive();
      updateRoutineHeroClocks();
      toast('Durata impostata: ' + n + ' min');
    });

    $('#zSessList').addEventListener('input', function (ev) {
      if (!zActive) return;
      var row = ev.target.closest('.set-row');
      if (!row) return;
      var a = zActive.asanas[Number(row.getAttribute('data-asana'))];
      if (!a) return;
      if (ev.target.classList.contains('z-sec')) {
        a.sec = Math.max(5, Math.round(num(ev.target.value)) || 5);
        updateZClock();
      }
    });

    $('#zSessList').addEventListener('click', function (ev) {
      if (!zActive) return;
      var row = ev.target.closest('.set-row');
      if (!row) return;
      if (!ev.target.closest('.set-check')) return;
      var a = zActive.asanas[Number(row.getAttribute('data-asana'))];
      if (!a) return;
      a.done = !a.done;
      renderZSession();
    });
  }

  /* ---------------- Punteggi di sezione ---------------- */

  function scoreTier(score) {
    if (score === null || score === undefined || !isFinite(Number(score))) return { key: 'empty', label: 'Nessun dato', color: '#7a8490' };
    var s = Number(score);
    if (s >= 85) return { key: 'top', label: 'Ottimo', color: '#3fe08a' };
    if (s >= 70) return { key: 'good', label: 'Buono', color: '#5fe0d0' };
    if (s >= 55) return { key: 'mid', label: 'Sufficiente', color: '#fbbf24' };
    if (s >= 40) return { key: 'low', label: 'Insufficiente', color: '#ff9f43' };
    return { key: 'bad', label: 'Da migliorare', color: '#ff5d7a' };
  }
  function clampScore(v) { v = Number(v); if (!isFinite(v)) return 0; return Math.max(0, Math.min(100, Math.round(v))); }
  function scoreCardHtml(kind, d) {
    d = d || {};
    var has = d.score !== null && d.score !== undefined && isFinite(Number(d.score));
    var score = has ? clampScore(d.score) : 0;
    var tier = scoreTier(has ? score : null);
    var segs = ['#ff5d7a', '#ff9f43', '#fbbf24', '#3fe08a'];
    var activeSeg = has ? Math.min(3, Math.floor(score / 25)) : -1;
    var bar = '<div class="score-bar">';
    segs.forEach(function (c, i) { bar += '<span class="score-seg' + (i === activeSeg ? ' on' : '') + '" style="background:' + c + '"></span>'; });
    if (has) bar += '<span class="score-knob" style="left:' + Math.max(3, Math.min(97, score)) + '%"></span>';
    bar += '</div>';
    return '<div class="score-card' + (has ? '' : ' empty') + '" data-score="' + kind + '" style="--sc:' + tier.color + '">' +
      '<div class="score-top"><div class="score-main">' +
        '<div class="score-kicker">' + esc(d.kicker || '') + '</div>' +
        '<div class="score-num">' + (has ? score : '—') + (has ? '<small>/100</small>' : '') + '</div>' +
        '<div class="score-label"><span class="score-dot"></span>' + tier.label + '</div>' +
      '</div><div class="score-ico" aria-hidden="true">' + (d.icon || '') + '</div></div>' +
      bar +
      '<div class="score-analysis">' + esc(d.analysis || '') + '</div></div>';
  }
  function selDayWord() { return state.selected === TODAY_KEY ? 'oggi' : dayLabel(state.selected); }

  function renderSportScore() {
    var box = $('#sportScore'); if (!box) return;
    var h = linkedHabitFor('sport');
    var schedDays = effectiveHabitDays(h);
    var planMin = 45;
    var daysPerWeek = Math.max(1, schedDays.length || 3);
    var sessions = state.sessions || [];
    var score = null, analysis = '';
    if (!sessions.length) {
      analysis = 'Registra o convalida un allenamento per vedere il punteggio.';
    } else {
      var totalMin = 0;
      var first = Infinity, last = -Infinity;
      sessions.forEach(function (s) {
        totalMin += Number(s.minutes) || 0;
        var ts = Number(s.ts) || 0;
        if (ts < first) first = ts;
        if (ts > last) last = ts;
      });
      if (!isFinite(first)) first = TODAY.getTime();
      if (!isFinite(last)) last = TODAY.getTime();
      if (last < TODAY.getTime()) last = TODAY.getTime();
      var possibleDays = 0, doneDays = 0;
      for (var d = new Date(first); d.getTime() <= last; d = addDays(d, 1)) {
        var k = keyOf(d);
        if (schedDays.indexOf(isoDow(k)) === -1) continue;
        possibleDays++;
        if (habitDone(h, k)) doneDays++;
      }
      var goalTotal = planMin * Math.max(1, possibleDays);
      var ratio = goalTotal > 0 ? totalMin / goalTotal : 0;
      var consist = possibleDays > 0 ? Math.min(1, doneDays / possibleDays) : 0;
      score = clampScore(Math.min(1, ratio) * 70 + consist * 30);
      if (score >= 85) analysis = 'Allenamento eccellente: ' + Math.round(totalMin) + ' min in ' + sessions.length + ' sessioni.';
      else if (score >= 70) analysis = 'Buon lavoro: ' + Math.round(totalMin) + ' min totali su ' + sessions.length + ' sessioni.';
      else if (score >= 55) analysis = 'Sei sulla strada giusta: ' + Math.round(totalMin) + ' min e ' + doneDays + '/' + possibleDays + ' giorni completati.';
      else if (score >= 40) analysis = 'Allenamento discontinuo: prova a fare almeno ' + daysPerWeek + ' sessioni a settimana.';
      else analysis = 'Poco movimento: inizia con una sessione da ' + planMin + ' minuti.';
    }
    box.innerHTML = scoreCardHtml('sport', { kicker: 'Sport', icon: '💪', score: score, analysis: analysis });
    renderTalismans();
  }
  function renderZenScore() {
    var box = $('#zenScore'); if (!box) return;
    var h = linkedHabitFor('zen');
    var schedDays = effectiveHabitDays(h);
    var planMin = 20;
    var sessions = state.zenSessions || [];
    var score = null, analysis = '';
    if (!sessions.length) {
      analysis = 'Conferma una sessione yoga per vedere il punteggio.';
    } else {
      var totalMin = 0;
      var first = Infinity, last = -Infinity;
      sessions.forEach(function (s) {
        totalMin += sessionSec(s) / 60;
        var ts = Number(s.ts) || 0;
        if (ts < first) first = ts;
        if (ts > last) last = ts;
      });
      if (!isFinite(first)) first = TODAY.getTime();
      if (!isFinite(last)) last = TODAY.getTime();
      if (last < TODAY.getTime()) last = TODAY.getTime();
      var possibleDays = 0, doneDays = 0;
      for (var d = new Date(first); d.getTime() <= last; d = addDays(d, 1)) {
        var k = keyOf(d);
        if (schedDays.indexOf(isoDow(k)) === -1) continue;
        possibleDays++;
        if (habitDone(h, k)) doneDays++;
      }
      var goalTotal = planMin * Math.max(1, possibleDays);
      var ratio = goalTotal > 0 ? totalMin / goalTotal : 0;
      var consist = possibleDays > 0 ? Math.min(1, doneDays / possibleDays) : 0;
      score = clampScore(Math.min(1, ratio) * 70 + consist * 30);
      if (score >= 85) analysis = 'Pratica eccellente: ' + Math.round(totalMin) + ' min in ' + sessions.length + ' sessioni.';
      else if (score >= 70) analysis = 'Buona pratica: ' + Math.round(totalMin) + ' min totali su ' + sessions.length + ' sessioni.';
      else if (score >= 55) analysis = 'Pratica sulla strada giusta: ' + Math.round(totalMin) + ' min e ' + doneDays + '/' + possibleDays + ' giorni completati.';
      else if (score >= 40) analysis = 'Pratica discontinua: prova a fare almeno ' + Math.max(1, schedDays.length || 3) + ' sessioni a settimana.';
      else analysis = 'Poco yoga: inizia con ' + planMin + ' minuti di pratica.';
    }
    box.innerHTML = scoreCardHtml('zen', { kicker: 'Zen', icon: '🧘', score: score, analysis: analysis });
    renderTalismans();
  }
  function renderFoodScore() {
    var box = $('#foodScore'); if (!box) return;
    var plan = computePlan(state.profile);
    var days = Object.keys(state.meals || {});
    var nDays = days.length;
    var totalKcal = 0, totalProtein = 0;
    days.forEach(function (k) {
      var t = dayTotals(k);
      totalKcal += t.kcal;
      totalProtein += t.protein;
    });
    var score = null, analysis = '';
    if (!nDays || !totalKcal) {
      analysis = 'Registra un pasto per vedere il punteggio.';
    } else if (!plan.target) {
      analysis = 'Imposta i tuoi dati per calcolare il target giornaliero.';
    } else {
      var avgKcal = totalKcal / nDays;
      var avgProtein = totalProtein / nDays;
      var calAdh = Math.max(0, 100 - Math.abs(avgKcal - plan.target) / plan.target * 130);
      var protAdh = plan.protein > 0 ? Math.min(100, avgProtein / plan.protein * 100) : 100;
      score = clampScore(calAdh * 0.65 + protAdh * 0.35);
      var diff = Math.round(avgKcal - plan.target);
      var pMiss = Math.max(0, plan.protein - avgProtein);
      if (score >= 85) analysis = 'Media in target: ' + Math.round(avgKcal) + ' kcal/giorno su ' + nDays + ' giorni.';
      else if (score >= 70) analysis = diff < 0 ? 'Quasi in target: mancano ' + Math.abs(diff) + ' kcal e ' + Math.round(pMiss) + ' g di proteine al giorno.' : 'Sei ' + diff + ' kcal sopra il target: attenzione alle porzioni.';
      else if (score >= 55) analysis = diff < 0 ? 'Media sotto il target di ' + Math.abs(diff) + ' kcal: aggiungi uno spuntino proteico.' : 'Media sopra il target di ' + diff + ' kcal: riduci grassi e zuccheri.';
      else if (score >= 40) analysis = 'Aderenza parziale al piano su ' + nDays + ' giorni: prova a distribuire meglio i pasti.';
      else analysis = 'Molto lontano dal target di ' + plan.target + ' kcal: riparti da un pasto equilibrato.';
    }
    var foodKw = 0;
    if (score !== null && isFinite(Number(score))) {
      var sc = Number(score);
      if (sc >= 95) foodKw = 3.0;
      else if (sc >= 85) foodKw = 2.7;
      else if (sc >= 70) foodKw = 2.2;
      else if (sc >= 55) foodKw = 1.5;
      else if (sc >= 40) foodKw = 1.1;
      else foodKw = 0;
    }
    if (analysis) analysis += ' · Guadagno: ⚡ ' + foodKw.toFixed(1).replace('.', ',') + ' kW';
    box.innerHTML = scoreCardHtml('food', { kicker: 'Cibo', icon: '🍎', score: score, analysis: analysis });
    renderTalismans();
  }

  var FOOD_MACRO_AXES = [
    { key: 'p', label: 'Proteine', color: '#ff6b9d' },
    { key: 'f', label: 'Grassi', color: '#fbbf24' },
    { key: 'c', label: 'Carboidrati', color: '#60a5fa' }
  ];

  function renderFoodCharts() {
    var macroBox = $('#foodMacroChart');
    var t = dayTotals(state.selected);
    var pKcal = (Number(t.protein) || 0) * 4;
    var fKcal = (Number(t.fats) || 0) * 9;
    var cKcal = (Number(t.carbs) || 0) * 4;
    renderDistribution(macroBox, FOOD_MACRO_AXES, [pKcal, fKcal, cKcal], { empty: 'Registra un pasto per vedere i macro' });
    var macroSub = $('#foodMacroSub');
    var total = pKcal + fKcal + cKcal;
    if (macroSub) {
      if (!total) macroSub.textContent = 'Nessun pasto registrato';
      else macroSub.textContent = t.kcal + ' kcal · ' + Math.round(pKcal / total * 100) + '% P · ' + Math.round(fKcal / total * 100) + '% G · ' + Math.round(cKcal / total * 100) + '% C';
    }
    var days = Object.keys(state.meals || {}).sort();
    var series = days.map(function (k) {
      var dd = dayTotals(k);
      var d = new Date(k + 'T12:00:00');
      return { label: d.getDate() + ' ' + MONTHS[d.getMonth()], v: dd.kcal };
    });
    drawStock($('#foodCalChart'), series, { id: 'food', c1: '#ff9a5c', c2: '#ffffff', empty: 'Registra pasti per vedere l\'andamento', fmt: function (v) { return Math.round(v) + ' kcal'; } });
    var calTotal = $('#foodCalTotal');
    if (calTotal) calTotal.textContent = days.length ? (Math.round(series.reduce(function (a, b) { return a + b.v; }, 0) / days.length) + ' kcal/giorno') : '0 kcal';
    var calSub = $('#foodCalSub');
    if (calSub) calSub.textContent = days.length + ' giorno' + (days.length === 1 ? '' : 'i') + ' registrati';
  }
  function habitScoreData() {
    var goods = (state.habits || []).filter(function (h) { return h.kind !== 'bad' && !h.link; });
    if (!goods.length) return { score: null, analysis: 'Aggiungi un good habit per vedere il punteggio.' };
    var firstKey = null;
    goods.forEach(function (h) {
      Object.keys(h.done || {}).forEach(function (k) { if (!firstKey || k < firstKey) firstKey = k; });
    });
    if (!firstKey) firstKey = keyOf(addDays(TODAY, -29));
    var possible = 0, done = 0;
    for (var d = new Date(firstKey + 'T12:00:00'); d.getTime() <= TODAY.getTime(); d = addDays(d, 1)) {
      var k = keyOf(d);
      goods.forEach(function (h) {
        if ((effectiveHabitDays(h) || []).indexOf(isoDow(k)) === -1) return;
        possible++;
        if (habitDone(h, k)) done++;
      });
    }
    if (!possible) return { score: null, analysis: 'Spunta i good habit per vedere il punteggio.' };
    var score = clampScore(done / possible * 100);
    var analysis;
    if (score >= 100) analysis = 'Perfetto: tutti i good habit completati nel tempo.';
    else if (score >= 50) analysis = 'Hai completato ' + done + ' di ' + possible + ' buone abitudini: continua così.';
    else if (score > 0) analysis = 'Buon inizio: ' + done + ' di ' + possible + ' buone abitudini. Completa gli altri.';
    else analysis = 'Nessuna buona abitudine completata: spunta il primo cerchietto.';
    return { score: score, analysis: analysis };
  }
  function renderHabitScore() {
    var box = $('#habitScore'); if (!box) return;
    var d = habitScoreData();
    box.innerHTML = scoreCardHtml('habit', { kicker: 'Habit', icon: '🌟', score: d.score, analysis: d.analysis });
  }

  /* ---------------- Sonno: punteggio e fasi ---------------- */

  function sleepNightFor(key) {
    var all = state.sleep || [];
    function collect(list) {
      if (!list.length) return null;
      var minutes = 0, start = Infinity, end = -Infinity;
      list.forEach(function (s) {
        var mins = Math.max(0, Number(s.minutes) || 0);
        var st = Number(s.start) || 0;
        var en = Number(s.end) || (st ? st + mins * 60000 : 0);
        minutes += mins;
        if (st > 0 && st < start) start = st;
        if (en > end) end = en;
      });
      if (!isFinite(start)) start = Date.now() - minutes * 60000;
      if (!isFinite(end)) end = start + minutes * 60000;
      return { minutes: Math.round(minutes), start: start, end: end, count: list.length };
    }
    var byStart = all.filter(function (s) { return keyOf(new Date(Number(s.start) || Number(s.ts) || Date.now())) === key; });
    if (byStart.length) return collect(byStart);
    var byEnd = all.filter(function (s) {
      var e = Number(s.end) || 0;
      return e > 0 && keyOf(new Date(e)) === key && keyOf(new Date(Number(s.start) || e)) !== key;
    });
    return byEnd.length ? collect(byEnd) : null;
  }

  var SLEEP_PHASE_ORDER = ['deep', 'light', 'rem', 'awake'];
  var SLEEP_PHASE_META = {
    deep: { label: 'Profondo', color: '#8b5cf6' },
    light: { label: 'Leggero', color: '#60a5fa' },
    rem: { label: 'REM', color: '#fbbf24' },
    awake: { label: 'Sveglio', color: '#5eead4' }
  };

  function sleepPhaseModel(minutes) {
    var T = Math.max(30, Math.round(minutes || 0));
    var cycles = Math.max(2, Math.min(6, Math.round(T / 95)));
    var seq = [{ stage: 'awake', w: 2.5 }];
    for (var i = 0; i < cycles; i++) {
      seq.push({ stage: 'light', w: 10 });
      seq.push({ stage: 'deep', w: Math.max(6, 16 - i * 2.6) });
      seq.push({ stage: 'light', w: 16 });
      seq.push({ stage: 'rem', w: 7 + i * 2.4 });
      if (i >= 1 && i < cycles - 1) seq.push({ stage: 'awake', w: 1.6 });
    }
    seq.push({ stage: 'awake', w: 4 });
    var W = 0;
    seq.forEach(function (s) { W += s.w; });
    var totals = { deep: 0, light: 0, rem: 0, awake: 0 };
    seq.forEach(function (s) { var m = T * s.w / W; s.min = m; totals[s.stage] += m; });
    var mins = {}, used = 0;
    SLEEP_PHASE_ORDER.forEach(function (k) { mins[k] = Math.round(totals[k]); used += mins[k]; });
    if (used !== T) {
      var big = SLEEP_PHASE_ORDER.slice().sort(function (a, b) { return totals[b] - totals[a]; })[0];
      mins[big] += T - used;
    }
    var pct = {}, usedP = 0;
    SLEEP_PHASE_ORDER.forEach(function (k) { pct[k] = Math.round(mins[k] / T * 100); usedP += pct[k]; });
    if (usedP !== 100) {
      var bigP = SLEEP_PHASE_ORDER.slice().sort(function (a, b) { return mins[b] - mins[a]; })[0];
      pct[bigP] += 100 - usedP;
    }
    return { minutes: T, mins: mins, pct: pct, seq: seq };
  }

  function sleepScoreFor(night) {
    if (!night) return null;
    var score = night.minutes / 480 * 100;
    if (night.minutes > 540) score -= 5;
    if (night.minutes < 300) score -= 6;
    return clampScore(score);
  }

  function renderSleepScore() {
    var box = $('#sleepScore'); if (!box) return;
    var nights = state.sleep || [];
    var byDay = {};
    nights.forEach(function (s) {
      var k = keyOf(new Date(Number(s.start) || Number(s.ts) || Date.now()));
      if (!byDay[k]) byDay[k] = [];
      byDay[k].push(s);
    });
    var keys = Object.keys(byDay);
    var score = null, analysis = '';
    if (!keys.length) {
      analysis = 'Registra una notte con il timer per vedere il punteggio.';
    } else {
      var mins = keys.map(function (k) { return sleepNightFor(k).minutes; });
      var avg = mins.reduce(function (a, b) { return a + b; }, 0) / mins.length;
      score = clampScore(avg / 480 * 100 - (avg > 540 ? 5 : 0) - (avg < 300 ? 6 : 0));
      if (score >= 85) analysis = 'Sonno eccellente su ' + keys.length + ' notti: media ' + fmtDurShort(avg) + '.';
      else if (score >= 70) analysis = 'Sonno buono su ' + keys.length + ' notti: media ' + fmtDurShort(avg) + '.';
      else if (score >= 55) analysis = 'Sonno discreto su ' + keys.length + ' notti: media ' + fmtDurShort(avg) + ', non abbastanza per un pieno recupero.';
      else if (score >= 40) analysis = 'Sonno corto su ' + keys.length + ' notti: prova a dormire almeno 7 ore.';
      else analysis = 'Sonno molto scarso: servono più ore e un orario più regolare.';
    }
    if (analysis) analysis += ' · Potenza: 🔌 ' + f2it(sleepKwValue()) + ' / 3,00 kW';
    box.innerHTML = scoreCardHtml('sleep', { kicker: 'Sonno', icon: '😴', score: score, analysis: analysis });
    renderTalismans();
  }

  function drawHypnogram(svg, model, night) {
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var left = 58, right = 334, top = 16, rowH = 27;
    var levels = { awake: 0, rem: 1, light: 2, deep: 3 };
    var rows = [
      { k: 'awake', t: 'Sveglio' }, { k: 'rem', t: 'REM' }, { k: 'light', t: 'Leggero' }, { k: 'deep', t: 'Profondo' }
    ];
    rows.forEach(function (r, i) {
      var y = top + i * rowH + rowH / 2;
      svg.appendChild(svgEl('line', { x1: left, y1: y, x2: right, y2: y, stroke: 'rgba(255,255,255,.07)', 'stroke-width': '1', 'stroke-dasharray': '2 4' }));
      var txt = svgEl('text', { x: 0, y: y + 3.5, fill: SLEEP_PHASE_META[r.k].color, 'font-size': '10', 'font-weight': '800' });
      txt.textContent = r.t;
      svg.appendChild(txt);
    });
    function yOf(k) { return top + levels[k] * rowH + rowH / 2; }
    var totalW = 0;
    model.seq.forEach(function (s) { totalW += s.w; });
    var x = left, prev = null;
    model.seq.forEach(function (s) {
      var w = (s.w / totalW) * (right - left);
      var y = yOf(s.stage);
      if (prev && prev !== s.stage) svg.appendChild(svgEl('line', { x1: x, y1: yOf(prev), x2: x, y2: y, stroke: 'rgba(255,255,255,.22)', 'stroke-width': '1.2' }));
      svg.appendChild(svgEl('line', { x1: x, y1: y, x2: x + w, y2: y, stroke: SLEEP_PHASE_META[s.stage].color, 'stroke-width': '2.8', 'stroke-linecap': 'round' }));
      x += w; prev = s.stage;
    });
    var yBase = top + 4 * rowH + 12;
    svg.appendChild(svgEl('line', { x1: left, y1: top + 4 * rowH - 3, x2: right, y2: top + 4 * rowH - 3, stroke: 'rgba(255,255,255,.12)', 'stroke-width': '1' }));
    function axis(x0, txt, anchor) {
      var t = svgEl('text', { x: x0, y: yBase + 6, fill: '#8b93a8', 'font-size': '10', 'font-weight': '700', 'text-anchor': anchor });
      t.textContent = txt;
      svg.appendChild(t);
    }
    axis(left, fmtClock(night.start), 'start');
    axis(right, fmtClock(night.end), 'end');
    axis((left + right) / 2, fmtDurShort(night.minutes), 'middle');
  }

  function renderSleepPhases() {
    var box = $('#sleepPhases'); if (!box) return;
    var sub = $('#sleepPhaseSub');
    var sel = state.selected || TODAY_KEY;
    var night = sleepNightFor(sel);
    if (!night) {
      if (sub) sub.textContent = 'Registra una notte per vedere le fasi';
      box.innerHTML = '<div class="dist-empty" style="margin:10px 0 2px">Nessun sonno registrato in questo giorno.</div>';
      return;
    }
    var model = sleepPhaseModel(night.minutes);
    if (sub) sub.textContent = fmtClock(night.start) + ' → ' + fmtClock(night.end) + ' · ' + fmtDurShort(night.minutes) + ' · stima dal tempo di sonno';
    var html = '<div class="dist-chart">';
    html += '<div class="dist-bar">';
    SLEEP_PHASE_ORDER.forEach(function (k) {
      if (model.mins[k] <= 0) return;
      html += '<span class="dist-seg" style="flex-grow:' + model.pct[k] + ';background:' + SLEEP_PHASE_META[k].color + '"></span>';
    });
    html += '</div><div class="dist-list">';
    SLEEP_PHASE_ORDER.forEach(function (k) {
      var meta = SLEEP_PHASE_META[k];
      html += '<div class="dist-row slp-row">' +
        '<span class="dist-dot" style="background:' + meta.color + '"></span>' +
        '<span class="dist-name">' + meta.label + '</span>' +
        '<span class="dist-track"><i style="width:' + model.pct[k] + '%;background:' + meta.color + '"></i></span>' +
        '<span class="dist-pct slp-pct" style="color:' + meta.color + '">' + model.pct[k] + '%<em>' + fmtDurShort(model.mins[k]) + '</em></span>' +
      '</div>';
    });
    html += '</div></div>';
    box.innerHTML = html;
  }

  function renderSleepStock() {
    var days = {};
    (state.sleep || []).forEach(function (s) {
      var k = keyOf(new Date(Number(s.start) || Number(s.ts) || Date.now()));
      if (!days[k]) days[k] = 0;
      days[k] += Number(s.minutes) || 0;
    });
    var keys = Object.keys(days).sort();
    var series = keys.map(function (k) {
      var d = new Date(k + 'T12:00:00');
      return { label: d.getDate() + ' ' + MONTHS[d.getMonth()], v: days[k] };
    });
    drawStock($('#sleepStockChart'), series, { id: 'sleep', c1: '#8b5cf6', c2: '#ffffff', empty: 'Registra una notte per vedere l\'andamento', fmt: function (v) { return fmtDurShort(v); } });
    var total = $('#sleepStockTotal');
    if (total) total.textContent = keys.length ? fmtDurShort(keys.reduce(function (a, k) { return a + days[k]; }, 0) / keys.length) + ' media' : '0h';
    var sub = $('#sleepStockSub');
    if (sub) sub.textContent = keys.length + ' notte' + (keys.length === 1 ? '' : 'i') + ' registrate';
  }

  /* ---------------- Sleep timer ---------------- */

  var sleepTick = null;

  function fmtHMS(ms) {
    var total = Math.floor(Math.max(0, ms) / 1000);
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    return h + 'h ' + pad(m) + 'm ' + pad(s) + 's';
  }

  function fmtDurShort(minutes) {
    var m = Math.max(0, Math.round(minutes));
    var h = Math.floor(m / 60);
    var r = m % 60;
    if (h && r) return h + 'h ' + pad(r) + 'm';
    if (h) return h + 'h';
    return r + 'm';
  }

  function fmtClock(ts) {
    var d = new Date(ts);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function fmtDay(ts) {
    var d = new Date(ts);
    return DAY_ABBR[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }

  function sleepStart() {
    return state.sleepActive && state.sleepActive.start ? Number(state.sleepActive.start) : 0;
  }
  function sleepRunning() { return sleepStart() > 0; }

  function sleepKwhFromMs(ms) {
    return Math.round((Math.max(0, ms) / 3600000) * 10) / 10;
  }
  function setSleepLiveKwh(txt) {
    var el = document.getElementById('sleepLiveKwh');
    if (el) el.textContent = txt;
  }
  function updateSleepTick() {
    var start = sleepStart();
    if (!start) return;
    var elapsed = Date.now() - start;
    $('#sleepTime').textContent = fmtHMS(elapsed);
    var kwTxt = f2it(sleepKwValue()) + ' kW';
    setSleepLiveKwh(kwTxt);
    var gDur = document.getElementById('sgDur');
    if (gDur) gDur.textContent = fmtDurShort(Math.round(elapsed / 60000));
    var gGain = document.getElementById('sgGain');
    if (gGain) gGain.textContent = kwTxt;
    var gAcc = document.getElementById('sgAcc');
    if (gAcc) gAcc.textContent = kwTxt;
  }

  function startSleepTick() {
    if (sleepTick) { clearInterval(sleepTick); sleepTick = null; }
    if (sleepRunning()) {
      updateSleepTick();
      sleepTick = setInterval(updateSleepTick, 1000);
    }
  }

  function renderSleep() {
    renderSleepWeek();
    renderSleepScore();
    renderSleepPhases();
    renderSleepStock();
    renderSleepGainCard();
    renderSleepAidsCard();
    renderSleepLast();
    var card = $('#sleepCard');
    if (!card) return;
    var active = sleepRunning();
    card.classList.toggle('running', active);
    var btn = $('#sleepBtn');
    if (active) {
      $('#sleepState').textContent = 'In sonno';
      $('#sleepSub').textContent = 'A letto dalle ' + fmtClock(sleepStart());
      btn.textContent = 'Mi sono svegliato';
      updateSleepTick();
    } else {
      $('#sleepState').textContent = 'Non in sonno';
      $('#sleepTime').textContent = '0h 00m 00s';
      setSleepLiveKwh(f2it(sleepKwValue()) + ' kW');
      $('#sleepSub').textContent = 'Avvia il timer quando vai a dormire.';
      btn.textContent = 'Inizia sonno';
    }
    var box = $('#sleepList');
    var list = state.sleep.slice().sort(function (a, b) { return b.start - a.start; });
    if (!list.length) {
             box.innerHTML = '<div class="empty">Nessuna sessione sonno.<br>Avvia il timer stanotte.</div>';
      return;
    }
    box.innerHTML = list.map(function (s) {
      var sameDay = new Date(s.start).getDate() === new Date(s.end).getDate();
      var range = fmtClock(s.start) + ' → ' + (sameDay ? '' : 'next day ') + fmtClock(s.end);
      var onsetTxt = s.onset ? ' · addormentato ~' + fmtClock(s.onset) : '';
      return '<div class="sleep-row" data-id="' + esc(s.id) + '">' +
        '<div><div class="sl-day">' + fmtDay(s.start) + '</div>' +
        '<div class="sl-time">' + range + onsetTxt + '</div></div>' +
        '<div class="sl-dur">' + fmtDurShort(s.minutes) + '</div>' +
        '<button type="button" class="sl-audio" data-audio="' + esc(s.audioId || s.id) + '" aria-label="Ascolta rumori">🔊</button>' +
        '</div>';
    }).join('');
  }

  /* ---------------- Microfono sonno: rumori, russamenti e addormentamento ---------------- */

  var sleepRec = null; // { stream, ctx, analyser, data, buf, timer, quietSince, onsetTs, noiseCount, startedAt }
  var sleepAudioId = null;

  function sleepAudioDb() {
    if (!sleepRec) return -100;
    try {
      sleepRec.analyser.getByteTimeDomainData(sleepRec.data);
      var sum = 0;
      for (var i = 0; i < sleepRec.data.length; i++) {
        var v = (sleepRec.data[i] - 128) / 128;
        sum += v * v;
      }
      var rms = Math.sqrt(sum / sleepRec.data.length);
      return 20 * Math.log10(Math.max(rms, 0.00001));
    } catch (e) { return -100; }
  }

  function startSleepMic() {
    sleepAudioId = 's' + Date.now();
    sleepRec = null;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var src = ctx.createMediaStreamSource(stream);
      var analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);
      var rec = { stream: stream, ctx: ctx, analyser: analyser, data: new Uint8Array(analyser.fftSize), chunks: [], noiseCount: 0, quietSince: 0, onsetTs: 0, startedAt: Date.now() };
      sleepRec = rec;
      function stopTracks() { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* blocked */ } }
      var mime = (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm')) ? 'audio/webm' : '';
      if (window.MediaRecorder) {
        try {
          var mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
          rec.mr = mr;
          mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) rec.chunks.push(ev.data); };
          mr.start(2000);
        } catch (e) { rec.mr = null; }
      }
      rec.timer = setInterval(function () {
        if (!sleepRec || sleepRec !== rec) return;
        var db = sleepAudioDb();
        if (db > -38) {
          rec.noiseCount++;
          rec.quietSince = 0;
        } else {
          if (!rec.quietSince) rec.quietSince = Date.now();
          else if (!rec.onsetTs && Date.now() - rec.quietSince > 120000) rec.onsetTs = rec.quietSince;
        }
      }, 1000);
      window._sleepRecStopTracks = stopTracks;
    }).catch(function () { /* microfono negato o non disponibile */ });
  }

  function stopSleepMic(cb) {
    var rec = sleepRec;
    if (!rec) { if (cb) cb({}); return; }
    if (rec.timer) clearInterval(rec.timer);
    var out = { audioId: sleepAudioId, onsetTs: rec.onsetTs, noiseCount: rec.noiseCount };
    sleepRec = null;
    function finish() {
      try { rec.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* blocked */ }
      try { rec.ctx.close(); } catch (e) { /* blocked */ }
      if (cb) cb(out);
    }
    if (rec.mr && rec.mr.state !== 'inactive') {
      rec.mr.onstop = function () {
        if (rec.chunks.length) {
          try {
            var blob = new Blob(rec.chunks, { type: 'audio/webm' });
            var reader = new FileReader();
            reader.onload = function () {
              out.audioData = String(reader.result || '');
              finish();
            };
            reader.onerror = finish;
            reader.readAsDataURL(blob);
          } catch (e) { finish(); }
        } else finish();
      };
      try { rec.mr.stop(); } catch (e) { finish(); }
    } else finish();
  }

  function saveSleepAudio(id, dataUrl, cb) {
    if (!id || !dataUrl) { if (cb) cb(); return; }
    var open = window.indexedDB ? window.indexedDB.open('gain-sleep-audio', 1) : null;
    if (!open) { if (cb) cb(); return; }
    open.onupgradeneeded = function () { open.result.createObjectStore('clips'); };
    open.onsuccess = function () {
      try {
        var tx = open.result.transaction('clips', 'readwrite');
        tx.objectStore('clips').put(dataUrl, id);
        tx.oncomplete = function () { if (cb) cb(); };
        tx.onerror = function () { if (cb) cb(); };
      } catch (e) { if (cb) cb(); }
    };
    open.onerror = function () { if (cb) cb(); };
  }

  function loadSleepAudio(id, cb) {
    if (!window.indexedDB) { cb(null); return; }
    var open = window.indexedDB.open('gain-sleep-audio', 1);
    open.onupgradeneeded = function () { try { open.result.createObjectStore('clips'); } catch (e) { /* exists */ } };
    open.onsuccess = function () {
      var db = open.result;
      if (!db.objectStoreNames.contains('clips')) { cb(null); return; }
      try {
        var tx = db.transaction('clips', 'readonly');
        var req = tx.objectStore('clips').get(id);
        req.onsuccess = function () {
          var raw = req.result;
          if (!raw) { cb(null); return; }
          if (raw instanceof Blob) { cb(raw); return; }
          try {
            var str = String(raw);
            var idx = str.indexOf('base64,');
            if (idx === -1) { cb(null); return; }
            var bin = atob(str.slice(idx + 7));
            var arr = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            cb(new Blob([arr], { type: 'audio/webm' }));
          } catch (e) { cb(null); }
        };
        req.onerror = function () { cb(null); };
      } catch (e) { cb(null); }
    };
    open.onerror = function () { cb(null); };
  }

  function toggleSleep() {
    if (sleepRunning()) {
      var start = sleepStart();
      var end = Date.now();
      if (end < start) end = start;
      var minutes = Math.max(1, Math.round((end - start) / 60000));
      var entryId = 's' + Date.now();
      stopSleepMic(function (rec) {
        var entry = { id: entryId, start: start, end: end, minutes: minutes };
        if (rec && rec.audioId) entry.audioId = rec.audioId;
        if (rec && rec.startedAt) entry.audioStart = rec.startedAt;
        if (rec && rec.onsetTs) entry.onset = rec.onsetTs;
        if (rec && rec.noiseCount) entry.noiseCount = rec.noiseCount;
        state.sleep.push(entry);
        saveJSON(KEY_SLEEP, state.sleep);
        // Sonno guadagna kW (0,00–3,00): ogni notte sposta la potenza in base alla qualità.
        syncSleepKw();
        var _sq = sleepNightQuality(entry);
        var _sd = _sq.delta > 0 ? '+' + f2it(_sq.delta) : (_sq.delta < 0 ? '-' + f2it(Math.abs(_sq.delta)) : '0,00');
        toast('😴 Sonno ' + fmtDurShort(minutes) + ' → ' + _sd + ' kW · Potenza ' + f2it(sleepKwState.kw) + ' / 3,00 kW');
        if (rec && rec.audioData) saveSleepAudio(rec.audioId, rec.audioData, function () { renderSleep(); });
        state.sleepActive = null;
        try { localStorage.removeItem(KEY_SLEEP_ACTIVE); } catch (e) { /* blocked */ }
        startSleepTick();
        renderSleep();
        try { if (window.GainGarden && window.GainGarden.refresh) window.GainGarden.refresh(); } catch (e) { /* ignore */ }
      });
      return;
    }
    state.sleepActive = { start: Date.now() };
    saveJSON(KEY_SLEEP_ACTIVE, state.sleepActive);
    startSleepMic();
    startSleepTick();
    renderSleep();
  }

  /* ---------------- Radio ambientale sonno (sperimentale) ---------------- */
  var SLEEP_RADIO_KEY = 'gain.sleepradio.v1';
  var SLEEP_RADIO_KINDS = [
    { id: 'rain', name: 'Pioggia', ico: '🌧️' },
    { id: 'fire', name: 'Fuoco', ico: '🔥' },
    { id: 'wind', name: 'Vento', ico: '🌬️' },
    { id: 'sea', name: 'Mare', ico: '🌊' }
  ];
  var sleepRadioState = { kind: 'rain', playing: false };
  var sleepRadioAudio = null;
  try {
    var srSaved = JSON.parse(localStorage.getItem(SLEEP_RADIO_KEY) || 'null');
    if (srSaved && typeof srSaved.kind === 'string' && SLEEP_RADIO_KINDS.some(function (k) { return k.id === srSaved.kind; })) sleepRadioState.kind = srSaved.kind;
  } catch (e) { /* storage blocked */ }

  function sleepRadioNoiseBuffer(ctx, brown) {
    var len = Math.floor(ctx.sampleRate * 2);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else d[i] = w;
    }
    return buf;
  }

  function sleepRadioKind(id) {
    return SLEEP_RADIO_KINDS.filter(function (k) { return k.id === id; })[0] || SLEEP_RADIO_KINDS[0];
  }

  function renderSleepRadio() {
    var box = document.getElementById('sleepRadio');
    if (!box) return;
    var html = '<div class="sr-head"><span>Radio ambientale</span><span class="sr-exp">sperimentale</span></div><div class="sr-chips">';
    SLEEP_RADIO_KINDS.forEach(function (k) {
      var on = sleepRadioState.playing && sleepRadioState.kind === k.id;
      html += '<button type="button" class="sr-chip' + (on ? ' on' : '') + '" data-sleep-snd="' + k.id + '">' + k.ico + ' ' + k.name + (on ? ' ⏸' : '') + '</button>';
    });
    html += '</div><div class="sr-sub">' + (sleepRadioState.playing
      ? '▶︎ ' + sleepRadioKind(sleepRadioState.kind).name + ' in riproduzione · tocca per fermare'
      : 'Tocca un suono per ascoltarlo') + '</div>';
    box.innerHTML = html;
  }

  function stopSleepRadio() {
    sleepRadioState.playing = false;
    var a = sleepRadioAudio;
    sleepRadioAudio = null;
    if (a) {
      (a.timers || []).forEach(function (t) { clearInterval(t); });
      (a.nodes || []).forEach(function (n) { try { if (n.stop) n.stop(); if (n.disconnect) n.disconnect(); } catch (e) {} });
      try { a.ctx.close(); } catch (e) {}
    }
    renderSleepRadio();
  }

  function startSleepRadio(kind) {
    stopSleepRadio();
    sleepRadioState.kind = kind;
    sleepRadioState.playing = true;
    saveJSON(SLEEP_RADIO_KEY, { kind: kind });
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      var ctx = new C();
      var nodes = [], timers = [];
      var out = ctx.createGain();
      out.gain.value = 0.0001;
      out.connect(ctx.destination);
      nodes.push(out);
      function noise(brown) {
        var s = ctx.createBufferSource();
        s.buffer = sleepRadioNoiseBuffer(ctx, brown);
        s.loop = true;
        s.start();
        nodes.push(s);
        return s;
      }
      function filt(type, freq, q) {
        var f = ctx.createBiquadFilter();
        f.type = type; f.frequency.value = freq; if (q != null) f.Q.value = q;
        nodes.push(f);
        return f;
      }
      function lfo(freq, depth, target) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = freq; g.gain.value = depth;
        o.connect(g); g.connect(target); o.start();
        nodes.push(o, g);
      }
      if (kind === 'rain') {
        var hp = filt('highpass', 700), lp = filt('lowpass', 7000);
        var g = ctx.createGain(); g.gain.value = 0.5; nodes.push(g);
        noise(false).connect(hp); hp.connect(lp); lp.connect(g); g.connect(out);
        var hp2 = filt('bandpass', 2400, 0.6), g2 = ctx.createGain(); g2.gain.value = 0.35; nodes.push(g2);
        noise(false).connect(hp2); hp2.connect(g2); g2.connect(out);
        out.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.2);
      } else if (kind === 'wind') {
        var bp = filt('bandpass', 380, 1.4), g = ctx.createGain(); g.gain.value = 0.6; nodes.push(g);
        noise(true).connect(bp); bp.connect(g); g.connect(out);
        lfo(0.07, 220, bp.frequency);
        lfo(0.11, 0.22, g.gain);
        out.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 1.5);
      } else if (kind === 'sea') {
        var lp = filt('lowpass', 650, 0.7), g = ctx.createGain(); g.gain.value = 0.4; nodes.push(g);
        noise(true).connect(lp); lp.connect(g); g.connect(out);
        lfo(0.12, 0.28, g.gain);
        lfo(0.12, 180, lp.frequency);
        out.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 1.5);
      } else {
        var lp2 = filt('lowpass', 420, 0.8), gf = ctx.createGain(); gf.gain.value = 0.55; nodes.push(gf);
        noise(true).connect(lp2); lp2.connect(gf); gf.connect(out);
        lfo(0.6, 0.12, gf.gain);
        out.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 1.2);
        timers.push(setInterval(function () {
          if (!sleepRadioAudio || sleepRadioAudio.ctx !== ctx) return;
          try {
            var n = ctx.createBufferSource();
            n.buffer = sleepRadioNoiseBuffer(ctx, false);
            var chp = ctx.createBiquadFilter(); chp.type = 'highpass'; chp.frequency.value = 2000 + Math.random() * 2500;
            var cg = ctx.createGain();
            var t = ctx.currentTime;
            cg.gain.setValueAtTime(0.0001, t);
            cg.gain.linearRampToValueAtTime(0.12 + Math.random() * 0.2, t + 0.005);
            cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.04 + Math.random() * 0.08);
            n.connect(chp); chp.connect(cg); cg.connect(out);
            n.start(t, Math.random() * 1.5, 0.15);
          } catch (e) { /* ignore */ }
        }, 140));
      }
      sleepRadioAudio = { ctx: ctx, nodes: nodes, timers: timers };
    } catch (e) {
      sleepRadioState.playing = false;
      sleepRadioAudio = null;
      toast('Audio non disponibile in questo browser.');
    }
    renderSleepRadio();
  }

  /* ---------------- Backup export / import ---------------- */

  function setDataMsg(text, kind) {
    var el = $('#dataMsg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'ai-msg' + (kind ? ' ' + kind : '');
  }

  function isPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  function exportData() {
    var data = {
      app: 'gain-app',
      version: 2,
      exportedAt: new Date().toISOString(),
      profile: state.profile,
      meals: state.meals,
      workouts: state.workouts,
      sessions: state.sessions,
      zen: state.zen,
      zenSessions: state.zenSessions,
      skippedWorkouts: state.skippedWorkouts,
      skippedZen: state.skippedZen,
      sleep: state.sleep,
      sleepActive: state.sleepActive || null
    };
    var name = 'gain-backup-' + TODAY_KEY + '.json';
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    setDataMsg('Backup salvato: ' + name + '. Le impostazioni AI non sono incluse.', 'ok');
  }

  function importDataFile(file) {
    var reader = new FileReader();
    reader.onerror = function () { setDataMsg('Impossibile leggere il file.', 'err'); };
    reader.onload = function () {
      var data;
      try { data = JSON.parse(String(reader.result)); }
      catch (e) { setDataMsg('Non valido: il file non è un backup JSON.', 'err'); return; }
      if (!isPlainObject(data)) { setDataMsg('Non valido: il file non è un backup JSON.', 'err'); return; }
      var profile = isPlainObject(data.profile) ? data.profile : null;
      var meals = isPlainObject(data.meals) ? data.meals : null;
      var workouts = Array.isArray(data.workouts) ? data.workouts : null;
      var sessions = Array.isArray(data.sessions) ? data.sessions : null;
      var zen = Array.isArray(data.zen) ? data.zen : null;
      var zenSessions = Array.isArray(data.zenSessions) ? data.zenSessions : null;
      var skippedWorkouts = Array.isArray(data.skippedWorkouts) ? data.skippedWorkouts : null;
      var skippedZen = Array.isArray(data.skippedZen) ? data.skippedZen : null;
      var sleep = Array.isArray(data.sleep) ? data.sleep : null;
      if (!profile && !meals && !workouts && !sessions && !zen && !zenSessions && !sleep) {
                 setDataMsg('Nessun dato di profilo, pasti, allenamenti, yoga o sonno trovato nel file.', 'err');
        return;
      }
      if (!window.confirm('Import this backup? Your current data in this browser will be replaced.')) return;
      if (profile) saveJSON(KEY_PROFILE, profile);
      if (meals) saveJSON(KEY_MEALS, meals);
      if (workouts) saveJSON(KEY_WORKOUTS, workouts);
      if (sessions) saveJSON(KEY_SESSIONS, sessions);
      if (zen) saveJSON(KEY_ZEN, zen);
      if (zenSessions) saveJSON(KEY_ZEN_SESSIONS, zenSessions);
      if (skippedWorkouts) saveJSON(KEY_SKIPPED_WORKOUTS, skippedWorkouts);
      if (skippedZen) saveJSON(KEY_SKIPPED_ZEN, skippedZen);
      if (sleep) saveJSON(KEY_SLEEP, sleep);
      if (isPlainObject(data.sleepActive) && Number(data.sleepActive.start) > 0) saveJSON(KEY_SLEEP_ACTIVE, data.sleepActive);
      else { try { localStorage.removeItem(KEY_SLEEP_ACTIVE); } catch (e) { /* blocked */ } }
             setDataMsg('Backup importato. Ricarico…', 'ok');
      location.reload();
    };
    reader.readAsText(file);
  }

  /* ---------------- AI chat (assistant with actions) ---------------- */

  var CHAT_ACTION_TYPES = {
    add_exercise: true,
    remove_exercise: true,
    add_asana: true,
    mark_exercise_done: true,
    mark_asana_done: true
  };
  var chatBusy = false;

  function saveChat() {
    if (state.chat.length > 40) state.chat = state.chat.slice(-40);
    saveJSON(KEY_CHAT, state.chat);
  }

  function chatDateKey(v) {
    var s = String(v || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s) && s <= TODAY_KEY) return s;
    return TODAY_KEY;
  }

  function chatDayTs(dateKey) {
    if (!dateKey || dateKey === TODAY_KEY) return Date.now();
    var p = dateKey.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0).getTime();
  }

  function chatFindRoutine(list, name) {
    var k = mapKey(name);
    if (!k) return null;
    var exact = null;
    list.forEach(function (r) { if (!exact && (mapKey(r.name) === k || r.id === name)) exact = r; });
    if (exact) return exact;
    var part = null;
    list.forEach(function (r) {
      if (part) return;
      var rk = mapKey(r.name);
      if (rk && (rk.indexOf(k) !== -1 || k.indexOf(rk) !== -1)) part = r;
    });
    return part;
  }

  function chatRecalcWorkout(sess, routine) {
    var sets = 0, reps = 0, vol = 0;
    (sess.exercises || []).forEach(function (ex) {
      (ex.sets || []).forEach(function (st) {
        sets++;
        reps += Number(st.reps) || 0;
        vol += (Number(st.kg) || 0) * (Number(st.reps) || 0);
      });
    });
    sess.sets = sets;
    sess.reps = reps;
    sess.volume = Math.round(vol);
    sess.minutes = Math.max(1, Number(sess.minutes) || 0, Math.round(sets * 1.5));
    if (routine) {
      var have = {};
      (sess.exercises || []).forEach(function (ex) { have[mapKey(ex.name)] = true; });
      sess.full = (routine.exercises || []).length > 0 && (routine.exercises || []).every(function (ex) { return have[mapKey(ex.name)]; });
    }
  }

  function chatRecalcZen(sess, routine) {
    var sec = 0;
    (sess.asanas || []).forEach(function (a) { sec += Number(a.sec) || 0; });
    sess.seconds = sec;
    sess.minutes = sec / 60;
    sess.count = (sess.asanas || []).length;
    if (routine) {
      var have = {};
      (sess.asanas || []).forEach(function (a) { have[mapKey(a.name)] = true; });
      sess.full = (routine.asanas || []).length > 0 && (routine.asanas || []).every(function (a) { return have[mapKey(a.name)]; });
    }
  }

  function chatActionDesc(a) {
    var t = a && a.type;
    if (t === 'add_exercise') {
      var count = Math.max(1, Math.min(10, Math.round(Number(a.sets) || 3)));
      var rp = Math.max(0, Math.round(Number(a.reps) || 0));
      var sc = Math.max(0, Math.round(Number(a.sec) || 0));
      var kg = Number(a.kg) || 0;
      return 'Aggiungi «' + String(a.name || '?') + '» (' + count + ' serie da ' + (sc > 0 ? sc + ' s' : (rp || 10) + ' reps') + (kg > 0 ? ', ' + kg + ' kg' : '') + ') alla routine «' + String(a.routine || 'nuova') + '»';
    }
    if (t === 'remove_exercise') return 'Togli «' + String(a.name || '?') + '» dalla routine «' + String(a.routine || '?') + '»';
    if (t === 'add_asana') {
      var sec = Math.max(5, Math.min(7200, Math.round(Number(a.sec) || 30)));
      return 'Aggiungi «' + String(a.name || '?') + '» (' + sec + ' s) alla routine yoga «' + String(a.routine || 'nuova') + '»';
    }
    if (t === 'mark_exercise_done' || t === 'mark_asana_done') {
      var names = Array.isArray(a.names) ? a.names.map(String).filter(Boolean) : (a.name ? [String(a.name)] : []);
      var dk = chatDateKey(a.date);
      return (t === 'mark_exercise_done' ? 'Segna come fatti ' : 'Segna come fatte ') + (names.length ? names.join(', ') : 'tutte') + ' (' + String(a.routine || 'routine') + ') per ' + (dk === TODAY_KEY ? 'oggi' : dk);
    }
    return '';
  }

  function chatApplyActions(actions) {
    var out = [];
    var saveW = false, saveZ = false, saveWS = false, saveZS = false;
    (actions || []).forEach(function (a) {
      if (!isPlainObject(a) || !CHAT_ACTION_TYPES[a.type]) return;
      var t = a.type;
      try {
        if (t === 'add_exercise') {
          var rName = String(a.routine || '').trim();
          var name = shorten(String(a.name || '').trim(), 40);
          if (!name) { out.push('Nome esercizio mancante.'); return; }
          var r = chatFindRoutine(state.workouts, rName);
          if (!r && !rName && state.workouts.length) r = state.workouts[0];
          if (!r) {
            r = { id: 'r' + Date.now() + Math.floor(Math.random() * 1000), name: shorten(rName || 'Routine AI', 40), exercises: [] };
            state.workouts.push(r);
          }
          var count = Math.max(1, Math.min(10, Math.round(Number(a.sets) || 3)));
          var reps = Math.max(0, Math.round(Number(a.reps) || 0));
          var sec = Math.max(0, Math.round(Number(a.sec) || 0));
          if (reps === 0 && sec === 0) reps = 10;
          var kg = Math.max(0, Number(a.kg) || 0);
          var rest = Math.max(0, Math.min(600, Math.round(Number(a.rest) || 0)));
          var sets = presetSets(count, reps, sec).map(function (s) { return { kg: kg, reps: s.reps, sec: s.sec }; });
          var ex = normEx({ id: 'e' + Date.now() + Math.floor(Math.random() * 1000), name: name, rest: rest, note: '', sets: sets });
          r.exercises = (r.exercises || []).concat([ex]);
          queueAiMap('muscle', ex.name);
          saveW = true;
          out.push('Aggiunto «' + ex.name + '» alla routine «' + r.name + '».');
        } else if (t === 'remove_exercise') {
          var r2 = chatFindRoutine(state.workouts, String(a.routine || ''));
          if (!r2) { out.push('Routine «' + String(a.routine || '?') + '» non trovata.'); return; }
          var nm = String(a.name || '').trim();
          var k = mapKey(nm);
          var list = r2.exercises || [];
          var idx = -1;
          list.forEach(function (ex, i) { if (idx === -1 && mapKey(ex.name) === k) idx = i; });
          if (idx === -1) list.forEach(function (ex, i) { if (idx === -1 && k && (mapKey(ex.name).indexOf(k) !== -1 || k.indexOf(mapKey(ex.name)) !== -1)) idx = i; });
          if (idx === -1) { out.push('Esercizio «' + nm + '» non trovato in «' + r2.name + '».'); return; }
          var removed = list.splice(idx, 1)[0];
          saveW = true;
          out.push('Tolto «' + removed.name + '» dalla routine «' + r2.name + '».');
        } else if (t === 'add_asana') {
          var zName = String(a.routine || '').trim();
          var aname = shorten(String(a.name || '').trim(), 60);
          if (!aname) { out.push('Nome asana mancante.'); return; }
          var zr = chatFindRoutine(state.zen, zName);
          if (!zr && !zName && state.zen.length) zr = state.zen[0];
          if (!zr) {
            zr = { id: 'z' + Date.now() + Math.floor(Math.random() * 1000), name: shorten(zName || 'Routine yoga AI', 40), asanas: [] };
            state.zen.push(zr);
          }
          var asec = Math.max(5, Math.min(7200, Math.round(Number(a.sec) || 30)));
          var asana = normAsana({ id: 'a' + Date.now() + Math.floor(Math.random() * 1000), name: aname, sec: asec });
          zr.asanas = (zr.asanas || []).concat([asana]);
          queueAiMap('chakra', asana.name);
          saveZ = true;
          out.push('Aggiunta «' + asana.name + '» alla routine yoga «' + zr.name + '».');
        } else if (t === 'mark_exercise_done') {
          var mrName = String(a.routine || '').trim();
          var r3 = mrName ? chatFindRoutine(state.workouts, mrName) : null;
          if (mrName && !r3) { out.push('Routine «' + mrName + '» non trovata.'); return; }
          var names = Array.isArray(a.names) ? a.names.map(String).filter(Boolean) : (a.name ? [String(a.name)] : []);
          var sources = r3 ? [r3] : state.workouts;
          var picked = [];
          sources.forEach(function (rt) {
            var exs = rt.exercises || [];
            if (!names.length) {
              if (r3) exs.forEach(function (ex) { picked.push({ r: rt, ex: ex }); });
              return;
            }
            names.forEach(function (nm) {
              var nk = mapKey(nm);
              if (!nk) return;
              var hit = null;
              exs.forEach(function (ex) { if (!hit && mapKey(ex.name) === nk) hit = ex; });
              if (!hit) exs.forEach(function (ex) { if (!hit && (mapKey(ex.name).indexOf(nk) !== -1 || nk.indexOf(mapKey(ex.name)) !== -1)) hit = ex; });
              if (hit && !picked.some(function (p) { return p.r.id === rt.id && p.ex.id === hit.id; })) picked.push({ r: rt, ex: hit });
            });
          });
          if (!picked.length) { out.push('Nessun esercizio da segnare come fatto' + (mrName ? ' in «' + r3.name + '»' : '') + '.'); return; }
          var dk = chatDateKey(a.date);
          var ts = chatDayTs(dk);
          var byRoutine = {};
          picked.forEach(function (p) {
            if (!byRoutine[p.r.id]) byRoutine[p.r.id] = { r: p.r, exs: [] };
            byRoutine[p.r.id].exs.push(p.ex);
          });
          var doneNames = [];
          Object.keys(byRoutine).forEach(function (rid) {
            var grp = byRoutine[rid];
            var si = -1;
            state.sessions.forEach(function (s, i) { if (si === -1 && sessionDayKey(s) === dk && s.routineId === grp.r.id) si = i; });
            var sess;
            if (si !== -1) {
              sess = state.sessions[si];
            } else {
              sess = { id: 'w' + ts + Math.floor(Math.random() * 1000), ts: ts, dayKey: TODAY_KEY, routineId: grp.r.id, name: grp.r.name, exercises: [], full: false };
              state.sessions.push(sess);
            }
            grp.exs.forEach(function (ex) {
              var key = mapKey(ex.name);
              if ((sess.exercises || []).some(function (x) { return mapKey(x.name) === key; })) return;
              sess.exercises.push({ name: ex.name, sets: (ex.sets || []).map(function (st) { return { kg: Number(st.kg) || 0, reps: Number(st.reps) || 0, sec: Number(st.sec) || 0 }; }) });
              queueAiMap('muscle', ex.name);
              doneNames.push(ex.name);
            });
            chatRecalcWorkout(sess, grp.r);
          });
          saveWS = true;
          if (doneNames.length) out.push('Segnato come fatto (' + (dk === TODAY_KEY ? 'oggi' : dk) + '): ' + doneNames.join(', ') + '.');
          else out.push('Era già segnato come fatto.');
        } else if (t === 'mark_asana_done') {
          var mzName = String(a.routine || '').trim();
          var zr2 = mzName ? chatFindRoutine(state.zen, mzName) : null;
          if (mzName && !zr2) { out.push('Routine yoga «' + mzName + '» non trovata.'); return; }
          var anames = Array.isArray(a.names) ? a.names.map(String).filter(Boolean) : (a.name ? [String(a.name)] : []);
          var zsources = zr2 ? [zr2] : state.zen;
          var zpicked = [];
          zsources.forEach(function (rt) {
            var list2 = rt.asanas || [];
            if (!anames.length) {
              if (zr2) list2.forEach(function (as) { zpicked.push({ r: rt, as: as }); });
              return;
            }
            anames.forEach(function (nm) {
              var nk = mapKey(nm);
              if (!nk) return;
              var hit = null;
              list2.forEach(function (as) { if (!hit && mapKey(as.name) === nk) hit = as; });
              if (!hit) list2.forEach(function (as) { if (!hit && (mapKey(as.name).indexOf(nk) !== -1 || nk.indexOf(mapKey(as.name)) !== -1)) hit = as; });
              if (hit && !zpicked.some(function (p) { return p.r.id === rt.id && p.as.id === hit.id; })) zpicked.push({ r: rt, as: hit });
            });
          });
          if (!zpicked.length) { out.push('Nessuna asana da segnare come fatta' + (mzName ? ' in «' + zr2.name + '»' : '') + '.'); return; }
          var zdk = chatDateKey(a.date);
          var zts = chatDayTs(zdk);
          var zby = {};
          zpicked.forEach(function (p) {
            if (!zby[p.r.id]) zby[p.r.id] = { r: p.r, as: [] };
            zby[p.r.id].as.push(p.as);
          });
          var zdone = [];
          Object.keys(zby).forEach(function (rid) {
            var grp = zby[rid];
            var si = -1;
            state.zenSessions.forEach(function (s, i) { if (si === -1 && sessionDayKey(s) === zdk && s.routineId === grp.r.id) si = i; });
            var zsess;
            if (si !== -1) {
              zsess = state.zenSessions[si];
            } else {
              zsess = { id: 'zs' + zts + Math.floor(Math.random() * 1000), ts: zts, dayKey: TODAY_KEY, routineId: grp.r.id, name: grp.r.name, asanas: [], full: false };
              state.zenSessions.push(zsess);
            }
            grp.as.forEach(function (as) {
              var key = mapKey(as.name);
              if ((zsess.asanas || []).some(function (x) { return mapKey(x.name) === key; })) return;
              zsess.asanas.push({ name: as.name, sec: asanaSec(as) || 30 });
              queueAiMap('chakra', as.name);
              zdone.push(as.name);
            });
            chatRecalcZen(zsess, grp.r);
          });
          saveZS = true;
          if (zdone.length) out.push('Segnato come fatta (' + (zdk === TODAY_KEY ? 'oggi' : zdk) + '): ' + zdone.join(', ') + '.');
          else out.push('Era già segnato come fatto.');
        }
      } catch (e) {
        out.push('Azione non riuscita: ' + (e && e.message ? e.message : 'errore'));
      }
    });
    if (saveW) saveJSON(KEY_WORKOUTS, state.workouts);
    if (saveZ) saveJSON(KEY_ZEN, state.zen);
    if (saveWS) saveJSON(KEY_SESSIONS, state.sessions);
    if (saveZS) saveJSON(KEY_ZEN_SESSIONS, state.zenSessions);
    if (saveW || saveZ || saveWS || saveZS) {
      renderAll();
      if (saveW || saveWS) renderWorkouts();
      if (saveZ || saveZS) renderZen();
    }
    return out;
  }

  function chatSystemPrompt() {
    var plan = computePlan(state.profile);
    var dt = dayTotals(TODAY_KEY);
    var mt = muscleTotals(), ct = chakraTotals();
    function pct(axes, tot) {
      var sum = 0;
      axes.forEach(function (a) { sum += tot[a.key] || 0; });
      return axes.map(function (a) { return a.label + ' ' + (sum > 0 ? Math.round((tot[a.key] || 0) / sum * 100) : 0) + '%'; }).join(', ');
    }
    var wRoutines = state.workouts.map(function (r) {
      return '- ' + r.name + ': ' + (r.exercises || []).map(function (ex) { return ex.name + ' (' + (exMeta(ex) || 'serie') + ')'; }).join('; ');
    }).join('\n') || '- nessuna';
    var zRoutines = state.zen.map(function (r) {
      return '- ' + r.name + ': ' + (r.asanas || []).map(function (a) { return a.name + ' ' + asanaSec(a) + 's'; }).join('; ');
    }).join('\n') || '- nessuna';
    var todayW = state.sessions.filter(function (s) { return sessionDayKey(s) === TODAY_KEY; }).map(function (s) {
      return (s.name || 'Allenamento') + ': ' + (s.exercises || []).map(function (ex) { return ex.name; }).join(', ');
    }).join(' | ') || 'nessuno';
    var todayZ = state.zenSessions.filter(function (s) { return sessionDayKey(s) === TODAY_KEY; }).map(function (s) {
      return (s.name || 'Yoga') + ': ' + (s.asanas || []).map(function (a) { return a.name; }).join(', ');
    }).join(' | ') || 'nessuna';
    var recentSleep = state.sleep.slice().sort(function (a, b) { return b.start - a.start; }).slice(0, 5).map(function (s) {
      return keyOf(new Date(s.start)) + ' ' + fmtDurShort(s.minutes);
    }).join(' | ') || 'nessun dato';
    var sleepNow = sleepRunning() ? 'a letto dalle ' + fmtClock(sleepStart()) : 'sveglio';
    var lines = [
      'Data di oggi: ' + TODAY_KEY + ' (' + DAY_FULL[TODAY.getDay()] + ').',
      'Profilo: ' + (state.profile.saved ? 'impostato' : 'predefinito') + ', peso ' + state.profile.weight + ' kg, obiettivo ' + state.profile.goal + ' kg; target ' + plan.target + ' kcal, proteine ' + plan.protein + ' g, grassi ' + plan.fats + ' g, carboidrati ' + plan.carbs + ' g.',
      'Pasti di oggi: ' + dt.kcal + ' kcal, proteine ' + dt.protein + ' g, grassi ' + dt.fats + ' g, carboidrati ' + dt.carbs + ' g.',
      'Distribuzione muscolare totale: ' + pct(MUSCLES, mt) + '.',
      'Distribuzione chakra totale: ' + pct(CHAKRAS, ct) + '.',
      'Routine sportive:\n' + wRoutines,
      'Routine yoga:\n' + zRoutines,
      'Allenamenti confermati oggi: ' + todayW + '.',
      'Sessioni yoga confermate oggi: ' + todayZ + '.',
      'Sonno: ' + sleepNow + '; ultime notti: ' + recentSleep + '.',
      'Catalogo esercizi: ' + SPORT_CATALOG.map(function (c) { return c.name; }).join(', ') + '.',
      'Catalogo asana: ' + ZEN_CATALOG.map(function (c) { return c.name; }).join(', ') + '.'
    ];
    return 'Sei l\'assistente dentro l\'app Gain control (alimentazione, sport, yoga/zen, sonno). Rispondi in italiano, breve e pratico. Non dare diagnosi o consigli medici: per disturbi o sintomi invita a sentire un medico.\n' +
      'Rispondi SOLO con un oggetto JSON valido, senza testo fuori dal JSON: {"reply": "testo per l\'utente", "actions": []}.\n' +
      'Usa "actions" solo quando l\'utente chiede esplicitamente di cambiare una routine o segnare esercizi/asana come fatti; altrimenti lascia [].\n' +
      'Azioni ammesse (una per oggetto):\n' +
      '{"type":"add_exercise","routine":"nome routine","name":"nome esercizio","sets":3,"reps":10,"sec":0,"kg":0,"rest":0}\n' +
      '{"type":"remove_exercise","routine":"nome routine","name":"nome esercizio"}\n' +
      '{"type":"add_asana","routine":"nome routine yoga","name":"nome asana","sec":30}\n' +
      '{"type":"mark_exercise_done","routine":"nome routine","names":["nome esercizio"],"date":"YYYY-MM-DD"} (names vuoto = tutta la routine; date assente = oggi)\n' +
      '{"type":"mark_asana_done","routine":"nome routine yoga","names":["nome asana"],"date":"YYYY-MM-DD"}\n' +
      'Per aggiungere o suggerire esercizi/asana preferisci i nomi del catalogo. L\'equilibrio voluto nei grafici è una distribuzione uniforme (stessa percentuale per ogni gruppo muscolare o chakra): guarda le percentuali attuali, indica i gruppi o chakra più bassi e proponi esercizi o asana che li allenano. Rispondi anche a domande su sonno, alimentazione e allenamento in modo concreto e breve.\n' +
      'Dati attuali:\n' + lines.join('\n');
  }

  function parseChatReply(raw) {
    var txt = String(raw || '').trim();
    var j = extractJson(txt);
    var reply = '', actions = [];
    if (isPlainObject(j)) {
      reply = String(j.reply || j.risposta || j.message || j.testo || '').trim();
      var acts = Array.isArray(j.actions) ? j.actions : (Array.isArray(j.azioni) ? j.azioni : []);
      acts.forEach(function (a) { if (isPlainObject(a) && CHAT_ACTION_TYPES[a.type]) actions.push(a); });
      if (!reply && !actions.length) reply = txt;
    } else {
      reply = txt;
    }
    if (!reply && actions.length) reply = 'Ecco le modifiche da applicare:';
    if (!reply) reply = 'Nessuna risposta dal modello.';
    if (actions.length > 20) actions = actions.slice(0, 20);
    return { reply: reply, actions: actions };
  }

  function chatMsgHtml(m, idx) {
    var cls = 'chat-msg ' + (m.role === 'user' ? 'user' : 'assistant') + (m.error ? ' error' : '');
    var html = '<div class="' + cls + '"><div class="chat-bubble">' + esc(m.text || '').replace(/\n/g, '<br>') + '</div>';
    if (m.role === 'assistant' && !m.error && Array.isArray(m.actions) && m.actions.length) {
      if (m.applied) {
        if (Array.isArray(m.results) && m.results.length) {
          html += '<div class="chat-actions done"><div class="chat-actions-title">Modifiche applicate</div>' +
            m.results.map(function (t) { return '<div class="chat-act">' + esc(t) + '</div>'; }).join('') + '</div>';
        }
      } else {
        var descs = m.actions.map(chatActionDesc).filter(Boolean);
        if (descs.length) {
          html += '<div class="chat-actions"><div class="chat-actions-title">Modifiche proposte</div>' +
            descs.map(function (t) { return '<div class="chat-act">' + esc(t) + '</div>'; }).join('') +
            '<div class="chat-act-btns"><button type="button" class="chat-apply" data-idx="' + idx + '">Applica</button>' +
            '<button type="button" class="chat-cancel" data-idx="' + idx + '">Annulla</button></div></div>';
        }
      }
    }
    html += '</div>';
    return html;
  }

  var CHAT_QUICK = [
    'Suggerisci esercizi per equilibrare i muscoli',
    'Suggerisci asana per equilibrare i chakra',
    'Aggiungi un esercizio alla routine',
    'Consigli per dormire meglio'
  ];

  function renderAiChat() {
    var log = $('#aiChatLog');
    if (!log) return;
    var ok = aiConfigured();
    var notice = $('#aiChatNotice');
    var form = $('#aiChatForm');
    var chips = $('#aiChatChips');
    if (notice) notice.hidden = ok;
    if (form) form.hidden = !ok;
    if (chips) {
      chips.hidden = !ok;
      if (ok) {
        chips.innerHTML = CHAT_QUICK.map(function (q) {
          return '<button type="button" class="chat-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>';
        }).join('');
      }
    }
    var html = '';
    if (!state.chat.length) {
      html += '<div class="chat-empty">Chiedi all\'AI di aggiungere esercizi o asana, di segnare cosa hai fatto, di suggerire esercizi per i grafici, oppure fai domande su sonno e alimentazione.</div>';
    }
    state.chat.forEach(function (m, i) { html += chatMsgHtml(m, i); });
    if (chatBusy) html += '<div class="chat-msg assistant thinking"><div class="chat-bubble">Sto pensando…</div></div>';
    log.innerHTML = html;
    log.scrollTop = log.scrollHeight;
    var send = $('#aiChatSend');
    if (send) send.disabled = chatBusy || !ok;
  }

  function openAiChat() {
    renderAiChat();
    var el = $('#aiChat');
    el.classList.add('on');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAiChat() {
    var el = $('#aiChat');
    el.classList.remove('on');
    el.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.full.on')) document.body.style.overflow = '';
  }

  function sendAiChat() {
    if (chatBusy || !aiConfigured()) return;
    var input = $('#aiChatInput');
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    state.chat.push({ role: 'user', text: text, at: Date.now() });
    saveChat();
    chatBusy = true;
    renderAiChat();
    var history = [];
    state.chat.slice(0, -1).slice(-12).forEach(function (m) {
      if (m.error) return;
      var content = String(m.text || '');
      if (m.role === 'assistant' && m.applied && Array.isArray(m.results) && m.results.length) {
        content += '\n[Modifiche applicate: ' + m.results.join(' ') + ']';
      }
      history.push({ role: m.role === 'user' ? 'user' : 'assistant', content: content });
    });
    var msgs = [{ role: 'system', content: chatSystemPrompt() }].concat(history).concat([{ role: 'user', content: text }]);
    aiPostChat(msgs, state.ai, 60000, 0.3).then(function (raw) {
      var parsed = parseChatReply(raw);
      state.chat.push({ role: 'assistant', text: parsed.reply, actions: parsed.actions, applied: false, at: Date.now() });
    }).catch(function (err) {
      state.chat.push({ role: 'assistant', text: 'Errore AI: ' + (err && err.message ? err.message : 'sconosciuto'), error: true, at: Date.now() });
    }).then(function () {
      chatBusy = false;
      saveChat();
      renderAiChat();
    });
  }

  /* ---------------- Events ---------------- */

  $('#sportDaySessions').addEventListener('click', function (ev) {
    var editBtn = ev.target.closest('.sess-item-edit');
    var delBtn = ev.target.closest('.sess-item-del');
    if (!editBtn && !delBtn) return;
    var row = (editBtn || delBtn).closest('.sess-item');
    if (!row) return;
    var sid = row.getAttribute('data-id');
    var idx = Number(row.getAttribute('data-idx'));
    var s = state.sessions.find(function (x) { return x.id === sid; });
    if (!s || !Array.isArray(s.exercises) || !s.exercises[idx]) return;
    if (editBtn) { editWorkoutSession(sid); return; }
    var name = s.exercises[idx].name || 'Esercizio';
    var last = s.exercises.length === 1;
    if (!window.confirm('Eliminare «' + name + '» dalla sessione?' + (last ? ' La sessione è vuota e verrà eliminata.' : ''))) return;
    s.exercises.splice(idx, 1);
    if (!s.exercises.length) {
      state.sessions = state.sessions.filter(function (x) { return x.id !== sid; });
    } else {
      var sets = 0, reps = 0, vol = 0;
      s.exercises.forEach(function (ex) {
        (ex.sets || []).forEach(function (st) { sets++; reps += Number(st.reps) || 0; vol += (Number(st.kg) || 0) * (Number(st.reps) || 0); });
      });
      s.sets = sets; s.reps = reps; s.volume = Math.round(vol);
      var r = state.workouts.find(function (x) { return x.id === s.routineId; });
      if (r) {
        var have = {};
        s.exercises.forEach(function (ex) { have[mapKey(ex.name)] = true; });
        s.full = (r.exercises || []).length > 0 && (r.exercises || []).every(function (ex) { return have[mapKey(ex.name)]; });
      }
    }
    saveJSON(KEY_SESSIONS, state.sessions);
    renderAll();
    renderWorkouts();
  });

  $('#zenDaySessions').addEventListener('click', function (ev) {
    var editBtn = ev.target.closest('.sess-item-edit');
    var delBtn = ev.target.closest('.sess-item-del');
    if (!editBtn && !delBtn) return;
    var row = (editBtn || delBtn).closest('.sess-item');
    if (!row) return;
    var sid = row.getAttribute('data-id');
    var idx = Number(row.getAttribute('data-idx'));
    var s = state.zenSessions.find(function (x) { return x.id === sid; });
    if (!s || !Array.isArray(s.asanas) || !s.asanas[idx]) return;
    if (editBtn) { editZenSession(sid); return; }
    var name = s.asanas[idx].name || 'Asana';
    var last = s.asanas.length === 1;
    if (!window.confirm('Eliminare «' + name + '» dalla sessione?' + (last ? ' La sessione è vuota e verrà eliminata.' : ''))) return;
    s.asanas.splice(idx, 1);
    if (!s.asanas.length) {
      state.zenSessions = state.zenSessions.filter(function (x) { return x.id !== sid; });
    } else {
      var sec = 0;
      s.asanas.forEach(function (a) { sec += Number(a.sec) || 0; });
      s.seconds = sec; s.minutes = sec / 60; s.count = s.asanas.length;
      var zr = state.zen.find(function (x) { return x.id === s.routineId; });
      if (zr) {
        var have2 = {};
        s.asanas.forEach(function (a) { have2[mapKey(a.name)] = true; });
        s.full = (zr.asanas || []).length > 0 && (zr.asanas || []).every(function (a) { return have2[mapKey(a.name)]; });
      }
    }
    saveJSON(KEY_ZEN_SESSIONS, state.zenSessions);
    renderAll();
    renderZen();
  });

  $('#weekStrip').addEventListener('click', function (ev) {
    var btn = ev.target.closest('.day');
    if (!btn || btn.disabled) return;
    state.selected = btn.getAttribute('data-key');
    renderAll();
  });

  $('#addBtn').addEventListener('click', openSheet);
  $('#backdrop').addEventListener('click', closeSheet);

  $('#logBtn').addEventListener('click', function () {
    closeSheet();
    openLog(null);
  });

  $('#scanBtn').addEventListener('click', function () {
    $('#scanInput').value = '';
    $('#scanInput').click();
  });

  $('#scanInput').addEventListener('change', function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    closeSheet();
    compressImage(file).then(function (dataUrl) {
      openLog(dataUrl);
    }).catch(function () {
      openLog(null);
      showLogError('Could not read the photo. Try another image.');
    });
  });

  $('#analyzeBtn').addEventListener('click', analyze);
  $('#mealText').addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); analyze(); }
  });
  $('#revEdit').addEventListener('click', editAgain);
  $('#confirmAddBtn').addEventListener('click', confirmAdd);
  $('#logClose').addEventListener('click', closeLog);

  $('#meals').addEventListener('click', function (ev) {
    var card = ev.target.closest('.meal');
    if (!card) return;
    var id = card.getAttribute('data-id');
    var list = state.meals[state.selected] || [];
    var meal = list.find(function (m) { return m.id === id; });
    if (!meal) return;
    if (!window.confirm('Remove "' + meal.name + '"? This cannot be undone.')) return;
    state.meals[state.selected] = list.filter(function (m) { return m.id !== id; });
    saveJSON(KEY_MEALS, state.meals);
    renderAll();
  });
  var foodDayCardEl = document.getElementById('foodDayCard');
  if (foodDayCardEl) foodDayCardEl.addEventListener('click', function (ev) {
    var photoBtn = ev.target.closest('.fmi-photo');
    if (photoBtn) {
      var src = photoBtn.getAttribute('data-photo');
      if (src) window.open(src, '_blank');
      ev.stopPropagation();
      return;
    }
    var card = ev.target.closest('.food-meal-item');
    if (!card) return;
    var id = card.getAttribute('data-id');
    var list = state.meals[state.selected] || [];
    var meal = list.find(function (m) { return m.id === id; });
    if (!meal) return;
    if (!window.confirm('Remove "' + meal.name + '"? This cannot be undone.')) return;
    state.meals[state.selected] = list.filter(function (m) { return m.id !== id; });
    saveJSON(KEY_MEALS, state.meals);
    renderAll();
  });

  $('#profileOpen').addEventListener('click', openProfile);
  $('#setupBtn').addEventListener('click', openProfile);
  $('#profileClose').addEventListener('click', closeProfile);

  $('#fSex').addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    formSex = b.getAttribute('data-v');
    document.querySelectorAll('#fSex button').forEach(function (x) {
      x.classList.toggle('on', x === b);
    });
    renderPlanPreview();
  });

  $('#fRate').addEventListener('input', function () {
    $('#fRateVal').textContent = Number($('#fRate').value).toFixed(2) + ' kg';
    renderPlanPreview();
  });

  ['#fAge', '#fHeight', '#fWeight', '#fGoal'].forEach(function (sel) {
    $(sel).addEventListener('input', renderPlanPreview);
  });
  $('#fActivity').addEventListener('change', renderPlanPreview);
  $('#saveProfile').addEventListener('click', saveProfile);
  $('#aiSave').addEventListener('click', saveAi);
  $('#aiTest').addEventListener('click', testAi);

  $('#aiFab').addEventListener('click', openAiChat);
  $('#aiChatClose').addEventListener('click', closeAiChat);

  var diaryPanel = $('#diaryPanel');
  function currentDiarySection() {
    var b = document.querySelector('#tabbar .tab-btn.on');
    var t = b ? b.getAttribute('data-tab') : 'food';
    return t || 'food';
  }
  function openDiary() {
    if (!diaryPanel) return;
    var sec = currentDiarySection();
    if (window.GainDiary && typeof window.GainDiary.open === 'function') window.GainDiary.open(sec);
    diaryPanel.classList.add('on');
    diaryPanel.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeDiary() {
    if (!diaryPanel) return;
    diaryPanel.classList.remove('on');
    diaryPanel.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.full.on')) document.body.style.overflow = '';
  }
  var diaryFab = $('#diaryFab');
  if (diaryFab) diaryFab.addEventListener('click', openDiary);
  var diaryClose = $('#diaryClose');
  if (diaryClose) diaryClose.addEventListener('click', closeDiary);
  $('#aiChatSetup').addEventListener('click', function () {
    closeAiChat();
    openProfile();
  });
  $('#aiChatForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    sendAiChat();
  });
  $('#aiChatChips').addEventListener('click', function (ev) {
    var chip = ev.target.closest('.chat-chip');
    if (!chip || chatBusy) return;
    var q = chip.getAttribute('data-q') || '';
    if (!q) return;
    var input = $('#aiChatInput');
    if (input) input.value = q;
    sendAiChat();
  });
  $('#aiChatLog').addEventListener('click', function (ev) {
    var btn = ev.target.closest('.chat-apply, .chat-cancel');
    if (!btn) return;
    var m = state.chat[Number(btn.getAttribute('data-idx'))];
    if (!m || m.role !== 'assistant' || !Array.isArray(m.actions) || m.applied) return;
    if (btn.classList.contains('chat-cancel')) {
      m.actions = [];
      m.applied = true;
      m.results = [];
    } else {
      m.results = chatApplyActions(m.actions);
      m.applied = true;
    }
    saveChat();
    renderAiChat();
  });

  var topbarEl = document.querySelector('.topbar');
  if (topbarEl) topbarEl.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (b) handleHubPanelClick(b);
  });
  $('#tabbar').addEventListener('click', function (ev) {
    var b = ev.target.closest('.tab-btn');
    if (b) switchTab(b.getAttribute('data-tab'));
  });
  $('#tabbar').addEventListener('dblclick', function (ev) {
    var b = ev.target.closest('.tab-btn');
    if (!b) return;
    var tab = b.getAttribute('data-tab');
    var map = { workout: '#sportScore', zen: '#zenScore', habit: '#habitScore', food: '#foodScore', sleep: '#sleepScore' };
    var sel = map[tab];
    if (!sel) return;
    var el = $(sel);
    if (!el) return;
    el.hidden = !el.hidden;
    if (!el.hidden) {
      try { el.scrollIntoView({ behavior: 'smooth', block: 'end' }); } catch (e) { /* no scroll */ }
    }
  });

  bindSportZen();
  if (wActive) {
    if (wClockInt) clearInterval(wClockInt);
    updateWClock();
    if (wActive.manualSeconds == null) wClockInt = setInterval(updateWClock, 1000);
  }
  if (zActive && !zActive.editId) {
    if (zClockInt) clearInterval(zClockInt);
    updateZClock();
    if (zActive.manualSeconds == null) zClockInt = setInterval(updateZClock, 1000);
  }

  $('#sleepBtn').addEventListener('click', toggleSleep);

  function openSleepAudioClip(aid, entry) {
    loadSleepAudio(aid, function (blob) {
      if (!blob) { window.alert('Nessun audio registrato per questa notte.'); return; }
      var url = URL.createObjectURL(blob);
      var screen = $('#sleepAudioScreen');
      if (screen) {
        screen.classList.add('on');
        screen.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
      var meta = $('#sleepAudioMeta');
      if (meta) {
        var startTs = entry && (entry.audioStart || entry.start);
        meta.textContent = startTs ? 'Registrazione avviata alle ' + fmtClock(startTs) : 'Clip audio';
      }
      var audio = $('#sleepAudioPlayerEl');
      if (audio) {
        try { audio.pause(); } catch (e) { /* blocked */ }
        audio.src = url;
        audio.onended = function () { URL.revokeObjectURL(url); };
        try { audio.play(); } catch (e) { /* blocked */ }
      }
      var closeBtn = $('#sleepAudioClose');
      if (closeBtn) {
        closeBtn.onclick = function () {
          try { if (audio) { audio.pause(); audio.src = ''; } } catch (e) { /* blocked */ }
          URL.revokeObjectURL(url);
          if (screen) { screen.classList.remove('on'); screen.setAttribute('aria-hidden', 'true'); }
          document.body.style.overflow = '';
        };
      }
    });
  }

  renderSleepRadio();
  var sleepRadioBox = $('#sleepRadio');
  if (sleepRadioBox) sleepRadioBox.addEventListener('click', function (ev) {
    var chip = ev.target.closest('[data-sleep-snd]');
    if (!chip) return;
    var kind = chip.getAttribute('data-sleep-snd');
    if (sleepRadioState.playing && sleepRadioState.kind === kind) stopSleepRadio();
    else startSleepRadio(kind);
  });
  var sleepLastBox = $('#sleepLast');
  if (sleepLastBox) sleepLastBox.addEventListener('click', function (ev) {
    var audioBtn = ev.target.closest('.sl-audio');
    if (!audioBtn) return;
    var aid = audioBtn.getAttribute('data-audio');
    var entry = state.sleep.find(function (x) { return (x.audioId || x.id) === aid; });
    openSleepAudioClip(aid, entry);
  });

  $('#sleepList').addEventListener('click', function (ev) {
    var audioBtn = ev.target.closest('.sl-audio');
    if (audioBtn) {
      ev.stopPropagation();
      var aid = audioBtn.getAttribute('data-audio');
      var entry = state.sleep.find(function (x) { return (x.audioId || x.id) === aid; });
      openSleepAudioClip(aid, entry);
      return;
    }
    var row = ev.target.closest('.sleep-row');
    if (!row) return;
    var id = row.getAttribute('data-id');
    var s = state.sleep.find(function (x) { return x.id === id; });
    if (!s) return;
    if (!window.confirm('Remove this sleep session (' + fmtDurShort(s.minutes) + ')?')) return;
    state.sleep = state.sleep.filter(function (x) { return x.id !== id; });
    saveJSON(KEY_SLEEP, state.sleep);
    renderSleep();
  });

  $('#exportData').addEventListener('click', exportData);
  $('#importData').addEventListener('click', function () {
    $('#importInput').value = '';
    $('#importInput').click();
  });
  $('#importInput').addEventListener('change', function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (file) importDataFile(file);
  });

  /* Smoke: pacchetto conservate + SOS Voglia. */
  smokePackModal = $('#smokePackModal');
  smokeSosModal = $('#smokeSosModal');
  if (smokePackModal) {
    $('#smokePackClose').addEventListener('click', closeSmokePack);
    $('#smokePackToggle').addEventListener('click', function () { smokeStashOpen = !smokeStashOpen; renderSmokePackModal(); });
    var conserveBtn = $('#smokePackConserve');
    if (conserveBtn) conserveBtn.addEventListener('click', function () {
      var h = smokeCtxHabit();
      if (!h || !h.smoke) return;
      var key = smokeCtx.key || state.selected || TODAY_KEY;
      h.counts = h.counts && typeof h.counts === 'object' ? h.counts : {};
      var cur = badCountOf(h, key);
      if (cur <= 0) { if (typeof toast === 'function') toast('Nessuna sigaretta da conservare oggi.'); return; }
      var next = Math.max(0, Math.round((cur - 1) * 100) / 100);
      if (next > 0) h.counts[key] = next; else delete h.counts[key];
      var curStash = smokeStashGet(h.id, key);
      if (curStash >= 20) { if (typeof toast === 'function') toast('Pacchetto pieno (max 20).'); return; }
      smokeStashSet(h.id, key, curStash + 1);
      saveJSON(KEY_HABITS, state.habits);
      renderAll();
      if (smokePackModal && smokePackModal.classList.contains('on')) renderSmokePackModal();
      if (typeof toast === 'function') toast('📥 1 sigaretta conservata nel pacchetto.');
    });
    $('#smokePackBig').addEventListener('click', function () { smokeStashOpen = !smokeStashOpen; renderSmokePackModal(); });
    $('#smokePackSensor').addEventListener('click', enableSmokeSensor);
    smokePackModal.addEventListener('click', function (ev) { if (ev.target === smokePackModal) closeSmokePack(); });
  }
  if (smokeSosModal) {
    $('#smokeSosClose').addEventListener('click', closeSmokeSos);
    $('#smokeBreathToggle').addEventListener('click', toggleSmokeBreath);
    smokeSosModal.addEventListener('click', function (ev) { if (ev.target === smokeSosModal) closeSmokeSos(); });
  }
  var manualSessModal = $('#manualSessModal');
  if (manualSessModal) {
    $('#msClose').addEventListener('click', closeManualSess);
    $('#msSave').addEventListener('click', saveManualSess);
    $('#msQuick').addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-ms-min]') : null;
      if (!b) return;
      var inp = $('#msMinutes');
      if (inp) inp.value = b.getAttribute('data-ms-min');
    });
    $('#msMinutes').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); saveManualSess(); } });
    manualSessModal.addEventListener('click', function (ev) { if (ev.target === manualSessModal) closeManualSess(); });
  }
  setInterval(updateSmokeCountdowns, 1000);
  setInterval(processSmokeCredits, 60000);

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if (manualSessModal && manualSessModal.classList.contains('on')) closeManualSess();
    else if (smokePackModal && smokePackModal.classList.contains('on')) closeSmokePack();
    else if (smokeSosModal && smokeSosModal.classList.contains('on')) closeSmokeSos();
    else if (diaryPanel && diaryPanel.classList.contains('on')) closeDiary();
    else if ($('#aiChat').classList.contains('on')) closeAiChat();
    else if (habitScreen.classList.contains('on')) closeHabit();
    else if (profileScreen.classList.contains('on')) closeProfile();
    else if (wSessionScreen.classList.contains('on')) hideWSession();
    else if (zSessionScreen.classList.contains('on')) closeZSession();
    else if (routineScreen.classList.contains('on')) closeRoutine();
    else if (zenScreen.classList.contains('on')) closeZen();
    else if (logScreen.classList.contains('on')) closeLog();
    else closeSheet();
  });

  /* ---------------- Ponte Garden (Minute5) ---------------- */
  window.GainGardenAPI = {
    getTalismans: function () { return talismansTotal; },
    addTalismans: function (amount, reason) { awardTalismans(amount, reason); },
    spendTalismans: function (amount) {
      amount = Number(amount) || 0;
      if (talismansTotal + 0.0001 < amount) return false;
      talismansTotal = Math.round((talismansTotal - amount) * 100) / 100;
      try { localStorage.setItem(KEY_TALISMANS, JSON.stringify(talismansTotal)); } catch (e) { /* storage blocked */ }
      renderTalismans();
      if (window.GainGarden && window.GainGarden.refresh) { try { window.GainGarden.refresh(); } catch (e) { /* ignore */ } }
      return true;
    },
    refreshHeader: function () { renderTalismans(); },
    getKw: function () { return sleepKwValue(); },
    getSleepNights: function () { return (state.sleep || []).slice(); },
    getMeals: function () { return state.meals || {}; },
    getStats: function () {
      var nights = state.sleep || [];
      var sleepAvg = 0;
      if (nights.length) sleepAvg = nights.reduce(function (a, s) { return a + (Number(s.minutes) || 0); }, 0) / nights.length;
      var wd = new Date().getDay() || 7;
      var todayDone = 0, todayTotal = 0;
      (state.habits || []).forEach(function (h) {
        if (h.kind === 'bad') return;
        var days = Array.isArray(h.days) ? h.days : [];
        if (days.length && days.indexOf(wd) === -1) return;
        todayTotal++;
        if (h.done && h.done[TODAY_KEY]) todayDone++;
      });
      return {
        sportMin: sportTotalMinutes(), zenMin: zenTotalMinutes(), sleepAvgMin: sleepAvg, sleepCount: nights.length,
        habitTodayPct: todayTotal ? Math.round(todayDone / todayTotal * 100) : 0,
        kw: sleepKwValue(), drops: foodDropsTotal()
      };
    },
    toast: function (m) { toast(m); },
    openRoom: function (rk) {
      if (rk === 'garden' || rk === 'hub') {
        hubArea = rk === 'hub' ? 'hub' : 'garden'; hubRoom = null; roomsOpen[hubArea] = true;
      } else if (ROOM_GROUP[rk]) {
        hubArea = ROOM_GROUP[rk]; hubRoom = rk; roomsOpen[hubArea] = true;
      }
      showHubView();
    }
  };

  /* ---------------- Boot ---------------- */

  buildTicks();
  syncSleepKw();
  processSmokeCredits();
  processFoodDayCredits();
  renderAll();
  renderTalismans();
  showHubView();
  renderWorkouts();
  renderZen();
  renderSleep();
  startSleepTick();
  startRoutineClockTick();
  loadBannerWeather();
  updateHeroBanner();
  updateHubClock();
  fetchBannerWeather();
  window.setInterval(function () { updateHeroBanner(); updateHubClock(); fetchBannerWeather(); processFoodDayCredits(); renderFoodDayCard(); renderFoodPortaPranzo(); renderMeals(); var ac2 = document.getElementById('foodAidsCard'); if (ac2) ac2.innerHTML = aidsCardHtml('#f97316'); updateSmokeCountdowns(); }, 60 * 1000);
  window.setInterval(updateHubClock, 15 * 1000);
  window.addEventListener('storage', function (ev) {
    if (ev.key === 'gain.garden.v1' || ev.key === 'gain.bannerWeather.v1') { loadBannerWeather(); updateHeroBanner(); updateHubClock(); }
    if (ev.key === 'piggysmoke_v2') { try { updatePassiBannerUI(); } catch (e) { /* ignore */ } }
  });
  window.addEventListener('message', function (ev) {
    var d = ev.data;
    if (!d || typeof d !== 'object' || d.type !== 'm5-gain') return;
    if (d.action === 'time' || d.action === 'simDay') { updateHeroBanner(); updateHubClock(); }
  });
  window.addEventListener('resize', layoutHero);
  window.addEventListener('load', layoutHero);

  // Delegated click handler for any week strip day.
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.week .day') : null;
    if (!btn) return;
    var k = btn.getAttribute('data-key');
    if (!k || btn.hasAttribute('disabled')) return;
    state.selected = k;
    renderAll();
    if (typeof renderWorkouts === 'function') renderWorkouts();
    if (typeof renderZen === 'function') renderZen();
    if (typeof renderSleep === 'function') renderSleep();
  });

  // Expose a small API for tests and future Mika integration.
  window.gainOpenRoom = function (name) {
    if (!ROOM_GROUP[name]) return;
    if (hubRoom === name) { window.gainGoHome(); return; }
    hubArea = ROOM_GROUP[name]; hubRoom = name; roomsOpen[hubArea] = true;
    showHubView();
  };
  window.gainGoHome = function () {
    hubRoom = null;
    hubArea = 'hub';
    roomsOpen.hub = false; roomsOpen.garden = false;
    showHubView();
  };
  window.GainApp = {
    parseMeal: parseMeal,
    computePlan: computePlan,
    aiAnalyze: aiAnalyze,
    state: state,
    renderAll: renderAll,
    switchTab: switchTab,
    weightsFor: weightsFor,
    renderWorkouts: renderWorkouts,
    renderZen: renderZen,
    renderSleep: renderSleep,
    renderHabits: renderHabits,
    openRoom: window.gainOpenRoom,
    goHome: window.gainGoHome
  };
})();
