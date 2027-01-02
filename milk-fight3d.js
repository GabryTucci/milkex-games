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
    const k = l + (d || "") + gl + em + rimK + PUL + (GR || ""); let r = RAMPS.get(k); if (r) return r; if (RAMPS.size > 900) RAMPS.clear();
    let L = PX.rgb(l), D = d ? PX.rgb(d) : mix(L, [44, 26, 74], .42); if (GR && !em) { L = L.map((v, i) => Math.round(v * GR[i])); D = D.map((v, i) => Math.round(v * GR[i + 3])); }
    r = { c: em ? [L, L, L, L, mix(L, WHITE, .35), WHITE].map(pack) : [mix(D, INK, .5), D, mix(L, D, .5), L, mix(L, WHITE, GR ? .14 : .36), mix(L, WHITE, GR ? .4 : .74)].map(pack), rim: pack(em || PUL === 2 ? L : mix(L, RIM, PUL ? .3 : .62)), line: pack(mix(D, INK, .74)), gl };
    RAMPS.set(k, r); return r;
  }
  // GR: tinta della scena, sei fattori: r g b sulle parti in luce e r g b su quelle in ombra. FLAT: tutto di un colore, per le sagome
  // PUL: resa pulita, per i lottatori e le arene di Kombat: campiture quasi senza retinatura e controluce tenue (1) o assente (2), così le figure si leggono
  let GR = null, FLAT = "", PUL = 0;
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
  // triangolo di una maglia chiusa: a, b, c [x, y, z, nx, ny, nz], u le tre coppie di pittura. Il verso (sg) dice subito se è di spalle, e lungo la riga le coordinate si sommano invece di ricalcolarsi
  function pelle(a, b, c, u, m, paint, sg) {
    const ax = a[0], ay = a[1], bx = b[0] - ax, by = b[1] - ay, cx = c[0] - ax, cy = c[1] - ay, ar = bx * cy - by * cx; if (ar * sg < 1e-6) return;
    // solo i pixel il cui centro può cadere dentro: quasi tutti i triangoli ne toccano due o tre
    let lo = bx < cx ? bx : cx, hi = bx > cx ? bx : cx; if (lo > 0) lo = 0; if (hi < 0) hi = 0; let x0 = ceil(ax + lo - .51), x1 = floor(ax + hi - .49); if (x0 < 0) x0 = 0; if (x1 > W - 1) x1 = W - 1; if (x0 > x1) return;
    lo = by < cy ? by : cy; hi = by > cy ? by : cy; if (lo > 0) lo = 0; if (hi < 0) hi = 0; let y0 = ceil(ay + lo - .51), y1 = floor(ay + hi - .49); if (y0 < 0) y0 = 0; if (y1 > H - 1) y1 = H - 1; if (y0 > y1) return;
    const q = 1 / ar, g1 = cy * q, g2 = -by * q, g0 = -g1 - g2, e = -.001, Zb = b[2] - a[2], Zc = c[2] - a[2], nb = b[3] - a[3], nc = c[3] - a[3], mb = b[4] - a[4], mc = c[4] - a[4], kb = b[5] - a[5], kc = c[5] - a[5], gl = MS[m].gl; let hit = 0;
    let u0, ub, uc, v1, vb, vc; if (paint) { const A = u[0], B = u[1], C = u[2]; u0 = A[0]; ub = B[0] - u0; uc = C[0] - u0; v1 = A[1]; vb = B[1] - v1; vc = C[1] - v1; }
    for (let Y = y0; Y <= y1; Y++) { const v = Y + .5 - ay, o = x0 + .5 - ax; let l1 = o * g1 - v * cx * q, l2 = o * g2 + v * bx * q, l0 = 1 - l1 - l2, dentro = 0;
      for (let X = x0, p = Y * W + x0; X <= x1; X++, p++, l0 += g0, l1 += g1, l2 += g2) {
        if (l0 < e || l1 < e || l2 < e) { if (dentro) break; continue; } dentro = 1;
        const Z = a[2] + l1 * Zb + l2 * Zc; if (Z <= ZB[p]) continue; let mm = m, lu = gl;
        if (paint) { const k = paint(u0 + l1 * ub + l2 * uc, v1 + l1 * vb + l2 * vc); if (k < 0) continue; if (k) { mm = k; lu = MS[k].gl; } }
        // le normali dei vertici sono già lunghe uno e i triangoli sono piccoli: basta interpolarle
        let nx = a[3] + l1 * nb + l2 * nc, ny = a[4] + l1 * mb + l2 * mc, nz = a[5] + l1 * kb + l2 * kc; if (nz < 0) nz = 0; const l = nx * LX + ny * LY + nz * LZ; ZB[p] = Z; CB[p] = mm; hit = 1;
        TB[p] = nx * -.82 + ny * -.4 > .62 && nz < RN ? 9 : lu && l > .955 ? 5.4 : 2.05 + 2.05 * l + (ny > .55 ? .55 * (ny - .55) : 0); } }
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
      const t = TB[p]; d[q] = t > 8 ? R.rim : R.c[cl(floor(t + .5 + B4[(Y & 3) << 2 | X & 3] * (PUL ? .1 : .5)), 0, 5)];
    }
    if (o.half) for (let Y = 0; Y < h; Y++) for (let X = Y & 1; X < w; X += 2) d[Y * w + X] = 0;
    x.putImageData(im, 0, 0); return { c, x: x0, y: y0, w, h, px: d };
  }

  function limb(M, pts, r, m, paint) { const k = unit(M), P = pts.map(p => at(M, ...p)); for (let i = 0; i + 1 < P.length; i++) cone(P[i], r[i] * k, P[i + 1], r[i + 1] * k, m, paint && (t => paint(i + t))); }

  // chi lotta: il corpo viene dal modello di Blender e lo veste milk-fight-mucca.js. Piedi in (0,0), alto circa 230, guarda verso +x; z positivo è il lato di chi guarda
  const build = (R, ch, L, P, tt) => window.MX_MUCCA(R, ch, L, P, tt, API);

  // ------------------------------------------------------------------ fotogrammi già pronti: la stessa posa non si calcola due volte
  const CACHE = new Map(); let LIM = 420, made = 0, costo = 0, LENTO = navigator.hardwareConcurrency <= 4;   // LENTO: una volta lento resta lento, così i cicli già pronti restano validi
  const NUM = ["armFa", "armFb", "armBa", "armBb", "legF", "legB", "kneeF", "kneeB", "lean", "crouch", "head", "rot", "spin", "sx", "sy", "tw", "terra", "arco", "pv", "px", "suolo"];
  const sig = ch => ch.id + (ch.fur || "") + ch.spots + ch.aura;
  // la mucca intera; s: pixel per unità, tt: tempo dei dettagli che oscillano. Rende { c, ax, ay } con (ax, ay) il punto dei piedi. Guarda a destra: per l'altro verso si specchia
  // vecchia: se la posa non è pronta, su un dispositivo lento si può tenere ancora per un fotogramma quella di prima
  function cow(ch, L, P, tt, s, vecchia) {
    let k = sig(ch) + "|" + s.toFixed(2) + "|" + tt + "|" + (P.eye || "") + (P.viso || "") + (P.fist ? 1 : 0) + (P.apri ? 1 : 0) + (P.orb ? P.orb.col + Math.round(P.orb.r) : "") + rimK; for (const n of NUM) k += "," + Math.round((P[n] ?? (n[0] === "s" && n !== "spin" ? 1 : 0)) * 60);
    let f = CACHE.get(k); if (f) { CACHE.delete(k); CACHE.set(k, f); return f; }
    if (vecchia && costo > 5) return vecchia; const t0 = performance.now();
    const roll = abs(P.rot || 0) > .2 && !P.pv, w = ceil((roll ? 290 : 175) * s), up = ceil((roll ? 300 : 290) * s), dn = ceil((roll ? 270 : P.pv ? 110 : 40) * s);
    PUL = 2; begin(w * 2, up + dn); const M = SC([1, 0, 0, w, 0, 1, 0, up, 0, 0, 1, 0], s * (P.sx || 1), s * (P.sy || 1), s); const R = P.pv ? API.T(RZ(API.T(M, P.px || 0, -P.pv, 0), P.rot || 0), -(P.px || 0), P.pv, 0) : RZ(RY(M, P.spin || 0), P.rot || 0);   // pv, px: il punto attorno a cui si ruota (se manca, i piedi)
    build(R, ch, L, P, tt);
    const b = bake(6.5 * s); PUL = 0; f = { c: b.c, ax: w - b.x, ay: P.suolo ? b.h - 1 : up - b.y, w: b.w, h: b.h, px: b.px }; made++; if (!LENTO && made > 12 && costo > 4.5) LENTO = true; costo = costo * .8 + (performance.now() - t0) * .2;
    CACHE.set(k, f); if (CACHE.size > LIM) CACHE.delete(CACHE.keys().next().value); return f;
  }
  // la stessa posa in tinta unita (scie, lampeggi) o a scacchi (schivata): si ricava dai pixel già fatti, senza rifare il 3D
  function tint(f, col, half) {
    const k = (col || "") + (half ? "h" : ""), m = f.tn || (f.tn = {}); if (m[k]) return m[k];
    const c = PX.mk(f.w, f.h), x = c.getContext("2d", { willReadFrequently: true }), im = f.c.getContext("2d").getImageData(0, 0, f.w, f.h), d = new Uint32Array(im.data.buffer), v = col ? pack(PX.rgb(col)) : 0;
    for (let Y = 0, q = 0; Y < f.h; Y++) for (let X = 0; X < f.w; X++, q++) if (d[q]) { if (half && !((X + Y) & 1)) d[q] = 0; else if (v) d[q] = v; }
    x.putImageData(im, 0, 0); return m[k] = { c, ax: f.ax, ay: f.ay, w: f.w, h: f.h };
  }
  // l'ombra vera della posa, distesa sul pavimento, corta e di un tono solo
  function shade(f) {
    if (f.sh) return f.sh; const S = f.px || new Uint32Array(f.c.getContext("2d").getImageData(0, 0, f.w, f.h).data.buffer), h = max(2, Math.round(f.ay * .11)), sk = Math.round(f.ay * .12), c = PX.mk(f.w + sk, h), x = c.getContext("2d", { willReadFrequently: true }), o = x.createImageData(f.w + sk, h), d = new Uint32Array(o.data.buffer);
    for (let y = 0; y < h; y++) { const q = 1 - y / h, sy = min(f.h - 1, Math.round(f.ay * y / h)), dx = Math.round(q * sk); for (let X = 0; X < f.w; X++) if (S[sy * f.w + X]) d[y * (f.w + sk) + X + sk - dx] = 0x70000000 | 0x1c0c12; }
    x.putImageData(o, 0, 0); f.px = null; return f.sh = { c, ax: f.ax + sk, h };
  }
  // riflesso sul pavimento lucido: la posa capovolta, sempre più rada verso il basso
  function mirror(f) {
    if (f.mr) return f.mr; const h = max(2, Math.round(f.ay * .42)), im = f.c.getContext("2d").getImageData(0, 0, f.w, f.h), S = new Uint32Array(im.data.buffer), c = PX.mk(f.w, h), x = c.getContext("2d", { willReadFrequently: true }), o = x.createImageData(f.w, h), d = new Uint32Array(o.data.buffer);
    for (let y = 0; y < h; y++) { const sy = Math.round(f.ay) - 1 - Math.round(y * 1.5), a = .42 * (1 - y / h); if (sy < 0 || sy >= f.h) continue; for (let X = 0; X < f.w; X++) if (S[sy * f.w + X] && a > B4[(y & 3) << 2 | X & 3] + .5) d[y * f.w + X] = S[sy * f.w + X]; }
    x.putImageData(o, 0, 0); return f.mr = { c, h };
  }
  // ritratto: mezzo busto in una tela n × n; turn: quanto è girata (radianti)
  function face(ch, L, P, tt, n, z = 1, turn = 0) { PUL = 2; begin(n, n); const s = n / 150 * z; build(RY(SC([1, 0, 0, n * .44, 0, 1, 0, n * .56 + 172 * s, 0, 0, 1, 0], s), turn), ch, L, P, tt); const b = bake(6.5 * s); PUL = 0; return b; }
  // un oggetto qualsiasi: fn(M, attrezzi) lo costruisce in una tela w × h con l'origine in (ax, ay)
  function prop(w, h, ax, ay, s, fn, o = {}) { PUL = o.pulito || 0; begin(ceil(w), ceil(h)); RN = o.rim || .56; fn([s, 0, 0, ax, 0, s, 0, ay, 0, 0, s, 0], API); RN = .56; const b = bake((o.th || 8) * s, o); PUL = 0; return { c: b.c, ax: ax - b.x, ay: ay - b.y, w: b.w, h: b.h }; }
  // ------------------------------------------------------------------ ripresa: tutta la scena nella stessa profondità, vista da una telecamera libera
  // v: { w, h: pixel; cx, cy: centro; s: pixel per unità sul soggetto; dist: distanza dell'occhio in unità (poca = grandangolo); yaw, pitch, roll; x, y, z: punto guardato (y in alto); li: luce; cv }
  // L: [{ ch, look, P, tt, x, y, z, flip, k, kx, ky, rot, spin, flat, gr } oppure { fn(M, attrezzi), x, y, z, ... }]
  const camera = v => T(RY(RX(RZ(SC([1, 0, 0, v.cx, 0, 1, 0, v.cy, 0, 0, 1, 0], v.s), v.roll || 0), v.pitch || 0), v.yaw || 0), -v.x, v.y, -(v.z || 0));
  function shot(v, L) {
    PUL = L.some(o => o && o.ch) ? 1 : 0; begin(v.w, v.h); const V = camera(v), l0 = [LX, LY, LZ]; PD = v.dist * v.s; CX = v.cx; CY = v.cy; if (v.li) { const n = hypot(...v.li); [LX, LY, LZ] = v.li.map(q => q / n); }
    for (const o of L) { if (!o) continue; GR = o.gr === undefined ? v.gr || null : o.gr; FLAT = o.flat || ""; const k = o.k || 1; let M = T(V, o.x || 0, -(o.y || 0), o.z || 0);
      if (o.rot || o.tilt) { const c = o.pv ?? 100 * k; M = T(RX(RZ(T(M, 0, -c, 0), o.rot || 0), o.tilt || 0), 0, c, 0); } if (o.spin) M = RY(M, o.spin); M = SC(M, k * (o.kx || 1) * (o.flip ? -1 : 1), k * (o.ky || 1), k * (o.kz || o.kx || 1));
      if (o.fn) o.fn(M, API); else build(M, o.ch, o.look, o.P, o.tt || 0); }
    PD = 0; GR = null; FLAT = ""; [LX, LY, LZ] = l0; const b = bx1 < 0 ? null : bake((v.th || 5) * v.s, v); PUL = 0; return b;
  }
  // da punto del mondo (y in alto) a pixel: [x, y, ingrandimento, profondità]
  function spot(v, x, y, z) { const p = at(camera(v), x, -y, z || 0), D = v.dist * v.s, n = (D - p[2]) / D, k = 1 / max(.05, n); return [v.cx + (p[0] - v.cx) * k, v.cy + (p[1] - v.cy) * k, k, n]; }
  const API = { pelle, punti: L => { if (PD) for (const p of L) proj(p); }, mul, mat, ell, cone, tri, loft, quad, box, limb, T, RX, RY, RZ, SC, at };
  window.MX_F3D = { grade: g => { GR = g || null; }, shot, spot, camera, cow, tint, face, prop, shade, rim, mirror, clear: () => CACHE.clear(), lim: n => { LIM = n; }, get made() { return made; }, lento: () => LENTO };
})();
