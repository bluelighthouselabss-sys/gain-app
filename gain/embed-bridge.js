/* Ponte Minute5 -> Gain: apre le stanze del Hub (es. Balance) e torna alla Home di Gain. */
(function () {
  function roomBtn(name) {
    return document.querySelector('.hub-room[data-hub-room="' + name + '"]');
  }
  function toHubMain() {
    var hub = document.querySelector('[data-hub-panel="hub"]');
    if (document.body.classList.contains("hub-other") && hub) hub.click();
  }
  window.addEventListener("message", function (ev) {
    var d = ev.data;
    if (!d || typeof d !== "object" || d.type !== "m5-gain") return;
    if (d.action === "room" && d.room) {
      var b = roomBtn(d.room);
      if (!b) return;
      if (b.classList.contains("on")) toHubMain();
      else b.click();
    } else if (d.action === "home") {
      toHubMain();
    }
  });
})();
