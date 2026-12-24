/* MILKeX — Mumù Kart, prima parte: mucche, veicoli, piste e grafica in pixel art.
   I kart sono modellini fatti di sfere, scatole, cilindri e anelli: si disegnano una volta da 24 angoli, con pochi toni per
   colore e il contorno scuro, come gli sprite precalcolati delle console a 16 bit. Le piste sono strade nello spazio, con
   salite, giri della morte, ponti e cannoni: le disegna un piccolo motore 3D a pixel che sta qui sotto. */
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
    { id: "mimi", n: "Mimì", v: "Pacchetto d'onda", sp: 3, ac: 4, ma: 4, pe: 2, k: ["#8d55e8", "#ffb45c", "#efe6ff"], s: { s1: "#8d55e8", s2: "#ef7d3a", hat: "atomo" }, an: "Effetto tunnel", ad: "Per quattro secondi va più forte e attraversa ostacoli e avversarie. L'erba non la rallenta.",
      m: k => [["e", 0, 0, 5, 6.5, 10, 3.2, k[0]], ["e", 0, 7, 5.6, 4, 3.5, 2, k[2]], ["t", 0, -1, 5.5, 11.2, .7, "z", k[1], { em: 1, r: ["y", .3] }], ["t", 0, -1, 5.5, 11.2, .7, "z", k[2], { em: 1, r: ["y", -.3] }], ["e", 10.4, 3.5, 8.8, 1.6, 1.6, 1.6, k[1], { em: 1 }], ["e", -10.4, -4.5, 8.8, 1.6, 1.6, 1.6, "#5fe3ff", { em: 1 }], ["e", 0, -9.5, 5, 2.6, 2, 2, k[1], { em: 1 }]], y: -1, z: 6 },
    { id: "mumu", n: "Mumù", v: "Rover lunare", sp: 3, ac: 3, ma: 3, pe: 4, k: ["#d9d3e6", "#ef7d3a", "#8d55e8"], s: { s1: "#ef7d3a", s2: "#8d55e8", hat: "casco" }, an: "Fionda gravitazionale", ad: "Si aggancia a chi ha davanti e lo supera sfruttandone la gravità.",
      m: k => [["b", 0, 0, 5.2, 5.6, 9.5, 1.2, k[0]], ["b", 0, 6.5, 7.4, 4.4, 2.2, 1.4, k[1]], ["b", 0, -7.5, 7.6, 5, 2.4, 1.6, k[2]], ...wheels(9, -7, 7, 4.2, 1.9, "#4a4360", "#b9b0cc"), ["c", 6.6, -7.5, 12, .4, 4, "z", "#9a90b2"], ["e", 6.6, -7.5, 17, 3, 1.1, 3, "#f3efff"], ["e", 6.6, -8.6, 17, .7, .7, .7, k[1], { em: 1 }]], y: -.5, z: 6.4 },
    { id: "einstein", n: "Albert Muinstein", v: "Tram di Berna", sp: 5, ac: 1, ma: 2, pe: 4, k: ["#d6402f", "#f6ead2", "#ffd35c"], s: { s1: "#7a4fd0", s2: "#db6a2c", coat: "#8d8797", coat2: "#6e6879", hat: "capelli" }, an: "Dilatazione dei tempi", ad: "Per le quattro più vicine il tempo rallenta, per lei no. Dura due secondi.",
      m: k => [["b", 0, 0, 5.6, 6.6, 11, 2.6, (u, v) => v > .62 ? k[1] : k[0]], ["b", 0, 9.6, 9, 6, 1, 1.2, k[1]], ["b", 0, -9.6, 9.6, 6.2, 1.2, 2.2, k[0]], ["c", 0, -11, 9.8, 2.6, .4, "y", (u, v) => u > .8 ? k[2] : "#fffaf0", { em: 1 }], ["b", 0, -11.5, 10.6, .3, .2, 1, "#140c1e"], ["e", -4.6, 11, 5, 1.1, .6, 1.1, k[2], { em: 1 }], ["e", 4.6, 11, 5, 1.1, .6, 1.1, k[2], { em: 1 }], ["b", -5.4, -9, 15, .4, .4, 4, "#5a4a3a"], ["b", 5.4, -9, 15, .4, .4, 4, "#5a4a3a"], ["b", 0, -9, 19.2, 7, .7, .5, "#5a4a3a"], ...wheels(5.8, -6.5, 6.5, 2.6, 1.4)], y: .5, z: 6.4 },
    { id: "curie", n: "Marie Murie", v: "Petite Curie", sp: 3, ac: 4, ma: 3, pe: 3, k: ["#7f9a86", "#f3efe2", "#d6402f"], s: { s1: "#4a8f6a", s2: "#db6a2c", coat: "#2b2636", coat2: "#1c1824", hat: "crocchia" }, an: "Radioattività", ad: "Per sei secondi va più forte e una nube verde rallenta chi le sta vicino.",
      m: k => [["b", 0, 5, 5.6, 5, 6.4, 2, k[0]], ["b", 0, -6.8, 8.6, 6.8, 4.6, 5, k[0]], ["b", 0, -11.5, 8.8, 4.6, .2, 3.4, k[1]], ["b", 0, -11.8, 8.8, .8, .2, 2.4, k[2]], ["b", 0, -11.8, 8.8, 2.4, .2, .8, k[2]], ["e", -4, 11.5, 6, 1.2, .8, 1.2, "#baffc8", { em: 1 }], ["e", 4, 11.5, 6, 1.2, .8, 1.2, "#baffc8", { em: 1 }], ["c", 0, -6.8, 14.6, 1.6, 1.2, "z", "#7dffb0", { em: 1 }], ...wheels(6.8, -7, 7, 3.2, 1.3, "#2b2438", "#c9b98a")], y: 1.2, z: 6 },
    { id: "newton", n: "Isaac Muuton", v: "Mela di Woolsthorpe", sp: 4, ac: 2, ma: 3, pe: 5, k: ["#e03a3a", "#7ed957", "#8a5a32"], s: { s1: "#7a4fd0", s2: "#b8862f", coat: "#8a2f3a", coat2: "#e8d9b0", hat: "parrucca" }, an: "Gravitazione universale", ad: "Una mela cade sulle avversarie più vicine, prima su quelle davanti.",
      m: k => [["e", 0, 0, 7, 9, 9.6, 6, k[0]], ["e", -4, -8.2, 9, 2.2, 1.2, 2, "#ff8a7a"], ["c", 0, -7.4, 14, .7, 2.6, "z", k[2]], ["e", 3, -7.6, 15.2, 3, 1.4, .8, k[1], { r: ["y", -.4] }], ...wheels(8.4, -6, 6.4, 3, 1.5, "#3a2418", "#c98a4a")], y: .6, z: 9 },
    { id: "oppenheimer", n: "Robert Muppenheimer", v: "Carrello Trinity", sp: 5, ac: 2, ma: 1, pe: 5, k: ["#6a6f7d", "#ffd35c", "#b9bec9"], s: { s1: "#5b4a3a", s2: "#db6a2c", coat: "#a58a66", coat2: "#7d6748", hat: "fedora" }, an: "Reazione a catena", ad: "Un'onda d'urto fa girare su sé stesse tutte le vicine.",
      m: k => [["b", 0, 2, 4.8, 6, 9.6, 1, "#4a4454"], ["e", 0, -7, 9.4, 6.4, 6, 6.2, (u, v) => floor(u * 8) % 2 && floor(v * 6) % 2 ? k[2] : k[0]], ["t", 0, -7, 9.4, 6.5, .5, "z", k[1]], ["e", 0, -13, 9.4, 1.2, .6, 1.2, k[1], { em: 1 }], ["b", 0, 9.4, 6.6, 5, 1.6, 1.4, k[1]], ...wheels(7.4, -6.6, 7.4, 3.2, 1.6)], y: 2.8, z: 5.6 },
    { id: "tesla", n: "Nikola Mesla", v: "Bobina ad alta tensione", sp: 4, ac: 5, ma: 2, pe: 2, k: ["#3f5fb0", "#e08a4a", "#cfd8ea"], s: { s1: "#3f5fb0", s2: "#db6a2c", coat: "#1f2438", coat2: "#e8e3f2", hat: "riga" }, an: "Fulmine", ad: "Colpisce all'istante le tre avversarie più vicine, prima quelle davanti.",
      m: k => [["e", 0, 3, 5, 6, 9, 2.6, k[0]], ["b", 0, -7, 5, 5.6, 4, 1.8, k[0]], ["c", 0, -7.4, 11.5, 2.4, 5.4, "z", (u, v) => floor(v * 11) % 2 ? k[1] : "#a85a2a"], ["t", 0, -7.4, 18, 4.4, 1.7, "z", k[2]], ["e", 0, -7.4, 19.4, 1.4, 1.4, 1.4, "#8fe3ff", { em: 1 }], ["e", 0, 11, 5.4, 1.6, 1.2, 1.2, "#8fe3ff", { em: 1 }], ...wheels(7, -7, 6.4, 3, 1.5, "#241c30", "#8fe3ff")], y: 1.4, z: 5.8 },
    { id: "noether", n: "Emmy Muether", v: "Toro di simmetria", sp: 3, ac: 3, ma: 5, pe: 2, k: ["#c069e0", "#ffd35c", "#f3e6ff"], s: { s1: "#7a4fd0", s2: "#c0569a", coat: "#5a3a6e", coat2: "#f3e6ff", hat: "fiocco" }, an: "Legge di conservazione", ad: "Per sei secondi va più forte, niente la tocca e gli oggetti tornano a chi li ha lanciati.",
      m: k => [["t", 0, 0, 5, 8.4, 2.9, "z", u => floor(u * 12) % 2 ? k[0] : k[2]], ["e", 0, 0, 4.6, 6, 6, 1.4, k[1]], ["e", 0, 11, 6, 1.3, 1.3, 1.3, k[1], { em: 1 }], ["e", 0, -11, 6, 1.3, 1.3, 1.3, k[1], { em: 1 }], ["e", 11, 0, 6, 1.3, 1.3, 1.3, k[1], { em: 1 }], ["e", -11, 0, 6, 1.3, 1.3, 1.3, k[1], { em: 1 }]], y: -.4, z: 5.4 },
    { id: "schrodinger", n: "Erwin Schrödimuu", v: "Scatola con gatto", sp: 3, ac: 4, ma: 4, pe: 2, k: ["#c79a62", "#a87b45", "#7b4fd6"], s: { s1: "#7a4fd0", s2: "#db6a2c", coat: "#3f4a6b", coat2: "#c8142c", hat: "occhiali" }, an: "Sovrapposizione", ad: "È in più posti insieme: per quattro secondi va più forte e nessuno la colpisce.",
      m: k => [["b", 0, 0, 6.6, 7.2, 10, 3.6, (u, v) => v > .84 ? k[1] : abs(u - .5) < .07 ? "#e8d2a4" : k[0]], ["b", -8.6, 0, 9.8, 2, 9.4, .3, k[0], { r: ["y", .5] }], ["b", 8.6, 0, 9.8, 2, 9.4, .3, k[0], { r: ["y", -.5] }], ["e", 4.2, -7, 11.6, 2.4, 2.2, 2.2, "#2b2340"], ["e", 2.9, -7, 14, .8, .6, 1.2, "#2b2340"], ["e", 5.5, -7, 14, .8, .6, 1.2, "#2b2340"], ["e", 3.4, -9, 12, .5, .3, .6, "#8dff7a", { em: 1 }], ["e", 5, -9, 12, .5, .3, .6, "#8dff7a", { em: 1 }], ["b", -2.6, -10.2, 6.6, 1.7, .2, 1.8, k[2]], ...wheels(7.6, -6.6, 6.6, 2.7, 1.3)], y: 1.6, z: 7.2 },
    { id: "meitner", n: "Lise Muitner", v: "Slitta di Kungälv", sp: 4, ac: 3, ma: 4, pe: 1, k: ["#b9703a", "#5fb6e8", "#ff9a4c"], s: { s1: "#a04a3a", s2: "#db6a2c", coat: "#3c5a78", coat2: "#e9dfd0", hat: "colbacco" }, an: "Fissione", ad: "Spara a ventaglio tre neutroni che fanno girare chi incontrano, e l'energia liberata la spinge avanti.",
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
  // la stella che carica l'abilità: disegnata a mano, così si riconosce anche da lontano
  let stl = null; function star() { if (stl) return stl; const n = 38, c = PX.mk(n, n + 2), g = c.getContext("2d"), p = (R, col, dx = 0) => { g.fillStyle = col; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x + .5 - n / 2, Y = y + .5 - n / 2 - 1, r = hypot(X, Y), w = abs(((atan2(X, -Y) / TAU * 5 + 5.5) % 1) - .5) * 2, k = PI / 5, t = w * k, q = .5; if (r * (sin(k - t) * q + 0 * dx + sin(t)) < R * q * sin(k)) g.fillRect(x, y, 1, 1); } }; p(20, INK); p(15.5, "#24a8f5"); p(11, "#8fe3ff"); p(5.5, "#ffffff"); c.base = 3; c.sc = n / 17; return stl = c; }
  function obj(id, big, a = 0) { const k = id + (big || "") + "|" + a; let c = oc.get(k); if (c) return c; const f = OB[id] || OB.luna, sc = big === "i" ? 1.5 : 2.2; c = render(f(a), 0, big === "i" ? 26 : 92, sc, big === "i" ? .1 : .3, big === "i" ? 4 : 8); oc.set(k, c); return c; }

  // ------------------------------------------------------------------ piste. p: punti della curva [x, y]. Tutto il resto si indica col numero del punto:
  // 3.5 è a metà fra il quarto e il quinto. h: quote; lo: giri della morte [centro, metà lunghezza, raggio]; cn: cannoni [da, a, altezza]; ro: avvitamenti [da, a, giri];
  // on: onde [da, a, altezza, creste]; gp: vuoti da saltare [dove, passi]; wd: larghezza [da, a, corsia, bordo]; tu: gallerie [da, a, colori]; j: rampe; b: acceleratori; q: scatole; c: quanti;
  // so: ostacoli fermi; mv: ostacoli mobili; tp: tappe [dove, titolo, [un testo per giro]]
  const TR = [
    { id: "fend", fo: ["1801", "a oppure b?", "ΔL = mλ", "I ∝ cos²", "λ = h/p"], n: "Le due fenditure", cup: 0, d: "Il viaggio di un fotone: dalla lampada alle due fenditure, fino alle frange. Che qui sono dossi.", edge: "wall", w: 66, sh: 34, gz: 10,
      p: [[230, 1300], [230, 960], [300, 560], [600, 270], [1050, 250], [1500, 270], [1800, 480], [1790, 830], [1480, 1010], [1050, 1020], [680, 1010], [470, 1215], [690, 1430], [1050, 1440], [1670, 1470], [1835, 1645], [1670, 1825], [1050, 1850], [500, 1820], [240, 1640]],
      h: [[0, 0], [2, 70], [3, 40], [5, 40], [6.5, 120], [8, 30], [10.4, 30], [12, 90], [14.6, 0], [16.5, 60], [18, 0]], lo: [[4, 23, 84]], on: [[8.2, 10.2, 34, 4]], cn: [[12.6, 13.85, 150]], b: [[3.3, 0], [7.4, .4], [12.35, 0], [17, -.4]], q: [2.2, 5.7, 11.1, 16.2], c: [[.6, .4], [2.7, -.4], [8.4, 0], [17.4, .4]], so: [[1.2, 0, 21, "lastra"], [17.7, 0, 21, "lastra"]], mv: [], j: [],
      th: { g: ["#241a45", "#2b2052"], r: ["#6f6694", "#7a719f"], k: ["#ff9a4c", "#fff3dc"], s: ["#3b2f6e", "#43367a"], l: "#e9e2ff", sky: ["#120c28", "#2c1f5c", "#6a3fae"], far: "lab" }, sc: ["beuta", "laser", "lampada", "beuta"],
      tp: [[.35, "La sorgente", ["Londra, 1801: Thomas Young sostiene che la luce è un'onda. Newton la pensava in altro modo.", "Young era medico e aiutò anche a decifrare la stele di Rosetta.", "Da qui parte un fotone solo. Sei tu."]],
        [1.02, "Le due fenditure", ["Destra o sinistra? Un'onda non deve scegliere.", "Se controlli da dove passa, le frange spariscono.", "Richard Feynman: è un fenomeno che «contiene l'unico mistero» della meccanica quantistica."]],
        [3.2, "L'interferometro", ["Due strade, un solo arrivo: conta la differenza di cammino.", "Michelson e Morley, 1887: cercavano l'etere e non lo trovarono.", "LIGO usa la stessa idea, con bracci lunghi quattro chilometri."]],
        [8, "Le frange", ["Chiaro, scuro, chiaro, scuro: qui le frange si sentono con le ruote.", "Cresta con cresta si sommano, cresta con valle si annullano.", "Taylor, 1909: luce così debole da far passare un fotone alla volta. Le frange c'erano lo stesso."]],
        [12.2, "Un elettrone alla volta", ["Anche la materia fa le frange: Claus Jönsson, elettroni, 1961.", "Bologna, 1974: Merli, Missiroli e Pozzi mandano un elettrone alla volta.", "Vienna, 1999: ci riescono anche molecole da sessanta atomi di carbonio."]]] },
    { id: "lhc", fo: ["H₂ → 2p", "27 km", "B = 8,3 T", "E = γmc²", "pp → H"], n: "Anello di Ginevra", cup: 0, d: "Sei un protone al CERN: iniezione, galleria, collisione. Gli altri protoni arrivano contromano.", edge: "wall", w: 62, sh: 28, gz: 10,
      p: [[240, 1240], [240, 860], [380, 460], [740, 250], [1200, 240], [1620, 380], [1820, 740], [1640, 1040], [1200, 1070], [760, 1070], [520, 1250], [740, 1430], [1100, 1440], [1670, 1470], [1835, 1645], [1670, 1825], [1040, 1850], [500, 1820], [240, 1610]],
      h: [[0, 60], [1.4, 0], [5.4, 0], [6.4, 90], [7.4, 20], [9.6, 20], [11, 110], [13.6, 20], [15, 0], [16, 90], [17.4, 60]], lo: [[8.2, 23, 88]], cn: [[11.6, 12.85, 170]], on: [[15.4, 17.2, 36, 3]], tu: [[1.7, 5.2, "#2f6fd6", "#24406e"]], b: [[2.3, .5], [2.3, -.5], [4, 0], [11.3, 0], [7.5, 0]], q: [1.4, 5.8, 10.4, 14.7], c: [[.5, .4], [3, -.3], [6.6, .3], [16.6, 0]], so: [], j: [], mv: [["protone", .05, -.35, -.055, 0], ["protone", .4, .35, -.055, 0], ["protone", .74, 0, -.055, 0]],
      th: { g: ["#1a2438", "#202c44"], r: ["#7e8aa6", "#8995b0"], k: ["#2f6fd6", "#f3f6ff"], s: ["#36435e", "#3d4b68"], l: "#ffd35c", sky: ["#0c1424", "#1c2c4a", "#3a5a8c"], far: "tunnel" }, sc: ["magnete", "magnete", "cassone", "lampada"],
      tp: [[.3, "La bombola", ["Tutto comincia da una piccola bombola d'idrogeno.", "Si tolgono gli elettroni: restano i protoni. Restate voi.", "In un giorno di lavoro si usano pochi miliardesimi di grammo d'idrogeno."]],
        [1.7, "La galleria", ["27 chilometri a cento metri sotto terra. Un protone ne fa il giro 11.245 volte al secondo.", "I magneti lavorano a 1,9 kelvin: più freddo dello spazio profondo.", "Alla massima energia manca alla luce circa una decina di chilometri all'ora."]],
        [7.2, "La curva dei magneti", ["Più di milleduecento dipoli superconduttori tengono i protoni in curva.", "Un campo di otto tesla: oltre centomila volte quello terrestre.", "19 settembre 2008: un collegamento cede e l'anello si ferma per più di un anno."]],
        [11.1, "Iniezione", ["Un acceleratore spara i protoni nel successivo, sempre più veloci.", "Il primo della catena, a pieno regime, passa la palla in meno di un secondo.", "Prossima fermata: il Proto-Sincrotrone, in servizio dal 1959."]],
        [15.2, "La collisione", ["I pacchetti si incrociano ogni 25 miliardesimi di secondo.", "4 luglio 2012: due esperimenti annunciano il bosone di Higgs.", "Peter Higgs, quel giorno: «È incredibile che sia successo mentre ero in vita»."]]] },
    { id: "reatt", fo: ["n", "Cd + n", "²³⁵U + n", "k = 1", "2ⁿ"], n: "Pila di Chicago", cup: 0, d: "2 dicembre 1942, sotto le tribune di uno stadio: segui un neutrone nella prima reazione a catena.", edge: "wall", w: 60, sh: 30, gz: 10,
      p: [[230, 1280], [230, 900], [340, 470], [680, 260], [1000, 430], [1090, 800], [1360, 1010], [1680, 860], [1800, 520], [1560, 260], [1270, 350], [1060, 650], [850, 950], [610, 1230], [740, 1430], [1080, 1450], [1670, 1480], [1835, 1650], [1670, 1825], [1080, 1850], [520, 1820], [250, 1640]],
      h: [[0, 0], [2, 90], [3.4, 20], [5, 100], [7, 20], [9.4, 180], [13, 0], [14, 50], [16.5, 50], [18, 110], [20, 0]], lo: [[15.45, 23, 84]], cn: [[10.4, 12.7, 130]], on: [[.4, 1.7, 26, 2], [18.4, 20.4, 30, 4]], b: [[3.6, 0], [10.1, 0], [14.4, 0], [6.6, -.4]], q: [2.5, 7.4, 13.6, 17.3], c: [[1, -.4], [4.4, .4], [8.4, 0], [19, .4]], so: [], j: [], mv: [["barra", .2, 0, 0, 1], ["barra", .33, .45, 0, 1], ["barra", .33, -.45, 0, 1.5], ["barra", .9, .3, 0, 1.3]],
      th: { g: ["#1c3a3a", "#214444"], r: ["#5f6f72", "#6a7b7e"], k: ["#ffd35c", "#241c30"], s: ["#1f5a6e", "#25667c"], l: "#9fffd0", sky: ["#081a1c", "#123c40", "#1f8a86"], far: "reattore" }, sc: ["grafite", "bidone", "grafite", "barra"],
      tp: [[.3, "Il primo neutrone", ["James Chadwick lo scopre nel 1932. Senza carica, entra nei nuclei senza bussare.", "Un neutrone libero vive in media meno di un quarto d'ora.", "Roma, 1934: Fermi scopre che i neutroni lenti funzionano meglio."]],
        [3, "Le barre di controllo", ["Il cadmio si mangia i neutroni: se la barra scende, la reazione si spegne.", "Sopra la pila c'era chi teneva pronti secchi di sale di cadmio. Per sicurezza.", "Occhio alle barre: qui salgono e scendono davvero."]],
        [9.6, "Fissione", ["Un nucleo di uranio si spezza e spara altri due o tre neutroni. Tu sei uno di quelli.", "Lise Meitner e Otto Frisch ne capiscono il conto durante una passeggiata nella neve, a fine 1938.", "Il Nobel per la fissione andò solo a Otto Hahn."]],
        [14.2, "Criticità", ["Ogni neutrone ne produce uno: la reazione si regge da sola. Come te a testa in giù.", "Potenza della prima prova: circa mezzo watt.", "Per brindare, Eugene Wigner tirò fuori un fiasco di Chianti."]],
        [18, "Reazione a catena", ["Uno, due, quattro, otto: i dossi raddoppiano come i neutroni.", "Al telefono, in codice: «Il navigatore italiano è appena sbarcato nel nuovo mondo».", "Risposta: «E gli indigeni?». «Molto amichevoli»."]]] },
    { id: "lavag", fo: ["n ↔ n²", "½ + ¼ + …", "ε, δ", "∞ + 1 = ∞", "ℵ₀ < c"], n: "La lavagna infinita", cup: 0, d: "Una pista a forma di infinito, disegnata col gesso. Il ponte passa sopra la strada, i paradossi passano sopra di te.", edge: "wall", w: 60, sh: 34, gz: 10,
      p: [[250, 1240], [240, 860], [420, 520], [740, 560], [1024, 1024], [1290, 1450], [1560, 1700], [1800, 1460], [1820, 1080], [1800, 700], [1580, 400], [1290, 580], [1024, 1024], [740, 1490], [470, 1700], [270, 1530]],
      h: [[0, 20], [2, 110], [3.3, 0], [4.6, 0], [6, 70], [7.2, 20], [9.2, 20], [10.6, 130], [12.5, 150], [13.6, 40], [15, 40]], lo: [[8.15, 23, 86]], on: [[4.5, 5.8, 24, 3]], b: [[2.9, 0], [7.4, 0], [11.4, .4], [14.6, -.4]], q: [1.4, 6.3, 10.2, 14], c: [[.5, .4], [3.6, 0], [9.4, -.4], [13.2, .2]], so: [[2.1, .5, 10, "gesso"], [6.8, -.5, 10, "gesso"]], j: [12.9], mv: [["cancellino", .1, 0, 0, 3], ["cancellino", .36, 0, 0, 3], ["cancellino", .9, 0, 0, 3]],
      th: { g: ["#1f4a3c", "#235244"], r: ["#2f6654", "#34705c"], k: ["#fffaf0", "#ff9ab8"], s: ["#24564a", "#285f50"], l: "#ffffff", sky: ["#3a2418", "#6b4530", "#c98a5a"], far: "aula", chalk: true }, sc: ["gesso", "cancellino", "squadra", "gesso"],
      tp: [[.3, "I numeri di Galileo", ["Ci sono tanti quadrati quanti numeri interi: Galileo lo nota nel 1638, e si ferma lì.", "1, 4, 9, 16… a ogni numero il suo quadrato. Nessuno resta fuori.", "Un insieme infinito può stare tutto dentro una sua parte."]],
        [3, "Achille e la tartaruga", ["Zenone: prima di arrivare devi fare metà strada, poi metà della metà…", "½ + ¼ + ⅛ + … = 1. Achille arriva. Tu, vedremo.", "I dossi qui sotto sono infiniti, ma ne abbiamo disegnati tre."]],
        [7.1, "Il limite", ["Ci si avvicina quanto si vuole. Poi si fa il giro.", "Cauchy e Weierstrass: per ogni ε esiste un δ. Per ogni curva, una derapata.", "Il simbolo ∞ compare in un libro di John Wallis, nel 1655."]],
        [10, "L'albergo di Hilbert", ["Tutto pieno, ma arriva un ospite: ognuno passa alla camera dopo e si libera la prima.", "Ne arrivano infiniti? Ognuno va alla camera col numero doppio.", "David Hilbert: «Nessuno potrà cacciarci dal paradiso che Cantor ha creato per noi»."]],
        [12.4, "La diagonale di Cantor", ["Stai passando sopra la strada di prima: è la diagonale che non era nell'elenco.", "Georg Cantor, 1891: i numeri reali sono più di quelli che si possono contare.", "Cantor a Dedekind, 1877: «Lo vedo, ma non ci credo»."]]] },
    { id: "latte", fo: ["8 kpc", "10¹¹ stelle", "v(r) = cost.", "Sgr A*", "M31"], n: "Via Lattea", cup: 1, d: "Dal Sole al centro della galassia su una strada di latte, con i bordi di biscotto. Chi esce cade nel vuoto.", edge: "void", w: 66, sh: 20,
      p: [[230, 1280], [230, 900], [340, 480], [700, 260], [1120, 250], [1540, 270], [1820, 520], [1700, 870], [1320, 930], [1000, 760], [660, 820], [540, 1120], [780, 1340], [1150, 1360], [1670, 1440], [1835, 1620], [1670, 1825], [1080, 1850], [540, 1820], [240, 1640]],
      h: [[0, 0], [2, 120], [3, 60], [5, 60], [6.6, 200], [8, 60], [9.6, 160], [11.6, 40], [14.4, 220], [16, 160], [18.6, 0]], lo: [[4.1, 23, 90]], cn: [[12.4, 13.85, 190]], ro: [[15.9, 18, 1]], wd: [[15.8, 18.1, 52, 0]], on: [[7.8, 9.6, 34, 3]], b: [[3.3, 0], [6.9, .4], [12.1, 0], [15.6, -.3]], q: [1.7, 5.7, 10.6, 15.1], c: [[.6, .4], [2.6, -.3], [8.6, .3], [18.5, 0]], so: [], j: [], mv: [["asteroide", .16, 0, 0, 3], ["asteroide", .5, 0, 0, 3], ["asteroide", .97, 0, 0, 3]],
      th: { g: ["#120a2c", "#120a2c"], r: ["#f6efe2", "#fffaf0"], k: ["#d98a3f", "#f0b46a"], s: ["#e6d8c2", "#dccbb0"], l: "#cdb8f2", sky: ["#0a0620", "#241250", "#6a3fae"], far: "galassia", stars: true }, sc: ["latte", "biscotto", "pianeta", "stella"],
      tp: [[.3, "Quartiere del Sole", ["Siamo a circa ventiseimila anni luce dal centro: periferia tranquilla.", "Il Sole fa il giro della galassia in circa 230 milioni di anni.", "All'ultimo giro completo del Sole c'erano i primi dinosauri."]],
        [3.1, "Una scia di latte", ["Galileo, 1610: la Via Lattea «non è altro che un ammasso di innumerevoli stelle».", "Per i Greci era il latte di Era, schizzato in cielo. Noi facciamo il tifo per il latte.", "Le stelle della galassia sono fra cento e quattrocento miliardi. Contarle a mano è sconsigliato."]],
        [7.7, "I bracci a spirale", ["I bracci sono ingorghi: le stelle entrano, rallentano, escono.", "Vera Rubin: le stelle lontane girano troppo in fretta. Manca della massa all'appello.", "Quella massa la chiamiamo materia oscura. Il nome è tutto ciò che sappiamo dire bene."]],
        [11.9, "Il centro", ["Sagittarius A*: un buco nero da circa quattro milioni di Soli. Ti fa da fionda.", "Andrea Ghez e Reinhard Genzel ne pesarono la massa seguendo le stelle. Nobel 2020.", "La stella S2 gli gira attorno in sedici anni, sfiorando i 7.000 chilometri al secondo."]],
        [15.9, "Andromeda in arrivo", ["Andromeda ci viene incontro a circa 110 chilometri al secondo.", "Forse si scontreranno fra miliardi di anni. Le stelle quasi non si toccheranno.", "Henrietta Leavitt trovò il metro per misurare tutto questo: stelle che pulsano."]]] },
    { id: "marte", fo: ["0,38 g", "canali", "22 km", "la cima", "Sol 5111"], n: "Olympus Mons", cup: 1, d: "Si scala il vulcano più alto del Sistema solare e si scende con un'eruzione. La gravità è debole: i salti non finiscono più.", edge: "wall", w: 64, sh: 40, grav: .5, gz: 10,
      p: [[230, 1330], [230, 960], [340, 540], [700, 280], [1140, 250], [1560, 340], [1810, 680], [1690, 1060], [1320, 1130], [1090, 870], [760, 720], [520, 960], [640, 1240], [1040, 1330], [1670, 1460], [1835, 1640], [1670, 1825], [1080, 1850], [640, 1830], [270, 1660]],
      h: [[0, 0], [2, 40], [4, 90], [6, 170], [8, 250], [10, 330], [12.2, 330], [14.8, 40], [16.5, 90], [18, 0]], cn: [[12.4, 13.85, 190]], on: [[.4, 1.8, 30, 2], [4.2, 5.6, 26, 2], [16.6, 18.6, 34, 3]], b: [[2.4, 0], [6.4, .4], [9.4, -.4], [12.1, 0]], q: [2, 5.8, 10.4, 15.2], c: [[.9, .3], [4.7, 0], [7.5, -.4], [17.5, .3]], so: [], j: [3.4, 7.6], mv: [["vortice", .2, 0, 0, 3], ["vortice", .47, 0, 0, 3]],
      th: { g: ["#a8492a", "#b2522f"], r: ["#7a3a2c", "#834232"], k: ["#ffd9ae", "#e0703a"], s: ["#c9683a", "#d0713f"], l: "#ffc08a", sky: ["#5a2030", "#c0603a", "#ffb36b"], far: "marte" }, sc: ["roccia", "roccia", "sonda", "antenna"],
      tp: [[.3, "Il campo base", ["Qui pesi il 38% di quanto pesi sulla Terra. Goditelo.", "Un anno marziano dura 687 giorni. Le sessioni d'esame, in proporzione.", "Al tramonto, su Marte, il cielo attorno al Sole diventa azzurro."]],
        [3.1, "I canali di Schiaparelli", ["Milano, 1877: Schiaparelli disegna dei canali. In inglese diventano canali artificiali.", "Percival Lowell ci costruì sopra una civiltà intera. Erano illusioni ottiche.", "Le linee non c'erano. L'acqua, miliardi di anni fa, sì."]],
        [6.6, "La salita", ["Olympus Mons: circa 22 chilometri di altezza, due volte e mezzo l'Everest.", "È largo quanto l'Italia è lunga la metà: dalla cima non ne vedresti la base.", "Perché così alto? Lì la crosta non scorre: la lava esce sempre nello stesso posto."]],
        [11.2, "La caldera", ["Fine della salita. Ora si scende, ma non per la strada.", "Il cratere in cima è largo circa ottanta chilometri.", "Le colate più recenti potrebbero avere pochi milioni di anni. Per un vulcano, ieri."]],
        [15.9, "Le tracce dei rover", ["Opportunity doveva durare novanta giorni. Ha guidato per quattordici anni.", "19 aprile 2021: Ingenuity è il primo elicottero a volare su un altro pianeta.", "A bordo aveva un pezzetto di tela dell'aereo dei fratelli Wright."]]] },
    { id: "buco", fo: ["r = 2GM/c²", "J = aM", "T ↑", "stretta!", "E > mc²"], n: "Orizzonte degli eventi", cup: 1, d: "Una spirale attorno a un buco nero che tira verso di sé. L'unica uscita è il getto.", edge: "void", w: 68, sh: 20, well: [1040, 1080, 1],
      p: [[220, 1330], [230, 920], [420, 500], [840, 260], [1300, 250], [1700, 480], [1830, 920], [1700, 1360], [1260, 1600], [800, 1500], [600, 1130], [740, 760], [1080, 650], [1370, 800], [1430, 1110], [1390, 1420], [1240, 1730], [860, 1860], [470, 1800], [250, 1640]],
      h: [[0, 200], [2, 260], [4, 200], [6, 150], [8, 100], [10, 50], [12.5, 0], [14, 0], [16.4, 260], [18, 200]], cn: [[14.1, 15.9, 150]], ro: [[2.95, 4.85, 1]], wd: [[2.8, 5, 54, 0], [10.4, 13.6, 56, 14]], on: [[5.6, 7.4, 36, 3]], b: [[2.7, 0], [9.2, -.3], [13.8, 0], [17.4, 0]], q: [1.7, 5.3, 8.6, 17], c: [[.6, .4], [2.2, .3], [7.7, .4], [11.4, 0]], so: [], j: [], mv: [["luna", .12, 0, 0, 3], ["luna", .44, 0, 0, 3]],
      th: { g: ["#07030c", "#07030c"], r: ["#4a2f63", "#52366c"], k: ["#ff9a3c", "#ffe2a6"], s: ["#a5450f", "#8a3a10"], l: "#ffd36b", sky: ["#07030c", "#2a1238", "#ff7a2f"], far: "buco", stars: true, disk: true }, sc: ["luna", "stella", "pianeta", "antenna"],
      tp: [[.3, "Orbita sicura", ["Se il Sole diventasse un buco nero, la Terra continuerebbe a girargli attorno. Al freddo.", "Karl Schwarzschild risolse le equazioni di Einstein nel 1915, dal fronte russo.", "John Wheeler: lo spaziotempo dice alla materia come muoversi, la materia gli dice come curvarsi."]],
        [2.9, "Trascinamento", ["Un buco nero che ruota trascina con sé lo spazio attorno. E anche la strada.", "Roy Kerr trovò la soluzione nel 1963: quarantotto anni dopo Schwarzschild.", "Lense e Thirring lo previdero nel 1918. Attorno alla Terra è stato misurato."]],
        [7.4, "Il disco", ["Il gas che cade si scalda e brilla: il buco nero si vede da ciò che mangia.", "Più scendi, più il tempo rallenta, per chi ti guarda da lontano.", "10 aprile 2019: la prima immagine, da una galassia a 55 milioni di anni luce."]],
        [10.3, "Spaghettificazione", ["I piedi cadono più in fretta della testa. La strada si adegua.", "Il termine è serio: lo usano anche gli articoli scientifici.", "Il tuo raggio di Schwarzschild è più piccolo di un nucleo atomico. Tranquilla."]],
        [13.6, "Il getto", ["Non tutto cade: una parte della materia riparte quasi alla velocità della luce. Tieniti.", "Roger Penrose, 1969: da un buco nero che ruota si può rubare energia.", "Stephen Hawking: i buchi neri «non sono poi così neri»."]]] },
    { id: "muub", fo: ["1 faccia", "π + π", "χ = 0", "quarta dim.", "π₁ = 0"], n: "Nastro di Muubius", cup: 1, d: "Topologia applicata: due avvitamenti, un giro della morte e nessun bordo di sicurezza. Sopra e sotto sono opinioni.", edge: "void", w: 62, sh: 8,
      p: [[230, 1280], [230, 880], [340, 460], [700, 250], [1150, 240], [1600, 260], [1830, 560], [1700, 940], [1250, 1020], [800, 1030], [540, 1232], [760, 1430], [1130, 1440], [1670, 1470], [1835, 1645], [1670, 1825], [1040, 1850], [520, 1820], [240, 1640]],
      h: [[0, 60], [2, 160], [3, 100], [5, 100], [6.4, 20], [7.4, 80], [9.6, 80], [11, 180], [13.6, 180], [15, 60], [17, 120]], lo: [[8.4, 23, 92]], ro: [[3, 5, 1], [11.1, 12.9, -1]], wd: [[2.9, 5.1, 52, 0], [11, 13, 52, 0]], on: [[15.3, 17.3, 38, 3]], gp: [[6.45, 8]], b: [[2.6, 0], [7.6, 0], [10.4, .3], [14.6, 0]], q: [1.6, 5.6, 10, 14.2], c: [[.6, 0], [4, 0], [12.2, 0], [17, .2]], so: [], j: [], mv: [],
      th: { g: ["#0c0820", "#0c0820"], r: ["#8d55e8", "#ef7d3a"], k: ["#ffffff", "#ffd35c"], s: ["#5fe3ff", "#5fe3ff"], l: "#ffffff", sky: ["#080418", "#2a1050", "#a03a8c"], far: "galassia", stars: true, rainbow: true }, sc: ["atomo", "stella", "pianeta", "atomo"],
      tp: [[.3, "Una faccia sola", ["Prendi una striscia, dalle mezzo giro, incolla: ora ha una faccia sola.", "1858: Möbius e Listing la descrivono lo stesso anno, ognuno per conto suo.", "Con una penna la colori tutta senza mai staccarti dal foglio."]],
        [2.9, "Il primo mezzo giro", ["Qui i mezzi giri sono due, così torni dalla parte giusta.", "Un guanto destro che fa il giro del nastro torna sinistro.", "Alcuni nastri trasportatori sono di Möbius: si consumano da entrambe le parti."]],
        [7.4, "I ponti di Königsberg", ["Euler, 1736: attraversare sette ponti una volta sola non si può. Nasce la topologia.", "Conta come sono collegate le cose, non quanto distano.", "Per un topologo il tuo kart e una tazzina sono quasi parenti."]],
        [10.9, "La bottiglia di Klein", ["Non ha un dentro né un fuori. Per versarci il latte servono quattro dimensioni.", "Due nastri di Möbius cuciti lungo il bordo: ecco la bottiglia.", "Felix Klein la descrisse nel 1882. Non risulta che l'abbia mai lavata."]],
        [15, "Poincaré", ["Ogni spazio senza buchi è una sfera? Per un secolo nessuno seppe dimostrarlo.", "Grigorij Perelman ci riuscì, pubblicò tutto in rete e rifiutò un milione di dollari.", "Escher ci mise le formiche. Noi le mucche."]]] },
    { id: "kelvin", fo: ["273 K", "77 K", "4,2 K", "η = 0", "10⁻⁷ K"], n: "Zero assoluto", chest: "kelvin", d: "Una discesa lungo il termometro, fino a un soffio da 273 gradi sotto zero. L'attrito va in ferie.", edge: "wall", w: 66, sh: 30, ice: true, gz: 10,
      p: [[230, 1330], [230, 940], [340, 520], [680, 260], [1040, 380], [1380, 260], [1760, 390], [1810, 790], [1520, 1040], [1090, 1070], [680, 1050], [460, 1240], [680, 1430], [1100, 1440], [1670, 1470], [1835, 1645], [1670, 1825], [1080, 1850], [520, 1830], [250, 1680]],
      h: [[0, 240], [1.5, 240], [3, 170], [4, 180], [5.6, 100], [7, 110], [8, 30], [10.4, 30], [12.3, 0], [13.9, 260], [16, 240]], lo: [[9.2, 23, 86]], cn: [[12.5, 13.85, 120]], on: [[16.6, 18.4, 32, 3]], b: [[2.2, 0], [6.4, .4], [8.2, 0], [12.2, 0]], q: [1.6, 5.2, 11, 15.2], c: [[.6, .4], [4, -.4], [7.2, .3], [17.5, 0]], so: [[1.1, 0, 11, "cristallo"], [18.8, 0, 11, "cristallo"]], j: [], mv: [["dewar", .25, 0, 0, 3]],
      th: { g: ["#cfe6f6", "#dbeefa"], r: ["#8fc6ea", "#9bcff0"], k: ["#2f6fd6", "#ffffff"], s: ["#eef8ff", "#e2f2fc"], l: "#ffffff", sky: ["#1a3a6e", "#5a9ad0", "#d6f2ff"], far: "ghiaccio" }, sc: ["cristallo", "dewar", "cristallo", "antenna"],
      tp: [[.3, "273 K · il ghiaccio", ["Qui l'acqua gela. Da qui in poi si scende e basta.", "William Thomson, poi Lord Kelvin, propose la scala assoluta nel 1848. Aveva ventiquattro anni.", "Il freddo non esiste: esiste solo calore che manca."]],
        [2.5, "77 K · l'azoto", ["Bolle a 196 gradi sotto zero e fa la nebbia nei film.", "L'aria si liquefa, si filtra il ghiaccio secco e si vende al litro. Costa meno del latte.", "Un fiore immerso qui si rompe come vetro."]],
        [7.8, "4,2 K · l'elio", ["Leida, 1908: Heike Kamerlingh Onnes liquefa l'elio. L'ultimo gas si arrende.", "Tre anni dopo, il mercurio perde ogni resistenza: è nata la superconduttività.", "L'elio era stato visto prima nel Sole che sulla Terra."]],
        [11.6, "2,17 K · il superfluido", ["Viscosità nulla: l'elio si arrampica sulle pareti ed esce dal bicchiere. Anche tu.", "Kapitza, Allen e Misener, 1937. Una fontana che non si ferma mai.", "Nel superfluido i vortici sono quantizzati: o uno intero, o niente."]],
        [16, "Un milionesimo di grado", ["1995: Cornell e Wieman fanno il primo condensato di Bose-Einstein in un gas.", "Migliaia di atomi si comportano come uno solo.", "Terzo principio: allo zero assoluto non si arriva mai. Il traguardo però è lì."]]] },
    { id: "bang", fo: ["10⁻³⁶ s", "u u d", "3 minuti", "z = 1100", "H → He"], n: "Un istante dopo il Big Bang", chest: "bang", d: "La storia dell'universo in un giro: inflazione, plasma, primi nuclei, prima luce.", edge: "void", w: 70, sh: 18, well: [1230, 600, -.6],
      p: [[230, 1330], [230, 980], [330, 600], [690, 310], [1160, 230], [1600, 300], [1820, 620], [1600, 900], [1150, 930], [700, 940], [480, 1180], [700, 1410], [1130, 1430], [1670, 1460], [1835, 1640], [1670, 1825], [1080, 1850], [520, 1830], [250, 1670]],
      h: [[0, 0], [1, 0], [3, 200], [5, 200], [6.6, 60], [7.6, 100], [9.6, 100], [11, 170], [13, 120], [15, 20], [17, 90]], cn: [[1.1, 3, 170]], lo: [[8.3, 23, 90]], ro: [[15.2, 17.1, 1]], wd: [[15, 17.2, 54, 0]], on: [[4, 5.7, 34, 3], [11.4, 12.5, 30, 2]], gp: [[12.75, 8]], b: [[.7, 0], [3.5, .4], [7.5, 0], [10.4, -.4], [12.45, 0], [14.7, .3]], q: [3.9, 6.6, 10.8, 14.3], c: [[.3, .4], [5.3, 0], [10, -.3], [17.4, .4]], so: [], j: [], mv: [["quark", .3, 0, 0, 3], ["quark", .6, 0, 0, 3]],
      th: { g: ["#2a0a1c", "#2a0a1c"], r: ["#7a1f3a", "#8a2844"], k: ["#ffe98a", "#ff6a2f"], s: ["#ff9a3c", "#ffb347"], l: "#ffe98a", sky: ["#3a0820", "#d03a2f", "#ffd35c"], far: "plasma", stars: true }, sc: ["quark", "fiamma", "quark", "stella"],
      tp: [[.3, "Inflazione", ["In una frazione minuscola di secondo lo spazio si gonfia a dismisura. Reggiti.", "Alan Guth, dicembre 1979, sul quaderno: «Realizzazione spettacolare».", "«Big Bang» lo disse Fred Hoyle alla radio, nel 1949. Alla teoria non credeva."]],
        [3.4, "Zuppa di quark", ["Un milionesimo di secondo: fa troppo caldo perché esistano i protoni.", "Al CERN la rifanno scontrando nuclei di piombo. Porzioni piccolissime.", "Per ogni miliardo di antiparticelle c'era una particella in più. Tutto ciò che vedi è quell'avanzo."]],
        [7.2, "I primi tre minuti", ["Nascono i primi nuclei: tre quarti idrogeno, un quarto elio, il resto briciole.", "Steven Weinberg ci scrisse un libro: «I primi tre minuti».", "Il carbonio no: per quello servono le stelle, e pazienza."]],
        [10.9, "La prima luce", ["380.000 anni: gli elettroni si legano ai nuclei e la luce, finalmente, può passare.", "1965: Penzias e Wilson sentono un fruscio nell'antenna e danno la colpa ai piccioni.", "Quella luce è ancora qui, a 2,7 gradi sopra lo zero assoluto."]],
        [15, "Le prime stelle", ["Dopo milioni di anni di buio si accendono le prime stelle, enormi e di breve vita.", "Il calcio del latte è nato dentro una stella. Anche quello delle tue ossa.", "Carl Sagan: «Siamo fatti di materia stellare»."]]] }
  ];
  const TB = Object.fromEntries(TR.map(t => [t.id, t])), W = 2048;

  // Ogni pista vive due volte. La gara si corre sulla curva chiusa e piatta (x, y): è quella che usano fisica, bot e online.
  // Il disegno la solleva nello spazio: P è il punto nel mondo, T R U sono avanti, destra e alto della strada in quel punto.
  // Così un giro della morte per chi guida resta un rettilineo, e k dice quanta strada vera c'è in ogni passo sulla mappa.
  const sm = u => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function path(T) {
    if (T.S) return T.S; const P = T.p, n = P.length, raw = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let k = 0; k < 60; k++) { const t = k / 60; raw.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t)]); } }
    let L = 0; const D = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; L += hypot(b[0] - a[0], b[1] - a[1]); D.push(L); }
    const N = round(L / 8), S = []; for (let i = 0, j = 0; i < N; i++) { const s = L * i / N; while (D[j + 1] < s) j++; const f = (s - D[j]) / (D[j + 1] - D[j] || 1), a = raw[j % raw.length], b = raw[(j + 1) % raw.length]; S.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f }); }
    S.forEach((s, i) => { const a = S[(i + N - 1) % N], b = S[(i + 1) % N]; s.a = atan2(b.y - a.y, b.x - a.x); s.tx = cos(s.a); s.ty = sin(s.a); });
    S.forEach((s, i) => { let d = S[(i + 5) % N].a - S[(i + N - 5) % N].a; d = atan2(sin(d), cos(d)); s.c = d / 80; s.i = i; s.w = T.w; s.sh = T.sh; s.wl = T.edge === "wall"; s.z = 0; s.ro = 0; s.dx = s.dy = s.dz = 0; });
    // i punti [numero del punto] diventano frazioni della pista
    const pf = q => { const r = q * 60, i = floor(r); return (D[i] + (D[i + 1] - D[i]) * (r - i)) / L; }; for (const k of ["j", "q"]) T[k] = (T[k] || []).map(pf); for (const k of ["b", "c", "so", "h", "lo", "gp", "tp"]) T[k] = (T[k] || []).map(e => [pf(e[0]), ...e.slice(1)]); for (const k of ["wd", "on", "ro", "cn", "tu"]) T[k] = (T[k] || []).map(e => [pf(e[0]), pf(e[1]), ...e.slice(2)]);
    T.S = S; T.L = L; const idx = f => ((round(f * N) % N) + N) % N, span = (a, b, fn) => { const i0 = round(a * N), n = round(b * N) - i0; for (let k = 0; k <= n; k++) fn(S[((i0 + k) % N + N) % N], n ? k / n : 0, k); };
    // larghezza: passa dolcemente da un valore all'altro
    for (const [a, b, w, sh] of T.wd || []) span(a, b, (s, u) => { const q = sm(min(u, 1 - u) * 5); s.w += (w - s.w) * q; s.sh += (sh - s.sh) * q; });
    // quote: curve morbide fra i punti [posizione, altezza]
    const H = T.h && T.h.length ? T.h : [[0, 0]], hz = f => { const m = H.length; let j = m - 1; for (let i = 0; i < m; i++) if (H[i][0] <= f) j = i; if (f < H[0][0]) j = m - 1; const a = H[j], b = H[(j + 1) % m]; let d = b[0] - a[0], u = f - a[0]; if (d <= 0) d += 1; if (u < 0) u += 1; return a[1] + (b[1] - a[1]) * sm(u / d); };
    S.forEach((s, i) => { s.z = hz(i / N); }); for (const [a, b, A, m] of T.on || []) span(a, b, (s, u) => { s.z += A * .5 * (1 - cos(u * TAU * m)); });   // onde: m creste alte A
    for (let r = 0; r < 3; r++) { const z = S.map((s, i) => (S[(i + N - 1) % N].z + 2 * s.z + S[(i + 1) % N].z) / 4); S.forEach((s, i) => { s.z = z[i]; }); }
    // piega nelle curve, avvitamenti
    { let b = S.map(s => cl(s.c * (T.bk == null ? 22 : T.bk), -.5, .5)); for (let r = 0; r < 8; r++) b = b.map((v, i) => (b[(i + N - 1) % N] + 2 * v + b[(i + 1) % N]) / 4); S.forEach((s, i) => { s.ro = b[i]; }); }
    for (const [a, b, m] of T.ro || []) span(a, b, (s, u) => { s.ro += TAU * m * sm(u); s.wl = true; s.sh = 0; s.rl = 1; });
    // giro della morte: [centro, metà lunghezza in passi, raggio]. Si entra da un lato e si esce dall'altro, così la strada non si taglia da sola
    for (const [f, h, R] of T.lo || []) {
      const c = idx(f), sc = S[c], ln = h * 16, C = TAU * R, side = 1; for (let k = -h; k <= h; k++) { const s = S[(c + k + N) % N], u = (k + h) / (2 * h), q = sm(min(u, 1 - u) * 6); s.w += (46 - s.w) * q; s.sh *= 1 - q; s.wl = true; s.lp = 1; }
      const off = 53; for (let k = -h; k <= h; k++) {
        const s = S[(c + k + N) % N], u = (k + h) / (2 * h), A = ln * u + C * (u - sin(TAU * u) / TAU); let X, Z = 0, D; if (A < ln / 2) { X = A - ln / 2; D = -off * sm(A / (ln / 2)); } else if (A < ln / 2 + C) { const t = (A - ln / 2) / R; X = R * sin(t); Z = R * (1 - cos(t)); D = off * (2 * t / TAU - 1); } else { X = A - ln / 2 - C; D = off * (1 - sm(X / (ln / 2))); }
        const e = X - k * 8; s.dx = sc.tx * e - sc.ty * D * side; s.dy = sc.ty * e + sc.tx * D * side; s.dz = Z; s.ro = 0;
      }
    }
    // cannone: [inizio, fine, altezza]. Fra i due punti non c'è strada, si vola
    for (const [a, b, h] of T.cn || []) span(a, b, (s, u) => { s.cn = 1; s.dz += h * sin(PI * u) ** 2; s.w = 46; s.sh = 0; s.wl = true; s.ro = 0; });
    for (const [a, m] of T.gp || []) { const i0 = idx(a); for (let k = 4; k <= m + 3; k++) S[(i0 + k) % N].gp = 1; }
    S.forEach(s => { s.P = [s.x + s.dx, s.y + s.dy, s.z + s.dz + (T.gz || 0) + (s.wl && !s.rl ? abs(sin(s.ro)) * (s.w + s.sh) : 0)]; });   // in curva la strada si alza, così il bordo interno non finisce sotto terra
    S.forEach((s, i) => {
      const a = S[(i + N - 1) % N].P, b = S[(i + 1) % N].P, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]); s.k = l / 16; s.V = [d[0] / 16, d[1] / 16, d[2] / 16]; s.T = [d[0] / l, d[1] / l, d[2] / l];
      let R = [-s.ty, s.tx, 0]; const q = dot(R, s.T); R = unit([R[0] - s.T[0] * q, R[1] - s.T[1] * q, R[2] - s.T[2] * q]); let U = cross(s.T, R); if (s.ro) { const c = cos(s.ro), n = sin(s.ro); [R, U] = [[0, 1, 2].map(j => R[j] * c - U[j] * n), [0, 1, 2].map(j => U[j] * c + R[j] * n)]; } s.R = R; s.U = U;
      s.m = s.lp || s.cn ? 0 : (S[(i + 1) % N].z - S[(i + N - 1) % N].z) / 16;
    });
    // curvatura in verticale: sui dossi presi forte si stacca da terra
    S.forEach((s, i) => { const a = S[(i + N - 2) % N], b = S[(i + 2) % N]; s.kz = s.lp || s.cn || s.rl || a.lp || b.lp || a.cn || b.cn ? 0 : (b.m - a.m) / 32; });
    T.E = S.reduce((e, s) => e + (s.cn ? 8 * s.k / 2.4 : 8 * s.k), 0);
    S.forEach((s, i) => { s.o = s.w + s.sh; s.br = !!(s.lp || s.rl || s.cn || s.gp); if (!s.br && s.wl) for (let j = 0; j < N; j += 2) { const q = S[j], dd = abs((j - i + N + N / 2) % N - N / 2); if (dd > 26 && !q.cn && hypot(q.P[0] - s.P[0], q.P[1] - s.P[1]) < s.o + q.w + q.sh + 30 && q.P[2] < s.P[2] - 20) { s.br = true; break; } } });
    return S;
  }
  const at = (T, s, l = 0) => { const S = path(T), N = S.length, i = ((floor(s * N) % N) + N) % N, q = S[i]; return { x: q.x - q.ty * l * q.w, y: q.y + q.tx * l * q.w, a: q.a, i, tx: q.tx, ty: q.ty }; };
  // dalla mappa al mondo: x, y piatti e altezza h sopra la strada, cercando vicino al passo ix
  const LO = { i: 0, j: 0, f: 0, P: [0, 0, 0], U: [0, 0, 1] };
  function lift(T, x, y, h, ix, w = 7) {
    const S = T.S, N = S.length; let b = ix, bd = 1e12; for (let k = -w; k <= w; k++) { const j = (ix + k + N) % N, s = S[j], d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < bd) { bd = d; b = j; } }
    let i = b, s = S[i], u = (x - s.x) * s.tx + (y - s.y) * s.ty; if (u < 0) { i = (b + N - 1) % N; s = S[i]; u = (x - s.x) * s.tx + (y - s.y) * s.ty; } const j = (i + 1) % N, q = S[j], v = (x - q.x) * q.tx + (y - q.y) * q.ty, f = u - v > .01 ? cl(u / (u - v), 0, 1) : 0, l0 = (y - s.y) * s.tx - (x - s.x) * s.ty, l1 = (y - q.y) * q.tx - (x - q.x) * q.ty, g = 1 - f, O = LO; O.i = i; O.j = j; O.f = f;
    for (let k = 0; k < 3; k++) { O.P[k] = (s.P[k] + s.V[k] * u + s.R[k] * l0 + s.U[k] * h) * g + (q.P[k] + q.V[k] * v + q.R[k] * l1 + q.U[k] * h) * f; O.U[k] = s.U[k] * g + q.U[k] * f; } return O;
  }

  const tile = (w, h, fn) => { const c = PX.mk(w, h), x = c.getContext("2d"); fn(x); return c; };
  const u32 = h => { const q = rgb(h); return (0xff000000 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; };
  // texture a tre risoluzioni: le parti lontane usano quella piccola e sfarfallano meno
  function texOf(c, lv = 3) {
    const L = [{ d: new Uint32Array(c.getContext("2d").getImageData(0, 0, c.width, c.height).data.buffer), w: c.width, h: c.height, s: 1 }];
    while (L.length < lv) { const p = L[L.length - 1], w = p.w >> 1, h = p.h >> 1, d = new Uint32Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const o = y * 2 * p.w + x * 2, a = p.d[o], b = p.d[o + 1], e = p.d[o + p.w], f = p.d[o + p.w + 1]; d[i] = (((a & 0xfcfcfc) >>> 2) + ((b & 0xfcfcfc) >>> 2) + ((e & 0xfcfcfc) >>> 2) + ((f & 0xfcfcfc) >>> 2)) | 0xff000000; } L.push({ d, w, h, s: p.s / 2 }); }
    return L;
  }
  // la strada srotolata: in orizzontale la lunghezza (un pixel per unità), in verticale la larghezza da bordo a bordo
  const RH = 128;
  function paint(T) {
    const h = T.th, S = path(T), N = S.length, TWd = N * 8, c = PX.mk(TWd, RH), x = c.getContext("2d", { willReadFrequently: true }), C8 = ["#8d55e8", "#a57bff", "#5ab4ff", "#5fe3c0", "#ffe66b", "#ffb347", "#ef7d3a", "#ff5f8f"]; x.imageSmoothingEnabled = false;
    const Y = (s, l) => RH / 2 + l / s.o * RH / 2;
    S.forEach((s, i) => { const X = i * 8, r = (a, b, col) => { x.fillStyle = col; const p = round(Y(s, a)), q = round(Y(s, b)); x.fillRect(X, p, 8, max(1, q - p)); }, z = i >> 1 & 1;
      r(-s.o, s.o, h.s[z]); for (let k = -4; k < 4; k++) if ((k + (i >> 1)) & 1) r(k * s.o / 4, (k + 1) * s.o / 4, h.s[0]);
      const kb = h.k[(i / 3 | 0) & 1]; r(-s.w - 5, s.w + 5, INK); r(-s.w - 4, s.w + 4, kb); r(-s.w + 2, s.w - 2, h.rainbow ? C8[floor(i / 5) % 8] : h.r[z]); if (!h.rainbow) for (let k = -3; k < 3; k++) if ((k + (i >> 1)) & 1) r(k * (s.w - 2) / 3, (k + 1) * (s.w - 2) / 3, h.r[0]);
      if (i % 8 < 4) r(-2, 2, h.l); if (s.lp || s.rl) { x.fillStyle = h.k[i >> 1 & 1]; const p = Y(s, -s.w + 3), q = Y(s, s.w - 3); if (!(i & 1)) x.fillRect(X, p, s.lp ? 2 : 3, q - p); } });
    // onde e dossi: le creste sono più chiare, si vedono da lontano
    if (!h.rainbow) for (const [a, b, , m] of T.on) { const i0 = round(a * N), n = round(b * N) - i0; for (let k = 0; k < n; k++) { const q = (1 - cos(k / n * TAU * m)) / 2, s = S[(i0 + k) % N]; if (q < .7) continue; x.fillStyle = `rgba(255,255,255,${(q - .7) * .9})`; x.fillRect(((i0 + k) % N) * 8, Y(s, -s.w + 2), 8, Y(s, s.w - 2) - Y(s, -s.w + 2)); } }
    const put = (f, l, fn) => { const q = at(T, f), s = S[q.i]; x.save(); x.translate(q.i * 8 + 4, Y(s, l * s.w)); x.scale(1, RH / 2 / s.o); fn(s); x.restore(); };
    put(0, 0, s => { for (let i = 0; i < 4; i++) for (let j = 0, m = floor((s.w * 2 - 6) / 8); j < m; j++) { x.fillStyle = (i + j) % 2 ? "#fff" : "#140c1e"; x.fillRect(i * 8, -s.w + 3 + j * 8, 8, 8); } });
    for (const [f, l] of T.b) put(f, l, () => { x.fillStyle = INK; x.fillRect(-30, -19, 60, 38); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? "#ffd35c" : "#ff8a3c"; x.beginPath(); const X = -26 + i * 14; x.moveTo(X, -16); x.lineTo(X + 12, 0); x.lineTo(X, 16); x.lineTo(X + 6, 16); x.lineTo(min(27, X + 18), 0); x.lineTo(X + 6, -16); x.fill(); } });
    for (const f of [...T.j, ...T.gp.map(g => g[0])]) put(f, 0, s => { for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? "#5fe3ff" : "#ffffff"; x.fillRect(-24 + i * 8, -s.w + 4, 8, s.w * 2 - 8); } x.fillStyle = INK; x.fillRect(24, -s.w + 2, 4, s.w * 2 - 4); });
    // la formula della tappa scritta sull'asfalto, allungata come le scritte stradali
    T.tp.forEach(([f], i) => { const t = T.fo[i]; if (!t) return; put(f + 26 / N, 0, s => { if (s.cn || s.lp || s.gp) return; x.rotate(PI / 2); x.font = '500 44px "Latin Modern",Georgia,serif'; const w = x.measureText(t).width; x.scale(min(1.2, (s.w * 1.7) / w), 2.3); x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 3; x.globalAlpha = .82; x.fillStyle = rgb(h.r[0])[1] > 190 ? "#4a2f8a" : "#ffffff"; x.fillText(t, 0, 0); }); });
    const M = { road: texOf(c), TWd };
    // terreno: mattonelle, stelle o lavagna con le formule
    const gn = h.chalk ? 512 : 128, gt = tile(gn, gn, g => { g.fillStyle = h.g[0]; g.fillRect(0, 0, gn, gn); g.fillStyle = h.g[1]; for (let a = 0; a < gn; a += 64) for (let b = 0; b < gn; b += 64) { g.fillRect(a, b, 32, 32); g.fillRect(a + 32, b + 32, 32, 32); } const q = rng(9); g.globalAlpha = .5; for (let i = 0; i < gn * 1.4; i++) { g.fillStyle = i % 2 ? h.g[0] : h.g[1]; g.fillRect((q() * gn / 2 | 0) * 2, (q() * gn / 2 | 0) * 2, 2, 2); } if (h.chalk) { g.globalAlpha = .5; g.fillStyle = "#fff"; g.font = 'italic 46px "Latin Modern",Georgia,serif'; ["iħ ∂ψ/∂t = Ĥψ", "e^{iπ} + 1 = 0", "∑ 1/n² = π²/6", "∫ e⁻ˣ² dx = √π", "∇ · E = ρ/ε₀"].forEach((s, i) => g.fillText(s, 20 + i % 2 * 110, 70 + i * 96)); } });
    M.gt = texOf(gt); M.gn = gn;
    // portali: uno per tappa, più quello del traguardo
    const sign = (t, big) => { const w = max(96, PX.width(t) + 16), k = tile(w, 20, g => { g.fillStyle = INK; g.fillRect(0, 0, w, 20); g.fillStyle = big ? "#ffffff" : h.k[0]; g.fillRect(1, 1, w - 2, 18); g.fillStyle = "#1d1236"; g.fillRect(3, 3, w - 6, 14); if (big) for (let i = 0; i < w; i += 4) for (const y of [1, 17]) { g.fillStyle = (i >> 2) & 1 ? "#fff" : INK; g.fillRect(i, y, 4, 2); } PX.text(g, t, w / 2, 6, { a: "c", c: big ? "#ffd35c" : "#ffffff" }); }); return texOf(k, 1); };
    M.gates = [{ i: 1, t: sign("MUMÙ KART", 1) }, ...T.tp.map(([f, t]) => ({ i: at(T, f).i, t: sign(t) }))].filter(g => !S[g.i].cn && !S[g.i].lp);
    if (T.well) {
      const D = 256, hot = T.well[2] < 0; M.disk = hot ? null : texOf(tile(D, D, g => { const R = rng(3); for (let r = 126; r > 40; r -= 2) { g.strokeStyle = ["#ffe2a6", "#ff9a3c", "#c9541c", "#7a2a14", "#3a1420"][min(4, floor((r - 40) / 18))]; g.lineWidth = 2; const a = R() * 6; g.beginPath(); g.arc(128, 128, r, a, a + 4.9); g.stroke(); } PX.hard(g, D, D, { da: 1 }); }), 1);
      M.ball = texOf(tile(96, 96, g => { const C = hot ? ["#ff6a2f", "#ffb347", "#ffe98a", "#ffffff"] : ["#ff9a3c", "#ffe2a6", "#000000", "#000000"], r = hot ? [46, 38, 28, 16] : [46, 43, 40, 20]; r.forEach((q, i) => { g.fillStyle = C[i]; for (let y = -q; y < q; y++) { const w = round(sqrt(q * q - (y + .5) ** 2)); g.fillRect(48 - w, 48 + y, w * 2, 1); } }); }), 1);
    }
    const mm = PX.mk(64, 64), g = mm.getContext("2d"), trace = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = "round"; for (let i = 0; i < N; i += 2) { const s = S[i], q = S[(i + 3) % N]; if (s.cn && i % 12 > 5) continue; g.beginPath(); g.moveTo(s.x / 32, s.y / 32); g.lineTo(q.x / 32, q.y / 32); g.stroke(); } }; trace(6, INK); trace(3.4, h.rainbow ? "#d9b8ff" : "#efe6ff"); T.mm = mm;
    M.C = { k0: u32(h.k[0]), k1: u32(h.k[1]), side: u32(h.s[1]), ink: u32(INK), l: u32(h.l), fog: rgb(h.sky[2]), tu: T.tu.map(t => [u32(t[2]), u32(t[3])]) };
    // blocchi di quattro passi: dentro un blocco tutto uguale si può disegnare più in grande quando è lontano
    M.B = []; for (let i = 0; i < N; i += 4) { const n = min(4, N - i); let same = n === 4; for (let k = 1; k <= n; k++) { const a = S[i], b = S[(i + k) % N]; if (!!a.cn !== !!b.cn || !!a.gp !== !!b.gp || !!a.lp !== !!b.lp || !!a.rl !== !!b.rl || a.br !== b.br) same = false; } M.B.push({ i, n, same }); }
    return M;
  }

  // ------------------------------------------------------------------ motore 3D a pixel: triangoli con profondità, luce e foschia
  // cam: C posizione, f r u avanti destra e alto, F ingrandimento, cx e hor centro dell'immagine. buf colori, zb uno su distanza
  const mesh = (() => {
    let buf, zb, W = 0, H = 0, cam, cx, hor, F, fog; const I = new Float64Array(20), O = new Float64Array(40), Q = new Float64Array(40), ZN = 5;
    function tri(a, b, c, M, col, k, add) {
      const x0 = Q[a], y0 = Q[a + 1], x1 = Q[b], y1 = Q[b + 1], x2 = Q[c], y2 = Q[c + 1], e1 = y1 - y0, e2 = y2 - y0, d1 = x1 - x0, d2 = x2 - x0, det = d1 * e2 - d2 * e1; if (abs(det) < .02) return;
      let ya = min(y0, y1, y2), yb = max(y0, y1, y2); if (yb < 0 || ya > H) return; const q0 = Q[a + 2], q1 = Q[b + 2] - q0, q2 = Q[c + 2] - q0, ix = (q1 * e2 - q2 * e1) / det, iy = (q2 * d1 - q1 * d2) / det; let u0 = 0, ux = 0, uy = 0, v0 = 0, vx = 0, vy = 0;
      if (M) { u0 = Q[a + 3]; v0 = Q[a + 4]; const p = Q[b + 3] - u0, q = Q[c + 3] - u0, r = Q[b + 4] - v0, s = Q[c + 4] - v0; ux = (p * e2 - q * e1) / det; uy = (q * d1 - p * d2) / det; vx = (r * e2 - s * e1) / det; vy = (s * d1 - r * d2) / det; }
      const Y0 = max(0, Math.ceil(ya - .5)), Y1 = min(H - 1, Math.ceil(yb - .5) - 1), D = M && M.d, tw = M ? M.w : 0, th = M ? M.h : 0, flat = M ? 0 : lit(col, k, add);
      for (let y = Y0; y <= Y1; y++) {
        const yc = y + .5; let l = 1e9, r = -1e9, t; if ((y0 <= yc) !== (y1 <= yc)) { t = x0 + (yc - y0) * d1 / e1; if (t < l) l = t; if (t > r) r = t; } if ((y0 <= yc) !== (y2 <= yc)) { t = x0 + (yc - y0) * d2 / e2; if (t < l) l = t; if (t > r) r = t; } if ((y1 <= yc) !== (y2 <= yc)) { t = x1 + (yc - y1) * (x2 - x1) / (y2 - y1); if (t < l) l = t; if (t > r) r = t; }
        const xa = max(0, Math.ceil(l - .5)), xb = min(W - 1, Math.ceil(r - .5) - 1); if (xa > xb) continue; const fx = xa + .5 - x0, fy = yc - y0; let z = q0 + fx * ix + fy * iy, p = y * W + xa; const pe = y * W + xb;
        if (!D) { for (; p <= pe; p++) { if (z > zb[p]) { zb[p] = z; buf[p] = flat; } z += ix; } continue; }
        let u = u0 + fx * ux + fy * uy, v = v0 + fx * vx + fy * vy;
        for (; p <= pe; p++) { if (z > zb[p]) { const w = 1 / z; let U = u * w | 0, V = v * w | 0; if (U < 0) U = 0; else if (U >= tw) U = tw - 1; if (V < 0) V = 0; else if (V >= th) V = th - 1; const c = D[V * tw + U]; if (c) { zb[p] = z; buf[p] = (0xff000000 | (Math.imul(c & 0xff00ff, k) >>> 8 & 0xff00ff) + (Math.imul(c >>> 8 & 0xff, k) & 0xff00) + add) >>> 0; } } z += ix; u += ux; v += vx; }
      }
    }
    const lit = (c, k, add) => (0xff000000 | (Math.imul(c & 0xff00ff, k) >>> 8 & 0xff00ff) + (Math.imul(c >>> 8 & 0xff, k) & 0xff00) + add) >>> 0;
    // un vertice nel riferimento della telecamera
    function pt(n, P, u, v) { const a = P[0] - cam.C[0], b = P[1] - cam.C[1], c = P[2] - cam.C[2], o = n * 5, f = cam.f, r = cam.r, w = cam.u; I[o] = a * r[0] + b * r[1] + c * r[2]; I[o + 1] = a * w[0] + b * w[1] + c * w[2]; I[o + 2] = a * f[0] + b * f[1] + c * f[2]; I[o + 3] = u; I[o + 4] = v; }
    function face(M, col, sh) {
      let m = 0, zmin = 1e9, out = 15; for (let i = 0; i < 4; i++) { const z = I[i * 5 + 2]; if (z < zmin) zmin = z; } if (max(I[2], I[7], I[12], I[17]) < ZN) return;
      if (zmin >= ZN) { O.set(I); m = 4; } else for (let i = 0; i < 4; i++) { const a = i * 5, b = ((i + 1) & 3) * 5, za = I[a + 2], zc = I[b + 2]; if (za >= ZN) { for (let k = 0; k < 5; k++) O[m * 5 + k] = I[a + k]; m++; } if ((za >= ZN) !== (zc >= ZN)) { const t = (ZN - za) / (zc - za); for (let k = 0; k < 5; k++) O[m * 5 + k] = I[a + k] + (I[b + k] - I[a + k]) * t; m++; } }
      for (let i = 0; i < m; i++) { const o = i * 5, q = 1 / O[o + 2], X = cx + O[o] * F * q, Y = hor - O[o + 1] * F * q; Q[o] = X; Q[o + 1] = Y; Q[o + 2] = q; Q[o + 3] = O[o + 3] * q; Q[o + 4] = O[o + 4] * q; out &= (X < 0 ? 1 : 0) | (X > W ? 2 : 0) | (Y < 0 ? 4 : 0) | (Y > H ? 8 : 0); } if (out) return;
      const d = max(zmin, ZN), fq = d < 650 ? 0 : min(.78, (d - 650) / 2200), k = max(0, min(256, round(256 * sh * (1 - fq)))), add = round(fog[2] * fq) << 16 | round(fog[1] * fq) << 8 | round(fog[0] * fq); for (let i = 1; i < m - 1; i++) tri(0, i * 5, i * 5 + 5, M, col, k, add);
    }
    const V = [0, 1, 2, 3].map(() => [0, 0, 0]), off = (o, s, l, h) => { for (let k = 0; k < 3; k++) o[k] = s.P[k] + s.R[k] * l + s.U[k] * h; return o; };
    const quad = (a, b, c, d, M, col, sh, u0 = 0, v0 = 0, u1 = 0, v1 = 0) => { pt(0, a, u0, v0); pt(1, b, u1, v0); pt(2, c, u1, v1); pt(3, d, u0, v1); face(M, col, sh); };
    function ground(T, M) {
      const C = cam.C, f = cam.f, r = cam.r, u = cam.u, z0 = C[2]; if (z0 <= 1) return; const g0 = M.gt[0], g1 = M.gt[1], g2 = M.gt[2], ms = M.gn - 1, sh = round(Math.log2(M.gn)); let p = 0; const fr = fog[0], fg = fog[1], fb = fog[2];
      for (let y = 0; y < H; y++) { const b = (hor - y - .5) / F; let dz = f[2] + u[2] * b + r[2] * (.5 - cx) / F; const sz = r[2] / F; if (dz > -.0006 && dz + sz * W > -.0006) { p += W; continue; } let dx = f[0] + u[0] * b + r[0] * (.5 - cx) / F, dy = f[1] + u[1] * b + r[1] * (.5 - cx) / F; const sx = r[0] / F, sy = r[1] / F;
        for (let x = 0; x < W; x++, p++) { if (dz < -.0006 && zb[p] === 0) { const t = -z0 / dz, X = C[0] + dx * t, Y = C[1] + dy * t, c = t < 420 ? g0.d[(Y & ms) << sh | X & ms] : t < 1000 ? g1.d[(Y & ms) >> 1 << sh - 1 | (X & ms) >> 1] : g2.d[(Y & ms) >> 2 << sh - 2 | (X & ms) >> 2]; zb[p] = 1 / t; if (t < 650) buf[p] = c; else { const q = min(1, (t - 650) / 2200), k = round(256 * (1 - q)); buf[p] = (0xff000000 | (Math.imul(c & 0xff00ff, k) >>> 8 & 0xff00ff) + (Math.imul(c >>> 8 & 0xff, k) & 0xff00) + ((fb * q | 0) << 16 | (fg * q | 0) << 8 | fr * q | 0)) >>> 0; } } dx += sx; dy += sy; dz += sz; } }
    }
    const tp = [0, 0, 0], tq = [0, 0, 0], TUB = 7;
    // un anello di galleria o di canna fra due passi: a0..a1 in radianti, 0 a destra e π a sinistra
    function tube(s, q, r0, r1, a0, a1, n, hc, col, sh) { for (let j = 0; j < n; j++) { const a = a0 + (a1 - a0) * j / n, b = a0 + (a1 - a0) * (j + 1) / n; off(V[0], s, cos(a) * r0, hc + sin(a) * r0); off(V[1], q, cos(a) * r1, hc + sin(a) * r1); off(V[2], q, cos(b) * r1, hc + sin(b) * r1); off(V[3], s, cos(b) * r0, hc + sin(b) * r0); quad(V[0], V[1], V[2], V[3], null, col, sh * (.62 + .38 * sin((a + b) / 2))); } }
    function draw(T, M, cm, bf, z, w, h, t) {
      buf = bf; zb = z; W = w; H = h; cam = cm; cx = cm.cx; hor = cm.hor; F = cm.F; fog = M.C.fog; buf.fill(0); zb.fill(0); const S = T.S, N = S.length, C = cm.C, K = M.C, land = T.edge === "wall";       const lim = W / 2 / F;
      for (const B of M.B) {
        const c = S[B.i], dx = c.P[0] - C[0], dy = c.P[1] - C[1], dz = c.P[2] - C[2], zc = dx * cm.f[0] + dy * cm.f[1] + dz * cm.f[2]; if (zc < -190 || zc > 2700) continue; const xc = abs(dx * cm.r[0] + dy * cm.r[1] + dz * cm.r[2]); if (xc > max(0, zc) * lim * 1.15 + 260) continue; const d = hypot(dx, dy, dz), st = B.same ? d < 420 ? 1 : d < 1000 ? 2 : 4 : 1, R = M.road[d < 380 ? 0 : d < 900 ? 1 : 2];
        for (let k = 0; k < B.n; k += st) {
          const i = B.i + k, s = S[i], q = S[(i + st) % N]; if (s.cn) { if (!(i % 3)) for (const l of [-34, 34]) { off(V[0], s, l - 2, 0); off(V[1], q, l - 2, 0); off(V[2], q, l + 2, 0); off(V[3], s, l + 2, 0); quad(V[0], V[1], V[2], V[3], null, K.l, 1); } continue; } if (s.gp) continue;
          const a = off(V[0], s, -s.o, 0), b = off(V[1], q, -q.o, 0), e = off(V[2], q, q.o, 0), g = off(V[3], s, s.o, 0), top = (C[0] - s.P[0]) * s.U[0] + (C[1] - s.P[1]) * s.U[1] + (C[2] - s.P[2]) * s.U[2] > 0, sh = top ? .86 + .16 * s.U[2] - .1 * s.T[2] : .42; quad(a, b, e, g, R, K.side, sh, i * 8 * R.s, 0, (i + st) * 8 * R.s, R.h);
          const A = [a, b, e, g].map(p => p.slice());
          for (const m of [-1, 1]) {
            const p0 = m < 0 ? A[0] : A[3], p1 = m < 0 ? A[1] : A[2];
            if (land && !s.br) { const l0 = p0[2] * .35, l1 = p1[2] * .35; for (let j = 0; j < 2; j++) { tp[j] = p0[j] + s.R[j] * m * l0; tq[j] = p1[j] + q.R[j] * m * l1; } tp[2] = tq[2] = 0; quad(p0, p1, tq, tp, M.gt[d < 420 ? 0 : 1], 0, m < 0 ? .66 : .8, 0, 0, st * 8 * (d < 420 ? 1 : .5), min(M.gn - 1, p0[2] * 1.06) * (d < 420 ? 1 : .5)); }
            else { for (let j = 0; j < 3; j++) { tp[j] = p0[j] - s.U[j] * 7; tq[j] = p1[j] - q.U[j] * 7; } quad(p0, p1, tq, tp, null, K.side, .55); }
            if (s.wl) { const hh = s.lp || s.rl ? 5 : 9; for (let j = 0; j < 3; j++) { tp[j] = p0[j] + s.U[j] * hh; tq[j] = p1[j] + q.U[j] * hh; } quad(p0, p1, tq, tp, null, (i >> 2) & 1 ? K.k0 : K.k1, m < 0 ? .8 : .95); }
          }
          // piloni dei ponti
          if (land && s.br && !s.lp && !s.rl && i % 16 === 0 && s.P[2] > 26) { tp[0] = s.P[0]; tp[1] = s.P[1]; tp[2] = 0; for (const D of [s.R, s.T]) { const f = (o, w, z) => { o[0] = s.P[0] + D[0] * w; o[1] = s.P[1] + D[1] * w; o[2] = z; return o; }; quad(f(V[0], -7, s.P[2] - 7), f(V[1], 7, s.P[2] - 7), f(V[2], 7, 0), f(V[3], -7, 0), null, K.side, D === s.R ? .7 : .5); } }
        }
      }
      // gallerie
      T.tu.forEach(([a, b], j) => { const i0 = round(a * N), i1 = round(b * N); for (let i = i0; i < i1; i += 2) { const s = S[i % N], q = S[(i + 2) % N], d = hypot(s.P[0] - C[0], s.P[1] - C[1]); if (d > 1700) continue; const r = s.o + 6; tube(s, q, r, q.o + 6, 0, PI, d < 700 ? 8 : 5, 6, (i >> 1) % 5 === 0 ? K.k1 : K.tu[j][(i >> 2) & 1], (i >> 1) % 5 === 0 ? 1 : .9); } });
      // canne dei cannoni, e i cerchi da attraversare in volo
      for (const [a, b] of T.cn) { const i0 = round(a * N), i1 = round(b * N); for (let i = i0 - 7; i < i0 + 5; i++) { const s = S[(i + N) % N], q = S[(i + 1 + N) % N], k = i - i0 + 7, r = k < 2 ? 78 : 66; tube(s, q, r, r, -.5, PI + .5, 9, 14, k < 2 || k > 9 ? K.k0 : k % 3 ? K.side : K.ink, 1); } for (let i = i0 + 14; i < i1 - 4; i += 15) { const s = S[i % N], q = S[(i + 1) % N]; tube(s, q, 62, 62, 0, TAU, 12, 12, i % 2 ? K.k0 : K.k1, 1.1); } }
      // portali
      for (const g of M.gates) { const s = S[g.i], r = s.o + 3, d = hypot(s.P[0] - C[0], s.P[1] - C[1]); if (d > 1500) continue; const back = (C[0] - s.P[0]) * s.T[0] + (C[1] - s.P[1]) * s.T[1] + (C[2] - s.P[2]) * s.T[2] > 0; for (const m of [-1, 1]) { off(V[0], s, m * r - 3, 112); off(V[1], s, m * r + 3, 112); off(V[2], s, m * r + 3, -4); off(V[3], s, m * r - 3, -4); quad(V[0], V[1], V[2], V[3], null, K.k0, .8); } off(V[0], s, -r, 118); off(V[1], s, r, 118); off(V[2], s, r, 90); off(V[3], s, -r, 90); const X = g.t[0]; quad(V[0], V[1], V[2], V[3], back ? null : X, K.ink, 1, 0, 0, X.w, X.h); }
      // il buco nero col suo disco, o il lampo iniziale
      if (T.well) { const [x, y] = T.well, z = 60; if (M.disk) { const r = 300, D = M.disk[0]; quad([x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z], D, 0, 1, 0, 0, D.w, D.h); } const r = M.disk ? 96 : 150 + 8 * sin(t * 3), D = M.ball[0], e = (o, a, b) => { for (let k = 0; k < 3; k++) o[k] = [x, y, z][k] + cm.r[k] * a * r + cm.u[k] * b * r; return o; }; quad(e(V[0], -1, 1), e(V[1], 1, 1), e(V[2], 1, -1), e(V[3], -1, -1), D, 0, 1, 0, 0, D.w, D.h); }
    }
    // il terreno per ultimo, solo dove non c'è già qualcosa davanti: costa molto meno
    return { draw: (...a) => { draw(...a); if (a[0].edge === "wall") ground(a[0], a[1]); } };
  })();
  function mini(T, s = 96) { const c = PX.mk(s, s), g = c.getContext("2d"), h = T.th, S = path(T), N = S.length, k = s / W; g.fillStyle = h.g[0]; g.fillRect(0, 0, s, s); if (T.well) { g.fillStyle = T.well[2] > 0 ? "#ff9a3c" : "#ffe98a"; g.beginPath(); g.arc(T.well[0] * k, T.well[1] * k, 10, 0, TAU); g.fill(); if (T.well[2] > 0) { g.fillStyle = "#000"; g.beginPath(); g.arc(T.well[0] * k, T.well[1] * k, 6, 0, TAU); g.fill(); } }
    const Z = s => (s.y - s.P[2] * .22) * k, seg = (w, col, ok) => { g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; for (let i = 0; i < N; i += 3) { const a = S[i], b = S[(i + 3) % N]; if (!ok(a, i)) continue; g.beginPath(); g.moveTo(a.P[0] * k, Z(a)); g.lineTo(b.P[0] * k, Z(b)); g.stroke(); } }; for (const [w, cc] of [[9, INK], [7, h.k[0]], [4.6, h.rainbow ? "#c59bff" : h.r[1]]]) seg(w, cc, a => !a.cn); seg(2.4, "#ffffff", (a, i) => a.cn && i % 6 === 0); const q = S[0]; g.fillStyle = "#fff"; g.fillRect(q.x * k - 4, Z(q) - 1, 8, 2); PX.pal(g, s, s, PX.lut([INK, h.k[0], h.k[1], h.r[0], h.r[1], h.g[0], h.g[1], "#ffffff", "#000000", "#c59bff", "#ff9a3c"]), 0); return c; }

  // scenografie ai lati, dove non passa la strada: a terra, oppure sospese accanto alla pista
  function props(T) {
    const S = path(T), R = rng(T.id.charCodeAt(1) * 331), O = [], land = T.edge === "wall"; for (let i = 6; i < S.length; i += 11) for (const k of [-1, 1]) { if (R() < .3) continue; const s = S[i]; if (s.cn) continue; const d = s.o + 34 + R() * 70 + (land ? s.P[2] * .35 : 0), x = s.P[0] - s.ty * d * k, y = s.P[1] + s.tx * d * k, z = land ? 0 : s.P[2] - 20 + R() * 60; if (S.some((q, j) => j % 2 === 0 && !q.cn && hypot(q.P[0] - x, q.P[1] - y) < q.o + 26 + (land ? q.P[2] * .35 : 0) && (land || abs(q.P[2] - z) < 120))) continue; if (T.well && hypot(T.well[0] - x, T.well[1] - y) < 170) continue; O.push({ x, y, z, k: T.sc[R() * T.sc.length | 0], s: .9 + R() * .9 }); } return O;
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

  window.MX_KART_ART = { CH, BY, TR, TB, W, ANG, path, at, lift, mesh, star, paint, mini, props, skies, kart, obj, peek: (id, l, m, i) => cache.get(id + "|" + (l ? l.id : "") + "|" + (m ? m.id : "") + "|" + i), size: () => cache.size, clear: () => cache.clear(), render, INK, rgb };
})();
