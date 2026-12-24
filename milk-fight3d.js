/* MILKeX Games: Muurtal Kombat in pixel 3D. Un piccolo motore scritto qui, senza librerie e senza scheda grafica: i corpi sono solidi veri
   (ellissoidi, capsule, superfici tornite e scatole) con la profondità di ogni pixel, la luce a sei toni con la retinatura di Bayer e il
   contorno scuro. Un fotogramma si calcola una volta sola e poi si riusa: è così che il gioco resta fluido e consuma poco.
   MX_F3D → { cow, face, prop, shade, clear } */
(() => {
  if (window.MX_F3D) return;
  const PX = window.MX_PX, { sin, cos, sqrt, abs, min, max, floor, ceil, PI, hypot, atan2 } = Math, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(b => (b + .5) / 16 - .5);
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = p => (0xff000000 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0, mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const INK = [26, 20, 36], WHITE = [255, 255, 255];

  // ------------------------------------------------------------------ colori: sei toni dal più scuro al riflesso, più il controluce
  const RAMPS = new Map(); let RIM = [255, 190, 140], rimK = "";
  // l: colore pieno, d: colore in ombra; gl: lucido; em: luminoso (non prende ombre)
  function ramp(l, d, gl = 0, em = 0) {
    const k = l + (d || "") + gl + em + rimK + (GR || ""); let r = RAMPS.get(k); if (r) return r; if (RAMPS.size > 900) RAMPS.clear();
    let L = PX.rgb(l), D = d ? PX.rgb(d) : mix(L, [44, 26, 74], .42); if (GR && !em) { L = L.map((v, i) => Math.round(v * GR[i])); D = D.map((v, i) => Math.round(v * GR[i + 3])); }
    r = { c: em ? [L, L, L, L, mix(L, WHITE, .35), WHITE].map(pack) : [mix(D, INK, .5), D, mix(L, D, .5), L, mix(L, WHITE, GR ? .14 : .36), mix(L, WHITE, GR ? .4 : .74)].map(pack), rim: pack(em ? L : mix(L, RIM, .62)), line: pack(mix(D, INK, .74)), gl };
    RAMPS.set(k, r); return r;
  }
  // GR: tinta della scena, sei fattori: r g b sulle parti in luce e r g b su quelle in ombra. FLAT: tutto di un colore, per le sagome
  let GR = null, FLAT = "";
  function rim(c) { rimK = c || ""; RIM = PX.rgb(c || "#ffbe8c"); }

  // ------------------------------------------------------------------ tele di lavoro: profondità, materiale e tono
  let W = 0, H = 0, ZB = new Float32Array(0), CB, TB, MS = [null], KEY = new Map(), bx0, bx1, by0, by1;
  function begin(w, h) {
    const n = w * h; W = w; H = h; if (ZB.length < n) { ZB = new Float32Array(n); CB = new Uint8Array(n); TB = new Float32Array(n); }
    ZB.fill(-1e9, 0, n); CB.fill(0, 0, n); MS = [null]; KEY = new Map(); bx0 = w; bx1 = -1; by0 = h; by1 = -1;
  }
  const mat = (l, d, gl, em) => { if (FLAT) { l = d = FLAT; gl = 0; em = 1; } const k = l + d + gl + em; let i = KEY.get(k); if (!i) { i = MS.length; MS.push(ramp(l, d, gl, em)); KEY.set(k, i); } return i; };
  // luce davanti e in alto; controluce da dietro
  let LX = .46, LY = -.62, LZ = .636;
  // prospettiva: PD è la distanza dell'occhio in pixel, (CX, CY) il centro dell'obiettivo; con PD = 0 la vista è parallela, come nel gioco
  let PD = 0, CX = 0, CY = 0;
  const near = z => max(.14, (PD - z) / PD), proj = p => { const k = 1 / near(p[2]); p[0] = CX + (p[0] - CX) * k; p[1] = CY + (p[1] - CY) * k; p[2] *= k; return k; };
  const away = p => p[3] * (CX - p[0]) + p[4] * (CY - p[1]) + p[5] * PD < 0;
  let RN = .56;   // quanto è largo il controluce: sulle superfici grandi e lisce (la mucca sferica) va stretto
  function put(i, z, m, nx, ny, nz) {
    ZB[i] = z; CB[i] = m; const l = nx * LX + ny * LY + nz * LZ;
    let t = 2.05 + 2.05 * l + (ny > .55 ? .55 * (ny - .55) : 0);
    if (nx * -.82 + ny * -.4 > .62 && nz < RN) t = 9;
    else if (MS[m].gl && l > .955) t = 5.4;
    TB[i] = t;
  }

  // ------------------------------------------------------------------ matrici 3×4: [xx xy xz x0, yx yy yz y0, zx zy zz z0]; y verso il basso, z verso chi guarda
  const mul = (A, B) => { const o = new Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = A[r * 4] * B[c] + A[r * 4 + 1] * B[4 + c] + A[r * 4 + 2] * B[8 + c] + (c === 3 ? A[r * 4 + 3] : 0); return o; };
  const T = (M, x, y, z) => mul(M, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]);
  const RZ = (M, a) => { if (!a) return M; const c = cos(a), s = sin(a); return mul(M, [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); };
  const RY = (M, a) => { if (!a) return M; const c = cos(a), s = sin(a); return mul(M, [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0]); };
  const RX = (M, a) => { if (!a) return M; const c = cos(a), s = sin(a); return mul(M, [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); };
  const SC = (M, x, y = x, z = x) => mul(M, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]);
  const at = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + M[3], M[4] * x + M[5] * y + M[6] * z + M[7], M[8] * x + M[9] * y + M[10] * z + M[11]];
  const unit = M => hypot(M[2], M[6], M[10]);   // quanti pixel vale un'unità

  // ellissoide: centro, raggi, materiale; paint(u, v, w) sulle coordinate della sfera: 0 = com'è, -1 = buco, altrimenti un altro materiale
  function ell(M, x, y, z, rx, ry, rz, m, paint) {
    let C0 = null; if (PD) { C0 = at(M, x, y, z); if (C0[2] > PD * .93) return; const k = proj(C0); rx *= k; ry *= k; rz *= k; }
    const a = M[0] * rx, b = M[1] * ry, c = M[2] * rz, d = M[4] * rx, e = M[5] * ry, f = M[6] * rz, g = M[8] * rx, h = M[9] * ry, i = M[10] * rz, C = C0 || at(M, x, y, z);
    const A = e * i - f * h, B = f * g - d * i, Cc = d * h - e * g, det = a * A + b * B + c * Cc; if (abs(det) < 1e-9) return; const q = 1 / det;
    const i00 = A * q, i01 = (c * h - b * i) * q, i02 = (b * f - c * e) * q, i10 = B * q, i11 = (a * i - c * g) * q, i12 = (c * d - a * f) * q, i20 = Cc * q, i21 = (b * g - a * h) * q, i22 = (a * e - b * d) * q;
    const ex = hypot(a, b, c), ey = hypot(d, e, f), x0 = max(0, floor(C[0] - ex)), x1 = min(W - 1, ceil(C[0] + ex)), y0 = max(0, floor(C[1] - ey)), y1 = min(H - 1, ceil(C[1] + ey)); if (x0 > x1 || y0 > y1) return;
    const aa = i02 * i02 + i12 * i12 + i22 * i22; let hit = 0;
    // su ogni riga si visita solo il tratto coperto: il discriminante è una parabola in dx, e i suoi zeri sono i bordi
    const al = i00 * i02 + i10 * i12 + i20 * i22, be = i01 * i02 + i11 * i12 + i21 * i22, qa = al * al - aa * (i00 * i00 + i10 * i10 + i20 * i20), qb = al * be - aa * (i00 * i01 + i10 * i11 + i20 * i21), qc = be * be - aa * (i01 * i01 + i11 * i11 + i21 * i21);
    for (let Y = y0; Y <= y1; Y++) { const dy = Y + .5 - C[1]; let xa = x0, xb = x1;
      if (qa < -1e-12) { const k = qb * qb * dy * dy - qa * (qc * dy * dy + aa); if (k < 0) continue; const s = sqrt(k) / -qa, m0 = C[0] - .5 - qb * dy / qa; xa = max(x0, ceil(m0 - s - .01)); xb = min(x1, floor(m0 + s + .01)); }
      for (let X = xa, p = Y * W + xa; X <= xb; X++, p++) {
        const dx = X + .5 - C[0], u0 = i00 * dx + i01 * dy, v0 = i10 * dx + i11 * dy, w0 = i20 * dx + i21 * dy, bb = u0 * i02 + v0 * i12 + w0 * i22, D = bb * bb - aa * (u0 * u0 + v0 * v0 + w0 * w0 - 1);
        if (D < 0) continue; const zz = (-bb + sqrt(D)) / aa, Z = zz + C[2]; if (Z <= ZB[p]) continue;
        const u = u0 + zz * i02, v = v0 + zz * i12, w = w0 + zz * i22; let mm = m; if (paint) { const k = paint(u, v, w); if (k < 0) continue; if (k) mm = k; }
        const nx = i00 * u + i10 * v + i20 * w, ny = i01 * u + i11 * v + i21 * w, nz = i02 * u + i12 * v + i22 * w, L = 1 / sqrt(nx * nx + ny * ny + nz * nz); put(p, Z, mm, nx * L, ny * L, nz * L); hit = 1; } }
    if (hit) { if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1; if (y0 < by0) by0 = y0; if (y1 > by1) by1 = y1; }
  }
  // capsula che si stringe: da a (raggio ra) a b (raggio rb), punti già in pixel; paint(t) lungo l'asse
  function cone(a, ra, b, rb, m, paint) {
    if (PD) { if (a[2] > PD * .93 || b[2] > PD * .93) return; a = a.slice(); b = b.slice(); ra *= proj(a); rb *= proj(b); }
    const x0 = max(0, floor(min(a[0] - ra, b[0] - rb))), x1 = min(W - 1, ceil(max(a[0] + ra, b[0] + rb))), y0 = max(0, floor(min(a[1] - ra, b[1] - rb))), y1 = min(H - 1, ceil(max(a[1] + ra, b[1] + rb))); if (x0 > x1 || y0 > y1) return;
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], dr = rb - ra, A = dr * dr - dx * dx - dy * dy, den = dz * dz - A, rm = max(ra, rb); let hit = 0;
    for (let Y = y0; Y <= y1; Y++) { const py = Y + .5 - a[1]; let xa = x0, xb = x1;
      if (abs(dy) > .5) { const p = cl((py - rm) / dy, 0, 1) * dx, q = cl((py + rm) / dy, 0, 1) * dx; xa = max(x0, floor(a[0] + min(p, q) - rm)); xb = min(x1, ceil(a[0] + max(p, q) + rm)); }   // solo la striscia dove passa la capsula
      for (let X = xa, p = Y * W + xa; X <= xb; X++, p++) {
        const px = X + .5 - a[0], B = ra * dr + px * dx + py * dy, C = ra * ra - px * px - py * py; let t, Q;
        if (A < -1e-6) { const K = B * B - A * C; if (K < 0) continue; t = cl((-B - dz * sqrt(K / den)) / A, 0, 1); Q = A * t * t + 2 * B * t + C; if (Q < 0) continue; }
        else { const Q1 = A + 2 * B + C; if (C < 0 && Q1 < 0) continue; const z0 = C < 0 ? -1e9 : sqrt(C), z1 = Q1 < 0 ? -1e9 : dz + sqrt(Q1); t = z1 > z0 ? 1 : 0; Q = t ? Q1 : C; }
        const sq = sqrt(Q), Z = a[2] + t * dz + sq; if (Z <= ZB[p]) continue; let mm = m; if (paint) { const k = paint(t); if (k < 0) continue; if (k) mm = k; }
        const r = 1 / (ra + t * dr); put(p, Z, mm, (px - t * dx) * r, (py - t * dy) * r, sq * r); hit = 1; } }
    if (hit) { if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1; if (y0 < by0) by0 = y0; if (y1 > by1) by1 = y1; }
  }
  // triangolo con normali e coordinate interpolate: vertici [x, y, z, nx, ny, nz, u, v]
  function tri(a, b, c, m, paint, two) {
    if (!two && (PD ? away(a) && away(b) && away(c) : a[5] < 0 && b[5] < 0 && c[5] < 0)) return;
    const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (abs(ar) < 1e-6) return; const q = 1 / ar;
    const x0 = max(0, floor(min(a[0], b[0], c[0]))), x1 = min(W - 1, ceil(max(a[0], b[0], c[0]))), y0 = max(0, floor(min(a[1], b[1], c[1]))), y1 = min(H - 1, ceil(max(a[1], b[1], c[1]))); if (x0 > x1 || y0 > y1) return; let hit = 0;
    // anche qui solo il tratto dentro il triangolo: le tre coordinate sono rette in X
    const g1 = (c[1] - a[1]) * q, g2 = (a[1] - b[1]) * q, g0 = -g1 - g2;
    for (let Y = y0; Y <= y1; Y++) { const v = Y + .5 - a[1], u0 = .5 - a[0], h1 = u0 * g1 - v * (c[0] - a[0]) * q, h2 = u0 * g2 + v * (b[0] - a[0]) * q, h0 = 1 - h1 - h2; let xa = x0, xb = x1;
      if (g0 > 1e-9) xa = max(xa, ceil((-.002 - h0) / g0)); else if (g0 < -1e-9) xb = min(xb, floor((-.002 - h0) / g0)); if (g1 > 1e-9) xa = max(xa, ceil((-.002 - h1) / g1)); else if (g1 < -1e-9) xb = min(xb, floor((-.002 - h1) / g1)); if (g2 > 1e-9) xa = max(xa, ceil((-.002 - h2) / g2)); else if (g2 < -1e-9) xb = min(xb, floor((-.002 - h2) / g2));
      for (let X = xa, p = Y * W + xa; X <= xb; X++, p++) {
      const x = X + .5, y = Y + .5, l1 = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) * q, l2 = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) * q, l0 = 1 - l1 - l2; if (l0 < -.001 || l1 < -.001 || l2 < -.001) continue;
      const Z = l0 * a[2] + l1 * b[2] + l2 * c[2]; if (Z <= ZB[p]) continue; let mm = m;
      if (paint) { const k = paint(l0 * a[6] + l1 * b[6] + l2 * c[6], l0 * a[7] + l1 * b[7] + l2 * c[7]); if (k < 0) continue; if (k) mm = k; }
      let nx = l0 * a[3] + l1 * b[3] + l2 * c[3], ny = l0 * a[4] + l1 * b[4] + l2 * c[4], nz = l0 * a[5] + l1 * b[5] + l2 * c[5]; const L = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= L; ny *= L; nz *= L;
      if (nz < 0) { if (!two) nz = 0; else { nx = -nx * .4 - .3; ny = .75; nz = -nz * .3; } } put(p, Z, mm, nx, ny, nz); hit = 1; } }
    if (hit) { if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1; if (y0 < by0) by0 = y0; if (y1 > by1) by1 = y1; }
  }
  // superficie tornita: anelli [y, centro x, raggio avanti, raggio di lato, centro z], angolo 0 = davanti; paint(angolo, y)
  function loft(M, R, n, m, paint, a0 = 0, a1 = 2 * PI, two) {
    const V = R.map((r, i) => { const p = R[max(0, i - 1)], q = R[min(R.length - 1, i + 1)], sl = -((q[2] + q[3]) - (p[2] + p[3])) / 2 / ((q[0] - p[0]) || 1), o = [];
      for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n, c = cos(a), s = sin(a), P = at(M, r[1] + c * r[2], r[0], (r[4] || 0) + s * r[3]); if (PD) proj(P); let x = c / (r[2] || 1), z = s / (r[3] || 1); const l = hypot(x, z) || 1; x /= l; z /= l;
        o.push([P[0], P[1], P[2], M[0] * x + M[1] * sl + M[2] * z, M[4] * x + M[5] * sl + M[6] * z, M[8] * x + M[9] * sl + M[10] * z, a, r[0]]); } return o; });
    for (let i = 0; i + 1 < V.length; i++) for (let k = 0; k < n; k++) { tri(V[i][k], V[i][k + 1], V[i + 1][k], m, paint, two); tri(V[i][k + 1], V[i + 1][k + 1], V[i + 1][k], m, paint, two); }
  }
  // faccia piana di quattro punti (in senso qualsiasi) con la sua normale; paint(u, v) da 0 a 1
  function quad(M, P, N, m, paint, two) {
    const n = [M[0] * N[0] + M[1] * N[1] + M[2] * N[2], M[4] * N[0] + M[5] * N[1] + M[6] * N[2], M[8] * N[0] + M[9] * N[1] + M[10] * N[2]]; if (!two && !PD && n[2] <= .001 * unit(M)) return;
    const UV = [[0, 0], [1, 0], [1, 1], [0, 1]], V = P.map((p, i) => { const q = at(M, p[0], p[1], p[2]); if (PD) proj(q); return [...q, ...n, ...UV[i]]; }); tri(V[0], V[1], V[2], m, paint, two); tri(V[0], V[2], V[3], m, paint, two);
  }
  // scatola dal vertice (x, y, z) (in alto a sinistra, dietro) grande w × h × d; t: { f, l, r, u, a } materiali, pf/pr/pu: disegni sulle facce
  function box(M, x, y, z, w, h, d, t) {
    const X = x + w, Yy = y + h, Z = z + d;
    quad(M, [[x, y, Z], [X, y, Z], [X, Yy, Z], [x, Yy, Z]], [0, 0, 1], t.f || t.a, t.pf); quad(M, [[X, y, Z], [X, y, z], [X, Yy, z], [X, Yy, Z]], [1, 0, 0], t.r || t.a, t.pr); quad(M, [[x, y, z], [x, y, Z], [x, Yy, Z], [x, Yy, z]], [-1, 0, 0], t.l || t.a, t.pr);
    quad(M, [[x, y, z], [X, y, z], [X, y, Z], [x, y, Z]], [0, -1, 0], t.u || t.a, t.pu); quad(M, [[x, Yy, Z], [X, Yy, Z], [X, Yy, z], [x, Yy, z]], [0, 1, 0], t.a);
  }

  // ------------------------------------------------------------------ dalla profondità ai pixel: retinatura, contorno fuori e linee dove un pezzo copre l'altro
  function bake(th, o = {}) {
    if (bx1 < 0) { bx0 = by0 = 0; bx1 = by1 = 0; }
    const x0 = max(0, bx0 - 1), y0 = max(0, by0 - 1), x1 = min(W - 1, bx1 + 1), y1 = min(H - 1, by1 + 1), w = x1 - x0 + 1, h = y1 - y0 + 1, c = o.cv || PX.mk(w, h); if (o.cv && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } const x = c.getContext("2d", { willReadFrequently: true }), im = x.createImageData(w, h), d = new Uint32Array(im.data.buffer);
    const ink = o.noink ? 0 : pack(INK), fl = o.flat ? pack(PX.rgb(o.flat)) : 0;
    for (let Y = y0, q = 0; Y <= y1; Y++) for (let X = x0, p = Y * W + x0; X <= x1; X++, p++, q++) {
      const m = CB[p], l = X > 0, r = X < W - 1, u = Y > 0, b = Y < H - 1;
      if (!m) { if (ink && (l && CB[p - 1] || r && CB[p + 1] || u && CB[p - W] || b && CB[p + W])) d[q] = fl || ink; continue; }
      if (fl) { d[q] = fl; continue; }
      // salto di profondità: conta solo se è più netto della pendenza della superficie, così i ripiani visti di taglio restano puliti
      const z0 = ZB[p], z = z0 + th, R = MS[m];
      if (l && ZB[p - 1] > z && !(r && CB[p + 1] && ZB[p - 1] - z0 < 2.4 * (z0 - ZB[p + 1])) || r && ZB[p + 1] > z && !(l && CB[p - 1] && ZB[p + 1] - z0 < 2.4 * (z0 - ZB[p - 1])) ||
        u && ZB[p - W] > z && !(b && CB[p + W] && ZB[p - W] - z0 < 2.4 * (z0 - ZB[p + W])) || b && ZB[p + W] > z && !(u && CB[p - W] && ZB[p + W] - z0 < 2.4 * (z0 - ZB[p - W]))) { d[q] = R.line; continue; }
      const t = TB[p]; d[q] = t > 8 ? R.rim : R.c[cl(floor(t + .5 + B4[(Y & 3) << 2 | X & 3] * .5), 0, 5)];
    }
    if (o.half) for (let Y = 0; Y < h; Y++) for (let X = Y & 1; X < w; X += 2) d[Y * w + X] = 0;
    x.putImageData(im, 0, 0); return { c, x: x0, y: y0, w, h };
  }

  // ------------------------------------------------------------------ le lottatrici e i lottatori
  // coordinate: piedi in (0,0), alti circa 230, guardano verso +x; z positivo è il lato di chi guarda
  const BUILD = {
    m: { f: 0, sw: 27, armL: 38, ar: [12.5, 14, 9.4, 10.4, 12, 8], fist: 11.5, lr: [15, 16, 10.4, 11, 12.6, 8], hw: 10, neck: 12, head: [13, -113], hs: 1.05,
      T: [[8, 0, 15, 20], [-10, 0, 15.5, 19], [-32, 0, 16.5, 21], [-56, 2, 20, 29], [-76, 2, 20, 33], [-90, 0, 14, 25], [-100, 2, 8, 11]] },
    f: { f: 1, sw: 21, armL: 36, ar: [9, 10, 7.4, 8, 9, 6.6], fist: 9.6, lr: [14.6, 14.4, 9.2, 9.4, 10.6, 7], hw: 10.5, neck: 8.5, head: [10, -110], hs: 1,
      T: [[8, 0, 17, 22], [-8, 0, 16.5, 21], [-34, 0, 12.5, 14.5], [-56, 4, 17, 19.5], [-70, 3, 16.5, 22], [-86, 0, 11, 18], [-97, 2, 6.5, 9]] } };
  const FUR = ["#fbf7ef", "#cfc2d6"], SHIRT = ["#f4f0e7", "#cdc4b8"], HOOF = ["#5c4c70", "#33293f"];

  function limb(M, pts, r, m, paint) { const k = unit(M), P = pts.map(p => at(M, ...p)); for (let i = 0; i + 1 < P.length; i++) cone(P[i], r[i] * k, P[i + 1], r[i + 1] * k, m, paint && (t => paint(i + t))); }

  function build(R, ch, L, P, tt) {
    const B = BUILD[L.g], fur = ch.fur || FUR, F = mat(fur[0], fur[1]), S0 = mat(ch.spots[0]), S1 = mat(ch.spots[1]), hoof = mat(HOOF[0], HOOF[1], 1), sole = mat("#2b2238", "#1a1424"), m2 = c => c ? mat(c[0], c[1]) : F;
    const wrap = mat(ch.aura), top = m2(L.top), topD = mat(L.top[1]), slc = m2(L.slc), th = m2(L.thigh), sh = m2(L.shin), gold = mat("#e8b84e", "#96631c", 1), ink = mat("#241c30", "#17111f"), white = mat("#ffffff", "#cfc6e0");
    const cr = P.crouch || 0, hipY = -96 + cr * 44, lean = P.lean || 0, len = 48 - cr * 6, sw = sin(tt / 170), Fa = P.armFa ?? .75, Ba = P.armBa ?? .45;
    // il busto ruota davvero: nel jab va avanti la spalla lontana, nel diretto quella vicina
    const yaw = cl(.84 + (Fa - .75) * .3 - max(0, Ba - .6) * .95, -.25, 1.15), rs = (v, z) => [-z * sin(v), z * cos(v)];
    const HP = T(R, 0, hipY, 0), PV = RY(RZ(HP, lean * .5), yaw * .8);

    // gambe
    const foot = (a, bend, z) => {
      const [hx, hz] = rs(yaw * .8, z), kx = hx + sin(a) * len, ky = cos(a) * len, s = a - bend, fx = kx + sin(s) * len, fy = ky + cos(s) * len, r = B.lr, bg = L.baggy || 0, o = z > 0 ? 1 : -1, k2 = hz + o * 3, f2 = hz + o * 5;
      limb(HP, [[hx, 0, hz], [hx + (kx - hx) * .38, ky * .38, hz + o], [kx, ky, k2]], [r[0] + bg, r[1] + bg, r[2] + bg * .6], th, L.thigh ? L.stripe && z > 0 ? null : null : t => t > .7 && t < 1.25 ? S0 : 0);
      limb(HP, [[kx, ky, k2], [kx + (fx - kx) * .32 - cos(s) * 1.5, ky + (fy - ky) * .32 + sin(s) * 1.5, k2 + o], [fx, fy, f2]], [r[3] + bg * .6, r[4] + bg, r[5] + bg * .7], sh, L.shin ? null : t => t > .9 && t < 1.4 ? S1 : 0);
      // fascia del colore dell'aura sopra lo zoccolo, come nelle palestre di pugilato
      limb(HP, [[kx + (fx - kx) * .8, ky + (fy - ky) * .8, f2], [fx, fy, f2]], [r[5] + 2.6, r[5] + 2.2], L.shin ? mat(L.top[1]) : wrap);
      const Q = RY(RZ(T(HP, fx, fy, f2), -s), z > 0 ? .5 : .12), w = B.f ? .9 : 1; ell(Q, 6 * w, 1, 0, 15 * w, 8.4, 9 * w, hoof, (u, v, q) => v > .74 ? -1 : v > .4 ? sole : u > .55 && abs(q) < .1 ? sole : 0);
    };
    foot(P.legF ?? .4, P.kneeF ?? .55, -B.hw); foot(P.legB ?? -.34, P.kneeB ?? .45, B.hw);

    // coda
    { const sx = -36 + sw * 7 - lean * 16, a = rs(yaw * .8, 0); limb(HP, [[-13, -12, -2], [-26, -6, 0], [sx - 2, 10, 2], [sx - 4 + sw * 3, 25, 3]], [4, 3.6, 3, 3], F); ell(T(HP, sx - 5 + sw * 4, 33, 3), 0, 0, 0, 6, 9.5, 6, S0); }

    // bacino, gonna e falde della giacca
    const hip = B.f ? 1 : 0; loft(PV, [[-14, 0, 15, hip ? 17 : 19], [-4, 0, 17, 21.5], [6, 0, 16.5, 21], [14, 0, 12, 16]], 14, L.skirt ? m2(L.skirt) : th);
    const aF = P.legF ?? .4, aB = P.legB ?? -.34;
    if (L.skirt) { const d = 40, fx = sin(min(1, aF)) * d, bx = sin(max(-.9, aB)) * d, cx = (fx + bx) / 2, rr = abs(fx - bx) / 2 + 17, hy = d * min(cos(min(1.1, abs(aF))), 1) * .35 + d * .62;
      loft(RZ(HP, lean * .3), [[-10, 0, 20, 20], [4, cx * .15, 23, 22], [hy * .6, cx * .6, 23 + (rr - 22) * .6, 22], [hy, cx + sw, rr + 1, 23]], 18, m2(L.skirt), (a, y) => y > hy - 4 ? mat(L.collar === L.skirt[0] ? "#cfd6f2" : ch.aura) : sin(a * 9) > .86 ? mat(L.skirt[1]) : 0, 0, 2 * PI, 1); }
    if (L.tails) { const l = (L.front ? 54 : 46) - cr * 20, sy = sw * 2 - lean * 20 - cr * 5, g0 = L.front ? .5 : 1.7, C = m2(L.tails), tr = L.trim ? gold : 0;
      loft(PV, [[-14, 0, 18, 22], [2, -1, 22, 28], [l * .4, sy * .3 - 2, 26, 32], [l, sy - 3, 30, 35]], 16, C, (a, y) => tr && (y > l - 4 || a < g0 + .13 || a > 2 * PI - g0 - .13) ? tr : 0, g0, 2 * PI - g0, 1); }

    // busto: la stoffa è dipinta sulla superficie (q: distanza dal centro del petto)
    const TS = RZ(HP, lean), TB_ = RY(TS, yaw), inn = L.inner ? m2(L.inner) : F, collar = L.collar ? mat(L.collar) : F, btn = L.buttons ? gold : 0, W3 = B.f ? 20 : 26;
    const cloth = (a, y) => {
      const c = cos(a), q = sin(a) * W3;
      if (L.belt && y > -5 && y < 4) return c > 0 && abs(q) < 5 ? gold : mat(L.belt);
      if (L.sash && y > -20 && y < -8) return mat(L.sash);
      if (L.knit && y > -8) return sin(a * 22) > .2 ? topD : 0;
      if (c > 0) {
        const v = (-46 - y) * .3;
        if (L.open === "v") { if (abs(q) < v) return ch.acc === "oppenheimer" && abs(q) < 3.2 && y > -92 ? mat("#3f5fb0", "#253c7a") : inn; if (abs(q) < v + 4.5 && y < -46) return topD; if (y > -46 && abs(q) < 1) return topD; if (!L.knit && abs(y + 34) < 2.4 && abs(q - 3) < 2.4) return ink; }
        else if (L.open === "coat") { const w = 5 + max(0, -40 - y) * .12; if (abs(q) < w) return L.belt && abs(y + 24) < 3.5 ? gold : inn; if (abs(q) < w + (y < -45 ? 5 : 2.4)) return L.trim ? gold : topD; if (btn && abs(q - w - 7) < 2.2 && (((y + 200) % 19) < 4.6)) return btn; }
        else if (L.open === "vest") { if (abs(q) < v + 2) return inn; if (abs(q) < 1) return topD; if (btn && abs(q - 3) < 2.1 && y > -44 && ((y + 200) % 13) < 4) return btn; }
        else if (L.open === "round") { if (y < -80 + q * q * -.04) return F; if (y < -76 + q * q * -.04) return mat(L.cuff); }
      }
      if (L.stripe && abs(q) > W3 * .93) return mat(L.stripe);
      return 0; };
    loft(TB_, B.T, 20, top, cloth);
    if (!B.f && L.open !== "coat") for (const z of [-11, 11]) ell(TB_, 11, -70, z, 10, 11, 12, top, (u, v, w) => { const q = z + w * 12, y = -70 + v * 11, vv = (-46 - y) * .3 + (L.open === "vest" ? 2 : 0); return u < .1 ? -1 : abs(q) < vv ? (ch.acc === "oppenheimer" && abs(q) < 3.2 ? mat("#3f5fb0", "#253c7a") : inn) : abs(q) < vv + 4.5 ? topD : 0; });

    // braccia
    const arm = (z, a, bend, near) => {
      const [sx, sz] = rs(yaw, z), l = B.armL, r = B.ar, ex = sx + sin(a) * l, ey = -84 + cos(a) * l, hx = ex + sin(a + bend) * l * .95, hy = ey + cos(a + bend) * l * .95, o = near ? 1 : -1, ez = sz + o * (4 + bend * 2), hz = sz * .72 + o * bend * 1.5, sl = L.sl;
      ell(TS, sx, -83, sz, r[1] * 1.12, r[1] * 1.08, r[1] * 1.1, sl ? slc : F);
      limb(TS, [[sx, -84, sz], [sx + (ex - sx) * .42, -84 + (ey + 84) * .42, sz + (ez - sz) * .5], [ex, ey, ez]], [r[0], r[1], r[2]], sl ? slc : F, sl === 1 ? t => t > 1.1 ? F : t > .92 ? mat(L.cuff) : 0 : null);
      const fx = ex + (hx - ex) * .32, fy = ey + (hy - ey) * .32; limb(TS, [[ex, ey, ez], [fx, fy, ez + (hz - ez) * .3], [hx, hy, hz]], [r[3], r[4], r[5]], sl >= 3 ? slc : F, sl < 3 ? t => t > .5 && t < 1.05 ? S1 : 0 : null);
      if (sl === 2) limb(TS, [[sx + (ex - sx) * .86, -84 + (ey + 84) * .86, sz + (ez - sz) * .86], [ex, ey, ez]], [r[2] + 3, r[2] + 2.6], mat(L.cuff));
      if (sl >= 3) limb(TS, [[ex + (hx - ex) * .7, ey + (hy - ey) * .7, hz], [ex + (hx - ex) * .78, ey + (hy - ey) * .78, hz]], [r[5] + 2.6, r[5] + 2.8], mat(L.cuff));
      limb(TS, [[ex + (hx - ex) * .84, ey + (hy - ey) * .84, hz], [ex + (hx - ex) * .95, ey + (hy - ey) * .95, hz]], [r[5] + 1.4, r[5] + 1.4], wrap);   // fascia
      const Q = RZ(T(TS, hx, hy, hz), atan2(hy - ey, hx - ex)), f = B.fist; ell(Q, 2, 0, 0, f * 1.12, f * .98, f, hoof, (u, v, w) => u > .1 && abs(v) < .13 ? sole : 0); ell(Q, 1, -f * .62, near ? f * .4 : -f * .4, f * .55, f * .42, f * .42, hoof);
      return [hx, hy, hz]; };
    const hand = arm(-B.sw, Fa, P.armFb ?? 2.15, 0); arm(B.sw, Ba, P.armBb ?? 2, 1);

    // collo e testa
    const [HX, HYy] = B.head; limb(TS, [[0, -90, 0], [HX * .8, -108, 0]], [B.neck + 1, B.neck], collar);
    body(TB_, ch, B, L);
    head(RY(SC(RZ(T(TS, HX, HYy, 0), P.head || 0), B.hs), .62), ch, P, tt, B, F, S0, fur);
    // in mano
    if (P.orb) { const r = P.orb.r, c = mat(P.orb.col, P.orb.col, 0, 1); ell(TS, hand[0] + 6, hand[1], hand[2] + 14, r, r, r, c, (u, v, w) => u * u + v * v < .34 ? mat("#ffffff", "#ffffff", 0, 1) : 0); for (let i = 0; i < 6; i++) { const a = tt / 90 + i * 1.047, d = r * 1.9 + sin(tt / 60 + i) * 4; ell(TS, hand[0] + 6 + cos(a) * d, hand[1] + sin(a) * d * .8, hand[2] + 14 + sin(a + 1) * d * .6, 3, 3, 3, c); } }
    else if (!P.fist) {
      if (ch.acc === "curie") { const Q = T(TS, hand[0] + 4, hand[1] - 14, hand[2]); limb(Q, [[0, 6, 0], [0, -8, 0]], [5, 4.4], mat("#7dffb0", "#2fa86a", 0, 1), t => t > .72 ? mat("#dff5ff", "#9fb8cc") : 0); limb(Q, [[0, -13, 0], [0, -15, 0]], [3.6, 3.6], mat("#8a5a34")); }
      if (ch.acc === "newton") { const Q = T(TS, hand[0] + 3, hand[1] - 14, hand[2]); ell(Q, 0, 0, 0, 8, 7.6, 8, mat("#e83a3a", "#8e1626", 1)); limb(Q, [[0, -6, 0], [2, -12, 0]], [1.4, 1.4], mat("#5a3a20")); ell(Q, 6, -11, 0, 5, 2.4, 3, mat("#6ab04a", "#2f6a2a")); }
    }
  }

  function body(M, ch, B, L) {   // colletti, cravatte e gioielli, davanti al petto
    const x = B.f ? 11 : 13, y = B.f ? -88 : -89, sh = mat(SHIRT[0], SHIRT[1]), flap = c => { for (const s of [-1, 1]) ell(RX(T(M, x - 1, y + 4, s * 7), s * -.5), 0, 0, 0, 4, 8, 5, c); };
    switch (ch.acc) {
      case "einstein": case "oppenheimer": flap(sh); break;
      case "tesla": { flap(sh); const w = mat("#ffffff", "#c9c2d8"); for (const s of [-1, 1]) ell(M, x + 1, y + 7, s * 8, 3.4, 5.4, 6.4, w); ell(M, x + 3, y + 7, 0, 3, 3.4, 3, sh); break; }
      case "schrodinger": { const r = mat("#d8403c", "#8a1e26"); for (const s of [-1, 1]) ell(M, x + 1, y + 8, s * 8.4, 3.4, 6, 6.8, r); ell(M, x + 3, y + 8, 0, 3.4, 3.8, 3.4, mat("#a82a2c")); break; }
      case "newton": for (const [a, b, r] of [[1, 2, 10], [3, 10, 8.6], [4, 18, 7], [4, 25, 5]]) ell(M, x + a - 2, y + b, 0, 5, 5.4, r, sh, (u, v, w) => sin(w * 9) > .75 ? mat(SHIRT[1]) : 0); break;
      case "curie": ell(M, x + 1, y + 4, 0, 3, 4.4, 4.4, mat("#ffd36b", "#a8741c", 1)); break;
      case "meitner": for (let i = -4; i <= 4; i++) { const a = i * .3; ell(M, x - 1 + cos(a) * 5, y + 8 - abs(i) * 2.4, sin(a) * 15, 3, 3, 3, mat("#ffffff", "#c7bfd8", 1)); } break;
      case "noether": ell(M, x + 4, y + 13, 0, 3, 4, 3.6, mat("#ffd36b", "#a8741c", 1)); break;
    }
  }

  function head(M, ch, P, tt, B, F, S0, fur) {
    const ink = mat("#241c30", "#17111f"), pink = mat("#f7b6c4", "#c9788f"), pinkD = mat("#a8576e"), white = mat("#ffffff", "#d5cce6"), horn = mat("#f6e9c8", "#b89a68"), hornD = mat("#8a6e4a"), k = unit(M);
    // orecchie, corna e testa
    for (const s of [-1, 1]) {
      const E = RX(T(M, -4, -13, s * 21), s * .3); ell(E, 0, 1, s * 12, 5.4, 8.4, 15, F, (u, v, w) => u > .28 && v * v + w * w < .52 ? pink : 0);
      limb(M, [[-3, -27, s * 12], [-3, -37, s * 20], [3, -47, s * 20], [7, -52, s * 17]], [5.6, 4.8, 3.2, 1.6], horn, t => t < .5 ? hornD : 0);
    }
    const eyeD = P.eye === "shut" || P.eye === "x";
    ell(M, 0, -6, 0, 25, 27, 24, F, (u, v, w) => { const a = (u - .55) / .62, b = (v + .42) / .5, c = (w - .62) / .5; return a * a + b * b + c * c < 1 || u < -.25 && w < .5 && v > -.3 && v < .55 && w > -.7 ? S0 : 0; });
    ell(M, 12, 0, 0, 16, 15, 14, F);
    ell(M, 19, 10, 0, 17, 13, 18, pink, (u, v, w) => { const y = v - .34 - w * w * .3; return u > .05 && abs(y) < .085 ? pinkD : 0; });
    for (const s of [-1, 1]) ell(M, 33.4, 5, s * 7.4, 3, 3.8, 3.2, ink);
    if (P.eye === "x" || P.st === "hit") ell(M, 28, 19, 0, 7, 4.6, 7, pinkD);
    // occhi grandi, che si leggono anche in pochi pixel
    for (const s of [-1, 1]) {
      const x = 18.5, y = -13, z = s * 11.4;
      if (P.eye === "x") { limb(M, [[x + 3, y - 5, z - 5], [x + 5, y + 5, z + 5]], [1.9, 1.9], ink); limb(M, [[x + 3, y - 5, z + 5], [x + 5, y + 5, z - 5]], [1.9, 1.9], ink); }
      else if (P.eye === "shut") limb(M, [[x + 2, y - 3, z - 6], [x + 5, y + 2, z], [x + 2, y - 3, z + 6]], [2, 2.2, 2], ink);
      else { ell(M, x, y, z, 6.4, 8.4, 7, white); ell(M, x + 4.4, y + .6, z - s * .6, 3.4, 6, 4.4, ink); ell(M, x + 6.6, y - 2.6, z + 1.4, 1.8, 2, 1.8, mat("#ffffff", "#ffffff", 0, 1)); }
      if (!eyeD) { const fi = P.eye === "fierce", bm = ch.acc === "einstein" ? mat("#f4f1ea", "#bdb5c4") : ch.acc === "meitner" ? mat("#8f889a") : ink, r = B.f ? 1.7 : 2.7; limb(M, [[x + 5, y - (fi ? 6 : 9), z - s * 6], [x + 2, y - (fi ? 11 : 10), z + s * 6]], [r, r], bm); if (B.f) limb(M, [[x, y - 6, z + s * 6], [x - 1, y - 9, z + s * 9]], [1.4, 1], ink); }
    }
    // capelli, cappelli, baffi e occhiali
    const H2 = (c, d) => [mat(c, d), mat(d)], cap = (h, hd, face, ex = 0, dy = 0) => ell(M, -3 - ex, -9 + dy, 0, 26 + ex, 27, 26.5, h, (u, v, w) => face(u, v, w) ? -1 : sin(w * 13 + u * 5) > .8 ? hd : 0);
    const glasses = () => { for (const s of [-1, 1]) { let p = null; for (let i = 0; i <= 10; i++) { const a = i / 10 * 2 * PI, q = [24.5 - abs(cos(a)) * 1.5, -13 + sin(a) * 9.4, s * 11.6 + cos(a) * 8.6]; if (p) limb(M, [p, q], [1.5, 1.5], ink); p = q; } limb(M, [[22, -14, s * 20], [2, -14, s * 25]], [1.3, 1.3], ink); } limb(M, [[25, -14, -3], [25, -14, 3]], [1.4, 1.4], ink); };
    const w = i => sin(tt / 170 + i) * 1.2;
    switch (ch.acc) {
      case "einstein": { const h = mat("#f7f4ee", "#b9b2c6"); for (const [x, y, z, r] of [[-20, -26, 0, 13], [-6, -36, 0, 13], [8, -33, 0, 10], [-14, -30, 15, 12], [-14, -30, -15, 12], [-18, -14, 20, 11], [-18, -14, -20, 11], [-24, -8, 0, 13], [-20, 0, 17, 9], [-20, 0, -17, 9], [-2, -36, 14, 9], [-2, -36, -14, 9], [-28, -22, 8, 9], [-12, -43, 4, 7], [-26, -34, -5, 7]]) ell(M, x + w(x) * .6, y + w(z), z, r, r * .95, r, h);
        for (const s of [-1, 1]) ell(RX(T(M, 33, 16, s * 7), s * .3), 0, 0, 0, 4.4, 4.6, 9, h); break; }
      case "curie": { const [h, d] = H2("#6b4c36", "#37251c"); cap(h, d, (u, v) => u > .28 && v > -.62 - u * .1); ell(M, -20, -34, 0, 13, 12, 13, h, (u, v, q) => sin(v * 9) > .8 ? d : 0); for (const s of [-1, 1]) ell(M, 6, -31, s * 11, 13, 7, 12, h); break; }
      case "newton": { const [h, d] = H2("#efe6d4", "#ab9b8c"); cap(h, d, (u, v) => u > .3 && v > -.6, 1); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { ell(M, -6 - (i % 2) * 5, -24 + i * 10, s * (23 + (i % 2)), 9, 7.4, 8, h, (u, v) => v > .5 ? d : 0); ell(M, -19, -20 + i * 10, s * 12, 10, 7.4, 11, h, (u, v) => v > .5 ? d : 0); } for (const z of [-12, 0, 12]) ell(M, 5, -34, z, 11, 7.5, 9, h, (u, v, q) => abs(q) > .8 ? d : 0); break; }
      case "oppenheimer": { const [h, d] = H2("#a08e68", "#5e5038"), Q = RZ(T(M, -2, -26, 0), -.1); loft(Q, [[-1.5, 0, 26, 24], [0, 0, 39, 35], [2, 0, 39, 35], [3, 0, 25, 24]], 20, h); loft(Q, [[-25, 0, .5, .5], [-23, 0, 14, 13], [-22, 0, 20, 19], [-18, 0, 22, 21], [0, 0, 25, 24]], 18, h, (a, y) => y > -9 && y < -1 ? mat("#3a2f2a", "#211a18") : 0);
        const p = mat("#7a4a28", "#43260f", 1); limb(M, [[32, 17, 8], [46, 23, 12]], [2, 2], p); ell(M, 48, 19, 12.6, 5, 6.6, 5, p, (u, v) => v < -.72 ? mat("#ff9a4a", "#c8501a", 0, 1) : 0); for (let i = 0; i < 3; i++) ell(M, 50 + sin(tt / 170 + i * 2) * 3, 8 - i * 8, 13, 3 + i * .8, 2.6 + i * .6, 3, mat("#d8d2e2", "#a59db4")); break; }
      case "tesla": { const [h, d] = H2("#3a3048", "#17111f"); cap(h, d, (u, v) => u > .3 && v > -.6); for (const s of [-1, 1]) ell(M, 6, -31, s * 10, 14, 7, 10, h, (u, v, q) => abs(q) > .86 ? d : 0); for (const s of [-1, 1]) limb(M, [[35, 15, s * 1.5], [32, 17, s * 11]], [2.6, 1.4], ink);
        if (floor(tt / 82) % 3 === 0) { const z = mat("#bfe6ff", "#6fb8ff", 0, 1); limb(M, [[-20, -38, 10], [-28, -46, 10], [-20, -50, 10], [-30, -62, 10]], [1.7, 1.7, 1.7, 1], z); } break; }
      case "noether": { const [h, d] = H2("#5c3f2e", "#2e1d16"); cap(h, d, (u, v) => u > .22 && v > -.5, 1); for (const s of [-1, 1]) ell(M, -6, 0, s * 20, 14, 21, 9, h, (u, v) => v > .86 ? -1 : sin(u * 9) > .8 ? d : 0); ell(M, -18, 0, 0, 12, 21, 20, h); ell(M, 10, -27, 0, 12, 8, 19, h, (u, v, q) => sin(q * 14) > .82 ? d : 0); glasses(); break; }
      case "schrodinger": { const [h, d] = H2("#5c4030", "#2e1f17"); cap(h, d, (u, v) => u > .1 && v > -.72 || v > .25); glasses(); break; }
      case "meitner": { const [h, d] = H2("#c4bdcc", "#7f7690"); cap(h, d, (u, v) => u > .28 && v > -.6); ell(M, -27, 2, 0, 12, 11, 13, h, (u, v) => sin(v * 9) > .8 ? d : 0); for (const [x, y] of [[8, -31], [-6, -35], [-18, -29]]) for (const s of [-1, 1]) ell(M, x, y, s * 9, 10, 7, 12, h, (u, v, q) => u < -.6 ? d : 0); break; }
    }
  }

  // ------------------------------------------------------------------ fotogrammi già pronti: la stessa posa non si calcola due volte
  const CACHE = new Map(); let LIM = 340, made = 0;
  const NUM = ["armFa", "armFb", "armBa", "armBb", "legF", "legB", "kneeF", "kneeB", "lean", "crouch", "head", "rot", "spin", "sx", "sy"];
  const sig = ch => ch.id + (ch.fur || "") + ch.spots + ch.aura;
  // la mucca intera; s: pixel per unità, tt: tempo dei dettagli che oscillano. Rende { c, ax, ay } con (ax, ay) il punto dei piedi. Guarda a destra: per l'altro verso si specchia
  function cow(ch, L, P, tt, s) {
    let k = sig(ch) + "|" + s.toFixed(2) + "|" + tt + "|" + (P.eye || "") + (P.fist ? 1 : 0) + (P.orb ? P.orb.col + Math.round(P.orb.r) : "") + rimK; for (const n of NUM) k += "," + Math.round((P[n] ?? (n[0] === "s" && n !== "spin" ? 1 : 0)) * 60);
    let f = CACHE.get(k); if (f) { CACHE.delete(k); CACHE.set(k, f); return f; }
    const roll = abs(P.rot || 0) > .2, w = ceil((roll ? 290 : 175) * s), up = ceil((roll ? 300 : 290) * s), dn = ceil((roll ? 270 : 40) * s);
    begin(w * 2, up + dn); const M = SC([1, 0, 0, w, 0, 1, 0, up, 0, 0, 1, 0], s * (P.sx || 1), s * (P.sy || 1), s); build(RZ(RY(M, P.spin || 0), P.rot || 0), ch, L, P, tt);
    const b = bake(6.5 * s); f = { c: b.c, ax: w - b.x, ay: up - b.y, w: b.w, h: b.h }; made++;
    CACHE.set(k, f); if (CACHE.size > LIM) CACHE.delete(CACHE.keys().next().value); return f;
  }
  // la stessa posa in tinta unita (scie, lampeggi) o a scacchi (schivata): si ricava dai pixel già fatti, senza rifare il 3D
  function tint(f, col, half) {
    const k = (col || "") + (half ? "h" : ""), m = f.tn || (f.tn = {}); if (m[k]) return m[k];
    const c = PX.mk(f.w, f.h), x = c.getContext("2d", { willReadFrequently: true }), im = f.c.getContext("2d").getImageData(0, 0, f.w, f.h), d = new Uint32Array(im.data.buffer), v = col ? pack(PX.rgb(col)) : 0;
    for (let Y = 0, q = 0; Y < f.h; Y++) for (let X = 0; X < f.w; X++, q++) if (d[q]) { if (half && !((X + Y) & 1)) d[q] = 0; else if (v) d[q] = v; }
    x.putImageData(im, 0, 0); return m[k] = { c, ax: f.ax, ay: f.ay, w: f.w, h: f.h };
  }
  // l'ombra vera della posa, distesa sul pavimento e a scacchi
  function shade(f) {
    if (f.sh) return f.sh; const im = f.c.getContext("2d").getImageData(0, 0, f.w, f.h), S = new Uint32Array(im.data.buffer), h = max(2, Math.round(f.ay * .2)), sk = Math.round(f.ay * .34), c = PX.mk(f.w + sk, h), x = c.getContext("2d", { willReadFrequently: true }), o = x.createImageData(f.w + sk, h), d = new Uint32Array(o.data.buffer);
    for (let y = 0; y < h; y++) { const q = 1 - y / h, sy = min(f.h - 1, Math.round(f.ay * y / h)), dx = Math.round(q * sk); for (let X = 0; X < f.w; X++) if (S[sy * f.w + X] && ((X + dx + y) & 1 || y > h * .62)) d[y * (f.w + sk) + X + sk - dx] = 0xff000000 | 0x1c0c12; }
    x.putImageData(o, 0, 0); return f.sh = { c, ax: f.ax + sk, h };
  }
  // riflesso sul pavimento lucido: la posa capovolta, sempre più rada verso il basso
  function mirror(f) {
    if (f.mr) return f.mr; const h = max(2, Math.round(f.ay * .42)), im = f.c.getContext("2d").getImageData(0, 0, f.w, f.h), S = new Uint32Array(im.data.buffer), c = PX.mk(f.w, h), x = c.getContext("2d", { willReadFrequently: true }), o = x.createImageData(f.w, h), d = new Uint32Array(o.data.buffer);
    for (let y = 0; y < h; y++) { const sy = Math.round(f.ay) - 1 - Math.round(y * 1.5), a = .42 * (1 - y / h); if (sy < 0 || sy >= f.h) continue; for (let X = 0; X < f.w; X++) if (S[sy * f.w + X] && a > B4[(y & 3) << 2 | X & 3] + .5) d[y * f.w + X] = S[sy * f.w + X]; }
    x.putImageData(o, 0, 0); return f.mr = { c, h };
  }
  // ritratto: mezzo busto in una tela n × n; turn: quanto è girata (radianti)
  function face(ch, L, P, tt, n, z = 1, turn = 0) { begin(n, n); const s = n / 150 * z; build(RY(SC([1, 0, 0, n * .44, 0, 1, 0, n * .56 + 172 * s, 0, 0, 1, 0], s), turn), ch, L, P, tt); const b = bake(6.5 * s); return b; }
  // un oggetto qualsiasi: fn(M, attrezzi) lo costruisce in una tela w × h con l'origine in (ax, ay)
  function prop(w, h, ax, ay, s, fn, o = {}) { begin(ceil(w), ceil(h)); RN = o.rim || .56; fn([s, 0, 0, ax, 0, s, 0, ay, 0, 0, s, 0], API); RN = .56; const b = bake((o.th || 8) * s, o); return { c: b.c, ax: ax - b.x, ay: ay - b.y, w: b.w, h: b.h }; }
  // ------------------------------------------------------------------ ripresa: tutta la scena nella stessa profondità, vista da una telecamera libera
  // v: { w, h: pixel; cx, cy: centro; s: pixel per unità sul soggetto; dist: distanza dell'occhio in unità (poca = grandangolo); yaw, pitch, roll; x, y, z: punto guardato (y in alto); li: luce; cv }
  // L: [{ ch, look, P, tt, x, y, z, flip, k, kx, ky, rot, spin, flat, gr } oppure { fn(M, attrezzi), x, y, z, ... }]
  const camera = v => T(RY(RX(RZ(SC([1, 0, 0, v.cx, 0, 1, 0, v.cy, 0, 0, 1, 0], v.s), v.roll || 0), v.pitch || 0), v.yaw || 0), -v.x, v.y, -(v.z || 0));
  function shot(v, L) {
    begin(v.w, v.h); const V = camera(v), l0 = [LX, LY, LZ]; PD = v.dist * v.s; CX = v.cx; CY = v.cy; if (v.li) { const n = hypot(...v.li); [LX, LY, LZ] = v.li.map(q => q / n); }
    for (const o of L) { if (!o) continue; GR = o.gr === undefined ? v.gr || null : o.gr; FLAT = o.flat || ""; const k = o.k || 1; let M = T(V, o.x || 0, -(o.y || 0), o.z || 0);
      if (o.rot || o.tilt) { const c = o.pv ?? 100 * k; M = T(RX(RZ(T(M, 0, -c, 0), o.rot || 0), o.tilt || 0), 0, c, 0); } if (o.spin) M = RY(M, o.spin); M = SC(M, k * (o.kx || 1) * (o.flip ? -1 : 1), k * (o.ky || 1), k * (o.kz || o.kx || 1));
      if (o.fn) o.fn(M, API); else build(M, o.ch, o.look, o.P, o.tt || 0); }
    PD = 0; GR = null; FLAT = ""; [LX, LY, LZ] = l0; return bx1 < 0 ? null : bake((v.th || 5) * v.s, v);
  }
  // da punto del mondo (y in alto) a pixel: [x, y, ingrandimento, profondità]
  function spot(v, x, y, z) { const p = at(camera(v), x, -y, z || 0), D = v.dist * v.s, n = (D - p[2]) / D, k = 1 / max(.05, n); return [v.cx + (p[0] - v.cx) * k, v.cy + (p[1] - v.cy) * k, k, n]; }
  const API = { mat, ell, cone, tri, loft, quad, box, limb, T, RX, RY, RZ, SC, at };
  window.MX_F3D = { grade: g => { GR = g || null; }, shot, spot, camera, cow, tint, face, prop, shade, rim, mirror, clear: () => CACHE.clear(), lim: n => { LIM = n; }, get made() { return made; } };
})();
