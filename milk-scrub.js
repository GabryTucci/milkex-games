/* MILKeX — barra per scorrere veloce nel PDF (computer e MILKeX Mobile).
   MXScrub(scroller, opts): una maniglia sul bordo destro; trascinandola si va subito a qualunque punto del PDF,
   con il numero di pagina accanto. Compare quando si scorre, poi sparisce.
   opts.page(): [pagina corrente, totale] (facoltativo). */
(function () {
  "use strict";
  var CSS = ".mxscrub{position:absolute;top:0;right:0;width:30px;z-index:15;pointer-events:none;opacity:0;transition:opacity .25s}" +
    ".mxscrub.on,.mxscrub.drag{opacity:1}" +
    ".mxscrub .th{position:absolute;top:0;will-change:transform;right:3px;width:22px;height:46px;border-radius:11px;pointer-events:auto;touch-action:none;cursor:grab;" +
    "background:rgba(40,30,60,.82);border:1px solid rgba(255,255,255,.22);box-shadow:0 4px 14px rgba(0,0,0,.35);display:grid;place-items:center}" +
    ".mxscrub .th::before{content:'';width:8px;height:14px;border-top:2px solid rgba(255,255,255,.75);border-bottom:2px solid rgba(255,255,255,.75)}" +
    ".mxscrub.drag .th{cursor:grabbing;background:#db6a2c;border-color:transparent}" +
    ".mxscrub .bb{position:absolute;top:0;right:34px;padding:4px 10px;border-radius:12px;background:rgba(21,15,33,.88);color:#fff;font:600 13px/1.3 system-ui,sans-serif;" +
    "white-space:nowrap;opacity:0;transform:translateX(6px);transition:opacity .15s,transform .15s;font-variant-numeric:tabular-nums}" +
    ".mxscrub.drag .bb{opacity:1;transform:none}" +
    ":root[data-theme='light'] .mxscrub .th{background:rgba(255,252,246,.95);border-color:rgba(29,23,38,.18)}" +
    ":root[data-theme='light'] .mxscrub .th::before{border-color:rgba(29,23,38,.55)}" +
    ":root[data-theme='light'] .mxscrub.drag .th{background:#db6a2c}:root[data-theme='light'] .mxscrub.drag .th::before{border-color:#fff}" +
    "@media (pointer:fine){.mxscrub .th{width:14px;height:40px;right:3px}.mxscrub.has{opacity:.55}.mxscrub.has:hover,.mxscrub.on{opacity:1}}" +
    /* la barra di sistema sparisce: al suo posto c'è solo questa (una sola, allineata) */
    ".mxscrub-sc{scrollbar-width:none}.mxscrub-sc::-webkit-scrollbar{display:none}" +
    ".mxscrub::after{content:'';position:absolute;top:0;bottom:0;right:13px;width:2px;border-radius:1px;background:rgba(128,120,150,.28);z-index:-1}" +
    "@media (pointer:fine){.mxscrub{pointer-events:auto}.mxscrub::after{right:9px}}";
  function style() { if (document.getElementById("mxscrub-css")) return; var s = document.createElement("style"); s.id = "mxscrub-css"; s.textContent = CSS; document.head.appendChild(s); }

  window.MXScrub = function (sc, opts) {
    opts = opts || {}; style();
    var host = sc.parentElement;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    var bar = document.createElement("div"); bar.className = "mxscrub";
    var th = document.createElement("div"); th.className = "th"; th.setAttribute("aria-label", "Scorri veloce");
    var bb = document.createElement("div"); bb.className = "bb";
    bar.append(th, bb); host.appendChild(bar);
    var hideT = 0, drag = null;
    sc.classList.add("mxscrub-sc");
    function geo() {   // la barra copre in altezza la zona visibile dello scroller
      bar.style.top = sc.offsetTop + 8 + "px"; bar.style.height = Math.max(0, sc.clientHeight - 16) + "px";
    }
    // le misure si leggono tutte insieme e prima di scrivere; la maniglia si sposta senza rifare l'impaginazione
    function metti(y, a) { th.style.transform = "translateY(" + y + "px)"; bb.style.top = y + a / 2 - 13 + "px"; }
    function place() {
      var max = sc.scrollHeight - sc.clientHeight, a = th.offsetHeight, h = sc.clientHeight - 16 - a;
      var y = max > 0 ? sc.scrollTop / max * h : 0;
      var p = drag && opts.page && opts.page();   // il numero accanto si vede solo trascinando
      metti(y, a); if (p) bb.textContent = p[0] + " / " + p[1]; return y;
    }
    // su computer la maniglia resta visibile (sostituisce la barra di sistema); col dito compare quando si scorre
    var fine = matchMedia("(pointer:fine)").matches;
    function avail() { var ok = sc.scrollHeight - sc.clientHeight > 4; bar.classList.toggle("has", ok && fine); if (ok) { geo(); place(); } return ok; }
    if (window.ResizeObserver) new ResizeObserver(avail).observe(sc);
    setInterval(function () { if (sc.isConnected) avail(); }, 1500);
    // clic sulla traccia: salta lì
    bar.addEventListener("pointerdown", function (e) {
      if (e.target !== bar) return;
      var r = bar.getBoundingClientRect(), h = bar.clientHeight - th.offsetHeight;
      var y = Math.max(0, Math.min(h, e.clientY - r.top - th.offsetHeight / 2));
      sc.scrollTop = h > 0 ? y / h * (sc.scrollHeight - sc.clientHeight) : 0;
    });
    function show() {
      var max = sc.scrollHeight - sc.clientHeight; if (max <= 4) return avail();
      if (!fine && max < sc.clientHeight * 2) return;   // documento corto: col dito non serve
      if (!bar.classList.contains("on")) avail(); else place(); bar.classList.add("on"); clearTimeout(hideT);
      hideT = setTimeout(function () { if (!drag) bar.classList.remove("on"); }, 1400);
    }
    var inCoda = 0;   // al massimo una volta per fotogramma
    sc.addEventListener("scroll", function () { if (!inCoda) inCoda = requestAnimationFrame(function () { inCoda = 0; if (!drag) show(); else place(); }); }, { passive: true });
    th.addEventListener("pointerdown", function (e) {
      e.preventDefault(); e.stopPropagation(); th.setPointerCapture(e.pointerId);
      drag = { y: e.clientY, t: place() }; bar.classList.add("drag", "on"); clearTimeout(hideT);
    });
    th.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var h = bar.clientHeight - th.offsetHeight, y = Math.max(0, Math.min(h, drag.t + e.clientY - drag.y));
      sc.scrollTop = h > 0 ? y / h * (sc.scrollHeight - sc.clientHeight) : 0;
      place(); metti(y, th.offsetHeight);
    });
    function end() { if (!drag) return; drag = null; bar.classList.remove("drag"); show(); }
    th.addEventListener("pointerup", end); th.addEventListener("pointercancel", end);
    return { show: show, el: bar };
  };
})();
