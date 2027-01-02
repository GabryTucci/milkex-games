/* MILKeX Games: le arene di Muurtal Kombat in pixel 3D. Palazzi, torri e banconi sono solidi veri calcolati una volta sola da milk-fight3d.js,
   all'inizio dell'incontro, e messi su piani a parallasse; il pavimento è un piano in prospettiva con la sua texture. Durante la lotta
   si copiano solo immagini già pronte: è la parte che prima consumava di più.
   MX_ARENA → { draw, rim, gloss } */
(() => {
  if (window.MX_ARENA) return;
  const PX = window.MX_PX, F3 = window.MX_F3D, { sin, cos, abs, min, max, floor, round, PI, hypot, ceil } = Math;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(b => (b + .5) / 16), hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); }, mod = (a, b) => (a % b + b) % b;
  const u32 = p => (0xff000000 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const PIT = -.16;   // le scene si guardano un po' dall'alto

  // ------------------------------------------------------------------ pavimenti: 128 × 128 punti, ripetuti; fn(x, y, casuale) dà un colore
  const N = 128, noise = (x, y) => hash(x * 13.13 + y * 71.7);
  const TEX = {
    // sampietrini
    cobble: c => (x, y) => { const r = floor(y / 16), X = mod(x + (r & 1) * 10, 128), i = floor(X / 21.34), fx = X - i * 21.34, fy = y % 16, e = min(fx, 21.3 - fx, fy, 16 - fy), v = hash(i * 7 + r * 31); return e < 1.4 ? c[3] : e < 3 ? (fy < 5 ? c[1] : c[2]) : v > .72 ? c[1] : v < .2 ? c[2] : noise(x, y) > .93 ? c[2] : c[0]; },
    // assi di legno per il lungo
    plank: c => (x, y) => { const r = floor(y / 16), o = hash(r * 9 + 1) * 128, X = mod(x + o, 128), fy = y % 16, v = hash(r * 5 + (X > 64 ? 3 : 0)); return fy < 1 || X % 64 < 1 ? c[3] : fy < 2.4 ? c[1] : sin(x * .16 + sin(y * .9 + r) * 2 + r * 3) > .86 ? c[2] : v > .6 ? c[1] : v < .25 ? c[2] : c[0]; },
    // piastrelle a scacchi, con il bordo che prende luce
    check: c => (x, y) => { const a = floor(x / 32), b = floor(y / 32), fx = x % 32, fy = y % 32, d = (a + b) & 1; return fx < 1 || fy < 1 ? c[3] : fx < 3 || fy < 3 ? c[d ? 1 : 2] : (sin((x + y * .6) * .13 + d * 2) + sin(x * .07 - y * .19) > 1.45 ? c[d ? 1 : 2] : c[d ? 0 : 4]); },
    grass: c => (x, y) => { const n = noise(x, y), b = sin(x * .098) + sin(y * .147) + sin((x + y) * .0491); return n > .992 ? "#fff3c4" : n > .985 ? "#ff8fa8" : n > .8 ? c[1] : n < .16 ? c[2] : b > .9 ? c[1] : b < -1.1 ? c[2] : c[0]; },
    sand: c => (x, y) => { const w = sin(y * .39 + sin(x * .049) * 2.4 + sin(x * .147) * .5), n = noise(x, y); return n > .985 ? c[3] : w > .82 ? c[1] : w < -.86 ? c[2] : n > .93 ? c[1] : c[0]; },
    // cemento con le strisce gialle e i tombini
    plate: c => (x, y) => { const fx = x % 64, fy = y % 64, e = min(fx, fy); if (y > 56 && y < 68) return mod(x + y, 16) < 8 ? c[4] : "#1c1a26"; return e < 1 ? c[3] : e < 2.4 ? c[1] : (hypot(fx - 6, fy - 6) < 1.8 || hypot(fx - 60, fy - 6) < 1.8) ? c[3] : noise(x, y) > .9 ? c[2] : c[0]; } };
  function tex(kind, c, fog) {
    const f = TEX[kind](c), base = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) base.push(PX.rgb(f(x, y)));
    const F = PX.rgb(fog); return [0, .16, .32, .5, .68].map(k => { const t = new Uint32Array(N * N); base.forEach((p, i) => { t[i] = u32(mix(p, F, k)); }); return t; });
  }

  // ------------------------------------------------------------------ pezzi di scena
  const kit = o => { const { mat, box, loft, tri, limb, ell, quad, T, RY, RZ, at } = o; return { ...o,
    roof: (M, x, y, z, w, h, d, a, b) => { const e = 5, X0 = x - e, X1 = x + w + e, Z1 = z + d + e, Z0 = z - e, zm = z + d / 2; quad(M, [[X0, y - h, zm], [X1, y - h, zm], [X1, y, Z1], [X0, y, Z1]], [0, -.7, .7], a, (u, v) => v * 6 % 1 < .22 || (u * w / 9 + floor(v * 6) * .5) % 1 < .12 ? b : 0);
      quad(M, [[X1, y - h, zm], [X1, y, Z1], [X1, y, Z0], [X1, y - h, zm]], [1, 0, 0], b); quad(M, [[X0, y - h, zm], [X0, y, Z0], [X0, y, Z1], [X0, y - h, zm]], [-1, 0, 0], b); },
    spire: (M, x, y, z, r, h, a, b, n = 4) => { for (let i = 0; i < n; i++) { const p = (i + .5) / n * 2 * PI, q = (i + 1.5) / n * 2 * PI, m = (p + q) / 2, N3 = [cos(m), -.4, sin(m)], v = (P, u, w) => { const V = at(M, ...P), n0 = M[0] * N3[0] + M[1] * N3[1] + M[2] * N3[2], n1 = M[4] * N3[0] + M[5] * N3[1] + M[6] * N3[2], n2 = M[8] * N3[0] + M[9] * N3[1] + M[10] * N3[2]; return [...V, n0, n1, n2, u, w]; };
      if (at(M, cos(m), 0, sin(m))[2] < at(M, 0, 0, 0)[2] - .02) continue; tri(v([x + cos(p) * r, y, z + sin(p) * r], 0, 1), v([x + cos(q) * r, y, z + sin(q) * r], 1, 1), v([x, y - h, z], .5, 0), a, b, 1); } },
    // traliccio: quattro montanti che si stringono e le diagonali
    lattice: (M, h, w0, w1, n, m) => { const w = y => w0 + (w1 - w0) * y / h; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) limb(M, [[a * w0, 0, b * w0], [a * w1, -h, b * w1]], [2.6, 2], m); for (let i = 0; i < n; i++) { const y0 = h * i / n, y1 = h * (i + 1) / n, p = w(y0), q = w(y1); for (const s of [-1, 1]) { limb(M, [[-p, -y0, s * p], [q, -y1, s * q]], [1.3, 1.3], m); limb(M, [[p, -y0, s * p], [-q, -y1, s * q]], [1.3, 1.3], m); limb(M, [[s * p, -y0, -p], [s * q, -y1, q]], [1.2, 1.2], m); limb(M, [[-q, -y1, s * q], [q, -y1, s * q]], [1.5, 1.5], m); } } },
    // finestre su una faccia: c colonne, r righe, on(i, j) accesa
    win: (c, r, on, lit, off, fr, sx = .5, sy = .56) => (u, v) => { const i = floor(u * c), j = floor(v * r), x = abs(u * c % 1 - .5), y = abs(v * r % 1 - .5); return x < sx / 2 && y < sy / 2 ? (x < .035 ? fr : on(i, j) ? lit : off) : x < sx / 2 + .07 && y < sy / 2 + .06 ? fr : 0; } }; };

  // ogni arena: cielo, controluce, pavimento e piani (k: quanto seguono la telecamera; per: ogni quante unità si ripetono)
  const glow = (h, c, x, y, r, a = .5) => { const gr = h.createRadialGradient(x, y, 0, x, y, r), p = PX.rgb(c); gr.addColorStop(0, `rgba(${p},${a})`); gr.addColorStop(1, `rgba(${p},0)`); h.fillStyle = gr; h.fillRect(x - r, y - r, r * 2, r * 2); };
  const cloud = (st, X, y, s, a, b) => st(X, y, 170 * s, 60 * s, 40 * s, (M, q) => { const m = q.mat(a, b); for (const [x, yy, r] of [[-50, 0, 18], [-26, -10, 24], [4, -16, 30], [34, -6, 23], [56, 2, 15]]) q.ell(M, x * s, yy * s, 0, r * 1.25 * s, r * .72 * s, r * s, m, (u, v) => v > .72 ? -1 : 0); }, { noink: 1, th: 1e4 });
  const mount = (st, X, h, w, a, b, snow) => st(X, 6, w * 2.3, h + 10, 10, (M, q) => { const A = q.mat(a, b), S = q.mat("#fbf6ff", "#b9add8"); q.spire(q.RY(M, .5 + hash(X)), 0, 6, 0, w, h, A, snow ? (u, v) => v < .3 + abs(sin(u * 11 + X)) * .13 ? S : 0 : null, 5); }, { noink: 1 });
  const A = {
    einstein: { sky: ["#241a50", "#5b3274", "#b4506e", "#f08c58", "#ffcf86"], rim: "#ffb070", fog: "#4a2f56", floor: ["cobble", ["#8a7b8c", "#a596a0", "#6d5f78", "#473b56"]],
      sun: [.62, 100, 30, "#fff3c8", "#ffb45e"], layers: [
        { k: .1, per: 760, haze: ["#b4607a", .3], f(st) { for (let i = 0; i < 5; i++) mount(st, 80 + i * 152, 150 + hash(i) * 90, 120, "#7a68a8", "#40336e", 1); } },
        { k: .45, per: 860, f(st) {
          const C = [["#c99a72", "#7c5468"], ["#b97f78", "#6e4560"], ["#d3b184", "#86617a"], ["#a98ca0", "#5f4a72"]];
          [[60, 150, 122], [205, 178, 130], [560, 160, 136], [715, 188, 126]].forEach(([X, h, w], n) => st(X, 0, w + 70, h + 80, 14, (M, q) => { const c = C[n], Q = q.RY(M, .3), m = q.mat(...c), lit = q.mat("#ffd978", "#f0a040", 0, 1), off = q.mat("#3b3f72", "#26264e"), fr = q.mat("#f1e3cf", "#9a7f90"), ar = q.mat("#2c2142", "#1d1530"), w3 = q.win(4, 3, (i, j) => hash(i * 9 + j * 4 + n * 17) > .34, lit, off, fr);
            q.box(Q, -w / 2, -h, -50, w, h, 80, { a: m, pf: (u, v) => { if (v > .66) { const x = abs(u * 3 % 1 - .5), y = (v - .66) / .34; return x < .3 && y > .28 + x * x * 2.4 ? ar : y < .1 ? fr : 0; } return w3(u, v / .66); }, pr: (u, v) => v < .62 ? q.win(2, 3, (i, j) => hash(i + j * 5 + n) > .6, lit, off, fr)(u, v / .62) : 0 });
            q.roof(Q, -w / 2, -h, -50, w, 44, 80, q.mat("#a8505a", "#5e2c50"), q.mat("#7c3a50", "#472248")); q.box(Q, w * .18, -h - 48, -16, 14, 34, 14, { a: q.mat("#9a6a6a", "#5b3b56") }); }));
          st(390, 0, 150, 370, 14, (M, q) => { const Q = q.RY(M, .34), m = q.mat("#c08a68", "#6e4a5e"), st2 = q.mat("#e8d5b4", "#94788a"), g = q.mat("#ffd36b", "#a8741c", 1), bl = q.mat("#4a6aa8", "#2a3468"), ar = q.mat("#2c2142", "#1d1530");   // la Zytglogge
            q.box(Q, -38, -232, -38, 76, 232, 76, { a: m, pf: (u, v) => v > .8 ? (abs(u - .5) < .3 && v > .83 + (u - .5) * (u - .5) * .8 ? ar : 0) : u < .07 || u > .93 ? st2 : 0 }); q.box(Q, -44, -240, -44, 88, 10, 88, { a: st2 });
            q.spire(q.RY(T0(q, Q, 0, -240, 0), PI / 4), 0, 0, 0, 64, 84, bl, (u, v) => v * 9 % 1 < .2 ? q.mat("#33497e", "#1e2550") : 0); q.limb(Q, [[0, -322, 0], [0, -342, 0]], [2, 1.4], g); q.ell(Q, 0, -344, 0, 4, 4, 4, g);
            q.ell(Q, 0, -178, 38, 30, 30, 7, g); q.ell(Q, 0, -178, 41, 25, 25, 6, q.mat("#fff6dc", "#e4c890"), (u, v) => { const a = Math.atan2(v, u), r = hypot(u, v); return r > .78 && abs(sin(a * 6)) < .24 ? q.mat("#3a2a48") : 0; }); }); } },
        { k: .78, per: 620, f(st) { for (const X of [90, 400]) st(X, 10, 50, 190, 14, (M, q) => { const m = q.mat("#4a4266", "#282040", 1); q.loft(M, [[0, 0, 12, 12], [-5, 0, 11, 11], [-14, 0, 5, 5], [-20, 0, 3.4, 3.4]], 10, m); q.limb(M, [[0, -16, 0], [0, -138, 0]], [3.4, 2.8], m); q.limb(M, [[-12, -128, 0], [12, -128, 0]], [2, 2], m); q.loft(M, [[-162, 0, 9, 9], [-140, 0, 6, 6]], 8, q.mat("#ffe9a8", "#ffc860", 0, 1)); q.loft(M, [[-172, 0, 1, 1], [-162, 0, 12, 12], [-160, 0, 11, 11]], 8, m); }); },
          after(h, s, X) { for (const x of [90, 400]) glow(h, "#ffc860", X(x), h.base - 141 * s, 46 * s, .45); } }],
      dyn(t, d) { const [x, y] = d.at(1, 366, -174), r = 17 * d.s; if (x < -40 || x > d.w + 40) return; for (const [a, l] of [[t / 900, 1], [t / 10800, .64]]) d.line(x + 3, y, x + 3 + sin(a) * r * l, y - cos(a) * r * l, "#3a2a48"); } },

    curie: { sky: ["#1c2b2a", "#233a34", "#2b473c"], rim: "#8affc0", fog: "#12201e", floor: ["plank", ["#8a5e3a", "#a5744a", "#6c4629", "#3a2418"]], gloss: 1, layers: [
        { k: .3, per: 640, wall: ["#3a5c4e", "#27433a", 30], f(st) {
          for (const X of [100, 420]) st(X, -86, 150, 170, 10, (M, q) => { const fr = q.mat("#a87a50", "#5c3c2c"), nt = q.mat("#22386c", "#141f48"), hz = q.mat("#4a5f9c", "#2c3a70"), tw = q.mat("#141a36", "#0d1128"), lt = q.mat("#ffe08a", "#ffb850", 0, 1);   // Parigi di notte, con la torre
            q.box(M, -58, -150, -8, 116, 150, 12, { a: fr, pf: (u, v) => { const x = (u - .08) / .84, y = (v - .06) / .88; if (x < 0 || x > 1 || y < 0 || y > 1) return 0; if (abs(x - .5) < .022 || abs(y - .45) < .018) return fr; const e = abs(x - .68), top = .22; if (y > top && e < .015 + (y - top) * (y - top) * .32) return tw; if (y > .82 + sin(x * 14 + X) * .04) return hash(floor(x * 26) + floor(y * 30) * 7) > .8 ? lt : tw; return hash(floor(x * 40) * 3 + floor(y * 50) * 11 + X) > .985 ? lt : y > .55 ? hz : nt; } }); q.box(M, -66, -2, -4, 132, 8, 18, { a: fr }); });
          st(262, -60, 190, 190, 10, (M, q) => { const wd = q.mat("#b07a4c", "#5e3c2a"), dk = q.mat("#2c2030", "#1c1524"); q.box(M, -80, -176, -10, 160, 176, 26, { a: wd, pf: (u, v) => { const j = v * 3 % 1; return u < .05 || u > .95 || j > .9 || v < .03 ? 0 : dk; } });
            for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -62 + i * 25, y = -8 - r * 58.6, g = ["#7dffb0", "#a8f0ff", "#ffd36b", "#c9a0ff"][floor(hash(i * 3 + r * 7) * 4)], h = 16 + hash(i + r * 9) * 16, G = q.mat(g, g, 0, 1), gl = q.mat("#e6f6ff", "#8fb0c4", 1); if (hash(i * 5 + r) > .55) { q.ell(M, x, y - 8, 20, 9, 9, 8, G); q.limb(M, [[x, y - 14, 20], [x, y - 28, 20]], [3, 3], gl); } else { q.limb(M, [[x, y - 5, 20], [x, y - h, 20]], [6, 6], G); q.limb(M, [[x, y - h - 5, 20], [x, y - h - 9, 20]], [4, 4], q.mat("#8a5a34")); } } }); },
          after(h, s, X) { for (let i = 0; i < 6; i++) glow(h, "#7dffb0", X(200 + i * 25), h.base - (90 + (i % 3) * 58) * s, 26 * s, .22); } },
        { k: .72, per: 700, f(st) { st(170, 14, 270, 150, 16, (M, q) => { const Q = q.RY(M, .12), wd = q.mat("#c08a58", "#6a4430"), dk = q.mat("#7a5036", "#442c24"), gl = q.mat("#dff8ff", "#7fa6bc", 1), G = q.mat("#7dffb0", "#3fd888", 0, 1), br = q.mat("#e8b84e", "#96631c", 1), mt = q.mat("#c4c8dc", "#6a6f92", 1);
            q.box(Q, -115, -70, -26, 230, 9, 54, { a: wd }); for (const x of [-104, 94]) for (const z of [-20, 14]) q.box(Q, x, -62, z, 9, 62, 9, { a: dk }); q.box(Q, -100, -30, -18, 200, 5, 34, { a: dk });
            q.ell(Q, -76, -87, 6, 18, 17, 17, gl, (u, v) => v > -.05 ? G : 0); q.limb(Q, [[-76, -104, 6], [-76, -118, 6], [-44, -112, 6], [-26, -92, 6]], [4.4, 4, 3.4, 2.6], gl); q.ell(Q, -24, -78, 6, 9, 8, 9, G);
            q.box(Q, 14, -112, -14, 48, 42, 30, { a: q.mat("#a8743e", "#5c3c26"), pf: (u, v) => { const r = hypot((u - .5) * 1.1, v - .5); return r < .3 ? r > .23 ? br : abs(u - .5 - (v - .5) * -.7) < .05 && v < .52 ? q.mat("#b02a2a") : q.mat("#fff6dc", "#d8c49a") : 0; } }); q.limb(Q, [[38, -112, 0], [38, -128, 0]], [2.4, 2.4], br); q.ell(Q, 38, -132, 0, 7, 7, 7, br);
            q.limb(Q, [[86, -70, 0], [86, -100, 0]], [6, 6], mt); q.limb(Q, [[86, -100, 0], [72, -122, 6]], [4.6, 5.6], mt); q.box(Q, 74, -74, -12, 26, 6, 24, { a: mt }); }); },
          after(h, s, X) { glow(h, "#7dffb0", X(94), h.base - 74 * s, 56 * s, .4); glow(h, "#7dffb0", X(146), h.base - 66 * s, 34 * s, .4); } }],
      dyn(t, d) { for (let i = 0; i < 9; i++) { const q = (t / 4200 + i * .37) % 1, [x, y] = d.at(1, 94 + sin(i * 9 + t / 700) * 26, -80 - q * 120); if ((i + floor(q * 12)) % 3) d.dot(x, y, q < .6 ? "#b8ffd8" : "#4fae80", 1); } } },

    newton: { sky: ["#2f74d8", "#5aa4ee", "#94cdf6", "#dcf1f6", "#fff4d6"], rim: "#fff0b8", fog: "#2c5a34", floor: ["grass", ["#62a83e", "#83c650", "#468a32", "#2f6a2a"]], sun: [.2, 170, 24, "#fffbe0", "#ffe89a"], layers: [
        { k: .05, per: 900, drift: .012, f(st) { cloud(st, 120, -205, 1, "#ffffff", "#b4cdf0"); cloud(st, 420, -245, .8, "#ffffff", "#b4cdf0"); cloud(st, 700, -190, 1.2, "#ffffff", "#b4cdf0"); } },
        { k: .18, per: 900, haze: ["#a8d4ec", .3], f(st) { for (let i = 0; i < 5; i++) st(90 + i * 180, 30, 330, 150, 5, (M, q) => { const m = q.mat(i % 2 ? "#7cc05c" : "#68b04e", "#2f7a48"); q.ell(M, 0, 10, 0, 160, 80 + hash(i) * 44, 90, m); for (let a = 0; a < 5; a++) { const x = (hash(a + i * 7) - .5) * 180, y = -(70 + hash(i) * 40) * Math.sqrt(1 - x * x / 25600) + 14; q.ell(M, x, y - 8, 84, 9, 11, 9, q.mat("#3f8a48", "#1f5a40")); } }, { noink: 1 }); } },
        { k: .5, per: 1000, f(st) {
          st(210, 4, 330, 250, 16, (M, q) => { const Q = q.RY(M, .3), m = q.mat("#dcc8a0", "#92785c"), fr = q.mat("#fff6e4", "#b8a488"), off = q.mat("#4c6690", "#2c3c64"), dr = q.mat("#7a4a30", "#44281e"), rf = q.mat("#8c8494", "#4e4862"), rd = q.mat("#6e6680", "#3e3854");   // la casa di Woolsthorpe
            q.box(Q, -110, -110, -44, 220, 110, 80, { a: m, pf: (u, v) => { if (abs(u - .5) < .055 && v > .55) return dr; if (abs(u - .5) < .075 && v > .52) return fr; if (abs(u - .5) < .09 && v > .5) return 0; const r = hash(floor(u * 24 + floor(v * 12) * .5) * 3 + floor(v * 12) * 17); return q.win(4, 2, () => 0, off, off, fr, .42, .5)(u, v) || (r > .86 ? q.mat("#c4ac84", "#7e664e") : 0); }, pr: q.win(1, 2, () => 0, off, off, fr, .3, .5) }); q.roof(Q, -110, -110, -44, 220, 62, 80, rf, rd); for (const x of [-92, 76]) q.box(Q, x, -186, -12, 18, 44, 18, { a: m }); });
          st(690, 6, 330, 330, 18, (M, q) => { const b = q.mat("#8a5c38", "#46291e"), g = q.mat("#6cc048", "#27703a"), g2 = q.mat("#54a83e", "#1f5e34"), ap = q.mat("#f04040", "#9a1830", 1);   // il melo
            q.limb(M, [[0, 8, 0], [-4, -60, 0], [6, -120, 0]], [22, 14, 12], b, t => sin(t * 40) > .7 ? q.mat("#6a4228", "#38201a") : 0); q.limb(M, [[2, -100, 0], [-60, -160, 0]], [9, 6], b); q.limb(M, [[4, -104, 0], [66, -164, 10]], [9, 6], b); q.limb(M, [[-2, 4, 0], [-30, 12, 14]], [10, 4], b); q.limb(M, [[2, 4, 0], [30, 13, 14]], [10, 4], b);
            const lf = (u, v, w) => { const n = sin(u * 13 + v * 5) + sin(v * 15 - w * 7) + sin(w * 12 + u * 6); return n > 1.5 ? g2 : n < -1.9 ? q.mat("#8edc5a", "#3f8f42") : 0; };
            for (const [x, y, z, r] of [[-74, -172, 0, 54], [72, -176, 0, 56], [0, -222, -10, 72], [-36, -196, 34, 52], [38, -194, 36, 54], [-2, -158, 30, 44], [-52, -238, 6, 46], [56, -240, 4, 46]]) q.ell(M, x, y, z, r, r * .84, r * .8, g, lf);
            for (let a = 0; a < 15; a++) { const x = (hash(a * 3) - .5) * 220, y = -150 - hash(a + 5) * 110; q.ell(M, x, y, 70 - abs(x) * .3, 7.6, 7.6, 7.6, ap); } }); } },
        { k: .82, per: 300, f(st) { st(150, 12, 330, 70, 10, (M, q) => { const w = q.mat("#c89a68", "#6e4a38"); for (let i = 0; i < 6; i++) q.box(M, -152 + i * 50, -48, 0, 9, 50, 8, { a: w }); for (const y of [-40, -22]) q.box(M, -160, y, 6, 320, 7, 4, { a: w }); }); } }],
      dyn(t, d) { const q = (t % 5200) / 5200; if (q < .16) { const e = q / .16, [x, y] = d.at(2, 730, -150 + 152 * e * e); d.dot(x, y, "#f04040", 3); d.dot(x - 1, y - 1, "#ffb0a0", 1); } } },

    oppenheimer: { sky: ["#241c4e", "#5a3270", "#b0506a", "#ee8a58", "#ffd08c"], rim: "#ffa860", fog: "#6a3440", floor: ["sand", ["#e0a46c", "#f2bf86", "#c48450", "#8a5238"]], sun: [.35, 46, 34, "#fff0c0", "#ff9a54"], layers: [
        { k: .1, per: 820, haze: ["#d8705c", .3], f(st) { for (let i = 0; i < 4; i++) st(100 + i * 205, 8, 280, 190, 10, (M, q) => { const h = 76 + hash(i) * 70, r = 60 + hash(i + 4) * 40, m = q.mat("#c0644c", "#5e2c4c"), l = q.mat("#dd8a5c", "#7e4050"); q.loft(M, [[-h, 0, 1, 1], [-h, 0, r * .8, r * .6], [-h * .62, 0, r * .86, r * .66], [-h * .5, 0, r, r * .8], [0, 0, r * 1.5, r]], 9, m, (a, y) => (y + h) % 24 < 5 ? l : sin(a * 13 + y * .02) > .86 ? q.mat("#8a4048", "#4a2444") : 0); }, { noink: 1 }); } },
        { k: .5, per: 1000, f(st) {
          st(210, 4, 250, 120, 16, (M, q) => { const Q = q.RY(M, .34), c = q.mat("#c0b4a4", "#6e6070"), d = q.mat("#1c1826"); q.box(Q, -80, -52, -36, 160, 56, 70, { a: c, pf: (u, v) => abs(v - .4) < .09 && u > .12 && u < .88 ? d : (u * 6 % 1 < .03 || v > .97) ? q.mat("#94887c", "#564a5a") : 0 }); q.box(Q, -88, -62, -44, 176, 12, 86, { a: q.mat("#d8ccb8", "#83747e") }); for (let i = 0; i < 6; i++) q.ell(Q, -70 + i * 28, -2, 46, 17, 9, 10, q.mat("#c8a070", "#7a5448")); q.limb(Q, [[60, -62, 0], [60, -106, 0]], [1.6, 1.2], d); q.ell(Q, 60, -106, 0, 3.4, 3.4, 3.4, q.mat("#ff5a4a", "#ff5a4a", 0, 1)); });
          st(720, 4, 190, 370, 16, (M, q) => { const Q = q.RY(M, .42), m = q.mat("#8a7480", "#3e3048"), p = q.mat("#c0a07c", "#6e5050"), s = q.mat("#c8ccdc", "#5c6084", 1), w = q.mat("#d8a838", "#8a5a1c"); q.lattice(Q, 252, 52, 19, 7, m); q.box(Q, -32, -262, -32, 64, 9, 64, { a: p }); q.box(Q, -30, -316, -30, 5, 54, 5, { a: p }); q.box(Q, 25, -316, -30, 5, 54, 5, { a: p }); q.box(Q, -36, -324, -34, 72, 8, 60, { a: q.mat("#a84a40", "#582a40") });   // il Gadget
            q.ell(Q, 0, -286, 4, 23, 23, 23, s, (u, v, z) => abs(u) < .06 || abs(v) < .06 ? q.mat("#4a4a66") : hypot(u - .5, v + .45) < .13 || hypot(u + .5, v + .45) < .13 || hypot(u - .5, v - .45) < .13 || hypot(u + .5, v - .45) < .13 ? w : 0); q.limb(Q, [[-20, -276, 14], [0, -266, 26], [18, -280, 16]], [1.6, 1.6, 1.6], w); }); } },
        { k: .76, per: 640, f(st) { for (const [X, z] of [[110, 1], [470, .74]]) st(X, 12, 110, 140, 14, (M, q) => { const g = q.mat("#5a9a5a", "#23504a"), l = q.mat("#7cbc68", "#38705a"), rib = t => 0; q.limb(M, [[0, 6, 0], [0, -88 * z, 0]], [11 * z, 10 * z], g, rib); q.limb(M, [[0, -34 * z, 0], [-26 * z, -38 * z, 2], [-28 * z, -68 * z, 2]], [7 * z, 7.4 * z, 6.6 * z], g); q.limb(M, [[0, -46 * z, 0], [25 * z, -50 * z, 4], [27 * z, -84 * z, 4]], [7 * z, 7 * z, 6 * z], g); for (const x of [-4, 4]) q.limb(M, [[x * z, 0, 9 * z], [x * z, -84 * z, 8 * z]], [1.4, 1.4], l); q.ell(M, 0, -99 * z, 0, 5, 4, 5, q.mat("#ff7aa0", "#a83a68")); }); st(300, 12, 90, 40, 12, (M, q) => { const r = q.mat("#b86a50", "#5e3044"); q.ell(M, -14, -4, 0, 24, 15, 14, r); q.ell(M, 16, 0, 6, 15, 10, 10, r); }); } }],
      dyn(t, d) { const [x, y] = d.at(1, 238, -101); if (floor(t / 500) % 2) d.dot(x, y, "#ffd0b0", 2); } },

    tesla: { sky: ["#070818", "#0e1434", "#1c2658", "#34407c"], rim: "#9fd0ff", fog: "#0c1030", stars: 1, floor: ["cobble", ["#3a4370", "#5562a0", "#2a3058", "#161a38"]], gloss: 1, layers: [
        { k: .05, per: 900, drift: .008, f(st) { for (const [X, y, s] of [[140, -230, 1.3], [470, -262, 1], [760, -214, 1.4]]) cloud(st, X, y, s, "#3c4784", "#1c2250"); } },
        { k: .24, per: 560, haze: ["#1a2452", .35], f(st) { for (let i = 0; i < 9; i++) st(30 + i * 62, 8, 90, 170, 10, (M, q) => { const h = 84 + hash(i) * 60, m = q.mat("#2f5470", "#142442"); for (let a = 0; a < 4; a++) q.loft(M, [[-h + a * h * .2, 0, .5, .5], [-h * .52 + a * h * .19, 0, 15 + a * 6, 15 + a * 6], [-h * .5 + a * h * .19, 0, 4, 4]], 9, m); q.limb(M, [[0, 6, 0], [0, -14, 0]], [4, 4], q.mat("#3a2c3c")); }); } },
        { k: .5, per: 1000, f(st) {
          st(230, 4, 300, 200, 16, (M, q) => { const Q = q.RY(M, .32), b = q.mat("#a85a48", "#4e2844"), b2 = q.mat("#8a4640", "#40203c"), lit = q.mat("#ffe08a", "#ffb850", 0, 1), fr = q.mat("#e4d0b8", "#806a80"), rf = q.mat("#58608a", "#2c3058"); q.box(Q, -100, -98, -44, 200, 100, 80, { a: b, pf: (u, v) => { const x = abs(u * 4 % 1 - .5), y = v; if (x < .22 && y > .26 + x * x * 1.6 && y < .74) return x < .03 || abs(y - .5) < .02 ? fr : lit; if (x < .28 && y > .2 + x * x * 1.6 && y < .78) return fr; return v * 14 % 1 < .22 || (u * 22 + floor(v * 14) * .5) % 1 < .1 ? b2 : 0; } }); q.roof(Q, -100, -98, -44, 200, 46, 80, rf, q.mat("#434a72", "#232648")); q.box(Q, 58, -178, -12, 18, 48, 18, { a: b }); });
          st(690, 4, 230, 400, 16, (M, q) => { const Q = q.RY(M, .4), m = q.mat("#8c96c0", "#3a4070"), c = q.mat("#dfe6f8", "#5c6a9c", 1), s = q.mat("#b0bade", "#4a568c"); q.lattice(Q, 256, 56, 18, 7, m); q.limb(Q, [[0, 0, 0], [0, -270, 0]], [5, 5], q.mat("#c88a50", "#6e4038", 1), t => t * 30 % 1 < .3 ? q.mat("#8a5038", "#4a2830") : 0);   // la cupola di Wardenclyffe
            q.loft(Q, [[-256, 0, 22, 22], [-262, 0, 74, 74], [-270, 0, 78, 78]], 20, s, null, 0, 2 * PI, 1); q.ell(Q, 0, -268, 0, 78, 56, 78, c, (u, v, w) => v > 0 ? -1 : abs(sin(Math.atan2(w, u) * 6)) < .13 || abs(v + .5) < .035 ? s : 0); q.ell(Q, 0, -326, 0, 8, 8, 8, c); }); } },
        { k: .8, per: 560, f(st) { st(120, 12, 80, 150, 14, (M, q) => { const w = q.mat("#b87a48", "#5c3638"), cu = q.mat("#f09a58", "#8a4430", 1), s = q.mat("#e4ecff", "#6c78a8", 1); q.box(q.RY(M, .3), -22, -22, -22, 44, 24, 44, { a: w }); q.limb(M, [[0, -24, 0], [0, -92, 0]], [10, 10], cu, t => t * 17 % 1 < .34 ? q.mat("#a85438", "#5c2c30") : 0); q.loft(M, [[-112, 0, 12, 12], [-110, 0, 21, 21], [-104, 0, 26, 26], [-98, 0, 21, 21], [-96, 0, 12, 12]], 16, s); }); } }],
      dyn(t, d) {
        const seed = floor(t / 70), bolt = (x, y, n, w, up, c) => { let i = 0; for (; i < n; i++) { const nx = x + (hash(seed + i * 3.1 + x) - .5) * w, ny = y + up; d.line(x, y, nx, ny, c); x = nx; y = ny; } };
        const [x, y] = d.at(2, 690, -326), [a, b] = d.at(3, 120, -112), k = d.s; if (seed % 3) { bolt(x, y - 4 * k, 6, 46 * k, -13 * k, "#cfeaff"); bolt(x - 50 * k, y + 30 * k, 4, 30 * k, -8 * k, "#8fbcff"); } if (seed % 4 < 2) { bolt(a - 18 * k, b, 3, 20 * k, -9 * k, "#cfeaff"); bolt(a + 18 * k, b, 3, 20 * k, -9 * k, "#8fbcff"); } } },

    noether: { sky: ["#f0dcb4", "#ecd4a8", "#e0c294"], rim: "#ffe2a8", fog: "#6a4632", floor: ["plank", ["#c08a50", "#d8a566", "#a06e3c", "#5e3c26"]], gloss: 1, layers: [
        { k: .32, per: 760, wall: ["#ead2a4", "#d2b080", 26, "#8a5c3a"], f(st) {
          const FO = [["∂L/∂q̇", "dS = 0", "∂μ jμ = 0"], ["E = const", "p = const", "L = T-V"]];
          [150, 530].forEach((X, n) => st(X, -74, 270, 180, 10, (M, q) => { const fr = q.mat("#a86c3c", "#5a3426"), bd = q.mat("#3a6a54", "#234438"), ch = q.mat("#f4fff4", "#c4dccc", 0, 1), w = 240, h = 146, c = PX.mk(110, 60), x = c.getContext("2d", { willReadFrequently: true });
            FO[n].forEach((f, i) => PX.text(x, f.replace("q̇", "q"), 8 + i * 9, 6 + i * 17, { s: 1, c: "#ffffff", o: "" })); x.strokeStyle = "#fff"; x.beginPath(); x.moveTo(82, 52); x.lineTo(82, 34); x.moveTo(82, 52); x.lineTo(104, 52); x.stroke(); const D = x.getImageData(0, 0, 110, 60).data;
            q.box(M, -w / 2, -h, -8, w, h, 14, { a: fr, pf: (u, v) => { const a = (u - .035) / .93, b = (v - .055) / .89; if (a < 0 || a > 1 || b < 0 || b > 1) return 0; return D[(floor(b * 59.9) * 110 + floor(a * 109.9)) * 4 + 3] > 120 ? ch : sin(a * 9 + b * 14) > .93 ? q.mat("#4a7a62", "#2c5042") : bd; } }); q.box(M, -w / 2 + 14, 0, 4, w - 28, 5, 14, { a: fr }); for (let i = 0; i < 3; i++) q.box(M, -40 + i * 26, -5, 10, 12, 4, 4, { a: q.mat(["#ffffff", "#ffd36b", "#ff9ab0"][i]) }); }));
          for (const X of [340, 720]) st(X, 0, 70, 330, 8, (M, q) => { const c = q.mat("#f6e6c6", "#a8845e"); q.box(M, -24, -14, -20, 48, 16, 40, { a: c }); q.loft(M, [[-300, 0, 22, 22], [-292, 0, 20, 20], [-284, 0, 15, 15], [-24, 0, 17, 17], [-14, 0, 22, 22]], 16, c, a => sin(a * 11) > .6 ? q.mat("#e0c69c", "#94704e") : 0); }); } },
        { k: .76, per: 760, f(st) {
          st(180, 14, 210, 150, 16, (M, q) => { const Q = q.RY(M, .24), w = q.mat("#a8683a", "#5a3226"), w2 = q.mat("#c4824a", "#6e4030"); q.box(Q, -76, -74, -28, 152, 76, 54, { a: w, pf: (u, v) => { const x = u * 3 % 1; return x > .12 && x < .88 && v > .16 && v < .86 ? (x < .18 || v < .22 ? q.mat("#7c4a2c", "#442620") : w2) : 0; } }); q.box(Q, -84, -82, -34, 168, 9, 66, { a: w2 });   // cattedra con libri, mappamondo e gesso
            q.box(Q, -62, -90, -12, 44, 8, 30, { a: q.mat("#7a5ad0", "#3c2a7c") }); q.box(Q, -58, -98, -10, 38, 8, 26, { a: q.mat("#d8584c", "#7c2838") }); q.box(Q, -60, -105, -8, 36, 7, 24, { a: q.mat("#4a9a7c", "#24504c") }); const g = q.mat("#e8b84e", "#96631c", 1); q.loft(T0(q, Q, 42, -83, 0), [[-5, 0, 6, 6], [0, 0, 14, 14]], 12, g); q.limb(Q, [[42, -86, 0], [42, -94, 0]], [3, 3], g); q.ell(Q, 42, -112, 0, 19, 19, 19, q.mat("#5aa8e0", "#28508c", 1), (u, v, z) => sin(u * 5 + 1) + sin(v * 6 + u * 3) + sin(z * 4) > .9 ? q.mat("#8cc460", "#44784a") : 0); });
          st(540, 14, 130, 140, 16, (M, q) => { const w = q.mat("#a8683a", "#5a3226"), Q = q.RY(M, -.4); for (const [x, z] of [[-24, -20], [20, -20], [-24, 18], [20, 18]]) q.box(Q, x, -44, z, 5, 46, 5, { a: w }); q.box(Q, -28, -50, -24, 56, 7, 50, { a: w }); q.box(Q, -28, -112, -24, 5, 62, 5, { a: w }); q.box(Q, 23, -112, -24, 5, 62, 5, { a: w }); for (const y of [-108, -88, -68]) q.box(Q, -26, y, -24, 52, 10, 4, { a: w }); }); } }],
      dyn(t, d) { for (let i = 0; i < 10; i++) { const q = (t / 9000 + i * .271) % 1, x = mod(i * 97 + t / 60, d.w), y = d.hy - (30 + ((i * 53 + q * 90) % 190)) * d.s; if ((floor(t / 200) + i) % 4) d.dot(x, y, "#fff8e0", 1); } } },

    schrodinger: { sky: ["#120a2c", "#22124a", "#3a1f6c", "#583090"], rim: "#c79aff", fog: "#1c1038", floor: ["check", ["#efe6fb", "#ffffff", "#5a3f94", "#8a6cc8", "#37245f"]], gloss: 1, layers: [
        { k: .26, per: 480, f(st) { for (const X of [0, 160, 320]) { st(X, 0, 60, 330, 8, (M, q) => { const c = q.mat("#7a58b8", "#33205e"), g = q.mat("#ffd36b", "#a8741c", 1); q.box(M, -20, -16, -18, 40, 18, 36, { a: c }); q.loft(M, [[-292, 0, 24, 24], [-284, 0, 20, 20], [-276, 0, 13, 13], [-26, 0, 14, 14], [-16, 0, 18, 18]], 14, c, (a, y) => y < -276 || y > -24 ? g : sin(a * 9) > .66 ? q.mat("#5c3f94", "#28184c") : 0); });
          st(X + 80, 0, 130, 300, 6, (M, q) => { const v = q.mat("#5a2f86", "#2a1650"), w = q.mat("#7c45ac", "#40226e"), n = q.mat("#1a1038", "#120a2a"), s = q.mat("#ffffff", "#c8b4ff", 0, 1); q.box(M, -46, -230, -6, 92, 228, 6, { a: n, pf: (u, y) => { const x = abs(u - .5) * 2; if (y < .2 && x * x + (1 - y / .2) * (1 - y / .2) > 1) return -1; return x > .9 ? q.mat("#8a68c4", "#3c2668") : hash(floor(u * 30) * 7 + floor(y * 70) * 3 + X) > .985 ? s : 0; } }); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) q.limb(M, [[e * (30 + i * 8), -206, 6], [e * (32 + i * 7), -4, 8]], [5, 6.4], i & 1 ? w : v); }); } } },
        { k: .6, per: 980, f(st) {
          st(560, 6, 360, 290, 18, (M, q) => { const Q = q.RY(M, .36), w = q.mat("#d89c5c", "#6e4240"), w2 = q.mat("#b87c48", "#5a3438"), dk = q.mat("#160c1c"), ir = q.mat("#9088b8", "#443c70", 1);   // la scatola gigante
            q.box(Q, -100, -176, -90, 200, 176, 170, { a: w, pf: (u, v) => { const e = min(u, 1 - u, v, 1 - v); if (u > .3 && u < .7 && v > .3 && v < .56) return u < .325 || u > .675 || v < .33 || v > .53 ? ir : dk; if (e < .1) return e < .012 || abs(e - .1) < .012 ? w2 : 0; return abs(u - v) < .055 || abs(u + v - 1) < .055 ? 0 : v * 7 % 1 < .1 ? q.mat("#7c5038", "#442830") : w2; }, pr: (u, v) => { const e = min(u, 1 - u, v, 1 - v); return e < .1 ? 0 : v * 7 % 1 < .1 ? q.mat("#7c5038", "#442830") : w2; } }); q.box(Q, -106, -186, -96, 212, 12, 182, { a: q.mat("#eab474", "#7e5048"), pu: (u, v) => v * 6 % 1 < .1 ? w2 : 0 }); for (const x of [-100, 82]) for (const y of [-176, -20]) q.box(Q, x - 2, y, 76, 22, 20, 7, { a: ir }); });
          st(230, 8, 120, 130, 14, (M, q) => { const Q = q.RY(M, .3), c = q.mat("#8c88b0", "#3c3862", 1), y = q.mat("#ffe14a", "#b8881c"); q.box(Q, -38, -66, -24, 76, 68, 48, { a: c, pf: (u, v) => { const r = hypot((u - .5) * 1.12, v - .48); if (r < .34) return r > .29 ? q.mat("#2a2244") : q.mat("#fff8dc", "#d8c8a0"); return v > .88 && u * 8 % 1 < .5 ? y : 0; } }); q.limb(Q, [[-24, -66, 0], [-24, -78, 0], [24, -78, 0], [24, -66, 0]], [3, 3, 3, 3], c); q.ell(Q, 0, -34, 30, 3, 3, 3, q.mat("#2a2244")); }); } }],
      dyn(t, d) { const { s, w, hy, cam } = d, n = ceil(w / 2);   // la funzione d'onda al neon, che attraversa tutta la sala
        let py = null; for (let i = 0; i <= n; i++) { const x = i * 2, wx = (x - w / 2) / s + cam * .3, y = hy - 236 * s + sin(wx / 26 + t / 420) * 24 * s * cos(wx / 210 + t / 3000); if (py !== null) { const a = min(py, y), l = abs(y - py) + 1; d.rect(x - 2, a + 2, 2, l, "#6a3ac0"); d.rect(x - 2, a, 2, l, "#e2c8ff"); } py = y; }
        const [a, b] = d.at(1, 546, -84), [c, e] = d.at(1, 221, -19); if (sin(t / 900) > -.25) for (const q of [-30, 4]) { d.rect(a + (q - 12) * s, b - 5 * s, 15 * s, 10 * s, "#c8ff6b"); d.rect(a + (q - 6 + sin(t / 1500) * 3) * s, b - 5 * s, 3 * s, 10 * s, "#160c1c"); }
        d.line(c + 6 * s, e, c + 6 * s + sin(t / 130) * 14 * s, e - 15 * s, "#d8403c"); } },

    meitner: { sky: ["#1a2140", "#28345c", "#34446e"], rim: "#ffcf80", fog: "#141a30", floor: ["plate", ["#77809c", "#97a0ba", "#606884", "#3a4058", "#ffc93a"]], gloss: 1, layers: [
        { k: .34, per: 520, wall: ["#3f4c74", "#35406a", 0], f(st) { for (const X of [0, 260]) { st(X, 6, 330, 310, 8, (M, q) => { const c = q.mat("#a0aacc", "#454e7c"), l = q.mat("#fff4c0", "#ffd870", 0, 1), P = []; for (let i = 0; i <= 14; i++) { const a = PI * i / 14; P.push([-cos(a) * 128, -sin(a) * 268 + 6, 0]); } q.limb(M, P, P.map(() => 11), c); q.box(M, -26, -262, 6, 52, 9, 14, { a: l }); });
          st(X + 130, -196, 270, 60, 8, (M, q) => { const g = q.mat("#7c86a8", "#3a4268"); q.box(M, -132, -8, -8, 264, 6, 22, { a: g }); [["#ff6a4a", 0], ["#ffd36b", 7], ["#5ad0ff", 14], ["#b18cff", 21]].forEach(([c, y]) => q.limb(M, [[-132, -12 - y * .3, y * .7 - 6], [0, -10 - y * .3, y * .7 - 6], [132, -12 - y * .3, y * .7 - 6]], [3, 3, 3], q.mat(c))); }); } },
          after(h, s, X) { for (const x of [0, 260]) glow(h, "#ffe08a", X(x), h.base - 252 * s, 70 * s, .4); } },
        { k: .66, per: 400, f(st) { st(200, 6, 430, 150, 14, (M, q) => { const R = q.RZ(M, PI / 2), b = q.mat("#4a86f0", "#1e3280", 1), y = q.mat("#ffcf4a", "#a86c1c", 1), s = q.mat("#dfe4f4", "#666e98", 1), c = [-80, 0, 0];   // i magneti: un cilindro lungo tutto il tunnel
            q.loft(q.RX(R, 0), [[-206, -84, 34, 34], [206, -84, 34, 34]], 18, b, (a, y0) => { const Y = y0 + 206; return Y % 200 < 14 ? y : Y % 200 > 176 ? s : abs(a - PI) < .001 ? s : 0; }); for (const x of [-190, 10]) q.loft(R, [[-x - 7, -84, 39, 39], [-x + 7, -84, 39, 39]], 18, y);
            for (const x of [-140, 60]) { q.box(M, x, -54, -12, 44, 60, 30, { a: s, pf: (u, v) => abs(u - .5) < .2 && v > .3 ? q.mat("#9aa2c4", "#4c547e") : 0 }); } }); } }],
      dyn(t, d) { const w = d.w + 200, x = (t / 2.6 * d.s * 2) % w - 100, y = d.hy - 82 * d.s; for (let i = 0; i < 12; i++) d.rect(x - i * 5, y, 5, i < 4 ? 2 : 1, i < 2 ? "#ffffff" : i < 6 ? "#bfe4ff" : "#7ab0ff"); if (floor(t / 420) % 2) for (let i = 0; i < 2; i++) { const [a, b] = d.at(0, 130 + i * 260, -120); d.dot(a, b, "#ff5a4a", 2); } } } };
  function T0(q, M, x, y, z) { return q.T(M, x, y, z); }

  // ------------------------------------------------------------------ costruzione: una volta sola per arena e misura
  const PREV = { k: "", v: null }, FL = new Map();
  function build(id, s, w, h, hy) {
    const a = A[id], v = { layers: [] };
    const c = PX.mk(w, h), x = c.getContext("2d", { willReadFrequently: true }), im = x.createImageData(w, h), d = new Uint32Array(im.data.buffer), C = a.sky.map(PX.rgb), n = C.length - 1;   // cielo a fasce retinate
    const steps = []; for (let i = 0; i < n * 4 + 1; i++) { const q = i / 4, j = min(n - 1, floor(q)); steps.push(u32(mix(C[j], C[j + 1], q - j))); }
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) d[y * w + X] = steps[min(steps.length - 1, floor(min(1, y / hy) * (steps.length - 1) + B4[(y & 3) << 2 | X & 3]))];
    if (a.stars) for (let i = 0; i < w * .3; i++) { const X = floor(hash(i) * w), y = floor(hash(i + .5) * hy * .8); d[y * w + X] = hash(i + 9) > .7 ? 0xffffffff : 0xffd8a08c; }
    if (a.sun) { const [k, hh, r, c1, c2] = a.sun, X0 = w * k, Y0 = hy - hh * s, R = r * s, p = u32(PX.rgb(c1)), q = PX.rgb(c2), q3 = u32(q); for (let y = max(0, floor(Y0 - R * 3)); y < min(h, Y0 + R * 3); y++) for (let X = max(0, floor(X0 - R * 3)); X < min(w, X0 + R * 3); X++) { const e = hypot(X - X0, y - Y0) / R; if (e < .86) d[y * w + X] = p; else if (e < 1) d[y * w + X] = q3; else if (e < 3 && (1 - (e - 1) / 2) * .55 > B4[(y & 3) << 2 | X & 3]) { const o = d[y * w + X]; d[y * w + X] = u32(mix([o & 255, o >> 8 & 255, o >> 16 & 255], q, .4)); } } }
    x.putImageData(im, 0, 0); v.sky = c;
    F3.rim(a.rim);
    for (const L of a.layers) {
      const lw = max(8, round(L.per * s)), up = L.wall ? max(ceil(360 * s), ceil(hy * 1.75)) : ceil(360 * s), dn = ceil(30 * s), lc = PX.mk(lw, up + dn), lx = lc.getContext("2d", { willReadFrequently: true }); lx.imageSmoothingEnabled = false; lx.base = up;
      if (L.wall) { const [p, q, st, wd] = L.wall; lx.fillStyle = p; lx.fillRect(0, 0, lw, up); lx.fillStyle = q; if (st) for (let i = 0; i < lw; i += max(4, round(st * s))) lx.fillRect(i, 0, max(1, round(st * s * .4)), up); else for (let i = 0; i < 7; i++) lx.fillRect(0, up - round(i * 48 * s), lw, 1);
        if (wd !== undefined || st) { const e = round(52 * s), W2 = wd || "#5c4030", M = PX.rgb(W2); lx.fillStyle = W2; lx.fillRect(0, up - e, lw, e); lx.fillStyle = `rgb(${mix(M, [255, 230, 190], .3).map(round)})`; lx.fillRect(0, up - e, lw, max(1, round(4 * s))); lx.fillStyle = `rgb(${mix(M, [20, 10, 30], .4).map(round)})`; for (let i = 0; i < lw; i += max(5, round(34 * s))) lx.fillRect(i, up - e + round(9 * s), 1, e); lx.fillRect(0, up - max(1, round(4 * s)), lw, max(1, round(4 * s)));
          const c0 = up - round(306 * s); lx.fillStyle = `rgb(${mix(M, [20, 10, 30], .35).map(round)})`; lx.fillRect(0, 0, lw, c0); lx.fillStyle = W2; lx.fillRect(0, c0 - round(16 * s), lw, round(16 * s)); lx.fillStyle = `rgb(${mix(M, [255, 230, 190], .35).map(round)})`; lx.fillRect(0, c0 - round(16 * s), lw, max(1, round(4 * s))); lx.fillRect(0, c0 - 1, lw, 1); } }   // cornicione e soffitto
      const stamp = (X, y, bw, bu, bd, fn, o = {}) => { const p = F3.prop(bw * s, (bu + bd) * s, bw * s / 2, bu * s, s, (M, q) => { const K = kit(q); fn(K.RX(M, PIT), K); }, { pulito: 2, noink: 1, ...o }), px = round(X * s) - round(p.ax), py = up + round(y * s) - round(p.ay); for (const e of [-lw, 0, lw]) if (px + e < lw && px + e + p.w > 0) lx.drawImage(p.c, px + e, py); };
      L.f(stamp);
      // foschia: i palazzi restano indietro, meno contrastati di chi lotta
      { lx.globalCompositeOperation = "source-atop"; lx.globalAlpha = .26; lx.fillStyle = a.fog; lx.fillRect(0, 0, lw, up + dn); lx.globalAlpha = 1; lx.globalCompositeOperation = "source-over"; }
      if (L.haze) { lx.globalCompositeOperation = "source-atop"; lx.globalAlpha = L.haze[1]; lx.fillStyle = L.haze[0]; lx.fillRect(0, 0, lw, up + dn); lx.globalAlpha = 1; lx.globalCompositeOperation = "source-over"; }
      if (L.after) for (const e of [-lw, 0, lw]) L.after(lx, s, X => X * s + e);
      v.layers.push({ c: lc, w: lw, up, k: L.k, dr: L.drift || 0 });
    }
    return v;
  }
  const floorTex = (id, f) => { const k = f ? f.join() : id; let t = FL.get(k); if (!t) { if (FL.size > 6) FL.clear(); FL.set(k, t = f ? tex("check", [f[0], "#" + PX.rgb(f[0]).map(v => min(255, v + 26).toString(16).padStart(2, "0")).join(""), f[1], f[2], f[1]], "#0a0614") : tex(A[id].floor[0], A[id].floor[1], A[id].fog)); } return t; };
  // pavimento in prospettiva: a ogni riga il suo ingrandimento, più scuro in fondo e ai lati
  let FI = null;
  function ground(x, w, h, hy, gy, s, cam, T) {
    const y0 = max(0, floor(hy)), n = h - y0; if (n <= 0) return; if (!FI || FI.width !== w || FI.height !== n) FI = x.createImageData(w, n); const d = new Uint32Array(FI.data.buffer);
    for (let r = 0, i = 0; r < n; r++) { const k = 1 + (y0 + r + .5 - gy) / (90 * s) * .45, st = .64 / (s * k), v = (floor(560 / k * .64 * 1.6) & 127) << 7, fog = max(0, 1.9 - r / (13 * s)) , br = (r & 3) << 2; let u = (cam * .64 + (0 - w / 2) * st) % N; if (u < 0) u += N;
      for (let X = 0; X < w; X++, i++) { const e = abs(X / w - .5) * 2, l = fog + e * e * 1.3 + B4[br | X & 3]; d[i] = T[l > 4 ? 4 : l | 0][v | (u | 0) & 127]; u += st; } }
    x.putImageData(FI, 0, y0);
    x.fillStyle = "rgba(10,6,20,.55)"; x.fillRect(0, y0, w, 1);
  }

  // o: { w, h: pixel; hy, gy: orizzonte e terreno in pixel; s: pixel per unità; s0: misura di costruzione; cam; f: pavimento della collezione; back: cielo della collezione }
  function draw(x, id, o, t) {
    const { w, h, s, s0, cam } = o, hy = round(o.hy), a = A[id] || A.einstein; x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false;
    if (o.back) { x.drawImage(o.back, 0, 0); ground(x, w, h, hy, o.gy, s, cam, floorTex(id, o.f)); return; }
    const k = [id, w, h, s0.toFixed(3)].join(); if (PREV.k !== k) { PREV.v = build(A[id] ? id : "einstein", s0, w, h, round(o.hy0 || o.hy)); PREV.k = k; } const v = PREV.v, z = s / s0;
    x.drawImage(v.sky, 0, 0); const pos = [];
    for (const L of v.layers) { const lw = L.w * z, off = w / 2 - cam * L.k * s + t * L.dr * s; let X = mod(off, lw); X = X > 0 ? X - lw : X; pos.push([off, lw, L.k]); const D = ceil(lw), H = round(L.c.height * z), y = hy - round(L.up * z); for (X = round(X); X < w; X += round(lw)) x.drawImage(L.c, X, y, z === 1 ? L.w : D, H); }
    ground(x, w, h, hy, o.gy, s, cam, floorTex(id));
    if (a.dyn) { const d = { w, h, s, hy, cam, at: (i, X, y) => { const [off, lw] = pos[i]; let p = mod(off + X * s, lw); if (p > w / 2 + lw / 2) p -= lw; return [round(p), round(hy + y * s * cos(PIT))]; }, rect: (X, y, W2, H2, c) => { x.fillStyle = c; x.fillRect(round(X), round(y), max(1, round(W2)), max(1, round(H2))); }, dot: (X, y, c, n) => { x.fillStyle = c; x.fillRect(round(X), round(y), n, n); },
      line: (x0, y0, x1, y1, c) => { x.fillStyle = c; const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)))); for (let i = 0; i <= n; i++) x.fillRect(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), 1, 1); } }; a.dyn(t, d); }
  }
  // ------------------------------------------------------------------ ripresa libera: lo sfondo gira intorno e il pavimento è in prospettiva vera
  // v: la telecamera (vedi milk-fight3d.js, shot); o: { s0, hy0, w, h, base: dove siamo nell'arena, back, f }
  let FC = null, FM = null;
  function film(x, id, v, o, t) {
    const { w, h } = o, a = A[id] || A.einstein, cy = cos(v.yaw || 0), sy = sin(v.yaw || 0), cp = cos(v.pitch || 0), D = v.dist * v.s, far = 430, sl = v.s * v.dist / (v.dist + far);
    const f = F3.spot(v, v.x + sy * far * -1, 0, (v.z || 0) - cy * far), hy = round(f[1]), roll = v.roll || 0, turn = (v.yaw || 0) * D * .8, cam = o.base + v.x * cy + (v.z || 0) * sy; x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false;
    const over = roll ? ceil(h * .5) : 0, spinIt = () => { x.translate(v.cx, v.cy); x.rotate(roll); x.translate(-v.cx, -v.cy); }, oy = o.hy0;
    if (o.back) { const z = max(sl / o.s0, .6), W2 = ceil(w * z), H2 = ceil(h * z); x.fillStyle = "#0a0614"; x.fillRect(0, 0, w, h); x.save(); if (roll) spinIt(); const y = round(hy - oy * z); if (y > 0) x.drawImage(o.back, 0, 0, w, 2, -over, 0, w + over * 2, y + 1); for (let X = mod(-turn, W2) - W2 - over; X < w + over; X += W2) { if (round((X + over + turn) / W2) & 1) { x.save(); x.translate(round(X) + W2, 0); x.scale(-1, 1); x.drawImage(o.back, -1, y, W2 + 1, H2); x.restore(); } else x.drawImage(o.back, round(X), y, W2 + 1, H2); } x.restore();   /* a copie alterne riflesse: così la giunta non si vede */  }
    else {
      const k = [id, w, h, o.s0.toFixed(3)].join(); if (PREV.k !== k) { PREV.v = build(A[id] ? id : "einstein", o.s0, w, h, round(oy)); PREV.k = k; } const V = PREV.v, z = sl / o.s0;
      const sk = round(max(-h * .5, min(h * .5, hy - oy))); x.drawImage(V.sky, 0, 0, w, 2, 0, 0, w, max(0, sk) + 1); x.drawImage(V.sky, 0, sk); if (sk < 0) x.drawImage(V.sky, 0, h - 2, w, 2, 0, h + sk - 1, w, -sk + 2);
      x.save(); if (roll) spinIt();
      for (const L of V.layers) { const lw = L.w * z, off = w / 2 - cam * L.k * sl - turn + t * L.dr * sl, H = ceil(L.c.height * z), y = hy - round(L.up * z); if (y > h + over) continue; const n = ceil(lw); for (let X = mod(off + over, lw) - lw - over; X < w + over; X += lw) x.drawImage(L.c, round(X), y, n, H); if (y > 0) x.drawImage(L.c, 0, 0, L.w, 1, -over, -over, 1, 1); }
      x.restore();
    }
    // pavimento: per ogni pixel il punto dove il raggio tocca terra
    const TX = floorTex(id, o.back ? o.f : null); if (!FC || FC.width !== w || FC.height !== h) { FC = PX.mk(w, h); FM = FC.getContext("2d", { willReadFrequently: true }).createImageData(w, h); } const d = new Uint32Array(FM.data.buffer), M = F3.camera(v), q = 1 / (v.s * v.s);
    // l'inversa di una rotazione è la trasposta: così si va dai pixel al mondo
    const inv = (a2, b, c) => [(M[0] * a2 + M[4] * b + M[8] * c) * q, (M[1] * a2 + M[5] * b + M[9] * c) * q, (M[2] * a2 + M[6] * b + M[10] * c) * q], E = inv(v.cx - M[3], v.cy - M[7], D - M[11]), ax = inv(1, 0, 0), ay = inv(0, 1, 0), az = inv(0, 0, -D), lim = f[3] > .1 ? f[3] * 1.03 : (v.dist * cp + far) / v.dist;
    if (E[1] > -1) return; let top = h;
    // si vede terra solo dove il raggio scende abbastanza (sy >= lo): il cielo si salta a righe intere, e senza inclinazione distanza e foschia valgono per tutta la riga
    const lo = -E[1] / lim, flat = abs(ax[1]) < 1e-9, F4 = [0, 0, 0, 0];
    for (let Y = 0; Y < h; Y++) { const dy = Y + .5 - v.cy, r0 = ay[1] * dy + az[1], ra = r0 + ax[1] * (.5 - v.cx), rb = r0 + ax[1] * (w - .5 - v.cx), row = Y * w; if (max(ra, rb) < lo) { if (Y > top) d.fill(0, row, row + w); continue; } if (Y < top) top = Y;
      const bu = ay[0] * dy + az[0], bw = ay[2] * dy + az[2], b4 = (Y & 3) << 2;
      if (flat) { const r = -E[1] / r0, fog = max(0, r / lim * 4.2 - 2.2); for (let q2 = 0; q2 < 4; q2++) { const l = fog + B4[b4 | q2]; F4[q2] = TX[l > 4 ? 4 : l < 0 ? 0 : l | 0]; }
        const du = r * ax[0] * .64, dv = r * ax[2] * .64, u0 = (E[0] + r * (bu + ax[0] * (.5 - v.cx)) + o.base) * .64, w0 = (E[2] + r * (bw + ax[2] * (.5 - v.cx))) * .64; for (let X = 0; X < w; X++) d[row + X] = F4[X & 3][(floor(w0 + dv * X) & 127) << 7 | floor(u0 + du * X) & 127]; }
      else for (let X = 0; X < w; X++) { const dx = X + .5 - v.cx, ry = r0 + ax[1] * dx; if (ry < lo) { d[row + X] = 0; continue; } const r = -E[1] / ry, l = max(0, r / lim * 4.2 - 2.2) + B4[b4 | X & 3]; d[row + X] = TX[l > 4 ? 4 : l < 0 ? 0 : l | 0][(floor((E[2] + r * (bw + ax[2] * dx)) * .64) & 127) << 7 | floor((E[0] + r * (bu + ax[0] * dx) + o.base) * .64) & 127]; } }
    if (top < h) { FC.getContext("2d").putImageData(FM, 0, 0, 0, top, w, h - top); x.drawImage(FC, 0, top, w, h - top, 0, top, w, h - top); }
  }
  // prepara l'arena prima che serva, mentre si legge la schermata dell'incontro
  const prep = (id, o) => { const c = PX.mk(o.w, o.h); draw(c.getContext("2d", { willReadFrequently: true }), id, o, 0); };
  window.MX_ARENA = { draw, film, prep, rim: id => (A[id] || A.einstein).rim, gloss: id => !!(A[id] || {}).gloss, free: () => { PREV.k = ""; PREV.v = null; } };
})();
