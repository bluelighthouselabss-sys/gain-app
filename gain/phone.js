/* phone.js — Telefono di Gain: mini sistema con AI, loTube, spicify, Galleria e Note. */
(function () {
  'use strict';

  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }
  function fmtSize(b) {
    b = Number(b) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1048576) return Math.round(b / 1024) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }
  function fmtDate(ts) {
    try {
      return new Date(ts).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }
  function newId(p) { return p + Date.now() + Math.random().toString(36).slice(2, 6); }
  function showMsg(el, text, err) {
    if (!el) return;
    el.textContent = text || '';
    el.hidden = !text;
    el.className = 'ph-msg' + (err ? ' err' : '');
  }

  /* ---------------- Archivio locale (IndexedDB) ---------------- */

  var dbPromise = null;
  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('IndexedDB non disponibile')); return; }
      var req = indexedDB.open('gainPhoneDb', 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('media')) db.createObjectStore('media', { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('Archivio non disponibile')); };
    });
    return dbPromise;
  }
  function dbAll(store) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readonly');
        var out = [];
        tx.objectStore(store).openCursor().onsuccess = function (ev) {
          var c = ev.target.result;
          if (c) { out.push(c.value); c.continue(); } else resolve(out);
        };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function dbPut(store, val) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).put(val);
        tx.oncomplete = function () { resolve(val); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function dbDel(store, id) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).delete(id);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  /* ---------------- spicify: MP3 propri in background ---------------- */

  var audioEl = document.getElementById('spAudio');
  var spTracks = [];
  var spCur = -1;

  function loadSpicify() {
    dbAll('audio').then(function (list) {
      spTracks = list.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); }).map(function (it) {
        return { id: it.id, name: it.name, ts: it.ts, size: it.size, blob: it.blob, url: URL.createObjectURL(it.blob) };
      });
      renderSpicify();
    }).catch(function () {
      showMsg($('#spMsg'), 'Archivio audio non disponibile in questo browser.', true);
    });
  }

  function loadTrack(i, autoplay) {
    if (!spTracks.length) return;
    i = Math.max(0, Math.min(spTracks.length - 1, i));
    spCur = i;
    var t = spTracks[i];
    if (!t.url) t.url = URL.createObjectURL(t.blob);
    audioEl.src = t.url;
    if (autoplay) {
      var p = audioEl.play();
      if (p && p.catch) p.catch(function () { updateSpicifyUi(); });
    }
    updateSpicifyUi();
  }

  function toggleTrack(i) {
    if (!spTracks.length) return;
    if (spCur === i) {
      if (audioEl.paused) {
        var p = audioEl.play();
        if (p && p.catch) p.catch(function () {});
      } else audioEl.pause();
    } else {
      loadTrack(i, true);
    }
    updateSpicifyUi();
  }

  function stepTrack(dir) {
    if (!spTracks.length) return;
    var n = spTracks.length;
    var i = spCur < 0 ? 0 : (spCur + dir + n) % n;
    loadTrack(i, true);
  }

  function updateSpicifyUi() {
    var t = spTracks[spCur] || null;
    var playing = t && !audioEl.paused;
    var list = $('#spList');
    if (list) {
      Array.prototype.forEach.call(list.querySelectorAll('.sp-item'), function (el) {
        var i = Number(el.getAttribute('data-sp-i'));
        var on = i === spCur;
        el.classList.toggle('on', on);
        var meta = el.querySelector('.sp-item-meta');
        if (meta) meta.textContent = on ? (playing ? 'In ascolto' : 'In pausa') : fmtSize(spTracks[i].size);
        var pb = el.querySelector('.sp-item-play');
        if (pb) pb.textContent = on && playing ? '❚❚' : '▶';
      });
    }
    var player = $('#spPlayer');
    if (player) player.hidden = !t;
    var play = $('#spPlay');
    if (play) play.textContent = playing ? '❚❚' : '▶';
    var title = $('#spTitle');
    if (title) title.textContent = t ? t.name : '—';
    var sub = $('#spSub');
    if (sub) sub.textContent = t ? (playing ? 'spicify · in riproduzione' : 'spicify · in pausa') : 'spicify';
    var cur = audioEl.currentTime || 0;
    var dur = audioEl.duration;
    var curEl = $('#spCur');
    if (curEl) curEl.textContent = fmtTime(cur);
    var durEl = $('#spDur');
    if (durEl) durEl.textContent = isFinite(dur) && dur > 0 ? fmtTime(dur) : '0:00';
    var seek = $('#spSeek');
    if (seek && isFinite(dur) && dur > 0 && !seek.matches(':active')) {
      seek.value = Math.round((cur / dur) * 1000);
    }
    var mini = $('#phMini');
    if (mini) mini.hidden = !t;
    if (t) {
      var mt = $('#phMiniTitle'); if (mt) mt.textContent = t.name;
      var ms = $('#phMiniSub'); if (ms) ms.textContent = playing ? 'spicify · in riproduzione' : 'spicify · in pausa';
      var mp = $('#phMiniPlay'); if (mp) mp.textContent = playing ? '❚❚' : '▶';
    }
  }

  function renderSpicify() {
    var list = $('#spList');
    if (list) {
      if (!spTracks.length) {
        list.innerHTML = '<div class="sp-empty">Nessun audio. Carica i tuoi file MP3 e ascoltali anche in background.</div>';
      } else {
        list.innerHTML = spTracks.map(function (t, i) {
          var on = i === spCur;
          var playing = on && !audioEl.paused;
          return '<div class="sp-item' + (on ? ' on' : '') + '" data-sp-i="' + i + '">' +
            '<button type="button" class="sp-item-play" data-sp-play="' + i + '" aria-label="Riproduci ' + esc(t.name) + '">' + (playing ? '❚❚' : '▶') + '</button>' +
            '<span class="sp-item-info"><span class="sp-item-name">' + esc(t.name) + '</span>' +
            '<span class="sp-item-meta">' + (on ? (playing ? 'In ascolto' : 'In pausa') : fmtSize(t.size)) + '</span></span>' +
            '<button type="button" class="sp-item-del" data-sp-del="' + i + '" aria-label="Elimina audio">✕</button></div>';
        }).join('');
      }
    }
    updateSpicifyUi();
  }

  function addAudioFiles(files) {
    var arr = Array.prototype.slice.call(files || []);
    if (!arr.length) return;
    showMsg($('#spMsg'), '', false);
    var chain = Promise.resolve();
    var saved = 0;
    arr.forEach(function (f) {
      chain = chain.then(function () {
        if (!window.indexedDB) throw new Error('IndexedDB non disponibile');
        var item = { id: newId('a'), name: f.name || 'audio', size: f.size || 0, ts: Date.now(), blob: f };
        return dbPut('audio', item).then(function () {
          spTracks.push({ id: item.id, name: item.name, ts: item.ts, size: item.size, blob: f, url: URL.createObjectURL(f) });
          saved++;
        });
      });
    });
    chain.then(function () {
      renderSpicify();
      if (saved) showMsg($('#spMsg'), saved === 1 ? 'Audio aggiunto.' : saved + ' audio aggiunti.', false);
    }).catch(function (err) {
      showMsg($('#spMsg'), 'Audio non salvato: ' + (err && err.message ? err.message : 'errore'), true);
    });
  }

  function removeTrack(i) {
    var t = spTracks[i];
    if (!t) return;
    if (!window.confirm('Eliminare "' + t.name + '"?')) return;
    dbDel('audio', t.id).catch(function () {}).then(function () {
      if (spCur === i) {
        audioEl.pause();
        audioEl.removeAttribute('src');
        try { audioEl.load(); } catch (e) { /* ignore */ }
        spCur = -1;
      } else if (spCur > i) {
        spCur--;
      }
      if (t.url) { try { URL.revokeObjectURL(t.url); } catch (e) { /* ignore */ } }
      spTracks.splice(i, 1);
      renderSpicify();
    });
  }

  if (audioEl) {
    audioEl.addEventListener('play', updateSpicifyUi);
    audioEl.addEventListener('pause', updateSpicifyUi);
    audioEl.addEventListener('ended', function () {
      if (!spTracks.length) return;
      loadTrack(spCur < 0 ? 0 : (spCur + 1) % spTracks.length, true);
    });
    audioEl.addEventListener('timeupdate', updateSpicifyUi);
    audioEl.addEventListener('loadedmetadata', updateSpicifyUi);
  }
  var spFile = $('#spFile');
  if (spFile) {
    spFile.addEventListener('change', function () {
      addAudioFiles(spFile.files);
      spFile.value = '';
    });
  }
  var spListEl = $('#spList');
  if (spListEl) {
    spListEl.addEventListener('click', function (ev) {
      var del = ev.target.closest ? ev.target.closest('[data-sp-del]') : null;
      if (del) { removeTrack(Number(del.getAttribute('data-sp-del'))); return; }
      var pl = ev.target.closest ? ev.target.closest('[data-sp-play]') : null;
      if (pl) toggleTrack(Number(pl.getAttribute('data-sp-play')));
    });
  }
  var spPlay = $('#spPlay');
  if (spPlay) spPlay.addEventListener('click', function () {
    if (spCur < 0) loadTrack(0, true); else toggleTrack(spCur);
  });
  var spPrev = $('#spPrev');
  if (spPrev) spPrev.addEventListener('click', function () { stepTrack(-1); });
  var spNext = $('#spNext');
  if (spNext) spNext.addEventListener('click', function () { stepTrack(1); });
  var spSeek = $('#spSeek');
  if (spSeek) spSeek.addEventListener('input', function () {
    var dur = audioEl.duration;
    if (isFinite(dur) && dur > 0) audioEl.currentTime = (Number(spSeek.value) / 1000) * dur;
  });
  var phMiniPlay = $('#phMiniPlay');
  if (phMiniPlay) phMiniPlay.addEventListener('click', function () {
    if (spCur < 0) loadTrack(0, true); else toggleTrack(spCur);
  });
  var phMiniNext = $('#phMiniNext');
  if (phMiniNext) phMiniNext.addEventListener('click', function () { stepTrack(1); });

  /* ---------------- Galleria: foto e video propri ---------------- */

  var glItems = [];

  function loadGallery() {
    dbAll('media').then(function (list) {
      glItems = list.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).map(function (it) {
        return { id: it.id, name: it.name, type: it.type, ts: it.ts, size: it.size, blob: it.blob, url: URL.createObjectURL(it.blob) };
      });
      renderGallery();
    }).catch(function () {
      showMsg($('#glMsg'), 'Archivio foto/video non disponibile in questo browser.', true);
    });
  }

  function renderGallery() {
    var grid = $('#glGrid');
    if (!grid) return;
    if (!glItems.length) {
      grid.innerHTML = '<div class="gl-empty">Nessuna foto o video. Aggiungi i tuoi file.</div>';
      return;
    }
    grid.innerHTML = glItems.map(function (it, i) {
      var media = it.type === 'video'
        ? '<video src="' + it.url + '" muted preload="metadata" playsinline></video><span class="gl-badge">▶</span>'
        : '<img src="' + it.url + '" alt="' + esc(it.name) + '" loading="lazy">';
      return '<div class="gl-cell" data-gl-i="' + i + '">' +
        '<button type="button" class="gl-open" data-gl-open="' + i + '" aria-label="Apri ' + esc(it.name) + '">' + media + '</button>' +
        '<button type="button" class="gl-del" data-gl-del="' + i + '" aria-label="Elimina">✕</button></div>';
    }).join('');
  }

  function addMediaFiles(files) {
    var arr = Array.prototype.slice.call(files || []);
    if (!arr.length) return;
    showMsg($('#glMsg'), '', false);
    var chain = Promise.resolve();
    var saved = 0;
    arr.forEach(function (f) {
      chain = chain.then(function () {
        if (!window.indexedDB) throw new Error('IndexedDB non disponibile');
        var isVideo = /^video\//.test(f.type || '') || /\.(mp4|webm|mov|m4v|ogv|mkv)$/i.test(f.name || '');
        var isImage = /^image\//.test(f.type || '') || /\.(jpe?g|png|gif|webp|bmp|heic|heif)$/i.test(f.name || '');
        if (!isVideo && !isImage) return;
        var item = { id: newId('m'), name: f.name || 'file', type: isVideo ? 'video' : 'image', size: f.size || 0, ts: Date.now(), blob: f };
        return dbPut('media', item).then(function () {
          glItems.unshift({ id: item.id, name: item.name, type: item.type, ts: item.ts, size: item.size, blob: f, url: URL.createObjectURL(f) });
          saved++;
        });
      });
    });
    chain.then(function () {
      renderGallery();
      if (saved) showMsg($('#glMsg'), saved === 1 ? 'File aggiunto.' : saved + ' file aggiunti.', false);
    }).catch(function (err) {
      showMsg($('#glMsg'), 'File non salvato: ' + (err && err.message ? err.message : 'errore'), true);
    });
  }

  function closeMediaViewer() {
    var v = $('#phViewer');
    var body = $('#phViewerBody');
    if (body) {
      var vid = body.querySelector('video');
      if (vid) { try { vid.pause(); } catch (e) { /* ignore */ } }
      body.innerHTML = '';
    }
    if (v) v.hidden = true;
  }

  function openMediaViewer(i) {
    var it = glItems[i];
    if (!it) return;
    var v = $('#phViewer');
    var body = $('#phViewerBody');
    var name = $('#phViewerName');
    if (!v || !body) return;
    if (name) name.textContent = it.name;
    body.innerHTML = '';
    var el;
    if (it.type === 'video') {
      el = document.createElement('video');
      el.src = it.url;
      el.controls = true;
      el.playsInline = true;
      el.autoplay = true;
    } else {
      el = document.createElement('img');
      el.src = it.url;
      el.alt = it.name;
    }
    body.appendChild(el);
    v.hidden = false;
  }

  function removeMedia(i) {
    var it = glItems[i];
    if (!it) return;
    if (!window.confirm('Eliminare "' + it.name + '"?')) return;
    closeMediaViewer();
    dbDel('media', it.id).catch(function () {}).then(function () {
      if (it.url) { try { URL.revokeObjectURL(it.url); } catch (e) { /* ignore */ } }
      glItems.splice(i, 1);
      renderGallery();
    });
  }

  var glFile = $('#glFile');
  if (glFile) {
    glFile.addEventListener('change', function () {
      addMediaFiles(glFile.files);
      glFile.value = '';
    });
  }
  var glGrid = $('#glGrid');
  if (glGrid) {
    glGrid.addEventListener('click', function (ev) {
      var del = ev.target.closest ? ev.target.closest('[data-gl-del]') : null;
      if (del) { removeMedia(Number(del.getAttribute('data-gl-del'))); return; }
      var op = ev.target.closest ? ev.target.closest('[data-gl-open]') : null;
      if (op) openMediaViewer(Number(op.getAttribute('data-gl-open')));
    });
  }
  var viewerClose = $('#phViewerClose');
  if (viewerClose) viewerClose.addEventListener('click', closeMediaViewer);

  /* ---------------- Note ---------------- */

  var NOTES_KEY = 'gain.phone.notes.v1';
  var notes = [];
  try {
    var nRaw = JSON.parse(localStorage.getItem(NOTES_KEY) || '[]');
    if (Array.isArray(nRaw)) {
      notes = nRaw.filter(function (n) { return n && typeof n.text === 'string' && n.text; }).map(function (n) {
        return { id: String(n.id || newId('n')), text: n.text, ts: Number(n.ts) || Date.now() };
      });
    }
  } catch (e) { notes = []; }

  function saveNotes() {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); return true; } catch (e) { return false; }
  }

  function renderNotes() {
    var list = $('#ntList');
    if (!list) return;
    var sorted = notes.slice().sort(function (a, b) { return b.ts - a.ts; });
    if (!sorted.length) {
      list.innerHTML = '<div class="nt-empty">Nessuna nota. Scrivi la prima qui sopra.</div>';
      return;
    }
    list.innerHTML = sorted.map(function (n) {
      return '<div class="nt-note" data-nt-id="' + esc(n.id) + '">' +
        '<div class="nt-note-text">' + esc(n.text) + '</div>' +
        '<div class="nt-note-date">' + fmtDate(n.ts) + '</div>' +
        '<button type="button" class="nt-note-del" data-nt-del="' + esc(n.id) + '" aria-label="Elimina nota">✕</button></div>';
    }).join('');
  }

  var ntSave = $('#ntSave');
  var ntInput = $('#ntInput');
  if (ntSave) {
    ntSave.addEventListener('click', function () {
      var text = ntInput ? String(ntInput.value || '').trim() : '';
      if (!text) { showMsg($('#ntMsg'), 'Scrivi una nota prima di salvare.', true); return; }
      var note = { id: newId('n'), text: text, ts: Date.now() };
      notes.push(note);
      if (!saveNotes()) {
        notes.pop();
        showMsg($('#ntMsg'), 'Memoria piena: nota non salvata.', true);
        return;
      }
      if (ntInput) ntInput.value = '';
      showMsg($('#ntMsg'), 'Nota salvata.', false);
      renderNotes();
    });
  }
  var ntList = $('#ntList');
  if (ntList) {
    ntList.addEventListener('click', function (ev) {
      var del = ev.target.closest ? ev.target.closest('[data-nt-del]') : null;
      if (!del) return;
      var id = del.getAttribute('data-nt-del');
      if (!window.confirm('Eliminare questa nota?')) return;
      notes = notes.filter(function (n) { return n.id !== id; });
      saveNotes();
      renderNotes();
    });
  }

  /* ---------------- Finestra telefono e navigazione ---------------- */

  var overlay = $('#phoneOverlay');
  var VIEWS = { home: '#phHome', lotube: '#phLoTtube', spicify: '#phSpicify', gallery: '#phGallery', notes: '#phNotes' };
  var currentView = 'home';

  function currentSection() {
    var b = document.querySelector('#tabbar .tab-btn.on');
    return b ? (b.getAttribute('data-tab') || 'food') : 'food';
  }
  function clock() {
    var d = new Date();
    var el = $('#phClock');
    if (el) el.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function showView(name) {
    if (!VIEWS[name]) name = 'home';
    currentView = name;
    Object.keys(VIEWS).forEach(function (k) {
      var el = $(VIEWS[k]);
      if (el) el.hidden = k !== name;
    });
    if (name !== 'gallery') closeMediaViewer();
    if (name === 'lotube' && window.GainDiary && typeof window.GainDiary.open === 'function') {
      try { window.GainDiary.open(currentSection()); } catch (e) { /* diary not ready */ }
    }
    if (name === 'spicify') updateSpicifyUi();
  }
  function openPhone() {
    if (!overlay) return;
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('phone-on');
    clock();
    showView('home');
    renderNotes();
    updateSpicifyUi();
  }
  function closePhone() {
    if (!overlay) return;
    closeMediaViewer();
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('phone-on');
  }

  var phoneFab = $('#phoneFab');
  if (phoneFab) phoneFab.addEventListener('click', openPhone);

  if (overlay) {
    overlay.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t === overlay) { closePhone(); return; }
      var open = t.closest ? t.closest('[data-ph-open]') : null;
      if (open) {
        var name = open.getAttribute('data-ph-open');
        if (name === 'ai') {
          var aiFab = document.getElementById('aiFab');
          if (aiFab) aiFab.click();
          return;
        }
        clock();
        showView(name);
        return;
      }
      if (t.closest && t.closest('[data-ph-home]')) { showView('home'); return; }
      if (t.closest && t.closest('#phoneClose')) { closePhone(); return; }
    });
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' || !overlay || overlay.hidden) return;
    if (document.querySelector('#aiChat.on')) return;
    var viewer = $('#phViewer');
    if (viewer && !viewer.hidden) { closeMediaViewer(); return; }
    if (currentView !== 'home') { showView('home'); return; }
    closePhone();
  });

  clock();
  setInterval(clock, 30000);
  loadSpicify();
  loadGallery();
  renderNotes();
})();
