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
  var KEY_SKIPPED_WORKOUTS = 'gain.wskipped.v1';
  var KEY_SKIPPED_ZEN = 'gain.zskipped.v1';
  var DAY_ABBR = ['Do', 'Lu', 'Ma', 'Me', 'Gi', 'Ve', 'Sa'];
  var DAY_FULL = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  var MONTHS = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

  function pad(n) { return String(n).padStart(2, '0'); }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  var TODAY = new Date();
  var TODAY_KEY = keyOf(TODAY);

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
  if (!state.aimap || typeof state.aimap !== 'object') state.aimap = { muscle: {}, chakra: {} };
  if (!Array.isArray(state.sleep)) state.sleep = [];
  if (!state.sleepActive || typeof state.sleepActive !== 'object' || !(Number(state.sleepActive.start) > 0)) state.sleepActive = null;
  // Fill missing profile fields with defaults (older stored data).
  Object.keys(S.DEFAULT_PROFILE).forEach(function (k) {
    if (state.profile[k] === undefined) state.profile[k] = S.DEFAULT_PROFILE[k];
  });
  if (!state.ai || typeof state.ai !== 'object') state.ai = { base: '', model: '', key: '' };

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
    var box = $('#meals');
    var list = dayMeals(state.selected);
    if (!list.length) {
      box.innerHTML = '<div class="empty">Nessun pasto registrato' + (state.selected === TODAY_KEY ? ' oggi' : '') +
        '.<br>Tocca “Aggiungi piatto” per iniziare.</div>';
      return;
    }
    var html = '';
    list.forEach(function (m) {
      var thumb = m.photo
        ? '<div class="meal-thumb"><img src="' + esc(m.photo) + '" alt=""></div>'
        : '<div class="meal-thumb"><svg class="ic"><use href="#i-fork"/></svg></div>';
      html += '<div class="meal" data-id="' + esc(m.id) + '" title="Tocca per rimuovere">' +
        thumb +
        '<div class="meal-main">' +
          '<div class="meal-top"><span class="meal-name">' + esc(m.name) + '</span><span class="meal-time">' + esc(m.time) + '</span></div>' +
          '<div class="meal-kcal">' + Math.round(m.kcal) + ' kcal</div>' +
          '<div class="macro-pills">' + macroPills(m.p, m.f, m.c) + '</div>' +
        '</div></div>';
    });
    box.innerHTML = html;
  }

  function leftText(have, target) {
    var diff = Math.round(target - have);
    if (diff >= 0) return diff + ' g rimanenti';
    return Math.abs(diff) + ' g in eccesso';
  }

  function renderSummary() {
    var plan = computePlan(state.profile);
    var consumed = dayTotals(state.selected);
    consumed.cal = consumed.kcal;

    $('#kcalValue').textContent = consumed.kcal;
    $('#kcalTarget').textContent = plan.target;

    $('#pVal').textContent = consumed.protein + ' g';
    $('#fVal').textContent = consumed.fats + ' g';
    $('#cVal').textContent = consumed.carbs + ' g';

    setLeft($('#pLeft'), consumed.protein, plan.protein);
    setLeft($('#fLeft'), consumed.fats, plan.fats);
    setLeft($('#cLeft'), consumed.carbs, plan.carbs);

    renderRing(consumed, plan);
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
    return (Number(s && s.reps) || 0) >= 20;
  }
  function sportDayStatus(k) {
    var sess = state.sessions.filter(function (s) { return keyOf(new Date(s.ts)) === k; });
    if (!sess.length) {
      var skips = state.skippedWorkouts.filter(function (s) { return keyOf(new Date(s.ts)) === k; });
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
    var sess = state.zenSessions.filter(function (s) { return keyOf(new Date(s.ts)) === k; });
    if (!sess.length) {
      var skips = state.skippedZen.filter(function (s) { return keyOf(new Date(s.ts)) === k; });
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
    var html = '';
    for (var i = -3; i <= 3; i++) {
      var d = addDays(TODAY, i);
      var k = keyOf(d);
      var future = k > TODAY_KEY;
      var status = future ? '' : (statusFn ? statusFn(k) : '');
      html += '<button class="day' + (k === state.selected ? ' sel' : '') + (status ? ' ' + status : '') + (future ? ' future' : '') + '"' +
        (future ? ' disabled' : '') + ' data-key="' + k + '" aria-label="' + DAY_FULL[d.getDay()] + ' ' + d.getDate() + '">' +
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
    var html = '';
    for (var i = -3; i <= 3; i++) {
      var d = addDays(TODAY, i);
      var k = keyOf(d);
      var future = k > TODAY_KEY;
      var status = future ? '' : foodDayStatus(k);
      html += '<button class="day' + (k === state.selected ? ' sel' : '') + (status ? ' ' + status : '') + (future ? ' future' : '') + '"' +
        (future ? ' disabled' : '') + ' data-key="' + k + '" aria-label="' + DAY_FULL[d.getDay()] + ' ' + d.getDate() + '">' +
        '<span class="dnum">' + d.getDate() + '</span>' +
        '<span class="dow">' + DAY_ABBR[d.getDay()] + '</span></button>';
    }
    wrap.innerHTML = html;
  };

  function renderSportDaySessions() {
    var box = $('#sportDaySessions');
    if (!box) return;
    var sess = state.sessions.filter(function (s) { return keyOf(new Date(s.ts)) === state.selected; });
    if (!sess.length) { box.innerHTML = '<div class="empty">Nessuna sessione</div>'; return; }
    var html = '';
    sess.forEach(function (s) {
      html += '<div class="meal"><div class="meal-main"><div class="meal-top"><span class="meal-name">' + esc(s.name || 'Allenamento') + '</span></div>' +
        '<div class="meal-kcal">' + (Number(s.reps) || 0) + ' reps · ' + (Number(s.sets) || 0) + ' serie · ' + (Number(s.minutes) || 0) + ' min</div></div></div>';
    });
    box.innerHTML = html;
  }

  function renderZenDaySessions() {
    var box = $('#zenDaySessions');
    if (!box) return;
    var sess = state.zenSessions.filter(function (s) { return keyOf(new Date(s.ts)) === state.selected; });
    if (!sess.length) { box.innerHTML = '<div class="empty">Nessuna sessione</div>'; return; }
    var html = '';
    sess.forEach(function (s) {
      html += '<div class="meal"><div class="meal-main"><div class="meal-top"><span class="meal-name">' + esc(s.name || 'Yoga') + '</span></div>' +
        '<div class="meal-kcal">' + (Number(s.minutes) || 0) + ' min · ' + (Number(s.count) || 0) + ' asana</div></div></div>';
    });
    box.innerHTML = html;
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
      return '<div class="review-item"><span>' + esc(shorten(it.label, 42)) + '</span><b>' + right + '</b></div>';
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
    aiAnalyze(text).then(function (ai) {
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

  function aiAnalyze(text, cfgOpt) {
    var cfg = cfgOpt || state.ai;
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);
    var system = 'Sei un nutrizionista. Stima calorie e macronutrienti del pasto descritto dall\'utente. Se le quantita non sono indicate, usa porzioni tipiche. Rispondi SOLO con un oggetto JSON valido, senza altro testo, con questa forma: {"nome": "nome breve del pasto", "calorie": numero, "proteine_g": numero, "carboidrati_g": numero, "grassi_g": numero, "voci": [{"nome": "alimento", "grammi": numero, "calorie": numero}]}';
    var headers = { 'Content-Type': 'application/json' };
    if (cfg.key) headers['Authorization'] = 'Bearer ' + cfg.key;
    return fetch(aiChatUrl(cfg.base), {
      method: 'POST',
      headers: headers,
      signal: ctrl.signal,
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: text }
        ]
      })
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) {
        return res.text().then(function (t) {
          var msg = t;
          try {
            var j = JSON.parse(t);
            if (j && j.error && j.error.message) msg = j.error.message;
          } catch (e) { /* plain text error */ }
          throw new Error('HTTP ' + res.status + ' ' + String(msg).replace(/\s+/g, ' ').slice(0, 140));
        });
      }
      return res.json();
    }, function (err) {
      clearTimeout(timer);
      if (err && err.name === 'AbortError') throw new Error('timeout');
      throw new Error(err && err.message ? err.message : 'errore di rete');
    }).then(function (data) {
      var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (Array.isArray(content)) {
        content = content.map(function (c) { return c && c.text ? c.text : ''; }).join('');
      }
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
    var ids = { workout: '#tabWorkout', zen: '#tabZen', food: '#tabFood', sleep: '#tabSleep' };
    if (!ids[tab]) return;
    Object.keys(ids).forEach(function (t) {
      var page = $(ids[t]);
      if (page) page.hidden = t !== tab;
    });
    document.querySelectorAll('#tabbar .tab-btn').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === tab);
    });
    if (tab === 'workout') renderWorkouts();
    if (tab === 'zen') renderZen();
    if (tab === 'sleep') renderSleep();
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
    { key: 'root', label: 'Radice', color: '#ff5d7a' },
    { key: 'sacral', label: 'Sacro', color: '#ffa14a' },
    { key: 'solar', label: 'Plesso solare', color: '#ffd166' },
    { key: 'heart', label: 'Cuore', color: '#5ee08a' },
    { key: 'throat', label: 'Gola', color: '#5aa9ff' },
    { key: 'thirdEye', label: 'Terzo occhio', color: '#8b7cff' },
    { key: 'crown', label: 'Corona', color: '#e17bff' }
  ];

  var SPORT_CATALOG = [
    { name: 'Push up', img: '💪', w: { chest: .35, back: .05, shoulders: .15, arms: .25, core: .15, legs: .05 } },
    { name: 'Squat', img: '🦵', w: { chest: 0, back: .05, shoulders: 0, arms: 0, core: .15, legs: .8 } },
    { name: 'Pull up', img: '🏋️', w: { chest: 0, back: .55, shoulders: .1, arms: .25, core: .1, legs: 0 } },
    { name: 'Lunges', img: '🚶', w: { chest: 0, back: .05, shoulders: 0, arms: 0, core: .15, legs: .8 } },
    { name: 'Dips', img: '🪜', w: { chest: .25, back: .05, shoulders: .15, arms: .4, core: .1, legs: .05 } },
    { name: 'Plank', img: '🧱', w: { chest: 0, back: .05, shoulders: .1, arms: .05, core: .65, legs: .15 } },
    { name: 'Crunches', img: '🔄', w: { chest: 0, back: 0, shoulders: 0, arms: 0, core: .9, legs: .1 } },
    { name: 'Glute bridge', img: '🌉', w: { chest: 0, back: .1, shoulders: 0, arms: 0, core: .25, legs: .65 } },
    { name: 'Pike push up', img: '🤸', w: { chest: .05, back: .05, shoulders: .4, arms: .25, core: .2, legs: .05 } },
    { name: 'Mountain climbers', img: '⛰️', w: { chest: .05, back: .05, shoulders: .15, arms: .1, core: .35, legs: .3 } },
    { name: 'Burpees', img: '🔥', w: { chest: .2, back: .05, shoulders: .1, arms: .1, core: .2, legs: .35 } },
    { name: 'Calf raises', img: '🦶', w: { chest: 0, back: 0, shoulders: 0, arms: 0, core: .05, legs: .95 } }
  ];
  var ZEN_CATALOG = [
    { name: 'Padmasana (Lotus)', img: '🪷', w: { root: .2, sacral: .15, solar: .1, heart: .1, throat: .1, thirdEye: .45, crown: .35 } },
    { name: 'Vrksasana (Tree)', img: '🌳', w: { root: .55, sacral: 0, solar: 0, heart: .25, throat: 0, thirdEye: 0, crown: .2 } },
    { name: 'Virabhadrasana I (Warrior I)', img: '⚔️', w: { root: .5, sacral: 0, solar: .3, heart: .2, throat: 0, thirdEye: 0, crown: 0 } },
    { name: 'Virabhadrasana II (Warrior II)', img: '⚔️', w: { root: .55, sacral: .25, solar: .2, heart: 0, throat: 0, thirdEye: 0, crown: 0 } },
    { name: 'Virabhadrasana III (Warrior III)', img: '⚔️', w: { root: .35, sacral: 0, solar: .4, heart: 0, throat: 0, thirdEye: .25, crown: 0 } },
    { name: 'Malasana (Garland)', img: '🪷', w: { root: .4, sacral: .45, solar: .15, heart: 0, throat: 0, thirdEye: 0, crown: 0 } },
    { name: 'Balasana (Child pose)', img: '👶', w: { root: .4, sacral: 0, solar: 0, heart: .25, throat: .15, thirdEye: .45, crown: 0 } },
    { name: 'Bhujangasana (Cobra)', img: '🐍', w: { root: 0, sacral: .5, solar: .2, heart: .3, throat: 0, thirdEye: 0, crown: 0 } },
    { name: 'Adho Mukha Svanasana (Downward dog)', img: '🐕', w: { root: .35, sacral: 0, solar: 0, heart: 0, throat: .4, thirdEye: .25, crown: 0 } },
    { name: 'Surya Namaskar (Sun salutation)', img: '☀️', w: { root: 0, sacral: .33, solar: 0, heart: .23, throat: .44, thirdEye: 0, crown: 0 } },
    { name: 'Trikonasana (Triangle)', img: '🔺', w: { root: .3, sacral: .5, solar: .2, heart: 0, throat: 0, thirdEye: 0, crown: 0 } },
    { name: 'Setu Bandhasana (Bridge)', img: '🌉', w: { root: 0, sacral: 0, solar: .4, heart: .35, throat: .25, thirdEye: 0, crown: 0 } },
    { name: 'Paschimottanasana (Seated forward bend)', img: '🧘', w: { root: .2, sacral: .5, solar: 0, heart: 0, throat: 0, thirdEye: .3, crown: 0 } },
    { name: 'Sirsasana (Headstand)', img: '🙃', w: { root: 0, sacral: 0, solar: .1, heart: 0, throat: 0, thirdEye: .3, crown: .6 } },
    { name: 'Sukhasana (Easy pose)', img: '🧘', w: { root: .4, sacral: 0, solar: 0, heart: .2, throat: 0, thirdEye: .2, crown: .2 } }
  ];

  var MUSCLE_MAP = [
    { a: ['push up', 'push-up', 'pushup', 'piegamenti', 'piegamento'], w: { chest: .55, shoulders: .15, arms: .2, core: .1 } },
    { a: ['bench press', 'panca piana', 'incline bench', 'dumbbell bench', 'chest press', 'chest fly', 'cable fly', 'pec deck', 'croci'], w: { chest: .7, shoulders: .15, arms: .15 } },
    { a: ['dip', 'dips', 'parallele'], w: { chest: .5, arms: .4, shoulders: .1 } },
    { a: ['close grip bench'], w: { arms: .5, chest: .35, shoulders: .15 } },
    { a: ['pull up', 'pull-up', 'pullup', 'trazioni', 'lat pulldown', 'lat machine'], w: { back: .72, arms: .2, core: .08 } },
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
    var cat = kind === 'muscle' ? SPORT_CATALOG : ZEN_CATALOG;
    for (var i = 0; i < cat.length; i++) {
      var ck = mapKey(cat[i].name);
      if (key === ck || key.indexOf(ck) !== -1 || ck.indexOf(key) !== -1) return cat[i];
    }
    return null;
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
    var c = cfg || state.ai;
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, ms || 20000);
    var headers = { 'Content-Type': 'application/json' };
    if (c.key) headers['Authorization'] = 'Bearer ' + c.key;
    return fetch(aiChatUrl(c.base), {
      method: 'POST',
      headers: headers,
      signal: ctrl.signal,
      body: JSON.stringify({
        model: c.model,
        temperature: 0.1,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ]
      })
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }, function (err) {
      clearTimeout(timer);
      throw err;
    }).then(function (data) {
      var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (Array.isArray(content)) content = content.map(function (x) { return x && x.text ? x.text : ''; }).join('');
      var j = extractJson(content);
      if (!j) throw new Error('risposta del modello non valida');
      return j;
    });
  }

  var aiPending = {};
  function aiAskWeights(kind, name) {
    var keys = (kind === 'muscle' ? MUSCLES : CHAKRAS).map(function (x) { return x.key; });
    var sys = kind === 'muscle'
      ? 'Sei un preparatore atletico. Indica quanto un esercizio allena ogni gruppo muscolare. Rispondi SOLO con un oggetto JSON valido, senza altro testo, con le chiavi ' + keys.join(', ') + ' e valori numerici da 0 a 1, con somma 1.'
      : 'Sei un insegnante di yoga. Indica quanto un asana attiva ogni chakra. Rispondi SOLO con un oggetto JSON valido, senza altro testo, con le chiavi ' + keys.join(', ') + ' e valori numerici da 0 a 1, con somma 1.';
    return aiJsonChat(sys, String(name), state.ai, 20000).then(function (j) {
      var w = {}, any = false, sum = 0;
      keys.forEach(function (k) {
        var v = Number(j[k]);
        if (isFinite(v) && v > 0) { w[k] = v; sum += v; any = true; }
      });
      if (!any || sum <= 0) throw new Error('empty');
      keys.forEach(function (k) { w[k] = (w[k] || 0) / sum; });
      return w;
    });
  }

  function queueAiMap(kind, name) {
    var key = mapKey(name);
    if (!key || !aiConfigured()) return;
    var id = kind + ':' + key;
    if (aiPending[id] || aiMapGet(kind, name) || localKnown(kind, name)) return;
    aiPending[id] = true;
    aiAskWeights(kind, name).then(function (w) {
      if (!isPlainObject(state.aimap)) state.aimap = { muscle: {}, chakra: {} };
      if (!isPlainObject(state.aimap[kind])) state.aimap[kind] = {};
      state.aimap[kind][key] = w;
      saveJSON(KEY_AIMAP, state.aimap);
      updateFocusChips();
      renderWorkouts();
      renderZen();
    }, function () { /* keep the local estimate */ });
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

  function drawRadar(svg, axes, values, opts) {
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var W = 320, H = 260, cx = 160, cy = 130, R = 86, n = axes.length;
    var max = 0;
    values.forEach(function (v) { if (v > max) max = v; });
    var gid = 'rg-' + opts.id;
    var defs = svgEl('defs');
    var lg = svgEl('linearGradient', { id: gid, x1: '0', y1: '0', x2: '1', y2: '1' });
    lg.appendChild(svgEl('stop', { offset: '0', 'stop-color': opts.c1, 'stop-opacity': '.45' }));
    lg.appendChild(svgEl('stop', { offset: '1', 'stop-color': opts.c2, 'stop-opacity': '.18' }));
    defs.appendChild(lg);
    svg.appendChild(defs);

    // grid rings (lighter)
    for (var ring = 4; ring >= 1; ring--) {
      var rr = R * ring / 4, pts = [];
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / n;
        pts.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
      }
      svg.appendChild(svgEl('polygon', { points: pts.join(' '), fill: ring === 4 ? 'rgba(255,255,255,.012)' : 'none', stroke: ring === 4 ? '#262d36' : '#1e242c', 'stroke-width': ring === 4 ? '1.2' : '0.8' }));
    }
    // axes (very light)
    for (i = 0; i < n; i++) {
      a = -Math.PI / 2 + i * 2 * Math.PI / n;
      svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: (cx + R * Math.cos(a)).toFixed(1), y2: (cy + R * Math.sin(a)).toFixed(1), stroke: '#1e242c', 'stroke-width': '0.8' }));
      var lx = cx + (R + 22) * Math.cos(a), ly = cy + (R + 22) * Math.sin(a);
      var cos = Math.cos(a);
      var anchor = Math.abs(cos) < 0.22 ? 'middle' : (cos > 0 ? 'start' : 'end');
      var t = svgEl('text', { x: lx.toFixed(1), y: (ly + 3.5).toFixed(1), 'text-anchor': anchor, fill: max > 0 && values[i] / max > 0.5 ? axes[i].color : '#7a8490', 'font-size': '10.5', 'font-weight': '700' });
      t.textContent = axes[i].label;
      svg.appendChild(t);
    }
    if (max > 0) {
      var poly = [];
      for (i = 0; i < n; i++) {
        var f = values[i] / max;
        if (values[i] > 0) f = Math.max(0.05, f);
        var ang = -Math.PI / 2 + i * 2 * Math.PI / n;
        var r = R * f;
        poly.push((cx + r * Math.cos(ang)).toFixed(1) + ',' + (cy + r * Math.sin(ang)).toFixed(1));
      }
      svg.appendChild(svgEl('polygon', { points: poly.join(' '), fill: 'url(#' + gid + ')', stroke: opts.c1, 'stroke-width': '2', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    } else {
      var hint = svgEl('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', fill: '#6f7883', 'font-size': '11.5' });
      hint.textContent = opts.empty || 'Nessun dato';
      svg.appendChild(hint);
    }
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
    var lineStr = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var areaD;
    if (n === 1) {
      areaD = 'M ' + coords[0].x.toFixed(1) + ' ' + baseY + ' L ' + coords[0].x.toFixed(1) + ' ' + coords[0].y.toFixed(1) + ' L ' + (coords[0].x + 6).toFixed(1) + ' ' + coords[0].y.toFixed(1) + ' L ' + (coords[0].x + 6).toFixed(1) + ' ' + baseY + ' Z';
      svg.appendChild(svgEl('path', { d: areaD, fill: 'url(#' + gid + ')' }));
      svg.appendChild(svgEl('line', { x1: (coords[0].x - 26).toFixed(1), y1: coords[0].y.toFixed(1), x2: coords[0].x.toFixed(1), y2: coords[0].y.toFixed(1), stroke: opts.c1, 'stroke-width': '2.6', 'stroke-linecap': 'round' }));
    } else {
      areaD = 'M ' + coords[0].x.toFixed(1) + ' ' + baseY + ' L ' + coords.map(function (c) { return c.x.toFixed(1) + ' ' + c.y.toFixed(1); }).join(' L ') + ' L ' + coords[n - 1].x.toFixed(1) + ' ' + baseY + ' Z';
      svg.appendChild(svgEl('path', { d: areaD, fill: 'url(#' + gid + ')' }));
      svg.appendChild(svgEl('polyline', { points: lineStr, fill: 'none', stroke: opts.c1, 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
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

  state.workouts.forEach(function (r) { r.exercises = (r.exercises || []).map(normEx); });
  state.zen.forEach(function (r) {
    r.asanas = (r.asanas || []).map(function (a) {
      return { id: a.id || ('a' + Math.random().toString(36).slice(2, 8)), name: String(a.name || 'Asana'), minutes: Math.max(0.5, Number(a.minutes) || 2) };
    });
  });

  function muscleTotals() {
    var tot = {};
    MUSCLES.forEach(function (m) { tot[m.key] = 0; });
    state.sessions.forEach(function (s) {
      (s.exercises || []).forEach(function (ex) {
        var w = weightsFor('muscle', ex.name);
        queueAiMap('muscle', ex.name);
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
        queueAiMap('chakra', a.name);
        var mins = Number(a.minutes) || 0;
        CHAKRAS.forEach(function (c) { tot[c.key] += mins * (w[c.key] || 0); });
      });
    });
    return tot;
  }

  function renderWorkouts() {
    renderSportWeek();
    renderSportDaySessions();
    renderSportCharts();
    renderRoutineList();
    state.workouts.forEach(function (r) {
      (r.exercises || []).forEach(function (ex) { queueAiMap('muscle', ex.name); });
    });
  }

  function renderSportCharts() {
    var tot = muscleTotals();
    var arr = MUSCLES.map(function (m) { return tot[m.key]; });
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    drawRadar($('#muscleRadar'), MUSCLES, arr, { id: 'muscle', c1: '#5aa9ff', c2: '#a78bfa', empty: 'Registra un allenamento per vedere i muscoli' });
    var legend = $('#muscleLegend');
    if (legend) {
      legend.innerHTML = MUSCLES.map(function (m, i) {
        var pct = sum > 0 ? Math.round(arr[i] / sum * 100) : 0;
        return '<span class="leg-item' + (pct ? '' : ' off') + '"><i style="background:' + m.color + '"></i>' + m.label + ' <b>' + pct + '%</b></span>';
      }).join('');
    }
    var totalReps = 0, totalSets = 0, totalMin = 0;
    state.sessions.forEach(function (s) {
      totalReps += Number(s.reps) || 0;
      totalSets += Number(s.sets) || 0;
      totalMin += Number(s.minutes) || 0;
    });
    var nS = state.sessions.length;
    $('#muscleSub').textContent = nS ? nS + ' allenamento' + (nS === 1 ? '' : 'i') + ' confermato' + (nS === 1 ? '' : 'i') + ' · ' + totalSets + ' serie' : 'Nessun allenamento confermato';
    $('#repsTotal').textContent = totalReps;
    $('#repsSub').textContent = totalSets + ' serie · ' + totalMin + ' min totali';
    var sorted = state.sessions.slice().sort(function (a, b) { return a.ts - b.ts; });
    var cum = 0;
    var series = sorted.map(function (s) { cum += Number(s.reps) || 0; return { label: shortDate(s.ts), v: cum }; });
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
    return parts.join(' · ');
  }

  function renderRoutineList() {
    var box = $('#routineList');
    if (!box) return;
    if (!state.workouts.length) {
             box.innerHTML = '<div class="empty">Nessuna routine.<br>Tocca “Nuova routine” per crearne una.</div>';
      return;
    }
    box.innerHTML = state.workouts.map(function (r) {
      var rows = (r.exercises || []).map(function (ex) {
        return '<div class="ex-row"><span>' + esc(ex.name) + '</span><b>' + esc(exMeta(ex)) + '</b></div>';
      }).join('');
      var n = (r.exercises || []).length, ns = 0;
      (r.exercises || []).forEach(function (ex) { ns += (ex.sets || []).length; });
      return '<div class="routine" data-id="' + esc(r.id) + '">' +
        '<div class="routine-head"><div class="routine-info"><div class="routine-name">' + esc(r.name) + '</div>' +
        '<div class="routine-count">' + n + ' exercise' + (n === 1 ? '' : 's') + ' · ' + ns + ' sets</div></div>' +
        '<div class="routine-actions"><button class="routine-go">Start</button><button class="routine-skip">Salta</button><button class="routine-del">Delete</button></div></div>' +
        '<div class="ex-list">' + rows + '</div></div>';
    }).join('');
  }

  /* Routine editor */

  var routineScreen = $('#routineScreen');
  var routineDraft = [];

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
        '<button class="ex-remove" aria-label="Remove"><svg class="ic"><use href="#i-close"/></svg></button></div>';
    }).join('');
  }

  function openRoutine() {
    routineDraft = [];
    $('#rName').value = '';
    $('#exName').value = '';
    $('#exSets').value = '3';
    $('#exRest').value = '90';
    $('#exNote').value = '';
    $('#exFocus').textContent = 'Auto';
    if ($('#exChips')) $('#exChips').innerHTML = '';
    $('#exErr').hidden = true;
    $('#routineErr').hidden = true;
    $('#exSetsWrap').innerHTML = '';
    buildSetRows(3);
    renderRoutineDraft();
    routineScreen.classList.add('on');
    routineScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { $('#rName').focus(); }, 260);
  }

  function closeRoutine() {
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
    queueAiMap('muscle', name);
    routineDraft.push({
      id: 'e' + Date.now() + Math.floor(Math.random() * 1000),
      name: shorten(name, 40),
      rest: Math.round(num($('#exRest').value)) || 0,
      note: shorten($('#exNote').value.trim(), 60),
      sets: sets
    });
    $('#exName').value = '';
    $('#exNote').value = '';
    $('#exSets').value = '3';
    $('#exFocus').textContent = 'Auto';
    $('#exSetsWrap').innerHTML = '';
    buildSetRows(3);
    $('#exName').focus();
    renderRoutineDraft();
  }

  function saveRoutine() {
    var errEl = $('#routineErr');
    errEl.hidden = true;
    var name = $('#rName').value.trim();
         if (!name) { errEl.textContent = 'Scrivi un nome per la routine.'; errEl.hidden = false; return; }
    if (!routineDraft.length) { errEl.textContent = 'Aggiungi almeno un esercizio.'; errEl.hidden = false; return; }
    state.workouts.push({
      id: 'r' + Date.now() + Math.floor(Math.random() * 1000),
      name: shorten(name, 40),
      exercises: routineDraft.slice()
    });
    saveJSON(KEY_WORKOUTS, state.workouts);
    closeRoutine();
    renderWorkouts();
  }

  /* Workout session */

  var wSessionScreen = $('#wSession');
  var wActive = null;
  var wClockInt = null;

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
    wActive = { routineId: r.id, name: r.name, start: Date.now(), exercises: [] };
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
  }

  function updateWClock() {
    if (!wActive) return;
    var s = Math.max(0, Math.floor((Date.now() - wActive.start) / 1000));
    var m = Math.floor(s / 60);
    $('#wSessTimer').textContent = pad(m) + ':' + pad(s % 60);
  }

  function closeWSession() {
    wActive = null;
    if (wClockInt) { clearInterval(wClockInt); wClockInt = null; }
    wSessionScreen.classList.remove('on');
    wSessionScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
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
      if (ex.rest) info.push('Rest ' + fmtSecShort(ex.rest));
      if (ex.note) info.push(ex.note);
      return '<div class="sess-ex" data-ex="' + ei + '">' +
        '<div class="sess-ex-head"><div class="sess-ex-name">' + esc(ex.name) + '</div>' +
        '<button class="ex-all">All ✓</button></div>' +
        (info.length ? '<div class="sess-ex-meta">' + esc(info.join(' · ')) + '</div>' : '') +
        '<div class="set-head"><span>Set</span><span>Prev</span><span>Kg</span><span>Reps</span><span>Time</span><span></span></div>' +
        rows +
        '<button class="add-set" data-ex="' + ei + '">+ Add set</button>' +
        '</div>';
    }).join('');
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
        totalReps += s.reps || 0;
        totalVol += (s.kg || 0) * (s.reps || 0);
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
    state.sessions.push({
      id: 'w' + now, ts: now, routineId: wActive.routineId, name: wActive.name,
      exercises: exercises, sets: totalSets, reps: totalReps, volume: Math.round(totalVol),
      minutes: Math.max(1, Math.round((now - wActive.start) / 60000)), full: full
    });
    saveJSON(KEY_SESSIONS, state.sessions);
    exercises.forEach(function (ex) { queueAiMap('muscle', ex.name); });
    closeWSession();
    renderWorkouts();
  }

  function skipWorkout(r) {
    var now = Date.now();
    state.skippedWorkouts.push({ id: 'wsk' + now, ts: now, routineId: r.id, name: r.name });
    saveJSON(KEY_SKIPPED_WORKOUTS, state.skippedWorkouts);
    renderSportWeek();
    renderWorkouts();
  }

  /* ---------------- Zen: routines and sessions ---------------- */

  function renderZen() {
    renderZenWeek();
    renderZenDaySessions();
    renderZenCharts();
    renderZenList();
    state.zen.forEach(function (r) {
      (r.asanas || []).forEach(function (a) { queueAiMap('chakra', a.name); });
    });
  }

  function renderZenCharts() {
    var tot = chakraTotals();
    var arr = CHAKRAS.map(function (c) { return tot[c.key]; });
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    drawRadar($('#zenRadar'), CHAKRAS, arr, { id: 'chakra', c1: '#c084fc', c2: '#ff7ac8', empty: 'Fai yoga per equilibrare i chakra' });
    var legend = $('#chakraLegend');
    if (legend) {
      legend.innerHTML = CHAKRAS.map(function (c, i) {
        var pct = sum > 0 ? Math.round(arr[i] / sum * 100) : 0;
        return '<span class="leg-item' + (pct ? '' : ' off') + '"><i style="background:' + c.color + '"></i>' + c.label + ' <b>' + pct + '%</b></span>';
      }).join('');
    }
    var totalMin = 0;
    state.zenSessions.forEach(function (s) { totalMin += Number(s.minutes) || 0; });
    var nS = state.zenSessions.length;
    $('#chakraSub').textContent = nS ? nS + ' sessione' + (nS === 1 ? '' : 'i') + ' confermat' + (nS === 1 ? 'a' : 'e') : 'Nessuna sessione yoga confermata';
    $('#zenTimeTotal').textContent = Math.round(totalMin) + ' min';
    $('#zenTimeSub').textContent = nS + ' sessione' + (nS === 1 ? '' : 'i') + ' confermat' + (nS === 1 ? 'a' : 'e');
    var sorted = state.zenSessions.slice().sort(function (a, b) { return a.ts - b.ts; });
    var cum = 0;
    var series = sorted.map(function (s) { cum += Number(s.minutes) || 0; return { label: shortDate(s.ts), v: cum }; });
    drawStock($('#zenChart'), series, { id: 'zen', c1: '#c084fc', c2: '#ffffff', empty: 'Termina una sessione yoga per iniziare la linea', fmt: function (v) { return Math.round(v) + ' min'; } });
  }

  function renderZenList() {
    var box = $('#zenList');
    if (!box) return;
    if (!state.zen.length) {
             box.innerHTML = '<div class="empty">Nessuna routine yoga.<br>Tocca “Nuova routine yoga” per crearne una.</div>';
      return;
    }
    box.innerHTML = state.zen.map(function (r) {
      var rows = (r.asanas || []).map(function (a) {
        return '<div class="ex-row"><span>' + esc(a.name) + '</span><b>' + esc(a.minutes) + ' min</b></div>';
      }).join('');
      var n = (r.asanas || []).length, mins = 0;
      (r.asanas || []).forEach(function (a) { mins += Number(a.minutes) || 0; });
      return '<div class="routine zen" data-id="' + esc(r.id) + '">' +
        '<div class="routine-head"><div class="routine-info"><div class="routine-name">' + esc(r.name) + '</div>' +
        '<div class="routine-count">' + n + ' asana' + (n === 1 ? '' : 's') + ' · ' + Math.round(mins) + ' min</div></div>' +
        '<div class="routine-actions"><button class="routine-go">Start</button><button class="routine-skip">Salta</button><button class="routine-del">Delete</button></div></div>' +
        '<div class="ex-list">' + rows + '</div></div>';
    }).join('');
  }

  /* Yoga routine editor */

  var zenScreen = $('#zenScreen');
  var zenDraft = [];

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
        '<div class="ex-meta">' + esc(a.minutes) + ' min</div></div>' +
        '<button class="ex-remove" aria-label="Remove"><svg class="ic"><use href="#i-close"/></svg></button></div>';
    }).join('');
  }

  function openZen() {
    zenDraft = [];
    $('#zName').value = '';
    $('#asanaName').value = '';
    $('#asanaMin').value = '2';
    $('#asanaFocus').textContent = 'Auto';
    if ($('#asanaChips')) $('#asanaChips').innerHTML = '';
    $('#asanaErr').hidden = true;
    $('#zenErr').hidden = true;
    renderZenDraft();
    zenScreen.classList.add('on');
    zenScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { $('#zName').focus(); }, 260);
  }

  function closeZen() {
    zenScreen.classList.remove('on');
    zenScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function addAsana() {
    var errEl = $('#asanaErr');
    errEl.hidden = true;
    var name = $('#asanaName').value.trim();
         if (!name) { errEl.textContent = 'Scrivi il nome dell\'asana.'; errEl.hidden = false; return; }
    var minutes = num($('#asanaMin').value);
         if (!(minutes >= 0.5 && minutes <= 120)) { errEl.textContent = 'La tenuta deve essere tra 0.5 e 120 minuti.'; errEl.hidden = false; return; }
    minutes = Math.round(minutes * 2) / 2;
    queueAiMap('chakra', name);
    zenDraft.push({ id: 'a' + Date.now() + Math.floor(Math.random() * 1000), name: shorten(name, 40), minutes: minutes });
    $('#asanaName').value = '';
    $('#asanaMin').value = '2';
    $('#asanaFocus').textContent = 'Auto';
    $('#asanaName').focus();
    renderZenDraft();
  }

  function saveZen() {
    var errEl = $('#zenErr');
    errEl.hidden = true;
    var name = $('#zName').value.trim();
         if (!name) { errEl.textContent = 'Scrivi un nome per la routine.'; errEl.hidden = false; return; }
    if (!zenDraft.length) { errEl.textContent = 'Aggiungi almeno un asana.'; errEl.hidden = false; return; }
    state.zen.push({ id: 'z' + Date.now() + Math.floor(Math.random() * 1000), name: shorten(name, 40), asanas: zenDraft.slice() });
    saveJSON(KEY_ZEN, state.zen);
    closeZen();
    renderZen();
  }

  /* Yoga session */

  var zSessionScreen = $('#zSession');
  var zActive = null;

  function startZen(r) {
    zActive = {
      routineId: r.id, name: r.name, ts: Date.now(),
      asanas: (r.asanas || []).map(function (a) { return { name: a.name, minutes: Number(a.minutes) || 2, done: false }; })
    };
    $('#zSessName').textContent = r.name;
    $('#zSessErr').hidden = true;
    renderZSession();
    zSessionScreen.classList.add('on');
    zSessionScreen.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeZSession() {
    zActive = null;
    zSessionScreen.classList.remove('on');
    zSessionScreen.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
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
        '<input class="z-min" type="number" inputmode="decimal" min="0.5" step="0.5" value="' + a.minutes + '">' +
        '<button class="set-check' + (a.done ? ' on' : '') + '" aria-label="Confirm asana"><svg class="ic"><use href="#i-check"/></svg></button>' +
        '</div>';
    }).join('');
    updateZClock();
  }

  function updateZClock() {
    if (!zActive) return;
    var mins = 0;
    zActive.asanas.forEach(function (a) { if (a.done) mins += Number(a.minutes) || 0; });
    $('#zSessTimer').textContent = Math.round(mins) + ' min';
  }

  function finishZen() {
    if (!zActive) return;
    var errEl = $('#zSessErr');
    errEl.hidden = true;
    var done = zActive.asanas.filter(function (a) { return a.done; });
    if (!done.length) {        errEl.textContent = 'Conferma almeno un asana con ✓ prima di terminare.'; errEl.hidden = false; return; }
    var total = 0;
    done.forEach(function (a) { total += Number(a.minutes) || 0; });
    var now = Date.now();
    var full = done.length >= (zActive.asanas || []).length && (zActive.asanas || []).length > 0;
    state.zenSessions.push({
      id: 'zs' + now, ts: now, routineId: zActive.routineId, name: zActive.name,
      asanas: done.map(function (a) { return { name: a.name, minutes: Number(a.minutes) || 0 }; }),
      minutes: total, count: done.length, full: full
    });
    saveJSON(KEY_ZEN_SESSIONS, state.zenSessions);
    done.forEach(function (a) { queueAiMap('chakra', a.name); });
    closeZSession();
    renderZen();
  }

  function skipZen(r) {
    var now = Date.now();
    state.skippedZen.push({ id: 'zsk' + now, ts: now, routineId: r.id, name: r.name });
    saveJSON(KEY_SKIPPED_ZEN, state.skippedZen);
    renderZenWeek();
    renderZen();
  }

  /* ---------------- Sport & Zen: events ---------------- */

  function bindSportZen() {
    $('#newRoutine').addEventListener('click', openRoutine);
    $('#routineClose').addEventListener('click', closeRoutine);
    $('#exAdd').addEventListener('click', addExercise);
    $('#routineSave').addEventListener('click', saveRoutine);

    $('#exSets').addEventListener('input', function () { buildSetRows(num($('#exSets').value) || 1); });
    $('#exName').addEventListener('input', function () {
      var v = $('#exName').value.trim();
      queueAiMap('muscle', v);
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
      queueAiMap('muscle', name);
      $('#exFocus').textContent = focusLabel('muscle', name);
      updateChips('muscle');
      $('#exSets').focus();
    });

    $('#rExercises').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.ex-remove');
      if (!btn) return;
      var item = btn.closest('.ex-item');
      if (!item) return;
      var id = item.getAttribute('data-id');
      routineDraft = routineDraft.filter(function (ex) { return ex.id !== id; });
      renderRoutineDraft();
    });

    $('#routineList').addEventListener('click', function (ev) {
      var card = ev.target.closest('.routine');
      if (!card) return;
      var id = card.getAttribute('data-id');
      var r = state.workouts.find(function (x) { return x.id === id; });
      if (!r) return;
      if (ev.target.closest('.routine-go')) { startWorkout(r); return; }
      if (ev.target.closest('.routine-skip')) { skipWorkout(r); return; }
      if (!ev.target.closest('.routine-del')) return;
      if (!window.confirm('Delete routine "' + r.name + '"? This cannot be undone.')) return;
      state.workouts = state.workouts.filter(function (x) { return x.id !== id; });
      saveJSON(KEY_WORKOUTS, state.workouts);
      renderWorkouts();
    });

    $('#wSessClose').addEventListener('click', closeWSession);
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
    $('#newZen').addEventListener('click', openZen);
    $('#zenClose').addEventListener('click', closeZen);
    $('#asanaAdd').addEventListener('click', addAsana);
    $('#zenSave').addEventListener('click', saveZen);
    $('#asanaName').addEventListener('input', function () {
      var v = $('#asanaName').value.trim();
      queueAiMap('chakra', v);
      $('#asanaFocus').textContent = v ? focusLabel('chakra', v) : 'Auto';
      updateChips('chakra');
    });

    function renderZenCatalog() {
      var box = $('#zenCatalog');
      if (!box) return;
      box.innerHTML = ZEN_CATALOG.map(function (c) {
        return '<button type="button" class="cat-item zen" data-name="' + esc(c.name) + '">' +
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
      queueAiMap('chakra', name);
      $('#asanaFocus').textContent = focusLabel('chakra', name);
      updateChips('chakra');
      $('#asanaMin').focus();
    });

    $('#zAsanas').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.ex-remove');
      if (!btn) return;
      var item = btn.closest('.ex-item');
      if (!item) return;
      var id = item.getAttribute('data-id');
      zenDraft = zenDraft.filter(function (a) { return a.id !== id; });
      renderZenDraft();
    });

    $('#zenList').addEventListener('click', function (ev) {
      var card = ev.target.closest('.routine');
      if (!card) return;
      var id = card.getAttribute('data-id');
      var r = state.zen.find(function (x) { return x.id === id; });
      if (!r) return;
      if (ev.target.closest('.routine-go')) { startZen(r); return; }
      if (ev.target.closest('.routine-skip')) { skipZen(r); return; }
      if (!ev.target.closest('.routine-del')) return;
      if (!window.confirm('Delete yoga routine "' + r.name + '"? This cannot be undone.')) return;
      state.zen = state.zen.filter(function (x) { return x.id !== id; });
      saveJSON(KEY_ZEN, state.zen);
      renderZen();
    });

    $('#zSessClose').addEventListener('click', closeZSession);
    $('#zSessFinish').addEventListener('click', finishZen);

    $('#zSessList').addEventListener('input', function (ev) {
      if (!zActive) return;
      var row = ev.target.closest('.set-row');
      if (!row) return;
      var a = zActive.asanas[Number(row.getAttribute('data-asana'))];
      if (!a) return;
      if (ev.target.classList.contains('z-min')) {
        a.minutes = Math.max(0.5, num(ev.target.value) || 0.5);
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

  function updateSleepTick() {
    var start = sleepStart();
    if (!start) return;
    $('#sleepTime').textContent = fmtHMS(Date.now() - start);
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
      return '<div class="sleep-row" data-id="' + esc(s.id) + '" title="Tocca per rimuovere">' +
        '<div><div class="sl-day">' + fmtDay(s.start) + '</div>' +
        '<div class="sl-time">' + range + '</div></div>' +
        '<div class="sl-dur">' + fmtDurShort(s.minutes) + '</div></div>';
    }).join('');
  }

  function toggleSleep() {
    if (sleepRunning()) {
      var start = sleepStart();
      var end = Date.now();
      if (end < start) end = start;
      var minutes = Math.max(1, Math.round((end - start) / 60000));
      state.sleep.push({ id: 's' + Date.now(), start: start, end: end, minutes: minutes });
      saveJSON(KEY_SLEEP, state.sleep);
      state.sleepActive = null;
      try { localStorage.removeItem(KEY_SLEEP_ACTIVE); } catch (e) { /* blocked */ }
      startSleepTick();
      renderSleep();
      return;
    }
    state.sleepActive = { start: Date.now() };
    saveJSON(KEY_SLEEP_ACTIVE, state.sleepActive);
    startSleepTick();
    renderSleep();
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

  /* ---------------- Events ---------------- */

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

  $('#tabbar').addEventListener('click', function (ev) {
    var b = ev.target.closest('.tab-btn');
    if (b) switchTab(b.getAttribute('data-tab'));
  });

  bindSportZen();

  $('#sleepBtn').addEventListener('click', toggleSleep);

  $('#sleepList').addEventListener('click', function (ev) {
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

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if (profileScreen.classList.contains('on')) closeProfile();
    else if (wSessionScreen.classList.contains('on')) closeWSession();
    else if (zSessionScreen.classList.contains('on')) closeZSession();
    else if (routineScreen.classList.contains('on')) closeRoutine();
    else if (zenScreen.classList.contains('on')) closeZen();
    else if (logScreen.classList.contains('on')) closeLog();
    else closeSheet();
  });

  /* ---------------- Boot ---------------- */

  buildTicks();
  renderAll();
  renderWorkouts();
  renderZen();
  renderSleep();
  startSleepTick();

  // Delegated click handler for any week strip day.
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.week .day') : null;
    if (!btn) return;
    var k = btn.getAttribute('data-key');
    if (!k || k > TODAY_KEY || btn.hasAttribute('disabled')) return;
    state.selected = k;
    renderAll();
    if (typeof renderWorkouts === 'function') renderWorkouts();
    if (typeof renderZen === 'function') renderZen();
    if (typeof renderSleep === 'function') renderSleep();
  });

  // Expose a small API for tests and future Mika integration.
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
    renderSleep: renderSleep
  };
})();
