/* notes.js — Appunti: cartella in fondo a ogni sezione. Allegati immagini e .txt. */
(function () {
  'use strict';

  var KEY = 'gain.notes.v1';
  var SECTIONS = ['workout', 'zen', 'food', 'sleep'];
  var STORE = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var v = raw ? JSON.parse(raw) : null;
      if (v && typeof v === 'object') return v;
    } catch (e) { /* storage blocked */ }
    return {};
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(STORE)); } catch (e) { /* storage full */ }
  }
  function list(sec) { return Array.isArray(STORE[sec]) ? STORE[sec] : []; }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function fmtSize(b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return Math.round(b / 1024) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }
  function keyOf(d) {
    function p(n) { return String(n).padStart(2, '0'); }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  /* ---------- CSS ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.notes-folder{margin-top:18px;background:linear-gradient(180deg,#14181d,#0f1215);border:1px solid #242a30;border-radius:18px;overflow:hidden}',
    '.notes-toggle{width:100%;display:flex;align-items:center;gap:10px;padding:14px 16px;background:none;border:0;color:var(--text);font-size:15px;font-weight:800;cursor:pointer;text-align:left}',
    '.notes-toggle:active{opacity:.75}',
    '.notes-toggle .ic{font-size:19px;color:#9fb3c8}',
    '.notes-count{margin-left:auto;min-width:22px;padding:2px 7px;border-radius:999px;background:#1f2730;color:#9fb3c8;font-size:11.5px;font-weight:800;text-align:center}',
    '.notes-count:empty{display:none}',
    '.notes-chev{font-size:18px;color:#7f8b99;transition:transform .2s}',
    '.notes-folder.open .notes-chev{transform:rotate(180deg)}',
    '.notes-body{padding:0 16px 16px;border-top:1px solid #1d2329}',
    '.notes-list{display:flex;flex-direction:column;gap:10px;padding-top:12px}',
    '.notes-list:empty{display:none}',
    '.note-item{display:flex;align-items:center;gap:10px;background:#12161b;border:1px solid #232a32;border-radius:14px;padding:10px}',
    '.note-thumb{width:46px;height:46px;border-radius:10px;object-fit:cover;flex:0 0 auto;background:#0e1114}',
    '.note-txt-ico{width:46px;height:46px;border-radius:10px;display:grid;place-items:center;background:#17202b;color:#7fdcff;font-size:11px;font-weight:800;flex:0 0 auto}',
    '.note-main{min-width:0;flex:1}',
    '.note-name{font-size:13.5px;font-weight:700;color:#e9eef3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.note-meta{font-size:11.5px;color:var(--muted);margin-top:2px}',
    '.note-del{width:32px;height:32px;border-radius:10px;border:1px solid #2b3644;background:#161d27;color:#ff8a9c;font-size:15px;cursor:pointer;flex:0 0 auto}',
    '.note-del:active{opacity:.7}',
    '.notes-add{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px;padding:12px;border:1px dashed #2b3644;border-radius:14px;color:#9fb3c8;font-size:14px;font-weight:700;cursor:pointer}',
    '.notes-add .ic{font-size:18px}',
    '.notes-add:active{opacity:.75}',
    '.notes-msg{margin:10px 0 0;font-size:12.5px;color:var(--muted)}',
    '.notes-msg.err{color:#ff8a9c}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- HTML ---------- */
  var TABS = { workout: '#tabWorkout', zen: '#tabZen', food: '#tabFood', sleep: '#tabSleep' };

  function folderHtml(sec) {
    return '<section class="notes-folder" data-notes="' + sec + '">' +
      '<button class="notes-toggle" type="button" aria-expanded="false">' +
      '<svg class="ic"><use href="#i-doc"/></svg><span>Appunti</span><span class="notes-count"></span>' +
      '<svg class="ic notes-chev"><use href="#i-chev"/></svg></button>' +
      '<div class="notes-body" hidden>' +
      '<div class="notes-list"></div>' +
      '<label class="notes-add"><svg class="ic"><use href="#i-plus"/></svg>Allega immagine o .txt' +
      '<input type="file" accept="image/*,text/plain,.txt" multiple hidden></label>' +
      '</div></section>';
  }

  function inject() {
    if (!document.getElementById('i-chev')) {
      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      svg.style.position = 'absolute';
      svg.setAttribute('aria-hidden', 'true');
      var sym = document.createElementNS(svgNS, 'symbol');
      sym.setAttribute('id', 'i-chev');
      sym.setAttribute('viewBox', '0 0 24 24');
      var path = document.createElementNS(svgNS, 'path');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '2.2');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      path.setAttribute('d', 'M6 9l6 6 6-6');
      sym.appendChild(path);
      svg.appendChild(sym);
      document.body.insertBefore(svg, document.body.firstChild);
    }
    SECTIONS.forEach(function (sec) {
      var tab = document.querySelector(TABS[sec]);
      if (!tab || tab.querySelector('.notes-folder')) return;
      var holder = document.createElement('div');
      holder.innerHTML = folderHtml(sec);
      tab.appendChild(holder.firstChild);
    });
  }

  /* ---------- Render ---------- */
  var open = {};

  function render(folder) {
    var sec = folder.getAttribute('data-notes');
    var items = list(sec);
    folder.classList.toggle('open', !!open[sec]);
    var body = folder.querySelector('.notes-body');
    if (body) body.hidden = !open[sec];
    var tg = folder.querySelector('.notes-toggle');
    if (tg) tg.setAttribute('aria-expanded', open[sec] ? 'true' : 'false');
    var cnt = folder.querySelector('.notes-count');
    if (cnt) cnt.textContent = items.length ? String(items.length) : '';
    var box = folder.querySelector('.notes-list');
    if (!box) return;
    if (!items.length) { box.innerHTML = ''; return; }
    box.innerHTML = items.slice().sort(function (a, b) { return b.ts - a.ts; }).map(function (n) {
      var thumb = (n.kind === 'image' && n.data)
        ? '<img class="note-thumb" src="' + esc(n.data) + '" alt="">'
        : '<span class="note-txt-ico">TXT</span>';
      return '<div class="note-item" data-id="' + esc(n.id) + '">' + thumb +
        '<div class="note-main"><div class="note-name">' + esc(n.name) + '</div>' +
        '<div class="note-meta">' + esc(n.date || '') + (n.size ? ' · ' + fmtSize(n.size) : '') + '</div></div>' +
        '<button class="note-del" type="button" aria-label="Rimuovi appunto">✕</button></div>';
    }).join('');
  }

  function renderAll() {
    document.querySelectorAll('.notes-folder').forEach(render);
  }

  function msg(folder, text, err) {
    var row = folder.querySelector('.notes-msg');
    if (!text) { if (row) row.remove(); return; }
    if (!row) {
      row = document.createElement('p');
      row.className = 'notes-msg';
      var b = folder.querySelector('.notes-body');
      if (b) b.appendChild(row);
    }
    row.textContent = text;
    row.className = 'notes-msg' + (err ? ' err' : '');
  }

  /* ---------- Files ---------- */
  function compress(dataUrl) {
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

  function addFile(sec, file) {
    var folder = document.querySelector('.notes-folder[data-notes="' + sec + '"]');
    var isImg = /^image\//.test(file.type || '');
    var isTxt = /text\/plain/.test(file.type || '') || /\.txt$/i.test(file.name || '');
    if (!isImg && !isTxt) {
      if (folder) msg(folder, 'Formato non supportato: allega immagini o file .txt.', true);
      return;
    }
    if (!isImg && file.size > 800 * 1024) {
      if (folder) msg(folder, 'File troppo grande (max 800 KB).', true);
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { if (folder) msg(folder, 'Impossibile leggere il file.', true); };
    reader.onload = function () {
      var data = String(reader.result || '');
      var finish = function (stored) {
        var arr = STORE[sec];
        if (!Array.isArray(arr)) arr = STORE[sec] = [];
        arr.push({
          id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
          ts: Date.now(),
          kind: isImg ? 'image' : 'text',
          name: file.name || (isImg ? 'immagine' : 'appunto.txt'),
          size: file.size || stored.length,
          data: stored,
          date: keyOf(new Date())
        });
        save();
        if (folder) { open[sec] = true; msg(folder, ''); render(folder); }
      };
      if (isImg) compress(data).then(finish).catch(function () { finish(data); });
      else finish(data);
    };
    if (isImg) reader.readAsDataURL(file);
    else reader.readAsText(file);
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', function (ev) {
    var toggle = ev.target.closest ? ev.target.closest('.notes-toggle') : null;
    if (toggle) {
      var folder = toggle.closest('.notes-folder');
      var sec = folder.getAttribute('data-notes');
      open[sec] = !open[sec];
      render(folder);
      return;
    }
    var del = ev.target.closest ? ev.target.closest('.note-del') : null;
    if (del) {
      var fol = del.closest('.notes-folder');
      var s = fol.getAttribute('data-notes');
      var item = del.closest('.note-item');
      var id = item.getAttribute('data-id');
      var note = list(s).find(function (n) { return n.id === id; });
      if (!note) return;
      if (!window.confirm('Rimuovere "' + note.name + '"?')) return;
      STORE[s] = list(s).filter(function (n) { return n.id !== id; });
      save();
      render(fol);
    }
  });

  document.addEventListener('change', function (ev) {
    var input = ev.target;
    if (!input || !input.closest || !input.closest('.notes-add')) return;
    var fol = input.closest('.notes-folder');
    var sec = fol.getAttribute('data-notes');
    var files = Array.prototype.slice.call(input.files || []);
    files.forEach(function (f) { addFile(sec, f); });
    input.value = '';
  });

  // Clear notes together with "Reset all data" (only if the user confirms).
  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('#resetData') : null;
    if (!btn) return;
    var orig = window.confirm;
    window.confirm = function (m) {
      var ok = orig.call(window, m);
      window.confirm = orig;
      if (ok) {
        try { localStorage.removeItem(KEY); } catch (e) { /* blocked */ }
        STORE = {};
      }
      return ok;
    };
  }, true);

  inject();
  renderAll();
})();
