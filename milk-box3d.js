/* MILKeX Games: le casse in pixel 3D. Un piccolo motore scritto qui, senza librerie: modelli fatti di facce con la loro texture,
   profondità per ogni pixel, luce a gradini con la retinatura di Bayer e contorno scuro. Lo usa milk-chest.js.
   MX_BOX3D.scene(tela) → { size, clear, chest, card, dot, rays, beam, ink, flush, cam } */
(() => {
  if (window.MX_BOX3D) return;
  const PX = window.MX_PX, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(b => (b + .5) / 16);
  const u32 = s => { const p = PX.rgb(s); return (0xff000000 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0; };
  const { sin, cos, PI, floor, min, max, abs } = Math, INK = u32("#140c1e");

  // ---------- texture
  const tex = (w, h, f) => { const c = PX.mk(w, h), x = c.getContext("2d", { willReadFrequently: true }), r = (k, a, b, l = 1, m = 1) => { x.fillStyle = k; x.fillRect(a, b, l, m); }; f(r, x, w, h); return { w, h, d: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer) }; };
  const flat = k => tex(1, 1, r => r(k, 0, 0));
  let sd = 5; const rnd = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647;
  const glyph = (x, s, a, b, c, z = 1) => PX.text(x, s, a - PX.width(s, z) / 2, b, { s: z, c, o: "" });
  // assi di legno con le venature
  const wood = (w, h, a, b, line, n = 4) => tex(w, h, r => { r(a, 0, 0, w, h); const q = h / n; for (let i = 0; i < n; i++) { const y = Math.round(i * q); if (i & 1) r(b, 0, y, w, Math.ceil(q)); for (let k = 0; k < w / 5; k++) r(i & 1 ? a : b, rnd() * w | 0, y + 1 + rnd() * (q - 2) | 0, 2 + rnd() * 6 | 0); r(line, 0, y, w); } });
  const metal = (w, h, a, hi, lo, nail) => tex(w, h, r => { r(a, 0, 0, w, h); r(hi, 0, 0, w); r(hi, 0, 0, 1, h); r(lo, 0, h - 1, w); r(lo, w - 1, 0, 1, h); if (nail) for (let i = 3; i < max(w, h) - 2; i += 7) { const X = w > h ? i : w / 2 - 1 | 0, Y = w > h ? h / 2 - 1 | 0 : i; r(nail, X, Y, 2, 2); r(hi, X, Y); } });
  const stars = (w, h, n) => tex(w, h, r => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = sin(x * .22) + sin(y * .31 + x * .1) + rnd() * .7; r(v > 1.3 ? "#3d2670" : v > .5 ? "#2a1a55" : "#1a1038", x, y); } for (let i = 0; i < n; i++) { const x = rnd() * w | 0, y = rnd() * h | 0; r(["#ffffff", "#ffd9a0", "#b9a6ff"][i % 3], x, y); if (i % 5 === 0) { r("#8f7ad0", x - 1, y); r("#8f7ad0", x + 1, y); r("#8f7ad0", x, y - 1); r("#8f7ad0", x, y + 1); } } });
  // rete della gabbia di Faraday: i buchi sono trasparenti
  const net = (w, h, q) => tex(w, h, r => { for (let x = 0; x <= w; x += q) { r("#aebdd2", x - 1, 0, 2, h); r("#e6eefa", x - 1, 0, 1, h); } for (let y = 0; y <= h; y += q) { r("#93a5bf", 0, y - 1, w, 2); r("#dbe6f5", 0, y - 1, w, 1); } for (let x = 0; x <= w; x += q) for (let y = 0; y <= h; y += q) r("#ffffff", x - 1, y - 1, 1, 1); });
  const bolt = (w, h) => tex(w, h, r => { r("#101c3a", 0, 0, w, h); for (let k = 0; k < 2; k++) { let y = rnd() * h; for (let x = 0; x < w; x++) { r("#2f6fd0", x, y - 1, 1, 3); r("#d9f4ff", x, y, 1, 1); if (rnd() < .5) y = max(1, min(h - 2, y + (rnd() < .5 ? -1 : 1) * (1 + rnd() * 2))); } } });

  // ---------- modelli: ogni faccia è { g: gruppo che si muove, p: quattro punti in senso antiorario, u: coordinate, t: texture, b: texture del retro, i: interno, e: luminosa }
  const UV = [[0, 1], [1, 1], [1, 0], [0, 0]], X = 1, Y = .92, Z = .68, H = .58, N = 8;
  function box(F, g, x0, y0, z0, x1, y1, z1, t) {
    const q = (p, k) => { const m = t[k] || t.a || t; if (m.d) F.push({ g, p, u: UV, t: m }); };
    q([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], "f"); q([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], "k");
    q([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], "r"); q([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], "l");
    q([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], "u"); q([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], "d");
  }
  const NO = { d: 0 };
  // vasca aperta in alto: pareti fuori, bordo, pareti dentro
  function tub(F, f, s, inn, rim, w = .09) {
    box(F, 0, -X, 0, -Z, X, Y, Z, { f, k: f, r: s, l: s, u: NO, d: s }); const a = X - w, b = Z - w, I = (p) => F.push({ g: 0, p, u: UV, t: inn, i: 1 });
    I([[-a, 0, -b], [a, 0, -b], [a, Y, -b], [-a, Y, -b]]); I([[a, 0, b], [-a, 0, b], [-a, Y, b], [a, Y, b]]); I([[-a, 0, b], [-a, 0, -b], [-a, Y, -b], [-a, Y, b]]); I([[a, 0, -b], [a, 0, b], [a, Y, b], [a, Y, -b]]);
    for (const [x0, z0, x1, z1] of [[-X, b, X, Z], [-X, -Z, X, -b], [-X, -b, -a, b], [a, -b, X, b]]) F.push({ g: 0, p: [[x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0]], u: UV, t: rim });
  }
  const arcP = (i, o) => { const a = i / N * PI; return [Y + sin(a) * (H + o), cos(a) * (Z + o)]; };
  function arc(F, x0, x1, o, t, inn) { for (let i = 0; i < N; i++) { const [y0, z0] = arcP(i, o), [y1, z1] = arcP(i + 1, o), v0 = 1 - i / N, v1 = 1 - (i + 1) / N; if (inn) F.push({ g: 1, p: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z1], [x1, y1, z1]], u: [[1, v0], [0, v0], [0, v1], [1, v1]], t, i: 1 }); else F.push({ g: 1, p: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]], u: [[0, v0], [1, v0], [1, v1], [0, v1]], t }); } }
  function caps(F, x, o, t, inn) { for (const s of [1, -1]) for (let i = 0; i < N; i++) { const [y0, z0] = arcP(i, o), [y1, z1] = arcP(i + 1, o), uv = (y, z) => [.5 - s * z / (2 * (Z + o)), 1 - (y - Y) / (H + o)], P = [[s * x, Y, z0], [s * x, Y, z1], [s * x, y1, z1], [s * x, y0, z0]], U = [uv(Y, z0), uv(Y, z1), uv(y1, z1), uv(y0, z0)]; if (s > 0 === !inn) F.push({ g: 1, p: P, u: U, t, i: inn }); else F.push({ g: 1, p: [P[1], P[0], P[3], P[2]], u: [U[1], U[0], U[3], U[2]], t, i: inn }); } }
  function lid(F, out, cap, inn, w = .09) { arc(F, -X, X, 0, out); caps(F, X, 0, cap); arc(F, -X + w, X - w, -w, inn, 1); caps(F, X - w, -w, inn, 1);
    for (const s of [1, -1]) F.push({ g: 1, p: [[s * X, Y, -Z], [s * (X - w), Y, -Z], [s * (X - w), Y, Z], [s * X, Y, Z]], u: UV, t: inn, b: inn }), F.push({ g: 1, p: [[-X, Y, s * Z], [-X, Y, s * (Z - w)], [X, Y, s * (Z - w)], [X, Y, s * Z]], u: UV, t: inn, b: inn }); }
  // fascia di metallo attorno al bordo, del coperchio (g 1) o della cassa (g 0)
  const belt = (F, g, y0, y1, m, o = .05) => { box(F, g, -X - o, y0, Z - .02, X + o, y1, Z + o, m); box(F, g, -X - o, y0, -Z - o, X + o, y1, -Z + .02, m); box(F, g, X - .02, y0, -Z, X + o, y1, Z, m); box(F, g, -X - o, y0, -Z, -X + .02, y1, Z, m); };
  const feet = (F, m, o = .06, h = .2) => { for (const x of [-1, 1]) for (const z of [-1, 1]) box(F, 0, x < 0 ? -X - o : X - .16, 0, z < 0 ? -Z - o : Z - .16, x < 0 ? -X + .16 : X + o, h, z < 0 ? -Z + .16 : Z + o, m); };
  const badge = (F, a, hi, lo, inkc, s) => box(F, 1, -.23, Y - .3, Z - .02, .23, Y + .16, Z + .15, { a: metal(13, 4, a, hi, lo), f: tex(15, 15, (r, x) => { r(lo, 0, 0, 15, 15); r(a, 1, 1, 13, 13); r(hi, 1, 1, 13); r(hi, 1, 1, 1, 13); glyph(x, s, 7.5, 4, inkc); for (const [i, j] of [[0, 0], [14, 0], [0, 14], [14, 14]]) x.clearRect(i, j, 1, 1); }) });

  let M = null, BOLT = null;
  function models() {
    if (M) return M; M = []; BOLT = [0, 1, 2, 3, 4].map(() => bolt(48, 24));
    { // 0: scatola di cartone, con quattro alette e il nastro adesivo
      const F = [], c1 = "#d9a566", c2 = "#cb9554", side = tex(32, 24, r => { r(c2, 0, 0, 32, 24); for (let x = 0; x < 32; x += 3) r("#c08a4b", x, 0, 1, 24); r("#8a5a2a", 20, 15, 7, 1); r("#8a5a2a", 20, 18, 4, 1); }),
        front = tex(48, 24, (r, x) => { r(c1, 0, 0, 48, 24); for (let i = 0; i < 60; i++) r(c2, rnd() * 48 | 0, rnd() * 24 | 0, 2, 1); r("#f2deb0", 21, 0, 6, 9); r("#e2c78c", 21, 8, 6, 1); glyph(x, "|ψ", 21.5, 12, "#5a3212"); r("#5a3212", 27, 13); r("#5a3212", 28, 14); r("#5a3212", 29, 15); r("#5a3212", 28, 16); r("#5a3212", 27, 17); r("#b5462f", 4, 15, 5, 1); r("#b5462f", 6, 12, 1, 6); r("#b5462f", 5, 13, 3, 1); r("#8a5a2a", 37, 16, 7, 1); r("#8a5a2a", 37, 18, 5, 1); }),
        fl = tex(48, 16, r => { r("#e6b678", 0, 0, 48, 16); r("#c98f4f", 0, 0, 48, 1); r("#f0c78e", 0, 15, 48, 1); r("#f2deb0", 21, 0, 6, 16); r("#e2c78c", 26, 0, 1, 16); }), fs = tex(16, 24, r => { r("#dba868", 0, 0, 16, 24); r("#c98f4f", 0, 0, 16, 1); }), inn = tex(24, 12, r => { r("#8f6233", 0, 0, 24, 12); for (let x = 0; x < 24; x += 3) r("#7d5328", x, 0, 1, 12); });
      tub(F, front, side, inn, flat("#a8753c"), .04);
      F.push({ g: 2, p: [[-X, Y + .02, Z], [X, Y + .02, Z], [X, Y + .02, 0], [-X, Y + .02, 0]], u: UV, t: fl, b: inn }, { g: 3, p: [[X, Y + .02, -Z], [-X, Y + .02, -Z], [-X, Y + .02, 0], [X, Y + .02, 0]], u: UV, t: fl, b: inn },
        { g: 4, p: [[-X, Y + .005, -Z], [-X, Y + .005, Z], [-.35, Y + .005, Z], [-.35, Y + .005, -Z]], u: UV, t: fs, b: inn }, { g: 5, p: [[X, Y + .005, Z], [X, Y + .005, -Z], [.35, Y + .005, -Z], [.35, Y + .005, Z]], u: UV, t: fs, b: inn }); M.push(F); }
    { // 1: gabbia di Faraday, con le scariche che si vedono dentro
      const F = [], m = metal(48, 4, "#ef7d3a", "#ffc08a", "#9c3f12", "#7a2d0a"), st = { a: metal(5, 5, "#c9d5e6", "#ffffff", "#66779a") }, inn = flat("#1b2b52"), S = X - .07, T = Z - .07;
      box(F, 0, -S, .02, -T, S, Y - .02, T, { a: BOLT[0], u: NO, d: NO }); F.forEach(f => { f.bolt = 1; }); tub(F, net(48, 24, 8), net(32, 24, 8), inn, flat("#8fa3bf"), .1);
      { const n0 = F.length; arc(F, -S, S, -.05, BOLT[1]); caps(F, S, -.05, BOLT[2]); for (let i = n0; i < F.length; i++) F[i].bolt = 2; } lid(F, net(48, 40, 8), net(32, 16, 8), inn, .1);
      belt(F, 0, Y - .15, Y - .01, m); belt(F, 1, Y + .01, Y + .13, m); belt(F, 0, 0, .1, st); feet(F, st, .08, .22); badge(F, "#ef7d3a", "#ffd0a0", "#9c3f12", "#3a1204", "φ"); M.push(F); }
    { // 2: scrigno di Planck, legno viola e fasce d'oro
      const F = [], g = metal(5, 24, "#f0b52e", "#fff0a8", "#a8690c", "#8a5208"), gb = metal(48, 4, "#f0b52e", "#fff0a8", "#a8690c", "#8a5208"), inn = wood(24, 12, "#3a1c6e", "#32175f", "#220f45", 3), P = { a: g, u: gb };
      tub(F, wood(48, 24, "#8a4fe0", "#7a40cf", "#4f2496"), wood(32, 24, "#8a4fe0", "#7a40cf", "#4f2496"), inn, flat("#5a2ca8")); lid(F, wood(48, 40, "#9c62f0", "#8a4fe0", "#5a2ca8", 6), wood(32, 16, "#8a4fe0", "#7a40cf", "#4f2496", 3), inn);
      for (const x of [-.72, .55]) { arc(F, x, x + .17, .05, metal(5, 40, "#f0b52e", "#fff0a8", "#a8690c", "#8a5208")); caps2(F, x, x + .17, .05, g); box(F, 0, x, 0, Z - .01, x + .17, Y, Z + .05, P); box(F, 0, x, 0, -Z - .05, x + .17, Y, -Z + .01, P); }
      belt(F, 0, Y - .12, Y - .01, gb); belt(F, 1, Y + .01, Y + .12, gb); feet(F, P, .07, .2); badge(F, "#ffcf4a", "#fff6c8", "#a8690c", "#4a1c86", "ħ"); M.push(F); }
    { // 3: cassa dell'orizzonte, stelle, bordi incandescenti e un disco di accrescimento attorno
      const F = [], hot = metal(48, 3, "#ff9a3c", "#ffe9b0", "#b8431a"), dk = { a: metal(5, 7, "#4b3a86", "#8d78d8", "#1c1240") }, inn = flat("#0a0616");
      tub(F, stars(48, 24, 26), stars(32, 24, 16), inn, flat("#ff9a3c")); lid(F, stars(48, 40, 38), stars(32, 16, 10), inn); const n0 = F.length; belt(F, 0, Y - .09, Y - .01, hot, .04); belt(F, 1, Y + .01, Y + .09, hot, .04); for (let i = n0; i < F.length; i++) F[i].e = 1; feet(F, dk, .07, .26);
      box(F, 1, -.24, Y - .31, Z - .02, .24, Y + .17, Z + .15, { a: hot, f: tex(17, 17, (r, x) => { for (let j = 0; j < 17; j++) for (let i = 0; i < 17; i++) { const d = Math.hypot(i - 8, j - 8); if (d < 8.6) r(d > 7.4 ? "#ff7a2a" : d > 6.2 ? "#ffe0a0" : "#05020a", i, j); } glyph(x, "∞", 8.5, 5, "#ffb45c"); }) });
      const R = tex(64, 5, (r, x) => { for (let i = 0; i < 64; i++) for (let j = 0; j < 5; j++) { const v = rnd() * .6 + (1 - abs(j - 1.6) / 3); if (v > .55) r(v > 1.15 ? "#fff0c0" : v > .85 ? "#ffb04a" : "#d8552a", i, j); } });
      for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI, b = (i + 1) / 28 * 2 * PI, q = (t, r) => [cos(t) * r, .5, sin(t) * r]; F.push({ g: 6, p: [q(a, 1.95), q(a, 1.55), q(b, 1.55), q(b, 1.95)], u: [[i / 28, 0], [i / 28, 1], [(i + 1) / 28, 1], [(i + 1) / 28, 0]], t: R, b: R, e: 1 }); } M.push(F); }
    return M;
  }
  // fianchi di una fascia curva: il bordo che sporge dal coperchio
  function caps2(F, x0, x1, o, t) { for (let i = 0; i < N; i++) { const [a, b] = arcP(i, o), [c, d] = arcP(i + 1, o), [e, f] = arcP(i, 0), [g, h] = arcP(i + 1, 0); for (const x of [x0, x1]) F.push({ g: 1, p: [[x, e, f], [x, g, h], [x, c, d], [x, a, b]], u: UV, t, b: t }); } }

  // ---------- disegno
  function scene(cv) {
    const ctx = cv.getContext("2d"); let W = 0, Hh = 0, im, C, D, I, ang = null, rad = null, J = null, bx0 = 0, bx1 = 0, by0 = 0, by1 = 0; const cam = { cx: 0, cy: 0, f: 100, pitch: .38, d: 7 }, V = [];
    const size = (w, h) => { if (w === W && h === Hh) return; W = cv.width = w; Hh = cv.height = h; im = ctx.createImageData(w, h); C = new Uint32Array(im.data.buffer); D = new Float32Array(w * h); I = new Uint8Array(w * h); ang = null; };
    const clear = bg => { if (bg) C.set(bg); else C.fill(0); D.fill(0); I.fill(0); bx0 = W; by0 = Hh; bx1 = by1 = 0; };
    const proj = (x, y, z) => { const c = cos(cam.pitch), s = sin(cam.pitch), Y1 = y * c - z * s, Z1 = y * s + z * c, q = 1 / (cam.d - Z1); return [cam.cx + x * cam.f * q, cam.cy - Y1 * cam.f * q, q]; };
    // triangolo con texture in prospettiva; D tiene 1/z, il più grande è il più vicino
    function tri(a, b, c, ua, ub, uc, t, L, tint, id, gh) {
      const ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (abs(ar) < 1e-6) return; const k = 1 / ar;
      const x0 = max(0, floor(min(a[0], b[0], c[0]))), x1 = min(W - 1, Math.ceil(max(a[0], b[0], c[0]))), y0 = max(0, floor(min(a[1], b[1], c[1]))), y1 = min(Hh - 1, Math.ceil(max(a[1], b[1], c[1])));
      if (x1 < x0 || y1 < y0) return; if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1; if (y0 < by0) by0 = y0; if (y1 > by1) by1 = y1;
      // pesi, 1/z e coordinate crescono in modo lineare lungo la riga: si sommano invece di ricalcolarli
      const e1 = (c[1] - a[1]) * k, f1 = -(c[0] - a[0]) * k, e2 = -(b[1] - a[1]) * k, f2 = (b[0] - a[0]) * k, qa = a[2], qb = b[2] - qa, qc = c[2] - qa, sa = ua[0] * a[2], sb = ub[0] * b[2] - sa, sc = uc[0] * c[2] - sa, ta = ua[1] * a[2], tb = ub[1] * b[2] - ta, tc = uc[1] * c[2] - ta, TW = t.w, TH = t.h, TD = t.d;
      for (let y = y0; y <= y1; y++) { const py = y + .5 - a[1], px = x0 + .5 - a[0]; let w1 = px * e1 + py * f1 - e1, w2 = px * e2 + py * f2 - e2, inn = false, i = y * W + x0 - 1;
       for (let x = x0; x <= x1; x++) { w1 += e1; w2 += e2; i++;
        if (w1 < -1e-4 || w2 < -1e-4 || w1 + w2 > 1.0001) { if (inn) break; continue; } inn = true; const q = qa + w1 * qb + w2 * qc; if (q <= D[i]) continue; if (gh && (x + y & 1)) continue;
        const u = (sa + w1 * sb + w2 * sc) / q, v = (ta + w1 * tb + w2 * tc) / q;
        let tx = u * TW | 0, ty = v * TH | 0; if (tx < 0) tx = 0; else if (tx >= TW) tx = TW - 1; if (ty < 0) ty = 0; else if (ty >= TH) ty = TH - 1; const T = TD[ty * TW + tx]; if (T >>> 24 < 128) continue; D[i] = q; I[i] = id;
        if (L < 0) { C[i] = T; continue; }
        const l = floor(L * 12 + B4[(y & 3) << 2 | x & 3]) / 12; let r = (T & 255) * l, g = (T >> 8 & 255) * l * (.88 + .12 * min(1, l)), e = (T >> 16 & 255) * (l * .82 + .16); if (tint) { r += tint[0]; g += tint[1]; e += tint[2]; }
        C[i] = 0xff000000 | (e > 255 ? 255 : e) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); } } }
    const LX = -.42, LY = .72, LZ = .55;
    // o: yaw, open (0–1), x y z, s grandezza, sq schiacciamento, glow [r,g,b] luce che esce, lit quanta, t tempo in secondi, gh fantasma, spin del disco
    function chest(k, o) {
      const F = models()[k], A = o.open || 0, s = o.s || 1, sq = o.sq || 1, sx = s / Math.sqrt(sq), cy = cos(o.yaw || 0), sy = sin(o.yaw || 0), roll = o.roll || 0, cr = cos(roll), sr = sin(roll), la = A * 1.95, lc = cos(la), ls = sin(la), G = o.glow, lit = o.lit || 0, tint = G && lit ? G.map(v => v * lit * (k ? .7 : .22)) : null, sp = o.spin || 0;
      const flap = [A * 2.5, max(0, A * 1.15 - .1) * 2.35, max(0, A * 1.3 - .3) * 2.3, max(0, A * 1.2 - .2) * 2.4];
      const mv = (g, p) => { let [x, y, z] = p;
        if (g === 1) { const dy = y - Y, dz = z + Z; y = Y + dy * lc + dz * ls; z = -Z + dz * lc - dy * ls; }
        else if (g === 2) { const a = flap[0], d = Z - z; z = Z - d * cos(a); y += d * sin(a); } else if (g === 3) { const a = flap[1], d = z + Z; z = -Z + d * cos(a); y += d * sin(a); } else if (g === 4) { const a = flap[2], d = x + X; x = -X + d * cos(a); y += d * sin(a); } else if (g === 5) { const a = flap[3], d = X - x; x = X - d * cos(a); y += d * sin(a); }
        else if (g === 6) { const c = cos(sp), q = sin(sp), a = x * c - z * q, b = x * q + z * c; x = a; z = b; y += x * .2; }
        y *= s * sq; x *= sx; z *= sx; [x, y] = [x * cr - y * sr, x * sr + y * cr]; return [x * cy + z * sy + (o.x || 0), y + (o.y || 0), z * cy - x * sy + (o.z || 0)]; };
      const bt = BOLT[floor((o.t || 0) * 9) % 5], bt2 = BOLT[floor((o.t || 0) * 7 + 2) % 5];
      for (const f of F) {
        const P = f.p.map(p => mv(f.g, p)), Q = P.map(p => proj(p[0], p[1], p[2])), back = (Q[1][0] - Q[0][0]) * (Q[2][1] - Q[0][1]) - (Q[2][0] - Q[0][0]) * (Q[1][1] - Q[0][1]) > 0; let t = f.t; if (back) { if (!f.b) continue; t = f.b; }
        if (f.bolt) t = f.bolt === 1 ? bt : bt2;
        const a = P[0], b = P[1], c = P[3], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const n = Math.hypot(nx, ny, nz) || 1, m = (back ? -1 : 1) / n;
        const L = f.e ? -1 : f.bolt ? 1 : (f.i ? .4 : .5) + max(0, (nx * LX + ny * LY + nz * LZ) * m) * (f.i ? .2 : .72), tn = f.i || back ? tint : null, id = f.g === 6 ? 30 : f.g + 1;
        tri(Q[0], Q[1], Q[2], f.u[0], f.u[1], f.u[2], t, L, tn, id, o.gh); tri(Q[0], Q[2], Q[3], f.u[0], f.u[2], f.u[3], t, L, tn, id, o.gh); }
      if (G && lit) {   // la luce che riempie la cassa
        const w = X - .1, d = Z - .1, y = Y - .1, q = [[-w, y, d], [w, y, d], [w, y, -d], [-w, y, -d]].map(p => { const v = mv(0, p); return proj(v[0], v[1], v[2]); }), n = 16, tt = { w: n, h: 8, d: new Uint32Array(n * 8) }, tm = (o.t || 0) * 5; for (let j = 0; j < 8; j++) for (let i = 0; i < n; i++) { const v = sin(i * .9 + tm) + sin(j * 1.3 - tm * .8) + sin((i + j) * .6 + tm * .5), h = v > .9 ? 1 : v > -.4 ? .6 : .25; tt.d[j * n + i] = 0xff000000 | min(255, G[2] + (255 - G[2]) * h) << 16 | min(255, G[1] + (255 - G[1]) * h) << 8 | min(255, G[0] + (255 - G[0]) * h); }
        tri(q[0], q[1], q[2], UV[0], UV[1], UV[2], tt, -1, null, 1, o.gh); tri(q[0], q[2], q[3], UV[0], UV[2], UV[3], tt, -1, null, 1, o.gh); }
    }
    // ombra a terra, retinata
    function shadow(x, z, r, dark = .8) { const [cx, cy, q] = proj(x, 0, z), rx = r * cam.f * q, ry = rx * sin(cam.pitch) * .75; for (let y = max(0, floor(cy - ry)); y < min(Hh, cy + ry); y++) for (let X0 = max(0, floor(cx - rx)); X0 < min(W, cx + rx); X0++) { const d = ((X0 - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d < 1 && (1 - d) * 1.6 * dark > B4[(y & 3) << 2 | X0 & 3]) { const i = y * W + X0, v = C[i]; C[i] = v >>> 24 ? (v >>> 2 & 0x3f3f3f) + (v >>> 3 & 0x1f1f1f) | 0xff000000 : 0x90140c1e; } } }
    function ink() {   // contorno: fuori dal modello e dove la profondità cambia di colpo
      if (!J || J.length !== I.length) J = new Uint8Array(I.length); J.set(I); for (let y = max(0, by0 - 1); y <= min(Hh - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(W - 1, bx1 + 1); x++) { const i = y * W + x, a = J[i]; if (a === 30 || a === 40) continue; if (!a) { if (x && J[i - 1] && J[i - 1] < 30 || x < W - 1 && J[i + 1] && J[i + 1] < 30 || y && J[i - W] && J[i - W] < 30 || y < Hh - 1 && J[i + W] && J[i + W] < 30) C[i] = INK; } else if (y < Hh - 1 && J[i + W] && J[i + W] < 30 && J[i + W] !== a && abs(1 / D[i] - 1 / D[i + W]) > .22) C[i] = INK; } }
    function card(t, bk, o) { const c = cos(o.yaw), s = sin(o.yaw), w = .5 * o.s, h = .68 * o.s, P = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => proj(o.x + x * c, o.y + y * cos(cam.pitch), o.z - x * s + y * sin(cam.pitch))), f = c > 0, u = f ? UV : UV.map(([a, b]) => [1 - a, b]); tri(P[0], P[1], P[2], u[0], u[1], u[2], f ? t : bk, -1, null, 40); tri(P[0], P[2], P[3], u[0], u[2], u[3], f ? t : bk, -1, null, 40); }
    function dot(x, y, z, r, c) { const p = proj(x, y, z), n = max(1, Math.round(r * cam.f * p[2])), a = Math.round(p[0] - n / 2), b = Math.round(p[1] - n / 2); for (let j = max(0, b); j < min(Hh, b + n); j++) for (let i = max(0, a); i < min(W, a + n); i++) { const k = j * W + i; if (D[k] <= p[2]) C[k] = c; } }
    const mix = (a, b) => ((a & 0xfefefe) >>> 1) + ((b & 0xfefefe) >>> 1) | 0xff000000;
    // raggi che girano dietro la cassa; pw da 0 a 1
    function rays(c, rot, pw, X0, Y0) { if (!ang || ang.x !== X0 || ang.y !== Y0) { ang = new Uint8Array(W * Hh); ang.x = X0; ang.y = Y0; rad = new Uint8Array(W * Hh); const m = Math.hypot(W, Hh) * .62; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x; ang[i] = (Math.atan2(y - Y0, x - X0) / PI + 1) * 127.99; rad[i] = min(255, Math.hypot(x - X0, y - Y0) / m * 255); } }
      const R = rot | 0; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (I[i]) continue; const a = ang[i] + R & 31; if (a > 13) continue; const v = (1 - rad[i] / 255) * pw * 1.15, b = B4[(y & 3) << 2 | x & 3]; if (v > b) C[i] = mix(C[i], c); if (v - .62 > b * .6) C[i] = mix(C[i], c); } }
    // colonna di luce che sale dalla cassa
    function beam(c, y0, w, pw, wy = 0) { const [X0, Y0, q] = proj(0, y0, 0), hw = w * cam.f * q; for (let y = 0; y < min(Hh, Y0); y++) { const u = (Y0 - y) / Y0, W2 = hw * (1 + u * .9); for (let x = max(0, floor(X0 - W2)); x < min(W, X0 + W2); x++) { const i = y * W + x; if (I[i] && I[i] !== 30) continue; const e = 1 - abs(x - X0) / W2, v = pw * (1 - u * .75) * (.35 + e) * (.85 + .15 * sin(y * .3 + wy)); if (v > B4[(y & 3) << 2 | x & 3]) C[i] = mix(C[i], c); if (e > .55 && v - .5 > B4[(y & 3) << 2 | x & 3]) C[i] = mix(C[i], 0xffffffff); } } }
    const flash = v => { if (v <= 0) return; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (v > B4[(y & 3) << 2 | x & 3]) C[y * W + x] = 0xffffffff; };
    return { cam, size, clear, chest, card, dot, rays, beam, shadow, ink, flash, proj, flush: (dx = 0, dy = 0) => ctx.putImageData(im, dx, dy), get w() { return W; }, get h() { return Hh; } };
  }
  // sfondo: alone retinato e pavimento a scacchi in prospettiva. cols: [alto, alone, pavimento chiaro, pavimento scuro]
  function room(w, h, cols, X0, Y0, hz) {
    const [a, b, c, d] = cols.map(s => PX.rgb(s)), o = new Uint32Array(w * h), m = Math.max(w, h) * .55; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = B4[(y & 3) << 2 | x & 3], g = max(0, 1 - Math.hypot(x - X0, (y - Y0) * 1.1) / m), l = floor(g * 6 + t) / 6; let p = a, q = b, k = l;
      if (y >= hz) { const z = h * .32 / (y - hz + 1.5), u = floor((x - X0) * z / (h * .09) + 100.5) + floor(z * 5.5) & 1; p = a; q = u ? c : d; k = floor(min(1, (y - hz) / (h - hz) * 1.5 + g * .5) * 5 + t) / 5; }
      o[y * w + x] = 0xff000000 | p[2] + (q[2] - p[2]) * k << 16 | p[1] + (q[1] - p[1]) * k << 8 | p[0] + (q[0] - p[0]) * k; } return o;
  }
  window.MX_BOX3D = { scene, room, tex, u32, B4 };
})();
