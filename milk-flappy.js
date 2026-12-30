/* MILKeX — Quantum Mimì: la mucca Mimì vola in un campo quantistico tra barriere di potenziale.
   Un tocco (o Spazio / ↑) e Mimì sale; tra una barriera e l'altra arrivano gli alieni di Nightmare before the exam.
   Ogni tanto compare una ψ: presa, per qualche secondo Mimì passa attraverso le barriere per effetto tunnel
   (diventa un pacchetto d'onda e i blocchi si aprono al suo passaggio).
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
  box.innerHTML = '<canvas></canvas><div class="flhud"><span><button class="mxhome" type="button" title="Esci dal gioco (Esc)" aria-label="Esci dal gioco">' + (window.MX_HOME_ICON || "⌂") + '<span>Home</span></button></span>' +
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
  const PSRC = new URL("lab/psi.webp", document.currentScript.src).href;
  const KX = window.MX_CHEST, kab = id => !!KX && KX.ab("flappy", id), kv = s => KX ? KX.val("flappy", s) : null, rgba = (h, o) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))},${o})`;
  let DK = null; const seeDark = () => { DK = !!kv("cielo") || document.documentElement.dataset.theme === "dark"; }, dark = () => { if (DK === null) seeDark(); return DK; };   // si rilegge una volta per fotogramma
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
    if (M) { M.via(); M = null; }
    if (!G.started) { G.started = true; over.innerHTML = ""; if (!G.z) { G.z = 1; if (kab("zero")) G.tunnel = performance.now() + 4000; } }
    // la spinta non è istantanea: la velocità raggiunge il valore voluto in pochi centesimi di secondo
    G.boost = -.38 * Math.sqrt(H / 700); G.flapT = performance.now();   // salto più contenuto
    MUSIC(true);   // il salto non fa più suono
  }
  function addWall(t) {
    const gh = gapH(), m = 80, top = m + Math.random() * Math.max(10, H - 2 * m - gh);
    G.walls.push({ x: W + 40, w: wallW(), v: Math.random() < .5 ? 1 : 0, top, bot: top + gh, done: false, ph: Math.random() * 6 });
    if (Math.random() < .45) { const w = G.walls[G.walls.length - 1]; G.muu.push({ x: w.x + w.w / 2, y: top + gh * (.3 + Math.random() * .4), ph: Math.random() * 900 }); }   // un muuone nel varco
  }

  // ---------- sfondo: campo quantistico ----------
  function paintBg() { const old = bgKey; paintBg0(); if (bgKey === old) return; const pal = P(), hor = H * .62, g = bgc.createLinearGradient(0, hor - 30, 0, hor + 30); g.addColorStop(0, pal.grid + "0)"); g.addColorStop(.5, pal.grid + ".22)"); g.addColorStop(1, pal.grid + "0)"); bgc.fillStyle = g; bgc.fillRect(0, hor - 30, W, 60); }   // il bagliore dell'orizzonte è fermo: sta nello sfondo già pronto
  function paintBg0() {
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
  /* ---------- barriere in pixel 3D ed effetto tunnel ----------
     Ogni barriera è una pila di blocchi con spessore vero: il punto di fuga è al centro dello schermo, quindi scorrendo se ne vede prima un fianco e poi l'altro.
     La faccia davanti è quella che conta per gli urti. I blocchi si disegnano una volta sola, a pochi pixel grandi, in cinque gradi di diradamento;
     poi ogni barriera si compone di strisce già pronte e si ricompone solo quando il fianco cambia di un pixel: così costa pochissimo.
     Con la ψ il campo resta dov'è: Mimì diventa un pacchetto d'onda (un'elica: parte reale in verticale, parte immaginaria in profondità), i blocchi si diradano quando li raggiunge il fronte d'onda,
     e dove lei passa si apre un varco che si richiude dietro. L'onda si smorza dentro la barriera ed esce più piccola, come nei libri. */
  const TN = { t0: 0, end: 0, k: 0 }, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), u32 = s => (0xff000000 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0;
  const RAMP = { dark: [["#0c0620", "#1b0f40", "#2c1864", "#40248a", "#5a35b4", "#7a52dc", "#a182ff", "#cdb8ff", "#f3ecff"], ["#260c14", "#4a1a1c", "#7a2c1e", "#b04822", "#e0703a", "#ff9a5c", "#ffc07c", "#ffe2b4", "#fffaf0"]],
    light: [["#33206e", "#452c92", "#5a3db2", "#7352cc", "#8f70e0", "#ab92ee", "#c8b6f8", "#e4dafd", "#ffffff"], ["#6a2a14", "#8e3a1a", "#b64e22", "#d9622a", "#ee8248", "#f9a26a", "#ffc49a", "#ffe2cc", "#ffffff"]] };
  const RU = { dark: RAMP.dark.map(r => Uint32Array.from(r, u32)), light: RAMP.light.map(r => Uint32Array.from(r, u32)) };
  const pq = () => (W < 700 || H < 560 ? 2 : 3) + (LITE ? 1 : 0), wallW = () => Math.max(54, Math.min(76, W * .065));   // pixel grandi quanto quelli di Mimì, o quasi
  // la scritta sulle targhette, punto per punto
  const V0 = ["#...#.....", "#...#.....", "#...#.....", "#...#..##.", ".#.#..#..#", ".#.#..#..#", "..#...#..#", ".......##."];
  // quanto è diradata una barriera: 0 solida, 1 attraversabile. L'onda parte da Mimì; nell'ultimo secondo i blocchi lampeggiano e si ricompongono
  function ghostOf(w, t) {
    if (!TN.t0) return 0; if (TN.end) return TN.k0 * Math.max(0, 1 - (t - TN.end) / 200); const d = Math.abs(w.x + w.w / 2 - G.x), a = Math.max(0, Math.min(1, (t - TN.t0 - d / 1.3) / 260)), left = G.tunnel - t; return a * (left > 1100 ? 1 : .42 + .58 * (Math.cos((1100 - left) * .0228) * .5 + .5));
  }
  function tunnelTick(t) { const on = G.tunnel > t && !G.over; if (on) { if (!TN.t0 || TN.end) { TN.t0 = t; TN.end = 0; } TN.k = Math.min(1, (t - TN.t0) / 300); TN.k0 = .42; } else if (TN.t0) { if (!TN.end) TN.end = t; TN.k = Math.max(0, 1 - (t - TN.end) / 260); if (!TN.k) TN.t0 = TN.end = 0; } }
  const LIP = 6, LH = 18, DP = 24;   // il collare arancione all'imbocco (quanto sporge, quanto è alto) e i pixel di profondità dei fianchi
  /* pezzi pronti: AT[grado][nome]. f: davanti (alto/basso, due varianti), s: fianco (alto/basso, sinistra/destra), i: imbocco (alto/basso).
     La riga 0 di davanti e fianchi è quella dell'imbocco: le barriere in alto la leggono capovolta nella geometria, non nella luce */
  let AT = [], ATK = "", ATQ = [];
  function piece(lev, kind, top, o) {
    const q = pq(), ww = wallW(), [A, B] = RU[dark() ? "dark" : "light"], g = lev / 4, cell = ww / 3, wq = Math.round(ww / q), lq = Math.round(LIP / q), lh = Math.round(LH / q), hq = Math.ceil(H / q) + 2, n = kind === "s" ? DP : wq + lq * 2, m = kind === "i" ? DP : hq, cv = document.createElement("canvas"); cv.width = n; cv.height = m; const x2 = cv.getContext("2d"), im = x2.createImageData(n, m), d = new Uint32Array(im.data.buffer);
    for (let y = 0; y < m; y++) { const near = kind === "i" ? 0 : top ? m - 1 - y : y, vv = (near + .5) * q, lip = kind === "i" || near < lh; for (let x = 0; x < n; x++) {
      if (kind === "f" && !lip && (x < lq || x >= n - lq)) continue; const th = B4[(y & 3) << 2 | x & 3], dep = kind === "s" ? (x + .5) / DP : kind === "i" ? (y + .5) / DP : 0; let ramp = A, L, edge = false;
      if (lip) { ramp = B; if (kind === "f") { const up = top ? lh - 1 - near : near; if (!up || !x) { L = 7.4; edge = true; } else if (up === lh - 1 || x === n - 1) { L = 1.6; edge = true; } else L = Math.abs(up - (lh - 1) / 2) < 1 ? 7 : 4.6; } else L = kind === "i" ? (top ? 1.5 : 5.6) - dep : (o ? 3 : 1.6) - dep * .8; }
      else {
        // blocchi sfalsati, con lo spigolo in luce in alto a sinistra e in ombra in basso a destra
        const u = kind === "s" ? dep * ww * .8 : (x - lq + .5) * q, row = Math.floor(vv / cell), uu = u + (row & 1 ? cell / 2 : 0) + cell * 4, col = Math.floor(uu / cell), fu = uu - col * cell, fv = top ? cell - (vv - row * cell) : vv - row * cell, hs = Math.imul(col * 7 + row * 13 + (kind === "f" ? o * 91 : 40) + (top ? 17 : 0), 2654435761) >>> 24;
        L = (kind === "f" ? 3.7 : o ? 2.6 : 1.3) + hs % 5 * .16; if (hs > 226) { ramp = B; L += .8; } if (fu < q || fv < q) { L += 1.7; edge = true; } else if (fu > cell - q || fv > cell - q) { L -= 1.9; edge = true; } else if (kind === "f" && fu > q * 2 && fu < q * 3.2 && fv > q * 2 && fv < cell * .5) L += .9;
        if (vv < 60) { L += (1 - vv / 60) * 1.1; if (th < .5 * (1 - vv / 46)) ramp = B; } L -= dep * .9;
      }
      if (g && th < g * (edge ? .5 : .86)) continue; L += g * 1.2 + th - .5; d[y * n + x] = ramp[L < 0 ? 0 : L > 8 ? 8 : L | 0];
    } }
    if (kind === "f" && lev < 2) { const k = Math.max(1, Math.round(3 / q)), tw = 14 * k, hh = 12 * k, ox = n - tw >> 1, oy = top ? m - Math.round(58 / q) - (hh >> 1) : Math.round(58 / q) - (hh >> 1); for (let y = 0; y < hh; y++) for (let x = 0; x < tw; x++) { const i = x / k | 0, j = y / k | 0; if (oy + y >= 0 && oy + y < m) d[(oy + y) * n + ox + x] = i === 0 || j === 0 ? A[7] : i === 13 || j === 11 ? A[0] : (V0[j - 2] || "")[i - 2] === "#" ? B[8] : A[1]; } }
    x2.putImageData(im, 0, 0); return cv;
  }
  function atlas() { const k = [pq(), H, wallW(), dark()].join(); if (k === ATK) return; ATK = k; AT = [{}, {}, {}, {}, {}]; ATQ = []; CUTS = null; for (const l of [0, 4, 2, 1, 3]) for (const [a, o] of [["f", 0], ["f", 1], ["s", 0], ["s", 1], ["i", 0]]) for (const tp of [true, false]) ATQ.push([l, a, tp, o]); if (G) for (const w of G.walls) w.key = ""; }
  const pc = (l, a, tp, o) => AT[l][a + (tp ? 1 : 0) + o] || (AT[l][a + (tp ? 1 : 0) + o] = piece(l, a, tp, o));
  // i pezzi che mancano si preparano uno per fotogramma, mentre si gioca
  function prep() { while (ATQ.length) { const [l, a, tp, o] = ATQ.shift(); if (!AT[l][a + (tp ? 1 : 0) + o]) { pc(l, a, tp, o); return; } } if (!CUTS) cuts(); }
  // il varco: dodici misure di buco e di bordo incandescente
  let CUTS = null; const cutR = () => 34 * CS / pq();
  function cuts() { if (CUTS) return CUTS; const [, B] = RU[dark() ? "dark" : "light"]; return CUTS = Array.from({ length: 12 }, (_, k) => { const r = Math.max(1, cutR() * ((k + 1) / 12)), n = Math.ceil(r * 1.5) * 2 + 2, mk = f => { const e = document.createElement("canvas"); e.width = e.height = n; const x = e.getContext("2d"), im = x.createImageData(n, n), d = new Uint32Array(im.data.buffer); for (let y = 0; y < n; y++) for (let X = 0; X < n; X++) d[y * n + X] = f(Math.hypot(X + .5 - n / 2, y + .5 - n / 2) / r, B4[(y & 3) << 2 | X & 3]); x.putImageData(im, 0, 0); return e; }; return { n, h: mk((z, th) => z < .82 + th * .14 ? 0xff000000 : 0), b: mk((z, th) => z < 1 ? B[8] : z < 1.14 ? B[6] : z < 1.5 && th > (z - 1.1) * 2.6 ? B[5] : 0) }; }); }
  const POOL = [], CC = document.createElement("canvas");
  let RB = -1;
  function drawWall(w, t) {
    const q = pq(), cx = W / 2, cy = H / 2, K3 = W < 700 ? .84 : .87, wq = Math.round(w.w / q), lq = Math.round(LIP / q), lh = Math.round(LH / q), fw = wq + lq * 2, L0 = w.x - lq * q, R0 = L0 + fw * q; let sl = L0 > cx ? Math.round((L0 - cx) * (1 - K3) / q) : 0, sr = R0 < cx ? Math.round((cx - R0) * (1 - K3) / q) : 0, n = sl + fw + sr; const m = Math.ceil(H / q); if (L0 - sl * q > W || R0 + sr * q < 0) return;
    const lev = Math.round(ghostOf(w, t) * 4), key = [sl, sr, lev, ATK].join(); if (!w.c) w.c = POOL.pop() || document.createElement("canvas");
    // una sola barriera ricomposta per fotogramma: le altre aspettano il prossimo, con la forma di prima
    if (w.key && w.key !== key && RB === t) [sl, sr, n] = w.gm;
    else if (w.key !== key) {
      RB = t; w.gm = [sl, sr, n]; w.key = key; if (w.c.width !== n || w.c.height !== m) { w.c.width = n; w.c.height = m; } const g = w.c.getContext("2d"); g.clearRect(0, 0, n, m); g.imageSmoothingEnabled = false; const side = sl || sr, my = cy / q;
      for (const tp of [true, false]) {
        const cap = Math.round((tp ? w.top : w.bot) / q), F = pc(lev, "f", tp, w.v || 0), hq = F.height; if (tp ? cap <= 0 : cap >= m) continue; const y0 = tp ? cap - hq : cap;
        if (side) { const T = pc(lev, "s", tp, sl ? 1 : 0); for (let i = 0; i < side; i++) { const e = (i + .5) / side, z = 1 - (1 - K3) * e, X = sl ? sl - 1 - i : sl + fw + i, u = Math.min(DP - 1, e * DP | 0), a = my + (y0 - my) * z, b = hq * z, hl = lh * z; g.drawImage(T, u, tp ? hq - lh : 0, 1, lh, X, tp ? a + b - hl : a, 1, hl); const Xb = sl ? X + lq : X - lq; g.drawImage(T, u, tp ? 0 : lh, 1, hq - lh, Xb, tp ? a : a + hl, 1, b - hl); } }
        const hc = Math.round(Math.abs(cap - my) * (1 - K3)); if (tp ? cap < my : cap > my) { const I = pc(lev, "i", tp, 0), mx = (cx - L0) / q + sl; for (let i = 0; i < hc; i++) { const e = (i + .5) / hc, z = 1 - (1 - K3) * e; g.drawImage(I, 0, Math.min(DP - 1, e * DP | 0), fw, 1, mx + (sl - mx) * z, tp ? cap + i : cap - 1 - i, fw * z, 1); } }
        g.drawImage(F, sl, y0);
      }
    }
    const cut = w.cut = (w.cut || []).filter(e => t - e.t < 520), X0 = Math.round((L0 - sl * q) * D) / D, strip = (src, a, b, o) => { if (b > a) c.drawImage(src, 0, a - o, n, b - a, X0, a * q, n * q, (b - a) * q); }; c.imageSmoothingEnabled = false;
    if (cut.length && lev) {   // il varco si scava su una copia della sola fascia attorno a Mimì: prima tutti i bordi accesi, poi tutti i buchi
      const S = cuts(), P = cut.map(e => [S[Math.min(11, Math.floor((1 - (t - e.t) / 520) ** .7 * 12))], Math.round(e.x / q + sl + lq), Math.round(e.y / q)]); let ya = m, yb = 0; for (const [k, , y] of P) { ya = Math.min(ya, y - k.n / 2); yb = Math.max(yb, y + k.n / 2); } ya = Math.max(0, Math.min(m, Math.floor(ya))); yb = Math.max(ya, Math.min(m, Math.ceil(yb)));
      if (yb > ya) {
        if (CC.width < n || CC.height < m) { CC.width = Math.max(CC.width, n + 8); CC.height = Math.max(CC.height, m); } const g = CC.getContext("2d"), bh = yb - ya; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, n, bh); g.drawImage(w.c, 0, ya, n, bh, 0, 0, n, bh); g.save(); g.translate(0, -ya); g.beginPath(); if (w.top > 0) g.rect(0, 0, n, Math.round(w.top / q)); if (w.bot < H) g.rect(0, Math.round(w.bot / q), n, m); g.clip(); for (const [k, x, y] of P) g.drawImage(k.b, x - k.n / 2, y - k.n / 2); g.restore();
        g.globalCompositeOperation = "destination-out"; for (const [k, x, y] of P) g.drawImage(k.h, x - k.n / 2, y - k.n / 2 - ya);
      }
      strip(w.c, 0, ya, 0); strip(CC, ya, yb, ya); strip(w.c, yb, m, 0);
    } else strip(w.c, 0, m, 0);
    c.imageSmoothingEnabled = true;
  }
  // ---------- il pacchetto d'onda: un'elica che gira attorno alla rotta di Mimì, metà dietro e metà davanti a lei ----------
  const PK = { b: [], f: [] };
  function packet(t) {   // calcola i pezzi una volta per fotogramma; poi si disegna prima il dietro e poi il davanti
    const B = PK.b = [[], [], []], F = PK.f = [[], [], []]; PK.on = false; if (!TN.k || G.over) return; PK.on = true;
    const q = pq(), cx = G.x + 2 * CS, cy = G.y - 24 * CS, age = t - TN.t0, left = TN.end ? 0 : G.tunnel - t, H1 = G.hy || (G.hy = []); H1.push([t, cy]); while (H1.length > 2 && t - H1[0][0] > 700) H1.shift();
    // nasce stretto e alto, si allarga con un piccolo rimbalzo, respira, e alla fine si raccoglie su Mimì
    const u = Math.min(1, age / 620), born = 1 - Math.exp(-5 * u) * Math.cos(u * 7), end = TN.end ? TN.k * .3 : .3 + .7 * Math.min(1, left / 1100), sg = 32 * CS * Math.max(.12, born) * end * (1 + .06 * Math.sin(t * .0024)), A0 = 21 * CS * (1 + .4 * Math.exp(-age / 220)) * Math.min(1, age / 90) * (TN.end ? TN.k : 1), k0 = .135 / CS, w0 = t * .0115, st = q;
    for (const dir of [-1, 1]) {
      let ph = 0, am = 1, hi = H1.length - 1;
      for (let i = 0; i < 700; i++) {
        const dx = i * st, x = cx + dir * dx, e = Math.exp(-((dx / sg) ** 2) * (dir < 0 ? .5 : .62)); if (e * am < .1 || x < -20 || x > W + 20) break;
        // dentro una barriera l'onda non oscilla quasi più e si spegne; prima di un ostacolo si somma con quella riflessa
        let ins = false, rf = 1; for (const w of G.walls) { if (x > w.x && x < w.x + w.w) ins = true; else if (dir > 0 && x < w.x && w.x - x < 90 * CS && cx < w.x) rf = 1 + .3 * Math.cos(2 * k0 * (w.x - x)) * (1 - (w.x - x) / (90 * CS)); }
        ph += k0 * st * (ins ? .35 : 1); if (ins) am *= 1 - st / (G.walls[0].w * (dir > 0 ? .8 : 2.2));
        // la coda ripercorre la rotta appena fatta, la testa anticipa dove sta andando
        let base = cy; if (dir < 0) { const at = t - dx / .52; while (hi > 0 && H1[hi][0] > at) hi--; const a = H1[hi], b = H1[Math.min(H1.length - 1, hi + 1)], f = b[0] > a[0] ? Math.max(0, Math.min(1, (at - a[0]) / (b[0] - a[0]))) : 0; base = cy + (a[1] + (b[1] - a[1]) * f - cy) * .5; } else base = cy + Math.max(-26, Math.min(26, G.vy * 60 * Math.min(1, dx / 120))) * CS;
        // un nastro: due bordi sfasati, e fra l'uno e l'altro la faccia, chiara quando guarda verso di noi
        const fi = dir * ph - w0, a = A0 * e * am * rf, zz = Math.sin(fi + .25), y1 = base + a * (Math.cos(fi) + zz * .14), y2 = base + a * (Math.cos(fi + .5) + zz * .14), lo = Math.round(Math.min(y1, y2) / q), hh = Math.max(1, Math.round(Math.max(y1, y2) / q) - lo + (zz > 0 && e > .3 ? 1 : 0)), X = Math.round(x / q) * q, fr = zz > 0 && dx > 30 * CS, L = fr ? F : B;   // solo un accenno: davanti a Mimì non passa mai
        L[fr ? (zz > .72 ? 1 : 0) : zz < -.6 ? 0 : 1].push(X, lo * q, q, hh * q); if (fr && zz > .4 && hh > 2) F[2].push(X, lo * q, q, q);
      }
    }
    // grani: le posizioni in cui la si potrebbe trovare, più fitte dove l'onda è alta. Compaiono e svaniscono
    const hs = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }, N = LITE ? 6 : 14; for (let i = 0; i < N; i++) { const r = t / 320 + i * .618, n = Math.floor(r), f = r - n, gx = (hs(n * 7 + i * 3.1) + hs(n * 5 + i * 9.7) + hs(n * 3 + i * 4.3) - 1.5) * 1.5, gy = (hs(n * 11 + i * 1.7) + hs(n * 13 + i * 6.1) - 1) * 1.25, z = f < .25 || f > .8 ? q : q * 2; (i & 1 ? F[0] : B[1]).push(Math.round((cx + gx * sg) / q) * q, Math.round((cy + gy * A0 * Math.exp(-gx * gx * .6)) / q) * q, z, z); }
    // il fronte che parte quando prende la ψ: grani che corrono verso le barriere
    if (!TN.end && age < 900) { const R = age * 1.3, M = LITE ? 40 : 88; for (let i = 0; i < M; i++) { const a = i / M * 6.283 + (i % 3) * .02, r = R - (i % 3) * q * 5 - hs(i) * R * .06, X = cx + Math.cos(a) * r, Y = cy + Math.sin(a) * r, z = q * (age < 420 ? 2 : 1); if (X > -9 && X < W && Y > -9 && Y < H) F[i % 3 ? 1 : 2].push(Math.round(X / q) * q, Math.round(Y / q) * q, z, z); } }
  }
  // scintille quando entra in una barriera e quando ne esce
  function sparks(t, dt) {
    const L = G.sp || (G.sp = []), ex = G.x + 2 * CS, ey = G.y - 24 * CS, q = pq(); if (G.tunnel > t && !G.over && G.started) for (const w of G.walls) for (const [k, x] of [["in", w.x], ["ou", w.x + w.w]]) if (!w[k] && ex > x) { w[k] = 1; if (ey > w.top && ey < w.bot || ex - x > 40) continue; for (let i = LITE ? 6 : 16; i--;) { const a = (k === "in" ? Math.PI : 0) + (Math.random() - .5) * 2.4, v = .08 + Math.random() * .22; L.push([x, ey + (Math.random() - .5) * 50 * CS, Math.cos(a) * v, Math.sin(a) * v - .05, t + 260 + Math.random() * 340, Math.random() < .4 ? 8 : 6]); } }
    if (!L.length) return; const B = RAMP[dark() ? "dark" : "light"][1], v = speed() * .5; for (const p of L) { p[0] += (p[2] - v) * dt; p[1] += p[3] * dt; p[3] += .0006 * dt; const z = p[4] - t > 200 ? q * 2 : q; c.fillStyle = B[dark() ? p[5] : p[5] - 4]; c.fillRect(Math.round(p[0] / q) * q, Math.round(p[1] / q) * q, z, z); } G.sp = L.filter(p => p[4] > t);
  }
  function drawPacket(front) {
    if (!PK.on) return; const [A, B] = RAMP[dark() ? "dark" : "light"], dk = dark(), C = front ? (dk ? [B[4], B[5], B[7]] : [B[4], B[3], B[2]]) : dk ? [A[4], A[5], A[6]] : [A[5], A[4], A[3]], L = front ? PK.f : PK.b; for (let k = 0; k < 3; k++) { const l = L[k]; if (!l.length) continue; c.fillStyle = C[k]; for (let i = 0; i < l.length; i += 4) c.fillRect(l[i], l[i + 1], l[i + 2], l[i + 3]); }
  }
  function drawPlain(t) {
    const pal = P();
    c.drawImage(bg, 0, 0, W, H); { const s = window.MX_CIELI && kv("cielo"); if (s) window.MX_CIELI.moto(c, W, H, s.k); }
    // griglia in prospettiva che scorre: il "pavimento" del campo
    const hor = H * .62, sc = G.scroll;
    c.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const u = ((i + (sc * .004) % 1) / 14), y = hor + (H - hor) * u * u;
      c.strokeStyle = pal.grid + (.05 + u * .22) + ")"; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    }
    c.strokeStyle = pal.grid + ".12)"; c.beginPath(); for (let i = -12; i <= 12; i++) { const x0 = W / 2 + i * W * .09 - ((sc * .3) % (W * .09)); c.moveTo(W / 2 + (x0 - W / 2) * .12, hor); c.lineTo(x0 + (x0 - W / 2) * 1.4, H); } c.stroke();
    // funzione d'onda di fondo, che oscilla piano
    c.lineWidth = 1.5;
    for (let k = 0; k < (LITE ? 0 : 2); k++) {
      c.strokeStyle = pal.grid + (k ? .10 : .16) + ")"; c.beginPath();
      for (let x = 0; x <= W + 11; x += 12) { const y = H * (.42 + k * .1) + Math.sin(x * .012 + t * .0012 * (k ? -1 : 1) + sc * .002) * 26 * Math.exp(-((x - W * .55) ** 2) / (W * W * .12)); x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    // nuvola di probabilità: punti che sfarfallano, in parallasse
    const [r, g, b] = pal.dot; c.fillStyle = `rgb(${r},${g},${b})`;
    for (const d of G.dots) { const x = (((d.x * W - sc * d.z * .35) % W) + W) % W, k = 1 + d.z * 1.6; c.globalAlpha = (.12 + .25 * d.z) * (.55 + .45 * Math.sin(t * .003 + d.ph)); c.fillRect(x, d.y * H, k, k); }
    c.globalAlpha = 1;
  }

  const FRA = window.MX_FRA;
  function frame(t) {
    if (box.hidden) return;
    // al massimo 60 fotogrammi al secondo (meno a partita ferma), anche col risparmio energetico: lì si risparmia con meno pixel ed effetti, perché a scatti non si gioca: sugli schermi a 120 Hz si dimezza il lavoro
    // dopo l'urto la caduta resta fluida; quando Mimì è a terra e lo scoppio è finito l'immagine è ferma e non si ridisegna quasi più
    const still = G.over && !G.boom.length && G.y >= H - 4.5 && t - G.deadT > 300;
    const passo = still ? 700 : !G.started ? LITE ? 58 : 27 : 9.5, presto = G.last && t - G.last < passo; raf = FRA(frame, presto || passo < 40 ? 0 : Math.min(passo - 25, 90)); if (presto) return;   // 9,5 e non 13: a 90 Hz si disegna ogni volta invece di una sì e una no
    if (G.started && !G.over && !LITE && G.last) { const d = t - G.last; slow += ((d > 22 && d < 200 ? 1 : 0) - slow) * .02; if (slow > .6 && D > 1) { K *= .75; slow = 0; size(); } }
    // rotazione dello schermo: il telefono cambia le misure dopo l'evento resize, quindi si controllano a ogni fotogramma
    if (box.clientWidth !== W || box.clientHeight !== H) { const oh = H; size(); if (oh && G) { G.y *= H / oh; G.x = Math.max(96, W * .28); } }
    const dt = Math.min(60, t - (G.last || t)); G.last = t;
    c.setTransform(D, 0, 0, D, 0, 0); c.imageSmoothingQuality = LITE ? "low" : "high";
    seeDark(); paintBg(); atlas(); mimiPrep(); if (ATQ.length || !CUTS) prep(); else if (!G.started) mimiWarm(); if (M && G.vista && G.vista === W + "x" + H) return; G.vista = W + "x" + H;   // il menu copre tutto: dietro si preparano solo le immagini
      // solo prima di partire: in volo si aggiungono, una volta sola, le pose che servono davvero
    const v = speed();
    if (G.started && !G.over) G.scroll += v * dt;
    drawPlain(t); tunnelTick(t);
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
      G.walls = G.walls.filter(w => { if (w.x + w.w > -30) return true; if (w.c && POOL.length < 6) POOL.push(w.c); return false; });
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
      for (const p of G.psi) if (Math.hypot(p.x - cx, p.y - cy) < r + 20) { p.got = presa = true; SFX("mimi-tunnel"); G.tunnel = Math.max(G.tunnel, t) + 6500; G.boom.push({ x: p.x, y: p.y, t, c: "#b18cff", n: "effetto tunnel" }); }
      if (G.y > H - 6) return die(t, "terra");
      G.fogK += ((inWall ? 1 : 0) - G.fogK) * Math.min(1, dt / 90);
      // scia luminosa di Mimì
      G.trail.push([cx, cy, t]); while (G.trail.length && t - G.trail[0][2] > 380) G.trail.shift();
    } else if (!G.started) { G.y = H * .45 + Math.sin(t * .004) * 10; }
    else if (G.over) { G.vy += .0016 * dt; G.y = Math.min(H - 4, G.y + G.vy * dt); }
    if (G.fogK > .02 || TN.t0) { const ex = G.x + 2 * CS, ey = G.y - 24 * CS; if (G.tunnel > t && !G.over) for (const w of G.walls) if (ex > w.x - 30 * CS && ex < w.x + w.w + 30 * CS) { const l = w.cut || (w.cut = []); if (!l.length || t - l[l.length - 1].t > 45) l.push({ x: ex - w.x, y: ey, t }); } }
    c.globalAlpha = 1; for (const w of G.walls) drawWall(w, t);
    sparks(t, dt); packet(t); drawPacket(false);
    for (const p of G.psi) drawPsi(p, t);
    if (KX) for (const p of G.muu) KX.coin(c, p.x, p.y + Math.sin(t * .003 + p.ph) * 3, 12, t + p.ph);
    for (const a of G.aliens) { c.globalAlpha = a.w ? .35 : 1; drawAlien(a, t); c.globalAlpha = 1; }
    drawTrail(t);
    drawMimi(t); drawPacket(true);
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

  /* ψ: la stessa del menu (lab/psi.webp, 16 momenti in fila: gli elettroni girano). Deve sembrare da prendere: ha dietro i raggi dorati, il colore dei muuoni,
     mentre gli alieni hanno l'alone rosso. Finché non se ne prende una c'è scritto anche a parole */
  const PSI = new Image(); PSI.src = PSRC; let RAG = null, presa = false;
  function raggi() {   // otto raggi a retino in quattro momenti: girando di un ottavo tornano uguali
    const k = pq() + "," + dark(); if (RAG && RAG.k === k) return RAG; const q = pq(), n = Math.ceil(80 / q) & ~1, B = dark() ? ["#ffe9a8", "#ffc24a", "#f0952e"] : ["#ffd25a", "#f0a01e", "#d97a10"], e = document.createElement("canvas"); e.width = n * 4; e.height = n; const x = e.getContext("2d");
    for (let f = 0; f < 4; f++) for (let y = 0; y < n; y++) for (let X = 0; X < n; X++) { const a = X + .5 - n / 2, b = y + .5 - n / 2, r = Math.hypot(a, b) / (n / 2), w = Math.cos((Math.atan2(b, a) + f / 4 * Math.PI / 4) * 8), v = (1 - r) * (w > 0 ? 1.15 : .5); if (r > 1 || v < B4[(y & 3) << 2 | X & 3] * .95) continue; x.fillStyle = B[r < .42 ? 0 : r < .7 ? 1 : 2]; x.fillRect(f * n + X, y, 1, 1); }
    return RAG = { k, c: e, n };
  }
  function drawPsi(p, t) {
    const q = pq(), y = Math.round(p.y + Math.sin(t * .003 + p.ph) * 8), x = Math.round(p.x), g = raggi(), s = g.n * q, gold = dark() ? "#ffe9a8" : "#c96f0c"; c.imageSmoothingEnabled = false;
    c.globalAlpha = .8; c.drawImage(g.c, (LITE ? 0 : Math.floor(t / 110) & 3) * g.n, 0, g.n, g.n, x - s / 2, y - s / 2, s, s); c.globalAlpha = 1;
    if (PSI.complete && PSI.naturalWidth) c.drawImage(PSI, (Math.floor(t / (LITE ? 160 : 80)) & 15) * 72, 0, 72, 72, x - 36, y - 36, 72, 72);
    else { c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(x, y, 16, 0, 6.283); c.fill(); c.fillStyle = "#6a3fd0"; c.font = "italic 22px 'Latin Modern',serif"; c.textAlign = "center"; c.fillText("ψ", x, y + 6); }
    // scintille a croce che salgono, come su un oggetto da raccogliere
    c.fillStyle = gold; for (let i = 0; i < (LITE ? 2 : 4); i++) { const u = (t / 1300 + i * .25 + p.ph) % 1, X = x + Math.round(Math.sin(i * 2.4 + p.ph) * 34 / q) * q, Y = y + Math.round((26 - u * 62) / q) * q; if (u > .12 && u < .9) { c.fillRect(X, Y, q, q); if (u > .3 && u < .65) { c.fillRect(X - q, Y, q * 3, q); c.fillRect(X, Y - q, q, q * 3); } } }
    if (!presa) { const Y = y + 41 + (LITE ? 0 : Math.round(Math.sin(t * .008))); c.font = "600 13px Geist,system-ui,sans-serif"; c.textAlign = "center"; const w = Math.round(c.measureText("prendila").width) + 16; c.fillStyle = "#ffc24a"; c.fillRect(x - w / 2, Y, w, 20); c.fillRect(x - w / 2 + 2, Y - 2, w - 4, 24); c.fillStyle = "#2a1650"; c.fillText("prendila", x, Y + 14.5); }
    c.imageSmoothingEnabled = true;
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
    const tc = kv("scia"); if (LITE || G.trail.length < 2 || G.over || TN.k && !tc) return;   // col pacchetto d'onda la scia di serie non serve
    for (let i = 1; i < G.trail.length; i++) {
      const [x0, y0] = G.trail[i - 1], [x1, y1, tt] = G.trail[i], u = 1 - (t - tt) / 380;
      c.strokeStyle = tc ? rgba(tc.c[i % tc.c.length], u * .8) : G.tunnel > t ? `rgba(255,214,140,${u * .35})` : `rgba(177,140,255,${u * .2})`; c.lineWidth = (tc ? 9 : 6) * u * CS / 1.4; c.lineCap = "round";
      c.beginPath(); c.moveTo(x0 - (t - G.trail[i - 1][2]) * speed(), y0); c.lineTo(x1 - (t - tt) * speed(), y1); c.stroke();
    }
  }
  /* Mimì è un modello 3D: ricostruirlo a ogni fotogramma costava metà del lavoro. Le pose di volo (cinque inclinazioni del corpo, bocca aperta o chiusa,
     cinque momenti del respiro, l'occhio chiuso) si preparano una volta sola, un po' alla volta; poi si ruotano e si spostano. Vestita, si ridisegna 11 volte al secondo, perché i vestiti si muovono. */
  const AIRS = [-.8, -.4, .05, .3, .6], MS = new Map(), MB = [-52, -72, 120, 90]; let MK = "", MQ = [], MD = null;
  function shot(cv2, tt, air, moo, dead, fit, R) { const w = Math.ceil(MB[2] * R), h = Math.ceil(MB[3] * R); if (cv2.width !== w || cv2.height !== h) { cv2.width = w; cv2.height = h; } const g = cv2.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(R, 0, 0, R, -MB[0] * R, -MB[1] * R); POSE.p = 0; POSE.tilt = 0; POSE.air = air; POSE.moo = moo; window.MX_COW.draw(g, tt, POSE, dead, fit); return cv2; }
  const tph = p => p < 0 ? 60 : ((p ? p : 26) * 118 + 60);   // istante che corrisponde a quel momento del respiro; −1 = occhio chiuso
  const mR = () => { const k = CS * D; return Math.min(3, k / Math.max(1, Math.round(k / 1.9))); };
  function posa(p, a, m) { const k = p + "," + a + "," + m; let e = MS.get(k); if (!e) { e = shot(document.createElement("canvas"), tph(p), AIRS[a], m, false, null, mR()); MS.set(k, e); } return e; }
  function mimiPrep() { const k = mR().toFixed(3); if (k !== MK) { MK = k; MS.clear(); MD = null; MQ = []; for (const p of [0, 5, 10, 15, 20, -1]) for (const a of [2, 1, 3, 0, 4]) for (const m of [0, .6]) MQ.push([p, a, m]); } }
  function mimiWarm() { if (KX && KX.fit("flappy")) return; while (MQ.length) { const [p, a, m] = MQ.shift(); if (!MS.has(p + "," + a + "," + m)) { posa(p, a, m); return true; } } return false; }
  function mimiNow(t, dead, fit) {
    let a = 0; for (let i = 1; i < 5; i++) if (Math.abs(AIRS[i] - G.air) < Math.abs(AIRS[a] - G.air)) a = i; const m = t - G.flapT < 170 ? .6 : 0;
    if (!dead && !fit) return posa(t % 4700 < 150 ? -1 : Math.floor(t / 614) % 5 * 5, a, m);
    a = a < 2 ? 0 : a > 2 ? 4 : 2;   // tre inclinazioni bastano: così il modello sotto i vestiti si ritrova già pronto
    const k = dead ? 1 : 0; if (!MD || MD.f !== fit || MD.k !== k || t - MD.t > (LITE ? 140 : 90) || t < MD.t) { const cv2 = MD ? MD.c : document.createElement("canvas"); shot(cv2, t, dead ? G.air : AIRS[a], m, dead, fit, mR()); MD = { c: cv2, k, t, f: fit }; } return MD.c;
  }
  function drawMimi(t) {
    if (!window.MX_COW) return;
    // posa e inclinazione seguono la velocità con morbidezza (niente scatti a ogni tocco)
    const dtp = Math.min(34, t - (G.lastPose || t)); G.lastPose = t;
    const wantTilt = Math.max(-.42, Math.min(.55, G.vy * 1.25)), wantAir = Math.max(-.8, Math.min(.6, G.vy * 2.2));
    G.tilt += (wantTilt - G.tilt) * Math.min(1, dtp / 110); G.air += (wantAir - G.air) * Math.min(1, dtp / 90);
    const k = G.fogK || 0, dead = G.over;
    c.save(); c.translate(G.x, G.y); c.scale(CS, CS);
    if (dark() && !dead) {   // nel campo scuro un alone leggero, così Mimì si stacca dal fondo
      const g = c.createRadialGradient(2, -24, 4, 2, -24, 34); g.addColorStop(0, "rgba(255,250,240,.16)"); g.addColorStop(1, "rgba(255,250,240,0)");
      c.fillStyle = g; c.beginPath(); c.arc(2, -24, 34, 0, 6.283); c.fill();
    }
    // dentro la barriera Mimì non sparisce: è delocalizzata, si vede sgranata e in più posti insieme
    const im = mimiNow(t, dead, KX && KX.fit("flappy")), put = () => { c.rotate(G.tilt); c.drawImage(im, MB[0], MB[1], im.width / mR(), im.height / mR()); }; c.imageSmoothingEnabled = Math.round(CS * D / 1.9) <= 1 && !!G.tilt;
    // le copie stanno sull'onda: una indietro sulla rotta fatta, una avanti dove sta andando
    if (k > .05 && TN.k && !dead) { const l = G.hy || [], o = l.length && l[Math.max(0, l.length - 7)], dy = o ? (o[1] - (G.y - 24 * CS)) / CS : 0; for (const h of LITE ? [-1] : [-1, 1]) { c.save(); c.globalAlpha = .4 * k * TN.k * (.8 + .2 * Math.sin(t * .02 + h)); c.translate(h * (10 + 15 * k + 3 * Math.sin(t * .012)), (h < 0 ? dy : -dy * .6) + h * 2 * Math.sin(t * .017)); put(); c.restore(); } }
    c.globalAlpha = 1 - .42 * k * (.75 + .25 * Math.sin(t * .03)); put(); c.globalAlpha = 1; c.imageSmoothingEnabled = true;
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
        if (M || box.hidden) return;   // nel frattempo si è tornati al menu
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
    over.innerHTML = ""; if (M) { M.via(); M = null; }
    if (quick) return;
    // il menu è l'oggetto del gioco nel laboratorio (milk-lab.js); flap toglie il menu, salta e fa partire la musica
    M = window.MX_LAB.menu(box, { id: "flap", t: "Quantum Mimì", musica: true, casse: "flappy", esci: close, tasti: [{ n: "Inizia", pri: 1, k: "go", go: () => flap() }, { n: "Come si gioca", k: "regole", go: regole }],
      record: () => rec() ? { t: "Record", v: (+rec()).toLocaleString("it-IT", { useGrouping: "always" }) } : null });
  }
  let M = null;
  const regole = () => M.foglio({ t: "Come si gioca", html: `<p>Tocca lo schermo, fai clic o premi Spazio: Mimì sale. Se non fai nulla, scende.</p><p>Passa nei varchi delle barriere ed evita gli alieni dei concetti che fanno paura.</p>
      <h3>Effetto tunnel</h3><p>Prendi la <em>ψ</em> con i raggi dorati: per qualche secondo Mimì attraversa le barriere, e ogni barriera attraversata vale doppio.</p>`, tasti: [{ n: "Inizia", pri: 1, k: "go", go: () => flap() }] });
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
      if (M) { M.via(); M = null; }
      FRA.via(raf); box.hidden = true; box.classList.remove("mini"); MUSIC(false);
      document.documentElement.classList.remove("mxplaying", "mxmini", "mxflappy"); document.documentElement.style.overflow = "";
    });
  }
  window.MX_FLAPPY_TEST = { get G() { return G; }, addWall };
  window.MX_FLAPPY_BACK = () => { if (box.hidden) return; if (M || box.classList.contains("mini")) return false; box.querySelectorAll(".mxcd").forEach(x => x.remove()); MUSIC(false); startScreen(false); return true; };
  window.MX_FLAPPY_CLOSE = close;
  window.MX_FLAPPY_OPEN = (mini) => withVeil(() => {
    box.classList.toggle("mini", !!mini); document.documentElement.classList.add("mxplaying", "mxflappy"); document.documentElement.classList.toggle("mxmini", !!mini);
    if (!mini) document.documentElement.style.overflow = "hidden";
    box.querySelector(".mxhome span").textContent = mini ? "Esci" : "Home";
    box.hidden = false; size(); startScreen(false); FRA.via(raf); raf = FRA(frame);
  });
})();
