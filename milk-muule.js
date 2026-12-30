// Muulecole: rompicapo a combinazioni nel mondo di MILKeX, con Mimì e Mumù.
// Il file ha tre parti: le regole (MUULE_ENGINE, senza grafica: le usa anche chi verifica i livelli), i livelli, la grafica.
function MUULE_ENGINE() {
  // direzioni: 0 giù, 1 sinistra, 2 su, 3 destra. La gravità è una di queste
  const DX = [0, -1, 0, 1], DY = [1, 0, -1, 0];
  // pezzi speciali: laser orizzontale, laser verticale, supernova, buco nero, neutrino
  const LH = 1, LV = 2, NOVA = 3, BH = 4, NU = 5;
  const rnd = S => { let a = S.r = (S.r + 0x6D2B79F5) | 0; a = Math.imul(a ^ a >>> 15, a | 1); a ^= a + Math.imul(a ^ a >>> 7, a | 61); return ((a ^ a >>> 14) >>> 0) / 4294967296; };
  const ri = (S, n) => rnd(S) * n | 0;
  const GEO = new Map();
  // per ogni forma e gravità: ordine dal basso e casella «sopra» (le caselle mancanti si saltano)
  function geo(S) {
    const key = S.w + "/" + S.hole.join(""); let G = GEO.get(key); if (G) return G; G = []; const { w, h, N, hole } = S;
    for (let g = 0; g < 4; g++) {
      const at = i => (i % w) * DX[g] + (i / w | 0) * DY[g], order = [...Array(N).keys()].filter(i => !hole[i]).sort((a, b) => at(b) - at(a)), up = new Int16Array(N).fill(-1);
      for (const i of order) { let x = i % w, y = i / w | 0; for (; ;) { x -= DX[g]; y -= DY[g]; if (x < 0 || y < 0 || x >= w || y >= h) break; if (!hole[y * w + x]) { up[i] = y * w + x; break; } } }
      G.push({ order, up });
    }
    GEO.set(key, G); return G;
  }
  const nb = (S, i, d) => { const x = i % S.w + DX[d], y = (i / S.w | 0) + DY[d]; if (x < 0 || y < 0 || x >= S.w || y >= S.h) return -1; const j = y * S.w + x; return S.hole[j] ? -1 : j; };
  const piece = (S, c, o) => ({ id: ++S.id, c, s: 0, t: 0, u: 0, e: 0, ...o });
  const colOf = p => p && !p.t && p.s !== BH ? p.c : -1;

  function start(L, seed) {
    const w = L.w, h = L.h, N = w * h, S = { L, w, h, N, hole: [], b: [], ice: [], lock: [], worm: new Int16Array(N).fill(-1), exit: [], p: Array(N).fill(null), g: L.g0 || 0, r: seed | 0, id: 0, mv: L.n, turn: 0, score: 0, casc: 0, left: { ...L.goal }, milk: 0, sp: 0, pair: 0, over: 0, moldHit: 0 };
    for (let i = 0; i < N; i++) {
      S.hole[i] = L.m[i] === "#" ? 1 : 0; const o = L.o ? L.o[i] : "."; S.b[i] = "123".includes(o) ? { k: "rock", hp: +o } : o === "m" ? { k: "mold" } : o === "b" ? { k: "box" } : o === "p" ? { k: "prism", lit: 0 } : null;
      S.ice[i] = L.i ? +L.i[i] || 0 : 0; S.lock[i] = L.l && L.l[i] === "l" ? 1 : 0; S.exit[i] = L.x && L.x.includes(i) ? 1 : 0;
    }
    (L.wh || []).forEach(([a, b]) => { S.worm[a] = b; S.worm[b] = a; });
    if (L.p) { for (let i = 0; i < N; i++) { const ch = L.p[i], k = "012345".indexOf(ch), q = "HVNBU".indexOf(ch); if (k >= 0) S.p[i] = piece(S, k); else if (q >= 0) S.p[i] = piece(S, L.pc ? L.pc[i] | 0 : 0, { s: q + 1 }); } (L.pe || []).forEach(([a, b]) => { S.pair++; S.p[a].e = S.p[b].e = S.pair; }); }
    else {
      for (let k = 0; k < 300; k++) {
        for (let i = 0; i < N; i++) S.p[i] = S.hole[i] || S.b[i] ? null : piece(S, ri(S, L.c));
        for (let i = 0; i < N; i++) for (let t = 0; S.p[i] && matchAt(S, i) && t < 30; t++) S.p[i].c = ri(S, L.c);
        if (!groups(S).length && moves(S, 1).length) break;
      }
      if (L.milk) { const top = geo(S)[S.g].order.filter(i => geo(S)[S.g].up[i] < 0 && S.p[i] && !S.lock[i]); for (let k = 0; k < Math.min(L.milk, L.goal.milk) && top.length; k++) { const i = top.splice(ri(S, top.length), 1)[0]; S.p[i] = piece(S, -1, { t: 1 }); S.sp++; } }
      dress(S);
    }
    if (S.left.empty != null) S.left.empty = remain(S);
    return S;
  }
  const remain = S => { let n = 0; for (let i = 0; i < S.N; i++) n += (S.p[i] ? 1 : 0) + (S.b[i] && (S.b[i].k !== "prism" || !S.b[i].lit) ? 1 : 0); return n; };
  // uranio e coppie entangled: pezzi normali che ricevono una proprietà, finché servono all'obiettivo
  function dress(S) {
    const L = S.L, plain = () => { const o = []; for (let i = 0; i < S.N; i++) { const p = S.p[i]; if (p && !p.t && !p.s && !p.u && !p.e && !S.lock[i]) o.push(i); } return o; };
    if (L.uran) { let on = S.p.filter(p => p && p.u).length; const P = plain(); while (on < Math.min(L.uran, S.left.uran) && P.length) { S.p[P.splice(ri(S, P.length), 1)[0]].u = L.half || 8; on++; } }
    if (L.ent) { let on = S.p.filter(p => p && p.e).length / 2; const P = plain(); while (on < Math.min(L.ent, S.left.ent) && P.length > 1) { const a = P.splice(ri(S, P.length), 1)[0], b = P.splice(ri(S, P.length), 1)[0]; S.pair++; S.p[a].e = S.p[b].e = S.pair; on++; } }
  }

  // ---------------------------------------------------------------- combinazioni
  function matchAt(S, i) {
    const { w, h, p, hole } = S, c = colOf(p[i]); if (c < 0) return false; const x = i % w, y = i / w | 0, q = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && !hole[Y * w + X] && colOf(p[Y * w + X]) === c;
    let n = 1; for (let k = 1; q(x - k, y); k++) n++; for (let k = 1; q(x + k, y); k++) n++; if (n > 2) return true;
    n = 1; for (let k = 1; q(x, y - k); k++) n++; for (let k = 1; q(x, y + k); k++) n++; if (n > 2) return true;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (q(x + a, y) && q(x, y + b) && q(x + a, y + b)) return true;
    return false;
  }
  function groups(S) {
    const { w, h, N, p } = S, C = new Int8Array(N), par = new Int16Array(N).fill(-1), F = []; for (let i = 0; i < N; i++) C[i] = S.hole[i] ? -1 : colOf(p[i]);
    const add = (cells, kind) => F.push({ cells, kind });
    for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const c = C[y * w + x]; let k = x + 1; if (c >= 0) while (k < w && C[y * w + k] === c) k++; if (c >= 0 && k - x > 2) add(Array.from({ length: k - x }, (_, j) => y * w + x + j), "h"); x = k; }
    for (let x = 0; x < w; x++) for (let y = 0; y < h;) { const c = C[y * w + x]; let k = y + 1; if (c >= 0) while (k < h && C[k * w + x] === c) k++; if (c >= 0 && k - y > 2) add(Array.from({ length: k - y }, (_, j) => (y + j) * w + x), "v"); y = k; }
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const i = y * w + x, c = C[i]; if (c >= 0 && C[i + 1] === c && C[i + w] === c && C[i + w + 1] === c) add([i, i + 1, i + w, i + w + 1], "q"); }
    if (!F.length) return F;
    const root = a => { while (par[a] !== a) a = par[a]; return a; };
    for (const f of F) { for (const i of f.cells) if (par[i] < 0) par[i] = i; for (const i of f.cells) { const a = root(f.cells[0]), b = root(i); if (a !== b) par[b] = a; } }
    const M = new Map(); for (const f of F) { const r = root(f.cells[0]); let g = M.get(r); if (!g) M.set(r, g = { cells: new Set(), H: 0, V: 0, q: 0, c: C[r] }); f.cells.forEach(i => g.cells.add(i)); if (f.kind === "h") g.H = Math.max(g.H, f.cells.length); else if (f.kind === "v") g.V = Math.max(g.V, f.cells.length); else g.q = 1; }
    return [...M.values()].map(g => ({ c: g.c, cells: [...g.cells], s: Math.max(g.H, g.V) > 4 ? BH : g.H > 2 && g.V > 2 ? NOVA : g.H > 3 ? LH : g.V > 3 ? LV : g.q ? NU : 0 }));
  }
  const free = (S, i) => i >= 0 && S.p[i] && !S.lock[i];
  const swp = (S, a, b) => { const t = S.p[a]; S.p[a] = S.p[b]; S.p[b] = t; };
  const combo = (p, q) => p.s && q.s || p.s === BH && !q.t || q.s === BH && !p.t;
  function valid(S, a, b) {
    if (!free(S, a) || !free(S, b)) return false; if (combo(S.p[a], S.p[b])) return true;
    swp(S, a, b); const ok = matchAt(S, a) || matchAt(S, b); swp(S, a, b); return ok;
  }
  const near = (S, a, b) => S.worm[a] === b || [0, 1, 2, 3].some(d => nb(S, a, d) === b);
  function moves(S, max = 999) {
    const o = []; for (let i = 0; i < S.N && o.length < max; i++) { if (!free(S, i)) continue; for (const d of [0, 3]) { const j = nb(S, i, d); if (j >= 0 && valid(S, i, j)) o.push([i, j]); } const j = S.worm[i]; if (j > i && !near2(S, i, j) && valid(S, i, j)) o.push([i, j]); } return o;
  }
  const near2 = (S, a, b) => [0, 1, 2, 3].some(d => nb(S, a, d) === b);

  // ---------------------------------------------------------------- effetti
  const goal = (S, k) => { if (S.left[k] > 0) S.left[k]--; };
  const snap = S => ({ p: S.p.map(p => p && { ...p }), b: S.b.map(b => b && { ...b }), ice: [...S.ice], lock: [...S.lock], g: S.g, score: S.score, left: { ...S.left }, mv: S.mv });
  const ctx = S => ({ S, q: [], done: new Uint8Array(S.N), hb: new Uint8Array(S.N), pr: new Uint8Array(S.N), clear: [], fx: [], made: [], n: 0 });
  function hitBlock(X, i) {
    const S = X.S, b = S.b[i]; if (!b || X.hb[i]) return; if (b.k === "prism") return; X.hb[i] = 1;
    if (b.k === "rock") { b.hp--; X.fx.push({ k: "rock", i, hp: b.hp }); if (b.hp > 0) return; S.b[i] = null; if (!b.pb) goal(S, "rock"); S.score += 20; }
    else if (b.k === "mold") { S.b[i] = null; S.moldHit = 1; goal(S, "mold"); X.fx.push({ k: "mold", i }); S.score += 20; }
    else if (b.k === "box") {   // la misura: vivo (pezzo speciale) o no (pezzo qualunque), 50 e 50
      const live = rnd(S) < .5; S.b[i] = null; goal(S, "box"); S.p[i] = piece(S, ri(S, S.L.c), { s: live ? [LH, LV, NOVA, NU][ri(S, 4)] : 0 }); X.done[i] = 1; X.made.push(i); X.fx.push({ k: "box", i, live }); S.score += 30;
    }
  }
  function hit(X, i) {
    const S = X.S; if (i < 0 || S.hole[i] || X.done[i]) return; if (S.b[i]) return hitBlock(X, i); const p = S.p[i]; if (!p || p.t) return; X.done[i] = 1;
    if (S.lock[i]) { S.lock[i] = 0; goal(S, "lock"); X.fx.push({ k: "lock", i }); S.score += 10; return; }
    S.p[i] = null; X.n++; S.score += 10 * Math.min(6, S.casc || 1); X.clear.push({ i, p }); if (p.s !== BH) goal(S, "c" + p.c);
    if (S.ice[i]) { S.ice[i]--; if (!S.ice[i]) goal(S, "ice"); X.fx.push({ k: "ice", i }); }
    if (p.u) { goal(S, "uran"); X.fx.push({ k: "uran", i }); }
    if (p.e) { const j = S.p.findIndex(q => q && q.e === p.e); if (j >= 0) { goal(S, "ent"); X.fx.push({ k: "ent", i, j }); S.lock[j] = 0; X.q.push(() => { X.done[j] = 0; hit(X, j); }); } }
    if (p.s) X.q.push(() => act(X, i, p.s, p.c));
  }
  function beam(X, i, d) {
    const S = X.S, F = { k: "beam", i, d, n: 0 }; X.fx.push(F); let x = i % S.w, y = i / S.w | 0;
    for (; ;) { x += DX[d]; y += DY[d]; if (x < 0 || y < 0 || x >= S.w || y >= S.h) break; F.n++; const j = y * S.w + x; if (S.hole[j]) continue;
      if (S.b[j] && S.b[j].k === "prism") { if (!X.pr[j]) { X.pr[j] = 1; if (!S.b[j].lit) { S.b[j].lit = 1; goal(S, "prism"); S.score += 50; } X.fx.push({ k: "prism", i: j }); X.q.push(() => { beam(X, j, (d + 1) % 4); beam(X, j, (d + 3) % 4); }); } break; }
      hit(X, j); }
  }
  function area(X, i, r) { const S = X.S, x = i % S.w, y = i / S.w | 0; X.fx.push({ k: "nova", i, r }); for (let Y = y - r; Y <= y + r; Y++) for (let Q = x - r; Q <= x + r; Q++) if (Q >= 0 && Y >= 0 && Q < S.w && Y < S.h) hit(X, Y * S.w + Q); }
  function suck(X, i, c) { const S = X.S, to = []; for (let j = 0; j < S.N; j++) if (colOf(S.p[j]) === c) to.push(j); X.fx.push({ k: "bh", i, to }); to.forEach(j => { hit(X, j); }); }
  function common(S) { const n = [0, 0, 0, 0, 0, 0]; S.p.forEach(p => { const c = colOf(p); if (c >= 0) n[c] += 1 + (S.left["c" + c] > 0 ? 6 : 0); }); return n.indexOf(Math.max(...n)); }
  // il neutrino attraversa tutto e va dove serve all'obiettivo
  function target(X) {
    const S = X.S, L = S.left, A = [], ok = i => !X.done[i] && !X.hb[i] && !S.hole[i]; const take = f => { for (let i = 0; i < S.N; i++) if (ok(i) && f(i)) A.push(i); return A.length; };
    const b = k => i => S.b[i] && S.b[i].k === k;
    if (!(L.prism > 0 && take(i => S.b[i] && S.b[i].k === "prism" && !S.b[i].lit && !X.pr[i])) && !(L.uran > 0 && take(i => S.p[i] && S.p[i].u)) && !(L.ent > 0 && take(i => S.p[i] && S.p[i].e)) && !(L.mold > 0 && take(b("mold"))) && !(L.box > 0 && take(b("box"))) && !(L.rock > 0 && take(b("rock"))) && !(L.lock > 0 && take(i => S.lock[i])) && !(L.ice > 0 && take(i => S.ice[i] && S.p[i] && !S.p[i].t))) {
      if (L.milk > 0) { const up = geo(S)[S.g].up; for (let i = 0; i < S.N; i++) if (ok(i) && !(S.p[i] && S.p[i].t) && up[i] >= 0 && S.p[up[i]] && S.p[up[i]].t) A.push(i); }
      if (!A.length) take(i => S.p[i] && !S.p[i].t && L["c" + S.p[i].c] > 0); if (!A.length) take(i => S.p[i] && !S.p[i].t || S.b[i] && S.b[i].k !== "prism");
    }
    return A.length ? A[ri(S, A.length)] : -1;
  }
  function fly(X, i, s) {
    const S = X.S, j = target(X); if (j < 0) return; X.fx.push({ k: "fly", i, j, s });
    if (S.b[j] && S.b[j].k === "prism") { X.pr[j] = 1; if (!S.b[j].lit) { S.b[j].lit = 1; goal(S, "prism"); } X.fx.push({ k: "prism", i: j }); } else hit(X, j);
    if (s) X.q.push(() => act(X, j, s, 0));
  }
  function act(X, i, s, c) {
    if (s === LH) { beam(X, i, 1); beam(X, i, 3); } else if (s === LV) { beam(X, i, 0); beam(X, i, 2); } else if (s === NOVA) area(X, i, 1); else if (s === BH) suck(X, i, common(X.S)); else if (s === NU) fly(X, i, 0);
  }
  function run(X) { for (let k = 0; k < X.q.length; k++) X.q[k](); X.q.length = 0; }
  function doCombo(X, a, b) {   // a è il pezzo mosso, b la casella d'arrivo (i pezzi sono già scambiati)
    const S = X.S; let p = S.p[b], q = S.p[a]; const kill = i => { const o = S.p[i]; S.p[i] = null; X.done[i] = 1; X.clear.push({ i, p: o }); if (o.s !== BH) goal(S, "c" + o.c); if (S.ice[i]) { S.ice[i]--; if (!S.ice[i]) goal(S, "ice"); } S.score += 20;
      if (o.u) goal(S, "uran"); if (o.e) { const j = S.p.findIndex(z => z && z.e === o.e); if (j >= 0) { goal(S, "ent"); X.fx.push({ k: "ent", i, j }); S.lock[j] = 0; X.q.push(() => { X.done[j] = 0; hit(X, j); }); } } };
    if (p.s === BH && q.s === BH) { kill(a); kill(b); X.fx.push({ k: "bang", i: b }); for (let i = 0; i < S.N; i++) { hit(X, i); hitBlock(X, i); } return; }
    if (p.s === BH || q.s === BH) {
      const bi = p.s === BH ? b : a, oi = p.s === BH ? a : b, o = S.p[oi]; kill(bi); if (!o.s) return suck(X, bi, o.c);
      const to = []; for (let j = 0; j < S.N; j++) if (colOf(S.p[j]) === o.c) { to.push(j); if (!S.p[j].s) S.p[j].s = o.s === LH || o.s === LV ? (ri(S, 2) ? LH : LV) : o.s; } X.fx.push({ k: "bh", i: bi, to }); to.forEach(j => hit(X, j)); return;
    }
    const s = p.s, t = q.s, las = v => v === LH || v === LV; kill(a); kill(b);
    if (s === NU || t === NU) { const o = s === NU ? t : s; if (o === NU) { fly(X, a, 0); fly(X, b, 0); fly(X, b, 0); } else { hit(X, b); fly(X, b, o); } return; }
    if (s === NOVA && t === NOVA) return area(X, b, 2);
    const B = i => { for (let d = 0; d < 4; d++) beam(X, i, d); };
    if (las(s) && las(t)) return B(b);
    X.fx.push({ k: "nova", i: b, r: 1 }); beam(X, b, 0); beam(X, b, 2); beam(X, b, 1); beam(X, b, 3);   // laser e supernova: tre righe e tre colonne
    const x = b % S.w, y = b / S.w | 0; for (const [q2, r2, d1, d2] of [[x - 1, y, 0, 2], [x + 1, y, 0, 2], [x, y - 1, 1, 3], [x, y + 1, 1, 3]]) if (q2 >= 0 && r2 >= 0 && q2 < S.w && r2 < S.h) { const i = r2 * S.w + q2; hit(X, i); beam(X, i, d1); beam(X, i, d2); }
  }

  // ---------------------------------------------------------------- caduta: un passo per volta, così la grafica li anima tutti insieme
  function tick(S, E, T) {
    const { order, up } = geo(S)[S.g], mv = [], neu = [], L = S.L, dead = new Uint8Array(S.N), w = S.w; let any = false;
    for (let k = order.length - 1; k >= 0; k--) { const i = order[k], u = up[i]; dead[i] = u >= 0 && (S.b[u] || S.p[u] && S.lock[u] || !S.p[u] && dead[u]) ? 1 : 0; }
    const moved = new Uint8Array(S.N);
    for (const i of order) {
      if (S.p[i] || S.b[i]) continue; const u = up[i]; let from = -1;
      if (u >= 0 && S.p[u] && !S.lock[u] && !moved[u]) from = u;
      else if (u < 0) { if (L.still) continue; let q; if (L.milk && S.sp < L.goal.milk && S.p.filter(p => p && p.t).length < L.milk && rnd(S) < .2) { q = piece(S, -1, { t: 1 }); S.sp++; } else q = piece(S, ri(S, L.c)); S.p[i] = q; moved[i] = 1; neu.push(i); any = true; continue; }
      else if (dead[i]) {   // sopra è bloccato: si scivola di lato
        const g = S.g, x = i % w - DX[g], y = (i / w | 0) - DY[g], px = DY[g], py = DX[g]; for (const s of (T & 1 ? [1, -1] : [-1, 1])) { const X = x + px * s, Y = y + py * s; if (X < 0 || Y < 0 || X >= w || Y >= S.h) continue; const j = Y * w + X; if (!S.hole[j] && S.p[j] && !S.lock[j] && !moved[j] && !S.b[j]) { const side = (i / w | 0) * w + i % w + (px * s) + (py * s) * w; if (S.p[side] || S.b[side] || S.hole[side]) { from = j; break; } } }
      }
      if (from >= 0) { S.p[i] = S.p[from]; S.p[from] = null; moved[i] = 1; mv.push([from, i]); any = true; }
    }
    if (any && E) E.push({ k: "tick", mv, neu, s: snap(S) });
    return any;
  }
  // smaltisce combinazioni e cadute finché tutto è fermo
  function settle(S, E, at = []) {
    for (let guard = 0; guard < 120; guard++) {
      const G = groups(S);
      if (G.length) {
        S.casc++; const X = ctx(S), mk = [];
        for (const g of G) { for (const i of g.cells) { hit(X, i); for (let d = 0; d < 4; d++) { const j = nb(S, i, d); if (j >= 0) hitBlock(X, j); } } if (g.s) mk.push(g); }
        run(X);
        for (const g of mk) { const C = g.cells.filter(i => !S.p[i] && !S.b[i]); if (!C.length) continue; const i = at.find(a => C.includes(a)) ?? C[C.length >> 1]; S.p[i] = piece(S, g.c, { s: g.s }); X.made.push(i); S.score += 20; }
        at = []; if (E) E.push({ k: "wave", clear: X.clear, fx: X.fx, made: X.made, casc: S.casc, s: snap(S) });
      }
      let T = 0; while (tick(S, E, T) && T++ < 200);
      let out = false; if (S.L.x) for (let i = 0; i < S.N; i++) if (S.exit[i] && S.p[i] && S.p[i].t) { S.p[i] = null; goal(S, "milk"); S.score += 200; out = true; if (E) E.push({ k: "milk", i, s: snap(S) }); }
      if (!G.length && !out && !T) break;
    }
    if (S.left.empty != null) S.left.empty = remain(S);
  }
  const won = S => Object.values(S.left).every(v => v <= 0);
  function burst(S, E, f) { S.casc = 1; const X = ctx(S); f(X); run(X); if (E) E.push({ k: "wave", clear: X.clear, fx: X.fx, made: X.made, casc: 1, s: snap(S) }); settle(S, E); }
  function shuffle(S, E) {
    const I = []; for (let i = 0; i < S.N; i++) if (S.p[i] && !S.p[i].t && !S.lock[i]) I.push(i); if (I.length < 3) return false;
    for (let k = 0; k < 400; k++) { for (let a = I.length - 1; a > 0; a--) { const b = ri(S, a + 1); swp(S, I[a], I[b]); } if (k > 200) I.forEach(i => { const p = S.p[i]; if (!p.s) p.c = ri(S, S.L.c); }); if (!groups(S).length && moves(S, 1).length) { if (E) E.push({ k: "mix", s: snap(S) }); return true; } }
    return false;
  }
  function endTurn(S, E) {
    const L = S.L; S.turn++;
    if (!won(S)) {
      if (L.uran || S.p.some(p => p && p.u)) { const pb = []; for (let i = 0; i < S.N; i++) { const p = S.p[i]; if (p && p.u && --p.u === 0) { S.p[i] = null; S.b[i] = { k: "rock", hp: 1, pb: 1 }; pb.push(i); } } if (E && pb.length) E.push({ k: "lead", at: pb, s: snap(S) }); }
      if (S.b.some(b => b && b.k === "mold") && !S.moldHit) { const C = []; for (let i = 0; i < S.N; i++) if (S.b[i] && S.b[i].k === "mold") for (let d = 0; d < 4; d++) { const j = nb(S, i, d); if (j >= 0 && S.p[j] && !S.p[j].t && !S.p[j].s && !S.lock[j] && !S.p[j].e) C.push([i, j]); } if (C.length) { const [i, j] = C[ri(S, C.length)]; S.p[j] = null; S.b[j] = { k: "mold" }; if (S.left.mold != null) S.left.mold++; if (E) E.push({ k: "grow", i, j, s: snap(S) }); } }
      if (L.gr && S.turn % L.gr.k === 0) { S.g = L.gr.q[(S.turn / L.gr.k) % L.gr.q.length]; if (E) E.push({ k: "grav", g: S.g, s: snap(S) }); }
      settle(S, E); dress(S);
    }
    S.moldHit = 0; if (S.left.empty != null) S.left.empty = remain(S);
    if (won(S)) S.over = 1; else if (S.mv <= 0) S.over = -1; else if (!moves(S, 1).length && (L.still || !shuffle(S, E))) S.over = -1;
    if (E) E.push({ k: "end", s: snap(S) });
  }
  // la mossa: scambia, risolve, chiude il turno. Restituisce false se non è valida
  function play(S, a, b, E) {
    if (S.over || !near(S, a, b) || !valid(S, a, b)) return false; S.mv--; S.casc = 0; const cb = combo(S.p[a], S.p[b]); swp(S, a, b); if (E) E.push({ k: "swap", a, b, s: snap(S) });
    if (cb) burst(S, E, X => doCombo(X, a, b)); else settle(S, E, [b, a]); endTurn(S, E); return true;
  }
  // gli aiuti: non consumano mosse
  function aid(S, k, a, b, E) {
    if (S.over) return false; S.casc = 0;
    if (k === "pinza") { if (!S.p[a] && !S.b[a] || S.p[a] && S.p[a].t || S.b[a] && S.b[a].k === "prism") return false; burst(S, E, X => hit(X, a)); }
    else if (k === "tunnel") { if (a === b || !free(S, a) || !free(S, b)) return false; swp(S, a, b); if (E) E.push({ k: "swap", a, b, far: 1, s: snap(S) }); settle(S, E, [b, a]); }
    else if (k === "entropia") { if (!shuffle(S, E)) return false; }
    else if (k === "cata") { S.mv += 3; }
    dress(S); S.moldHit = 0; if (won(S)) S.over = 1; else if (!moves(S, 1).length && !S.L.still) shuffle(S, E); if (E) E.push({ k: "end", s: snap(S) }); return true;
  }
  // vittoria: le mosse avanzate diventano laser e poi tutti gli speciali si accendono
  function finale(S, E) {
    if (S.L.still) { S.score += S.mv * 200; return; } const P = []; for (let i = 0; i < S.N; i++) if (S.p[i] && !S.p[i].t && !S.p[i].s && !S.lock[i]) P.push(i); const at = [];
    for (let k = Math.min(S.mv, 12); k > 0 && P.length; k--) { const i = P.splice(ri(S, P.length), 1)[0]; S.p[i].s = ri(S, 2) ? LH : LV; at.push(i); } S.score += S.mv * 50; S.mv = 0; if (E && at.length) E.push({ k: "charge", at, s: snap(S) });
    for (let k = 0; k < 6; k++) { const I = []; for (let i = 0; i < S.N; i++) if (S.p[i] && S.p[i].s) I.push(i); if (!I.length) break; burst(S, E, X => I.forEach(i => { S.lock[i] = 0; hit(X, i); })); }
  }
  const clone = S => ({ ...S, p: S.p.map(p => p && { ...p }), b: S.b.map(b => b && { ...b }), ice: [...S.ice], lock: [...S.lock], left: { ...S.left } });
  // un esame si può ancora svuotare? Le mosse che restano, null se è un vicolo cieco, undefined se il conto è troppo lungo
  function solve(S0, lim = 12000) {
    const seen = new Set(); let n = 0;
    const go = S => {
      if (S.over === 1) return []; if (S.over || S.mv <= 0) return null;
      const k = S.mv + "|" + S.g + "|" + S.p.map(p => p ? p.c + "." + p.s + "." + p.e : "").join() + S.b.map(b => b ? b.k + (b.hp || b.lit || 0) : "").join() + S.lock.join(""); if (seen.has(k)) return null;
      for (const m of moves(S)) { if (++n > lim) return undefined; const T = clone(S); if (!play(T, m[0], m[1])) continue; const r = go(T); if (r) return [m, ...r]; if (r === undefined) return undefined; }
      seen.add(k); return null;
    };
    return go(clone(S0));
  }
  // livelli normali: fra le mosse possibili quella che avvicina di più all'obiettivo. Il caso è rimescolato: non si sbircia che cosa cadrà
  function best(S) {
    let top = null, v = -1; const sum = X => Object.values(X.left).reduce((a, b) => a + Math.max(0, b), 0), prima = sum(S);
    for (const m of moves(S)) { let q = 0; for (let k = 1; k < 3; k++) { const T = clone(S); T.r = S.r ^ k * 7919; play(T, m[0], m[1]); q += (prima - sum(T)) * 10 + (T.over === 1 ? 500 : 0) + T.p.filter(p => p && p.s).length * 4; } if (q > v) { v = q; top = m; } }
    return top;
  }
  return { solve, best, DX, DY, LH, LV, NOVA, BH, NU, start, moves, valid, near, play, aid, finale, clone, snap, won, groups, remain, geo };
}
// i livelli: forma, ostacoli, mosse e obiettivi. Ognuno è stato giocato più volte da un bot prima di finire qui
const MUULE_LEVELS = [
{"w":8,"h":9,"m":".{72}","c":4,"goal":{"c1":18},"n":8,"st":[8850,13950]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":4,"goal":{"c0":20},"n":10,"st":[5250,10150]},
{"w":8,"h":8,"m":".{64}","c":4,"goal":{"c2":14,"c0":14},"n":9,"st":[5750,9200]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"c4":16,"c3":16},"n":11,"st":[3000,3900]},
{"w":8,"h":9,"m":"##....####....##.{40}##....####....##","c":5,"goal":{"c0":18,"c1":18},"n":13,"st":[3200,5300]},
{"w":6,"h":6,"m":".{36}","c":6,"n":2,"still":1,"goal":{"empty":1},"p":".{19}011...1011..1101.","sol":"20-26 26-32"},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"c1":22,"c2":22},"n":19,"st":[3150,6100]},
{"w":8,"h":9,"m":"...##.{6}##.{46}##.{6}##...","c":6,"goal":{"c3":24,"c1":24,"c0":24},"n":31,"st":[3700,4950]},
{"w":8,"h":8,"m":".{9}#....#.{12}##.{6}##.{12}#....#.{9}","c":5,"goal":{"c4":26,"c0":26,"c2":26},"n":24,"st":[3650,5100]},
{"w":8,"h":8,"m":".{16}#.{6}###....####....###.{6}#.{16}","c":5,"goal":{"c4":28,"c3":28,"c2":28},"n":21,"st":[5350,6400]},
{"w":8,"h":8,"m":"....####.{6}##.{32}##.{6}####....","c":5,"goal":{"c2":30,"c3":30,"c0":30},"n":22,"st":[4600,5300]},
{"w":8,"h":6,"m":".{48}","c":6,"n":3,"still":1,"goal":{"empty":1},"p":".{18}0.{6}022.{5}21211...22120..","sol":"25-33 35-43 35-43"},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"ice":16},"i":".{16}1.{6}11.{6}11.{6}11.{6}11.{6}1.1{6}.","n":21,"st":[3900,6150]},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"ice":14},"i":".{16}1.{6}11.{6}11.{6}11.{6}11.{6}1.{10}1111..","n":24,"st":[4800,6050]},
{"w":8,"h":8,"m":".{9}#....#.{12}##.{6}##.{12}#....#.{9}","c":5,"goal":{"ice":16,"c1":25},"i":".{24}1.{6}111....11.11..11...1111.{5}11...","n":32,"st":[3650,4050]},
{"w":8,"h":9,"m":"##....####....##.{40}##....####....##","c":5,"goal":{"ice":16,"c3":26},"i":".{32}1.{6}212....12.12..12...1212.{5}12...","n":25,"st":[5700,6550]},
{"w":8,"h":8,"m":"..####.{18}#.{6}##.{6}##.{6}###....####....##","c":5,"goal":{"ice":12},"i":".{33}1....2..12..12...1212.{5}12...","n":17,"st":[3300,3850]},
{"w":6,"h":6,"m":".{36}","c":6,"n":2,"still":1,"goal":{"empty":1},"p":".{19}200...0200..0020.","sol":"20-26 26-32"},
{"w":8,"h":9,"m":"##....####....##.{40}##....####....##","c":5,"goal":{"ice":16},"i":".{32}1.{6}212....12.12..12...1212.{5}12...","n":20,"st":[4950,6650]},
{"w":8,"h":9,"m":"#.{6}##.{6}##.{6}##.{6}##.{6}##.{6}##.{6}##.{6}##.{6}#","c":5,"goal":{"ice":21},"i":".{18}1.2.1..2.1.2....1.2.1..2.1.2....1.2.1..2.1.2....1.2.1.","n":18,"st":[5050,7900]},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"ice":64},"i":"1{64}","n":22,"st":[5350,7950]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"ice":22,"c4":32},"i":".{40}2{16}.2{6}.","n":25,"st":[7300,8850]},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"ice":24,"c2":33},"i":".{40}2{24}","n":22,"st":[6500,9950]},
{"w":8,"h":6,"m":".{48}","c":6,"n":3,"still":1,"goal":{"empty":1},"p":".{21}2.{6}12...11221...22121..","sol":"36-37 35-43 35-43"},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"rock":14,"c2":23},"o":".{16}1.{6}11.{6}11.{6}11.{6}11.{6}1.{10}1111..","n":18,"st":[5150,6150]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"rock":12,"c0":24},"o":".{18}1..1....1..1....1..1....1..1....1..1....1..1..","n":21,"st":[5400,7050]},
{"w":8,"h":8,"m":".{9}#....#.{12}##.{6}##.{12}#....#.{9}","c":5,"goal":{"rock":16},"o":".{24}1.{6}111....11.11..11...1111.{5}22...","n":45,"st":[4600,6300]},
{"w":8,"h":8,"m":"#..##..#.{32}#.{6}###....#{5}..###","c":5,"goal":{"rock":8,"c2":26},"o":".{32}1{8}.{24}","n":17,"st":[3400,4050]},
{"w":8,"h":8,"m":"....####.{6}##.{32}##.{6}####....","c":5,"goal":{"rock":18},"o":".{40}1{8}..1{6}....2222","n":21,"st":[3850,5250]},
{"w":6,"h":6,"m":".{36}","c":6,"n":2,"still":1,"goal":{"empty":1},"p":".{19}122...212...2212.","o":".{14}1.{21}","sol":"20-26 26-32"},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":6,"goal":{"rock":14},"o":".{48}1{8}.2{6}.","n":29,"st":[4500,6300]},
{"w":8,"h":8,"m":".{16}#.{6}###....####....###.{6}#.{16}","c":5,"goal":{"rock":10,"ice":6},"o":".{48}2.{6}2{9}","i":".{49}1{6}.{9}","n":26,"st":[4300,6400]},
{"w":8,"h":9,"m":"##....####....##.{40}##....####....##","c":5,"goal":{"rock":16,"ice":4},"o":".{48}1{8}..3333....3333..","i":".{27}11.{6}11.{35}","n":28,"st":[6750,8650]},
{"w":8,"h":9,"m":".{8}#.{6}##.{6}##.{6}##.{6}#.{32}","c":5,"goal":{"rock":14,"ice":4},"o":".{40}13....13.31..31...3333.{5}33...","i":".{27}11.{6}11.{35}","n":26,"st":[5350,7900]},
{"w":8,"h":8,"m":"###..#{5}....###.{6}#.{16}#.{6}###....#{5}..###","c":5,"goal":{"rock":12,"c4":33},"o":".{41}313131...3333.{5}33...","n":31,"st":[4800,6050]},
{"w":7,"h":6,"m":".{42}","c":6,"n":3,"still":1,"goal":{"empty":1},"p":".{18}2.{5}220...0200..02002.","o":".{17}1.{24}","sol":"31-38 39-40 38-39"},
{"w":8,"h":9,"m":".{72}","c":5,"goal":{"milk":2,"c3":23},"milk":1,"x":[64,65,66,67,68,69,70,71],"n":27,"st":[7900,10750]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"milk":2},"milk":1,"x":[48,57,58,59,60,61,62,55],"n":22,"st":[4900,7300]},
{"w":8,"h":8,"m":"###..####.{6}##.#..#.#.{16}#.#..#.##.{6}####..###","c":5,"goal":{"milk":3,"ice":4},"milk":2,"x":[32,49,50,59,60,53,54,39],"i":".{27}11.{6}11.{27}","n":45,"st":[4000,5850]},
{"w":8,"h":9,"m":".{8}#.{6}##.{6}##.{6}##.{6}#.{32}","c":5,"goal":{"milk":3,"rock":4},"milk":2,"x":[64,65,66,67,68,69,70,71],"o":".{26}1..1.{20}1..1.{18}","n":22,"st":[6600,12350]},
{"w":8,"h":8,"m":"#..##..#.{32}#.{6}###....#{5}..###","c":5,"goal":{"milk":3,"ice":4},"milk":2,"x":[32,41,50,59,60,53,46,39],"i":".{27}11.{6}11.{27}","n":16,"st":[3350,5900]},
{"w":7,"h":6,"m":".{42}","c":6,"n":2,"still":1,"goal":{"empty":1},"p":".{16}1.{5}211....121....1121..","sol":"23-30 30-37"},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"milk":3,"ice":8},"milk":2,"x":[56,57,58,59,60,61,62,63],"i":".{48}11....1111....11","n":24,"st":[4550,6300]},
{"w":8,"h":9,"m":".{72}","c":5,"goal":{"milk":4,"rock":4},"milk":3,"x":[64,65,66,67,68,69,70,71],"o":".{27}11.{6}11.{35}","n":16,"st":[7800,12450]},
{"w":8,"h":9,"m":"...##.{6}##.{46}##.{6}##...","c":5,"goal":{"milk":4,"ice":8},"milk":3,"x":[64,65,66,51,52,69,70,71],"i":".{56}11....1111....11","n":36,"st":[6800,7700]},
{"w":8,"h":8,"m":"###..#{5}....###.{6}#.{16}#.{6}###....#{5}..###","c":5,"goal":{"milk":4,"ice":4},"milk":3,"x":[32,41,50,59,60,53,46,39],"i":".{50}1111.{10}","n":18,"st":[3400,3950]},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"milk":4,"ice":8},"milk":3,"x":[56,57,58,59,60,61,62,63],"i":".{48}11....1111....11","n":17,"st":[5300,6950]},
{"w":8,"h":6,"m":".{48}","c":6,"n":3,"still":1,"goal":{"empty":1},"p":".{11}2.{7}2.{6}202.{5}0H2.{5}2202..","pc":"0{35}20{12}","sol":"27-35 36-44 43-44"},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"lock":12},"l":".{26}llll....llll....llll.{18}","n":20,"st":[4000,6100]},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"lock":24},"l":".{24}l{8}.{8}l{8}.{8}l{8}","n":39,"st":[6400,7000]},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"lock":18,"rock":8},"l":".{19}ll.{6}ll...l{8}...ll.{6}ll.{6}ll...","o":".{48}11....1111....11","n":32,"st":[4850,6350]},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"lock":8,"milk":2},"l":".{32}l{8}.{24}","milk":1,"x":[56,57,58,59,60,61,62,63],"n":22,"st":[6500,8500]},
{"w":8,"h":8,"m":".{17}##..##..##..##.{33}","c":5,"goal":{"lock":10},"l":".{27}ll.{5}llll....llll.{18}","n":18,"st":[2550,4250]},
{"w":6,"h":6,"m":".{36}","c":6,"n":3,"still":1,"goal":{"empty":1},"p":".{7}0.{5}0.{5}30....003...030..","l":".{25}l.{10}","sol":"19-20 26-32 31-32"},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"lock":8,"milk":2},"l":".{32}l{8}.{24}","milk":1,"x":[48,57,58,59,60,61,62,55],"n":20,"st":[5150,8000]},
{"w":8,"h":9,"m":"...##.{6}##.{46}##.{6}##...","c":5,"goal":{"lock":16,"ice":8},"l":".{26}llll....llll....llll....llll.{18}","i":".{56}11....1111....11","n":24,"st":[4100,6000]},
{"w":8,"h":8,"m":"###..####.{6}##.#..#.#.{16}#.#..#.##.{6}####..###","c":5,"goal":{"lock":6,"ice":6},"l":".{26}l..l....l..l.{12}l..l.{10}","i":".{49}1{6}.{9}","n":25,"st":[2550,3400]},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"lock":8,"ice":16},"l":".{26}l..l....l..l....llll.{18}","i":".{48}1{16}","n":19,"st":[4550,5400]},
{"w":8,"h":8,"m":"....####.{6}##.{32}##.{6}####....","c":5,"goal":{"lock":17,"ice":10},"l":".{19}ll.{6}ll...l{8}...ll.{6}ll.{7}l...","i":".{50}1{6}....1111","n":24,"st":[3600,4300]},
{"w":8,"h":6,"m":".{48}","c":6,"n":4,"still":1,"goal":{"empty":1},"p":".{9}11.{6}01.{6}00.{6}10..0...01001..","l":".{44}l...","sol":"34-42 34-42 26-34 34-42"},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"mold":16,"c1":23},"o":".{48}m{16}","n":19,"st":[5150,7600]},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"mold":10,"c1":24},"o":".{57}m{6}...mmmm..","n":20,"st":[3650,5350]},
{"w":8,"h":8,"m":".{16}#.{6}###....####....###.{6}#.{16}","c":5,"goal":{"mold":16},"o":".{48}m{16}","n":34,"st":[4550,6300]},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"mold":16},"o":".{48}m{16}","n":28,"st":[4150,4900]},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"mold":4,"ice":16},"o":".{26}m..m.{12}m..m.{18}","i":".{48}1{16}","n":14,"st":[2350,3700]},
{"w":7,"h":6,"m":".{42}","c":6,"n":3,"still":1,"goal":{"empty":1},"p":".{15}3.2....223....332....3232..","sol":"37-38 36-37 36-37"},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"mold":14},"o":".{48}m{8}.m{6}.","n":14,"st":[3300,7550]},
{"w":8,"h":9,"m":".{8}#.{6}##.{6}##.{6}##.{6}#.{32}","c":6,"goal":{"mold":8,"ice":4},"o":".{56}mm....mmmm....mm","i":".{27}11.{6}11.{35}","n":19,"st":[2750,4400]},
{"w":8,"h":8,"m":"###..####.{6}##.#..#.#.{16}#.#..#.##.{6}####..###","c":5,"goal":{"mold":6,"rock":2},"o":".{26}1..1.{19}m{6}.{9}","n":45,"st":[3950,6050]},
{"w":8,"h":8,"m":".{16}#.{6}###....####....###.{6}#.{16}","c":5,"goal":{"mold":16,"rock":4},"o":".{27}11.{6}11.{11}m{16}","n":28,"st":[5500,6600]},
{"w":8,"h":9,"m":"...##.{6}##.{46}##.{6}##...","c":5,"goal":{"mold":4,"ice":8},"o":".{17}m....m.{26}m....m.{17}","i":".{56}11....1111....11","n":13,"st":[2400,3350]},
{"w":7,"h":6,"m":".{42}","c":6,"n":4,"still":1,"goal":{"empty":1},"p":".{14}13.{5}V11....133113.113311.","pc":"0{21}30{20}","sol":"22-29 35-36 37-38 37-38"},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"box":10,"c1":23},"o":".{57}b{6}...bbbb..","n":16,"st":[3650,5150]},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"box":10,"c1":24},"o":".{57}b{6}...bbbb..","n":16,"st":[4000,4800]},
{"w":8,"h":9,"m":"##....####....##.{40}##....####....##","c":5,"goal":{"box":20,"c4":25},"o":".{16}bb.bb.bb.{8}bb.bb.bb.{8}bb.bb.bb.{11}bb...","n":16,"st":[4850,6300]},
{"w":8,"h":8,"m":"###..#{5}....###.{6}#.{16}#.{6}###....#{5}..###","c":5,"goal":{"box":4,"c0":26},"o":".{27}bb.{6}bb.{27}","n":17,"st":[3300,4550]},
{"w":8,"h":8,"m":"#..##..#.{32}#.{6}###....#{5}..###","c":5,"goal":{"box":4,"c2":27},"o":".{26}b..b.{12}b..b.{18}","n":15,"st":[3000,6200]},
{"w":8,"h":6,"m":".{48}","c":6,"n":3,"still":1,"goal":{"empty":1},"p":".{12}1.{6}31.{6}131....3311....3133..","sol":"20-28 35-43 35-36"},
{"w":8,"h":9,"m":".{24}#.{6}##..##..##..##..#...##.{6}##.{6}##...","c":5,"goal":{"box":12,"rock":4},"o":".{17}1....1.{26}1....1.bbb..b{6}..bbb","n":25,"st":[4250,5000]},
{"w":8,"h":8,"m":".{9}#....#.{12}##.{6}##.{12}#....#.{9}","c":6,"goal":{"box":12,"ice":4},"o":".{18}b..b....b..b....b..b....b..b....b..b....b..b..","i":".{48}1..11..1.{8}","n":22,"st":[2700,2850]},
{"w":8,"h":8,"m":".{17}##..##..##..##.{33}","c":5,"goal":{"box":8,"mold":4},"o":".{27}mm.{5}bmmb....b..b....b..b....b..b..","n":22,"st":[2950,4500]},
{"w":8,"h":8,"m":".{17}##..##..##..##.{33}","c":5,"goal":{"box":8,"mold":4},"o":".{27}mm.{5}bmmb....b..b....b..b....b..b..","n":22,"st":[2950,4500]},
{"w":8,"h":8,"m":"....####.{6}##.{32}##.{6}####....","c":5,"goal":{"box":10,"c0":33},"o":".{50}b{6}....bbbb","n":13,"st":[5200,7650]},
{"w":6,"h":6,"m":".{36}","c":6,"n":4,"still":1,"goal":{"empty":1},"p":".{9}3...1.1..22.2..1121.3121123","sol":"26-32 26-32 25-26 31-32"},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"prism":4,"c2":23},"o":".{17}p....p.{26}p....p.{17}","n":21,"st":[4450,5950]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"prism":4,"c1":24},"o":".{17}p....p.{18}p....p.{17}","n":25,"st":[4000,5500]},
{"w":8,"h":8,"m":"###..####.{6}##.#..#.#.{16}#.#..#.##.{6}####..###","c":5,"goal":{"prism":4},"o":".{17}p....p.{18}p....p.{17}","n":45,"st":[3150,3700]},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"prism":4},"o":".{26}p..p.{12}p..p.{18}","n":24,"st":[3000,3550]},
{"w":8,"h":8,"m":".{9}#....#.{12}##.{6}##.{12}#....#.{9}","c":5,"goal":{"prism":4},"o":".{17}p....p.{18}p....p.{17}","n":20,"st":[2700,3100]},
{"w":7,"h":6,"m":".{42}","c":6,"n":3,"still":1,"goal":{"empty":1},"p":".{18}2....112...32311..1H121.","pc":"0{37}30000","o":".{35}p.{6}","sol":"38-39 31-38 29-36"},
{"w":8,"h":8,"m":"###..#{5}....###.{6}#.{16}#.{6}###....#{5}..###","c":5,"goal":{"prism":4,"rock":2},"o":".{17}p.pp.p.{18}1....1.{17}","n":20,"st":[2400,3050]},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"prism":4,"ice":8},"o":".{27}pp.{6}pp.{27}","i":".{48}1{8}.{8}","n":12,"st":[3000,3200]},
{"w":8,"h":9,"m":"...##.{6}##.{46}##.{6}##...","c":5,"goal":{"prism":4,"rock":8},"o":".{17}p....p.{26}p....p.11....1111....11","n":43,"st":[4900,6700]},
{"w":8,"h":8,"m":".{17}##..##..##..##.{33}","c":5,"goal":{"prism":4,"mold":2},"o":".{27}pp.{6}pp.{5}m..m.{18}","n":33,"st":[3350,4650]},
{"w":8,"h":9,"m":".{72}","c":5,"goal":{"prism":4,"ice":8},"o":".{26}p..p.{20}p..p.{18}","i":".{56}1{8}.{8}","n":12,"st":[3750,5700]},
{"w":8,"h":6,"m":".{48}","c":6,"n":4,"still":1,"goal":{"empty":1},"p":".{21}1.{5}0100..3033V3..033130.","pc":"0{48}","o":".{47}p","sol":"27-28 37-45 33-41 37-45"},
{"w":8,"h":9,"m":".{72}","c":5,"goal":{"uran":5,"c1":23},"uran":2,"half":12,"n":19,"st":[5800,8450]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"uran":6,"c0":24},"uran":2,"half":12,"n":19,"st":[3950,6350]},
{"w":8,"h":9,"m":"...##.{6}##.{46}##.{6}##...","c":5,"goal":{"uran":6},"uran":2,"half":12,"n":19,"st":[3150,5500]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"uran":7},"uran":2,"half":10,"n":12,"st":[2700,6250]},
{"w":8,"h":8,"m":".{17}##..##..##..##.{33}","c":5,"goal":{"uran":7,"box":4},"uran":2,"half":10,"o":".{27}bb.{6}bb.{27}","n":13,"st":[2450,4150]},
{"w":6,"h":6,"m":".{36}","c":6,"n":4,"still":1,"goal":{"empty":1},"p":".{12}4...4240..4204.424440244","gr":{"k":1,"q":[0,1,2,3]},"sol":"28-34 24-25 0-1 3-9"},
{"w":8,"h":9,"m":"#.{6}##.{6}##.{6}##.{6}##.{6}##.{6}##.{6}##.{6}##.{6}#","c":5,"goal":{"uran":8,"prism":4},"uran":3,"half":10,"o":".{17}p....p.{26}p....p.{17}","n":14,"st":[3200,6400]},
{"w":8,"h":8,"m":"###..####.{6}##.#..#.#.{16}#.#..#.##.{6}####..###","c":5,"goal":{"uran":9,"box":4},"uran":3,"half":8,"o":".{27}bb.{6}bb.{27}","n":15,"st":[1800,2450]},
{"w":8,"h":8,"m":"....####.{6}##.{32}##.{6}####....","c":5,"goal":{"uran":9,"box":4},"uran":3,"half":8,"o":".{26}b..b.{12}b..b.{18}","n":13,"st":[2950,4350]},
{"w":8,"h":8,"m":"#..##..#.{32}#.{6}###....#{5}..###","c":5,"goal":{"uran":10,"ice":6},"uran":3,"half":8,"i":".{50}1111.{5}11...","n":18,"st":[3250,4450]},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"uran":10,"ice":2},"uran":3,"half":8,"i":".{57}1....1.{9}","n":11,"st":[3700,4650]},
{"w":8,"h":6,"m":".{48}","c":6,"n":5,"still":1,"goal":{"empty":1},"p":".{22}0...10033..104043..10V430.","pc":"0{48}","gr":{"k":1,"q":[0,3]},"sol":"35-36 38-46 39-47 39-47 39-47"},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"ent":4,"c0":23},"ent":2,"n":13,"st":[3600,5150]},
{"w":8,"h":9,"m":".{72}","c":5,"goal":{"ent":5},"ent":2,"n":12,"st":[3450,5250]},
{"w":8,"h":8,"m":".{17}##..##..##..##.{33}","c":5,"goal":{"ent":5,"milk":2},"ent":2,"milk":1,"x":[56,57,58,59,60,61,62,63],"n":27,"st":[5150,7000]},
{"w":8,"h":9,"m":".{24}#.{6}##..##..##..##..#...##.{6}##.{6}##...","c":5,"goal":{"ent":6,"c0":26},"ent":2,"n":20,"st":[3250,4700]},
{"w":8,"h":9,"m":".{24}#.{6}##..##..##..##..#...##.{6}##.{6}##...","c":5,"goal":{"ent":6,"box":2},"ent":2,"o":".{27}bb.{43}","n":8,"st":[1900,2900]},
{"w":8,"h":6,"m":".{48}","c":6,"n":5,"still":1,"goal":{"empty":1},"p":".{11}2.{7}4.{5}4344...34434.2.2214141.","pe":[[28,35]],"sol":"26-34 44-45 42-43 43-44 34-42"},
{"w":8,"h":9,"m":"##....####....##.{40}##....####....##","c":5,"goal":{"ent":7,"milk":2},"ent":3,"milk":1,"x":[48,49,66,67,68,69,54,55],"n":21,"st":[5150,6550]},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":6,"goal":{"ent":8,"prism":4},"ent":3,"o":".{26}p..p.{12}p..p.{18}","n":32,"st":[3200,3700]},
{"w":8,"h":8,"m":".{9}#....#.{12}##.{6}##.{12}#....#.{9}","c":6,"goal":{"ent":8,"prism":4},"ent":3,"o":".{17}p....p.{18}p....p.{17}","n":45,"st":[3500,4700]},
{"w":8,"h":8,"m":"....####.{6}##.{32}##.{6}####....","c":5,"goal":{"ent":9,"prism":4},"ent":3,"o":".{17}p....p.{18}p....p.{17}","n":13,"st":[3000,3800]},
{"w":8,"h":9,"m":".{8}#.{6}##.{6}##.{6}##.{6}#.{32}","c":5,"goal":{"ent":9,"mold":4},"ent":3,"o":".{26}m..m.{20}m..m.{18}","n":8,"st":[3300,4600]},
{"w":8,"h":6,"m":".{48}","c":6,"n":6,"still":1,"goal":{"empty":1},"p":".{17}4..04...42022..002240..0402422.","pe":[[20,29]],"sol":"27-28 36-37 41-42 41-42 44-45 42-43"},
{"w":8,"h":9,"m":".{72}","c":5,"goal":{"c1":23},"wh":[[16,55]],"n":17,"st":[4700,7800]},
{"w":8,"h":9,"m":".{72}","c":5,"goal":{"rock":8},"wh":[[33,38]],"o":".{56}11....1111....11","n":16,"st":[4850,5700]},
{"w":8,"h":8,"m":".{16}#.{6}###....####....###.{6}#.{16}","c":5,"goal":{"prism":4},"wh":[[8,55]],"o":".{26}p..p.{12}p..p.{18}","n":29,"st":[2850,4300]},
{"w":8,"h":8,"m":"..####.{18}#.{6}##.{6}##.{6}###....####....##","c":5,"goal":{"milk":2},"wh":[[18,45]],"milk":1,"x":[16,41,58,59,60,61,46,23],"n":14,"st":[2600,3450]},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"uran":4,"c0":27},"wh":[[57,14],[41,30]],"uran":2,"half":10,"n":10,"st":[3700,6350]},
{"w":8,"h":6,"m":".{48}","c":6,"n":5,"still":1,"goal":{"empty":1},"p":".{11}3.{7}334....0043....3434....34404.","wh":[[42,45]],"sol":"45-46 29-37 43-44 27-35 43-44"},
{"w":8,"h":8,"m":".{16}#.{6}###....####....###.{6}#.{16}","c":5,"goal":{"rock":4,"c0":29},"wh":[[18,45],[34,29]],"o":".{17}1....1.{18}1....1.{17}","n":16,"st":[3900,4950]},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"rock":4,"c1":30},"wh":[[18,45],[9,54],[17,46]],"o":".{17}1....1.{18}1....1.{17}","n":15,"st":[3200,4500]},
{"w":8,"h":8,"m":"..####.{18}#.{6}##.{6}##.{6}###....####....##","c":5,"goal":{"rock":4,"c0":31},"wh":[[26,37]],"o":".{17}1....1.{18}1....1.{17}","n":21,"st":[4750,5350]},
{"w":8,"h":9,"m":"...##.{6}##.{46}##.{6}##...","c":6,"goal":{"ice":12,"c3":32},"wh":[[9,62],[18,53],[33,38]],"i":".{56}111..1{6}..111","n":40,"st":[4450,5150]},
{"w":8,"h":8,"m":".{64}","c":5,"goal":{"prism":4,"c1":33},"wh":[[34,29],[25,38],[26,37]],"o":".{26}p..p.{12}p..p.{18}","n":19,"st":[3850,5100]},
{"w":7,"h":6,"m":".{42}","c":6,"n":6,"still":1,"goal":{"empty":1},"p":".{8}3.{5}321....3233...13231423224433","wh":[[36,38]],"sol":"23-30 28-29 33-40 38-39 29-36 35-36"},
{"w":8,"h":9,"m":"##....###.{6}#.{40}#.{6}###....##","c":5,"goal":{"c2":15,"c1":15},"gr":{"k":4,"q":[0,2]},"n":12,"st":[2750,4950]},
{"w":8,"h":8,"m":"#.{6}#.{48}#.{6}#","c":5,"goal":{"ice":4,"c0":24},"gr":{"k":4,"q":[0,2]},"i":".{27}11.{6}11.{27}","n":14,"st":[4100,6400]},
{"w":8,"h":8,"m":"....####.{6}##.{32}##.{6}####....","c":5,"goal":{"prism":4,"c4":25},"gr":{"k":4,"q":[0,2]},"o":".{26}p..p.{12}p..p.{18}","n":45,"st":[4050,5100]},
{"w":8,"h":8,"m":"###..####.{6}##.#..#.#.{16}#.#..#.##.{6}####..###","c":5,"goal":{"box":2,"c0":26},"gr":{"k":3,"q":[0,3,0,1]},"o":".{26}b..b.{34}","n":20,"st":[2800,3750]},
{"w":8,"h":9,"m":".{72}","c":5,"goal":{"ice":16,"c4":27},"gr":{"k":3,"q":[0,1,2,3]},"i":".{56}1{16}","n":11,"st":[5250,7300]},
{"w":6,"h":6,"m":".{36}","c":6,"n":5,"still":1,"goal":{"empty":1},"p":".{7}1.{5}0.20.11.044210400102140","gr":{"k":1,"q":[0,3,2,1]},"sol":"24-30 21-27 17-23 2-3 30-31"},
{"w":8,"h":9,"m":".{8}#.{6}##.{6}##.{6}##.{6}#.{32}","c":5,"goal":{"ent":3,"c3":29},"gr":{"k":3,"q":[0,3,0,1]},"ent":2,"n":15,"st":[3750,6400]},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"rock":8},"gr":{"k":2,"q":[0,3,2,1]},"o":".{48}11....1111....11","n":9,"st":[2250,2900]},
{"w":8,"h":8,"m":".{27}##.{6}##.{27}","c":5,"goal":{"ice":16,"c1":31},"gr":{"k":2,"q":[0,1,2,3]},"i":".{48}1{16}","n":19,"st":[3550,5050]},
{"w":8,"h":8,"m":".{16}#.{6}###....####....###.{6}#.{16}","c":5,"goal":{"ice":8,"c4":32},"gr":{"k":2,"q":[0,1,2,3]},"i":".{48}11....1111....11","n":20,"st":[4300,5650]},
{"w":8,"h":8,"m":"..####.{18}#.{6}##.{6}##.{6}###....####....##","c":5,"goal":{"c4":25,"c0":25},"gr":{"k":2,"q":[0,1,2,3]},"wh":[[33,30]],"n":15,"st":[3650,4300]},
{"w":6,"h":6,"m":".{36}","c":6,"n":6,"still":1,"goal":{"empty":1},"p":".{10}02..2.223.01302.332V221331","pc":"0{29}20{6}","pe":[[32,10]],"wh":[[18,29]],"gr":{"k":1,"q":[0,3]},"sol":"27-28 22-28 33-34 22-23 28-34 29-35"}];
(() => {
  if (window.MX_MUULE_OPEN) return;
  const E = MUULE_ENGINE(), { LH, LV, NOVA, BH, NU } = E;
  const unz = s => s && s.replace(/(.)\{(\d+)\}/g, (_, c, n) => c.repeat(+n)), LEV = MUULE_LEVELS.map(L => { L = { ...L }; for (const k of "moilp") L[k] = unz(L[k]); L.pc = unz(L.pc); return L; });
  // ------------------------------------------------------------------ mondi: ognuno porta una regola nuova
  const MONDI = [
    { n: "Il laboratorio di Mimì", s: "metodo scientifico", f: "1 + 1 + 1 = 0", c: "#db6a2c", r: "Scambia due oggetti vicini per metterne in fila almeno tre uguali. Quattro in fila fanno un laser, quattro in quadrato un neutrino, cinque a L o a T una supernova, cinque in fila un buco nero.", k: [["laser", "La luce del laser è coerente: tutte le onde vanno a tempo."], ["neutrini", "Ogni secondo circa 60 miliardi di neutrini solari attraversano un'unghia."], ["supernove", "Il ferro del sangue è nato in stelle esplose prima del Sole."]] },
    { n: "Stati della materia", s: "transizioni di fase", f: "Q = m L", c: "#2f8fc4", o: "ice", r: "Il ghiaccio sta sotto gli oggetti: fai una combinazione sopra una casella ghiacciata per scioglierla. Il ghiaccio spesso va sciolto due volte.", k: [["ghiaccio", "Mentre fonde, il ghiaccio resta a 0 °C: il calore serve a rompere i legami."], ["acqua", "L'acqua è più densa a 4 °C che a 0 °C: per questo i laghi gelano da sopra."], ["ghiaccio", "Si conoscono una ventina di forme cristalline diverse del ghiaccio."]] },
    { n: "Strati geologici", s: "stratigrafia", f: "il più antico è sotto", c: "#a5673a", o: "rock", r: "La roccia non si muove: fai combinazioni accanto per consumarla, uno strato alla volta. Laser e supernove la colpiscono direttamente.", k: [["strati", "In una successione indisturbata lo strato più basso è il più vecchio."], ["cristalli", "Nella grotta di Naica ci sono cristalli di gesso lunghi più di 10 metri."], ["placche", "Le placche si muovono di qualche centimetro all'anno, come crescono le unghie."]] },
    { n: "Via Lattea", s: "caduta libera", f: "h = ½ g t²", c: "#6a5bd6", m: 1, o: "milk", r: "Le bottiglie di latte di Mumù non si combinano: libera le caselle sotto e falle scendere fino alle frecce in fondo.", k: [["galassia", "Via Lattea viene dal greco: «galaxías» vuol dire lattea."], ["galassia", "Il Sole impiega circa 230 milioni di anni a girare attorno al centro della Galassia."], ["caduta", "Senza aria, una piuma e un martello cadono insieme: lo provarono sulla Luna nel 1971."]] },
    { n: "Legami chimici", s: "energia di legame", f: "2 H₂ + O₂ → 2 H₂O", c: "#2e9a63", o: "lock", r: "Un oggetto legato non si sposta e non cade. Mettilo in una combinazione, o colpiscilo, per rompere il legame.", k: [["diamante", "Diamante e grafite sono fatti solo di carbonio: cambiano i legami."], ["legami", "Rompere un legame costa sempre energia: è formarlo che la libera."], ["acqua", "Le molecole d'acqua sono piegate, con un angolo di circa 104,5°."]] },
    { n: "Colture in vitro", s: "crescita esponenziale", f: "N(t) = N₀ e^{kt}", c: "#7d9a1f", o: "mold", r: "La colonia di batteri cresce di una casella ogni turno in cui non la colpisci. Fai combinazioni accanto per eliminarla prima che si allarghi.", k: [["batteri", "In condizioni ideali Escherichia coli si divide ogni 20 minuti circa."], ["penicillina", "Fleming scoprì la penicillina da una muffa cresciuta per caso in una coltura."], ["DNA", "Il DNA di una sola cellula umana, disteso, è lungo circa 2 metri."]] },
    { n: "Scatole di Schrödinger", s: "misura quantistica", f: "(|vivo⟩ + |morto⟩)/√2", c: "#8a4fd0", o: "box", r: "Apri le scatole con una combinazione accanto. Finché è chiusa, dentro c'è una sovrapposizione: al 50% esce un oggetto speciale, al 50% uno normale.", k: [["gatto", "Schrödinger propose il gatto nel 1935 per mostrare quanto fosse strana la teoria."], ["misura", "La probabilità di un risultato è il modulo quadro della sua ampiezza."], ["decoerenza", "Un oggetto grande perde la sovrapposizione quasi subito, urtando l'aria e la luce."]] },
    { n: "Ottica", s: "rifrazione", f: "n₁ sin θ₁ = n₂ sin θ₂", c: "#d0457a", o: "prism", r: "Accendi i prismi con un laser: il raggio si divide e riparte ai due lati. Anche un neutrino li accende. Le combinazioni accanto non bastano.", k: [["prisma", "Newton usò un secondo prisma per mostrare che i colori sono già nella luce."], ["laser", "Il primo laser funzionò nel 1960, con un cristallo di rubino."], ["luce", "La luce del Sole impiega circa 8 minuti e 20 secondi per arrivare qui."]] },
    { n: "Decadimenti", s: "tempo di dimezzamento", f: "N = N₀ 2^{−t/τ}", c: "#c79a00", m: 1, o: "uran", r: "L'uranio ha un conto alla rovescia: combinalo prima che arrivi a zero, altrimenti decade in piombo e diventa un blocco.", k: [["uranio", "L'uranio 238 dimezza in circa 4,5 miliardi di anni e finisce in piombo 206."], ["Curie", "Marie Curie ha vinto due Nobel in due scienze diverse: fisica e chimica."], ["banane", "Le banane sono leggermente radioattive per il potassio 40."]] },
    { n: "Entanglement", s: "correlazioni quantistiche", f: "(|↑↓⟩ − |↓↑⟩)/√2", c: "#5a4be0", o: "ent", r: "Gli oggetti collegati dall'onda sono entangled: elimina uno dei due e sparisce anche l'altro, ovunque si trovi. Usali per arrivare dove non riesci.", k: [["Bell", "Il teorema di Bell è del 1964, gli esperimenti gli hanno dato ragione."], ["Nobel", "Il Nobel per la fisica 2022 è andato agli esperimenti sull'entanglement."], ["distanza", "L'entanglement non permette di mandare messaggi più veloci della luce."]] },
    { n: "Ponti di Einstein-Rosen", s: "relatività generale", f: "G_{μν} = 8πG T_{μν}/c⁴", c: "#1f8f8a", m: 1, o: "worm", r: "Due vortici dello stesso colore sono la stessa porta: puoi scambiare gli oggetti sulle due caselle come se fossero vicine.", k: [["ponti", "Einstein e Rosen descrissero il ponte nel 1935. Nessuno ne ha mai osservato uno."], ["GPS", "Senza la relatività il GPS sbaglierebbe di circa 10 km al giorno."], ["buchi neri", "La prima immagine di un buco nero, M87*, è del 2019."]] },
    { n: "Gravità variabile", s: "sistemi non inerziali", f: "F = G m M / r²", c: "#b8432f", m: 1, o: "grav", r: "La gravità cambia direzione dopo qualche mossa: la freccia dice dove cadono gli oggetti e fra quante mosse gira.", k: [["Luna", "Sulla Luna peseresti circa un sesto di quello che pesi sulla Terra."], ["orbita", "Sulla Stazione spaziale la gravità c'è quasi tutta: si galleggia perché si cade."], ["Newton", "La stessa legge fa cadere la mela e tiene la Luna in orbita."]] }];
  const NOMI = ["atomi", "beute", "eliche di DNA", "pianeti", "pi greco", "cristalli"], CO = ["#8455dd", "#35a86a", "#e8487f", "#f2a02c", "#3568d8", "#34bccb"];
  const BREVI = { c0: "atomi", c1: "beute", c2: "DNA", c3: "pianeti", c4: "pi greco", c5: "cristalli", ice: "ghiaccio", rock: "rocce", milk: "latte", lock: "legami", mold: "batteri", box: "scatole", prism: "prismi", uran: "uranio", ent: "coppie", empty: "da togliere" };
  // toccando un oggetto speciale o un ostacolo il gioco dice che cosa fa
  const SPIEGA = { 1: "Laser: mettilo in una fila di tre e spazza tutta la riga", 2: "Laser: mettilo in una fila di tre e spazza tutta la colonna", 3: "Supernova: mettila in una fila di tre ed esplode tutt'intorno", 4: "Buco nero: scambialo con un oggetto e toglie tutti quelli uguali", 5: "Neutrino: mettilo in una fila di tre e toglie anche un altro oggetto, dove serve",
    t: "Latte: libera le caselle sotto e fallo scendere fino alle frecce", u: "Uranio: combinalo prima che il numero arrivi a zero", e: "Entangled: togli uno dei due e sparisce anche l'altro", lock: "Oggetto legato: non si sposta. Mettilo in una combinazione per liberarlo", rock: "Roccia: fai una combinazione nella casella accanto", pb: "Piombo: fai una combinazione nella casella accanto", mold: "Batteri: fai una combinazione accanto, o a ogni turno crescono", box: "Scatola: aprila con una combinazione accanto", prism: "Prisma: si accende solo con un laser o un neutrino", ice: "Ghiaccio: fai una combinazione proprio sopra questa casella" };
  const spiega = i => { const S = G.S, b = S.b[i], p = S.p[i]; return b ? SPIEGA[b.pb ? "pb" : b.k] : S.lock[i] ? SPIEGA.lock : p && (p.t ? SPIEGA.t : p.s ? SPIEGA[p.s] : p.u ? SPIEGA.u : p.e ? SPIEGA.e : "") || (S.ice[i] ? SPIEGA.ice : ""); };
  const uno = (n, a, b) => n === 1 ? a : n + " " + b;
  const GOAL = { ice: "ghiaccio da sciogliere", rock: "rocce da rompere", milk: "bottiglie da far scendere", lock: "legami da rompere", mold: "batteri da eliminare", box: "scatole da aprire", prism: "prismi da accendere", uran: "uranio da raccogliere", ent: "coppie entangled da misurare", empty: "caselle da svuotare" };

  // ------------------------------------------------------------------ disegni: gli oggetti di scienza al posto delle caramelle
  const st = 'stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', shine = (x, y, r = -30, a = 11, b = 5) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".6"/>`;
  const gr = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const BASE = [
    gr("a", "#a67cf5", "#6a3bc4") + `<circle cx="50" cy="50" r="39" fill="url(#a)" ${st}/><g fill="none" stroke="#fff" stroke-width="4"><ellipse cx="50" cy="50" rx="33" ry="12" transform="rotate(30 50 50)"/><ellipse cx="50" cy="50" rx="33" ry="12" transform="rotate(-30 50 50)"/><ellipse cx="50" cy="50" rx="12" ry="33"/></g><circle cx="50" cy="50" r="9.500" fill="#ffab5e" stroke="#241b38" stroke-width="3"/><circle cx="79" cy="66" r="4.500" fill="#ffe3b8"/><circle cx="21" cy="66" r="4.500" fill="#ffe3b8"/><circle cx="50" cy="17" r="4.500" fill="#ffe3b8"/>`,
    gr("b", "#62d894", "#1f8a50") + `<path d="M39 10h22M42 10v26L15 80q-5 11 8 11h54q13 0 8-11L58 36V10" fill="#eafff3" ${st}/><path d="M31 57L18 80q-4 8 6 8h52q10 0 6-8L69 57q-10 6-19 0t-19 0z" fill="url(#b)"/><circle cx="40" cy="74" r="5.500" fill="#d9ffe9"/><circle cx="58" cy="68" r="4" fill="#d9ffe9"/><circle cx="62" cy="80" r="3" fill="#d9ffe9"/><circle cx="50" cy="48" r="3" fill="#35a86a"/>${shine(47, 28, 90, 9, 2.6)}`,
    gr("c", "#ff86ad", "#cf2a65") + `<g fill="none" stroke-linecap="round"><path d="M27 10C27 38 73 36 73 52S27 66 27 90M73 10C73 38 27 36 27 52S73 66 73 90" stroke="#241b38" stroke-width="21"/><path d="M34 20h32M36 74h28M32 83h36" stroke="#ffe0ea" stroke-width="5"/><path d="M73 10C73 38 27 36 27 52S73 66 73 90" stroke="#ffb3cb" stroke-width="12.500"/><path d="M27 10C27 38 73 36 73 52S27 66 27 90" stroke="url(#c)" stroke-width="12.500"/></g>`,
    gr("d", "#ffd15c", "#e07c14") + `<path d="M12 66C4 60 20 44 50 33s46-10 41-1" fill="none" stroke="#241b38" stroke-width="13" stroke-linecap="round"/><circle cx="50" cy="50" r="31" fill="url(#d)" ${st}/><path d="M21 44q30 9 57-7M20 56q32 12 60-6M29 71q22 6 41-4" fill="none" stroke="#b95a08" stroke-width="4" opacity=".55"/><path d="M11 67c4 7 30 1 55-11s31-24 24-27" fill="none" stroke="#241b38" stroke-width="13" stroke-linecap="round"/><path d="M11 67c4 7 30 1 55-11s31-24 24-27" fill="none" stroke="#ffe9bd" stroke-width="6" stroke-linecap="round"/>${shine(39, 32)}`,
    gr("e", "#6d9bff", "#1f48b8") + `<rect x="12" y="12" width="76" height="76" rx="20" fill="url(#e)" ${st}/><path d="M27 40q4-9 13-9h33M42 32c0 17-2 29-9 39M59 32v27q0 12 11 9" fill="none" stroke="#fff" stroke-width="8.500" stroke-linecap="round" stroke-linejoin="round"/>${shine(31, 21, -8, 9, 3.4)}`,
    gr("f", "#a5f3f7", "#1b9aae") + `<path d="M50 7l25 21 9 33-20 31H36L16 61l9-33z" fill="url(#f)" ${st}/><path d="M50 7L40 40l10 52 10-52zM25 28l15 12-4 52M75 28L60 40l4 52M16 61l24-21h20l24 21" fill="none" stroke="#0d6373" stroke-width="2.600" opacity=".65"/><path d="M50 9L41 39 26 29z" fill="#fff" opacity=".65"/>`];
  const svg = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${x}</svg>`;
  const star = (n, R, r) => { let d = ""; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, q = i & 1 ? r : R; d += (i ? "L" : "M") + (50 + q * Math.sin(a)).toFixed(1) + " " + (50 - q * Math.cos(a)).toFixed(1); } return d + "z"; };
  const mini = (c, k) => `<g transform="translate(${50 - 50 * k} ${50 - 50 * k}) scale(${k})">${BASE[c]}</g>`;
  const ART = {
    bh: `<circle cx="50" cy="50" r="42" fill="#ffb35c" opacity=".25"/><ellipse cx="50" cy="50" rx="45" ry="17" transform="rotate(-20 50 50)" fill="none" stroke="#241b38" stroke-width="13"/><circle cx="50" cy="50" r="29" fill="#0a0614" stroke="#ffb35c" stroke-width="5"/><path d="M8 65c7 9 38 4 62-9s28-23 22-26" fill="none" stroke="#ff9440" stroke-width="7" stroke-linecap="round"/><path d="M12 65c10 5 36 0 56-10" fill="none" stroke="#fff1d6" stroke-width="2.500"/><circle cx="41" cy="40" r="2" fill="#fff"/><circle cx="58" cy="36" r="1.500" fill="#fff"/>`,
    milk: gr("m", "#ffffff", "#efe6d6") + `<path d="M38 9h24v13q14 8 14 24v36q0 10-10 10H34q-10 0-10-10V46q0-16 14-24z" fill="#d8f0ff" ${st}/><path d="M28 48q11-6 22 0t22 0v34q0 6-6 6H34q-6 0-6-6z" fill="url(#m)"/><rect x="36" y="6" width="28" height="11" rx="4" fill="#db6a2c" ${st}/><circle cx="50" cy="68" r="12" fill="#7a4fd0"/><path d="M46 61v16M46 70q8 2 8-9v9q0 3 3 2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${shine(34, 40, 90, 9, 2.6)}`,
    rock1: gr("r", "#c79a70", "#8a5a36") + `<path d="M8 30L24 9l33-2 31 13 5 38-12 30-36 6-32-9z" fill="url(#r)" ${st}/><path d="M14 40q34-12 74 0M11 62q40 11 78 0" fill="none" stroke="#6b4022" stroke-width="4" opacity=".5"/><path d="M50 50a4 4 0 1 1 5 4a9 9 0 1 1 6-9a14 14 0 1 1-14-12" fill="none" stroke="#f3dcc0" stroke-width="3.500" stroke-linecap="round"/>`,
    rock2: gr("r", "#a7825f", "#5f3d25") + `<rect x="6" y="6" width="88" height="88" rx="15" fill="url(#r)" ${st}/><path d="M7 34q44-13 86 1v17q-44 12-86 0z" fill="#d1a67b"/><path d="M8 70q42-12 84 0" fill="none" stroke="#3f2614" stroke-width="5" opacity=".55"/><path d="M24 20l10 6M66 79l12-3" stroke="#e8cba8" stroke-width="4" stroke-linecap="round"/>`,
    rock3: gr("r", "#7d7284", "#372f42") + `<rect x="4" y="4" width="92" height="92" rx="11" fill="url(#r)" ${st}/><path d="M5 28q46-11 90 0v14q-46 11-90 0z" fill="#a5673a"/><path d="M5 60q46-11 90 0v15q-46 11-90 0z" fill="#c79a70"/><path d="M20 14h16M62 88h18" stroke="#b7aec2" stroke-width="4" stroke-linecap="round"/>`,
    lead: gr("l", "#a4a9b8", "#565b6c") + `<rect x="9" y="9" width="82" height="82" rx="10" fill="url(#l)" ${st}/><text x="50" y="66" text-anchor="middle" font-family="Georgia,serif" font-size="46" font-weight="700" fill="#fff">Pb</text><text x="18" y="28" font-family="monospace" font-size="15" fill="#fff">82</text>`,
    mold: `<circle cx="50" cy="50" r="44" fill="#eef7cf" ${st}/><circle cx="50" cy="50" r="37" fill="none" stroke="#b9cf74" stroke-width="2.500"/>` + [[34, 36, 13], [62, 31, 9], [66, 58, 14], [38, 65, 11], [50, 48, 7], [53, 78, 6], [22, 53, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#86a81f" stroke="#4e6b0c" stroke-width="2.800" stroke-dasharray="3 2.600"/>`).join("") + `<g fill="#1f2b06"><circle cx="30" cy="35" r="2.600"/><circle cx="39" cy="35" r="2.600"/><circle cx="61" cy="57" r="2.600"/><circle cx="71" cy="57" r="2.600"/></g><path d="M31 41q3.500 3 7 0M62 63q4 3.500 8 0" fill="none" stroke="#1f2b06" stroke-width="2.400" stroke-linecap="round"/>`,
    box: gr("s", "#e9b77c", "#b87a3c") + `<path d="M10 34L50 16l40 18v44L50 94 10 78z" fill="url(#s)" ${st}/><path d="M10 34l40 17 40-17M50 51v43" fill="none" ${st}/><path d="M30 25l40 17v12" fill="none" stroke="#f7e3c2" stroke-width="7"/><text x="30" y="72" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="21" fill="#4a2a0c" transform="skewY(22) translate(0 -14)">|ψ⟩</text><path d="M62 72q8-9 16-6" fill="none" stroke="#4a2a0c" stroke-width="3.500" stroke-linecap="round"/>`,
    prism0: `<path d="M50 10L93 86H7z" fill="#dfe7f5" ${st}/><path d="M50 10L62 60 93 86M62 60L7 86" fill="none" stroke="#8b9ab8" stroke-width="3"/><path d="M50 18L58 58 20 80z" fill="#fff" opacity=".7"/>`,
    prism1: `<defs><linearGradient id="q" x1="0" x2="1"><stop offset="0" stop-color="#ff5d5d"/><stop offset=".25" stop-color="#ffb547"/><stop offset=".5" stop-color="#7be06a"/><stop offset=".75" stop-color="#4bb7ff"/><stop offset="1" stop-color="#a86bff"/></linearGradient></defs><path d="M50 10L93 86H7z" fill="url(#q)" ${st}/><path d="M50 10L62 60 93 86M62 60L7 86" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M50 20L57 56 24 77z" fill="#fff" opacity=".55"/>`,
    ice1: `<rect x="3" y="3" width="94" height="94" rx="14" fill="#9fdcff" opacity=".75"/><path d="M50 17v66M21 33l58 34M79 33L21 67M50 27l-8-7M50 27l8-7M50 73l-8 7M50 73l8 7" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`,
    ice2: `<rect x="1" y="1" width="98" height="98" rx="12" fill="#4fa9e0"/><rect x="8" y="8" width="84" height="84" rx="9" fill="none" stroke="#d9f3ff" stroke-width="4"/><path d="M50 17v66M21 33l58 34M79 33L21 67" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M12 30L30 12M70 88l18-18" stroke="#fff" stroke-width="4" opacity=".7"/>`,
    lock: `<g fill="none" stroke-linecap="round"><path d="M14 14L86 86M86 14L14 86" stroke="#241b38" stroke-width="13"/><path d="M14 14L86 86M86 14L14 86" stroke="#c9d3e6" stroke-width="7"/></g>` + [[14, 14], [86, 14], [14, 86], [86, 86]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="12" fill="${i % 3 ? "#e8524a" : "#f4f6fb"}" ${st}/>`).join(""),
    exit: `<path d="M34 78l16 16 16-16" fill="none" stroke="#db6a2c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    lh: `<path d="M3 50h94" stroke="#241b38" stroke-width="19" stroke-linecap="round"/><path d="M5 50h90" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M8 50h84" stroke="#ff4d5e" stroke-width="4.500" stroke-linecap="round"/><path d="M16 38L4 50l12 12M84 38l12 12-12 12" fill="none" stroke="#241b38" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 38L4 50l12 12M84 38l12 12-12 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    nova: `<path d="${star(12, 49, 38)}" fill="#ffd34d" stroke="#241b38" stroke-width="3.500" stroke-linejoin="round"/><path d="${star(12, 43, 34)}" fill="#ff8a3c"/>`,
    nu: `<circle cx="50" cy="50" r="45" fill="#fff" fill-opacity=".85" stroke="#241b38" stroke-width="3.500"/><circle cx="50" cy="50" r="39" fill="none" stroke="#7a4fd0" stroke-width="4" stroke-dasharray="9 6"/>`,
    nub: `<circle cx="77" cy="77" r="18" fill="#7a4fd0" stroke="#241b38" stroke-width="3.500"/><path d="M69 70q6 2 7 15 9-4 10-15" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>`,
    ur: `<circle cx="76" cy="76" r="22" fill="#ffe14d" stroke="#241b38" stroke-width="4"/>`, ent: `<circle cx="50" cy="50" r="46" fill="none" stroke="#ff9440" stroke-width="5" stroke-dasharray="10 7"/>`,
    worm: `<g fill="none" stroke-linecap="round"><path d="M50 50a7 7 0 0 1 14 0a16 16 0 0 1-32 0a25 25 0 0 1 50 0a34 34 0 0 1-68 0" stroke="#fff" stroke-width="5" opacity=".9"/></g>` };
  // casse e collezione (milk-chest.js): forma degli oggetti, mucca, sfondo e abilità
  const KX = window.MX_CHEST, kab = id => !!KX && KX.ab("muule", id), kv = s => KX ? KX.val("muule", s) : null, look = (b, v) => v ? v.b + `<g transform="translate(10 10) scale(.8)">${b.replaceAll("#241b38", v.o)}</g>` : b;
  const SRC = {}, mkSrc = () => BASE.forEach((b0, c) => { const b = look(b0, kv("oggetti")); SRC["c" + c] = b; SRC["c" + c + "h"] = b + ART.lh; SRC["c" + c + "v"] = b + `<g transform="rotate(90 50 50)">${ART.lh}</g>`; SRC["c" + c + "s"] = ART.nova + mini(c, .62); SRC["c" + c + "n"] = ART.nu + mini(c, .62) + ART.nub; }); mkSrc(); for (const k in ART) SRC[k] = ART[k];
  let uid = 0; const icon = k => { const u = "u" + ++uid; return svg(SRC[k]).replace('width="200" height="200"', 'aria-hidden="true"').replace(/id="(\w)"/g, `id="$1${u}"`).replace(/url\(#(\w)\)/g, `url(#$1${u})`); };   // sfumature con nomi sempre diversi: quelle di una pagina nascosta non si vedono
  const GI = k => k[0] === "c" && k.length === 2 ? k : { ice: "ice1", rock: "rock1", mold: "mold", box: "box", prism: "prism1", uran: "ur", ent: "ent", lock: "lock", milk: "milk", empty: "worm" }[k];
  const gicon = k => k === "uran" ? svg(ART.ur + `<g transform="translate(76 76)" fill="#241b38">${[0, 120, 240].map(a => `<path transform="rotate(${a})" d="M0 0L-7 -15A17 17 0 0 1 7 -15z"/>`).join("")}<circle r="4" fill="#ffe14d"/></g>`).replace('viewBox="0 0 100 100"', 'viewBox="50 50 52 52"') : k === "ent" ? svg(`<circle cx="22" cy="68" r="17" fill="#8455dd" ${st}/><circle cx="78" cy="32" r="17" fill="#e8487f" ${st}/><path d="M34 58q6-14 12-6t9 0 9-10" fill="none" stroke="#ff9440" stroke-width="6" stroke-linecap="round"/>`) : k === "empty" ? svg(`<rect x="14" y="14" width="72" height="72" rx="16" fill="none" stroke="#8455dd" stroke-width="7" stroke-dasharray="13 9"/><path d="M32 50h36" stroke="#8455dd" stroke-width="8" stroke-linecap="round"/>`) : icon(GI(k));
  const AIDS = [["pinza", "Pinza ottica", "toglie un oggetto o uno strato", "a.........a../aa.......aa../.aa.....aa.../..aa...aa..../...aa.aa...../....bbb....../....bcb....../....bbb....../...aa.aa...../..aa...aa..../.aa.....aa.../aa.......aa../a.........a.."], ["tunnel", "Effetto tunnel", "scambia due oggetti lontani", ".....bbb...../.....bbb...../.....bbb...../.....bbb..a../.....bbb..aa./aaaa.bbb.aaaa/aaaacccccaaaa/aaaa.bbb.aaaa/.....bbb..aa./.....bbb..a../.....bbb...../.....bbb...../.....bbb....."], ["entropia", "Entropia", "rimescola la scacchiera", ".aa.......bb./.aa...cc..bb./......cc...../...bb......../...bb.....aa./bb......a.aa./bb..aa..a..../....aa.....bb/.cc.....cc.bb/.cc..b..cc.../.....b......./..aa.....aa../..aa.....aa.."], ["tempo", "Inversione temporale", "annulla l'ultima mossa", "a..aaaaaa..../aaaa....aaa../aaa.......aa./aaaa...b...a./.......b...aa/.......b....a/a......b....a/a......bbb..a/aa.........aa/.a.........a./.aa.......aa./..aaa...aaa../....aaaaa...."], ["cata", "Catalizzatore", "aggiunge 3 mosse", ".......ccc.../......ccc..../.....ccc...../....ccc....../...cccccc..../......ccc..../.....ccc...../....ccc..a.../...ccc...a.../..ccc..aaaaa./..cc.....a.../..c......a.../............."]];
  // interfaccia in pixel art, come Muurvivor e Mumù Kart: griglie di caratteri che diventano quadratini, titoli con il carattere a pixel di milk-pixel.js.
  // Gli oggetti sulla scacchiera restano nitidi: lì conta riconoscerli al volo
  const PX = window.MX_PX, INK = "#140c1e", grid = (a, P, w = a[0].length) => { const D = {}; a.forEach((l, y) => { for (let x = 0; x < l.length;) { const c = l[x]; let n = 1; while (l[x + n] === c) n++; if (P[c]) D[c] = (D[c] || "") + `M${x} ${y}h${n}v1h-${n}z`; x += n; } }); return `<svg viewBox="0 0 ${w} ${a.length}" shape-rendering="crispEdges" aria-hidden="true">${Object.keys(D).map(c => `<path fill="${P[c]}" d="${D[c]}"/>`).join("")}</svg>`; };
  const ai = d => grid(d.split("/"), { a: "#cdb8f2", b: "#ff9a4c", c: "#ffd35c" });
  // scritte: quelle grandi sono scolpite (milk-gui3d.js), quelle piccole restano testo
  const G3 = window.MX_GUI3; function pix(t, o = {}) { const s = o.s || 3, w = o.w || Math.min(460, innerWidth - 28) - 64; return s < 2.4 ? G3.small(t, s * 7.6, o.c === undefined ? "#ffd35c" : o.c, o.a) : G3.text(G3.nice(t), { h: s * 10, w, a: o.a, ...(o.c2 === "" ? { c: o.c || "#ffffff", c2: "#d9cdf5", e: "#4a3a7c" } : o.c ? { c: o.c, c2: o.c2 || o.c, e: "#4a3a7c" } : {}) }); }
  const num = (e, t, o) => { t = String(t); const k = t + (o.c || ""); if (e.dataset.t === k) return; e.dataset.t = k; e.replaceChildren(pix(t, { c2: "", c: "#fff", ...o })); };

  // ------------------------------------------------------------------ stile
  const css = document.createElement("style");
  css.textContent = `
.mxml{--u-bg:#120c24;--u-pan:#1d1533;--u-ink:#f3edff;--u-2:#c9bee6;--u-mut:#a99ccc;--u-line:#55438a;--u-acc:#ffb35c;--u-btn:#e8742f;--u-vio:#a57bff;--u-cell:#2b2050;--u-cell2:#352860;--wc:#db6a2c;--nx:#db6a2c;--ink:#140c1e;
  background-color:var(--u-bg)!important;color:var(--u-ink);cursor:default!important;touch-action:manipulation!important;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font:400 15px/1.45 "Geist",system-ui,sans-serif}
.mxml *{box-sizing:border-box}.mxml button{font:inherit;color:inherit;cursor:pointer}.mxml button:focus-visible,.mxml canvas:focus-visible{outline:3px solid #ffd35c;outline-offset:2px}.mxml canvas:not(.ucow):not(.ubg):not(.mxcbg):not(.orb){position:static!important;inset:auto!important}.mxml .ucow{right:auto!important;bottom:auto!important}
.mxml canvas.px{display:block;margin:0 auto;image-rendering:pixelated;max-width:100%}.mxml canvas.ubg{position:absolute!important;inset:0!important;width:100%;height:100%;image-rendering:pixelated;pointer-events:none}
.mxml .uhud{position:absolute;left:0;right:0;top:0;height:calc(60px + env(safe-area-inset-top));padding:env(safe-area-inset-top) calc(12px + env(safe-area-inset-right)) 0 calc(12px + env(safe-area-inset-left));display:flex;align-items:center;gap:8px;z-index:5}
.mxml .uhud .mxhome,.mxml .uhud .mxsnd,.mxml .upill,.mxml .ugo,.mxml .mxname button{border:3px solid var(--ink)!important;border-radius:0!important;background:#3a2a66!important;color:#f3edff!important;box-shadow:inset 3px 3px 0 #6a52a8,inset -3px -3px 0 #22173f;font-weight:600;transition:none}
.mxml .uhud .mxhome,.mxml .uhud .mxsnd{width:42px;height:42px;flex:none}.mxml .mxsndpop{border-radius:0!important;border:3px solid var(--ink)!important;background:var(--u-pan)!important;color:var(--u-ink)!important;box-shadow:0 0 0 3px #55438a!important}
.mxml .uhud h1{margin:0 auto 0 4px;min-width:0;overflow:hidden}.mxml .uhud h1 canvas.px{margin:0;max-width:none}
.mxml .upill{padding:8px 14px;min-height:42px;font-size:15px;white-space:nowrap}.mxml .ugo{min-height:46px;padding:9px 22px;font-size:16px;background:#e8742f!important;color:#1d0d04!important;box-shadow:inset 3px 3px 0 #ffb27a,inset -3px -3px 0 #a5450f}
@media (hover:hover){.mxml .upill:hover:not(:disabled),.mxml .uhud .mxhome:hover{background:#4a3782!important}.mxml .ugo:hover:not(:disabled){background:#f58540!important}}.mxml .upill:active:not(:disabled),.mxml .ugo:active,.mxml .uhud .mxhome:active{transform:translateY(2px)}.mxml .upill:disabled{opacity:.45;cursor:default}
/* mappa */
.mxml .umap{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding-top:calc(60px + env(safe-area-inset-top))}.mxml .umap[hidden]{display:none}
.mxml .umap::before{content:"";position:fixed;left:0;right:0;top:0;height:calc(60px + env(safe-area-inset-top));background:var(--u-pan);z-index:4;border-bottom:3px solid var(--ink);box-shadow:0 3px 0 #55438a}
.mxml .uw{position:relative;overflow:hidden}
.mxml .uwi{position:relative;width:min(520px,100%);margin:0 auto;padding:34px 0 34px}.mxml .uwh{width:fit-content;max-width:calc(100% - 28px);margin:0 auto 14px;padding:12px 18px 14px;text-align:center;background:var(--u-pan);border:3px solid var(--ink);box-shadow:0 0 0 3px var(--wc)}.mxml .uwh small{font:500 13px "Geist Mono",monospace;color:var(--u-mut)}.mxml .uwh h2{margin:7px 0 8px}.mxml .uwh em{font:500 15px "Geist Mono",monospace;color:color-mix(in srgb,var(--wc) 55%,#fff)}
.mxml .uway{position:relative}
.mxml .nd{position:absolute;width:64px;height:74px;margin:-34px 0 0 -32px;border:0;background:none;padding:0 0 10px;display:grid;place-items:center}.mxml .nd .orb{position:absolute!important;inset:0!important;width:100%;height:100%;image-rendering:pixelated}.mxml .nd .g3s{position:relative;color:#fff!important;font-weight:800;font-size:19px!important;text-shadow:0 1px 2px rgba(20,12,30,.7)}.mxml .nd.ex{width:76px;height:86px;margin:-40px 0 0 -38px}.mxml .nd:disabled .g3s{color:#8f83b4!important;text-shadow:none}
@media (hover:hover){.mxml .nd:hover:not(:disabled){filter:brightness(1.12)}}.mxml .nd:active:not(:disabled){transform:translateY(4px)}.mxml .nd:disabled{cursor:default}
.mxml .nd.now::before{content:"";position:absolute;inset:-9px -9px -1px;border-radius:50%;border:4px solid #fff;animation:uN 1.1s ease-in-out infinite alternate}.mxml:has(>.gm) .nd.now::before{animation-play-state:paused}@keyframes uN{to{inset:-14px -14px -6px;border-color:var(--wc)}}
.mxml .nd .sts{position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);display:flex}.mxml .nd .sts svg{width:19.5px;height:19.5px;margin:0 -1px}.mxml .nd .sts svg:nth-child(2){transform:translateY(3px)}
.mxml .nd small{position:absolute;z-index:1;top:-20px;border-radius:7px;left:50%;transform:translateX(-50%);font:600 12px/1 "Geist Mono",monospace;color:#ffd35c;background:var(--ink);padding:3px 6px;white-space:nowrap}
.mxml .ucow{position:absolute!important;width:104px!important;height:78px!important;pointer-events:none;image-rendering:pixelated}.mxml .udec{position:absolute;width:66px;height:66px;opacity:.6;pointer-events:none}.mxml .udec canvas{width:66px;height:66px;display:block;image-rendering:auto!important}
/* partita */
.mxml .upl{position:absolute;inset:0;padding:calc(64px + env(safe-area-inset-top)) 8px calc(10px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:8px}.mxml .upl[hidden]{display:none}.mxml .upl>*{position:relative}
.mxml .utop{width:min(560px,100%);display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:stretch;flex:none;padding-top:4px}
.mxml .ubx{background:var(--u-pan);border:3px solid var(--ink);box-shadow:inset 0 0 0 3px #3a2a66;padding:8px 12px;text-align:center;display:flex;flex-direction:column;justify-content:center;gap:4px}.mxml .ubx small{font:500 12px/1.2 "Geist Mono",monospace;color:var(--u-mut)}
.mxml .ugl{flex-direction:row;gap:4px 14px;align-items:center;flex-wrap:wrap;min-height:66px}.mxml .ugl span{display:flex;align-items:center;gap:6px}.mxml .ugl svg{width:32px;height:32px;flex:none}.mxml .ugl span>div{display:grid;justify-items:start;gap:3px}.mxml .ugl small{font:500 12px/1.1 "Geist",system-ui,sans-serif;color:var(--u-2);text-align:left}.mxml .ugl.tre{gap:4px 9px}.mxml .ugl.tre svg{width:24px;height:24px}.mxml .ugl.tre span{gap:4px}.mxml .ugl.tre small{font-size:11px}.mxml .ugl b canvas.px{margin:0}.mxml .ugl span.ok{opacity:.6}.mxml .ugl span.bump svg{animation:uB .3s steps(3)}@keyframes uB{50%{transform:scale(1.3)}}
.mxml .uscr{min-width:84px}.mxml .ubar{position:relative;height:9px;background:var(--ink);margin-top:3px}.mxml .ubar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffb27a 3px,#e8742f 3px);width:0;transition:width .3s steps(6)}.mxml .ubar u{position:absolute;top:-3px;width:3px;height:15px;background:#ffd35c}
.mxml .ubd{position:relative;flex:none;border:3px solid var(--ink);box-shadow:0 0 0 3px var(--wc);background:#1a1230}.mxml .ubd canvas:not(.px){display:block;touch-action:none}.mxml .umsg{position:absolute;left:0;right:0;top:38%;text-align:center;pointer-events:none;opacity:0;padding:12px 0;background:rgba(20,12,30,.78)}.mxml .umsg.on{animation:uM 1.15s steps(14) both}@keyframes uM{0%{opacity:0;transform:scale(.6)}18%{opacity:1;transform:scale(1.06)}30%,72%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-14px)}}.mxml .umsg canvas+canvas{margin-top:6px}
.mxml .ubot{width:min(560px,100%);display:flex;gap:8px;align-items:center;flex:none}.mxml .umas{width:92px!important;height:69px!important;flex:none;image-rendering:pixelated}.mxml .uaid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;flex:1}
.mxml .uaid button{position:relative;border:3px solid var(--ink);background:#3a2a66;box-shadow:inset 3px 3px 0 #6a52a8,inset -3px -3px 0 #22173f;height:58px;padding:0;display:grid;place-items:center}.mxml .uaid svg{width:26px;height:26px}.mxml .uaid i{position:absolute;right:-4px;top:-7px;min-width:21px;height:20px;background:#ffd35c;border:2px solid var(--ink);color:#1d0d04;font:600 12.5px/16px "Geist Mono",monospace;padding:0 4px}.mxml .uaid button:disabled{opacity:.42;cursor:default}.mxml .uaid button.on{background:#e8742f;box-shadow:inset 3px 3px 0 #ffb27a,inset -3px -3px 0 #a5450f}.mxml .uaid button:active:not(:disabled){transform:translateY(2px)}.mxml .uaid small{display:none}
.mxml .utip{width:min(560px,100%);min-height:22px;text-align:center;font-size:15px;line-height:1.35;color:var(--u-ink);text-shadow:0 2px 0 var(--ink);flex:none}
.mxml .ugr{position:absolute;right:6px;top:-16px;background:#ffd35c;color:#1d0d04;border:3px solid var(--ink);padding:2px 8px;font:600 13px "Geist Mono",monospace;z-index:2}.mxml .ugr[hidden]{display:none}
.mxml.wide .upl{display:grid;grid-template-columns:auto minmax(260px,330px);grid-template-rows:auto auto 1fr auto;justify-content:center;gap:10px 24px;padding:calc(72px + env(safe-area-inset-top)) 20px 16px;align-items:start}.mxml.wide .upl>.ubg{grid-area:auto}.mxml.wide .ubd{grid-column:1;grid-row:1/5}.mxml.wide .utop,.mxml.wide .utip,.mxml.wide .ubot{grid-column:2}.mxml.wide .utop{grid-template-columns:1fr 1fr}.mxml.wide .ugl{grid-column:1/3;grid-row:2;padding:12px}.mxml.wide .ubot{flex-direction:column;align-items:stretch}.mxml.wide .umas{width:208px!important;height:156px!important;align-self:center}.mxml.wide .utip{text-align:left;min-height:44px}
.mxml.wide:not(.low) .uaid{grid-template-columns:1fr}.mxml.wide:not(.low) .uaid button{display:flex;align-items:center;gap:12px;padding:0 14px;height:48px;font-weight:600}.mxml.wide:not(.low) .uaid small{display:block;font-size:15px}.mxml.wide:not(.low) .uaid i{top:auto;right:12px}.mxml.low .umas{display:none}
.mxml:not(.wide) .utip{min-height:42px;display:grid;place-items:center;text-wrap:balance}.mxml .utip.no{color:#ffb35c;font-weight:600}
.mxml .uaid.es,.mxml.wide:not(.low) .uaid.es{grid-template-columns:repeat(3,minmax(0,1fr))}.mxml:not(#_) .uaid.es button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0 2px;height:62px;font-weight:600}.mxml:not(#_) .uaid.es small{display:block;font-size:13px;line-height:1}.mxml .uaid.es svg{width:24px;height:24px}
.mxml .uaid button.qui{animation:uQ .9s steps(2) infinite}@keyframes uQ{50%{filter:brightness(1.7)}}
/* carte */
.mxml .uov{position:absolute;inset:0;z-index:8;overflow:auto;background:rgba(11,8,20,.72);display:grid;justify-items:center;align-items:safe center;padding:calc(20px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom));touch-action:pan-y}.mxml .uov[hidden]{display:none}
.mxml .ucd{width:min(460px,100%);background:var(--u-pan);border:4px solid var(--ink);box-shadow:0 0 0 3px #55438a,0 14px 0 3px rgba(0,0,0,.4);padding:22px;text-align:center}.mxml .ucd h2{margin:8px 0 12px}.mxml .ucd>small{font:500 13px "Geist Mono",monospace;color:var(--u-mut)}.mxml .ucd p{margin:0 0 12px;color:var(--u-2);text-wrap:pretty}
.mxml .ugs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0}.mxml .ugs span{display:flex;align-items:center;gap:9px;background:#281d47;border:3px solid var(--ink);padding:7px 14px 7px 9px;font-size:14.5px;text-align:left}.mxml .ugs svg{width:39px;height:39px}.mxml .ugs b{font:600 18px "Geist Mono",monospace;color:#ffd35c}
.mxml .urule{display:grid;grid-template-columns:52px 1fr;gap:12px;text-align:left;padding:11px 13px;margin:12px 0;background:#281d47;border:3px solid var(--ink);box-shadow:inset 0 0 0 3px color-mix(in srgb,var(--wc) 55%,#281d47);align-items:center}.mxml .urule svg{width:52px;height:52px}.mxml .urule b{font-weight:600;display:block}.mxml .urule span{font-size:14.5px;color:var(--u-2)}
.mxml .ust{display:flex;justify-content:center;gap:4px;margin:12px 0 8px}.mxml .ust svg{width:65px;height:65px}.mxml .ust svg:nth-child(2){transform:translateY(-10px)}.mxml .ust.pop svg{animation:uS .4s steps(5) both;animation-delay:calc(var(--i)*.16s)}@keyframes uS{from{opacity:0;scale:.3}}
.mxml .urw{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px}.mxml .usc{margin:4px 0 12px}.mxml .ucd ol{text-align:left;columns:2;padding-left:24px;font-size:14px;color:var(--u-2);margin:8px 0}.mxml .ucd ol .me{color:var(--u-acc)}.mxml .mxu{font-style:italic;color:var(--u-acc)}.mxml .mxname input{color:var(--u-ink);border:3px solid #55438a;border-radius:0;background:#140e26}
.mxml .udex{display:grid;gap:10px;text-align:left}.mxml .udex .urule{margin:0}.mxml .ucd.big{width:min(680px,100%)}
html.mxmuule .gamebtn{display:none!important}html.mxeco .mxml .nd.now::before{animation:none}html.noanim .mxml *{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}html.noanim .mxml .nd.now::before{animation:none}html.noanim .mxml .umsg.on{animation:uM 1.15s steps(1) both!important}@media (prefers-reduced-motion:reduce){.mxml .nd.now::before{animation:none}}
.mxml .mxcb{border:3px solid var(--ink)!important;border-radius:0!important;background:#3a2a66!important;color:#f3edff!important;box-shadow:inset 3px 3px 0 #6a52a8,inset -3px -3px 0 #22173f!important;padding:9px 14px!important}
.mxml .uchest{position:absolute;left:calc(14px + env(safe-area-inset-left));bottom:calc(16px + env(safe-area-inset-bottom));z-index:6}.mxml.play .uchest{display:none!important}
.mxml .mxcbg.soft{opacity:.7}
@media (max-width:560px){.mxml .uhud{gap:6px;padding-left:calc(8px + env(safe-area-inset-left));padding-right:calc(8px + env(safe-area-inset-right))}.mxml .uhud .mxhome,.mxml .uhud .mxsnd{width:40px;height:40px}.mxml .uhud .upill{padding:8px;font-size:14px}.mxml:not(.wide) .upl{justify-content:space-evenly}.mxml .ucd{padding:18px 14px}.mxml .uhud h1{margin-left:2px}.mxml .umas{width:72px!important;height:54px!important}}`;
  document.head.append(css);
  const STG = ["......o......",".....ofo.....",".....ofo.....","....offfo....","ooooofffooooo","offffffffffso",".offffffffso.","..offfffffo..","..offfffffo..",".offffoffffo.",".offfo.offfo.",".ofoo...oofo.",".oo.......oo."], STON = grid(STG, { o: "#5a2a08", f: "#ffc83d", s: "#e8892a" }), STOF = grid(STG, { o: "#0f0919", f: "#3a2d5c", s: "#30254d" }), STAR = on => on ? STON : STOF;

  // ------------------------------------------------------------------ pagina e salvataggio
  const box = document.createElement("div"); box.className = "mxgame mxml"; box.hidden = true;
  box.innerHTML = `<div class="uhud"><span class="mxleft"><button class="mxhome" type="button" title="Esci dal gioco (Esc)" aria-label="Esci dal gioco">${window.MX_HOME_ICON || "⌂"}</button></span><h1></h1><button class="upill" type="button" id="uHelp">Regole</button><button class="upill" type="button" id="uBack">Mappa</button></div>
    <div class="umap"></div><div class="upl" hidden><canvas class="ubg" aria-hidden="true"></canvas><div class="utop"><div class="ubx" id="uMv"><small>mosse</small><b></b></div><div class="ubx ugl"></div><div class="ubx uscr"><small>punti</small><b></b><div class="ubar"><i></i></div></div></div>
    <div class="ubd"><div class="ugr" hidden></div><canvas tabindex="0" role="application" aria-label="Scacchiera: frecce per spostarti, Invio per scegliere"></canvas><div class="umsg"></div></div><div class="utip" aria-live="polite"></div><div class="ubot"><canvas class="umas" width="104" height="78" aria-hidden="true"></canvas><div class="uaid"></div></div></div><div class="uov" hidden></div>`;
  document.body.append(box);
  const $ = s => box.querySelector(s), map = $(".umap"), pl = $(".upl"), ov = $(".uov"), cv = $(".ubd canvas"), g = cv.getContext("2d"), RC = document.documentElement.classList;
  if (window.MX_SOUND_BTN) $(".mxhome").after(window.MX_SOUND_BTN(), window.MX_SOUND_BTN("eco"), window.MX_SOUND_POP(true));
  const SFX = (n, v) => window.MX_SFX && window.MX_SFX(n, v), KEY = "milkex.muule", fmt = n => Math.round(n).toLocaleString("it-IT"), eco = window.MX_ECO.on, calm = () => RC.contains("noanim") || matchMedia("(prefers-reduced-motion:reduce)").matches;
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.v === 1) return v; } catch { } return { v: 1, l: {}, b: { pinza: 2, tunnel: 2, entropia: 2, tempo: 2, cata: 1 }, f: {}, at: 0 }; };
  let D = load(); const save = () => { D.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { } };
  const top = () => { let n = 1; while (D.l[n]) n++; return Math.min(n, LEV.length); }, total = () => Object.values(D.l).reduce((s, x) => s + x[1], 0), stars = () => Object.values(D.l).reduce((s, x) => s + x[0], 0);
  const world = id => (id - 1) / 12 | 0, isEx = id => (id - 1) % 6 === 5, isHard = id => [5, 8, 11].includes((id - 1) % 12 + 1);

  // Mimì e Mumù, disegnate come negli altri giochi
  let cowT = 0;
  function cow(c, w, mood = 0, t = performance.now()) {
    if (!window.MX_COW || !c) return; const x = c.getContext("2d", { willReadFrequently: true }), k = c.width / 74; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.save();
    if (MONDI[w].m) { x.translate(c.width * .54, c.height * (.52 - .05 * mood * Math.abs(Math.sin(t / 130)))); x.scale(k * .92, k * .92); window.MX_COW.astro(x, t, 0, 0, -.18 + mood * .25 * Math.sin(t / 160), KX && KX.fit("muule")); }
    else { x.translate(c.width * .47, c.height * (.9 - .16 * mood * Math.abs(Math.sin(t / 130)))); x.scale(k, k); window.MX_COW.draw(x, t, { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: mood < 0 ? 1 : 0, moo: mood > 0 ? 1 : 0 }, false, KX && KX.fit("muule")); } x.restore();
  }

  // sfondo di un mondo: due tinte mescolate con la retinatura e i simboli della sua materia. Un pixel vale 2 punti dello schermo
  const Q = 2, SYM = [["+", "=", "?", "×"], ["Q", "m", "ΔT", "°C"], ["Fe", "Si", "Ca", "K"], ["★", "·", "g", "·"], ["H", "O", "C", "N"], ["2", "4", "8", "16"], ["ψ", "?", "½", "ψ"], ["λ", "n", "°", "λ"], ["α", "β", "γ", "τ"].map(q => q === "α" ? "He" : q === "β" ? "e−" : q === "τ" ? "½" : q), ["↑", "↓", "↑", "↓"], ["∞", "·", "★", "·"], ["↓", "←", "↑", "→"]];
  const mix = (a, b, k) => { const p = PX.rgb(a), q = PX.rgb(b); return p.map((v, i) => Math.round(v + (q[i] - v) * k)); }, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ground(c, w, W, H, next) {
    const nw = c.width = Math.max(1, Math.ceil(W / Q)), nh = c.height = Math.max(1, Math.ceil(H / Q)), x = c.getContext("2d"); if (box.classList.contains("mxcsky")) return;   // con uno sfondo della collezione resta quello
    const A = mix("#120c24", MONDI[w].c, .3), Z = mix("#120c24", MONDI[next].c, next === w ? .12 : .3), im = x.createImageData(nw, nh), d = new Uint32Array(im.data.buffer), N = 7, pal = Array.from({ length: N + 1 }, (_, i) => { const v = A.map((q, k) => Math.round(q + (Z[k] - q) * i / N)); return (0xff000000 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0; });
    for (let y = 0; y < nh; y++) { const u = (next === w ? y / nh : Math.max(0, y / nh * 2 - 1)) * N, k = u | 0, f = (u - k) * 16; for (let i = 0; i < nw; i++) d[y * nw + i] = pal[Math.min(N, k + (f > B4[(y & 3) << 2 | i & 3] ? 1 : 0))]; }
    x.putImageData(im, 0, 0); let sd = w * 97 + 13; const R = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647, col = `rgba(${mix(MONDI[w].c, "#ffffff", .35)},`;
    for (let i = 0, n = nw * nh / 900 | 0; i < n; i++) { x.fillStyle = col + (.12 + R() * .3).toFixed(2) + ")"; x.fillRect(R() * nw | 0, R() * nh | 0, 1, 1); }
    // simboli appena visibili sul fondo
    x.textAlign = "center"; x.textBaseline = "middle"; for (let y = 24; y < nh - 14; y += 40) for (let i = (y / 40 & 1) * 32 + 18; i < nw - 8; i += 66) { const s = SYM[w][R() * 4 | 0], X = i + R() * 20 | 0, Y = y + R() * 14 | 0; x.font = `800 ${14 + R() * 14 | 0}px "Geist",system-ui,sans-serif`; x.fillStyle = col + ".13)"; x.fillText(s, X, Y); }
  }
  // il sentiero: sassi tondi da un livello all'altro
  function trail(c, pts, W, H, col) {
    c.width = Math.ceil(W / Q); c.height = Math.ceil(H / Q); const x = c.getContext("2d"), P = [], h = "#" + mix(col, "#2b2050", .35).map(v => v.toString(16).padStart(2, "0")).join(""), st = G3.plate({ pw: 11, ph: 10, col: h, r: 3 });
    for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [e, f] = pts[k], m = (f - b) / 2; for (let i = 1; i < 6; i++) { const u = i / 6, v = 1 - u; P.push([(v * v * v * a + 3 * v * v * u * a + 3 * v * u * u * e + u * u * u * e) / 100 * W / Q | 0, (v * v * v * b + 3 * v * v * u * (b + m) + 3 * v * u * u * (f - m) + u * u * u * f) / Q | 0]); } }
    for (const [i, y] of P) x.drawImage(st, i - 5, y - 5);
  }
  const decC = new Map(); function decor(k) { let c = decC.get(k); if (!c) { c = PX.mk(132, 132); const x = c.getContext("2d"); try { x.drawImage(IMG[k], 0, 0, 132, 132); } catch { } decC.set(k, c); } const o = PX.mk(132, 132); o.getContext("2d").drawImage(c, 0, 0); return o; }
  function paintMap() {
    if (box.hidden || map.hidden) return; map.querySelectorAll(".uw").forEach((e, w) => { ground(e.querySelector(".ubg"), w, e.clientWidth, e.clientHeight, Math.min(w + 1, MONDI.length - 1)); const y = e.querySelector(".uway"); trail(y.querySelector(".ubg"), e.pts, y.clientWidth, y.clientHeight, MONDI[w].c); });
    imgs().then(() => map.querySelectorAll(".udec").forEach(e => { if (!e.firstChild) e.append(decor(e.dataset.k)); }));
  }
  const ttl = t => $("h1").replaceChildren(G3.text(G3.nice(t), { h: innerWidth > 700 ? 34 : 24, w: innerWidth - (box.classList.contains("play") ? 262 : 196), a: "l", one: 1 }));

  // ------------------------------------------------------------------ mappa
  function showMap(at) {
    stopG(); pl.hidden = true; map.hidden = false; box.classList.remove("play"); $("#uBack").hidden = true; ttl("MUULECOLE"); box.style.removeProperty("--wc"); const now = top(), all = D.l[LEV.length];
    const X = k => 50 + 33 * Math.sin(k * .95 + .4), gap = 98, PTS = [];
    map.innerHTML = MONDI.map((M, w) => {
      const pts = Array.from({ length: 12 }, (_, k) => [X(k + w * 12), 40 + k * gap]);
      const got = Array.from({ length: 12 }, (_, k) => (D.l[w * 12 + k + 1] || [0])[0]).reduce((a, b) => a + b, 0);
      PTS.push(pts); return `<section class="uw" style="--wc:${M.c}"><canvas class="ubg" aria-hidden="true"></canvas><div class="uwi"><div class="uwh"><small>mondo ${w + 1} · ${got}/36 stelle</small><h2>${M.n}</h2><em>${M.f.replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/_\{([^}]*)\}/g, "<sub>$1</sub>")}</em></div>
      <div class="uway" style="height:${11 * gap + 90}px"><canvas class="ubg" aria-hidden="true"></canvas>${[1, 4, 7, 10].map((k, j) => `<span class="udec" data-k="c${(w + j) % 6}" style="top:${pts[k][1] - 10}px;left:${pts[k][0] > 50 ? 8 : 76}%"></span>`).join("")}
      ${pts.map(([x, y], k) => { const id = w * 12 + k + 1, r = D.l[id], ex = isEx(id); return `<button type="button" class="nd${r ? " done" : ""}${ex ? " ex" : ""}${isHard(id) ? " hard" : ""}${id === now && !all ? " now" : ""}" data-id="${id}" style="left:${x}%;top:${y}px"${id > now ? " disabled" : ""} aria-label="Livello ${id}${ex ? ", esame" : ""}${r ? `, ${r[0]} stelle su 3` : ""}" data-n="${ex && !r ? "?" : id}">${ex ? `<small>${k > 6 ? "esame" : "esonero"}</small>` : ""}${r ? `<span class="sts">${[1, 2, 3].map(q => STAR(q <= r[0])).join("")}</span>` : ""}</button>`; }).join("")}
      ${world(now) === w ? `<canvas class="ucow" width="69" height="52" style="top:${pts[(now - 1) % 12][1] - 52}px;left:calc(${pts[(now - 1) % 12][0]}% ${pts[(now - 1) % 12][0] > 50 ? "- 142px" : "+ 38px"})"></canvas>` : ""}</div></div></section>`;
    }).join("");
    map.querySelectorAll(".uw").forEach((e, w) => { e.pts = PTS[w]; const h = e.querySelector("h2"); h.setAttribute("aria-label", h.textContent); h.replaceChildren(pix(h.textContent, { s: innerWidth < 700 ? 2.5 : 3 })); });
    map.querySelectorAll(".nd").forEach(b => { const w = world(+b.dataset.id), ex = b.classList.contains("ex"), o = G3.orb(b.disabled ? "#3a2d62" : MONDI[w].c, { r: ex ? 18 : 15, off: b.disabled ? 1 : 0, ring: b.disabled ? (ex ? "#7a6538" : "#4a3a7c") : ex ? "#ffc24a" : b.classList.contains("hard") ? "#ff7d8c" : b.classList.contains("done") ? "#e9defb" : "#a48be0", side: b.disabled ? "#2a1f4c" : ex ? "#a8641c" : b.classList.contains("hard") ? "#a02c40" : "#5a4590" }), c = PX.mk(o.width, o.height); c.getContext("2d").drawImage(o, 0, 0); c.className = "orb"; b.prepend(c, pix(b.dataset.n, { s: 2, c: "" })); }); paintMap();
    map.onclick = e => { const b = e.target.closest(".nd"); if (b && !b.disabled) { SFX("clic"); intro(+b.dataset.id); } };
    cow(map.querySelector(".ucow"), world(now), 0, 1200); const t = map.querySelector(`[data-id="${at || now}"]`); if (t) map.scrollTop += t.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight * .5;
  }
  const show = h => { ov.innerHTML = h; ov.hidden = false; ov.scrollTop = 0; ov.querySelectorAll("h2").forEach(e => { const t = e.textContent; e.setAttribute("aria-label", t); e.replaceChildren(pix(t.length < 15 ? t.toUpperCase() : t, { s: t.length < 15 ? 4 : 3 })); }); const u = ov.querySelector(".usc"); if (u) u.replaceChildren(pix(u.textContent, { s: 4, c: "#fff", c2: "#cdb8f2" })); }, hide = () => { ov.hidden = true; ov.innerHTML = ""; };
  const goals = (L, left = L.goal) => Object.keys(L.goal).map(k => [k, left[k]]);
  const RI = w => w === 10 ? "worm" : w === 11 ? null : MONDI[w].o ? MONDI[w].o : null;
  const ruleCard = w => { const M = MONDI[w]; return `<div class="urule" style="--wc:${M.c}">${segno(w)}<div><b>${M.n}</b><span>${M.r}</span></div></div>`; };
  const segno = w => { const k = RI(w); return `${k === "worm" ? svg(`<circle cx="50" cy="50" r="42" fill="#1f8f8a"/>` + ART.worm) : k ? gicon(k) : w === 11 ? svg(`<circle cx="50" cy="50" r="42" fill="#b8432f"/><path d="M50 24v46M33 54l17 18 17-18" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`) : icon("c0h")}`; };
  function intro(id) {
    const L = LEV[id - 1], w = world(id), M = MONDI[w], r = D.l[id], ex = L.still, first = (id - 1) % 12 === 0; box.style.setProperty("--wc", M.c);
    const extra = first ? ruleCard(w) : ex && !r ? `<div class="urule">${gicon("empty")}<div><b>È un rompicapo</b><span>Devono sparire tutti gli oggetti, e dall'alto non ne cadono altri. Conta l'ordine: pensa a che cosa scende dopo ogni mossa. Se finisci in un vicolo cieco il gioco te lo dice e puoi annullare.</span></div></div><p>Tre stelle se non annulli e non chiedi suggerimenti.</p>` : "";
    show(`<div class="ucd"><small>mondo ${w + 1} · ${M.s}</small><h2>${ex ? (id % 12 ? "Esonero" : "Esame") + " di " + M.n.toLowerCase().replace("mimì", "Mimì").replace("schrödinger", "Schrödinger").replace("einstein-rosen", "Einstein-Rosen").replace("via lattea", "Via Lattea") : "Livello " + id}</h2>${r ? `<div class="ust">${[1, 2, 3].map(q => STAR(q <= r[0])).join("")}</div><p>Il tuo record: ${fmt(r[1])} punti</p>` : isHard(id) ? "<p>Livello difficile.</p>" : ""}
      <div class="ugs">${ex ? `<span>${gicon("empty")}<div>svuota la scacchiera<br><b>${L.n} mosse</b></div></span>` : goals(L).map(([k, n]) => `<span>${gicon(k)}<div><b>${n}</b><br>${k[0] === "c" && k.length === 2 ? NOMI[+k[1]] : GOAL[k]}</div></span>`).join("")}</div>${ex ? "" : `<p>Hai ${L.n} mosse.</p>`}${extra}<div class="urw"><button class="ugo" type="button">Gioca</button><button class="upill" type="button" data-x>Chiudi</button></div></div>`);
    ov.querySelector(".ugo").onclick = () => { SFX("clic"); hide(); begin(id); }; ov.querySelector("[data-x]").onclick = () => { hide(); if (!G) box.style.removeProperty("--wc"); else showMap(id); };
  }

  // ------------------------------------------------------------------ partita e animazioni
  let G = null, IMG = {}, cell = 40, dpr = 1, raf = 0, idle = 0, SP = new Map();
  const imgs = () => imgs.p || (imgs.p = Promise.all(Object.keys(SRC).map(k => new Promise(r => { const m = new Image(); m.onload = m.onerror = r; m.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(SRC[k])); IMG[k] = m; }))));
  // gli oggetti si disegnano una volta sola alla misura giusta, poi si copiano: costa molto meno batteria
  function spr(k) { let c = SP.get(k); if (c) return c; const z = Math.max(8, Math.round(cell * dpr)); c = document.createElement("canvas"); c.width = c.height = z; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; try { x.drawImage(IMG[k], 0, 0, z, z); } catch { } SP.set(k, c); return c; }
  const put = (k, x, y, s = 1, a = 1, rot = 0) => { if (a <= 0 || s <= 0) return; g.globalAlpha = a; const z = cell * s; if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(spr(k), -z / 2, -z / 2, z, z); g.restore(); } else g.drawImage(spr(k), x - z / 2, y - z / 2, z, z); g.globalAlpha = 1; };
  const cx = i => (i % G.S.w + .5) * cell, cy = i => ((i / G.S.w | 0) + .5) * cell, pk = p => p.t ? "milk" : p.s === BH ? "bh" : "c" + p.c + ["", "h", "v", "s", "", "n"][p.s];
  function drawPiece(p, x, y, s = 1, a = 1, rot = 0) {
    if (p.e) put("ent", x, y, s * 1.02, a); put(pk(p), x, y, s * (p.s ? .96 : .84), a, rot);
    if (p.u) { put("ur", x, y, s, a); g.globalAlpha = a; g.fillStyle = p.u < 4 ? "#c21f2f" : "#241b38"; g.font = `700 ${cell * .3 * s}px "Geist Mono",monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.u, x + cell * .26 * s, y + cell * .275 * s); g.globalAlpha = 1; }
  }
  const WC = ["#1f9d97", "#d0457a", "#c79a00"];
  function draw() {
    if (!G) return; const S = G.S, V = G.V, t = performance.now(), W = S.w * cell, H = S.h * cell, cs = G.cs; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = 0; i < S.N; i++) { if (S.hole[i]) continue; const x = (i % S.w) * cell, y = (i / S.w | 0) * cell; g.fillStyle = (i % S.w + (i / S.w | 0)) & 1 ? cs[0] : cs[1]; g.fillRect(x + 1, y + 3, cell - 2, cell - 6); g.fillRect(x + 3, y + 1, cell - 6, cell - 2);
      if (V.ice[i]) put("ice" + V.ice[i], x + cell / 2, y + cell / 2, .98); if (S.exit[i]) { g.save(); g.globalAlpha = .9; g.restore(); put("exit", x + cell / 2, y + cell / 2 + cell * .04); }
      const j = S.worm[i]; if (j >= 0) { const q = G.wn[i]; g.fillStyle = WC[q]; g.globalAlpha = .9; g.beginPath(); g.arc(x + cell / 2, y + cell / 2, cell * .48, 0, 7); g.fill(); g.globalAlpha = 1; put("worm", x + cell / 2, y + cell / 2, 1.18); } }
    const A = G.A; g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    const pairs = {};
    for (let i = 0; i < S.N; i++) {
      const b = V.b[i]; if (b) { put(b.k === "rock" ? (b.pb ? "lead" : "rock" + b.hp) : b.k === "prism" ? "prism" + b.lit : b.k, cx(i), cy(i), A.pop && A.pop[i] ? A.pop[i](t) : .95); continue; }
      const p = V.p[i]; if (!p) continue; let x = cx(i), y = cy(i), s = 1, r = 0; const o = A.off && A.off[i]; if (o) { x += o[0] * cell; y += o[1] * cell; } if (A.pop && A.pop[i]) s = A.pop[i](t);
      if (A.hint && A.hint.includes(i)) { s = 1 + .1 * Math.sin(t / 110); r = .09 * Math.sin(t / 90); } if (i === G.sel || G.picks.includes(i)) s = 1.12; if (G.drag && G.drag.i === i) { x += G.drag.dx; y += G.drag.dy; }
      drawPiece(p, x, y, s, 1, r); if (V.lock[i]) put("lock", cx(i), cy(i), .92); if (p.e) (pairs[p.e] = pairs[p.e] || []).push([x, y]);
    }
    for (const k in pairs) if (pairs[k].length === 2) wave(...pairs[k][0], ...pairs[k][1], "#ff9440", .75);
    for (const f of A.ghost || []) f(t);
    g.restore();
    if (G.sel >= 0 || G.cur >= 0) for (const [i, c] of [[G.sel, "#ffd35c"], [G.cur, "#a57bff"]]) if (i >= 0) { const X = (i % S.w) * cell, Y = (i / S.w | 0) * cell, q = cell; g.fillStyle = c; for (const [a, b, w, h] of [[3, 0, q - 6, 3], [3, q - 3, q - 6, 3], [0, 3, 3, q - 6], [q - 3, 3, 3, q - 6]]) g.fillRect(X + a, Y + b, w, h); }
    if (G.sel >= 0 && !G.arm) for (const i of G.dove) { const x = cx(i), y = cy(i), q = cell / 2 - 2, l = Math.round(cell * .26); g.fillStyle = "#7be3a4"; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(x + a * q - (a > 0 ? l : 0), y + b * q - (b > 0 ? 4 : 0), l, 4); g.fillRect(x + a * q - (a > 0 ? 4 : 0), y + b * q - (b > 0 ? l : 0), 4, l); } }
    for (const i of G.picks) { g.strokeStyle = "#ffd35c"; g.lineWidth = 3; g.strokeRect((i % S.w) * cell + 3, (i / S.w | 0) * cell + 3, cell - 6, cell - 6); }
    for (const f of A.over || []) f(t);
    G.pt = G.pt.filter(q => q.t1 > t); for (const q of G.pt) { const u = (t - q.t0) / (q.t1 - q.t0); if (u < 0) continue; g.globalAlpha = 1 - u; g.fillStyle = q.c; const x = q.x + q.vx * u, y = q.y + q.vy * u + q.gy * u * u, r = Math.max(1, Math.round(q.r * (1 - u * .6))) * 2; g.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), r, r); } g.globalAlpha = 1;
  }
  function wave(x0, y0, x1, y1, c, a = 1) { const L = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(10, L / 5 | 0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = Math.max(2, cell * .055); g.beginPath(); for (let k = 0; k <= n; k++) { const u = k / n, w = Math.sin(u * L / cell * 5) * cell * .13 * Math.sin(u * Math.PI); g.lineTo(x0 + (x1 - x0) * u + nx * w, y0 + (y1 - y0) * u + ny * w); } g.stroke(); g.globalAlpha = 1; }
  // un ciclo d'animazione solo quando serve
  const anim = (ms, f) => new Promise(r => { const run = G, t0 = performance.now(), ms0 = ms; ms *= calm() ? .4 : 1; let pt = 0; const step = () => { const nw = performance.now(); if (nw - pt < (eco() ? 30 : 12) && nw - t0 < ms) return requestAnimationFrame(step); pt = nw; if (G !== run || !G) return r(); if (G.skip) ms = Math.min(ms, ms0 * .12); const u = Math.min(1, (performance.now() - t0) / ms); f(u); draw(); if (performance.now() - cowT > 60 && G.mood) { cowT = performance.now(); cow($(".umas"), world(G.id), G.mood); } if (u < 1) requestAnimationFrame(step); else r(); }; if (document.hidden) { f(1); setTimeout(r, 0); } else requestAnimationFrame(step); });
  const ease = u => u * u * (3 - 2 * u);
  function spark(i, c, n = 6, k = 1) { if (calm() || G.pt.length > (eco() ? 24 : 160)) return; const t = performance.now(); for (let q = 0; q < n; q++) { const a = Math.random() * 6.283, v = cell * (.5 + Math.random() * .9) * k; G.pt.push({ x: cx(i), y: cy(i), vx: Math.cos(a) * v, vy: Math.sin(a) * v, gy: cell * .5, r: cell * (.05 + Math.random() * .07), c, t0: t, t1: t + 380 + Math.random() * 260 }); } }
  const say = (a, b) => { const m = $(".umsg"); const w = cv.clientWidth - 12; m.replaceChildren(...(a ? [pix(a, { s: 4, w })] : []), ...(b ? [pix(b, { s: 2, w, c: "#fff", c2: "#d9cdf5" })] : [])); m.classList.remove("on"); void m.offsetWidth; m.classList.add("on"); };
  // la riga sotto la scacchiera non resta mai vuota quando serve: dice l'obiettivo, e negli esami quanto manca o se si è finiti in un vicolo cieco
  const stato = () => { if (!G || G.S.over) return ""; const S = G.S; if (G.L.still) return G.no ? "Da qui non si svuota più: annulla e prova un'altra mossa" : `Svuota la scacchiera: ${S.left.empty === 1 ? "resta un oggetto" : `restano ${S.left.empty} oggetti`} e ${uno(S.mv, "una mossa", "mosse")}`; return S.turn ? "" : "Obiettivo: " + goals(G.L, S.left).map(([k, n]) => n + " " + (k[0] === "c" && k.length === 2 ? NOMI[+k[1]] : GOAL[k])).join(", "); };
  const tip = t => { const e = $(".utip"); e.textContent = t || stato(); e.classList.toggle("no", !t && !!(G && G.no)); };
  const vicolo = () => { if (G.L.still) G.no = !G.S.over && E.solve(G.S) === null; };
  const PRAISE = ["", "", "", "Reazione a catena", "Massa critica", "Eureka", "Da Nobel"];

  async function wavefx(e) {
    const A = G.A = {}, S = G.S, gh = [], ovr = [], t0 = performance.now(); let big = 0; const bh = e.fx.find(f => f.k === "bh"), fly = e.fx.filter(f => f.k === "fly"), dur = bh ? 520 : fly.length ? 460 : e.fx.some(f => f.k === "beam" || f.k === "nova") ? 340 : 230;
    const u = () => Math.min(1, (performance.now() - t0) / (calm() ? dur * .4 : dur));
    for (const { i, p } of e.clear) {
      gh.push(() => { const v = u(); if (bh && p.s !== BH) { const a = v * 5, k = 1 - ease(v), dx = cx(i) - cx(bh.i), dy = cy(i) - cy(bh.i), c = Math.cos(a), s = Math.sin(a); drawPiece(p, cx(bh.i) + (dx * c - dy * s) * k, cy(bh.i) + (dx * s + dy * c) * k, .3 + .7 * k); } else drawPiece(p, cx(i), cy(i), v < .3 ? 1 + v * .5 : (1 - v) * 1.6, 1 - v * v); });
      if (!bh) spark(i, p.t ? "#fff" : p.s === BH ? "#ffb35c" : CO[p.c], e.clear.length > 20 ? 3 : 6);
    }
    for (const f of e.fx) {
      if (f.k === "beam") { big = Math.max(big, 1); const x0 = cx(f.i), y0 = cy(f.i), L = (f.n + .5) * cell, dx = E.DX[f.d], dy = E.DY[f.d]; ovr.push(() => { const v = u(), q = Math.min(1, v * 2.4), a = 1 - Math.max(0, v - .5) * 2; for (const [w, c, al] of [[.46, "#ff4d5e", .3], [.24, "#ffb347", .7], [.09, "#fff", 1]]) { g.globalAlpha = a * al; g.strokeStyle = c; g.lineWidth = cell * w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + dx * L * q, y0 + dy * L * q); g.stroke(); } g.globalAlpha = 1; }); }
      if (f.k === "nova" || f.k === "bang") { big = 2; const R = (f.k === "bang" ? 9 : f.r + .8) * cell; ovr.push(() => { const v = ease(u()); g.globalAlpha = (1 - v) * .55; g.fillStyle = "#ffd34d"; g.beginPath(); g.arc(cx(f.i), cy(f.i), R * v, 0, 7); g.fill(); g.globalAlpha = 1 - v; g.strokeStyle = "#ff8a3c"; g.lineWidth = cell * .12; g.stroke(); g.globalAlpha = 1; }); }
      if (f.k === "bh") { big = 3; ovr.push(() => { const v = u(); put("bh", cx(f.i), cy(f.i), 1.1 + .5 * Math.sin(v * Math.PI), v > .85 ? (1 - v) / .15 : 1, v * 6); }); }
      if (f.k === "fly") { big = Math.max(big, 1); ovr.push(() => { const v = ease(u()), x0 = cx(f.i), y0 = cy(f.i), x1 = cx(f.j), y1 = cy(f.j), b = Math.sin(v * Math.PI) * cell * 1.3, x = x0 + (x1 - x0) * v, y = y0 + (y1 - y0) * v - b, q = Math.floor(v * 6) % 3; g.globalAlpha = .5; g.setLineDash([4, 6]); g.strokeStyle = "#a184ec"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x) / 2, (y0 + y) / 2 - b * .5, x, y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = ["#7a4fd0", "#db6a2c", "#1f9d97"][q]; g.beginPath(); g.arc(x, y, cell * .27, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke(); g.fillStyle = "#fff"; g.font = `italic ${cell * .32}px "Latin Modern",Georgia,serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ν" + "ₑ", x, y); }); }
      if (f.k === "ent") { big = Math.max(big, 1); ovr.push(() => { const v = u(); wave(cx(f.i), cy(f.i), cx(f.j), cy(f.j), "#ff9440", 1 - v); wave(cx(f.i), cy(f.i), cx(f.j), cy(f.j), "#fff", (1 - v) * .7); }); }
      if (f.k === "rock") spark(f.i, "#a5673a", 8); if (f.k === "ice") spark(f.i, "#bfe9ff", 7); if (f.k === "mold") spark(f.i, "#86a81f", 9); if (f.k === "lock") spark(f.i, "#c9d3e6", 8); if (f.k === "prism") { big = Math.max(big, 2);["#ff5d5d", "#ffb547", "#7be06a", "#4bb7ff", "#a86bff"].forEach(c => spark(f.i, c, 4, 1.6)); }
      if (f.k === "box") { spark(f.i, "#e9b77c", 9); const w = f.live ? "|vivo⟩" : "|morto⟩"; ovr.push(() => { const v = u(); g.globalAlpha = 1 - v * v; g.font = `italic ${cell * .36}px "Latin Modern",Georgia,serif`; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "#241b38"; g.strokeText(w, cx(f.i), cy(f.i) - cell * .5 * v); g.fillStyle = "#fff"; g.fillText(w, cx(f.i), cy(f.i) - cell * .5 * v); g.globalAlpha = 1; }); }
    }
    A.pop = {}; for (const i of e.made) A.pop[i] = () => { const v = u(); return v < .4 ? v / .4 * .6 : .6 + .4 * ease((v - .4) / .6); }; A.ghost = gh; A.over = ovr; if (e.made.length) big = Math.max(big, 1);
    if (big === 3) SFX("nightmare-fine", .6); else if (big === 2) SFX("lab-cannone", .7); else if (e.fx.some(f => f.k === "beam")) SFX("nightmare-sparo", .8); else if (fly.length) SFX("mimi-tunnel", .7); else if (e.made.length) SFX("nightmare-raccolto", .7); else if (e.fx.some(f => f.k === "box")) SFX("lab-scatola", .7); else SFX("nightmare-colpito", .45);
    if (e.casc > 2) { say(PRAISE[Math.min(6, e.casc)] || ""); G.mood = 1; } else if (big > 1) G.mood = 1;
    G.V = e.s; hud(); await anim(dur, () => { }); G && (G.A = {});
  }
  async function show_(ev) {   // fa vedere quello che è successo, passo per passo
    let run = 0; const me = G;
    for (const e of ev) {
      if (G !== me) return; if (e.k !== "tick") run = 0;
      if (e.k === "swap") { const { a, b } = e, S = G.S, dx = (b % S.w) - (a % S.w), dy = (b / S.w | 0) - (a / S.w | 0); G.V = e.s; SFX("clic", .6); await anim(e.far || G.S.worm[a] === b ? 260 : 150, u => { const k = 1 - ease(u); G.A = { off: { [a]: [dx * k, dy * k], [b]: [-dx * k, -dy * k] } }; }); }
      else if (e.k === "wave") await wavefx(e);
      else if (e.k === "tick") { G.V = e.s; const S = G.S, gx = E.DX[e.s.g], gy = E.DY[e.s.g], O = e.mv.map(([a, b]) => [b, (a % S.w) - (b % S.w), (a / S.w | 0) - (b / S.w | 0)]).concat(e.neu.map(i => [i, -gx, -gy])); await anim(Math.max(34, 62 - run++ * 6), u => { G.A = { off: {} }; for (const [i, x, y] of O) G.A.off[i] = [x * (1 - u), y * (1 - u)]; }); }
      else if (e.k === "milk") { G.V = e.s; spark(e.i, "#fff", 14, 1.4); SFX("giusto", .7); G.mood = 1; hud(); await anim(200, () => { }); }
      else if (e.k === "lead") { G.V = e.s; SFX("sbagliato", .6); tip("Un atomo di uranio è decaduto in piombo"); await pop(e.at); }
      else if (e.k === "grow") { G.V = e.s; hud(); tip("La colonia è cresciuta: colpiscila per fermarla"); await pop([e.j]); }
      else if (e.k === "grav") { G.V = e.s; SFX("lab-lancio", .7); say(["↓", "←", "↑", "→"][e.g] + " g", "la gravità è cambiata"); hud(); await anim(420, () => { }); }
      else if (e.k === "mix") { G.V = e.s; SFX("lab-rimbalzo", .7); say("Entropia", "ΔS > 0"); await pop([...Array(G.S.N).keys()]); }
      else if (e.k === "charge") { G.V = e.s; SFX("nightmare-raccolto"); await pop(e.at); }
      else { G.V = e.s; hud(); }
      if (G === me) G.A = {};
    }
    if (G === me) { G.V = E.snap(G.S); G.mood = 0; if (G.pt.length) await anim(300, () => { }); if (G === me) { draw(); cow($(".umas"), world(G.id), 0, 1200); } }
  }
  const pop = at => { const t0 = performance.now(); return anim(280, () => { const u = Math.min(1, (performance.now() - t0) / 280); G.A = { pop: Object.fromEntries(at.map(i => [i, () => .3 + .7 * ease(u)])) }; }); };

  function hud() {
    const V = G.V, L = G.L; num($("#uMv b"), V.mv, { s: 2.5, c: V.mv < 4 && !L.still ? "#ff8d97" : "#fff" }); num($(".uscr b"), fmt(V.score), { s: 2 }); const mx = L.st ? L.st[1] * 1.15 : 1; $(".ubar").style.display = L.st ? "" : "none"; $(".ubar i").style.width = Math.min(100, V.score / mx * 100) + "%";
    for (const [k, n] of goals(L, V.left)) { const e = $(`.ugl [data-k="${k}"]`), v = Math.max(0, n), b = e.querySelector("b"), s = v ? String(v) : "OK"; if (b.dataset.t !== s + (v ? "#fff" : "#7be3a4")) { num(b, s, { s: 2, c: v ? "#fff" : "#7be3a4" }); e.classList.toggle("ok", !v); e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); } }
    const q = $(".ugr"); q.hidden = !L.gr; if (L.gr) { const left = L.gr.k - G.S.turn % L.gr.k; q.textContent = `g ${["↓", "←", "↑", "→"][V.g]} gira fra ${left}`; }
  }
  const LAMP = "....bbbbb..../...bcccccb.../..bcccccccb../..bccacaccb../..bccacaccb../..bcccacccb../...bccaccb.../....bcacb..../....bbbbb..../....aaaaa..../.............../....aaaaa..../.....aaa.....".replace("...............", "............."), CAPO = ".....aaaa..a./...aa....aaa./..a......aaa./.a......aaaa./.a.........../a............/a............/a...........a/.a.........a./.a.........a./..a.......a../...aa...aa.../.....aaa.....";
  function esame() {   // tre aiuti che servono davvero, con il nome: quelli dei livelli normali qui non valgono
    const el = $(".uaid"); el.classList.add("es"); el.innerHTML = [["u", "Annulla", AIDS.find(a => a[0] === "tempo")[3], !G.H.length], ["s", "Suggerisci", LAMP], ["r", "Da capo", CAPO, !G.H.length]].map(([k, n, p, no]) => `<button type="button" data-k="${k}"${no ? " disabled" : ""}${k === "u" && G.no ? ' class="qui"' : ""} aria-label="${{ u: "Annulla l'ultima mossa", s: "Suggerisci la prossima mossa", r: "Ricomincia da capo" }[k]}">${ai(p)}<small>${n}</small></button>`).join("");
    el.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled || G.busy) return; SFX("clic"); wake(); const k = b.dataset.k; if (k === "u") undo(); else if (k === "r") begin(G.id); else suggerisci(); };
  }
  function suggerisci() {
    if (G.no) return tip(""); const r = E.solve(G.S, 60000); if (!r || !r.length) return tip("Qui non trovo un suggerimento: prova ad annullare"); if (G.sug !== G.S.turn) { G.und++; G.sug = G.S.turn; }   // conta come un annullamento, una volta sola per mossa
    G.sel = -1; const A = G.A = { hint: r[0] }; tip("Scambia i due oggetti che si muovono"); anim(2400, () => { }).then(() => { if (G && G.A === A && !G.busy) { G.A = {}; draw(); } });
  }
  function aids() {
    if (G.L.still) return esame(); $(".uaid").classList.remove("es");
    const el = $(".uaid"), ex = G.L.still; el.innerHTML = AIDS.map(([k, n, d, p]) => { const c = ex && k === "tempo" ? "∞" : D.b[k] || 0, no = ex ? k !== "tempo" || !G.H.length : !c || k === "tempo" && !G.H.length; return `<button type="button" data-k="${k}" class="${G.arm === k ? "on" : ""}"${no ? " disabled" : ""} title="${n}: ${d}" aria-label="${n}: ${d}, ${c} disponibili">${ai(p)}<small>${n}</small><i>${ex && k !== "tempo" ? 0 : c}</i></button>`; }).join("");
    el.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled || G.busy) return; const k = b.dataset.k; SFX("clic"); wake();
      if (k === "pinza" || k === "tunnel") { G.arm = G.arm === k ? null : k; G.picks = []; G.sel = -1; tip(G.arm ? (k === "pinza" ? "Tocca l'oggetto da togliere" : "Tocca i due oggetti da scambiare, anche lontani") : ""); aids(); draw(); }
      else if (k === "tempo") undo(); else useAid(k); };
  }
  function undo() { if (!G.H.length) return; if (G.L.still) G.und++; else { D.b.tempo--; save(); } G.S = G.H.pop(); G.V = E.snap(G.S); G.sel = -1; G.picks = []; G.arm = null; SFX("mimi-salto", .8); say("t → −t"); vicolo(); tip(""); hud(); aids(); draw(); hintSoon(); }
  async function useAid(k, a, b) { const S0 = E.clone(G.S), ev = []; if (!E.aid(G.S, k, a, b, ev)) { tip("Qui non si può usare"); G.picks = []; draw(); return; } const cn = k === "cata" && kab("enzima") ? 5 : 3; if (cn > 3) G.S.mv += 2; D.b[k]--; save(); if (k !== "cata") G.H.push(S0); G.arm = null; G.picks = []; if (k === "cata") { say(`+${cn} mosse`, "energia di attivazione più bassa"); SFX("giusto"); } tip(""); await after(ev); }
  async function after(ev) { const me = G; G.busy = 1; aids(); await show_(ev); if (G !== me) return; G.busy = 0; vicolo(); const f = ev.flatMap(e => e.made || []).map(i => G.S.p[i]).find(p => p && p.s && !G.visti[p.s]); if (f) G.visti[f.s] = 1; tip(f && !G.no && !G.S.over ? SPIEGA[f.s] : ""); hud(); aids(); if (G.S.over) finish(); else hintSoon(); }
  const wake = () => { clearTimeout(idle); if (G && G.A.hint) { G.A = {}; draw(); } };
  function hintSoon() { clearTimeout(idle); if (G.L.still) return; idle = setTimeout(async () => { if (!G || G.busy || !ov.hidden || document.hidden || G.S.over) return; const m = E.best(G.S), me = G; if (!m) return; G.A = { hint: m }; await anim(900, () => { if (!G.A.hint) return; }); if (G === me && !G.busy) { G.A = {}; draw(); hintSoon(); } }, 7000); }
  async function move(a, b) {
    G.sel = -1; if (!E.near(G.S, a, b)) return draw(); const S0 = E.clone(G.S), ev = [];
    if (!E.play(G.S, a, b, ev)) { const w = G.S.w, dx = (b % w) - (a % w), dy = (b / w | 0) - (a / w | 0); if (!G.S.p[a] || !G.S.p[b] || G.S.lock[a] || G.S.lock[b]) { SFX("sbagliato", .3); tip(spiega(G.S.p[a] && !G.S.lock[a] ? b : a) || "Si scambiano due oggetti vicini: non si sposta su una casella vuota"); return draw(); } tip("Questo scambio non forma tre in fila né un quadrato"); G.busy = 1; const me = G; SFX("lab-rimbalzo", .5); await anim(240, u => { const k = Math.sin(u * Math.PI) * .55; G.A = { off: { [a]: [dx * k, dy * k], [b]: [-dx * k, -dy * k] } }; }); if (G !== me) return; G.A = {}; G.busy = 0; return draw(); }
    G.H.push(S0); if (G.H.length > (G.L.still ? 20 : 1)) G.H.shift(); await after(ev);
  }
  function tap(i) {
    if (i < 0 || G.S.hole[i]) { G.sel = -1; return draw(); }
    if (G.arm === "pinza") return void useAid("pinza", i); if (G.arm === "tunnel") { if (!G.S.p[i] || G.S.lock[i]) return; G.picks.push(i); draw(); if (G.picks.length === 2) { const [a, b] = G.picks; useAid("tunnel", a, b); } return; }
    if (G.sel >= 0 && G.sel !== i && E.near(G.S, G.sel, i)) return void move(G.sel, i); G.sel = G.sel === i || !G.S.p[i] || G.S.lock[i] ? -1 : i;
    G.dove = G.sel < 0 ? [] : [...Array(G.S.N).keys()].filter(j => j !== i && E.near(G.S, i, j) && E.valid(G.S, i, j)); tip(spiega(i) || (G.sel < 0 ? "" : G.dove.length ? "Toccane uno segnato per scambiarli" : "Da qui nessuno scambio fa una combinazione")); draw();
  }
  const at = e => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * G.S.w), y = Math.floor((e.clientY - r.top) / r.height * G.S.h); return x < 0 || y < 0 || x >= G.S.w || y >= G.S.h ? -1 : y * G.S.w + x; };
  let dn = null;
  cv.addEventListener("pointerdown", e => { if (G && G.fin) G.skip = 1; if (!G || G.busy || e.button) return; e.preventDefault(); cv.focus({ preventScroll: true }); G.cur = -1; wake(); dn = { i: at(e), x: e.clientX, y: e.clientY, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch { } });
  cv.addEventListener("pointermove", e => { if (!dn || !G || G.busy || e.pointerId !== dn.id || G.arm || dn.i < 0) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < cell * .36) return; const w = G.S.w, x = dn.i % w + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0), y = (dn.i / w | 0) + (Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy)), i = dn.i; dn = null; if (x >= 0 && y >= 0 && x < w && y < G.S.h && G.S.p[i]) move(i, y * w + x); });
  cv.addEventListener("pointerup", e => { if (!dn || !G || G.busy) return void (dn = null); const i = dn.i; dn = null; tap(i); hintSoon(); }); cv.addEventListener("pointercancel", () => { dn = null; });
  document.addEventListener("keydown", e => {
    if (box.hidden || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (M0) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (!ov.hidden) { if (G && G.S.over) showMap(G.id); hide(); } else if (G) leave(); else close(); return; }
    if (!G || G.busy || !ov.hidden || document.activeElement !== cv) return; if (/^Arrow/.test(e.key)) { e.preventDefault(); wake(); if (G.cur < 0) G.cur = (G.S.h >> 1) * G.S.w + (G.S.w >> 1); else { const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], x = G.cur % G.S.w + dx, y = (G.cur / G.S.w | 0) + dy; if (x >= 0 && y >= 0 && x < G.S.w && y < G.S.h) G.cur = y * G.S.w + x; } draw(); } else if ((e.key === "Enter" || e.key === " ") && G.cur >= 0) { e.preventDefault(); tap(G.cur); }
  }, true);

  function begin(id) {
    stopG(); const L = LEV[id - 1], w = world(id), M = MONDI[w]; map.hidden = true; pl.hidden = false; box.classList.add("play"); box.style.setProperty("--wc", M.c); $("#uBack").hidden = false; ttl(L.still ? (id % 12 ? "Esonero " : "Esame ") + id : "Livello " + id);
    const nuovo = () => E.start(L, Math.random() * 2 ** 31 | 0); let S = nuovo(); if (L.still) for (let k = 0; k < 80 && E.solve(S) === null; k++) S = nuovo();   /* un esame con i neutrini può nascere impossibile: si riparte finché si può svuotare */ const help = !L.still && (D.f[id] || 0) > 2 ? Math.min(6, D.f[id] - 1) : 0, plus = L.still ? 0 : kab("due") ? 2 : kab("mossa") || kab("enzima") ? 1 : 0; S.mv += help + plus;
    G = { id, L, S, V: E.snap(S), A: {}, H: [], pt: [], picks: [], sel: -1, cur: -1, arm: null, busy: 0, mood: 0, und: 0, wn: {}, no: false, visti: {}, sug: -1, dove: [] }; let q = 0; for (let i = 0; i < S.N; i++) if (S.worm[i] > i) { G.wn[i] = G.wn[S.worm[i]] = q++ % 3; }
    $(".ugl").innerHTML = goals(L, S.left).map(([k, n]) => `<span data-k="${k}" title="${k[0] === "c" && k.length === 2 ? NOMI[+k[1]] : GOAL[k]}">${gicon(k)}<div><b></b><small>${BREVI[k]}</small></div></span>`).join(""); $(".ugl").classList.toggle("tre", goals(L).length > 2); $(".ubar").querySelectorAll("u").forEach(x => x.remove()); if (L.st) for (const v of L.st) { const u = document.createElement("u"); u.style.left = v / (L.st[1] * 1.15) * 100 + "%"; $(".ubar").append(u); }
    tip(help ? `Un piccolo aiuto: ${help} mosse in più` : ""); if (L.still && D.f[id] > 2 && L.sol) { const r = E.solve(S); G.first = r && r.length ? r[0] : null; }
    layout(); hud(); aids(); cow($(".umas"), w, 0, 1200); imgs().then(() => { if (!G || G.id !== id) return; SP.clear(); draw(); hintSoon(); if (G.first) { tip("Suggerimento: la prima mossa è quella che si muove"); G.A = { hint: G.first }; anim(1800, () => { }).then(() => { if (G && !G.busy) { G.A = {}; draw(); } }); } });
  }
  function stopG() { clearTimeout(idle); G = null; }
  function leave() { if (!G) return showMap(); if (!G.H.length || G.S.over) return showMap(G.id); show(`<div class="ucd"><h2>Lasci il livello?</h2><p>La partita in corso si perde, gli aiuti usati anche.</p><div class="urw"><button class="ugo" type="button">Continua</button><button class="upill" type="button" data-x>Torna alla mappa</button></div></div>`); const id = G.id; ov.querySelector(".ugo").onclick = hide; ov.querySelector("[data-x]").onclick = () => { hide(); showMap(id); }; }
  async function finish() {
    const me = G, id = G.id, L = G.L; G.busy = 1; clearTimeout(idle);
    if (G.S.over < 0) {
      D.f[id] = (D.f[id] || 0) + 1; save(); SFX("mimi-fine", .8); cow($(".umas"), world(id), -1); const c = D.b.cata > 0 && !L.still && G.S.mv <= 0;
      show(`<div class="ucd"><small>${L.still ? "esame" : "livello " + id}</small><h2>${L.still ? "Non è ancora vuota" : "Mosse finite"}</h2><p>${L.still ? "Un esame si può ripetere: annulla l'ultima mossa o ricomincia da capo." : "Ti mancava ancora qualcosa:"}</p>${L.still ? "" : `<div class="ugs">${goals(L, G.S.left).filter(x => x[1] > 0).map(([k, n]) => `<span>${gicon(k)}<b>${n}</b></span>`).join("")}</div>`}<div class="urw">${c ? `<button class="ugo" type="button" data-c>Usa un catalizzatore: +3 mosse</button>` : ""}${L.still ? `<button class="ugo" type="button" data-u>Annulla la mossa</button>` : ""}<button class="${c || L.still ? "upill" : "ugo"}" type="button" data-r>Ricomincia</button><button class="upill" type="button" data-m>Mappa</button></div></div>`);
      const on = (s, f) => { const b = ov.querySelector(s); if (b) b.onclick = () => { SFX("clic"); hide(); f(); }; };
      on("[data-c]", () => { D.f[id]--; G.S.over = 0; G.busy = 0; useAid("cata"); }); on("[data-u]", () => { D.f[id]--; G.busy = 0; undo(); }); on("[data-r]", () => begin(id)); on("[data-m]", () => showMap(id)); return;
    }
    const w = world(id); G.mood = 1; SFX("record", .8); if (!L.still) { say(G.S.mv > 0 ? "Big Bang" : "Fatto", G.S.mv > 0 ? "le mosse avanzate diventano energia" : ""); } const ev = []; E.finale(G.S, ev); const sc = Math.round(G.S.score * (!L.still && kab("taratura") ? 1.1 : 1)), n = L.still ? (G.und < 1 ? 3 : G.und < 4 ? 2 : 1) : 1 + L.st.filter(v => sc >= v).length, old = D.l[id]; let gift = "";
    const give = (k, q = 1) => { D.b[k] = (D.b[k] || 0) + q; const a = AIDS.find(x => x[0] === k); gift += `<span>${ai(a[3])}<div><b>+${q}</b><br>${a[1].toLowerCase()}</div></span>`; }; const R = AIDS.map(a => a[0]); if (!old && isEx(id)) { give("cata"); give(R[id / 6 % 4 | 0]); } if (n === 3 && (!old || old[0] < 3) && !isEx(id)) give(R[id % 5]);
    const muu = KX ? KX.earn("muule", old ? 4 + 5 * Math.max(0, n - old[0]) : 10 + 5 * n + (isEx(id) ? 15 : 0)) : 0;
    D.l[id] = [Math.max(n, old ? old[0] : 0), Math.max(sc, old ? old[1] : 0)]; delete D.f[id]; save(); if (window.MX_SYNC) window.MX_SYNC(); // prima si salva, poi si guarda il finale: chi esce subito non perde il livello
    if (ev.length) { G.fin = 1; await anim(700, () => { }); await show_(ev); } if (G !== me) return; hud(); G.mood = 0; cow($(".umas"), w, 0, 1200); const fact = MONDI[w].k[id % 3], end = id === LEV.length;
    show(`<div class="ucd"><small>${L.still ? "esame superato" : "livello " + id + " superato"}</small><div class="ust pop">${[1, 2, 3].map(q => STAR(q <= n).replace("<svg", `<svg style="--i:${q}"`)).join("")}</div><h2>${end ? "Hai finito tutti i livelli" : ["", "Esperimento riuscito", "Ottimo risultato", "Da pubblicare"][n]}</h2><div class="usc">${fmt(sc)}</div>${old && sc <= old[1] ? `<p>Il tuo record è ${fmt(old[1])}</p>` : ""}${gift ? `<div class="ugs">${gift}</div>` : ""}<p>${fact[1]}</p>${id % 6 === 0 ? `<p>Punti totali: ${fmt(total())}</p><ol id="uL"><li>classifica in arrivo…</li></ol>` : ""}<div class="urw">${end ? "" : `<button class="ugo" type="button" data-n>Livello ${id + 1}</button>`}<button class="upill" type="button" data-r>Rigioca</button><button class="upill" type="button" data-m>Mappa</button></div></div>`);
    if (KX) [...ov.querySelectorAll(".urw")].pop().before(KX.row("muule", muu));
    if ($("#uL")) { if (window.MX_SCORE_UI) window.MX_SCORE_UI($("#uL"), "muule", total()); else $("#uL").remove(); } const on = (s, f) => { const b = ov.querySelector(s); if (b) b.onclick = () => { SFX("clic"); hide(); f(); }; }; on("[data-n]", () => { stopG(); if ((id) % 12 === 0) showMap(id + 1); intro(id + 1); if (!pl.hidden) { showMap(id + 1); } }); on("[data-r]", () => begin(id)); on("[data-m]", () => showMap());
  }
  const PCS = [["c0h", "Laser", "4 in fila: elimina tutta la riga o la colonna"], ["c1n", "Neutrino", "4 in quadrato: attraversa tutto e va dove serve all'obiettivo"], ["c3s", "Supernova", "5 a L o a T: esplode sulle caselle intorno"], ["bh", "Buco nero", "5 in fila: scambialo con un oggetto e risucchia tutti quelli uguali"]];
  // dalla mappa e dalla partita: la stessa pagina del menu, poi si torna dov'eri
  function rules() {
    const fine = () => { viaMenu(); if (G && !G.busy) hintSoon(); }; M0 = window.MX_LAB.menu(box, { id: "muule", t: "Muulecole", esci: close, solo: { t: "Come si gioca", html: regole(), dietro: fine, tasti: [{ n: "Ho capito", pri: 1, k: "ok", go: fine }] } });
  }
  // il menu: l'oggetto del gioco nel laboratorio (milk-lab.js), davanti alla mappa già pronta
  let M0 = null; let manca = null; const viaMenu = () => { const f = manca; manca = null; if (f) f(); if (M0) { M0.via(); M0 = null; } };
  const riga = (i, n, d) => `<div>${i}<b>${n}</b><p>${d}</p></div>`, punto = s => s.trim().replace(/^./, c => c.toUpperCase()).replace(/[^.]$/, "$&.");
  const regole = () => { const n = top(); return `<p>Scambia due oggetti vicini per allinearne almeno tre uguali. Completa gli obiettivi prima di finire le mosse.</p><h3>Oggetti speciali</h3><div class="chp-el gm-ic">${PCS.map(([k, n, d]) => riga(icon(k), n, punto(d))).join("")}${riga(icon("c4v"), "Combinazioni di speciali", "Scambia fra loro due oggetti speciali: due laser fanno una croce, laser e supernova tre righe e tre colonne, due buchi neri svuotano tutto.")}</div>
        <h3>Aiuti</h3><p>Ne guadagni altri con tre stelle e superando gli esami.</p><div class="chp-el gm-ic">${AIDS.map(a => riga(ai(a[3]), a[1], punto(a[2]))).join("")}</div>${world(n) ? `<h3>I mondi che hai raggiunto</h3><div class="chp-el gm-ic">${MONDI.map((M, w) => w && w <= world(n) ? riga(segno(w), M.n, M.r) : "").join("")}</div>` : ""}`; };
  function menu() {
    const n = top(), fatti = Object.keys(D.l).length, tutti = !!D.l[LEV.length], vai = { n: fatti ? `Gioca il livello ${n}` : "Inizia", pri: 1, k: "go", go: () => { viaMenu(); intro(n); } };
    M0 = window.MX_LAB.menu(box, { id: "muule", t: "Muulecole", casse: "muule", esci: close, tasti: [vai, { n: "Mappa dei livelli", k: "mappa", go: () => { viaMenu(); showMap(); } }, { n: "Come si gioca", k: "regole", go: () => M0.foglio({ t: "Come si gioca", tasti: [vai],
      html: regole() }) }],
      record: () => fatti ? { t: "Rompicapo superati", v: `${fatti}/${LEV.length}`, s: stars() === 1 ? "1 stella" : stars() + " stelle" } : null });
  }
  $("#uHelp").onclick = () => { SFX("clic"); if (ov.hidden) rules(); }; $("#uBack").onclick = () => { SFX("clic"); if (ov.hidden && !(G && G.busy)) leave(); };

  const skyGo = KX && KX.backdrop(box, "muule", { cls: "soft" });
  if (KX) { const cb = KX.button("muule", { cls: "uchest" }); box.append(cb);
    KX.on("muule", () => { mkSrc(); imgs.p = null; SP.clear(); decC.clear(); imgs().then(() => { SP.clear(); if (G) { layout(); cow($(".umas"), world(G.id), 0, 1200); } }); if (!box.hidden && !map.hidden) showMap(); });
    KX.art.muule = (c, it, s) => { if (it.s !== "oggetti") return; const cv = c.canvas, m = c.getTransform(); [0, 3, 4, 5].forEach((k, i) => { const im = new Image(), q = s / 2; im.onload = () => { if (!cv.isConnected) return; c.save(); c.setTransform(m); c.drawImage(im, (i & 1) * q + 3, (i >> 1) * q + 3, q - 6, q - 6); c.restore(); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(look(BASE[k], it.v))); }); return true; }; }
  function layout() {
    if (box.hidden || !G) return; const W = box.clientWidth, H = box.clientHeight, wide = W > H * 1.05 && W > 620, low = wide && H < 600; box.classList.toggle("wide", wide); box.classList.toggle("low", low); const top = $(".uhud").offsetHeight, S = G.S, fw = wide ? W - 40 - 24 - Math.min(330, Math.max(260, W * .3)) - 12 : W - 20;
    const fh = wide ? H - top - 46 : H - top - 10 - $(".utop").offsetHeight - 24 - 44 - Math.max(58, $(".ubot").offsetHeight) - 38; dpr = Math.min(eco() ? 1.5 : 2, devicePixelRatio || 1); cell = Math.max(24, Math.floor(Math.min(fw / S.w, fh / S.h, 84))); cv.width = S.w * cell * dpr; cv.height = S.h * cell * dpr; cv.style.width = S.w * cell + "px"; cv.style.height = S.h * cell + "px"; SP.clear(); const c = getComputedStyle(box); G.cs = [c.getPropertyValue("--u-cell"), c.getPropertyValue("--u-cell2")]; const bk = W + "|" + H + "|" + world(G.id) + "|" + box.classList.contains("mxcsky"), bc = pl.querySelector(".ubg"); if (bc.dataset.k !== bk) { bc.dataset.k = bk; ground(bc, world(G.id), W, H, world(G.id)); } draw();
  }
  let mapW = 0; addEventListener("resize", () => { if (!box.hidden) requestAnimationFrame(() => { layout(); if (!map.hidden && mapW !== map.clientWidth) { mapW = map.clientWidth; paintMap(); } }); }); 
  const veil = f => window.MX_VEIL && !RC.contains("noanim") ? window.MX_VEIL(f) : f();
  function close() { if (box.hidden) return; veil(() => { manca = null; viaMenu(); stopG(); hide(); box.hidden = true; map.innerHTML = ""; RC.remove("mxplaying", "mxmuule"); document.documentElement.style.overflow = ""; }); }
  $(".mxhome").onclick = e => { e.stopPropagation(); close(); };
  window.MX_MUULE_BACK = () => {
    if (box.hidden) return; if (M0) return false;
    if (!ov.hidden) { const x = ov.querySelector("[data-x]"); if (x) x.click(); else { if (G && G.S.over) showMap(G.id); hide(); } } else if (G) { if (!G.busy) leave(); } else menu();
    return true;
  };
  window.MX_MUULE_CLOSE = close; window.MX_MUULE_OPEN = () => veil(() => { D = load(); RC.add("mxplaying", "mxmuule"); document.documentElement.style.overflow = "hidden"; box.hidden = false; if (skyGo) skyGo(); imgs(); if (window.MX_LAB.inVolo()) { manca = showMap; menu(); window.MX_LAB.dopo(() => { const f = manca; manca = null; if (f) f(); }); } else { showMap(); menu(); }   /* disegnare la mappa è lungo: se il menu arriva in volo dalla stanza la si prepara all'arrivo */ if (window.MX_SFX_PRELOAD) window.MX_SFX_PRELOAD("clic", "nightmare-colpito", "nightmare-raccolto", "nightmare-sparo", "lab-cannone", "mimi-tunnel", "record"); });
  window.MX_MUULE_TEST = { E, LEV, get G() { return G; }, begin, move, busy: () => !!(G && G.busy), svg: k => SRC[k] };
})();
