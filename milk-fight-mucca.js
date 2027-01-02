/* MILKeX Games: i personaggi di Muurtal Kombat. Il corpo è la mucca modellata in Blender (milk-fight-corpo.js): una maglia unica con le ossa, le mani con le dita e la stoffa con le pieghe.
   Le pose sono quelle del gioco: qui le ossa vanno a mettersi dove dice la posa, la maglia le segue e il motore di milk-fight3d.js la trasforma in pixel.
   MX_MUCCA(R, ch, L, P, tt, attrezzi) */
(() => {
  if (window.MX_MUCCA || !window.MX_CORPO) return;
  const D = window.MX_CORPO, { sin, cos, abs, min, max, floor, PI, hypot, atan2 } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), i16 = s => new Int16Array(bytes(s).buffer);
  const J = D.ossa, BA = 0, C1 = 1, C2 = 2, TO = 3, CO = 4, TE = 5, SP = [6, 10], BR = [7, 11], AV = [8, 12], MA = [9, 13], CS = [14, 17], GA = [15, 18], PI_ = [16, 19];
  const HY = J[CS[0]][0][1], KY = 84 / (HY - J[BR[0]][0][1]);   // altezza delle anche; KY porta le quote del busto alle misure dei vestiti del gioco (spalle a -84)
  // ------------------------------------------------------------------ maglie: coordinate di pittura per ogni vertice, parte per ogni triangolo
  // parti: 0 testa davanti, 1 nuca, 2 labbra, 3 collo, 4 busto, 5 braccio, 6 mano, 7 gamba, 8 scarpa; +20 per i triangoli a cavallo della schiena
  const dist = (p, [a, b]) => { const d = b.map((v, i) => v - a[i]), t = d.reduce((s, v, i) => s + v * (p[i] - a[i]), 0) / d.reduce((s, v) => s + v * v, 0); return t; };
  const lungo = (p, l, a, b) => { const t = dist(p, J[b[l]]); return t > 0 ? 1 + t : cl(dist(p, J[a[l]]), 0, 1); };
  // ginocchia e gomiti non sono cerniere: attorno all'articolazione la maglia segue sei tratti di una curva morbida. Gli ossi aggiunti vanno da 20 in su, cinque per arto
  const NC = 6, CUR = [.52, .52, .5, .5], ARTI = [[CS[0], GA[0]], [CS[1], GA[1]], [BR[0], AV[0]], [BR[1], AV[1]]];
  const maglia = (k, rigida) => {
    const q = D[k], n = q.n, P = Float32Array.from(i16(q.P), v => v / 100), N = Float32Array.from(bytes(q.N), v => (v - 128) / 127), T = i16(q.T), M = bytes(q.M), O = q.O && bytes(q.O), Wt = q.W && Float32Array.from(bytes(q.W), v => v / 255), UV = new Float32Array(n * 2), Z = new Uint8Array(n), Q = new Float32Array(n), F = [];
    for (let i = 0; i < n && !rigida; i++) { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], w = new Float32Array(20); for (let j = 0; j < 3; j++) w[O[i * 3 + j]] += Wt[i * 3 + j];
      const l = p[2] > 0 ? 0 : 1, arm = w[BR[l]] + w[AV[l]] + w[MA[l]], leg = w[CS[l]] + w[GA[l]] + w[PI_[l]], te = w[TE]; Q[i] = 1 - arm;
      if (te > .5) { Z[i] = 0; UV[i * 2] = atan2(p[2], p[0] - 4); UV[i * 2 + 1] = p[1]; }
      else if (w[CO] > .5) { Z[i] = 3; UV[i * 2 + 1] = p[1]; }
      else if (w[MA[l]] > .55) { Z[i] = 6; UV[i * 2] = 2; }
      else if (arm > .5) { Z[i] = 5; UV[i * 2] = lungo(p, l, BR, AV); UV[i * 2 + 1] = abs(p[2]); }
      else if (leg > .5 && k !== "felpa") { Z[i] = w[PI_[l]] > .5 ? 8 : 7; UV[i * 2] = lungo(p, l, CS, GA); }
      else { Z[i] = 4; UV[i * 2] = atan2(p[2], p[0]); UV[i * 2 + 1] = (p[1] - HY) * KY; } }
    for (let i = 0; i < n && !rigida; i++) { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], w = new Map(), l = p[2] > 0 ? 0 : 1; for (let j = 0; j < 3; j++) { const o = O[i * 3 + j], v = Wt[i * 3 + j]; if (v) w.set(o, (w.get(o) || 0) + v); }
      for (const e of [l, l + 2]) { const [a, b] = ARTI[e], s = (w.get(a) || 0) + (w.get(b) || 0); if (s < .01) continue; w.delete(a); w.delete(b); const r = CUR[e], u = cl((lungo(p, l, e < 2 ? CS : BR, e < 2 ? GA : AV) - 1 + r) / (2 * r) * NC, 0, NC), j = min(NC - 1, floor(u)), osso = q => q === 0 ? a : q === NC ? b : 20 + e * (NC - 1) + q - 1; if (u - j < 1) w.set(osso(j), s * (1 - u + j)); if (u > j) w.set(osso(j + 1), s * (u - j)); }
      const L = [...w].sort((x, y) => y[1] - x[1]).slice(0, 3), t = L.reduce((s, x) => s + x[1], 0) || 1; for (let j = 0; j < 3; j++) { O[i * 3 + j] = L[j] ? L[j][0] : 0; Wt[i * 3 + j] = L[j] ? L[j][1] / t : 0; } }
    // la parte di un triangolo è quella della maggioranza dei vertici; dove cambia, le coordinate si ricalcolano per quella parte
    for (let i = 0; i < T.length; i += 3) { const v = [T[i], T[i + 1], T[i + 2]], m = D.mat[k][M[i / 3]] || "", z = v.map(a => Z[a]); let g = z[0] === z[1] || z[0] === z[2] ? z[0] : z[1]; if (/Zoccoli/.test(m)) g = 8; else if (/Mani/.test(m) && g !== 5) g = 6; else if (k === "felpa" && z.includes(5)) g = 5; else if (/Bocca/.test(m)) g = 2; else if (/Gola/.test(m)) g = 9;
      const uv = v.map(a => { const p = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], l = p[2] > 0 ? 0 : 1; return Z[a] === g || g > 5 && g !== 7 ? [UV[a * 2], UV[a * 2 + 1]] : g === 5 ? [Z[a] === 4 ? min(.3, lungo(p, l, BR, AV)) : lungo(p, l, BR, AV), abs(p[2])] : g === 4 ? [atan2(p[2], p[0]), (p[1] - HY) * KY] : g < 3 ? [atan2(p[2], p[0] - 4), p[1]] : g === 7 ? [lungo(p, l, CS, GA), 0] : [0, p[1]]; });
      if ((g === 4 || g < 2) && max(...uv.map(a => a[0])) - min(...uv.map(a => a[0])) > PI) g += 20;
      F.push({ v, g, m: M[i / 3], uv, b: [max(...uv.map(a => a[0])), min(...uv.map(a => a[0])), min(...uv.map(a => a[1]))], l: P[v[0] * 3 + 2] > 0 ? 0 : 1 }); }
    // quello che i vestiti coprono sempre non si calcola
    if (k === "corpo") { const V = F.filter(f => f.g !== 7 && f.g !== 27 && !((f.g === 4 || f.g === 24) && f.b[2] > -78)); F.length = 0; F.push(...V); }
    const U = Uint16Array.from(new Set(F.flatMap(f => f.v))), K = O && Uint8Array.from({ length: n }, (_, i) => Wt[i * 3 + 2] ? 3 : Wt[i * 3 + 1] ? 2 : 1);
    let s = 0; for (const f of F) { const [a, b, c] = f.v.map(k => P.subarray(k * 3, k * 3 + 3)); s += ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * N[f.v[0] * 3 + 2] > 0 ? 1 : -1; }
    if (rigida) for (const f of F) f.g = f.m;
    return { n, P, N, O, Q, U, K, sg: s > 0 ? 1 : -1, W: Wt, F, P2: q.P2 && Float32Array.from(i16(q.P2), v => v / 100), N2: q.N2 && Float32Array.from(bytes(q.N2), v => (v - 128) / 127), X: Array.from({ length: n }, () => new Float32Array(8)) }; };
  const CORPO = maglia("corpo"), FELPA = maglia("felpa"), JEANS = maglia("jeans"), CORNA = maglia("corna", 1), ORECCHIE = maglia("orecchie", 1), BOCCA = maglia("bocca", 1);
  // ------------------------------------------------------------------ espressioni: le stesse del modello di Blender (viso_rig.py). La bocca sono gli spostamenti dei vertici; il resto sono canali:
  // pal/giu = quanto si chiudono le palpebre (negativo: spalancate), fel = occhi ad arco che ridono, inc = palpebra inclinata (+ triste, − arrabbiata), int/est/arc/dri = sopracciglia, ore = orecchie in gradi, vx/vy = sguardo, pup = pupille. Il finale R o L vale per un lato solo
  const MOVE = {}; for (const k of ["corpo", "bocca"]) { const q = D.espr[k]; MOVE[k] = { i: i16(q.i), d: Object.fromEntries(D.espr.nomi.map((n, j) => [n, new Int8Array(bytes(q.d[j]).buffer)])) }; }
  const RIDE = { pal: 1.25, giu: 1, fel: 1 }, di = (l, o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k + l, v]));
  const VISI = {
    calmo: {}, chiusi: { pal: 1.25, giu: .9 },
    felice: { giu: .5, int: .2, est: .4, arc: .85, ore: 6 }, risata: { ...RIDE, int: .6, est: .75, arc: 1, ore: 10, man: 15 }, sorrisone: { int: .55, est: .2, arc: .9, pal: -.35, giu: .25, man: 6 }, entusiasta: { int: .8, est: .7, arc: 1, pal: -.8, ore: 14, pup: .9, man: 15 },
    sorpreso: { int: .8, est: .75, arc: 1, pal: -1, giu: -.7, ore: 16, pup: -.8, man: 16 }, pensieroso: { driR: 1, intR: -.55, estR: -.35, incR: -.25, palR: .28, intL: .35, estL: .75, arcL: 1, palL: -.1, giu: .1, vx: .75, vy: .8, oreR: -8 },
    perplesso: { intR: .8, estR: .5, arcR: 1, intL: .6, estL: -1, driL: 1, incL: .75, palL: .2, giuL: .35, palR: -.7, oreL: -14, oreR: 8 }, occhiolino: { ...di("L", RIDE), intL: -.45, estL: -.35, arcL: .5, intR: .5, estR: .6, arcR: 1, palR: -.3, oreR: 8, man: 8 },
    furbo: { pal: .3, giu: .45, incR: -.55, incL: -.6, intR: -.75, estR: .15, driR: .5, intL: -.5, estL: 1, arcL: .7, vx: .55 }, triste: { int: .82, est: -1, dri: 1, inc: 1, pal: .12, giu: .15, ore: -26, vy: -.35, pup: .6 },
    arrabbiato: { int: -1, est: .4, dri: .5, inc: -1, pal: .15, giu: .4, ore: -14, pup: -.5, man: 6 }, assonnato: { pal: .52, giu: .2, dri: 1, int: -.3, est: -.75, inc: .2, ore: -20, vy: -.25, man: 4 }, imbarazzato: { int: 1, est: -.45, dri: .7, inc: .6, pal: -.2, ore: -16, vx: -.7, vy: -.1, pup: -.4, man: 3.5 },
    linguaccia: { ...di("R", RIDE), intR: -.45, estR: -.2, arcR: .5, intL: .6, estL: .6, arcL: 1, palL: -.6, man: 10 }, fischio: { intR: .1, estR: .3, arcR: .5, intL: .5, estL: .75, arcL: 1, giu: .2, vx: .55, vy: .45, man: 5 },
    urlo: { int: -1, est: .5, dri: .3, inc: -1, pal: -.15, giu: .3, ore: -18, pup: -.6, man: 18 }, dolore: { pal: 1.1, giu: 1, int: -.6, est: -.3, dri: .4, ore: -26, man: 6 } };
  // chi lotta sta di tre quarti: il lato vicino a chi guarda è quello destro del modello
  const VISO = {}; for (const k in VISI) { const e = VISI[k], c = l => Object.fromEntries(["pal", "giu", "fel", "inc", "int", "est", "arc", "dri", "ore"].map(n => [n, e[n + l] ?? e[n] ?? 0])); VISO[k] = { R: c("R"), L: c("L"), vx: e.vx || 0, vy: e.vy || 0, pup: e.pup || 0, man: e.man || 0 }; }
  // vecchi nomi degli occhi, ancora usati dalle cinematiche
  const OCCHI = { fierce: "arrabbiato", shut: "chiusi", calm: "calmo", x: "sorpreso", hurt: "dolore" };
  window.MX_VISI = Object.keys(VISI);
  // ------------------------------------------------------------------ ossa
  const nrm = v => { const l = hypot(...v) || 1; return v.map(a => a / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((v, i) => v - b[i]), orto = (f, d) => { const k = dot(f, d); return nrm(f.map((v, i) => v - d[i] * k)); };
  const mix = (A, B, k) => A.map((v, i) => v + (B[i] - v) * k);
  // osso con la testa in h (a riposo, lungo d0, il davanti f0) portato in p, lungo d con il davanti f; ky: quanto si allunga, kr: quanto si ingrossa
  const osso = (mul, M, h, d0, f0, p, d, f, ky, kr) => { const n0 = cro(d0, f0), n = cro(d, f), L = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) L.push(ky * d[r] * d0[c] + kr * (f[r] * f0[c] + n[r] * n0[c])); const t = [0, 1, 2].map(r => p[r] - L[r * 3] * h[0] - L[r * 3 + 1] * h[1] - L[r * 3 + 2] * h[2]); return mul(M, [L[0], L[1], L[2], t[0], L[3], L[4], L[5], t[1], L[6], L[7], L[8], t[2]]); };
  // i tratti di curva fra l'osso di sopra (da p a k) e quello di sotto (da k a f): una parabola che parte e arriva lungo le ossa, spinta un po' in fuori perché l'articolazione non si assottigli
  const curva = (mul, M, B, e, p, k, f, f1, f2, ky, kr) => { const [a, b] = ARTI[e], r = CUR[e], A = mix(k, p, r), C = mix(k, f, r), m = mix(A, C, .5), K = k.map((v, i) => v + (v - m[i]) * .3), [da] = RIP[a], [db] = RIP[b];
    for (let j = 1; j < NC; j++) { const u = j / NC, t = 1 - r + 2 * r * u, P = A.map((v, i) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * K[i] + u * u * C[i]), d = nrm(A.map((v, i) => (1 - u) * (K[i] - v) + u * (C[i] - K[i]))), h = t < 1 ? mix(J[a][0], J[a][1], t) : mix(J[b][0], J[b][1], t - 1), d0 = nrm(mix(da, db, u));
      B[20 + e * (NC - 1) + j - 1] = osso(mul, M, h, d0, orto([1, 0, 0], d0), P, d, orto(mix(f1, f2, u), d), ky, kr); } };
  const lung = b => hypot(...sub(J[b][1], J[b][0])), RIP = {}; for (const b of [...BR, ...AV, ...CS, ...GA]) { const d = nrm(sub(J[b][1], J[b][0])); RIP[b] = [d, orto([1, 0, 0], d)]; }
  // pelle: ogni vertice segue fino a tre ossa. mano: 0 pugno, 1 aperta. gonfia: quanto la maglia si allarga lungo la normale; forma: ritocco della figura (y del busto → larghezza)
  function veste(m, B, aperta, forma, mv, d) {
    // l'espressione: si spostano solo i vertici della faccia
    if (d) { const P = m.P0 ||= m.P, Q = m.PV ||= new Float32Array(P.length); Q.set(aperta && m.P2 || P); for (let k = 0; k < mv.i.length; k++) { const a = mv.i[k] * 3; Q[a] += d[k * 3] / 10; Q[a + 1] += d[k * 3 + 1] / 10; Q[a + 2] += d[k * 3 + 2] / 10; } }
    const { O, W, X, U, K } = m, BF = new Float64Array(B.length * 12); if (O) for (let i = 0; i < B.length; i++) if (B[i]) BF.set(B[i], i * 12);
    const P = d ? m.PV : aperta && m.P2 || m.P, N = aperta && m.N2 || m.N;
    for (let u = 0; u < U.length; u++) { const i = U[u]; let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const a = N[i * 3], b = N[i * 3 + 1], c = N[i * 3 + 2], o = X[i]; if (forma) { const k = forma(y), q = m.Q[i]; x *= 1 + (k[0] - 1) * q; z *= 1 + (k[1] - 1) * q; }
      let X0 = 0, Y0 = 0, Z0 = 0, A = 0, E = 0, C = 0; if (O) for (let j = 0, k = K[i]; j < k; j++) { const w = W[i * 3 + j], q = O[i * 3 + j] * 12, m0 = BF[q] * w, m1 = BF[q + 1] * w, m2 = BF[q + 2] * w, m4 = BF[q + 4] * w, m5 = BF[q + 5] * w, m6 = BF[q + 6] * w, m8 = BF[q + 8] * w, m9 = BF[q + 9] * w, m10 = BF[q + 10] * w; X0 += m0 * x + m1 * y + m2 * z + BF[q + 3] * w; Y0 += m4 * x + m5 * y + m6 * z + BF[q + 7] * w; Z0 += m8 * x + m9 * y + m10 * z + BF[q + 11] * w; A += m0 * a + m1 * b + m2 * c; E += m4 * a + m5 * b + m6 * c; C += m8 * a + m9 * b + m10 * c; }
      else for (let j = 0; j < 1; j++) { const w = 1; const M = O ? B[O[i * 3 + j]] : B.length === 2 ? B[z > 0 ? 0 : 1] : B; X0 += w * (M[0] * x + M[1] * y + M[2] * z + M[3]); Y0 += w * (M[4] * x + M[5] * y + M[6] * z + M[7]); Z0 += w * (M[8] * x + M[9] * y + M[10] * z + M[11]); A += w * (M[0] * a + M[1] * b + M[2] * c); E += w * (M[4] * a + M[5] * b + M[6] * c); C += w * (M[8] * a + M[9] * b + M[10] * c); }
      o[0] = X0; o[1] = Y0; o[2] = Z0; const l = 1 / (Math.sqrt(A * A + E * E + C * C) || 1); o[3] = A * l; o[4] = E * l; o[5] = C * l; }
  }
  // disegna i triangoli; vesti[parte] = [materiale, pittura, si salta se la coordinata k, meno di, si salta se la coordinata k, più di]; f.b = [u massima, u minima, v minima]
  // via: coordinate oltre le quali un triangolo è coperto dai vestiti o tagliato
  function stendi(A, m, vesti) { const X = m.X; A.punti(X); for (const f of m.F) { const r = vesti[f.g]; if (!r || r[2] !== undefined && f.b[r[2]] < r[3] || r[4] !== undefined && f.b[r[4]] > r[5]) continue; const v = f.v; A.pelle(X[v[0]], X[v[1]], X[v[2]], f.uv, r[0], r[1], m.sg); } }

  const FUR = ["#fbf7ef", "#cfc2d6"], SHIRT = ["#f4f0e7", "#cdc4b8"], HOOF = ["#5c4c70", "#33293f"], TZ = J[TE][0];
  // altezza delle anche: con P.terra i piedi restano piantati, è il bacino che scende quando le gambe si aprono o si piegano
  const anche = (P, len, cr) => { if (!P.terra) return -90 + cr * 41; const g = (a, b) => cos(a) * len * 1.02 + cos(a - b) * len * .94; return -cl(max(g(P.legB ?? -.34, P.kneeB ?? .45), g(P.legF ?? .4, P.kneeF ?? .55)) + 11.4, 34, 100); };
  // angoli di coscia e ginocchio perché il piede arrivi in (x, h) sotto l'anca
  const passo = (x, h, len) => { const l1 = len * 1.02, l2 = len * .94, d = cl(hypot(x, h), abs(l1 - l2) + 6, l1 + l2 - .4), a = atan2(x, h) + Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [a, PI - Math.acos(cl((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1))]; };
  window.MX_PASSO = passo;
  window.MX_MUCCA = function (R, ch, L, P, tt, A) {
    const { mat, ell, limb, loft, T, RX, RY, RZ, SC, at, mul } = A, donna = L.g === "f", fur = ch.fur || FUR, F = mat(fur[0], fur[1]), S0 = mat(ch.spots[0]), S1 = mat(ch.spots[1]), hoof = mat(HOOF[0], HOOF[1], 1), m2 = c => c ? mat(c[0], c[1]) : F;
    const wrap = mat(ch.aura), top = m2(L.top), topD = mat(L.top[1]), slc = m2(L.slc), th = m2(L.thigh), sh = m2(L.shin), gold = mat("#e8b84e", "#96631c", 1), ink = mat("#241c30", "#17111f"), pinkD = mat("#a8576e"), pink = mat("#f7b6c4", "#c9788f");
    const cr = P.crouch || 0, lean = P.lean || 0, len = 45 - cr * 5.6, hipY = anche(P, len, cr), sw = sin(tt / 170), Fa = P.armFa ?? .75, Ba = P.armBa ?? .45;
    const yaw = cl(.84 + (Fa - .75) * .3 - max(0, Ba - .6) * .95 + (P.tw || 0), -.6, 1.6), rs = (v, x, z) => [x * cos(v) - z * sin(v), x * sin(v) + z * cos(v)];
    // un piede quasi a terra ci appoggia davvero: niente gambe sospese fra una posa e l'altra
    const GB = [[P.legB ?? -.34, P.kneeB ?? .45], [P.legF ?? .4, P.kneeF ?? .55]]; if (P.terra) for (const g of GB) { const y = cos(g[0]) * len * 1.02 + cos(g[0] - g[1]) * len * .94, x = sin(g[0]) * len * 1.02 + sin(g[0] - g[1]) * len * .94, su = -hipY - 11.4 - y; if (su > .3 && su < 30) { const q = passo(x, y + su - (su < 6 ? 0 : (su - 6) * 1.25), len); g[0] = q[0]; g[1] = q[1]; } }
    const HP = T(R, 0, hipY, 0), PV = RY(RZ(HP, lean * .5), yaw * .8), ar = (P.arco || 0) / 3, SCH = [0, -26, -52], piega = (M, n) => { for (let i = 0; i < n; i++) M = T(RZ(T(M, 0, SCH[i], 0), ar), 0, -SCH[i], 0); return M; }, TS = piega(RZ(HP, lean), 3), TB = RY(TS, yaw), B = [], ky = 1.1, kb = donna ? .9 : 1.04, kz = donna ? .86 : 1.06;
    B[BA] = T(PV, 0, -HY, 0); B[TO] = T(SC(TB, 1, ky, 1), 0, -HY, 0); B[C1] = mix(B[BA], B[TO], .35); B[C2] = mix(B[BA], B[TO], .7);
    // schiena raccolta (capriole): la colonna si curva un tratto alla volta, non si piega solo alle anche
    if (ar) { B[C1] = T(SC(RY(piega(RZ(HP, lean * .7), 1), yaw * .87), 1, 1 + (ky - 1) * .35, 1), 0, -HY, 0); B[C2] = T(SC(RY(piega(RZ(HP, lean * .9), 2), yaw * .94), 1, 1 + (ky - 1) * .7, 1), 0, -HY, 0); }
    // gambe
    for (const l of [0, 1]) { const near = l === 0, o = near ? 1 : -1, a = GB[l][0], bend = GB[l][1], h = J[CS[l]][0], [hx, hz] = rs(yaw * .8, h[0], h[2] * (donna ? .92 : 1)), s = a - bend, l1 = len * 1.02, l2 = len * .94;
      const p = [hx, 0, hz], k = [hx + sin(a) * l1, cos(a) * l1, hz + o * 4], f = [k[0] + sin(s) * l2, k[1] + cos(s) * l2, hz + o * 6], d1 = nrm(sub(k, p)), d2 = nrm(sub(f, k)), g = o * .22, f1 = orto([cos(a), -sin(a), g], d1), f2 = orto([cos(s), -sin(s), g], d2);
      B[CS[l]] = osso(mul, HP, h, ...RIP[CS[l]], p, d1, f1, l1 / lung(CS[l]), kb); B[GA[l]] = osso(mul, HP, J[GA[l]][0], ...RIP[GA[l]], k, d2, f2, l2 / lung(GA[l]), kb); curva(mul, HP, B, l, p, k, f, f1, f2, (l1 + l2) / (lung(CS[l]) + lung(GA[l])), kb);
      // il piede appoggia piatto quando è vicino a terra, segue la gamba nei calci
      const giu = cl((-hipY - f[1] - 8) / 26, 0, 1), an = J[PI_[l]][0]; B[PI_[l]] = T(SC(RY(RZ(T(HP, ...f), -s * (.25 + .75 * giu)), near ? .5 : .16), 1.06), -an[0], -an[1], -an[2]); }
    // braccia
    const mani = [];
    for (const l of [0, 1]) { const near = l === 0, o = near ? 1 : -1, a = near ? Ba : Fa, bend = near ? P.armBb ?? 2 : P.armFb ?? 2.15, h = J[BR[l]][0], y0 = (h[1] - HY) * ky, [sx, sz] = rs(yaw, h[0], h[2] * kz), l1 = donna ? 34 : 36, l2 = donna ? 31 : 33;
      const su = cl(a - .9, 0, 1) * 9, p = [sx, y0 - su, sz], e = [sx + sin(a) * l1, y0 - su + cos(a) * l1, sz + o * (5 + bend * 2.4) + (near ? 5 + cl(bend, 0, 2) * 3 + (P.gomito || 0) : (P.gomitoF || 0) - cl(.6 - yaw, 0, 1) * 14)], q = a + bend, w = [e[0] + sin(q) * l2, e[1] + cos(q) * l2, sz * .74 + o * bend * 1.5 + (near ? 8 + cl(bend, 0, 2) * 6 + (P.mano || 0) : (P.manoF || 0) - cl(.6 - yaw, 0, 1) * 16)], d1 = nrm(sub(e, p)), d2 = nrm(sub(w, e)), f1 = orto([cos(a), -sin(a), 0], d1), f2 = orto([cos(q), -sin(q), 0], d2);
      B[SP[l]] = T(B[TO], 0, -su * .7, 0); B[BR[l]] = osso(mul, TS, h, ...RIP[BR[l]], p, d1, f1, l1 / lung(BR[l]), kb); B[AV[l]] = osso(mul, TS, J[AV[l]][0], ...RIP[AV[l]], e, d2, f2, l2 / lung(AV[l]), kb); curva(mul, TS, B, l + 2, p, e, w, f1, f2, (l1 + l2) / (lung(BR[l]) + lung(AV[l])), kb); B[MA[l]] = osso(mul, TS, J[MA[l]][0], ...RIP[AV[l]], w, d2, f2, 1.05, 1.05); mani[l] = [w[0] + d2[0] * 11, w[1] + d2[1] * 11, w[2] + d2[2] * 11]; }
    // testa
    const nk = J[TE][0], [nx, nz] = rs(yaw, nk[0], 0), ny = (nk[1] - HY) * ky + 9, HM = RY(RZ(T(TS, nx, ny, nz), P.head || 0), .62 + cl((yaw - .84) * .22, -.25, .2)), hs = donna ? 1.08 : 1.1; B[TE] = T(SC(HM, hs), -nk[0], -nk[1], -nk[2]); B[CO] = mix(B[TO], B[TE], .4);
    // figura: vita stretta e fianchi per le donne
    const forma = donna ? (y => { const u = (y - HY) * KY; return u > 6 || u < -96 ? [1, 1] : [1 - .1 * Math.exp(-(((u + 34) / 20) ** 2)), kz - .04 - .13 * Math.exp(-(((u + 34) / 19) ** 2)) + .12 * Math.exp(-(((u - 2) / 14) ** 2))]; }) : null;
    const aperta = !!P.orb || !!P.apri, nomeV = P.viso && VISO[P.viso] ? P.viso : OCCHI[P.eye] || "calmo", E = VISO[nomeV], dv = MOVE.corpo.d[nomeV], gola = mat("#571836", "#3a0f28");
    // ------------------------------------------------------------------ colori
    const sl = L.sl, taglio = sl === 1 ? .66 : sl === 2 ? .74 : 1.84, W3 = donna ? 21 : 26, inn = L.inner ? m2(L.inner) : F, btn = L.buttons ? gold : 0, acc = ch.acc, cuff = L.cuff ? mat(L.cuff) : topD, cravatta = mat("#3f5fb0", "#253c7a");
    const cloth = (a, y) => { const c = cos(a), q = sin(a) * W3; if (y < (c < 0 ? -90 : -98)) return -1;
      if (L.belt && y > -6 && y < 3) return c > 0 && abs(q) < 5 ? gold : mat(L.belt); if (L.sash && y > -20 && y < -8) return mat(L.sash); if (L.knit && y > -7) return sin(a * 22) > .2 ? topD : 0;
      if (c > 0) { const v = (-40 - y) * .3;
        if (L.open === "v") { if (abs(q) < v) return acc === "oppenheimer" && abs(q) < 3.2 ? cravatta : inn; if (abs(q) < v + 4.5 && y < -40) return topD; if (y > -40 && abs(q) < 1) return topD; if (!L.knit && abs(y + 28) < 2.6 && abs(q - 3) < 2.4) return ink; }
        else if (L.open === "coat") { const w = 5 + max(0, -40 - y) * .12; if (abs(q) < w) return inn; if (abs(q) < w + (y < -45 ? 5 : 2.4)) return L.trim ? gold : topD; if (btn && abs(q - w - 7) < 2.2 && (((y + 200) % 19) < 4.6)) return btn; }
        else if (L.open === "vest") { if (abs(q) < v + 2) return inn; if (abs(q) < 1) return topD; if (btn && abs(q - 3) < 2.1 && y > -40 && ((y + 200) % 13) < 4) return btn; } }
      return 0; };
    const giro = L.open === "vest" ? 20.5 : 14, dietro = (a, y) => y < -90 ? -1 : cloth(PI, y), manica = (t, z) => z < giro ? top : t > taglio ? -1 : t > taglio - .12 ? cuff : 0, pelle = t => t < taglio - .14 ? -1 : 0;
    const spalle = (a, y) => y > -78 ? -1 : 0, vita = (a, y) => y < -8 ? -1 : 0, gamba = t => t > (acc === "newton" ? .96 : 9) ? sh : 0, viso = (a, y) => y > -190.5 + a * a * 15 && abs(a) < .92 ? pink : ((a - .62) / .5) ** 2 + ((y + 204) / 17) ** 2 < 1 ? S0 : 0, _ = 0;
    veste(CORPO, B, aperta, null, MOVE.corpo, dv); stendi(A, CORPO, { 0: [F, viso], 1: [F], 20: [F], 21: [F], 2: [pinkD], 9: [gola], 3: [L.collar ? mat(L.collar) : F], 4: [top, spalle, , , 2, -78], 24: [top, spalle, , , 2, -78], 5: [F, pelle, 0, taglio - .14], 6: [F], 8: [hoof] });
    veste(FELPA, B, 0, forma); stendi(A, FELPA, { 5: [slc, manica, , , 1, taglio], 24: [top, dietro], 4: [top, cloth] });
    veste(JEANS, B, 0, forma); stendi(A, JEANS, { 4: [th, vita], 24: [th, vita], 7: [th, gamba] });
    veste(CORNA, B[TE]); { const h = mat("#f6e9c8", "#b89a68"), d = mat("#8a6e4a"); stendi(A, CORNA, { 0: [h], 1: [d] }); }
    if (E.man > 1.5) { veste(BOCCA, B[TE], 0, null, MOVE.bocca, MOVE.bocca.d[nomeV]); const denti = mat("#fffdf6", "#d8cfe0"), lingua = mat("#ef8fa6", "#b9546f"); stendi(A, BOCCA, Object.fromEntries(D.mat.bocca.map((n, i) => [i, [/ingua/.test(n) ? lingua : /ent/.test(n) ? denti : gola]]))); }
    veste(ORECCHIE, ["R", "L"].map((l, i) => { const s = i ? -1 : 1, x = 8, y = -197, z = s * 23; return T(RX(T(B[TE], x, y, z), -s * E[l].ore * PI / 180), -x, -y, -z); })); stendi(A, ORECCHIE, { 0: [F], 1: [pink], 2: [S1] });
    // fascia del colore dell'aura ai polsi, come nelle palestre di pugilato
    for (const l of [0, 1]) { const j = J[MA[l]][0], d = RIP[AV[l]][0]; limb(B[AV[l]], [[j[0] - d[0] * 5, j[1] - d[1] * 5, j[2] - d[2] * 5], [j[0] + d[0] * 1, j[1] + d[1] * 1, j[2] + d[2] * 1]], [8.1, 7.8], wrap); }
    // coda
    if ((P.arco || 0) > .7) { const c = [[-12, -8, 0], [-19, -2, 4], [-18, 8, 9], [-9, 14, 13]]; limb(HP, c, [3.6, 3.2, 2.8, 2.6], F); limb(HP, [c[3], [-2, 15, 15], [6, 14, 16]], [3.4, 5.6, 1], S0); }   // nelle capriole la coda sta raccolta sotto le gambe
    else { const sx = -34 + sw * 7 - lean * 16; limb(HP, [[-13, -10, -2], [-26, -4, 0], [sx - 2, 12, 2], [sx - 4 + sw * 3, 26, 3]], [3.6, 3.2, 2.8, 2.6], F); limb(HP, [[sx - 4 + sw * 3, 25, 3], [sx - 5 + sw * 4, 33, 3], [sx - 5 + sw * 5, 43, 3]], [3.4, 5.6, 1], S0); }
    window.MX_MUCCA.testa(T(B[TE], 8, -197, 0), ch, P, tt, L, A, { E, F, S0, ink, pink, pinkD, fur });
    window.MX_MUCCA.abito && window.MX_MUCCA.abito(B, TB, PV, HP, ch, L, P, tt, A, { mani, TS, sw, cr, lean, F, m2, gold });
  };
  // punto sul davanti della stoffa: q di lato, u quota del vestito (spalle a -84); nelle coordinate a riposo dell'osso del torace
  const DAV = (() => { const t = {}; for (let u = -96; u <= 4; u += 4) for (let z = 0; z <= 28; z += 4) { let b = 0; for (let i = 0; i < FELPA.n; i++) { const y = (FELPA.P[i * 3 + 1] - HY) * KY; if (abs(y - u) < 6 && abs(abs(FELPA.P[i * 3 + 2]) - z) < 5) b = max(b, FELPA.P[i * 3]); } t[u + "," + z] = b; } return t; })();
  const petto = (u, q, d = 0) => { const a = cl(u, -96, 4), z = min(28, abs(q)), u0 = floor(a / 4) * 4, z0 = min(24, floor(z / 4) * 4), fu = (a - u0) / 4, fz = (z - z0) / 4, g = (i, j) => DAV[min(4, u0 + i * 4) + "," + (z0 + j * 4)] || 8; return [(g(0, 0) * (1 - fu) + g(1, 0) * fu) * (1 - fz) + (g(0, 1) * (1 - fu) + g(1, 1) * fu) * fz + d, HY + u / KY, q]; };
  const anello = (M, A, y, x0, rx, rz, r, m, incl = 0) => { const L = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 2 * PI; L.push([x0 + cos(a) * rx, y + cos(a) * incl, sin(a) * rz]); } A.limb(M, L, L.map(() => r), m); };
  // giacche, colletti, gonna, gioielli e quello che tengono in mano
  window.MX_MUCCA.abito = (B, TB, PV, HP, ch, L, P, tt, A, { mani, TS, sw, cr, lean, F, m2, gold }) => {
    const { mat, ell, limb, loft, T, RX, RY, RZ } = A, M = B[TO], donna = L.g === "f", kx = donna ? .86 : 1, sh = mat(SHIRT[0], SHIRT[1]), top = m2(L.top), topD = mat(L.top[1]), acc = ch.acc, C = (q, u, d) => { const p = petto(u, q, d); p[2] *= kx; return p; };
    // collo della maglia o della camicia
    if (L.open === "round") anello(M, A, HY - 95 / KY, 2, 13.5, 13, 2.2, mat(L.cuff), 4); else if (L.knit) anello(M, A, HY - 97 / KY, 2, 13, 13, 3.6, top, 3.4); else if (L.collar) anello(M, A, HY - 99 / KY, 2, 12, 11.4, 3.4, mat(L.collar), 3); else anello(M, A, HY - 99 / KY, 2, 11.6, 11, 3, acc === "newton" ? sh : L.inner ? sh : top, 3);
    // punte del colletto e risvolti: seguono il petto
    if (L.open === "v" || L.open === "vest") for (const s of [-1, 1]) { limb(M, [C(s * 5, -95, 1), C(s * 9, -86, 2.4), C(s * 7.5, -78, 1.6)], [3, 3.6, .8], sh); if (!L.knit && L.open === "v") { limb(M, [C(s * 12, -95, -.6), C(s * 13, -80, -1), C(s * 9, -62, -.8), C(s * 2, -42, -.2)], [1.6, 3, 2.6, .8], top); } }
    if (L.open === "coat") for (const s of [-1, 1]) limb(M, [C(s * 11, -95, -.6), C(s * 12, -80, -1), C(s * 10, -58, -.8), C(s * 7, -40, -.2)], [1.4, 2.8, 2.4, .8], L.trim ? mat(L.trim, "#96631c") : top);
    const cr0 = cr * 20;
    if (L.tails) { const l = (L.front ? 58 : 46) - cr0, sy = sw * 2 - lean * 20 - cr * 5, g0 = L.front ? .42 : 1.7, tr = L.trim ? gold : 0, k = donna ? .92 : 1; loft(PV, [[-9, -1, 21 * k, 25 * k], [3, -1, 23.5 * k, 28.5 * k], [l * .4, sy * .3 - 2, 27 * k, 33 * k], [l * .8, sy * .8 - 3, 30 * k, 36 * k], [l, sy - 3, 31 * k, 37 * k]], 22, m2(L.tails), (a, y) => tr && (y > l - 4 || a < g0 + .13 || a > 2 * PI - g0 - .13) ? tr : sin(a * 7 + 1) > .93 && y > 12 ? topD : 0, g0, 2 * PI - g0, 1); }
    if (L.skirt) { const d = 40, aF = P.legF ?? .4, aB = P.legB ?? -.34, fx = sin(min(1, aF)) * d, bx = sin(max(-.9, aB)) * d, cx = (fx + bx) / 2, rr = abs(fx - bx) / 2 + 18, hy = d * min(cos(min(1.1, abs(aF))), 1) * .35 + d * .62, S = mat(L.skirt[1]);
      loft(RZ(HP, lean * .3), [[-10, 0, 20, 21], [4, cx * .15, 23, 25], [hy * .6, cx * .6, 24 + (rr - 22) * .6, 26], [hy, cx + sw, rr + 2, 27]], 24, m2(L.skirt), (a, y) => y > hy - 4 ? mat("#cfd6f2") : sin(a * 9) > .8 && y > 0 ? S : 0, 0, 2 * PI, 1); }
    switch (acc) {
      case "tesla": case "schrodinger": { const w = acc === "tesla" ? mat("#ffffff", "#c9c2d8") : mat("#d8403c", "#8a1e26"); for (const s of [-1, 1]) limb(M, [C(s * 1.5, -87, 3), C(s * 6, -88, 3.4), C(s * 10, -87, 2.6)], [1.6, 3.6, 4], w); ell(M, ...C(0, -87, 4), 2.6, 2.8, 2.4, w); break; }
      case "newton": for (const [u, r] of [[-93, 8], [-85, 8.6], [-76, 7.4], [-67, 6]]) { for (const s of [-1, 0, 1]) ell(M, ...C(s * r * .6, u + abs(s) * 1.5, 1.6), 3.4, 4.6, r * .5, sh); } break;
      case "curie": ell(M, ...C(0, -92, 2), 2.4, 3.2, 3.2, mat("#ffd36b", "#a8741c", 1)); break;
      case "meitner": for (let i = -4; i <= 4; i++) ell(M, ...C(i * 3.4, -82 - abs(i) * 2.6, 1.8), 2, 2, 2, mat("#ffffff", "#c7bfd8", 1)); for (const s of [-1, 1]) limb(M, [C(s * 3, -95, 1.6), C(s * 8, -90, 2), C(s * 11, -84, 1.2)], [2.4, 3, .8], sh); break;
      case "noether": ell(M, ...C(0, -78, 2), 2.2, 3, 2.8, mat("#ffd36b", "#a8741c", 1)); for (const s of [-1, 1]) limb(M, [C(s * 9, -94, 1), C(s * 5, -86, 1), C(0, -80, 1.2)], [.7, .7, .7], gold); break;
    }
    const h = mani[1];
    if (P.orb) { const r = P.orb.r, c = mat(P.orb.col, P.orb.col, 0, 1); ell(TS, h[0] + 8, h[1], h[2] + 6, r, r, r, c, (u, v) => u * u + v * v < .34 ? mat("#ffffff", "#ffffff", 0, 1) : 0); for (let i = 0; i < 6; i++) { const a = tt / 90 + i * 1.047, d = r * 1.9 + sin(tt / 60 + i) * 4; ell(TS, h[0] + 8 + cos(a) * d, h[1] + sin(a) * d * .8, h[2] + 6 + sin(a + 1) * d * .6, 3, 3, 3, c); } }
    else if (!P.fist) {
      if (acc === "curie") { const Q = T(TS, h[0], h[1] - 9, h[2]); limb(Q, [[0, 8, 0], [0, -8, 0]], [4.6, 4.2], mat("#7dffb0", "#2fa86a", 0, 1), t => t > .72 ? mat("#dff5ff", "#9fb8cc") : 0); limb(Q, [[0, -12, 0], [0, -15, 0]], [3.4, 3.4], mat("#8a5a34")); }
      if (acc === "newton") { const Q = T(TS, h[0] + 1, h[1] - 14, h[2]); ell(Q, 0, 0, 0, 8.4, 7.8, 8.4, mat("#e83a3a", "#8e1626", 1)); limb(Q, [[0, -6, 0], [2, -12, 0]], [1.4, 1.4], mat("#5a3a20")); ell(Q, 6, -11, 0, 5, 2.4, 3, mat("#6ab04a", "#2f6a2a")); }
    }
  };
  // ------------------------------------------------------------------ capelli: ciocche pettinate sul cranio. a: angolo attorno alla testa (0 davanti, ± verso i lati), e: altezza (0 occhi, 1,57 cima)
  const cr = (a, e, k = 1) => [1 + cos(e) * cos(a) * 22.5 * k, -6 - sin(e) * 27 * k, cos(e) * sin(a) * 24 * k];
  function ciocca(A, M, m, a0, e0, a1, e1, r, su = 1.12, fin = 1.04, on = 0) { const L = [], R = []; for (let i = 0; i <= 4; i++) { const u = i / 4; L.push(cr(a0 + (a1 - a0) * u + sin(u * 6) * on, e0 + (e1 - e0) * u, 1 + (su - 1) * sin(min(1, u * 1.3) * PI * .5) * (1 - u * .4) + (fin - 1) * u)); R.push(max(.5, r * (u < .3 ? .7 + u : ((1 - u) / .7) ** .7))); } A.limb(M, L, R, m); }
  const calotta = (A, M, h, buco, k = 1) => A.ell(M, 1, -6, 0, 23.6 * k, 28 * k, 25 * k, h, (u, v, w) => buco(u, v, w) ? -1 : 0);
  // ricciolo a molla che scende
  const molla = (A, M, m, x, y, z, l, R, r, f = 0) => { const L = [], n = 14; for (let i = 0; i <= n; i++) { const u = i / n, a = u * l / R * 1.1 + f; L.push([x + cos(a) * R * .7, y + u * l, z + sin(a) * R * .7]); } A.limb(M, L, L.map((_, i) => i === n ? r * .5 : r), m); };
  const occhiali = (A, M, ink) => { for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 2 * PI; L.push([28.6 - abs(cos(a)) * 1.4 - (cos(a) * s > 0 ? 1.6 : 0), -2 + sin(a) * 9.2, s * 11 + cos(a) * 9]); } A.limb(M, L, L.map(() => 1.25), ink); A.limb(M, [[25, -3, s * 20], [14, -4, s * 24.6], [1, -4, s * 26]], [1.2, 1.2, 1.2], ink); } A.limb(M, [[28.6, -4, -2.4], [29.4, -5, 0], [28.6, -4, 2.4]], [1.2, 1.2, 1.2], ink); };
  const H1 = n => { const s = sin(n * 127.1 + 31.7) * 43758.5; return s - floor(s); };
  const CAPELLI = {
    einstein(A, M, tt) { const h = A.mat("#f7f4ee", "#b9b2c6"), d = A.mat("#dcd5e2", "#988fae"); calotta(A, M, d, (u, v) => u > .35 && v > -.62 || v > .3); for (let i = 0; i < 46; i++) { const a = .75 + H1(i) * (PI - .75), s = i & 1 ? 1 : -1, e = -.35 + H1(i + 50) * 1.6, k = 1.28 + H1(i + 90) * .22, o = sin(tt / 170 + i) * .03; ciocca(A, M, i % 3 ? h : d, s * a, e, s * (a + .22 + o), e + (H1(i + 7) - .35) * .5, 4.6, k, k + .12, .07); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ciocca(A, M, i & 1 ? d : h, s * (.12 + i * .16), .92, s * (.5 + i * .3), 1.35 - i * .1, 4, 1.25, 1.42, .05);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) A.limb(M, [[37 - i * 1.2, 14.6, s * (1.5 + i * 2.6)], [38 - i * 1.6, 18, s * (3 + i * 3)], [35 - i * 2, 22, s * (4.4 + i * 3.4)]], [1.6, 2.4, .5], i & 1 ? d : h); },
    curie(A, M) { const h = A.mat("#7a5840", "#3d291f"), d = A.mat("#5c402f", "#2c1c15"); calotta(A, M, d, (u, v, w) => u > .32 && v > -.6 - w * w * -.3 || v > .42); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) ciocca(A, M, i & 1 ? h : d, s * (.1 + i * .13), .86 - i * .06, s * (1.5 + i * .17), .5 + i * .06, 3.8, 1.2, 1.05, .04); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; A.limb(M, [[-13 + cos(a) * 3, -32 + sin(a) * 2, sin(a) * 3], [-14 + cos(a) * 10, -40, sin(a) * 10], [-15 + cos(a + .8) * 8, -34, sin(a + .8) * 9]], [2.4, 4, 2.6], i & 1 ? h : d); } A.ell(M, -14, -37, 0, 8.5, 8, 8.5, h); for (const s of [-1, 1]) A.limb(M, [[14, -10, s * 21], [12, 2, s * 23.6], [13.5, 11, s * 22]], [1.5, 1.3, .4], h); },
    newton(A, M) { const h = A.mat("#f3ead8", "#b3a392"), d = A.mat("#d9cbb4", "#8f7f70"); calotta(A, M, d, (u, v) => u > .3 && v > -.6); for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) ciocca(A, M, i & 1 ? h : d, s * .04, 1.0 + i * .06, s * (1.1 + i * .22), .15 + i * .02, 4.4, 1.3, 1.16, .06); for (let i = 0; i < 8; i++) molla(A, M, i & 1 ? h : d, 9 - i * 5.2, -12 + (i % 3) * 2, s * (25 - max(0, i - 3) * 4.6), 42 + (i % 2) * 5, 5.2, 3.5, i); } },
    oppenheimer(A, M, tt, ink, l) { const h = A.mat("#4a382c", "#241913"), t = A.mat("#a08e68", "#5e5038"); calotta(A, M, h, (u, v) => u > .1 && v > -.7 || v > .3); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) ciocca(A, M, h, s * (1.05 + i * .3), .5, s * (1.2 + i * .32), -.25, 3, 1.1, 1.04);
      const Q = A.RZ(A.T(M, 0, -24, 0), -.08); A.loft(Q, [[-1.5, 0, 26, 25], [0, 0, 39, 36], [2, 0, 40, 37], [3.4, 0, 25, 24]], 26, t); A.loft(Q, [[-24, 0, .5, .5], [-22.5, 0, 13, 9], [-23.5, 0, 19, 17], [-18, 0, 22.5, 21.5], [0, 0, 25.5, 25]], 24, t, (a, y) => y > -9 && y < -1 ? A.mat("#3a2f2a", "#211a18") : 0);
      const p = A.mat("#7a4a28", "#43260f", 1); A.limb(M, [[36, 19, l * 7], [46, 25, l * 11], [50, 25, l * 12]], [1.7, 1.9, 2.4], p); A.ell(M, 51, 20, l * 12.4, 4.6, 6.2, 4.6, p, (u, v) => v < -.72 ? A.mat("#ff9a4a", "#c8501a", 0, 1) : 0); for (let i = 0; i < 3; i++) A.ell(M, 53 + sin(tt / 170 + i * 2) * 3, 9 - i * 8, l * 13, 3 + i * .8, 2.6 + i * .6, 3, A.mat("#d8d2e2", "#a59db4")); },
    tesla(A, M, tt) { const h = A.mat("#40354f", "#1a1424"), d = A.mat("#2e2540", "#120d1a"); calotta(A, M, d, (u, v) => u > .32 && v > -.6 || v > .36); for (const s of [-1, 1]) for (let i = 0; i < 10; i++) ciocca(A, M, i & 1 ? h : d, s * .05, .82 + i * .09, s * (1.15 + i * .2), .32 + i * .02, 3.6, 1.18, 1.05, .02); for (const s of [-1, 1]) A.limb(M, [[38, 16, s * .8], [37.4, 17.4, s * 6], [33, 19.4, s * 12]], [1.7, 2.3, .5], d);
      if (floor(tt / 82) % 3 === 0) { const z = A.mat("#bfe6ff", "#6fb8ff", 0, 1); A.limb(M, [[-20, -36, 10], [-28, -44, 10], [-20, -48, 10], [-30, -60, 10]], [1.6, 1.6, 1.6, .8], z); } },
    noether(A, M, tt, ink) { const h = A.mat("#6b4a36", "#35221a"), d = A.mat("#50362a", "#261711"); calotta(A, M, d, (u, v) => u > .28 && v > -.55); for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) ciocca(A, M, i & 1 ? h : d, s * (.02 + i * .05), 1.12, s * (1 + i * .19), -.62 - (i % 3) * .06, 4.2, 1.22, 1.16 - (i > 8 ? .05 : 0), .02); } for (let i = -5; i <= 5; i++) ciocca(A, M, i & 1 ? h : d, i * .12, 1.05, i * .17, .5 + abs(i) * .012, 3.2, 1.12, 1.09); occhiali(A, M, ink); },
    schrodinger(A, M, tt, ink) { const h = A.mat("#6e4d3a", "#36241b"), d = A.mat("#523728", "#281911"); calotta(A, M, d, (u, v) => u > .3 && v > -.62 || v > .3); for (let i = 0; i < 9; i++) ciocca(A, M, i & 1 ? h : d, .5, .84 + i * .09, 1.25 + i * .2, .36 + i * .03, 3.8, 1.16, 1.05, .02); for (let i = 0; i < 11; i++) ciocca(A, M, i & 1 ? h : d, .5 - i * .03, .82 + i * .07, -1 - i * .19, .42 + i * .03, 4, 1.24, 1.08, .03); for (let i = 0; i < 6; i++) ciocca(A, M, i & 1 ? d : h, .42 - i * .13, .8, .1 - i * .22, 1.35, 4.2, 1.3, 1.12, .04); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) ciocca(A, M, i & 1 ? h : d, s * (1 + i * .28), .7, s * (1.2 + i * .28), -.22, 3.4, 1.1, 1.03); occhiali(A, M, ink); },
    meitner(A, M) { const h = A.mat("#cfc8d8", "#857b98"), d = A.mat("#aca3ba", "#665c7a"); calotta(A, M, d, (u, v) => u > .3 && v > -.58 || v > .45); for (const s of [-1, 1]) for (let i = 0; i < 10; i++) ciocca(A, M, i & 1 ? h : d, s * .1, .85 + i * .07, s * (1.7 + i * .13), .1 + i * .02, 4, 1.24, 1.08, .09); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; A.limb(M, [[-23, 2, 0], [-29, 2 + cos(a) * 8, sin(a) * 8], [-25, 2 + cos(a + .9) * 9, sin(a + .9) * 9]], [3, 3.6, 2.4], i & 1 ? h : d); } } };
  // dov'è la mano della posa, per le cinematiche: x avanti, y in alto da terra, z verso chi guarda
  window.MX_MUCCA.mano = (L, P, near) => { const donna = L.g === "f", ky = 1.1, kz = donna ? .86 : 1.06, l = near ? 0 : 1, o = near ? 1 : -1, cr = P.crouch || 0, le = P.lean || 0, hip = anche(P, 45 - cr * 5.6, cr), Fa = P.armFa ?? .75, Ba = P.armBa ?? .45, a = near ? Ba : Fa, b = near ? P.armBb ?? 2 : P.armFb ?? 2.15, yaw = cl(.84 + (Fa - .75) * .3 - max(0, Ba - .6) * .95 + (P.tw || 0), -.6, 1.6), h = J[BR[l]][0], X = h[0] * cos(yaw) - h[2] * kz * sin(yaw), Z = h[0] * sin(yaw) + h[2] * kz * cos(yaw), l1 = donna ? 34 : 36, l2 = (donna ? 31 : 33) + 11;
    const x = X + sin(a) * l1 + sin(a + b) * l2, y = (h[1] - HY) * ky - cl(a - .9, 0, 1) * 9 + cos(a) * l1 + cos(a + b) * l2; return [x * cos(le) - y * sin(le), -hip - (x * sin(le) + y * cos(le)), Z * .74 + o * b * 1.5]; };
  // viso, capelli e accessori; l'origine è al centro della testa, x avanti
  const BROW = { einstein: "#e9e4ee", meitner: "#8f889a", newton: "#c9bca6", curie: "#4e3527" };
  const EC = [18.6, -11.5, 11.6], ER = [6.4, 8.2, 7.1], gradi = PI / 180;
  window.MX_MUCCA.testa = (M0, ch, P, tt, L, A, { E, F, S0, ink, pinkD, fur }) => {
    const { mat, ell, limb } = A, M = A.SC(A.T(M0, 2.4, 8.9, 0), .945), bianco = mat("#ffffff", "#d5cce6"), iride = mat("#7ea653", "#4a6e36"), luce = mat("#ffffff", "#ffffff", 0, 1), donna = L.g === "f", b = mat(BROW[ch.acc] || "#35231c");
    for (const s of [-1, 1]) ell(M0, 36, 11.5, s * 7, 3, 3.6, 3.2, ink);   // narici
    for (const s of [-1, 1]) { const e = s > 0 ? E.R : E.L, lid = s > 0 ? S0 : F, [x, y] = EC, z = EC[2] * s;
      // occhio: iride, pupilla e riflesso scorrono sulla superficie
      if (P.eye === "x") { ell(M, x, y, z, ...ER, bianco); limb(M, [[x + 5.4, y - 5, z - 5], [x + 6.6, y + 5, z + 5]], [1.7, 1.7], ink); limb(M, [[x + 5.4, y - 5, z + 5], [x + 6.6, y + 5, z - 5]], [1.7, 1.7], ink); }
      else { const gu = P.guarda ?? -.55, cz = .3 * s + (E.vx + gu > 0 ? 1.8 : 1.4) * (E.vx + gu) * (E.vx ? 1 : 1), cy = E.vy > 0 ? -3 * E.vy * (1 - e.fel) : -2.6 * E.vy * (1 - e.fel), pg = 1 + (E.pup > 0 ? .16 : .34) * E.pup;
        ell(M, x, y, z, ...ER, bianco, (u, v, w) => { if (u < 0) return 0; const Y = v * ER[1] - cy, Z = w * ER[2] - cz; return ((Y + 2.9) / 2) ** 2 + ((Z - 1.8) / 1.7) ** 2 < 1 ? luce : (Y / 4.3) ** 2 + (Z / 3.4) ** 2 < pg * pg ? ink : (Y / 5.76) ** 2 + (Z / 4.8) ** 2 < 1 ? iride : 0; });
        // palpebre: scorrono sull'occhio attorno all'asse di lato; il bordo si curva ad arco, si inclina verso il naso o verso fuori
        const k = cl(e.pal, -1, 1), su = k < 0 ? 60 + 27 * k : 60 + 59 * k, ar = (k < 0 ? 22 + 10 * k : 22 * (1 - k)) + (e.fel ? 40 * e.fel : 0) - (e.inc ? 15 * abs(e.inc) : 0), S1 = su - 27 * e.fel, q = cl(e.giu, -1, 1), S2 = (q > 0 ? 33 + 28 * q : 33 + 13 * q) + 27 * e.fel, a2 = -40 * e.fel, inc = 34 * e.inc * s, orlo = donna ? 11 : 8;
        ell(M, x, y, z, ER[0] + .75, ER[1] + .75, ER[2] + .75, lid, (u, v, w) => { const a = atan2(w, u), c = 1 - cos(cl(a, -1.05, 1.05)) * 1.5, t = Math.acos(cl(-v, -1, 1)) / gradi, g = S1 + ar * c + inc * sin(a); if (t < g) return u > -.1 && t > g - orlo ? ink : 0; return 180 - t < S2 + a2 * c ? 0 : -1; });
        if (donna && k < .9) limb(M, [[x + 1.4, y - 6.4 + k * 4, z + s * 6.4], [x - 1, y - 9.4 + k * 5, z + s * 10]], [1.2, .7], ink); }
      // sopracciglio: una pennellata di cui si muovono la punta interna, quella esterna e l'arco
      const B = [], R = []; for (let i = 0; i <= 6; i++) { const t = .1 + i / 6 * 1.02, u = min(1, t), f = u * u * (3 - 2 * u), x0 = 25.6 - 2.4 * u - 6.6 * u * u, y0 = -23.9 - 3.2 * u + 4.4 * u * u, z0 = 4.2 + 14.6 * u; let dy = (e.int > 0 ? -7.4 * (1 - u) ** 1.8 : -7.5 * (1 - f)) * e.int + (e.est > 0 ? -6 * f : -5.6 * u ** 1.4) * e.est + e.arc * (-4 * sin(PI * u) + .3) + e.dri * (-23.6 - y0); B.push([x0 + max(0, dy) * .18, y0 + dy, s * (z0 - (e.int < 0 ? 1.3 * (1 - f) * -e.int : 0))]); R.push((donna ? .72 : 1) * [2.2, 2.6, 2.7, 2.6, 2.3, 1.7, .9][i]); }
      limb(M, B, R, b); }
    CAPELLI[ch.acc] && CAPELLI[ch.acc](A, M0, tt, ink, P.pipa || 1);
  };
})();
