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
    const H = L.map.length, W = Math.max(...L.map.map(r => r.length)), S = { L, W, H, T: new Uint8Array(W * H), D: new Int8Array(W * H).fill(-1), doors: [], plates: [], crates: [], lifts: [], pist: [], las: [], sens: [], eyes: (L.eyes || []).map(e => ({ ...e, f: e.off ? expr(e.off) : null })), zone: L.zone || [], g: L.g || 1, ph: [], no: [], co: [], re: [], fin: 0, la: {}, nl: 0, lv: {}, nv8: 0, pt: (L.pt || []).map(([x, y, k]) => ({ x: x + .5, y, k })), nav: L.nav || [], rot: L.rot || [], spa: L.spa || [], per: L.per || [], en: [], sg: [], pq: [], nv: L.nv, ns: 0, cf: L.cf || 0, orb: (L.orb || []).slice(), pl: [], fo: [], at: [], pw: L.pw || "", ex: null, st: [null, null], po: [], r: L.tg || (L.dx ? [0, L.dx] : [0]) }, by = {};
    for (const [x0, x1] of L.sh ? [[L.sh, L.dx], [L.dx, W], [0, L.sh]] : S.r.map((x, i) => [x, i + 1 < S.r.length ? S.r[i + 1] : W])) for (let y = 0; y < H; y++) for (let x = x0; x < x1; x++) { const c = L.map[y][x] || "#", i = y * W + x, p = { x: x + .5, y: y + 1 };
      if (c === "#") S.T[i] = 1; else if (c === "=") S.T[i] = 2; else if (c === "~") S.T[i] = 3; else if (c === "%") S.T[i] = 6; else if (c === "|") { S.T[i] = 18; S.lv[i] = S.nv8++; } else if (c === "^") S.T[i] = 7; else if (c === ":") { S.T[i] = 17; S.D[i] = -2; S.la[i] = S.nl++; } else if ("[]{}-".includes(c)) S.T[i] = 12 + "[]{}-".indexOf(c); else if (c === "&") S.pq.push({ ...p, ...(L.pa || [])[S.pq.length] }); else if (c === "<") S.T[i] = 9; else if (c === ">") S.T[i] = 10; else if (c === "(" || c === ")") { S.T[i] = 8; S.po.push(p); } else if (c === "$") S.re.push(p); else if (c === "M") S.st[0] = p; else if (c === "U") S.st[1] = p; else if (c === "X") S.ex = p; else if (c === "o") S.co.push(p); else if (c === "*") S.no.push(p); else if (c === "!") S.ph.push(p); else if (c === "e") S.en.push(p); else if (c === "\u00bf") S.sg.push({ ...p, s: L.av }); else if (c === "\u00a1") S.sg.push({ ...p, s: L.af }); else if (c === "?") S.sg.push({ ...p, s: (L.sg || [])[S.ns++] || "" });
      else if (c !== "." && c !== " ") { const k = L.k[c]; if (!k) throw Error(L.n + ": manca " + c);
        if (k.t === "d" || k.t === "b") { let d = by[c]; if (!d) { d = by[c] = { c, la: k.la, w: k.w, on: k.on, pu: k.pu, b: k.t === "b", ex: k.ex || "", f: k.ex ? expr(k.ex) : null, cells: [], x0: x, y0: y, x1: x, y1: y }; S.doors.push(d); d.i = S.doors.length - 1; } d.cells.push([x, y]); d.x0 = min(d.x0, x); d.x1 = max(d.x1, x); d.y1 = max(d.y1, y); S.D[i] = d.i; }
        else if (k.t === "p") { const q = S.plates[S.plates.length - 1]; if (q && q.c === c && q.y === y + 1 && q.x + q.w === x) q.w++; else S.plates.push({ ...k, c, x, w: 1, y: y + 1, lab: k.lab ? k.lab.split("").sort().join("") : "" }); }
        else if (k.t === "c") S.crates.push({ m: k.m, l: k.l || "", v: k.v, a: k.a, st: k.st, ...p });
        else if (k.t === "q") S.pq.push({ ...p, ch: k.ch, d: k.d }); else if (k.t === "o") S.orb.push({ x: x + .5, y: y + .5, r: k.r || 1.1, ch: k.ch }); else if (k.t === "pl") S.pl.push({ x: x + .5, y: y + .5, r: k.r, f: k.f }); else if (k.t === "f") S.fo.push({ ...p, c: k.c }); else if (k.t === "a") S.at.push({ x: x + .5, li: k.li }); else if (k.t === "l") S.las.push({ x: x + .5, y: y + .5, d: k.d || 1, c: k.c }), S.T[i] = 5; else if (k.t === "s") { S.sens.push({ x, y, ch: k.ch }); S.T[i] = 4; } } }
    S.pp = [[..."qeof"].filter(c => c === "q" ? /[ts]/.test(S.pw) : S.pw.includes(c)), [..."wb"].filter(c => S.pw.includes(c))];
    for (const c of L.cr || []) S.crates.push({ l: "", ...c });
    for (const p of L.mo || []) S.co.push({ x: p[0] + .5, y: p[1] + 1 });   // i muuoni dei percorsi stanno in fondo: quelli di prima tengono il loro numero
    for (const l of L.lifts || []) S.lifts.push({ ...l, f: l.ex ? expr(l.ex) : null });   // { x, w, y: riposo, a: in alto, b: in basso, con: indice della compagna (carrucola) } o { ex, a, b } ascensore
    for (const e of L.ne || []) S.en.push({ v: 1.4, ...e }); S.en.forEach((e, i) => { e.t = e.t || (L.et || [])[i]; e.t = e.t || "e"; e.v = e.v || 1.4; }); S.nc = [...(L.ar || []), ...(L.pd || [])].map(a => a.ch); for (const s of L.sv || []) S.sg.push(s);
    for (const p of L.pd || []) { const d = { c: p.ch, ex: p.ch, f: expr(p.ch), cells: [], x0: p.x, x1: p.x, y0: p.y0, y1: p.y1, i: S.doors.length }; for (let y = p.y0; y <= p.y1; y++) { d.cells.push([p.x, y]); S.T[y * W + p.x] = 0; S.D[y * W + p.x] = d.i; } S.doors.push(d); }   // i cancelli delle tane: in fondo, così le porte di prima tengono il loro numero
    S.bo = L.bo || null;   // nemici delle arene e i canali dei loro cancelli
    for (const p of L.pist || []) S.pist.push({ ...p, f: p.off ? expr(p.off) : null });
    return S;
  }
  const VITA = { b: 3, f: 2 }, LAR = { b: .62 }, ALT = { b: 1.25 };   // colpi che reggono, mezza larghezza e altezza dei mostri grossi
  function inizio(S) {
    return { t: 0, act: S.L.act || 0, cow: S.st.map((p, k) => ({ x: p.x, y: p.y, vx: 0, vy: 0, f: 1, on: 1, co: 0, jb: 0, sx: p.x, sy: p.y, cut: 0, push: 0 })), cr: S.crates.map(p => ({ x: p.x, y: p.y, vy: 0, on: 1 })), lf: S.lifts.map(l => l.y), sb: new Array(S.nl).fill(0), pi: S.pist.map(p => p.ph || 0), lt: 0, pr: S.plates.map(() => 0), wt: S.plates.map(() => 0), op: S.doors.map(() => 0), se: 0, ph: 0, no: 0, co: 0, re: 0, en: S.en.map(p => ({ x: p.x, y: p.y, d: -1, k: p.pa === undefined ? 0 : -1, q: 0, hp: VITA[p.t] || 1 })), ab: null, pt: S.pt.map(() => 0), fu: [], vt: new Array(S.nv8).fill(0), e: 0, pq: S.pq.map(() => 0), pk: [0, 0], leg: [], on: 0, col: "", fq: 0, bh: null, via: [], bo: S.bo ? { i: 0, s: "dorme", t: 0, x: (S.bo.x0 + S.bo.x1) / 2, y: 0, v: 1, a: .8, vy: 0, inv: 0, k: 0, p: [], via: 0 } : null, pu: S.doors.map(d => d.pu ? .5 : 0), mk: null, well: 0, tun: null, win: 0, sw: 0, falls: 0, ray: null, ch: Object.fromEntries([...S.plates, ...S.sens, ...S.pq, ...S.orb].map(p => [p.ch, 0])) };
  }
  // le bandierine: inizio e fine di ogni percorso, arene, confine e stanze, mai più vicine di 14 caselle fra loro
  function tappe(S) {
    const fine = min(S.ex ? S.ex.x - 6 : S.W, S.bo ? S.bo.x0 + 2 : S.W), P = [...S.r.slice(1), ...(S.cf ? [S.cf] : []), ...S.per.flatMap(p => [p[0], p[1]]), ...(S.L.ar || []).map(a => a.x0)].filter(x => x !== undefined && x > S.st[0].x + 8 && x < fine).sort((a, b) => a - b), V = [];
    for (const x of P) if (!V.length || x - V[V.length - 1] >= 14) V.push(x);
    return V.flatMap((x, i) => { const d = (i + 1 < V.length ? V[i + 1] : fine) - x, n = d > 52 ? Math.ceil(d / 45) : 1; return Array.from({ length: n }, (_, j) => x + d * j / n); });   // nei tratti lunghi una in più in mezzo
  }
  const copia = G => ({ ...G, cow: G.cow.map(c => ({ ...c })), cr: G.cr.map(c => ({ ...c })), lf: G.lf.slice(), sb: G.sb.slice(), pi: G.pi.slice(), pr: G.pr.slice(), wt: G.wt.slice(), op: G.op.slice(), pq: G.pq.slice(), pk: G.pk.slice(), leg: G.leg.slice(), pu: G.pu.slice(), bh: G.bh && { ...G.bh }, bo: G.bo && { ...G.bo, p: G.bo.p.map(q => ({ ...q })) }, via: G.via.map(v => ({ ...v })), en: G.en.map(c => ({ ...c })), ab: G.ab && { ...G.ab }, pt: G.pt.slice(), fu: G.fu.map(c => ({ ...c })), vt: G.vt.slice(), mk: G.mk && { ...G.mk }, tun: G.tun && { ...G.tun }, ch: { ...G.ch } });
  const gAt = (S, x, y) => { for (const z of S.zone) if (x >= z.x && x < z.x + z.w && y > z.y && y <= z.y + z.h) return z.g; return S.g; };
  // i due mondi: 12 [ nuvola solida solo per Mimì, 13 ] roccia solida solo per Mumù, 14 { e 15 } le passerelle delle due. Una porta con w (0 o 1) esiste solo per quella mucca.
  // k: chi chiede (0 Mimì, 1 Mumù). Senza k (casse, nemici, luce) contano tutti e due i mondi
  const pieno = (S, G, x, y, k) => { if (x < 0 || y < 0 || x >= S.W || y >= S.H) return true; const i = y * S.W + x, t = S.T[i], d = S.D[i]; return t === 1 || t === 4 || t === 5 || t === 7 || t > 8 && t < 12 || t === 18 && !G.vt[S.lv[i]] || (t === 12 || t === 13) && k !== 13 - t || d >= 0 && !G.op[d] && !(S.doors[d].w !== undefined && k === 1 - S.doors[d].w) && !(S.doors[d].on && k === 0 && G.on); };
  // che cosa c'è sotto i piedi: 7 molla, 9 e 10 nastro
  const piede = (S, c) => { const X = floor(c.x), Y = floor(c.y + .1); const t = Y >= 0 && Y < S.H && X >= 0 && X < S.W ? S.T[Y * S.W + X] : 0; return t > 11 ? 0 : t; };
  // ponte di Einstein-Rosen: chi entra in una bocca esce dall'altra, con la stessa velocità
  function ponte(S, G, c, alt, ev) { const X = floor(c.x), Y = floor(c.y - .4), i = Y * S.W + X; if (Y < 0 || Y >= S.H || S.T[i] !== 8) { c.wp = 0; return; } if (c.wp) return; const j = S.po.findIndex(p => floor(p.x) === X && p.y === Y + 1), q = S.po[j ^ 1]; if (!q || G.cr.some(o => o !== c && abs(o.x - q.x) < .9 && abs(o.y - q.y) < alt)) return; c.x = q.x; c.y = q.y; c.on = 0; c.wp = 1; if (ev) ev.push(["ponte", q.x, q.y]); }
  const vista = (S, G, x, y) => { for (const e of S.eyes) if (x > e.x && x < e.x + e.w && y > e.y && y <= e.y + e.h && !(e.f && e.f(G.ch))) return true; return false; };
  // muro fra due caselle di una riga?
  const libero = (S, G, x0, x1, y) => { const a = floor(min(x0, x1)), b = floor(max(x0, x1)); for (let x = a; x <= b; x++) if (pieno(S, G, x, y)) return false; return true; };
  let LEG = 0;
  function spinta(S, G, i, dx) {   // sposta una cassa di dx; rende quanto si è mossa
    const c = G.cr[i]; if (!c.on) return 0; const h = .48, n = c.x + dx; if (S.crates[i].a && n < S.crates[i].a) return 0; const e = n + sign(dx) * h, y0 = floor(c.y - .9), y1 = floor(c.y - .05); for (let y = y0; y <= y1; y++) if (pieno(S, G, floor(e), y) || S.T[y * S.W + floor(e)] === 6) return 0;
    for (let j = 0; j < G.cr.length; j++) { if (j === i) continue; const o = G.cr[j]; if (abs(o.y - c.y) < .95 && abs(o.x - n) < .96 && abs(o.x - c.x) >= .96 - E) return 0; }
    for (let k = 0; k < 2; k++) { const o = G.cow[k], w = COW[k].w / 2 + h; if (o.y > c.y - .98 && o.y - COW[k].h < c.y - .02 && abs(o.x - n) < w && abs(o.x - c.x) >= w - E) return 0; }
    for (let k = 0; k < 2; k++) if (G.cow[k].on === 100 + i) muoviX(S, G, k, dx, 1); for (let j = 0; j < G.cr.length; j++) if (G.cr[j].on === 100 + i) spinta(S, G, j, dx); c.x = n; if (G.leg.length === 2 && !LEG && G.leg.includes(i)) { LEG = 1; spinta(S, G, G.leg[0] === i ? G.leg[1] : G.leg[0], dx); LEG = 0; } return dx;
  }
  function muoviX(S, G, k, dx, porta) {
    if (!dx) return; const c = G.cow[k], q = COW[k], hw = q.w / 2, s = sign(dx); let n = c.x + dx; const e = n + s * hw, X = floor(e), y0 = floor(c.y - q.h + .02), y1 = floor(c.y - .02); let bl = 0;
    for (let y = y0; y <= y1; y++) if (pieno(S, G, X, y, k)) { if (!porta && frantuma(S, G, k, X, y, 0)) continue; n = s > 0 ? X - hw - E : X + 1 + hw + E; if ((n - c.x) * s < 0) n = c.x; bl = 1; break; }
    const mu = bl;   // nei livelli nuovi, contro un muro non si spinge più: prima Mumù ci entrava di un soffio e ci si arrampicava
    for (let i = 0; i < G.cr.length; i++) { const o = G.cr[i], w = hw + .48; if (o.y - .98 >= c.y - .02 || o.y <= c.y - q.h + .02) continue; if ((o.x - c.x) * s <= 0 || abs(o.x - c.x) < w - .02 || abs(o.x - n) >= w) continue; bl = 1;
      let mv = 0; if (!porta && !(mu && S.nv) && c.on && !(k === 0 && G.on) && abs(o.y - c.y) < .1 && !G.cr.some(z => z.on === 100 + i) && S.crates[i].m * gAt(S, o.x, o.y) <= q.f + E) { c.push = 6; mv = spinta(S, G, i, dx * .6); } n = mv && !(mu && S.nv) ? c.x + mv : o.x - s * (w + E); if ((n - c.x) * s < 0) n = c.x; }
    for (let i = 0; i < S.pist.length; i++) { const p = S.pist[i], w = p.w / 2 + hw - .06, m = p.x + p.w / 2, u = est(G.pi[i]); if (u > 0 && abs(c.x - m) >= w && abs(n - m) < w && c.y > p.y0 && c.y - q.h < p.y0 + (p.y1 - p.y0) * u - .05) { n = m - s * (w + E); bl = 1; } }   // una pressa abbassata è un muro: schiaccia solo chi ci sta sotto
    const d = n - c.x; c.x = n; if (bl && !porta) c.vx = c.push ? c.vx : 0; if (k === 1 && d && G.cow[0].on === 300) muoviX(S, G, 0, d, 1);
  }
  // ------------------------------ i percorsi: pedane che viaggiano, bracci che girano o dondolano e cannoni. Dipendono solo dal tempo, quindi tornano indietro da soli
  // 17 è una lastra che si sbriciola: regge CRO passi da quando ci si sale, poi manca per un po'
  const CRO = 34, RIF = 210, PI2 = Math.PI * 2, ora = (S, t) => S.an === "t" ? t * .5 : t;
  const nave = (S, G, i, t) => { const n = S.nav[i], u = ora(S, t) / 60 / n.per + (n.ph || 0); if (n.r) return [n.x + Math.sin(u * PI2) * n.r - n.w / 2, n.y - Math.cos(u * PI2) * n.r]; const k = .5 - .5 * Math.cos(u * PI2); return [n.x + (n.dx || 0) * k, n.y + (n.dy || 0) * k]; };
  const braccio = (S, G, i) => { const r = S.rot[i], u = ora(S, G.t) / 60 / r.per + (r.ph || 0); return r.sw ? Math.PI / 2 + r.sw * Math.sin(u * PI2) : u * PI2; };
  const colpi = (S, G, i) => { const s = S.spa[i], o = [], T0 = ora(S, G.t) / 60 + (s.ph || 0) * s.per; for (let k = floor(T0 / s.per), z = 0; z < 6; z++, k--) { const x = (T0 - k * s.per) * s.v; if (k >= 0 && x < s.l) o.push(s.x + s.d * x); } return o; };
  function percorsi(S, G, k, ev) {   // chi è guidata si fa male; l'altra, come con i nemici, no
    const c = G.cow[k], q = COW[k], mx = c.y - q.h / 2, w = q.w / 2 - .08, h = q.h / 2 - .08; if (c.inv || k !== G.act || nova(G)) return; let giu = "";
    for (let i = 0; i < S.rot.length && !giu; i++) { const r = S.rot[i]; if (abs(c.x - r.x) > r.r + 1.5 || abs(mx - r.y) > r.r + 1.5) continue; const a = braccio(S, G, i); for (let z = r.sw ? r.r : .9; z <= r.r + .01; z += .55) { const X = r.x + Math.cos(a) * z, Y = r.y + Math.sin(a) * z, g = r.sw ? .5 : .24; if (hypot(max(0, abs(X - c.x) - w), max(0, abs(Y - mx) - h)) < g) { giu = r.sw ? "pendolo" : "braccio"; break; } } }
    for (let i = 0; i < S.spa.length && !giu; i++) if (abs(S.spa[i].y - mx) < h + .22) for (const x of colpi(S, G, i)) if (abs(x - c.x) < w + .24) { giu = "colpo"; break; }
    if (giu) { if (ferita(G, k, ev)) return; sicuro(S, G, k, ev); c.inv = 70; if (ev) ev.push(["urto", giu]); }
  }
  // la bolla: in un percorso, se l'altra resta indietro e non trova la strada, vola da chi guida. Fuori dai percorsi non esiste, quindi nessun rompicapo si salta
  const ciSta = (S, G, k, x, y) => { const q = COW[k]; for (let Y = floor(y - q.h + .03); Y <= floor(y - .03); Y++) for (let X = floor(x - q.w / 2 + .02); X <= floor(x + q.w / 2 - .02); X++) if (pieno(S, G, X, Y, k)) return false; return true; };
  function bolla(S, G, k, ev) { const c = G.cow[k], [X, Y] = c.bb, dx = X - c.x, dy = Y - c.y, d = hypot(dx, dy), v = min(d, (7 + d * 1.4) * DT); if (d > .05) { c.x += dx / d * v; c.y += dy / d * v; c.f = sign(dx) || c.f; } c.vx = c.vy = 0; c.on = 0; if (d <= .05) { c.x = c.sx = X; c.y = c.sy = Y; c.bb = null; if (ev) ev.push(["scoppia", k]); } }
  // appoggio più vicino sotto (x ± hw) fra y e y + dy: rende [y, codice] o null. codice: 1 terreno, 100+ cassa, 200+ pedana, 300 Mumù
  function sotto(S, G, x, hw, y, dy, io, cassa) {
    let b = null; const k = io < 0 ? undefined : io, put = (Y, q) => { if (Y >= y - .06 && Y <= y + dy + E && (!b || Y < b[0])) b = [Y, q]; }, xa = floor(x - hw + .01), xb = floor(x + hw - .01), ya = floor(y - .06), yb = floor(y + dy + E);
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) { if (pieno(S, G, X, Y, k) && !(Y > 0 && pieno(S, G, X, Y - 1, k) && Y < y - .001)) put(Y, 1); else if (Y >= 0 && Y < S.H && X >= 0 && X < S.W && Y >= y - .06) { const t = S.T[Y * S.W + X]; if (t === 2 || (t === 14 || t === 15) && k !== 15 - t || t === 16 && k === 0 && G.on) put(Y, 1); else if (t === 17 && G.sb[S.la[Y * S.W + X]] < CRO) put(Y, 4); } }
    for (let i = 0; i < G.cr.length; i++) { const o = G.cr[i]; if (cassa === i || abs(o.x - x) >= hw + .46) continue; put(o.y - .98, 100 + i); }
    for (let i = 0; i < S.lifts.length; i++) { const l = S.lifts[i]; if (x + hw > l.x + .02 && x - hw < l.x + l.w - .02) put(G.lf[i], 200 + i); }
    for (let i = 0; i < S.nav.length; i++) { const [a, b] = nave(S, G, i, G.t); if (x + hw > a + .02 && x - hw < a + S.nav[i].w - .02) put(b, 500 + i); }
    if (io === 0) { const m = G.cow[1]; if (abs(m.x - x) < hw + .5) put(m.y - COW[1].h, 300); }
    return b;
  }
  function sicuro(S, G, k, ev) { const c = G.cow[k]; c.x = c.sx; c.y = c.sy; c.vx = c.vy = 0; c.on = 0; c.pl = c.bal = 0; G.falls++; if (k === 0) G.tun = null; else G.well = 0; if (ev) ev.push(["cade", k]); }
  function peso(S, G, p) {   // che cosa c'è su una pedana: peso (kg·g) e sigle
    let w = 0, l = ""; const su = new Set(); const agg = k => { if (su.has(k) || k === 0 && G.on) return; su.add(k); if (k >= 100 && k < 200) { const i = k - 100, o = G.cr[i]; w += S.crates[i].m * gAt(S, o.x, o.y); l += S.crates[i].l; } else { const c = G.cow[k === 300 ? 1 : 0]; w += (k === 300 ? 3 : 1) * gAt(S, c.x, c.y); }
      if (!k && S.nv) return;   // k = 0 è Mimì, ma on = 0 vuol dire in aria: nei livelli nuovi chi salta non pesa
      G.cr.forEach((o, i) => { if (o.on === k) agg(100 + i); }); if (G.cow[0].on === k) agg(0); if (G.cow[1].on === k) agg(300); };
    const qui = o => o.on === 1 && o.x > p.x - .1 && o.x < p.x + p.w + .1 && abs(o.y - p.y) < .1; G.cr.forEach((o, i) => { if (qui(o)) agg(100 + i); }); if (qui(G.cow[0]) && !G.tun) agg(0); if (qui(G.cow[1])) agg(300); return [w, l.split("").sort().join("")];
  }
  const caricoPed = (S, G, i) => { let w = 0; const f = k => { G.cr.forEach((o, j) => { if (o.on === k) { w += S.crates[j].m; f(100 + j); } }); if (G.cow[0].on === k) w += 1; if (G.cow[1].on === k) { w += 3; f(300); } }; f(200 + i); return w; };
  function raggi(S, G) {   // la luce va dritta; vicino al pozzo di Mumù curva verso di lei
    const m = G.cow[1], wx = m.x, wy = m.y - .85, out = []; let se = 0, lc = "";
    for (const l of S.las) { let x = l.x + l.d * .5, y = l.y, vx = l.d, vy = 0; const P = [x, y]; for (let n = 0; n < 900; n++) { if (G.well) { const dx = wx - x, dy = wy - y, d2 = dx * dx + dy * dy; if (d2 < 25) { const a = .05 * (S.kl || KL) / (d2 + .5) / Math.sqrt(d2 + .1) * Math.sqrt(d2 + 1); vx += dx * a; vy += dy * a; const q = hypot(vx, vy); vx /= q; vy /= q; } if (d2 < .16) break; }
        x += vx * .05; y += vy * .05; if (n % 4 === 3) P.push(x, y); const X = floor(x), Y = floor(y); if (X < 0 || Y < 0 || X >= S.W || Y >= S.H) break; if (l.c && S.at.length && abs(x - G.cow[0].x) < .45 && abs(y - G.cow[0].y + .45) < .5) lc = l.c; if (S.T[Y * S.W + X] === 4) { S.sens.forEach((s, i) => { if (s.x === X && s.y === Y) se |= 1 << i; }); break; } S.en.forEach((e, i) => { if (e.t === "o" && !G.en[i].k && abs(e.x - x) < .45 && abs(e.y - .5 - y) < .5) G.en[i].lu = 1; }); if (pieno(S, G, X, Y)) break; let b = 0; for (const o of G.cr) if (abs(o.x - x) < .48 && y > o.y - .98 && y < o.y) b = 1; if (b) break; } P.push(x, y); out.push(P); }
    G.ray = out; if (lc && G.col !== lc) { G.col = lc; G.fq = 0; G.nl = 1; } return se;
  }
  function est(p) { return p < .15 ? p / .15 : p < .6 ? 1 : p < .75 ? 1 - (p - .6) / .15 : 0; }   // quanto è uscita una pressa, 0..1
  // ------------------------------------------------------------------ i nemici. Ognuno ha il suo punto debole:
  //  e Errore: un salto addosso. c Corazza: solo i 3 kg di Mumù. r Spigolo: una cassa in moto. p Aerostato: Mimì dalla schiena di Mumù. z Sentinella: guarda chi si muove, si prende alle spalle. m Cellula: si divide
  //  n Neutrino: si tocca solo mentre l'occhio lo osserva. g Legame: Mimì ci passa in mezzo con il tunnel. a Antimimì: si annichila con la copia. s Asteroide: il pozzo lo tira e lo spezza. t Tachione: il pozzo lo rallenta. o Ombra: ci vuole la luce, piegata dal pozzo
  const abbatti = (S, G, i, ev) => { G.en[i].k = G.t; if (ev) ev.push(["schiaccia", i]); S.en.forEach((s, j) => { if (s.pa === i && s.pa !== undefined) { const f = G.en[j]; f.k = 0; f.d = j % 2 ? 1 : -1; f.x = max(s.a, min(s.b, G.en[i].x + f.d * .5)); f.y = G.en[i].y; } }); };
  const lento = (G, e) => G.well && hypot(G.cow[1].x - e.x, G.cow[1].y - e.y) < RT;
  // ------------------------------------------------------------------ i poteri temporanei. Li ha chi guida, passano da una mucca all'altra e si perdono al primo colpo:
  //  g raggio gamma: spara fotoni (non fermano Quarzo e Neutrino, che la luce la lasciano passare). h campo di Higgs: massa enorme, schiaccia da sopra e frantuma i cristalli. n supernova: dieci secondi in cui niente fa male
  // e i mostri che li richiedono. b Barione: tre colpi, carica chi vede. f Plasma: vola e spara, scotta da ogni lato. q Quarzo: punge, e la luce lo attraversa
  const NOVA = 600, TORNA = 300, nova = G => !!G.ab && G.ab.k === "n";
  function ferita(G, k, ev) { if (!G.ab) return false; if (nova(G)) return true; const c = G.cow[k]; if (ev) ev.push(["perso", G.ab.k]); G.ab = null; c.inv = 80; c.vy = -8; c.on = 0; return true; }
  let EVE = null; function frantuma(S, G, k, X, y, sotto) {   // un cristallo, e tutti quelli attaccati
    if (k !== G.act || !G.ab || G.ab.k !== "h" || X < 0 || y < 0 || X >= S.W || y >= S.H || S.T[y * S.W + X] !== 18 || G.vt[S.lv[y * S.W + X]]) return false; const Q = [[X, y]]; let n = 0;
    while (Q.length) { const [a, b] = Q.pop(), i = b * S.W + a; if (S.T[i] !== 18 || G.vt[S.lv[i]]) continue; G.vt[S.lv[i]] = 1; n++; Q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } if (EVE) EVE.push(["frantuma", X + .5, y + .5, n]); return true; }
  function abilita(S, G, I, ev) {
    const c = G.cow[G.act], q = COW[G.act], A = G.ab; if (A) { if (A.cd) A.cd--; if (A.k === "n" && --A.t <= 0) { G.ab = null; if (ev) ev.push(["finito"]); } }
    for (let i = 0; i < S.pt.length; i++) { const p = S.pt[i]; if (G.pt[i]) { if (G.pt[i] > 1 || !G.ab || G.ab.k !== p.k) { if (++G.pt[i] > TORNA) { G.pt[i] = 0; if (ev) ev.push(["torna", p.x, p.y]); } } continue; } if (G.tun || G.on && !G.act || abs(p.x - c.x) > .45 + q.w / 2 || c.y < p.y - .9 || c.y - q.h > p.y) continue; if (G.ab && G.ab.k === p.k && p.k !== "n") continue; G.ab = { k: p.k, t: p.k === "n" ? NOVA : 0, cd: 0 }; G.pt[i] = 1; if (ev) ev.push(["abilita", p.k, p.x, p.y]); }
    if (I.u && G.ab && G.ab.k === "g" && !G.ab.cd && !G.tun && !(G.on && !G.act) && !c.pl && !c.bb && G.fu.filter(f => f.b).length < 3) { G.ab.cd = 15; G.fu.push({ b: 1, x: c.x + c.f * q.w * .4, y: c.y - .45, vx: c.f * 13, vy: 0, t: 0, m: G.act }); if (ev) ev.push(["spara", c.x + c.f * .6, c.y - .45]); }
    if (!G.fu.length) return;
    G.fu = G.fu.filter(f => { f.x += f.vx * DT; f.y += f.vy * DT; if (++f.t > (f.b ? 48 : 200)) return false; const X = floor(f.x), Y = floor(f.y); if (pieno(S, G, X, Y, f.b ? f.m : undefined) && !(f.b && S.T[Y * S.W + X] === 18)) { if (ev) ev.push(["spento", f.x, f.y, f.b]); return false; }
      if (!f.b) { if (abs(f.x - c.x) < q.w / 2 + .12 && f.y > c.y - q.h && f.y < c.y && !c.inv && !(G.on && !G.act) && !G.tun) { if (!ferita(G, G.act, ev)) { sicuro(S, G, G.act, ev); c.inv = 70; if (ev) ev.push(["urto", "plasma"]); } return false; } return true; }
      for (let i = 0; i < G.en.length; i++) { const e = G.en[i], t = S.en[i].t; if (e.k || t === "q" || t === "n" || abs(e.x - f.x) > (LAR[t] || .42) + .1 || f.y > e.y + .15 || f.y < e.y - (ALT[t] || .95) - .1) continue; if (--e.hp > 0) { e.fl = G.t; if (t === "b" && e.q === 0) e.d = -sign(f.vx); if (ev) ev.push(["ferito", f.x, f.y]); } else abbatti(S, G, i, ev); return false; }
      return true; });
  }
  function tocca(S, G, k, ev) {
    if (k === 0 && G.on || k === 1 && G.cow[1].pl) return;
    const c = G.cow[k], q = COW[k];
    for (let i = 0; i < G.en.length; i++) { const e = G.en[i], t = S.en[i].t; if (e.k || t === "g" || t === "s" && k && G.well || abs(e.x - c.x) > (LAR[t] || .38) + q.w / 2 || c.y < e.y - (ALT[t] || .85) || c.y - q.h > e.y || t === "n" && !vista(S, G, e.x, e.y - .5)) continue;
      const su = c.vy > 1 && c.y < e.y - (ALT[t] ? .5 : .2) || c.y < e.y - (ALT[t] || 1) * .5 - (ALT[t] ? .2 : 0), io = k === G.act;
      if (io && nova(G)) { abbatti(S, G, i, ev); continue; }
      if (su && io && G.ab && G.ab.k === "h" && "epmktrczqb".includes(t)) { abbatti(S, G, i, ev); c.vy = -11; c.on = 0; if (ev) ev.push(["schianto", c.x, c.y]); continue; }
      if (su && ("epnmk".includes(t) || t === "h" && e.q > 1 || t === "c" && k || t === "t" && lento(G, e))) { abbatti(S, G, i, ev); c.vy = -11; c.on = 0; continue; }
      if (su && (t === "c" || t === "z" || t === "b")) { c.vy = -9; c.on = 0; if (ev) ev.push(["rimbalza", i]); continue; }
      if (t === "z" && io && sign(c.x - e.x) !== e.d) { abbatti(S, G, i, ev); continue; }
      if (!io) { if (!"szohkbf".includes(t)) e.d = sign(e.x - c.x) || 1; continue; } if (c.inv) continue; if (ferita(G, k, ev)) break;
      sicuro(S, G, k, ev); c.inv = 70; if (!"szohbf".includes(t)) e.d = sign(e.x - c.x) || 1; if (ev) ev.push(["preso", i]); break; }
  }
  function nemici(S, G, ev) {
    const m = G.cow[1], a = G.cow[G.act];
    for (let i = 0; i < G.en.length; i++) { const e = G.en[i], s = S.en[i], t = s.t; if (e.k) continue; const f = lento(G, e) ? .16 : S.an === "t" ? .5 : 1;
      if (t === "r") { if (G.cr.some(c => c.px !== undefined && abs(c.x - e.x) < .98 && abs(c.y - e.y) < .9 && (abs(c.x - c.px) > .004 || c.vy > 5))) { abbatti(S, G, i, ev); continue; } }
      else if (t === "a") { if (G.mk && abs(G.mk.x - e.x) < .7 && abs(G.mk.y - e.y) < 1) { G.mk = null; abbatti(S, G, i, ev); if (ev) ev.push(["annichila", i]); continue; } }
      else if (t === "g") { if (G.tun && abs(G.cow[0].x - e.x) < .35 && abs(G.cow[0].y - e.y) < 2) abbatti(S, G, i, ev); continue; }
      else if (t === "o") { if (e.lu) abbatti(S, G, i, ev); continue; }
      else if (t === "z") { const d = sign(a.x - e.x) || e.d; e.q = d === e.d ? 0 : e.q + f; if (e.q > s.v * 60) { e.d = d; e.q = 0; } continue; }
      else if (t === "s") { const w = G.t * .02 * s.v + (s.f || 0), giu = G.well && hypot(m.x - e.x, m.y - .85 - e.y + .5) < RP, X = giu ? m.x : (s.a + s.b) / 2 + Math.cos(w) * (s.b - s.a) / 2, Y = giu ? m.y - .35 : s.y + Math.sin(w * 2) * .5, d = hypot(X - e.x, Y - e.y); if (giu && d < 2) { abbatti(S, G, i, ev); continue; } const u = d ? min(1, (giu ? 5 : 7) * DT / d) : 0; e.d = sign(X - e.x) || 1; e.x += (X - e.x) * u; e.y += (Y - e.y) * u; continue; }
      else if (t === "b") {   // cammina; se vede chi guida si pianta, poi parte a testa bassa fino al bordo e resta stordito
        const dx = a.x - e.x; if (e.q < 0) { e.q = min(0, e.q + f); continue; } if (!e.q && abs(dx) < 7.5 && a.y > e.y - 1.4 && a.y - 1 < e.y && a.x > s.a - 1 && a.x < s.b + 1) { e.q = 1; e.d = sign(dx) || 1; if (ev) ev.push(["ringhia", i]); } else if (e.q && e.q < 30) { e.q += f; continue; }
        if (e.q) { const n = e.x + e.d * s.v * 3.4 * f * DT; if (n < s.a || n > s.b || pieno(S, G, floor(n + e.d * .6), floor(e.y - .5))) { e.q = -55; e.d = -e.d; if (ev) ev.push(["botto", e.x + e.d * -.5, e.y]); } else e.x = n; continue; } }
      else if (t === "f") { e.y = s.y + Math.sin(G.t * .045 + i) * .8; const d = hypot(a.x - e.x, a.y - .5 - e.y); e.q += f; if (e.q > 135 / s.v && d < 11 && d > 1.5) { e.q = 0; G.fu.push({ b: 0, x: e.x, y: e.y - .4, vx: (a.x - e.x) / d * 5, vy: (a.y - .5 - e.y + .4) / d * 5, t: 0 }); if (ev) ev.push(["sputa", e.x, e.y - .4]); } }
      else if (t === "k") { const T0 = 66; e.q = (e.q + f) % T0; e.y = s.y - 2.3 * 4 * (e.q / T0) * (1 - e.q / T0); }
      else if (t === "h") { const dx = abs(a.x - e.x); if (e.q <= 0) { if (e.q < 0) e.q = min(0, e.q + f); else if (dx < 1.9 && a.y > e.y && a.y < s.g + 1) { e.q = 1; e.v = 0; } } else if (e.q === 1) { e.v = min(20, e.v + 46 * DT * f); e.y += e.v * DT * f; if (e.y >= s.g) { e.y = s.g; e.q = 2; if (ev) ev.push(["botto", e.x, e.y]); } } else if (e.q < 80) e.q += f; else { e.y = max(s.y, e.y - 3 * DT * f); if (e.y <= s.y) e.q = -30; } continue; }
      const n = e.x + e.d * s.v * f * DT; if (t === "p") e.y = s.y + Math.sin(G.t * .05) * .12;
      if (s.a !== undefined && (n < s.a || n > s.b)) { e.d = n < s.a ? 1 : -1; continue; } if (t === "p" || t === "n" || t === "k" || t === "f") { e.x = n; continue; }
      const X = floor(n + e.d * .4), Y = floor(e.y - .5); if (pieno(S, G, X, Y) || !(pieno(S, G, X, Y + 1) || (S.T[(Y + 1) * S.W + X] === 2 || S.T[(Y + 1) * S.W + X] === 14 || S.T[(Y + 1) * S.W + X] === 15)) || G.cr.some(c => abs(c.x - n) < .88 && abs(c.x - n) < abs(c.x - e.x) && abs(c.y - e.y) < .9)) e.d = -e.d; else e.x = n; }
    if (G.en.length) for (const c of G.cr) c.px = c.x;
  }
  // un passo. I: { l, r, j: salto tenuto, jp: salto appena premuto, p: potere, s: cambia }. ev: elenco dove finiscono gli eventi da far vedere e sentire
  function passo(S, G, I, ev) {
    EVE = ev; if (G.win) { G.win++; return; } G.t++; const A = G.act, a = G.cow[A], dir = (I.r ? 1 : 0) - (I.l ? 1 : 0);
    if (I.s && !G.tun) { G.act = 1 - A; G.sw = 1; if (ev) ev.push(["cambia"]); I = {}; }
    else if (I.k && S.pp[A].length > 1) { G.pk[A] = (G.pk[A] + 1) % S.pp[A].length; if (ev) ev.push(["scegli"]); } else if (I.p) potere(S, G, A, ev); if (G.bh || G.via.length) orizzonte(S, G, ev);
    for (let i = 0; i < S.doors.length; i++) if (S.doors[i].pu) { const q = S.doors[i]; G.pu[i] = (G.pu[i] + DT / q.pu * (lento(G, { x: q.x0 + .5, y: q.y1 }) ? .16 : S.an === "t" ? .5 : 1)) % 1; }
    // ------------------------------ canali, porte
    const C = G.ch; for (let i = 0; i < S.plates.length; i++) { const p = S.plates[i], [w, l] = peso(S, G, p), on = p.lab ? l === p.lab : p.k === "eq" ? abs(w - p.n) < .02 : w >= p.n - .02; G.wt[i] = w; if (on && !G.pr[i] && ev) ev.push(["giu", i]); if (!on && G.pr[i] && !p.latch && ev) ev.push(["su", i]); G.pr[i] = on || p.latch && G.pr[i] ? 1 : 0; }
    if (S.las.length && G.t % 4 === 1) { const s = raggi(S, G); if (ev && s & ~G.se) ev.push(["luce"]); G.se = s; if (G.nl) { G.nl = 0; if (ev) ev.push(["colore", -1]); } }
    for (const k in C) C[k] = 0; for (let i = 0; i < S.plates.length; i++) if (G.pr[i]) C[S.plates[i].ch] = 1; for (let i = 0; i < S.sens.length; i++) if (G.se >> i & 1) C[S.sens[i].ch] = 1; 
    // la particella di Mimì: toccarla la misura e per d secondi resta in un punto (0: per sempre), poi torna a sparpagliarsi. Vicino al pozzo il suo tempo rallenta
    for (let i = 0; i < S.pq.length; i++) { const p = S.pq[i], m = G.cow[0], v = G.pq[i]; if (!G.tun && hypot(m.x - p.x, m.y - .45 - p.y + .5) < .95) { G.pq[i] = p.d ? p.d * 60 : 1e9; if (!v && ev) ev.push(["misura", i]); } else if (v) { G.pq[i] = max(0, v - (p.d ? lento(G, p) ? .16 : 1 : 0)); if (!G.pq[i] && ev) ev.push(["sparpaglia", i]); } if (G.pq[i]) C[p.ch] = 1; }
    // la stella di Mumù: in orbita, la sua gravità arriva nel mondo di Mimì
    for (const o of S.orb) if (G.cr.some((c, i) => S.crates[i].st && hypot(c.x - o.x, c.y - .5 - o.y) < o.r)) C[o.ch] = 1;
    for (const c of S.nc) C[c] = S.en.some((e, i) => e.ch === c && G.en[i].k < 1) || S.bo && S.bo.ch === c && !G.bo.via ? 0 : 1;
    for (let i = 0; i < S.doors.length; i++) { const d = S.doors[i]; if (!d.f || d.la && G.op[i]) continue; const v = d.f(C) ? 1 : 0; if (v === G.op[i]) continue; if (!v && d.cells.some(([x, y]) => G.cow.some((c, k) => k !== 1 - d.w && abs(c.x - x - .5) < .5 + COW[k].w / 2 && c.y > y + .02 && c.y - COW[k].h < y + .98) || G.cr.some(c => abs(c.x - x - .5) < .98 && c.y > y + .02 && c.y - .98 < y + .98))) continue; G.op[i] = v; if (ev) ev.push(["porta", i, v]); }
    // ------------------------------ pedane, presse
    for (let i = 0; i < S.lifts.length; i++) { const l = S.lifts[i]; let d = 0; if (l.f) { const y = l.f(C) && (!l.osc || G.t % 480 < 240) ? l.a : l.b; d = sign(y - G.lf[i]) * min(3 * DT, abs(y - G.lf[i])); } else if (l.con !== undefined) { if (i > l.con) continue; const q = caricoPed(S, G, i) - caricoPed(S, G, l.con), v = sign(q) * 2.6 * DT; let n = G.lf[i] + v; n = max(l.a, min(l.b, n)); d = n - G.lf[i]; alza(G, l.con, -d); } alza(G, i, d); }
    for (let i = 0; i < S.pist.length; i++) { const p = S.pist[i]; if (p.f && p.f(C)) { if (est(G.pi[i]) > 0) G.pi[i] = (G.pi[i] + DT / p.per) % 1; continue; } const m = G.cow[1], k = G.well && hypot(m.x - p.x - p.w / 2, m.y - (p.y0 + p.y1) / 2) < RT + 1 ? .16 : S.an === "t" ? .5 : 1; G.pi[i] = (G.pi[i] + DT / p.per * k) % 1; }
    for (let i = 0; i < G.sb.length; i++) if (G.sb[i] && ++G.sb[i] > RIF) G.sb[i] = 0;
    // ------------------------------ casse
    if (G.well) { const m = G.cow[1]; G.cr.map((c, i) => i).sort((p, q) => abs(G.cr[p].x - m.x) - abs(G.cr[q].x - m.x)).forEach(i => { const c = G.cr[i], d = m.x - c.x; if (abs(d) > RP || abs(d) < 1.16 || abs(c.y - m.y) > 1.2 || !c.on || !libero(S, G, c.x, m.x, floor(c.y - .5))) return; spinta(S, G, i, sign(d) * min(3 * DT, abs(d) - 1.15)); }); }
    for (let i = 0; i < G.cr.length; i++) { const c = G.cr[i]; c.vy = min(18, c.vy + GR * gAt(S, c.x, c.y) * DT); const b = sotto(S, G, c.x, .44, c.y, c.vy * DT, -1, i); if (b && b[1] !== 100 + i) { if (!c.on && c.vy > 5 && ev) ev.push(["tonfo", i]); c.y = b[0]; c.vy = 0; c.on = b[1]; } else { c.y += c.vy * DT; c.on = 0; } if (c.on === 1) { const p = piede(S, c); if (p > 8) spinta(S, G, i, (p === 9 ? -3 : 3) * DT); } if (S.po.length) ponte(S, G, c, .95, ev); const X = floor(c.x), Y = floor(c.y - .3); if (c.y > S.H + 1 || Y >= 0 && Y < S.H && S.T[Y * S.W + X] === 3) { c.x = S.crates[i].x; c.y = S.crates[i].y; c.vy = 0; if (ev) ev.push(["cassa", i]); } }
    // ------------------------------ mucche
    for (let k = 0; k < 2; k++) {
      const c = G.cow[k], q = COW[k], me = k === G.act && !I.s, J = me ? I : I.o && k !== G.act ? I.o : 0; if (c.push) c.push--; if (c.inv) c.inv--; if (J && J.b && !c.bb) { c.bb = J.b; if (ev) ev.push(["bolla", k]); } if (c.bb) { bolla(S, G, k, ev); if (c.bb) continue; }
      if (c.on >= 500) { const i = c.on - 500, a = nave(S, G, i, G.t - 1), b = nave(S, G, i, G.t); muoviX(S, G, k, b[0] - a[0], 1); c.y += b[1] - a[1]; if (k === 1 && G.cow[0].on === 300) G.cow[0].y += b[1] - a[1]; }
      if (k === 0 && G.tun) { const T = G.tun; if (T.p && G.pu[T.p - 1] >= SOT) { c.x = T.x0; G.tun = null; if (ev) ev.push(["respinta"]); continue; } T.t++; c.x = T.x0 + (T.x1 - T.x0) * T.t / T.n; if (T.t >= T.n) { c.x = T.x1; G.tun = null; if (ev) ev.push(["uscita"]); } continue; }
      const orb = k === 1 ? S.pl.length ? pianeta(S, G, c, me, I, dir, ev) : 0 : c.on === 300 && G.cow[1].pl && !J.jp; if (!orb) {
      const d = me ? dir : J ? J.d : 0; if (d) { c.f = d; if (k === 1) G.well = 0; } if (J.jp && k === 1 && G.well) G.well = 0;
      const ac = (c.on ? 70 : 42) * DT, tv = d * q.v * (me && nova(G) ? 1.3 : 1); if (c.bal && c.on) c.bal = 0; if (c.bal) c.vx += d * 9 * DT; else c.vx = abs(tv - c.vx) < ac ? tv : c.vx + sign(tv - c.vx) * ac; if (c.vx) muoviX(S, G, k, c.vx * DT);
      c.co = c.on ? 6 : max(0, c.co - 1); c.jb = J.jp ? 7 : max(0, c.jb - 1); if (k === 0 && c.on === 300 && !G.cow[1].on) c.co = 0; if (J && c.jb && c.co) { c.vy = -q.j; c.on = 0; c.co = c.jb = 0; c.cut = 1; if (ev) ev.push(["salto", k]); } if (c.cut && c.vy < 0 && !J.j) { c.vy *= .45; c.cut = 0; } if (c.vy >= 0) c.cut = 0;
      c.vy = min(20, c.vy + GR * gAt(S, c.x, c.y) * DT * (S.an === "g" && me && I.j && c.vy >= 0 ? 1 / 6 : 1)); const dy = c.vy * DT, prima = c.y;
      if (dy < 0) { const Y = floor(c.y + dy - q.h), xa = floor(c.x - q.w / 2 + .02), xb = floor(c.x + q.w / 2 - .02); let t = 0; for (let X = xa; X <= xb; X++) if (pieno(S, G, X, Y, k)) t = 1; if (t) { c.y = max(c.y + dy, Y + 1 + q.h + E); c.vy = 0; } else c.y += dy; c.on = 0; }
      else { const b = sotto(S, G, c.x, q.w / 2, c.y, dy, k, -1); if (b) { if (!c.on && c.vy > 6 && ev) ev.push(["atterra", k]); if (c.vy > 6) for (let X = floor(c.x - q.w / 2 + .01); X <= floor(c.x + q.w / 2 - .01); X++) frantuma(S, G, k, X, floor(b[0] + .1), 1); c.y = b[0]; c.vy = 0; c.on = b[1]; if (b[1] === 4) for (let X = floor(c.x - q.w / 2 + .01); X <= floor(c.x + q.w / 2 - .01); X++) { const j = S.la[floor(c.y + .1) * S.W + X]; if (j !== undefined && !G.sb[j]) { G.sb[j] = 1; if (ev) ev.push(["scricchiola", X, floor(c.y + .1)]); } } } else { c.y += dy; c.on = 0; } }
      if (k === 1 && G.cow[0].on === 300 && c.y !== prima && !G.tun) { const m = G.cow[0], n = c.y - q.h, X0 = floor(m.x - .38), X1 = floor(m.x + .38), Y = floor(n - .9); if (pieno(S, G, X0, Y, 0) || pieno(S, G, X1, Y, 0)) m.on = 0; else { m.y = n; m.vy = 0; } }
      // molla: l'energia è sempre quella, m·g·h: chi pesa un terzo sale il triplo. Nastro: trascina chi ci sta sopra
      if (c.on === 1) { const p = piede(S, c); if (p === 7) { c.vy = -Math.sqrt(2 * GR * 6.6 / (q.m + (k && G.cow[0].on === 300 ? 1 : 0))); c.on = c.co = c.cut = 0; if (ev) ev.push(["molla", k]); } else if (p > 8) muoviX(S, G, k, (p === 9 ? -4.5 : 4.5) * DT, 1); } if (S.po.length) ponte(S, G, c, .95, ev); }
      const X = floor(c.x), Y = floor(c.y - .25); if (c.y > S.H + 1 || Y >= 0 && Y < S.H && S.T[Y * S.W + X] === 3) { sicuro(S, G, k, ev); continue; }
      let col = 0; for (let i = 0; i < S.pist.length; i++) { const p = S.pist[i], u = est(G.pi[i]), yb = p.y0 + (p.y1 - p.y0) * u; if (abs(c.x - p.x - p.w / 2) < p.w / 2 + q.w / 2 - .06) { col = 2; if (u > 0 && c.y > p.y0 && c.y - q.h < yb - .05) col = 1; } if (col === 1) break; } if (col === 1) { sicuro(S, G, k, ev); continue; }
      if (c.on === 1 && !col && G.t % 6 === 0 && pieno(S, G, X, floor(c.y + .1), k) && S.D[floor(c.y + .1) * S.W + X] < 0) { c.sx = c.x; c.sy = c.y; }
      for (let i = 0; i < S.no.length; i++) if (!(G.no >> i & 1) && abs(S.no[i].x - c.x) < .5 + q.w / 2 && c.y > S.no[i].y - 1 && c.y - q.h < S.no[i].y + .35) { G.no |= 1 << i; if (ev) ev.push(["appunto", i]); }
      for (let i = 0; i < S.re.length; i++) if (!(G.re >> i & 1) && abs(S.re[i].x - c.x) < .5 + q.w / 2 && abs(c.y - S.re[i].y) < 1.2) { G.re |= 1 << i; if (ev) ev.push(["reperto", i]); }
      for (let i = 0; i < S.co.length; i++) if (!(G.co >> i & 1) && abs(S.co[i].x - c.x) < .4 + q.w / 2 && c.y > S.co[i].y - .8 && c.y - q.h < S.co[i].y) { G.co |= 1 << i; if (ev) ev.push(["muone", i]); }
      if (k === 0) { for (let i = 0; i < S.ph.length; i++) if (!(G.ph >> i & 1) && abs(S.ph[i].x - c.x) < .9 && c.y > S.ph[i].y - 1 && c.y - q.h < S.ph[i].y) { G.ph |= 1 << i; G.e++; if (ev) ev.push(["fotone", i]); } if (G.on && vista(S, G, c.x, c.y)) { G.on = 0; if (ev) ev.push(["collasso", 1]); if (!fuori(S, G, c)) sicuro(S, G, 0, ev); } for (let i = 0; i < S.fo.length; i++) { const p = S.fo[i]; if (G.fq !== i + 1 && G.col !== p.c && abs(p.x - c.x) < .8 && abs(p.y - .5 - c.y + .45) < .9) { G.col = p.c; G.fq = i + 1; if (ev) ev.push(["colore", i]); } } if (G.mk && vista(S, G, c.x, c.y)) { G.mk = null; if (ev) ev.push(["collasso"]); } }
      tocca(S, G, k, ev); if (S.rot.length || S.spa.length) percorsi(S, G, k, ev);
    }
    abilita(S, G, I, ev); nemici(S, G, ev); if (G.bo) capo(S, G, ev);
    if (G.mk) for (let i = 1; i < S.r.length; i++) if (G.mk.x < S.r[i] && G.cow[0].x > S.r[i] + 1) { G.mk = null; break; }   // la copia non segue nella stanza dopo
    if (S.ex && G.cow.every((c, k) => c.on && abs(c.x - S.ex.x) < 1.6 && abs(c.y - S.ex.y) < (k ? .3 : 2.2)) && !G.tun) { G.win = 1; if (ev) ev.push(["vinto"]); }
  }
  function alza(G, i, d) { if (!d) return; G.lf[i] += d; const f = k => { G.cr.forEach((o, j) => { if (o.on === k) { o.y += d; f(100 + j); } }); if (G.cow[0].on === k) G.cow[0].y += d; if (G.cow[1].on === k) { G.cow[1].y += d; f(300); } }; f(200 + i); }
  // i poteri che un livello dà a ciascuna. q: tunnel e copia, e: entanglement, o: onda, f: salto di livello; w: pozzo, b: buco nero. G.pk ricorda quale è scelto
  const poteri = (S, A) => S.pp[A], scelto = (S, G, A) => S.pp[A][G.pk[A] % (S.pp[A].length || 1)] || "";
  const vicina = (S, G, c) => { let b = -1, d = 1.75; G.cr.forEach((o, i) => { const z = abs(o.x - c.x); if (z < d && abs(o.y - c.y) < 1.3 && !S.crates[i].st) { d = z; b = i; } }); return b; };
  const EN = [0, 1, 3], COL = { r: 1, v: 2, b: 3 };   // energie dei livelli dell'atomo e dei fotoni: rosso + verde = blu
  function potere(S, G, A, ev) {
    const c = G.cow[A], dice = m => { if (ev) ev.push(["no", m]); }, k = scelto(S, G, A);
    if (A === 1) { if (k === "b") return buco(S, G, c, dice, ev); if (k !== "w") return;
      if (G.well) { G.well = 0; if (ev) ev.push(["pozzo", 0]); } else if (c.on) { G.well = 1; c.vx = 0; if (ev) ev.push(["pozzo", 1]); } return; }
    // radiazione di Hawking: accanto al buco nero di Mumù, Mimì esce dall'altra parte del muro
    if (S.pw.includes("h") && G.bh && abs(G.bh.x - c.x) < 2.6 && abs(G.bh.y - c.y + .5) < 1.6 && !G.tun) { const f = sign(G.bh.x - c.x) || c.f, Y = floor(c.y - .45); let X = floor(G.bh.x), m = 0; for (let n = 0; n < 9; n++, X += f) { if (pieno(S, G, X, Y, 0)) m++; else if (m) { c.x = X + .5; c.vx = c.vy = 0; G.bh.t = min(G.bh.t, 30); if (ev) ev.push(["hawking", c.x, c.y]); return; } } return dice("muro"); }
    if (k === "e") { const i = vicina(S, G, c); if (i < 0) { if (G.leg.length) { G.leg = []; if (ev) ev.push(["slega"]); } else dice("lega"); return; } if (G.leg.length === 1 && G.leg[0] !== i) { G.leg = [G.leg[0], i]; if (ev) ev.push(["lega", i, 1]); } else if (G.leg.length === 1) { G.leg = []; if (ev) ev.push(["slega"]); } else { G.leg = [i]; if (ev) ev.push(["lega", i, 0]); } return; }
    if (k === "o") { if (vista(S, G, c.x, c.y)) return dice("vista"); if (G.on && !fuori(S, G, c)) return dice("dentro"); G.on = 1 - G.on; if (ev) ev.push(["onda", G.on]); return; }
    if (k === "f") { for (const a of S.at) { const i = a.li.findIndex(y => abs(y - c.y) < .3); if (i < 0 || abs(a.x - c.x) > 1.6 || !c.on) continue; const va = (j, col) => { c.y = a.li[j]; c.x = a.x; c.vx = c.vy = 0; c.on = 0; G.col = col; G.fq = 0; if (ev) ev.push(["livello", i, j]); };
        if (!G.col) { if (!i) return dice("fotone"); return va(i - 1, "rvb"[EN[i] - EN[i - 1] - 1]); } const j = EN.indexOf(EN[i] + COL[G.col]); if (j < 0 || j >= a.li.length) return dice("colore"); return va(j, ""); } return dice("atomo"); }
    if (k !== "q") return;
    if (G.tun) return; const Y = floor(c.y - .45); if (S.pw.includes("t")) { for (const f of [c.f, -c.f]) { let X = floor(c.x + f * .8), n = 0; const bar = x => { const d = x >= 0 && x < S.W ? S.D[Y * S.W + x] : -1; return d >= 0 && S.doors[d].b && !G.op[d]; }; if (!bar(X)) continue; while (bar(X)) { n++; X += f; } if (pieno(S, G, X, Y, 0)) return dice("muro"); if (vista(S, G, c.x, c.y) || vista(S, G, X + .5, c.y)) return dice("vista"); if (n > 1 + G.e) return dice("spesso"); const dp = S.D[Y * S.W + floor(c.x + f * .8)]; if (S.doors[dp].pu && G.pu[dp] >= SOT) return dice("chiusa"); if (G.cr.some(o => abs(o.x - X - .5) < .88 && abs(o.y - c.y) < .9)) return dice("muro"); c.f = f; c.vx = c.vy = 0; G.tun = { t: 0, n: 22 + n * 10, x0: c.x, x1: X + .5 - f * .08, k: n, p: S.doors[dp].pu ? dp + 1 : 0 }; if (ev) ev.push(["tunnel"]); return; } }
    if (S.pw.includes("s")) { if (vista(S, G, c.x, c.y)) return dice("vista"); if (G.mk) { if (vista(S, G, G.mk.x, G.mk.y)) return dice("vista"); const x = c.x, y = c.y; if (G.cr.some(o => abs(o.x - G.mk.x) < .86 && abs(o.y - G.mk.y) < .9)) return dice("muro"); c.x = G.mk.x; c.y = G.mk.y; c.vx = c.vy = 0; c.on = 1; G.mk = null; if (ev) ev.push(["salta", x, y]); } else if (c.on === 1) { G.mk = { x: c.x, y: c.y }; if (ev) ev.push(["segna"]); } }
  }
  // da particella, Mimì starebbe dentro qualcosa?
  const fuori = (S, G, c) => { for (const x of [c.x - .38, c.x + .38]) for (const y of [c.y - .85, c.y - .05]) { const d = S.D[floor(y) * S.W + floor(x)]; if (d >= 0 && S.doors[d].on && !G.op[d]) return false; } return true; };
  // il buco nero portatile: dura due secondi e mezzo e inghiotte casse e nemici. Le casse tornano dov'erano all'inizio: l'informazione non si perde
  const BH = 150, FUORI = 330, SOT = .25;
  function buco(S, G, c, dice, ev) { if (G.bh) { G.bh.t = min(G.bh.t, 12); return; } if (!c.on || c.pl) return; const x = c.x + c.f * 2.5, y = c.y - .9; for (let i = 1; i < 6; i++) if (pieno(S, G, floor(c.x + c.f * i * .5), floor(y))) return dice("muro"); G.bh = { x, y, t: BH }; c.vx = 0; if (ev) ev.push(["buco", x, y]); }
  function orizzonte(S, G, ev) {
    if (G.bh) { const b = G.bh; b.t--; G.cr.forEach((o, i) => { const dx = b.x - o.x, dy = b.y - o.y + .5; if (abs(dy) > 2.2 || o.x < 0) return; if (abs(dx) < 1.05) { o.x = o.y = -99; o.vy = 0; o.on = 1; G.via.push({ i, t: FUORI }); G.leg = []; if (ev) ev.push(["inghiotte", b.x, b.y]); } else if (abs(dx) < 4 && o.on) spinta(S, G, i, sign(dx) * 2.6 * DT); });
      G.en.forEach((e, i) => { if (!e.k && hypot(e.x - b.x, e.y - .5 - b.y) < 1.3) { abbatti(S, G, i, ev); if (ev) ev.push(["inghiotte", b.x, b.y]); } }); G.cow.forEach((q, k) => { if (hypot(q.x - b.x, q.y - COW[k].h / 2 - b.y) < .75 && b.t > 6) { sicuro(S, G, k, ev); } }); if (b.t <= 0) { G.bh = null; if (ev) ev.push(["evapora", b.x, b.y]); } }
    for (const v of G.via) v.t--; G.via = G.via.filter(v => { if (v.t > 0) return true; const p = S.crates[v.i]; if (G.cow.some((q, k) => abs(q.x - p.x) < .5 + COW[k].w / 2 && q.y > p.y - 1 && q.y - COW[k].h < p.y) || G.cr.some((o, j) => j !== v.i && abs(o.x - p.x) < .96 && abs(o.y - p.y) < .9)) return true; const o = G.cr[v.i]; o.x = p.x; o.y = p.y; o.vy = 0; if (ev) ev.push(["ridà", p.x, p.y]); return false; });
  }
  // ------------------------------------------------------------------ i boss. Tre colpi ciascuno (S.bo.fasi), e servono sempre tutte e due:
  //  m Maglio: insegue Mimì e cade; se la manca resta incastrato, e solo Mumù pesa abbastanza da colpirlo. g Gatto: sta in due posti, Mimì lo misura toccandolo, poi Mumù ci salta sopra
  //  n Pulsar: il fascio gira, il pozzo di Mumù lo rallenta e Mimì entra nel nucleo. d Demone: la luce piegata da Mumù gli toglie lo scudo, Mimì lo colpisce
  const PAV = 9, BW = { m: 1.25, g: 1, n: 1.5, d: .8 };
  function capo(S, G, ev) {
    const b = G.bo, B = S.bo, [a, u] = G.cow; if (b.via) return; const q = B.fasi[b.i], liv = min(b.i, 3), cx = (B.x0 + B.x1) / 2, dice = (...m) => { if (ev) ev.push(m); };
    if (b.s === "dorme") { if (max(a.x, u.x) < B.x0 + 1.5) return; b.s = "su"; b.t = 40; b.x = q === "d" ? B.x1 - 4 : cx; b.y = q === "m" ? 3.6 : q === "n" ? 7 : q === "d" ? 5.5 : PAV; b.vy = 0; dice("capo", b.i); return; }
    b.k++; if (b.inv) b.inv--; if (b.t > 0) b.t--; const giu = k => { if (G.cow[k].inv || k === G.act && ferita(G, k, ev)) return; sicuro(S, G, k, ev); G.cow[k].inv = 70; dice("colto", q); };
    const colpo = () => { b.i++; b.inv = 60; b.p = []; dice("colpo", b.x, b.y - 1, b.i); if (b.i === B.fasi.length) { b.via = 1; dice("capovinto", b.x, b.y); return; } b.s = B.fasi[b.i] === q ? "su" : "dorme"; b.t = 50; };
    const salta = (c, k, y, w) => c.vy > 1 && abs(c.x - b.x) < w + COW[k].w / 2 && c.y > y - .15 && c.y < y + .75, addosso = (c, k, w, h) => abs(c.x - b.x) < w + COW[k].w / 2 - .1 && c.y > b.y - h + .1 && c.y - COW[k].h < b.y - .05, onda = k => k === 0 && G.on;
    if (q === "m") {
      if (b.s === "su") { b.y = max(3.6, b.y - 7 * DT); b.vy = 0; if (b.y <= 3.6 && !b.t) b.s = "segue"; }
      else if (b.s === "segue") { const d = max(B.x0 + 2, min(B.x1 - 2.4, a.x)) - b.x, v = (3.4 + liv * .8) * DT; b.x += abs(d) < v ? d : sign(d) * v; if (abs(d) < .3) { b.s = "mira"; b.t = 34 - liv * 5; b.vy = 0; } }
      else if (b.s === "mira") { if (!b.t) { b.s = "cade"; b.vy = 6; } }
      else if (b.s === "cade") { b.vy = min(24, b.vy + 60 * DT); b.y += b.vy * DT; for (const k of [0, 1]) if (!onda(k) && addosso(G.cow[k], k, BW.m, 1)) { giu(k); if (!k) b.preso = 1; } let y = PAV; for (let Y = 5; Y < PAV; Y++) if (pieno(S, G, floor(b.x - .9), Y) || pieno(S, G, floor(b.x + .9), Y)) { y = Y; break; } if (b.y >= y) { b.y = y; dice("botto", b.x, y); if (b.preso) { b.s = "su"; b.t = 20; } else { b.s = "fermo"; b.t = 170 - liv * 25; } b.preso = 0; } }
      else if (b.s === "fermo") { if (salta(u, 1, b.y - 2.3, BW.m)) { u.vy = -14; u.on = 0; colpo(); } else if (!b.t) b.s = "su"; }
    } else if (q === "g") {
      const L = B.x0 + 2.4, Q = B.x1 - 2.4;
      if (b.s === "su") { b.y = PAV; if (!b.t) b.s = "onda"; }
      else if (b.s === "onda") { b.x += b.v * (2.6 + liv * .7) * DT; if (b.x < L) { b.x = L; b.v = 1; } if (b.x > Q) { b.x = Q; b.v = -1; } b.y = PAV - abs(Math.sin(b.k * .06)) * 1.1; if (!onda(0) && !b.inv) for (const X of [b.x, B.x0 + B.x1 - b.x]) if (abs(a.x - X) < 1.2 && a.y > b.y - 1.9 && a.y - .9 < b.y) { b.x = X; b.y = PAV; b.s = "vero"; b.t = 230 - liv * 25; b.t0 = b.t - 45; b.inv = 0; dice("misurato", b.x, b.y - 1); break; } }
      else { b.y = PAV; if (b.t < b.t0) { const d = a.x - b.x; b.v = sign(d) || 1; b.x = max(L, min(Q, b.x + b.v * min(abs(d), (2 + liv * .5) * DT))); } for (const k of [1, 0]) { const c = G.cow[k]; if (onda(k)) continue; if (k && salta(c, 1, b.y - 1.7, BW.g)) { c.vy = -13; c.on = 0; colpo(); return; } if (b.t < b.t0 && addosso(c, k, BW.g, 1.7)) { if (k && c.y < b.y - .8) continue; if (!c.inv) { giu(k); b.t = 0; } } } if (!b.t) { b.s = "onda"; b.inv = 50; dice("sparpaglia2", b.x, b.y - 1); b.x = a.x > cx ? L : Q; } }
    } else if (q === "n") {
      b.x = cx; b.y = 7; const l = !!G.well && abs(u.x - cx) < RP; b.l = l; if (b.s === "su") { if (!b.t) b.s = "gira"; }
      else { b.a = (b.a + b.v * (1.25 + liv * .3) * (l ? .1 : 1) * DT) % (2 * Math.PI); G.cow.forEach((c, k) => { if (c.inv || onda(k)) return; const dx = c.x - cx, dy = c.y - COW[k].h / 2 - 7, d = hypot(dx, dy);
          if (d < 1.5 + COW[k].w * .35) { if (l && k === 0) { if (!b.inv) { colpo(); b.v = -b.v; G.well = 0; c.x = c.sx = B.x0 + 1.6; c.y = c.sy = PAV; c.vx = c.vy = 0; } } else giu(k); return; }
          const z = abs(dx * Math.sin(b.a) - dy * Math.cos(b.a)); if (z > .3 + COW[k].h * .2) return; const s = sign(dx * Math.cos(b.a) + dy * Math.sin(b.a)); for (let r = 1.6; r < d - .5; r += .25) if (pieno(S, G, floor(cx + s * Math.cos(b.a) * r), floor(7 + s * Math.sin(b.a) * r))) return; giu(k); }); }
    } else {
      if (b.s === "su") { b.y = max(5.6, b.y - 6 * DT); b.x += sign(B.x1 - 4 - b.x) * min(4 * DT, abs(B.x1 - 4 - b.x)); if (b.y <= 5.6 && !b.t) { b.s = "scudo"; b.k = 0; } }
      else if (b.s === "scudo") { b.y = 6 + Math.sin(b.k * .025) * .8; if (b.k % (170 - liv * 25) === 120 - liv * 15) { b.p.push({ x: b.x - 1, v: -(3.6 + liv * .7), c: b.k & 1 }); dice("lancia", b.x - 1, PAV); } if (G.ray) for (const r of G.ray) for (let i = 0; i < r.length; i += 2) if (hypot(r[i] - b.x, r[i + 1] - b.y + .9) < 1.05) { b.s = "giu"; b.t = 260 - liv * 30; b.vy = 0; dice("scoperto", b.x, b.y - 1); i = 1e9; } }
      else { b.vy = min(14, b.vy + 30 * DT); b.y = min(PAV, b.y + b.vy * DT); if (b.y >= PAV && !onda(0) && abs(a.x - b.x) < 1.1 && a.y > PAV - 1.9) { a.vy = -12; a.on = 0; a.vx = -5; colpo(); return; } if (!b.t) { b.s = "su"; b.t = 30; } }
      for (const p of b.p) { p.x += p.v * DT * (lento(G, { x: p.x, y: PAV }) ? .5 : 1); G.cow.forEach((c, k) => { if (!onda(k) && abs(c.x - p.x) < .3 + COW[k].w / 2 && c.y > PAV - .75) { giu(k); p.x = -9; } }); } b.p = b.p.filter(p => p.x > B.x0 + .5);
    }
  }
  // ------------------------------------------------------------------ pianeti e stelle di Mumù. Vicino a un pianeta il basso è verso il centro: a è l'angolo (0 in cima), h l'altezza dal suolo
  // una stella (f) non si calpesta: ci si gira intorno sempre più in fretta e si salta via per la tangente
  const INF = 1.9, GP = 30;
  function pianeta(S, G, c, me, I, dir, ev) {
    const q = COW[1]; if (c.pe) c.pe--;
    if (!c.pl) { if (c.on) return 0; for (let i = 0; i < S.pl.length; i++) { const p = S.pl[i], dx = c.x - p.x, dy = c.y - q.h / 2 - p.y, d = hypot(dx, dy) || .01; if (c.pe && c.pq === i || d - q.h / 2 > p.r + (p.f ? .5 : 1.1)) continue; c.pl = i + 1; c.a = Math.atan2(dx, -dy); c.h = max(0, d - q.h / 2 - p.r); c.vh = (c.vx * dx + c.vy * dy) / d; c.vt = c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a); if (p.f) { c.h = 0; c.vt = (sign(c.vt) || c.f) * max(7, abs(c.vt)); } c.bal = 0; if (ev) ev.push([p.f ? "orbita" : "atterra", 1]); break; } if (!c.pl) return 0; }
    const p = S.pl[c.pl - 1]; let via = 0; c.jb = me && I.jp ? 7 : max(0, c.jb - 1);
    if (p.f) { c.vt = sign(c.vt) * min(12.5, abs(c.vt) + 3 * DT); c.vh = 0; if (c.jb) { via = 1; c.vt *= 1.12; } }
    else { const su = c.h <= 0, tv = dir * (me ? q.v : 0), ac = (su ? 60 : 24) * DT; c.vt = abs(tv - c.vt) < ac ? tv : c.vt + sign(tv - c.vt) * ac; if (dir && me) c.f = dir; if (su) { c.vh = 0; if (c.jb) { c.vh = 14; c.jb = 0; c.cut = 1; if (ev) ev.push(["salto", 1]); } } if (c.cut && c.vh > 0 && !(me && I.j)) { c.vh *= .45; c.cut = 0; } c.vh -= GP * DT; c.h += c.vh * DT; if (c.h <= 0) { c.h = 0; if (c.vh < 0) c.vh = 0; } if (c.h > INF) via = 1; }
    const a0 = c.a, met = () => { const R = p.r + c.h; c.x = p.x + Math.sin(c.a) * R; c.y = p.y - Math.cos(c.a) * R; }; c.a += c.vt * DT / (p.r + c.h + .5); met(); const bx = c.x + Math.sin(c.a) * .85, by = c.y - Math.cos(c.a) * .85; if (pieno(S, G, floor(bx), floor(by), 1)) { c.a = a0; c.vt = p.f ? -c.vt : 0; met(); }
    const sa = Math.sin(c.a), ca = Math.cos(c.a), m = G.cow[0]; if (m.on === 300 && !G.tun) { m.x = c.x + sa * q.h; m.y = c.y - ca * q.h; m.vy = 0; m.a = c.a; } if (p.f) c.f = sign(c.vt) || 1;
    if (via) { c.vx = sa * c.vh + ca * c.vt; c.vy = -ca * c.vh + sa * c.vt; c.x += sa * .85; c.y = c.y - ca * .85 + .85; c.pq = c.pl - 1; c.pl = 0; c.pe = 26; c.bal = 1; c.on = c.co = c.cut = c.jb = 0; if (m.on === 300) { m.x = c.x; m.y = c.y - q.h; } if (ev) ev.push(["lancio", c.x, c.y]); return 1; }
    c.on = !p.f && c.h <= 0 ? 400 : 0; c.vx = c.vy = 0; return 1;
  }
  // ------------------------------ l'altra mucca segue
  // Chi non è guidata va dietro all'altra con le stesse regole e nel suo mondo: ogni mossa è provata prima su una copia, e la fa solo se non cade, non si fa male, non sposta casse
  // e non lascia quello che stava tenendo (pedane, porte, luce, ascensori, pozzo, copia, onda). st è la sua memoria, fuori da G. Restituisce i comandi { d, j, jp } o null
  const { round } = Math, MOSSE = [1, -1].flatMap(d => [{ d, n: 15, h: 0, f: 99 }, { d, n: 5, h: 99, f: 99 }, { d, n: 5, h: 99, f: 22 }, { d, n: 5, h: 7, f: 99 }]);
  const tasti = (m, t) => ({ d: t < m.f ? m.d : 0, j: t < m.h ? 1 : 0, jp: m.h && !t ? 1 : 0 }), finita = (m, t, c) => t >= m.n && c.on;
  function prova(S, G, k, m, via) {
    const Q = copia(G), c = Q.cow[k], e = [], cr = G.cr.map(q => q.x), male = () => c.pl || e.some(q => q[0] === "cade" || q[0] === "colto" || q[0] === "capo") || Q.win > 0 && !segui.v; let t = 0;
    const passi = () => { segui.n++; passo(S, Q, { o: tasti(m, t++) }, e); };
    while (t < 100) { passi(); if (Q.win && segui.v) return Q; if (male() || Q.cr.some((q, i) => abs(q.x - cr[i]) > .04)) return null; if (finita(m, t, c)) break; } if (!c.on) return null;
    const R = copia(Q), y = c.y; m = { ...m, f: 0, h: 0 }; for (let i = 0; i < 12; i++) { passi(); if (male()) return null; } if (c.y > y + .4) return null;
    if (!via) { const F = copia(G), n = t; for (let i = 0; i < n; i++) { segui.n++; passo(S, F, {}, []); } if (F.pr.some((v, i) => v && !Q.pr[i]) || F.op.some((v, i) => v !== Q.op[i] && !Q.op[i]) || F.se & ~Q.se) return null; }
    return R;
  }
  function segui(S, G, st) {
    const k = 1 - G.act, c = G.cow[k], L = G.cow[G.act], X = S.ex, varco = !!X && !G.tun && L.on && abs(L.x - X.x) < 1.6 && abs(L.y - X.y) < 2.2; segui.v = varco; if (c.bb) return null; if (st.k !== k) { for (const q in st) delete st[q]; st.k = k; st.min = 1e9; }
    if (S.bo || G.win || G.tun || c.pl || L.pl || G.bh || G.via.length || c.bal) { st.m = st.piano = st.cerca = null; return null; }
    if (varco) { st.x = X.x; st.y = X.y; st.va = st.via = 1; } else if (L.on && L.on !== 300) { st.x = L.x; st.y = L.y; } else if (st.x === undefined || L.on === 300) { st.x = c.x; st.y = c.y; }
    if (st.m) { if (!finita(st.m, st.t, c) && st.t < 100) return tasti(st.m, st.t++); st.m = null; }
    // resta indietro in un percorso: dopo un paio di secondi arriva in bolla
    const Q = S.per.find(p => c.x > p[0] && c.x < p[1] && L.x > p[0]); if (Q && !L.bb && L.on && L.on !== 300 && c.on !== 300 && hypot(L.x - c.x, L.y - c.y) > 6) { st.att = (st.att || 0) + (abs(c.x - (st.ax ?? -9)) > .02 && abs(L.x - c.x) < 11 ? .25 : 1); st.ax = c.x; const x = min(L.sx, Q[1] - 1), y = L.x < Q[1] ? L.sy : Q[2]; if (st.att > 110 && abs(x - L.x) < 5 | L.x >= Q[1] && ciSta(S, G, k, x, y)) { st.att = 0; st.m = st.piano = st.cerca = null; return { b: [x, y] }; } } else st.att = 0;
    if (!c.on) return null;
    const dx = st.x - c.x, dy = st.y - c.y, D = hypot(dx, dy), qui = varco ? abs(dx) < 1.35 && abs(dy) < .3 : abs(dx) < 2.2 && abs(dy) < 1.3;
    if (qui) { st.va = st.via = 0; st.piano = st.cerca = null; }
    if (!st.va) { st.min = min(st.min, D); if (qui || D < st.min + 2.6) return null; st.va = 1; st.via = 0; st.ox = c.x; } if (abs(c.x - st.ox) > 3) st.via = 1;   // se chi guida le si avvicina non si muove: magari è lì apposta
    if (c.on >= 200 && c.on < 300 && !st.via || c.on === 300 && !L.on || !varco && (k ? G.well : G.mk || G.on)) return null;
    const parti = (m, Q) => { st.m = m; st.t = 1; st.min = D; return tasti(m, 0); };
    if (st.piano) { const p = st.piano.shift(), Q = p && prova(S, G, k, p.m, st.via); if (!st.piano.length) st.piano = null; if (Q && hypot(Q.cow[k].x - p.x, Q.cow[k].y - p.y) < .7) return parti(p.m); st.piano = null; }
    if (!st.cerca && G.t >= (st.poi || 0)) {
      st.poi = G.t + 9; if (abs(dx) > (varco ? .4 : 1.5)) { const m = MOSSE[dx > 0 ? 0 : 4], Q = prova(S, G, k, m, st.via); if (Q && abs(Q.cow[k].x - c.x) > (varco ? .1 : .3) && Q.cow[k].y < max(c.y, st.y) + .6) { st.poi = 0; return parti(m); } }
      const segno = [round(st.x / 1.5), round(st.y), round(c.x), round(c.y), G.op.join("")].join(); if (segno !== st.no && G.t >= (st.dopo || 0)) { st.no = segno; const g = [st.x, st.y]; st.cerca = { g, visti: new Set(), coda: [{ G: copia(G), v: st.via, c: 0, h: D, da: null }], n: 0 }; }
    }
    // la strada più lunga si cerca un po' per volta, senza fermare il gioco
    const A = st.cerca; if (A) { const t0 = performance.now(), fine = segui.n + 60; while (segui.n < fine && performance.now() - t0 < 1.2) {
      if (!A.ora && !A.coda.length || A.n > 260 || hypot(A.g[0] - st.x, A.g[1] - st.y) > 5) { st.cerca = null; st.dopo = G.t + 60; break; }
      if (!A.ora) { let b = 0; for (let i = 1; i < A.coda.length; i++) if (A.coda[i].c + A.coda[i].h < A.coda[b].c + A.coda[b].h) b = i; A.ora = A.coda.splice(b, 1)[0]; A.i = 0; A.n++; }
      const o = A.ora, m = MOSSE[A.i++], Q = prova(S, o.G, k, m, o.v); if (A.i >= MOSSE.length) A.ora = null; if (!Q) continue;
      const q = Q.cow[k], s = floor(q.x * 2) + "," + round(q.y * 2); if (A.visti.has(s)) continue; A.visti.add(s); const X = A.g[0] - q.x, Y = A.g[1] - q.y, N = { G: Q, v: o.v || abs(q.x - st.ox) > 3, c: o.c + (Q.t - o.G.t) * .09 + (m.h ? .5 : 0), h: hypot(X, Y) * 1.3, m, x: q.x, y: q.y, da: o };
      if (abs(X) < (varco ? 1.2 : 2) && abs(Y) < (varco ? .3 : 1.2)) { const p = []; for (let z = N; z.da; z = z.da) p.unshift({ m: z.m, x: z.x, y: z.y }); st.piano = p; st.cerca = null; st.no = ""; break; } A.coda.push(N);
    } }
    return null;
  }
  segui.n = 0;
  R.MX_MONDI_SIM = { NOVA, nova, VITA, tappe, nave, braccio, colpi, CRO, RIF, segui, livello, inizio, copia, passo, gAt, vista, est, COW, DT, RP, RT, lento, solido: pieno, poteri, scelto, SOT, BH, EN };
})();
