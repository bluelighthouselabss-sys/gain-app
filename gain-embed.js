/* Gain dentro Minute5: iframe in view-home, sezione Jar rimovibile dal Sandbox. */
(function () {
  var JAR_KEY = "piggysmoke_hide_jar_v1";

  function jarHidden() {
    try { return localStorage.getItem(JAR_KEY) === "1"; } catch (e) { return false; }
  }

  function applyJarVisibility() {
    var hide = jarHidden();
    var nav = document.getElementById("bottomNav");
    var slot = document.getElementById("slotJar");
    if (slot) slot.style.display = hide ? "none" : "";
    if (nav) nav.classList.toggle("jar-hidden", hide);
    var btn = document.getElementById("btnToggleJarSection");
    if (btn) btn.textContent = hide ? "🫙 Mostra sezione Jar" : "🫙 Rimuovi sezione Jar";
  }

  /* L'iframe arriva fino in fondo allo schermo; la tabbar di Gain sta in basso dentro l'iframe. */
  function sizeGainFrame() {
    var frame = document.getElementById("gainFrame");
    if (!frame) return;
    var top = frame.getBoundingClientRect().top;
    var h = Math.max(320, Math.round(window.innerHeight - top));
    frame.style.height = h + "px";
    var r = frame.getBoundingClientRect();
    var diff = Math.round(window.innerHeight - r.bottom);
    if (Math.abs(diff) > 1) frame.style.height = Math.max(320, h + diff) + "px";
  }

  /* Barra Hub/Jar/Garden sempre in alto, in tutte le sezioni. */
  function layoutGainMode() {
    var home = document.getElementById("view-home");
    var onHome = !!(home && home.classList.contains("active"));
    document.body.classList.toggle("gain-mode", onHome);
    document.body.classList.add("nav-top");
    var nav = document.getElementById("bottomNav");
    var embed = document.getElementById("gainEmbed");
    var sticky = document.getElementById("topStickyBar");
    if (nav && embed) {
      if (window.scrollY || window.pageYOffset) window.scrollTo(0, 0);
      var sr = sticky ? sticky.getBoundingClientRect() : null;
      var bottom = (sr && sr.height > 0) ? sr.bottom : 0;
      nav.style.top = Math.max(8, Math.round(bottom + 6)) + "px";
      nav.style.bottom = "auto";
      var barH = nav.offsetHeight || 55;
      embed.style.paddingTop = onHome ? (barH + 12) + "px" : "";
    }
    sizeGainFrame();
    if (window.requestAnimationFrame) window.requestAnimationFrame(sizeGainFrame);
    setTimeout(sizeGainFrame, 250);
  }

  function syncGainMode() {
    layoutGainMode();
  }

  /* Messaggi all'iframe di Gain (stanze del Hub, ritorno alla Home di Gain). */
  function postToGain(msg) {
    var f = document.getElementById("gainFrame");
    if (!f) return;
    function send() { if (f.contentWindow) f.contentWindow.postMessage(msg, "*"); }
    var doc = null;
    try { doc = f.contentDocument; } catch (e) {}
    if (doc && doc.readyState === "complete") send();
    else f.addEventListener("load", function () { setTimeout(send, 50); }, { once: true });
  }

  function toggleJarSection() {
    var hide = !jarHidden();
    try { localStorage.setItem(JAR_KEY, hide ? "1" : "0"); } catch (e) {}
    applyJarVisibility();
    layoutGainMode();
    if (hide) {
      var active = document.querySelector(".view.active");
      var id = active ? active.id : "";
      if (id === "view-jar" || id === "view-wallet" || id === "view-garage") {
        if (typeof window.goTab === "function") window.goTab("view-home");
      }
    }
  }

  function init() {
    applyJarVisibility();
    syncGainMode();
    var btn = document.getElementById("btnToggleJarSection");
    if (btn) btn.addEventListener("click", toggleJarSection);
    document.querySelectorAll(".sub-pill[data-room]").forEach(function (b) {
      b.addEventListener("click", function () {
        var room = b.getAttribute("data-room");
        var home = document.getElementById("view-home");
        if (!(home && home.classList.contains("active")) && typeof window.goTab === "function") window.goTab("view-home");
        postToGain({ type: "m5-gain", action: "room", room: room });
      });
    });
    var piggy = document.getElementById("navPiggyBtn");
    if (piggy) piggy.addEventListener("click", function () {
      postToGain({ type: "m5-gain", action: "home" });
    });
    window.addEventListener("message", function (ev) {
      var d = ev.data;
      if (!d || typeof d !== "object" || d.type !== "m5-gain") return;
      if (d.action === "settings") {
        var dr = document.getElementById("sideDrawer");
        var bk = document.getElementById("drawerBackdrop");
        if (dr) dr.classList.add("open");
        if (bk) bk.classList.add("open");
      }
    });
    var views = document.querySelectorAll(".view");
    if (views.length && window.MutationObserver) {
      var mo = new MutationObserver(syncGainMode);
      views.forEach(function (v) { mo.observe(v, { attributes: true, attributeFilter: ["class"] }); });
    }
    window.addEventListener("resize", layoutGainMode);
    window.addEventListener("load", function () { applyJarVisibility(); syncGainMode(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.applyJarVisibility = applyJarVisibility;
  window.sizeGainFrame = sizeGainFrame;
  window.layoutGainMode = layoutGainMode;
  window.syncGainMode = syncGainMode;
  window.toggleJarSection = toggleJarSection;
})();
