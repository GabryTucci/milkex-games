/* MILKeX — Quantum Mimì: la mucca Mimì vola in un campo quantistico tra barriere di potenziale.
   Un tocco (o Spazio / ↑) e Mimì sale; tra una barriera e l'altra arrivano gli alieni di Nightmare before the exam.
   Ogni tanto compare una ψ: presa, per qualche secondo Mimì passa attraverso le barriere per effetto tunnel
   (si smaterializza nella stessa nuvola quantistica del suo salto nel tema chiaro).
   Si gioca con entrambi i temi: i colori seguono il tema (laboratorio luminoso o campo scuro).
   Usa il disegno di Mimì di milk-cow.js (MX_COW) e gli alieni di milk-game.js (MX_ALIEN). */
(() => {
  if (window.MX_FLAPPY_OPEN) return;
  const css = document.createElement("style");
  css.textContent = `
.mxfl{--q-ink:#efeaf8;--q-mut:#b9addb;--q-acc:#ff9a5c;--q-vio:#b18cff;--q-glass:rgba(22,15,40,.62);--q-solid:rgba(22,15,40,.92);--q-line:rgba(196,168,255,.28);background:#07050f!important;cursor:pointer}
:root:not([data-theme="dark"]) .mxfl{--q-ink:#1f1830;--q-mut:#5d5372;--q-acc:#d9622a;--q-vio:#6a3fd0;--q-glass:rgba(255,253,250,.66);--q-solid:rgba(255,253,250,.94);--q-line:rgba(106,63,208,.22);background:#eef0fb!important}
:root:not([data-theme="dark"]) .mxfl.sky{--q-glass:rgba(255,253,250,.94)}
html.mxflappy .gamebtn{display:none!important}
.mxfl .flhud{position:absolute;left:0;right:0;top:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:12px 16px 10px;padding-top:calc(14px + env(safe-area-inset-top));pointer-events:none;color:var(--q-ink)}
.mxfl .flhud>span:first-child{justify-self:start}.mxfl .flhud .hc{position:relative;display:flex;justify-content:center}.mxfl .flhud .hc .tun{position:absolute;top:calc(100% + 6px);left:50%;translate:-50% 0;white-space:nowrap}.mxfl .flhud>span:last-child{justify-self:end}
.mxfl .pill{display:inline-flex;align-items:baseline;gap:8px;padding:7px 14px;border-radius:999px;background:var(--q-solid);border:1px solid var(--q-line);
  font:500 11px "Geist Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--q-mut)}
.mxfl .pill b{font:400 22px "Latin Modern","CMU Serif",Georgia,serif;letter-spacing:0;text-transform:none;color:var(--q-ink);font-variant-numeric:tabular-nums}
.mxfl .pill.sc b{color:var(--q-acc)}
.mxfl .tun{align-items:center;opacity:0;transform:translateY(-4px);transition:opacity .25s,transform .25s;color:var(--q-vio)}
.mxfl .tun.on{opacity:1;transform:none}
.mxfl .tun i{display:block;width:80px;height:4px;border-radius:2px;background:var(--q-line);overflow:hidden}
.mxfl .tun i b{display:block;height:100%;font-size:0;background:linear-gradient(90deg,var(--q-vio),var(--q-acc))}
.mxfl .flx{position:absolute;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));width:46px;height:46px;border-radius:14px;border:1px solid var(--q-line);background:var(--q-glass);
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:var(--q-ink);font-size:22px;line-height:1;cursor:pointer;z-index:3}
.mxfl .flx:hover{border-color:var(--q-acc)}
.mxfl .flover{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;padding:14px;box-sizing:border-box}
.mxfl .flover>div{pointer-events:auto;max-width:min(500px,100%);max-height:100%;overflow:auto;box-sizing:border-box;text-align:center;padding:30px 32px 26px;border-radius:26px;
  background:var(--q-solid);border:1px solid var(--q-line);
  box-shadow:0 30px 80px -30px rgba(10,5,30,.6),inset 0 1px 0 rgba(255,255,255,.12);color:var(--q-ink);font-family:"Latin Modern","CMU Serif",Georgia,serif;cursor:default;animation:qIn .35s cubic-bezier(.2,.8,.2,1)}
@keyframes qIn{from{opacity:0;transform:translateY(10px) scale(.98)}}
.mxfl .flover .kick{font:500 11px "Geist Mono",ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--q-vio)}
.mxfl .flover h2{font-weight:400;font-size:46px;margin:6px 0 0;line-height:1.02;letter-spacing:-.01em}
.mxfl .flover h2 em{font-style:italic;background:linear-gradient(90deg,var(--q-vio),var(--q-acc));-webkit-background-clip:text;background-clip:text;color:transparent}
.mxfl .flover .sub{font-style:italic;font-size:18px;color:var(--q-mut);margin:4px 0 12px}
.mxfl .flover p{font-size:15.5px;line-height:1.5;color:var(--q-mut);margin:8px auto 14px;max-width:400px}
.mxfl .flover .leg{display:grid;grid-template-columns:auto 1fr;gap:12px;text-align:left;align-items:center;margin:6px auto 16px;max-width:400px;padding:12px 14px;border-radius:16px;border:1px solid var(--q-line);background:rgba(127,90,220,.08)}
.mxfl .flover .leg i{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;font:italic 24px "Latin Modern",serif;color:#4b22b0;
  background:radial-gradient(circle,#fffaf0 0 52%,rgba(255,190,120,.85) 62%,rgba(255,154,92,0) 74%);box-shadow:0 0 18px rgba(255,170,100,.45)}
.mxfl .flover .leg span{font-size:14px;color:var(--q-mut);line-height:1.4}
.mxfl .flover .big{font-size:56px;line-height:1;margin:6px 0;color:var(--q-acc);font-variant-numeric:tabular-nums}
.mxfl .flover button:not(.mxecor){margin-top:4px;border:0;border-radius:999px;padding:12px 30px;color:#fff;font:inherit;font-size:18px;cursor:pointer;
  background:linear-gradient(135deg,#7a4fd0,#e0703a);box-shadow:0 10px 26px -10px rgba(224,112,58,.75);transition:transform .15s}
.mxfl .flover button:not(.mxecor):hover{transform:translateY(-1px)}
.mxfl .flover ol.top{list-style:none;counter-reset:q;margin:4px auto 16px;padding:0;max-width:280px;text-align:left;font:13px "Geist Mono",ui-monospace,monospace}
.mxfl .flover ol.top li{counter-increment:q;display:flex;gap:10px;align-items:baseline;padding:5px 10px;border-radius:10px;color:var(--q-mut)}
.mxfl .flover ol.top li::before{content:counter(q);width:16px;color:var(--q-vio)}
.mxfl .flover ol.top li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mxfl .flover ol.top li b{color:var(--q-ink);font-weight:500}
.mxfl .flover ol.top li.me{background:rgba(255,154,92,.14);color:var(--q-ink)}.mxfl .flover ol.top li.me b{color:var(--q-acc)}
.mxfl .flover .nolb{font-size:13px}
@media (max-width:699px){.mxfl .flover>div{padding:22px 18px 20px}.mxfl .flover h2{font-size:36px}.mxfl .flover p{font-size:14px}
  .mxfl .flhud{padding:10px 10px 8px;padding-top:calc(10px + env(safe-area-inset-top))}.mxfl .pill{padding:5px 10px;font-size:9.5px;gap:6px}.mxfl .pill b{font-size:18px}.mxfl .tun i{width:50px}}`;
  document.head.append(css);

  const box = document.createElement("div"); box.className = "mxgame mxfl"; box.hidden = true;
  box.innerHTML = '<canvas></canvas><div class="flhud"><span><button class="mxhome" type="button" title="Torna alla home (Esc)" aria-label="Torna alla home">' + (window.MX_HOME_ICON || "⌂") + '<span>Home</span></button></span>' +
    '<span class="hc"><span class="pill sc">Punti <b id="flS">0</b></span><span class="pill tun" id="flT">tunnel <i><b></b></i></span></span><span class="pill">Record <b id="flR">0</b></span></div>' +
    '<div class="flover" id="flO"></div>';
  document.body.append(box);
  const cv = box.querySelector("canvas"), c = cv.getContext("2d"), over = box.querySelector("#flO");
  const TUN = { el: box.querySelector("#flT"), bar: box.querySelector("#flT i b"), on: false, w: -1 };
  const LOW = matchMedia("(pointer:coarse)").matches || innerWidth < 700;
  // grafica: "qualità" (piena risoluzione, tutti gli effetti) o "fluida" (meno pixel ed effetti, più immagini al secondo)
  const RC = document.documentElement.classList;
  let LITE = window.MX_ECO.on();
  addEventListener("mxeco", () => { LITE = window.MX_ECO.on(); K = 1; slow = 0; if (!box.hidden) size(); if (G) G.dots = makeDots(); });
  const makeDots = () => Array.from({ length: LITE ? 26 : LOW ? 70 : 140 }, () => ({ x: Math.random(), y: Math.random(), z: .2 + Math.random() * .8, ph: Math.random() * 6.28 }));
  const bg = document.createElement("canvas"), bgc = bg.getContext("2d");   // parte fissa dello sfondo, disegnata una volta
  let W = 0, H = 0, D = 1, CS = 1.4, bgKey = "";
  // nitidezza piena: tutta la risoluzione dello schermo (fino a 3×); se il dispositivo non sta dietro ai 60 fotogrammi si scende da sola (K)
  let K = 1, slow = 0;
  const size = () => { D = Math.max(1, Math.min(LITE ? 1.25 : LOW ? 2.5 : 3, devicePixelRatio || 1) * K); W = box.clientWidth || innerWidth; H = box.clientHeight || innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); CS = H < 560 ? 1.1 : H < 760 ? 1.3 : 1.5; bgKey = ""; };
  addEventListener("resize", () => { if (!box.hidden) size(); });
  // il telefono può svuotare le tele quando l'app va in secondo piano: al ritorno si ricostruiscono
  const back = () => { if (document.hidden) return; bgKey = ""; if (!box.hidden) size(); };
  document.addEventListener("visibilitychange", back); addEventListener("pageshow", back); cv.addEventListener("contextrestored", back);
  const rec = () => { try { return +localStorage.getItem("milkex.flappy") || 0; } catch { return 0; } };
  // casse e collezione (milk-chest.js): mantello, campo, scia e abilità. I campi della collezione sono scuri, quindi usano la tavolozza scura
  const KX = window.MX_CHEST, kab = id => !!KX && KX.ab("flappy", id), kv = s => KX ? KX.val("flappy", s) : null, rgba = (h, o) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))},${o})`;
  const dark = () => !!kv("cielo") || document.documentElement.dataset.theme === "dark";
  // tavolozza: campo quantistico scuro o laboratorio luminoso
  const PAL = {
    dark: { bg0: "#140c2c", bg1: "#07050f", grid: "rgba(177,140,255,", dot: [196, 168, 255], wall: [122, 79, 208], edge: "#d9c6ff", plasma: [255, 154, 92], text: "rgba(239,234,248,.82)", orb: "rgba(177,140,255,", label: "rgba(239,234,248,.8)" },
    light: { bg0: "#ffffff", bg1: "#e6e2f7", grid: "rgba(106,63,208,", dot: [106, 63, 208], wall: [122, 79, 208], edge: "#4b2a9e", plasma: [224, 98, 42], text: "rgba(31,24,48,.8)", orb: "rgba(106,63,208,", label: "rgba(31,24,48,.78)" } };
  const P = () => PAL[dark() ? "dark" : "light"];

  // suoni (milk-game.js): altoparlante per gli effetti, nota per la musica; sul telefono l'altoparlante apre i due interruttori
  const SFX = (n, v) => window.MX_SFX && window.MX_SFX(n, v);
  const MUSIC = on => window.MX_MUSIC && window.MX_MUSIC("mimi-musica", on);
  if (window.MX_SOUND_BTN) { const hb = box.querySelector(".mxhome"); hb.parentNode.classList.add("mxleft"); hb.after(window.MX_SOUND_BTN(), window.MX_SOUND_BTN("music"), window.MX_SOUND_BTN("eco"), window.MX_SOUND_POP()); }
  let G = null, raf = 0;
  const POSE = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0, air: -1, tilt: 0 };
  function newGame() {
    TN.t0 = TN.end = TN.k = 0;
    G = { y: H * .45, vy: 0, x: Math.max(96, W * .28), walls: [], aliens: [], psi: [], muu: [], mu: 0, score: 0, last: 0, over: false, started: false,
      tunnel: 0, fogK: 0, boost: null, tilt: 0, air: -.5, boom: [], nextWall: 0, nextAlien: 0, nextPsi: 0, deadT: 0, flapT: -1e9, scroll: 0, trail: [],
      dots: makeDots() };
    hud();
  }
  const speed = () => Math.min(.34, .17 + G.score * .006) * (W < 700 ? .85 : 1);
  const gapH = () => Math.max(160 * CS / 1.3, Math.min(260, H * .34) - G.score * 2.2) * (kab("larghi") ? 1.1 : 1);
  function hud() { box.querySelector("#flS").textContent = G.score; box.querySelector("#flR").textContent = Math.max(rec(), G.score); }
  function flap() {
    if (!G || G.over || G.cd) return;
    if (!G.started) { G.started = true; over.innerHTML = ""; if (!G.z) { G.z = 1; if (kab("zero")) G.tunnel = performance.now() + 4000; } }
    // la spinta non è istantanea: la velocità raggiunge il valore voluto in pochi centesimi di secondo
    G.boost = -.38 * Math.sqrt(H / 700); G.flapT = performance.now();   // salto più contenuto
    MUSIC(true);   // il salto non fa più suono
  }
  function addWall(t) {
    const gh = gapH(), m = 80, top = m + Math.random() * Math.max(10, H - 2 * m - gh);
    G.walls.push({ x: W + 40, w: Math.max(54, Math.min(76, W * .065)), top, bot: top + gh, done: false, ph: Math.random() * 6 });
    if (Math.random() < .45) { const w = G.walls[G.walls.length - 1]; G.muu.push({ x: w.x + w.w / 2, y: top + gh * (.3 + Math.random() * .4), ph: Math.random() * 900 }); }   // un muuone nel varco
  }

  // ---------- sfondo: campo quantistico ----------
  function paintBg() {
    const pal = P(), sk = kv("cielo"), key = W + "x" + H + D + dark() + (sk ? sk.k + sk.c : "");
    if (key === bgKey) return; bgKey = key;
    bg.width = cv.width; bg.height = cv.height; bgc.setTransform(D, 0, 0, D, 0, 0);
    box.classList.toggle("sky", !!sk);
    if (sk) { KX.sky(bgc, W, H, sk); return; }
    const g = bgc.createRadialGradient(W * .62, H * .35, 10, W * .5, H * .5, Math.max(W, H) * .85);
    g.addColorStop(0, pal.bg0); g.addColorStop(1, pal.bg1); bgc.fillStyle = g; bgc.fillRect(0, 0, W, H);
    // aloni di energia
    for (const [x, y, r, col] of [[W * .78, H * .22, H * .55, dark() ? "rgba(122,79,208,.22)" : "rgba(122,79,208,.10)"], [W * .12, H * .85, H * .5, dark() ? "rgba(240,136,74,.12)" : "rgba(240,136,74,.08)"]]) {
      const h = bgc.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, col); h.addColorStop(1, "rgba(0,0,0,0)"); bgc.fillStyle = h; bgc.fillRect(0, 0, W, H);
    }
    // orbitali lontani (fissi)
    bgc.lineWidth = 1;
    for (const [x, y, R, a] of [[W * .8, H * .26, Math.min(W, H) * .2, .3], [W * .18, H * .3, Math.min(W, H) * .12, -.6]]) {
      for (let k = 0; k < 3; k++) { bgc.strokeStyle = pal.orb + (dark() ? .16 : .12) + ")"; bgc.beginPath(); bgc.ellipse(x, y, R, R * .34, a + k * 1.047, 0, 6.283); bgc.stroke(); }
      const n = bgc.createRadialGradient(x, y, 0, x, y, 8); n.addColorStop(0, pal.orb + ".7)"); n.addColorStop(1, pal.orb + "0)"); bgc.fillStyle = n; bgc.beginPath(); bgc.arc(x, y, 8, 0, 6.283); bgc.fill();
    }
  }
  /* ---------- dentro la barriera: durante l'effetto tunnel lo sfondo diventa un tunnel di pannelli in pixel 3D ----------
     Si apre come un'onda che parte da Mimì e, nell'ultimo secondo, si richiude su di lei: quando sparisce l'effetto è finito.
     È disegnato con pochi pixel grandi: posizione, distanza e ombra di ogni pixel si calcolano una volta sola, poi cambia solo il colore.
     Quando copre tutto il campo normale non si disegna, quindi non costa più dello sfondo di sempre. */
  const TN = { c: document.createElement("canvas"), key: "", t0: 0, end: 0, at: -1e9, full: false };
  const TB4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], hex32 = s => (0xff000000 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0;
  const TRAMP = { dark: [["#05030d", "#0c0620", "#160b36", "#241254", "#371d7c", "#5230ac", "#7a52dc", "#ab88ff", "#e6d8ff"], ["#12060c", "#260c14", "#44161c", "#6e2820", "#a3421f", "#d9692e", "#ff9a5c", "#ffc890", "#fff0d8"]],
    light: [["#a797dc", "#b8a9e6", "#c7bbee", "#d4caf4", "#dfd8f8", "#e9e4fb", "#f2eefd", "#ffffff", "#8a68dc"], ["#e0a184", "#eab296", "#f1c2a8", "#f6d0ba", "#f9dccb", "#fce7da", "#fdf0e8", "#ffffff", "#e0703a"]] };
  function tunnelMap() {
    const q = Math.max(3, Math.round(Math.min(W, H) / 170)) + (LITE ? 1 : 0), w = Math.ceil(W / q), h = Math.ceil(H / q), key = [w, h, q, dark()].join(); if (TN.key === key) return; TN.key = key;
    TN.q = q; TN.w = w; TN.h = h; TN.c.width = w; TN.c.height = h; TN.x = TN.c.getContext("2d"); TN.im = TN.x.createImageData(w, h); TN.d = new Uint32Array(TN.im.data.buffer); TN.z = new Float32Array(w * h); TN.s = new Float32Array(w * h); TN.f = new Uint8Array(w * h); TN.e = new Float32Array(w * h); TN.wd = new Float32Array(w * h);
    TN.ramp = TRAMP[dark() ? "dark" : "light"].map(r => Uint32Array.from(r, hex32));
    const vx = w * .64, vy = h * .46, R = Math.min(w * .8, h) * .5;
    for (let Y = 0, i = 0; Y < h; Y++) for (let X = 0; X < w; X++, i++) {
      const dx = X + .5 - vx, dy = Y + .5 - vy, f = Math.floor(Math.atan2(dy, dx) / (Math.PI / 4) + .5) & 7, a = f * Math.PI / 4, m = Math.max(.01, dx * Math.cos(a) + dy * Math.sin(a)), u = (dy * Math.cos(a) - dx * Math.sin(a)) / m / .4142, z = R / m * 3;
      // luce dall'alto a sinistra: le otto pareti hanno ombre diverse, e lontano si fa buio
      TN.z[i] = z; TN.wd[i] = Math.min(.42, z * z * .006 + .035); TN.f[i] = f | (u > 0 ? 8 : 0); TN.e[i] = (1 - Math.abs(u)) * m; TN.s[i] = 3.1 + 1.25 * (Math.cos(a) * .55 + Math.sin(a) * .8) - Math.max(0, z - 5) * .16 + (TB4[(Y & 3) << 2 | X & 3] - 7.5) / 16;
    }
    TN.vx = vx; TN.vy = vy; TN.R = R;
  }
  // r: raggio scoperto intorno a Mimì, in pixel della pagina; Infinity = tutto
  function drawTunnel(t, r) {
    tunnelMap(); const { w, h, q, z: Z, s: S, f: F, e: E, wd: WD, d, R } = TN, all = r === Infinity;
    if (t - TN.at > (LITE ? 60 : all ? 38 : 0) || t < TN.at) { TN.at = t;
      const go = t * .0042, k0 = Math.floor(go), fr = go - k0, [A, B] = TN.ramp, cx = (G.x + 2 * CS) / q, cy = (G.y - 24 * CS) / q, rr = r / q, r2 = rr * rr, band = Math.min(Math.max(4, h * .07), rr * .4), ri = Math.max(0, rr - band) ** 2, core = R * .13, white = dark() ? 0xffffffff : B[8], hot = dark() ? B[6] : A[8], beat = Math.sin(t * .006) * .8, WV = TN.wv || (TN.wv = new Float32Array(256)); for (let i = 0; i < 256; i++) WV[i] = Math.max(0, Math.sin(i * .055 - t * .005)) ** 6 * 1.6;   // un'onda di luce che corre lungo il tunnel
      for (let Y = 0, i = 0; Y < h; Y++) { const yy = (Y - cy) * (Y - cy); for (let X = 0; X < w; X++, i++) {
        let g = 0; if (!all) { g = (X - cx) * (X - cx) + yy; if (g > r2) { d[i] = 0; continue; } if (g > ri) { const e = (rr - Math.sqrt(g)) / band; if (e < .3) { d[i] = white; continue; } if (e < .55) { d[i] = hot; continue; } if (e < TB4[(Y & 3) << 2 | X & 3] / 16 * .45 + .55) { d[i] = B[6]; continue; } } }
        const z = Z[i]; if (z > 23) { d[i] = z > 23 + 5 + beat * 3 ? white : dark() ? A[8] : B[4]; continue; }
        const p = z + fr, n = Math.floor(p), v = p - n, j = (n + k0) & 1023, f = F[i], face = f & 7, on = ((face + j) & 7) === 0 && !(j & 8) || ((face - j * 3 + 64) & 15) === 5;
        let l = S[i] + (j + (f >> 3) & 1 ? .35 : -.2) + (on ? 1.9 : 0) + WV[z * 10 | 0];
        // bordi dei pannelli: chiari dove prendono luce, scuri nella fuga
        const wd = WD[i]; if (v < wd) l += 1.5; else if (v > 1 - wd) l -= 1.4; if (E[i] < .8) l -= 1.2;
        d[i] = (on ? B : A)[l < 0 ? 0 : l > 7 ? 7 : l | 0];
      } }
      TN.x.putImageData(TN.im, 0, 0);
    }
    c.imageSmoothingEnabled = false; c.drawImage(TN.c, 0, 0, w * q, h * q); c.imageSmoothingEnabled = true;
  }
  // quanto è aperto il tunnel in questo istante: 0 niente, Infinity tutto lo schermo
  function tunnelR(t) {
    const far = Math.hypot(Math.max(G.x, W - G.x), Math.max(G.y, H - G.y)) * 1.12, left = G.over ? 0 : G.tunnel - t;
    if (left > 0) { if (!TN.t0) TN.t0 = t; TN.end = 0; const a = Math.min(1, (t - TN.t0) / 620), b = Math.min(1, left / 950), k = Math.min(1 - (1 - a) ** 3, b * b * (3 - 2 * b)); TN.k = k; return k >= 1 ? Infinity : Math.max(26 * CS, far * k); }
    if (TN.t0) { if (!TN.end) { TN.end = t; TN.k0 = TN.k; } const u = (t - TN.end) / 320; if (u >= 1) { TN.t0 = TN.end = TN.k = 0; return 0; } TN.k = TN.k0 * (1 - u) ** 2; return Math.max(26 * CS * (1 - u), far * TN.k); }
    return 0;
  }
  function drawField(t) {
    const r = tunnelR(t); if (r !== Infinity) drawPlain(t); if (r > 0) drawTunnel(t, r);
  }
  function drawPlain(t) {
    const pal = P();
    c.drawImage(bg, 0, 0, W, H);
    // griglia in prospettiva che scorre: il "pavimento" del campo
    const hor = H * .62, sc = G.scroll;
    c.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const u = ((i + (sc * .004) % 1) / 14), y = hor + (H - hor) * u * u;
      c.strokeStyle = pal.grid + (.05 + u * .22) + ")"; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    }
    for (let i = -12; i <= 12; i++) {
      const x0 = W / 2 + i * W * .09 - ((sc * .3) % (W * .09));
      c.strokeStyle = pal.grid + ".12)"; c.beginPath(); c.moveTo(W / 2 + (x0 - W / 2) * .12, hor); c.lineTo(x0 + (x0 - W / 2) * 1.4, H); c.stroke();
    }
    const hg = c.createLinearGradient(0, hor - 30, 0, hor + 30); hg.addColorStop(0, pal.grid + "0)"); hg.addColorStop(.5, pal.grid + ".22)"); hg.addColorStop(1, pal.grid + "0)");
    c.fillStyle = hg; c.fillRect(0, hor - 30, W, 60);
    // funzione d'onda di fondo, che oscilla piano
    c.lineWidth = 1.5;
    for (let k = 0; k < (LITE ? 0 : 2); k++) {
      c.strokeStyle = pal.grid + (k ? .10 : .16) + ")"; c.beginPath();
      for (let x = 0; x <= W; x += 6) { const y = H * (.42 + k * .1) + Math.sin(x * .012 + t * .0012 * (k ? -1 : 1) + sc * .002) * 26 * Math.exp(-((x - W * .55) ** 2) / (W * W * .12)); x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    // nuvola di probabilità: punti che sfarfallano, in parallasse
    const [r, g, b] = pal.dot;
    for (const d of G.dots) {
      const x = (((d.x * W - sc * d.z * .35) % W) + W) % W, y = d.y * H, a = (.12 + .25 * d.z) * (.55 + .45 * Math.sin(t * .003 + d.ph));
      c.fillStyle = `rgba(${r},${g},${b},${a})`; c.beginPath(); c.arc(x, y, .6 + d.z * 1.3, 0, 6.283); c.fill();
    }
  }

  function frame(t) {
    if (box.hidden) return;
    raf = requestAnimationFrame(frame);
    // al massimo 60 fotogrammi al secondo (30 col risparmio energetico, meno a partita ferma): sugli schermi a 120 Hz si dimezza il lavoro
    // dopo l'urto la caduta resta fluida; quando Mimì è a terra e lo scoppio è finito l'immagine è ferma e non si ridisegna quasi più
    const still = G.over && !G.boom.length && G.y >= H - 4.5 && t - G.deadT > 300;
    if (G.last && t - G.last < (still ? 700 : LITE && !G.started ? 62 : LITE || !G.started ? 31 : 13)) return;
    if (G.started && !G.over && !LITE && G.last) { const d = t - G.last; slow += ((d > 22 && d < 200 ? 1 : 0) - slow) * .02; if (slow > .6 && D > 1) { K *= .75; slow = 0; size(); } }
    // rotazione dello schermo: il telefono cambia le misure dopo l'evento resize, quindi si controllano a ogni fotogramma
    if (box.clientWidth !== W || box.clientHeight !== H) { const oh = H; size(); if (oh && G) { G.y *= H / oh; G.x = Math.max(96, W * .28); } }
    const dt = Math.min(34, t - (G.last || t)); G.last = t;
    c.setTransform(D, 0, 0, D, 0, 0); c.imageSmoothingQuality = LITE ? "low" : "high";
    paintBg();
    const v = speed();
    if (G.started && !G.over) G.scroll += v * dt;
    drawField(t);
    if (G.started && !G.over) {
      const k = Math.sqrt(H / 700);
      // passi fissi da 4 ms: la traiettoria non dipende da quanti fotogrammi riesce a disegnare il dispositivo
      for (let left = dt; left > 0; left -= 4) {
        const h = Math.min(4, left);
        if (G.boost != null) { G.vy += (G.boost - G.vy) * Math.min(1, h / 38); if (t - G.flapT > 110) G.boost = null; }
        else G.vy = Math.min(.62 * k, G.vy + .00145 * k * h);   // gravità, con una velocità massima di caduta
        G.y += G.vy * h;
      }
      if (G.y < 50) { G.y = 50; G.vy = Math.max(0, G.vy); }
      if (G.scroll >= G.nextWall) { addWall(t); G.nextWall = G.scroll + Math.max(270, Math.min(440, W * .42)); }   // a distanza, non a tempo
      for (const w of G.walls) w.x -= v * dt;
      G.walls = G.walls.filter(w => w.x + w.w > -30);
      if (G.score >= 2 && t > G.nextAlien) {
        G.aliens.push({ x: W + 60, y0: 100 + Math.random() * (H - 220), ph: Math.random() * 6, i: Math.floor(Math.random() * (window.MX_ALIEN_N || 15)), amp: 30 + Math.random() * 40 });
        G.nextAlien = t + Math.max(2600, 7000 - G.score * 150) + Math.random() * 2500;
      }
      for (const a of G.aliens) { a.x -= v * 1.3 * dt; a.y = a.y0 + Math.sin(t * .002 + a.ph) * a.amp; }
      G.aliens = G.aliens.filter(a => a.x > -80);
      if (t > G.nextPsi) {
        // la ψ nasce a metà strada fra l'ultima barriera e la prossima, all'altezza del varco: mai dentro una barriera
        const w = G.walls[G.walls.length - 1], sp = Math.max(270, Math.min(440, W * .42));
        G.psi.push(w ? { x: w.x + (w.w + sp) / 2, y: (w.top + w.bot) / 2, ph: Math.random() * 6 } : { x: W + 30, y: H / 2, ph: Math.random() * 6 });
        G.nextPsi = t + 9000 + Math.random() * 7000;
      }
      for (const p of G.psi) p.x -= v * dt;
      G.psi = G.psi.filter(p => p.x > -40 && !p.got);
      const cx = G.x + 2 * CS, cy = G.y - 24 * CS, r = 13 * CS * (kab("sottile") ? .86 : 1);
      let inWall = false;
      for (const w of G.walls) {
        const overlapX = cx + r > w.x && cx - r < w.x + w.w, hitY = cy - r < w.top || cy + r > w.bot;
        if (overlapX && hitY) { inWall = true; if (!(G.tunnel > t)) return die(t, "muro"); w.tun = true; }
        if (!w.done && w.x + w.w < cx - r) { w.done = true; G.score += w.tun ? 2 : 1; hud(); }
      }
      for (const a of G.aliens) if (!a.w && Math.hypot(a.x - cx, a.y - cy) < r + 18) {
        if (kab("mondi") && !G.mw) { G.mw = 1; a.w = 1; SFX("mimi-tunnel"); G.boom.push({ x: cx, y: cy, t, c: "#7fd8ff", n: "in un altro mondo" }); continue; }
        return die(t, "alieno");
      }
      for (const p of G.muu) { p.x -= v * dt; if (!p.got && Math.hypot(p.x - cx, p.y - cy) < r + 15) { p.got = 1; G.mu += 2; SFX("nightmare-raccolto", .6); G.boom.push({ x: p.x, y: p.y, t, c: "#ffd35c", n: "+2 μ" }); } }
      G.muu = G.muu.filter(p => !p.got && p.x > -30);
      for (const p of G.psi) if (Math.hypot(p.x - cx, p.y - cy) < r + 20) { p.got = true; SFX("mimi-tunnel"); G.tunnel = Math.max(G.tunnel, t) + 6500; G.boom.push({ x: p.x, y: p.y, t, c: "#b18cff", n: "effetto tunnel" }); }
      if (G.y > H - 6) return die(t, "terra");
      G.fogK += ((inWall ? 1 : 0) - G.fogK) * Math.min(1, dt / 90);
      // scia luminosa di Mimì
      G.trail.push([cx, cy, t]); while (G.trail.length && t - G.trail[0][2] > 380) G.trail.shift();
    } else if (!G.started) { G.y = H * .45 + Math.sin(t * .004) * 10; }
    else if (G.over) { G.vy += .0016 * dt; G.y = Math.min(H - 4, G.y + G.vy * dt); }
    c.globalAlpha = 1; for (const w of G.walls) drawWall(w, t, 1 - .45 * (TN.k || 0));   // nel tunnel le barriere diventano quasi trasparenti: si possono attraversare
    for (const p of G.psi) drawPsi(p, t);
    if (KX) for (const p of G.muu) KX.coin(c, p.x, p.y + Math.sin(t * .003 + p.ph) * 3, 12, t + p.ph);
    for (const a of G.aliens) { c.globalAlpha = a.w ? .35 : 1; drawAlien(a, t); c.globalAlpha = 1; }
    drawTrail(t);
    drawMimi(t);
    G.boom = G.boom.filter(e => {
      const u = (t - e.t) / 900; if (u >= 1) return false;
      c.save(); c.globalAlpha = 1 - u;
      const rg = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, 20 + u * 50); rg.addColorStop(0, e.c); rg.addColorStop(1, "rgba(0,0,0,0)");
      c.globalAlpha = (1 - u) * .45; c.fillStyle = rg; c.beginPath(); c.arc(e.x, e.y, 20 + u * 50, 0, 6.283); c.fill();
      c.globalAlpha = 1 - u; c.strokeStyle = e.c; c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y, 10 + u * 46, 0, 6.283); c.stroke();
      if (e.n) { c.fillStyle = P().text; c.font = "italic 17px 'Latin Modern',serif"; c.textAlign = "center"; c.fillText(e.n, e.x, e.y - 30 - u * 26); }
      c.restore(); return true;
    });
    // barra del tunnel: si tocca il DOM solo quando cambia davvero
    const left = Math.max(0, G.tunnel - t), on = left > 0 && !G.over, wd = on ? Math.round(Math.min(100, left / 65)) : 0;
    if (on !== TUN.on) { TUN.el.classList.toggle("on", on); TUN.on = on; }
    if (wd !== TUN.w) { TUN.bar.style.width = wd + "%"; TUN.w = wd; }
  }

  // barriera di potenziale: campo di energia traslucido con onde stazionarie e bordi luminosi
  function drawWall(w, t, op = 1) {
    const pal = P(), [r, g, b] = pal.wall, [pr, pg, pb] = pal.plasma;
    for (const [y0, y1, cap, dir] of [[-20, w.top, w.top, -1], [w.bot, H + 20, w.bot, 1]]) {
      if (y1 <= y0) continue;
      c.save();
      const body = c.createLinearGradient(w.x, 0, w.x + w.w, 0);
      body.addColorStop(0, `rgba(${r},${g},${b},${dark() ? .55 : .42})`); body.addColorStop(.5, `rgba(${r},${g},${b},${dark() ? .25 : .18})`); body.addColorStop(1, `rgba(${r},${g},${b},${dark() ? .55 : .42})`);
      c.globalAlpha = op; c.fillStyle = body; c.beginPath(); c.roundRect(w.x, y0, w.w, y1 - y0, 6); c.fill();
      c.beginPath(); c.rect(w.x, y0, w.w, y1 - y0); c.clip();
      // onde stazionarie dentro la barriera (la funzione d'onda che decade)
      c.lineWidth = 1.2;
      for (let k = 0; k < 4; k++) {
        c.strokeStyle = `rgba(${r},${g},${b},${dark() ? .55 - k * .1 : .45 - k * .08})`; c.beginPath();
        for (let y = y0; y <= y1; y += 4) { const dd = Math.abs(y - cap), amp = (w.w * .32) * Math.exp(-dd / 120) * (1 - k * .18), x = w.x + w.w / 2 + Math.sin(y * .05 + t * .004 + k * 1.6 + w.ph) * amp; y === y0 ? c.moveTo(x, y) : c.lineTo(x, y); }
        c.stroke();
      }
      c.restore();
      // bordi verticali luminosi
      c.strokeStyle = pal.edge; c.globalAlpha = dark() ? .7 : .55; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(w.x, y0); c.lineTo(w.x, y1); c.moveTo(w.x + w.w, y0); c.lineTo(w.x + w.w, y1); c.stroke(); c.globalAlpha = 1;
      // soglia del potenziale verso il varco: plasma arancione che pulsa
      const pulse = .75 + .25 * Math.sin(t * .006 + w.ph);
      const gl = c.createLinearGradient(0, cap - 22 * dir, 0, cap + 22 * -dir);
      const yA = cap, glow = c.createLinearGradient(0, yA, 0, yA - dir * 26);
      glow.addColorStop(0, `rgba(${pr},${pg},${pb},${.55 * pulse})`); glow.addColorStop(1, `rgba(${pr},${pg},${pb},0)`);
      c.fillStyle = glow; c.fillRect(w.x - 8, Math.min(yA, yA - dir * 26), w.w + 16, 26);
      c.fillStyle = `rgba(${pr},${pg},${pb},${.95})`; c.beginPath(); c.roundRect(w.x - 5, yA - 2.5, w.w + 10, 5, 2.5); c.fill();
      c.fillStyle = "rgba(255,248,230,.9)"; c.fillRect(w.x - 2, yA - .7, w.w + 4, 1.4);
      void gl;
    }
    // etichetta V₀ in una pastiglia di vetro
    const lab = (x, y) => {
      c.font = "italic 15px 'Latin Modern',serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = dark() ? "rgba(20,14,36,.7)" : "rgba(255,253,250,.8)"; c.beginPath(); c.roundRect(x - 16, y - 11, 32, 22, 11); c.fill();
      c.strokeStyle = P().edge; c.globalAlpha = .5; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
      c.fillStyle = P().text; c.fillText("V₀", x, y + 1); c.textBaseline = "alphabetic";
    };
    if (w.top > 80) lab(w.x + w.w / 2, w.top - 40);
    if (H - w.bot > 80) lab(w.x + w.w / 2, w.bot + 40);
  }
  // ψ: una particella con i suoi orbitali che ruotano
  function drawPsi(p, t) {
    const y = p.y + Math.sin(t * .003 + p.ph) * 8, R = 16;
    const halo = c.createRadialGradient(p.x, y, 0, p.x, y, R * 3.2);
    halo.addColorStop(0, "rgba(255,240,190,.95)"); halo.addColorStop(.3, "rgba(255,154,92,.5)"); halo.addColorStop(1, "rgba(122,79,208,0)");
    c.fillStyle = halo; c.beginPath(); c.arc(p.x, y, R * 3.2, 0, 6.283); c.fill();
    c.lineWidth = 1.3;
    for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(177,140,255,${.75 - k * .15})`; c.beginPath(); c.ellipse(p.x, y, R * 1.9, R * .62, t * .0015 + k * 1.047, 0, 6.283); c.stroke();
      const a = t * .004 * (k % 2 ? -1 : 1) + k * 2, ang = t * .0015 + k * 1.047, ex = Math.cos(a) * R * 1.9, ey = Math.sin(a) * R * .62;
      c.fillStyle = "#ffe6c4"; c.beginPath(); c.arc(p.x + ex * Math.cos(ang) - ey * Math.sin(ang), y + ex * Math.sin(ang) + ey * Math.cos(ang), 2.2, 0, 6.283); c.fill(); }
    const core = c.createRadialGradient(p.x - 4, y - 4, 1, p.x, y, R);
    core.addColorStop(0, "#fffaf0"); core.addColorStop(1, "#f3e6ff");
    c.fillStyle = core; c.beginPath(); c.arc(p.x, y, R, 0, 6.283); c.fill();
    c.strokeStyle = "#7a4fd0"; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = "#6a3fd0"; c.font = "italic 22px 'Latin Modern',serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("ψ", p.x, y + 1); c.textBaseline = "alphabetic";
  }
  // alieni di Nightmare, con il loro nome come nel gioco
  function drawAlien(a, t) {
    if (!window.MX_ALIEN) return;
    const sc = W < 700 ? 1.2 : 1.45;
    const ag = c.createRadialGradient(a.x, a.y, 0, a.x, a.y, 40 * sc); ag.addColorStop(0, dark() ? "rgba(255,60,90,.22)" : "rgba(200,36,60,.12)"); ag.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = ag; c.beginPath(); c.arc(a.x, a.y, 40 * sc, 0, 6.283); c.fill();
    const info = window.MX_ALIEN(c, a.x, a.y, a.i, t, G.x, sc);
    const name = info && info.name;
    if (name) {
      c.font = "italic 14px 'Latin Modern',serif"; c.textAlign = "center";
      const w = c.measureText(name).width + 14;
      c.fillStyle = dark() ? "rgba(20,14,36,.55)" : "rgba(255,253,250,.7)"; c.beginPath(); c.roundRect(a.x - w / 2, a.y + 22 * sc, w, 18, 9); c.fill();
      c.fillStyle = P().label; c.fillText(name, a.x, a.y + 22 * sc + 13);
    }
  }
  function drawTrail(t) {
    if (LITE || G.trail.length < 2 || G.over) return; const tc = kv("scia");
    for (let i = 1; i < G.trail.length; i++) {
      const [x0, y0] = G.trail[i - 1], [x1, y1, tt] = G.trail[i], u = 1 - (t - tt) / 380;
      c.strokeStyle = tc ? rgba(tc.c[i % tc.c.length], u * .8) : G.tunnel > t ? `rgba(255,214,140,${u * .35})` : `rgba(177,140,255,${u * .2})`; c.lineWidth = (tc ? 9 : 6) * u * CS / 1.4; c.lineCap = "round";
      c.beginPath(); c.moveTo(x0 - (t - G.trail[i - 1][2]) * speed(), y0); c.lineTo(x1 - (t - tt) * speed(), y1); c.stroke();
    }
  }
  function drawMimi(t) {
    if (!window.MX_COW) return;
    // posa e inclinazione seguono la velocità con morbidezza (niente scatti a ogni tocco)
    const dtp = Math.min(34, t - (G.lastPose || t)); G.lastPose = t;
    const wantTilt = Math.max(-.42, Math.min(.55, G.vy * 1.25)), wantAir = Math.max(-.8, Math.min(.6, G.vy * 2.2));
    G.tilt += (wantTilt - G.tilt) * Math.min(1, dtp / 110); G.air += (wantAir - G.air) * Math.min(1, dtp / 90);
    const s = POSE; s.p = t * .012; s.air = Math.abs(G.air) < .05 ? (G.air < 0 ? -.05 : .05) : G.air; s.tilt = G.tilt;
    s.moo = Math.max(0, 1 - (t - G.flapT) / 260) * .8;
    const k = G.fogK || 0, dead = G.over;
    c.save(); c.translate(G.x, G.y); c.scale(CS, CS);
    if (G.tunnel > t && !dead) {
      const a = .35 + .15 * Math.sin(t * .01);
      const g = c.createRadialGradient(2, -24, 4, 2, -24, 38); g.addColorStop(0, `rgba(255,236,170,${a})`); g.addColorStop(.6, `rgba(177,140,255,${a * .5})`); g.addColorStop(1, "rgba(122,79,208,0)");
      c.fillStyle = g; c.beginPath(); c.arc(2, -24, 38, 0, 6.283); c.fill();
      c.strokeStyle = `rgba(177,140,255,${a})`; c.lineWidth = 1; c.beginPath(); c.ellipse(2, -24, 32, 11, t * .003, 0, 6.283); c.stroke();
    } else if (dark() && !dead) {   // nel campo scuro un alone leggero, così Mimì si stacca dal fondo
      const g = c.createRadialGradient(2, -24, 4, 2, -24, 34); g.addColorStop(0, "rgba(255,250,240,.16)"); g.addColorStop(1, "rgba(255,250,240,0)");
      c.fillStyle = g; c.beginPath(); c.arc(2, -24, 34, 0, 6.283); c.fill();
    }
    c.globalAlpha = Math.max(0, 1 - k * 1.1);
    if (c.globalAlpha > .02) window.MX_COW.draw(c, t, s, dead, KX && KX.fit("flappy"));
    c.globalAlpha = 1;
    if (k > .02) window.MX_COW.fog(c, t, 0, 0, k, 1, false);
    c.restore();
  }
  // classifica unica (la stessa di MILKeX, MILKeX Mobile e MILKeX Games): la gestisce milk-game.js (MX_SCORE_UI)
  window.MX_DRAW_TOP_Q = (el, j) => {
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    el.innerHTML = j.top.length ? j.top.map(x => `<li class="${String(x.login).toLowerCase() === String(j.me).toLowerCase() ? "me" : ""}"><span>${esc(x.login)}${x.milkex ? ' <i class="mxu" title="utente di MILKeX">μ</i>' : ""}</span><b>${x.score}</b></li>`).join("") : "<li>sei il primo!</li>";
  };
  function leaderboard(score) {
    const el = over.querySelector("#flTop"); if (!el) return;
    el.dataset.style = "q";
    if (window.MX_SCORE_UI) window.MX_SCORE_UI(el, "mimi", score);
    else el.outerHTML = '<p class="nolb">Classifica non disponibile.</p>';
  }
  // la prima volta nella partita: una domanda vero/falso (milk-game.js) per ripartire da dove si era
  function die(t, why) {
    if (G.revived || !window.MX_QUIZ) return finish(t, why);
    G.over = true; G.revived = true; G.vy = -.25; G.deadT = t;
    G.boom.push({ x: G.x, y: G.y - 24 * CS, t, c: "#ff9a5c" });
    MUSIC(false); SFX("sbagliato");   // silenzio mentre si risponde; ogni urto di Mimì (barriera, alieno, terra) fa lo stesso colpo
    setTimeout(() => {
      if (!G || !G.over) return;
      const host = document.createElement("div"); over.replaceChildren(host);
      window.MX_QUIZ(host, ok => {
        if (ok === "restart" || !ok) { over.innerHTML = ""; return finish(performance.now(), why, true); }   // schermata di fine (bocciato o record)
        over.innerHTML = "";
        const now = performance.now();
        // si riparte a metà altezza, ferma (G.started falso) durante il conto alla rovescia, poi con un attimo di tunnel per non sbattere subito
        G.over = false; G.started = false; G.cd = true; G.y = H * .45; G.vy = 0; G.boost = null; G.fogK = 0; G.last = 0; G.trail = [];
        G.aliens = G.aliens.filter(a => a.x > G.x + 260);
        hud();
        window.MX_COUNTDOWN(box, () => {
          if (!G || box.hidden) return;
          G.cd = false; G.tunnel = Math.max(G.tunnel, performance.now() + 2200); flap();
        });
      });
    }, 650);
  }
  function finish(t, why, again) {
    G.over = true; G.vy = -.25; G.deadT = t;
    if (!again) { G.boom.push({ x: G.x, y: G.y - 24 * CS, t, c: "#ff9a5c" }); SFX("sbagliato"); }   // l'urto, poi il suono della fine
    const won = KX ? KX.earn("flappy", G.score * 2 + G.mu) : 0, best = rec(), isRec = G.score > best;
    if (isRec) { try { localStorage.setItem("milkex.flappy", G.score); } catch { } }
    hud(); MUSIC(false); setTimeout(() => SFX("mimi-fine"), again ? 0 : 450); if (isRec) setTimeout(() => SFX("record"), again ? 700 : 1150);   // a ogni sconfitta il suono della fine, e col record anche la fanfara
    const msg = { muro: "Mimì ha urtato una barriera di potenziale.", alieno: "Un concetto che fa paura ha catturato Mimì.", terra: "La funzione d'onda di Mimì è collassata." }[why];
    setTimeout(() => {
      if (!G || !G.over) return;
      over.innerHTML = `<div><div class="kick">${isRec ? "nuovo record" : "misura effettuata"}</div><h2>${isRec ? "Record!" : "<em>Decoerenza</em>"}</h2>
        <div class="sub">${msg}</div><div class="big">${G.score}</div><p>record personale ${Math.max(best, G.score)}</p>
        <ol class="top" id="flTop"><li>classifica in arrivo…</li></ol>
        <button id="flAgain">Gioca ancora</button></div>`;
      if (KX) over.querySelector("#flAgain").before(KX.row("flappy", won));
      over.querySelector("#flAgain").onclick = e => { e.stopPropagation(); SFX("clic"); startScreen(true); };
      leaderboard(Math.max(best, G.score));   // sempre il record: il Worker tiene solo il migliore
    }, 700);
  }
  function startScreen(quick) {
    newGame();
    over.innerHTML = quick ? "" : `<div><div class="kick">MILKeX · minigioco</div><h2>Quantum <em>Mimì</em></h2><div class="sub">attraverso le barriere di potenziale</div>
      <p>Tocca lo schermo (o premi Spazio) e Mimì sale. Passa nei varchi delle barriere ed evita gli alieni dei concetti che fanno paura.</p>
      <div class="leg"><i>ψ</i><span>Prendila: per qualche secondo Mimì attraversa le barriere per effetto tunnel, e ogni barriera attraversata vale doppio.</span></div>
      <button id="flGo">Inizia</button></div>`;
    if (!quick) {
      if (KX) over.querySelector("#flGo").after(KX.row("flappy", 0));
      over.querySelector("#flGo").onclick = e => { e.stopPropagation(); over.innerHTML = ""; flap(); };   // flap: salto e musica
      over.querySelector("#flGo").before(window.MX_ECO.row());
    }
  }
  const isPanel = e => e.target.closest(".flover>div, .mxhome");
  box.addEventListener("pointerdown", e => { if (isPanel(e)) return; e.preventDefault(); if (G && G.over) { if (performance.now() - G.deadT > 900 && !over.innerHTML) startScreen(true); return; } flap(); });
  box.querySelector(".mxhome").onclick = e => { e.stopPropagation(); close(); };
  addEventListener("keydown", e => {
    if (box.hidden) return;
    if (e.key === "Escape") return close();
    if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); if (!G.over) flap(); else if (over.querySelector("#flAgain")) startScreen(true); }
  });
  const withVeil = fn => (window.MX_VEIL && !RC.contains("noanim") ? window.MX_VEIL(fn) : fn());
  function close() {
    if (box.hidden) return;
    withVeil(() => {
      cancelAnimationFrame(raf); box.hidden = true; box.classList.remove("mini"); MUSIC(false);
      document.documentElement.classList.remove("mxplaying", "mxmini", "mxflappy"); document.documentElement.style.overflow = "";
    });
  }
  window.MX_FLAPPY_CLOSE = close;
  window.MX_FLAPPY_OPEN = (mini) => withVeil(() => {
    box.classList.toggle("mini", !!mini); document.documentElement.classList.add("mxplaying", "mxflappy"); document.documentElement.classList.toggle("mxmini", !!mini);
    if (!mini) document.documentElement.style.overflow = "hidden";
    box.querySelector(".mxhome span").textContent = mini ? "Esci" : "Home";
    box.hidden = false; size(); startScreen(false); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  });
})();
