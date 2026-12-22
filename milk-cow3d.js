/* MILKeX: Mimì e Mumù in pixel 3D, con lo stesso motore di Muurtal Kombat (milk-fight3d.js): solidi veri, sei toni con la retinatura, controluce e contorno scuro.
   Le pose sono quelle di milk-cow.js (passo, sdraiata, brucare, muggire…) e i fotogrammi già fatti si riusano, così costano quasi niente.
   I vestiti restano disegni: quelli sul corpo diventano la stoffa del corpo 3D, gli altri si appoggiano nel punto giusto.
   MX_COW3 → { frame, item } */
(() => {
  if (window.MX_COW3 || !window.MX_F3D) return;
  const { sin, cos, abs, max, min, round, floor, PI, hypot } = Math, F3 = window.MX_F3D;
  const lerp = (a, b, k) => a + (b - a) * k;
  const YAW = .5, PITCH = -.16;   // di tre quarti: si vedono gli occhi, il fianco e un po' di schiena

  // macchie nello spazio del corpo: x avanti, y in basso, z verso chi guarda; colore 0 = a (arancione), 1 = b (viola)
  const SP = [[-13, -5, 8, 7.6, 0], [4, -9.5, 7, 6.4, 1], [-2.5, 7.5, 8.5, 4.6, 1], [12.5, 3.5, 8, 4.4, 0], [-9, -10, -7, 6, 1], [8, -8, -7, 6, 0], [-19, 2, 0, 5, 1], [0, 3, -10, 6, 0]];
  const wob = (x, y, z) => 1 + .16 * sin(x * .9 + z * .7) + .13 * sin(y * 1.1 - x * .5);
  const spot = (x, y, z) => { const w = wob(x, y, z); for (const s of SP) { const a = x - s[0], b = y - s[1], c = (z - s[2]) * .8, r = s[3] * w; if (a * a + b * b + c * c < r * r) return s[4] + 1; } return 0; };

  // stoffa: il vestito disegnato di lato (coordinate del corpo) diventa il colore di ogni punto del corpo
  const CW = 150, CHH = 104, CS = 3.2; let ccv = null;
  function cloth(fit, t, A) {
    if (!fit || !fit.body) return null;
    if (!ccv) { ccv = document.createElement("canvas"); ccv.width = CW; ccv.height = CHH; }
    const c = ccv.getContext("2d", { willReadFrequently: true }); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, CW, CHH); c.setTransform(CS, 0, 0, CS, CW / 2, 52); c.save(); try { fit.body(c, t); } catch { } c.restore();
    const d = c.getImageData(0, 0, CW, CHH).data, hx = v => (min(255, round(v / 36) * 36)).toString(16).padStart(2, "0"), M = new Map();
    return (x, y) => { const X = round(x * CS + CW / 2), Y = round(y * CS + 52); if (X < 0 || Y < 0 || X >= CW || Y >= CHH) return 0; const i = (Y * CW + X) * 4; if (d[i + 3] < 140) return 0;
      const k = d[i] / 36 + .5 << 10 | d[i + 1] / 36 + .5 << 5 | d[i + 2] / 36 + .5; let m = M.get(k); if (!m) { m = A.mat("#" + hx(d[i]) + hx(d[i + 1]) + hx(d[i + 2])); M.set(k, m); } return m; };
  }

  function legAng(p, o, s, front) {
    if (s.air) { const a = s.air; return front ? [.2 + .9 * max(0, a) - .3 * max(0, -a), .4 * max(0, a)] : [-.5 - .6 * max(0, -a), .3 * max(0, -a)]; }
    const walk = s.walk || 0, sw = sin(p + o) * .42 * walk, lift = max(0, cos(p + o)) * .45 * walk, cr = s.crouch || 0, L = s.lie || 0;
    return [lerp(sw - (front ? cr * .35 : -cr * .6), front ? -1.45 : 1.35, L), lerp((front ? -lift : lift * .7) - cr * (front ? .6 : -1), front ? 1.55 : -1.65, L)];
  }

  // tutto il corpo; ph: fase 0..1 dei movimenti che si ripetono (coda, respiro, campanella). Rende i punti che servono ai vestiti
  function build(M0, A, s, o) {
    const { mat, ell, limb, box, T, RX, RY, RZ, SC, at } = A, p = o.pal, W = 2 * PI, ph = o.ph * W, dead = o.dead, astro = o.astro;
    const M = RY(RX(M0, o.pitch === undefined ? PITCH : o.pitch), o.yaw === undefined ? YAW : o.yaw), std = p.m === PAL.m, milk = std ? mat(p.m, "#c9b7cf") : mat(p.m), or = mat(p.a), vi = mat(p.b), CL = [0, or, vi], pink = mat("#f7b6c4", "#c9788f"), pinkD = mat("#a8576e"), ink = mat("#241c30", "#17111f"), hoof = mat("#5c4c70", "#33293f", 1), horn = mat("#f6e9c8", "#b89a68"), hornD = mat("#8a6e4a"), white = mat("#ffffff", "#d5cce6"), glint = mat("#ffffff", "#ffffff", 0, 1);
    const bone = mat("#f4eddd", "#b3a78f"), boneD = mat("#d8cdb6", "#93876f"), hole = mat("#1d1726", "#120d1a");
    const bob = s.air ? 0 : abs(sin(s.p)) * .9 * (s.walk || 0), lie = s.lie || 0, by = -24 + lie * 11 + (s.crouch || 0) * 3 - bob, br = 1 + sin(ph) * .014, P = { by };
    // zampe: lontane e vicine
    const ly = by + 6; for (const [x, z, off, front, far] of [[-12.4, -5.6, PI, 0, 1], [10.6, -5.2, 0, 1, 1], [-12.4, 5.6, 0, 0, 0], [10.6, 5.2, PI, 1, 0]]) {
      const [a1, a2] = legAng(s.p, off, s, front), l = 7.7, kx = x + sin(a1) * l, ky = ly + cos(a1) * l, fx = kx + sin(a2) * l, fy = ky + cos(a2) * l, zz = z + (lie ? (z > 0 ? 1 : -1) * lie * 1.6 : 0);
      if (dead) { limb(M, [[x, ly - 3, z], [kx, ky, zz]], [1.5, 1.2], bone); limb(M, [[kx, ky, zz], [fx, fy - 1.4, zz]], [1.35, 1.05], boneD); ell(M, kx, ky, zz, 1.8, 1.7, 1.7, bone); ell(M, fx + .5, fy - 1, zz, 2.5, 1.5, 2, bone); }
      else {
        const boot = astro && o.boots ? mat("#dfe4f5", "#9298bd") : 0;
        limb(M, [[x, ly - 1.5, z], [kx, ky, zz], [fx, fy - 2.6, zz]], [front ? 3.6 : 4.1, 2.5, 2.35], milk, boot ? q => q > 1.42 ? boot : 0 : null);
        ell(RZ(T(M, fx + .3, fy - 1.7, zz), -a2 * .5), 0, 0, 0, 3.1, 2.1, 2.7, boot ? mat("#6b6f92", "#3f4262") : hoof); if (boot) { const u = .5, qx = lerp(kx, fx, u), qy = lerp(ky, fy - 2.6, u); ell(RZ(T(M, qx, qy, zz), -a2), 0, 0, 0, 3.1, 1.1, 3.1, mat("#ff9a4c", "#b8511a")); }
      }
      const q0 = at(M, x, ly, z), q1 = at(M, kx, ky, zz), q2 = at(M, fx, fy, zz); (far ? P.far || (P.far = []) : P.near || (P.near = [])).push([q0, q1, q2, front ? 4.4 : 4.6]);
    }
    // coda con il ciuffo
    const sw = sin(ph) * .5 + sin(ph * 2) * .12, tail = []; for (let k = 0; k <= 7; k++) { const u = k / 7; tail.push(astro ? [-17 - u * 13, by - 5 - u * 4 + sin(u * 5 + ph) * 2.4 * u, sin(ph + u * 3) * 2 * u] : [-17.5 - sin(u * 2.2) * 4.6 - lie * u * 5, by - 5.5 + u * (15 - lie * 8), sw * 9 * u * (1 - lie * .6)]); }
    if (dead) tail.forEach(([x, y, z], k) => ell(M, x, y, z, 1.6 - k * .1, 1.5 - k * .1, 1.5 - k * .1, k & 1 ? boneD : bone));
    else { limb(M, tail, tail.map((_, k) => 1.45 - k * .06), milk); const e = tail[7], q = tail[5]; const dx = e[0] - q[0], dy = e[1] - q[1], dz = e[2] - q[2], n = 1 / (hypot(dx, dy, dz) || 1); limb(M, [e, [e[0] + dx * n * 2, e[1] + dy * n * 2, e[2] + dz * n * 2], [e[0] + dx * n * 5, e[1] + dy * n * 5, e[2] + dz * n * 5]], [1.7, 2.6, .7], vi); }
    // corpo: tre volumi che si fondono, con le macchie (o la stoffa) prese dalla posizione nello spazio
    const B = SC(T(M, 0, by, 0), 1, br, 1); P.b = [at(B, 0, 0, 8), at(B, 1, 0, 8), at(B, 0, 1, 8)];
    if (dead) {
      for (let k = 0; k <= 12; k++) { const u = k / 12; ell(B, -17 + u * 32, -8 - sin(u * PI) * 2.2, 0, 1.9, 2.1, 2.1, k & 1 ? boneD : bone); }
      for (let k = 0; k < 6; k++) for (const z of [-1, 1]) { const x = -6.5 + k * 3.7, r = 8.8 - abs(k - 3) * .7; let q = null; const R = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * 2.5; R.push([x + i * .35, -8 + (1 - cos(a)) * r * .92, z * sin(a) * r * .9]); } limb(B, R, R.map(() => .95), k & 1 ? boneD : bone); }
      ell(B, -14, -4.5, 0, 4.6, 4.6, 6.4, bone, (u, v, w) => abs(w) > .55 && u * u + v * v < .12 ? hole : 0); ell(B, 11.5, -4, 0, 3, 5, 5.8, bone);
    } else {
      const cl = cloth(o.fit, o.t, A), pt = (cx, cy, cz, rx, ry, rz) => (u, v, w) => { const x = cx + u * rx, y = cy + v * ry, z = cz + w * rz; if (cl) { const m = cl(x, y); if (m) return m; } return CL[spot(x, y, z)]; };
      const vol = (...e) => ell(B, ...e, milk, pt(...e)); vol(0, -.6, 0, 18.6, 11, 10.4); vol(9.4, -1.4, 0, 10.4, 11.2, 9.8); vol(-10.6, -1, 0, 9.9, 10.9, 10.2);
      if (lie < .5) { ell(B, -6.5, 9.4, 0, 4.9, 3.9, 5.2, pink); for (const z of [-2.2, 2.2]) for (const x of [-8.4, -4.8]) ell(B, x, 12.8, z, 1, 1.8, 1, pink); }
      if (astro) { const g = mat("#c3c9e2", "#7d83ab"), g2 = mat("#eef1fc", "#a9afd0"), d = mat("#6f55b8"); for (const z of [-3.7, 3.7]) { limb(B, [[-9.6, -14.4, z], [5, -14.4, z]], [4.1, 4.1], g, q => q > .44 && q < .56 ? d : q > .9 ? g2 : 0); ell(B, -14.4, -14.4, z, 2.6, 2.3, 2.3, mat("#8d93b4", "#4c5073")); } ell(B, 1.6, -14.6, 8, 1.3, 1.3, .9, mat("#ff9a4c", "#ff9a4c", 0, 1)); ell(B, -6, -14.6, 7.9, 1.1, 1.1, .9, o.led ? mat("#8dffb4", "#8dffb4", 0, 1) : mat("#3d7a55"));
        const st = []; for (let i = 0; i <= 7; i++) { const a = -.5 + i / 7 * 2.4; st.push([5.6 + sin(i / 7 * PI) * 1.6, -cos(a) * 11.6, sin(a) * 10.6]); } limb(B, st, st.map(() => 1), d); }
    }
    // collo, collare e testa
    const gz = s.graze || 0, mo = s.moo || 0, hx = 22 - gz * 1.5, hy = by - 7.4 + gz * 10.4 - mo * 3, hr = -.12 + gz * 1.05 - mo * .45, N0 = [11, by - 3.6, 0], N1 = [hx - 3, hy + 1, 0]; P.n0 = at(M, 12, by - 3, 0); P.n1 = at(M, hx - 4, hy, 0);
    if (dead) for (let k = 0; k <= 4; k++) { const u = k / 4; ell(M, lerp(14, hx - 3, u), lerp(by - 6, hy + 1, u), 0, 1.9, 1.9, 2, k & 1 ? boneD : bone); }
    else {
      limb(M, [N0, N1], [7.6, 5.9], milk);
      if (astro) { const c = mat("#eef1fc", "#8d93b4"); const R = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * W; R.push([15.2 + cos(a) * 4.6, by - 4.2 + cos(a) * 6.8 * .72 + 0, sin(a) * 8.4]); } limb(M, R, R.map(() => 1.7), c, q => floor(q) % 4 === 1 ? mat("#ff9a4c", "#b8511a") : 0); }
      else if (!o.bare) { const u = .52, cx = lerp(N0[0], N1[0], u), cy = lerp(N0[1], N1[1], u), an = Math.atan2(N1[1] - N0[1], N1[0] - N0[0]), R = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * W; R.push([cx - sin(an) * cos(a) * 6.7, cy + cos(an) * cos(a) * 6.7, sin(a) * 6.9]); } limb(M, R, R.map(() => 1.25), mat("#5a3aa8", "#301c66"));
        const g = sin(ph * 2) * .6 + sin(s.p || 0) * 1.1 * (s.walk || 0), bx = cx - sin(an) * 7 + 2.6 + g, bY = cy + cos(an) * 7 + 1.6, gold = mat("#ffc24a", "#a8641c", 1); ell(M, bx, bY, 1.6, 2.9, 3, 2.9, gold, (a, b) => abs(b - .3) < .12 ? mat("#a3611a") : 0); ell(M, bx, bY + 2.8, 1.8, 1, .9, 1, mat("#a3611a")); }
    }
    const HD = RY(RZ(T(M, hx, hy, 0), hr), o.bare ? .12 : .26), hk = astro ? .8 : 1, H = SC(HD, astro ? 1.12 : 1.24); P.h = [at(H, 0, 0, 0), at(H, 1, 0, 0), at(H, 0, 1, 0)]; P.eye = at(H, 6.3, -2.7, 4); P.c = at(H, 2.5, -2.4, 0);
    const blink = o.blink || (s.closed || 0) > .5, jaw = mo * 2.4 + (s.chew ? max(0, sin(ph * 6)) * .8 : 0);
    if (dead) {
      for (const z of [-1, 1]) limb(H, [[.4, -6.4, z * 3], [-.6, -9.6, z * 5.4], [1.6, -12.2, z * 5.6], [5, -13, z * 4.4]], [1.5, 1.3, 1, .5], bone, q => q > 1.4 ? boneD : 0);
      ell(H, 2.2, -2, 0, 6.6, 6.2, 5.6, bone, (u, v, w) => { const a = (u - .42) / .34, b = (v + .06) / .36, c = (abs(w) - .72) / .46; return a * a + b * b + c * c < 1 ? hole : 0; }); limb(H, [[4.4, 0, 0], [9.4, 2.6, 0]], [4.2, 3.2], bone);
      for (const z of [-1, 1]) { ell(H, 11.9, 2, z * 1.5, .9, 1.2, .9, hole); if (!blink) ell(H, 5.6, -2.4, z * 4.4, 1, 1, 1, mat("#f0884a", "#f0884a", 0, 1)); }
      limb(H, [[1.6, 4 + jaw * .4, 0], [8.8, 6.6 + jaw, 0]], [2, 1.5], boneD); for (let i = 0; i < 4; i++) ell(H, 6 + i * 1.5, 5.4 + i * .3, 2.3, .55, .9, .6, white);
      return P;
    }
    const iris = mat("#8a63d8", "#5a3aa8"), ear = o.ear ? .35 : 0, era = std ? mat(p.m, "#b9a4c2") : mat(p.m);
    for (const z of [-1, 1]) {
      const E = RX(T(H, -2, -4.2, z * 5.4), z * (.2 + ear * (z > 0 ? 1 : 0) + mo * .3)); ell(RY(E, z * .35), 0, 0, z * 4, 1.9, 2.5, 4.7, era, (u, v, w) => u > .2 && v * v + w * w < .5 ? pink : 0);
      limb(H, [[.2, -6.6, z * 3], [-.2, -6.6 - 2.8 * hk, z * 5 * hk], [1.4 * hk, -6.6 - 5.2 * hk, z * 5.2 * hk], [3.2 * hk, -6.6 - 6.4 * hk, z * 4.4 * hk]], [1.75, 1.5, 1.05, .5], horn, q => q < .55 ? hornD : 0);
    }
    ell(H, 1.6, -1.8, 0, 6.8, 7.1, 6.5, milk, (u, v, w) => { const a = (u - .3) / .75, b = (v + .3) / .62, c = (w - .85) / .55; return a * a + b * b + c * c < 1 || u < -.2 && v < .5 && w > -.8 ? vi : 0; });
    if (jaw > .3) { ell(H, 7, 5.6 + jaw * .5, 0, 3.9, 2.2, 3.8, pinkD); ell(H, 7.4, 5.4 + jaw * .3, 0, 3.6, 1.5, 3.2, mat("#7a3b48")); }
    ell(H, 4.6, .2, 0, 4.6, 4.2, 4, milk); ell(H, 7.4, 2.6, 0, 4.9, 3.7, 5.1, pink, (u, v, w) => jaw <= .3 && u > .05 && abs(v - .52 + w * w * .62) < .1 && abs(w) < .86 ? pinkD : 0);
    for (const z of [-1, 1]) {
      ell(H, 11.4, 1.3, z * 2.1, .95, 1.15, .95, ink); ell(H, 3.6, 2.6, z * 5, 1.5, 1.2, 1, mat("#f79aa6", "#d37188"));
      if (blink) limb(H, [[5.4, -3, z * 3 - 1.8], [6.6, -1.6, z * 3.4], [5, -2.8, z * 3 + 2.2]], [.7, .75, .7], ink);
      else { ell(H, 4.8, -2.9, z * 3.5, 2.3, 3.1, 2.6, white); ell(H, 5.9, -2.6, z * 3.6, 1.75, 2.75, 2.05, ink, (u, v) => v > .5 ? iris : 0); ell(H, 7.1, -3.9, z * 3.6 + .5, .95, 1, .95, glint); limb(H, [[4.4, -5.8, z * 4.6], [3.4, -7, z * 5.9]], [.6, .35], ink); }
    }
    // ciuffo
    if (!(o.fit && (o.fit.head || o.fit.kxHat))) for (const [x, y, z, r] of [[1.4, -8.2, 0, 2.7], [3.8, -7.4, 1.4, 2.2], [3.6, -7.5, -1.6, 2.1], [5.5, -6, .2, 1.7]]) ell(H, x, y, z, r, r * .84, r, or);
    return P;
  }

  const CACHE = new Map(), LIM = matchMedia("(pointer:coarse)").matches ? 110 : 190, ids = new WeakMap(); let nid = 0; const idOf = f => { if (!f) return 0; let i = ids.get(f); if (!i) ids.set(f, i = ++nid); return i; };
  const PAL = { m: "#fbf7ef", a: "#f0884a", b: "#7b4fd6" }, q = (v, n) => round((v || 0) * n);
  const NP = 26, FT = 118;   // fotogrammi del ciclo lento e quanto durano
  /* cell: [x, y, w, h] in unità; R: pixel per unità. Rende { c, dx, dy, P }: la tela e dove metterla dentro la cella, più i punti proiettati per i vestiti */
  function frame(t, s, dead, astro, fit, cell, R) {
    const pal = fit && fit.pal || PAL, ph = floor(t / FT) % NP, blink = (s.closed || 0) <= .5 && t % 4700 < 150, ear = t % 6100 > 5900, walk = (s.walk || 0) > .03, body = fit && fit.body;
    const pq = walk ? ((round((s.p || 0) / (2 * PI) * 18) % 18) + 18) % 18 : 0, S = { p: pq / 18 * 2 * PI, walk: walk ? q(s.walk, 6) / 6 : 0, lie: q(s.lie, 14) / 14, crouch: q(s.crouch, 12) / 12, graze: q(s.graze, 14) / 14, moo: q(s.moo, 8) / 8, air: s.air ? q(s.air, 8) / 8 : 0, chew: s.chew ? 1 : 0, closed: s.closed };
    const boots = !(fit && fit.legs), bare = !!(fit && (fit.neck || fit.neckBack)), led = t % 1200 < 600;
    const key = [R.toFixed(2), dead ? 1 : 0, astro ? 1 : 0, pal.m, pal.a, pal.b, body ? idOf(body) : 0, fit && (fit.head || fit.kxHat) ? 1 : 0, bare ? 1 : 0, boots ? 1 : 0, ph, blink ? 1 : 0, ear ? 1 : 0, pq, S.walk, S.lie, S.crouch, S.graze, S.moo, S.air, S.chew, (s.closed || 0) > .5 ? 1 : 0, astro && led ? 1 : 0].join();
    let f = CACHE.get(key); if (f) { CACHE.delete(key); CACHE.set(key, f); return f; }
    const ax = -cell[0] * R, ay = -cell[1] * R; let P;
    const b = F3.prop(cell[2] * R, cell[3] * R, ax, ay, R, (M, A) => { P = build(M, A, S, { ph: ph / NP, pal, dead, astro, fit, t, blink, ear, bare, boots, led }); }, { th: 2.1 });
    f = { c: b.c, dx: round(ax - b.ax), dy: round(ay - b.ay), P, S }; CACHE.set(key, f); if (CACHE.size > LIM) CACHE.delete(CACHE.keys().next().value); return f;
  }
  // una mucca piccola vista dall'alto (Muurvivor): dir "d" verso chi guarda, "u" di spalle, "r" di lato; f: passo 0-3; zoccoli in (ax, ay)
  const VIEW = { d: [1.42, -.42], u: [-1.72, -.6], r: [.28, -.42] };
  function mini(v, dir, f, size, ax, ay, R) {
    const [yaw, pitch] = VIEW[dir], s = { p: f * PI / 2, walk: f ? 1 : 0 }, fit = v && v.coat ? Object.assign({}, v, { body(c) { c.fillStyle = v.coat; c.fillRect(-13, -14, 40, 30); c.fillStyle = v.coat2 || v.coat; c.fillRect(-15, -14, 2, 30); c.fillRect(-13, 4, 40, 1.6); } }) : v; let P;
    const b = F3.prop(size, size, ax, ay, R, (M, A) => { P = build(M, A, s, { ph: .2, pal: v && v.pal || PAL, fit, t: 900, yaw, pitch }); }, { th: 2 }), c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(b.c, round(ax - b.ax), round(ay - b.ay));
    if (v && v.kxHat) { const h = document.createElement("canvas"); h.width = h.height = size; const y = h.getContext("2d", { willReadFrequently: true }), z = R * 1.25; y.translate(P.h[0][0] - 1.5 * z, P.h[0][1]); y.scale(z, z); try { v.kxHat(y, 900); } catch { } y.setTransform(1, 0, 0, 1, 0, 0); const im = y.getImageData(0, 0, size, size), D = im.data; for (let i = 3; i < D.length; i += 4) D[i] = D[i] > 95 ? 255 : 0; y.putImageData(im, 0, 0); x.drawImage(h, 0, 0); }
    return c;
  }
  window.MX_COW3 = { mini, frame, clear: () => CACHE.clear() };
})();
