/* MILKeX — Mumù Kart, prima parte: mucche, veicoli, piste e grafica in pixel art.
   I kart sono modellini fatti di sfere, scatole, cilindri e anelli: si disegnano una volta da 24 angoli, con pochi toni per
   colore e il contorno scuro, come gli sprite precalcolati delle console a 16 bit. Le piste sono curve chiuse dipinte su
   una mappa di 2048×2048 che il gioco vede in prospettiva. */
(() => {
  if (window.MX_KART_ART) return;
  const PX = window.MX_PX, { sin, cos, atan2, hypot, floor, round, max, min, abs, PI, sqrt } = Math, TAU = PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const INK = "#140c1e", RGB = {}, rgb = h => RGB[h] || (RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;

  // ------------------------------------------------------------------ modellini → sprite
  // ["e",x,y,z, rx,ry,rz, colore] ellissoide · ["b",x,y,z, mezzo lato x,y,z, colore] scatola · ["c",x,y,z, raggio, mezza altezza, asse, colore] cilindro
  // ["t",x,y,z, raggio, spessore, asse, colore] anello. Ultimo elemento facoltativo: { em: luminoso, r: [asse, angolo] }. x a destra, y avanti, z in alto.
  const TONE = [.48, .7, .9, 1.06, 1.24];
  function render(prims, ang, size, sc, pitch = .36, base = 6) {
    const N = size * size, zb = new Float32Array(N).fill(1e9), col = new Uint32Array(N), ca = cos(ang), sa = sin(ang), cp = cos(pitch), sp = sin(pitch), cx = size / 2, by = size - base, st = .78 / sc;
    let P = null, O = null, rc = 0, rs = 0;
    const put = (x, y, z, nx, ny, nz, u, v) => {
      if (O && O.r) { const [ax] = O.r, X = x - P[1], Y = y - P[2], Z = z - P[3]; if (ax === "x") { y = P[2] + Y * rc - Z * rs; z = P[3] + Y * rs + Z * rc; const q = ny; ny = q * rc - nz * rs; nz = q * rs + nz * rc; } else if (ax === "y") { x = P[1] + X * rc + Z * rs; z = P[3] - X * rs + Z * rc; const q = nx; nx = q * rc + nz * rs; nz = -q * rs + nz * rc; } else { x = P[1] + X * rc - Y * rs; y = P[2] + X * rs + Y * rc; const q = nx; nx = q * rc - ny * rs; ny = q * rs + ny * rc; } }
      const X = x * ca - y * sa, Y = x * sa + y * ca, NX = nx * ca - ny * sa, NY = nx * sa + ny * ca, d = Y * cp - z * sp, facing = NY * cp - nz * sp; if (facing > .12) return;
      const px = cx + X * sc | 0, py = by - (z * cp + Y * sp) * sc | 0; if (px < 1 || py < 1 || px >= size - 1 || py >= size - 1) return; const i = py * size + px; if (d >= zb[i]) return; zb[i] = d;
      let c = P[P.length - (O ? 2 : 1)]; if (typeof c === "function") c = c(u, v, nx, ny, nz); if (!c) return; const q = rgb(c), l = O && O.em ? 1.08 : TONE[cl(floor((.52 - NX * .34 - NY * .3 + nz * .4) * 4.2), 0, 4)], cool = l < .8 ? 10 : 0;
      col[i] = 0xff000000 | min(255, q[2] * l + cool) << 16 | min(255, q[1] * l) << 8 | min(255, q[0] * l);
    };
    for (P of prims) {
      if (!P) continue; const e = P[P.length - 1]; O = e && typeof e === "object" ? e : null; if (O && O.r) { rc = cos(O.r[1]); rs = sin(O.r[1]); } const [k, x, y, z] = P;
      if (k === "e") { const [, , , , a, b, c] = P, n = max(4, Math.ceil(PI * max(a, b, c) / st)); for (let i = 0; i <= n; i++) { const t = PI * i / n, q = sin(t), h = cos(t), m = max(3, Math.ceil(TAU * max(a, b) * q / st)); for (let j = 0; j < m; j++) { const f = TAU * j / m, X = q * cos(f), Y = q * sin(f); put(x + a * X, y + b * Y, z + c * h, X, Y, h, j / m, i / n); } } }
      else if (k === "b") { const [, , , , a, b, c] = P, F = (n, p, q, fn) => { const I = max(1, Math.ceil(2 * p / st)), J = max(1, Math.ceil(2 * q / st)); for (let i = 0; i <= I; i++) for (let j = 0; j <= J; j++) fn(-p + 2 * p * i / I, -q + 2 * q * j / J, i / I, j / J); };
        F(0, b, c, (p, q, u, v) => { put(x - a, y + p, z + q, -1, 0, 0, u, v); put(x + a, y + p, z + q, 1, 0, 0, u, v); }); F(0, a, c, (p, q, u, v) => { put(x + p, y - b, z + q, 0, -1, 0, u, v); put(x + p, y + b, z + q, 0, 1, 0, u, v); }); F(0, a, b, (p, q, u, v) => put(x + p, y + q, z + c, 0, 0, 1, u, v)); }
      else if (k === "c") { const [, , , , r, h, ax] = P, m = max(6, Math.ceil(TAU * r / st)), n = max(1, Math.ceil(2 * h / st)), A = (c, s, t) => ax === "z" ? [c, s, t] : ax === "x" ? [t, c, s] : [c, t, s];
        for (let j = 0; j < m; j++) { const f = TAU * j / m, c = cos(f), s = sin(f), nn = A(c, s, 0); for (let i = 0; i <= n; i++) { const q = A(c * r, s * r, -h + 2 * h * i / n); put(x + q[0], y + q[1], z + q[2], nn[0], nn[1], nn[2], j / m, i / n); } for (let R = 0; R < r; R += st) for (const s2 of [-1, 1]) { const q = A(c * R, s * R, h * s2), w = A(0, 0, s2); put(x + q[0], y + q[1], z + q[2], w[0], w[1], w[2], R / r, s2); } } }
      else if (k === "t") { const [, , , , R, r, ax] = P, m = max(8, Math.ceil(TAU * (R + r) / st)), n = max(5, Math.ceil(TAU * r / st)), A = (a, b, t) => ax === "z" ? [a, b, t] : ax === "x" ? [t, a, b] : [a, t, b]; for (let j = 0; j < m; j++) { const f = TAU * j / m, c = cos(f), s = sin(f); for (let i = 0; i < n; i++) { const g = TAU * i / n, a = cos(g), b = sin(g), q = A(c * (R + r * a), s * (R + r * a), r * b), w = A(c * a, s * a, b); put(x + q[0], y + q[1], z + q[2], w[0], w[1], w[2], j / m, i / n); } } }
    }
    const src = col.slice(), ik = 0xff1e0c14; for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) { const i = y * size + x; if (src[i]) { if (src[i - 1] && zb[i] - zb[i - 1] > 3.2 || src[i + 1] && zb[i] - zb[i + 1] > 3.2) col[i] = ik; continue; } if (src[i - 1] || src[i + 1] || src[i - size] || src[i + size]) col[i] = ik; }
    const c = PX.mk(size, size), g = c.getContext("2d"), im = g.createImageData(size, size); new Uint32Array(im.data.buffer).set(col); g.putImageData(im, 0, 0); c.base = base; c.sc = sc; return c;
  }

  // ------------------------------------------------------------------ le mucche
  const wheel = (x, y, r = 3, w = 1.7, c = "#2b2438", h = "#d9cdf5") => [["c", x, y, r, r, w, "x", (u, v) => abs(v) === 1 ? u < .5 ? h : c : c]];
  const wheels = (x, y0, y1, r, w, c, h) => [...wheel(-x, y0, r, w, c, h), ...wheel(x, y0, r, w, c, h), ...wheel(-x, y1, r, w, c, h), ...wheel(x, y1, r, w, c, h)];
  // la mucca al volante, seduta in (0, y, z); s: { f pelo, s1 s2 macchie, coat, coat2 vestito, hat }
  function cow(y, z, s) {
    const f = s.f || "#fbf7ef", s1 = s.s1, s2 = s.s2, H = z + 8.6, L = [
      ["e", 0, y, z + 2.6, 4.3, 3.4, 4.2, s.coat ? (u, v) => u > .7 && u < .8 ? s.coat2 : s.coat : (u, v) => u > .55 && u < .72 && v > .25 && v < .6 ? s1 : u > .8 && u < .95 && v > .4 && v < .75 ? s2 : f],
      ["e", 0, y + .4, H, 4.2, 4, 3.9, (u, v) => u > .74 && u < .93 && v > .16 && v < .52 ? s2 : u > .5 && u < .64 && v > .3 && v < .7 ? s1 : f],
      ["e", 0, y + 4, H - 1.4, 2.9, 2, 2.1, "#f2a3b0"], ["e", -1.1, y + 5.8, H - 1.1, .55, .4, .55, "#8a4a5c"], ["e", 1.1, y + 5.8, H - 1.1, .55, .4, .55, "#8a4a5c"],
      ["e", -1.9, y + 3.9, H + 1.2, .85, .5, 1.1, "#140c1e"], ["e", 1.9, y + 3.9, H + 1.2, .85, .5, 1.1, "#140c1e"],
      ["e", -5.2, y, H + .9, 2.1, .9, 1.1, s1], ["e", 5.2, y, H + .9, 2.1, .9, 1.1, f], ["c", -2.7, y, H + 4.2, .75, 1.5, "z", "#e8d9b0"], ["c", 2.7, y, H + 4.2, .75, 1.5, "z", "#e8d9b0"],
      ["e", -4, y + 3, z + 2.4, 1.3, 2.4, 1.2, s.coat || f], ["e", 4, y + 3, z + 2.4, 1.3, 2.4, 1.2, s.coat || f]];
    const T = HATS[s.hat]; return T ? L.concat(T(y, H, s)) : L;
  }
  const HATS = {
    casco: (y, H) => [["t", 0, y + .4, H - 2.6, 4.1, .9, "z", "#c9c2da"], ["c", 0, y - 4.6, H - 4, 1.9, 2.6, "z", "#d9d3e6"], ["e", 3.4, y, H + 6.2, .8, .8, .8, "#ff9a4c", { em: 1 }], ["c", 3.4, y, H + 4.6, .3, 1.5, "z", "#9a90b2"]],
    atomo: (y, H) => [["t", 0, y, H + 5.4, 4, .45, "z", "#b98cff", { em: 1, r: ["y", .35] }], ["e", 0, y, H + 5.4, 1.1, 1.1, 1.1, "#ff9a4c", { em: 1 }]],
    capelli: (y, H) => [["e", 0, y - .8, H + 2.8, 4.6, 3.6, 2.6, "#e9e6f0"], ["e", -4, y - .6, H + 2, 2.3, 2.4, 2.4, "#f7f5fb"], ["e", 4, y - .6, H + 2, 2.3, 2.4, 2.4, "#f7f5fb"], ["e", 0, y - 3.4, H + .4, 3.4, 1.6, 3, "#dcd7e8"], ["e", 0, y + 5.4, H - 2.7, 1.9, .7, .7, "#f7f5fb"]],
    crocchia: (y, H, s) => [["e", 0, y - .8, H + 2, 4.5, 3.8, 2.8, s.hair || "#5a3a2a"], ["e", 0, y - 2.4, H + 4.8, 2.1, 2, 1.9, s.hair || "#5a3a2a"]],
    parrucca: (y, H) => [["e", 0, y - .9, H + 2.2, 4.6, 3.8, 2.7, "#efe3c8"], ...[-1, 1].flatMap(k => [0, 1, 2].map(i => ["e", k * 4.6, y - .6, H + .6 - i * 2.4, 1.7, 1.9, 1.5, i % 2 ? "#dccca8" : "#efe3c8"]))],
    fedora: (y, H) => [["c", 0, y, H + 3.1, 6.1, .45, "z", "#6b4a34"], ["e", 0, y, H + 4.6, 3.5, 3.9, 2.3, "#7d5940"], ["c", 0, y, H + 3.9, 3.75, .5, "z", "#2b1c14"]],
    riga: (y, H) => [["e", 0, y - .6, H + 2.2, 4.4, 3.7, 2.4, "#241c30"], ["e", 0, y + 5.7, H - 2.5, 1.8, .5, .55, "#241c30"], ["e", 5.2, y - .4, H + 5, .7, .7, .7, "#8fe3ff", { em: 1 }], ["e", -5.2, y - .4, H + 5, .7, .7, .7, "#8fe3ff", { em: 1 }]],
    fiocco: (y, H) => [["e", 0, y - .9, H + 1.9, 4.5, 3.7, 2.6, "#4a2f3e"], ["e", -2.1, y - 3.8, H + 2.2, 1.9, .9, 1.5, "#e7a6ff"], ["e", 2.1, y - 3.8, H + 2.2, 1.9, .9, 1.5, "#e7a6ff"], ["e", 0, y - 4.2, H + 2.2, .8, .8, .8, "#c069e0"]],
    occhiali: (y, H) => [["e", 0, y - .8, H + 2.1, 4.4, 3.6, 2.4, "#4a3626"], ["t", -1.9, y + 4.4, H + 1.2, 1.6, .35, "y", "#2b2340"], ["t", 1.9, y + 4.4, H + 1.2, 1.6, .35, "y", "#2b2340"]],
    colbacco: (y, H) => [["c", 0, y, H + 3.6, 4.5, 1.6, "z", "#e9dfd0"], ["c", 0, y, H + 2.4, 4.9, .8, "z", "#a58a6a"]],
    laurea: (y, H) => [["c", 0, y, H + 3.6, 3.6, .9, "z", "#241c3a"], ["b", 0, y, H + 4.8, 5, 5, .4, "#2f2650"], ["e", 4, y - 4, H + 3.2, .8, .8, 1.8, "#ffd35c"]],
    mago: (y, H, s) => [["c", 0, y, H + 3.1, 6, .4, "z", "#4a34a0"], ["e", 0, y, H + 4.8, 3.4, 3.4, 2, "#5b43bd"], ["e", 0, y, H + 7, 2.2, 2.2, 2.4, "#5b43bd"], ["e", 0, y - .5, H + 9.6, 1.1, 1.1, 1.8, "#ffd35c", { em: 1 }]],
    gatto: (y, H) => [["e", 0, y, H + 4.8, 2.5, 3, 1.7, "#2b2340"], ["e", 0, y + 2.6, H + 6, 1.8, 1.6, 1.6, "#2b2340"], ["e", -1.1, y + 2.6, H + 7.6, .6, .5, .9, "#2b2340"], ["e", 1.1, y + 2.6, H + 7.6, .6, .5, .9, "#2b2340"], ["e", 0, y - 3.4, H + 6.6, .7, .7, 2.4, "#3f3460"], ["e", -.7, y + 4.1, H + 6.3, .4, .3, .5, "#8dff7a", { em: 1 }], ["e", .7, y + 4.1, H + 6.3, .4, .3, .5, "#8dff7a", { em: 1 }]],
    corona: (y, H) => [["c", 0, y, H + 4, 3.7, 1, "z", "#ffd35c"], ...[0, 1, 2, 3, 4, 5].map(i => ["e", 3.4 * cos(i * 1.047), y + 3.4 * sin(i * 1.047), H + 5.8, .75, .75, 1.3, i % 2 ? "#ff5f8f" : "#ffe98a"])],
    elica: (y, H) => [["e", 0, y, H + 3, 4.1, 3.9, 1.9, u => u * 6 % 2 < 1 ? "#ff5f6d" : "#5ab4ff"], ["c", 0, y, H + 5.6, .4, 1.1, "z", "#ffd35c"], ["b", 0, y, H + 6.8, 5.2, .9, .25, "#ffd35c", { r: ["z", .5] }]]
  };

  // ------------------------------------------------------------------ i dieci equipaggi. sp velocità, ac accelerazione, ma manovra, pe peso (da 1 a 5)
  const CH = [
    { id: "mimi", n: "Mimì", v: "Pacchetto d'onda", sp: 3, ac: 4, ma: 4, pe: 2, k: ["#8d55e8", "#ffb45c", "#efe6ff"], s: { s1: "#8d55e8", s2: "#ef7d3a", hat: "atomo" }, an: "Effetto tunnel", ad: "Per tre secondi attraversa ostacoli, muri e avversarie, e l'erba non la rallenta.",
      m: k => [["e", 0, 0, 5, 6.5, 10, 3.2, k[0]], ["e", 0, 7, 5.6, 4, 3.5, 2, k[2]], ["t", 0, -1, 5.5, 11.2, .7, "z", k[1], { em: 1, r: ["y", .3] }], ["t", 0, -1, 5.5, 11.2, .7, "z", k[2], { em: 1, r: ["y", -.3] }], ["e", 10.4, 3.5, 8.8, 1.6, 1.6, 1.6, k[1], { em: 1 }], ["e", -10.4, -4.5, 8.8, 1.6, 1.6, 1.6, "#5fe3ff", { em: 1 }], ["e", 0, -9.5, 5, 2.6, 2, 2, k[1], { em: 1 }]], y: -1, z: 6 },
    { id: "mumu", n: "Mumù", v: "Rover lunare", sp: 3, ac: 3, ma: 3, pe: 4, k: ["#d9d3e6", "#ef7d3a", "#8d55e8"], s: { s1: "#ef7d3a", s2: "#8d55e8", hat: "casco" }, an: "Fionda gravitazionale", ad: "Si aggancia a chi ha davanti e lo supera sfruttandone la gravità.",
      m: k => [["b", 0, 0, 5.2, 5.6, 9.5, 1.2, k[0]], ["b", 0, 6.5, 7.4, 4.4, 2.2, 1.4, k[1]], ["b", 0, -7.5, 7.6, 5, 2.4, 1.6, k[2]], ...wheels(9, -7, 7, 4.2, 1.9, "#4a4360", "#b9b0cc"), ["c", 6.6, -7.5, 12, .4, 4, "z", "#9a90b2"], ["e", 6.6, -7.5, 17, 3, 1.1, 3, "#f3efff"], ["e", 6.6, -8.6, 17, .7, .7, .7, k[1], { em: 1 }]], y: -.5, z: 6.4 },
    { id: "einstein", n: "Albert Muinstein", v: "Tram di Berna", sp: 5, ac: 1, ma: 2, pe: 4, k: ["#d6402f", "#f6ead2", "#ffd35c"], s: { s1: "#7a4fd0", s2: "#db6a2c", coat: "#8d8797", coat2: "#6e6879", hat: "capelli" }, an: "Dilatazione dei tempi", ad: "Per tutte le altre il tempo rallenta, per lei no. Dura due secondi e mezzo.",
      m: k => [["b", 0, 0, 5.6, 6.6, 11, 2.6, (u, v) => v > .62 ? k[1] : k[0]], ["b", 0, 9.6, 9, 6, 1, 1.2, k[1]], ["b", 0, -9.6, 9.6, 6.2, 1.2, 2.2, k[0]], ["c", 0, -11, 9.8, 2.6, .4, "y", (u, v) => u > .8 ? k[2] : "#fffaf0", { em: 1 }], ["b", 0, -11.5, 10.6, .3, .2, 1, "#140c1e"], ["e", -4.6, 11, 5, 1.1, .6, 1.1, k[2], { em: 1 }], ["e", 4.6, 11, 5, 1.1, .6, 1.1, k[2], { em: 1 }], ["b", -5.4, -9, 15, .4, .4, 4, "#5a4a3a"], ["b", 5.4, -9, 15, .4, .4, 4, "#5a4a3a"], ["b", 0, -9, 19.2, 7, .7, .5, "#5a4a3a"], ...wheels(5.8, -6.5, 6.5, 2.6, 1.4)], y: .5, z: 6.4 },
    { id: "curie", n: "Marie Murie", v: "Petite Curie", sp: 3, ac: 4, ma: 3, pe: 3, k: ["#7f9a86", "#f3efe2", "#d6402f"], s: { s1: "#4a8f6a", s2: "#db6a2c", coat: "#2b2636", coat2: "#1c1824", hat: "crocchia" }, an: "Radioattività", ad: "Una nube verde attorno al furgone rallenta chi si avvicina, per cinque secondi.",
      m: k => [["b", 0, 5, 5.6, 5, 6.4, 2, k[0]], ["b", 0, -6.8, 8.6, 6.8, 4.6, 5, k[0]], ["b", 0, -11.5, 8.8, 4.6, .2, 3.4, k[1]], ["b", 0, -11.8, 8.8, .8, .2, 2.4, k[2]], ["b", 0, -11.8, 8.8, 2.4, .2, .8, k[2]], ["e", -4, 11.5, 6, 1.2, .8, 1.2, "#baffc8", { em: 1 }], ["e", 4, 11.5, 6, 1.2, .8, 1.2, "#baffc8", { em: 1 }], ["c", 0, -6.8, 14.6, 1.6, 1.2, "z", "#7dffb0", { em: 1 }], ...wheels(6.8, -7, 7, 3.2, 1.3, "#2b2438", "#c9b98a")], y: 1.2, z: 6 },
    { id: "newton", n: "Isaac Muuton", v: "Mela di Woolsthorpe", sp: 4, ac: 2, ma: 3, pe: 5, k: ["#e03a3a", "#7ed957", "#8a5a32"], s: { s1: "#7a4fd0", s2: "#b8862f", coat: "#8a2f3a", coat2: "#e8d9b0", hat: "parrucca" }, an: "Gravitazione universale", ad: "Una mela cade su ognuna delle tre avversarie davanti.",
      m: k => [["e", 0, 0, 7, 9, 9.6, 6, k[0]], ["e", -4, -8.2, 9, 2.2, 1.2, 2, "#ff8a7a"], ["c", 0, -7.4, 14, .7, 2.6, "z", k[2]], ["e", 3, -7.6, 15.2, 3, 1.4, .8, k[1], { r: ["y", -.4] }], ...wheels(8.4, -6, 6.4, 3, 1.5, "#3a2418", "#c98a4a")], y: .6, z: 9 },
    { id: "oppenheimer", n: "Robert Muppenheimer", v: "Carrello Trinity", sp: 5, ac: 2, ma: 1, pe: 5, k: ["#6a6f7d", "#ffd35c", "#b9bec9"], s: { s1: "#5b4a3a", s2: "#db6a2c", coat: "#a58a66", coat2: "#7d6748", hat: "fedora" }, an: "Reazione a catena", ad: "Un'onda d'urto fa girare su sé stesse tutte le vicine.",
      m: k => [["b", 0, 2, 4.8, 6, 9.6, 1, "#4a4454"], ["e", 0, -7, 9.4, 6.4, 6, 6.2, (u, v) => floor(u * 8) % 2 && floor(v * 6) % 2 ? k[2] : k[0]], ["t", 0, -7, 9.4, 6.5, .5, "z", k[1]], ["e", 0, -13, 9.4, 1.2, .6, 1.2, k[1], { em: 1 }], ["b", 0, 9.4, 6.6, 5, 1.6, 1.4, k[1]], ...wheels(7.4, -6.6, 7.4, 3.2, 1.6)], y: 2.8, z: 5.6 },
    { id: "tesla", n: "Nikola Mesla", v: "Bobina ad alta tensione", sp: 4, ac: 5, ma: 2, pe: 2, k: ["#3f5fb0", "#e08a4a", "#cfd8ea"], s: { s1: "#3f5fb0", s2: "#db6a2c", coat: "#1f2438", coat2: "#e8e3f2", hat: "riga" }, an: "Fulmine", ad: "Colpisce le due avversarie davanti, ovunque siano.",
      m: k => [["e", 0, 3, 5, 6, 9, 2.6, k[0]], ["b", 0, -7, 5, 5.6, 4, 1.8, k[0]], ["c", 0, -7.4, 11.5, 2.4, 5.4, "z", (u, v) => floor(v * 11) % 2 ? k[1] : "#a85a2a"], ["t", 0, -7.4, 18, 4.4, 1.7, "z", k[2]], ["e", 0, -7.4, 19.4, 1.4, 1.4, 1.4, "#8fe3ff", { em: 1 }], ["e", 0, 11, 5.4, 1.6, 1.2, 1.2, "#8fe3ff", { em: 1 }], ...wheels(7, -7, 6.4, 3, 1.5, "#241c30", "#8fe3ff")], y: 1.4, z: 5.8 },
    { id: "noether", n: "Emmy Muether", v: "Toro di simmetria", sp: 3, ac: 3, ma: 5, pe: 2, k: ["#c069e0", "#ffd35c", "#f3e6ff"], s: { s1: "#7a4fd0", s2: "#c0569a", coat: "#5a3a6e", coat2: "#f3e6ff", hat: "fiocco" }, an: "Legge di conservazione", ad: "Per sei secondi niente la tocca, e gli oggetti tornano a chi li ha lanciati.",
      m: k => [["t", 0, 0, 5, 8.4, 2.9, "z", u => floor(u * 12) % 2 ? k[0] : k[2]], ["e", 0, 0, 4.6, 6, 6, 1.4, k[1]], ["e", 0, 11, 6, 1.3, 1.3, 1.3, k[1], { em: 1 }], ["e", 0, -11, 6, 1.3, 1.3, 1.3, k[1], { em: 1 }], ["e", 11, 0, 6, 1.3, 1.3, 1.3, k[1], { em: 1 }], ["e", -11, 0, 6, 1.3, 1.3, 1.3, k[1], { em: 1 }]], y: -.4, z: 5.4 },
    { id: "schrodinger", n: "Erwin Schrödimuu", v: "Scatola con gatto", sp: 3, ac: 4, ma: 4, pe: 2, k: ["#c79a62", "#a87b45", "#7b4fd6"], s: { s1: "#7a4fd0", s2: "#db6a2c", coat: "#3f4a6b", coat2: "#c8142c", hat: "occhiali" }, an: "Sovrapposizione", ad: "È in più posti insieme: per quattro secondi va più forte e nessuno la colpisce.",
      m: k => [["b", 0, 0, 6.6, 7.2, 10, 3.6, (u, v) => v > .84 ? k[1] : abs(u - .5) < .07 ? "#e8d2a4" : k[0]], ["b", -8.6, 0, 9.8, 2, 9.4, .3, k[0], { r: ["y", .5] }], ["b", 8.6, 0, 9.8, 2, 9.4, .3, k[0], { r: ["y", -.5] }], ["e", 4.2, -7, 11.6, 2.4, 2.2, 2.2, "#2b2340"], ["e", 2.9, -7, 14, .8, .6, 1.2, "#2b2340"], ["e", 5.5, -7, 14, .8, .6, 1.2, "#2b2340"], ["e", 3.4, -9, 12, .5, .3, .6, "#8dff7a", { em: 1 }], ["e", 5, -9, 12, .5, .3, .6, "#8dff7a", { em: 1 }], ["b", -2.6, -10.2, 6.6, 1.7, .2, 1.8, k[2]], ...wheels(7.6, -6.6, 6.6, 2.7, 1.3)], y: 1.6, z: 7.2 },
    { id: "meitner", n: "Lise Muitner", v: "Slitta di Kungälv", sp: 4, ac: 3, ma: 4, pe: 1, k: ["#b9703a", "#5fb6e8", "#ff9a4c"], s: { s1: "#a04a3a", s2: "#db6a2c", coat: "#3c5a78", coat2: "#e9dfd0", hat: "colbacco" }, an: "Fissione", ad: "Spara a ventaglio tre neutroni, che fanno girare chi incontrano.",
      m: k => [["b", 0, 0, 5.4, 5.6, 9, .8, k[0]], ["b", -6, 0, 1.2, .8, 11, .7, "#d9e6f2"], ["b", 6, 0, 1.2, .8, 11, .7, "#d9e6f2"], ["e", -6, 11.4, 2.8, .8, 1.2, 2, "#d9e6f2"], ["e", 6, 11.4, 2.8, .8, 1.2, 2, "#d9e6f2"], ["b", -5, -6, 3.4, .5, .5, 1.6, k[0]], ["b", 5, -6, 3.4, .5, .5, 1.6, k[0]], ["b", -5, 6, 3.4, .5, .5, 1.6, k[0]], ["b", 5, 6, 3.4, .5, .5, 1.6, k[0]], ["e", -2.9, -7, 9.4, 3.8, 3.4, 3.6, k[1]], ["e", 2.9, -7, 9.4, 3.8, 3.4, 3.6, k[2]], ["e", 0, -7, 9.4, 1.6, 2, 2, "#fffaf0", { em: 1 }]], y: 1.8, z: 5.8 }
  ];
  const BY = Object.fromEntries(CH.map(c => [c.id, c]));
  const ANG = 24, SIZE = 104, SC = 2.55, cache = new Map();
  // sprite del kart: chi, livrea { k: tre colori, fx }, vestito, angolo (0 = da dietro, in senso orario)
  function kart(id, liv, suit, a, big) {
    const i = ((round(a / TAU * ANG) % ANG) + ANG) % ANG, key = id + "|" + (liv ? liv.id : "") + "|" + (suit ? suit.id : "") + "|" + i + (big ? "b" : ""); let c = cache.get(key); if (c) return c;
    const C = BY[id] || CH[0], k = liv && liv.k || C.k, s = Object.assign({}, C.s, suit || {}); c = render(C.m(k).concat(cow(C.y, C.z, s)), i / ANG * TAU, big ? 150 : SIZE, big ? 3.7 : SC, .36, big ? 26 : 20); cache.set(key, c); return c;
  }

  // ------------------------------------------------------------------ oggetti da raccogliere, lanciare e lasciare in pista
  const OB = {
    cassa: a => [["b", 0, 0, 7, 5.5, 5.5, 5.5, (u, v) => u < .1 || u > .9 || v < .1 || v > .9 ? "#ffd35c" : "#c79a62", { r: ["z", a] }], ["e", 0, -7, 7, 1.7, .6, 3.2, "#7b4fd6", { em: 1 }], ["b", 0, -7.200, 7, .4, .3, 4.4, "#7b4fd6", { em: 1 }]],
    quanto: () => [["c", 0, 0, 4, 3.4, .7, "y", u => u < .55 ? "#ffe98a" : "#f0a02f", { em: 1 }]],
    fot: () => [["e", 0, 0, 6, 3, 3, 3, "#fff6c2", { em: 1 }], ["b", 0, 0, 6, 6, .8, .8, "#ffd35c", { em: 1 }], ["b", 0, 0, 6, .8, .8, 6, "#ffd35c", { em: 1 }], ["b", 0, 0, 6, 4, .8, .7, "#ffb45c", { em: 1, r: ["y", .785] }], ["b", 0, 0, 6, 4, .8, .7, "#ffb45c", { em: 1, r: ["y", -.785] }]],
    ele: () => [["e", 0, 0, 5, 4.4, 4.4, 4.4, "#4f9bff"], ["b", 0, -4.300, 5, 2.4, .5, .7, "#ffffff", { em: 1 }]],
    pos: () => [["e", 0, 0, 5, 4.4, 4.4, 4.4, "#ff4f6d"], ["b", 0, -4.300, 5, 2.4, .5, .7, "#ffffff", { em: 1 }], ["b", 0, -4.300, 5, .7, .5, 2.4, "#ffffff", { em: 1 }]],
    buca: () => [["t", 0, 0, 1.4, 6, 1.4, "z", "#a57bff"], ["c", 0, 0, .8, 5.6, .5, "z", "#140c1e"], ["t", 0, 0, 1.2, 3, .6, "z", "#5b43bd"]],
    campo: () => [["t", 0, 0, 7, 4.4, 1.6, "y", (u, v) => u > .5 ? null : u > .43 || u < .07 ? "#f3efff" : u > .25 ? "#ff4f5e" : "#4f7bff"], ["c", -4.4, 0, 4.6, 1.6, 2.4, "z", (u, v) => v < .35 ? "#f3efff" : "#ff4f5e"], ["c", 4.4, 0, 4.6, 1.6, 2.4, "z", (u, v) => v < .35 ? "#f3efff" : "#4f7bff"]],
    ent: () => [["e", -4, 0, 8, 3, 3, 3, "#b98cff"], ["e", 4, 0, 4, 3, 3, 3, "#ff9a4c"], ["b", 0, 0, 6, 3.400, .5, .5, "#8fe3ff", { em: 1, r: ["y", .46] }]],
    inc: () => [["e", -3.4, 0, 5, 3.4, 3, 2.8, "#8fd0c0"], ["e", 3.4, 0, 5, 3.4, 3, 2.8, "#8fd0c0"], ["e", 0, 0, 7.4, 4, 3.2, 3.6, "#b5efe0"], ["e", -1.3, -3, 7.6, .6, .4, .9, "#140c1e"], ["e", 1.3, -3, 7.6, .6, .4, .9, "#140c1e"]],
    nova: () => [["e", 0, 0, 7, 4.6, 4.6, 4.6, "#8fe3ff", { em: 1 }], ["t", 0, 0, 7, 7, .7, "z", "#ffffff", { em: 1, r: ["y", .5] }], ["e", 0, -4, 8.4, 1.6, 1, 1.6, "#ffffff", { em: 1 }]],
    higgs: () => [["e", 0, 0, 7, 5.4, 5.4, 5.4, "#ffd35c"], ["b", -1.6, -5.200, 7, .6, .5, 2.6, "#a5450f", { em: 1 }], ["b", 1.6, -5.200, 7, .6, .5, 2.6, "#a5450f", { em: 1 }], ["b", 0, -5.300, 7, 1.4, .5, .6, "#a5450f", { em: 1 }]],
    neu: () => [["e", 0, 0, 5, 3.8, 3.8, 3.8, "#d9d3e6"], ["e", 0, -3.6, 6, 1.4, .6, 1.2, "#ffffff", { em: 1 }]],
    mela: () => [["e", 0, 0, 5, 4.4, 4.2, 4, "#e03a3a"], ["c", 0, 0, 9.6, .5, 1.3, "z", "#8a5a32"], ["e", 1.8, 0, 9.8, 1.8, .8, .6, "#7ed957"]],
    // scenografie
    beuta: () => [["c", 0, 0, 3, 11, 2.6, "z", "#7be3c4"], ["c", 0, 0, 8, 8.6, 2.6, "z", "#9af0d6"], ["c", 0, 0, 13, 6, 2.6, "z", "#dff5ff"], ["c", 0, 0, 20, 3.4, 5, "z", "#eefaff"], ["t", 0, 0, 25.4, 3.8, .9, "z", "#ffffff"]],
    laser: () => [["b", 0, 0, 11, 5, 9, 4, "#3f4a6b"], ["b", 0, 0, 3.6, 2, 3, 3.6, "#2b2340"], ["c", 0, -9.6, 11, 2, 1, "y", "#ff4a5e", { em: 1 }], ["b", 0, 0, 15.4, 3, 5, .6, "#ffd35c"]],
    lastra: () => [["b", 0, 0, 13, 13, 2, 13, (u, v) => v > .9 ? "#ffd35c" : u < .08 || u > .92 ? "#c59bff" : "#4a3f7a"], ["b", 0, -2.2, 13, 1, .3, 8, "#ff9a4c", { em: 1 }], ["b", -6, -2.2, 13, .7, .3, 6, "#c59bff", { em: 1 }], ["b", 6, -2.2, 13, .7, .3, 6, "#c59bff", { em: 1 }]],
    lampada: () => [["c", 0, 0, 13, 1.2, 13, "z", "#4a4360"], ["c", 0, 0, 1, 5, 1, "z", "#2b2340"], ["e", 0, 0, 28, 5, 5, 5, "#fff0b0", { em: 1 }]],
    magnete: () => [["c", 0, 0, 12, 10, 14, "y", (u, v) => abs(v) === 1 ? u < .3 ? "#140c1e" : u < .62 ? "#ffb45c" : "#c9d3ea" : "#2f6fd6"], ["b", 0, -9, 2, 4, 2, 2, "#c9d3ea"], ["b", 0, 9, 2, 4, 2, 2, "#c9d3ea"]],
    cassone: () => [["b", 0, 0, 8, 8, 8, 8, (u, v) => u < .1 || u > .9 || v < .12 || v > .88 ? "#e08a2f" : "#ffb45c"]],
    grafite: () => [["b", 0, 0, 6, 12, 9, 6, (u, v) => (floor(u * 5) + floor(v * 3)) % 2 ? "#3b3a48" : "#4c4b5c"], ["b", 0, 0, 16, 8, 6, 4, (u, v) => (floor(u * 4) + floor(v * 2)) % 2 ? "#3b3a48" : "#4c4b5c"], ["c", 0, 0, 23, 1.6, 3, "z", "#7dffb0", { em: 1 }]],
    bidone: () => [["c", 0, 0, 9, 6.4, 9, "z", (u, v) => v > .3 && v < .7 ? "#241c30" : "#ffd35c"], ["t", 0, 0, 18, 6, .7, "z", "#e0a02f"]],
    barra: () => [["c", 0, 0, 18, 4.6, 18, "z", (u, v) => floor(v * 6) % 2 ? "#9fe8ff" : "#4fb8ff", { em: 1 }]],
    gesso: () => [["c", 0, 0, 16, 4, 16, "z", (u, v) => v > .55 ? "#fffaf0" : "#ffe08a"]],
    cancellino: () => [["b", 0, 0, 5, 13, 7, 3, "#e8ddc8"], ["b", 0, 0, 11, 13, 7, 3, (u, v) => "#a8623a"]],
    squadra: () => [["b", 0, 0, 2, 13, 1.4, 2, "#ff9a4c"], ["b", -11, 0, 15, 2, 1.4, 14, "#ff9a4c"], ["b", 0, 0, 15, 17, 1.4, 1.8, "#ff9a4c", { r: ["y", .84] }]],
    latte: () => [["b", 0, 0, 11, 7.4, 7.4, 11, (u, v) => v > .42 && v < .72 ? "#8d55e8" : "#fffaf0"], ["b", 0, 0, 24.400, 7.4, 4.4, 2.4, "#efe6d8"], ["b", 0, 0, 28, 7.4, 1, 2, "#ef7d3a"]],
    biscotto: () => [["c", 0, 0, 12, 12, 2.6, "y", (u, v) => abs(v) === 1 && floor(u * 5) % 3 === 1 ? "#6b3f22" : "#d99a52"]],
    pianeta: () => [["e", 0, 0, 18, 10, 10, 10, (u, v) => floor(v * 7) % 2 ? "#ff9a4c" : "#ffc08a"], ["t", 0, 0, 18, 15, 1.3, "z", "#e6d8ff", { r: ["y", .35] }]],
    luna: () => [["e", 0, 0, 14, 10, 10, 10, (u, v) => floor(u * 7) % 3 === 1 && floor(v * 6) % 2 ? "#a79fc0" : "#d9d3e6"]],
    roccia: () => [["e", 0, 0, 5, 12, 10, 8, "#b8552f"], ["e", 6, -3, 4, 7, 6, 7, "#d06a3a"], ["e", -6, 2, 9, 5, 5, 6, "#a0452a"]],
    sonda: () => [["b", 0, 0, 10, 6, 8, 2.4, "#efe6d8"], ["b", 0, 0, 14, 11, 7, .5, "#3f5fb0"], ["c", 3, -6, 18, .7, 6, "z", "#c9c2da"], ["b", 3, -7, 25, 3, 1.4, 1.4, "#f3efff"], ...wheels(7.4, -6, 6, 3.4, 1.4)],
    antenna: () => [["c", 0, 0, 9, 1.8, 9, "z", "#c9c2da"], ["e", 0, 0, 24, 12, 4, 12, "#efe9fb"], ["e", 0, -6, 24, 1.6, 1.6, 1.6, "#ff5f6d", { em: 1 }]],
    stella: () => [["e", 0, 0, 16, 7, 7, 7, "#fff0b0", { em: 1 }], ["b", 0, 0, 16, 15, 1, 1, "#ffd35c", { em: 1 }], ["b", 0, 0, 16, 1, 1, 15, "#ffd35c", { em: 1 }]],
    atomo: () => [["e", 0, 0, 17, 4.6, 4.6, 4.6, "#ff9a4c"], ["t", 0, 0, 17, 14, .8, "z", "#b98cff", { em: 1, r: ["y", .5] }], ["t", 0, 0, 17, 14, .8, "z", "#5fe3ff", { em: 1, r: ["y", -.5] }], ["t", 0, 0, 17, 14, .8, "x", "#ffd35c", { em: 1 }]],
    cristallo: () => [["b", 0, 0, 13, 4.4, 4.4, 13, "#bdeaff", { r: ["z", .7] }], ["b", 6, 0, 8, 3, 3, 8, "#8fd0ff", { r: ["y", .35] }], ["b", -6, 0, 7, 3, 3, 7, "#dff6ff", { r: ["y", -.4] }]],
    dewar: () => [["c", 0, 0, 10, 8, 10, "z", (u, v) => v > .7 ? "#8fd0ff" : "#dfe6f2"], ["c", 0, 0, 22, 4, 2.4, "z", "#c9d3ea"], ["e", 0, 0, 27, 4.400, 4, 2.6, "#f3fbff"]],
    quark: () => [["e", -6, 0, 9, 7, 7, 7, "#ff4f5e"], ["e", 6, 0, 9, 7, 7, 7, "#5fe36a"], ["e", 0, 0, 20, 7, 7, 7, "#4f7bff"], ["b", 0, 0, 13, 5, .8, .8, "#ffffff", { em: 1 }]],
    fiamma: () => [["e", 0, 0, 9, 8, 8, 9, "#ff6a2f", { em: 1 }], ["e", 0, -1, 15, 5.4, 5.4, 9, "#ffb347", { em: 1 }], ["e", 0, -2, 19, 3, 3, 8, "#fff0b0", { em: 1 }]],
    asteroide: () => [["e", 0, 0, 10, 11, 10, 9, (u, v) => floor(u * 6) % 2 && floor(v * 5) % 2 ? "#6b3f22" : "#c98a4a"]],
    protone: () => [["e", 0, 0, 10, 9, 9, 9, "#ff4f6d", { em: 1 }], ["b", 0, -9, 10, 4.6, .6, 1.2, "#ffffff"], ["b", 0, -9, 10, 1.2, .6, 4.6, "#ffffff"]],
    vortice: () => [["e", 0, 0, 4, 4, 4, 4, "#e08a4a"], ["e", 0, 0, 11, 7, 7, 4, "#f0a86a"], ["e", 0, 0, 19, 10, 10, 4, "#ffc08a"], ["e", 0, 0, 27, 13, 13, 4, "#e08a4a"]]
  };
  const oc = new Map();
  function obj(id, big, a = 0) { const k = id + (big || "") + "|" + a; let c = oc.get(k); if (c) return c; const f = OB[id] || OB.luna, sc = big === "i" ? 1.5 : 2.2; c = render(f(a), 0, big === "i" ? 26 : 92, sc, big === "i" ? .1 : .3, big === "i" ? 4 : 8); oc.set(k, c); return c; }

  // ------------------------------------------------------------------ piste. p: punti della curva [x, y, mezza larghezza]; edge: muro o vuoto; le posizioni lungo la pista vanno da 0 a 1
  const TR = [
    { id: "fend", n: "Le due fenditure", cup: 0, d: "Laboratorio di ottica di notte. Al centro del rettilineo scegli una fenditura, oppure tutte e due.", edge: "wall", w: 66, sh: 40,
      p: [[290, 1420], [270, 860], [430, 400], [860, 270], [1280, 430], [1690, 330], [1800, 760], [1560, 1090], [1770, 1470], [1500, 1770], [1010, 1630], [600, 1770]],
      th: { g: ["#241a45", "#2b2052"], r: ["#6f6694", "#7a719f"], k: ["#ff9a4c", "#fff3dc"], s: ["#3b2f6e", "#43367a"], l: "#e9e2ff", sky: ["#120c28", "#2c1f5c", "#6a3fae"], far: "lab", fr: true },
      sc: ["beuta", "laser", "lampada", "beuta"], b: [[.1, 0], [.47, -.5], [.72, .4]], q: [.17, .4, .63, .85], c: [[.05, .4], [.28, -.4], [.52, .5], [.78, -.5]], so: [[.075, 0, 21, "lastra"], [.36, 0, 12, "beuta"], [.915, 0, 21, "lastra"]], mv: [] },
    { id: "lhc", n: "Anello di Ginevra", cup: 0, d: "Ventisette chilometri a cento metri sotto terra. Occhio ai protoni che arrivano contromano.", edge: "wall", w: 62, sh: 30,
      p: [[250, 1200], [250, 740], [520, 350], [1000, 240], [1480, 330], [1790, 720], [1590, 1040], [1800, 1380], [1550, 1760], [1080, 1800], [840, 1520], [480, 1700]],
      th: { g: ["#1a2438", "#202c44"], r: ["#7e8aa6", "#8995b0"], k: ["#2f6fd6", "#f3f6ff"], s: ["#36435e", "#3d4b68"], l: "#ffd35c", sky: ["#0c1424", "#1c2c4a", "#3a5a8c"], far: "tunnel" },
      sc: ["magnete", "magnete", "cassone", "lampada"], b: [[.06, .5], [.06, -.5], [.3, 0], [.56, .5], [.9, -.5]], q: [.12, .38, .62, .83], c: [[.2, .5], [.45, -.4], [.7, .3]], so: [], mv: [["protone", .05, -.35, -.055, 0], ["protone", .4, .35, -.055, 0], ["protone", .74, 0, -.055, 0]] },
    { id: "reatt", n: "Pila di Chicago", cup: 0, d: "La prima reazione a catena, sotto le tribune di uno stadio. Le barre di controllo salgono e scendono.", edge: "wall", w: 60, sh: 34,
      p: [[230, 1040], [220, 520], [470, 240], [880, 280], [1020, 620], [1290, 740], [1470, 420], [1770, 380], [1830, 800], [1560, 1080], [1800, 1430], [1620, 1800], [1130, 1790], [930, 1420], [620, 1330], [430, 1500]],
      th: { g: ["#1c3a3a", "#214444"], r: ["#5f6f72", "#6a7b7e"], k: ["#ffd35c", "#241c30"], s: ["#1f5a6e", "#25667c"], l: "#9fffd0", sky: ["#081a1c", "#123c40", "#1f8a86"], far: "reattore" },
      sc: ["grafite", "bidone", "grafite", "barra"], b: [[.09, 0], [.34, .4], [.58, -.4], [.8, 0]], q: [.14, .37, .6, .82], c: [[.05, -.4], [.25, .4], [.5, 0], [.72, .5]], so: [], mv: [["barra", .2, 0, 0, 1], ["barra", .43, .45, 0, 1], ["barra", .43, -.45, 0, 1.5], ["barra", .68, 0, 0, 1], ["barra", .93, .3, 0, 1.3]] },
    { id: "lavag", n: "La lavagna infinita", cup: 0, d: "Una pista disegnata col gesso. Il cancellino passa, e passa anche su di te.", edge: "wall", w: 60, sh: 44,
      p: [[270, 1560], [260, 1060], [560, 820], [520, 420], [860, 230], [1240, 330], [1290, 720], [1660, 760], [1830, 1140], [1520, 1390], [1640, 1780], [1180, 1810], [960, 1440], [690, 1490], [600, 1800]],
      th: { g: ["#1f4a3c", "#235244"], r: ["#2f6654", "#34705c"], k: ["#fffaf0", "#ff9ab8"], s: ["#24564a", "#285f50"], l: "#ffffff", sky: ["#3a2418", "#6b4530", "#c98a5a"], far: "aula", chalk: true },
      sc: ["gesso", "cancellino", "squadra", "gesso"], b: [[.05, 0], [.29, -.4], [.52, .4], [.78, 0]], q: [.1, .33, .56, .8], c: [[.18, .4], [.4, -.4], [.62, .2], [.9, 0]], so: [[.245, .5, 10, "gesso"], [.49, -.5, 10, "gesso"]], mv: [["cancellino", .15, 0, 0, 3], ["cancellino", .45, 0, 0, 3], ["cancellino", .7, 0, 0, 3]] },
    { id: "latte", n: "Via Lattea", cup: 1, d: "Una strada di latte fra le stelle, coi bordi di biscotto. Chi esce cade nel vuoto.", edge: "void", w: 66, sh: 22,
      p: [[230, 1340], [250, 720], [600, 260], [990, 470], [950, 930], [1230, 1190], [1480, 860], [1460, 400], [1800, 440], [1820, 1080], [1700, 1640], [1200, 1790], [830, 1500], [510, 1770]],
      th: { g: ["#120a2c", "#120a2c"], r: ["#f6efe2", "#fffaf0"], k: ["#d98a3f", "#f0b46a"], s: ["#e6d8c2", "#dccbb0"], l: "#cdb8f2", sky: ["#0a0620", "#241250", "#6a3fae"], far: "galassia", stars: true },
      sc: ["latte", "biscotto", "pianeta", "stella"], b: [[.08, 0], [.31, .4], [.6, 0], [.86, -.4]], q: [.13, .36, .57, .82], c: [[.04, .4], [.22, -.3], [.47, .3], [.74, 0]], so: [], mv: [["asteroide", .27, 0, 0, 3], ["asteroide", .55, 0, 0, 3], ["asteroide", .9, 0, 0, 3]] },
    { id: "marte", n: "Olympus Mons", cup: 1, d: "Sul vulcano più alto del Sistema solare la gravità è debole: i salti non finiscono più.", edge: "wall", w: 64, sh: 54, grav: .5,
      p: [[330, 1660], [220, 1230], [430, 840], [250, 450], [630, 230], [1020, 450], [1400, 230], [1790, 460], [1690, 880], [1260, 960], [1190, 1300], [1590, 1330], [1800, 1660], [1330, 1800], [860, 1620]],
      th: { g: ["#a8492a", "#b2522f"], r: ["#7a3a2c", "#834232"], k: ["#ffd9ae", "#e0703a"], s: ["#c9683a", "#d0713f"], l: "#ffc08a", sky: ["#5a2030", "#c0603a", "#ffb36b"], far: "marte" },
      sc: ["roccia", "roccia", "sonda", "antenna"], b: [[.2, 0], [.45, .4], [.76, -.4]], q: [.1, .33, .58, .84], c: [[.16, .3], [.39, 0], [.63, -.4], [.92, .3]], so: [], j: [.065, .29, .5, .79], mv: [["vortice", .25, 0, 0, 3], ["vortice", .7, 0, 0, 3]] },
    { id: "buco", n: "Orizzonte degli eventi", cup: 1, d: "Si corre attorno a un buco nero che tira verso di sé. Oltre l'orizzonte nessuno ti rimette in pista. Quasi.", edge: "void", w: 68, sh: 24, well: [1030, 1060, 1],
      p: [[250, 1130], [310, 580], [740, 290], [1170, 430], [1510, 270], [1810, 620], [1680, 1090], [1820, 1540], [1420, 1800], [1060, 1620], [620, 1770]],
      th: { g: ["#07030c", "#07030c"], r: ["#4a2f63", "#52366c"], k: ["#ff9a3c", "#ffe2a6"], s: ["#a5450f", "#8a3a10"], l: "#ffd36b", sky: ["#07030c", "#2a1238", "#ff7a2f"], far: "buco", stars: true, disk: true },
      sc: ["luna", "stella", "pianeta", "antenna"], b: [[.09, .4], [.4, 0], [.64, -.4], [.88, .4]], q: [.14, .37, .6, .84], c: [[.05, .5], [.26, .4], [.49, .5], [.76, .3]], so: [], mv: [["luna", .3, 0, 0, 3], ["luna", .7, 0, 0, 3]] },
    { id: "muub", n: "Nastro di Muubius", cup: 1, d: "Ha una faccia sola e nessun bordo di sicurezza: due giri e sei dall'altra parte.", edge: "void", w: 64, sh: 7,
      p: [[230, 1020], [290, 430], [700, 230], [890, 600], [640, 960], [850, 1290], [1160, 1060], [1170, 540], [1510, 250], [1820, 560], [1580, 960], [1830, 1350], [1580, 1780], [1080, 1660], [590, 1800], [280, 1510]],
      th: { g: ["#0c0820", "#0c0820"], r: ["#8d55e8", "#ef7d3a"], k: ["#ffffff", "#ffd35c"], s: ["#5fe3ff", "#5fe3ff"], l: "#ffffff", sky: ["#080418", "#2a1050", "#a03a8c"], far: "galassia", stars: true, rainbow: true },
      sc: ["atomo", "stella", "pianeta", "atomo"], b: [[.05, 0], [.24, .3], [.42, -.3], [.6, 0], [.86, 0]], q: [.11, .3, .5, .7, .9], c: [[.16, 0], [.36, .2], [.55, -.2], [.78, .2]], so: [], mv: [] },
    { id: "kelvin", n: "Zero assoluto", chest: "kelvin", d: "A 273 gradi sotto zero l'attrito va in ferie. Si curva con molto anticipo.", edge: "wall", w: 66, sh: 34, ice: true,
      p: [[960, 1800], [440, 1690], [240, 1220], [560, 900], [300, 500], [690, 230], [1170, 310], [1230, 740], [1600, 560], [1820, 920], [1500, 1230], [1740, 1640]],
      th: { g: ["#cfe6f6", "#dbeefa"], r: ["#8fc6ea", "#9bcff0"], k: ["#2f6fd6", "#ffffff"], s: ["#eef8ff", "#e2f2fc"], l: "#ffffff", sky: ["#1a3a6e", "#5a9ad0", "#d6f2ff"], far: "ghiaccio" },
      sc: ["cristallo", "dewar", "cristallo", "antenna"], b: [[.07, 0], [.33, .4], [.57, -.4], [.88, 0]], q: [.13, .37, .61, .84], c: [[.2, .4], [.44, -.4], [.7, .3]], so: [[.27, 0, 11, "cristallo"], [.76, 0, 11, "cristallo"]], mv: [["dewar", .5, 0, 0, 3]] },
    { id: "bang", n: "Un istante dopo il Big Bang", chest: "bang", d: "Un milionesimo di secondo dopo l'inizio: plasma di quark, acceleratori ovunque e nessuna regola.", edge: "void", w: 70, sh: 20, well: [1230, 560, -.7],
      p: [[260, 1030], [400, 440], [980, 230], [1620, 340], [1800, 780], [1420, 1010], [1060, 780], [740, 980], [960, 1360], [1480, 1300], [1810, 1600], [1240, 1810], [580, 1710]],
      th: { g: ["#2a0a1c", "#2a0a1c"], r: ["#7a1f3a", "#8a2844"], k: ["#ffe98a", "#ff6a2f"], s: ["#ff9a3c", "#ffb347"], l: "#ffe98a", sky: ["#3a0820", "#d03a2f", "#ffd35c"], far: "plasma", stars: true },
      sc: ["quark", "fiamma", "quark", "stella"], b: [[.05, 0], [.17, .4], [.31, -.4], [.45, 0], [.58, .4], [.72, -.4], [.9, 0]], q: [.12, .34, .55, .79], c: [[.08, .4], [.24, 0], [.5, -.3], [.85, .4]], so: [], j: [.38, .82], mv: [["quark", .26, 0, 0, 3], ["quark", .66, 0, 0, 3]] }
  ];
  const TB = Object.fromEntries(TR.map(t => [t.id, t])), W = 2048;

  // campioni della curva ogni 8 unità: posizione, direzione, curvatura
  function path(T) {
    if (T.S) return T.S; const P = T.p, n = P.length, raw = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let k = 0; k < 60; k++) { const t = k / 60; raw.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t)]); } }
    let L = 0; const D = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; L += hypot(b[0] - a[0], b[1] - a[1]); D.push(L); }
    const N = round(L / 8), S = []; for (let i = 0, j = 0; i < N; i++) { const s = L * i / N; while (D[j + 1] < s) j++; const f = (s - D[j]) / (D[j + 1] - D[j] || 1), a = raw[j % raw.length], b = raw[(j + 1) % raw.length]; S.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f }); }
    S.forEach((s, i) => { const a = S[(i + N - 1) % N], b = S[(i + 1) % N]; s.a = atan2(b.y - a.y, b.x - a.x); s.tx = cos(s.a); s.ty = sin(s.a); });
    S.forEach((s, i) => { let d = S[(i + 5) % N].a - S[(i + N - 5) % N].a; d = atan2(sin(d), cos(d)); s.c = d / 80; });
    T.S = S; T.L = L; return S;
  }
  const at = (T, s, l = 0) => { const S = path(T), q = S[((floor(s * S.length) % S.length) + S.length) % S.length]; return { x: q.x - q.ty * l * T.w, y: q.y + q.tx * l * T.w, a: q.a, i: S.indexOf(q), tx: q.tx, ty: q.ty }; };

  const tile = (w, h, fn) => { const c = PX.mk(w, h), x = c.getContext("2d"); fn(x); return c; };
  // la mappa dipinta: 2048×2048, colori pieni e motivi a pixel
  function paint(T) {
    const c = PX.mk(W, W), x = c.getContext("2d", { willReadFrequently: true }), h = T.th, S = path(T), N = S.length, R = rng(T.id.length * 977 + T.id.charCodeAt(0));
    x.imageSmoothingEnabled = false;
    const gt = tile(64, 64, g => { g.fillStyle = h.g[0]; g.fillRect(0, 0, 64, 64); g.fillStyle = h.g[1]; if (h.stars) { const q = rng(5); for (let i = 0; i < 26; i++) { g.fillStyle = ["#ffffff", "#8a7fc0", "#ffb45c", "#5fe3ff"][i % 9 < 5 ? 1 : i % 4]; const s = i % 7 ? 1 : 2; g.fillRect(q() * 63 | 0, q() * 63 | 0, s, s); } } else { g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); const q = rng(9); g.globalAlpha = .5; for (let i = 0; i < 46; i++) { g.fillStyle = i % 2 ? h.g[0] : h.g[1]; g.fillRect((q() * 31 | 0) * 2, (q() * 31 | 0) * 2, 2, 2); } } });
    x.fillStyle = x.createPattern(gt, "repeat"); x.fillRect(0, 0, W, W); T.gt = new Uint32Array(gt.getContext("2d").getImageData(0, 0, 64, 64).data.buffer.slice(0));
    if (h.stars) for (let i = 0; i < 40; i++) { const X = R() * W, Y = R() * W, r = 60 + R() * 160, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, i % 2 ? "rgba(141,85,232,.2)" : "rgba(239,125,58,.12)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
    if (h.chalk) { x.font = 'italic 84px "Latin Modern",Georgia,serif'; x.fillStyle = "rgba(255,255,255,.36)"; ["∮ B · dl = μ₀ I", "iħ ∂ψ/∂t = Ĥψ", "e^{iπ} + 1 = 0", "ΔS ≥ 0", "∑ 1/n² = π²/6", "R − ½ g R = 8πT", "∇ · E = ρ/ε₀", "∫ e⁻ˣ² dx = √π", "[x, p] = iħ"].forEach((s, i) => x.fillText(s, 60 + i % 3 * 660 + R() * 60, 180 + (i / 3 | 0) * 680 + R() * 260)); }
    if (h.disk) { const [bx, by] = T.well; for (let r = 330; r > 60; r -= 6) { x.strokeStyle = ["#ffe2a6", "#ff9a3c", "#c9541c", "#7a2a14", "#3a1420"][min(4, floor((r - 60) / 56))]; x.globalAlpha = .9 - (r - 60) / 380; x.lineWidth = 5; x.beginPath(); x.ellipse(bx, by, r, r, 0, R() * 6, R() * 6 + 4.6); x.stroke(); } x.globalAlpha = 1; x.fillStyle = "#000"; x.beginPath(); x.arc(bx, by, 92, 0, TAU); x.fill(); x.strokeStyle = "#fff0c8"; x.lineWidth = 4; x.stroke(); }
    if (T.id === "bang") { const [bx, by] = T.well; for (let r = 260; r > 0; r -= 10) { x.fillStyle = ["#ffffff", "#ffe98a", "#ffb347", "#ff6a2f", "#a8283a"][min(4, floor(r / 54))]; x.globalAlpha = r > 200 ? .4 : 1; x.beginPath(); x.arc(bx, by, r, 0, TAU); x.fill(); } x.globalAlpha = 1; }
    const line = (w, st, dash, off = 0) => { x.lineWidth = w; x.strokeStyle = st; x.setLineDash(dash || []); x.lineDashOffset = off; x.lineJoin = "round"; x.beginPath(); S.forEach((s, i) => i ? x.lineTo(s.x, s.y) : x.moveTo(s.x, s.y)); x.closePath(); x.stroke(); x.setLineDash([]); };
    const pat = (a, b, n = 16) => x.createPattern(tile(n * 2, n * 2, g => { g.fillStyle = a; g.fillRect(0, 0, n * 2, n * 2); g.fillStyle = b; g.fillRect(0, 0, n, n); g.fillRect(n, n, n, n); }), "repeat");
    const out = T.w + T.sh; if (T.edge === "wall") { line(out * 2 + 26, INK); line(out * 2 + 18, h.k[0], [26, 26]); line(out * 2 + 18, h.k[1], [26, 26], 26); line(out * 2 + 4, INK); } else line(out * 2 + 10, INK);
    line(out * 2, pat(h.s[0], h.s[1], 8)); line(T.w * 2 + 12, INK); line(T.w * 2 + 8, h.k[0], [22, 22]); line(T.w * 2 + 8, h.k[1], [22, 22], 22);
    if (h.rainbow) { const C = ["#8d55e8", "#a57bff", "#5ab4ff", "#5fe3c0", "#ffe66b", "#ffb347", "#ef7d3a", "#ff5f8f"]; S.forEach((s, i) => { const b = S[(i + 1) % N]; x.lineWidth = T.w * 2 - 6; x.strokeStyle = C[floor(i / 5) % 8]; x.beginPath(); x.moveTo(s.x - s.tx, s.y - s.ty); x.lineTo(b.x + b.tx, b.y + b.ty); x.stroke(); }); line(8, "#ffffff", [30, 30]); }
    else { line(T.w * 2 - 6, pat(h.r[0], h.r[1], 16)); line(5, h.l, [34, 30]); if (h.chalk) line(T.w * 2 - 14, "rgba(255,255,255,.07)", [3, 9]); }
    if (h.fr) for (const [a, b] of [[.09, .3], [.38, .6]]) for (let i = floor(a * N); i < b * N; i += 3) { const s = S[i], q = cos(i * .21) ** 2; if (q < .5) continue; x.fillStyle = `rgba(200,160,255,${(q - .5) * .8})`; x.save(); x.translate(s.x, s.y); x.rotate(s.a); x.fillRect(-9, -T.w + 5, 14, T.w * 2 - 10); x.restore(); }   // frange d'interferenza
    // traguardo a scacchi, acceleratori a freccia, rampe
    const put = (s, l, fn) => { const q = at(T, s, l); x.save(); x.translate(q.x, q.y); x.rotate(q.a); fn(); x.restore(); };
    put(0, 0, () => { for (let i = 0; i < 4; i++) for (let j = 0, m = floor((T.w * 2 - 6) / 8); j < m; j++) { x.fillStyle = (i + j) % 2 ? "#fff" : "#140c1e"; x.fillRect(i * 8 - 16, -T.w + 3 + j * 8, 8, 8); } });
    for (const [s, l] of T.b) put(s, l, () => { x.fillStyle = INK; x.fillRect(-30, -19, 60, 38); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? "#ffd35c" : "#ff8a3c"; x.beginPath(); const X = -26 + i * 14; x.moveTo(X, -16); x.lineTo(X + 12, 0); x.lineTo(X, 16); x.lineTo(X - 0 + 6, 16); x.lineTo(X + 18 > 27 ? 27 : X + 18, 0); x.lineTo(X + 6, -16); x.fill(); } });
    for (const s of T.j || []) put(s, 0, () => { for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? "#5fe3ff" : "#ffffff"; x.fillRect(-24 + i * 8, -T.w + 4, 8, T.w * 2 - 8); } x.fillStyle = INK; x.fillRect(24, -T.w + 2, 4, T.w * 2 - 4); });
    const im = x.getImageData(0, 0, W, W), tex = new Uint32Array(im.data.buffer);
    // mezza risoluzione per le parti lontane: meno sfarfallio
    const M = W / 2, mip = new Uint32Array(M * M); for (let y = 0, i = 0; y < M; y++) for (let X = 0; X < M; X++, i++) { const o = (y * 2) * W + X * 2, a = tex[o], b = tex[o + 1], d = tex[o + W], e = tex[o + W + 1]; mip[i] = (((a & 0xfcfcfc) >>> 2) + ((b & 0xfcfcfc) >>> 2) + ((d & 0xfcfcfc) >>> 2) + ((e & 0xfcfcfc) >>> 2)) | 0xff000000; }
    // minimappa
    const mm = PX.mk(64, 64), g = mm.getContext("2d"); const trace = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = "round"; g.beginPath(); S.forEach((s, i) => i % 3 ? 0 : g.lineTo(s.x / 32, s.y / 32)); g.closePath(); g.stroke(); }; trace(6, INK); trace(3.4, h.rainbow ? "#d9b8ff" : "#efe6ff"); T.mm = mm;
    return { tex, mip };
  }
  function mini(T, s = 96) { const c = PX.mk(s, s), g = c.getContext("2d"), h = T.th, S = path(T), k = s / W; g.fillStyle = h.g[0]; g.fillRect(0, 0, s, s); if (T.well) { g.fillStyle = T.well[2] > 0 ? "#ff9a3c" : "#ffe98a"; g.beginPath(); g.arc(T.well[0] * k, T.well[1] * k, 10, 0, TAU); g.fill(); if (T.well[2] > 0) { g.fillStyle = "#000"; g.beginPath(); g.arc(T.well[0] * k, T.well[1] * k, 6, 0, TAU); g.fill(); } } for (const [w, cc] of [[11, INK], [8.500, h.k[0]], [6, h.rainbow ? "#c59bff" : h.r[1]]]) { g.lineWidth = w; g.strokeStyle = cc; g.lineJoin = "round"; g.beginPath(); S.forEach(q => g.lineTo(q.x * k, q.y * k)); g.closePath(); g.stroke(); } const q = S[0]; g.fillStyle = "#fff"; g.fillRect(q.x * k - 4, q.y * k - 1, 8, 2); PX.pal(g, s, s, PX.lut([INK, h.k[0], h.k[1], h.r[0], h.r[1], h.g[0], h.g[1], "#ffffff", "#000000", "#c59bff", "#ff9a3c"]), 0); return c; }

  // scenografie ai lati, dove non passa la strada
  function props(T) {
    const S = path(T), R = rng(T.id.charCodeAt(1) * 331), O = [], far = T.w + T.sh + 34; for (let i = 6; i < S.length; i += 13) for (const k of [-1, 1]) { if (R() < .34) continue; const s = S[i], d = far + R() * 70, x = s.x - s.ty * d * k, y = s.y + s.tx * d * k; if (S.some((q, j) => j % 2 === 0 && hypot(q.x - x, q.y - y) < far - 4)) continue; if (T.well && hypot(T.well[0] - x, T.well[1] - y) < 130) continue; O.push({ x, y, k: T.sc[R() * T.sc.length | 0], s: .9 + R() * .7 }); } return O;
  }

  // ------------------------------------------------------------------ cielo: due strisce che scorrono quando si gira
  function skies(T, H) {
    const h = T.th, A = PX.mk(1024, H), B = PX.mk(1024, H), a = A.getContext("2d"), b = B.getContext("2d"), R = rng(T.id.charCodeAt(0) * 71), g = a.createLinearGradient(0, 0, 0, H); h.sky.forEach((c, i) => g.addColorStop(i / 2, c)); a.fillStyle = g; a.fillRect(0, 0, 1024, H);
    const wrap = (x, fn) => { for (const o of [-1024, 0, 1024]) { b.save(); b.translate(x + o, 0); fn(b); b.restore(); } }, C = c => { b.fillStyle = c; };
    if (h.stars || h.far === "lab") for (let i = 0; i < 170; i++) { a.fillStyle = ["#fff", "#cdb8f2", "#ffd35c", "#8fe3ff"][R() * 4 | 0]; a.fillRect(R() * 1024 | 0, R() * H * .92 | 0, R() < .15 ? 2 : 1, R() < .15 ? 2 : 1); }
    if (h.far === "lab") for (let i = 0; i < 9; i++) wrap(i * 114 + 20, b => { C("#1b1338"); b.fillRect(0, H - 40, 92, 40); C("#2f2458"); b.fillRect(4, H - 36, 84, 3); for (let j = 0; j < 7; j++) { C(["#7be3c4", "#ff9a4c", "#c59bff", "#5ab4ff"][(i + j) % 4]); const t = 6 + (i * 7 + j * 5) % 14; b.fillRect(8 + j * 11, H - 14 - t, 7, t); C("#efe6ff"); b.fillRect(9 + j * 11, H - 17 - t, 5, 3); } });
    if (h.far === "tunnel") { for (let i = 0; i < 16; i++) wrap(i * 64, b => { C("#182640"); b.fillRect(0, 0, 10, H); C("#2f4a78"); b.fillRect(2, 0, 3, H); C("#ffd98a"); b.fillRect(28, H * .3 | 0, 16, 4); C("#0f1a2e"); b.fillRect(10, H - 26, 54, 26); C("#2f6fd6"); b.fillRect(10, H - 20, 54, 12); C("#8fb8ff"); b.fillRect(10, H - 19, 54, 2); C("#ff9a4c"); b.fillRect(34, H - 20, 5, 12); }); }
    if (h.far === "reattore") for (let i = 0; i < 6; i++) wrap(i * 171, b => { C("#0e2c30"); b.fillRect(0, H - 54, 130, 54); for (let y = 0; y < 6; y++) for (let x = 0; x < 13; x++) { C((x + y) % 2 ? "#174248" : "#1f565c"); b.fillRect(x * 10, H - 54 + y * 9, 10, 9); } C("#7dffb0"); for (let x = 0; x < 6; x++) b.fillRect(12 + x * 20, H - 64 - (x * 5 + i) % 9, 3, 12); });
    if (h.far === "aula") for (let i = 0; i < 5; i++) wrap(i * 205, b => { C("#4a2f20"); b.fillRect(0, H - 56, 170, 56); C("#1f4a3c"); b.fillRect(6, H - 50, 158, 40); C("#dff3e6"); for (let k = 0; k < 4; k++) b.fillRect(14, H - 44 + k * 9, 40 + (k * 37 + i * 19) % 90, 2); C("#e8d9b0"); b.fillRect(60, H - 8, 24, 3); });
    if (h.far === "galassia") { wrap(300, b => { for (let i = 0; i < 1500; i++) { const t = i * .021, r = 3 + t * 3.6, k = i % 2 * PI; C(["#fff3dc", "#c59bff", "#ff9a4c", "#8d55e8"][i % 4]); b.fillRect(cos(t + k) * r * 1.5 + (R() - .5) * 14 | 0, H * .42 + sin(t + k) * r * .42 + (R() - .5) * 8 | 0, 1, 1); } C("#fffaf0"); b.beginPath(); b.ellipse(0, H * .42, 11, 5, 0, 0, TAU); b.fill(); }); wrap(760, b => { C("#ff9a4c"); b.beginPath(); b.arc(0, H * .5, 20, 0, TAU); b.fill(); C("#ffc08a"); b.fillRect(-18, H * .46 | 0, 34, 4); C("#d9661f"); b.fillRect(-16, H * .58 | 0, 32, 4); b.strokeStyle = "#e6d8ff"; b.lineWidth = 3; b.beginPath(); b.ellipse(0, H * .5, 34, 7, -.25, 0, TAU); b.stroke(); }); }
    if (h.far === "marte") { wrap(500, b => { C("#8a3a30"); b.beginPath(); b.moveTo(-330, H); b.lineTo(-70, H * .4); b.lineTo(70, H * .4); b.lineTo(330, H); b.fill(); C("#a84a34"); b.beginPath(); b.moveTo(-60, H * .4); b.lineTo(30, H * .4); b.lineTo(-60, H); b.lineTo(-250, H); b.fill(); }); for (let i = 0; i < 9; i++) wrap(i * 120, b => { C("#6e2c2a"); b.beginPath(); b.moveTo(-90, H); b.lineTo(0, H - 14 - i * 7 % 20); b.lineTo(90, H); b.fill(); }); wrap(120, b => { C("#ffe9c8"); b.beginPath(); b.arc(0, H * .3, 8, 0, TAU); b.fill(); }); }
    if (h.far === "buco") wrap(520, b => { for (let r = 62; r > 22; r -= 3) { b.strokeStyle = r > 48 ? "#a5381a" : r > 36 ? "#ff7a2f" : "#ffd98a"; b.lineWidth = 3; b.beginPath(); b.ellipse(0, H * .5, r * 1.9, r * .32, 0, 0, TAU); b.stroke(); } C("#000"); b.beginPath(); b.arc(0, H * .5, 23, 0, TAU); b.fill(); b.strokeStyle = "#ffe9b8"; b.lineWidth = 3; b.beginPath(); b.arc(0, H * .5, 25, PI, TAU); b.stroke(); b.fillStyle = "#ffb347"; b.fillRect(-90, H * .5 - 1, 180, 4); });
    if (h.far === "ghiaccio") for (let i = 0; i < 11; i++) wrap(i * 96, b => { const t = 18 + i * 13 % 34; C(i % 2 ? "#9ad0f0" : "#b9e2f8"); b.beginPath(); b.moveTo(-70, H); b.lineTo(-8, H - t); b.lineTo(14, H - t * .8); b.lineTo(70, H); b.fill(); C("#f3fbff"); b.beginPath(); b.moveTo(-26, H - t * .7); b.lineTo(-8, H - t); b.lineTo(14, H - t * .8); b.lineTo(4, H - t * .55); b.fill(); });
    if (h.far === "plasma") for (let i = 0; i < 26; i++) wrap(R() * 1024, b => { C(["#fff0b0", "#ff8a3c", "#ff4f5e", "#ffd35c"][i % 4]); const r = 4 + R() * 16; b.beginPath(); b.arc(0, H * (.2 + R() * .75), r, 0, TAU); b.fill(); });
    PX.pal(a, 1024, H, PX.lut([...h.sky, ...mix(h.sky), "#ffffff", "#ffd35c", "#cdb8f2", "#8fe3ff"]), 26); PX.hard(b, 1024, H, {}); return [A, B];
  }
  const mix = s => { const o = [], hx = v => ("0" + round(v).toString(16)).slice(-2); for (let i = 0; i < s.length - 1; i++) for (const t of [.25, .5, .75]) { const a = rgb(s[i]), b = rgb(s[i + 1]); o.push("#" + [0, 1, 2].map(k => hx(a[k] + (b[k] - a[k]) * t)).join("")); } return o; };

  window.MX_KART_ART = { CH, BY, TR, TB, W, ANG, path, at, paint, mini, props, skies, kart, obj, peek: (id, l, m, i) => cache.get(id + "|" + (l ? l.id : "") + "|" + (m ? m.id : "") + "|" + i), size: () => cache.size, clear: () => cache.clear(), render, INK, rgb };
})();
