/* MILKeX: la scena della home, in pixel 3D. Fa vedere i progetti veri: ogni progetto è un bidone del latte, vicino se l'hai toccato da poco, lontano se è fermo da tempo.
   Chiaro: il pascolo è la buca di potenziale di un oscillatore armonico, V = ½ k r². I gradoni stanno alle altezze Eₙ = ħω(n + ½), tutte uguali tra loro, e il bordo
   di ciascuno è il punto di inversione classico, dove V(r) = Eₙ: rₙ ∝ √(2n + 1). Gradone = ultime 24 ore, 7 giorni, 30 giorni, prima.
   Scuro: i bidoni girano attorno a un buco nero di Schwarzschild su quattro orbite, le stesse quattro fasce di tempo; velocità di Keplero, con lo stesso orologio del gas del disco.
   Un pixel della scena vale 2 pixel dello schermo, uguale per tutto. I solidi li fa MX_F3D, la mucca MX_COW3 (attraverso MX_COW, così tiene i vestiti).
   Il terreno e le geodetiche si calcolano una volta; a ogni fotogramma si copiano, e si ridisegnano solo la mucca, il disco e i bidoni in orbita.
   MX_HOME → { set(lista, opzioni), hot(id) } + i punti che servono a milk-cow.js */
(() => {
  // LABO: nel laboratorio di Mimì e Mumù lo stesso pascolo, senza bidoni, riempie la finestra e fa da palco (MX_GRADONI). Lì la mucca la disegna sempre milk-cow.js
  let box = document.getElementById("scene"); const LABO = !box && !!window.MX_PLAYGROUND, HOST = document.getElementById("mxhost") || document.body; if (!box && !LABO) return;
  if (LABO) { box = document.createElement("div"); box.style.cssText = "position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none"; box.hidden = true; HOST.append(box); }
  const { sin, cos, PI, exp, hypot, atan2, abs, min, max, floor, ceil, round, sqrt, log } = Math, TAU = PI * 2, DAY = 86400; let P = 2;
  const root = document.documentElement, dark = () => root.dataset.theme === "dark", F3 = () => window.MX_F3D;
  const RCL = root.classList, still = () => RCL.contains("noanim") || RCL.contains("bgstill") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); box.prepend(cv); const ctx = cv.getContext("2d");
  const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), pack = p => (0xff000000 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0, u32 = s => pack(rgb(s)), mix = (a, b, k) => a.map((v, i) => round(v + (b[i] - v) * k));
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(b => (b + .5) / 16), bay = (x, y) => B4[(y & 3) << 2 | x & 3], cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const INK = [26, 20, 36], WH = [255, 255, 255], ramp = (l, d) => { const L = rgb(l), D = rgb(d); return [mix(D, INK, .5), D, mix(L, D, .5), L, mix(L, WH, .36), mix(L, WH, .74)].map(pack); };   // gli stessi sei toni di MX_F3D
  const LI = [.46, .62, .636];   // la luce: da destra, dall'alto e da davanti (y verso l'alto)
  const now = () => Date.now() / 1000, zone = s => s < DAY ? 0 : s < 7 * DAY ? 1 : s < 30 * DAY ? 2 : 3;
  const NAMES = ["ultime 24 ore", "7 giorni", "30 giorni", "prima"];

  let w = 0, h = 0, tel = false, K = 1, rise = 0, theme = "", list = [], items = [], opt = {}, hotId = null, bg = null, cow = null, seenT = 0, inView = true;
  const S = window[LABO ? "MX_GRADONI" : "MX_HOME"] = { on: true, pose: null, away: false, times: {} };

  // ---------------------------------------------------------------- il bidone del latte: corpo, spalla, collo, coperchio e due manici; la fascia ha i colori dei tag
  function can(M, A, o) {
    const { mat, loft, limb, ell, RY, RX, RZ, T } = A, d = dark(), me = d ? mat("#d9d3ee", "#5f5490", 1) : mat("#f1edf7", "#8d82ad", 1), md = mat(d ? "#8f86b8" : "#a79dc4", d ? "#453b70" : "#5f5582"), Q = RY(RX(M, o.pitch ?? -.24), o.yaw || 0);
    const N = o.lie ? T(RZ(Q, -PI / 2), 9.6, 13, 0) : Q, tg = o.cols || [], band = tg.map(c => mat(c)), dk = mat("#2b2238", "#17111f");
    const paint = (a, y) => { if (band.length === 1 && y > -13.6 && y < -6.2) return band[0]; if (band.length > 1) { if (y > -14.6 && y < -10.2) return band[0]; if (y > -9.4 && y < -5) return band[1]; } return y > -2 || y < -17.2 && y > -18.4 ? md : 0; };
    loft(N, [[0, 0, .01, .01], [-.01, 0, 9.4, 9.4], [-1.2, 0, 9.9, 9.9], [-17, 0, 9.9, 9.9], [-19.4, 0, 9.2, 9.2], [-22.6, 0, 6.6, 6.6], [-24, 0, 5.9, 5.9], [-26.4, 0, 5.9, 5.9]], 18, me, paint);
    if (o.lie) { ell(N, 0, -26.6, 0, 5.4, .8, 5.4, dk); }
    else loft(N, [[-26, 0, 7.4, 7.4], [-27.8, 0, 7.4, 7.4], [-28.6, 0, 6.2, 6.2], [-29, 0, 2.4, 2.4], [-30.8, 0, 2, 2], [-31, 0, .01, .01]], 16, me);
    for (const s of [-1, 1]) limb(N, [[0, -16.4, s * 9.6], [0, -17, s * 12.6], [0, -21.4, s * 12.2], [0, -22.4, s * 7.6]], [1.15, 1.15, 1.15, 1.15], md);
  }
  const lid = (M, A) => { const { mat, ell, RX, RZ } = A, Q = RZ(RX(M, -.42), .08); ell(Q, 0, 0, 0, 8.6, 1.5, 8.6, mat("#f1edf7", "#8d82ad", 1), (u, v, w) => { const q = u * u + w * w; return q > .5 && q < .68 ? mat("#a79dc4", "#5f5582") : 0; }); ell(Q, 0, -2.6, 0, 2.5, 2, 2.5, mat("#a79dc4", "#5f5582", 1)); };
  const SPR = new Map();   // le stesse figure non si rifanno
  function sprite(key, s, fn, o = {}) {
    const k = [theme, key, s.toFixed(2)].join("|"); let f = SPR.get(k); if (f) return f; if (SPR.size > 260) SPR.clear();
    F3().rim(theme === "dark" ? "#b79af0" : "#fff0d2"); const b = F3().prop(ceil(80 * s), ceil(64 * s) + 4, round(40 * s), round(44 * s), s, fn, { th: 2.4, ...o }); F3().rim("");
    // la stessa sagoma in viola: accesa, il bidone ha un contorno di due pixel
    const c = document.createElement("canvas"); c.width = b.w + 4; c.height = b.h + 4; const x = c.getContext("2d"); for (const [i, j] of [[0, 2], [4, 2], [2, 0], [2, 4], [1, 1], [3, 1], [1, 3], [3, 3]]) x.drawImage(b.c, i, j);
    x.globalCompositeOperation = "source-in"; x.fillStyle = theme === "dark" ? "#c4a8ff" : "#6a42c0"; x.fillRect(0, 0, c.width, c.height); b.on = c; SPR.set(k, b); return b;
  }
  const canOf = (it, s, yaw) => sprite("c" + it.cols.join() + (yaw ?? it.yaw).toFixed(2), s, (M, A) => can(M, A, { cols: it.cols, yaw: yaw ?? it.yaw, pitch: theme === "dark" ? -.2 : -.24 }));

  // ================================================================ CHIARO: la buca
  const R_ = [1, sqrt(3), sqrt(5), sqrt(7)], ZC = 420;
  let DE = 13.4, HC = 110, AX = 118, AZ = 88, F = 630, cx = 0, hor = 0, zf = 30, G = null;
  const proj = (x, y, z) => { const s = F / (ZC - z); return [cx + x * s, hor + (HC - y) * s, s]; };
  const TOP = ramp("#f8dcae", "#d08f62"), TOP2 = ramp("#fbe8c8", "#dda87c"), WALL = ramp("#c9b4ec", "#7f61bd"), LIP = ramp("#f0a467", "#a8522a"), CUT = ramp("#a98fdb", "#5c429c"), SUN = ramp("#ffdcae", "#f3a568");
  const TUFT = [u32("#d98448"), u32("#8a63d8"), u32("#fff6e2")];
  function ground() {
    const n = w * h; G = { m: new Uint8Array(n), t: new Float32Array(n), x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n) };
    const rx2 = 1 / (AX * AX), rz2 = 1 / (AZ * AZ);
    for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
      const dx = (X + .5 - cx) / F, dy = -(Y + .5 - hor) / F, i = Y * w + X; let best = 1e9, m = 0, lv = 0;
      if (dy < 0) for (let k = 0; k < 4; k++) {   // i ripiani
        const t = (k * DE - HC) / dy, x = dx * t, z = ZC - t; if (t >= best || t < 0 || z > zf) continue; const q = x * x * rx2 + (z < 0 ? z * z * rz2 : 0);
        if (q <= 2 * k + 1 && q > 2 * k - 1) { best = t; m = 1; lv = k; }
      }
      for (let k = 0; k < 3; k++) {   // le alzate: cilindri ellittici, e verso chi guarda due pareti dritte
        const e = 2 * k + 1, a = dx * dx * rx2 + rz2, b = -ZC * rz2, c = ZC * ZC * rz2 - e, D = b * b - a * c; let t = -1;
        if (D > 0) { t = (-b + sqrt(D)) / a; if (ZC - t > 0) t = -1; }
        if (t < 0 && dx) { t = AX * R_[k] / abs(dx); if (ZC - t < 0 || ZC - t > zf) t = -1; }
        if (t > 0 && t < best) { const y = HC + dy * t; if (y >= k * DE && y <= (k + 1) * DE) { best = t; m = 2; lv = k; } }
      }
      { const t = ZC - zf, y = HC + dy * t, q = (dx * t / AX) ** 2, l = q <= 1 ? 0 : q <= 3 ? 1 : q <= 5 ? 2 : 3; if (t < best && y < l * DE) { best = t; m = 3; lv = l; } }   // il taglio davanti: la sezione della buca
      if (!m) continue; const x = dx * best, y = HC + dy * best, z = ZC - best; G.x[i] = x; G.y[i] = y; G.z[i] = z; let nx = 0, ny = 0, nz = 0;
      const an = atan2(x / AX, -min(0, z) / AZ + 1e-6), q = sqrt(x * x * rx2 + (z < 0 ? z * z * rz2 : 0));
      if (m === 1) { ny = 1; } else if (m === 2) { nx = -x * rx2; nz = z < 0 ? -z * rz2 : 0; const l = hypot(nx, nz) || 1; nx /= l; nz /= l; } else nz = 1;
      let t = 2.05 + 2.05 * (nx * LI[0] + ny * LI[1] + nz * LI[2]);
      if (m === 1) { const inn = lv ? R_[lv - 1] : 0, out = R_[lv]; t += .25 * sin(x * .05 + z * .09) + .18 * sin(x * .13 - z * .05 + lv); if (out - q < .1 && lv < 3) t -= .9 * (1 - (out - q) / .1); if (lv && q - inn < .035) { m = 5; t += .7; } }
      if (m === 2) { const u = (lv + 1) * DE - y, fr = 2.1 + 1.5 * sin(an * 31 + lv * 2) * sin(an * 13 + 1) + 1.6 * hash(floor(an * 90), lv); if (u < fr) { m = 4; t = u > fr - 1 ? t - 1.1 : t + .2; } else { t -= .16 * floor(u / 4.6) + (u < fr + 1.4 ? .7 : 0); if (hash(X >> 1, Y) > .975) t -= .9; } }
      if (m === 3) { const u = lv * DE - y, fr = 1.6 + 1.3 * hash(floor(x * .8), 3); t += u < fr ? .3 : -.42 * floor((u + 1.2 * sin(x * .06)) / 4.6) - (hash(X >> 1, Y) > .97 ? .8 : 0); if (u < fr) m = 4; }
      G.m[i] = m; G.t[i] = t;
    }
  }
  // ombre vere: dal punto del terreno si va verso la luce e si guarda se c'è un bidone (cilindro) o la mucca (ellissoide)
  function shadeGround(sh) {
    const im = new ImageData(w, h), d = new Uint32Array(im.data.buffer), MT = [0, TOP, WALL, CUT, LIP, TOP2], lx = LI[0] / LI[1], lz = LI[2] / LI[1], n = w * h;
    sunAndHills(d);
    for (let i = 0; i < n; i++) {
      const m = G.m[i]; if (!m) continue; let t = G.t[i]; const x = G.x[i], y = G.y[i], z = G.z[i], X = i % w, Y = i / w | 0;
      if (m !== 3) for (const o of sh) {
        const ox = o.x - x, oz = o.z - z; if (ox < -o.r - 4 || ox > 50 || abs(oz) > 60) continue;
        const u = (ox * lx + oz * lz) / (lx * lx + lz * lz), g = hypot(ox - lx * u, oz - lz * u); if (g > o.r) continue;
        const c = sqrt(o.r * o.r - g * g) / hypot(lx, lz), a = y + u - c, b = y + u + c; if (b > o.y0 && a < o.y1 && b > y) { t -= 1.35; break; }
      }
      const tone = cl(floor(t + bay(X, Y) * .5 + .25), 0, 5); d[i] = MT[m][tone];
      if (m === 1) { const q = hash(X * 3 + 1, Y * 7 + 5); if (q > .9977 && X > 1 && Y > 2) { const c = TUFT[floor(hash(X, Y) * 2.4)]; d[i] = c; if (G.m[i - w - 1] === 1) d[i - w - 1] = c; if (q > .9986 && G.m[i - w + 1] === 1) d[i - w + 1] = c; } }
    }
    bg = document.createElement("canvas"); bg.width = w; bg.height = h; bg.getContext("2d").putImageData(im, 0, 0);
  }
  function sunAndHills(d) {
    const base = proj(0, 3 * DE, -AZ * R_[3])[1], page = rgb("#f6f1e8");
    if (LABO ? !S.cielo : !tel && (rise || opt.empty) && !(opt.fine && h < 210)) { const X0 = round(w * .885), Y0 = round(base - 34 * K), r = 25 * K;   // il sole: una sfera, con la stessa luce del resto
      for (let y = max(0, floor(Y0 - r)); y < min(h, Y0 + r); y++) for (let x = floor(X0 - r); x < min(w, X0 + r); x++) { const a = (x + .5 - X0) / r, b = (y + .5 - Y0) / r, q = a * a + b * b; if (q > 1) continue; const t = 2.3 + 2.3 * (a * .46 - b * .62 + sqrt(1 - q) * .636); d[y * w + x] = SUN[cl(floor(t + bay(x, y) * .5 + .25), 1, 5)]; } }
    const HL = [[mix(page, rgb("#c9b4ec"), .34), mix(page, rgb("#a98fdb"), .42), .86, 17, 0], [mix(page, rgb("#c9b4ec"), .62), mix(page, rgb("#a98fdb"), .7), 1.6, 9, 2]];
    for (const [a, b, f, am, ph] of HL) { const A = pack(a), B = pack(b); for (let x = 0; x < w; x++) { const u = x / w, v = (sin(u * 5.2 * f + ph + 3.6) * .6 + sin(u * 9.1 * f + ph * 2) * .4 + .55) * (.25 + .75 * u), top = round(base - (am * v + 1) * K); for (let y = max(0, top); y < h; y++) if (!G.m[y * w + x]) d[y * w + x] = (y - top) / (22 * K) + (1 - u) * .2 > bay(x, y) ? A : B; else break; } }
  }
  // ---------------------------------------------------------------- telefono, sotto l'elenco: niente pascolo, Mimì sta per terra e i suoi livelli sono le righe dei progetti
  const righe = () => !LABO && tel && theme === "light" && !!opt.fine;
  function prato() {
    items = []; S.zl = []; S.more = [0, 0, 0, 0]; cow = { X: round(w * .3), Y: h - 5, R: 1.05, x: 0, z: 0 }; bg = document.createElement("canvas"); bg.width = w; bg.height = h;
  }
  const suRighe = () => {   // dal basso in su; se le righe in vista sono meno di quattro, i livelli che mancano stanno nello spazio vuoto sotto
    const r = box.getBoundingClientRect(), x = r.left + cow.X * P, y0 = r.top - rise + cow.Y * P, ys = [...document.querySelectorAll("#list tr")].map(e => e.getBoundingClientRect().bottom - 1).filter(y => y < y0 - 40 && y > 53 + 50 * cow.R * P).sort((a, b) => b - a).slice(0, 4), m = 4 - ys.length, low = ys.length ? ys[0] : max(160, y0 - 260);
    const mezzo = Array.from({ length: m }, (_, i) => y0 - (y0 - low) * (i + 1) / (m + (ys.length ? 1 : 0))), G = [y0, ...mezzo, ...ys].map(y => ({ x, y, k: 1 })); G.righe = [r.left + 12, r.right - 12]; return G;
  };
  function dimsLight() {
    COL.clear();
    const big = !!opt.empty; cx = w * .5; K = tel ? (big ? min(1, h / 119) : .66) : cl(w / 588, .84, 1.06) * (big ? min(1.5, h / 178) : 1); F = 630 * K; AX = 118 * (w / 588) / K * (tel ? 1.16 : 1) * (big ? 1.18 : 1); zf = 30;
    hor = h - (HC + 3.5) * F / (ZC - zf);   // il taglio davanti sta sul bordo dell'elenco
  }
  const COL = new Map(), memo = (k, f) => { let v = COL.get(k); if (v === undefined) COL.set(k, v = f()); return v; };   // le colonne già cercate
  const onStep = (lv, X) => memo("s" + lv + "," + X, () => {   // il punto del gradone lv che sullo schermo cade alla colonna X
    const r = lv ? (R_[lv] + R_[lv - 1]) / 2 : .5; let b = null, e = 1e9; for (let a = -1.5; a <= 1.5; a += .01) { const x = AX * r * sin(a), z = -AZ * r * cos(a), q = proj(x, lv * DE, z), k = abs(q[0] - X); if (k < e) { e = k; b = { x, y: lv * DE, z, X: q[0], Y: q[1], s: q[2] }; } } return b; });
  const wallAt = (lv, X) => memo("w" + lv + "," + X, () => { let b = 0, e = 1e9; const r = R_[lv - 1]; for (let a = -1.5; a <= 1.5; a += .01) { const q = proj(AX * r * sin(a), (lv - .5) * DE, -AZ * r * cos(a)), k = abs(q[0] - X); if (k < e) { e = k; b = q[1]; } } return b; });

  // ---------------------------------------------------------------- dove stanno i bidoni e le targhe: niente si copre
  const hit = (a, b, m = 0) => a[0] < b[2] + m && b[0] < a[2] + m && a[1] < b[3] + m && b[1] < a[3] + m, area = (a, b) => max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]));
  const big_ = () => !!opt.empty;   // sotto l'elenco o da sola: tutto in proporzione all'altezza che trova
  function layoutLight() {
    const T = [[], [], [], []], cap = w < 440 ? [2, 1, 1, 2] : [3, 2, 3, 3], t0 = now(); let tot = 0; items = []; S.more = [0, 0, 0, 0];
    for (const p of [...list].sort((a, b) => b.t - a.t)) { const z = zone(t0 - p.t); if (tel ? tot < 3 : T[z].length < cap[z]) { T[z].push(p); tot++; } else S.more[z]++; }
    const R = big_() ? min(tel ? 1.5 : 2.25, h / 78) : 1.5 * K, cX = round(tel ? w * (opt.empty ? .34 : .19) : opt.empty ? w * .5 : w * (w < 440 ? .215 : .172)), cz = -6, q = proj(0, 0, cz); cow = { X: cX, Y: round(q[1]) + 1, R: tel && !opt.empty ? 1.05 : R, x: (cX - cx) / q[2], z: cz };
    const busy = opt.empty ? [] : [[0, 0, tel ? w : 294, rise / P + 5], [cow.X - 34 * cow.R, cow.Y - 50 * cow.R, cow.X + 40 * cow.R, cow.Y + 3]], L0 = 12, pads = [];
    zones(); for (const e of S.zl) pads.push(e.r); busy.push(...pads);
    // ognuno prova tutte le colonne del suo gradone; quattro giri, così anche i primi si spostano se danno fastidio agli altri
    const Q = [0, 3, 2, 1].flatMap(lv => T[lv].map((p, i) => ({ ...p, lv, i, n: T[lv].length, yaw: .5 + (i * 1.3 + lv) % 1.2 }))), ZF = tel ? [-8, -44, -78] : [4, -34];
    for (let pass = 0; pass < 4; pass++) for (const it of Q) {
      const { lv, i, n } = it, lw = it.lw / P, a = lv === 0 ? (tel ? w * .5 : cow.X + 70 * cow.R) : w * (tel ? .3 : .2), b = w - 10 - lw / 2, id = lv === 0 ? a + (b - a) * (n === 1 ? .22 : (i + .06) / (n - .55)) : a + (b - a) * ((i + (lv & 1 ? .62 : .2)) / n), rest = [...busy, ...Q.flatMap(o => o !== it && o.me ? o.me : [])]; let best = null, bc = 1e9;
      const x0 = tel ? 6 + lw / 2 : max(10 + lw / 2, a - 50); for (let X = x0; X <= b; X += 4) for (const zz of lv ? [0] : ZF) for (const up of tel ? [0, 1] : [0]) {
        let o; if (lv) o = onStep(lv, X); else { const k = proj(0, 0, zz); o = { x: (X - cx) / k[2], y: 0, z: zz, X, Y: k[1], s: k[2] }; } if (abs(o.X - X) > 6) continue;
        const s = o.s * .94, cw = 13 * s, ch = 31 * s, ly = up ? o.Y - ch - 7 : lv ? wallAt(lv, X) : o.Y + 7, me = [[X - cw, o.Y - ch, X + cw, o.Y + 1], [X - lw / 2, ly - 5.5, X + lw / 2, ly + 5.5]]; let c = abs(X - id) + (lv || !i ? 0 : zz === ZF[i % ZF.length] ? 0 : 12) + (!lv && !i && zz !== ZF[0] ? 60 : 0) + (ly + 5.5 > h ? 200 : 0); for (const m of me) for (const g of rest) c += area(m, g) * 8 + (hit(m, g, 4) ? 60 : 0);
        if (c < bc) { bc = c; best = { ...o, s, me, ly }; }
      }
      if (best) Object.assign(it, best, { X: round(best.X), Y: round(best.Y), lx: best.X, ly: best.ly });
    }
    items = Q.filter(q => q.me);
    items.sort((a, b) => a.z - b.z);
  }
  function zones() {   // il nome di ogni gradone, scritto per terra, a filo con il titolo
    S.zl = []; if (tel || opt.empty) return;
    for (let lv = 0; lv < 4; lv++) { const X0 = 12, x = lv ? X0 : max(X0, round(cx - AX * F / (ZC - zf)) + 7), y = lv ? onStep(lv, X0 + (lv === 1 ? 14 : 18)).Y : proj(0, 0, 14)[1], t = NAMES[lv] + (S.more[lv] ? `, +${S.more[lv]}` : ""); S.zl.push({ x, y, t, r: [x, y - 6, x + t.length * 3.3 + 4, y + 6] }); }
  }

  // ================================================================ SCURO: il buco nero e le orbite
  const RI = 3, RO = 7.2, HIT = 3, NA = 256, RINGS = 28, BC = 2.598, TILT = .2, ROLL = -.075, HEAT = ["#241640", "#3d2374", "#5f3bb0", "#8a4f9e", "#c25a3c", "#ee8743", "#ffb866", "#fff0cf"].map(u32);
  let U = 10, hx = 0, hy = 0, H3 = null, STARS = [], NOISE = null, mumu = null, RM = 22, R0 = 9.6; const PER = 600;   // un giro a 9,6 r_s dura 10 minuti: da qui le altre velocità, tutte ∝ r^(−3/2)
  const om = r => TAU / PER * (9.6 / r) ** 1.5;
  function geodesics() {   // i raggi di luce seguono le geodetiche di Schwarzschild; si calcola mezza immagine, l'altra è lo specchio
    const hw = ceil(U * RO * 1.2), hh = ceil(U * 5.2), W2 = hw * 2, HH = hh * 2; H3 = { hw, hh, W2, HH, r: new Float32Array(W2 * HH * HIT), a: new Float32Array(W2 * HH * HIT), hole: new Uint8Array(W2 * HH), dir: new Float32Array(W2 * HH * 2) }; const ce = cos(TILT), se = sin(TILT);
    for (let j = 0; j < HH; j++) for (let i = 0; i < hw; i++) {
      const bx = (i + .5 - hw) / U, by = -(j + .5 - hh) / U, k = j * W2 + i, k2 = j * W2 + W2 - 1 - i; let x = bx, y = by * ce + 14 * se, z = 14 * ce - by * se, vx = 0, vy = -se, vz = -ce, n = 0;
      const h2 = 1.5 * ((y * vz - z * vy) ** 2 + (z * vx - x * vz) ** 2 + (x * vy - y * vx) ** 2);
      for (let s = 0; s < 190; s++) {
        const r2 = x * x + y * y + z * z, r = sqrt(r2); if (r < 1.02) { H3.hole[k] = H3.hole[k2] = 1; break; } if (r > 9 && x * vx + y * vy + z * vz > 0) break;
        const dt = r > 10 ? 1 : .085 * r, a = -h2 / (r2 * r2 * r) * dt; vx += x * a; vy += y * a; vz += z * a; const x0 = x, y0 = y, z0 = z; x += vx * dt; y += vy * dt; z += vz * dt;
        if (y0 * y < 0 && n < HIT) { const u = y0 / (y0 - y), X = x0 + (x - x0) * u, Z = z0 + (z - z0) * u, q = hypot(X, Z); if (q > RI && q < RO) { H3.r[k * HIT + n] = H3.r[k2 * HIT + n] = q; H3.a[k * HIT + n] = atan2(Z, X); H3.a[k2 * HIT + n] = atan2(Z, -X); n++; } }
      }
    }
    let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; NOISE = new Float32Array(RINGS * NA);
    for (let q = 0; q < RINGS; q++) { const f = Array.from({ length: 5 }, () => [1 + floor(rnd() * 9), rnd() * TAU]), b = .5 + rnd() * .35; for (let a = 0; a < NA; a++) { let v = 0; for (const [n, p] of f) v += sin(a / NA * TAU * n + p); NOISE[q * NA + a] = cl(b + v * .13, .12, 1.15); } }
  }
  const RA = [.62, -.3, .3, -.13];   // dove sta scritto il nome di ogni orbita
  const DIST = 110;   // distanza dell'occhio, in r_s
  const orb = (r, a) => { const x = r * cos(a), z = r * sin(a), k = DIST / (DIST - z * cos(TILT)), X = x * k * U, Y = z * sin(TILT) * k * U; return { X: hx + X * cos(ROLL) - Y * sin(ROLL), Y: hy + X * sin(ROLL) + Y * cos(ROLL), s: k, z }; };
  const ORB = () => tel ? [10.5, 12.6, 14.8, 17] : [10.6, 14.2, 17.8, 21.4];   // le stesse quattro fasce di tempo del chiaro: chi sta sulla stessa orbita non si raggiunge mai
  function dimsDark() {
    const big = !!opt.empty, q = big ? min(1, h / (tel ? 100 : 148)) : 1; U = q * (tel ? 5.2 : cl(w / 588, .72, 1.04) * (big ? 14 : 9.6)); RM = tel ? 17 : 21.5; R0 = 9.6; hx = round(w * (tel ? .645 : big ? .6 : w < 440 ? .64 : .615)); hy = round(tel ? h * .5 : big ? h * .6 : h - 90 * U / 9.6);
    mumu = { X: round(w * (tel ? (big ? .22 : .16) : big ? .17 : .125)), Y: round(tel ? h * .56 : big ? h * .66 : h - 62), R: q * (tel ? (big ? 1.3 : .92) : big ? 2 : w < 440 ? 1.25 : 1.6) };
  }
  function space() {   // fondo fermo: stelle spostate dalla massa, orbite a tratti alle tacche del tempo
    bg = document.createElement("canvas"); bg.width = w; bg.height = h; const im = new ImageData(w, h), d = new Uint32Array(im.data.buffer), col = ["#ffffff", "#ffd9b8", "#d9ccff", "#c4a8ff", "#8f7ad0", "#5d4c8f", "#5d4c8f"].map(u32), dim = u32("#3f3170");
    const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = c; };
    for (let i = 0; i < w * h / 420; i++) { const x = hash(i, 11) * w - hx, y = hash(i, 23) * h - hy, q = (hypot(x, y) || 1) / U, k = (q + sqrt(q * q + 8)) / 2 / q; if (q * k < 3.2) continue; const X = round(hx + x * k), Y = round(hy + y * k), c = col[floor(hash(i, 5) * 7)]; if (Y < rise / P && X < 300) continue; put(X, Y, c); if (hash(i, 9) < .05) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(X + a, Y + b, u32("#6b4f9e")); }
    S.rings = []; if (!opt.empty) ORB().forEach((r, lv) => { if (tel && !top3().includes(lv)) return; const n = round(r * U * 8); for (let i = 0; i < n; i++) { const q = orb(r, i / n * TAU); put(round(q.X), round(q.Y), dim); } S.rings.push({ r, lv }); });
    bg.getContext("2d").putImageData(im, 0, 0);
  }
  const top3 = () => [...list].sort((a, b) => b.t - a.t).slice(0, 3).map(p => zone(now() - p.t));
  let DI = null;
  function disc(t) {   // il gas: velocità di Keplero, e il lato che viene verso di noi è più luminoso
    const { hw, hh, W2, HH, r, a: A, hole } = H3; if (!DI || DI.w !== W2 || DI.h !== HH) { const c = document.createElement("canvas"); c.width = W2; c.height = HH; DI = { w: W2, h: HH, c, x: c.getContext("2d"), im: new ImageData(W2, HH) }; }
    const d = new Uint32Array(DI.im.data.buffer), cr = cos(ROLL * 2), sr = sin(ROLL * 2), s = t / 1000; d.fill(0);
    for (let y = 0; y < HH; y++) for (let x = 0; x < W2; x++) {
      const dx = x - hw + .5, dy = y - hh + .5, i = floor(dx * cr + dy * sr + hw), j = floor(dy * cr - dx * sr + hh); if (i < 0 || j < 0 || i >= W2 || j >= HH) continue; const k = j * W2 + i; let v = 0, tr = 1;
      for (let n = 0; n < HIT; n++) { const q = r[k * HIT + n]; if (!q) break; const a = A[k * HIT + n], e = (q - RI) / (RO - RI), ri = min(RINGS - 1, floor(e * RINGS)), rr = RI + (ri + .5) / RINGS * (RO - RI), ph = (a - om(rr) * s) / TAU + 64 + ri * .37;
        const g = min(1, e * 9 + .12) * (1 - e) ** 1.2 * NOISE[ri * NA + (floor(ph * NA) & NA - 1)] * (1 - .5 * cos(a) / sqrt(q * .5)) ** 2 * 1.3; v += g * tr; tr *= 1 - cl(g * 1.3, .1, .85); }
      if (hole[k]) d[y * W2 + x] = 0xff0e0608; if (v > .035) { const c = v * 8.6 + bay(x, y) - .75; if (c >= 0) d[y * W2 + x] = HEAT[min(7, floor(c))]; }
    }
    DI.x.putImageData(DI.im, 0, 0); return DI.c;
  }
  const ringName = r => (r.lv ? NAMES[r.lv] : "24 ore") + (S.more[r.lv] ? `, +${S.more[r.lv]}` : ""), ringBoxes = () => S.rings.map(r => { const q = orb(r.r, RA[r.lv]), l = ringName(r).length * 1.6 + 3; return [q.X - l, q.Y - 5, q.X + l, q.Y + 5]; });
  const A0 = new Map(); let sig0 = "", phase = 0;   // il tempo delle orbite: si ferma quando si indica un bidone
  function layoutDark() {
    const cap = w < 440 ? [2, 1, 1, 2] : [3, 3, 3, 3], t0 = now(), T = [[], [], [], []], R = ORB(); let tot = 0; S.more = [0, 0, 0, 0]; items = [];
    for (const p of [...list].sort((a, b) => b.t - a.t)) { const z = zone(t0 - p.t); if (tel ? tot < 3 : T[z].length < cap[z]) { T[z].push({ ...p, pr: tot, yaw: tot * .9, lv: z, r: R[z] }); tot++; } else S.more[z]++; }
    // stessi progetti sulle stesse orbite: si va avanti da dove si era, senza salti
    const sg = [w, h, ...T.map(A => A.map(p => p.id).join())].join("|"); if (sg === sig0) { for (const p of T.flat()) items.push({ ...p, a0: A0.get(p.id) }); return place(); } sig0 = sg; phase = 0; A0.clear();
    const busy = opt.empty ? [] : [[mumu.X - 40 * mumu.R, mumu.Y - 30 * mumu.R, mumu.X + 40 * mumu.R, mumu.Y + 30 * mumu.R], [hx - 4.4 * U, hy - 3.2 * U, hx + 4.4 * U, hy + 3.4 * U]]; if (!tel) busy.push([0, 0, 300, rise / P + 4], ...ringBoxes());
    T.forEach((A, lv) => { if (!A.length) return; let best = 0, bc = 1e9;   // i bidoni di un'orbita sono equidistanti: si sceglie solo da dove si comincia
      for (let k = 0; k < 120; k++) { const a = k / 120 * TAU, rest = [...busy]; let c = 0; A.forEach((p, i) => { const q = orb(p.r, a + i / A.length * TAU), me = boxes(q, p.lw / P); c -= q.s * 40 / (p.pr + 1); for (const m of me) { for (const g of rest) c += area(m, g) * 8 + (hit(m, g, 3) ? 70 : 0); if (m[0] < 4 || m[2] > w - 4 || m[3] > h - 2 || m[1] < 2) c += 600; } rest.push(...me); }); if (c < bc) { bc = c; best = a; } }
      A.forEach((p, i) => { A0.set(p.id, p.a0 = best + i / A.length * TAU); busy.push(...boxes(orb(p.r, p.a0), p.lw / P)); items.push(p); }); });
    place();
  }
  const CS = () => tel ? .95 : cl(w / 588, .84, 1.05) * 1.18, boxes = (q, lw) => { const s = CS() * q.s; return [[q.X - 13 * s, q.Y - 16 * s, q.X + 13 * s, q.Y + 16 * s], [q.X - lw / 2, q.Y + 16 * s + 1, q.X + lw / 2, q.Y + 16 * s + 12]]; };
  function place() {
    for (const it of items) { const q = orb(it.r, it.a0 - om(it.r) * phase); Object.assign(it, { X: round(q.X), Y: round(q.Y + 15 * CS() * q.s), s: CS() * q.s, z: q.z, lx: round(q.X), ly: round(q.Y + 16 * CS() * q.s) + 6.5 }); }
    // se due targhe si toccano resta quella del progetto più recente
    const B = opt.empty ? [] : [[mumu.X - 26 * mumu.R, mumu.Y - 32 * mumu.R, mumu.X + 32 * mumu.R, mumu.Y + 22 * mumu.R], Object.assign([hx - 3 * U, hy - 3 * U, hx + 3 * U, hy + 2.6 * U], { pr: 9 })]; for (const it of items) B.push(Object.assign([it.X - 10 * it.s, it.Y - 28 * it.s, it.X + 10 * it.s, it.Y], { id: it.id, pr: it.pr })); for (const it of [...items].sort((a, b) => a.pr - b.pr)) { const lw = it.lw / P, x = it.lx; it.mute = true; const lo = it.ly, hi = it.Y - 31 * it.s - 6;
      // sotto o sopra, anche un po' di lato; i tre più recenti possono coprire un bidone più vecchio, così il loro nome si legge sempre
      find: for (const q of [0, -.28, .28]) for (const y of it.up ? [hi, lo] : [lo, hi]) { const X = cl(x + q * lw, 5 + lw / 2, w - 5 - lw / 2), m = [X - lw / 2, y - 5.5, X + lw / 2, y + 5.5]; if (abs(X - it.lx) > lw / 2 + 8 || y - 6 < (X - lw / 2 < 296 ? rise / P + 4 : 0) || y + 6 > h || B.some(g => g.id !== it.id && !(it.pr < 3 && g.pr > 2) && hit(m, g, 0))) continue; it.mute = false; it.up = y === hi; it.lx = X; it.ly = y; B.push(m); break find; } }
    if (!tel && !opt.empty) ringBoxes().forEach((g, i) => { S.rings[i].hide = B.some(m => hit(m, g, 1)); });   // il nome di un'orbita cede il posto
    items.sort((a, b) => a.z - b.z);
  }

  // ================================================================ disegno
  const POSE = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 };
  function paintCan(it, t) { const on = it.id === hotId, s = it.s, yaw = theme === "dark" ? round((it.yaw + phase * .12) * 8) / 8 % TAU : undefined, f = canOf(it, round(s * 20) / 20, yaw), x = it.X - round(f.ax), y = it.Y - round(f.ay) - (on ? 3 : 0); if (on) ctx.drawImage(f.on, x - 2, y - 2); ctx.drawImage(f.c, x, y); }
  function mimi(t) {
    if (S.away || !window.MX_COW) return; if (righe()) { ctx.fillStyle = "#c9b4ec"; for (let j = -4; j <= 4; j++) for (let i = -28; i <= 28; i++) if ((i / 28) ** 2 + (j / 4) ** 2 < 1 && bay(i + 64, j + 64) < .6) ctx.fillRect(cow.X + i, cow.Y + j, 1, 1); }   // la sua ombra
    const c = cow, s = opt.empty && !opt.fine ? { ...POSE, lie: 1, closed: 1 } : S.pose && !still() ? S.pose : { ...POSE, graze: 0 };
    ctx.save(); ctx.translate(c.X, c.Y); ctx.scale(c.R, c.R); window.MX_COW.draw(ctx, still() ? 1200 : t, s, S.dead, window.MX_CHEST ? window.MX_CHEST.fit("lab") : null); ctx.restore();
  }
  function astro(t) { if (S.away || !window.MX_COW) return; const m = mumu, y = still() ? 0 : round(sin(t * .0007) * 3); m.y = y; ctx.save(); ctx.translate(m.X, m.Y + y); ctx.scale(m.R / 1.05, m.R / 1.05); window.MX_COW.astro(ctx, still() ? 1200 : t, 0, 0, 0, window.MX_CHEST ? window.MX_CHEST.fit("lab") : null); ctx.restore(); }
  function draw(t) {
    if (!bg || !LABO && !F3()) return; const a = performance.now(); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, w, h); ctx.drawImage(bg, 0, 0); if (acceso && theme !== "dark") ctx.drawImage(luce(...acceso), 0, 0); if (LABO) return;
    if (theme === "dark") {
      const back = items.filter(i => i.z < 0), front = items.filter(i => i.z >= 0); for (const i of back) paintCan(i, t); ctx.drawImage(disc(still() ? 9000 : t), hx - H3.hw, hy - H3.hh); for (const i of front) paintCan(i, t); astro(t);
    } else {
      if (opt.empty && !opt.fine) spilt(); let c = 0; for (const i of items) { if (!c && i.z > cow.z) { mimi(t); c = 1; } paintCan(i, t); } if (!c) mimi(t);
    }
    S.times.frame = performance.now() - a;
  }
  function spilt() {   // stato vuoto: un bidone rovesciato e vuoto, con il coperchio accanto
    const p = proj(tel ? 42 : 80, 0, tel ? 14 : 2), s = round(p[2] * 20) / 20 * 1.15, f = sprite("lie", s, (M, A) => can(M, A, { lie: 1, yaw: -.5, pitch: -.24 })), l = sprite("lid", s, lid), x = round(p[0]), y = round(p[1]); ctx.drawImage(f.c, x - round(f.ax), y - round(f.ay)); ctx.drawImage(l.c, x - round(27 * s) - round(l.ax), y + round(3 * s) - round(l.ay));
  }

  // ---------------------------------------------------------------- le targhe: testo vero, collegamenti veri
  const ME = document.createElement("canvas").getContext("2d"), LW = new Map();
  function label(name) { const cs = getComputedStyle(box), ui = parseFloat(getComputedStyle(root).getPropertyValue("--ui")) || 1, fs = 12 * ui, mx = (tel ? 104 : w < 440 ? 150 : 200) * min(ui, 1.15), k = name + fs + mx; let o = LW.get(k); if (!o) { ME.font = `500 ${fs}px ${cs.fontFamily}`; o = min(mx, ceil(ME.measureText(name).width) + 14); if (document.fonts.status === "loaded") LW.set(k, o); } return o; }
  const h_ = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  function html() {
    box.querySelectorAll("a,.zn").forEach(e => e.remove());
    for (const it of [...items].sort((a, b) => b.t - a.t)) {
      const a = h_("a", "can"); a.href = it.href; a.dataset.id = it.id; a.setAttribute("aria-label", `Apri ${it.name}, ${it.ago}`); a.append(h_("i"), h_("span", "nm", it.name)); a.lastChild.append(h_("small", "", it.ago)); a.style.setProperty("--lw", it.lw + "px"); it.el = a; const o = items.find(q => q.id === it.id); o.el = a; box.append(a);
    }
    if (theme === "dark") { for (const r of tel ? [] : S.rings) { const q = orb(r.r, RA[r.lv]), e = h_("span", "zn c", ringName(r)); e.style.left = min(q.X * P, w * P - 34) + "px"; e.style.top = q.Y * P - rise + "px"; r.el = e; box.append(e); } }
    else for (const z of S.zl) { const e = h_("span", "zn", z.t); e.style.left = z.x * P + "px"; e.style.top = z.y * P - rise + "px"; box.append(e); }
    pos(); S.hot(hotId, 1);
  }
  function pos() { if (theme === "dark") for (const r of S.rings || []) if (r.el) r.el.style.visibility = r.hide ? "hidden" : ""; for (const it of items) { const e = it.el; if (!e) continue; const s = it.s, X = it.X * P, Y = it.Y * P - rise; e.style.transform = `translate(${X}px,${Y}px)`; e.style.setProperty("--cw", max(tel ? 44 : 24, 26 * s * P) + "px"); e.style.setProperty("--ch", max(tel ? 44 : 24, 31 * s * P) + "px"); e.style.setProperty("--ly", it.ly * P - it.Y * P + "px"); const o = it.lx * P, l = it.lw / 2; e.style.setProperty("--dx", o - X + max(0, 8 + l - o) - max(0, o + l + 8 - w * P) + "px"); e.classList.toggle("mute", !!it.mute); } }

  // ---------------------------------------------------------------- misure, e quando rifare cosa
  let key = "";
  function build(force) {
    const bw = box.clientWidth, bh = box.clientHeight; if (!bw || !bh || !F3()) return; const t0 = performance.now(); theme = dark() ? "dark" : "light"; tel = bw < 620; rise = opt.empty ? 0 : parseFloat(getComputedStyle(box).getPropertyValue("--rise")) || 0;
    const k = [bw, bh, rise, theme, opt.empty ? 1 : 0, opt.fine ? 1 : 0, tel && theme === "dark" ? top3() : ""].join(); if (k !== key || force) { key = k; w = ceil(bw / P); h = ceil((bh + rise) / P); cv.width = w; cv.height = h; cv.style.width = w * P + "px"; cv.style.height = h * P + "px"; cv.style.top = -rise + "px"; if (theme === "dark") { dimsDark(); geodesics(); space(); } else if (!righe()) { dimsLight(); ground(); } }
    for (const p of list) p.lw = label(p.name);
    if (theme === "dark") layoutDark(); else if (righe()) prato(); else { layoutLight(); const sh = items.map(i => ({ x: i.x, z: i.z, r: 10, y0: i.y, y1: i.y + 30 })); if (!S.away) sh.push({ x: cow.x - 6, z: cow.z, r: 11, y0: opt.empty ? 0 : 10, y1: opt.empty ? 24 : 36 }, { x: cow.x + 8, z: cow.z, r: 10, y0: opt.empty ? 0 : 10, y1: opt.empty ? 24 : 38 }); if (opt.empty && !opt.fine) sh.push({ x: tel ? 42 : 80, z: tel ? 14 : 2, r: 15, y0: 0, y1: 16 }); shadeGround(sh); }
    html(); draw(performance.now()); S.times.build = performance.now() - t0; if (!S.times.first) S.times.first = S.times.build;
  }
  S.set = (l, o = {}) => { list = l; opt = o; box.classList.toggle("empty0", !!o.empty); build(); };
  S.hot = (id, quiet) => {
    if (id === hotId && !quiet) return; hotId = id; for (const a of box.querySelectorAll("a")) a.classList.toggle("on", a.dataset.id === id);
    for (const tr of document.querySelectorAll("#list tr")) tr.classList.toggle("hot", tr.dataset.id === id && !!id); if (!quiet) draw(performance.now());
  };
  // dove sta la mucca nella pagina: serve al cannone, alla scatola e al lancio di Mumù (milk-cow.js)
  // una mucca sola: sta nel paesaggio in fondo all'elenco se lo si vede, altrimenti sul bordo della ricerca (S.bar)
  S.spot = () => {
    S.bar = false; const em = document.getElementById("empty"), m = theme === "dark" ? mumu : cow;
    if (box.offsetHeight && opt.empty && !opt.fine || em && em.offsetHeight) return null;
    if (box.offsetHeight && m && bg) { const r = box.getBoundingClientRect(), y = r.top - rise + (m.Y + (m.y || 0)) * P; if (y - (theme === "dark" ? 0 : 30 * m.R * P / 2) < innerHeight - 60) return { x: r.left + m.X * P, y, k: m.R * P, top: r.top - rise, bottom: r.bottom }; }
    const H = window.MX_HILL && MX_HILL.top(), dd = dark();
    if (H) { S.bar = true; return { x: H.x + (dd ? 0 : 2), y: dd ? H.y - 34 + (still() ? 0 : sin(performance.now() * .0007) * 3) : H.y + 4, k: dd ? .95 : 1.15, top: H.y - 70, bottom: H.y }; }   // in cima alla collina: il posto più probabile
    const se = document.querySelector("main .search"); if (!se || !se.offsetWidth) return null;
    const s = se.getBoundingClientRect(), n = document.getElementById("count").getBoundingClientRect(), T = document.getElementById("title").getBoundingClientRect(), t = innerWidth < 801, x = s.right - (t ? 32 : 44);
    if (x - Math.max(n.right, T.right) < (t ? 34 : 44)) return null; S.bar = true; const d = dark();
    return { x, y: d ? s.top - (t ? 26 : 32) + (still() ? 0 : sin(performance.now() * .0007) * 3) : s.top + 1, k: d ? (t ? .64 : .76) : (t ? .9 : 1.2), top: s.top - 60, bottom: s.bottom };
  };
  // il buco nero nella pagina, con il raggio della sua ombra: attira Mumù quando la si lancia
  S.hole = () => { if (theme !== "dark" || !bg || !box.offsetHeight) return null; const r = box.getBoundingClientRect(); return { x: r.left + hx * P, y: r.top - rise + hy * P, r: BC * U * P }; };
  /* i gradoni sono i livelli di Mimì quando il cannone la colpisce (milk-cow.js): i punti della pagina dove poggia, dal fondo della buca in su,
     sempre più lontani e quindi più piccoli. Il quinto è oltre il bordo, a r = 3 nella stessa scala: lassù non c'è più un gradone */
  S.steps = px => {
    if (LABO) return bg ? S.passi(px) : null; if (righe()) return cow && bg && box.offsetHeight && !S.bar ? suRighe() : null;
    if (theme === "dark" || !cow || !bg || !box.offsetHeight || S.bar) return null; const r = box.getBoundingClientRect(), s0 = proj(0, 0, cow.z)[2], P1 = (X, Y, s) => ({ x: r.left + X * P, y: r.top - rise + Y * P, k: s / s0 });
    const z = -AZ * 3, q = proj(0, 4 * DE, z); return [P1(cow.X, cow.Y, s0), ...[1, 2, 3].map(l => { const o = onStep(l, cow.X); return P1(cow.X, o.Y + 1, o.s); }), P1(cow.X, q[1], q[2])];
  };
  // il gradone dove sta Mimì si accende del colore del fotone che ne uscirà; senza numero si spegne
  let acceso = null; const luci = new Map();
  function luce(l, c) {
    const k = l + c + key; let q = luci.get(k); if (q) return q; if (luci.size > 8) luci.clear(); q = document.createElement("canvas"); q.width = w; q.height = h; const x = q.getContext("2d"), im = x.createImageData(w, h), d = new Uint32Array(im.data.buffer), a = u32(c), b = pack(mix(rgb(c), WH, .45));
    for (let i = 0; i < d.length; i++) { const m = G.m[i], X = i % w, Y = i / w | 0; if ((m === 1 || m === 5) && round(G.y[i] / DE) === l) d[i] = m === 5 ? a : bay(X, Y) < .55 ? b : 0; }
    x.putImageData(im, 0, 0); luci.set(k, q); return q;
  }
  S.light = (l, c, subito) => { if (righe()) return; const n = l ? [l, c] : null; if (!subito && String(n) === String(acceso)) return; acceso = n; if (bg && theme !== "dark") draw(performance.now()); };
  S.skip = s => { if (theme !== "dark") return; phase += s; place(); pos(); draw(performance.now()); };   // per le prove: porta avanti le orbite di s secondi

  if (LABO) {
    /* la buca vista un po' più dall'alto: si fissa dove poggia Mimì a terra (y1) e dove arriva al quinto livello (y5), e la camera viene da sé. Così i cinque livelli stanno
       sempre tra la barra e il cannone, su qualunque schermo */
    const Z1 = -20; let gt = 0, y1 = 0, y5 = 0, k0 = 1.2, tm = 0, vista = ""; opt = { empty: true }; list = [];
    const cielo = () => { const v = window.MX_CHEST && MX_CHEST.eq("lab", "cielo"); return v ? v.id || v[0] || 1 : ""; };   // lo sfondo delle casse sta nel cielo, a colori pieni
    const dim = () => {
      const W = innerWidth, H = innerHeight, p = window.MX_PALCO && MX_PALCO(); if (!p) return false; k0 = p.k; tel = W < 700; const basso = H < 500; P = W > 1100 ? 3 : 2; w = ceil(W / P); h = ceil(H / P); theme = "light"; rise = 0; S.cielo = cielo(); key = [W, H, S.cielo].join(); COL.clear(); luci.clear(); acceso = null;
      y1 = H * (tel ? .64 : basso ? .86 : .7); y5 = max(94 + 46 * k0 * .66, H * .2); DE = 26; HC = 210; AZ = 88; zf = ZC - 60; cx = w / 2;
      const a = HC / (ZC - Z1), b = (HC - 4 * DE) / (ZC + 3 * AZ); F = (y1 - y5) / (a - b) / P; hor = y1 / P - a * F; K = F / 630; AX = w * (tel ? .44 : .27) / (F / (ZC - Z1)); cow = { X: cx, Y: y1 / P, z: Z1, R: k0 / P };
      cv.width = w; cv.height = h; cv.style.cssText = `position:absolute;left:0;top:0;width:${w * P}px;height:${h * P}px;image-rendering:pixelated`; return true;
    };
    const passi = S.passi = px => { const X = round((px ?? innerWidth / 2) / P), s0 = F / (ZC - Z1), q = proj(0, 4 * DE, -3 * AZ), T = (X, Y, s) => ({ x: X * P, y: Y * P, k: s / s0 }); return [T(X, y1 / P, s0), ...[1, 2, 3].map(l => { const o = onStep(l, S.cielo ? round(cx) : X); return T(X, o.Y + 1, o.s); }), T(X, q[1], q[2])]; };
    /* con uno sfondo delle casse il pascolo non c'è: i cinque livelli diventano pedane sospese, agli stessi posti. G.m e G.y servono a S.light per accendere quella giusta */
    const pedane = () => {
      const n = w * h, im = new ImageData(w, h), d = new Uint32Array(im.data.buffer), GS = passi(); G = { m: new Uint8Array(n), y: new Float32Array(n) };
      for (let l = 4; l >= 0; l--) {
        const g = GS[l], X = g.x / P, q = k0 * g.k / P, R = min(w * .47, (l ? 60 : 88) * q), ry = max(3, R * (l ? .2 : .17)), Y = g.y / P - ry * .1, th = max(4, 7 * q), rc = th * 1.9;
        for (let y = max(0, floor(Y - ry)); y < min(h, Y + ry + th + rc); y++) for (let x = max(0, floor(X - R)); x < min(w, X + R); x++) {
          const u = (x + .5 - X) / R, v = (y + .5 - Y) / ry, e = u * u + v * v, i = y * w + x; if (u * u > 1) continue; let m = 0, t = 0;
          if (e <= 1) { m = e > .8 ? 5 : 1; t = m === 5 ? 3.4 + u * 1.2 + v * .8 : 3 + u * .9 - v * .5 + .4 * sin(x * .5 + y * 1.7); }
          else if (v > 0) { const o = (y + .5 - Y - ry * sqrt(1 - u * u)) / th; if (o < 1) { m = 2; t = 2.6 + u * 1.7 - o * .8 - (o > .82 ? 1 : 0); } else { const z = (o - 1) * th / rc, r = 1 - z ** 1.4, a = abs(u) / max(.01, r); if (z < 1 && a < .94 - .12 * hash(floor(x / 2), l)) { m = 3; t = 1.9 + u * 1.5 - z * 1.4 + (hash(x >> 1, y >> 1) - .5) * .9; } } }
          if (!m) continue; d[i] = (m === 5 ? LIP : m === 1 ? TOP2 : m === 2 ? WALL : CUT)[cl(floor(t + bay(x, y) * .7), 0, 5)]; G.m[i] = m; G.y[i] = l * DE;
        }
      }
      bg = document.createElement("canvas"); bg.width = w; bg.height = h; bg.getContext("2d").putImageData(im, 0, 0);
    };
    const nomi = () => {   // E1…E5, scritti di fianco al posto di Mimì; il quinto è una riga nel cielo, perché lassù il gradone non c'è
      const x = bg.getContext("2d"), T = window.MX_PX, G = passi(); if (!T) return;
      G.forEach((g, i) => { const su = !!S.cielo, col = su ? "#ffffff" : "#4a2d8f", bo = su ? "#1d1430" : "", X = round(cx - (su ? (i ? 64 : 93) * k0 * g.k + 12 : i === 4 ? 40 * k0 + 22 : 50 * k0 * g.k + 14) / P), Y = round(g.y / P) - 6; if (i === 4 && !su) for (let j = -6; j < 6; j++) { const a = round(cx + j * 8 * k0 / 1.2 / P); if (su) { x.fillStyle = bo; x.fillRect(a - 1, Y + 6, 5, 3); } x.fillStyle = su ? col : "#6a42c0"; x.fillRect(a, Y + 7, 3, 1); } T.text(x, "E", X - 5, Y, { s: 1, c: col, o: bo }); T.text(x, i + 1, X + 1, Y + 3, { s: 1, c: col, o: bo }); });
    };
    const fai = () => { if (!dim()) return; const t0 = performance.now(); if (S.cielo) pedane(); else { ground(); shadeGround([]); } nomi(); dispatchEvent(new Event("resize")); S.times.build = performance.now() - t0; draw(0); };
    S.spot = () => bg && !box.hidden ? { x: innerWidth / 2, y: y1, k: k0 } : null; S.build = fai;
    const giro = () => { clearTimeout(gt); gt = setTimeout(giro, RCL.contains("mxplaying") ? 300 : 50); const v = !!MX_PLAYGROUND() && !dark(); if (v === box.hidden) { box.hidden = !v; root.classList.toggle("mxgrad", v); if (bg) dispatchEvent(new Event("resize")); } if (!v) return; const n = [innerWidth, innerHeight, cielo()].join(); if (!bg) return fai(); if (n !== key && n !== vista) { vista = n; clearTimeout(tm); tm = setTimeout(() => { vista = ""; fai(); }, 90); } };
    const st = document.createElement("style"); st.textContent = "html.mxgrad .milkbg{visibility:hidden}html.mxgrad.mxcielo .labhint{color:#fff;opacity:1;text-shadow:1px 0 #1d1430,-1px 0 #1d1430,0 1px #1d1430,0 -1px #1d1430,1px 1px #1d1430,-1px -1px #1d1430}"; document.head.append(st); cv.addEventListener("contextrestored", fai); new MutationObserver(giro).observe(root, { attributes: true, attributeFilter: ["data-theme"] }); giro(); return;
  }

  let over = false; box.addEventListener("mouseover", e => { const a = e.target.closest("a.can"); over = !!a; S.hot(a ? a.dataset.id : null); }); box.addEventListener("mouseleave", () => { over = false; S.hot(null); });
  box.addEventListener("focusin", e => { const a = e.target.closest("a.can"); a && S.hot(a.dataset.id); }); box.addEventListener("focusout", () => S.hot(null));
  const T = document.querySelector("main table"); for (const ev of ["mouseover", "focusin"]) T.addEventListener(ev, e => { const tr = e.target.closest("#list tr"); S.hot(tr ? tr.dataset.id : null); }); T.addEventListener("mouseleave", () => S.hot(null)); T.addEventListener("focusout", () => S.hot(null));
  new IntersectionObserver(e => { inView = e[0].isIntersecting; }).observe(box);
  function loop(t) {   // al massimo dodici fotogrammi al secondo; fermo se non si vede
    const coperta = RCL.contains("mxplaying") && !RCL.contains("mxmini"); setTimeout(() => requestAnimationFrame(loop), coperta ? 300 : 15); if (document.hidden || !inView || !bg || coperta || still() || t - seenT < (RCL.contains("bglite") || RCL.contains("mxeco") ? 160 : 82)) return;
    const dt = min(200, t - seenT); seenT = t; if (theme === "dark" && !hotId) { phase += dt / 1000; place(); pos(); } draw(t);
  }
  new MutationObserver(() => { if ((dark() ? "dark" : "light") !== theme) build(); else if (still()) draw(performance.now()); }).observe(root, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
  cv.addEventListener("contextrestored", () => build(true));   // la scheda video si è azzerata (sospensione, driver): la tela torna vuota e va rifatta
  new ResizeObserver(() => build()).observe(box); document.fonts.ready.then(() => { LW.clear(); build(); });
  requestAnimationFrame(loop);
})();
