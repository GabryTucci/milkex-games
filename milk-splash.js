/* MILKeX — schermata di avvio in pixel 3D, una scena per tema. Tutto è calcolato qui, senza librerie né immagini.
   Scuro (spazio): due stelle di neutroni spiraleggiano, si fondono e nasce un buco nero. La spirale è quella vera all'ordine più
   basso (distanza ∝ τ^1/4, fase ∝ τ^5/8, con τ il tempo che manca) e la tela dello spaziotempo si increspa con le onde di
   quadrupolo in ritardo r/c. I raggi attorno al buco nero seguono le geodetiche di Schwarzschild, quindi il disco si piega
   sopra e sotto l'ombra come deve. L'ombra è il disco del logo, l'anello di luce è il suo anello, e la μ si accende dentro.
   Chiaro (mondo quantistico): gli orbitali dell'idrogeno. Ogni punto è una posizione possibile dell'elettrone, estratta da |ψ|²;
   il colore è il segno di ψ (arancione +, viola −). L'atomo assorbe un fotone alla volta e sale 1s → 2p → 3d → 4f, poi torna
   giù a cascata emettendo tre fotoni; la nuvola si stringe sul nucleo e da lì nasce il logo.
   Il logo resta a pixel anche alla fine; quando l'app è pronta la scena si apre dal centro.
   Le finestre di aggiornamento e installazione (setupui.py) usano la stessa scena con window.MILKEX_JOB = {rc, p, done}: invece di
   seguire l'orologio, atomo e stelle seguono l'avanzamento p, e il logo nasce quando done è vero.
   Va incluso subito dopo <div id="splash">: parte appena common.js aggiunge la classe "go". */
