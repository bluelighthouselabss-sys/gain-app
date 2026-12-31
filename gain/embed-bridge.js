/* Ponte Minute5 -> Gain: apre le stanze del Hub (es. Balance) e torna alla Home di Gain. */
(function () {
  function toHubMain() {
    try { if (typeof window.gainGoHome === 'function') { window.gainGoHome(); return; } } catch (e) {}
    var hub = document.querySelector('[data-hub-panel="hub"]');
    if (document.body.classList.contains("hub-other") && hub) hub.click();
  }
  /* Tasto tondo prima del saldo (ex "I tuoi dati"): apre le impostazioni di Minute5 */
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest("#profileOpen")) {
      ev.preventDefault();
      ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
      try { window.parent.postMessage({ type: "m5-gain", action: "settings" }, "*"); } catch (e) {}
    }
  }, true);

  window.addEventListener("message", function (ev) {
    var d = ev.data;
    if (!d || typeof d !== "object" || d.type !== "m5-gain") return;
    if (d.action === "room" && d.room) {
      try { if (typeof window.gainOpenRoom === 'function') { window.gainOpenRoom(d.room); return; } } catch (e) {}
      var b = document.querySelector('.hub-room[data-hub-room="' + d.room + '"]');
      if (!b) return;
      if (b.classList.contains("on")) toHubMain();
      else b.click();
    } else if (d.action === "home") {
      toHubMain();
    } else if (d.action === "simDay" && d.day) {
      try { if (typeof window.applySimDay === 'function') window.applySimDay(d.day); } catch (e) {}
    }
  });
})();
