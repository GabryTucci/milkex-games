/* MILKeX — la mucca di Schrödinger (solo tema chiaro).
   Una mucca color latte con le macchie arancioni e viola dell'app. Cammina sui "tetti" della città
   (il bordo alto delle schede dei progetti); sugli orbitali si ferma: bruca, si sdraia a ruminare, dorme,
   ogni tanto muggisce una μ. Quando decide di saltare si alza con calma, si carica e salta: in volo si
   sgretola in una nuvola quantistica e atterra nello stato opposto, viva ⇄ scheletro.
   Sta sopra a tutto, ma non intercetta i clic. Ogni posa è fatta di parametri che si interpolano piano,
   così i passaggi (sdraiata → in piedi → salto) sono continui. */
(() => {
  const SFX = (n, v) => window.MX_SFX && window.MX_SFX(n, v);   // suoni del laboratorio (milk-game.js)
  // MX_COW_LIB: caricata solo per disegnare Mimì altrove (es. Quantum Mimì nell'editor): niente mucca a spasso sulla pagina
  const LIB = !!window.MX_COW_LIB && !window.MX_COW_LIB_DONE;
  if (window.MX_COW && LIB) return;
  const cv = document.createElement("canvas");
  cv.className = "milkcat"; cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:60;pointer-events:none";
  cv.setAttribute("aria-hidden", "true");
  if (!LIB) document.body.append(cv);
  let ctx = cv.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let still = reduced;
  const off = () => document.documentElement.classList.contains("noanim");   // animazioni spente: niente mucca
  const light = () => document.documentElement.dataset.theme !== "dark";
  let W = 0, H = 0, D = 1;
  function size() { D = Math.min(document.documentElement.classList.contains("mxeco") ? 1 : 2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }
  size(); addEventListener("resize", size); addEventListener("mxeco", size);
  // il telefono può svuotare le tele quando l'app va in secondo piano: al ritorno si ricostruiscono
  const back = () => { if (!document.hidden) size(); };
  document.addEventListener("visibilitychange", back); addEventListener("pageshow", back); cv.addEventListener("contextrestored", back);

  // ---------- i tetti ----------
  // nella home vive nella scena (milk-scene.js), che la disegna a riposo con gli stessi pixel del resto. Qui sopra passa solo quando esce: salto, scatola, lancio
  // nel laboratorio tutto cresce con la finestra (MX_PALCO, in milk-bg.js). KG: quante volte più grande del solito
  let ST = null, KG = 1; const palco = () => { ST = window.MX_PALCO ? window.MX_PALCO() : null; const k = ST ? ST.k / 1.2 : 1; if (k === KG) return; KG = k; for (const e of document.querySelectorAll(".cowbox")) { e.style.width = 96 * k + "px"; e.style.height = 88 * k + "px"; } };
  const HOMEA = !!window.MX_HOME, HX = window.MX_HOME || {}, spot = () => HOMEA && HX.spot(), LG = () => !HOMEA && ST && light() && window.MX_GRADONI && window.MX_GRADONI.spot() ? window.MX_GRADONI : null;   // LG: il pascolo a gradoni del laboratorio
  function roofs() {
    const out = [];
    if (HOMEA) { const z = spot(); return z ? [{ a: z.x, b: z.x, y: () => { const q = spot(); return q ? q.y : -200; }, kind: "rule" }] : out; }
    if (LG()) { const z = LG().spot(), d = ST.d * .15; return [{ a: z.x - d, b: z.x + d, y: () => (window.MX_GRADONI.spot() || z).y, kind: "spot", i: 0 }]; }
    const main = document.querySelector("main"), L = main ? main.getBoundingClientRect().left : 0;
    for (const tr of document.querySelectorAll("#list tr, .screen:not(.leave) .proj")) {
      const r = tr.getBoundingClientRect();
      if (r.bottom < 60 || r.top > H - 10 || r.width < 120) continue;
      out.push({ a: r.left + 40, b: r.right - 40, y: () => tr.getBoundingClientRect().top + 1, kind: "row" });
    }
    if (out.length) return out;      // con dei progetti la mucca vive solo lì: gli orbitali restano sfondo
    (window.MILK_SPOTS || []).forEach((s, i) => {
      if (s.off) return;
      const y = s.y - s.r * .55;
      if (s.x - s.r * .5 < L + 20 || s.x + s.r * .5 > W - 20 || y < 80 || y > H - 20) return;
      for (const dy of [12, 40]) {                       // la mucca deve vedersi tutta
        const el = document.elementFromPoint(s.x, y - dy);
        if (el && el.closest("table,aside,.search,.top,.bar,.modal,.menu,.proj,.welcome,.sheet")) return;
      }
      out.push({ a: s.x - s.r * .45, b: s.x + s.r * .45, y: () => (window.MILK_SPOTS[i] || s).y - s.r * .55, kind: "spot", i });
    });
    return out;
  }

  // ================== disegno ==================
  // il motore 3D e il modello della mucca: di solito li carica la pagina, altrimenti si caricano da qui
  const HERE = (document.currentScript && document.currentScript.src || "").replace(/milk-cow\.js.*$/, "");
  const pronti = [["MX_PX", "milk-pixel.js"], ["MX_F3D", "milk-fight3d.js"], ["MX_COW3", "milk-cow3d.js"]].reduce((p, [g, f]) => p.then(() => window[g] || new Promise(ok => { const s = document.createElement("script"); s.src = HERE + f; s.onload = s.onerror = ok; document.head.append(s); })), Promise.resolve());
  // Guarda a destra, zoccoli a y = 0. Parametri della posa (tutti continui):
  // p passo · crouch carica del salto · air -1 slancio / +1 atterraggio · tilt · lie 0 in piedi → 1 sdraiata
  // graze 0 testa alta → 1 bruca · chew masticare · closed occhi chiusi · moo 0..1 muggito
  // fit: vestiti e mantelli (milk-chest.js, milk-sidereus.js): fit.pal cambia i colori, fit.kxHat disegna un cappello anche sopra il casco
  let FIT = null; const dress = f => { FIT = f || null; };
  const labFit = () => window.MX_CHEST ? window.MX_CHEST.fit("lab") : null;
  // ---------- i pixel ----------
  // Un pixel della mucca vale un numero intero di pixel dello schermo; se è molto piccola resta a piena risoluzione.
  const CELL = [-50, -70, 116, 86], BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const TONE = new Uint8ClampedArray(4096); for (let b = 0; b < 16; b++) for (let v = 0; v < 256; v++) TONE[b << 8 | v] = Math.round(v / 21 + BAYER[b]) * 21 + (v > 246 ? 3 : 0);
  const tela = () => { const c = document.createElement("canvas"); return [c, c.getContext("2d", { willReadFrequently: true })]; };
  let comp = null, lay = null, DIS = null;
  // Il corpo è un modello 3D (milk-cow3d.js); i vestiti sono disegni che qui prendono rilievo, luce e contorno come il resto.
  // chi: la posa (o la tela) di chi chiede; con un vestito la stessa mucca non si ricompone più di 30 volte al secondo
  let had = null; const SLOW0 = matchMedia("(pointer:coarse)").matches ? 42 : 30, RCL = document.documentElement.classList;
  // un disegno piatto diventa bombato: più si è lontani dal bordo più la superficie è alta, e la luce viene dall'alto a sinistra
  function relief(w, h, R, puff) {
    const im = lay[1].getImageData(0, 0, w, h), d = new Uint32Array(im.data.buffer), n = w * h, ol = [], T = 100 << 24 >>> 0, D = max(2, 3.2 * R);
    if (puff) {
      if (!DIS || DIS.length < n) DIS = new Float32Array(n); const Z = DIS;
      for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) Z[i] = d[i] < T || !x || !y ? 0 : Math.min(D, Z[i - 1] + 1, Z[i - w] + 1, Z[i - w - 1] + 1.41);
      for (let i = n - 1, y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--, i--) if (Z[i]) Z[i] = x === w - 1 || y === h - 1 ? 1 : Math.min(Z[i], Z[i + 1] + 1, Z[i + w] + 1, Z[i + w + 1] + 1.41);
    }
    for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const v = d[i];
      if (v < T) { if ((x && d[i - 1] >= T) || (x < w - 1 && d[i + 1] >= T) || (i + w < n && d[i + w] >= T) || (y && d[i - w] >= T)) ol.push(i); continue; }
      let r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255;
      if (puff && x > 1 && y > 1 && x < w - 2 && y < h - 2) {
        const u = 1 - DIS[i] / D, l = ((DIS[i - 1] < DIS[i + 1] ? 1 : DIS[i - 1] > DIS[i + 1] ? -1 : 0) * .5 + (DIS[i - w] < DIS[i + w] ? 1 : DIS[i - w] > DIS[i + w] ? -1 : 0) * .85) * u, q = 1 + (l > 0 ? l * .3 : l * .46);
        r = Math.min(255, r * q + max(0, l) * 26); g = Math.min(255, g * q + max(0, l) * 24); b = Math.min(255, b * (l < 0 ? q * .92 + .08 : q) + max(0, l) * 30);
      }
      const q = ((y & 3) << 2 | x & 3) << 8; d[i] = ((v >>> 24 > 150 ? 0xff000000 : v & 0xff000000) | TONE[q | b] << 16 | TONE[q | g] << 8 | TONE[q | r]) >>> 0;
    }
    for (const i of ol) d[i] = 0xff3a1a26;
    lay[1].putImageData(im, 0, 0); comp[1].drawImage(lay[0], 0, 0, w, h, 0, 0, w, h);
  }
  const max = Math.max;
  function drawCow(t, s, dead, astro, who = s) {
    if (!window.MX_COW3) return; const m = ctx.getTransform(), k = Math.hypot(m.a, m.b); if (!(k > .05)) return;
    const px = HOMEA && !HX.bar && ctx.canvas === cv ? 2 * D : max(1, Math.round(k / 1.900)), R = Math.min(3, k / px), w = Math.ceil(CELL[2] * R), h = Math.ceil(CELL[3] * R), F = dead ? null : FIT;
    ctx.save(); if (s.tilt) ctx.rotate(s.tilt); ctx.imageSmoothingEnabled = px === 1 && !!(m.b || m.c || s.tilt);
    const f = window.MX_COW3.frame(t, s, dead, astro, F, CELL, R);
    if (!astro && !(F && (F.kxHat || F.head || F.headBack || F.neck || F.neckBack || F.legs || F.over || F.prop))) { ctx.drawImage(f.c, CELL[0] + f.dx / R, CELL[1] + f.dy / R, f.c.width / R, f.c.height / R); ctx.restore(); return; }
    if (!(had && had.who === who && had.f === F && had.R === R && t > had.t && t - had.t < (RCL.contains("mxeco") ? 50 : SLOW0))) {
      had = { who, f: F, R, t }; comp = comp || tela(); lay = lay || tela();
      for (const q of [comp, lay]) if (q[0].width < w || q[0].height < h || q[0].width > w * 2) { q[0].width = w; q[0].height = h; }
      const c = lay[1], P = f.P, un = q => [q[0] / R + CELL[0], q[1] / R + CELL[1]], base = () => c.setTransform(R, 0, 0, R, -CELL[0] * R, -CELL[1] * R);
      const wipe = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lay[0].width, lay[0].height); base(); };
      const aff = (q, sx = 1) => { const [o, x, y] = q.map(un), L = Math.hypot(x[0] - o[0], x[1] - o[1]) || 1, E = Math.hypot(y[0] - o[0], y[1] - o[1]) || 1, z = 1 + (E / L - 1) * sx; c.transform((x[0] - o[0]) * z, (x[1] - o[1]) * z, y[0] - o[0], y[1] - o[1], o[0], o[1]); };
      const run = (fn, ...a) => { c.save(); try { fn(...a); } catch { } c.restore(); }, n0 = un(P.n0), n1 = un(P.n1), near = P.near.map(l => [...un(l[0]), ...un(l[1]), ...un(l[2]), l[3]]), far = P.far.map(l => [...un(l[0]), ...un(l[1]), ...un(l[2]), l[3]]);
      comp[1].setTransform(1, 0, 0, 1, 0, 0); comp[1].clearRect(0, 0, comp[0].width, comp[0].height);
      if (F && (F.neckBack || F.headBack && !astro)) { wipe(); if (F.neckBack) run(() => F.neckBack(c, t, ...n0, ...n1)); if (F.headBack && !astro) run(() => { aff(P.h, .8); F.headBack(c, t); }); relief(w, h, R, 1); }
      comp[1].drawImage(f.c, f.dx, f.dy);
      if (F && F.legs) {
        wipe(); run(() => { c.beginPath(); c.rect(-60, P.by + 9, 130, 60); c.clip(); F.legs(c, t, far, true); });   // dietro: solo sotto la pancia e fuori dalle zampe vicine
        run(() => { c.globalCompositeOperation = "destination-out"; c.lineCap = c.lineJoin = "round"; for (const l of near) { c.lineWidth = 6; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.lineTo(l[4], l[5]); c.stroke(); } }); relief(w, h, R, 1);
        wipe(); run(() => F.legs(c, t, near, false)); relief(w, h, R, 1);
      }
      if (F) {
        wipe(); if (F.over) run(() => { aff(P.b, .4); F.over(c, t); }); if (F.neck) run(() => F.neck(c, t, ...n0, ...n1));
        if (F.head && !astro) run(() => { aff(P.h, .8); F.head(c, t); }); if (F.kxHat && !astro) run(() => { aff(P.h, .8); F.kxHat(c, t); }); relief(w, h, R, 1);
        if (F.prop) { wipe(); run(() => { if (astro) { c.translate(36, 0); c.scale(.8, .8); c.translate(-31, 0); } F.prop(c, t, P.by); }); relief(w, h, R, 1); }
      }
      if (astro) { wipe(); run(() => helmet(c, t, un(P.c))); relief(w, h, R, 0); }
    }
    ctx.drawImage(comp[0], 0, 0, w, h, CELL[0], CELL[1], w / R, h / R); ctx.restore();
  }
  // il casco di vetro di Mumù, con il riflesso; sopra può stare un cappello della collezione
  function helmet(c, t, [hx, hy]) {
    const r = 17.5, g = c.createRadialGradient(hx - 5, hy - 6, 3, hx, hy, r);
    g.addColorStop(0, "rgba(255,255,255,.05)"); g.addColorStop(.72, "rgba(170,200,255,.1)"); g.addColorStop(1, "rgba(170,190,255,.38)");
    c.fillStyle = g; c.beginPath(); c.arc(hx, hy, r, 0, 6.283); c.fill(); c.strokeStyle = "#b9c6ee"; c.lineWidth = 1.9; c.stroke(); c.strokeStyle = "#f4f7ff"; c.lineWidth = 1.2; c.beginPath(); c.arc(hx, hy, r, 2.9, 5.4); c.stroke();
    c.strokeStyle = "#fff"; c.lineCap = "round"; c.lineWidth = 2.2; c.beginPath(); c.arc(hx, hy, r - 3.7, 3.7, 4.5); c.stroke(); c.beginPath(); c.arc(hx, hy, r - 3.7, 4.78, 4.9); c.stroke();
    c.strokeStyle = "rgba(177,140,255,.8)"; c.lineWidth = 1.4; c.beginPath(); c.arc(hx, hy, r - 3, .5, 1.25); c.stroke();
    if (FIT && FIT.kxHat) { c.save(); c.translate(hx - 2, hy - 8.8); FIT.kxHat(c, t); c.restore(); }
  }
  function zzz(t, x, y) {
    ctx.save(); ctx.fillStyle = "#7b4fd6";
    for (let k = 0; k < 3; k++) {
      const u = ((t / 2800) + k / 3) % 1, a0 = ctx.globalAlpha;
      ctx.globalAlpha = a0 * Math.sin(u * Math.PI) * .7; ctx.font = `italic ${5 + u * 5}px 'Latin Modern',serif`;
      ctx.fillText("z", x + u * 8 + Math.sin(u * 6) * 1.5, y - u * 16); ctx.globalAlpha = a0;
    }
    ctx.restore();
  }
  let lontano = 1;   // sui gradoni in fondo al pascolo la mucca è più piccola
  function drawAt(x, y, dead, t, s, dir, alpha) {
    const ex = EXC.t0 && t - EXC.t0 < excDur() ? Math.sin(Math.PI * Math.min(1, (t - EXC.t0) / excDur())) : 0;
    if (ex > 0) {
      const R = 44 + 6 * Math.sin(t * .02);
      const g = ctx.createRadialGradient(x, y - 22, 4, x, y - 22, R);
      g.addColorStop(0, `rgba(255,244,190,${.55 * ex})`); g.addColorStop(.5, `rgba(122,79,208,${.22 * ex})`); g.addColorStop(1, "rgba(122,79,208,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 22, R, 0, 6.283); ctx.fill();
      x += Math.sin(t * .09) * 1.6 * ex; y -= 7 * ex;
    }
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha;
    if (!s.air) {
      const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, 26); sh.addColorStop(0, "rgba(29,23,38,.25)"); sh.addColorStop(1, "rgba(29,23,38,0)");
      ctx.save(); ctx.scale(KG, .2 * KG); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 6.283); ctx.fill(); ctx.restore();
    }
    const CS = HOMEA ? (spot() || { k: 1.2 }).k : ST ? ST.k : innerWidth < 700 ? .9 : 1.2; ctx.scale(dir * CS * lontano, CS * lontano);
    dress(labFit()); drawCow(t, s, !!dead); dress();
    ctx.restore();
    if (s.closed > .5 && !s.air) { ctx.save(); ctx.globalAlpha = alpha * Math.min(1, (s.closed - .5) * 2); zzz(t, x + dir * 30 * KG, y - 30 * KG); ctx.restore(); }
  }

  // ---------- nuvola quantistica del salto ----------
  const N = 320, FOG = Array.from({ length: N }, () => [(Math.random() + Math.random() - 1) * 36, -22 + (Math.random() + Math.random() - 1) * 18, Math.random() * 6.28]);
  function drawFog(t, x, y, k, dir, hot) {
    const G = HOMEA && ctx.canvas === cv ? (spot() || { k: 1.2 }).k / 1.2 : KG;
    for (const [fx, fy, ph] of FOG) {
      const s = .5 + k * (hot ? 1.3 : .9), j = hot ? 3 : 1;
      const px = x + fx * G * s * dir + Math.sin(t * .004 * j + ph) * 5 * k * j, py = y + fy * G * s + Math.cos(t * .005 * j + ph) * 5 * k * j;
      ctx.fillStyle = hot ? `rgba(${ph < 2 ? "63,209,138" : ph < 4 ? "255,236,160" : "240,136,74"},${.75 * Math.min(1, k * 1.6)})`
                          : `rgba(${ph < 3 ? "123,79,214" : "240,136,74"},${.6 * Math.min(1, k * 1.6)})`;
      ctx.fillRect(px - 1, py - 1, 2, 2);
    }
  }
  // i muggiti sono μ che salgono
  const moos = [];
  function drawMoos(t) {
    for (let k = moos.length - 1; k >= 0; k--) {
      const m = moos[k], u = (t - m.t0) / 2200;
      if (u >= 1) { moos.splice(k, 1); continue; }
      ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * .8; ctx.fillStyle = "#7b4fd6";
      ctx.font = `italic ${11 + u * 9}px 'Latin Modern',serif`; ctx.textAlign = "center";
      ctx.fillText("μ", m.x + m.dir * (6 + u * 14), m.y - u * 26); ctx.restore();
    }
  }

  // disegno di Mimì e della nuvola quantistica su un'altra tela (usato da Quantum Mimì)
  window.MX_COW = {
    // fit (facoltativo): vestiti disegnati nelle coordinate della mucca: body (tagliato sul corpo), over, neck, head, prop
    draw(c, t, s, dead, fit) { const k = ctx; ctx = c; dress(fit); try { drawCow(t, s, !!dead); } finally { ctx = k; dress(); } },
    fog(c, t, x, y, k, dir, hot) { const kk = ctx; ctx = c; try { drawFog(t, x, y, k, dir, hot); } finally { ctx = kk; } },
    // Mumù astronauta (usato da Sidereus): la stessa del tema scuro, con il casco
    astro(c, t, x, y, ang, fit) { const kk = ctx; ctx = c; dress(fit); try { drawAstro(t, x, y, ang); } finally { ctx = kk; dress(); } },
    // Mumù in piedi, con le stesse pose di Mimì (Mimì e Mumù nel Muultiverso)
    mumu(c, t, s, fit) { const k = ctx; ctx = c; dress(fit); try { drawCow(t, s, false, true); } finally { ctx = k; dress(); } },
    // Mimì (o Mumù) col caschetto da cantiere, per la finestra delle novità
    site(cv, mumu) {
      const c = cv.getContext("2d"), hat = { pal: null, kxHat(x) { x.translate(2.4, -6.4); x.rotate(-.12); x.fillStyle = "#f5c518"; x.beginPath(); x.moveTo(-6.500, 0); x.quadraticCurveTo(-6, -8, 0, -8); x.quadraticCurveTo(6, -8, 6.500, 0); x.fill(); x.fillStyle = "#ffe27a"; x.fillRect(-4.500, -5.500, 2, 3); x.fillStyle = "#d99a10"; x.fillRect(-1, -9, 2.400, 8); x.fillStyle = "#e0a916"; x.fillRect(-7.500, -1, 17.500, 2.200); } }, pose = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 1, closed: 0, moo: 0 };
      cv.width = 330; cv.height = 240; const k = mumu ? 3.6 : 4;
      const go = t => { if (!cv.isConnected && t > 3000 + t0) return; if (t - last > 70) { last = t; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 330, 240); c.setTransform(k, 0, 0, k, 140, mumu ? 140 : 226); pose.moo = Math.max(0, Math.sin(t * .0022)) ** 6; mumu ? this.astro(c, t, 0, 0, 0, hat) : this.draw(c, t, pose, false, hat); } if (!still && !off()) requestAnimationFrame(go); }, t0 = performance.now(); let last = -1e3; go(t0);
    },
  };
  if (LIB) return;
  // ---------- comportamento ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  // la posa attuale si avvicina piano alla posa voluta: niente scatti
  const pose = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 };
  const want = { walk: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 };
  const RATE = { walk: 500, lie: 1400, graze: 700, chew: 300, closed: 900, moo: 350 };   // ms per arrivare quasi a destinazione
  const cow = { roof: null, x: 0, dir: 1, dead: false, act: null, actUntil: 0, until: 0, jump: null, leaving: 0, nextMoo: 0 };
  const ACTS = {                                   // cosa fa sugli orbitali
    graze: { lie: 0, graze: 1, chew: 1, closed: 0 },
    rest: { lie: 1, graze: 0, chew: 1, closed: 0 },
    sleep: { lie: 1, graze: 0, chew: 0, closed: 1 },
    stand: { lie: 0, graze: 0, chew: 0, closed: 0 },
    walk: { lie: 0, graze: 0, chew: 0, closed: 0 },
  };
  function setAct(a, t) { cow.act = a; Object.assign(want, ACTS[a], { walk: a === "walk" ? 1 : 0 }); cow.actUntil = t + (HOMEA ? a === "walk" ? rand(2500, 6000) : rand(9000, 20000) : rand(4000, 9000)); if (a === "walk" && Math.random() < .5) cow.dir = -cow.dir; }
  function nextAct(t) {
    const from = cow.act, opts = HOMEA ? (from === "sleep" ? ["rest", "stand"] : from === "rest" ? ["sleep", "stand"] : ["graze", "graze", "rest", "stand"]) : from === "sleep" ? ["rest", "rest", "stand"] : from === "rest" ? ["sleep", "graze", "stand"] : ["graze", "rest", "stand", "sleep"];
    setAct(opts[Math.floor(Math.random() * opts.length)], t);
  }
  function startStay(t) {
    cow.leaving = 0;
    if (HOMEA) { setAct("stand", t); cow.dir = 1; cow.until = Infinity; return; }
    if (cow.roof.kind === "spot") { setAct(Math.random() < .5 ? "graze" : "stand", t); cow.until = t + rand(9000, 22000); }
    else { cow.act = null; Object.assign(want, ACTS.stand, { walk: 1 }); cow.until = t + rand(5000, 11000); }
  }
  const same = (a, b) => a.kind === b.kind && (a.kind === "row" ? Math.abs(a.y() - b.y()) < 2 : a.i === b.i);   // "rule" è uno solo
  function pickRoof(rs, from) {
    const cands = rs.filter(r => !same(r, from) && Math.abs((r.a + r.b) / 2 - cow.x) < 700);
    const pref = cands.filter(r => r.kind === "spot" && window.MILK_SPOTS?.[r.i]?.orb);
    const pool = pref.length && Math.random() < .6 ? pref : cands.length ? cands : rs.filter(r => !same(r, from));
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const sm = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const dormi = ms => { setTimeout(() => requestAnimationFrame(frame), ms); }; let pulita = 0;
  let last = 0, roofCache = null, roofAt = 0;
  function frame(t) {
    if (RCL.contains("mxplaying") && !RCL.contains("mxmini")) return void dormi(300);   // coperta da un gioco: ferma
    const fuori = window.MX_PLAYGROUND && !MX_PLAYGROUND(); fuori ? dormi(100) : vivo() || !light() || DRAG ? requestAnimationFrame(frame) : dormi(20);
    if (window.MX_PLAYGROUND) { const on = MX_PLAYGROUND(); dock.style.display = on ? "" : "none"; if (!on) { big.hidden = true; tSling.classList.remove("on"); RCL.remove("ucanon"); RAYS.length = FX.length = 0; } }
    palco(); mostraSpet();
    if (fuori) { if (!pulita) { pulita = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); } return; } pulita = 0;   // nelle altre schermate la tela resta vuota: si pulisce una volta sola
    const ok = cowFrame(t);
    if (ok !== false && !off() && !(window.MX_PLAYGROUND && !window.MX_PLAYGROUND())) { if (light()) drawGadgets(t); else spaceCow(t); }
  }
  /* Gli stati di Mimì sono quelli di un elettrone nell'atomo: E1 è a terra, più si sale più i livelli sono vicini. Un colpo la porta su di uno;
     se non arriva altro, ricade a terra in una volta sola ed emette un fotone, tanto più energetico quanto più in alto era */
  const RIGA = { 2: "#ff5340", 3: "#ffb52e", 4: "#35c98a", 5: "#7d6bff" }, NOMI = { 2: "rossa", 3: "gialla", 4: "verde", 5: "viola" };
  const quota = (n, y0) => [0, 1, 1.8, 2.44, 2.95][n - 1] / 2.95 * (ST ? Math.max(56, Math.min(320, y0 - 68 - 46 * ST.k)) : Math.max(56, Math.min(250, y0 - 96)));
  const alzabile = () => !cow.jump || !!cow.jump.lv && (cow.jump.fase === "su" || cow.jump.fase === "alto") && cow.jump.n < 5;
  // nella home, con il pascolo in vista, i livelli sono i suoi gradoni (quelli dell'oscillatore armonico): sale di gradone in gradone verso il fondo
  function gradoni(t, G) {
    const HX = LG() || window.MX_HOME, j = cow.jump, base = { ...pose, walk: 0, lie: 0, graze: 0, closed: 0, chew: 0, moo: 0, crouch: 0 }, vai = f => { j.fase = f; j.t0 = t; }, da = j.dp || G[0], k0 = (HX.spot() || { k: 1 }).k, passo = (A, B, u, h) => { const e = sm(u); return { x: A.x + (B.x - A.x) * e, y: A.y + (B.y - A.y) * e - Math.sin(Math.PI * u) * h, k: Math.round((A.k + (B.k - A.k) * e) * 24) / 24 }; };
    let p = G[0], P = base, dx = 0, u = 0; const su = G[j.n - 1]; if (!j.via) { j.via = HX.away = true; HX.light(0, "", 1); }   // la scena smette subito di disegnarla, e la riprende appena è a terra
    if (j.fase === "su") { u = Math.min(1, (t - j.t0) / 420); p = passo(da, su, u, 34 * KG); P = u < .85 ? { ...base, air: u < .5 ? -1 : 1, tilt: .16 * (u - .5) } : base; if (u >= 1) vai("alto"); }
    else if (j.fase === "alto") { u = (t - j.t0) / (1500 * (LAB("lungo") ? 2 : 1)); p = j.n > 4 ? { ...su, y: su.y + Math.sin((t - j.t0) * .006) * 3 } : su; if (j.n > 4) P = { ...base, air: .35 }; dx = u > .72 ? Math.sin(t * .09) * 2 : 0; if (u >= 1) { vai("giu"); j.dp = p; emetti(p.x, p.y - 34 * p.k * KG, j.n, t); } }
    else if (j.fase === "giu") { u = Math.min(1, (t - j.t0) / 520); p = passo(da, G[0], u, 22 * KG); P = { ...base, air: 1, tilt: .16 * (1 - u) }; if (u >= 1) vai("terra"); }
    else { u = (t - j.t0) / 240; P = { ...base, crouch: Math.sin(Math.min(1, u) * Math.PI) * .8 }; if (u >= 1) { cow.jump = null; HX.away = false; HX.light(0, "", 1); startStay(t); } }
    j.p = p; j.off = G[0].y - p.y; const alto = j.fase === "su" || j.fase === "alto"; if (cow.jump) HX.light(alto && j.n < 5 ? j.n - 1 : 0, RIGA[j.n]);
    if (G.righe) {   // telefono: i livelli sono le righe dei progetti, e quella dov'è arrivata si accende
      const [a, b] = G.righe; for (let n = 2; n <= Math.min(5, j.n + 1); n++) { const qui = alto && n === j.n, y = Math.round(G[n - 1].y); ctx.fillStyle = qui ? RIGA[n] : "rgba(106,66,192,.45)"; for (let x = a; x < b; x += 8) ctx.fillRect(x, y - (qui ? 1 : 0), Math.min(b - x, qui ? 8 : 4), qui ? 4 : 2);
        const T = window.MX_PX; if (T && qui) { T.text(ctx, "E", b - 22, y - 16, { s: 2, c: "#1d1726", o: "" }); T.text(ctx, n, b - 9, y - 9, { s: 1, c: "#1d1726", o: "" }); } }
    } else if (alto && j.n > 4) { ctx.fillStyle = RIGA[5]; for (let i = -6; i < 6; i++) ctx.fillRect(Math.round(su.x + i * 8 * KG), Math.round(su.y / 2) * 2 + 2, Math.ceil(6 * KG), 4); }
    if (alto && Math.random() < .3) scintilla(p.x + (Math.random() - .5) * 90 * p.k, p.y - Math.random() * 70 * p.k, 0, -.03, RIGA[j.n], 420);
    window.MILK_COW = { x: p.x, y: p.y + 22 * KG - 15 * k0 * p.k, foot: G[0].y }; lontano = p.k; try { drawAt(p.x + dx, p.y, cow.dead, t, P, cow.dir, 1); } finally { lontano = 1; }
  }
  function livello(t) {
    if (HOMEA) { spot(); const G = HX.steps && HX.steps(); if (G) return gradoni(t, G); if (HX.light) HX.light(0); }
    if (LG()) return gradoni(t, LG().steps(cow.x));
    const j = cow.jump, y0 = cow.roof.y(), q = quota(j.n, y0), base = { ...pose, walk: 0, lie: 0, graze: 0, closed: 0, chew: 0, moo: 0, crouch: 0 }, vai = f => { j.fase = f; j.t0 = t; }; let u = 0, P = base, dx = 0; cow.x = Math.max(cow.roof.a, Math.min(cow.roof.b, cow.x));
    if (j.fase === "su") { u = Math.min(1, (t - j.t0) / 380); const e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; j.off = j.da + (q - j.da) * e; P = { ...base, air: -1, tilt: -.22 * (1 - u) }; if (u >= 1) vai("alto"); }
    else if (j.fase === "alto") { const d = 1500 * (LAB("lungo") ? 2 : 1); u = (t - j.t0) / d; j.off = q + Math.sin((t - j.t0) * .006) * 3; dx = u > .72 ? Math.sin(t * .09) * 2 : 0; P = { ...base, air: .35 };
      if (u >= 1) { vai("giu"); j.da = j.off; emetti(cow.x, y0 - j.off - 30 * KG, j.n, t); } }
    else if (j.fase === "giu") { u = Math.min(1, (t - j.t0) / 460); j.off = j.da * (1 - u * u); P = { ...base, air: 1, tilt: .16 * (1 - u) }; if (u >= 1) { j.off = 0; vai("terra"); } }
    else { u = (t - j.t0) / 240; P = { ...base, crouch: Math.sin(Math.min(1, u) * Math.PI) * .8 }; if (u >= 1) { cow.jump = null; startStay(t); } }
    livelli(j, y0); if (Math.random() < .3 && j.off > 8) scintilla(cow.x + (Math.random() - .5) * 60, y0 - j.off - Math.random() * 44, 0, -.03, RIGA[j.n], 420);
    window.MILK_COW = { x: cow.x, y: y0 - j.off - (HOMEA ? 38 : 0), foot: y0 }; drawAt(cow.x + dx, y0 - j.off, cow.dead, t, P, cow.dir, 1);
  }
  // le righe dei livelli, a quadretti, con E1, E2… di fianco
  function livelli(j, y0) {
    const T = window.MX_PX, sale = cow.x < 110;
    for (let n = 1; n <= Math.min(5, j.n + 1); n++) { const y = Math.round((y0 - quota(n, y0)) / 2) * 2 + 2, qui = n === (j.fase === "giu" || j.fase === "terra" ? 1 : j.n); ctx.globalAlpha = qui ? 1 : .42; ctx.fillStyle = qui ? RIGA[n] || "#6a42c0" : "#6a42c0";
      for (let i = -7; i < 7; i++) ctx.fillRect(Math.round(cow.x + i * 8 * KG), y, Math.ceil((qui ? 8 : 4) * KG), qui ? 4 : 2);
      if (T && (qui || quota(2, y0) > 34)) { const X = Math.round(cow.x + (sale ? 64 * KG : -64 * KG - 22)); T.text(ctx, "E", X, y - 8, { s: 2, c: qui ? "#1d1726" : "#6a42c0", o: "" }); T.text(ctx, n, X + 13, y - 1, { s: 1, c: qui ? "#1d1726" : "#6a42c0", o: "" }); } }
    ctx.globalAlpha = 1;
  }
  const vivo = () => light() && (RAYS.length > 0 || FX.length > 0 || !!cow.jump || !!BOX.anim || canOn());
  function cowFrame(t) {
    if (t - last < (vivo() ? RCL.contains("mxeco") ? 30 : 7 : !document.hasFocus() ? 100 : RCL.contains("mxeco") ? 62 : 41)) return false;
    const dt = Math.min(80, t - last); last = t;
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
    if (innerWidth !== W || innerHeight !== H) size();
    if (HOMEA) { HX.away = light() ? BOX.state !== "out" || !!BOX.anim || !!cow.jump : !!(AST.drag || AST.free); if (HX.bar) HX.away = true; HX.dead = cow.dead; HX.pose = null; }
    if (off() || !document.querySelector("main") || (window.MX_PLAYGROUND && !window.MX_PLAYGROUND())) return;
    if (!light()) return true;
    if (!roofCache || t - roofAt > 400) { roofCache = roofs(); roofAt = t; }   // misurare la pagina costa: ogni 0,4 s basta
    const rs = roofCache;
    if (!rs.length) { window.MILK_COW = null; cow.roof = null; cow.jump = null; return; }
    if (!cow.jump) {
      const cur = cow.roof && rs.find(r => same(r, cow.roof));
      if (!cur) { cow.roof = rs.find(r => r.kind === "row") || rs[0]; cow.x = HOMEA ? cow.roof.a : cow.roof.a + 40; startStay(t); }
      else cow.roof = cow.roof.kind === cur.kind && cow.roof.i === cur.i && cow.roof.kind === "spot" ? Object.assign(cow.roof, { a: cur.a, b: cur.b }) : cur;
    }
    for (const k in want) pose[k] += (want[k] - pose[k]) * Math.min(1, dt / RATE[k] * 2.2);
    drawMoos(t);
    // scatola di Schrödinger: mucca che entra, chiusa dentro, o che esce
    if (BOX.anim) {
      const a = BOX.anim, u = Math.min(1, (t - a.t0) / 900);
      const [x0, y0, x1, y1] = a.in ? [cow.x, cow.roof.y(), a.x, a.y] : [a.x, a.y, cow.x, cow.roof.y()];
      const e = sm(u), x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * 40;
      if (a.in && u < .25) drawAt(x0, y0, cow.dead, t, { ...pose, crouch: 0 }, cow.dir, 1 - u * 4);
      drawFog(t, x, y, Math.max(.001, sm(u / .3) * (1 - sm((u - .7) / .3))), cow.dir);
      if (!a.in && u > .75) drawAt(x1, y1, cow.dead, t, { ...pose, crouch: 0 }, cow.dir, (u - .75) * 4);
      if (u >= 1) { BOX.anim = null; if (a.in) boxClose(); else cow.until = t + 6000; }
      return;
    }
    if (BOX.state === "boxed") { if (ST) { const x = Math.round((cow.roof.a + cow.roof.b) / 2), y = Math.round(cow.roof.y()); if (Math.abs(x - BOX.x) + Math.abs(y - BOX.y) > 3) { BOX.x = x; BOX.y = y; paintTools(); } } return; }   // la scatola resta sul palco anche se la finestra cambia
    if (HOMEA && !(cow.jump && !cow.jump.lv)) cow.x = cow.roof.a;   // la pagina si è mossa: la mucca sta dov'è la scena
    window.MILK_COW = { x: cow.x, y: cow.roof.y() - (HOMEA ? 38 : 0), foot: cow.roof.y() };

    if (DRAG) {
      const fog = .35 + .25 * Math.sin(t * .02);
      EXC.t0 = EXC.t0 || t; EXC.dur = 1e9;
      drawAt(DRAG.x, DRAG.y + 22, cow.dead, t, { ...pose, crouch: 0, air: -1, tilt: Math.sin(t * .01) * .15 }, cow.dir, 1);
      drawFog(t, DRAG.x, DRAG.y + 22, fog, cow.dir, true);
      return;
    }
    if (cow.kick) {                                   // colpita: sale di un livello; se è già eccitata, di uno ancora
      cow.kick = false; const j = cow.jump;
      if (!j || alzabile()) { cow.jump = { lv: 1, n: j ? j.n + 1 : 2, fase: "su", t0: t, da: j ? j.off : 0, off: j ? j.off : 0, dp: j && j.p }; Object.assign(pose, { lie: 0, graze: 0, closed: 0, walk: 0 }); Object.assign(want, ACTS.stand, { walk: 0 }); cow.act = null; }
    }
    if (cow.jump && cow.jump.lv) return livello(t);
    if (cow.jump) {
      // carica → stacco e subito nuvola → si ricompone prima di toccare → ammortizza
      const j = cow.jump, u = Math.min(1, (t - j.t0) / j.dur);
      const ty = j.to.y(), fl = sm((u - .14) / .72);
      const x = j.x0 + (j.x1 - j.x0) * fl, y = j.y0 + (ty - j.y0) * fl - Math.sin(Math.PI * fl) * j.h;
      const before = cow.dead, after = !cow.dead, base = { ...pose, walk: 0, lie: 0, graze: 0, closed: 0, chew: 0, moo: 0 };
      if (u < .14) drawAt(x, y, before, t, { ...base, crouch: Math.sin(u / .14 * Math.PI * .5) }, cow.dir, 1);
      else if (u < .74) {
        const fade = sm((u - .14) / .08);
        if (fade < 1) drawAt(x, y, before, t, { ...base, crouch: 0, air: -1, tilt: -.25 }, cow.dir, 1 - fade);
        drawFog(t, x, y, Math.max(fade, .001), cow.dir);
      } else if (u < .88) {
        const app = sm((u - .74) / .14);
        drawFog(t, x, y, 1 - app, cow.dir);
        drawAt(x, y, after, t, { ...base, crouch: 0, air: 1, tilt: .2 }, cow.dir, app);
      } else drawAt(x, ty, after, t, { ...base, crouch: Math.sin((u - .88) / .12 * Math.PI) * .8 }, cow.dir, 1);
      if (u >= 1) { cow.roof = j.to; cow.x = j.x1; cow.dead = after; cow.jump = null; Object.assign(pose, { crouch: 0, lie: 0, graze: 0, closed: 0 }); startStay(t); }
      return;
    }
    const r = cow.roof, y = r.y();
    if (r.kind !== "row") {
      if (cow.act === "walk" && !still) {
        pose.p += dt * .009 * pose.walk; cow.x += cow.dir * .03 * dt * pose.walk;
        if (cow.x > r.b) cow.dir = -1; if (cow.x < r.a) cow.dir = 1;
      }
      cow.x = Math.max(r.a, Math.min(r.b, cow.x));
      if (!cow.leaving && !still && t > cow.actUntil) nextAct(t);
      // ogni tanto muggisce (sveglia e con la testa alzata)
      if (!still && pose.closed < .2 && pose.graze < .3 && t > cow.nextMoo && Math.random() < dt / 9000) {
        cow.nextMoo = t + 6000; want.moo = 1; setTimeout(() => { want.moo = 0; }, 900);
        moos.push({ t0: t + 250, x: cow.x + cow.dir * 30 * KG, y: y - 30 * KG, dir: cow.dir });
      }
    } else if (!still && !EXC.t0) {
      pose.p += dt * (cow.dead ? .007 : .009) * pose.walk;
      cow.x += cow.dir * .036 * dt * pose.walk * (cow.dead ? .8 : 1);
      if (cow.x > r.b) { cow.x = r.b; cow.dir = -1; }
      if (cow.x < r.a) { cow.x = r.a; cow.dir = 1; }
    }
    if (HOMEA && !EXC.t0 && !HX.bar) { HX.pose = { ...pose, crouch: 0 }; return; }   // a riposo la disegna la scena
    drawAt(cow.x, y, cow.dead, t, { ...pose, crouch: 0 }, cow.dir, 1);
    // salto: prima si sveglia, si alza e alza la testa con calma; poi, quando è in piedi, carica il salto
    if (!still && t > cow.until) {
      if (!cow.leaving) { cow.leaving = t; Object.assign(want, ACTS.stand, { walk: 0 }); }
      const ready = pose.lie < .04 && pose.graze < .05 && pose.closed < .1 && pose.walk < .1;
      if (ready && t - cow.leaving > 900) {
        const to = pickRoof(rs, r);
        if (to) {
          const x1 = to.kind === "spot" ? (to.a + to.b) / 2 : Math.max(to.a, Math.min(to.b, cow.x + (Math.random() - .5) * 200));
          cow.dir = x1 >= cow.x ? 1 : -1;
          cow.jump = { t0: t, dur: 2300 + Math.min(1400, Math.abs(x1 - cow.x) * 2), x0: cow.x, y0: y, x1, to, h: 85 + Math.abs(x1 - cow.x) * .25 };
        } else { cow.until = t + 3000; cow.leaving = 0; }
      }
    }
  }

  // ================== scatola di Schrödinger e scanner a raggi X ==================
  const BOX = { state: "out", anim: null, x: 0, y: 0, measured: null };
  try { Object.assign(BOX, JSON.parse(localStorage.getItem("milkex.cowbox") || "{}"), { anim: null }); } catch { }
  const saveBox = () => { try { localStorage.setItem("milkex.cowbox", JSON.stringify({ state: BOX.state, x: BOX.x, y: BOX.y, measured: BOX.measured })); } catch { } };
  // ---------- gli attrezzi in pixel 3D: stesso motore della mucca (MX_F3D). Un'unità è un pixel del disegno
  const ART = new Map(), VERDE = "#b8ff4a", F3 = () => window.MX_F3D;
  const arte = (k, w, h, ax, ay, fn, o) => { let f = ART.get(k); if (f) return f; if (!F3()) return null; if (ART.size > 700) ART.clear(); F3().rim("#fff0d2"); f = F3().prop(w, h, ax, ay, o && o.s || 1, fn, { th: 2.2, ...o }); F3().rim(""); f.ax = Math.round(f.ax); f.ay = Math.round(f.ay); ART.set(k, f); return f; };
  const PSI = ["#...........#..", "#..#..#..#...#.", "#..#..#..#...#.", "#..#..#..#....#", "#..#..#..#....#", "#...#####....#.", "#.....#......#.", "#.....#.....#.."];
  // la scatola di cartone, chiusa col nastro o con le quattro alette aperte
  function scatola(M, A, open) {
    const c = A.mat("#dba569", "#a4683a"), l = A.mat("#c48a50", "#8a5530"), d = A.mat("#5b3a28", "#2c1b1a"), t = A.mat("#8d62e0", "#5534a0"), i = A.mat("#33233f", "#1d1430"), al = A.mat("#edc084", "#b97f49"), Q = A.RY(A.RX(M, -.42), -.5);
    const pf = (u, v) => { const X = Math.floor(u * 27) - 6, Y = Math.floor(v * 21) - 7; return PSI[Y] && PSI[Y][X] === "#" ? i : !open && Math.abs(u - .5) < .09 && v < .2 ? t : 0; };
    if (!open) return A.box(Q, -14, -22, -11, 28, 22, 22, { a: c, f: c, r: l, l, u: al, pf, pu: (u, v) => Math.abs(u - .5) < .09 ? t : Math.abs(v - .5) < .025 ? l : 0 });
    A.box(Q, -14, -22, -11, 28, 22, 22, { a: c, f: c, r: l, l, u: d, pf });
    const ala = (P, N) => A.quad(Q, P, N, al, null, 1);
    ala([[-14, -22, 11], [14, -22, 11], [15, -16, 18], [-15, -16, 18]], [0, -.8, .6]); ala([[-14, -22, -11], [14, -22, -11], [15, -31, -15], [-15, -31, -15]], [0, .3, .95]);
    ala([[14, -22, 11], [14, -22, -11], [22, -27, -11], [22, -27, 11]], [-.5, -.86, 0]); ala([[-14, -22, 11], [-14, -22, -11], [-22, -27, -11], [-22, -27, 11]], [.5, -.86, 0]);
  }
  // lo scanner: una cornice robusta, lo schermo con la mucca in radiografia, il manico e la spia
  const OSSA = ["..........##..", ".........#.##.", ".#.#.#.#.####.", "############..", "#.#.#.#.#.#...", "..#.#...#.#...", "..#.#...#.#...", "..#.#...#.#..."];
  function scanner(M, A, luce = 6) {
    const n = A.mat("#4a3d68", "#2a2140", 1), v = A.mat("#8d62e0", "#5534a0", 1), sc = A.mat("#0f3a48", "", 0, 1), r = A.mat("#1c5a6a", "", 0, 1), o = A.mat("#a8f4ff", "", 0, 1), li = A.mat("#47c6d6", "", 0, 1), Q = A.RY(A.RX(M, -.22), -.38);
    A.box(Q, -19, -31, -3, 38, 28, 7, { a: n }); A.box(Q, -15.5, -28, 4, 31, 22, .8, { a: sc, pf: (u, w) => { const X = Math.floor(u * 31), Y = Math.floor(w * 22); if (Y === luce * 2 + 3) return li; const q = OSSA[Y - 7]; return q && q[X - 8] === "#" ? o : X % 6 === 0 || Y % 6 === 0 ? r : 0; } });
    A.box(Q, -5, -3, -2, 10, 9, 5, { a: v }); A.box(Q, -6.5, 5, -2.6, 13, 3, 6.2, { a: n });
    for (const x of [-19, 15]) A.box(Q, x, -31, 3.4, 4, 4, 1.8, { a: v }); A.ell(Q, 12, -33, 0, 2.4, 2.4, 2.4, A.mat("#f2914f", "#a84b17", 1));
  }
  // il cannone. a: direzione della canna; rin: rinculo; luce: quanto brilla il nucleo
  function canna(M, A, rin, luce) {
    const me = A.mat("#a79bc4", "#5c4c86", 1), sc = A.mat("#4a3d68", "#2a2140", 1), an = A.mat("#8d62e0", "#5534a0", 1), u = A.mat(luce ? "#dcff9a" : VERDE, "", 0, 1), ne = A.mat("#1d1430"), Q = A.T(M, 0, rin, 0);
    A.loft(Q, [[5, 0, 7.5, 7.5], [3, 0, 8.6, 8.6], [-4, 0, 8.6, 8.6], [-8, 0, 7, 7], [-26, 0, 5.8, 5.8], [-27, 0, 7.6, 7.6], [-32, 0, 7.6, 7.6], [-33, 0, 6.4, 6.4]], 20, me, (q, y) => y < -27 ? an : y > -3 ? sc : y < -9 && y > -25 && q > .55 && q < 1.75 ? Math.floor(-y) % 5 === 0 ? sc : u : 0);
    A.ell(Q, 0, -33, 0, 5, .8, 5, ne);
  }
  function affusto(M, A, luce) {
    const w = A.mat("#4a3d68", "#2a2140", 1), le = A.mat("#db6a2c", "#8a3f14"), or = A.mat("#f2914f", "#a84b17", 1), u = A.mat(luce ? "#dcff9a" : VERDE, "", 0, 1), Q = A.RY(M, -.35);
    A.quad(Q, [[-9, -1, 6], [9, -1, 6], [17, 19, 6], [-17, 19, 6]], [0, 0, 1], w); A.box(Q, -17, 15, -8, 34, 5, 14, { a: w });
    for (const x of [-15, 15]) { const R = A.T(Q, x, 15, 8); A.ell(R, 0, 0, 0, 8, 8, 2.6, le, (a, b) => { const d = Math.hypot(a, b); return d < .26 ? or : d > .74 ? w : Math.abs(a) < .13 || Math.abs(b) < .13 ? or : 0; }); }
    A.ell(Q, 0, 0, 9, 6, 6, 3.4, w); A.ell(Q, 0, 0, 11.4, 3.4, 3.4, 2.2, u);
  }
  // punto fisso della canna, nel disegno del cannone: 96 × 74 pixel, ognuno vale 2 px dello schermo
  const CX = 48, CY = 50, cannone = (a, rin, luce, w = 96, h = 74, x = CX, y = CY, s = 1) => arte(["can", a.toFixed(3), rin, luce, s].join(), w, h, x, y, (M, A) => { canna(A.RZ(A.T(M, 0, 0, -1), a + Math.PI / 2), A, rin, luce); affusto(M, A, luce); }, { s });
  // il proiettile: bossolo di metallo e punta di uranio che brilla; gira su sé stesso mentre vola
  const proiettile = (a, giro, col) => arte(["pro", a, giro, col].join(), 44, 44, 22, 22, (M, A) => {
    const me = A.mat("#c9c0dc", "#6f6190", 1), an = A.mat("#8d62e0", "#5534a0", 1), u = A.mat(col, "", 0, 1), u2 = A.mat("#f6ffe0", "", 0, 1), Q = A.RY(A.RZ(M, a + Math.PI / 2), giro * Math.PI / 6);
    A.loft(Q, [[9, 0, 3.6, 3.6], [8, 0, 4.8, 4.8], [0, 0, 4.8, 4.8], [-1, 0, 4.2, 4.2], [-6, 0, 3.4, 3.4], [-10, 0, 1.6, 1.6], [-11, 0, .2, .2]], 16, me, (q, y) => y < -1 ? Math.sin(q * 3 + y) > .8 ? u2 : u : y > 5 && y < 7 ? an : Math.sin(q * 2) > .86 ? u : 0);
  }, { th: 3 });
  // il fotone: un pacchetto d'onda, cioè un tubo che ondeggia e si spegne ai due capi, con un nucleo di luce davanti
  const fotone = (a, f, col) => arte(["fot", a, f, col].join(), 76, 76, 38, 38, (M, A) => {
    const c = A.mat(col, "", 1), l = A.mat(col, "", 0, 1), b = A.mat("#fffdf2", "", 0, 1), Q = A.RZ(M, a), P = [], r = []; for (let i = 0; i <= 34; i++) { const x = 12 - i * 1.25, k = Math.sin(Math.PI * Math.min(1, (i + 2) / 37)); P.push([x, Math.sin(i * .5 + f * Math.PI / 4) * 8 * k, Math.cos(i * .5 + f * Math.PI / 4) * 5 * k]); r.push(.7 + 1.5 * k); }
    A.limb(Q, P, r, c); A.ell(Q, 15, 0, 0, 5.4, 5.4, 5.4, l, (u, v, w) => u * -.4 + v * -.6 + w * .7 > .66 ? b : 0);
  }, { th: 4 });
  const posa = (f, x, y, p = ST && ST.k > 2 ? 3 : 2) => { if (!f) return; const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; const X = Math.round((x - f.ax * p) * D) / D, Y = Math.round((y - f.ay * p) * D) / D; ctx.drawImage(f.c, X, Y, f.w * p, f.h * p); ctx.imageSmoothingEnabled = sm; };
  // un disegno dentro a un svg, così prende le misure di chi lo contiene. w, h: pixel del disegno
  const inSvg = (f, w, h, ax, ay) => { if (!f) return `<svg viewBox="0 0 ${w} ${h}"></svg>`; if (!f.u) f.u = f.c.toDataURL(); return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges"><image href="${f.u}" x="${ax - f.ax}" y="${ay - f.ay}" width="${f.w}" height="${f.h}" style="image-rendering:pixelated"/></svg>`; };
  const boxSvg = open => inSvg(arte("box" + open, 60, 56, 30, 48, (M, A) => scatola(M, A, open)), 48, 44, 24, open ? 38 : 36);
  const scanSvg = () => inSvg(arte("scan", 60, 60, 30, 42, (M, A) => scanner(M, A)), 48, 44, 24, 34);
  // icone in basso a destra: disegnate della misura giusta, un pixel del disegno per ogni pixel dello schermo
  const ICO = () => HOMEA ? [32, 30] : innerWidth < 700 ? [34, 30] : [46, 42];
  const icona = (k, fn, s0, dx, dy) => { const [w, h] = ICO(), s = s0 * Math.min(w / 46, h / 42); return inSvg(arte("ico" + k + w, w + 20, h + 20, w / 2 + 10, h / 2 + 10, (M, A) => fn(A.T(M, dx, dy, 0), A), { s, th: 2.4 }), w, h, w / 2, h / 2); };
  const css = document.createElement("style");
  css.textContent = `
.cowdock{position:fixed;right:22px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:70;display:flex;gap:10px;align-items:flex-end}
.cowtool{width:64px;height:58px;border-radius:18px;background:var(--milk);border:1px solid var(--line);box-shadow:var(--sh-1);display:grid;place-items:center;cursor:grab;touch-action:none;user-select:none;transition:transform .15s,opacity .2s}
.cowtool:hover{transform:translateY(-2px)}
.cowtool svg{width:46px;height:42px;pointer-events:none}
.cowtool[hidden],.cowbox[hidden]{display:none}
.cowfloat{position:fixed;z-index:80;width:96px;height:88px;pointer-events:none;transform:translate(-50%,-70%);filter:drop-shadow(0 10px 16px rgba(29,23,38,.25))}
.cowfloat svg{width:100%;height:100%}
.cowbox{position:fixed;z-index:65;width:96px;height:88px;transform:translate(-50%,-92%);cursor:pointer;filter:drop-shadow(0 6px 10px rgba(29,23,38,.18))}
.cowbox svg{width:100%;height:100%}
.cowbox.shut{animation:boxShut .35s cubic-bezier(.3,1.6,.5,1)}
@keyframes boxShut{0%{transform:translate(-50%,-92%) scale(1.08,.9)}100%{transform:translate(-50%,-92%)}}
.cowbox .xr{position:absolute;inset:0;overflow:hidden;opacity:0;background:#0d2a33;clip-path:inset(50%)}
.cowbox.scan .xr{opacity:1}
.cowbox .xr canvas{width:100%;height:100%;display:block}
.cowtip{position:fixed;z-index:81;padding:.35rem .7rem;border-radius:999px;background:var(--ink);color:var(--milk);font-size:.8rem;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap}
@media (max-width:699px){.cowdock{right:12px;bottom:calc(12px + env(safe-area-inset-bottom));gap:6px}.cowtool{width:48px;height:44px;border-radius:14px}.cowtool svg{width:34px;height:30px}}
:root[data-theme="dark"] .cowdock,:root[data-theme="dark"] .cowbox,html.noanim .cowdock,html.noanim .cowbox{display:none!important}`;
  document.head.append(css);
  const dock = document.createElement("div"); dock.className = "cowdock";
  const tBox = document.createElement("div"); tBox.className = "cowtool"; tBox.title = "Scatola di Schrödinger: trascinala sulla mucca per chiuderla dentro"; 
  const tScan = document.createElement("div"); tScan.className = "cowtool"; tScan.title = "Scanner a raggi X: trascinalo sulla scatola per vedere se la mucca è viva o morta"; 
  dock.append(tScan, tBox); document.body.append(dock);
  const XR = '<div class="xr"><canvas width="168" height="154"></canvas></div>';
  const boxEl = document.createElement("div"); boxEl.className = "cowbox"; boxEl.title = "Clic per aprire la scatola";
  boxEl.innerHTML = boxSvg(false) + XR;
  document.body.append(boxEl);
  const tip = (x, y, text) => { const e = document.createElement("div"); e.className = "cowtip"; e.textContent = text; e.style.left = x + "px"; e.style.top = y + "px"; document.body.append(e); setTimeout(() => e.remove(), 1800); };
  function paintTools() {
    const inside = BOX.state === "boxed" || BOX.state === "closing";
    tBox.hidden = inside; tScan.hidden = BOX.state !== "boxed"; boxEl.hidden = !inside;
    boxEl.style.left = BOX.x + "px"; boxEl.style.top = BOX.y + "px";
  }
  function boxClose() {
    BOX.state = "boxed"; BOX.measured = null; saveBox(); SFX("lab-scatola");
    boxEl.innerHTML = boxSvg(false) + XR; paintTools();
    boxEl.classList.remove("shut"); void boxEl.offsetWidth; boxEl.classList.add("shut");
  }
  function drag(tool, kind) {
    tool.addEventListener("pointerdown", e => {
      e.preventDefault();
      const f = document.createElement("div"); f.className = "cowfloat"; f.innerHTML = kind === "box" ? boxSvg(true) : scanSvg(); f.style.width = 96 * KG + "px"; f.style.height = 88 * KG + "px"; document.body.append(f);
      tool.style.opacity = ".35";
      const move = ev => {
        f.style.left = ev.clientX + "px"; f.style.top = ev.clientY + "px";
        if (kind === "scan") {
          // lo scanner fa vedere dentro solo la parte di scatola che copre davvero
          const b = boxEl.getBoundingClientRect(), s = f.getBoundingClientRect();
          const L = Math.max(b.left, s.left), T = Math.max(b.top, s.top), R = Math.min(b.right, s.right), Bt = Math.min(b.bottom, s.bottom);
          const over = R - L > 24 && Bt - T > 24;   // un angolo appena non basta
          if (over && !boxEl.classList.contains("scan")) { BOX.measured = Math.random() < .5 ? "alive" : "dead"; saveBox(); xray(); }   // ogni passaggio: 50% e 50%
          boxEl.classList.toggle("scan", over);
          if (over) boxEl.querySelector(".xr").style.clipPath = `inset(${T - b.top}px ${b.right - R}px ${b.bottom - Bt}px ${L - b.left}px round 6px)`;
          f.style.visibility = over ? "hidden" : "";   // sulla mucca resta solo la radiografia
        }
      };
      move(e);
      const up = ev => {
        removeEventListener("pointermove", move); removeEventListener("pointerup", up);
        f.remove(); tool.style.opacity = ""; boxEl.classList.remove("scan");
        if (kind !== "box") return;
        const c = window.MILK_COW;
        if (c && Math.hypot(ev.clientX - c.x, ev.clientY - (c.y - 20 * KG)) < 110 * KG && !cow.jump) {
          BOX.x = c.x; BOX.y = c.foot || c.y; BOX.state = "closing";
          BOX.anim = { in: true, t0: performance.now(), x: c.x, y: (c.foot || c.y) - 24 * KG };
          boxEl.innerHTML = boxSvg(true) + XR; paintTools();
        } else tip(ev.clientX, ev.clientY - 40, "Avvicina la scatola alla mucca");
      };
      addEventListener("pointermove", move); addEventListener("pointerup", up);
    });
  }
  drag(tBox, "box"); drag(tScan, "scan");
  // lo scanner misura lo stato (una volta sola finché la scatola resta chiusa) e lo mostra in radiografia
  function xray() {
    const c = boxEl.querySelector("canvas"), x = c.getContext("2d"), keep = ctx, dead = BOX.measured === "dead";
    x.setTransform(1, 0, 0, 1, 0, 0); x.filter = "none"; x.fillStyle = "#0d2a33"; x.fillRect(0, 0, c.width, c.height);
    ctx = x; ctx.save(); ctx.translate(76, 122); ctx.scale(2.1, 2.1);
    const XF = "grayscale(1) brightness(1.3) sepia(1) hue-rotate(140deg) saturate(2.5)";
    if (!dead) {   // viva: in piedi, il corpo che brilla, le ossa appena visibili e il cuore che batte
      const P = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 };
      ctx.filter = "grayscale(1) brightness(1.6) sepia(1) hue-rotate(140deg) saturate(2.2) opacity(.75)"; drawCow(0, P, false);
      ctx.filter = XF; ctx.globalAlpha = .35; drawCow(0, P, true); ctx.globalAlpha = 1;
      ctx.filter = "none"; ctx.fillStyle = "#ff6f8a"; ctx.shadowColor = "#ff6f8a"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(8, -20, 2.8, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
    } else {       // morta: sdraiata, solo ossa
      ctx.filter = XF; drawCow(0, { p: 0, walk: 0, crouch: 0, lie: .9, graze: 0, chew: 0, closed: 0, moo: 0 }, true);
    }
    ctx.restore(); ctx = keep;
    x.filter = "none"; x.strokeStyle = "rgba(71,198,214,.22)"; x.lineWidth = 1;
    for (let y = 0; y < c.height; y += 4) { x.beginPath(); x.moveTo(0, y + .5); x.lineTo(c.width, y + .5); x.stroke(); }
  }
  // clic sulla scatola: si apre e la mucca esce, nello stato misurato (o a caso, se nessuno ha guardato)
  boxEl.addEventListener("click", () => {
    if (BOX.state !== "boxed") return;
    cow.dead = BOX.measured ? BOX.measured === "dead" : Math.random() < .5;
    BOX.state = "out"; BOX.measured = null; saveBox();
    const rs = roofCache || roofs();
    const near = rs.reduce((best, r) => { const d = Math.abs((r.a + r.b) / 2 - BOX.x) + Math.abs(r.y() - BOX.y); return !best || d < best.d ? { r, d } : best; }, null);
    if (near) { cow.roof = near.r; cow.x = Math.max(near.r.a, Math.min(near.r.b, BOX.x)); }
    cow.jump = null; cow.until = performance.now() + 8000;
    BOX.anim = { in: false, t0: performance.now(), x: BOX.x, y: BOX.y - 24 * KG };
    paintTools();
  });
  addEventListener("resize", () => { if (BOX.state === "boxed") { BOX.x = Math.min(BOX.x, innerWidth - 50); BOX.y = Math.min(BOX.y, innerHeight - 10); saveBox(); paintTools(); } });

  // ================== fionda a raggi gamma ==================
  // tiri l'elastico (trascini dall'icona) e lasci: parte un raggio gamma nella direzione opposta.
  // Se colpisce la mucca, la mucca si eccita (E₁ → E₂) e poco dopo torna allo stato fondamentale emettendo un fotone.
  const EXC = { t0: 0, dur: 2400 }, LAB = id => !!window.MX_CHEST && window.MX_CHEST.ab("lab", id), excDur = () => EXC.dur * (LAB("lungo") ? 2 : 1);
  /* I muuoni del laboratorio. Con Mimì non si guadagnano a ogni esperimento, ma una volta al giorno, colpendo al volo i suoi fotoni con il cannone: le quattro
     righe dello spettro (una per ogni livello, da E2 a E5) valgono insieme SPETTRO muuoni. Mumù ne prende qualcuno per ogni lancio, al massimo 60 al giorno */
  const SPETTRO = 60, oggi = () => { const d = new Date().toDateString(); let o = {}; try { o = JSON.parse(localStorage.getItem("milkex.chest.lab")) || {}; } catch { } return o.d === d ? o : { d, n: 0 }; }, segna = o => { try { localStorage.setItem("milkex.chest.lab", JSON.stringify(o)); } catch { } };
  const paga = n => window.MX_CHEST ? window.MX_CHEST.earn("lab", LAB("borsa") ? Math.ceil(n * 1.5) : n) : 0;
  function labCoin(n, x, y) { if (!window.MX_CHEST) return; const o = oggi(); n = Math.min(n, 60 - (o.n || 0)); if (n <= 0) return; o.n = (o.n || 0) + n; segna(o); tip(x, y, `+${paga(n)} μ`); }
  const spet = document.createElement("div"); spet.className = "labspet"; spet.hidden = true; document.body.append(spet); let nuova = 0;
  function dipingi() { const o = oggi(), s = o.s || 0, n = [2, 3, 4, 5].filter(k => s >> k & 1).length; spet.innerHTML = `<b>Spettro di oggi</b><div role="img" aria-label="${n} righe prese su 4">${[2, 3, 4, 5].map(k => `<i class="${s >> k & 1 ? "on" : ""}${nuova === k ? " new" : ""}" style="--c:${RIGA[k]}"></i>`).join("")}</div><span>${n === 4 ? "Completo, domani ce n'è un altro" : `Colpisci i fotoni: ${n} su 4, premio ${LAB("borsa") ? Math.ceil(SPETTRO * 1.5) : SPETTRO} μ`}</span>`; nuova = 0; }
  let giorno = ""; const mostraSpet = () => { const v = light() && !off() && (!window.MX_PLAYGROUND || window.MX_PLAYGROUND()) && (!HOMEA || canOn() || RAYS.some(r => r.kind === "photon")); if (v) { const k = new Date().toDateString() + LAB("borsa"); if (k !== giorno) { giorno = k; dipingi(); } } if (spet.hidden === v) spet.hidden = !v; };
  function prendi(r) {
    const o = oggi(), c = RIGA[r.n]; scoppio(r.x, r.y, c, 18); if ((o.s || 0) >> r.n & 1) { SFX("clic"); return tip(r.x, r.y - 24, `Riga ${NOMI[r.n]} già presa`); }
    o.s = (o.s || 0) | 1 << r.n; nuova = r.n; const tutte = [2, 3, 4, 5].every(k => o.s >> k & 1), premio = tutte && !o.p; if (premio) o.p = 1; segna(o); SFX("giusto"); dipingi();
    if (premio) { const n = paga(SPETTRO); tip(W / 2, H * .4, `Spettro completo${n ? `: +${n} μ` : ""}`); for (const k of [2, 3, 4, 5]) scoppio(W / 2 + (k - 3.5) * 46, H * .42, RIGA[k], 16); } else tip(r.x, r.y - 24, `Riga ${NOMI[r.n]} presa`);
  }
  // ---------- quadretti che schizzano via: lampo della bocca, scia del proiettile, colpo, fotone preso
  const FX = [], scintilla = (x, y, vx, vy, c, d) => { if (FX.length < 160) FX.push({ x, y, vx, vy, c, d, t: performance.now() }); };
  const scoppio = (x, y, c, n) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .4, v = .06 + Math.random() * .16; scintilla(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? c : "#fff6cf", 380 + Math.random() * 260); } };
  const emetti = (x, y, n, t) => { const a = -Math.PI / 2 + (x > W / 2 ? -1 : 1) * (.35 + Math.random() * .8), v = .15 + .025 * n; RAYS.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: t, kind: "photon", n }); scoppio(x, y, RIGA[n], 10); SFX("mimi-tunnel", .5); };
  const rayCol = i => { const v = window.MX_CHEST && window.MX_CHEST.val("lab", "raggio"); return v ? v.c === "arco" ? window.MX_CHEST.ARCO[i % 6] : v.c : ""; };
  let SLING = null; const RAYS = [];
  // cannone all'uranio: la canna segue il puntatore, un clic (o un tocco) spara un proiettile dalla bocca
  const tSling = document.createElement("div"); tSling.className = "cowtool";
  tSling.title = "Cannone all'uranio: clic per prenderlo, poi orienta la canna (col dito: tieni premuto e trascina) e lascia per sparare; vicino alla mucca o a un fotone la mira si aggancia da sola";
  dock.prepend(tSling);
  const big = document.createElement("div"); big.className = "slingbig"; big.hidden = true;
  const bigC = document.createElement("canvas"); bigC.width = 96; bigC.height = 74; big.append(bigC);
  const vesti = () => { tBox.innerHTML = icona("box", (M, A) => scatola(M, A, true), .92, 0, 14); tScan.innerHTML = icona("scan", (M, A) => scanner(M, A), .92, 0, 14); tSling.innerHTML = icona("can", (M, A) => { canna(A.RZ(M, .62), A, 0, 0); affusto(M, A, 0); }, .78, -5, 5); boxEl.querySelector("svg").outerHTML = boxSvg(false); };
  let misura = ""; const rivesti = () => { const k = ICO().join(); if (F3() && k !== misura) { misura = k; vesti(); } }; pronti.then(rivesti); addEventListener("resize", rivesti);
  document.body.append(big);
  const css2 = document.createElement("style");
  css2.textContent = `.slingbig{position:fixed;left:50%;bottom:18px;width:192px;height:148px;margin-left:-96px;z-index:72;pointer-events:none}
.slingbig[hidden]{display:none}.slingbig canvas{display:block;width:100%;height:100%;image-rendering:pixelated}
@media (max-width:699px){.slingbig{left:4px;margin-left:0;bottom:calc(98px + env(safe-area-inset-bottom,0px))}}
/* laboratorio: cannone al centro sotto al palco, più grande sugli schermi grandi, di lato sul telefono in orizzontale */
@media (max-width:699px){body:has(.screen.lab) .slingbig{left:50%;margin-left:-96px}}
@media (min-width:1000px) and (min-height:800px){body:has(.screen.lab) .slingbig{width:288px;height:222px;margin-left:-144px}}
@media (max-height:499px){body:has(.screen.lab) .slingbig{width:144px;height:111px;left:20%;margin-left:-72px;bottom:12px}}
/* home: il cannone sta nel pascolo, sopra alla striscia dei comandi */
body:has(.app) .slingbig{bottom:var(--foot,56px)}
@media (max-width:699px){body:has(.app) .slingbig{width:144px;height:111px;left:50%;margin-left:-72px;bottom:calc(54px + env(safe-area-inset-bottom,0px))}}
html.ucanon,html.ucanon body{cursor:crosshair}
.cowtool.on{background:var(--ink)!important}
:root[data-theme="dark"] .slingbig,html.noanim .slingbig{display:none!important}`;
  document.head.append(css2);
  const canOn = () => !big.hidden && light() && !off();
  tSling.addEventListener("click", () => { big.hidden = !big.hidden; tSling.classList.toggle("on", !big.hidden); document.documentElement.classList.toggle("ucanon", !big.hidden); });
  const AIM = { a: -Math.PI / 2, x: 0, y: 0 };
  const pivot = () => { const b = big.getBoundingClientRect(), k = b.width / 96; return { x: b.left + CX * k, y: b.top + CY * k, k }; };
  const aim = (x, y) => {
    const p = pivot(); let a = Math.atan2(y - p.y, x - p.x); AIM.x = x; AIM.y = y;
    if (a > Math.PI / 2) a -= 2 * Math.PI;           // verso l'alto, o appena sotto l'orizzontale
    AIM.a = Math.max(-Math.PI - .45, Math.min(.45, a));
  };
  addEventListener("pointermove", e => { if (canOn()) aim(e.clientX, e.clientY); }, { passive: true });
  // mira assistita: se la canna punta entro ~20° dalla mucca, il colpo va dritto su di lei (e il mirino diventa verde)
  const muzzle = () => { const p = pivot(), L = 34 * p.k; return { x: p.x + Math.cos(AIM.a) * L, y: p.y + Math.sin(AIM.a) * L, k: p.k }; };
  // i bersagli sono Mimì e i suoi fotoni: con più di uno a tiro vince quello indicato meglio dal puntatore
  const vivi = b => b === "mimi" ? BOX.state !== "boxed" && window.MILK_COW : b && !b.preso && RAYS.includes(b), dove = b => b === "mimi" ? { x: window.MILK_COW.x, y: window.MILK_COW.y - 22 * KG } : b;
  const lock = () => {
    const m = muzzle(); let best = null, bs = 1e9;
    for (const b of ["mimi", ...RAYS]) {
      if (b !== "mimi" && b.kind !== "photon" || !vivi(b)) continue; const { x, y } = dove(b), a = Math.atan2(y - m.y, x - m.x); let d = a - AIM.a; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
      const s = d + Math.hypot(x - AIM.x, y - AIM.y) / 2000; if (d < (b === "mimi" ? .35 : .28) && s < bs) { bs = s; best = { a, x, y, b }; }
    }
    return best;
  };
  let lastShot = 0, hold = null, sparo = 0;
  // tieni premuto e trascina per orientare la canna (con la linea di mira), lascia per sparare; col mouse basta un clic
  // con il cannone in mano si può mirare ovunque: i clic sulla pagina (nomi dei progetti, pulsanti, link…) non aprono
  // niente. Restano attivi solo gli attrezzi della mucca (per posare il cannone); anche Esc lo posa.
  const tools = t => t && t.closest && t.closest(".cowdock,.cowhelp,.cowtool");
  let eat = 0;   // fino a quando ignorare i clic generati dal tiro
  const block = e => { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); };
  addEventListener("pointerdown", e => {
    if (!canOn() || tools(e.target) || e.button > 0) return;
    block(e); eat = Infinity;
    try { e.target.releasePointerCapture && e.target.releasePointerCapture(e.pointerId); } catch { }
    hold = e.pointerId; aim(e.clientX, e.clientY);
  }, true);
  for (const ty of ["mousedown", "mouseup", "click", "dblclick", "auxclick", "contextmenu", "touchend"])
    addEventListener(ty, e => { if ((canOn() || performance.now() < eat) && !tools(e.target)) block(e); }, { capture: true, passive: false });
  addEventListener("keydown", e => { if (e.key === "Escape" && !big.hidden) tSling.click(); });
  addEventListener("pointercancel", e => { if (e.pointerId === hold) { hold = null; eat = performance.now() + 400; } }, true);
  addEventListener("pointerup", e => {
    if (e.pointerId !== hold) return; hold = null;
    block(e); eat = performance.now() + 400;   // il click che segue il rilascio viene ignorato
    if (!canOn()) return;
    const now = performance.now(); if (now - lastShot < 260) return; lastShot = now;
    aim(e.clientX, e.clientY);
    const lk = lock(), a = lk ? lk.a : AIM.a, m = muzzle(), vx = Math.cos(a), vy = Math.sin(a);
    RAYS.push({ x: m.x, y: m.y, vx, vy, sp: 1.15, t0: now, kind: "colpo", tg: lk && lk.b }); SFX("lab-cannone");
    if (LAB("raffica")) for (const d of [.16]) RAYS.push({ x: m.x, y: m.y, vx: Math.cos(a + d), vy: Math.sin(a + d), sp: 1.15, t0: now, kind: "colpo", tg: null });
    sparo = now; for (let i = 0; i < 12; i++) { const b = a + (Math.random() - .5) * 1.5, v = .08 + Math.random() * .3; scintilla(m.x, m.y, Math.cos(b) * v, Math.sin(b) * v, i & 1 ? "#f2914f" : rayCol(i) || VERDE, 200 + Math.random() * 180); }
  }, true);
  // la mira: quadretti che corrono dalla bocca della canna, e quattro angoli intorno alla mucca o al fotone agganciato
  // nella home il cannone si mette di fianco a Mimì, mai davanti: dalla parte dove c'è più posto
  let postoX = -1;
  function posto() {
    if (!HOMEA) return; const z = spot(), m = document.querySelector("main"), L = m ? m.getBoundingClientRect().left : 0, w = big.offsetWidth; let x = (L + W) / 2;
    if (z && !HX.bar) { const d = 46 * z.k + w * .3 + 10; if (Math.abs(x - z.x) < d) x = z.x + (W - z.x >= z.x - L ? d : -d); } x = Math.round(Math.max(L + w * .34, Math.min(W - w * .34, x)));
    if (Math.abs(x - postoX) > 2) { postoX = x; big.style.left = x + "px"; }
    spet.classList.toggle("su", W > 699 && x + w * .34 > W - 236);   // lo spettro lascia il posto al cannone
  }
  function aimGuide(t) {
    if (!canOn()) return; posto();
    const m = muzzle(), lk = lock(), a = lk ? lk.a : AIM.a, len = lk ? Math.hypot(lk.x - m.x, lk.y - m.y) - 44 : 300, Q = (x, y, w, h) => ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h);
    ctx.fillStyle = lk ? "#2f9e62" : "rgba(29,23,38,.4)"; for (let s = 10 + t * .04 % 16; s < len; s += 16) Q(m.x + Math.cos(a) * s - 2, m.y + Math.sin(a) * s - 2, 4, 4);
    if (lk) { const r = Math.round(36 * (lk.b === "mimi" ? KG : ST && ST.k > 2 ? 1.5 : 1)) + (Math.floor(t / 180) & 1) * 2; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { Q(lk.x + i * r - (i > 0 ? 10 : 2), lk.y + j * r - 2, 12, 4); Q(lk.x + i * r - 2, lk.y + j * r - (j > 0 ? 10 : 2), 4, 12); } }
  }
  let visto = "";
  function dipingiCannone(t) {   // si ridisegna solo quando cambia qualcosa
    if (!canOn() || !F3()) return; const d = t - sparo, r = d < 50 ? 5 : d < 100 ? 4 : d < 160 ? 2 : d < 220 ? 1 : 0, l = d < 160 ? 1 : Math.floor(t / 700) & 1, a = Math.round(AIM.a * 24) / 24, k = [a, r, l].join(); if (k === visto) return; visto = k;
    const f = cannone(a, r, l), x = bigC.getContext("2d"); x.clearRect(0, 0, 96, 74); x.drawImage(f.c, CX - f.ax, CY - f.ay);
  }
  let lastG = 0;
  function drawGadgets(t) {
    const dt = Math.min(80, t - (lastG || t)); lastG = t; const c = window.MILK_COW; aimGuide(t); dipingiCannone(t);
    for (let i = FX.length - 1; i >= 0; i--) { const p = FX[i], u = (t - p.t) / p.d; if (u >= 1) { FX.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; const z = u < .4 ? 6 : u < .75 ? 4 : 2; ctx.fillStyle = p.c; ctx.fillRect(Math.round((p.x - z / 2) / 2) * 2, Math.round((p.y - z / 2) / 2) * 2, z, z); }
    for (let i = RAYS.length - 1; i >= 0; i--) {
      const r = RAYS[i], age = t - r.t0;
      if (r.preso) { RAYS.splice(i, 1); continue; }
      if (r.kind === "photon") {                           // rimbalza sui bordi per qualche secondo, poi se ne va
        r.x += r.vx * dt; r.y += r.vy * dt; if (age < 7500) { if (r.x < 24) r.vx = Math.abs(r.vx); if (r.x > W - 24) r.vx = -Math.abs(r.vx); if (r.y < 84) r.vy = Math.abs(r.vy); if (r.y > H - 40) r.vy = -Math.abs(r.vy); }
        const a = Math.round(Math.atan2(r.vy, r.vx) * 24 / Math.PI) * Math.PI / 24; posa(fotone(a, Math.floor(age / 55) & 7, RIGA[r.n]), r.x, r.y);
        if (r.x < -90 || r.y < -90 || r.x > W + 90 || r.y > H + 90 || age > 16000) RAYS.splice(i, 1); continue;
      }
      const g = vivi(r.tg) ? dove(r.tg) : null;
      if (g) {                                            // il colpo agganciato segue il bersaglio se si sposta; i fotoni corrono, quindi vira più stretto
        const a0 = Math.atan2(r.vy, r.vx), giro = (r.tg === "mimi" ? .004 : .014) * dt; let d = Math.atan2(g.y - r.y, g.x - r.x) - a0; d = Math.atan2(Math.sin(d), Math.cos(d));
        const a1 = a0 + Math.max(-giro, Math.min(giro, d)); r.vx = Math.cos(a1); r.vy = Math.sin(a1);
      }
      const st = Math.min(r.sp * dt, g ? Math.hypot(g.x - r.x, g.y - r.y) : 1e9), col = rayCol(age / 90 | 0) || VERDE, x0 = r.x, y0 = r.y; r.x += r.vx * st; r.y += r.vy * st;   // da vicino il colpo non scavalca il bersaglio
      // un fotone si prende colpendolo: conta tutto il tratto percorso, così non lo si attraversa. Un colpo diretto a Mimì prosegue
      const f = RAYS.find(q => { if (q.kind !== "photon" || q.preso) return false; const u = Math.max(0, Math.min(st, (q.x - x0) * r.vx + (q.y - y0) * r.vy)); return Math.hypot(q.x - x0 - r.vx * u, q.y - y0 - r.vy * u) < (ST && ST.k > 2 ? 46 : 32); });
      if (f) { f.preso = true; prendi(f); if (r.tg !== "mimi") { RAYS.splice(i, 1); continue; } }
      scintilla(r.x - r.vx * 22 + (Math.random() - .5) * 8, r.y - r.vy * 22 + (Math.random() - .5) * 8, -r.vx * .04, -r.vy * .04, Math.random() < .3 ? "#f6ffe0" : col, 260);
      posa(proiettile(Math.round(Math.atan2(r.vy, r.vx) * 24 / Math.PI) * Math.PI / 24, Math.floor(age / 45) % 6, col), r.x, r.y);
      if (c && !(r.tg && r.tg !== "mimi") && BOX.state !== "boxed" && !BOX.anim && Math.hypot(r.x - c.x, r.y - (c.y - 22 * KG)) < 36 * KG) {
        if (alzabile()) cow.kick = true; scoppio(r.x, r.y, col, 14); SFX("lab-rimbalzo"); RAYS.splice(i, 1); continue;
      }
      if (r.x < -80 || r.y < -80 || r.x > W + 80 || r.y > H + 80 || age > 6000) RAYS.splice(i, 1);
    }
  }

  // ================== tema scuro: mucca astronauta senza gravità ==================
  const AST = { x: 0, y: 0, vx: .03, vy: -.02, a: 0, va: .0004, drag: null, init: false, trail: [] };
  // Mumù nello spazio: zaino con le bombole, stivali, collare e casco di vetro con il riflesso
  function drawAstro(t, x, y, ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const q = 1.05 * (ctx.canvas === cv && AST.k || 1) * (ctx.canvas === cv ? KG : 1); ctx.scale(q, q); ctx.translate(0, 22); drawCow(t, { p: t * .004, walk: .25, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 }, false, true, ctx.canvas); ctx.restore(); }   // nello spazio è sempre viva
  let lastS = 0;
  function spaceCow(t) {
    const dt = Math.min(50, t - (lastS || t)); lastS = t;
    // nella home Mumù galleggia nella scena. Se la si lancia attraversa tutta la pagina, poi rallenta e torna al suo posto
    if (HOMEA) {
      const z = spot(); if (!z && !AST.drag && !AST.free) { AST.init = false; return; }
      AST.k = z ? z.k / 1.05 : AST.k || 1; AST.a = 0; AST.va = 0;
      if (!AST.drag && !AST.free) { AST.x = z.x; AST.y = z.y; AST.vx = AST.vy = 0; AST.init = true; AST.trail.length = 0; window.MILK_ASTRO = AST; if (!HX.bar) return; }
      if (AST.free && z && t - AST.free > 1600) { const dx = z.x - AST.x, dy = z.y - AST.y, d = Math.hypot(dx, dy); if (d < 6) { AST.free = 0; return; } const v = Math.min(.45, d * .004); AST.vx += (dx / d * v - AST.vx) * .12; AST.vy += (dy / d * v - AST.vy) * .12; }
    }
    if (!AST.init) { AST.x = W * (ST ? .2 : .62); AST.y = H * (ST ? .34 : .42); AST.init = true; }
    if (!AST.drag) {
      // gravità di galassia e nebulose (solo se ci si avvicina: oltre un certo raggio la mucca va dritta)
      for (const m of HOMEA ? [] : (window.MILK_MASSES || [])) {
        const dx = m.x - AST.x, dy = m.y - AST.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2);
        const reach = m.r * 4.5 + 90;
        if (d > reach) continue;
        const f = m.m * 2.2e-6 / (d2 + 900) * Math.min(1, (reach - d) / 60);
        AST.vx += dx / d * f * dt; AST.vy += dy / d * f * dt;
        if (d < m.r) { AST.vx *= .985; AST.vy *= .985; }        // dentro la nube: un po' di attrito, finisce in orbita
      }
      const sp = Math.hypot(AST.vx, AST.vy), MAX = LAB("fionda") ? 1.05 : .55;
      if (sp > MAX) { AST.vx *= MAX / sp; AST.vy *= MAX / sp; }
      AST.x += AST.vx * dt; AST.y += AST.vy * dt; AST.a += AST.va * dt;
      // rimbalzo morbido sui bordi
      const hitX = AST.x < 40 && AST.vx < 0 || AST.x > W - 40 && AST.vx > 0, hitY = AST.y < 50 && AST.vy < 0 || AST.y > H - 20 && AST.vy > 0;
      if ((hitX || hitY) && Math.hypot(AST.vx, AST.vy) > .12) SFX("lab-rimbalzo", Math.min(1, Math.hypot(AST.vx, AST.vy) * 2));   // più piano se va lenta
      if (hitX) AST.vx *= -.8;
      if (hitY) AST.vy *= -.8;
    }
    AST.trail.push(AST.x, AST.y); if (AST.trail.length > 40) AST.trail.splice(0, 2);
    const rc0 = rayCol(0); ctx.save(); ctx.fillStyle = rc0 || "rgba(196,168,255,.35)";
    for (let i = 0; i < AST.trail.length; i += 2) { const k = i / AST.trail.length; ctx.globalAlpha = k * (rc0 ? .9 : .5); if (rc0) ctx.fillStyle = rayCol(i / 8 | 0); ctx.fillRect(AST.trail[i] - 1, AST.trail[i + 1] - 1, 2, 2); }
    ctx.restore();
    dress(labFit()); drawAstro(t, AST.x, AST.y, AST.a); dress();
    window.MILK_ASTRO = AST;
  }
  // presa e lancio: si trascina la mucca e la si lascia con una velocità
  addEventListener("pointerdown", e => {
    if (light() || off() || !AST.init || document.querySelector(".mxgame:not([hidden])")) return;
    if (e.target.closest && e.target.closest(".cowhelp,.cowdock,button,a,input,.bar")) return;
    if (Math.hypot(e.clientX - AST.x, e.clientY - AST.y) > (HOMEA ? 66 : (e.pointerType === "touch" ? 60 : 46) * Math.max(1, KG * .8))) return;
    e.preventDefault(); e.stopPropagation();
    AST.drag = { hist: [[e.clientX, e.clientY, performance.now()]] };
    const move = ev => { AST.x = ev.clientX; AST.y = ev.clientY; AST.drag.hist.push([ev.clientX, ev.clientY, performance.now()]); if (AST.drag.hist.length > 6) AST.drag.hist.shift(); };
    const up = () => {
      removeEventListener("pointermove", move, true); removeEventListener("pointerup", up, true);
      const h = AST.drag.hist, a = h[0], b = h[h.length - 1], dtm = Math.max(16, b[2] - a[2]);
      { const kv = LAB("fionda") ? 1.5 : .8; AST.vx = (b[0] - a[0]) / dtm * kv; AST.vy = (b[1] - a[1]) / dtm * kv; } AST.va = (Math.random() - .5) * .002;
      AST.free = performance.now(); if (Math.hypot(AST.vx, AST.vy) > .15) { SFX("lab-lancio"); labCoin(2, AST.x, AST.y - 50); }
      AST.drag = null;
    };
    addEventListener("pointermove", move, true); addEventListener("pointerup", up, true);
  }, true);
  // il cursore diventa una mano sopra la mucca astronauta
  addEventListener("pointermove", e => {
    if (light() || !AST.init || AST.drag) return;
    document.documentElement.style.cursor = Math.hypot(e.clientX - AST.x, e.clientY - AST.y) < (HOMEA ? 66 : 46 * Math.max(1, KG * .8)) ? "grab" : "";
  }, { passive: true });

  // ================== trascinare la mucca (tema chiaro) ==================
  let DRAG = null;
  addEventListener("pointerdown", e => {
    const c = window.MILK_COW;
    if (true || !light() || off() || !c || cow.jump || BOX.state !== "out" || BOX.anim || SLING) return;   // nel tema chiaro la mucca non si trascina
    if (e.target.closest && e.target.closest(".cowdock,.slingbig,.cowhelp,button,a,input")) return;
    if (Math.hypot(e.clientX - c.x, e.clientY - (c.y - 22)) > (e.pointerType === "touch" ? 50 : 34)) return;
    e.preventDefault(); e.stopPropagation();
    DRAG = { x: e.clientX, y: e.clientY, home: { roof: cow.roof, x: cow.x } };
    const move = ev => { DRAG.x = ev.clientX; DRAG.y = ev.clientY; };
    const up = ev => {
      removeEventListener("pointermove", move, true); removeEventListener("pointerup", up, true);
      const d = DRAG; DRAG = null; EXC.t0 = 0; EXC.dur = 2400;
      const rs = roofCache || roofs(), t = performance.now();
      // il tetto più vicino sotto il punto in cui la si lascia
      const tgt = rs.filter(r => ev.clientX > r.a - 30 && ev.clientX < r.b + 30)
                    .map(r => ({ r, dy: Math.abs(r.y() - ev.clientY - 20) })).sort((a, b) => a.dy - b.dy)[0];
      const home = d.home;
      if (!tgt || tgt.dy > 90 || same(tgt.r, home.roof)) {          // lasciata sul suo tetto: non succede niente
        cow.roof = home.roof; cow.x = Math.max(home.roof.a, Math.min(home.roof.b, ev.clientX)); return;
      }
      if (tgt.r.kind !== "spot") {                                    // su un progetto: ci resta, senza eccitarsi
        cow.roof = tgt.r; cow.x = Math.max(tgt.r.a, Math.min(tgt.r.b, ev.clientX)); startStay(t); return;
      }
      // portata in uno stato eccitato: torna subito a quello di partenza ed emette il fotone
      const x0 = Math.max(tgt.r.a, Math.min(tgt.r.b, ev.clientX));
      cow.roof = tgt.r; cow.x = x0;
      const x1 = Math.max(home.roof.a, Math.min(home.roof.b, home.x));
      cow.dir = x1 >= x0 ? 1 : -1;
      cow.jump = { t0: t - 180, dur: 1300, x0, y0: tgt.r.y(), x1, to: home.roof, h: 110 + Math.abs(x1 - x0) * .25, hot: true };
    };
    addEventListener("pointermove", move, true); addEventListener("pointerup", up, true);
  }, true);
  addEventListener("pointermove", e => {
    const c = window.MILK_COW;
    if (true || !light() || !c || DRAG) return;
    const near = Math.hypot(e.clientX - c.x, e.clientY - (c.y - 22)) < 34;
    if (near !== !!document.documentElement.dataset.cowgrab) { if (near) document.documentElement.dataset.cowgrab = 1; else delete document.documentElement.dataset.cowgrab; }
  }, { passive: true });

  // sul telefono: un dito appoggiato sulla mucca non fa scorrere la pagina
  addEventListener("touchstart", e => {
    if (off() || e.touches.length !== 1 || (e.target.closest && e.target.closest(".cowhelp,button,a,input,.bar"))) return;
    const x = e.touches[0].clientX, y = e.touches[0].clientY, c = window.MILK_COW;
    const near = !light() && AST.init && Math.hypot(x - AST.x, y - AST.y) < 60;
    if (near) e.preventDefault();
  }, { capture: true, passive: false });
  addEventListener("touchmove", e => { if (DRAG || AST.drag) e.preventDefault(); }, { capture: true, passive: false });

  // ================== guida degli strumenti (tema chiaro) ==================
  const tHelp = document.createElement("div"); tHelp.className = "cowtool cowq"; tHelp.title = "Cosa fanno questi strumenti";
  tHelp.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#7a4fd0" stroke-width="1.8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.6v.2" fill="none" stroke="#7a4fd0" stroke-width="1.8" stroke-linecap="round"/></svg>';
  tHelp.style.display = "none";   // la guida dei giochi si apre dal pulsante «?» comune (milk-tour.js), insieme a quella di MILKeX
  const helpBox = document.createElement("div"); helpBox.className = "cowhelp"; helpBox.hidden = true;
  const row = (svg, title, text, eq, col) => `<div class="hr" style="--hc:${col}"><div class="hi">${svg}</div><div><div class="ht"><b>${title}</b><span class="heq">${eq}</span></div><p>${text}</p></div></div>`;
  const COWPIC = '<svg viewBox="0 0 160 120"><g transform="translate(66 104) scale(1.45)"><ellipse cx="0" cy="-26" rx="26" ry="14" fill="#fbf7ef" stroke="#2a2236" stroke-width="2"/><ellipse cx="-8" cy="-30" rx="8" ry="5" fill="#7a4fd0"/><ellipse cx="9" cy="-22" rx="6" ry="4" fill="#db6a2c"/><circle cx="28" cy="-36" r="10" fill="#fbf7ef" stroke="#2a2236" stroke-width="2"/><ellipse cx="33" cy="-31" rx="6" ry="4" fill="#f0b3bd"/><circle cx="26" cy="-39" r="1.6" fill="#2a2236"/><path d="M-16 -14v14M-6 -14v14M8 -14v14M18 -14v14" stroke="#e7dccb" stroke-width="5" stroke-linecap="round"/></g></svg>';
  helpBox.innerHTML = `<div class="hc">
    <div class="hhead"><svg class="hatom" viewBox="0 0 120 120" aria-hidden="true">
      <g fill="none" stroke-width="1.4"><ellipse cx="60" cy="60" rx="54" ry="18" stroke="#7a4fd0" opacity=".55"/><ellipse cx="60" cy="60" rx="54" ry="18" stroke="#db6a2c" opacity=".55" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="54" ry="18" stroke="#7a4fd0" opacity=".55" transform="rotate(-60 60 60)"/></g>
      <circle cx="60" cy="60" r="9" fill="#db6a2c"/><circle cx="56" cy="57" r="4" fill="#7a4fd0"/><circle cx="114" cy="60" r="4" fill="#7a4fd0"/><circle cx="33" cy="13" r="4" fill="#db6a2c"/></svg>
      <div><div class="hkick">MILKeX · laboratorio</div><h3>Il laboratorio di Mimì</h3><p class="hs">Quattro esperimenti di meccanica quantistica da fare tra un capitolo e l'altro.</p></div>
      <button class="hx" aria-label="Chiudi">×</button></div>
    <div class="hgrid">
    ${row('<canvas class="hcow" width="320" height="240"></canvas>', "La mucca", "Nella home sta in cima alla collina, dove trovare l'elettrone è più probabile, oppure nel suo pascolo in fondo all'elenco. Colpita <b>sale di un livello</b>, poi ricade a terra ed <b>emette un fotone</b>, del colore del salto. <b>Colpisci anche i fotoni con il cannone</b>: con le quattro righe dello spettro, una volta al giorno, guadagni muuoni.", "Eₙ → E₁ + ħω", "#7a4fd0")}
    ${row('<span data-a="can"></span>', "Cannone all'uranio", "Clic sull'icona: compare il cannone in basso al centro. La canna <b>segue il puntatore</b> (col dito: tieni premuto e trascina) e una linea mostra dove andrà il colpo; quando punta vicino alla mucca o a un fotone il mirino diventa verde e la mira si aggancia. Lascia per sparare un proiettile. Se la colpisci ancora mentre è in alto, sale di un altro livello, fino al quinto. Nella home i livelli sono i gradoni del pascolo.", "E = hν", "#3fb87a")}
    ${row('<span data-a="box"></span>', "Scatola di Schrödinger", "<b>Trascinala sulla mucca</b> per chiuderla dentro: così non disturba mentre studi. Un clic sulla scatola la apre e la mucca esce.", "|ψ⟩ = α|viva⟩ + β|morta⟩", "#b98048")}
    ${row('<span data-a="scan"></span>', "Scanner a raggi X", "Compare quando la mucca è nella scatola. <b>Passalo sopra</b>: vedi dentro solo la parte che copri. Ogni passaggio è una nuova misura: viva o morta, 50% e 50%.", "|α|² = |β|² = ½", "#47c6d6")}
    </div>
    <div class="hfoot">Le animazioni si regolano con il cursore <b>Prestazioni ↔ Qualità</b> nella barra laterale.</div>
  </div>`;
  document.body.append(helpBox);
  pronti.then(() => { if (!F3()) return; const q = (k, h) => { helpBox.querySelector(`[data-a="${k}"]`).innerHTML = h; }; const c = cannone(-1.1, 0, 0); q("can", inSvg(c, 80, 74, 40, CY)); q("box", boxSvg(true)); q("scan", scanSvg()); });
  const css3 = document.createElement("style");
  css3.textContent = `.labspet{position:fixed;left:22px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:70;width:206px;box-sizing:border-box;padding:9px 11px 8px;border-radius:12px;background:var(--milk,#fffcf6);border:1px solid var(--line-2,rgba(29,23,38,.16));color:var(--ink,#1d1726);font-size:12px;line-height:1.35;pointer-events:none}
.labspet[hidden],:root[data-theme="dark"] .labspet,html.noanim .labspet,html.mxplaying .labspet{display:none!important}.labspet b{font-weight:600}.labspet span{color:var(--ink-2,#4a4357)}
.labspet div{display:flex;justify-content:space-evenly;height:26px;margin:6px 0;background:#171029}.labspet i{width:6px;background:repeating-linear-gradient(var(--c) 0 2px,transparent 2px 6px);opacity:.5}.labspet i.on{background:var(--c);opacity:1}
.labspet i.new{animation:spN .5s steps(5)}@keyframes spN{0%{transform:scaleX(7);background:#fff}}
@media (max-width:699px){.labspet{left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));width:min(150px,100vw - 186px);padding:7px 9px 6px;font-size:11.5px}.labspet div{height:20px;margin:4px 0}}
body:has(.app) .labspet{left:auto;right:22px;bottom:calc(var(--foot,56px) + 14px)}body:has(.app) .labspet.su{bottom:auto;top:16px}
@media (max-width:699px){body:has(.app) .labspet{right:12px;bottom:auto;top:calc(64px + env(safe-area-inset-top,0px))}}
@media (max-height:499px){body:has(.screen.lab) .labspet{bottom:auto;top:72px;width:150px}}
.cowq svg{width:30px!important;height:30px!important}
html[data-cowgrab]{cursor:grab}
.cowhelp{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(29,23,38,.28);backdrop-filter:blur(6px);padding:16px;animation:hIn .25s ease}
@keyframes hIn{from{opacity:0}}
.cowhelp[hidden]{display:none}
.cowhelp .hc{position:relative;width:min(760px,100%);max-height:calc(100vh - 32px);overflow:auto;border-radius:30px;padding:0 0 18px;
  background:var(--milk);border:1px solid var(--line);box-shadow:0 30px 80px -20px rgba(29,23,38,.45);animation:hUp .35s cubic-bezier(.2,.9,.3,1.1)}
@keyframes hUp{from{transform:translateY(14px) scale(.98)}}
.cowhelp .hhead{position:relative;display:flex;gap:18px;align-items:center;padding:26px 28px 22px;border-bottom:1px dashed var(--line-2);
  background:linear-gradient(var(--line) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,var(--line) 1px,transparent 1px) 0 0/22px 22px,
  radial-gradient(ellipse 70% 120% at 0% 0%,rgba(122,79,208,.1),transparent 70%),radial-gradient(ellipse 60% 120% at 100% 100%,rgba(219,106,44,.1),transparent 70%)}
.cowhelp .hatom{width:88px;height:88px;flex:none;animation:hSpin 24s linear infinite}
@keyframes hSpin{to{transform:rotate(360deg)}}
.cowhelp .hkick{font-family:var(--font-mono);font-size:11px;letter-spacing:.08em;color:var(--orange-500);text-transform:uppercase}
.cowhelp h3{font-family:var(--font-tex);font-weight:400;font-size:32px;margin:2px 0;color:var(--ink);line-height:1.1}
.cowhelp .hs{font-family:var(--font-tex);font-style:italic;color:var(--ink-3);margin:0;font-size:15px}
.cowhelp .hgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:18px 22px 6px}
.cowhelp .hr{position:relative;display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:20px;background:var(--panel2);border:1px solid var(--line);overflow:hidden}
.cowhelp .hr::before{content:"";position:absolute;left:0;top:0;right:0;height:3px;background:var(--hc)}
.cowhelp .hi{height:92px;display:grid;place-items:center;border-radius:14px;background:var(--milk);
  background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:14px 14px}
.cowhelp .hi svg,.cowhelp .hi canvas{width:86px;height:78px}.cowhelp .hi canvas.hcow{width:104px;height:78px}
.cowhelp .ht{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}
.cowhelp .ht b{font-family:var(--font-tex);font-weight:400;font-size:19px;color:var(--ink)}
.cowhelp .heq{font-family:var(--font-tex);font-style:italic;font-size:13px;color:var(--hc);background:var(--milk);border:1px solid var(--line);padding:1px 8px;border-radius:999px}
.cowhelp .hr p{margin:4px 0 0;color:var(--ink-2);font-size:.88rem;line-height:1.45}.cowhelp .hr p b{font-weight:500;color:var(--ink)}
.cowhelp .hfoot{margin:10px 24px 0;font-size:12.5px;color:var(--ink-3);text-align:center;font-family:var(--font-mono)}
.cowhelp .hx{position:absolute;right:16px;top:16px;width:36px;height:36px;border-radius:50%;border:1px solid var(--line-2);background:var(--milk);font-size:20px;cursor:pointer;color:var(--ink-2)}
@media (max-width:640px){.cowhelp .hgrid{grid-template-columns:1fr}.cowhelp .hhead{padding:20px 18px 16px;gap:12px}.cowhelp .hatom{width:58px;height:58px}.cowhelp h3{font-size:25px}.cowhelp .hi{height:76px}}`;
  document.head.append(css3);
  // ritratto della mucca su una tela qualsiasi: Mimì (tema chiaro) o Mumù astronauta (tema scuro)
  window.MILK_COW_PIC = (c, astro, k = 1) => {
    const keep = ctx; ctx = c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    const t = 1200;
    if (astro) { ctx.translate(c.width / 2, c.height / 2); ctx.scale(k, k); drawAstro(t, 0, 0, -.18); }
    else { ctx.translate(c.width / 2 - 4 * k, c.height * .86); ctx.scale(k, k); drawCow(t, { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 }, false, false, c); }
    ctx = keep;
  };
  tHelp.addEventListener("click", () => {
    helpBox.hidden = false;
    const c = helpBox.querySelector(".hcow"), keep = ctx; ctx = c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 320, 240); ctx.translate(140, 222); ctx.scale(4.4, 4.4);
    drawCow(performance.now(), { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 }, cow.dead);
    ctx = keep;
  });
  helpBox.addEventListener("click", e => { if (e.target === helpBox || e.target.closest(".hx")) helpBox.hidden = true; });

  // ================== guida del tema scuro: Mumù nello spazio ==================
  const qDark = document.createElement("div"); qDark.className = "cowtool cowq qdark"; qDark.title = "Come si gioca con Mumù";
  qDark.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#c4a8ff" stroke-width="1.8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.6v.2" fill="none" stroke="#c4a8ff" stroke-width="1.8" stroke-linecap="round"/></svg>';
  // (qDark non va più sullo schermo: lo apre la guida comune)
  const darkBox = document.createElement("div"); darkBox.className = "cowhelp hdark"; darkBox.hidden = true;
  const GAL = '<svg viewBox="0 0 120 120"><g transform="translate(60 60)"><ellipse rx="44" ry="15" fill="none" stroke="#c4a8ff" stroke-width="2" opacity=".5" transform="rotate(-20)"/><ellipse rx="30" ry="9" fill="none" stroke="#ffb889" stroke-width="2" opacity=".6" transform="rotate(-20)"/><circle r="8" fill="#fff4e6"/><circle r="16" fill="#ffd9b8" opacity=".25"/></g><circle cx="16" cy="20" r="1.5" fill="#fff"/><circle cx="100" cy="98" r="1.2" fill="#fff"/><circle cx="96" cy="18" r="1" fill="#d9ccff"/></svg>';
  const SHIP = '<svg viewBox="0 0 120 120"><path d="M42 112l12-30h12l12 30z" fill="#f2914f" opacity=".25"/><circle cx="60" cy="56" r="16" fill="rgba(188,212,255,.18)" stroke="#dce8ff" stroke-width="2"/><circle cx="60" cy="58" r="9" fill="#fbf7ef"/><ellipse cx="60" cy="62" rx="5" ry="3.4" fill="#f0b3bd"/><circle cx="56.5" cy="55" r="1.6" fill="#1d1726"/><circle cx="63.5" cy="55" r="1.6" fill="#1d1726"/><ellipse cx="60" cy="74" rx="34" ry="10" fill="#2a2140" stroke="#c4a8ff" stroke-width="2"/><circle cx="42" cy="75" r="2.6" fill="#f2914f"/><circle cx="60" cy="77" r="2.6" fill="#f2914f"/><circle cx="78" cy="75" r="2.6" fill="#f2914f"/></svg>';
  darkBox.innerHTML = `<div class="hc">
    <div class="hhead"><svg class="hatom" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="10" fill="#fff4e6"/><circle cx="60" cy="60" r="26" fill="#ffd9b8" opacity=".14"/>
      <ellipse cx="60" cy="60" rx="52" ry="16" fill="none" stroke="#c4a8ff" stroke-width="1.4" opacity=".6" transform="rotate(-20 60 60)"/><circle cx="20" cy="22" r="2" fill="#fff"/><circle cx="102" cy="96" r="1.6" fill="#fff"/></svg>
      <div><div class="hkick">MILKeX · spazio</div><h3>Mumù nel mondo astronomico</h3><p class="hs">Nel tema scuro la mucca fluttua senza gravità tra galassie e nebulose.</p></div>
      <button class="hx" aria-label="Chiudi">×</button></div>
    <div class="hgrid">
    ${row('<canvas class="hcow" width="320" height="240"></canvas>', "Mumù astronauta", "<b>Prendila e lanciala</b> col mouse o col dito: vola nella direzione in cui la lasci e rimbalza piano sui bordi dello schermo.", "p = m v", "#c4a8ff")}
    ${row(GAL, "Gravità delle galassie", "Se passa vicino a una galassia o a una nebulosa, <b>la gravità la attira</b>: può entrare in orbita e girarci intorno.", "F = G m M / r²", "#ffb889")}
    ${row(SHIP, "Nightmare before the exam", "Il pulsante con l'astronave apre il minigioco: <b>difendi Mumù</b> dai concetti che fanno paura, raccogli gli aiuti ed entra in classifica.", "♥ ♥ ♥", "#f2914f")}
    </div>
    <div class="hfoot">Le animazioni si regolano con il cursore <b>Prestazioni ↔ Qualità</b> nella barra laterale.</div>
  </div>`;
  document.body.append(darkBox);
  const css4 = document.createElement("style");
  css4.textContent = `.qdark{position:fixed;right:22px;bottom:92px;z-index:70;background:#1a1529!important;border-color:rgba(239,234,248,.14)!important}
:root:not([data-theme="dark"]) .qdark,html.noanim .qdark,html.mxplaying .qdark{display:none!important}
@media (max-width:699px){.qdark{right:12px;bottom:calc(64px + env(safe-area-inset-bottom))}}
.hdark .hc{background:#171226;border-color:rgba(239,234,248,.12);background-image:none}
.hdark h3,.hdark b{color:#efeaf8}.hdark .hs,.hdark .hr p,.hdark .hfoot{color:#b5aacb}
.hdark .hr{background:#1d1730;border-color:rgba(239,234,248,.1)}.hdark .hi{background:#120d20}.hdark .hhead{border-color:rgba(239,234,248,.14)}
.hdark .hx{background:#1d1730;color:#efeaf8;border-color:rgba(239,234,248,.2)}`;
  document.head.append(css4);
  qDark.addEventListener("click", () => {
    darkBox.hidden = false;
    const c = darkBox.querySelector(".hcow"), keep = ctx; ctx = c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 320, 240); ctx.translate(150, 130); ctx.scale(3.6, 3.6);
    drawAstro(1200, 0, 0, -.18);
    ctx = keep;
  });
  darkBox.addEventListener("click", e => { if (e.target === darkBox || e.target.closest(".hx")) darkBox.hidden = true; });
  // casse del laboratorio: un attrezzo in più nel tema chiaro, un pulsante nello stesso angolo nel tema scuro; e lo sfondo scelto
  (function chests(n) {
    const K = window.MX_CHEST; if (!K) { if (n < 40) setTimeout(() => chests(n + 1), 400); return; }
    const b = K.button("lab", { small: 1, cls: "labchest" }); document.body.append(b);
    const st = document.createElement("style"); st.textContent = `.labchest{position:fixed!important;right:22px;bottom:calc(98px + env(safe-area-inset-bottom,0px));z-index:70;--mxcf:var(--milk,#fffcf6);--mxcl:var(--line-2,rgba(29,23,38,.18));color:var(--ink)!important}
:root[data-theme="dark"] .labchest{--mxcf:#1a1529;--mxcl:rgba(239,234,248,.16);color:#efeaf8!important}
html.mxplaying .labchest,html.noanim .labchest{display:none!important}@media (max-width:699px){.labchest{right:12px;bottom:calc(68px + env(safe-area-inset-bottom))}:root[data-theme="dark"] .labchest{bottom:calc(116px + env(safe-area-inset-bottom))}}
.labsky{position:fixed;inset:0;z-index:0;pointer-events:none}.labsky .mxcbg{opacity:.16}:root[data-theme="dark"] .labsky .mxcbg{opacity:.6}.labsky.bg .mxcbg{opacity:.1}:root[data-theme="dark"] .labsky.bg .mxcbg{opacity:.26}`; document.head.append(st);
    const host = document.createElement("div"); host.className = "labsky" + (window.MX_PLAYGROUND ? "" : " bg"); const go = K.backdrop(host, "lab"); let on = null;
    const vis = () => { const v = (!window.MX_PLAYGROUND || window.MX_PLAYGROUND()) && !off() && !!document.querySelector("main,.screen"); if (v === on) return; on = v; b.style.setProperty("display", v ? "" : "none", "important"); if (v) b.style.removeProperty("display"); host.hidden = !v; host.style.display = v ? "" : "none"; if (v) go(); };
    const base = document.querySelector("canvas:not(.milkcat)"); if (base && base.parentNode) base.after(host); else document.body.prepend(host); vis(); setInterval(vis, 500);
  })(0);
  // guida dei giochi del tema attuale: la apre il pulsante «?» comune
  window.MX_GAME_HELP = () => { if (window.MX_LAB_GUIDA && window.MX_LAB_GUIDA()) return; helpBox.hidden = darkBox.hidden = true; (document.documentElement.dataset.theme === "dark" ? qDark : tHelp).click(); };
  if (BOX.state === "closing") BOX.state = "boxed";
  paintTools();
  requestAnimationFrame(frame);
})();
