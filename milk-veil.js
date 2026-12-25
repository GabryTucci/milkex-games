/* MILKeX — passaggio tra le schermate: una tenda di latte a pixel, col bordo retinato (Bayer 4×4) viola e arancione, copre la pagina
   ed esce dall'altra parte scoprendo quella nuova. Parte dal lato più vicino al punto toccato. Se il caricamento dura, cinque quadretti corrono al centro.
   La tenda è un disegno solo, piccolo e già pronto: si muove con transform e opacity, che il browser affida alla scheda grafica. Così resta
   fluida anche mentre il gioco nuovo si carica e tiene occupata la pagina. Usato da common.js, dai giochi, da MILKeX Mobile e dal sito delle simulazioni.
   MX_PIX.tema(fn, scuro): lo stesso passaggio per il cambio di tema, con la luna e Mumù o il sole e Mimì che sorgono. */
(() => {
  if (window.MX_PIX) return;
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), R = document.documentElement, S = 12, E = 15, { sin, cos, min, max, floor, ceil, hypot, atan2, sqrt, PI } = Math;
  const u32 = s => (0xff000000 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0;
  const tela = (w, h, css) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.style.cssText = "position:absolute;image-rendering:pixelated;" + css; return c; };
  let px = null, py = null;
  addEventListener("pointerdown", e => { px = e.clientX; py = e.clientY; }, { capture: true, passive: true });
  addEventListener("keydown", () => { px = py = null; }, { capture: true, passive: true });
  const off = () => R.classList.contains("noanim") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  // aspetta che la pagina abbia finito il lavoro pesante: due fotogrammi puntuali di fila, o al massimo ms
  const calma = (ms, fn) => { const t0 = performance.now(); let p = t0, n = -1, fatto = false; const via = () => { if (!fatto) { fatto = true; fn(); } }; const f = () => { if (fatto) return; const t = performance.now(); n = t - p < 34 ? n + 1 : 0; p = t; n >= 2 || t - t0 > ms ? via() : requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(via, ms + 80); };
  const muovi = (e, da, a, ms, curva, end) => { const A = e.animate([{ transform: da }, { transform: a }], { duration: ms, easing: curva, fill: "both" }); let ok = false; const f = () => { if (!ok) { ok = true; end && end(); } }; A.onfinish = f; setTimeout(f, ms + 400); return A; };
  // la tenda: piena al centro, con le gocce e la retinatura sopra e sotto. cielo(x, y): pixel disegnati sul pieno
  function tenda(dark, cielo) {
    const w = ceil(innerWidth / S), h = ceil(innerHeight / S), H = h + 2 * E, c = tela(w, H, `left:0;top:${-E * S}px;width:${w * S}px;height:${H * S}px;will-change:transform`), x = c.getContext("2d"), im = x.createImageData(w, H), C = new Uint32Array(im.data.buffer);
    const bg = u32(dark ? "#100c1b" : "#f6f1e8"), a1 = u32(dark ? "#a184ec" : "#7a4fd0"), a2 = u32(dark ? "#f2914f" : "#db6a2c");
    for (let X = 0; X < w; X++) { const g = q => 4.5 + 2.2 * sin(X * .31 + q) + 1.6 * sin(X * .13 + q * 2.3) + 1.1 * sin(X * .83 + q * 3.1);   // il profilo delle gocce
      const su = g(1), giu = g(4); for (let Y = 0; Y < H; Y++) { const d = min(Y - su, H - 1 - Y - giu), b = B[(Y & 3) << 2 | X & 3]; C[Y * w + X] = d >= 6 ? cielo && cielo(X, Y - E, w, h) || bg : d / 6 > b ? d >= 3.4 ? bg : d >= 1.7 ? a1 : a2 : 0; } }
    x.putImageData(im, 0, 0); return { c, fuori: (h + E) * S };
  }
  function veil(at, full, cls, cielo, scuro) {
    const dark = scuro ?? R.dataset.theme === "dark", el = document.createElement("div"), T = tenda(dark, cielo), still = off(), giu = !at || at[1] >= .5 ? 1 : -1, Y = k => `translate3d(0,${k * T.fuori}px,0)`; let A = null, punti = null, via = false;
    el.id = "navq"; el.setAttribute("aria-hidden", "true"); if (cls) el.className = cls; el.style.cssText = `position:fixed;inset:0;overflow:hidden;z-index:${cls ? 8200 : 6000};pointer-events:none;visibility:visible;contain:strict`; el.append(T.c);
    if (!full && !still) T.c.style.transform = Y(giu);
    const attesa = () => { if (still || via || punti || cielo) return; punti = document.createElement("div"); punti.style.cssText = `position:absolute;left:50%;top:50%;width:${S * 9}px;height:${S}px;margin:${-S / 2}px 0 0 ${-S * 4.5}px`;
      for (let i = 0; i < 5; i++) { const q = document.createElement("i"); q.style.cssText = `position:absolute;left:${i * S * 2}px;top:0;width:${S}px;height:${S}px;opacity:0;background:${i & 1 ? dark ? "#a184ec" : "#7a4fd0" : dark ? "#f2914f" : "#db6a2c"}`; punti.append(q); q.animate([{ opacity: .18 }, { opacity: 1, offset: .15 }, { opacity: .18, offset: .5 }, { opacity: .18 }], { duration: 800, delay: 340 + i * 110, iterations: Infinity }); } el.append(punti); };
    if (full) attesa();
    return { el, dir: giu,
      cover(end) { if (still) { end && end(); return; } A = muovi(T.c, Y(giu), Y(0), 280, "cubic-bezier(.25,.6,.3,1)", () => { attesa(); end && end(); }); },
      open(end) { via = true; if (punti) punti.remove(); const fin = () => { el.remove(); end && end(); }; if (still) return fin(); muovi(T.c, Y(0), Y(-giu), 420, "cubic-bezier(.5,0,.35,1)", fin); if (A) A.cancel(); },
      remove() { via = true; el.remove(); } };
  }

  // ------------------------------------------------------------------ il sole e la luna: una sfera vera, illuminata e ridotta a pochi toni
  const LUNA = ["#4b4068", "#8478a4", "#b9afd0", "#ded7ea", "#fbf7ff"], SOLE = ["#b8511a", "#db6a2c", "#f2914f", "#ffc25a", "#fff0b0"], CR = [[-.35, -.3, .26], [.3, .12, .2], [-.1, .45, .17], [.42, -.42, .13], [-.62, .2, .12]];
  function astro(notte) {
    const n = 46, r = 14, c = tela(n, n, ""), x = c.getContext("2d"), m = n / 2, P = (X, Y, v) => { x.fillStyle = v; x.fillRect(X, Y, 1, 1); };
    if (!notte) for (let Y = 0; Y < n; Y++) for (let X = 0; X < n; X++) { const dx = X + .5 - m, dy = Y + .5 - m, d = hypot(dx, dy), a = (atan2(dy, dx) / PI * 6 + 12) % 1, L = floor(atan2(dy, dx) / PI * 6 + 12) & 1 ? 22 : 19.5, q = Math.abs(a - .5) * 2; if (d > 16 && d < L && q < .62 * (1 - (d - 16) / (L - 14))) P(X, Y, d > 19 ? "#db6a2c" : "#f2914f"); }
    for (let Y = 0; Y < n; Y++) for (let X = 0; X < n; X++) { const u = (X + .5 - m) / r, v = (Y + .5 - m) / r, d = u * u + v * v; if (d > 1.15) continue; if (d > 1) { P(X, Y, notte ? "#2a2140" : "#7a3410"); continue; } const w = sqrt(1 - d); let l = -.45 * u - .55 * v + .7 * w;
      if (notte) for (const [a, b, k] of CR) { const q = hypot(u - a, v - b) / k; if (q < 1) l -= .34 * (q > .72 ? -(u - a - (v - b) * -1) / k * .7 : 1); }
      P(X, Y, (notte ? LUNA : SOLE)[max(0, min(4, floor((l * .85 + .22) * 5 + (B[(Y & 3) << 2 | X & 3] - .5) * .9)))]); }
    return c;
  }
  // la mucca seduta sull'astro, se il suo modello è già caricato
  function mucca(notte) { const K = window.MX_COW; if (!K || !K.mumu || !window.MX_COW3) return null; try { const c = tela(84, 66, ""), x = c.getContext("2d"), P = { p: 0, walk: 0, crouch: 0, lie: 1, graze: 0, chew: 0, closed: 0, moo: 0 }; x.setTransform(1, 0, 0, 1, 36, 58); notte ? K.mumu(x, 0, P) : K.draw(x, 0, P, false); return c; } catch { return null; } }
  const stelle = (X, Y) => { const n = sin(X * 127.1 + Y * 311.7) * 43758.5453, q = n - floor(n); return q > .994 ? u32("#efeaf8") : q > .984 ? u32("#5c4c86") : 0; };
  const nubi = (X, Y, w, h) => { const q = sin(X * .17 + 1.3) + sin(X * .07) + sin(X * .41) * .5, y = h * .8 - q * 2.4; return Y > y + 5 ? u32("#efe4d2") : Y > y && (Y - y) / 5 > B[(Y & 3) << 2 | X & 3] ? u32("#efe4d2") : 0; };
  let cambio = false;
  function tema(fn, notte) {
    if (off() || cambio || !document.body || !document.body.animate) return fn();
    cambio = true; const at = px == null ? [innerWidth / 2, 0] : [px, py], v = veil([0, notte ? 0 : 1], false, "mxtema", notte ? stelle : nubi, notte), k = min(innerWidth, innerHeight) < 620 ? 5 : 6, L = 46 * k, X = innerWidth / 2, Y = innerHeight * .46;
    // il gruppo parte da sotto e sale lungo un arco: si muove tutto con transform
    const g = document.createElement("div"), a = astro(notte), m = mucca(notte); g.style.cssText = `position:absolute;left:${X - L / 2}px;top:${Y - L / 2}px;width:${L}px;height:${L}px;will-change:transform,opacity`; a.style.cssText += `inset:0;width:${L}px;height:${L}px`; g.append(a);
    if (m) { const z = k / 2.5; m.style.cssText += `left:${L / 2 - 36 * z}px;top:${8.6 * k - 58 * z}px;width:${84 * z}px;height:${66 * z}px`; g.append(m); }
    const giu = innerHeight - Y + L; g.style.transform = `translate(${-innerWidth * .3}px,${giu}px)`; v.el.append(g); document.body.append(v.el);
    let fatto = false; const salita = g.animate([{ transform: `translate(${-innerWidth * .3}px,${giu}px)`, easing: "cubic-bezier(.2,.7,.3,1)" }, { transform: `translate(0px,${-k * 3}px)`, offset: .74, easing: "ease-in-out" }, { transform: "translate(0px,0px)" }], { duration: 760, delay: 90, fill: "both" });
    const vai = () => { if (fatto) return; fatto = true; try { fn(); } finally {
      const esci = () => { v.open(() => { cambio = false; }); const dx = at[0] - X, dy = at[1] - Y; g.animate([{ transform: "translate(0px,0px) scale(1)", opacity: 1 }, { opacity: 1, offset: .7 }, { transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: 0 }], { duration: 420, easing: "cubic-bezier(.5,0,.6,1)", fill: "both" }); };
      let su = false, calmo = false; const forse = () => { if (su && calmo) { su = false; setTimeout(esci, 110); } }; const arrivata = () => { su = true; salita.onfinish = null; forse(); }; if (salita.playState === "finished") arrivata(); else salita.onfinish = arrivata; calma(700, () => { calmo = true; forse(); }); } };
    v.cover(vai);
  }

  window.MX_PIX = {
    at: () => px == null ? null : [px / innerWidth, py / innerHeight],
    veil, tema,   // full: parte già coperta (arrivo su una pagina nuova)
    // cambio di schermata nella stessa pagina: copre, cambia, scopre
    // salta: il passaggio lo sta già facendo qualcun altro (lo zoom dalla stanza dei giochi)
    swap(fn, cls, end) { if (this.salta) { fn(); if (end) end(); return; } const v = veil(this.at(), false, cls); document.body.append(v.el); v.cover(() => { try { fn(); } finally { off() ? v.open(end) : calma(420, () => v.open(end)); } }); }
  };
})();
