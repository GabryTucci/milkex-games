/* MILKeX Games: i personaggi di Nightmare in pixel 3D, con il motore di Muurtal Kombat (milk-fight3d.js) e il modello di Mumù (milk-cow3d.js).
   Ogni concetto che fa paura è un solido vero; i fotogrammi si calcolano una volta sola e poi si riusano, pochi alla volta per non fermare il gioco.
   Le coordinate sono quelle dei disegni di milk-game.js: centro in (0, 0), larghi circa 36.
   MX_NIGHT3 → { alien(c, x, y, i, k, look, sc), ship(c, x, y, t, o) } */
(() => {
  if (window.MX_NIGHT3 || !window.MX_F3D || !window.MX_COW3) return;
  const { sin, cos, exp, abs, sqrt, max, min, round, floor, PI } = Math, TAU = 2 * PI, F3 = window.MX_F3D;
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  // lettere spesse: strati della stessa scritta, chiari davanti e scuri dietro
  const GL = new Map(); function mask(t) { let m = GL.get(t); if (m) return m; const n = 48, c = mk(n, n), x = c.getContext("2d", { willReadFrequently: true }); x.font = "italic 700 50px 'Cambria Math','STIX Two Math',Georgia,serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, n / 2, n / 2 + 1); const d = x.getImageData(0, 0, n, n).data; m = (u, v) => d[(min(n - 1, floor(v * n)) * n + min(n - 1, floor(u * n))) * 4 + 3] > 110; GL.set(t, m); return m; }
  function glyph(A, M, t, x, y, z, s, a, b) { const m = mask(t), h = s / 2; for (let i = 0; i < 5; i++) A.quad(M, [[x - h, y - h, z + i], [x + h, y - h, z + i], [x + h, y + h, z + i], [x - h, y + h, z + i]], [0, 0, 1], i > 3 ? a : b, (u, v) => m(u, v) ? 0 : -1); }

  // ogni modello: (A, M, k, m, d) con k fase del movimento, m colore pieno, d colore più scuro
  const MODEL = [
    // Fourier: un'onda piena
    (A, M, k, m) => { const f = x => -6 * sin(x * .35 + k) - 3 * sin(x * 1.05 + 2 * k) - 2 * sin(x * 1.75), z = 7, n = 24; for (let i = 0; i < n; i++) { const a = -18 + i * 1.5, b = a + 1.5, p = f(a), q = f(b); A.quad(M, [[a, p, z], [b, q, z], [b, 11, z], [a, 11, z]], [0, 0, 1], m); A.quad(M, [[a, p, -z], [b, q, -z], [b, q, z], [a, p, z]], [(q - p) / 1.5 * .6, -1, 0].map((v, _, w) => v / Math.hypot(...w)), m); } for (const [x, s] of [[-18, -1], [18, 1]]) A.quad(M, [[x, f(x), -z], [x, f(x), z], [x, 11, z], [x, 11, -z]], [s, 0, 0], m); },
    // Dirac: un picco altissimo e stretto
    (A, M, k, m) => { A.ell(M, 0, 10, 0, 18, 3.4, 9, m); A.limb(M, [[0, 10, 0], [0, 3, 0], [0, -14, 0], [0, -21 - 3 * sin(k * 2), 0]], [9, 5.6, 3.2, .5], m); },
    // tensore: una matrice di cubi fra parentesi
    (A, M, k, m, d) => { const T = { a: m }, B = { a: d }; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) A.box(M, -12.5 + i * 9, -12.5 + j * 9 + (i === 1 ? sin(k) * 1.5 : 0), -3.5, 7, 7, 7, T); for (const s of [-1, 1]) { A.box(M, s * 17.5 - 1.5, -16, -3, 3, 32, 6, B); for (const y of [-16, 13]) A.box(M, s > 0 ? 12.5 : -17, y, -3, 4.5, 3, 6, B); } },
    // spinore: una freccia ad anello che gira
    (A, M, k, m, d) => { const R = A.RZ(M, k), P = line(16, u => { const a = .5 + u * 4.7; return [13 * cos(a), 13 * sin(a), 0]; }), e = P[16], a = 5.2; A.limb(R, P, P.map(() => 3.6), m); A.limb(R, [e, [e[0] - sin(a) * 8.5, e[1] + cos(a) * 8.5, 0]], [6.6, .6], d); },
    // rotore: una spirale che gira su sé stessa
    (A, M, k, m) => { const n = 40, P = line(n, u => { const a = u * 13.4, r = 1 + a * 1.16; return [r * cos(a + k), r * sin(a + k) * .84, 5 - u * 7]; }); A.limb(M, P, P.map((_, i) => 2.9 - i / n * .9), m); },
    // gaussiana: una campana tornita
    (A, M, k, m, d) => { const w = 44 + 8 * sin(k), R = line(16, u => { const r = 17.5 * u; return [12 - 29 * exp(-r * r / w), 0, max(.1, r), max(.1, r * .8)]; }); A.loft(M, R, 24, m); A.ell(M, 0, 12, 0, 18.2, 1.8, 14.6, d); },
    // Jacobiano: le derivate fra due sbarre
    (A, M, k, m, d) => { for (const s of [-1, 1]) A.box(M, s * 16.5 - 1.8, -16, -4, 3.6, 32, 8, { a: m }); [[-7, -8, 0], [7, -8, 1], [-7, 9, 2], [7, 9, 3]].forEach(([x, y, i]) => glyph(A, M, "∂", x, y + sin(k + i * 1.6) * .9, -2, 16, m, d)); },
    // Schrödinger: la parte reale e quella immaginaria insieme fanno un'elica
    (A, M, k, m, d) => { const P = line(44, u => { const x = -18 + u * 36, e = exp(-x * x / 80) * 13.5; return [x, -e * cos(x * .8 - k), e * sin(x * .8 - k) * .8]; }); A.limb(M, [[-19, 0, 0], [19, 0, 0]], [1.1, 1.1], d); A.limb(M, P, P.map(() => 2.5), m); },
    // Lorentz: il cono di luce
    (A, M, k, m, d) => { for (const s of [-1, 1]) { const Y = s * (16.5 + sin(k) * .8); A.loft(M, s < 0 ? [[Y, 0, 15.5, 12], [0, 0, .5, .5]] : [[0, 0, .5, .5], [Y, 0, 15.5, 12]], 22, m, null, 0, TAU, 1); A.ell(M, 0, Y, 0, 15.6, 1.5, 12, d); } A.limb(M, [[0, -21, 0], [0, 21, 0]], [1.3, 1.3], d); },
    // entropia: particelle in disordine
    (A, M, k, m, d) => { for (let i = 0; i < 18; i++) { const a = i * 2.39 + k * (i % 3 ? 1 : -1), r = 4 + i * 7 % 13; A.ell(M, cos(a) * r, sin(a) * r * .84, sin(i * 4.1 + k) * 9, 3.7, 3.7, 3.7, i % 3 ? m : d); } },
    // Riemann: una griglia incurvata
    (A, M, k, m, d) => { const h = (x, y) => 9 - (x * x + y * y) / 34 + 2 * cos(k + x * .12); for (let i = -2; i <= 2; i++) { A.limb(M, line(12, u => { const x = -18 + u * 36, y = i * 7; return [x, y - 1, h(x, y)]; }), line(12, () => 1.9), m); A.limb(M, line(12, u => { const y = -15 + u * 30, x = i * 8; return [x, y - 1, h(x, y)]; }), line(12, () => 1.7), d); } },
    // oscillatore armonico: una massa appesa alla molla
    (A, M, k, m, d) => { const y = 5 * sin(k), e = 1 + y; A.box(M, -15, -20, -6, 30, 4, 12, { a: d }); A.limb(M, line(48, u => [6.5 * sin(u * TAU * 4.5), -16 + u * (e + 16), 6 * cos(u * TAU * 4.5)]), line(48, () => 1.5), m); A.box(M, -10, e, -8, 20, 13, 16, { a: m, u: d }); },
    // Taylor: la curva e il polinomio che la insegue
    (A, M, k, m, d) => { const n = 1 + floor(k / TAU * 3) % 3, P = line(24, u => { const x = -18 + u * 36, q = x / 7; let s = 0, f = 1; for (let j = 0; j < n; j++) { const e = 2 * j + 1; f = j ? f * (e - 1) * e : 1; s += (j % 2 ? -1 : 1) * q ** e / f; } return [x, max(-16, min(16, -9.5 * s)), -5]; }); A.limb(M, P, P.map(() => 1.5), d); const S = line(24, u => { const x = -18 + u * 36; return [x, -9.5 * sin(x / 7), 2]; }); A.limb(M, S, S.map(() => 3.5), m); },
    // doppia fenditura: la barriera e le frange
    (A, M, k, m, d) => { for (const [y, h] of [[-17, 11], [-2.5, 5], [6, 11]]) A.box(M, -17, y, -9, 5, h, 18, { a: m }); for (let i = -3; i <= 3; i++) { const y = i * 5, w = cos(i * .85 + sin(k) * .3) ** 2 * exp(-y * y / 280); A.box(M, 16 - 5 - 11 * w, y - 1.8, -7, 5 + 11 * w, 3.6, 14, { a: w > .35 ? m : d }); } },
    // Navier-Stokes: una goccia che ondeggia
    (A, M, k, m, d, w) => { const s = sin(k) * 1.4; A.loft(M, [[-20, s * 1.6, .3, .3], [-15, s, 2.4, 2.3], [-9, s * .5, 5.8, 5.5], [-3, 0, 9.8, 9], [3, 0, 13.4, 12], [8, 0, 14.4, 13], [12, 0, 12.4, 11.4], [15, 0, 7.6, 7], [16.4, 0, .4, .4]], 24, m); A.ell(M, -8 + s, 5, 8.5, 2, 3.2, 2, w); }];
  const COL = ["#c4a8ff", "#f2914f", "#bcd4ff", "#a184ec", "#ffb889", "#c4a8ff", "#f2914f", "#bcd4ff", "#a184ec", "#ffb889", "#c4a8ff", "#bcd4ff", "#ffb889", "#a184ec", "#f2914f"], DARK = { "#c4a8ff": "#6d48b8", "#f2914f": "#a03c1c", "#bcd4ff": "#5a72c0", "#a184ec": "#4f33a4", "#ffb889": "#b8584a" };

  // fotogrammi già fatti: chi non trova il suo e non ha più tempo in questo istante usa l'ultimo pronto
  const NP = 16, C = new Map(), LIM = matchMedia("(pointer:coarse)").matches ? 320 : 520, LAST = new Map(); let slot = 0, left = 0;
  function get(key, group, make, soon) {
    let f = C.get(key); if (f) { LAST.set(group, f); return f; }
    const now = performance.now(); if (now - slot > 11) { slot = now; left = 3; } if (left <= 0 && soon && LAST.has(group)) return LAST.get(group); left--;
    f = make(); C.set(key, f); if (C.size > LIM) C.delete(C.keys().next().value); LAST.set(group, f); return f;
  }
  // pixel del disegno per ogni pixel della tela: uno, o due sugli schermi fitti
  const S4 = c => { const m = c.getTransform(), g = Math.hypot(m.a, m.b) || 1, px = g >= 1.9 ? 2 : 1; return [g, px / g]; };
  // f: fotogramma con l'origine in (ax, ay); z: quanto vale un suo pixel. Si appoggia sui pixel della tela
  const blit = (c, f, x, y, z, g) => { const s = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.drawImage(f.c, round((x - f.ax * z) * g) / g, round((y - f.ay * z) * g) / g, f.c.width * z, f.c.height * z); c.imageSmoothingEnabled = s; };

  const eyes = (R, q) => get("e" + R + "," + q, "e" + R, () => F3.prop(34 * R, 22 * R, 17 * R, 11 * R, R, (M, A) => {
    const w = A.mat("#ffffff", "#c9bfe0"), i = A.mat("#1d1726", "#120d1a"), g = A.mat("#ffffff", "#ffffff", 0, 1); for (const s of [-1, 1]) { A.ell(M, s * 6.2, 0, 0, 4.6, 4.9, 3.4, w); A.ell(M, s * 6.2 + q * .95, .9, 2.6, 2.3, 2.7, 1.8, i); A.ell(M, s * 6.2 + q * .95 - .9, -.3, 4.2, .8, .8, .6, g); A.limb(M, [[s * 10.6, -6.6, 3], [s * 2.6, -3.3, 4.6]], [1.35, 1.35], i); }
  }, { th: 3 }));
  function alien(c, x, y, i, k, look, sc) {
    i %= MODEL.length; const [g, z] = S4(c), R = round(sc / z * 20) / 20, p = ((floor(k / TAU * NP) % NP) + NP) % NP, a = p / NP * TAU, yaw = .34 * sin(a), col = COL[i];
    const f = get("a" + R + "," + i + "," + p, "a" + R + "," + i, () => F3.prop(60 * R, 62 * R, 30 * R, 32 * R, R, (M, A) => { MODEL[i](A, A.RY(A.RX(M, -.2), yaw), a, A.mat(col, DARK[col]), A.mat(DARK[col]), A.mat("#fff2e2", "#ffd0a8", 0, 1)); }, { th: 4 }), 1);
    const Y = y + sin(k) * 1.5; blit(c, f, x, Y, z, g); blit(c, eyes(R, max(-2, min(2, round(look * 1.5)))), x + sin(yaw) * 5 * sc, Y - 3 * sc, z, g);
  }

  /* Mumù nella navicella. o: score (le otto luci contano in binario), V: skin della navicella (g alone, f fiamma, h scafo, s filo, a e b macchie), tilt: da che parte si piega, sc */
  function ship(c, x, y, t, o = {}) {
    const V = o.V, sc = o.sc || 1.3, [g, z] = S4(c), R = round(sc / z * 20) / 20, ph = floor(t / 130) % 8, blink = t % 4300 < 140 ? 1 : 0, on = t % 1200 < 600 ? 1 : 0, tl = max(-2, min(2, round(o.tilt || 0))), id = V ? [V.f, V.h, V.s, V.a, V.b].join() : "";
    const f = get(["s", R, id, ph, blink, on, tl].join(), "s" + R + id, () => {
      let P, L = [], hat; const w = 84 * R, h = 84 * R, b = F3.prop(w, h, 42 * R, 52 * R, R, (M0, A) => {
        const { mat, ell, limb, at } = A, M = A.RX(A.RZ(M0, tl * .07), -.3), hull = V ? V.h[0] : "#4b3b7c", hu = mat(hull, V ? V.h[1] : "#241a40"), hd = mat(V ? V.h[1] : "#2c2150"), rim = mat(V ? V.s : "#c4a8ff"), ring = (y, r, n = 26) => line(n, u => [cos(u * TAU) * r, y, sin(u * TAU) * r * .62]);
        // scafo: disco, fondo, bordo luminoso e pozzetto dove sta la mucca
        ell(M, 0, 11, 0, 28.5, 7.4, 17.6, hu, (u, v, q) => v < .5 && abs(Math.atan2(q, u) / PI * 8 % 1) < .07 ? hd : 0); ell(M, 0, 15.5, 0, 15, 6, 9.4, hd); const e = ring(10.5, 29.4); limb(M, e, e.map(() => 1.9), rim); const e2 = ring(5.6, 16.5); limb(M, e2, e2.map(() => 1.7), rim);
        for (let i = 0; i < 8; i++) { const a = (i - 3.5) * .2 + PI / 2, q = [-cos(a) * 25.4, 13.6, sin(a) * 15.6]; ell(M, ...q, 1.5, 1.5, 1.2, hd); L.push(at(M, q[0], q[1], q[2])); }
        // antenna e fiamma
        limb(M, [[22, 8, -2], [26, -11, -2]], [.8, .6], mat("#a89fc4", "#5c5478")); ell(M, 26, -12.5, -2, 2.3, 2.3, 2.3, on ? mat("#8dffb4", "#8dffb4", 0, 1) : mat("#3d7a55")); const fl = [5, 8, 6, 9, 5.5, 7, 9.5, 6.5][ph]; limb(M, [[0, 19, 0], [0, 21 + fl, 0]], [5.4, .8], mat(V ? `#${V.f.split(",").map(v => (+v).toString(16).padStart(2, "0")).join("")}` : "#f2914f", 0, 0, 1)); limb(M, [[0, 19, 3], [0, 19 + fl * .6, 3]], [3.2, .5], mat("#fff0b0", "#fff0b0", 0, 1));
        // abitacolo: parete rialzata, fondo scuro, sedile; il bordo davanti copre Mumù fino al petto
        A.loft(M, [[-1, 0, 16.4, 11], [8, 0, 19.5, 13]], 30, hu, (a, y) => y > 1.6 && y < 4.6 && a * 20 / TAU % 1 < .3 ? hd : 0, 0, TAU, 1); ell(M, 0, 4.4, 0, 16, 1.4, 10.6, mat("#1b1430", "#0e0a1c")); const e3 = line(26, u => [cos(u * TAU) * 16.4, -1.4, sin(u * TAU) * 11]); limb(M, e3, e3.map(() => 1.5), rim);
        ell(M, 0, -5, -7.6, 10.4, 12.4, 2.4, hd, (u, v) => u * u + v * v > .76 ? rim : 0);
        // tuta e collo: la testa poggia sulle spalle
        const su = mat("#eef1fc", "#9aa1c6"), su2 = mat("#c9cfe6", "#7d83ab"), or = mat("#ff9a4c", "#b8511a"), hoof = mat("#7f84a8", "#4a4d70"), dk = mat("#33284f", "#140e26"), gold = mat("#ffc24a", "#a8641c", 1), st = tl * .3;
        ell(M, 0, .5, -2.8, 8.4, 10.6, 5.6, su); limb(M, [[0, -6, -2.6], [tl * .3, -15, -2]], [6.4, 5.6], mat("#fbf7ef", "#c9b7cf")); const co = line(16, u => [cos(u * TAU) * 7, -8.4, -2.6 + sin(u * TAU) * 6]); limb(M, co, co.map(() => 1.4), su2, q => floor(q) % 4 === 1 ? or : 0);
        // volante rotondo: corona scura, tre razze e mozzo dorato; sta fra Mumù e il bordo e non tocca niente
        const WY = -4, WZ = 6.6, WR = 5.7, Y = A.RZ(A.T(M, 0, WY, WZ), st), wh = line(28, u => [cos(u * TAU) * WR, sin(u * TAU) * WR, 0]);
        limb(M, [[0, 5, 5], [0, WY, WZ - .6]], [1.5, 1.3], dk); limb(Y, wh, wh.map(() => 1.15), dk); for (const a of [.12, PI - .12, PI / 2]) limb(Y, [[0, 0, 0], [cos(a) * WR, sin(a) * WR, 0]], [1.1, .8], gold); ell(Y, 0, 0, .6, 2, 2, 1.3, gold); ell(Y, 0, 0, 1.5, 1, 1, .8, on ? mat("#8dffb4", "#8dffb4", 0, 1) : mat("#3d7a55")); ell(Y, 0, -WR, .5, 1.1, 1.3, 1, or);
        for (const s of [-1, 1]) { const a = st + (s > 0 ? -.5 : PI + .5), gx = cos(a) * (WR + .5), gy = WY + sin(a) * (WR + .5); limb(M, [[s * 7.2, -5, -2.4], [s * 11.4, 0, 2.2], [gx + s * 1.6, gy + 1.4, WZ - 1.4]], [2.9, 2.5, 2], su); ell(M, gx + s * 1.1, gy + .9, WZ - .9, 2.2, 1.6, 2, or); ell(M, gx, gy, WZ + .1, 2.1, 2, 2, hoof); }
        // la testa guarda dove si va
        window.MX_COW3.build(A.SC(A.RZ(A.T(M0, tl * .4, -16.9, -1.6), tl * .1), .96), A, { p: 0, walk: 0, lie: 0, closed: 0 }, { ph: ph / 8, pal: { m: "#fbf7ef", a: V ? V.b : "#f0884a", b: V ? V.a : "#7b4fd6" }, astro: 1, t, blink, head: 1, yaw: .86 - tl * .24, pitch: -.1 }); P = { c: at(M, 0, -1.4, 0) };
      }, { th: 2.2 });
      // cupola di vetro: chiude tutto l'abitacolo, con il riflesso in alto a sinistra
      const pd = 4 + round(9 * R), d = mk(b.c.width + pd * 2, b.c.height + pd * 2), X = d.getContext("2d"), cx = P.c[0] - 42 * R + b.ax + pd, cy = P.c[1] - 52 * R + b.ay + pd, rx = 17.8 * R, ru = 32 * R, rd = 3.4 * R, ca = cos(tl * .07), sa = sin(tl * .07), px = 1.1; X.drawImage(b.c, pd, pd);
      for (let Y = 0; Y < d.height; Y++) for (let q = 0; q < d.width; q++) { const a0 = q + .5 - cx, e0 = Y + .5 - cy, a = a0 * ca + e0 * sa, e = e0 * ca - a0 * sa, up = e < 0, ry = up ? ru : rd, n = up ? (abs(a / rx) ** 2.9 + abs(e / ry) ** 2.9) ** (1 / 2.9) : Math.hypot(a / rx, e / ry); if (n > 1) continue; const m = (1 - n) * rx; if (up && m < px) X.fillStyle = "#e3ecff"; else if (up && m > 2.4 && m < 4 && a < -rx * .34 && e < -ru * .42 && e > -ru * .84) X.fillStyle = "#ffffff"; else if (up && m < 2.4 && (q + Y & 1)) X.fillStyle = "rgba(190,214,255,.5)"; else X.fillStyle = up ? "rgba(188,212,255,.1)" : "rgba(188,212,255,0)"; X.fillRect(q, Y, 1, 1); }
      return { c: d, ax: b.ax + pd, ay: b.ay + pd, L: L.map(q => [q[0] - 42 * R, q[1] - 52 * R]) };
    }, 1);
    blit(c, f, x, y, z, g); const s = max(1, round(R * 1.3)), n = (o.score >> 0) & 255; c.fillStyle = "#ffb070"; f.L.forEach(([a, b], i) => { if (n >> (7 - i) & 1) c.fillRect(round((x + (round(a) - (s >> 1)) * z) * g) / g, round((y + (round(b) - (s >> 1)) * z) * g) / g, s * z, s * z); });
  }
  /* Lo scudo del formulario: una sfera di vetro a piastre esagonali che racchiude la navicella, con i simboli incisi e la faccia di dietro che si
     intravede. Di ogni fotogramma si calcola una volta sola quale piastra c'è in ogni pixel; poi basta colorarle, e finché non succede niente si riusa l'immagine.
     o: { a: ms da quando si è acceso, z: ms che restano, hit: [angolo, ms dall'urto], back: solo la metà dietro la navicella } */
  const SH = { n: 24, map: new Map(), img: new Map() }, SIGN = ["∫", "π", "Σ", "∂", "ψ", "ħ", "∇", "Δ", "λ", "Ω"], BY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const u32 = (r, g, b, a) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  // centri delle piastre: i vertici di un icosaedro suddiviso, che danno esagoni e dodici pentagoni; si ripete ogni quinto di giro
  const HEX = (() => { const P = [[0, 1, 0]], y = 1 / sqrt(5), r = 2 * y; for (let i = 0; i < 5; i++) P.push([r * cos(i * TAU / 5), y, r * sin(i * TAU / 5)]); for (let i = 0; i < 5; i++) P.push([r * cos((i + .5) * TAU / 5), -y, r * sin((i + .5) * TAU / 5)]); P.push([0, -1, 0]);
    const o = new Map(), F = 3, d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) { if (d(P[i], P[j]) < .4 || d(P[j], P[k]) < .4 || d(P[i], P[k]) < .4) continue; for (let a = 0; a <= F; a++) for (let b = 0; a + b <= F; b++) { const c = F - a - b, v = [0, 1, 2].map(q => (P[i][q] * a + P[j][q] * b + P[k][q] * c) / F), l = Math.hypot(...v), w = v.map(q => q / l); o.set(w.map(q => (q + 9).toFixed(3)).join(), w); } }
    // stessa lettera sulle piastre che si scambiano di posto ruotando di un quinto di giro
    const L = [...o.values()], S = [], nm = v => { let a = Math.atan2(v[2], v[0]) / (TAU / 5); a = ((a % 1) + 1.001) % 1; return v[1].toFixed(2) + a.toFixed(1); }; return L.map(v => { const k = nm(v); let i = S.indexOf(k); if (i < 0) i = S.push(k) - 1; return { v, g: i % 2 ? SIGN[(i >> 1) % SIGN.length] : "", r: (i * 37 % 64) / 64 }; }); })();
  // due pixel accanto stanno sulla stessa piastra o su due vicine: basta confrontare quelle
  const ALL = HEX.map((_, i) => i), NEAR = HEX.map(h => ALL.filter(i => { const v = HEX[i].v; return v[0] * h.v[0] + v[1] * h.v[1] + v[2] * h.v[2] > .72; }));
  function shMap(R, ph) {
    const key = R + "," + ph; let m = SH.map.get(key); if (m) return m; const n = R * 2 + 1, a = ph / SH.n * TAU / 5, T = .42, ca = cos(a), sa = sin(a), ct = cos(T), st = sin(T), id = [new Uint8Array(n * n), new Uint8Array(n * n)], kd = [new Uint8Array(n * n), new Uint8Array(n * n)];
    // piastre già girate: y verso il basso come sullo schermo
    const V = HEX.map(h => { const x = h.v[0] * ca - h.v[2] * sa, z = h.v[0] * sa + h.v[2] * ca, y = -h.v[1]; return [x, y * ct + z * st, -y * st + z * ct]; });
    for (let Y = 0; Y < n; Y++) for (let X = 0, was = [-1, -1]; X < n; X++) { const x = (X - R) / R, y = (Y - R) / R, q = 1 - x * x - y * y; if (q < 0) continue; const z0 = sqrt(q), p = Y * n + X;
      for (let s = 0; s < 2; s++) { const z = s ? -z0 : z0; let b = -2, c = -2, bi = 0; const L = was[s] < 0 ? ALL : NEAR[was[s]]; for (let j = 0; j < L.length; j++) { const i = L[j], v = V[i], e = v[0] * x + v[1] * y + v[2] * z; if (e > b) { c = b; b = e; bi = i; } else if (e > c) c = e; } was[s] = bi;
        id[s][p] = bi + 1; let k = b - c < .55 / R ? 1 : b - c < 1.15 / R ? 2 : 0; if (!k && !s && HEX[bi].g && V[bi][2] > .3 && V[bi][2] < .86) { const v = V[bi], l = Math.hypot(v[0], v[2]) || 1, u1 = (x * v[2] - z * v[0]) / l, v1 = (y - v[1] * b) / max(.4, l); if (mask(HEX[bi].g)(.5 + u1 * 2.7, .5 + v1 * 2.7)) k = 3; } kd[s][p] = k; } }
    m = { n, V, id, kd }; SH.map.set(key, m); return m;
  }
  function shImg(R, ph, s, o) {
    const live = o.a < 520 || o.z < 1300 || o.hit && o.hit[1] < 460, key = R + "," + ph + "," + s; if (!live && SH.img.has(key)) return SH.img.get(key);
    const m = shMap(R, ph), n = m.n, c = live ? SH.tmp && SH.tmp[s] && SH.tmp[s].width === n ? SH.tmp[s] : ((SH.tmp = SH.tmp || [])[s] = mk(n, n)) : mk(n, n), x = c.getContext("2d", { willReadFrequently: live }), im = x.createImageData(n, n), d = new Uint32Array(im.data.buffer);
    // stato di ogni piastra: 0 spenta, poi quanto è accesa
    const N = m.V.length, on = new Uint8Array(N + 1), hot = new Float32Array(N + 1), lt = new Float32Array(N + 1); for (let i = 0; i < N; i++) { const v = m.V[i], r = HEX[i].r, born = (v[1] + 1) / 2 * 330 + r * 90; on[i + 1] = o.a > born && !(o.z < 420 && o.z < (1 - r) * 420) && !(o.z < 1300 && r < .3 && (o.z / 110 | 0) % 2) ? 1 : 0; let h = max(0, 1 - (o.a - born) / 170); if (o.hit && o.hit[1] < 460) { const w = Math.acos(max(-1, min(1, cos(o.hit[0]) * v[0] + sin(o.hit[0]) * v[1]))), e = o.hit[1] / 460; h = max(h, (1 - e) * max(0, 1 - abs(w - e * 1.7) * 2.2), (1 - e * 2) * (w < .5 ? 1 : 0)); } hot[i + 1] = h; lt[i + 1] = max(0, -.5 * v[0] - .66 * v[1] + .56 * v[2]); }
    const I = m.id[s], K = m.kd[s]; for (let Y = 0, p = 0; Y < n; Y++) for (let X = 0; X < n; X++, p++) { const i = I[p]; if (!i || !on[i]) continue; const k = K[p], h = hot[i], dt = (BY4[(Y & 3) << 2 | X & 3] + .5) / 16, qx = (X - R) / R, qy = (Y - R) / R, e = qx * qx + qy * qy;
      if (s) { if (k === 1) d[p] = u32(96, 122, 214, 120); continue; }
      if (e > (1 - 1.6 / R) ** 2) { d[p] = u32(227, 236, 255, 235); continue; } if (h > dt * .9 + .08) { d[p] = u32(255, 255, 255, k ? 250 : 190); continue; }
      const l = lt[i] + e * .35; if (k === 1) d[p] = l > .72 ? u32(240, 246, 255, 235) : u32(148, 178, 255, 205); else if (k === 3) d[p] = u32(255, 214, 160, 225); else if (k === 2) d[p] = u32(48, 66, 160, 84); else d[p] = l + dt * .3 > .98 ? u32(226, 238, 255, 96) : l + dt * .3 > .7 ? u32(168, 196, 255, 48) : u32(96, 128, 230, 26); }
    x.putImageData(im, 0, 0); if (!live) SH.img.set(key, c); return c;
  }
  function shield(c, x, y, r, t, o) { const [g, z] = S4(c), R = round(r / z), ph = floor(t / 105) % SH.n, k = o.a < 260 ? .86 + .14 * (o.a / 260) + sin(o.a / 260 * PI) * .06 : 1, im = shImg(R, ph, o.back ? 1 : 0, o); blit(c, { c: im, ax: im.width / 2, ay: im.height / 2 }, x, y, z * k, g); }
  // ---------- gli aiuti dell'esame: gli oggetti di prima, ma solidi. Dodici fotogrammi a testa, calcolati una volta sola
  const AIU = {
    form(A, M) { const c = A.mat("#bcd4ff", "#4a62b4"), p = A.mat("#fff8ea", "#c9b7a4"), o = A.mat("#ff9a4c", "#a8481a"), d = A.mat("#5a72c0", "#33458c"); A.box(M, -11, -14, -4.5, 22, 28, 2, { a: c }); A.box(M, -9, -12.5, -2.5, 19, 25, 5, { a: p }); A.box(M, -11, -14, 2.5, 22, 28, 2, { a: c }); A.box(M, -12.5, -14, -4.5, 3, 28, 9, { a: d }); A.box(M, -6, -9, 4.5, 13, 7, 1, { a: p }); glyph(A, M, "Σ", .5, 6, 3, 15, d, d); A.box(M, 4, 12, -1, 3, 6, 1.4, { a: o }); },
    calc(A, M) { const c = A.mat("#f2914f", "#8c3416"), s = A.mat("#bff0c8", "#5c9c74"), b = A.mat("#fff2e2", "#c9a590"), v = A.mat("#8d63e8", "#4a2f9a"); A.box(M, -10.5, -15, -3.5, 21, 30, 7, { a: c }); A.box(M, -8, -12.5, 3.5, 16, 7, 1, { a: s }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) A.box(M, -8 + i * 5.8, -2.5 + j * 5.4, 3.5, 4.4, 4, 1.8, { a: i === 2 && j === 2 ? v : b }); },
    rule(A, M) { const Q = A.RZ(M, -.72), c = A.mat("#c4a8ff", "#5a3aa8"), n = A.mat("#33205e", "#1c0f26"), l = A.mat("#e8dcff", "#9a80d8"); A.box(Q, -19, -5, -2, 38, 10, 4, { a: c, u: l }); for (let i = 0; i < 9; i++) A.box(Q, -17 + i * 4.1, -5, 2, 1.3, i % 2 ? 3 : 5, .7, { a: n }); },
    gomma(A, M) { const Q = A.RZ(M, -.5), r = A.mat("#ff9fb0", "#b8486a"), w = A.mat("#fbf7ef", "#c9b7cf"), b = A.mat("#6f86e0", "#3a4a9c"); A.box(Q, -15, -7, -5, 11, 14, 10, { a: r }); A.box(Q, -4, -7.8, -5.8, 18, 15.6, 11.6, { a: w }); A.box(Q, 1, -8.1, -6.1, 6, 16.2, 12.2, { a: b }); },
    caffe(A, M, k) { const w = A.mat("#fbf3e4", "#c0a48c"), c = A.mat("#6b3a24", "#3a1c14"), o = A.mat("#e9a45c", "#a8561c"), v = A.mat("#ffffff", "#d8cdea", 0, .6); A.ell(M, 0, 12.5, 0, 15, 1.8, 12, o); A.loft(M, [[-6, 0, 10.5, 9.5], [2, 0, 10, 9], [8, 0, 7.6, 7], [11.5, 0, 5, 4.6]], 22, w); A.ell(M, 0, -5.4, 0, 9.4, 1.2, 8.4, c); A.limb(M, line(9, u => [10 + 6 * sin(u * PI), -3 + u * 9, 0]), line(9, () => 1.7), w); for (const s of [-1, 1]) A.limb(M, line(6, u => [s * 3.4 + 1.6 * sin(u * 5 + k), -9 - u * 8, 0]), line(6, u => 1.5 - u * .9), v); }
  };
  const aiutoF = (id, p, R) => F3.prop(46 * R, 46 * R, 23 * R, 24 * R, R, (M, A) => { const a = p / 12 * TAU; AIU[id](A, A.RY(A.RX(M, -.32), .55 * sin(a) + (id === "caffe" ? .2 : id === "form" || id === "gomma" ? .1 : .4)), a); }, { th: 3 });
  function aiuto(c, x, y, id, t, sc = 1.25) { const [g, z] = S4(c), R = round(sc / z * 20) / 20, p = floor(t / 110) % 12; blit(c, get("h" + id + R + "," + p, "h" + id + R, () => aiutoF(id, p, R), 1), x, y, z, g); }
  const ICA = {}, aiutoImg = id => ICA[id] || (ICA[id] = aiutoF(id, 1, 1.4).c.toDataURL());
  window.MX_NIGHT3 = { alien, ship, shield, aiuto, aiutoImg, clear: () => { SH.map.clear(); SH.img.clear(); C.clear(); LAST.clear(); } };
})();
