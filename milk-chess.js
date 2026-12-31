/* MILKeX — Muu-Chess: scacchi con dieci abilità prese dalla fisica e dalla matematica.
   Ogni turno si guadagna un quanto di energia (ħω). Un'abilità si gioca al posto della mossa e costa quanti; prima della
   partita se ne scelgono quattro. Nessuna abilità si usa sul re, e il re non si può mai lasciare sotto scacco.
   Si gioca contro otto bot (dal più facile al più forte), online (la stessa sala di Muurtal Kombat, vedi auth-worker)
   o in due sullo stesso dispositivo; anche a scacchi classici, senza abilità.
   Il motore (MUUCHESS_ENGINE) è una funzione a sé: gira nella pagina per le regole e in un Web Worker per i bot. */
function MUUCHESS_ENGINE() {
  // ---------------------------------------------------------------- stato: un solo vettore di interi, si copia a ogni mossa
  // 0-63 case (a1 = 0, h8 = 63): 1-6 = P C A T D R bianchi, negativi i neri; poi i campi qui sotto (per colore: +0 bianco, +1 nero)
  const TURN = 64, CAST = 65, EP = 66, HALF = 67, EN = 68, SH = 70, FZ = 72, HOLE = 74, HN = 75, ENT = 76, SUP = 80, KS = 84, LOAD = 86, SZ = 88;
  const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6, EMAX = 8;
  // tipi di mossa: 0 normale, 1 promozione, 2 arrocco, 3 en passant, 4 doppio passo; da 5 le abilità
  const TUNNEL = 5, ENTANGLE = 6, SUPER = 7, PAULI = 8, DILATE = 9, BLACK = 10, PERM = 11, DUAL = 12, CYL = 13, INDUCT = 14;
  const COST = [0, 0, 0, 0, 0, 3, 3, 3, 2, 4, 3, 3, 2, 4, 5];
  const mv = (f, t, k = 0, x = 0) => f | t << 6 | k << 12 | x << 16;
  const bit = k => 1 << (k - 5);
  const DK = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], DB = [[1, 1], [1, -1], [-1, -1], [-1, 1]], DR = [[0, 1], [1, 0], [0, -1], [-1, 0]], DQ = [...DR, ...DB];
  const step = D => Array.from({ length: 64 }, (_, s) => D.map(([f, r]) => [(s & 7) + f, (s >> 3) + r]).filter(([f, r]) => f >= 0 && f < 8 && r >= 0 && r < 8).map(([f, r]) => r * 8 + f));
  const rays = D => Array.from({ length: 64 }, (_, s) => D.map(([df, dr]) => { const o = []; let f = (s & 7) + df, r = (s >> 3) + dr; while (f >= 0 && f < 8 && r >= 0 && r < 8) { o.push(r * 8 + f); f += df; r += dr; } return o; }).filter(x => x.length));
  const NM = step(DK), KM = step(DQ), RB = rays(DB), RR = rays(DR), RQ = Array.from({ length: 64 }, (_, s) => [...RR[s], ...RB[s]]);
  // raggi sul cilindro: la colonna a tocca la h (condizioni periodiche al contorno); w = da che passo in poi si è già passati dal bordo
  const cyl = D => Array.from({ length: 64 }, (_, s) => D.filter(d => d[0]).map(([df, dr]) => { const o = []; let f = s & 7, r = s >> 3, w = -1; for (let i = 0; i < 7; i++) { f += df; r += dr; if (r < 0 || r > 7) break; if ((f < 0 || f > 7) && w < 0) w = i; const t = r * 8 + ((f % 8) + 8) % 8; if (t === s) break; o.push(t); } return { o, w: w < 0 ? 99 : w }; }).filter(x => x.w < x.o.length));
  const CB = cyl(DB), CR = cyl(DR), CQ = Array.from({ length: 64 }, (_, s) => [...CR[s], ...CB[s]]);
  const CN = Array.from({ length: 64 }, (_, s) => DK.map(([f, r]) => [(s & 7) + f, (s >> 3) + r]).filter(([f, r]) => (f < 0 || f > 7) && r >= 0 && r < 8).map(([f, r]) => r * 8 + (f + 8) % 8));
  const CM = new Uint8Array(64).fill(15); CM[0] = 13; CM[7] = 14; CM[4] = 12; CM[56] = 7; CM[63] = 11; CM[60] = 3;   // diritti di arrocco: 1 corto e 2 lungo bianco, 4 e 8 nero

  function start(lw = 0, lb = 0) {
    const S = new Int16Array(SZ), B = [ROOK, KNIGHT, BISHOP, QUEEN, KING, BISHOP, KNIGHT, ROOK];
    for (let f = 0; f < 8; f++) { S[f] = B[f]; S[8 + f] = PAWN; S[48 + f] = -PAWN; S[56 + f] = -B[f]; }
    for (let i = EP; i < SZ; i++) S[i] = -1;
    S[CAST] = 15; S[HALF] = 0; S[EN] = 1; S[EN + 1] = 0; S[HN] = 0; S[KS] = 4; S[KS + 1] = 60; S[LOAD] = lw; S[LOAD + 1] = lb;
    return S;
  }
  function fromFen(fen, lw = 0, lb = 0) {
    const [b, t, c, e, h] = fen.split(" "), S = start(lw, lb); for (let i = 0; i < 64; i++) S[i] = 0;
    b.split("/").forEach((row, i) => { let f = 0; for (const ch of row) { if (ch > "0" && ch < "9") { f += +ch; continue; } const p = "pnbrqk".indexOf(ch.toLowerCase()) + 1, s = (7 - i) * 8 + f++; S[s] = ch < "a" ? p : -p; if (p === KING) S[KS + (ch < "a" ? 0 : 1)] = s; } });
    S[TURN] = t === "b" ? 1 : 0; S[CAST] = [..."KQkq"].reduce((a, x, i) => a | (c.includes(x) ? 1 << i : 0), 0);
    S[EP] = e && e !== "-" ? (e.charCodeAt(1) - 49) * 8 + e.charCodeAt(0) - 97 : -1; S[HALF] = +h || 0; return S;
  }

  // casa s minacciata dal colore by (con mosse normali: le abilità non danno scacco). Il pezzo «congelato» non minaccia
  function attacked(S, s, by) {
    const g = by ? -1 : 1, z = S[FZ + by], hole = S[HOLE], f = s & 7, a = by ? s + 8 : s - 8;
    if (a >= 0 && a < 64) { if (f > 0 && S[a - 1] === g && a - 1 !== z) return true; if (f < 7 && S[a + 1] === g && a + 1 !== z) return true; }
    let L = NM[s]; for (let i = 0; i < L.length; i++) if (S[L[i]] === KNIGHT * g && L[i] !== z) return true;
    L = KM[s]; for (let i = 0; i < L.length; i++) if (S[L[i]] === KING * g) return true;
    for (let k = 0; k < 2; k++) {
      const Rs = k ? RB[s] : RR[s], p = (k ? BISHOP : ROOK) * g, q = QUEEN * g;
      for (let i = 0; i < Rs.length; i++) { const r = Rs[i]; for (let j = 0; j < r.length; j++) { const t = r[j]; if (t === hole) break; const v = S[t]; if (v) { if ((v === p || v === q) && t !== z) return true; break; } } }
    }
    return false;
  }
  const inCheck = (S, c = S[TURN]) => attacked(S, S[KS + c], c ^ 1);
  // il buco nero sta per evaporare e il re resterà scoperto: se non ci sono mosse è matto, non stallo
  function doomed(S) { if (inCheck(S)) return true; if (S[HOLE] < 0 || S[HN] !== 1) return false; const h = S[HOLE]; S[HOLE] = -1; const r = inCheck(S); S[HOLE] = h; return r; }

  // ---------------------------------------------------------------- mosse normali (pseudolegali)
  const isHalf = (S, s) => s === S[SUP] || s === S[SUP + 1] || s === S[SUP + 2] || s === S[SUP + 3];
  const isEnt = (S, s) => s === S[ENT] || s === S[ENT + 1] || s === S[ENT + 2] || s === S[ENT + 3];
  function gen(S, out, caps) {
    const c = S[TURN], g = c ? -1 : 1, z = S[FZ + c], hole = S[HOLE], sh = S[SH + (c ^ 1)], up = 8 * g, last = c ? 0 : 7, home = c ? 6 : 1;
    const ok = v => v * g < 0 && v !== -KING * g;
    const pw = (f, t, k) => { if (t >> 3 === last) { out.push(mv(f, t, 1, QUEEN)); if (!caps || k) for (const x of [KNIGHT, ROOK, BISHOP]) out.push(mv(f, t, 1, x)); } else out.push(mv(f, t)); };
    for (let s = 0; s < 64; s++) {
      const v = S[s] * g; if (v <= 0 || s === z) continue;
      if (v === PAWN) {
        const f = s & 7, a = s + up;
        if (S[a] === 0 && a !== hole) { if (!caps || a >> 3 === last) pw(s, a, 0); if (!caps && s >> 3 === home && S[a + up] === 0 && a + up !== hole) out.push(mv(s, a + up, 4)); }
        for (let d = -1; d < 2; d += 2) { if (f + d < 0 || f + d > 7) continue; const t = a + d; if (t === hole) continue; if (ok(S[t]) && t !== sh) pw(s, t, 1); else if (t === S[EP] && t - up !== sh) out.push(mv(s, t, 3)); }
      } else if (v === KNIGHT || v === KING) {
        const L = v === KNIGHT ? NM[s] : KM[s];
        for (let i = 0; i < L.length; i++) { const t = L[i]; if (t === hole) continue; const w = S[t]; if (w === 0 ? !caps : ok(w) && t !== sh) out.push(mv(s, t)); }
        if (v === KING && !caps && s === (c ? 60 : 4)) {
          const r = S[CAST] >> (c * 2), q = x => S[x] === 0 && x !== hole;
          if (r & 1 && S[s + 3] === ROOK * g && s + 3 !== z && q(s + 1) && q(s + 2) && !attacked(S, s, c ^ 1) && !attacked(S, s + 1, c ^ 1)) out.push(mv(s, s + 2, 2));
          if (r & 2 && S[s - 4] === ROOK * g && s - 4 !== z && q(s - 1) && q(s - 2) && q(s - 3) && !attacked(S, s, c ^ 1) && !attacked(S, s - 1, c ^ 1)) out.push(mv(s, s - 2, 2));
        }
      } else {
        const Rs = v === BISHOP ? RB[s] : v === ROOK ? RR[s] : RQ[s];
        for (let i = 0; i < Rs.length; i++) { const r = Rs[i]; for (let j = 0; j < r.length; j++) { const t = r[j]; if (t === hole) break; const w = S[t]; if (w === 0) { if (!caps) out.push(mv(s, t)); continue; } if (ok(w) && t !== sh) out.push(mv(s, t)); break; } }
      }
    }
    return out;
  }
  // case che il pezzo in s raggiunge con una mossa normale; quiet = solo case vuote
  function reach(S, s, quiet) {
    const o = [], v = Math.abs(S[s]), g = S[s] < 0 ? -1 : 1, hole = S[HOLE];
    if (v === KNIGHT) { for (const t of NM[s]) if (t !== hole && (S[t] === 0 || !quiet && S[t] * g < 0)) o.push(t); return o; }
    for (const r of v === BISHOP ? RB[s] : v === ROOK ? RR[s] : RQ[s]) for (const t of r) { if (t === hole) break; if (S[t]) { if (!quiet && S[t] * g < 0) o.push(t); break; } o.push(t); }
    return o;
  }

  // ---------------------------------------------------------------- abilità (pseudolegali); ai = solo le più sensate, per i bot
  const allowed = (S, k, c = S[TURN]) => (S[LOAD + c] & bit(k)) !== 0 && S[EN + c] >= COST[k];
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  function genAb(S, out, ai) {
    const c = S[TURN], e = c ^ 1, g = c ? -1 : 1, z = S[FZ + c], hole = S[HOLE], sh = S[SH + e];
    if (!S[LOAD + c] || S[EN + c] < 2) return out;
    const land = t => { const w = S[t]; return w === 0 || w * g < 0 && w !== -KING * g && t !== sh; };
    const mine = [], opp = [];   // pezzi interi (niente re, niente metà di una sovrapposizione), quelli su cui si può agire
    for (let s = 0; s < 64; s++) { const v = S[s] * g; if (!v || v === KING || v === -KING || isHalf(S, s)) continue; if (v > 0) { if (s !== z) mine.push(s); } else opp.push(s); }
    if (allowed(S, TUNNEL)) for (const s of mine) {
      const v = S[s] * g; if (v < BISHOP) continue;
      for (const r of v === BISHOP ? RB[s] : v === ROOK ? RR[s] : RQ[s]) { let n = 0; for (const t of r) { if (t === hole) break; if (n && land(t)) out.push(mv(s, t, TUNNEL)); if (S[t] && ++n > 1) break; } }
    }
    if (allowed(S, CYL)) for (const s of mine) {
      const v = S[s] * g; if (v === PAWN) continue; const near = new Set(reach(S, s));
      if (v === KNIGHT) { for (const t of CN[s]) if (t !== hole && land(t) && !near.has(t)) out.push(mv(s, t, CYL)); continue; }
      const seen = new Set();
      for (const { o, w } of v === BISHOP ? CB[s] : v === ROOK ? CR[s] : CQ[s]) for (let i = 0; i < o.length; i++) { const t = o[i]; if (t === hole) break; if (i >= w && land(t) && !near.has(t) && !seen.has(t)) { seen.add(t); out.push(mv(s, t, CYL)); } if (S[t]) break; }
    }
    if (allowed(S, ENTANGLE) && S[ENT + 2 * c] < 0) for (const a of mine) for (const b of opp) if (S[a] === -S[b] && !isEnt(S, a) && !isEnt(S, b) && !(ai && S[a] * g < ROOK)) out.push(mv(a, b, ENTANGLE));
    if (allowed(S, SUPER) && S[SUP + 2 * c] < 0) for (const s of mine) {
      const v = S[s] * g; if (v === PAWN || isEnt(S, s)) continue;
      let q = reach(S, s, true).sort((a, b) => a - b);
      if (ai && q.length > 4) q = q.map(t => [t, NM[t].length + ((t * 37 + s) % 5) / 9 - (attacked(S, t, e) ? 4 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]).sort((a, b) => a - b);
      for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) out.push(mv(s, q[i], SUPER, q[j]));
    }
    if (allowed(S, PAULI)) for (const s of mine) if (!ai || S[s] * g > PAWN && attacked(S, s, e)) out.push(mv(s, s, PAULI));
    if (allowed(S, DILATE)) for (const s of opp) if (!ai || S[s] * g < -PAWN) out.push(mv(s, s, DILATE));
    if (allowed(S, BLACK) && hole < 0) {
      let L = []; for (let s = 0; s < 64; s++) if (!S[s]) L.push(s);
      if (ai) { const near = new Set([...KM[S[KS + c]], ...KM[S[KS + e]]]); L = L.filter(s => near.has(s) || (s >> 3) * g + (c ? 7 : 0) > 3 && (s * 29 % 7) === 0); }
      for (const s of L) out.push(mv(s, s, BLACK));
    }
    if (allowed(S, PERM)) for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) {
      const a = mine[i], b = mine[j]; if (S[a] === S[b]) continue;
      if (S[a] * g === PAWN && (b < 8 || b > 55) || S[b] * g === PAWN && (a < 8 || a > 55)) continue;
      if (ai && (S[a] * g === PAWN || S[b] * g === PAWN) && !attacked(S, a, e) && !attacked(S, b, e)) continue;
      out.push(mv(a, b, PERM));
    }
    if (allowed(S, DUAL)) for (const s of mine) { const v = S[s] * g; if (v === KNIGHT || v === BISHOP) out.push(mv(s, s, DUAL)); }
    if (allowed(S, INDUCT) && steps(S, c).length > (ai ? 2 : 0)) out.push(mv(0, 0, INDUCT));
    return out;
  }
  // induzione: i pedoni che avanzano (da davanti a dietro, così una fila si muove insieme); non promuovono
  function steps(S, c) {
    const g = c ? -1 : 1, o = [], moved = new Set();
    for (let r = c ? 1 : 6; c ? r < 8 : r >= 0; r -= g) for (let f = 0; f < 8; f++) {
      const s = r * 8 + f, t = s + 8 * g; if (S[s] !== PAWN * g || s === S[FZ + c]) continue;
      if (t >> 3 === (c ? 0 : 7) || t === S[HOLE]) continue; if (S[t] && !moved.has(t)) continue; moved.add(s); o.push(s);
    }
    return o;
  }

  // ---------------------------------------------------------------- esecuzione
  // una mossa può misurare una sovrapposizione: gli esiti sono [monete, probabilità]; bit 0 = chi muove c'era, bit 1 = la vittima c'era
  const SURE = [[0, 1]], FH = [[1, .5], [0, .5]], TH = [[2, .5], [0, .5]], BH = [[0, .5], [1, .25], [3, .25]];
  function outcomes(S, m) {
    const k = m >> 12 & 15, c = S[TURN]; if (S[SUP] < 0 && S[SUP + 2] < 0 || k >= ENTANGLE && k !== CYL) return SURE;
    const f = m & 63, t = m >> 6 & 63, a = f === S[SUP + 2 * c] || f === S[SUP + 2 * c + 1], b = S[t] !== 0 && (t === S[SUP + 2 * (c ^ 1)] || t === S[SUP + 2 * (c ^ 1) + 1]);
    return a ? b ? BH : FH : b ? TH : SURE;
  }
  function kill(T, a) {   // cattura: se il pezzo è entangled sparisce anche il compagno
    T[a] = 0; T[CAST] &= CM[a];
    for (let i = ENT; i < ENT + 4; i += 2) if (T[i] === a || T[i + 1] === a) { const b = T[i] === a ? T[i + 1] : T[i]; T[i] = T[i + 1] = -1; T[b] = 0; T[CAST] &= CM[b]; }
  }
  function shift(T, a, b) {
    T[b] = T[a]; T[a] = 0; T[CAST] &= CM[a] & CM[b];
    for (let i = ENT; i < ENT + 4; i++) if (T[i] === a) T[i] = b;
    if (T[b] === KING) T[KS] = b; else if (T[b] === -KING) T[KS + 1] = b;
  }
  function make(S, m, o = 0, T = new Int16Array(SZ)) {
    T.set(S);
    const c = S[TURN], e = c ^ 1, g = c ? -1 : 1, f = m & 63, t = m >> 6 & 63, k = m >> 12 & 15, x = m >> 16 & 63, sc = SUP + 2 * c, se = SUP + 2 * e;
    T[EP] = -1; T[HALF]++; let hole = false;
    if (k >= 5) T[EN + c] -= COST[k];
    if (k < 5 || k === TUNNEL || k === CYL) {
      let there = true;
      if (f === S[sc] || f === S[sc + 1]) { const h = f === S[sc] ? S[sc + 1] : S[sc]; T[sc] = T[sc + 1] = -1; if (o & 1) T[h] = 0; else { T[f] = 0; there = false; } }
      if (there) {
        if (k === 3) { kill(T, t - 8 * g); T[HALF] = 0; }
        else if (S[t]) {
          T[HALF] = 0;
          if (t === S[se] || t === S[se + 1]) { const h = t === S[se] ? S[se + 1] : S[se]; T[se] = T[se + 1] = -1; T[t] = 0; if (o & 2) T[h] = 0; }
          else kill(T, t);
        }
        if (S[f] === PAWN * g) T[HALF] = 0;
        if (T[f]) shift(T, f, t);   // chi cattura il proprio compagno entangled sparisce con lui
        if (k === 1 && T[t]) T[t] = x * g;
        if (k === 2) t > f ? shift(T, t + 1, t - 1) : shift(T, t - 2, t + 1);
        if (k === 4) { const l = t & 7; if (l > 0 && S[t - 1] === -PAWN * g || l < 7 && S[t + 1] === -PAWN * g) T[EP] = t - 8 * g; }
      }
    } else if (k === ENTANGLE) { T[ENT + 2 * c] = f; T[ENT + 2 * c + 1] = t; }
    else if (k === SUPER) { T[t] = T[x] = S[f]; T[f] = 0; T[CAST] &= CM[f]; T[sc] = t; T[sc + 1] = x; }
    else if (k === PAULI) T[SH + c] = f;
    else if (k === DILATE) T[FZ + e] = t;
    else if (k === BLACK) hole = true;
    else if (k === PERM) { const p = T[f]; T[f] = T[t]; T[t] = p; T[CAST] &= CM[f] & CM[t]; for (let i = ENT; i < ENT + 4; i++) if (T[i] === f) T[i] = t; else if (T[i] === t) T[i] = f; T[HALF] = 0; }
    else if (k === DUAL) T[f] = (S[f] * g === KNIGHT ? BISHOP : KNIGHT) * g;
    else if (k === INDUCT) { for (const s of steps(S, c)) shift(T, s, s + 8 * g); T[HALF] = 0; }
    T[FZ + c] = -1; T[SH + e] = -1;   // dilatazione ed esclusione durano un turno dell'avversario
    if (T[HN] > 0 && --T[HN] === 0) T[HOLE] = -1;
    if (hole) { T[HOLE] = f; T[HN] = 4; }
    T[TURN] = e; if (T[EN + e] < EMAX) T[EN + e]++;
    return T;
  }
  const TMP = new Int16Array(SZ);
  function isLegal(S, m) { const c = S[TURN]; for (const [o] of outcomes(S, m)) { make(S, m, o, TMP); if (attacked(TMP, TMP[KS + c], c ^ 1)) return false; } return true; }
  const legal = (S, ab = true) => { const L = gen(S, []); if (ab) genAb(S, L); return L.filter(m => isLegal(S, m)); };
  const key = S => { let s = ""; for (let i = 0; i < KS; i++) if (i !== HALF && i !== EN && i !== EN + 1) s += String.fromCharCode(S[i] + 70); return s; };
  function poor(S) { let n = 0; for (let i = 0; i < 64; i++) { const v = Math.abs(S[i]); if (v === PAWN || v >= ROOK && v < KING) return false; if (v && v < KING) n++; } return n < 2; }
  // fine partita: null, o { w: 0|1|-1 (patta), why }
  function status(S, keys) {
    const L = legal(S);
    if (!L.length) return doomed(S) ? { w: S[TURN] ^ 1, why: "scacco matto" } : { w: -1, why: "stallo" };
    if (poor(S)) return { w: -1, why: "materiale insufficiente" };
    if (S[HALF] >= 100) return { w: -1, why: "cinquanta mosse senza catture" };
    if (keys) { const k = keys[keys.length - 1]; let n = 0; for (const x of keys) if (x === k) n++; if (n >= 3) return { w: -1, why: "posizione ripetuta tre volte" }; }
    return null;
  }

  // ---------------------------------------------------------------- valutazione (centesimi di pedone, dal lato di chi muove)
  const flip = a => { const o = new Int16Array(64); for (let i = 0; i < 64; i++) o[i] = a[(7 - (i >> 3)) * 8 + (i & 7)]; return o; };
  const PST = [null,
    flip([0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0]),
    flip([-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50]),
    flip([-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20]),
    flip([0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0]),
    flip([-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20]),
    flip([-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20])];
  const KEG = flip([-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]);
  const PASS = [0, 5, 10, 20, 38, 65, 110, 0], PH = [0, 0, 1, 1, 2, 4, 0], pf = [new Int8Array(10), new Int8Array(10)], front = [new Int8Array(10), new Int8Array(10)];
  function evaluate(S) {
    let mg = 0, eg = 0, ph = 0, bw = 0, bb = 0; const wf = pf[0].fill(0), bf = pf[1].fill(0), wb = front[0].fill(9), bk = front[1].fill(-1);
    for (let s = 8; s < 56; s++) { const v = S[s]; if (v === PAWN) { const f = (s & 7) + 1; wf[f]++; if (s >> 3 < wb[f]) wb[f] = s >> 3; } else if (v === -PAWN) { const f = (s & 7) + 1; bf[f]++; if (s >> 3 > bk[f]) bk[f] = s >> 3; } }
    for (let s = 0; s < 64; s++) {
      const v = S[s]; if (!v) continue; const w = v > 0, p = w ? v : -v, q = w ? s : s ^ 56, g = w ? 1 : -1, f = (s & 7) + 1, r = q >> 3;
      if (p === KING) {
        let sh = 0; const own = w ? wf : bf; for (let d = -1; d < 2; d++) if (f + d > 0 && f + d < 9 && !own[f + d]) sh -= 14;
        mg += g * (PST[6][q] + (f < 4 || f > 6 ? sh : sh - 12)); eg += g * KEG[q]; continue;
      }
      let a = VAL[p] + PST[p][q], b = a; ph += PH[p];
      if (p === PAWN) {
        const own = w ? wf : bf; if (own[f] > 1) { a -= 8; b -= 14; } if (!own[f - 1] && !own[f + 1]) { a -= 12; b -= 10; }
        const rk = s >> 3, free = w ? bk[f] <= rk && bk[f - 1] <= rk && bk[f + 1] <= rk : wb[f] >= rk && wb[f - 1] >= rk && wb[f + 1] >= rk;
        if (free) { a += PASS[r] >> 1; b += PASS[r]; }
      } else if (p === BISHOP || p === ROOK || p === QUEEN) {
        let n = 0; const Rs = p === BISHOP ? RB[s] : p === ROOK ? RR[s] : RQ[s];
        for (let i = 0; i < Rs.length; i++) { const L = Rs[i]; for (let j = 0; j < L.length; j++) { n++; if (S[L[j]]) break; } }
        n = p === BISHOP ? (n - 6) * 4 : p === ROOK ? (n - 6) * 3 : n - 12; a += n; b += n;
        if (p === BISHOP) w ? bw++ : bb++;
        if (p === ROOK && !(w ? wf : bf)[f]) { a += (w ? bf : wf)[f] ? 10 : 20; b += 8; }
      }
      if (S[SUP] >= 0 || S[SUP + 2] >= 0) if (isHalf(S, s)) { a >>= 1; b >>= 1; }
      mg += g * a; eg += g * b;
    }
    if (bw > 1) { mg += 28; eg += 40; } if (bb > 1) { mg -= 28; eg -= 40; }
    if (ph > 24) ph = 24;
    let v = (mg * ph + eg * (24 - ph)) / 24 | 0;
    if (S[LOAD] || S[LOAD + 1]) v += 7 * (S[EN] - S[EN + 1]);   // l'energia vale: si tiene per il momento giusto
    return (S[TURN] ? -v : v) + 8;
  }

  // ---------------------------------------------------------------- ricerca: alfa-beta con tabella delle posizioni
  let seed = 20260607; const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
  const Z = Int32Array.from({ length: 13 * 64 + 256 }, rnd), Z2 = Int32Array.from({ length: 13 * 64 + 256 }, rnd);
  let H2 = 0;
  function hash(S) {
    let a = 0, b = 0; for (let s = 0; s < 64; s++) { const v = S[s]; if (v) { const i = (v + 6) * 64 + s; a ^= Z[i]; b ^= Z2[i]; } }
    const i = 832 + S[TURN] + S[CAST] * 2; a ^= Z[i]; b ^= Z2[i]; if (S[EP] >= 0) { a ^= Z[900 + S[EP]]; b ^= Z2[900 + S[EP]]; }
    if (S[LOAD] || S[LOAD + 1]) for (let j = EN; j < KS; j++) if (j !== HOLE + 9) { a = Math.imul(a ^ S[j] + 2 + j * 131, 16777619); b = Math.imul(b ^ S[j] + 5 + j * 257, 709607); }
    H2 = b; return a;
  }
  const TB = 18, TN = 1 << TB, tk = new Int32Array(TN), tm = new Int32Array(TN), ts = new Int16Array(TN), td = new Int8Array(TN), tf = new Int8Array(TN);
  const MATE = 30000, INF = 32000, MAXP = 64, BUF = Array.from({ length: MAXP + 2 }, () => new Int16Array(SZ)), kil = new Int32Array(MAXP * 2 + 4), hst = new Int32Array(2 * 4096);
  let nodes = 0, stop = 0, dead = false, maxNodes = 0, abPly = 2, path = [];
  const quiet = (S, m) => { const k = m >> 12 & 15; return k !== 1 && k !== 3 && S[m >> 6 & 63] === 0 || k > 5 && k !== CYL; };
  function order(S, L, tt, ply) {
    const n = L.length, sc = new Int32Array(n), c = S[TURN];
    for (let i = 0; i < n; i++) {
      const m = L[i], k = m >> 12 & 15, f = m & 63, t = m >> 6 & 63, v = k < 6 || k === CYL ? Math.abs(S[t]) : 0;
      sc[i] = m === tt ? 1e9 : v ? 1e7 + v * 1000 - Math.abs(S[f]) * 10 : k === 1 ? 1e7 + m : m === kil[ply * 2] ? 9e6 : m === kil[ply * 2 + 1] ? 8e6 : k > 4 ? -1 : hst[c * 4096 + (m & 4095)];
    }
    for (let i = 1; i < n; i++) { const a = L[i], b = sc[i]; let j = i - 1; while (j >= 0 && sc[j] < b) { L[j + 1] = L[j]; sc[j + 1] = sc[j]; j--; } L[j + 1] = a; sc[j + 1] = b; }
    return L;
  }
  function tick() { nodes++; if ((nodes & 1023) === 0 && (stop && Date.now() > stop || maxNodes && nodes > maxNodes)) dead = true; }
  function qs(S, a, b, ply) {
    tick(); if (dead) return 0;
    const st = evaluate(S); if (st >= b || ply >= MAXP) return st; if (st > a) a = st; let best = st;
    const L = order(S, gen(S, [], true), 0, MAXP), T = BUF[ply + 1], c = S[TURN];
    for (let i = 0; i < L.length; i++) {
      const m = L[i], t = m >> 6 & 63; if ((m >> 12 & 15) !== 1 && st + VAL[Math.abs(S[t])] + 180 < a && (m >> 12 & 15) !== 3) continue;
      const O = outcomes(S, m); let v = 0, bad = false;
      if (O === SURE) { make(S, m, 0, T); if (attacked(T, T[KS + c], c ^ 1)) continue; v = -qs(T, -b, -a, ply + 1); }
      else { for (const [o, p] of O) { make(S, m, o, T); if (attacked(T, T[KS + c], c ^ 1)) { bad = true; break; } v -= p * qs(T, -INF, INF, ply + 1); } if (bad) continue; v |= 0; }
      if (dead) return 0; if (v > best) { best = v; if (v > a) a = v; if (v >= b) break; }
    }
    return best;
  }
  function search(S, d, a, b, ply, nul) {
    tick(); if (dead) return 0;
    const c = S[TURN], chk = attacked(S, S[KS + c], c ^ 1); if (chk) d++;
    if (d <= 0) return qs(S, a, b, ply); if (ply >= MAXP - 2) return evaluate(S);
    if (S[HALF] >= 100) return 0;
    const h = hash(S), h2 = H2, ix = h >>> (32 - TB); for (let i = path.length - 2; i >= 0; i -= 2) if (path[i] === h) return 0;
    let tt = 0; const a0 = a;
    if (tk[ix] === h2 && tf[ix]) { tt = tm[ix]; if (td[ix] >= d) { let v = ts[ix]; if (v > MATE - 200) v -= ply; else if (v < -MATE + 200) v += ply; if (tf[ix] === 1 || tf[ix] === 2 && v >= b || tf[ix] === 3 && v <= a) return v; } }
    const T = BUF[ply + 1];
    if (nul && !chk && d >= 3 && b < MATE - 200 && evaluate(S) >= b) {
      let big = false; for (let s = 0; s < 64; s++) { const v = c ? -S[s] : S[s]; if (v > PAWN && v < KING) { big = true; break; } }
      if (big) { T.set(S); T[TURN] = c ^ 1; T[EP] = -1; T[FZ + c] = -1; T[SH + (c ^ 1)] = -1; path.push(h); const v = -search(T, d - 3, -b, -b + 1, ply + 1, false); path.pop(); if (dead) return 0; if (v >= b && v < MATE - 200) return b; }
    }
    let L = gen(S, []), abil = ply < abPly && d > 1; if (abil) genAb(S, L, true); order(S, L, tt, ply);
    let best = -INF, bm = 0, n = 0; path.push(h);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < L.length; i++) {
        const m = L[i], O = outcomes(S, m); let v = 0;
        if (O === SURE) {
          make(S, m, 0, T); if (attacked(T, T[KS + c], c ^ 1)) continue; n++;
          const q = quiet(S, m);
          if (n === 1) v = -search(T, d - 1, -b, -a, ply + 1, true);
          else {
            const r = q && d >= 3 && n > 4 && !chk ? (n > 14 ? 2 : 1) : 0;
            v = -search(T, d - 1 - r, -a - 1, -a, ply + 1, true);
            if (v > a && r && !dead) v = -search(T, d - 1, -a - 1, -a, ply + 1, true);
            if (v > a && v < b && !dead) v = -search(T, d - 1, -b, -a, ply + 1, true);
          }
        } else { let bad = false; for (const [o, p] of O) { make(S, m, o, T); if (attacked(T, T[KS + c], c ^ 1)) { bad = true; break; } v -= p * search(T, Math.min(d - 1, 2), -INF, INF, ply + 1, false); } if (bad) continue; v |= 0; n++; }
        if (dead) { path.pop(); return 0; }
        if (v > best) { best = v; bm = m; if (v > a) { a = v; if (v >= b) { if (quiet(S, m)) { if (kil[ply * 2] !== m) { kil[ply * 2 + 1] = kil[ply * 2]; kil[ply * 2] = m; } hst[c * 4096 + (m & 4095)] += d * d; } break; } } }
      }
      if (n || abil || !S[LOAD + c]) break;
      L = genAb(S, []); abil = true;   // sembrava matto: forse un'abilità salva il re
    }
    path.pop();
    if (!n) return doomed(S) ? -MATE + ply : 0;
    let v = best; if (v > MATE - 200) v += ply; else if (v < -MATE + 200) v -= ply;
    tk[ix] = h2; tm[ix] = bm; ts[ix] = v; td[ix] = d; tf[ix] = best >= b ? 2 : best > a0 ? 1 : 3;
    return best;
  }
  /* sceglie la mossa. P: { d profondità massima, ms tempo, nodes, noise errore di valutazione in centesimi, slip probabilità di una mossa a caso } */
  function think(S, P, past = []) {
    const c = S[TURN], all = legal(S); if (!all.length) return null;
    if (P.slip && Math.random() < P.slip) { const n = all.filter(m => (m >> 12 & 15) < 5 || Math.random() < .3); return { m: (n.length ? n : all)[Math.random() * (n.length || all.length) | 0], v: 0, d: 0 }; }
    nodes = 0; dead = false; stop = P.ms ? Date.now() + P.ms : 0; maxNodes = P.nodes || 0; abPly = P.ab == null ? 2 : P.ab; hst.fill(0); kil.fill(0); tf.fill(0);
    const ai = genAb(S, [], true).filter(m => isLegal(S, m)), base = all.filter(m => (m >> 12 & 15) < 5); let L = base.concat(ai); if (!L.length) L = all;
    path = past.map(x => hash(x)); const h0 = hash(S); if (path[path.length - 1] === h0) path.pop(); path.push(h0);
    order(S, L, 0, 0); const T = new Int16Array(SZ); let best = { m: L[0], v: 0, d: 0 };
    const val = (m, d, a, b) => { const O = outcomes(S, m); if (O === SURE) { make(S, m, 0, T); return -search(T, d - 1, -b, -a, 1, true); } let v = 0; for (const [o, p] of O) { make(S, m, o, T); v -= p * search(T, Math.min(d - 1, 3), -INF, INF, 1, false); } return v | 0; };
    if (P.noise) {   // livelli bassi: tutte le mosse valutate, con un errore come quello di chi guarda in fretta
      const gs = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random()); let bv = -1e9;
      for (const m of L) { const v = val(m, P.d, -INF, INF), w = v > MATE - 200 ? v : v + gs() * P.noise; if (w > bv) { bv = w; best = { m, v, d: P.d }; } }
      return { ...best, nodes };
    }
    for (let d = 1; d <= (P.d || 40); d++) {
      let a = -INF, bm = 0;
      for (let i = 0; i < L.length; i++) {
        let v; if (!i) v = val(L[i], d, -INF, INF); else { v = val(L[i], d, a, a + 1); if (v > a && !dead) v = val(L[i], d, -INF, INF); }
        if (dead) break; if (v > a) { a = v; bm = L[i]; const x = L[i]; L.splice(i, 1); L.unshift(x); best = { m: bm, v, d }; }
      }
      if (dead || Math.abs(a) > MATE - 100) break;
      if (stop && Date.now() > stop - P.ms * .45) break;   // non basterebbe il tempo per un altro giro
    }
    return { ...best, nodes };
  }
  return { TURN, CAST, EP, HALF, EN, SH, FZ, HOLE, HN, ENT, SUP, KS, LOAD, SZ, COST, EMAX, start, fromFen, gen, genAb, legal, isLegal, make, outcomes, steps, attacked, inCheck, doomed, status, key, evaluate, think, isHalf, isEnt, mv, bit, VAL };
}
(() => {
  if (window.MX_CHESS_OPEN) return;
  const E = MUUCHESS_ENGINE();
  // ------------------------------------------------------------------ stile
  const css = document.createElement("style");
  css.textContent = `
.mxch{--c-bg:#f6f1e8;--c-pan:#fffcf6;--c-ink:#1d1726;--c-2:#4a4357;--c-mut:#7a7385;--c-line:rgba(29,23,38,.14);--c-acc:#c75a1e;--c-btn:#db6a2c;--c-vio:#7a4fd0;--c-vs:#f3eefd;--sqL:#f5ecdc;--sqD:#ab96d8;--c-grid:rgba(29,23,38,.05);
  background-color:var(--c-bg)!important;background-image:linear-gradient(var(--c-grid) 1px,transparent 1px),linear-gradient(90deg,var(--c-grid) 1px,transparent 1px);background-size:24px 24px;
  color:var(--c-ink);cursor:default!important;touch-action:manipulation!important;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font:400 14px/1.4 "Geist",system-ui,sans-serif}
:root[data-theme="dark"] .mxch{--c-bg:#100c1b;--c-pan:#1a1529;--c-ink:#efeaf8;--c-2:#c9c0dc;--c-mut:#9a90b2;--c-line:rgba(239,234,248,.14);--c-acc:#f2914f;--c-btn:#f2914f;--c-vio:#a184ec;--c-vs:rgba(161,132,236,.14);--sqL:#dcd1ec;--sqD:#7a66b0;--c-grid:rgba(239,234,248,.03)}
.mxch *{box-sizing:border-box}
.mxch button{font:inherit;color:inherit;cursor:pointer}
.mxch button:focus-visible,.mxch input:focus-visible{outline:2px solid var(--c-vio);outline-offset:2px}
.mxch canvas{position:static!important;inset:auto!important}
.mxch .chud{position:absolute;left:0;right:0;top:0;height:calc(54px + env(safe-area-inset-top));padding:env(safe-area-inset-top) calc(12px + env(safe-area-inset-right)) 0 calc(12px + env(safe-area-inset-left));display:flex;align-items:center;gap:8px;z-index:3}
.mxch .chud .mxhome,.mxch .chud .mxsnd{background:var(--c-pan)!important;border:1px solid var(--c-line)!important;color:var(--c-ink)!important}
.mxch .chud h1{font:400 23px "Latin Modern","CMU Serif",Georgia,serif;margin:0 auto 0 4px;white-space:nowrap}.mxch .chud h1 i{color:var(--c-acc)}
.mxch .pill{border:1px solid var(--c-line);background:var(--c-pan);border-radius:999px;padding:8px 14px;font-weight:500;font-size:13px;white-space:nowrap}
.mxch .pill:hover{border-color:var(--c-vio)}.mxch .pill:active{transform:scale(.98)}.mxch .pill:disabled{opacity:.4;cursor:default}
.mxch .chmain{position:absolute;inset:calc(54px + env(safe-area-inset-top)) 0 0 0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 8px calc(8px + env(safe-area-inset-bottom))}
.mxch .chcol{width:var(--bd);display:flex;flex-direction:column;gap:6px;flex:none}
.mxch .chside{width:min(var(--sw,var(--bd)),100%);display:flex;flex-direction:column;gap:8px;min-height:0;flex:none}
.mxch.wide .chmain{flex-direction:row;justify-content:center;align-items:flex-start;gap:20px;padding:4px 20px 12px}
.mxch.wide .chside{--sw:clamp(270px,27vw,360px);height:var(--colh)}
.mxch.wide.low .chud{height:calc(44px + env(safe-area-inset-top))}.mxch.wide.low .chud .mxhome,.mxch.wide.low .chud .mxsnd{width:36px;height:36px}.mxch.wide.low .chud .pill{padding:6px 12px}.mxch.wide.low .chmain{inset:calc(44px + env(safe-area-inset-top)) 0 0 0;padding:2px calc(16px + env(safe-area-inset-right)) 8px calc(16px + env(safe-area-inset-left));gap:16px}
.mxch.wide.low .chside{--sw:none;flex:1;max-width:430px;width:auto;min-width:0;gap:5px}.mxch.wide.low .abs{grid-template-columns:repeat(4,1fr)}.mxch.wide.low .abb{padding:5px 3px;font-size:11.5px}.mxch.wide.low .abb svg{width:22px;height:22px}.mxch.wide.low .pl{height:38px}.mxch.wide.low .pl .av{width:36px;height:36px}.mxch.wide.low .msg{min-height:20px;font-size:15px}.mxch.wide.low .mvs{min-height:30px;padding:4px 8px}.mxch.wide.low .act .pill{padding:5px 12px}
/* giocatori */
.mxch .pl{display:flex;align-items:center;gap:8px;height:44px}
.mxch .pl .av{width:40px;height:40px;border-radius:12px;background:var(--c-vs);border:1px solid var(--c-line);flex:none;overflow:hidden;display:grid;place-items:center}
.mxch .pl .av canvas,.mxch .pl .av svg{width:38px!important;height:38px!important;display:block}
.mxch .pl .nm{min-width:0;flex:1;line-height:1.2}.mxch .pl .nm b{font-weight:500;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mxch .pl .nm b small{font:400 11px "Geist Mono",monospace;color:var(--c-mut);margin-left:4px}
.mxch .pl .cap{display:flex;align-items:center;height:16px;font:400 11px "Geist Mono",monospace;color:var(--c-mut)}.mxch .pl .cap svg{width:15px;height:15px;margin-right:-5px}.mxch .pl .cap span{margin-left:9px}
.mxch .en{flex:none;text-align:right}.mxch .en .lv{display:flex;gap:2px;align-items:flex-end;height:20px}.mxch .en .lv i{width:6px;border-radius:2px;background:var(--c-line);height:calc(5px + var(--n)*1.7px)}.mxch .en .lv i.on{background:var(--c-btn)}
.mxch .en small{font:400 10.5px "Geist Mono",monospace;color:var(--c-mut);display:block;margin-top:2px;white-space:nowrap}
.mxch .ck{flex:none;min-width:66px;text-align:center;font:500 18px "Geist Mono",monospace;font-variant-numeric:tabular-nums;padding:6px 9px;border-radius:10px;border:1px solid var(--c-line);background:var(--c-pan);color:var(--c-mut)}
.mxch .ck.on{color:var(--c-ink);border-color:var(--c-vio)}.mxch .ck.low{color:#fff;background:#b3303f;border-color:#b3303f}.mxch .ck:empty{display:none}
.mxch .pl.turn .av{border-color:var(--c-btn);box-shadow:0 0 0 2px var(--c-btn)}
.mxch .say{position:absolute;z-index:4;max-width:min(300px,calc(100vw - 80px));padding:9px 14px;border-radius:14px;background:var(--c-pan);border:1px solid var(--c-line);font:italic 14px/1.3 "Latin Modern",Georgia,serif;box-shadow:0 8px 24px -10px rgba(20,10,40,.45);opacity:0;transform:translateY(-4px);transition:.2s;pointer-events:none}.mxch .say.on{opacity:1;transform:none}
/* scacchiera */
.mxch .bd{position:relative;width:var(--bd);height:var(--bd);border-radius:10px;overflow:hidden;touch-action:none;background:conic-gradient(var(--sqD) 25%,var(--sqL) 0 50%,var(--sqD) 0 75%,var(--sqL) 0) 0 0/25% 25%;box-shadow:0 0 0 1px var(--c-line),0 14px 34px -22px rgba(20,10,40,.7)}
.mxch .bd .co{position:absolute;font:italic 400 clamp(10px,calc(var(--bd)*.026),15px) "Latin Modern",Georgia,serif;color:rgba(40,25,70,.72);pointer-events:none;line-height:1}
.mxch .m{position:absolute;width:12.5%;height:12.5%;pointer-events:none}
.mxch .m.last{background:rgba(240,150,70,.42)}.mxch .m.sel{background:rgba(240,130,50,.62)}.mxch .m.chk{background:radial-gradient(circle,rgba(220,40,60,.95) 0,rgba(220,40,60,.55) 45%,transparent 72%)}
.mxch .m.dot::after{content:"";position:absolute;inset:35%;border-radius:50%;background:rgba(40,22,80,.42)}
.mxch .m.cap::after{content:"";position:absolute;inset:4%;border-radius:50%;border:calc(var(--bd)*.009) solid rgba(40,22,80,.45)}
.mxch .m.ab{box-shadow:inset 0 0 0 calc(var(--bd)*.006) #db6a2c;background:rgba(240,140,60,.2)}.mxch .m.pick{background:rgba(240,130,50,.7)}.mxch .m.kf{box-shadow:inset 0 0 0 3px #7a4fd0}
.mxch .pc{position:absolute;left:0;top:0;width:12.5%;height:12.5%;transition:transform .2s cubic-bezier(.3,.7,.3,1),opacity .2s;pointer-events:none;will-change:transform}
.mxch .pc svg{width:100%;height:100%;display:block;overflow:visible}.mxch .pc.drag{transition:none;z-index:5}.mxch .pc.drag svg{transform:scale(1.25) translateY(-8%);filter:drop-shadow(0 6px 6px rgba(20,10,40,.35))}
.mxch .pc.gone{opacity:0}.mxch .pc.half svg{opacity:.55}.mxch .pc.cold svg{filter:saturate(.25) brightness(1.08)}
.mxch .bdg{position:absolute;right:3%;top:3%;min-width:38%;height:34%;padding:0 5%;border-radius:99px;display:grid;place-items:center;font:500 calc(var(--bd)*.026) "Geist Mono",monospace;background:#1d1726;color:#fff;border:1px solid rgba(255,255,255,.5);line-height:1}
.mxch .bdg.sh{background:#7a4fd0}.mxch .bdg.fz{background:#1f5f8f}.mxch .bdg.hf{background:#a84b17}
.mxch .hole{position:absolute;width:12.5%;height:12.5%;pointer-events:none}.mxch .hole svg{width:100%;height:100%}.mxch .hole svg .rg{transform-origin:50px 50px;animation:chSpin 5s linear infinite}@keyframes chSpin{to{transform:rotate(360deg)}}
.mxch svg.ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.mxch svg.ov .w{fill:none;stroke:#db6a2c;stroke-width:.07;stroke-linecap:round;stroke-dasharray:.16 .12;animation:chDash 1.2s linear infinite}.mxch svg.ov .w.s{stroke:#7a4fd0}@keyframes chDash{to{stroke-dashoffset:-.56}}
.mxch .fx{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:6;font:400 calc(var(--bd)*.075) "Latin Modern",Georgia,serif;color:#fff;text-align:center}
.mxch .fx span{padding:.25em .7em;border-radius:.5em;background:rgba(29,23,38,.86);animation:chFx 1.3s ease both}.mxch .fx small{display:block;font:500 max(11px,.27em) "Geist Mono",monospace;color:#f2b485;margin-top:.3em}@keyframes chFx{0%{opacity:0;transform:scale(.9)}14%,76%{opacity:1;transform:none}100%{opacity:0}}
.mxch .promo{position:absolute;z-index:7;display:flex;background:var(--c-pan);border-radius:12px;border:1px solid var(--c-line);box-shadow:0 12px 30px -8px rgba(20,10,40,.6);left:50%;top:50%;transform:translate(-50%,-50%);padding:4px}.mxch .promo button{border:0;background:none;width:calc(var(--bd)*.15);height:calc(var(--bd)*.15);border-radius:9px;padding:0}.mxch .promo button:hover{background:var(--c-vs)}
/* messaggio, abilità, mosse */
.mxch .msg{display:block;min-height:22px;font:italic 400 16px/1.35 "Latin Modern",Georgia,serif;color:var(--c-2);text-align:center}.mxch .msg b{font-weight:400;color:var(--c-acc)}.mxch.wide .msg{text-align:left;min-height:44px}
.mxch .abs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.mxch .abs:empty{display:none}
.mxch .abb{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 4px 6px;border-radius:14px;border:1px solid var(--c-line);background:var(--c-pan);line-height:1.15;font-size:11.5px;font-weight:500;min-width:0;text-align:center}
.mxch .abb svg{width:26px;height:26px;color:var(--c-vio)}.mxch .abb small{font:400 10.5px "Geist Mono",monospace;color:var(--c-mut)}.mxch .abb .nn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.mxch .abb.ok small{color:var(--c-acc)}.mxch .abb.no{opacity:.5}.mxch .abb.on{border-color:var(--c-btn);background:rgba(219,106,44,.12)}.mxch .abb.ok:hover{border-color:var(--c-vio)}
.mxch.wide .abs{grid-template-columns:1fr 1fr}.mxch.wide .abb{padding:10px 6px 9px;font-size:13px}
.mxch .mvs{font-size:14px;color:var(--c-2);white-space:nowrap;overflow:auto hidden;scrollbar-width:none;height:24px;flex:none}.mxch .mvs::-webkit-scrollbar{display:none}
.mxch .mvs i{font:400 11px "Geist Mono",monospace;color:var(--c-mut);margin:0 4px 0 8px}.mxch .mvs button{border:0;background:none;padding:2px 5px;border-radius:6px}.mxch .mvs button.cur{background:var(--c-vs);color:var(--c-ink)}
.mxch.wide .mvs{flex:1;height:auto;min-height:60px;white-space:normal;overflow:hidden auto;display:grid;grid-template-columns:38px 1fr 1fr;align-content:start;align-items:center;border:1px solid var(--c-line);border-radius:14px;background:var(--c-pan);padding:8px}.mxch.wide .mvs button{text-align:left}
.mxch .act{display:flex;gap:6px;justify-content:center;flex:none;flex-wrap:wrap}.mxch .act .pill{padding:8px 12px}.mxch .act{align-items:stretch}.mxch .act .ico{padding:6px 13px;font-size:17px;line-height:1.2}
.mxch .ask{display:flex;gap:8px;align-items:center;justify-content:center;font-size:14px}.mxch .ask:empty{display:none}
/* schermate */
.mxch .cho{position:absolute;inset:calc(54px + env(safe-area-inset-top)) 0 0 0;z-index:8;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;padding:8px 14px calc(20px + env(safe-area-inset-bottom));display:grid;justify-items:center;align-items:start;align-items:safe center}/* mai pointer-events:none qui: Safari su iPad e iPhone non fa più scorrere il riquadro */
.mxch.wide.low .cho{top:calc(44px + env(safe-area-inset-top))}
.mxch .cho:empty{display:none}.mxch .cho.dim{background:rgba(20,14,32,.45)}
.mxch .chcard{pointer-events:auto;width:min(620px,100%);background:var(--c-pan);border:1px solid var(--c-line);border-radius:24px;padding:24px;box-shadow:0 30px 70px -40px rgba(20,10,40,.7)}
.mxch .chcard.big{width:min(880px,100%)}.mxch .chcard h2{font:400 36px/1.05 "Latin Modern","CMU Serif",Georgia,serif;margin:0 0 6px}.mxch .chcard h2 em{color:var(--c-acc)}
.mxch .chcard h3{font:400 20px "Latin Modern",Georgia,serif;margin:20px 0 8px}.mxch .chcard p{margin:0 0 12px;color:var(--c-2)}
.mxch .chcard .chgo{border:0;border-radius:999px;background:var(--c-btn);color:#fff;padding:12px 26px;font-weight:500;font-size:16px}:root[data-theme="dark"] .mxch .chcard .chgo{color:#1d1222}.mxch .chcard .chgo:active{transform:scale(.98)}.mxch .chcard .chgo:disabled{opacity:.45}
.mxch .chrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mxch .chrow.end{margin-top:12px;padding:10px 0;position:sticky;bottom:calc(-20px - env(safe-area-inset-bottom));background:var(--c-pan);z-index:1}
.mxch .lob{list-style:none;margin:10px 0;padding:0;display:grid;gap:6px}.mxch .lob li{display:flex;align-items:center;gap:10px;border:1px solid var(--c-line);border-radius:14px;padding:8px 12px}.mxch .lob li svg{width:34px;height:34px}.mxch .lob li span{flex:1;min-width:0}.mxch .lob li small{display:block;color:var(--c-mut);font:400 12px "Geist Mono",monospace}.mxch .lob li.empty{color:var(--c-mut);justify-content:center;text-align:center;padding:18px}
.mxch .mxu{font-style:italic;color:var(--c-acc)}.mxch .mxname input{color:var(--c-ink);border-color:var(--c-line);background:none}.mxch .mxname button{border:0;border-radius:999px;background:var(--c-btn);color:#fff}.mxch .mxname{text-align:left;max-width:360px;margin-left:0}
.mxch .chtop{margin:12px 0;padding-left:22px;columns:2;font-size:14px;color:var(--c-2)}.mxch .chtop li.me{color:var(--c-acc)}
.mxch .elo{font:400 40px "Latin Modern",Georgia,serif;color:var(--c-ink);font-variant-numeric:tabular-nums}.mxch .elo small{font:400 14px "Geist Mono",monospace;color:var(--c-mut);margin-left:8px}
.mxch .hw{font:italic 400 1.18em/1 "Latin Modern","CMU Serif",Georgia,serif}
html.mxchess .gamebtn{display:none!important}
@media (max-width:560px){.mxch .chud{gap:6px}.mxch .chud h1{font-size:19px;min-width:0;overflow:hidden}.mxch .chud .pill{padding:7px 11px;font-size:12.5px}.mxch .act .pill{padding:7px 12px}.mxch .chcard{padding:18px 16px;border-radius:20px}.mxch .chcard h2{font-size:30px}.mxch .chtop{columns:1}}
html.mxeco .mxch .rg,html.mxeco .mxch svg.ov .w{animation:none!important}html.noanim .mxch *{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}html.noanim .mxch .fx span{animation:chFx 1.3s steps(1) both!important}
@media (prefers-reduced-motion:reduce){.mxch .rg,.mxch .ov .w{animation:none!important}}`;
  document.head.append(css);

  // ------------------------------------------------------------------ pezzi
  // Sagome classiche, con un dettaglio di fisica o di matematica:
  // pedone = elettrone (bianco, e⁻) o positrone (nero, e⁺); cavallo = mucca; alfiere = la fessura della mitra è un integrale;
  // torre = merli come un potenziale periodico e una buca di potenziale; donna = corona di elettroni e ψ; re = croce e ħ
  // casse e collezione (milk-chest.js): pezzi, scacchiera, sfondo e abilità; le abilità valgono solo contro i bot e quelle partite non contano per l'Elo
  const KX = window.MX_CHEST, kv = s => KX ? KX.val("chess", s) : null, kab = () => { const x = KX && KX.eq("chess", "abil"); return x ? x.id : ""; };
  const COL0 = [{ f: "#fffaf0", d: "#e6d9c4", s: "#2a2236", a: "#d8621f", b: "#7a4fd0" }, { f: "#43306f", d: "#2c1e4f", s: "#150c2a", a: "#ffa467", b: "#cdb6ff" }];
  const PIECE = (p, c, COL = COL0) => {
    const { f, d, s, a, b } = COL[c], W = c ? `<g fill="none" stroke="#e9defc" stroke-opacity=".55" stroke-width="7.5" stroke-linejoin="round">` : "", st = `stroke="${s}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
    const base = `<path d="M25 92h50q4 0 4-4.5T75 83H25q-4 0-4 4.5t4 4.5z" fill="${f}" ${st}/>`, foot = (w0, w1, y) => `<path d="M${50 - w0} ${y}C${50 - w0 + 1} ${y + 14} ${50 - w1 + 3} ${y + 18} ${50 - w1} 83H${50 + w1}C${50 + w1 - 3} ${y + 18} ${50 + w0 - 1} ${y + 14} ${50 + w0} ${y}z" fill="${f}" ${st}/>`;
    const tx = (t, y, z) => `<text x="50" y="${y}" text-anchor="middle" font-family="'Latin Modern','CMU Serif',Georgia,serif" font-style="italic" font-size="${z}" fill="${a}" stroke="${a}" stroke-width=".9">${t}</text>`;
    let o = "";
    if (p === 1) o = foot(9, 21, 55) + base + `<circle cx="50" cy="36" r="16" fill="${f}" ${st}/><path d="M42.5 36h15${c ? "M50 28.5v15" : ""}" stroke="${a}" stroke-width="4.4" stroke-linecap="round"/><ellipse cx="50" cy="56" rx="20" ry="5.5" fill="${d}" ${st}/><circle cx="68" cy="54" r="3.6" fill="${b}" stroke="${s}" stroke-width="1.6"/>`;
    if (p === 2) o = `<path d="M28 83C29 68 42 63 45 52C38 57 32 60 26 60C17 60 14 51 19 45C25 38 28 31 34 25C41 18 50 17 57 20C73 27 77 52 73 83z" fill="${f}" ${st}/><path d="M61 36c7 1 9 9 6 14s-10 4-11-3 1-11 5-11z" fill="${b}"/><path d="M52 66c6-3 13 0 12 7s-12 7-15 3 0-9 3-10z" fill="${a}"/>
      <path d="M17.500 47C22 42 31 47 31 53S22 61 18 57s-4-7-.5-10z" fill="#f0b3bd" stroke="${s}" stroke-width="2.6"/><circle cx="20.500" cy="51" r="1.7" fill="#5b2a3a"/><circle cx="25.500" cy="54.500" r="1.7" fill="#5b2a3a"/>
      <path d="M36 25C30 20 30 12 34 8c1 5 5 9 9 12zM50 18c-1-6 2-11 7-13 0 6 2 9 1 15z" fill="#e9dcc0" stroke="${s}" stroke-width="2.6" stroke-linejoin="round"/><path d="M57 22c7-5 14-4 17-1-3 6-10 8-15 6z" fill="${f}" stroke="${s}" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="38" cy="35" rx="2.900" ry="3.700" fill="${c ? "#fff" : s}"/>` + base;
    if (p === 3) o = foot(11, 22, 62) + base + `<path d="M50 19C67 32 70 48 61 61H39C30 48 33 32 50 19z" fill="${f}" ${st}/><circle cx="50" cy="13.500" r="5" fill="${a}" ${st}/><path d="M58 31.500c-3.500-4-7-1.500-7.600 3L48 49c-.8 5-4.200 6.500-7.200 2.800" fill="none" stroke="${a}" stroke-width="4" stroke-linecap="round"/><path d="M37 62h26" stroke="${s}" stroke-width="7" stroke-linecap="round"/><path d="M37 62h26" stroke="${d}" stroke-width="2.500" stroke-linecap="round"/>`;
    if (p === 4) o = `<path d="M34 42h32l4 41H30z" fill="${f}" ${st}/><path d="M26 20v22h48V20H63v9h-7.500v-9h-11v9H37v-9z" fill="${f}" ${st}/><path d="M38 53h6.500v17h11V53H62" fill="none" stroke="${a}" stroke-width="3.800" stroke-linejoin="round" stroke-linecap="round"/><path d="M45.500 62h9" stroke="${b}" stroke-width="2.600"/>` + base;
    if (p === 5) o = `<path d="M27 62l3 21h40l3-21z" fill="${f}" ${st}/><path d="M26 63L18 29l18 17 1-27 13 25 13-25 1 27 18-17-8 34z" fill="${f}" ${st}/>` + [[17, 26], [37, 16], [63, 16], [83, 26]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${i % 2 ? a : b}" stroke="${s}" stroke-width="2.600"/>`).join("") + tx("ψ", 78, 25) + base;
    if (p === 6) o = `<path d="M31 65l-3 18h44l-3-18z" fill="${d}" ${st}/><path d="M50 34C58 22 83 25 81 45c-1 10-9 14-12 21H31c-3-7-11-11-12-21C17 25 42 22 50 34z" fill="${f}" ${st}/><path d="M46.500 6h7v6.500H60v7h-6.500V29h-7v-9.500H40v-7h6.500z" fill="${a}" stroke="${s}" stroke-width="2.800" stroke-linejoin="round"/>` + tx("ħ", 60, 27) + base;
    // il nero ha un alone chiaro: si legge anche sulle case scure
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${W ? W + o.replace(/ (fill|stroke|stroke-width|stroke-linejoin|stroke-linecap)="[^"]*"/g, "").replace(/<text.*?<\/text>/g, "") + "</g>" : ""}${o}</svg>`;
  };
  const mkP = () => [0, 1].map(c => [1, 2, 3, 4, 5, 6].map(p => PIECE(p, c, kv("pezzi") || COL0))); let PSVG = mkP(); const pic = v => PSVG[v < 0 ? 1 : 0][Math.abs(v) - 1];
  const LET = ["", "", "C", "A", "T", "D", "R"], NOME = ["", "pedone", "cavallo", "alfiere", "torre", "donna", "re"];

  // ------------------------------------------------------------------ abilità
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const AB = {
    5: { n: "Effetto tunnel", s: "Tunnel", f: "T ≈ e<sup>−2κa</sup>", i: ic('<path d="M10 4h4v16h-4z" fill="currentColor" fill-opacity=".18"/><path d="M1.500 12c1-5 2.500-5 3.500 0s2.500 5 3.500 0M8.500 12h7M15.500 12c.6-2.500 1.700-2.500 2.300 0s1.700 2.500 2.300 0M20 9.500l2.500 2.500-2.500 2.500"/>'),
      r: "Un alfiere, una torre o la donna attraversa un pezzo sulla sua linea, tuo o avversario, e può catturare quello che trova dopo.", p: "Una particella ha una probabilità non nulla di superare una barriera più alta della sua energia. La barriera qui è spessa un pezzo solo: due di fila non si passano.",
      q: ["Tocca il pezzo che attraversa la barriera", "Tocca la casa di arrivo"] },
    6: { n: "Entanglement", s: "Entangle", f: "(|↑↓⟩ − |↓↑⟩)/√2", i: ic('<circle cx="5" cy="17" r="3"/><circle cx="19" cy="7" r="3"/><path d="M7.500 15c1-2 3 .5 4-1.500s3 .5 4-1.500 0-2 1.500-3"/>'),
      r: "Lega un tuo pezzo a uno avversario dello stesso tipo. Quando uno dei due viene catturato, sparisce anche l'altro. Una coppia per volta.", p: "Due particelle identiche in uno stato entangled non hanno uno stato proprio: misurarne una fissa anche l'altra, a qualunque distanza.",
      q: ["Tocca il tuo pezzo", "Tocca il pezzo avversario da legare"] },
    7: { n: "Sovrapposizione", s: "Sovrapp.", f: "(|a⟩ + |b⟩)/√2", i: ic('<circle cx="8.500" cy="12" r="6" stroke-dasharray="2.500 2.200"/><circle cx="15.500" cy="12" r="6" stroke-dasharray="2.500 2.200"/><path d="M12 9.500v5"/>'),
      r: "Un pezzo (non un pedone) va in due case vuote insieme e le minaccia entrambe. Appena una metà muove o viene catturata si misura: al 50% il pezzo era lì, altrimenti era nell'altra casa. Se muovi la metà vuota, perdi il turno.", p: "Prima della misura lo stato è la somma dei due. La misura dà a oppure b, ciascuno con probabilità |1/√2|² = ½.",
      q: ["Tocca il pezzo da mettere in sovrapposizione", "Tocca la prima casa", "Tocca la seconda casa"] },
    8: { n: "Esclusione di Pauli", s: "Pauli", f: "{â†, â†} = 0", i: ic('<path d="M3 19h18M8 19V6M5.500 8.500L8 6l2.500 2.500M16 5v13M13.500 15.500L16 18l2.500-2.500"/>'),
      r: "Un tuo pezzo non può essere catturato nel prossimo turno avversario, nemmeno dal re.", p: "Due fermioni identici non possono stare nello stesso stato quantistico: la casa è occupata e nessun altro può entrarci.",
      q: ["Tocca il pezzo da proteggere"] },
    9: { n: "Dilatazione temporale", s: "Dilataz.", f: "Δt = γ Δτ", i: ic('<circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M9.500 2.500h5"/>'),
      r: "Un pezzo avversario resta fermo nel suo prossimo turno e intanto non minaccia nulla, nemmeno il tuo re.", p: "Un orologio in moto con velocità v rallenta di γ = 1/√(1 − v²/c²). Per v → c il suo tempo proprio quasi si ferma.",
      q: ["Tocca il pezzo avversario da rallentare"] },
    10: { n: "Buco nero", s: "Buco nero", f: "r<sub>s</sub> = 2GM/c²", i: ic('<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M3 15c2.500 3 15 1.500 18-5M4.500 9.500C8 6 17 4.500 20 7"/>'),
      r: "Una casa vuota diventa un buco nero per due turni a testa: nessuno ci entra e nessuna linea la attraversa. Il cavallo può saltarla. Uno per volta.", p: "Oltre il raggio di Schwarzschild nemmeno la luce torna indietro. Poi evapora, per radiazione di Hawking (qui con molta fretta).",
      q: ["Tocca la casa vuota dove aprirlo"] },
    11: { n: "Permutazione", s: "Permutaz.", f: "P̂<sub>12</sub> |a, b⟩ = |b, a⟩", i: ic('<path d="M3 7h5c4 0 4 10 8 10h5M3 17h5c4 0 4-10 8-10h5M18.500 4.500L21 7l-2.500 2.500M18.500 14.500L21 17l-2.500 2.500"/>'),
      r: "Scambia di posto due tuoi pezzi di tipo diverso. Un pedone non può finire sulla prima o sull'ultima traversa.", p: "L'operatore di scambio applicato due volte dà l'identità: P̂² = 1. Bosoni e fermioni si distinguono per il suo autovalore, +1 o −1.",
      q: ["Tocca il primo pezzo", "Tocca il pezzo con cui scambiarlo"] },
    12: { n: "Dualità onda-corpuscolo", s: "Dualità", f: "λ = h/p", i: ic('<circle cx="6" cy="12" r="3" fill="currentColor" fill-opacity=".3"/><path d="M11 12c1-5 2.500-5 3.500 0s2.500 5 3.500 0 2-4 3.500-1.500"/>'),
      r: "Un tuo cavallo diventa un alfiere, o un alfiere diventa un cavallo, senza spostarsi.", p: "La stessa particella si comporta da corpuscolo (salta da una casa all'altra) o da onda (si propaga lungo la diagonale), secondo de Broglie.",
      q: ["Tocca un cavallo o un alfiere"] },
    13: { n: "Condizioni periodiche", s: "Periodiche", f: "ψ(x + L) = ψ(x)", i: ic('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M8 15l-2-2 2-2M6 13h8"/>'),
      r: "La colonna a tocca la colonna h: un pezzo (non un pedone) esce da un lato e rientra dall'altro, anche per catturare.", p: "Sono le condizioni al contorno di Born-von Kármán: identificando i due bordi, il foglio diventa un cilindro.",
      q: ["Tocca il pezzo che esce dal bordo", "Tocca la casa di arrivo"] },
    14: { n: "Principio di induzione", s: "Induzione", f: "P(n) ⇒ P(n+1)", i: ic('<path d="M3 20h4v-4h4v-4h4V8h4V4M16.500 6.500L19 4l2.500 2.500"/>'),
      r: "Tutti i tuoi pedoni con la strada libera avanzano di una casa. Non promuovono e non catturano.", p: "Vale per il primo e, se vale per n, vale per n + 1. Quindi vale per tutti i pedoni.", q: [] }
  };
  const HW = `<span class="hw">ħω</span>`;
  const KS = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14], mask = a => a.reduce((x, k) => x | E.bit(k), 0), deckOf = m => KS.filter(k => m & E.bit(k));

  // ------------------------------------------------------------------ bot: le mucche di Muurtal Kombat. Elo indicativo, misurato facendoli giocare fra loro
  const BOTS = [
    { id: "schrodinger", n: "Erwin Schrödimuu", s: "Schrödimuu", elo: 400, P: { d: 1, noise: 230, slip: 0.26 }, d: [7, 5, 12, 8], b: "Vede la mossa buona e quella cattiva insieme, poi ne misura una a caso.", q: ["Avevo previsto entrambe le mosse.", "Finché non guardi, sto vincendo."] },
    { id: "tesla", n: "Nikola Mesla", s: "Mesla", elo: 700, P: { d: 1, noise: 140, slip: 0.125 }, d: [5, 13, 9, 14], b: "Gioca d'istinto, a corrente alternata.", q: ["Questa mossa farà scintille.", "Alterno attacco e difesa a 50 Hz."] },
    { id: "oppenheimer", n: "Robert Muppenheimer", s: "Muppenheimer", elo: 1000, P: { d: 1, noise: 85, slip: 0.05 }, d: [10, 5, 6, 14], b: "Adora le reazioni a catena, soprattutto di catture.", q: ["La reazione è partita.", "Manca poco alla massa critica."] },
    { id: "curie", n: "Marie Murie", s: "Murie", elo: 1250, P: { d: 2, noise: 100, slip: 0.03 }, d: [8, 12, 5, 11], b: "Paziente: separa un vantaggio minuscolo da tonnellate di mosse.", q: ["Nulla va temuto, solo capito.", "Il tuo re ha una vita media breve."] },
    { id: "meitner", n: "Lise Muitner", s: "Muitner", elo: 1500, P: { d: 2, noise: 60, slip: 0.01 }, d: [5, 8, 11, 9], b: "Calcola tre mosse avanti e spezza le difese in due.", q: ["I conti li ho fatti a mano, nella neve.", "La tua struttura si sta dividendo."] },
    { id: "newton", n: "Isaac Muuton", s: "Muuton", elo: 1750, P: { nodes: 1800, slip: 0.03 }, d: [10, 9, 5, 14], b: "A ogni tua azione, una reazione uguale e contraria.", q: ["Hypotheses non fingo.", "Tutto cade, anche la tua torre."] },
    { id: "einstein", n: "Albert Muinstein", s: "Muinstein", elo: 2000, P: { nodes: 9000, slip: 0.012 }, d: [9, 6, 10, 5], b: "Dio non gioca a dadi. Lui a scacchi sì.", q: ["Il tempo è relativo, il tuo sta finendo.", "Inquietante azione a distanza."] },
    { id: "noether", n: "Emmy Muether", s: "Muether", elo: 2200, P: { nodes: 45000, ms: 3500 }, d: [5, 13, 11, 8], b: "A ogni simmetria della scacchiera fa corrispondere una mossa vincente.", q: ["Il vantaggio si conserva.", "Simmetria rotta, partita vinta."] }];
  const TCS = [["Senza tempo", 0, 0], ["3 + 2", 180, 2], ["5 + 3", 300, 3], ["10 + 5", 600, 5], ["15 + 10", 900, 10]];

  // ------------------------------------------------------------------ pagina
  const box = document.createElement("div"); box.className = "mxgame mxch"; box.hidden = true;
  box.innerHTML = `<div class="chud"><span class="mxleft"><button class="mxhome" type="button" title="Esci dal gioco (Esc)" aria-label="Esci dal gioco">${window.MX_HOME_ICON || "⌂"}</button></span><h1>Muu<i>-</i>Chess</h1><button class="pill" type="button" id="chRules">Regole</button><button class="pill" type="button" id="chNew">Nuova</button></div>
    <div class="chmain"><div class="chcol"><div class="pl" id="chOpp"></div><div class="bd" id="chBd" tabindex="0" role="application" aria-label="Scacchiera: frecce per spostarti, Invio per scegliere"></div><div class="pl" id="chMe"></div></div>
    <div class="chside"><div class="msg" id="chMsg" aria-live="polite"></div><div class="ask" id="chAsk"></div><div class="abs" id="chAbs"></div><div class="mvs" id="chMvs"></div><div class="act" id="chAct"></div></div></div>
    <div class="say" id="chSay"></div><div class="cho" id="chO"></div>`;
  document.body.append(box);
  const $ = s => box.querySelector(s), bd = $("#chBd"), over = $("#chO"), RC = document.documentElement.classList;
  if (window.MX_SOUND_BTN) $(".mxhome").after(window.MX_SOUND_BTN(), window.MX_SOUND_BTN("eco"), window.MX_SOUND_POP(true));
  const SFX = (n, v) => window.MX_SFX && window.MX_SFX(n, v);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
  const RATE = "milkex.chess", SAVE = "milkex.chess.game", CFG = "milkex.chess.cfg";
  const rating = () => ({ elo: 800, best: 0, n: 0, ...LS.get(RATE, {}) });
  const cfg = { bot: 2, pw: 1, col: 2, tc: 0, ntc: 3, deck: [5, 6, 7, 8], ...LS.get(CFG, {}) };
  if (!Array.isArray(cfg.deck) || cfg.deck.length !== 4 || cfg.deck.some(k => !AB[k])) cfg.deck = [5, 6, 7, 8];
  const keep = () => LS.set(CFG, cfg);
  // i ritratti delle mucche sono quelli di Muurtal Kombat: si carica il suo file la prima volta che servono
  const BASE = (document.currentScript && document.currentScript.src || "").replace(/milk-chess\.js.*$/, "") || "/";
  let faces = null;
  const face = (c, id) => { faces = faces || (window.MX_FIGHT_PORTRAIT ? Promise.resolve() : ["milk-pixel.js", "milk-fight3d.js", "milk-fight-corpo.js", "milk-fight-mucca.js", "milk-fight-font.js", "milk-fight-arena.js", "milk-fight-cine.js", "milk-fight.js"].reduce((p, f) => p.then(() => new Promise(r => { const s = document.createElement("script"); s.src = BASE + f; s.onload = r; s.onerror = r; document.body.append(s); })), Promise.resolve())); faces.then(() => requestAnimationFrame(() => { if (c.isConnected && window.MX_FIGHT_PORTRAIT) window.MX_FIGHT_PORTRAIT(c, id); })); };

  const skyGo = KX && KX.backdrop(box, "chess", { cls: "soft" });
  function dressUp() { PSVG = mkP(); const b = kv("scacch"); for (const [i, k] of ["--sqL", "--sqD"].entries()) b ? box.style.setProperty(k, b[i]) : box.style.removeProperty(k); if (skyGo && !box.hidden) skyGo(); if (G) { els.clear(); bd.innerHTML = ""; coords(); players(); draw(); } }
  if (KX) { KX.on("chess", dressUp);
    KX.art.chess = (c, it, s) => { if (it.s !== "pezzi" && it.s !== "scacch") return; const B = it.s === "scacch" ? it.v : ["#f5ecdc", "#ab96d8"], q = s / 2; for (let i = 0; i < 4; i++) { c.fillStyle = B[(i + (i >> 1)) & 1]; c.fillRect((i & 1) * q, (i >> 1) * q, q, q); }
      const L = it.s === "pezzi" ? [[6, 0], [2, 1], [5, 1], [2, 0]] : [[2, 0], null, null, [6, 1]], cv = c.canvas, m = c.getTransform(); L.forEach((x, i) => { if (!x) return; const im = new Image(); im.onload = () => { if (!cv.isConnected) return; c.save(); c.setTransform(m); c.drawImage(im, (i & 1) * q + 1, (i >> 1) * q + 1, q - 2, q - 2); c.restore(); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(PIECE(x[0], x[1], it.s === "pezzi" ? it.v : COL0).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" ')); }); return true; }; }
  // ------------------------------------------------------------------ partita
  let G = null, LG = [], sel = -1, arm = null, drag = null, cur = -1, last = 0;
  const sqn = s => "abcdefgh"[s & 7] + ((s >> 3) + 1), kind = m => m >> 12 & 15, from = m => m & 63, to = m => m >> 6 & 63, xtra = m => m >> 16 & 63;
  // l'esito di una misura viene dal seme della partita e dal numero della mossa: online le due parti vedono lo stesso risultato
  const coin = (seed, i) => { let a = (seed ^ Math.imul(i + 1, 0x9e3779b1)) | 0; a = Math.imul(a ^ a >>> 16, 0x21f0aaad); a = Math.imul(a ^ a >>> 15, 0x735a2d97); return ((a ^ a >>> 15) >>> 0) / 4294967296; };
  const pickOut = (S, m) => { const O = E.outcomes(S, m); let r = coin(G.seed, G.mv.length), o = 0; for (const x of O) { o = x[0]; if ((r -= x[1]) < 0) break; } return o; };
  function san(S, m, o, T) {
    const k = kind(m), f = from(m), t = to(m), v = Math.abs(S[f]), L = LET[v]; let s;
    if (k === 2) s = t > f ? "O-O" : "O-O-O";
    else if (k === 5 || k === 13) s = `${L}${sqn(f)}${k === 5 ? "⇝" : "↻"}${S[t] ? "x" : ""}${sqn(t)}`;
    else if (k === 6) s = `${sqn(f)}⊗${sqn(t)}`;
    else if (k === 7) s = `${L}½${sqn(t)}+½${sqn(xtra(m))}`;
    else if (k === 8) s = `↑↓${sqn(f)}`; else if (k === 9) s = `γ·${sqn(t)}`; else if (k === 10) s = `●${sqn(t)}`;
    else if (k === 11) s = `P̂(${sqn(f)},${sqn(t)})`; else if (k === 12) s = `λ${sqn(f)}=${v === 2 ? "A" : "C"}`; else if (k === 14) s = "n→n+1";
    else {
      const cap = S[t] || k === 3; let d = "";
      if (v > 1 && v < 6) { const Q = E.legal(S, false).filter(x => to(x) === t && from(x) !== f && S[from(x)] === S[f]).map(from); if (Q.length) d = Q.every(x => (x & 7) !== (f & 7)) ? "abcdefgh"[f & 7] : Q.every(x => x >> 3 !== f >> 3) ? String((f >> 3) + 1) : sqn(f); }
      s = v === 1 ? (cap ? "abcdefgh"[f & 7] + "x" : "") + sqn(t) + (k === 1 ? "=" + LET[xtra(m)] : "") : L + d + (cap ? "x" : "") + sqn(t);
    }
    const O = E.outcomes(S, m); if (O.length > 1) s += " |½⟩";
    if (E.inCheck(T)) s += E.legal(T).length ? "+" : "#";
    return s;
  }
  const now = () => performance.now();
  const people = c => G.names[c];
  const myTurn = () => G && !G.over && G.view == null && (G.mode === "local" || G.S[E.TURN] === G.me);

  function begin(o) {   // o: { mode, me, bot, ld:[b,n], pw, seed, tc:[base,inc]|null, names:[b,n], sub:[b,n] }
    stopBot(); over.innerHTML = ""; over.className = "cho"; closeAsk(); $(".chmain").style.visibility = ""; $("#chNew").hidden = false;
    G = { S: E.start(o.pw ? o.ld[0] : 0, o.pw ? o.ld[1] : 0), H: [], K: [], mv: [], clk: o.tc ? [o.tc[0] * 1000, o.tc[0] * 1000] : null, t0: now(), over: null, view: null, flip: o.me === 1, rated: !o.bn, ...o };
    if (o.bn) for (const c of [0, 1]) G.S[E.EN + c] = Math.min(8, G.S[E.EN + c] + o.bn[c]);
    G.H.push(G.S); G.K.push(E.key(G.S)); sel = -1; arm = null; els.clear(); bd.innerHTML = ""; coords(); players(); LG = E.legal(G.S); layout(); draw(); store();
  }
  function store() { if (!G || G.mode === "net") return; if (G.over || !G.mv.length) return LS.set(SAVE, null); LS.set(SAVE, { mode: G.mode, me: G.me, bot: G.bot, ld: G.ld, pw: G.pw, seed: G.seed, tc: G.tc, names: G.names, sub: G.sub, rated: G.rated, bn: G.bn, clk: G.clk && G.clk.map(Math.round), mv: G.mv.map(x => x.m) }); }
  function resume() {
    const d = LS.get(SAVE, null); if (!d) return home();
    try { begin({ ...d, mv: [], clk: d.clk && [...d.clk] }); for (const m of d.mv) { if (!LG.includes(m)) throw 0; push(m); } G.clk = d.clk || G.clk; G.rated = d.rated; }
    catch { LS.set(SAVE, null); return home(); }
    G.t0 = now(); els.clear(); bd.innerHTML = ""; coords(); draw(); store(); go();
  }
  // esegue la mossa nella storia della partita, senza disegnare
  function push(m) {
    const S = G.S, o = pickOut(S, m), T = E.make(S, m, o), s = san(S, m, o, T);
    G.mv.push({ m, o, s }); G.S = T; G.H.push(T); G.K.push(E.key(T)); LG = E.legal(T); return { S, T, o };
  }
  function play(m, remote) {
    if (!G || G.over || !LG.includes(m)) return false;
    const c = G.S[E.TURN]; if (G.clk) { if (!remote) G.clk[c] -= now() - G.t0; if (G.mv.length > 1) G.clk[c] += G.tc[1] * 1000; }
    G.view = null; sel = -1; arm = null; promoClose(); closeAsk();
    const { S, T, o } = push(m), k = kind(m); G.t0 = now();
    if (G.mode === "net" && !remote) NET.out({ t: "mv", i: G.mv.length - 1, m, c: G.clk && Math.round(G.clk[c]) });
    const cap = [...Array(64).keys()].reduce((n, s) => n + (S[s] ? 1 : 0) - (T[s] ? 1 : 0), 0) > 0;
    const O = E.outcomes(S, m), chk = E.inCheck(T);
    if (O.length > 1) { const half = E.isHalf(S, from(m)), hit = E.isHalf(S, to(m)); fx("|ψ⟩ → |" + (half && !(o & 1) || !half && !(o & 2) ? "altrove" : "qui") + "⟩", half && !(o & 1) ? "la metà mossa era vuota: turno perso" : hit ? (o & 2 ? "misura: il pezzo era lì" : "misura: il pezzo era nell'altra casa") : "misura: il pezzo era lì"); SFX("lab-scatola"); }
    else if (k > 4) { fx(AB[k].f, AB[k].n); SFX(k === 5 ? "mimi-tunnel" : k === 10 ? "lab-cannone" : "nightmare-raccolto"); }
    else SFX(cap ? "nightmare-colpito" : "clic", cap ? .7 : 1);
    if (chk && !(k > 4)) SFX("lab-lancio", .7);
    draw(m); store();
    const st = E.status(T, G.K); if (st) return finish(st), true;
    if (G.mode === "bot" && c !== G.me && (k > 4 || chk) && Math.random() < .6) quip();
    go(); return true;
  }
  function go() { if (G && G.mode === "bot" && !G.over && G.S[E.TURN] !== G.me) askBot(); }

  // ------------------------------------------------------------------ bot in un Web Worker: la pagina non si blocca mentre pensa
  let wk = null, job = 0;
  function worker() {
    if (wk) return wk;
    try { const u = URL.createObjectURL(new Blob([MUUCHESS_ENGINE.toString() + ";const E=MUUCHESS_ENGINE();onmessage=e=>{const d=e.data;postMessage({id:d.id,r:E.think(Int16Array.from(d.S),d.P,d.H.map(x=>Int16Array.from(x)))})}"], { type: "text/javascript" })); wk = new Worker(u); wk.onmessage = e => got(e.data.id, e.data.r); wk.onerror = () => { wk = { postMessage: local, terminate() { } }; if (G) go(); }; }
    catch { wk = { postMessage: local, terminate() { } }; }
    return wk;
  }
  const local = d => setTimeout(() => got(d.id, E.think(d.S, { ...d.P, ms: Math.min(d.P.ms || 900, 900) }, d.H)), 30);
  let askAt = 0;
  function askBot() {
    const P = { ...BOTS[G.bot].P }; if (G.clk) P.ms = Math.max(60, Math.min(P.ms || 3500, G.clk[G.S[E.TURN]] / 30));
    job++; askAt = now(); worker().postMessage({ id: job, S: G.S, P, H: G.H.slice(-G.S[E.HALF] - 1) }); msg();
  }
  function got(id, r) { if (id !== job || !G || G.over) return; const w = Math.max(0, 550 - (now() - askAt)); setTimeout(() => { if (id === job && G && !G.over && r) { if (G.view != null) G.view = null; play(r.m); } }, w); }
  function stopBot() { job++; if (wk && G && G.mode === "bot" && !G.over && G.S[E.TURN] !== G.me) { wk.terminate(); wk = null; } }
  function quip() { const b = BOTS[G.bot], el = $("#chSay"), r = $("#chOpp").getBoundingClientRect(), p = box.getBoundingClientRect(); el.textContent = b.q[Math.random() * b.q.length | 0]; el.style.left = r.left - p.left + 46 + "px"; el.style.top = r.top - p.top + 1 + "px"; el.classList.add("on"); clearTimeout(quip.t); quip.t = setTimeout(() => el.classList.remove("on"), 2600); }

  // ------------------------------------------------------------------ disegno
  const els = new Map(), xy = s => { const f = s & 7, r = s >> 3; return G && G.flip ? [7 - f, r] : [f, 7 - r]; }, at = (e, s) => { const [x, y] = xy(s); e.style.transform = `translate(${x * 100}%,${y * 100}%)`; }, pos = (e, s) => { const [x, y] = xy(s); e.style.left = x * 12.5 + "%"; e.style.top = y * 12.5 + "%"; };
  const marks = document.createElement("div"), extra = document.createElement("div");
  function coords() {
    bd.append(marks, extra);
    for (let i = 0; i < 8; i++) { const f = document.createElement("span"), r = document.createElement("span"); f.className = r.className = "co"; f.textContent = "abcdefgh"[G.flip ? 7 - i : i]; r.textContent = G.flip ? i + 1 : 8 - i; f.style.cssText = `left:${(i + 1) * 12.5 - 2.4}%;bottom:.8%`; r.style.cssText = `left:.8%;top:${i * 12.5 + .9}%`; bd.append(f, r); }
  }
  function pieceEl(v, s) { const e = document.createElement("div"); e.className = "pc"; e.innerHTML = pic(v); e.dataset.v = v; at(e, s); bd.append(e); return e; }
  // confronta i pezzi disegnati con lo stato: quelli spostati scorrono, i catturati svaniscono, i nuovi compaiono
  function sync(S, m) {
    const need = [], free = new Map();
    for (const [s, e] of els) if (S[s] !== +e.dataset.v) { free.set(s, e); els.delete(s); }
    for (let s = 0; s < 64; s++) if (S[s] && !els.has(s)) need.push(s);
    if (m != null && kind(m) !== 12) { const f = from(m), t = to(m), i = need.indexOf(t); if (i >= 0 && free.has(f) && (kind(m) < 6 || kind(m) === 13 || kind(m) === 7)) { const e = free.get(f); free.delete(f); if (+e.dataset.v !== S[t]) { e.dataset.v = S[t]; e.innerHTML = pic(S[t]); } els.set(t, e); at(e, t); need.splice(i, 1);
      if (kind(m) === 7) { const x = xtra(m), j = need.indexOf(x); if (j >= 0) { const h = pieceEl(S[x], f); void h.offsetWidth; at(h, x); els.set(x, h); need.splice(j, 1); } } } }
    for (const s of need) { let e = null; for (const [q, x] of free) if (+x.dataset.v === S[s]) { e = x; free.delete(q); break; } if (e) at(e, s); else e = pieceEl(S[s], s); els.set(s, e); }
    for (const e of free.values()) { e.classList.add("gone"); setTimeout(() => e.remove(), 220); }
    for (const [s, e] of els) {
      const hf = E.isHalf(S, s), c = S[s] < 0 ? 1 : 0, sh = S[E.SH + c] === s, fz = S[E.FZ + c] === s; e.classList.toggle("half", hf); e.classList.toggle("cold", fz);
      const w = hf ? "hf" : sh ? "sh" : fz ? "fz" : ""; let b = e.querySelector(".bdg"); if (!w) { if (b) b.remove(); continue; }
      if (!b) { b = document.createElement("i"); e.append(b); } b.className = "bdg " + w; b.textContent = hf ? "½" : sh ? "↑↓" : "γ"; b.style.fontStyle = "normal";
    }
  }
  const mark = (s, cls) => { const d = document.createElement("i"); d.className = "m " + cls; pos(d, s); marks.append(d); };
  const wave = (a, b, cls) => { const [x0, y0] = xy(a), [x1, y1] = xy(b), dx = x1 - x0, dy = y1 - y0, n = Math.max(8, Math.hypot(dx, dy) * 8 | 0), L = Math.hypot(dx, dy) || 1; let p = ""; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(i / 8 * 6.283 * 1.6) * .11 * Math.sin(t * 3.1416); p += (i ? "L" : "M") + (x0 + .5 + dx * t - dy / L * w).toFixed(3) + " " + (y0 + .5 + dy * t + dx / L * w).toFixed(3); } return `<path class="w ${cls}" d="${p}"/>`; };
  function draw(m) {
    if (!G) return; const vi = G.view, S = vi == null ? G.S : G.H[vi], n = vi == null ? G.mv.length : vi, lm = n ? G.mv[n - 1].m : null;
    sync(S, m);
    marks.innerHTML = "";
    if (lm != null && kind(lm) !== 14) { const k = kind(lm); for (const s of new Set(k === 7 ? [from(lm), to(lm), xtra(lm)] : [from(lm), to(lm)])) mark(s, "last"); }
    if (E.inCheck(S)) mark(S[E.KS + S[E.TURN]], "chk");
    if (vi == null) {
      if (arm) { arm.p.forEach(s => mark(s, "pick")); for (const s of nextPicks()) mark(s, "ab"); }
      else if (sel >= 0) { mark(sel, "sel"); const seen = new Set(); for (const x of LG) if (kind(x) < 5 && from(x) === sel && !seen.has(to(x))) { seen.add(to(x)); mark(to(x), S[to(x)] || kind(x) === 3 ? "cap" : "dot"); } }
      if (cur >= 0) mark(cur, "kf");
    }
    let h = ""; const h0 = S[E.HOLE];
    if (h0 >= 0) { const [x, y] = xy(h0); h += `<div class="hole" style="left:${x * 12.5}%;top:${y * 12.5}%"><svg viewBox="0 0 100 100"><g class="rg"><ellipse cx="50" cy="50" rx="46" ry="42" fill="none" stroke="#f2914f" stroke-width="5" stroke-dasharray="60 14 90 10"/><ellipse cx="50" cy="50" rx="38" ry="40" fill="none" stroke="#ffd9a8" stroke-width="3" stroke-dasharray="40 20"/></g><circle cx="50" cy="50" r="32" fill="#07040f"/><text x="50" y="57" text-anchor="middle" font-family="Geist Mono,monospace" font-size="20" fill="#cdb6ff">${Math.ceil(S[E.HN] / 2)}</text></svg></div>`; }
    let w = ""; for (let i = 0; i < 4; i += 2) { if (S[E.ENT + i] >= 0) w += wave(S[E.ENT + i], S[E.ENT + i + 1], ""); if (S[E.SUP + i] >= 0) w += wave(S[E.SUP + i], S[E.SUP + i + 1], "s"); }
    extra.innerHTML = h + (w ? `<svg class="ov" viewBox="0 0 8 8">${w}</svg>` : "");
    abilities(S); moves(); info(S); actions(); msg(); clocks();
  }
  function fx(t, sub) { bd.querySelectorAll(".fx").forEach(x => x.remove()); const d = document.createElement("div"); d.className = "fx"; d.innerHTML = `<span>${t}<small>${esc(sub)}</small></span>`; bd.append(d); setTimeout(() => d.remove(), 1350); }
  function players() {
    const top = G.flip ? 0 : 1;
    for (const [id, c] of [["#chOpp", top], ["#chMe", top ^ 1]]) {
      const el = $(id); el.dataset.c = c; el.innerHTML = `<div class="av"></div><div class="nm"><b>${esc(G.names[c])}<small>${esc(G.sub[c] || "")}</small></b><div class="cap"></div></div>${G.pw ? `<div class="en" title="Energia: un quanto a turno, al massimo 8"><div class="lv">${Array.from({ length: 8 }, (_, i) => `<i style="--n:${i + 1}"></i>`).join("")}</div><small></small></div>` : ""}<div class="ck"></div>`;
      const av = el.querySelector(".av"); if (G.mode === "bot" && c !== G.me) { const cv = document.createElement("canvas"); av.append(cv); face(cv, BOTS[G.bot].id); } else av.innerHTML = pic(c ? -6 : 6);
    }
  }
  const FULL = [0, 8, 2, 2, 2, 1];
  function info(S) {
    const cnt = [new Array(7).fill(0), new Array(7).fill(0)], seen = new Set(); let mat = 0;
    for (let s = 0; s < 64; s++) { const v = S[s]; if (!v) continue; const c = v < 0 ? 1 : 0; if (E.isHalf(S, s)) { if (seen.has(c)) continue; seen.add(c); } cnt[c][Math.abs(v)]++; mat += (c ? -1 : 1) * [0, 1, 3, 3, 5, 9, 0][Math.abs(v)]; }
    for (const id of ["#chOpp", "#chMe"]) {
      const el = $(id), c = +el.dataset.c, o = c ^ 1; let h = ""; for (let p = 1; p < 6; p++) for (let i = cnt[o][p]; i < FULL[p]; i++) h += pic(o ? -p : p);
      const d = c ? -mat : mat; el.querySelector(".cap").innerHTML = h + (d > 0 ? `<span>Δm = +${d}</span>` : ""); el.classList.toggle("turn", !G.over && S[E.TURN] === c);
      const en = el.querySelector(".en"); if (en) { const n = S[E.EN + c]; en.querySelectorAll("i").forEach((x, i) => x.classList.toggle("on", i < n)); en.querySelector("small").innerHTML = `n = ${n} ${HW}`; }
    }
  }
  const side = () => G.mode === "local" ? G.S[E.TURN] : G.me;   // di chi si vedono le abilità
  function abilities(S) {
    const el = $("#chAbs"); if (!G.pw) { el.innerHTML = ""; return; } const c = side(), mt = myTurn(), n = S[E.EN + c];
    el.innerHTML = deckOf(G.ld[c]).map(k => { const has = mt && LG.some(m => kind(m) === k); return `<button type="button" class="abb ${has ? "ok" : "no"}${arm && arm.k === k ? " on" : ""}" data-k="${k}" aria-pressed="${!!(arm && arm.k === k)}" title="${esc(AB[k].n)}">${AB[k].i}<span class="nn">${AB[k].s}</span><small>${n < E.COST[k] ? n + "/" + E.COST[k] : E.COST[k]} ${HW}</small></button>`; }).join("");
    el.querySelectorAll("button").forEach(b => b.onclick = () => armAb(+b.dataset.k));
  }
  function moves() {
    const el = $("#chMvs"), n = G.view == null ? G.mv.length : G.view; let h = "";
    G.mv.forEach((x, i) => { if (!(i & 1)) h += `<i>${(i >> 1) + 1}.</i>`; h += `<button type="button" data-i="${i + 1}" class="${i + 1 === n ? "cur" : ""}">${esc(x.s)}</button>`; });
    el.innerHTML = h; const c = el.querySelector(".cur"); if (c) { el.scrollLeft = c.offsetLeft - el.clientWidth / 2; el.scrollTop = c.offsetTop - el.clientHeight / 2; }
    el.querySelectorAll("button").forEach(b => b.onclick = () => look(+b.dataset.i));
  }
  function look(i) { if (!G) return; i = Math.max(0, Math.min(G.mv.length, i)); G.view = i === G.mv.length ? null : i; sel = -1; arm = null; draw(); }
  function actions() {
    const el = $("#chAct"), n = G.view == null ? G.mv.length : G.view, b = (id, t, on, tl) => `<button type="button" class="pill${tl ? " ico" : ""}" data-a="${id}"${on ? "" : " disabled"}${tl ? ` aria-label="${tl}" title="${tl}"` : ""}>${t}</button>`;
    el.innerHTML = b("prev", "←", n > 0, "Mossa precedente") + b("next", "→", G.view != null, "Mossa successiva") + b("flip", "⇅", true, "Gira la scacchiera")
      + (G.over ? b("again", "Risultato", true) : (G.mode !== "net" ? b("undo", "Annulla", G.mv.length > (G.mode === "bot" ? G.me : 0)) : b("draw", "Patta", G.mv.length > 1)) + b("quit", "Abbandona", true));
    el.querySelectorAll("button").forEach(x => x.onclick = () => { SFX("clic"); const a = x.dataset.a;
      if (a === "prev") look(n - 1); else if (a === "next") look(n + 1); else if (a === "undo") undo(); else if (a === "again") endCard();
      else if (a === "flip") { G.flip = !G.flip; els.clear(); bd.innerHTML = ""; coords(); players(); draw(); }
      else if (a === "draw") { NET.out({ t: "draw" }); $("#chMsg").textContent = "Patta proposta: aspetto la risposta."; x.disabled = true; }
      else if (a === "quit") ask("Vuoi abbandonare la partita?", [["Abbandona", () => { const c = G.mode === "local" ? G.S[E.TURN] : G.me; if (G.mode === "net") NET.out({ t: "resign" }); finish({ w: c ^ 1, why: "abbandono" }); }], ["Continua", null]]); });
  }
  function undo() {
    if (!G || G.over || G.mode === "net") return; stopBot(); let n = 1; if (G.mode === "bot" && G.S[E.TURN] === G.me) n = 2; n = Math.min(n, G.mv.length); if (!n) return;
    G.mv.length -= n; G.H.length -= n; G.K.length -= n; G.S = G.H[G.H.length - 1]; LG = E.legal(G.S); G.view = null; G.t0 = now(); sel = -1; arm = null; if (G.mode === "bot") G.rated = false; draw(); store(); go();
  }
  function msg() {
    const el = $("#chMsg"); if (!G) return; let t = "";
    if (G.over) t = endTitle() + ", " + G.over.why; else if (G.view != null) t = `Mossa ${G.view} di ${G.mv.length}. Torna all'ultima per giocare`;
    else if (arm) t = arm.k === 14 ? "Tutti i pedoni liberi avanzano" : `<b>${AB[arm.k].n}</b>: ${AB[arm.k].q[arm.p.length]}`;
    else { const c = G.S[E.TURN], ck = E.inCheck(G.S);
      if (myTurn()) { const nor = LG.some(m => kind(m) < 5); t = ck ? (nor ? "Scacco: metti al sicuro il re" : "Scacco: ti salva solo un'abilità") : G.mode === "local" ? `Tocca a ${G.names[c]}` : "Tocca a te"; }
      else if (G.mode === "bot") t = `${BOTS[G.bot].s} sta pensando`; else t = NET.away() ? "Connessione persa dall'altra parte: aspetto fino a un minuto" : `Tocca a ${G.names[c]}`; }
    el.innerHTML = t;
  }
  const fmt = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return ms < 10000 ? (ms / 1000).toFixed(1).replace(".", ",") : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function clocks() {
    if (!G) return; const run = !G.over && G.clk && G.mv.length > 0, c = G.S[E.TURN];
    for (const id of ["#chOpp", "#chMe"]) { const el = $(id), k = +el.dataset.c, d = el.querySelector(".ck"); if (!d) continue; if (!G.clk) { if (d.textContent) d.textContent = ""; continue; } const v = G.clk[k] - (run && k === c ? now() - G.t0 : 0), s = fmt(v); if (d.textContent !== s) d.textContent = s; d.classList.toggle("on", !!run && k === c); d.classList.toggle("low", v < 20000 && !G.over); }
    if (!run) return; const v = G.clk[c] - (now() - G.t0); if (v > 0) return;
    if (G.mode === "net") { if (c === G.me) { NET.out({ t: "flag" }); finish({ w: c ^ 1, why: "tempo scaduto" }); } else if (v < -8000 && !NET.away()) finish({ w: c ^ 1, why: "tempo scaduto" }); return; }
    G.clk[c] = 0; finish({ w: c ^ 1, why: "tempo scaduto" });
  }
  setInterval(() => { if (!box.hidden && G && G.clk && !G.over) clocks(); }, 100);

  // misure: in orizzontale la scacchiera a sinistra e il pannello a destra, in verticale uno sotto l'altro
  function layout() {
    if (box.hidden) return; const W = box.clientWidth, H = box.clientHeight, wide = W > H * 1.08 && W > 640; const low = wide && H < 560; box.classList.toggle("wide", wide);
    if (low !== box.classList.contains("low")) {   // telefono in orizzontale: la scacchiera prende tutta l'altezza e i nomi vanno nel pannello
      box.classList.toggle("low", low); if (low) $(".chside").prepend($("#chOpp"), $("#chMe")); else { bd.before($("#chOpp")); bd.after($("#chMe")); }
    }
    const st = getComputedStyle($(".chmain")), top = $(".chud").offsetHeight, pb = parseFloat(st.paddingBottom) || 8; let b;
    if (low) b = H - top - 4 - pb; else if (wide) b = Math.min(H - top - 4 - pb - 100, W - 40 - 20 - Math.max(270, Math.min(360, W * .27)));
    else { const ab = G && G.pw ? 78 : 0; b = Math.min(W - 16, H - top - pb - 100 - 22 - 24 - 40 - ab - 38, 760); }
    b = Math.max(200, Math.floor(b / 8) * 8); box.style.setProperty("--bd", b + "px"); box.style.setProperty("--colh", b + (low ? 0 : 100) + "px");
  }
  addEventListener("resize", () => { if (!box.hidden) requestAnimationFrame(layout); });

  // ------------------------------------------------------------------ comandi
  const seqLen = k => AB[k].q.length;
  const fits = (m, p) => { const k = kind(m); if (k === 11) return p.every(s => s === from(m) || s === to(m)); if (k === 7) return !p.length || p[0] === from(m) && p.slice(1).every(s => s === to(m) || s === xtra(m)); return !p.length || p[0] === from(m) && (p.length < 2 || p[1] === to(m)); };
  function nextPicks() { const o = new Set(), n = arm.p.length; for (const m of LG) { if (kind(m) !== arm.k || !fits(m, arm.p)) continue; const k = arm.k; if (k === 11) [from(m), to(m)].forEach(s => { if (!arm.p.includes(s)) o.add(s); }); else if (!n) o.add(from(m)); else if (k === 7) [to(m), xtra(m)].forEach(s => { if (!arm.p.includes(s)) o.add(s); }); else o.add(to(m)); } return o; }
  function armAb(k) {
    if (!G) return; if (arm && arm.k === k) { arm = null; closeAsk(); return draw(); }
    if (!myTurn() || !LG.some(m => kind(m) === k)) {
      const c = side(), n = G.S[E.EN + c]; $("#chMsg").innerHTML = `<b>${AB[k].n}</b>: ${n < E.COST[k] ? `servono ${E.COST[k]} quanti, ne hai ${n}` : !myTurn() ? "aspetta il tuo turno" : "ora non c'è una casa o un pezzo adatto"}`; return; }
    SFX("clic"); arm = { k, p: [] }; sel = -1; closeAsk(); draw();
    if (k === 14) ask("Far avanzare tutti i pedoni liberi?", [["Avanza", () => { const m = LG.find(x => kind(x) === 14); arm = null; play(m); }], ["No", () => { arm = null; draw(); }]]);
  }
  function tap(s) {
    if (!myTurn()) return; const S = G.S, c = S[E.TURN], mine = S[s] && (S[s] < 0 ? 1 : 0) === c;
    if (arm) {
      if (arm.k === 14) return; if (!nextPicks().has(s)) { if (arm.p.length) arm.p.pop(); else arm = null; return draw(); }
      arm.p.push(s); if (arm.p.length === seqLen(arm.k)) { const m = LG.find(x => kind(x) === arm.k && fits(x, arm.p)); arm = null; play(m); } else { SFX("clic", .6); draw(); } return;
    }
    if (sel >= 0 && s !== sel) { const Q = LG.filter(m => kind(m) < 5 && from(m) === sel && to(m) === s); if (Q.length) { if (Q.length > 1) return promo(Q); return play(Q[0]); } }
    sel = mine && s !== sel ? s : -1; draw();
  }
  function promoClose() { bd.querySelectorAll(".promo").forEach(x => x.remove()); }
  function promo(Q) { promoClose(); const d = document.createElement("div"); d.className = "promo"; for (const m of Q.sort((a, b) => xtra(b) - xtra(a))) { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", NOME[xtra(m)]); b.innerHTML = pic(G.S[E.TURN] ? -xtra(m) : xtra(m)); b.onclick = () => play(m); d.append(b); } d.addEventListener("pointerdown", e => e.stopPropagation()); bd.append(d); }
  const sqAt = e => { const r = bd.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); return x < 0 || y < 0 || x > 7 || y > 7 ? -1 : G.flip ? y * 8 + 7 - x : (7 - y) * 8 + x; };
  bd.addEventListener("pointerdown", e => {
    if (!G || e.button) return; e.preventDefault(); bd.focus({ preventScroll: true }); cur = -1; if (bd.querySelector(".promo")) { promoClose(); return; }
    const s = sqAt(e); if (s < 0) return; if (!myTurn()) return; const mine = G.S[s] && (G.S[s] < 0 ? 1 : 0) === G.S[E.TURN];
    if (!arm && mine && !(sel >= 0 && sel !== s && LG.some(m => kind(m) < 5 && from(m) === sel && to(m) === s))) { drag = { s, x: e.clientX, y: e.clientY, was: sel === s, on: false, el: els.get(s), id: e.pointerId }; sel = s; draw(); try { bd.setPointerCapture(e.pointerId); } catch { } }
    else tap(s);
  });
  bd.addEventListener("pointermove", e => { if (!drag || e.pointerId !== drag.id) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) { drag.on = true; if (drag.el) drag.el.classList.add("drag"); } if (drag.on && drag.el) { const r = bd.getBoundingClientRect(), q = r.width / 8; drag.el.style.transform = `translate(${e.clientX - r.left - q / 2}px,${e.clientY - r.top - q / 2}px)`; } });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.el) d.el.classList.remove("drag"); if (!G) return; if (d.on) { const s = e.type === "pointerup" ? sqAt(e) : -1; if (d.el) at(d.el, d.s); if (s >= 0 && s !== d.s && sel === d.s) { const Q = LG.filter(m => kind(m) < 5 && from(m) === d.s && to(m) === s); if (Q.length > 1) return promo(Q); if (Q.length) return void play(Q[0]); } } else if (d.was) { sel = -1; draw(); } };
  bd.addEventListener("pointerup", drop); bd.addEventListener("pointercancel", drop);
  document.addEventListener("keydown", e => {
    if (box.hidden || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (arm) { arm = null; closeAsk(); draw(); } else if (over.innerHTML && G) { over.innerHTML = ""; over.className = "cho"; } else LAB.torna(close); return; }
    if (!G || over.innerHTML) return;
    if (document.activeElement === bd && /^Arrow|^Enter$|^ $/.test(e.key)) { e.preventDefault(); if (cur < 0) { cur = G.flip ? 60 : 4; return draw(); } if (e.key === "Enter" || e.key === " ") { tap(cur); return; } const [x, y] = xy(cur), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], a = Math.max(0, Math.min(7, x + d[0])), b = Math.max(0, Math.min(7, y + d[1])); cur = G.flip ? b * 8 + 7 - a : (7 - b) * 8 + a; return draw(); }
    if (e.key === "ArrowLeft") look((G.view == null ? G.mv.length : G.view) - 1); else if (e.key === "ArrowRight" && G.view != null) look(G.view + 1);
  }, true);
  function ask(t, bs) { const el = $("#chAsk"); el.innerHTML = `<span>${esc(t)}</span>`; for (const [l, fn] of bs) { const b = document.createElement("button"); b.type = "button"; b.className = "pill"; b.textContent = l; b.onclick = () => { closeAsk(); if (fn) fn(); }; el.append(b); } }
  // un passo indietro con la freccia del telefono: dalla partita si torna al menu, dove resta sospesa; online si chiede sempre
  window.MX_CHESS_BACK = () => {
    if (box.hidden) return; const b = over.querySelector("#lX,#nBk,#sBk,#rOk"); if (b) { b.click(); return true; }
    if (over.querySelector(".chcard")) { home(); return true; } if (!G) return false;
    if (bd.querySelector(".promo")) promoClose(); else if (arm) { arm = null; closeAsk(); draw(); } else if ($("#chAsk").innerHTML) closeAsk();
    else if (G.mode === "net" && !G.over) $("#chAct [data-a=quit]")?.click();
    else { if (G.clk && !G.over && G.mv.length) { G.clk[G.S[E.TURN]] -= now() - G.t0; store(); } home(); }
    return true;
  };
  function closeAsk() { $("#chAsk").innerHTML = ""; }

  // ------------------------------------------------------------------ fine partita
  const won = () => G.mode === "local" ? null : G.over.w < 0 ? .5 : G.over.w === G.me ? 1 : 0;
  const endTitle = () => G.over.w < 0 ? "Patta" : G.mode === "local" ? `Vince ${G.names[G.over.w]}` : G.over.w === G.me ? "Hai vinto" : "Hai perso";
  function finish(r) {
    if (!G || G.over) return; G.over = r; stopBot(); G.view = null; arm = null; sel = -1; closeAsk(); const w = won();
    if (G.mode === "net") NET.over(r.w);
    if (G.mode === "bot" && G.rated && G.mv.length > 3 || G.mode === "bot" && G.rated && r.w >= 0 && r.w !== G.me) {
      const R = rating(), K = R.n < 10 ? 48 : 24, ex = 1 / (1 + 10 ** ((BOTS[G.bot].elo - R.elo) / 400)), e = Math.max(100, Math.round(R.elo + K * (w - ex))); G.dElo = e - R.elo; R.elo = e; R.n++; if (w > 0) R.best = Math.max(R.best, e); R.at = Date.now(); LS.set(RATE, R); if (window.MX_SYNC) window.MX_SYNC();
    }
    // muuoni: di più contro i bot forti e online; niente per le partite appena cominciate o in due sullo stesso dispositivo
    G.muu = KX && G.mode !== "local" && G.mv.length > 7 ? KX.earn("chess", G.mode === "net" ? [15, 30, 50][w * 2] : (w ? (20 + BOTS[G.bot].elo / 40) * w : 6) * (G.rated || G.bn ? 1 : .5)) : 0;
    draw(); store(); SFX(w === 0 ? "mimi-fine" : w === .5 ? "giusto" : "record"); setTimeout(() => { if (G && G.over === r && !box.hidden) endCard(); }, 900);
  }
  function endCard() {
    const R = rating(), bot = G.mode === "bot"; over.className = "cho dim";
    over.innerHTML = `<div class="chcard"><h2>${esc(endTitle())}</h2><p>${esc(G.over.why[0].toUpperCase() + G.over.why.slice(1))}, dopo ${Math.ceil(G.mv.length / 2) === 1 ? "una mossa" : Math.ceil(G.mv.length / 2) + " mosse"}.</p>
      ${bot ? (G.rated ? `<div class="elo">${R.elo}<small>il tuo Elo contro i bot${G.dElo != null ? `, ${G.dElo < 0 ? "−" : "+"}${Math.abs(G.dElo)}` : ""}</small></div><ol class="chtop" id="chTop"><li>classifica in arrivo…</li></ol>` : `<p>${G.bn ? "Hai usato un'abilità delle casse" : "Hai annullato almeno una mossa"}: la partita non conta per l'Elo.</p>`) : ""}
      ${G.mode === "net" ? `<p id="chElo">${NET.eloText() || "aggiorno la classifica…"}</p>` : ""}
      <div class="chrow end"><button class="chgo" type="button" id="chAg">${G.mode === "net" ? "Cerca un'altra partita" : "Rivincita"}</button><button class="pill" type="button" id="chSee">Rivedi la partita</button><button class="pill" type="button" id="chMenu">Menu</button></div></div>`;
    const top = $("#chTop"); if (top) { if (window.MX_SCORE_UI && R.best) window.MX_SCORE_UI(top, "chess", R.best); else top.remove(); }
    if (KX && G.mode !== "local") over.querySelector(".chrow.end").before(KX.row("chess", G.muu));
    $("#chSee").onclick = () => { over.innerHTML = ""; over.className = "cho"; }; $("#chMenu").onclick = () => home();
    $("#chAg").onclick = () => { SFX("clic"); if (G.mode === "net") return NET.find(); begin({ mode: G.mode, me: G.mode === "bot" ? G.me ^ 1 : 0, bot: G.bot, ld: G.mode === "bot" ? [G.ld[1], G.ld[0]] : G.ld, pw: G.pw, seed: rseed(), tc: G.tc, names: [G.names[1], G.names[0]], sub: [G.sub[1], G.sub[0]], bn: G.bn && [G.bn[1], G.bn[0]] }); go(); };
  }
  const rseed = () => Math.random() * 2 ** 31 | 0;

  // ------------------------------------------------------------------ schermate
  // sono pagine di MILKeX (stile in milk-lab.css, da .chp in giù); la partita tiene il suo
  const LAB = window.MX_LAB, { el } = LAB;
  let vedi = null;   // chi tiene d'occhio la misura del tavolo aperto
  function show(html, cls = "") { if (vedi) vedi.disconnect(); vedi = null; over.className = "cho"; over.innerHTML = `<div class="mxlab chp ${cls}">${html}</div>`; return over.firstChild; }
  const seg = (id, L, v, et) => `<div class="chp-seg" id="${id}" role="group" aria-label="${et}">${L.map((t, i) => `<button type="button" data-v="${i}" class="${i === v ? "on" : ""}" aria-pressed="${i === v}">${t}</button>`).join("")}</div>`;
  const onSeg = (id, fn) => { $("#" + id).onclick = e => { const b = e.target.closest("button"); if (!b) return; SFX("clic"); $("#" + id).querySelectorAll("button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); fn(+b.dataset.v); }; };
  // chi gioca contro di te siede dietro i suoi pezzi: figura e tavolino hanno la stessa inquadratura e si sovrappongono. Mappamondo e mucche stanno invece per terra, a sinistra
  const PROF = 104, TV = LAB.TAVOLO;
  const duo = (chi, z, mossa) => el("span", { class: "cht-duo" + (chi.startsWith("bot-") ? "" : " terra") }, LAB.pezzo(chi, z), LAB.pezzo(mossa ? "mossa" : "tav", z));
  // disegna muro e legno sotto un piano già montato: H in unità; S viene da LAB.scala
  function legno(p, H, S, prof) {
    const cv = p.querySelector("canvas"), r = p.getBoundingClientRect(), k = S.p, q = S.z, W = Math.ceil(r.width / k), h = Math.ceil(H * q); cv.style.width = W * k + "px"; cv.style.height = h * k + "px";
    // ombre: [centro x, altezza dal fondo, raggi] in unità, dal bordo sinistro dell'immagine
    const O = i => /t-(tav|mossa)-/.test(i.src) ? [172, 40, 84, 26] : /t-bot-/.test(i.src) ? [84, 88, 66, 14] : [i.width / q * .47, 5, i.width / q * .42, 5];
    LAB.piano(cv, W, h, Math.round(prof * q), [...p.querySelectorAll("img")].map(i => { const n = i.getBoundingClientRect(), [x, y, a, b] = O(i); return [(n.left - r.left) / k + x * q, h - (n.bottom - r.top) / k + y * q, a * q, b * q].map(Math.round); }), q);
  }
  // chiama fn quando cambia la misura di e, o il tema
  function segui(e, fn) { let ora = ""; const go = () => { const c = [e.clientWidth, e.clientHeight, document.documentElement.dataset.theme].join(); if (!e.clientWidth || c === ora) return; ora = c; fn(e.clientWidth, e.clientHeight); }, a = new ResizeObserver(go), b = new MutationObserver(go); a.observe(e); b.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); vedi = { disconnect() { a.disconnect(); b.disconnect(); } }; go(); return () => { ora = ""; go(); }; }

  let visi = [];
  // il menu: sei seduto al tavolo, di fronte hai l'ultimo avversario
  function home() {
    stopBot(); NET.quit(); G = null; els.clear(); bd.innerHTML = ""; for (const i of ["#chOpp", "#chMe", "#chAbs", "#chMvs", "#chAct", "#chMsg", "#chAsk"]) $(i).innerHTML = ""; $("#chNew").hidden = true; $(".chmain").style.visibility = "hidden";
    const d = LS.get(SAVE, null), R = rating(), chi = "bot-" + BOTS[d && d.mode === "bot" ? d.bot : cfg.bot].id, vai = k => { SFX("clic"); ({ r: resume, b: () => setup("bot"), n: () => setup("net"), l: () => setup("local") })[k](); };
    const p = show('<div class="chp-b"></div><div class="chp-f"></div>', "chp-casa"), corpo = p.firstChild, piede = p.lastChild;
    const voce = (g, nome, fig, pri) => el("button", { type: "button", class: "lab-ogg", "data-g": g, onclick: () => vai(g) }, el("span", { class: "lab-fig" + (pri ? "" : " dietro") }, fig), el("span", { class: "lab-et" }, el("span", { class: "lab-nome" + (pri ? " pri" : "") }, LAB.via(), el("span", {}, nome))));
    const titolo = el("div", { class: "cht-t" }, el("h2", { "aria-label": "Muu-Chess" }, window.MX_GUI3 ? window.MX_GUI3.text("Muu-Chess", { h: innerWidth < 350 ? 25 : innerWidth < 380 ? 28 : innerWidth < 700 || innerHeight < 500 ? 32 : 52, w: 420, a: "l" }) : "Muu-Chess"));
    const monta = (w, h) => {
      const alta = w < 700 || h > w, a = document.activeElement, tieni = corpo.contains(a) ? a.dataset.g : "", et = alta ? 64 : innerHeight < 500 ? 44 : 68, piu = d ? alta ? 48 : 40 : 0; corpo.replaceChildren();
      // telefono: due piani, con la scacchiera larga almeno metà schermo; se in altezza non ci stanno si stringe un po'
      const testa = k => Math.max(6, Math.ceil(58 / k) - 8), suolo = k => TV.tav[1] + testa(k) + TV.globo[1] + 20;
      let S = LAB.scala(LAB.TZOOM, alta ? w * .96 / TV.tav[0] : Math.min(w / (TV.tav[0] + 2 * TV.due[0] + 50), (h - et - piu) / (TV.tav[1] + 8))); if (alta) while (S.k * suolo(S.k) + et * 2 + piu > h && S.k * TV.tav[0] > w * .5) { const T = LAB.scala(LAB.TZOOM, S.k - .03); if (T.k >= S.k) break; S = T; }
      const centro = el("div", { class: "cht-c" }, voce(d ? "r" : "b", d ? "Riprendi la partita" : "Gioca contro un bot", duo(chi, S.z, !!d), 1), d && el("button", { type: "button", class: "lab-btn", "data-g": "b", onclick: () => vai("b") }, "Nuova contro un bot"));
      const n = voce("n", "Gioca online", LAB.pezzo("globo", S.z)), l = voce("l", "In due qui", LAB.pezzo("due", S.z)), riga = (prof, colonne, ...c) => { const e = el("div", { class: "cht", style: `--k:${S.k}px;grid-template-columns:${colonne}` }, el("canvas", { "aria-hidden": "true" }), c); e.prof = prof; return e; };
      const P = alta ? [riga(PROF, "minmax(0,1fr)", centro), riga(20, "1fr 1fr", n, l)] : [riga(PROF, `minmax(0,1fr) ${TV.tav[0] * S.k + 20}px minmax(0,1fr)`, n, centro, l)]; P[0].append(titolo); for (const t of titolo.querySelectorAll(".gm-rec")) t.remove(); if (R.n) P[0].append(el("div", { class: "gm-rec" }, el("span", {}, "Il tuo Elo"), el("b", {}, String(R.elo)), el("span", {}, "contro i bot"))); corpo.append(...P);
      const minimi = alta ? [TV.tav[1] + testa(S.k), TV.globo[1] + 20] : [TV.tav[1] + 8], E = P.map((x, i) => { x.style.setProperty("--st", minimi[i] * S.k + "px"); return x.offsetHeight - minimi[i] * S.k; }), resto = Math.max(0, Math.floor((h - E.reduce((x, y) => x + y, 0)) / S.k) - minimi.reduce((x, y) => x + y, 0));
      P.forEach((x, i) => { const H = Math.ceil(minimi[i] + (alta ? i ? Math.floor(resto * .25) : Math.floor(resto * .75) : resto)); x.style.setProperty("--st", H * S.k + "px"); legno(x, H, S, x.prof); });
      if (tieni) corpo.querySelector(`[data-g="${tieni}"]`)?.focus({ preventScroll: true });
    };
    if (!visi.length) visi = BOTS.map(b => { const i = new Image(); i.src = `${BASE}lab/t-viso-${b.id}-${document.documentElement.dataset.theme === "dark" ? "n" : "g"}.webp`; return i; });   // i ritratti sono pronti prima di aprire la scelta
    segui(corpo, monta); LAB.frecce(corpo, "[data-g]"); corpo.querySelector(`[data-g="${d ? "r" : "b"}"]`).focus({ preventScroll: true });
    piede.innerHTML = d ? `<p>${`Partita sospesa ${d.mode === "bot" ? "contro " + esc(BOTS[d.bot].n) : "in due, su questo dispositivo"}, alla mossa ${(d.mv.length >> 1) + 1}.`}</p>` : "";
    if (KX) piede.append(KX.row("chess", 0, { done: () => { if (!G) home(); } })); piede.append(LAB.eco());
  }
  // una pagina con chi hai di fronte da una parte e il resto dall'altra. chi() → [figura, testo]
  function pagina(html, piede, chi) {
    const p = show(`<div class="chp-b chp-due"><div class="chp-lato"><div class="cht"></div><div class="chp-chi" aria-live="polite"></div></div><div class="chp-sc">${html}</div></div><div class="chp-f">${piede}</div>`), t = p.querySelector(".cht"), lato = p.querySelector(".chp-lato");
    const rifai = segui(p.querySelector(".chp-due"), () => {
      const [f, tx] = chi(); p.querySelector(".chp-chi").innerHTML = tx; t.style.height = ""; t.replaceChildren(el("canvas", { "aria-hidden": "true" }));
      if (innerWidth < 900 && innerHeight >= 500) {   // telefono: una fascia
        const S = LAB.scala(LAB.TZOOM, Math.min(.85, innerWidth * .56 / TV.tav[0])), H = TV.tav[1] + 4; t.style.cssText = `--k:${S.k}px;height:${H * S.k}px`; t.append(duo(f, S.z)); return legno(t, H, S, PROF);
      }
      const w = lato.clientWidth, h = t.clientHeight, S = LAB.scala(LAB.TZOOM, Math.min(w / (TV.tav[0] + 8), h / (TV.tav[1] + 8))); t.style.cssText = `--k:${S.k}px`; t.append(duo(f, S.z)); legno(t, Math.ceil(h / S.k), S, PROF);
    });
    return { p, rifai };
  }
  const ONLINE = ["globo", "<b>Online</b><p>Contro una persona vera, con la classifica Elo.</p>"];
  function setup(mode) {
    const bot = mode === "bot", ka = bot && kab() ? KX.eq("chess", "abil") : null, tema = () => document.documentElement.dataset.theme === "dark" ? "n" : "g";
    const { rifai } = pagina(`<h2>${bot ? "Contro un bot" : mode === "net" ? "Partita online" : "In due qui"}</h2>
      ${bot ? `<h3>Avversario</h3><div class="chp-bots" id="chBots">${BOTS.map((b, i) => `<button type="button" data-i="${i}" class="chp-bot ${i === cfg.bot ? "on" : ""}" aria-pressed="${i === cfg.bot}"><i></i><span>${esc(b.s)}<small>${b.elo}</small></span></button>`).join("")}</div>` : ""}
      <h3>Regole</h3>${seg("sPw", ["Con le abilità", "Scacchi classici"], cfg.pw ? 0 : 1, "Regole")}
      <div id="chDk"><h3>Le tue abilità<small id="chQn"></small></h3><div class="chp-abs">${KS.map(k => `<button type="button" class="chp-ab" data-k="${k}">${AB[k].i}<span>${AB[k].n}</span><span class="q">${E.COST[k]} ${HW}</span></button>`).join("")}</div><p class="chp-dsc" id="chDs" aria-live="polite">Scegline quattro. Tocca un'abilità per leggere cosa fa.${mode === "local" ? " Valgono per tutti e due." : ""}</p>${ka ? `<p class="chp-nota"><b>${ka.n}</b>, dalla tua collezione: ${ka.e[0].toLowerCase() + ka.e.slice(1)} Con questa abilità la partita non conta per l'Elo.</p>` : ""}</div>
      <div class="chp-riga">${bot ? `<div><h3>Colore</h3>${seg("sCol", ["Bianco", "Nero", "A caso"], cfg.col, "Colore")}</div>` : ""}
      <div><h3>Tempo</h3>${seg("sTc", (mode === "net" ? TCS.slice(1) : TCS).map(t => t[0]), mode === "net" ? cfg.ntc - 1 : cfg.tc, "Tempo")}</div></div><p class="chp-nota">Minuti a testa, più i secondi che guadagni a ogni mossa.${mode === "net" ? " Se accetti la sfida di un'altra persona valgono le tue scelte, se la mandi valgono le sue." : ""}</p>`,
      `<button class="lab-btn pri" type="button" id="sGo"></button><button class="lab-btn" type="button" id="sBk">Indietro</button>`,
      () => { if (bot) { const b = BOTS[cfg.bot]; $("#chBots").querySelectorAll("i").forEach((x, i) => x.style.setProperty("--f", `url("${BASE}lab/t-viso-${BOTS[i].id}-${tema()}.webp")`)); return ["bot-" + b.id, `<b>${esc(b.n)}</b> <span class="num">${b.elo}</span><p>${esc(b.b)}${cfg.pw && innerWidth >= 900 ? ` Le sue abilità: ${b.d.map(k => AB[k].n.toLowerCase()).join(", ")}.` : ""}</p>`]; } return mode === "net" ? ONLINE : ["due", "<b>In due</b><p>Vi passate il dispositivo, o girate la scacchiera.</p>"]; });
    if (bot) { $("#chBots").querySelectorAll("button").forEach((b, i) => b.onclick = () => { SFX("clic"); cfg.bot = i; keep(); $("#chBots").querySelectorAll("button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); rifai(); }); LAB.frecce($("#chBots"), "button"); onSeg("sCol", v => { cfg.col = v; keep(); }); }
    const dk = $("#chDk"), ok = () => { dk.hidden = !cfg.pw; const bad = cfg.pw && cfg.deck.length !== 4; $("#chQn").textContent = cfg.deck.length + " di 4"; $("#sGo").disabled = bad; $("#sGo").textContent = bad ? `Scegline ancora ${4 - cfg.deck.length}` : mode === "net" ? "Entra in sala" : "Inizia"; dk.querySelectorAll(".chp-ab").forEach(b => { const on = cfg.deck.includes(+b.dataset.k); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); };
    dk.querySelectorAll(".chp-ab").forEach(b => b.onclick = () => { SFX("clic"); const k = +b.dataset.k, i = cfg.deck.indexOf(k); let full = false; if (i >= 0) cfg.deck.splice(i, 1); else if (cfg.deck.length < 4) cfg.deck.push(k); else full = true; if (cfg.deck.length === 4) keep(); $("#chDs").innerHTML = `<b>${AB[k].n}</b>. ${AB[k].r}${full ? " <b>Ne hai già quattro: togline una per sceglierla.</b>" : ""}`; ok(); }); LAB.frecce(dk, ".chp-ab");
    onSeg("sPw", v => { cfg.pw = v ? 0 : 1; keep(); ok(); if (bot) rifai(); }); onSeg("sTc", v => { if (mode === "net") cfg.ntc = v + 1; else cfg.tc = v; keep(); }); ok();
    $("#sBk").onclick = () => { SFX("clic"); if (cfg.deck.length !== 4) cfg.deck = [5, 6, 7, 8]; home(); };
    $("#sGo").onclick = () => { SFX("clic"); keep(); if (mode === "net") return NET.find();
      const t = TCS[cfg.tc], tc = t[1] ? [t[1], t[2]] : null, my = mask(cfg.deck), base = { mode, pw: !!cfg.pw, seed: rseed(), tc };
      if (!bot) begin({ ...base, me: 0, ld: [my, my], names: ["Bianco", "Nero"], sub: ["", ""] });
      else { const me = cfg.col === 2 ? Math.random() * 2 | 0 : cfg.col, b = BOTS[cfg.bot], bl = mask(b.d), R = rating(), ka = cfg.pw ? kab() : "", q = { quanto: [1, 0], quinta: [0, 1], fotoel: [2, 0], unific: [2, 2] }[ka], more = q ? KS.filter(k => !cfg.deck.includes(k)).sort(() => Math.random() - .5).slice(0, q[1]) : [], a = [["Tu", b.n], [String(R.elo), String(b.elo)], [mask([...cfg.deck, ...more]), bl]].map(x => me ? [x[1], x[0]] : x); begin({ ...base, me, bot: cfg.bot, names: a[0], sub: a[1], ld: a[2], ...(q ? { bn: me ? [0, q[0]] : [q[0], 0] } : {}) }); go(); } };
  }
  function rules() {
    const keepScreen = G;
    show(`<div class="chp-b chp-tx"><h2>Come si gioca</h2><p>Le regole sono quelle degli scacchi: vince chi dà scacco matto. In più ogni pezzo nasconde un po' di fisica, e chi muove può usare un'abilità.</p>
      <div class="chp-pz">${[[6, "Re", "ħ, il quanto di azione"], [5, "Donna", "la funzione d'onda ψ"], [4, "Torre", "una buca di potenziale"], [3, "Alfiere", "un integrale"], [2, "Cavallo", "una mucca, ovviamente"], [1, "Pedone", "bianco e⁻, nero e⁺"]].map(([p, n, t]) => `<div><i>${pic(p === 1 || p === 2 ? -p : p)}</i><b>${n}</b>${t}</div>`).join("")}</div>
      <h3>Energia</h3><p>All'inizio di ogni tuo turno guadagni un quanto ${HW}, fino a otto. Un'abilità si gioca al posto della mossa e costa quanti. Prima della partita ne scegli quattro su dieci.</p>
      <p>Nessuna abilità agisce sul re e nessuna dà scacco da sola: lo scacco viene sempre da una mossa normale. Però un'abilità può salvarti da uno scacco, quindi è matto solo quando nemmeno quelle bastano. Un pezzo in sovrapposizione non può usare altre abilità né subirle.</p>
      <h3>Le dieci abilità</h3><div class="chp-el">${KS.map(k => `<div>${AB[k].i}<b>${AB[k].n}<small>${E.COST[k]} ${HW}</small></b><em>${AB[k].f}</em><p>${AB[k].r}</p><p>${AB[k].p}</p></div>`).join("")}</div>
      <h3>I bot</h3><p>Il punteggio dei bot è indicativo: viene da partite giocate fra di loro, a scacchi classici.</p></div>
      <div class="chp-f"><button class="lab-btn pri" type="button" id="rOk">Ho capito</button></div>`);
    $("#rOk").onclick = () => { SFX("clic"); if (keepScreen) { over.innerHTML = ""; over.className = "cho"; } else home(); }; $("#rOk").focus({ preventScroll: true });
  }
  $("#chRules").onclick = () => { SFX("clic"); if (NET.lobby()) return; rules(); };
  $("#chNew").onclick = () => { SFX("clic"); if (G && G.mode === "net" && !G.over) return ask("Se esci adesso perdi la partita. Esci?", [["Esci", () => home()], ["Resta", null]]); home(); };

  // ------------------------------------------------------------------ online
  // La sala è quella di Muurtal Kombat, in una stanza sua (/chess nel Worker): mette in coppia due persone e fa passare i messaggi.
  // Ognuna delle due parti ha le regole complete e controlla le mosse dell'altra; se cade la linea si rientra entro un minuto.
  const NET = (() => {
    let ws = null, role = null, key = "", me = "", opp = null, mine = "", inLobby = false, awayF = false, pend = null, asking = null, askT = 0, list = [], quick = false, trying = 0, gone = 0, wait = 0, beat = 0;
    const URLW = () => (window.MX_SCORES_URL || "https://milkex-auth.gabrieletucci05.workers.dev/scores").replace(/scores$/, "chess/ws").replace(/^http/, "ws");
    const name = () => { try { return window.MX_NAME ? window.MX_NAME() : localStorage.getItem(window.MX_NAME_KEY || "milkex.games.name") || ""; } catch { return ""; } };
    const tok = async () => { try { if (window.MX_GH_TOKEN) return window.MX_GH_TOKEN() || ""; } catch { } if (window.MX_GAMES) return ""; try { const r = await fetch("/api/fighttoken"); if (r.ok) return (await r.json()).tok || ""; } catch { } return ""; };
    const out = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
    const who = x => `${esc(x.name)}${x.mx ? '<i class="mxu"> μ</i>' : ""}`;
    const parse = ch => { const [t, p] = String(ch || "").split("|"), i = Math.max(1, Math.min(TCS.length - 1, +t || 3)); return { tc: TCS[i], pw: p !== "0" }; }, label = ch => { const o = parse(ch); return `${o.tc[0]}, ${o.pw ? "con abilità" : "classici"}`; };
    function quit() { inLobby = false; clearTimeout(trying); if (ws) { const w = ws; ws = null; try { if (w.readyState === 1) w.send('{"t":"quit"}'); w.close(); } catch { } } role = null; key = ""; awayF = false; pend = null; }
    function askName(then) {
      pagina(`<h2>Come ti chiami?</h2><p>È il nome che vede chi gioca contro di te e che compare in classifica.</p><div class="mxname"><div><input maxlength="18" placeholder="es. Marco" autocomplete="nickname" aria-label="Il tuo nome"><button type="button">Entra</button></div></div>`, `<button class="lab-btn" type="button" id="nBk">Indietro</button>`, () => ONLINE);
      const inp = over.querySelector("input"), F = window.MX_NAME_FIELD(inp), ok = async () => { if (await F.salva()) then(); };
      over.querySelector(".mxname button").onclick = ok; inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") ok(); }); $("#nBk").onclick = () => setup("net"); setTimeout(() => inp.focus(), 50);
    }
    async function find() {
      const t = await tok(); if (!name() && !t) return askName(find);
      quit(); G = null; stopBot(); $(".chmain").style.visibility = "hidden"; $("#chNew").hidden = true; me = name(); inLobby = true; quick = false; asking = null; list = []; mine = `${cfg.ntc}|${cfg.pw ? 1 : 0}`;
      pagina(`<h2>Sala d'attesa</h2><p>Le tue scelte: ${label(mine)}. Sfida una persona dell'elenco oppure resta qui: anche le altre vedono te.</p><div id="lAsk"></div><ul class="lob" id="lList"><li class="empty">Mi collego alla sala…</li></ul><p id="lMsg" aria-live="polite"></p>`,
        `<button class="lab-btn pri" type="button" id="lQ">Primo disponibile</button><button class="lab-btn" type="button" id="lB">Gioca contro un bot</button><button class="lab-btn" type="button" id="lX">Indietro</button>`, () => ONLINE);
      $("#lQ").onclick = e => { SFX("clic"); quick = true; e.currentTarget.disabled = true; out({ t: "quick" }); note("Entri con la prima persona che arriva."); }; $("#lB").onclick = () => { quit(); setup("bot"); }; $("#lX").onclick = () => { SFX("clic"); quit(); setup("net"); };
      open(async () => out({ t: "find", game: "chess", name: me, ch: mine, pid: window.MX_PID ? window.MX_PID() : "", tok: t, lobby: 1 }));
    }
    const note = t => { const e = $("#lMsg"); if (e) e.textContent = t; };
    function open(hello) {
      let w; try { w = new WebSocket(URLW()); } catch { return down(); } ws = w;
      w.onopen = hello; wait = 0; w.onmessage = e => { if (ws === w) { wait = 0; got2(e.data); } };
      w.onclose = () => { if (ws !== w) return; ws = null; down(); };
    }
    function down() {
      if (G && G.mode === "net" && !G.over) { if (!gone) gone = Date.now(); if (Date.now() - gone > 62000) { gone = 0; return finish({ w: G.me ^ 1, why: "connessione persa" }); } $("#chMsg").textContent = "Connessione persa: provo a rientrare…"; clearTimeout(trying); trying = setTimeout(() => open(() => out({ t: "back", key })), 1500); return; }
      if (inLobby) { const u = $("#lList"); if (u) u.innerHTML = `<li class="empty">Le partite online non sono raggiungibili adesso. Controlla la rete e riprova, oppure gioca contro un bot.</li>`; const q = $("#lQ"); if (q) q.disabled = true; }
    }
    // battito durante la partita: se per 10 secondi un messaggio resta senza risposta la linea è caduta anche se il browser non lo sa ancora
    setInterval(() => {
      if (!ws) return; if (!G || G.mode !== "net" || G.over) { if (Date.now() - beat > 25000) { beat = Date.now(); out({ t: "ping" }); } return; }
      if (wait && Date.now() - wait > 10000 || ws.readyState > 1) { const w = ws; ws = null; try { w.close(); } catch { } return down(); }
      if (!wait) wait = Date.now(); out({ t: "beat" });
    }, 4500);
    const wake = () => { if (document.hidden || box.hidden || !G || G.mode !== "net" || G.over || !ws) return; wait = Date.now() - 6000; out({ t: "beat" }); };   // al ritorno dallo sfondo si controlla subito
    document.addEventListener("visibilitychange", wake); addEventListener("online", wake);
    function lobbyList(l) {
      list = l; const u = $("#lList"); if (!u) return;
      if (!l.length) { u.innerHTML = `<li class="empty">Per ora non c'è nessun altro. Resta qui: chi arriva compare nell'elenco.</li>`; return; }
      u.innerHTML = l.map(x => `<li>${pic(5)}<span><b style="font-weight:500">${who(x)}</b><small>${label(x.ch)}, Elo ${+x.elo || 0}</small></span><button type="button" class="lab-btn" data-id="${esc(x.id)}"${asking ? " disabled" : ""}>${asking === x.id ? "Sfida inviata" : "Sfida"}</button></li>`).join("");
      u.querySelectorAll("button").forEach(b => b.onclick = () => { SFX("clic"); const id = b.dataset.id; asking = id; askT = Date.now(); out({ t: "ask", to: id }); lobbyList(list); note("Sfida inviata: aspetto la risposta."); setTimeout(() => { if (asking === id && Date.now() - askT >= 17500) refused({ why: "late" }); }, 18000); });
    }
    function refused(m) { if (m.to && asking && m.to !== asking) return; asking = null; note(m.why === "busy" ? "Sta già rispondendo a un'altra sfida: riprova fra poco." : m.why === "gone" ? "Non è più in sala." : m.why === "late" ? "Nessuna risposta alla sfida." : `${m.name || "Dall'altra parte"} ha rifiutato la sfida.`); lobbyList(list); }
    function asked(f) {
      const d = $("#lAsk"); if (!d) return out({ t: "answer", from: f.id, ok: false }); SFX("giusto"); let n = 15;
      d.innerHTML = `<ul class="lob"><li style="border-color:var(--c-btn);flex-wrap:wrap">${pic(-2)}<span><b style="font-weight:500">${who(f)}</b> ti sfida<small>Elo ${+f.elo || 0}, si gioca ${label(mine)}</small></span><button type="button" class="lab-btn pri" data-o="1">Accetta</button><button type="button" class="lab-btn" data-o="0">Rifiuta (<i style="font-style:normal">15</i>)</button></li></ul>`;
      const end = ok => { clearInterval(t); d.innerHTML = ""; out({ t: "answer", from: f.id, ok }); }, t = setInterval(() => { n--; const i = d.querySelector("button i"); if (i) i.textContent = n; if (n <= 0 || !d.isConnected) end(false); }, 1000);
      d.querySelectorAll("button").forEach(b => b.onclick = () => { SFX("clic"); end(b.dataset.o === "1"); });
    }
    const sync = () => out({ t: "sync", mv: G.mv.map(x => x.m), c: G.clk && G.clk.map(Math.round) });
    function got2(raw) {
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (m.t === "beat") return;
      if (m.t === "wait") { if (m.you && m.you.name) me = m.you.name; return; }
      if (m.t === "lobby") return lobbyList(m.list || []); if (m.t === "asked") return asked(m.from); if (m.t === "refused") return refused(m);
      if (m.t === "match") { role = m.role; key = m.key || ""; opp = m.opp; if (m.you) { me = m.you.name || me; opp.my = m.you.elo; } inLobby = false; pend = null; awayF = false; gone = 0; note("Trovata una persona: preparo la scacchiera."); SFX("giusto"); if (role === "guest") out({ t: "hi", ld: mask(cfg.deck) }); return; }
      if (m.t === "hi" && role === "host" && !G) {   // chi ospita decide i colori e il seme delle misure
        const o = parse(mine), w = Math.random() < .5 ? 0 : 1, a = mask(cfg.deck), b = deckOf(+m.ld || 0).length === 4 ? +m.ld : mask([5, 6, 7, 8]), g = { t: "go", w, seed: rseed(), pw: o.pw, tc: [o.tc[1], o.tc[2]], ld: w ? [b, a] : [a, b] }; out(g); return startNet(g, w); }
      if (m.t === "go" && role === "guest" && !G) return startNet(m, m.w ^ 1);
      if (m.t === "ranked") { pend = m; const e = $("#chElo"); if (e) e.textContent = eloText(); return; }
      if (!G || G.mode !== "net") return;
      if (m.t === "backok") { gone = 0; awayF = !m.peer; if (m.peer) out({ t: "sync?" }); sync(); return msg(); }
      if (m.t === "gone") { gone = 0; return finish({ w: G.me ^ 1, why: "connessione persa" }); }
      if (m.t === "away") { awayF = true; return msg(); } if (m.t === "back") { awayF = false; sync(); return msg(); }
      if (m.t === "left") { if (!G.over) finish({ w: G.me, why: "l'altra persona è uscita" }); return; }
      if (m.t === "sync?") return sync();
      if (G.over) return; const op = G.me ^ 1;
      if (m.t === "mv") { if (m.i !== G.mv.length || G.S[E.TURN] !== op) return out({ t: "sync?" }); if (!LG.includes(m.m)) return finish({ w: G.me, why: "mossa non valida dall'altra parte" }); if (G.clk && m.c != null) { const inc = G.mv.length > 0 ? G.tc[1] * 1000 : 0; G.clk[op] = Math.min(G.clk[op], m.c - inc); } play(m.m, true); return; }
      if (m.t === "sync" && Array.isArray(m.mv)) { for (let i = G.mv.length; i < m.mv.length && !G.over; i++) if (!play(m.mv[i], true)) break; if (G.clk && m.c && !G.over) { G.clk[op] = Math.min(G.clk[op], m.c[op]); clocks(); } return; }
      if (m.t === "resign") return finish({ w: G.me, why: "abbandono" }); if (m.t === "flag") return finish({ w: G.me, why: "tempo scaduto" });
      if (m.t === "draw") return ask(`${G.names[op]} propone la patta`, [["Accetta", () => { out({ t: "drawok" }); finish({ w: -1, why: "di comune accordo" }); }], ["Rifiuta", () => out({ t: "drawno" })]]);
      if (m.t === "drawok") return finish({ w: -1, why: "di comune accordo" }); if (m.t === "drawno") { $("#chMsg").textContent = "Patta rifiutata: si continua."; }
    }
    function startNet(g, my) {
      const n = [me || "Tu", opp.name], s = [opp.my ? String(opp.my) : "", opp.elo ? String(opp.elo) : ""];
      begin({ mode: "net", me: my, pw: !!g.pw, seed: g.seed | 0, tc: g.tc, ld: g.ld, names: my ? [n[1], n[0]] : n, sub: my ? [s[1], s[0]] : s });
    }
    function over_(w) { if (role === "host") out({ t: "result", win: w < 0 ? .5 : w === G.me ? 0 : 1 }); }
    function eloText() { if (!pend) return ""; if (pend.me === "draw") { const r = pend.lose.name === me ? pend.lose : pend.win, d = r === pend.win ? pend.d : -pend.d; return `Il tuo Elo online è ${r.elo} (${d < 0 ? "−" : "+"}${Math.abs(d)}).`; } const w = pend.me === "win", r = w ? pend.win : pend.lose; return `Il tuo Elo online è ${r.elo} (${w ? "+" : "−"}${pend.d}).`; }
    return { find, quit, out, over: over_, eloText, away: () => awayF, lobby: () => inLobby };
  })();

  // ------------------------------------------------------------------ apertura e chiusura
  $(".mxhome").onclick = e => { e.stopPropagation(); if (G && G.mode === "net" && !G.over) return ask("Se esci adesso perdi la partita. Esci?", [["Esci", close], ["Resta", null]]); LAB.torna(close); };
  const withVeil = fn => (window.MX_VEIL && !RC.contains("noanim") ? window.MX_VEIL(fn) : fn());
  function close() { if (box.hidden) return; withVeil(() => { if (G && G.clk && G.mode !== "net" && !G.over && G.mv.length) { G.clk[G.S[E.TURN]] -= now() - G.t0; store(); } stopBot(); NET.quit(); G = null; if (box.contains(document.activeElement)) document.activeElement.blur(); box.hidden = true; RC.remove("mxplaying", "mxchess"); document.documentElement.style.overflow = ""; }); }
  window.MX_CHESS_CLOSE = close;
  window.MX_CHESS_OPEN = () => withVeil(() => { RC.add("mxplaying", "mxchess"); document.documentElement.style.overflow = "hidden"; box.hidden = false; dressUp(); home(); layout(); if (window.MX_SFX_PRELOAD) window.MX_SFX_PRELOAD("clic", "nightmare-colpito", "mimi-tunnel", "lab-lancio", "lab-scatola", "nightmare-raccolto"); });
  window.MX_CHESS_PIC = pic;   // per l'icona del gioco
  window.MX_CHESS_TEST = { E, get G() { return G; }, play: m => play(m), legal: () => LG };
})();
