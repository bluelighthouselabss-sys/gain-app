/* zaino.js — Vano zaino: batterie (Sport), sabbia nella clessidra (Zen), talismani (Habit), acqua nella bottiglia (Cibo).
   I valori si leggono da GainGardenAPI; sabbia e acqua si muovono con il sensore di movimento. */
(function () {
  'use strict';

  var overlay = document.getElementById('zainoOverlay');
  var svg = document.getElementById('zainoSvg');
  var fab = document.getElementById('zainoFab');
  var closeBtn = document.getElementById('zainoClose');
  if (!overlay || !svg || !fab) return;

  var ppOverlay = document.getElementById('portapranzoOverlay');
  var ppClose = document.getElementById('portapranzoClose');

  var ENERGY_LEVELS = 3;      // 3,00 batterie (100 min di Sport = 1 batteria)
  var ZEN_FULL_MIN = 60;      // clessidra piena a 60 minuti Zen
  var DROPS_FULL = 20;        // bottiglia piena a 20 gocce (10 pasti)
  var TAL_MAX_ICONS = 6;

  var data = { sport: 0, zen: 0, drops: 0, tal: 0 };
  var tiltX = 0, tiltY = 0;
  var visible = false, raf = null, t0 = 0, motionOn = false;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function f2(n) { return (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace('.', ','); }

  function readData() {
    var api = window.GainGardenAPI;
    var st = (api && api.getStats) ? api.getStats() : {};
    data.sport = Math.max(0, Number(st.sportMin) || 0);
    data.zen = Math.max(0, Number(st.zenMin) || 0);
    data.drops = Math.max(0, Number(st.drops) || 0);
    data.tal = 0;
    if (api && api.getTalismans) data.tal = Math.max(0, Number(api.getTalismans()) || 0);
  }

  function defs() {
    return '<defs>' +
      '<clipPath id="zHgTop"><path d="M431,238 C431,252 441,267 460,281 C469,287 475,293 477,299 L485,299 C487,293 493,287 502,281 C521,267 531,252 531,238 Z"/></clipPath>' +
      '<clipPath id="zHgBot"><path d="M477,299 L485,299 C487,305 493,311 502,317 C516,326 527,331 531,338 L431,338 C435,331 446,326 460,317 C469,311 475,305 477,299 Z"/></clipPath>' +
      '<clipPath id="zBottleClip"><path d="M708,264 C708,244 722,230 735,224 L735,200 L765,200 L765,224 C778,230 792,244 792,264 L792,331 L708,331 Z"/></clipPath>' +
      '<linearGradient id="zCharge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb44a"/><stop offset="1" stop-color="#e07a16"/></linearGradient>' +
      '<linearGradient id="zSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0a0"/><stop offset="1" stop-color="#d99a3a"/></linearGradient>' +
      '<linearGradient id="zWaterG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#0284c7"/></linearGradient>' +
      '<radialGradient id="zGold" cx="35%" cy="30%"><stop offset="0" stop-color="#ffe89a"/><stop offset="1" stop-color="#d99a22"/></radialGradient>' +
    '</defs>';
  }

  function batteriesSvg() {
    var level = clamp(data.sport / 100, 0, ENERGY_LEVELS);
    var html = '';
    for (var i = 0; i < ENERGY_LEVELS; i++) {
      var frac = clamp(level - i, 0, 1);
      if (frac <= 0.001) continue;
      var cx = 300 + i * 34;
      var h = 97 * frac;
      html += '<g transform="translate(' + cx + ',0)">' +
        '<rect x="-9" y="205" width="18" height="14" rx="3" fill="#e5932b" stroke="#7a4a10" stroke-width="1.5"/>' +
        '<rect x="-13" y="217" width="26" height="105" rx="6" fill="#17191d" stroke="#0a0b0d" stroke-width="2.5"/>' +
        '<rect x="-9" y="221" width="18" height="97" rx="3" fill="#23262b"/>' +
        '<rect x="-9" y="' + (318 - h).toFixed(1) + '" width="18" height="' + h.toFixed(1) + '" rx="3" fill="url(#zCharge)"/>' +
        '<rect x="-6" y="223" width="3" height="92" rx="1.5" fill="rgba(255,255,255,.18)"/>' +
      '</g>';
    }
    return html;
  }

  function hourglassSvg() {
    var level = clamp(data.zen / ZEN_FULL_MIN, 0, 1);
    var top = 1 - level, bot = level;
    var html = '';
    html += '<g clip-path="url(#zHgTop)"><g id="zSandTop">' +
      '<rect x="425" y="' + (299 - 60 * top).toFixed(1) + '" width="112" height="' + (60 * top + 2).toFixed(1) + '" fill="url(#zSand)"/>' +
    '</g></g>';
    if (level > 0 && level < 1) {
      html += '<rect x="479" y="297" width="3" height="14" rx="1.5" fill="#f6cc80" opacity=".9"/>';
    }
    html += '<g clip-path="url(#zHgBot)"><g id="zSandBot">' +
      '<rect x="425" y="' + (336 - 36 * bot).toFixed(1) + '" width="112" height="' + (36 * bot + 2).toFixed(1) + '" fill="url(#zSand)"/>' +
    '</g></g>';
    return html;
  }

  function talismanMedallion(x, y, i) {
    return '<g class="z-pend" data-x="' + x + '" data-y="' + y + '" data-i="' + i + '" transform="translate(' + x + ',' + y + ')">' +
      '<circle r="15" fill="url(#zGold)" stroke="#7a4c0c" stroke-width="2"/>' +
      '<circle r="11" fill="#3a2a10"/>' +
      '<path d="M0,-8 L0,8 M-7,-2 L7,-2 M-5,4 L5,4 M-6,-7 L0,-1 L6,-7" stroke="#f3c34a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
    '</g>';
  }

  function talismansSvg() {
    var count = Math.min(TAL_MAX_ICONS, Math.floor(data.tal));
    var pos = [[576, 239], [622, 239], [576, 272], [622, 272], [576, 305], [622, 305]];
    var html = '';
    for (var i = 0; i < count; i++) html += talismanMedallion(pos[i][0], pos[i][1], i);
    return html;
  }

  function bottleSvg() {
    var level = clamp(data.drops / DROPS_FULL, 0, 1);
    if (level <= 0.001) return '';
    var topY = 324 - 62 * level;
    return '<g clip-path="url(#zBottleClip)">' +
      '<g id="zWater" data-y="' + topY.toFixed(1) + '">' +
        '<rect x="700" y="' + (topY + 2).toFixed(1) + '" width="100" height="' + (334 - topY).toFixed(1) + '" fill="url(#zWaterG)" opacity=".82"/>' +
        '<path d="M702,' + topY.toFixed(1) + ' Q724,' + (topY - 4).toFixed(1) + ' 748,' + topY.toFixed(1) + ' T796,' + topY.toFixed(1) + ' L796,' + (topY + 6).toFixed(1) + ' L702,' + (topY + 6).toFixed(1) + ' Z" fill="#9ee2ff" opacity=".9"/>' +
      '</g>' +
      '<rect x="716" y="268" width="5" height="52" rx="2.5" fill="rgba(255,255,255,.28)"/>' +
    '</g>';
  }

  function render() {
    readData();
    svg.innerHTML = defs() + batteriesSvg() + hourglassSvg() + talismansSvg() + bottleSvg();
    svg.setAttribute('data-sport', f2(data.sport / 100));
    svg.setAttribute('data-zen', String(data.zen));
    svg.setAttribute('data-drops', String(data.drops));
    svg.setAttribute('data-tal', f2(data.tal));
  }

  function tick(now) {
    if (!visible) return;
    var t = (now - t0) / 1000;
    var tx = tiltX, ty = tiltY;
    var st = document.getElementById('zSandTop');
    if (st) st.setAttribute('transform', 'translate(' + (tx * 2 + Math.sin(t * 1.7) * 0.5).toFixed(2) + ',0)');
    var sb = document.getElementById('zSandBot');
    if (sb) sb.setAttribute('transform', 'translate(' + (tx * 3).toFixed(2) + ',' + (ty * 1).toFixed(2) + ')');
    var w = document.getElementById('zWater');
    if (w) {
      var dx = tx * 4, dy = Math.sin(t * 2.2) * 1.3 + ty * 2;
      w.setAttribute('transform', 'translate(' + dx.toFixed(2) + ',' + dy.toFixed(2) + ')');
    }
    var pends = svg.querySelectorAll('.z-pend');
    for (var i = 0; i < pends.length; i++) {
      var g = pends[i];
      var px = g.getAttribute('data-x'), py = g.getAttribute('data-y');
      var rot = tx * 9 + Math.sin(t * 1.6 + i) * 2;
      g.setAttribute('transform', 'translate(' + px + ',' + py + ') rotate(' + rot.toFixed(2) + ')');
    }
    raf = requestAnimationFrame(tick);
  }

  function applyAlbumTilt(deg) {
    var els = document.querySelectorAll('.album-tilt');
    for (var i = 0; i < els.length; i++) els[i].style.transform = 'rotate(' + deg.toFixed(1) + 'deg)';
  }
  function onOrient(e) {
    if (typeof e.gamma === 'number') {
      tiltX = clamp(e.gamma / 35, -1, 1);
      applyAlbumTilt(clamp(e.gamma * 0.9, -24, 24));
    }
    if (typeof e.beta === 'number') tiltY = clamp((e.beta - 45) / 45, -1, 1);
  }

  function enableMotion() {
    if (motionOn) return;
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (r) {
          if (r === 'granted') { motionOn = true; window.addEventListener('deviceorientation', onOrient, true); }
        }).catch(function () { /* sensore non disponibile */ });
      } else if (typeof DeviceOrientationEvent !== 'undefined' || 'ondeviceorientation' in window) {
        motionOn = true;
        window.addEventListener('deviceorientation', onOrient, true);
      }
    } catch (e) { /* sensore non disponibile */ }
  }

  function open() {
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('zaino-on');
    render();
    enableMotion();
    visible = true;
    t0 = performance.now();
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }

  function close() {
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('zaino-on');
    visible = false;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  function openPortapranzo() {
    if (!ppOverlay) return;
    ppOverlay.hidden = false;
    ppOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('portapranzo-on');
    enableMotion();
  }
  function closePortapranzo() {
    if (!ppOverlay) return;
    ppOverlay.hidden = true;
    ppOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('portapranzo-on');
  }

  fab.addEventListener('click', open);
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-album-zaino],[data-album-pp]') : null;
    if (!t) return;
    enableMotion();
    if (t.hasAttribute('data-album-zaino')) open();
    if (t.hasAttribute('data-album-pp')) openPortapranzo();
  });
  if (closeBtn) closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', function (ev) {
    if (ev.target === overlay) close();
  });
  if (ppClose) ppClose.addEventListener('click', closePortapranzo);
  if (ppOverlay) ppOverlay.addEventListener('click', function (ev) {
    if (ev.target === ppOverlay) closePortapranzo();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !overlay.hidden && document.body.classList.contains('zaino-on')) close();
  });

  window.GainZaino = { open: open, close: close, refresh: render };
})();
