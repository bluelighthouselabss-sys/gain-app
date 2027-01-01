/* notes.js — Diario per sezione: copertina antica, preferiti YouTube, foto e file TXT indipendenti. */
(function () {
  'use strict';

  var KEY = 'gain.diary.v2';
  var OLD_KEY = 'gain.diary.v1';
  var OLD_NOTES_KEY = 'gain.notes.v1';
  var SECTIONS = {
    workout: { label: 'Sport', icon: 'i-dumbbell', old: 'workout' },
    zen: { label: 'Zen', icon: 'i-lotus', old: 'zen' },
    habit: { label: 'Habit', icon: 'i-star', old: '' },
    food: { label: 'Cibo', icon: 'i-apple', old: 'food' },
    sleep: { label: 'Sonno', icon: 'i-moon', old: 'sleep' }
  };
  var SECTION_ORDER = ['workout', 'zen', 'habit', 'food', 'sleep'];
  var STORE = load();
  var BM_KEY = 'gain.diary.bookmark.v1';
  function loadBM() {
    var out = { items: [], favs: [] };
    try {
      var raw = localStorage.getItem(BM_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        var n = normStoreSection(parsed);
        out.items = n.items;
        out.favs = n.favs;
      }
    } catch (e) { /* ignore */ }
    return out;
  }
  function saveBM() {
    try { localStorage.setItem(BM_KEY, JSON.stringify(BM)); return true; } catch (e) { return false; }
  }
  var BM = loadBM();
  var activeSection = 'food';
  var active = null;

  function $(sel) { return document.querySelector(sel); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function fmtSize(b) {
    b = Number(b) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1048576) return Math.round(b / 1024) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }
  function keyOf(d) {
    function p(n) { return String(n).padStart(2, '0'); }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function newId(prefix) {
    return prefix + Date.now() + Math.random().toString(36).slice(2, 6);
  }

  function normItem(n) {
    if (!n || typeof n !== 'object') return null;
    if (n.kind !== 'image' && n.kind !== 'text') return null;
    if (typeof n.data !== 'string' || !n.data) return null;
    return {
      id: String(n.id || newId(n.kind === 'image' ? 'i' : 't')),
      ts: Number(n.ts) || Date.now(),
      kind: n.kind,
      name: String(n.name || (n.kind === 'image' ? 'foto' : 'appunto.txt')),
      size: Number(n.size) || (n.kind === 'text' ? n.data.length : 0),
      data: n.data,
      date: String(n.date || '')
    };
  }
  function normFav(f) {
    if (!f || typeof f !== 'object') return null;
    var id = String(f.videoId || '');
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    return {
      id: String(f.id || newId('f')),
      ts: Number(f.ts) || Date.now(),
      videoId: id,
      title: String(f.title || 'Video YouTube')
    };
  }
  function normStoreSection(v) {
    var out = { items: [], favs: [] };
    if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
    (Array.isArray(v.items) ? v.items : []).forEach(function (n) {
      var x = normItem(n);
      if (x) out.items.push(x);
    });
    (Array.isArray(v.favs) ? v.favs : []).forEach(function (f) {
      var x = normFav(f);
      if (x) out.favs.push(x);
    });
    return out;
  }
  function emptyStore() {
    var out = {};
    SECTION_ORDER.forEach(function (sec) { out[sec] = { items: [], favs: [] }; });
    return out;
  }
  function saveStore(store) {
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
      return true;
    } catch (e) { return false; }
  }
  function load() {
    var out = emptyStore();
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        SECTION_ORDER.forEach(function (sec) {
          out[sec] = normStoreSection(parsed && parsed[sec]);
        });
        return out;
      } catch (e) { /* invalid storage: rebuild from legacy data */ }
    }
    var migrated = false;
    /* Vecchi Appunti con cartelle per sezione: ogni cartella va nel suo Diario. */
    try {
      var notesRaw = localStorage.getItem(OLD_NOTES_KEY);
      if (notesRaw) {
        var old = JSON.parse(notesRaw);
        var seen = {};
        SECTION_ORDER.forEach(function (sec) {
          var legacy = SECTIONS[sec].old;
          var arr = legacy && old && Array.isArray(old[legacy]) ? old[legacy] : [];
          arr.forEach(function (n) {
            var x = normItem(n);
            if (!x || seen[x.id]) return;
            seen[x.id] = true;
            out[sec].items.push(x);
            migrated = true;
          });
        });
      }
    } catch (e) { /* old notes unreadable */ }
    /* Diario unico v11: i dati esistenti restano nel Diario Cibo. */
    try {
      var oldRaw = localStorage.getItem(OLD_KEY);
      if (oldRaw) {
        var v1 = normStoreSection(JSON.parse(oldRaw));
        if (v1.items.length || v1.favs.length) {
          v1.items.forEach(function (x) {
            if (!out.food.items.some(function (y) { return y.id === x.id; })) out.food.items.push(x);
          });
          v1.favs.forEach(function (x) {
            if (!out.food.favs.some(function (y) { return y.id === x.id; })) out.food.favs.push(x);
          });
          migrated = true;
        }
      }
    } catch (e) { /* old diary unreadable */ }
    if (migrated && saveStore(out)) {
      try {
        localStorage.removeItem(OLD_NOTES_KEY);
        localStorage.removeItem(OLD_KEY);
      } catch (e) { /* storage blocked */ }
    }
    return out;
  }
  function save() { return saveStore(STORE); }
  function cur() {
    if (!STORE[activeSection]) STORE[activeSection] = { items: [], favs: [] };
    return STORE[activeSection];
  }

  function showMsg(sel, text, err) {
    var el = $(sel);
    if (!el) return;
    el.textContent = text || '';
    el.hidden = !text;
    el.className = 'diary-msg' + (err ? ' err' : '');
  }

  /* ---------------- Sezione attiva, copertina e pulsante Diario ---------------- */

  function sectionMeta(sec) { return SECTIONS[sec] || SECTIONS.food; }

  function currentTab() {
    var b = document.querySelector('#tabbar .tab-btn.on');
    var t = b ? b.getAttribute('data-tab') : 'food';
    return SECTIONS[t] ? t : 'food';
  }

  function syncFab(sec) {
    sec = SECTIONS[sec] ? sec : currentTab();
    var meta = sectionMeta(sec);
    var fab = $('#diaryFab');
    if (!fab) return;
    var ficon = fab.querySelector('use');
    if (ficon) ficon.setAttribute('href', '#' + meta.icon);
    fab.setAttribute('title', 'Diario ' + meta.label);
    fab.setAttribute('aria-label', 'Diario ' + meta.label);
    fab.setAttribute('data-section', sec);
  }

  function renderCover() {
    var meta = sectionMeta(activeSection);
    var panel = $('#diaryPanel');
    if (panel) panel.setAttribute('data-section', activeSection);
    var use = $('#diaryCoverIcon');
    if (use) use.setAttribute('href', '#' + meta.icon);
    var name = $('#diaryCoverName');
    if (name) name.textContent = meta.label;
    var title = $('#diaryTitle');
    if (title) title.textContent = 'Diario · ' + meta.label;
  }

  function openSection(sec) {
    activeSection = SECTIONS[sec] ? sec : 'food';
    renderCover();
    ['#diaryYtMsg', '#diaryFotoMsg', '#diaryTxtMsg'].forEach(function (s) { showMsg(s, '', false); });
    renderFavs();
    renderBookmarkFavs();
    renderBookmarkPhotos();
    renderBookmarkNotes();
    renderPhotos();
    renderTxt();
  }

  /* ---------------- Foto e file TXT ---------------- */

  function sortedItems(kind) {
    return cur().items.filter(function (n) { return n.kind === kind; }).sort(function (a, b) { return b.ts - a.ts; });
  }

  function renderPhotos() {
    var box = $('#diaryPhotos');
    if (!box) return;
    var items = sortedItems('image');
    var html = '';
    if (!items.length) html += '<div class="diary-empty">Nessuna foto</div>';
    items.forEach(function (n) {
      html += '<div class="diary-photo" data-id="' + esc(n.id) + '">' +
        '<button type="button" class="diary-photo-open" aria-label="Apri foto" title="' + esc(n.name) + '">' +
        '<img src="' + esc(n.data) + '" alt="' + esc(n.name) + '" loading="lazy"></button>' +
        '<button type="button" class="diary-del" aria-label="Elimina foto" title="Elimina">✕</button></div>';
    });
    html += '<label class="diary-add diary-add-photo">' +
      '<span class="diary-add-plus">+</span><span>Foto</span>' +
      '<input type="file" accept="image/*" multiple hidden></label>';
    box.innerHTML = html;
  }

  function renderTxt() {
    var box = $('#diaryTxt');
    if (!box) return;
    var items = sortedItems('text');
    var html = '';
    if (!items.length) html += '<div class="diary-empty">Nessun file</div>';
    items.forEach(function (n) {
      html += '<div class="diary-file" data-id="' + esc(n.id) + '">' +
        '<button type="button" class="diary-file-open" title="Apri ' + esc(n.name) + '">' +
        '<span class="diary-txt-ico">TXT</span>' +
        '<span class="diary-file-info"><span class="diary-file-name">' + esc(n.name) + '</span>' +
        '<span class="diary-file-meta">' + esc(n.date || '') + (n.size ? ' · ' + fmtSize(n.size) : '') + '</span></span></button>' +
        '<button type="button" class="diary-del" aria-label="Elimina file" title="Elimina">✕</button></div>';
    });
    html += '<label class="diary-add diary-add-txt">' +
      '<span class="diary-add-plus">+</span><span>File .txt</span>' +
      '<input type="file" accept=".txt,text/plain" multiple hidden></label>';
    box.innerHTML = html;
  }

  function renderBookmarkPhotos() {
    var box = $('#bookmarkPhotos');
    if (!box) return;
    var items = BM.items.filter(function (n) { return n.kind === 'image'; }).sort(function (a, b) { return b.ts - a.ts; });
    var html = '';
    if (!items.length) html += '<div class="diary-empty">Nessuna foto</div>';
    items.forEach(function (n) {
      html += '<div class="diary-photo" data-id="' + esc(n.id) + '" data-bm="1">' +
        '<button type="button" class="diary-photo-open" aria-label="Apri foto" title="' + esc(n.name) + '">' +
        '<img src="' + esc(n.data) + '" alt="' + esc(n.name) + '" loading="lazy"></button>' +
        '<button type="button" class="diary-del" aria-label="Elimina foto" title="Elimina">✕</button></div>';
    });
    html += '<label class="diary-add diary-add-bm-photo">' +
      '<span class="diary-add-plus">+</span><span>Foto</span>' +
      '<input type="file" accept="image/*" multiple hidden></label>';
    box.innerHTML = html;
  }

  function renderBookmarkNotes() {
    var box = $('#bookmarkNotes');
    if (!box) return;
    var items = BM.items.filter(function (n) { return n.kind === 'text'; }).sort(function (a, b) { return b.ts - a.ts; });
    var html = '';
    if (!items.length) html += '<div class="diary-empty">Nessuna nota</div>';
    items.forEach(function (n) {
      html += '<div class="diary-file diary-note" data-id="' + esc(n.id) + '" data-bm="1">' +
        '<button type="button" class="diary-file-open" title="Apri nota">' +
        '<span class="diary-txt-ico">📝</span>' +
        '<span class="diary-file-info"><span class="diary-file-name">Nota</span>' +
        '<span class="diary-file-meta">' + esc(n.date || '') + '</span>' +
        '<span class="diary-note-text">' + esc(n.data || '') + '</span></span></button>' +
        '<button type="button" class="diary-del" aria-label="Elimina nota" title="Elimina">✕</button></div>';
    });
    box.innerHTML = html;
  }

  function renderBookmarkFavs() {
    var box = $('#bookmarkFavs');
    if (!box) return;
    var favs = (BM.favs || []).slice().sort(function (a, b) { return b.ts - a.ts; });
    if (!favs.length) {
      box.innerHTML = '<div class="diary-empty">Nessun preferito.<br>Incolla un link qui sopra.</div>';
      return;
    }
    box.innerHTML = favs.map(function (f) {
      var on = active && active.videoId === f.videoId;
      var cls = 'fav-item' + (on ? (active.playing ? ' playing' : ' paused') : '');
      return '<div class="' + cls + '" data-id="' + esc(f.id) + '" data-bm="1">' +
        '<button type="button" class="fav-main" aria-label="Riproduci video" title="' + esc(f.title) + '">' +
        '<span class="fav-thumb"><img src="' + thumbUrl(f.videoId) + '" alt="" loading="lazy">' +
        '<span class="fav-play">' + (on && active.playing ? '❚❚' : '▶') + '</span></span>' +
        '<span class="fav-title">' + esc(f.title || 'Video YouTube') + '</span>' +
        (on ? '<span class="fav-state">' + (active.playing ? 'In ascolto' : 'In pausa') + '</span>' : '') +
        '</button>' +
        '<span class="fav-actions">' +
        '<a class="fav-open" href="https://www.youtube.com/watch?v=' + encodeURIComponent(f.videoId) + '" target="_blank" rel="noopener" aria-label="Apri su YouTube" title="Apri su YouTube">↗</a>' +
        '<button type="button" class="fav-del" aria-label="Rimuovi preferito" title="Rimuovi">✕</button></span></div>';
    }).join('');
  }

  function addBookmarkPhotos(files) {
    var arr = Array.prototype.slice.call(files || []);
    if (!arr.length) return;
    arr.forEach(function (file) {
      var isImg = /^image\//.test(file.type || '') || /\.(jpe?g|png|gif|webp|bmp|heic|heif)$/i.test(file.name || '');
      if (!isImg) return;
      var reader = new FileReader();
      reader.onload = function () {
        var raw = String(reader.result || '');
        function finish(data) {
          var item = { id: newId('i'), ts: Date.now(), kind: 'image', name: file.name || 'foto', size: Math.round(String(data).length * 0.75), data: data, date: keyOf(new Date()) };
          BM.items.push(item);
          if (!saveBM()) { BM.items.pop(); }
          renderBookmarkPhotos();
        }
        compressDataUrl(raw).then(finish, function () { finish(raw); });
      };
      reader.readAsDataURL(file);
    });
  }

  function addBookmarkTxt(files) {
    var arr = Array.prototype.slice.call(files || []);
    if (!arr.length) return;
    arr.forEach(function (file) {
      var isTxt = /text\/plain/.test(file.type || '') || /\.txt$/i.test(file.name || '');
      if (!isTxt) return;
      if (file.size > 800 * 1024) return;
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || '');
        var item = { id: newId('t'), ts: Date.now(), kind: 'text', name: file.name || 'appunto.txt', size: file.size || text.length, data: text, date: keyOf(new Date()) };
        BM.items.push(item);
        if (!saveBM()) { BM.items.pop(); }
        renderBookmarkNotes();
      };
      reader.readAsText(file);
    });
  }

  function addBookmarkNote(text) {
    text = String(text || '').trim();
    if (!text) return false;
    var item = { id: newId('t'), ts: Date.now(), kind: 'text', name: 'nota', size: text.length, data: text, date: keyOf(new Date()) };
    BM.items.push(item);
    if (!saveBM()) { BM.items.pop(); return false; }
    renderBookmarkNotes();
    return true;
  }

  function compressDataUrl(dataUrl) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onerror = function () { reject(new Error('bad image')); };
      img.onload = function () {
        var max = 900;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * scale));
        cv.height = Math.max(1, Math.round(img.height * scale));
        try {
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          resolve(cv.toDataURL('image/jpeg', 0.72));
        } catch (e) { reject(e); }
      };
      img.src = dataUrl;
    });
  }

  function addPhotos(files) {
    var arr = Array.prototype.slice.call(files || []);
    if (!arr.length) return;
    showMsg('#diaryFotoMsg', '', false);
    arr.forEach(function (file) {
      var isImg = /^image\//.test(file.type || '') || /\.(jpe?g|png|gif|webp|bmp|heic|heif)$/i.test(file.name || '');
      if (!isImg) { showMsg('#diaryFotoMsg', 'Formato non supportato: allega immagini.', true); return; }
      var reader = new FileReader();
      reader.onerror = function () { showMsg('#diaryFotoMsg', 'Impossibile leggere l\'immagine.', true); };
      reader.onload = function () {
        var raw = String(reader.result || '');
        function finish(data) {
          var item = {
            id: newId('i'), ts: Date.now(), kind: 'image',
            name: file.name || 'foto',
            size: Math.round(String(data).length * 0.75),
            data: data, date: keyOf(new Date())
          };
          var c = cur();
          c.items.push(item);
          if (!save()) {
            c.items.pop();
            showMsg('#diaryFotoMsg', 'Memoria piena: la foto non è stata salvata. Elimina qualche foto vecchia.', true);
          } else {
            showMsg('#diaryFotoMsg', '', false);
          }
          renderPhotos();
        }
        compressDataUrl(raw).then(finish, function () { finish(raw); });
      };
      reader.readAsDataURL(file);
    });
  }

  function addTxt(files) {
    var arr = Array.prototype.slice.call(files || []);
    if (!arr.length) return;
    showMsg('#diaryTxtMsg', '', false);
    arr.forEach(function (file) {
      var isTxt = /text\/plain/.test(file.type || '') || /\.txt$/i.test(file.name || '');
      if (!isTxt) { showMsg('#diaryTxtMsg', 'Formato non supportato: allega file .txt.', true); return; }
      if (file.size > 800 * 1024) { showMsg('#diaryTxtMsg', 'File troppo grande (max 800 KB).', true); return; }
      var reader = new FileReader();
      reader.onerror = function () { showMsg('#diaryTxtMsg', 'Impossibile leggere il file.', true); };
      reader.onload = function () {
        var text = String(reader.result || '');
        var item = {
          id: newId('t'), ts: Date.now(), kind: 'text',
          name: file.name || 'appunto.txt', size: file.size || text.length,
          data: text, date: keyOf(new Date())
        };
        var c = cur();
        c.items.push(item);
        if (!save()) {
          c.items.pop();
          showMsg('#diaryTxtMsg', 'Memoria piena: il file non è stato salvato. Elimina qualche file vecchio.', true);
        } else {
          showMsg('#diaryTxtMsg', '', false);
        }
        renderTxt();
      };
      reader.readAsText(file);
    });
  }

  /* ---------------- Viewer foto / testo ---------------- */

  function ensureViewer() {
    var el = $('#diaryViewer');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'diaryViewer';
    el.className = 'diary-viewer';
    el.hidden = true;
    el.innerHTML = '<div class="diary-viewer-card" role="dialog" aria-modal="true" aria-label="Anteprima">' +
      '<div class="diary-viewer-head"><span class="diary-viewer-title" id="diaryViewerTitle"></span>' +
      '<button type="button" class="icon-close" id="diaryViewerClose" aria-label="Chiudi"><svg class="ic"><use href="#i-close"/></svg></button></div>' +
      '<div class="diary-viewer-body" id="diaryViewerBody"></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (ev) {
      if (ev.target === el || (ev.target.closest && ev.target.closest('#diaryViewerClose'))) closeViewer();
    });
    return el;
  }
  function closeViewer() {
    var el = $('#diaryViewer');
    if (el) el.hidden = true;
    var body = $('#diaryViewerBody');
    if (body) body.innerHTML = '';
  }
  function openViewer(item) {
    var el = ensureViewer();
    var title = $('#diaryViewerTitle');
    var body = $('#diaryViewerBody');
    if (title) title.textContent = item.name || '';
    if (!body) return;
    body.innerHTML = '';
    if (item.kind === 'image') {
      var img = document.createElement('img');
      img.className = 'diary-viewer-img';
      img.src = item.data;
      img.alt = item.name || 'foto';
      body.appendChild(img);
    } else {
      var pre = document.createElement('pre');
      pre.className = 'diary-viewer-text';
      pre.textContent = item.data;
      body.appendChild(pre);
      var dl = document.createElement('button');
      dl.type = 'button';
      dl.className = 'diary-btn';
      dl.textContent = 'Scarica .txt';
      dl.addEventListener('click', function () {
        var blob = new Blob([item.data], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = item.name || 'appunto.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      });
      body.appendChild(dl);
    }
    el.hidden = false;
  }

  /* ---------------- YouTube: preferiti + riproduzione ---------------- */

  function parseVideoInput(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    var id = '';
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) {
      id = s;
    } else {
      var m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/|\/watch\/)([A-Za-z0-9_-]{11})/);
      if (m) id = m[1];
      else if (/youtu\.?be/i.test(s)) {
        var m2 = s.match(/([A-Za-z0-9_-]{11})/);
        if (m2) id = m2[1];
      }
    }
    if (!id) return null;
    var extra = s.replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim();
    if (extra.length < 2) extra = '';
    return { id: id, title: extra ? extra.slice(0, 90) : '' };
  }

  function thumbUrl(id) {
    return 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/mqdefault.jpg';
  }

  function renderFavs() {
    var box = $('#diaryFavs');
    if (!box) return;
    var favs = cur().favs.slice().sort(function (a, b) { return b.ts - a.ts; });
    if (!favs.length) {
      box.innerHTML = '<div class="diary-empty">Nessun preferito.<br>Incolla un link qui sopra.</div>';
      return;
    }
    box.innerHTML = favs.map(function (f) {
      var on = active && active.videoId === f.videoId;
      var cls = 'fav-item' + (on ? (active.playing ? ' playing' : ' paused') : '');
      return '<div class="' + cls + '" data-id="' + esc(f.id) + '">' +
        '<button type="button" class="fav-main" aria-label="Riproduci video" title="' + esc(f.title) + '">' +
        '<span class="fav-thumb"><img src="' + thumbUrl(f.videoId) + '" alt="" loading="lazy">' +
        '<span class="fav-play">' + (on && active.playing ? '❚❚' : '▶') + '</span></span>' +
        '<span class="fav-title">' + esc(f.title || 'Video YouTube') + '</span>' +
        (on ? '<span class="fav-state">' + (active.playing ? 'In ascolto' : 'In pausa') + '</span>' : '') +
        '</button>' +
        '<span class="fav-actions">' +
        '<a class="fav-open" href="https://www.youtube.com/watch?v=' + encodeURIComponent(f.videoId) + '" target="_blank" rel="noopener" aria-label="Apri su YouTube" title="Apri su YouTube">↗</a>' +
        '<button type="button" class="fav-del" aria-label="Rimuovi preferito" title="Rimuovi">✕</button></span></div>';
    }).join('');
    try { renderBookmarkFavs(); } catch (e) { /* bookmark not ready */ }
  }

  function embedUrl(id) {
    var origin = '';
    try {
      if (location.origin && /^https?:/i.test(location.origin)) origin = '&origin=' + encodeURIComponent(location.origin);
    } catch (e) { origin = ''; }
    return 'https://www.youtube.com/embed/' + encodeURIComponent(id) +
      '?autoplay=1&playsinline=1&rel=0&enablejsapi=1' + origin;
  }

  function updatePlayerUi() {
    var dock = $('#ytDock');
    var on = !!active;
    if ($('#diaryNow')) $('#diaryNow').hidden = !on;
    document.body.classList.toggle('yt-on', on);
    if (!dock) return;
    dock.hidden = !on;
    if (!on) {
      dock.classList.remove('expanded');
      return;
    }
    var label = active.title || 'Video YouTube';
    if ($('#ytDockTitle')) $('#ytDockTitle').textContent = label;
    if ($('#diaryNowTitle')) $('#diaryNowTitle').textContent = (active.playing ? 'In ascolto: ' : 'In pausa: ') + label;
    if ($('#ytDockToggle')) $('#ytDockToggle').textContent = active.playing ? 'Pausa' : 'Riprendi';
    if ($('#diaryNowToggle')) $('#diaryNowToggle').textContent = active.playing ? 'Pausa' : 'Riprendi';
    if ($('#ytDockExpand')) $('#ytDockExpand').textContent = dock.classList.contains('expanded') ? 'Riduci' : 'Ingrandisci';
    dock.classList.toggle('yt-muted', !!active.muted);
    var aTxt = active.muted ? '🔇 Audio' : '🔊 Audio';
    if ($('#ytDockAudio')) $('#ytDockAudio').textContent = aTxt;
    if ($('#diaryNowAudio')) $('#diaryNowAudio').textContent = aTxt;
  }

  function ytCommand(func, args) {
    var frame = $('#ytFrame');
    if (!frame || !frame.contentWindow) return;
    try {
      frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), '*');
    } catch (e) { /* iframe not ready */ }
  }

  /* Sblocca l'audio: molti browser avviano il video muto in autoplay. */
  function ytSoundForce() {
    if (active) { active.lastSound = Date.now(); active.muted = false; }
    ytCommand('unMute');
    ytCommand('setVolume', [100]);
    ytSoundBurst();
  }
  /* Ripete unMute più volte: alcuni browser accettano l'audio solo dopo il buffering. */
  function ytSoundBurst() {
    [140, 380, 800, 1500].forEach(function (ms) {
      setTimeout(function () {
        if (!active || !active.playing) return;
        ytListen();
        ytCommand('unMute');
        ytCommand('setVolume', [100]);
      }, ms);
    });
  }
  function ytSound() {
    if (active) {
      var now = Date.now();
      if (active.lastSound && now - active.lastSound < 600) return;
      active.lastSound = now;
    }
    ytCommand('unMute');
    ytCommand('setVolume', [100]);
  }

  /* Chiede al player di inviare gli eventi (stato, mute, ecc.). */
  function ytListen() {
    var frame = $('#ytFrame');
    if (!frame || !frame.contentWindow) return;
    try {
      frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: frame.id || 'ytFrame', channel: 'widget' }), '*');
    } catch (e) { /* iframe not ready */ }
  }

  function ytKick(token, tries) {
    if (!active || active.token !== token || !active.playing) return;
    ytListen();
    ytSound();
    if (tries > 0) setTimeout(function () { ytKick(token, tries - 1); }, 700);
  }

  function playVideo(videoId, title, favId) {
    var frame = $('#ytFrame');
    if (!frame) return;
    var token = ((active && active.token) || 0) + 1;
    active = {
      videoId: videoId,
      title: title || 'Video YouTube',
      favId: favId || '',
      playing: true,
      muted: false,
      token: token
    };
    frame.onload = function () {
      if (!active || active.token !== token) return;
      ytListen();
      ytKick(token, 12);
      if (active.playing) {
        ytCommand('unMute');
        ytCommand('setVolume', [100]);
        ytCommand('playVideo');
        ytSoundBurst();
      }
    };
    frame.src = embedUrl(videoId);
    updatePlayerUi();
    renderFavs();
  }

  function togglePlay() {
    if (!active) return;
    active.playing = !active.playing;
    ytCommand(active.playing ? 'playVideo' : 'pauseVideo');
    if (active.playing) ytSoundForce();
    updatePlayerUi();
    renderFavs();
  }

  function stopPlayback() {
    var frame = $('#ytFrame');
    if (frame) frame.src = 'about:blank';
    active = null;
    updatePlayerUi();
    renderFavs();
  }

  function toggleExpand() {
    var dock = $('#ytDock');
    if (!dock || !active) return;
    dock.classList.toggle('expanded');
    updatePlayerUi();
  }

  function selectFav(fav) {
    if (active && active.videoId === fav.videoId) {
      togglePlay();
      return;
    }
    playVideo(fav.videoId, fav.title, fav.id);
  }

  /* ---------------- Eventi ---------------- */

  function onDiaryClick(ev) {
    var del = ev.target.closest ? ev.target.closest('.diary-del') : null;
    if (del) {
      var holder = del.closest('[data-id]');
      var id = holder ? holder.getAttribute('data-id') : '';
      if (holder && holder.getAttribute('data-bm') === '1') {
        var bitem = BM.items.find(function (n) { return n.id === id; });
        if (!bitem) return;
        if (!window.confirm('Eliminare "' + bitem.name + '"?')) return;
        BM.items = BM.items.filter(function (n) { return n.id !== id; });
        saveBM();
        renderBookmarkPhotos();
        renderBookmarkNotes();
        return;
      }
      var c = cur();
      var item = c.items.find(function (n) { return n.id === id; });
      if (!item) return;
      if (!window.confirm('Eliminare "' + item.name + '"?')) return;
      c.items = c.items.filter(function (n) { return n.id !== id; });
      save();
      renderPhotos();
      renderTxt();
      return;
    }
    var photoOpen = ev.target.closest ? ev.target.closest('.diary-photo-open') : null;
    if (photoOpen) {
      if (photoOpen.closest('#bookmarkPhotos')) {
        var bph = photoOpen.closest('.diary-photo');
        var bpid = bph ? bph.getAttribute('data-id') : '';
        var bpitem = BM.items.find(function (n) { return n.id === bpid; });
        if (bpitem) openViewer(bpitem);
        return;
      }
      var ph = photoOpen.closest('.diary-photo');
      var pid = ph ? ph.getAttribute('data-id') : '';
      var pitem = cur().items.find(function (n) { return n.id === pid; });
      if (pitem) openViewer(pitem);
      return;
    }
    var fileOpen = ev.target.closest ? ev.target.closest('.diary-file-open') : null;
    if (fileOpen) {
      if (fileOpen.closest('#bookmarkNotes')) {
        var bfh = fileOpen.closest('.diary-file');
        var bfid = bfh ? bfh.getAttribute('data-id') : '';
        var bfitem = BM.items.find(function (n) { return n.id === bfid; });
        if (bfitem) openViewer(bfitem);
        return;
      }
      var fh = fileOpen.closest('.diary-file');
      var fid = fh ? fh.getAttribute('data-id') : '';
      var fitem = cur().items.find(function (n) { return n.id === fid; });
      if (fitem) openViewer(fitem);
      return;
    }
    var favDel = ev.target.closest ? ev.target.closest('.fav-del') : null;
    if (favDel) {
      var fvh = favDel.closest('.fav-item');
      var fvid = fvh ? fvh.getAttribute('data-id') : '';
      if (fvh && fvh.getAttribute('data-bm') === '1') {
        var bfav = (BM.favs || []).find(function (f) { return f.id === fvid; });
        if (!bfav) return;
        if (!window.confirm('Rimuovere "' + bfav.title + '" dai preferiti?')) return;
        BM.favs = (BM.favs || []).filter(function (f) { return f.id !== fvid; });
        saveBM();
        if (active && active.favId === fvid) active.favId = '';
        renderBookmarkFavs();
        return;
      }
      var c2 = cur();
      var fav = c2.favs.find(function (f) { return f.id === fvid; });
      if (!fav) return;
      if (!window.confirm('Rimuovere "' + fav.title + '" dai preferiti?')) return;
      c2.favs = c2.favs.filter(function (f) { return f.id !== fvid; });
      if (active && active.favId === fvid) active.favId = '';
      save();
      renderFavs();
      return;
    }
    var favMain = ev.target.closest ? ev.target.closest('.fav-main') : null;
    if (favMain) {
      var card = favMain.closest('.fav-item');
      var cid = card ? card.getAttribute('data-id') : '';
      if (card && card.getAttribute('data-bm') === '1') {
        var bf = (BM.favs || []).find(function (x) { return x.id === cid; });
        if (bf) {
          if (active && active.videoId === bf.videoId) { togglePlay(); return; }
          playVideo(bf.videoId, bf.title, bf.id);
        }
        return;
      }
      var f = cur().favs.find(function (x) { return x.id === cid; });
      if (f) selectFav(f);
    }
  }

  function bind() {
    renderCover();
    renderFavs();
    renderBookmarkFavs();
    renderPhotos();
    renderTxt();
    renderBookmarkPhotos();
    renderBookmarkNotes();
    syncFab();

    var panel = $('#diaryPanel');
    var phoneOverlay = $('#phoneOverlay');
    [panel, phoneOverlay].forEach(function (host) {
      if (!host) return;
      host.addEventListener('click', function (ev) {
        if (ev.target.closest && ev.target.closest('.diary-viewer')) return;
        onDiaryClick(ev);
      });
    });

    document.addEventListener('change', function (ev) {
      var input = ev.target;
      if (!input || input.type !== 'file') return;
      if (input.closest('.diary-add-photo')) {
        addPhotos(input.files);
        input.value = '';
      } else if (input.closest('.diary-add-txt')) {
        addTxt(input.files);
        input.value = '';
      } else if (input.closest('.diary-add-bm-photo')) {
        addBookmarkPhotos(input.files);
        input.value = '';
      } else if (input.closest('.diary-add-bm-txt')) {
        addBookmarkTxt(input.files);
        input.value = '';
      }
    });

    /* Ricerca YouTube (apre i risultati in una nuova scheda) */
    var searchForm = $('#diaryYtSearch');
    var searchLink = $('#diaryYtSearchLink');
    var queryInput = $('#diaryYtQuery');
    function syncSearchLink() {
      if (!searchLink) return;
      var q = String(queryInput && queryInput.value || '').trim();
      if (q) {
        searchLink.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
        searchLink.hidden = false;
      } else {
        searchLink.hidden = true;
      }
    }
    if (queryInput) queryInput.addEventListener('input', syncSearchLink);
    if (searchForm) searchForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = String(queryInput && queryInput.value || '').trim();
      if (!q) return;
      var url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
      syncSearchLink();
      var win = null;
      try { win = window.open(url, '_blank'); if (win) { try { win.opener = null; } catch (e2) { /* cross-origin */ } } } catch (e) { win = null; }
      showMsg('#diaryYtMsg', win ? 'Ricerca YouTube aperta in una nuova scheda.' : 'Tocca «Apri ricerca su YouTube» qui sotto.', false);
    });

    /* Salva link nei preferiti della sezione e riproduci */
    var saveForm = $('#diaryYtSave');
    if (saveForm) saveForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var linkInput = $('#diaryYtLink');
      var parsed = parseVideoInput(linkInput ? linkInput.value : '');
      if (!parsed) {
        showMsg('#diaryYtMsg', 'Link YouTube non valido. Incolla un link completo del video o un ID di 11 caratteri.', true);
        return;
      }
      var c = cur();
      var fav = c.favs.find(function (f) { return f.videoId === parsed.id; });
      if (!fav) {
        fav = { id: newId('f'), ts: Date.now(), videoId: parsed.id, title: parsed.title || 'Video YouTube' };
        c.favs.push(fav);
        if (!save()) {
          c.favs.pop();
          showMsg('#diaryYtMsg', 'Memoria piena: preferito non salvato.', true);
          return;
        }
        showMsg('#diaryYtMsg', 'Salvato nei preferiti · in riproduzione.', false);
      } else {
        if (parsed.title && (!fav.title || fav.title === 'Video YouTube')) {
          fav.title = parsed.title;
          save();
        }
        showMsg('#diaryYtMsg', 'Già nei preferiti · in riproduzione.', false);
      }
      if (linkInput) linkInput.value = '';
      renderFavs();
      if (!(active && active.videoId === fav.videoId && active.playing)) {
        if (active && active.videoId === fav.videoId) togglePlay();
        else playVideo(fav.videoId, fav.title, fav.id);
      }
    });

    /* Segnalibro: ricerca e salvataggio YouTube */
    var bmSearchForm = $('#bmYtSearch');
    var bmSearchLink = $('#bmYtSearchLink');
    var bmQueryInput = $('#bmYtQuery');
    function bmSyncSearchLink() {
      if (!bmSearchLink) return;
      var q = String(bmQueryInput && bmQueryInput.value || '').trim();
      if (q) {
        bmSearchLink.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
        bmSearchLink.hidden = false;
      } else {
        bmSearchLink.hidden = true;
      }
    }
    if (bmQueryInput) bmQueryInput.addEventListener('input', bmSyncSearchLink);
    if (bmSearchForm) bmSearchForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = String(bmQueryInput && bmQueryInput.value || '').trim();
      if (!q) return;
      var url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
      bmSyncSearchLink();
      var win = null;
      try { win = window.open(url, '_blank'); if (win) { try { win.opener = null; } catch (e2) { /* cross-origin */ } } } catch (e) { win = null; }
      showMsg('#bmYtMsg', win ? 'Ricerca YouTube aperta in una nuova scheda.' : 'Tocca «Apri ricerca su YouTube» qui sotto.', false);
    });
    var bmSaveForm = $('#bmYtSave');
    if (bmSaveForm) bmSaveForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var linkInput = $('#bmYtLink');
      var parsed = parseVideoInput(linkInput ? linkInput.value : '');
      if (!parsed) {
        showMsg('#bmYtMsg', 'Link YouTube non valido. Incolla un link completo del video o un ID di 11 caratteri.', true);
        return;
      }
      if (!BM.favs) BM.favs = [];
      var fav = BM.favs.find(function (f) { return f.videoId === parsed.id; });
      if (!fav) {
        fav = { id: newId('f'), ts: Date.now(), videoId: parsed.id, title: parsed.title || 'Video YouTube' };
        BM.favs.push(fav);
        if (!saveBM()) {
          BM.favs.pop();
          showMsg('#bmYtMsg', 'Memoria piena: preferito non salvato.', true);
          return;
        }
        showMsg('#bmYtMsg', 'Salvato nei preferiti · in riproduzione.', false);
      } else {
        if (parsed.title && (!fav.title || fav.title === 'Video YouTube')) {
          fav.title = parsed.title;
          saveBM();
        }
        showMsg('#bmYtMsg', 'Già nei preferiti · in riproduzione.', false);
      }
      if (linkInput) linkInput.value = '';
      renderBookmarkFavs();
      if (!(active && active.videoId === fav.videoId && active.playing)) {
        if (active && active.videoId === fav.videoId) togglePlay();
        else playVideo(fav.videoId, fav.title, fav.id);
      }
    });

    /* Comandi del mini player e del Diario */
    var dockToggle = $('#ytDockToggle');
    if (dockToggle) dockToggle.addEventListener('click', togglePlay);
    var dockExpand = $('#ytDockExpand');
    if (dockExpand) dockExpand.addEventListener('click', toggleExpand);
    var dockClose = $('#ytDockClose');
    if (dockClose) dockClose.addEventListener('click', stopPlayback);
    var nowToggle = $('#diaryNowToggle');
    if (nowToggle) nowToggle.addEventListener('click', togglePlay);
    var nowStop = $('#diaryNowStop');
    if (nowStop) nowStop.addEventListener('click', stopPlayback);
    function ytForceAudio(ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      if (ev && ev.preventDefault) ev.preventDefault();
      if (!active) return;
      active.playing = true;
      active.muted = false;
      ytListen();
      ytCommand('unMute');
      ytCommand('setVolume', [100]);
      ytCommand('playVideo');
      ytSoundForce();
      updatePlayerUi();
      renderFavs();
    }
    var dockAudio = $('#ytDockAudio');
    if (dockAudio) dockAudio.addEventListener('click', ytForceAudio);
    var nowAudio = $('#diaryNowAudio');
    if (nowAudio) nowAudio.addEventListener('click', ytForceAudio);
    var frameUnmute = $('#ytFrameUnmute');
    if (frameUnmute) frameUnmute.addEventListener('click', ytForceAudio);
    /* Sblocca l'audio al primo tocco: i browser mobili lo consentono solo dentro un gesto utente. */
    function ytGestureUnlock() {
      if (active && active.playing) { ytSoundForce(); updatePlayerUi(); }
    }
    document.addEventListener('pointerdown', ytGestureUnlock, true);
    document.addEventListener('touchstart', ytGestureUnlock, true);
    document.addEventListener('click', ytGestureUnlock, true);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible' || !active) return;
      ytListen();
      if (active.playing) { ytSoundForce(); ytCommand('playVideo'); updatePlayerUi(); }
    });

    /* Scrittura nota rapida nel Diario. */
    var noteSave = $('#diaryNoteSave');
    var noteInput = $('#diaryNoteInput');
    if (noteSave) {
      noteSave.addEventListener('click', function () {
        var text = noteInput ? String(noteInput.value || '').trim() : '';
        if (!text) { showMsg('#diaryTxtMsg', 'Scrivi una nota prima di salvare.', true); return; }
        var item = { id: newId('t'), ts: Date.now(), kind: 'text', name: 'nota.txt', size: text.length, data: text, date: keyOf(new Date()) };
        var c = cur();
        c.items.push(item);
        if (!save()) {
          c.items.pop();
          showMsg('#diaryTxtMsg', 'Memoria piena: nota non salvata.', true);
          return;
        }
        if (noteInput) noteInput.value = '';
        showMsg('#diaryTxtMsg', 'Nota salvata.', false);
        renderTxt();
      });
    }

    /* Scrittura nota rapida nel Segnalibro. */
    var bmNoteSave = $('#bmNoteSave');
    var bmNoteInput = $('#bmNoteInput');
    if (bmNoteSave) {
      bmNoteSave.addEventListener('click', function () {
        var text = bmNoteInput ? String(bmNoteInput.value || '').trim() : '';
        if (!text) { showMsg('#bmNoteMsg', 'Scrivi una nota prima di salvarla.', true); return; }
        if (!addBookmarkNote(text)) {
          showMsg('#bmNoteMsg', 'Memoria piena: nota non salvata.', true);
          return;
        }
        if (bmNoteInput) bmNoteInput.value = '';
        showMsg('#bmNoteMsg', 'Nota salvata.', false);
      });
    }

    /* Cambio sezione: il pulsante Diario mostra il logo della sezione attiva. */
    document.addEventListener('gain:tab', function (ev) {
      var tab = ev && ev.detail && ev.detail.tab;
      syncFab(tab);
      if (SECTIONS[tab]) {
        activeSection = tab;
        renderFavs();
      }
      if (panel && panel.classList.contains('on') && SECTIONS[tab]) openSection(tab);
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      var viewer = $('#diaryViewer');
      if (viewer && !viewer.hidden) {
        closeViewer();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      }
    }, true);

    /* Tiene i pulsanti Pausa/Riprendi allineati allo stato reale di YouTube
       e riattiva l'audio se il browser avvia il video muto. */
    window.addEventListener('message', function (ev) {
      if (!active || !ev.origin || !/youtube(-nocookie)?\.com$/.test(ev.origin)) return;
      var data = ev.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch (e) { return; }
      }
      if (!data || typeof data !== 'object') return;
      if (data.event === 'onReady') {
        ytListen();
        if (active.playing) { ytSoundForce(); ytCommand('playVideo'); updatePlayerUi(); }
        return;
      }
      if (data.event === 'onAutoplayBlocked') {
        if (active) {
          active.muted = true;
          updatePlayerUi();
          ytCommand('unMute');
          ytCommand('setVolume', [100]);
        }
        return;
      }
      if (!data.info) return;
      if (data.info.muted === true && active.playing) {
        if (!active.muted) { active.muted = true; updatePlayerUi(); }
        ytSound();
        setTimeout(function () { if (active && active.playing) { ytCommand('unMute'); ytCommand('setVolume', [100]); } }, 240);
      } else if (data.info.muted === false && active.muted) {
        active.muted = false;
        updatePlayerUi();
      }
      if (typeof data.info.playerState !== 'number') return;
      var st = data.info.playerState;
      if (st !== 1 && st !== 2 && st !== 0) return;
      var playing = st === 1;
      if (active.playing !== playing) {
        active.playing = playing;
        updatePlayerUi();
        renderFavs();
      }
    });
  }

  window.GainDiary = {
    open: openSection,
    current: function () { return activeSection; },
    keys: SECTION_ORDER.slice(),
    store: STORE
  };

  bind();
})();
