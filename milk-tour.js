/* MILKeX — guida e tour guidato, uguale in tutte le schermate (PC, laboratori, MILKeX Mobile).
   Ogni pagina registra i suoi passi con MXTour.define(chiave, titolo, passi); un passo è
   { el: "selettore" (facoltativo), t: "titolo", d: "spiegazione" }. I passi il cui elemento non è visibile si saltano.
   Il pulsante «?» in basso a destra apre la guida della schermata: l'elenco di tutto e il tour.
   La prima volta che si apre una schermata (subito dopo l'installazione) il tour parte da solo. */
(() => {
  "use strict";
  const PAGES = {}, ORDER = [];
  const css = `
#mxhelp{position:fixed;right:22px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:3500;width:64px;height:58px;border-radius:12px;
  border:1px solid var(--mxt-line);background:var(--mxt-bg);display:grid;place-items:center;cursor:pointer;padding:0;
  transition:background-color .14s}
#mxhelp svg{width:32px;height:32px}
/* in fila con gli altri pulsanti in basso a destra (giochi, scatola, scanner) */
body.mxh .cowdock,body.mxh .gamebtn:not(.qm){right:96px!important}
@media (max-width:699px){#mxhelp{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));width:48px;height:44px;border-radius:8px}#mxhelp svg{width:26px;height:26px}
  body.mxh .cowdock,body.mxh .gamebtn:not(.qm){right:66px!important}}
#mxhelp:focus-visible{outline:2px solid #7a4fd0;outline-offset:2px}
:root{--mxt-bg:#fffcf6;--mxt-fg:#1d1726;--mxt-mut:#5f586b;--mxt-line:#e3dacb;--mxt-ac:#7a4fd0;--mxt-or:#db6a2c}
:root[data-theme="dark"]{--mxt-bg:#1a1529;--mxt-fg:#efeaf8;--mxt-mut:#ada3c4;--mxt-line:#2e2545;--mxt-ac:#a184ec;--mxt-or:#f2914f}
#mxtour-hole{position:fixed;z-index:3600;border-radius:12px;pointer-events:none;box-shadow:0 0 0 2px var(--mxt-or);
  transition:left .3s,top .3s,width .3s,height .3s}
#mxtour-block{position:fixed;inset:0;z-index:3599;background:rgba(16,12,27,.55)}
#mxtour-card,#mxguide{position:fixed;z-index:3601;width:min(360px,calc(100vw - 32px));background:var(--mxt-bg);color:var(--mxt-fg);
  border:1px solid var(--mxt-line);border-radius:12px;padding:20px 20px 16px;box-shadow:0 12px 32px rgba(0,0,0,.18);
  font:14px/1.5 "Geist",system-ui,-apple-system,"Segoe UI",sans-serif;transition:left .3s,top .3s}
#mxtour-card .k{font:12px "Geist Mono",ui-monospace,monospace;color:var(--mxt-ac)}
#mxtour-card h4,#mxguide h3{margin:4px 0 6px;font:400 20px/1.25 "Latin Modern","CMU Serif",Georgia,serif}
#mxtour-card p{margin:0 0 14px;color:var(--mxt-fg);opacity:.85}
.mxt-row{display:flex;gap:8px;align-items:center}
.mxt-row .sp{flex:1}
.mxt-b{min-height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--mxt-line);background:transparent;color:var(--mxt-fg);font:inherit;cursor:pointer}
.mxt-b:hover{border-color:var(--mxt-ac)}
.mxt-b.pri{background:#b8511a;border-color:transparent;color:#fffcf6;font-weight:500;box-shadow:inset 0 -3px 0 rgba(29,23,38,.22)}
:root[data-theme="dark"] .mxt-b.pri{background:#f2914f;color:#1d1222}
.mxt-b.lnk{border:0;padding:0 4px;color:var(--mxt-mut)}
.mxt-dots{display:flex;gap:4px;margin:0 0 12px}.mxt-dots i{flex:1;height:4px;background:var(--mxt-line)}.mxt-dots i.on{background:var(--mxt-or)}
#mxguide{left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 32px));max-height:min(80vh,720px);display:flex;flex-direction:column;padding:20px}
#mxguide-back{position:fixed;inset:0;z-index:3600;background:rgba(16,12,27,.45)}
#mxguide .sub{margin:0 0 12px;color:var(--mxt-mut)}
#mxguide .lst{overflow:auto;margin:0 -6px 14px;padding:0 6px}
#mxguide .it{display:block;width:100%;text-align:left;padding:10px 12px;margin:0 0 6px;border-radius:8px;border:1px solid var(--mxt-line);background:transparent;color:inherit;font:inherit;cursor:pointer}
#mxguide .it:hover{border-color:var(--mxt-ac)}
#mxguide .it b{display:block;font-weight:500}
#mxguide .it span{display:block;color:var(--mxt-mut);font-size:13px}
#mxguide .grp{font:12px "Geist Mono",ui-monospace,monospace;color:var(--mxt-ac);margin:14px 0 6px}
@media (max-width:640px){#mxguide{padding:16px}}
html.noanim #mxtour-hole,html.noanim #mxtour-card{transition:none}`;
  const st = document.createElement("style"); st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  const seen = k => { try { return localStorage.getItem("mx.tour." + k) === "1"; } catch (e) { return true; } };
  const mark = k => { try { localStorage.setItem("mx.tour." + k, "1"); } catch (e) { } };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const visible = n => { if (!n) return false; const r = n.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(n).visibility !== "hidden"; };
  const find = s => { if (!s) return null; for (const q of [].concat(s)) { const n = [...document.querySelectorAll(q)].find(visible); if (n) return n; } return null; };

  let cur = null;   // tour in corso
  function stop() {
    if (!cur) return;
    ["mxtour-hole", "mxtour-card", "mxtour-block"].forEach(id => { const n = document.getElementById(id); if (n) n.remove(); });
    removeEventListener("resize", cur.place); removeEventListener("keydown", cur.key, true); cur = null;
  }
  function start(key, from) {
    const pg = PAGES[key]; if (!pg) return;
    stop(); closeGuide(); mark(key);
    const steps = pg.steps.filter(s => !s.el || find(s.el) || s.always);
    if (!steps.length) return;
    let i = Math.max(0, steps.indexOf(pg.steps[from]) >= 0 ? steps.indexOf(pg.steps[from]) : 0);
    const block = el("div"); block.id = "mxtour-block";
    const hole = el("div"); hole.id = "mxtour-hole";
    const card = el("div"); card.id = "mxtour-card"; card.setAttribute("role", "dialog"); card.setAttribute("aria-live", "polite");
    document.body.append(block, hole, card);
    const place = () => {
      const s = steps[i], n = s.el ? find(s.el) : null;
      const vw = innerWidth, vh = innerHeight, cw = card.offsetWidth, ch = card.offsetHeight;
      if (n) {
        n.scrollIntoView({ block: "nearest", inline: "nearest" });
        const r = n.getBoundingClientRect(), p = 6;
        Object.assign(hole.style, { display: "block", left: r.left - p + "px", top: r.top - p + "px", width: r.width + 2 * p + "px", height: r.height + 2 * p + "px" });
        const hx = r.left - p, hy = r.top - p, hw = r.width + 2 * p, hh = r.height + 2 * p;
        block.style.clipPath = `path(evenodd, "M0 0H${vw}V${vh}H0Z M${hx} ${hy}h${hw}v${hh}h${-hw}Z")`;
        let x = r.right + 16, y = r.top;
        if (x + cw > vw - 12) x = r.left - cw - 16;
        if (x < 12) { x = Math.min(Math.max(12, r.left), vw - cw - 12); y = r.bottom + 14; if (y + ch > vh - 12) y = r.top - ch - 14; }
        card.style.left = Math.max(12, x) + "px"; card.style.top = Math.max(12, Math.min(y, vh - ch - 12)) + "px";
      } else {
        Object.assign(hole.style, { display: "none" }); block.style.clipPath = "none";
        card.style.left = (vw - cw) / 2 + "px"; card.style.top = (vh - ch) / 2 + "px";
      }
    };
    // se nel frattempo si apre un'altra finestra (novità, accesso a GitHub…) il tour aspetta che si chiuda
    const BUSY = "#splash, #ghgate, .modal-back, .sheet";
    const draw = () => {
      if (!cur || cur.card !== card) return;
      if (document.querySelector(BUSY)) { block.hidden = hole.hidden = card.hidden = true; setTimeout(draw, 800); return; }
      block.hidden = hole.hidden = card.hidden = false;
      const s = steps[i];
      card.replaceChildren();
      const dots = el("div", "mxt-dots"); steps.forEach((_, j) => dots.append(el("i", j <= i ? "on" : "")));
      const row = el("div", "mxt-row");
      const skip = el("button", "mxt-b lnk", i === steps.length - 1 ? "" : "Salta il tour"); skip.onclick = stop;
      const back = el("button", "mxt-b", "Indietro"); back.onclick = () => { i--; draw(); }; back.hidden = i === 0;
      const next = el("button", "mxt-b pri", i === steps.length - 1 ? "Fine" : "Avanti"); next.onclick = () => { if (i === steps.length - 1) stop(); else { i++; draw(); } };
      row.append(skip, el("span", "sp"), back, next);
      card.append(dots, el("div", "k", `${pg.title} · ${i + 1}/${steps.length}`), el("h4", "", s.t), el("p", "", s.d), row);
      requestAnimationFrame(place); next.focus({ preventScroll: true });
    };
    const key2 = e => {
      if (e.key === "Escape") { e.preventDefault(); stop(); }
      else if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); card.querySelector(".pri").click(); }
      else if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); i--; draw(); }
    };
    block.onclick = () => card.querySelector(".pri").focus();
    cur = { place, key: key2, card };
    addEventListener("resize", place); addEventListener("keydown", key2, true);
    draw();
  }

  // ---------- guida: tutto quello che c'è nella schermata, con il tour
  function closeGuide() { ["mxguide", "mxguide-back"].forEach(id => { const n = document.getElementById(id); if (n) n.remove(); }); }
  function guide() {
    closeGuide(); stop();
    // schermata senza una guida sua: si mostra comunque il pannello (con la guida dei giochi, se c'è) invece di non fare nulla
    const key = ORDER.filter(k => { try { return PAGES[k].when(); } catch (e) { return false; } }).pop();
    const pg = PAGES[key] || { title: document.title.replace(/^MILKeX\s*[—-]\s*/, "") || "MILKeX", steps: [], intro: "In questa schermata non ci sono comandi da spiegare." };
    const back = el("div"); back.id = "mxguide-back"; back.onclick = closeGuide;
    const g = el("div"); g.id = "mxguide"; g.setAttribute("role", "dialog"); g.setAttribute("aria-label", "Guida");
    g.append(el("h3", "", "Guida · " + pg.title), el("p", "sub", pg.intro || "Tutto quello che trovi in questa schermata. Tocca una voce per vederla nel tour."));
    const lst = el("div", "lst");
    let grp = null;
    pg.steps.forEach((s, j) => {
      if (s.g && s.g !== grp) { grp = s.g; lst.append(el("div", "grp", s.g)); }
      const b = el("button", "it"); b.append(el("b", "", s.t), el("span", "", s.d));
      b.onclick = () => start(key, j); lst.append(b);
    });
    if (window.MX_GAME_HELP && !document.documentElement.classList.contains("noanim") && (!window.MX_PLAYGROUND || MX_PLAYGROUND())) {
      lst.append(el("div", "grp", "Giochi"));
      const dark = document.documentElement.dataset.theme === "dark";
      const b = el("button", "it"); b.append(el("b", "", dark ? "Mumù nello spazio" : "Il laboratorio di Mimì"),
        el("span", "", dark ? "Come si gioca con Mumù astronauta, la gravità delle galassie e Nightmare before the exam." : "La mucca, il cannone all'uranio, la scatola di Schrödinger e lo scanner a raggi X."));
      b.onclick = () => { closeGuide(); MX_GAME_HELP(); }; lst.append(b);
    }
    const row = el("div", "mxt-row");
    const c = el("button", "mxt-b", "Chiudi"); c.onclick = closeGuide;
    const go = el("button", "mxt-b pri", "Avvia il tour guidato"); go.onclick = () => start(key, 0);
    row.append(el("span", "sp"), c); if (pg.steps.length) row.append(go);
    g.append(lst, row);
    document.body.append(back, g);
    addEventListener("keydown", function esc(e) { if (e.key === "Escape") { closeGuide(); removeEventListener("keydown", esc); } });
    (pg.steps.length ? go : c).focus();
  }

  function button() {
    if (document.getElementById("mxhelp")) return;
    const b = el("button"); b.id = "mxhelp"; b.type = "button";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="var(--mxt-ac)" stroke-width="1.8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.6v.2" fill="none" stroke="var(--mxt-ac)" stroke-width="1.8" stroke-linecap="round"/></svg>';
    b.title = "Guida: come funziona questa schermata"; b.setAttribute("aria-label", "Guida");
    b.onclick = guide;
    // nell'editor ogni angolo ha dei comandi: la guida sta nella barra in alto, così non ne copre nessuno
    const set = document.querySelector("#tb > #setBtn"), slot = document.getElementById("helpSlot");   // helpSlot: posto riservato nella barra degli strumenti AI
    if (slot) slot.append(b); else if (set) { b.className = "tbtn"; set.before(b); } else { document.body.classList.add("mxh"); document.body.append(b); }
  }

  window.MXTour = {
    /* key: nome della schermata; when(): vero quando la schermata è quella aperta (per le app a più schermate) */
    define(key, title, steps, opts = {}) {
      PAGES[key] = { title, steps, intro: opts.intro, when: opts.when || (() => true) };
      if (!ORDER.includes(key)) ORDER.push(key);
      const go = () => {
        button();
        // prima volta su questa schermata: il tour parte da solo, quando la pagina si è sistemata
        // (aspetta che non ci sia nulla davanti: avvio, accesso a GitHub, finestre aperte)
        if (!seen(key) && !opts.manual) {
          let tries = 0;
          const tryStart = () => {
            if (cur || seen(key)) return;
            const busy = document.querySelector("#splash, #ghgate, .modal-back, .modal, .sheet, #mxguide") || !PAGES[key].when();
            if (!busy) start(key); else if (opts.when || ++tries < 40) setTimeout(tryStart, opts.when ? 2000 : 1500);
          };
          setTimeout(tryStart, opts.delay || 1800);
        }
      };
      document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
    },
    start, guide, stop, seen, button,
    maybe(key) { if (!seen(key) && !cur && PAGES[key]) start(key); }
  };
})();
