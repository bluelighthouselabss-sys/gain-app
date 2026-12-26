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
  var DAY_ABBR = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  var DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
    selected: TODAY_KEY,
    pendingPhoto: null,
    pendingReview: null
  };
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
    if (key === TODAY_KEY) return 'Today';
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
      box.innerHTML = '<div class="empty">No meals logged' + (state.selected === TODAY_KEY ? ' today' : '') +
        '.<br>Tap “Add a dish” to start.</div>';
      return;
    }
    var html = '';
    list.forEach(function (m) {
      var thumb = m.photo
        ? '<div class="meal-thumb"><img src="' + esc(m.photo) + '" alt=""></div>'
        : '<div class="meal-thumb"><svg class="ic"><use href="#i-fork"/></svg></div>';
      html += '<div class="meal" data-id="' + esc(m.id) + '" title="Tap to remove">' +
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
    if (diff >= 0) return diff + ' g left';
    return Math.abs(diff) + ' g over';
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
      ? 'Describe the meal in words: AI estimates calories and macros'
      : 'Specify your serving and meal ingredients to calculate calories and macros';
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
    if (rev.unknown && rev.unknown.length) msgs.push('Not counted: ' + rev.unknown.join(', ') + '.');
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
      showLogError(what + 'Try with simple names, for example: 150 g chicken breast, 200 g pasta, 1 banana.');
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
      showLogError('Write what you ate first, for example: 2 eggs, 100 g oats, 1 banana.');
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
    btn.textContent = 'Analysing with AI…';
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
        showReview(rev, 'AI not available (' + why + '). Used the local food database.');
      } else {
        showLogError('AI not available (' + why + ').');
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
    sel.innerHTML = S.ACTIVITY.map(function (a) {
      var v = String(a.v);
      return '<option value="' + v + '"' + (Math.abs(Number(p.activity) - a.v) < 0.01 ? ' selected' : '') + '>' + esc(a.label) + '</option>';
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
    if (!(p.age >= 10 && p.age <= 100)) return 'Age must be between 10 and 100.';
    if (!(p.height >= 120 && p.height <= 230)) return 'Height must be between 120 and 230 cm.';
    if (!(p.weight >= 35 && p.weight <= 300)) return 'Weight must be between 35 and 300 kg.';
    if (!(p.goal >= 35 && p.goal <= 300)) return 'Goal weight must be between 35 and 300 kg.';
    if (p.goal <= p.weight) return 'Goal weight must be higher than your current weight.';
    if (!(p.rate >= 0.1 && p.rate <= 1)) return 'Gain per week must be between 0.1 and 1 kg.';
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
      ['BMR (rest)', Math.round(plan.bmr) + ' kcal'],
      ['Maintenance', Math.round(plan.tdee) + ' kcal'],
      ['Daily surplus', '+' + Math.round(plan.surplus) + ' kcal'],
      ['Proteins', plan.protein + ' g'],
      ['Fats', plan.fats + ' g'],
      ['Carbs', plan.carbs + ' g']
    ];
    var html = rows.map(function (r) {
      return '<div class="sum-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
    }).join('');
    html += '<div class="sum-row big"><span>Daily target</span><b>' + plan.target + ' kcal</b></div>';
    if (plan.toGoal > 0) {
      var wks = Math.ceil(plan.weeks);
      html += '<div class="sum-row note">+' + plan.toGoal.toFixed(1).replace(/\.0$/, '') + ' kg to goal · about ' + wks + ' week' + (wks === 1 ? '' : 's') + '</div>';
      if (p.rate > 0.5) html += '<div class="sum-row note">More than 0.5 kg/week is fast: 0.25–0.5 is a safer range.</div>';
    }
    box.innerHTML = html;
  }

  function openProfile() {
    fillProfileForm();
    fillAiForm();
    setAiMsg(aiConfigured() ? 'AI saved: ' + state.ai.model : '', aiConfigured() ? 'ok' : '');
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
      throw new Error(err && err.message ? err.message : 'network error');
    }).then(function (data) {
      var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (Array.isArray(content)) {
        content = content.map(function (c) { return c && c.text ? c.text : ''; }).join('');
      }
      var j = extractJson(content);
      if (!j) throw new Error('invalid model reply');
      var kcal = numField(j, ['calorie', 'kcal', 'calories', 'energy']);
      var prot = numField(j, ['proteine_g', 'proteine', 'proteins', 'protein', 'protein_g']);
      var carb = numField(j, ['carboidrati_g', 'carboidrati', 'carbs', 'carbohydrates', 'carbs_g']);
      var fat = numField(j, ['grassi_g', 'grassi', 'fats', 'fat', 'fat_g']);
      if (kcal === null || prot === null || carb === null || fat === null) throw new Error('missing calories or macros in reply');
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
      setAiMsg('AI off: the app uses the local food database.', '');
      return;
    }
    if (!/^https?:\/\//i.test(cfg.base)) { setAiMsg('Endpoint not valid: start with https://', 'err'); return; }
    if (!cfg.model) { setAiMsg('Write the model name.', 'err'); return; }
    state.ai = cfg;
    saveJSON(KEY_AI, state.ai);
    setAiMsg('AI saved: ' + cfg.model, 'ok');
  }

  function testAi() {
    var cfg = readAiForm();
    if (!/^https?:\/\//i.test(cfg.base) || !cfg.model) { setAiMsg('Fill in endpoint and model, then press Test AI.', 'err'); return; }
    setAiMsg('Testing the model…', '');
    aiAnalyze('2 eggs and one slice of bread', cfg)
      .then(function (r) {
        setAiMsg('OK: ' + Math.round(r.kcal) + ' kcal, proteins ' + Math.round(r.p) + ' g, fats ' + Math.round(r.f) + ' g, carbs ' + Math.round(r.c) + ' g', 'ok');
      })
      .catch(function (err) {
        setAiMsg('Error: ' + (err && err.message ? err.message : 'unknown'), 'err');
      });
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

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if (profileScreen.classList.contains('on')) closeProfile();
    else if (logScreen.classList.contains('on')) closeLog();
    else closeSheet();
  });

  /* ---------------- Boot ---------------- */

  buildTicks();
  renderAll();

  // Expose a small API for tests and future Mika integration.
  window.GainApp = {
    parseMeal: parseMeal,
    computePlan: computePlan,
    aiAnalyze: aiAnalyze,
    state: state,
    renderAll: renderAll
  };
})();
