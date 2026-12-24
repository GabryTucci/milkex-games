/* MILKeX Games — Mimì e Mumù nel Muultiverso: la fisica del gioco, senza grafica. Gira uguale nel browser e in node (tools_mondi/risolvi.mjs prova che ogni livello si finisce).
   Unità: una casella = 1, y verso il basso, 60 passi al secondo. Lo stato G è un oggetto semplice che si copia (copia): serve a tornare indietro nel tempo.
   Mimì (cow[0]): 1 kg, alta una casella, effetto tunnel e sovrapposizione. Mumù (cow[1]): 3 kg, alta quasi due, salto più alto, pozzo gravitazionale */
(() => {
  const R = typeof window !== "undefined" ? window : globalThis; if (R.MX_MONDI_SIM) return;
  const { floor, abs, min, max, sign, hypot } = Math, DT = 1 / 60, GR = 38, E = 1e-6;
  const COW = [{ w: .8, h: .9, m: 1, v: 6, j: Math.sqrt(2 * GR * 2.45), f: 2 }, { w: 1.3, h: 1.7, m: 3, v: 5.5, j: Math.sqrt(2 * GR * 3.4), f: 8 }];
  const RP = 7.5, RT = 5, KL = .125;   // KL: quanto il pozzo piega la luce; fin dove il pozzo tira le casse e fin dove rallenta il tempo
  // espressioni delle porte: canali (lettere minuscole) con & | ^ ! e parentesi
  // niente new Function: la pagina non lo permette (CSP)
  const expr = s => { const t = s.replace(/\s/g, ""); let i = 0; const at = () => { const q = t[i++]; if (q === "!") { const f = at(); return c => !f(c); } if (q === "(") { const f = o(); i++; return f; } return c => !!c[q]; }, e = () => { let f = at(); while (t[i] === "&") { i++; const a = f, b = at(); f = c => a(c) && b(c); } return f; }, x = () => { let f = e(); while (t[i] === "^") { i++; const a = f, b = e(); f = c => a(c) !== b(c); } return f; }, o = () => { let f = x(); while (t[i] === "|") { i++; const a = f, b = x(); f = c => a(c) || b(c); } return f; }; return o(); };
  function livello(L) {
    const H = L.map.length, W = Math.max(...L.map.map(r => r.length)), S = { L, W, H, T: new Uint8Array(W * H), D: new Int8Array(W * H).fill(-1), doors: [], plates: [], crates: [], lifts: [], pist: [], las: [], sens: [], eyes: (L.eyes || []).map(e => ({ ...e, f: e.off ? expr(e.off) : null })), zone: L.zone || [], g: L.g || 1, ph: [], no: [], co: [], re: [], fin: 0, en: [], sg: [], pw: L.pw || "", ex: null, st: [null, null], po: [], r: L.tg || (L.dx ? [0, L.dx] : [0]) }, by = {};
    for (const [x0, x1] of L.sh ? [[L.sh, L.dx], [L.dx, W], [0, L.sh]] : S.r.map((x, i) => [x, i + 1 < S.r.length ? S.r[i + 1] : W])) for (let y = 0; y < H; y++) for (let x = x0; x < x1; x++) { const c = L.map[y][x] || "#", i = y * W + x, p = { x: x + .5, y: y + 1 };
      if (c === "#") S.T[i] = 1; else if (c === "=") S.T[i] = 2; else if (c === "~") S.T[i] = 3; else if (c === "%") S.T[i] = 6; else if (c === "^") S.T[i] = 7; else if (c === "<") S.T[i] = 9; else if (c === ">") S.T[i] = 10; else if (c === "(" || c === ")") { S.T[i] = 8; S.po.push(p); } else if (c === "$") S.re.push(p); else if (c === "M") S.st[0] = p; else if (c === "U") S.st[1] = p; else if (c === "X") S.ex = p; else if (c === "o") S.co.push(p); else if (c === "*") S.no.push(p); else if (c === "!") S.ph.push(p); else if (c === "e") S.en.push(p); else if (c === "?") S.sg.push({ ...p, s: (L.sg || [])[S.sg.length] || "" });
      else if (c !== "." && c !== " ") { const k = L.k[c]; if (!k) throw Error(L.n + ": manca " + c);
        if (k.t === "d" || k.t === "b") { let d = by[c]; if (!d) { d = by[c] = { c, la: k.la, b: k.t === "b", ex: k.ex || "", f: k.ex ? expr(k.ex) : null, cells: [], x0: x, y0: y, x1: x, y1: y }; S.doors.push(d); d.i = S.doors.length - 1; } d.cells.push([x, y]); d.x0 = min(d.x0, x); d.x1 = max(d.x1, x); d.y1 = max(d.y1, y); S.D[i] = d.i; }
        else if (k.t === "p") { const q = S.plates[S.plates.length - 1]; if (q && q.c === c && q.y === y + 1 && q.x + q.w === x) q.w++; else S.plates.push({ ...k, c, x, w: 1, y: y + 1, lab: k.lab ? k.lab.split("").sort().join("") : "" }); }
        else if (k.t === "c") S.crates.push({ m: k.m, l: k.l || "", v: k.v, a: k.a, ...p });
        else if (k.t === "l") S.las.push({ x: x + .5, y: y + .5, d: k.d || 1 }), S.T[i] = 5; else if (k.t === "s") { S.sens.push({ x, y, ch: k.ch }); S.T[i] = 4; } } }
    for (const c of L.cr || []) S.crates.push({ l: "", ...c });
    for (const l of L.lifts || []) S.lifts.push({ ...l, f: l.ex ? expr(l.ex) : null });   // { x, w, y: riposo, a: in alto, b: in basso, con: indice della compagna (carrucola) } o { ex, a, b } ascensore
    for (const e of L.ne || []) S.en.push({ v: 1.4, ...e }); S.en.forEach((e, i) => { e.t = e.t || (L.et || [])[i]; e.t = e.t || "e"; e.v = e.v || 1.4; }); S.nc = (L.ar || []).map(a => a.ch);   // nemici delle arene e i canali dei loro cancelli
    for (const p of L.pist || []) S.pist.push({ ...p, f: p.off ? expr(p.off) : null });
    return S;
  }
  function inizio(S) {
    return { t: 0, act: S.L.act || 0, cow: S.st.map((p, k) => ({ x: p.x, y: p.y, vx: 0, vy: 0, f: 1, on: 1, co: 0, jb: 0, sx: p.x, sy: p.y, cut: 0, push: 0 })), cr: S.crates.map(p => ({ x: p.x, y: p.y, vy: 0, on: 1 })), lf: S.lifts.map(l => l.y), pi: S.pist.map(p => p.ph || 0), lt: 0, pr: S.plates.map(() => 0), wt: S.plates.map(() => 0), op: S.doors.map(() => 0), se: 0, ph: 0, no: 0, co: 0, re: 0, en: S.en.map(p => ({ x: p.x, y: p.y, d: -1, k: p.pa === undefined ? 0 : -1, q: 0 })), e: 0, mk: null, well: 0, tun: null, win: 0, sw: 0, falls: 0, ray: null, ch: Object.fromEntries([...S.plates, ...S.sens].map(p => [p.ch, 0])) };
  }
  const copia = G => ({ ...G, cow: G.cow.map(c => ({ ...c })), cr: G.cr.map(c => ({ ...c })), lf: G.lf.slice(), pi: G.pi.slice(), pr: G.pr.slice(), wt: G.wt.slice(), op: G.op.slice(), en: G.en.map(c => ({ ...c })), mk: G.mk && { ...G.mk }, tun: G.tun && { ...G.tun }, ch: { ...G.ch } });
  const gAt = (S, x, y) => { for (const z of S.zone) if (x >= z.x && x < z.x + z.w && y > z.y && y <= z.y + z.h) return z.g; return S.g; };
  const pieno = (S, G, x, y) => { if (x < 0 || y < 0 || x >= S.W || y >= S.H) return true; const i = y * S.W + x, t = S.T[i], d = S.D[i]; return t === 1 || t === 4 || t === 5 || t === 7 || t > 8 || d >= 0 && !G.op[d]; };
  // che cosa c'è sotto i piedi: 7 molla, 9 e 10 nastro
  const piede = (S, c) => { const X = floor(c.x), Y = floor(c.y + .1); return Y >= 0 && Y < S.H && X >= 0 && X < S.W ? S.T[Y * S.W + X] : 0; };
  // ponte di Einstein-Rosen: chi entra in una bocca esce dall'altra, con la stessa velocità
  function ponte(S, G, c, alt, ev) { const X = floor(c.x), Y = floor(c.y - .4), i = Y * S.W + X; if (Y < 0 || Y >= S.H || S.T[i] !== 8) { c.wp = 0; return; } if (c.wp) return; const j = S.po.findIndex(p => floor(p.x) === X && p.y === Y + 1), q = S.po[j ^ 1]; if (!q || G.cr.some(o => o !== c && abs(o.x - q.x) < .9 && abs(o.y - q.y) < alt)) return; c.x = q.x; c.y = q.y; c.on = 0; c.wp = 1; if (ev) ev.push(["ponte", q.x, q.y]); }
  const vista = (S, G, x, y) => { for (const e of S.eyes) if (x > e.x && x < e.x + e.w && y > e.y && y <= e.y + e.h && !(e.f && e.f(G.ch))) return true; return false; };
  // muro fra due caselle di una riga?
  const libero = (S, G, x0, x1, y) => { const a = floor(min(x0, x1)), b = floor(max(x0, x1)); for (let x = a; x <= b; x++) if (pieno(S, G, x, y)) return false; return true; };
  function spinta(S, G, i, dx) {   // sposta una cassa di dx; rende quanto si è mossa
    const c = G.cr[i]; if (!c.on) return 0; const h = .48, n = c.x + dx; if (S.crates[i].a && n < S.crates[i].a) return 0; const e = n + sign(dx) * h, y0 = floor(c.y - .9), y1 = floor(c.y - .05); for (let y = y0; y <= y1; y++) if (pieno(S, G, floor(e), y) || S.T[y * S.W + floor(e)] === 6) return 0;
    for (let j = 0; j < G.cr.length; j++) { if (j === i) continue; const o = G.cr[j]; if (abs(o.y - c.y) < .95 && abs(o.x - n) < .96 && abs(o.x - c.x) >= .96 - E) return 0; }
    for (let k = 0; k < 2; k++) { const o = G.cow[k], w = COW[k].w / 2 + h; if (o.y > c.y - .98 && o.y - COW[k].h < c.y - .02 && abs(o.x - n) < w && abs(o.x - c.x) >= w - E) return 0; }
    for (let k = 0; k < 2; k++) if (G.cow[k].on === 100 + i) muoviX(S, G, k, dx, 1); for (let j = 0; j < G.cr.length; j++) if (G.cr[j].on === 100 + i) spinta(S, G, j, dx); c.x = n; return dx;
  }
  function muoviX(S, G, k, dx, porta) {
    if (!dx) return; const c = G.cow[k], q = COW[k], hw = q.w / 2, s = sign(dx); let n = c.x + dx; const e = n + s * hw, X = floor(e), y0 = floor(c.y - q.h + .02), y1 = floor(c.y - .02); let bl = 0;
    for (let y = y0; y <= y1; y++) if (pieno(S, G, X, y)) { n = s > 0 ? X - hw - E : X + 1 + hw + E; if ((n - c.x) * s < 0) n = c.x; bl = 1; break; }
    for (let i = 0; i < G.cr.length; i++) { const o = G.cr[i], w = hw + .48; if (o.y - .98 >= c.y - .02 || o.y <= c.y - q.h + .02) continue; if ((o.x - c.x) * s <= 0 || abs(o.x - c.x) < w - .02 || abs(o.x - n) >= w) continue; bl = 1;
      let mv = 0; if (!porta && c.on && abs(o.y - c.y) < .1 && !G.cr.some(z => z.on === 100 + i) && S.crates[i].m * gAt(S, o.x, o.y) <= q.f + E) { c.push = 6; mv = spinta(S, G, i, dx * .6); } n = mv ? c.x + mv : o.x - s * (w + E); if ((n - c.x) * s < 0) n = c.x; }
    for (let i = 0; i < S.pist.length; i++) { const p = S.pist[i], w = p.w / 2 + hw - .06, m = p.x + p.w / 2, u = est(G.pi[i]); if (u > 0 && abs(c.x - m) >= w && abs(n - m) < w && c.y > p.y0 && c.y - q.h < p.y0 + (p.y1 - p.y0) * u - .05) { n = m - s * (w + E); bl = 1; } }   // una pressa abbassata è un muro: schiaccia solo chi ci sta sotto
    const d = n - c.x; c.x = n; if (bl && !porta) c.vx = c.push ? c.vx : 0; if (k === 1 && d && G.cow[0].on === 300) muoviX(S, G, 0, d, 1);
  }
  // appoggio più vicino sotto (x ± hw) fra y e y + dy: rende [y, codice] o null. codice: 1 terreno, 100+ cassa, 200+ pedana, 300 Mumù
  function sotto(S, G, x, hw, y, dy, io, cassa) {
    let b = null; const put = (Y, k) => { if (Y >= y - .06 && Y <= y + dy + E && (!b || Y < b[0])) b = [Y, k]; }, xa = floor(x - hw + .01), xb = floor(x + hw - .01), ya = floor(y - .06), yb = floor(y + dy + E);
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) { if (pieno(S, G, X, Y) && !(Y > 0 && pieno(S, G, X, Y - 1) && Y < y - .001)) put(Y, 1); else if (Y >= 0 && Y < S.H && X >= 0 && X < S.W && S.T[Y * S.W + X] === 2 && Y >= y - .06) put(Y, 1); }
    for (let i = 0; i < G.cr.length; i++) { const o = G.cr[i]; if (cassa === i || abs(o.x - x) >= hw + .46) continue; put(o.y - .98, 100 + i); }
    for (let i = 0; i < S.lifts.length; i++) { const l = S.lifts[i]; if (x + hw > l.x + .02 && x - hw < l.x + l.w - .02) put(G.lf[i], 200 + i); }
    if (io === 0) { const m = G.cow[1]; if (abs(m.x - x) < hw + .5) put(m.y - COW[1].h, 300); }
    return b;
  }
  function sicuro(S, G, k, ev) { const c = G.cow[k]; c.x = c.sx; c.y = c.sy; c.vx = c.vy = 0; c.on = 0; G.falls++; if (k === 0) G.tun = null; else G.well = 0; if (ev) ev.push(["cade", k]); }
  function peso(S, G, p) {   // che cosa c'è su una pedana: peso (kg·g) e sigle
    let w = 0, l = ""; const su = new Set(); const agg = k => { if (su.has(k)) return; su.add(k); if (k >= 100 && k < 200) { const i = k - 100, o = G.cr[i]; w += S.crates[i].m * gAt(S, o.x, o.y); l += S.crates[i].l; } else { const c = G.cow[k === 300 ? 1 : 0]; w += (k === 300 ? 3 : 1) * gAt(S, c.x, c.y); }
      G.cr.forEach((o, i) => { if (o.on === k) agg(100 + i); }); if (G.cow[0].on === k) agg(0); if (G.cow[1].on === k) agg(300); };
    const qui = o => o.on === 1 && o.x > p.x - .1 && o.x < p.x + p.w + .1 && abs(o.y - p.y) < .1; G.cr.forEach((o, i) => { if (qui(o)) agg(100 + i); }); if (qui(G.cow[0]) && !G.tun) agg(0); if (qui(G.cow[1])) agg(300); return [w, l.split("").sort().join("")];
  }
  const caricoPed = (S, G, i) => { let w = 0; const f = k => { G.cr.forEach((o, j) => { if (o.on === k) { w += S.crates[j].m; f(100 + j); } }); if (G.cow[0].on === k) w += 1; if (G.cow[1].on === k) { w += 3; f(300); } }; f(200 + i); return w; };
  function raggi(S, G) {   // la luce va dritta; vicino al pozzo di Mumù curva verso di lei
    const m = G.cow[1], wx = m.x, wy = m.y - .85, out = []; let se = 0;
    for (const l of S.las) { let x = l.x + l.d * .5, y = l.y, vx = l.d, vy = 0; const P = [x, y]; for (let n = 0; n < 900; n++) { if (G.well) { const dx = wx - x, dy = wy - y, d2 = dx * dx + dy * dy; if (d2 < 25) { const a = .05 * (S.kl || KL) / (d2 + .5) / Math.sqrt(d2 + .1) * Math.sqrt(d2 + 1); vx += dx * a; vy += dy * a; const q = hypot(vx, vy); vx /= q; vy /= q; } if (d2 < .16) break; }
        x += vx * .05; y += vy * .05; if (n % 4 === 3) P.push(x, y); const X = floor(x), Y = floor(y); if (X < 0 || Y < 0 || X >= S.W || Y >= S.H) break; if (S.T[Y * S.W + X] === 4) { S.sens.forEach((s, i) => { if (s.x === X && s.y === Y) se |= 1 << i; }); break; } S.en.forEach((e, i) => { if (e.t === "o" && !G.en[i].k && abs(e.x - x) < .45 && abs(e.y - .5 - y) < .5) G.en[i].lu = 1; }); if (pieno(S, G, X, Y)) break; let b = 0; for (const o of G.cr) if (abs(o.x - x) < .48 && y > o.y - .98 && y < o.y) b = 1; if (b) break; } P.push(x, y); out.push(P); }
    G.ray = out; return se;
  }
  function est(p) { return p < .15 ? p / .15 : p < .6 ? 1 : p < .75 ? 1 - (p - .6) / .15 : 0; }   // quanto è uscita una pressa, 0..1
  // ------------------------------------------------------------------ i nemici. Ognuno ha il suo punto debole:
  //  e Errore: un salto addosso. c Corazza: solo i 3 kg di Mumù. r Spigolo: una cassa in moto. p Aerostato: Mimì dalla schiena di Mumù. z Sentinella: guarda chi si muove, si prende alle spalle. m Cellula: si divide
  //  n Neutrino: si tocca solo mentre l'occhio lo osserva. g Legame: Mimì ci passa in mezzo con il tunnel. a Antimimì: si annichila con la copia. s Asteroide: il pozzo lo tira e lo spezza. t Tachione: il pozzo lo rallenta. o Ombra: ci vuole la luce, piegata dal pozzo
  const abbatti = (S, G, i, ev) => { G.en[i].k = G.t; if (ev) ev.push(["schiaccia", i]); S.en.forEach((s, j) => { if (s.pa === i && s.pa !== undefined) { const f = G.en[j]; f.k = 0; f.d = j % 2 ? 1 : -1; f.x = max(s.a, min(s.b, G.en[i].x + f.d * .5)); f.y = G.en[i].y; } }); };
  const lento = (G, e) => G.well && hypot(G.cow[1].x - e.x, G.cow[1].y - e.y) < RT;
  function tocca(S, G, k, ev) {
    const c = G.cow[k], q = COW[k];
    for (let i = 0; i < G.en.length; i++) { const e = G.en[i], t = S.en[i].t; if (e.k || t === "g" || t === "s" && k && G.well || abs(e.x - c.x) > .38 + q.w / 2 || c.y < e.y - .85 || c.y - q.h > e.y || t === "n" && !vista(S, G, e.x, e.y - .5)) continue;
      const su = c.vy > 1 && c.y < e.y - .2 || c.y < e.y - .5, io = k === G.act;
      if (su && ("epnm".includes(t) || t === "c" && k || t === "t" && lento(G, e))) { abbatti(S, G, i, ev); c.vy = -11; c.on = 0; continue; }
      if (su && (t === "c" || t === "z")) { c.vy = -9; c.on = 0; if (ev) ev.push(["rimbalza", i]); continue; }
      if (t === "z" && io && sign(c.x - e.x) !== e.d) { abbatti(S, G, i, ev); continue; }
      if (!io) { if (!"szo".includes(t)) e.d = sign(e.x - c.x) || 1; continue; } if (c.inv) continue;
      sicuro(S, G, k, ev); c.inv = 70; if (!"szo".includes(t)) e.d = sign(e.x - c.x) || 1; if (ev) ev.push(["preso", i]); break; }
  }
  function nemici(S, G, ev) {
    const m = G.cow[1], a = G.cow[G.act];
    for (let i = 0; i < G.en.length; i++) { const e = G.en[i], s = S.en[i], t = s.t; if (e.k) continue; const f = lento(G, e) ? .16 : 1;
      if (t === "r") { if (G.cr.some(c => c.px !== undefined && abs(c.x - e.x) < .98 && abs(c.y - e.y) < .9 && (abs(c.x - c.px) > .004 || c.vy > 5))) { abbatti(S, G, i, ev); continue; } }
      else if (t === "a") { if (G.mk && abs(G.mk.x - e.x) < .7 && abs(G.mk.y - e.y) < 1) { G.mk = null; abbatti(S, G, i, ev); if (ev) ev.push(["annichila", i]); continue; } }
      else if (t === "g") { if (G.tun && abs(G.cow[0].x - e.x) < .35 && abs(G.cow[0].y - e.y) < 2) abbatti(S, G, i, ev); continue; }
      else if (t === "o") { if (e.lu) abbatti(S, G, i, ev); continue; }
      else if (t === "z") { const d = sign(a.x - e.x) || e.d; e.q = d === e.d ? 0 : e.q + f; if (e.q > s.v * 60) { e.d = d; e.q = 0; } continue; }
      else if (t === "s") { const w = G.t * .02 * s.v + (s.f || 0), giu = G.well && hypot(m.x - e.x, m.y - .85 - e.y + .5) < RP, X = giu ? m.x : (s.a + s.b) / 2 + Math.cos(w) * (s.b - s.a) / 2, Y = giu ? m.y - .35 : s.y + Math.sin(w * 2) * .5, d = hypot(X - e.x, Y - e.y); if (giu && d < 2) { abbatti(S, G, i, ev); continue; } const u = d ? min(1, (giu ? 5 : 7) * DT / d) : 0; e.d = sign(X - e.x) || 1; e.x += (X - e.x) * u; e.y += (Y - e.y) * u; continue; }
      const n = e.x + e.d * s.v * f * DT; if (t === "p") e.y = s.y + Math.sin(G.t * .05) * .12;
      if (s.a !== undefined && (n < s.a || n > s.b)) { e.d = n < s.a ? 1 : -1; continue; } if (t === "p" || t === "n") { e.x = n; continue; }
      const X = floor(n + e.d * .4), Y = floor(e.y - .5); if (pieno(S, G, X, Y) || !(pieno(S, G, X, Y + 1) || S.T[(Y + 1) * S.W + X] === 2) || G.cr.some(c => abs(c.x - n) < .88 && abs(c.x - n) < abs(c.x - e.x) && abs(c.y - e.y) < .9)) e.d = -e.d; else e.x = n; }
    if (G.en.length) for (const c of G.cr) c.px = c.x;
  }
  // un passo. I: { l, r, j: salto tenuto, jp: salto appena premuto, p: potere, s: cambia }. ev: elenco dove finiscono gli eventi da far vedere e sentire
  function passo(S, G, I, ev) {
    if (G.win) { G.win++; return; } G.t++; const A = G.act, a = G.cow[A], dir = (I.r ? 1 : 0) - (I.l ? 1 : 0);
    if (I.s && !G.tun) { G.act = 1 - A; G.sw = 1; if (ev) ev.push(["cambia"]); I = {}; }
    else if (I.p) potere(S, G, A, ev);
    // ------------------------------ canali, porte
    const C = G.ch; for (let i = 0; i < S.plates.length; i++) { const p = S.plates[i], [w, l] = peso(S, G, p), on = p.lab ? l === p.lab : p.k === "eq" ? abs(w - p.n) < .02 : w >= p.n - .02; G.wt[i] = w; if (on && !G.pr[i] && ev) ev.push(["giu", i]); if (!on && G.pr[i] && !p.latch && ev) ev.push(["su", i]); G.pr[i] = on || p.latch && G.pr[i] ? 1 : 0; }
    if (S.las.length && G.t % 4 === 1) { const s = raggi(S, G); if (ev && s & ~G.se) ev.push(["luce"]); G.se = s; }
    for (const k in C) C[k] = 0; for (let i = 0; i < S.plates.length; i++) if (G.pr[i]) C[S.plates[i].ch] = 1; for (let i = 0; i < S.sens.length; i++) if (G.se >> i & 1) C[S.sens[i].ch] = 1; for (const c of S.nc) C[c] = S.en.some((e, i) => e.ch === c && G.en[i].k < 1) ? 0 : 1;
    for (let i = 0; i < S.doors.length; i++) { const d = S.doors[i]; if (!d.f || d.la && G.op[i]) continue; const v = d.f(C) ? 1 : 0; if (v === G.op[i]) continue; if (!v && d.cells.some(([x, y]) => G.cow.some((c, k) => abs(c.x - x - .5) < .5 + COW[k].w / 2 && c.y > y + .02 && c.y - COW[k].h < y + .98) || G.cr.some(c => abs(c.x - x - .5) < .98 && c.y > y + .02 && c.y - .98 < y + .98))) continue; G.op[i] = v; if (ev) ev.push(["porta", i, v]); }
    // ------------------------------ pedane, presse
    for (let i = 0; i < S.lifts.length; i++) { const l = S.lifts[i]; let d = 0; if (l.f) { const y = l.f(C) && (!l.osc || G.t % 480 < 240) ? l.a : l.b; d = sign(y - G.lf[i]) * min(3 * DT, abs(y - G.lf[i])); } else if (l.con !== undefined) { if (i > l.con) continue; const q = caricoPed(S, G, i) - caricoPed(S, G, l.con), v = sign(q) * 2.6 * DT; let n = G.lf[i] + v; n = max(l.a, min(l.b, n)); d = n - G.lf[i]; alza(G, l.con, -d); } alza(G, i, d); }
    for (let i = 0; i < S.pist.length; i++) { const p = S.pist[i]; if (p.f && p.f(C)) { if (est(G.pi[i]) > 0) G.pi[i] = (G.pi[i] + DT / p.per) % 1; continue; } const m = G.cow[1], k = G.well && hypot(m.x - p.x - p.w / 2, m.y - (p.y0 + p.y1) / 2) < RT + 1 ? .16 : 1; G.pi[i] = (G.pi[i] + DT / p.per * k) % 1; }
    // ------------------------------ casse
    if (G.well) { const m = G.cow[1]; G.cr.map((c, i) => i).sort((p, q) => abs(G.cr[p].x - m.x) - abs(G.cr[q].x - m.x)).forEach(i => { const c = G.cr[i], d = m.x - c.x; if (abs(d) > RP || abs(d) < 1.16 || abs(c.y - m.y) > 1.2 || !c.on || !libero(S, G, c.x, m.x, floor(c.y - .5))) return; spinta(S, G, i, sign(d) * min(3 * DT, abs(d) - 1.15)); }); }
    for (let i = 0; i < G.cr.length; i++) { const c = G.cr[i]; c.vy = min(18, c.vy + GR * gAt(S, c.x, c.y) * DT); const b = sotto(S, G, c.x, .44, c.y, c.vy * DT, -1, i); if (b && b[1] !== 100 + i) { if (!c.on && c.vy > 5 && ev) ev.push(["tonfo", i]); c.y = b[0]; c.vy = 0; c.on = b[1]; } else { c.y += c.vy * DT; c.on = 0; } if (c.on === 1) { const p = piede(S, c); if (p > 8) spinta(S, G, i, (p === 9 ? -3 : 3) * DT); } if (S.po.length) ponte(S, G, c, .95, ev); const X = floor(c.x), Y = floor(c.y - .3); if (c.y > S.H + 1 || Y >= 0 && Y < S.H && S.T[Y * S.W + X] === 3) { c.x = S.crates[i].x; c.y = S.crates[i].y; c.vy = 0; if (ev) ev.push(["cassa", i]); } }
    // ------------------------------ mucche
    for (let k = 0; k < 2; k++) {
      const c = G.cow[k], q = COW[k], me = k === G.act && !I.s; if (c.push) c.push--; if (c.inv) c.inv--;
      if (k === 0 && G.tun) { const T = G.tun; T.t++; c.x = T.x0 + (T.x1 - T.x0) * T.t / T.n; if (T.t >= T.n) { c.x = T.x1; G.tun = null; if (ev) ev.push(["uscita"]); } continue; }
      const d = me ? dir : 0; if (d) { c.f = d; if (k === 1) G.well = 0; } if (me && I.jp && k === 1 && G.well) G.well = 0;
      const ac = (c.on ? 70 : 42) * DT, tv = d * q.v; c.vx = abs(tv - c.vx) < ac ? tv : c.vx + sign(tv - c.vx) * ac; if (c.vx) muoviX(S, G, k, c.vx * DT);
      c.co = c.on ? 6 : max(0, c.co - 1); c.jb = me && I.jp ? 7 : max(0, c.jb - 1); if (k === 0 && c.on === 300 && !G.cow[1].on) c.co = 0; if (me && c.jb && c.co) { c.vy = -q.j; c.on = 0; c.co = c.jb = 0; c.cut = 1; if (ev) ev.push(["salto", k]); } if (c.cut && c.vy < 0 && !(me && I.j)) { c.vy *= .45; c.cut = 0; } if (c.vy >= 0) c.cut = 0;
      c.vy = min(20, c.vy + GR * gAt(S, c.x, c.y) * DT); const dy = c.vy * DT, prima = c.y;
      if (dy < 0) { const Y = floor(c.y + dy - q.h), xa = floor(c.x - q.w / 2 + .02), xb = floor(c.x + q.w / 2 - .02); let t = 0; for (let X = xa; X <= xb; X++) if (pieno(S, G, X, Y)) t = 1; if (t) { c.y = max(c.y + dy, Y + 1 + q.h + E); c.vy = 0; } else c.y += dy; c.on = 0; }
      else { const b = sotto(S, G, c.x, q.w / 2, c.y, dy, k, -1); if (b) { if (!c.on && c.vy > 6 && ev) ev.push(["atterra", k]); c.y = b[0]; c.vy = 0; c.on = b[1]; } else { c.y += dy; c.on = 0; } }
      if (k === 1 && G.cow[0].on === 300 && c.y !== prima && !G.tun) { const m = G.cow[0], n = c.y - q.h, X0 = floor(m.x - .38), X1 = floor(m.x + .38), Y = floor(n - .9); if (pieno(S, G, X0, Y) || pieno(S, G, X1, Y)) m.on = 0; else { m.y = n; m.vy = 0; } }
      // molla: l'energia è sempre quella, m·g·h: chi pesa un terzo sale il triplo. Nastro: trascina chi ci sta sopra
      if (c.on === 1) { const p = piede(S, c); if (p === 7) { c.vy = -Math.sqrt(2 * GR * 6.6 / (q.m + (k && G.cow[0].on === 300 ? 1 : 0))); c.on = c.co = c.cut = 0; if (ev) ev.push(["molla", k]); } else if (p > 8) muoviX(S, G, k, (p === 9 ? -4.5 : 4.5) * DT, 1); } if (S.po.length) ponte(S, G, c, .95, ev);
      const X = floor(c.x), Y = floor(c.y - .25); if (c.y > S.H + 1 || Y >= 0 && Y < S.H && S.T[Y * S.W + X] === 3) { sicuro(S, G, k, ev); continue; }
      let col = 0; for (let i = 0; i < S.pist.length; i++) { const p = S.pist[i], u = est(G.pi[i]), yb = p.y0 + (p.y1 - p.y0) * u; if (abs(c.x - p.x - p.w / 2) < p.w / 2 + q.w / 2 - .06) { col = 2; if (u > 0 && c.y > p.y0 && c.y - q.h < yb - .05) col = 1; } if (col === 1) break; } if (col === 1) { sicuro(S, G, k, ev); continue; }
      if (c.on === 1 && !col && G.t % 6 === 0 && pieno(S, G, X, floor(c.y + .1)) && S.D[floor(c.y + .1) * S.W + X] < 0) { c.sx = c.x; c.sy = c.y; }
      for (let i = 0; i < S.no.length; i++) if (!(G.no >> i & 1) && abs(S.no[i].x - c.x) < .5 + q.w / 2 && c.y > S.no[i].y - 1 && c.y - q.h < S.no[i].y + .35) { G.no |= 1 << i; if (ev) ev.push(["appunto", i]); }
      for (let i = 0; i < S.re.length; i++) if (!(G.re >> i & 1) && abs(S.re[i].x - c.x) < .5 + q.w / 2 && abs(c.y - S.re[i].y) < 1.2) { G.re |= 1 << i; if (ev) ev.push(["reperto", i]); }
      for (let i = 0; i < S.co.length; i++) if (!(G.co >> i & 1) && abs(S.co[i].x - c.x) < .4 + q.w / 2 && c.y > S.co[i].y - .8 && c.y - q.h < S.co[i].y) { G.co |= 1 << i; if (ev) ev.push(["muone", i]); }
      if (k === 0) { for (let i = 0; i < S.ph.length; i++) if (!(G.ph >> i & 1) && abs(S.ph[i].x - c.x) < .9 && c.y > S.ph[i].y - 1 && c.y - q.h < S.ph[i].y) { G.ph |= 1 << i; G.e++; if (ev) ev.push(["fotone", i]); } if (G.mk && vista(S, G, c.x, c.y)) { G.mk = null; if (ev) ev.push(["collasso"]); } }
      tocca(S, G, k, ev);
    }
    nemici(S, G, ev);
    if (G.mk) for (let i = 1; i < S.r.length; i++) if (G.mk.x < S.r[i] && G.cow[0].x > S.r[i] + 1) { G.mk = null; break; }   // la copia non segue nella stanza dopo
    if (S.ex && G.cow.every((c, k) => c.on && abs(c.x - S.ex.x) < 1.6 && abs(c.y - S.ex.y) < (k ? .3 : 2.2)) && !G.tun) { G.win = 1; if (ev) ev.push(["vinto"]); }
  }
  function alza(G, i, d) { if (!d) return; G.lf[i] += d; const f = k => { G.cr.forEach((o, j) => { if (o.on === k) { o.y += d; f(100 + j); } }); if (G.cow[0].on === k) G.cow[0].y += d; if (G.cow[1].on === k) { G.cow[1].y += d; f(300); } }; f(200 + i); }
  function potere(S, G, A, ev) {
    const c = G.cow[A], dice = m => { if (ev) ev.push(["no", m]); };
    if (A === 1) { if (!S.pw.includes("w")) return; if (G.well) { G.well = 0; if (ev) ev.push(["pozzo", 0]); } else if (c.on) { G.well = 1; c.vx = 0; if (ev) ev.push(["pozzo", 1]); } return; }
    if (G.tun) return; const Y = floor(c.y - .45); if (S.pw.includes("t")) { for (const f of [c.f, -c.f]) { let X = floor(c.x + f * .8), n = 0; const bar = x => { const d = x >= 0 && x < S.W ? S.D[Y * S.W + x] : -1; return d >= 0 && S.doors[d].b && !G.op[d]; }; if (!bar(X)) continue; while (bar(X)) { n++; X += f; } if (pieno(S, G, X, Y)) return dice("muro"); if (vista(S, G, c.x, c.y) || vista(S, G, X + .5, c.y)) return dice("vista"); if (n > 1 + G.e) return dice("spesso"); if (G.cr.some(o => abs(o.x - X - .5) < .88 && abs(o.y - c.y) < .9)) return dice("muro"); c.f = f; c.vx = c.vy = 0; G.tun = { t: 0, n: 22 + n * 10, x0: c.x, x1: X + .5 - f * .08, k: n }; if (ev) ev.push(["tunnel"]); return; } }
    if (S.pw.includes("s")) { if (vista(S, G, c.x, c.y)) return dice("vista"); if (G.mk) { if (vista(S, G, G.mk.x, G.mk.y)) return dice("vista"); const x = c.x, y = c.y; if (G.cr.some(o => abs(o.x - G.mk.x) < .86 && abs(o.y - G.mk.y) < .9)) return dice("muro"); c.x = G.mk.x; c.y = G.mk.y; c.vx = c.vy = 0; c.on = 1; G.mk = null; if (ev) ev.push(["salta", x, y]); } else if (c.on === 1) { G.mk = { x: c.x, y: c.y }; if (ev) ev.push(["segna"]); } }
  }
  R.MX_MONDI_SIM = { livello, inizio, copia, passo, gAt, vista, est, COW, DT, RP, RT, lento };
})();