(() => {
  const sp = document.getElementById("splash");
  if (!sp) return;
  const root = document.documentElement, dark = root.dataset.theme === "dark";
  let still = root.classList.contains("noanim") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const job = still ? null : window.MILKEX_JOB;
  const { sin, cos, PI, exp, hypot, atan2, abs, min, max, floor, round, sqrt } = Math, TAU = PI * 2;
  const css = document.createElement("style");
  css.textContent = `
#splash{background:${dark ? "#100c1b" : "#f6f1e8"}!important;color:${dark ? "#efeaf8" : "#1d1726"}!important}
#splash.out{background:none!important;opacity:1!important}
#splash .sp-drop{width:240px!important;height:240px!important;margin-bottom:10px!important}
#splash .sp-drop::before,#splash .sp-ripple,#splash .sp-drip{display:none!important}
#splash .sp-drop>svg{position:absolute!important;width:0!important;height:0!important;visibility:hidden!important;animation:none!important}
#splash canvas.spc{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;image-rendering:pixelated}#splash canvas.spf{z-index:2;image-rendering:auto}
#splash>*:not(canvas){position:relative;z-index:1;transition:opacity .12s}#splash.out>*:not(canvas){opacity:0!important;animation:none!important}
#splash .sp-name{font-family:"Geist",system-ui,sans-serif;font-weight:600!important;font-size:36px!important;letter-spacing:-.01em!important;color:inherit!important;animation:spcIn .42s steps(7) 1.95s both!important}
#splash .sp-sub{font-family:"Geist Mono",ui-monospace,monospace!important;font-size:12px!important;letter-spacing:.04em!important;text-transform:none!important;color:${dark ? "#a99fc2" : "#6d6579"}!important;animation:spcIn .5s steps(18) 2.2s both!important}
#splash .sp-bar{width:160px!important;height:6px!important;border-radius:0!important;background:${dark ? "#2a2044" : "#e2d9ca"}!important;margin-top:18px!important;animation:spcIn .3s steps(10) 2.4s both!important;-webkit-mask:repeating-linear-gradient(90deg,#000 0 6px,transparent 6px 8px);mask:repeating-linear-gradient(90deg,#000 0 6px,transparent 6px 8px)}
#splash .sp-bar i{border-radius:0!important;width:32px!important;background:${dark ? "#f2914f" : "#db6a2c"}!important;animation:spcRun 1.2s steps(24) infinite!important}
#splash .sp-msg{font-family:"Geist Mono",ui-monospace,monospace;font-size:11.5px!important;color:${dark ? "#a99fc2" : "#6d6579"}!important;animation:spcIn .4s steps(14) 2.55s both!important}
@keyframes spcIn{from{clip-path:inset(-10% 100% -20% 0)}to{clip-path:inset(-10% -2% -20% 0)}}
@keyframes spcRun{from{transform:translateX(-32px)}to{transform:translateX(160px)}}
${still ? "#splash .sp-name,#splash .sp-sub,#splash .sp-bar,#splash .sp-bar i,#splash .sp-msg{animation:none!important;opacity:1!important;transform:none!important}" : ""}`;
  document.head.append(css);
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const cv = mk(1, 1); cv.className = "spc"; sp.prepend(cv);          // la scena, a bassa risoluzione
  const fv = mk(1, 1); fv.className = "spc spf"; sp.append(fv);      // davanti: il logo e la metà vicina dell'orbita
  const ctx = cv.getContext("2d"), fx = fv.getContext("2d");

  const u32 = s => (0xff000000 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(b => (b + .5) / 16), bay = (x, y) => B4[(y & 3) << 2 | x & 3];
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = u => (u = cl(u), u * u * (3 - 2 * u)), out3 = u => 1 - (1 - cl(u)) ** 3;
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // ---------- il logo, disegnato una volta su una tela a parte
  const MU = ["M98 74V204", "M98 116v26c0 22 14 34 33 34s33-12 33-34V74", "M164 140c0 22 7 34 24 34"].map(d => new Path2D(d));
  const SPOTS = [["#7a4fd0", 101, 81, .62, 92, "M84 80c6-10 18-12 26-8 8 4 14 2 16 10 2 9-6 14-12 18-6 4-4 12-14 12-10 0-14-8-18-14-4-6-4-12 2-18z"],
    ["#db6a2c", 150, 163, .62, 174, "M132 162c6-8 16-8 22-4 6 4 14 0 18 8 4 8-2 14-8 18-6 4-10 10-20 8-10-2-18-6-18-14 0-6 2-10 6-16z"],
    ["#db6a2c", 169, 81, .62, 92, "M158 82c4-6 12-6 16-2 4 4 10 4 10 10 0 6-6 8-10 10-4 2-10 4-14 0-4-4-6-12-2-18z"],
    ["#7a4fd0", 88, 168, .62, 179, "M80 170c4-6 12-6 16-2 4 4 8 8 6 14-2 6-8 8-14 8-6 0-10-6-10-10 0-4-2-6 2-10z"],
    ["#7a4fd0", 176, 126, 1.25, 137, "M172 132c3-4 9-4 11 0 2 4 0 9-5 10-5 1-9-5-6-10z"],
    ["#db6a2c", 105, 120, 1.25, 131, "M100 128c3-4 9-3 10 1 1 4-3 8-7 7-4-1-6-5-3-8z"]].map(([c, x, y, s, y2, d]) => ({ c, x, y, s, y2, p: new Path2D(d) }));
  const muT = g => { g.translate(0, -11); g.translate(128, 128); g.transform(1, 0, Math.tan(-14 * Math.PI / 180), 1, 0, 0); g.translate(-128, -128); };
  const L = mk(512, 512);
  (() => {
    const g = L.getContext("2d", { willReadFrequently: true }); g.scale(2, 2);
    g.save(); muT(g); g.strokeStyle = "#fff"; g.lineWidth = 30; g.lineCap = g.lineJoin = "round"; MU.forEach(p => g.stroke(p)); g.restore();
    g.globalCompositeOperation = "source-atop";
    for (const s of SPOTS) { g.save(); g.translate(s.x, s.y); g.scale(s.s, s.s); g.translate(-s.x, -s.y2); g.fillStyle = s.c; g.fill(s.p); g.restore(); }
  })();
  const LOGO = (() => { const c = mk(512, 512), g = c.getContext("2d", { willReadFrequently: true }), q0 = 512 / 242; g.scale(q0, q0); g.translate(-7, -7); g.fillStyle = "#1d1726"; g.beginPath(); g.arc(128, 128, 120, 0, TAU); g.fill(); g.drawImage(L, 0, 0, 256, 256);
    const q = g.createLinearGradient(0, 0, 256, 256); q.addColorStop(0, "#7a4fd0"); q.addColorStop(1, "#db6a2c"); g.strokeStyle = q; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 115, 0, TAU); g.stroke(); return c; })();
  // lo stesso logo a n × n pixel, riducendo a metà più volte perché resti pulito
  function shrink(n) { let c = LOGO, w = 512; while (w / 2 > n) { w /= 2; const d = mk(w, w); d.getContext("2d", { willReadFrequently: true }).drawImage(c, 0, 0, w, w); c = d; } const d = mk(n, n), g = d.getContext("2d", { willReadFrequently: true }); g.drawImage(c, 0, 0, n, n); const im = g.getImageData(0, 0, n, n), a = im.data; for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 120 ? 255 : 0; g.putImageData(im, 0, 0); return { c: d, d: new Uint32Array(im.data.buffer), n }; }

  let W = 0, H = 0, D = 1, P = 3, w = 0, h = 0, im = null, C = null, BG = null, cx = 0, cy = 0, R = 0, T = null;
  const RC = window.MILKEX_JOB ? window.MILKEX_JOB.rc : 98;                                                     // raggio del logo, in pixel dello schermo
  function size() {   // misure reali della tela (su iPad 100vh non coincide con lo schermo: il logo si allungava)
    D = min(2, devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = r.width || innerWidth; H = r.height || innerHeight; P = W * H > 2.6e6 ? 4 : min(W, H) < 600 ? 2 : 3;
    w = max(1, Math.ceil(W / P)); h = max(1, Math.ceil(H / P)); cv.width = w; cv.height = h; cv.style.width = w * P + "px"; cv.style.height = h * P + "px"; fv.width = round(W * D); fv.height = round(H * D);
    im = ctx.createImageData(w, h); C = new Uint32Array(im.data.buffer); R = round(RC / P); T = shrink(R * 2 + 1); BG = new Uint32Array(w * h); place(); dark ? sky() : paper();
  }
  function place() { const d = sp.querySelector(".sp-drop").getBoundingClientRect(); cx = floor((d.left + d.width / 2) / P); cy = floor((d.top + 120) / P); }

  // ==================================================================== scuro: il buco nero
  const HEAT = ["#2a1852", "#46299a", "#7a4fd0", "#b8558f", "#db6a2c", "#f2914f", "#ffc672", "#fff3d6"].map(u32), HN = HEAT.length;
  const MW = 224, MH = 138, MX = 3.4, MY = 2.1, HIT = 3;             // mappa dei raggi, in unità del raggio dell'ombra
  let hr = null, ha = null, hole = null, NOISE = null; const RINGS = 26, NA = 128, RI = 2.7, RO = 7.7;
  function geodesics() {
    hr = new Float32Array(MW * MH * HIT); ha = new Float32Array(MW * MH * HIT); hole = new Uint8Array(MW * MH);
    const el = .17, ce = cos(el), se = sin(el), B = 2.598;           // quanto si è alti sul piano del disco; l'ombra ha b = 3√3/2 raggi di Schwarzschild
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW / 2; i++) {
      const bx = ((i + .5) / MW * 2 - 1) * MX * B, by = -((j + .5) / MH * 2 - 1) * MY * B, k = j * MW + i, k2 = j * MW + MW - 1 - i;
      let x = bx, y = by * ce + 11 * se, z = 11 * ce - by * se, vx = 0, vy = -se, vz = -ce, n = 0; const hx = y * vz - z * vy, hy = z * vx - x * vz, hz = x * vy - y * vx, h2 = 1.5 * (hx * hx + hy * hy + hz * hz);
      for (let s = 0; s < 160; s++) {
        const r2 = x * x + y * y + z * z, r = sqrt(r2); if (r < 1.02) { hole[k] = hole[k2] = 1; break; } if (r > 8.5 && x * vx + y * vy + z * vz > 0) break;
        const dt = r > 9 ? 1 : .085 * r, a = -h2 / (r2 * r2 * r) * dt; vx += x * a; vy += y * a; vz += z * a; const x0 = x, y0 = y, z0 = z; x += vx * dt; y += vy * dt; z += vz * dt;
        if (y0 * y < 0 && n < HIT) { const u = y0 / (y0 - y), X = x0 + (x - x0) * u, Z = z0 + (z - z0) * u, q = hypot(X, Z); if (q > RI && q < RO) { hr[k * HIT + n] = hr[k2 * HIT + n] = q; ha[k * HIT + n] = atan2(Z, X); ha[k2 * HIT + n] = atan2(Z, -X); n++; } }
      }
    }
    // gas del disco: anelli che ruotano ognuno alla sua velocità di Keplero
    NOISE = new Float32Array(RINGS * NA); for (let q = 0; q < RINGS; q++) { const f = Array.from({ length: 5 }, () => [1 + floor(rnd() * 9), rnd() * TAU]), b = .5 + rnd() * .35; for (let a = 0; a < NA; a++) { let v = 0; for (const [n, p] of f) v += sin(a / NA * TAU * n + p); NOISE[q * NA + a] = cl(b + v * .13, .12, 1.15); } }
  }
  let STARS = [];
  function sky() {
    const c = ["#100c1b", "#171029", "#20163a"].map(u32), g = []; for (let i = 0; i < 17 * 17; i++) g.push(rnd());
    const nz = (x, y) => { const X = floor(x), Y = floor(y), u = sm(x - X), v = sm(y - Y), q = (a, b) => g[(b & 15) * 17 + (a & 15)]; return (q(X, Y) * (1 - u) + q(X + 1, Y) * u) * (1 - v) + (q(X, Y + 1) * (1 - u) + q(X + 1, Y + 1) * u) * v; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = nz(x / 42, y / 42) * .6 + nz(x / 17 + 5, y / 17) * .3 + nz(x / 7, y / 7 + 9) * .1, b = 1 - abs((x - w / 2) * .42 + (y - h * .42)) / (h * .5), v = cl((n - .38) * 2.6 * cl(b + .35)) * 2; BG[y * w + x] = c[min(2, floor(v + bay(x, y) * .9))]; }
    STARS = Array.from({ length: round(w * h / 420) }, () => ({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, z: rnd(), c: u32(["#ffffff", "#fff4e6", "#ffd9b8", "#d9ccff", "#c4a8ff", "#8f7ad0", "#5d4c8f"][floor(rnd() * 7)]), b: rnd() < .06, tw: rnd() * TAU }));
  }
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) C[y * w + x] = c; };
  // ---------- le due stelle di neutroni
  let TM = job ? Infinity : 1400; const CW = .36;                                         // istante della fusione, velocità delle onde (pixel al millisecondo)
  const NSA = ["#3a2180", "#7a4fd0", "#b39bff", "#e4dcff", "#ffffff"].map(u32), NSB = ["#983d0d", "#db6a2c", "#f2914f", "#ffc672", "#fff3d6"].map(u32), WEB = ["#231a40", "#35246b", "#5434a6", "#7a4fd0", "#b39bff", "#f2914f", "#ffc672"].map(u32);
  // con job: distanza e fase si integrano passo passo (4 ms) e si ricordano per 16 s, perché scie e onde guardano indietro
  const HN2 = 4096, HP = new Float64Array(HN2), HQ = new Float64Array(HN2).fill(1); let hi = 0, PM = 0;
  const left = t => job ? HQ[max(0, floor(min(t, TM) / 4)) & HN2 - 1] : (TM - t) / TM;   // quanto manca alla fusione, da 1 a 0
  function advance(t) {
    const goal = 1 - .93 * cl(job.p); for (; hi * 4 < t + 8; hi++) { const T0 = hi * 4, a = HQ[(hi - 1) & HN2 - 1], b = T0 >= TM ? 0 : TM < 1e9 ? min(a, QF * ((TM - T0) / FIN)) : a + (goal - a) * .0035; HQ[hi & HN2 - 1] = b; HP[hi & HN2 - 1] = HP[(hi - 1) & HN2 - 1] + 4 * (TM < 1e9 ? .0129 : .0042) * max(b, .012) ** -.375; }
  }
  const FIN = 700; let QF = 1;
  const phase = t => job ? (t < TM ? HP[max(0, floor(t / 4)) & HN2 - 1] : PM + (t - TM) * .03) : t < TM ? -TAU * 4.6 * ((TM - t) / TM) ** .625 : (t - TM) * .03, sep = t => R * (.4 + min(3.05, w * .82 / R - 1.3) * max(0, left(t)) ** .25);
  const strain = t => t < 0 ? 0 : t < TM ? .3 * (max(0, left(t)) + .012) ** -.25 : 1.3 * exp(-(t - TM) / 125);
  let tilt = .5, cr = 1, sr = 0; const FOC = 560;
  const plane = (X, Y, z) => { const p = FOC / (FOC - min(Y, FOC * .8)), x = X * p, y = (Y * tilt - z) * p; return [cx + x * cr - y * sr, cy + x * sr + y * cr, p]; };
  const starAt = (t, k) => { const a = sep(t) / 2 * (k ? -1 : 1), f = phase(t); return [a * cos(f), a * sin(f)]; };
  // la tela dello spaziotempo: una griglia con due pozzi, increspata dalle onde che escono in ritardo
  let LC = new Float32Array(0), LS = LC;
  function web(t) {
    const rm = floor(max(w * .62, 230)), g = 11, al = sm(t / 260), after = t - TM; if (LC.length < rm + 2) { LC = new Float32Array(rm + 2); LS = new Float32Array(rm + 2); }
    for (let q = 0; q <= rm; q++) { const tr = t - q / CW, a = strain(tr) * 12 * min(1, q / R) / (1 + q / 420), f = 2 * phase(tr); LC[q] = a * cos(f); LS[q] = a * sin(f); }
    const [ax, ay] = starAt(min(t, TM), 0), [bx, by] = starAt(min(t, TM), 1), r0 = R * R * .3, dep = R * .5 * R * .55, m = after > 0 ? 1.5 : 1;
    const point = (X, Y) => { const q = sqrt(X * X + Y * Y); if (q >= rm) return; let v = al * min(1, (1 - q / rm) * 2.2); if (after > 0) { v *= cl((q - after * CW) / 60 + 1.9); if (q < R * 1.1) return; } if (v <= .04) return;
      const q2 = q * q + 1, i = q | 0, hh = LC[i] * (X * X - Y * Y) / q2 + LS[i] * 2 * X * Y / q2, da = (X - ax) ** 2 + (Y - ay) ** 2, db = (X - bx) ** 2 + (Y - by) ** 2, wl = dep * m * (1 / sqrt(da + r0) + 1 / sqrt(db + r0));
      const P3 = FOC / (FOC - min(Y, FOC * .8)), x = X * P3, y = (Y * tilt - hh + wl) * P3, sx = round(cx + x * cr - y * sr), sy = round(cy + x * sr + y * cr); if (sx < 0 || sy < 0 || sx >= w || sy >= h || v < bay(sx, sy)) return;
      const c = WEB[min(6, floor((hh > 0 ? hh * .62 : -hh * .3) + wl / R * 1.1))]; C[sy * w + sx] = c; if (hh > 5) { put(sx, sy + 1, c); if (hh > 8) put(sx + 1, sy, c); } };
    const n = Math.ceil(rm / g); for (let k = -n; k <= n; k++) { const u = k * g + .5, e = sqrt(max(0, rm * rm - u * u)); for (let v = -e; v <= e; v += 1.15) { point(u, v); point(v, u); } }
  }
  function ball(X0, Y0, r, pal, spin, ex, ey, st) {   // sfera incandescente, allungata dalla marea verso la compagna
    const m = Math.ceil(r * 2.1), l = hypot(ex, ey) || 1, ux = ex / l, uy = ey / l; X0 = round(X0); Y0 = round(Y0);
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const X = X0 + i, Y = Y0 + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const a = (i * ux + j * uy) / (r * (1 + st)), b = (j * ux - i * uy) / (r * (1 - st * .4)), d = a * a + b * b;
      if (d > 1) { const v = .62 * (1 - (sqrt(d) - 1) / 1.05); if (v > bay(X, Y) + .12) C[Y * w + X] = pal[v > .5 ? 1 : 0]; continue; }
      const nx = i / r, ny = j / r, nz = sqrt(max(0, 1 - d)), lon = atan2(nx, nz) + spin, v = .2 + .62 * nz - .3 * (nx * .6 + ny * .7) + .13 * sin(lon * 3 + ny * 4) * cos(ny * 7) + (abs(ny + .2 * sin(lon)) < .16 ? .1 : 0);
      C[Y * w + X] = pal[cl(floor(v * 4.4 + bay(X, Y) * .8 - .3), 0, 4)]; } }
  function inspiral(t) {
    const last = 1 - left(t), S2 = [0, 1].map(k => ({ k, p: starAt(t, k) })).sort((a, b) => a.p[1] - b.p[1]);
    for (let k = 0; k < 2; k++) for (let i = 26; i > 0; i--) { const tt = t - i * (3 + 5 * (1 - last)); if (tt < 0) continue; const [x, y] = starAt(tt, k), [X, Y] = plane(x * (1 + i * .012 * last), y * (1 + i * .012 * last), R * .1), pal = k ? NSB : NSA, z = i < 9 ? 3 : i < 17 ? 2 : 1; for (let b = 0; b < z; b++) for (let a = 0; a < z; a++) { const u = round(X) + a - 1, v = round(Y) + b - 1; if ((1 - i / 27) * sm(t / 250) > bay(u, v)) put(u, v, pal[i < 6 ? 3 : i < 13 ? 2 : i < 20 ? 1 : 0]); } }
    for (const { k, p } of S2) { const o = starAt(t, 1 - k), [X, Y, q] = plane(p[0], p[1], R * .1), [X2, Y2] = plane(o[0], o[1], R * .1); ball(X, Y, R * .37 * q * sm(t / 200 + .25), k ? NSB : NSA, t * .012 * (k ? -1 : 1), X2 - X, Y2 - Y, .5 * cl((last - .72) / .28) ** 2); }
  }
  // materia espulsa e getti lungo l'asse
  const EJ = Array.from({ length: 150 }, () => [rnd() * TAU, .5 + rnd() * 3.4, (rnd() - .5) * 1.5, rnd()]);
  function kilonova(a) {
    if (a < 620) { const v = sm(a / 60) * (1 - sm((a - 220) / 400)), L = h * (.2 + 1.2 * out3(a / 300)); for (const d of [-1, 1]) for (let q = R * .7; q < L; q++) { const W2 = 1.5 + q * .05, X = cx - sr * -q * d, Y = cy + cr * -q * d; for (let i = -Math.ceil(W2); i <= W2; i++) { const x = round(X + i * cr), y = round(Y + i * sr), e = (1 - abs(i) / (W2 + 1)) * v * (1 - q / L * .7) * (.8 + .2 * sin(q * .35 - a * .05)); if (e > bay(x, y) * .9) put(x, y, e > .62 ? 0xffffffff : e > .4 ? NSA[3] : NSA[1]); } } }
    if (a < 900) for (const [f, sp, z, k] of EJ) { const d = R * (.4 + sp * out3(a / 900)), [x, y] = plane(d * cos(f + a * .0006), d * sin(f + a * .0006), z * d * .45), c = HEAT[floor(cl(7.9 - a / 130 - k * 1.5, 0, 7))]; if (1.15 - a / 900 > bay(round(x), round(y))) { put(round(x), round(y), c); if (k > .5 && a < 450) { put(round(x) + 1, round(y), c); put(round(x), round(y) + 1, c); put(round(x) + 1, round(y) + 1, c); } } }
    if (a < 330) { const u = a / 330, r = R * (.55 + 1.9 * out3(u)), m = Math.ceil(r); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const d = hypot(i, j) / r, X = cx + i, Y = cy + j; if (d > 1) continue; const v = (1 - d * d) * 1.9 * (1 - u) + .25 * (1 - u) * (d > .8); if (v > bay(X, Y)) put(X, Y, HEAT[min(7, floor(3 + v * 4))]); } }
  }

  function spaceScene(t) {
    const b = t - TM, bh = b > 0, z = still ? 1 : .34 + .66 * out3(b / 380) + .1 * sin(b / 62) * exp(-b / 200), S = bh ? R * .84 * z : .5;   // S: raggio dell'ombra, che nasce vibrando
    const roll = -.16 + .2 * (1 - sm(t / 1700)), travel = still ? .3 : .3 * out3(t / 2600); cr = cos(roll); sr = sin(roll); tilt = .5 - .26 * sm(t / 1700);
    C.set(BG);
    // stelle: tremano al passaggio delle onde, e vicino al buco nero la loro luce viene spostata
    const m = max(w, h) * .62; for (const s of STARS) {
      const zz = ((s.z - travel * .8) % 1 + 1) % 1 * .95 + .05, f = m * .5 / zz, x = s.x * f, y = s.y * f, r = hypot(x, y) || 1, q = r / S, wv = still ? 0 : strain(t - r / CW) * 2.6 * sin(2 * (atan2(y, x) - phase(t - r / CW))), k = (q + sqrt(q * q + 1.6)) / 2 / q + wv / r; if (q * k < 1.04) continue;
      const X = round(cx + x * k), Y = round(cy + y * k); if (X < 0 || Y < 0 || X >= w || Y >= h || (t > TM + 500 || job) && Y > cy + R && Y < cy + R + (window.MILKEX_JOB ? 400 : 170) / P && abs(X - cx) < (window.MILKEX_JOB ? 135 : 100) / P) continue; if (t < 400 && t / 400 < bay(X, Y)) continue;
      if (sin(t * .002 + s.tw) > -.8) { C[Y * w + X] = s.c; if (s.b) { const c = 0xff8f5a6a; put(X - 1, Y, c); put(X + 1, Y, c); put(X, Y - 1, c); put(X, Y + 1, c); } }
    }
    if (!still && b < 1500) web(t);
    if (!bh) return inspiral(t);
    // disco e ombra
    const glow = sm(b / 260) * (1 + .9 * exp(-(((b - 330) / 170) ** 2)) - .16 * sm((b - 650) / 500)), x0 = max(0, floor(cx - S * MX * 1.05)), x1 = min(w - 1, cx + S * MX * 1.05), ry = S * (MY + MX * abs(sr)), y0 = max(0, floor(cy - ry)), y1 = min(h - 1, cy + ry);
    const kx = MW / (2 * MX), ky = MH / (2 * MY), spin = t * .001 + 2.6 * out3(b / 1000);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / S, dy = (y - cy) / S, i = floor((dx * cr + dy * sr + MX) * kx), j = floor((dy * cr - dx * sr + MY) * ky); if (i < 0 || j < 0 || i >= MW || j >= MH) continue; const k = j * MW + i; let v = 0, tr = 1;
      for (let n = 0; n < HIT; n++) { const q = hr[k * HIT + n]; if (!q) break; const a = ha[k * HIT + n], e = (q - RI) / (RO - RI), ri = floor(e * RINGS), ph = a / TAU + 1 + spin * 1.5 / (q * sqrt(q) * .22 + .4) + ri * .37;
        const dop = (1 - .5 * cos(a) / sqrt(q * .5)) ** 2, g = min(1, e * 9) * (1 - e) ** 1.25 * NOISE[ri * NA + (floor(ph * NA) & NA - 1)] * dop * 1.3; v += g * tr; tr *= 1 - cl(g * 1.3, .1, .85); }
      v *= glow; if (hole[k]) C[y * w + x] = 0xff0e0608; if (v > .035) { const c = v * HN + bay(x, y) - .75; if (c >= 0) C[y * w + x] = HEAT[min(HN - 1, floor(c))]; }
    }
    kilonova(still ? 9000 : b);
    if (t < TM + 400 || t >= END) return;   // da END in poi il logo lo disegna logo()
    // l'ombra diventa il disco del logo e la μ si accende a spirale, come luce che riesce
    const n = T.n, c = (n - 1) / 2, a0 = sm((t - TM - 400) / 220), a1 = (t - TM - 520) / 520; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const p = T.d[y * n + x]; if (!p) continue; const dx = x - c, dy = y - c, r = hypot(dx, dy) / c, X = cx + x - c, Y = cy + y - c; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const ring = r > .88; if (a0 < bay(x, y)) continue; const o = ((atan2(dy, dx) / TAU + 1.25 + r * .55) % 1) * .72, q = a1 - o;
      C[Y * w + X] = q > .16 ? p : q > 0 ? (q < .07 ? 0xffffffff : HEAT[6]) : ring ? HEAT[5 + (x + y & 1)] : 0xff26171d; }
  }

  // ==================================================================== chiaro: l'atomo di idrogeno
  function paper() {   // la carta ferma: la stessa griglia di rombi, piatta
    const a = u32("#f6f1e8"), b = u32("#e9e1d3"), y0 = floor(cy + R * .55); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x - cx + 8000, Y = y - y0 + 8000, p = (X + 2 * Y) & 7, q = (X - 2 * Y) & 7; BG[y * w + x] = p < 2 && !(x & 1) || q < 2 && !(x & 1) ? b : a; } }
  // ---------- orbitali con l = n − 1: |ψ|² ∝ r^(2l) e^(−2r/n) · (sin^l θ cos lφ)², in raggi di Bohr. Si estraggono r, θ e φ invertendo
  // le loro distribuzioni; ogni punto usa gli stessi tre numeri casuali in tutti gli orbitali, così nei salti fa la strada più breve.
  // Per ogni punto: posizione, normale (−∇|ψ|²), segno di ψ, e se sta nella superficie che contiene l'85% della probabilità
  const NP = 15000, SCALE = [.235, .19, .127, .087], ORB = [], JUMP = job ? [Infinity, Infinity, Infinity] : [330, 690, 1050], JD = 270, DUST = new Float32Array(NP);
  let FALL = job ? 1e12 : 1420, BORN = job ? 1e12 + 150 : 1570;
  function orbitals() {
    const U = new Float32Array(NP * 3); for (let i = 0; i < NP * 3; i++) U[i] = rnd(); for (let i = 0; i < NP; i++) DUST[i] = rnd();
    const inv = (f, a, b) => { const N = 1600, c = new Float64Array(N + 1), o = new Float32Array(513); for (let i = 0; i < N; i++) c[i + 1] = c[i] + f(a + (i + .5) / N * (b - a)); for (let i = 0, j = 0; i <= 512; i++) { const q = i / 512 * c[N]; while (j < N - 1 && c[j + 1] < q) j++; o[i] = a + (j + cl((q - c[j]) / (c[j + 1] - c[j] || 1))) / N * (b - a); } return u => { const x = u * 512, i = min(511, floor(x)); return o[i] + (o[i + 1] - o[i]) * (x - i); }; };
    for (let n = 1; n <= 4; n++) { const l = n - 1, S = SCALE[l], o = { p: new Float32Array(NP * 3), q: new Float32Array(NP * 3), s: new Int8Array(NP), v: new Uint8Array(NP) }, D = new Float32Array(NP);
      const fr = inv(r => r ** (2 * n) * exp(-2 * r / n), 0, 8 * n + n * n), fc = inv(c => (1 - c * c) ** l, -1, 1), fp = inv(f => cos(l * f) ** 2, 0, TAU);
      for (let i = 0; i < NP; i++) { const j = i * 3, r = fr(U[j]), c = fc(U[j + 1]), f = fp(U[j + 2]), s = sqrt(1 - c * c), x = r * s * cos(f), y = r * s * sin(f), z = r * c;
        let a = 1, b = 0; for (let k = 1; k < l; k++) { const q = a * x - b * y; b = a * y + b * x; a = q; } const v = l ? a * x - b * y : 1, k = -2 / (n * r + 1e-6);   // a + ib = (x + iy)^(l−1), v = Re (x + iy)^l
        let gx = -k * x, gy = -k * y, gz = -k * z; if (l) { gx -= 2 * l * a / v; gy += 2 * l * b / v; } const m = hypot(gx, gy, gz) || 1;
        D[i] = v * v * exp(-2 * r / n); o.p[j] = x * S; o.p[j + 1] = y * S; o.p[j + 2] = z * S; o.q[j] = gx / m; o.q[j + 1] = gy / m; o.q[j + 2] = gz / m; o.s[i] = v < 0 ? -1 : 1; }
      const lim = D.slice().sort()[floor(NP * .15)]; for (let i = 0; i < NP; i++) o.v[i] = D[i] > lim || DUST[i] < .07 ? 1 : 0; ORB.push(o); }
  }
  const RP = ["#7d300b", "#a8450f", "#d2601f", "#ee8743", "#ffb67a", "#ffe3c8"].map(u32), RN = ["#351a70", "#4d2b96", "#6a43c0", "#8c67e2", "#b498f3", "#e3d8fd"].map(u32), SHD = u32("#d8cfc3"); let ZB = null;
  function cloud(t) {
    if (!ZB || ZB.length !== w * h) ZB = new Float32Array(w * h); ZB.fill(-1e9);
    let k = 0; while (k < 3 && t > JUMP[k]) k++; const o = ORB[k], O = ORB[max(0, k - 1)], u = k ? cl((t - JUMP[k - 1]) / JD) : 1, back = u - 1, e = 1 + 2.2 * back ** 3 + 1.2 * back ** 2;
    const born = out3(t / 300), fall = sm((t - FALL) / (BORN - FALL)), G = min(R, w * .225) * born * (1 - .86 * fall), a = .35 + t * .0011 + fall * 2.4, ti = 1.08 - .52 * sm((t - 350) / 900), ca = cos(a), sa = sin(a), ct = cos(ti), st = sin(ti), ro = -.2, cr = cos(ro), sr = sin(ro), fy = cy + R * 1.75, lit = fall * .5, big = G > R * .4 ? 2 : 1;
    for (let i = 0; i < NP; i++) { const v = u * .999 > .2 + DUST[i] * .5 ? o : O; if (!v.v[i]) continue;
      const j = i * 3, x = O.p[j] + (o.p[j] - O.p[j]) * e, y = O.p[j + 1] + (o.p[j + 1] - O.p[j + 1]) * e, z = O.p[j + 2] + (o.p[j + 2] - O.p[j + 2]) * e, nx = O.q[j] + (o.q[j] - O.q[j]) * u, ny = O.q[j + 1] + (o.q[j + 1] - O.q[j + 1]) * u, nz = O.q[j + 2] + (o.q[j + 2] - O.q[j + 2]) * u;
      // giro attorno all'asse dell'orbitale, poi inclinazione verso chi guarda, poi un filo di sbieco
      const x1 = x * ca - y * sa, y1 = x * sa + y * ca, yv = y1 * ct - z * st, zv = y1 * st + z * ct;
      if (i % 3 === 0) { const X = round(cx + x1 * G), Y = round(fy + zv * G * .2); if (X >= 0 && X < w && Y >= 0 && Y < h && (X + Y & 1) && ZB[Y * w + X] < -1e8) C[Y * w + X] = SHD; }
      const n1 = nx * ca - ny * sa, m1 = nx * sa + ny * ca, nv = m1 * ct - nz * st, nw = m1 * st + nz * ct, ps = 1 + zv * .16, X = round(cx + (x1 * cr - yv * sr) * G * ps), Y = round(cy + (x1 * sr + yv * cr) * G * ps);
      const li = 1.9 + 2.5 * (-.5 * n1 - .62 * nv + .6 * nw) + zv * .6 + lit * 4, K = v.s[i] < 0 ? RN : RP;
      for (let b = 0; b < big; b++) for (let c = 0; c < big; c++) { const px = X + c, py = Y + b; if (px < 0 || py < 0 || px >= w || py >= h) continue; const id = py * w + px; if (zv < ZB[id]) continue; ZB[id] = zv; C[id] = K[cl(floor(li + bay(px, py)), 0, 5)]; } }
  }
  // un fotone: un pacchetto d'onda lungo la direzione a, con il centro a distanza d dal nucleo
  function photon(a, d, c, wl) { const ux = cos(a), uy = sin(a), L = R * .85; for (let s = -L; s <= L; s += .25) { const q = d + s; if (q < 0) continue; const g = exp(-s * s / (L * L) * 3.4), o = sin(s / (wl * R) * TAU) * R * .2 * g, X = round(cx + ux * q - uy * o), Y = round(cy + uy * q + ux * o); put(X, Y, c); if (g > .25) { put(X + 1, Y, c); put(X, Y + 1, c); put(X + 1, Y + 1, c); } } }
  function quantumScene(t) {
    C.set(BG); const V = u32("#5b34a8"), A = u32("#db6a2c");
    if (t < BORN) {
      const ph = [[-2.75, V, .3], [-.35, A, .42], [2.7, V, .56]];
      cloud(t); JUMP.forEach((j, i) => { const q = (j + 20 - t) / 260; if (q > 0 && q < 1) photon(ph[i][0], q * R * 4.2, ph[i][1], ph[i][2]); });
    }
    // ritorno al livello più basso, a cascata: un fotone per ogni gradino sceso
    [[-2.2, V, .56, 0], [.25, A, .42, 45], [2.25, V, .3, 90]].forEach(([a, c, wl, d]) => { const q = (t - FALL - 40 - d) / 420; if (q > 0 && q < 1) photon(a, R * (.6 + 5.6 * q), c, wl); });
    const fl = (t - BORN + 50) / 380; if (fl > 0 && fl < 1) { const r = R * (.3 + 2.1 * out3(fl)), th = R * .34 * (1 - fl), m = Math.ceil(r); for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const d = r - hypot(x, y); if (d < 0) continue; const X = cx + x, Y = cy + y; if (d < th ? (1 - d / th) * (1.25 - fl) > bay(X, Y) : fl < .3 && (1 - fl / .3) > bay(X, Y)) put(X, Y, d < th ? (d < th * .35 ? V : A) : 0xffffffff); } }
    if (t < BORN - 30) return;
    const u = cl((t - BORN + 30) / (END - BORN + 30)), b = out3(u), y = round(cy - R * .28 * sin(PI * min(1, u * 1.35))), rr = R * (.16 + .84 * out3(u * 1.7)), ang = still ? 0 : (1 - b) * PI * 6;
    // ombra a terra
    const sh = cy + R + 5, sw = R * (.35 + .4 * b); for (let j = -2; j <= 2; j++) for (let i = -round(sw); i <= sw; i++) { const e = 1 - (i / sw) ** 2 - (j / 2.6) ** 2, X = cx + i, Y = sh + j; if (e * .75 * sm(u * 2) > bay(X, Y) && X >= 0 && X < w && Y >= 0 && Y < h) C[Y * w + X] = 0xffb9c6cf; }
    if (t > END + 60) orbit(t - END - 60, true);
    if (t < END) coin(cx, y, rr, ang, u);   // da END in poi lo disegna logo()
  }
  // il logo come una moneta spessa che gira attorno all'asse verticale
  function coin(X0, Y0, r, a, u) {
    const n = T.n, c = (n - 1) / 2, ca = cos(a), sa = sin(a), th = r * .2, off = sa * th / 2, f = ca >= 0 ? 1 : -1, e1 = 0xff40252e, e2 = 0xff8a4f6a, e3 = 0xff4fa0f2, gl = (u * 5 % 1) * 3 - 1.5;
    for (let j = -floor(r); j <= r; j++) { const Y = Y0 + j; if (Y < 0 || Y >= h) continue; const hw = sqrt(max(0, r * r - j * j)), fw = hw * abs(ca), A = abs(off);
      for (let i = -Math.ceil(fw + A); i <= fw + A; i++) { const X = X0 + i; if (X < 0 || X >= w) continue; const fxx = i - off * f;
        if (abs(fxx) <= fw && fw > .5) { const s = fxx / ca, p = T.d[(round(j / r * c + c)) * n + min(n - 1, max(0, round(s * f / r * c + c)))]; if (p) { C[Y * w + X] = u < .98 && abs(s / r + j / r * .5 - gl) < .13 && bay(X, Y) < .8 ? 0xffffffff : p; continue; } }
        if (abs(off) < .5) continue; C[Y * w + X] = (j & 3) === 0 ? e1 : abs(j) < r * .3 && (X & 1) ? e3 : e2; } } }
  // elettrone in orbita: la metà lontana passa dietro al logo, quella vicina davanti
  function orbit(tt, back) {
    const a = tt * .0034, rx = R * 1.52, ry = R * .46, rot = -.45, f = sm(tt / 500), pt = b => { const x = cos(b) * rx, y = sin(b) * ry; return [round(cx + x * cos(rot) - y * sin(rot)), round(cy + x * sin(rot) + y * cos(rot))]; };
    const dot = (x, y, z, c) => { if (back) { for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) put(x + i, y + j, u32(c)); } else { fx.fillStyle = c; fx.fillRect(x * P * D, y * P * D, z * P * D, z * P * D); } };
    for (let i = 0; i < 64; i++) { const b = i / 64 * TAU; if (sin(b) < 0 !== back || i / 64 > f) continue; const [x, y] = pt(b); dot(x, y, 1, back ? "#b9a2e8" : "#9a78e4"); }
    for (let i = 9; i >= 0; i--) { const b = a - i * .055; if (sin(b) < 0 !== back) continue; const [x, y] = pt(b); if (i) dot(x, y, i < 4 ? 2 : 1, i < 3 ? "#ffb26e" : i < 6 ? "#f0884a" : "#f7c49c"); else { dot(x - 1, y, 4, "#b5501a"); dot(x, y - 1, 2, "#b5501a"); dot(x, y + 3, 2, "#b5501a"); dot(x, y, 2, "#ff9a4f"); dot(x, y, 1, "#fff3d6"); } }
  }

  // ==================================================================== regia
  let END = job ? Infinity : 2400;
  function follow(t) {   // l'avanzamento decide quando arrivano i fotoni e quando si fondono le stelle
    if (dark) { if (job.done && END === Infinity && t > 900) { QF = HQ[(hi - 1) & HN2 - 1]; TM = t + FIN; END = TM + 1000; } advance(t); if (t < TM) PM = HP[(hi - 1) & HN2 - 1]; return; }
    for (let i = 0; i < 3; i++) if (JUMP[i] === Infinity && (job.done || job.p >= (i + 1) / 4)) JUMP[i] = max(t + 260, i ? JUMP[i - 1] + 360 : 330);
    if (job.done && END === Infinity) { FALL = max(t, JUMP[2] + 420); BORN = FALL + 150; END = BORN + 830; }
  }
  function logo(t) {   // da END in poi il logo resta a pixel, uguale all'ultimo fotogramma della scena
    fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, fv.width, fv.height); if (t < END) return; const s = (R * 2 + 1) * P * D;
    fx.imageSmoothingEnabled = false; fx.drawImage(T.c, (cx - R) * P * D, (cy - R) * P * D, s, s);
    if (!dark && !still && t > END + 60) orbit(t - END - 60, false);
  }
  function open(u) {   // l'app è pronta: la scena si apre dal centro
    const m = hypot(max(cx, w - cx), max(cy, h - cy)) + 24, r = m * u ** 1.7, th = 10 + 16 * u, A = dark ? HEAT[6] : u32("#e8742f"), B = dark ? HEAT[2] : u32("#7a4fd0");
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = r - hypot(x - cx, y - cy); if (d < 0) continue; C[y * w + x] = d / th > bay(x, y) ? 0 : d < th * .4 ? A : B; }
    fx.globalCompositeOperation = "destination-out"; fx.beginPath(); fx.arc((cx + .5) * P * D, (cy + .5) * P * D, r * P * D, 0, TAU); fx.fill(); fx.globalCompositeOperation = "source-over";   // il logo se ne va con l'apertura
  }
  let t0 = 0, last = 0, cost = 0, o0 = 0, drawn = "";
  function frame(now) {
    if (!sp.isConnected) { removeEventListener("resize", size); return; }
    requestAnimationFrame(frame);
    if (!sp.classList.contains("go")) return; if (!t0) { setup(); t0 = performance.now(); place(); if (!dark) paper(); }
    const gone = sp.classList.contains("out"); if (gone && !o0) o0 = now; if (now - last < (cost > 11 ? 30 : 14)) return; last = now;
    if (still) { const k = w + "x" + h + gone; if (k === drawn) return; drawn = k; if (gone) { cv.style.opacity = fv.style.opacity = 0; return; } }
    const p0 = performance.now(), t = still ? 9000 : max(0, now - t0); if (job) follow(t); dark ? spaceScene(t) : quantumScene(t); logo(t); if (gone) open(cl((now - o0) / 440)); ctx.putImageData(im, 0, 0); cost += (performance.now() - p0 - cost) * .15; if (!still && !window.MILKEX_JOB && ++n > 8 && cost > 45 && !gone) calm();
  }
  // I calcoli partono solo con la classe "go", cioè quando l'app è già caricata: prima la terrebbero ferma. Sui dispositivi lenti
  // la scena diventa un'immagine sola, così il resto dell'avvio non aspetta.
  let n = 0;
  function calm() { still = true; const c = document.createElement("style"); c.textContent = "#splash .sp-name,#splash .sp-sub,#splash .sp-bar,#splash .sp-msg{animation:none!important;opacity:1!important}"; document.head.append(c); }
  function setup() { const p = performance.now(); dark ? geodesics() : orbitals(); size(); addEventListener("resize", size); if (!still && !window.MILKEX_JOB && performance.now() - p > 700) calm(); }
  requestAnimationFrame(frame);
  // telefono e MILKeX Games: se dopo 12 secondi l'app non è partita (rete interrotta, copia vecchia rovinata) si può ricaricare da capo
  if (window.ROOT) setTimeout(() => {
    if (!sp.isConnected || sp.classList.contains("go")) return;
    const b = document.createElement("div"); b.setAttribute("role", "alert");
    b.style.cssText = "position:fixed;left:24px;right:24px;bottom:calc(40px + env(safe-area-inset-bottom,0px));z-index:3;text-align:center;font:15px/1.5 system-ui,sans-serif";
    b.innerHTML = '<p style="margin:0 0 12px">Il caricamento non va avanti. Controlla la connessione e riprova.</p><button type="button" style="min-height:44px;padding:0 22px;border:0;border-radius:8px;font:500 15px system-ui,sans-serif;background:' + (dark ? "#f2914f;color:#1d1222" : "#b8511a;color:#fffcf6") + '">Ricarica</button>';
    b.querySelector("button").onclick = async () => {   // solo i file dell'app in cache: partite e impostazioni restano 
      try { if (!(await fetch("version.txt?t=" + Date.now(), { cache: "no-store" })).ok) throw 0;   // senza rete le copie salvate sono l'unico modo di aprire l'app
        for (const k of await caches.keys()) if (k === "milkex-mobile-shell" || k.startsWith("milkex-games-") && window.MX_GAMES) await caches.delete(k); for (const r of await navigator.serviceWorker.getRegistrations()) if (new URL("./", location.href).href === r.scope) await r.unregister(); } catch (e) { }
      location.reload(); };
    sp.append(b);
  }, 12000);
})();
