/* MILKeX — Muurvivor: sparatutto a ondate visto dall'alto, in pixel art.
   Di notte, al dipartimento di fisica, i concetti di matematica escono dalle lavagne. Una mucca (o due, online) resiste
   con armi prese dai laboratori: si guadagnano CFU e si aprono porte. Ogni stanza vende cose sue (STN): armi alle pareti, distributori,
   trappole, la corrente e il potenziamento. Il negozio ovunque non c'è più: la mappa dice solo dove si trova che cosa.
   Chi ospita la partita in due fa girare tutto e manda lo stato; l'altra persona manda i comandi. */
(() => {
  if (window.MX_SURV_OPEN) return;
  const PX = window.MX_PX, KX = window.MX_CHEST, SFX = (n, v = .5) => { try { window.MX_SFX && window.MX_SFX(n, v); } catch { } };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const { sin, cos, atan2, hypot, floor, round, max, min, abs, random, PI, sqrt } = Math, TAU = PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, pick = a => a[random() * a.length | 0];
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  const TOUCH = matchMedia("(pointer:coarse)").matches, INK = "#140c1e", num = n => Math.round(n).toLocaleString("it-IT");
  const val = s => KX ? KX.val("surv", s) : null, ab = id => !!KX && KX.ab("surv", id), eqId = s => { const x = KX && KX.eq("surv", s); return x ? x.id : ""; };

  // ------------------------------------------------------------------ catalogo della partita
  // m: danno, r: secondi fra due colpi, g: caricatore, s: scorta, v: velocità, a: apertura, n: colpi insieme, p: quanti nemici passa
  const W = {
    laser: { n: "Puntatore laser", d: "Quello delle lezioni. Scorta infinita: la batteria la paga il dipartimento.", c: 0, m: 28, r: .23, g: 14, s: Infinity, v: 330, a: .03, n1: 1, p: 1, l: .7, rl: 1.1, col: "#ff4a5e" },
    millikan: { n: "Cannone di Millikan", d: "Sette gocce d'olio cariche tutte insieme. Da vicino è devastante.", c: 500, m: 21, r: .72, g: 6, s: 48, v: 290, a: .38, n1: 7, p: 1, l: .38, rl: 1.6, col: "#ffd35c" },
    mela: { n: "Fionda di Newton", d: "Mele a gravità assistita: spingono indietro e attraversano tre concetti.", c: 700, m: 78, r: .46, g: 8, s: 64, v: 250, a: .02, n1: 1, p: 3, l: .9, rl: 1.4, col: "#ef4b43", kb: 150 },
    prot: { n: "Acceleratore tascabile", d: "Undici fasci di protoni al secondo, con il Large Hadron Collider in una borsetta.", c: 1200, m: 27, r: .09, g: 40, s: 280, v: 360, a: .09, n1: 1, p: 1, l: .6, rl: 1.9, col: "#6fd0ff" },
    elio: { n: "Elio liquido", d: "A 4 kelvin si ferma tutto: i concetti rallentano e poi congelano.", c: 1500, m: 13, r: .055, g: 70, s: 350, v: 170, a: .3, n1: 1, p: 2, l: .5, rl: 1.8, col: "#bff4ff", fz: 1 },
    tesla: { n: "Bobina di Tesla", d: "Un fulmine salta da un concetto all'altro, fino a sei.", c: 1700, m: 62, r: .42, g: 14, s: 98, rl: 1.7, col: "#b08bff", k: "arc", hop: 6 },
    gamma: { n: "Lampo di raggi gamma", d: "Attraversa tutti i concetti in linea retta. In meno di un secondo.", c: 2300, m: 210, r: .85, g: 5, s: 45, rl: 2, col: "#8dff7a", k: "beam" },
    gatto: { n: "Scatola di Schrödinger", d: "Metà delle volte esplode. L'altra metà esce il gatto, e ha fame.", c: 2600, m: 430, r: 1, g: 2, s: 18, v: 190, a: .02, n1: 1, l: .55, rl: 1.9, col: "#c98a4e", k: "box" },
    lente: { n: "Lente gravitazionale", d: "Apre un piccolo buco nero che attira tutto quello che ha intorno.", c: 4200, m: 210, r: 1.3, g: 1, s: 10, v: 170, a: 0, n1: 1, l: .6, rl: 2.2, col: "#ff9a3c", k: "hole" },
    feyn: { n: "Diagramma di Feynman", d: "Solo dalla scatola a sorpresa. Il fotone rimbalza e somma tutte le traiettorie.", c: 0, m: 115, r: .2, g: 20, s: 160, v: 310, a: .05, n1: 1, p: 5, l: 1.8, rl: 1.5, col: "#ff7ad0", k: "bounce", box: 1 } };
  const GR = [{ n: "Luce visibile", m: 1, c: 0 }, { n: "Ultravioletto", m: 1.7, c: 1000, col: "#a45cff" }, { n: "Raggi X", m: 2.8, c: 2500, col: "#5fe3ff" }, { n: "Raggi gamma", m: 4.6, c: 5000, col: "#9dff6a" }];
  const AB = {
    tunnel: { n: "Effetto tunnel", d: "Uno scatto che passa anche attraverso i muri.", c: 800, cd: 6, i: "ψ" },
    meiss: { n: "Effetto Meissner", d: "Il superconduttore respinge tutto quello che ti sta intorno.", c: 1000, cd: 13, i: "↑" },
    dilat: { n: "Dilatazione dei tempi", d: "Per 5 secondi i concetti si muovono quasi fermi.", c: 1600, cd: 26, i: "γ" },
    clone: { n: "Gemella entangled", d: "Una copia di te attira i concetti per 7 secondi, poi collassa con il botto.", c: 1800, cd: 22, i: "Ω" },
    higgs: { n: "Scudo di Higgs", d: "Per 5 secondi non subisci danni.", c: 2400, cd: 28, i: "φ" } };
  const PK = {
    latte: { n: "Latte intero", d: "150 punti vita invece di 100, e tornano prima.", c: 1200, i: "♥" },
    caffe: { n: "Caffè del dottorato", d: "Corri il 22% più veloce.", c: 1000, i: "→" },
    mano: { n: "Mano ferma", d: "Ricarichi in metà tempo.", c: 1000, i: "½" },
    fenice: { n: "Appello straordinario", d: "La prima volta che cadi ti rialzi. Poi va ricomprato.", c: 800, i: "★" },
    borsa: { n: "Borsa di studio", d: "Un quarto dei CFU in più.", c: 1500, i: "+" },
    tasca: { n: "Terza tasca", d: "Porti tre armi invece di due.", c: 2000, i: "³" } };
  // trappole: agiscono su tutta la stanza r per 15 secondi, poi si ricaricano. pw: serve la corrente
  const TRP = {
    laser: { n: "Griglia laser", d: "Per 15 secondi i raggi tagliano tutto quello che entra nella stanza. Tu passi senza danni.", c: 1000, i: "→", r: 2, pw: 1, col: "#ff4a5e" },
    azoto: { n: "Azoto liquido", d: "Per 15 secondi congela i concetti nella stanza.", c: 750, i: "N2", r: 5, col: "#bff4ff" },
    mele: { n: "Pioggia di mele", d: "Per 15 secondi dagli alberi cadono mele pesanti in testa ai concetti.", c: 750, i: "g", r: 3, col: "#ef4b43" } };
  const TON = 15, TCD = 40;
  // postazioni singole: munizioni, cura, corrente, potenziamento
  const MC = {
    ammo: { n: "Fotocopiatrice", d: "Fotocopia le munizioni dell'arma che hai in mano, fino al massimo.", i: "×2", col: "#8f98b8" },
    heal: { n: "Cappuccino", d: "La vita torna subito al massimo.", c: 250, i: "c", col: "#c97b4a" },
    power: { n: "Quadro elettrico", d: "Gratis. Riporta la corrente: più luce ovunque, e partono l'acceleratore e la griglia laser.", c: 0, i: "V", col: "#ffd35c" },
    up: { n: "Acceleratore di fotoni", d: "Potenzia l'arma che hai in mano: ultravioletto, raggi X, raggi gamma. Il danno arriva a 4,6 volte. Serve la corrente.", c: 1000, i: "hf", col: "#a45cff" } };
  // concetti: h vita, s velocità, d danno, r raggio, v punti
  const EN = {
    int: { g: "∫", c: "#9be36f", c2: "#4c9b45", h: 1, s: 1, d: 1, r: 6, v: 10, n: "integrale" },
    der: { g: "∂", c: "#ffb45c", c2: "#d8692a", h: .6, s: 1.5, d: .8, r: 5, v: 12, n: "derivata parziale" },
    sum: { g: "Σ", c: "#c59bff", c2: "#7a4fd0", h: 1.5, s: .85, d: 1, r: 7, v: 18, n: "serie", split: 3 },
    eps: { g: "ε", c: "#ffe56b", c2: "#d69a1e", h: .3, s: 1.35, d: .5, r: 4, v: 6, n: "epsilon", sc: 1 },
    nab: { g: "∇", c: "#ff7d86", c2: "#b82e4c", h: .9, s: .8, d: .8, r: 6, v: 20, n: "gradiente", sh: 1 },
    mat: { g: "[ ]", c: "#8fb7e8", c2: "#43629c", h: 4.2, s: .62, d: 1.7, r: 9, v: 40, n: "matrice" },
    lim: { g: "lim", c: "#8ff0e0", c2: "#2f9c94", h: 1.3, s: .75, d: .7, r: 8, v: 24, n: "limite", slow: 1 },
    comp: { g: "18", c: "#ff8d97", c2: "#b3243c", h: 26, s: .72, d: 1.6, r: 16, v: 500, boss: 1, n: "Il compitino", q: "Tre esercizi, un'ora, zero pietà." },
    nast: { g: "∂u", c: "#7fd2ff", c2: "#2a62b8", h: 34, s: .8, d: 1.7, r: 17, v: 700, boss: 1, n: "Navier-Stokes", q: "Vale un milione di dollari. Dal 2000 nessuno li ha ritirati." },
    riem: { g: "ζ", c: "#d7a4ff", c2: "#6d36c4", h: 44, s: .78, d: 1.9, r: 17, v: 900, boss: 1, n: "L'ipotesi di Riemann", q: "Tutti gli zeri sulla stessa retta. Tutti, probabilmente." },
    oral: { g: "30", c: "#ffd76b", c2: "#c4761a", h: 56, s: .9, d: 2.1, r: 17, v: 1200, boss: 1, n: "L'esame orale", q: "«Mi parli di un argomento a piacere.»" } };
  const BOSS = ["comp", "nast", "riem", "oral"];
  const POW = { nuke: { g: "∫", c: "#ffb45c", n: "Integrale definito", t: "calcolati tutti" }, ammo: { g: "+C", c: "#9be36f", n: "Più C", t: "scorte al massimo" }, x2: { g: "×2", c: "#ffe56b", n: "Fattore due", t: "CFU doppi per 25 s" }, zero: { g: "÷0", c: "#ff7d86", n: "Divisione per zero", t: "un colpo basta, per 15 s" }, abs: { g: "|x|", c: "#6fd0ff", n: "Valore assoluto", t: "niente di negativo per 12 s" } };
  const WAVES = ["Ripasso dei prerequisiti", "Integrali per parti", "Il resto si dimostra", "Per ogni epsilon", "Compitino a sorpresa", "Convergenza dubbia", "Matrici non diagonalizzabili", "Lasciato al lettore", "Limiti notevoli", "Problema del millennio", "Senza perdita di generalità", "Il caso banale non c'è", "Condizioni al contorno", "Ortogonali fra loro", "Zeri non banali", "Come volevasi dimostrare", "Ultimo appello", "Fuori programma", "Domande dal fondo", "Commissione al completo"];

  // ------------------------------------------------------------------ dipartimento: 9 stanze da 17×13 caselle
  // . pavimento  # muro  d banco  s scaffale  b bancone  m macchina  p pianta  t tavolo  a albero  c sedia  * da qui escono i concetti  X scatola a sorpresa
  const MW = 57, MH = 45, T = 16, RX = [1, 20, 39], RY = [1, 16, 31];
  const RM = [
    { n: "Biblioteca", f: "carpet", c: 1250, m: ["*...............*", ".ssss.......ssss.", ".................", ".ssss.......ssss.", ".................", "......tt.........", "......tt....X....", ".................", ".ssss.......ssss.", ".................", ".ssss.......ssss.", "*...............*", "................."] },
    { n: "Aula magna", f: "wood", c: 500, m: ["*...............*", ".....bbbbbbb.....", ".................", "..cc.........cc..", ".ddddd.....ddddd.", ".................", ".ddddd.....ddddd.", ".................", ".ddddd.....ddddd.", ".................", ".ddddd..X..ddddd.", "*...............*", "................."] },
    { n: "Laboratorio laser", f: "metal", c: 1000, m: ["*...............*", "..mmm.......mmm..", "..mmm.......mmm..", ".................", ".................", ".....bbbb........", ".....bbbb...X....", ".................", ".................", "..bb.........bb..", "..bb...mmm...bb..", "*...............*", "................."] },
    { n: "Cortile", f: "grass", c: 750, m: ["*...............*", "..a....p.p....a..", ".................", ".....a.....a.....", ".................", ".................", "............X....", ".................", ".....a.....a.....", ".................", "..a....p.p....a..", "*...............*", "................."] },
    { n: "Atrio", f: "marble", c: 0, m: ["*...............*", "..p...........p..", ".................", "...##.......##...", "...##.......##...", ".................", ".................", ".................", "...##.......##...", "...##.......##...", ".................", "..p...........p..", "*...............*"] },
    { n: "Laboratorio di chimica", f: "tiles", c: 750, m: ["*...............*", ".bbbbb.....bbbbb.", ".................", ".................", ".bbbbb.....bbbbb.", ".................", ".............X...", ".................", ".bbbbb.....bbbbb.", ".................", ".................", "*.ss.........ss.*", "................."] },
    { n: "Caffetteria", f: "terra", c: 1000, m: ["*...............*", "...tt.......tt...", "...tt.......tt...", ".................", ".................", "....X...tt.......", "........tt.......", ".................", ".................", "...tt.......tt...", "...tt.......tt...", "*.....bbbbb.....*", "................."] },
    { n: "Aula esercitazioni", f: "lino", c: 500, m: ["*...............*", ".................", ".ddd..ddd..ddd...", ".................", ".................", ".ddd.......ddd...", ".................", ".................", ".ddd..ddd..ddd...", ".................", "........X........", "*...............*", "................."] },
    { n: "Sala dell'acceleratore", f: "grid", c: 1250, m: ["*...............*", "....mmmmmmmmm....", "...m.........m...", "...m.........m...", ".................", ".......mmm.......", "....X..mmm.......", ".................", ".................", "...m.........m...", "....mmm...mmm....", "*...............*", "................."] }];
  // cosa si compra in ogni stanza. w: arma alla parete (0 a sinistra, 1 a destra della porta) · m: macchina a una casella, contro il muro
  const SHOP = [
    { w: ["gatto"], m: [["pk", "tasca", 0, 3], ["ab", "clone", 16, 3], ["ammo", "", 16, 9]] },
    { w: ["prot"], m: [["pk", "mano", 0, 3], ["ammo", "", 16, 3]] },
    { w: ["tesla"], m: [["power", "", 16, 3], ["trap", "laser", 0, 3]] },
    { w: ["mela"], m: [["ab", "dilat", 16, 3], ["trap", "mele", 0, 9]] },
    { w: ["millikan"], m: [["pk", "fenice", 16, 9]] },
    { w: ["elio"], m: [["ab", "meiss", 16, 3], ["trap", "azoto", 0, 9]] },
    { w: [], m: [["pk", "latte", 0, 3], ["pk", "caffe", 16, 3], ["heal", "", 16, 9]] },
    { w: [], m: [["ab", "tunnel", 0, 3], ["pk", "borsa", 16, 3], ["ammo", "", 16, 9]] },
    { w: ["gamma", "lente"], m: [["ab", "higgs", 0, 3], ["up", "", 8, 6]] }];
  const DOORS = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const i = r * 3 + c; if (c < 2) DOORS.push({ a: i, b: i + 1, x: RX[c] + 17, y: RY[r] + 5, w: 2, h: 3 }); if (r < 2) DOORS.push({ a: i, b: i + 3, x: RX[c] + 7, y: RY[r] + 13, w: 3, h: 2 }); }
  DOORS.forEach(d => { d.c = max(RM[d.a].c, RM[d.b].c); d.cx = (d.x + d.w / 2) * T; d.cy = (d.y + d.h / 2) * T; });
  const BASE = new Uint8Array(MW * MH).fill(1), KIND = new Array(MW * MH).fill("#"), SPAWN = [], BOXES = [];
  RM.forEach((R, i) => { const x0 = RX[i % 3], y0 = RY[i / 3 | 0]; R.x = x0; R.y = y0;
    for (let y = 0; y < 13; y++) for (let x = 0; x < 17; x++) { const ch = R.m[y][x] || ".", k = (y0 + y) * MW + x0 + x; KIND[k] = ch; BASE[k] = ch === "#" ? 1 : "sma".includes(ch) ? 3 : "dbtp".includes(ch) ? 2 : ch === "X" ? 2 : 0;
      if (ch === "*") SPAWN.push({ r: i, x: (x0 + x + .5) * T, y: (y0 + y + .5) * T }); if (ch === "X") BOXES.push({ r: i, x: (x0 + x + .5) * T, y: (y0 + y + .5) * T }); } });
  const STN = []; SHOP.forEach((S, i) => { const R = RM[i];
    S.w.forEach((id, j) => STN.push({ r: i, k: "w", id, x: (R.x + (j ? 11 : 6)) * T, y: (R.y + .4) * T }));
    S.m.forEach(([k, id, a, b]) => { STN.push({ r: i, k, id, tx: R.x + a, ty: R.y + b, x: (R.x + a + .5) * T, y: (R.y + b + .5 + (k === "up" ? .6 : 0)) * T }); if (k !== "up") { const q = (R.y + b) * MW + R.x + a; KIND[q] = "v"; BASE[q] = 3; } }); });
  const stDef = s => s.k === "w" ? W[s.id] : s.k === "pk" ? PK[s.id] : s.k === "ab" ? AB[s.id] : s.k === "trap" ? TRP[s.id] : MC[s.k];
  const STC = { latte: "#f3ead9", caffe: "#8a5a34", mano: "#4fae57", fenice: "#e8742f", borsa: "#ffd35c", tasca: "#d0457a" }, stCol = s => s.k === "pk" ? STC[s.id] : s.k === "ab" ? "#3f77d8" : stDef(s).col || "#8f98b8";
  DOORS.forEach(d => { for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) { BASE[y * MW + x] = 4; KIND[y * MW + x] = "D"; } });
  const roomAt = (x, y) => { const c = RX.findIndex(v => x >= v * T && x < (v + 17) * T), r = RY.findIndex(v => y >= v * T && y < (v + 13) * T); return c < 0 || r < 0 ? -1 : r * 3 + c; };

  // ------------------------------------------------------------------ colori delle notti (premi delle casse)
  const NIGHT = { "": { sh: [16, 10, 40, .4], wt: "#3b3158", wl: "#574a80", wf: "#8a7fb0", wd: "#5e5488", tint: null },
    neon: { sh: [30, 4, 44, .4], wt: "#3a1f52", wl: "#7a2f8f", wf: "#c35bb0", wd: "#7c3585", tint: "rgba(255,70,190,.13)" },
    aurora: { sh: [4, 24, 40, .4], wt: "#16384a", wl: "#23657a", wf: "#6fc3b8", wd: "#357f86", tint: "rgba(70,255,190,.1)" },
    marte: { sh: [44, 12, 6, .4], wt: "#4a231c", wl: "#7c3a2a", wf: "#c9774f", wd: "#84452f", tint: "rgba(255,110,50,.15)" },
    lava: { sh: [8, 24, 18, .4], wt: "#1c3a30", wl: "#2e5c4b", wf: "#5d9a7e", wd: "#33624f", tint: "rgba(40,160,100,.16)" } };
  let night = NIGHT[""];

  // ------------------------------------------------------------------ pixel art della mucca: 16×15 più le zampe
  const COW = {
    d: ["..hk........kh..", "..hhkkkkkkkkhh..", "kkkkmmmmaaaakkkk", "kppkmmmmaaaakppk", ".kkmmmmmmaaammk.", "..kmwkmmmmwkmk..", "..kmwkmmmmwkmk..", "..kppppppppppk..", "..kpqppppppqpk..", "...kppppppppk...", "...kkkkkkkkkk...", "..kcccdccdccck..", "..kmccccccccmk..", "..kmbcccccccmk..", "..kkcccccccckk.."],
    u: ["..hk........kh..", "..hhkkkkkkkkhh..", "kkkkaaammmmmkkkk", "kppkaaammmmmkppk", ".kkmaammmmmmmkk.", "..kmmmmmmbbmmk..", "..kmmmmmbbbmmk..", "..kmmmmmmmmmmk..", "..ksmmmmmmmmsk..", "...kssssssssk...", "...kkkkkkkkkk...", "..kcccccccccck..", "..kmccccckccmk..", "..kmccccckccmk..", "..kkccccckcckk.."],
    r: ["....hk..kh......", "....hhkkhhkk....", "..kkkmmmaaamk...", "..kppkmmaaammk..", "...kkmmmmawkmk..", "....kmmmmmwkppk.", "....kmmmmmmpppqk", "....ksmmmmmppppk", "....kssmmmmkppk.", ".....kkkkkkkkk..", "....kcccccck....", "..kkcccdccck....", ".k.kccmmccck....", ".a.kccmmccck....", "...kccccccck...."] };
  const MILK = { m: "#fbf7ef", ms: "#e7dccb", hl: "#fffdf8", a: "#f0884a", b: "#7b4fd6" };
  const cowC = new Map();
  // v: vestito della collezione (pal, coat, kxHat); dir d u r l; f: 0-3 passo; mode: "" normale, "w" bianca (colpita), "g" fantasma
  function cowSpr(v, dir, f, mode = "") {
    const id = (v && v._id) || (v && (v._id = "k" + floor(random() * 1e9))) || "0", key = id + dir + f + mode; let c = cowC.get(key); if (c) return c;
    c = PX.mk(28, 36); const x = c.getContext("2d"), p = Object.assign({}, MILK, v && v.pal), G = COW[dir === "l" ? "r" : dir], ox = 6, oy = 14 + (f % 2 ? -1 : 0);
    const C = { h: "#e8d9b0", k: INK, m: p.m, s: p.ms, a: p.a, b: p.b, p: "#f2a3b0", q: "#a34a60", w: "#ffffff", c: v && v.coat || p.m, d: v && v.coat2 || p.ms };
    if (dir === "l") { x.translate(28, 0); x.scale(-1, 1); }
    const legs = dir === "r" || dir === "l" ? [[4, f === 1 ? -1 : f === 3 ? 1 : 0], [8, f === 1 ? 1 : f === 3 ? -1 : 0]] : [[4, 0], [9, 0]];
    legs.forEach(([lx, dx], i) => { const up = (f === 1 && i === 0) || (f === 3 && i === 1) ? 1 : 0, y = 14 + 15; x.fillStyle = INK; x.fillRect(ox + lx - 1 + dx, y - 1, 5, 4 - up); x.fillStyle = p.m; x.fillRect(ox + lx + dx, y - 1, 3, 2 - up); x.fillStyle = "#5a4a66"; x.fillRect(ox + lx + dx, y + 1 - up, 3, 1); });
    G.forEach((row, r) => { for (let i = 0; i < row.length; i++) { const k = C[row[i]]; if (k) { x.fillStyle = k; x.fillRect(ox + i, oy + r, 1, 1); } } });
    if (v && v.kxHat) { const h = PX.mk(28, 36), y = h.getContext("2d"), z = .72; y.translate(ox + (dir === "r" || dir === "l" ? 8 : 7.5) - 2 * z, oy + 3 + 8 * z); y.scale(z, z); try { v.kxHat(y, 900); } catch { } y.setTransform(1, 0, 0, 1, 0, 0); const im = y.getImageData(0, 0, 28, 36), D = im.data; for (let i = 3; i < D.length; i += 4) D[i] = D[i] > 95 ? 255 : 0; y.putImageData(im, 0, 0); x.drawImage(h, 0, 0); }
    if (mode) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = mode === "w" ? "#ffffff" : mode === "r" ? "rgba(255,50,70,.6)" : "rgba(120,220,255,.65)"; x.fillRect(0, 0, 28, 36); }
    if (cowC.size > 260) cowC.clear(); cowC.set(key, c); return c;
  }

  // ------------------------------------------------------------------ concetti: il simbolo cammina, ha gli occhi e le braccia in avanti
  const enC = new Map(), hex = PX.rgb;
  function enSpr(t, f, mode = "") {
    const key = t + f + mode; let c = enC.get(key); if (c) return c; const E = EN[t], sc = E.boss ? 5 : t === "mat" || t === "lim" ? 2 : E.sc || 3, S = E.boss ? 84 : 40; c = PX.mk(S, S); const x = c.getContext("2d"), m = S / 2, base = S - 6, b = E.boss ? 2 : 1;
    const rc = (a, y, w, h, col) => { x.fillStyle = col; x.fillRect(round(a), round(y), w, h); }, leg = (lx, up) => { rc(lx - b, base - 5 * b - up, 3 * b + b, 6 * b, INK); rc(lx, base - 5 * b - up, 2 * b, 4 * b, E.c2); };
    let w, h; const bob = f % 2;
    if (t === "mat") { w = 20; h = 18; } else if (t === "eps") { w = 7; h = 8; } else if (t === "riem") { w = 26; h = 40; } else { w = PX.width(E.g, sc); h = 8 * sc; }
    leg(m - (E.boss ? 14 : w > 12 ? 6 : 4), f === 1 ? 2 : 0); leg(m + (E.boss ? 10 : w > 12 ? 4 : 2), f === 3 ? 2 : 0);
    const top = base - 4 * b - h - bob, L = round(m - w / 2);
    // braccia tese, da zombie
    for (const s of [-1, 1]) { const ax = s < 0 ? L - 3 * b : L + w - b, ay = top + h * .52 + (f === (s < 0 ? 1 : 3) ? -b : 0); rc(ax - b, ay - b, 6 * b, 5 * b, INK); rc(ax, ay, 4 * b, 3 * b, E.c); rc(s < 0 ? ax : ax + 3 * b, ay + 2 * b, b, 2 * b, E.c2); }
    if (t === "mat") { rc(L - 1, top - 1, w + 2, h + 2, INK); rc(L, top, w, h, "#24304e"); for (const X of [L, L + w - 3]) rc(X, top, 3, h, E.c); rc(L, top, 6, 3, E.c); rc(L, top + h - 3, 6, 3, E.c2); rc(L + w - 6, top, 6, 3, E.c); rc(L + w - 6, top + h - 3, 6, 3, E.c2); PX.text(x, "0 1", m, top + h - 9, { c: E.c, o: null, a: "c" }); }
    else if (t === "eps" || t === "riem") { const k = t === "riem" ? 5 : 1, G = t === "riem" ? ["..1..1..", "..11111.", "...11...", "..11....", ".11.....", ".11.....", ".111....", "..1111..", ".....11.", "...111.."] : [".11111.", "11...11", "11.....", ".1111..", "11.....", "11...11", ".11111."], kk = t === "riem" ? 4 : 1;
      for (const pass of [0, 1]) G.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] === "1") pass ? rc(L - (t === "riem" ? 3 : 0) + i * kk, top + r * kk, kk, kk, r > G.length / 2 ? E.c2 : E.c) : rc(L - (t === "riem" ? 3 : 0) + i * kk - b, top + r * kk - b, kk + 2 * b, kk + 2 * b, INK); }); }
    else PX.text(x, E.g, m, top, { s: sc, c: E.c, c2: E.c2, o: INK, a: "c" });
    // occhi
    const ey = top + (t === "eps" ? 1 : t === "mat" ? 4 : E.boss ? 12 : t === "lim" ? 5 : t === "nab" ? 5 : 8), eb = E.boss ? 7 : t === "eps" ? 2 : 4, gap = E.boss ? 5 : t === "eps" ? 1 : 1;
    for (const s of [-1, 1]) { const X = s < 0 ? m - gap - eb : m + gap; rc(X - 1, ey - 1, eb + 2, eb + 2, INK); rc(X, ey, eb, eb, "#fff"); rc(X + eb / 2 - (E.boss ? 1 : 0), ey + eb / 2, max(1, eb / 2 - .5), max(1, eb / 2 - .5), E.boss ? "#c8142c" : INK); if (E.boss) rc(X - 1, ey - 3, eb + 2, 3, INK); }
    if (E.boss) { rc(m - 9, ey + 15, 18, 6, INK); for (let i = 0; i < 4; i++) rc(m - 8 + i * 4 + (i % 2), ey + 16, 3, 3, "#fff"); }
    if (mode) { x.globalCompositeOperation = "source-atop"; x.fillStyle = mode === "w" ? "#fff" : "rgba(150,230,255,.6)"; x.fillRect(0, 0, S, S); }
    enC.set(key, c); return c;
  }

  // ------------------------------------------------------------------ icone delle armi, 16×9
  const IC = { laser: "................/..kkkkkkkkkkk.../.kggwggggggrrk../.kgggggrgggrrk../..kkkkkkkkkkk.../................", millikan: "..kkk.........../.kyyyk.kkkkkkk../.kyyykkgggggggk./.kkkkgggwwggggk./..knkkggggggggk./..knnkkkkkkkkk../..kkk...........", mela: ".kk.....kk....../.knk...knk.kek../..knk.knk.kerrk./...knkwwwwrrrwk./...knk....krrrk./...knk.....kkk../...kkk..........", prot: "..kkkkkkkkkkkkk./.kbbcbbcbbcbbwk./.kbbcbbcbbcbbwk./..kkkkkkkkkkkkk./...kvvk..kgk..../...kvk...kgk..../...kkk...kkk....", elio: "...kkkkkk......./..kcwcccckkkkkk./..kcwcccccwwwwk./..kcccccckkkkkk./..kcwccck......./...kgggk......./...kkkkk.......", tesla: ".........kkkkk../.kkkkkk.kvvvvvk./.knonokkkvwwwvk./.knononookvvvvk./.knonokkkkkkkk../..kkkk...kgk..../.........kkk....", gamma: "..kkkkkkkkkkk.../.kgeegeegeegek../.kgeegeegeeggwk./.kgeegeegeegek../..kkkkkkkkkkk.../...kgk..kgk..../...kkk..kkk....", gatto: "...k.....k....../..knk...knk...../.kkkkkkkkkkkkk../.knnnnnnnnnnnk../.knyknnnnyknnk../.knnnnnnnnnnnk../.kkkkkkkkkkkkk..", lente: ".....kkkkkk...../...kkooooookk.../..kookkkkkkook../.kookkkkkkkkook./..kookkkkkkook../...kkooooookk.../.....kkkkkk.....", feyn: ".kk.........kk../.kwk.......kwk../..kwk.vkv.kwk.../...kwvkvkvwk..../..kwk.vkv.kwk.../.kwk.......kwk../.kk.........kk.." };
  const IP = { k: INK, g: "#9a94ae", w: "#ffffff", r: "#e5364e", o: "#f0884a", y: "#ffd35c", v: "#a57bff", b: "#3f77d8", c: "#8fe3ff", n: "#a36a3a", e: "#7fe06a" };
  function icon(x, id, X, Y, s = 1) { (IC[id] || "").split("/").forEach((row, r) => { for (let i = 0; i < row.length; i++) { const c = IP[row[i]]; if (c) { x.fillStyle = c; x.fillRect(X + i * s, Y + r * s, s, s); } } }); }

  // ------------------------------------------------------------------ disegno del dipartimento (una volta sola)
  const rnd = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const FL = { marble: ["#cfc7dd", "#b9b0cc", "#a59bbd"], wood: ["#a8713f", "#96622f", "#7d4f24"], metal: ["#4d5a76", "#45506a", "#36405a"], grass: ["#4f9a4c", "#478d47", "#3b7a3e"], tiles: ["#dfe9ee", "#cddbe3", "#a9bcc8"], terra: ["#c27a55", "#b56c49", "#935237"], lino: ["#8fae9f", "#84a394", "#6d8b7d"], grid: ["#3c3f5c", "#343750", "#262941"], carpet: ["#8a3246", "#7d2b3e", "#642031"] };
  let mapC = null, mapN = null;
  function drawMap() {
    if (mapC && mapN === night) return mapC; mapN = night; const c = mapC = PX.mk(MW * T, MH * T), x = c.getContext("2d"), q = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h); }, at = (i, j) => i < 0 || j < 0 || i >= MW || j >= MH ? "#" : KIND[j * MW + i];
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
      const X = i * T, Y = j * T, k = at(i, j), R = roomAt(X + 8, Y + 8), r = rnd(i, j);
      if (k === "#") {
        const bl = at(i, j + 1);
        if (bl !== "#") { q(X, Y, T, T, night.wf); for (let v = 0; v < 3; v++) { q(X, Y + 4 + v * 5, T, 1, night.wd); q(X + (v % 2 ? 4 : 12), Y + v * 5, 1, 4, night.wd); } q(X, Y, T, 2, night.wl); q(X, Y + 13, T, 3, night.wd); }
        else { q(X, Y, T, T, night.wt); if (r > .7) q(X + r * 10, Y + r * 9, 3, 1, night.wl); }
        for (const [dx, dy, a, b, w, h] of [[0, -1, 0, 0, T, 2], [-1, 0, 0, 0, 2, T], [1, 0, T - 2, 0, 2, T]]) if (at(i + dx, j + dy) !== "#") q(X + a, Y + b, w, h, night.wl);
        continue;
      }
      const f = k === "D" ? "marble" : RM[R].f, [A, B, D] = FL[f]; q(X, Y, T, T, (i + j) % 2 ? A : B);
      if (f === "wood") { q(X, Y, T, T, A); for (let v = 0; v < 4; v++) { q(X, Y + v * 4 + 3, T, 1, D); if (rnd(i, j, v) > .55) q(X + rnd(i, j, v + 9) * 14, Y + v * 4, 1, 3, D); } }
      else if (f === "grass") { q(X, Y, T, T, B); for (let v = 0; v < 5; v++) q(X + rnd(i, j, v) * 15, Y + rnd(i, j, v + 5) * 14, 1, 2, v % 2 ? A : D); if (r > .93) { q(X + 6, Y + 6, 3, 3, r > .965 ? "#ffd35c" : "#f2b7d6"); q(X + 7, Y + 7, 1, 1, "#fff"); } const mx = abs(i - (RX[0] + 8)), my = abs(j - (RY[1] + 6)); if (mx < 2 || my < 2) { q(X, Y, T, T, "#b8a888"); q(X + r * 9, Y + r * 12, 4, 2, "#a29272"); } }
      else if (f === "metal" || f === "grid") { q(X, Y, T, 1, D); q(X, Y, 1, T, D); q(X + 3, Y + 3, 1, 1, "#7f8cb0"); q(X + 12, Y + 12, 1, 1, "#7f8cb0"); if (f === "grid") for (let v = 4; v < 16; v += 4) q(X + 2, Y + v, 12, 1, D); }
      else if (f === "carpet") { if (r > .5) q(X + 7, Y + 7, 2, 2, "#c98a3c"); q(X + (r * 14 | 0), Y + (r * 77 % 14 | 0), 1, 1, D); }
      else if (f === "terra" || f === "tiles" || f === "lino") { q(X, Y + 15, T, 1, D); q(X + 15, Y, 1, T, D); if (r > .88) q(X + 4, Y + 8, 5, 1, D); }
      else { q(X, Y, T, 1, "#e8e2f0"); q(X + 15, Y, 1, T, D); if (r > .8) { q(X + 3, Y + 4, 4, 1, D); q(X + 7, Y + 5, 3, 1, D); } }
      if (at(i, j - 1) === "#") { x.fillStyle = "rgba(20,10,40,.34)"; x.fillRect(X, Y, T, 5); } if (at(i - 1, j) === "#") { x.fillStyle = "rgba(20,10,40,.2)"; x.fillRect(X, Y, 3, T); }
    }
    // mobili: un bordo scuro intorno al gruppo, il piano chiaro sopra e il fronte più scuro
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const k = at(i, j), X = i * T, Y = j * T; if (!"dbtsmpac*".includes(k)) continue;
      const lf = at(i - 1, j) === k, rt = at(i + 1, j) === k, up = at(i, j - 1) === k, dn = at(i, j + 1) === k, r = rnd(i, j, 3);
      const block = (tp, hi, fr, hgt) => { x.fillStyle = "rgba(20,10,40,.3)"; x.fillRect(X, Y + 12, T, 6); q(X, Y - (up ? 0 : hgt), T, T + (up ? 0 : hgt), INK); q(X + (lf ? 0 : 1), Y - (up ? 0 : hgt - 1), T - (lf ? 0 : 1) - (rt ? 0 : 1), T + (up ? 0 : hgt - 1), tp); if (!up) q(X + (lf ? 0 : 1), Y - hgt + 1, T - (lf ? 0 : 1) - (rt ? 0 : 1), 1, hi); if (!dn) { q(X + (lf ? 0 : 1), Y + 9, T - (lf ? 0 : 1) - (rt ? 0 : 1), 6, fr); q(X, Y + 15, T, 1, INK); } };
      if (k === "d") { block("#c99a5e", "#e8c48c", "#8a5a30", 3); if (r > .45) { q(X + 4, Y, 7, 5, "#fff"); q(X + 5, Y + 1, 4, 1, "#7a7a99"); q(X + 5, Y + 3, 5, 1, "#7a7a99"); } if (r < .2) { q(X + 9, Y - 1, 4, 4, "#e5364e"); q(X + 10, Y, 2, 2, "#5a2a1a"); } }
      else if (k === "t") { block("#e9e4f2", "#ffffff", "#9c93b4", 3); if (r > .4) { q(X + 5, Y + 2, 5, 4, "#c97b4a"); q(X + 6, Y + 3, 3, 1, "#5a2a1a"); } }
      else if (k === "b") { block("#6b7fa6", "#a9bde0", "#3c4a6b", 4); const col = pick2(r); q(X + 4, Y - 2, 2, 3, "#dff3ff"); q(X + 3, Y + 1, 4, 4, INK); q(X + 4, Y + 1, 2, 3, col); if (r > .5) { q(X + 10, Y - 3, 3, 7, INK); q(X + 11, Y - 2, 1, 5, "#bff4ff"); } }
      else if (k === "s") { block("#6d4526", "#a87443", "#4a2c16", 9); if (!dn) for (let v = 0; v < 2; v++) { q(X + 1, Y - 6 + v * 8, 14, 6, "#2e1a0c"); for (let b = 0; b < 6; b++) { const h = 3 + rnd(i * 7 + b, j, v) * 3 | 0; q(X + 2 + b * 2, Y - 6 + v * 8 + 6 - h, 1 + (rnd(i, j, b) > .5), h, ["#e5364e", "#3f77d8", "#ffd35c", "#7fe06a", "#c59bff", "#fff3e0"][rnd(i + b, j, v + 4) * 6 | 0]); } } }
      else if (k === "m") { block("#8f98b8", "#c6cee6", "#525c7e", 7); q(X + 3, Y - 2, 10, 6, INK); q(X + 4, Y - 1, 8, 4, r > .5 ? "#1f6a4a" : "#6a2a1f"); q(X + 5, Y + (r * 3 | 0), 5, 1, r > .5 ? "#8dff7a" : "#ffb45c"); if (!dn) { q(X + 3, Y + 11, 2, 2, "#ff4a5e"); q(X + 7, Y + 11, 2, 2, "#ffd35c"); q(X + 11, Y + 11, 2, 2, "#7fe06a"); } }
      else if (k === "p") { q(X + 4, Y + 8, 8, 7, INK); q(X + 5, Y + 9, 6, 5, "#c2603a"); for (const [a, b, w, h] of [[2, 1, 5, 6], [8, 0, 6, 7], [5, -4, 6, 9]]) { q(X + a - 1, Y + b - 1, w + 2, h + 2, INK); q(X + a, Y + b, w, h, "#4fae57"); q(X + a, Y + b, w - 2, 2, "#8bdc78"); } }
      else if (k === "a") { x.fillStyle = "rgba(20,10,40,.3)"; x.fillRect(X - 6, Y + 10, 28, 7); q(X + 5, Y + 4, 6, 11, INK); q(X + 6, Y + 4, 4, 10, "#7d4f24"); for (const [a, b, w, h] of [[-6, -8, 28, 12], [-3, -13, 22, 20]]) q(X + a - 1, Y + b - 1, w + 2, h + 2, INK); q(X - 6, Y - 8, 28, 12, "#2f7a3c"); q(X - 3, Y - 13, 22, 20, "#3d9448"); q(X - 1, Y - 12, 12, 4, "#6cc35c"); q(X - 4, Y - 6, 6, 3, "#5bb452"); q(X + 12, Y - 4, 4, 4, "#e5364e"); q(X + 1, Y - 1, 4, 4, "#e5364e"); }
      else if (k === "c") { q(X + 4, Y + 3, 9, 11, INK); q(X + 5, Y + 4, 7, 5, "#d0457a"); q(X + 5, Y + 9, 7, 4, "#8a2c50"); }
      else if (k === "*") { q(X + 1, Y + 3, 14, 11, "#2a1740"); q(X + 3, Y + 5, 10, 7, "#120820"); q(X + 5, Y + 7, 6, 3, "#6d36c4"); } }
    // lavagne e finestre sulle pareti in alto di ogni stanza
    const F = ["e^iπ+1=0", "ΔxΔp≥ħ/2", "F=ma", "∇·B=0", "E=mc²", "S=k log W", "∫e^-x²=√π", "PV=nRT", "Σ1/n²=π²/6"];
    RM.forEach((R, i) => { for (const [o, s] of [[1, 0], [12, 1]]) { const X = (R.x + o) * T, Y = (R.y - 1) * T; if (i > 2 || s === 0) { q(X - 1, Y + 1, 66, 13, INK); q(X, Y + 2, 64, 11, "#8a5a30"); q(X + 1, Y + 3, 62, 9, "#1f4a3c"); PX.text(x, F[(i * 2 + s) % 9], X + 32, Y + 4, { c: "#dff3e6", o: null, a: "c" }); } else for (let v = 0; v < 3; v++) { q(X + v * 22, Y + 1, 18, 12, INK); q(X + v * 22 + 1, Y + 2, 16, 10, "#1a2a5e"); q(X + v * 22 + 3, Y + 4, 2, 2, "#fff3c4"); q(X + v * 22 + 9, Y + 2, 1, 10, INK); } } });
    // armi appese alla parete e macchine
    for (const s of STN) { if (s.k === "w") { const X = s.x - 12, Y = s.y - 22; q(X, Y, 24, 15, INK); q(X + 1, Y + 1, 22, 13, "#ffd35c"); q(X + 2, Y + 2, 20, 11, "#2a1f48"); icon(x, s.id, X + 4, Y + 4); }
      else if (s.k !== "up") machine(x, s, s.tx * T, s.ty * T); }
    if (night.tint) { x.fillStyle = night.tint; x.fillRect(0, 0, c.width, c.height); }
    return c;
  }
  function machine(x, s, X, Y) { const q = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(X + a, Y + b, w, h); }, C = stCol(s), g = stDef(s).i;
    q(-2, 13, 20, 4, "rgba(20,10,40,.35)"); q(-1, -13, 18, 29, INK); q(0, -12, 16, 27, C); q(0, -12, 16, 2, "rgba(255,255,255,.45)"); q(13, -10, 3, 25, "rgba(20,10,40,.28)"); q(1, -9, 13, 12, INK); q(2, -8, 11, 10, "#1b1233");
    if (s.k === "heal") { q(4, -4, 6, 5, "#fff"); q(10, -3, 2, 3, "#fff"); q(5, -7, 1, 2, "#c9bee6"); q(8, -7, 1, 2, "#c9bee6"); } else if (s.k === "power") { q(7, -8, 3, 4, "#ffd35c"); q(5, -5, 5, 2, "#ffd35c"); q(5, -3, 3, 4, "#ffd35c"); } else PX.text(x, g, X + 8, Y - 7, { c: s.k === "ab" ? "#8fe3ff" : "#ffd35c", o: null, a: "c" });
    q(2, 6, 9, 5, INK); q(3, 7, 7, 3, s.k === "ammo" ? "#fff" : "#3a2a4e"); q(0, 14, 16, 1, "rgba(20,10,40,.5)"); }
  const pick2 = r => ["#7fe06a", "#ff7ad0", "#ffd35c", "#6fd0ff"][r * 4 | 0];

  // ------------------------------------------------------------------ pagina
  const css = document.createElement("style");
  css.textContent = `
.mxsv{position:fixed;inset:0;z-index:8400;background:#0b0814;color:#f3edff;font:400 16px/1.5 "Geist",system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.mxsv[hidden]{display:none}.mxsv *{box-sizing:border-box}.mxsv>canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}
.mxsv button{font:inherit;color:inherit;cursor:pointer;margin:0}.mxsv :focus-visible{outline:3px solid #ffd35c;outline-offset:2px}
.mxsv .svt{position:absolute;top:calc(10px + env(safe-area-inset-top));display:flex;gap:8px;z-index:6}.mxsv:has(.sh) .svt{z-index:3}.mxsv .svl{left:calc(12px + env(safe-area-inset-left))}.mxsv .svr{right:calc(12px + env(safe-area-inset-right))}
.mxsv .ib{width:44px;height:44px;padding:0;display:grid;place-items:center;background:#241a3e;border:3px solid #140c1e;box-shadow:inset 2px 2px 0 #55438a,inset -2px -2px 0 #170f2b}.mxsv .ib svg{width:21px;height:21px}.mxsv .ib.w{width:auto;padding:0 13px;font-weight:600;font-size:14px}.mxsv .ib:active{box-shadow:inset 2px 2px 0 #170f2b,inset -2px -2px 0 #55438a}
.mxsv .svo{position:absolute;inset:0;z-index:5;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;display:grid;place-items:center;padding:calc(66px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom));background:rgba(11,8,20,.8)}.mxsv .svo:empty{display:none}
.mxsv .pan{width:min(760px,100%);background:#1d1533;border:4px solid #140c1e;box-shadow:0 0 0 3px #55438a,0 14px 0 3px rgba(0,0,0,.4);padding:22px 20px}.mxsv .pan.s{max-width:470px;text-align:center}
.mxsv .pan canvas.t{display:block;margin:0 auto 10px;image-rendering:pixelated;max-width:100%}.mxsv p{margin:0 0 14px;color:#c9bee6;text-wrap:pretty}.mxsv .pan.s p{max-width:44ch;margin-inline:auto}
.mxsv .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:14px 0 4px}
.mxsv .bt{min-height:46px;padding:9px 18px;font-weight:600;background:#3a2a66;border:3px solid #140c1e;box-shadow:inset 3px 3px 0 #6a52a8,inset -3px -3px 0 #22173f}.mxsv .bt.go{background:#e8742f;color:#1d0d04;box-shadow:inset 3px 3px 0 #ffb27a,inset -3px -3px 0 #a5450f}.mxsv .bt:disabled{opacity:.45;cursor:default}.mxsv .bt:active:not(:disabled){transform:translateY(2px)}
.mxsv .rec{font:500 14px "Geist Mono",monospace;color:#ffd35c;margin:0 0 6px}.mxsv ol{margin:12px auto 4px;padding:0;list-style:none;max-width:320px;text-align:left;font-size:14.5px;color:#c9bee6}
.mxsv .keys{display:grid;gap:6px 14px;grid-template-columns:auto 1fr;text-align:left;font-size:14.5px;margin:12px auto;max-width:400px;color:#c9bee6}.mxsv .keys b{color:#fff;font-weight:600}
.mxsv .sh{display:flex;align-items:center;gap:12px;margin-bottom:12px;position:sticky;top:-22px;background:#1d1533;padding:6px 0;z-index:1}.mxsv .sh canvas.t{margin:0}.mxsv .sh .cfu{margin-left:auto;font:600 18px "Geist Mono",monospace;color:#ffd35c;white-space:nowrap}
.mxsv .mpg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:12px}.mxsv .mpg button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:92px;padding:8px;text-align:left;background:#281d47;border:3px solid #140c1e;color:#fff}.mxsv .mpg button.no{background:#140e26;color:#b9addb}.mxsv .mpg button.on{box-shadow:0 0 0 3px #ffd35c}.mxsv .mpg b{font-weight:600;font-size:14px;line-height:1.2}.mxsv .mpg canvas{width:132px;max-width:100%;height:auto;image-rendering:pixelated;margin-top:auto}.mxsv .mpg small{font:500 13px "Geist Mono",monospace;color:#ffd35c}
.mxsv .mph{font-size:14.5px}.mxsv .mph b{color:#fff;font-weight:600}.mxsv .pz{font:600 14px "Geist Mono",monospace;color:#ffd35c;text-align:right}
.mxsv .its{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:10px}
.mxsv .it{display:grid;grid-template-columns:64px 1fr auto;gap:2px 12px;align-items:center;background:#281d47;border:3px solid #140c1e;padding:10px;text-align:left}.mxsv .it canvas{width:64px;height:48px;image-rendering:pixelated;background:#140e26;grid-row:1/3}
.mxsv .it b{font-weight:600;line-height:1.25;align-self:end}.mxsv .it small{grid-column:2/4;color:#b9addb;font-size:13.5px;line-height:1.35;align-self:start}.mxsv .it .bt{min-height:40px;padding:5px 11px;font:600 14px "Geist Mono",monospace;white-space:nowrap}.mxsv .it.me{background:#33265a}
.mxsv .lob{list-style:none;margin:10px 0;padding:0;display:grid;gap:8px;max-width:none}.mxsv .lob li{display:flex;align-items:center;gap:12px;background:#281d47;border:3px solid #140c1e;padding:9px 12px}.mxsv .lob li>span{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis}.mxsv .lob li.e{color:#b9addb;justify-content:center;text-align:center}
.mxsv input{font:inherit;width:100%;max-width:260px;padding:10px 12px;background:#140e26;border:3px solid #55438a;color:#fff;user-select:text;-webkit-user-select:text}.mxsv .mxname small,.mxsv .mxname label{color:#b9addb}
@media (max-width:480px){.mxsv .pan{padding:18px 14px}.mxsv .mpg button{padding:6px;min-height:88px}.mxsv .mpg b{font-size:13px;overflow-wrap:anywhere}.mxsv .mpg canvas{width:99px}.mxsv .it{gap:2px 10px;padding:9px}}
html.mxsurv{overflow:hidden}`;
  document.head.append(css);
  const I = { home: '<path d="M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6"/>', pause: '<path d="M8 5v14M16 5v14"/>', snd: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>', mute: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>' }, svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">${I[k]}</svg>`;
  const box = document.createElement("div"); box.className = "mxsv"; box.hidden = true; box.setAttribute("role", "application"); box.setAttribute("aria-label", "Muurvivor");
  box.innerHTML = `<canvas></canvas><div class="svt svl"><button class="ib" id="svH" type="button" aria-label="Esci dal gioco">${svg("home")}</button><button class="ib" id="svS" type="button" aria-label="Suoni">${svg("snd")}</button></div>
    <div class="svt svr"><button class="ib w" id="svB" type="button">Mappa</button><button class="ib" id="svP" type="button" aria-label="Pausa">${svg("pause")}</button></div><div class="svo" id="svO"></div>`;
  document.body.append(box);
  const cv = box.querySelector("canvas"), ctx = cv.getContext("2d", { alpha: false }), over = box.querySelector("#svO"), $ = s => box.querySelector(s);
  // scritta a pixel come elemento della pagina, leggibile anche dai lettori di schermo
  const title = (s, sc = 4, c = "#ffd35c", c2 = "#f0742f") => { const w = PX.width(s) + 2, d = PX.mk(w, 11), x = d.getContext("2d"); PX.text(x, s, 1, 1, { c, c2, o: INK }); d.className = "t"; d.style.width = w * sc + "px"; d.setAttribute("role", "img"); d.setAttribute("aria-label", s); return d; };
  const slot = (id, cvs) => { const e = over.querySelector(id); if (e) e.replaceWith(cvs); };

  let CW = 0, CH = 0, Z = 3, VW = 0, VH = 0, DR = 1, LZ = 1;   // LZ: pixel della pagina per ogni pixel del gioco
  function size() { DR = min(3, devicePixelRatio || 1); CW = box.clientWidth || innerWidth; CH = box.clientHeight || innerHeight; const short = min(CW, CH); Z = max(1, round(DR * short / (short < 560 ? 226 : 262))); if (DR * short / Z < 190) Z = max(1, Z - 1); VW = Math.ceil(CW * DR / Z); VH = Math.ceil(CH * DR / Z); LZ = Z / DR; cv.width = VW; cv.height = VH; cv.style.width = VW * LZ + "px"; cv.style.height = VH * LZ + "px"; ctx.imageSmoothingEnabled = false; }
  addEventListener("resize", () => { if (!box.hidden) size(); });

  // ------------------------------------------------------------------ stato della partita
  let G = null, me = 0, raf = 0, last = 0, shopT = "";
  const mine = () => G && G.P[me];
  const weap = id => ({ id, a: W[id].g, s: W[id].s, u: 0 });
  function player(i, name, v) { return { i, name: name || "", v: v || null, x: (RX[1] + 7.500 + i * 2) * T, y: (RY[1] + 6.500) * T, dir: "d", aim: PI / 2, hp: 100, mx: 100, cfu: 500, w: [weap("laser")], cur: 0, pk: {}, ab: "", cd: 0, rl: 0, ft: 0, inv: 0, hurt: 9, down: 0, dead: false, rev: 0, sh: 0, step: 0, mv: 0, kills: 0, in: { x: 0, y: 0, a: null, f: false }, flash: 0 }; }
  function newGame(net, players) {
    night = NIGHT[eqId("notte")] || NIGHT[""]; drawMap();
    G = { net: net || "", t: 0, wave: 0, ph: "rest", rt: 4, q: [], sp: 0, E: [], B: [], EB: [], FX: [], TX: [], IT: [], HO: [], CA: [], CL: null, P: players, open: RM.map((_, i) => i === 4), dr: DOORS.map(() => false), g: BASE.slice(), bx: { i: pick(BOXES.map((b, i) => i)), n: 0, st: 0, who: 0, id: "" }, f: null, ff: 0, id: 1, score: 0, kills: 0, x2: 0, zero: 0, abs: 0, slow: 0, pw: 0, tr: { laser: 0, azoto: 0, mele: 0 }, tk: 0, shake: 0, msg: null, paused: false, ev: [], over: false, sent: 0, got: performance.now(), boss: 0 };
    const p = G.P[me];
    if (G.net !== "guest") { for (const p of G.P) p.w = [weap("laser")]; }
    if (G.net !== "guest") applyAb(G.P[0], eqId("abil"));
    if (p) p.v = val("mucca") || null; cam.x = p.x; cam.y = p.y; over.replaceChildren(); $("#svB").hidden = $("#svP").hidden = false; shopT = ""; say("Ondata 1 in arrivo", "Ogni stanza vende cose diverse: apri le porte"); SFX("lab-scatola", .5); last = 0;
  }
  function applyAb(p, id) { if (id === "matricola") p.cfu += 400; if (id === "appunti") { p.w.push(weap("millikan")); p.cur = 1; } if (id === "lode") p.pk.fenice = 1; if (id === "merito") p.bonus = 1; }
  const say = (a, b = "", t = 3.200, c) => { G.msg = { a, b, t, m: t, c: c || "#ffd35c" }; };
  const blk = (x, y) => { const i = floor(x / T), j = floor(y / T); return i < 0 || j < 0 || i >= MW || j >= MH ? 1 : G.g[j * MW + i]; };
  const free = (x, y, r) => !blk(x - r, y - r) && !blk(x + r, y - r) && !blk(x - r, y + r) && !blk(x + r, y + r);
  function move(o, dx, dy, r) { if (dx && free(o.x + dx, o.y, r)) o.x += dx; else if (dx && dy === 0) { for (const s of [-1, 1]) if (free(o.x + dx, o.y + s * 5, r)) { o.y += s * min(1, abs(dx)); break; } } if (dy && free(o.x, o.y + dy, r)) o.y += dy; else if (dy && dx === 0) { for (const s of [-1, 1]) if (free(o.x + s * 5, o.y + dy, r)) { o.x += s * min(1, abs(dy)); break; } } }
  const tall = v => v === 1 || v >= 3;
  function sees(ax, ay, bx, by) { const d = hypot(bx - ax, by - ay), n = Math.ceil(d / 6); for (let i = 1; i < n; i++) if (tall(blk(ax + (bx - ax) * i / n, ay + (by - ay) * i / n))) return false; return true; }
  const alive = () => G.P.filter(p => !p.dead && !p.down);

  // ------------------------------------------------------------------ effetti (chi ospita li manda anche all'altra persona)
  function fx(k, x, y, a, b, c) { if (G.net === "host" && G.ev.length < 60) G.ev.push([k, round(x), round(y), a, b, c]); show(k, x, y, a, b, c); }
  function bits(x, y, n, col, v = 60, l = .45) { if (G.FX.length > 260) return; for (let i = 0; i < n; i++) { const a = random() * TAU, s = v * (.3 + random()); G.FX.push({ x, y, vx: cos(a) * s, vy: sin(a) * s - 14, l: l * (.5 + random()), c: col, s: random() < .35 ? 2 : 1 }); } }
  function show(k, x, y, a, b, c) {
    if (k === "hit") bits(x, y, 3, a || "#fff", 50, .25);
    else if (k === "die") { const E = EN[a]; if (!E) return; bits(x, y - 6, E.boss ? 70 : 11, E.c, E.boss ? 130 : 65, E.boss ? 1 : .5); bits(x, y - 6, 4, "#fff", 40); if (G.TX.length < 26) G.TX.push({ x, y: y - 14, s: "+" + b, c: "#ffd35c", l: .7 }); SFX("nightmare-colpito", .35); if (E.boss) { G.shake = 9; SFX("lab-cannone", .8); } }
    else if (k === "boom") { G.FX.push({ ring: 1, x, y, r: 4, R: a, l: .35, m: .35, c: b || "#ffb45c" }); bits(x, y, 26, b || "#ffb45c", a * 2.200, .5); bits(x, y, 10, "#fff", a * 1.500, .3); G.shake = max(G.shake, 5); SFX("lab-cannone", .5); }
    else if (k === "arc") G.FX.push({ arc: a, l: .16, m: .16, c: b });
    else if (k === "beam") { G.FX.push({ beam: [x, y, a, b], l: .2, m: .2, c }); G.shake = max(G.shake, 3); }
    else if (k === "txt") G.TX.push({ x, y, s: String(a).slice(0, 40), c: /^#[0-9a-f]{6}$/i.test(b) ? b : "#fff", l: 1.300 });
    else if (k === "shot") { const p = G.P[+a], id = b; if (p && W[id]) { p.aim = +c || 0; spawnShots(p, id, 0, true); } }
    else if (k === "eb") G.EB.push({ x, y, vx: +a || 0, vy: +b || 0, l: 3, cos: G.net === "guest" });
    else if (k === "ring") G.FX.push({ ring: 1, x, y, r: 6, R: a, l: .5, m: .5, c: b });
    else if (k === "say") say(String(a).slice(0, 60), String(b || "").slice(0, 90), 3.200, typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : undefined);
    else if (k === "sfx") SFX(String(a), +b || .5);
    else if (k === "pow") { const P = POW[a]; if (P) { bits(x, y, 24, P.c, 80, .6); say(P.n, P.t, 2.600, P.c); SFX("nightmare-raccolto", .7); } }
  }

  // ------------------------------------------------------------------ armi
  const gm = w => GR[w.u].m, ROF = { t: 0 };
  function fire(p, cosm) {
    const w = p.w[p.cur]; if (!w || p.down || p.dead || p.ft > 0 || p.rl > 0) return; const D = W[w.id];
    if (w.a <= 0) { reload(p); return; }
    p.ft = D.r; w.a--; p.flash = .05; const u = w.u, ox = p.x + cos(p.aim) * 9, oy = p.y - 5 + sin(p.aim) * 9;
    if (p.i === me) { SFX(D.k === "beam" || D.k === "hole" ? "lab-cannone" : D.k === "box" || w.id === "mela" ? "lab-lancio" : "nightmare-sparo", D.r < .1 ? .14 : .3); if (D.k === "beam" || w.id === "millikan") G.shake = max(G.shake, 2); }
    if (w.a <= 0) reload(p);
    if (D.k === "arc") { if (cosm) return; let from = { x: ox, y: oy }, left = D.hop, pts = [round(ox), round(oy)]; const seen = new Set();
      while (left-- > 0) { let best = null, bd = seen.size ? 62 : 150; for (const e of G.E) { if (seen.has(e)) continue; const d = hypot(e.x - from.x, e.y - 6 - from.y); if (!seen.size && abs(ang(atan2(e.y - 6 - oy, e.x - ox) - p.aim)) > .6) continue; if (d < bd && sees(from.x, from.y, e.x, e.y)) { bd = d; best = e; } } if (!best) break; seen.add(best); pts.push(round(best.x), round(best.y - 6)); from = { x: best.x, y: best.y - 6 }; }
      if (pts.length < 4) pts.push(round(ox + cos(p.aim) * 50), round(oy + sin(p.aim) * 50)); fx("arc", 0, 0, pts, GR[u].col || D.col); let i = 0; for (const e of seen) harm(e, D.m * gm(w) * .92 ** i++, p, 0, 0); return; }
    if (D.k === "beam") { if (cosm) return; let d = 0; const cx = cos(p.aim), cy = sin(p.aim); while (d < 340 && !tall(blk(ox + cx * d, oy + cy * d))) d += 4; fx("beam", ox, oy, round(ox + cx * d), round(oy + cy * d), GR[u].col || D.col);
      for (const e of G.E.slice()) { const ex = e.x - ox, ey = e.y - 6 - oy, t = ex * cx + ey * cy; if (t > 0 && t < d && abs(ex * cy - ey * cx) < EN[e.t].r + 5) harm(e, D.m * gm(w), p, cx * 60, cy * 60); } return; }
    spawnShots(p, w.id, u, cosm);
    if (G.net === "host" && G.ev.length < 60) G.ev.push(["shot", 0, 0, p.i, w.id, +p.aim.toFixed(2)]);
  }
  const ang = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
  function shotCol(p, id, u) { const v = p.i === me && !u && id === "laser" ? val("colpi") : null; return v ? (v.c === "arco" ? pick(KX.ARCO) : v.c) : GR[u].col || W[id].col; }
  function spawnShots(p, id, u, cosm) { const D = W[id]; if (!D.v || G.B.length > 220) return; const ox = p.x + cos(p.aim) * 9, oy = p.y - 5 + sin(p.aim) * 9;
    for (let i = 0; i < D.n1; i++) { const a = p.aim + (D.n1 > 1 ? (i / (D.n1 - 1) - .5) * D.a * 1.600 : 0) + (random() - .5) * D.a, v = D.v * (D.n1 > 1 ? .85 + random() * .3 : 1); G.B.push({ x: ox, y: oy, vx: cos(a) * v, vy: sin(a) * v, l: D.l * (D.fz ? .7 + random() * .5 : 1), k: D.k || "", id, m: D.m * GR[u].m, p: D.p || 1, o: p.i, c: shotCol(p, id, u), cos: cosm, h: null }); } }
  function reload(p) { const w = p.w[p.cur], D = W[w.id]; if (p.rl > 0 || w.a >= D.g || w.s <= 0) { if (w.s <= 0 && w.a <= 0 && p.i === me && !(p.dry > G.t)) { p.dry = G.t + 2; G.TX.push({ x: p.x, y: p.y - 26, s: "munizioni finite", c: "#ff8d97", l: 1.200 }); if (G.net !== "guest") { const i = p.w.findIndex(q => q.a > 0 || q.s > 0); if (i >= 0) { p.cur = i; p.rl = 0; } } } return; } p.rl = D.rl * (p.pk.mano ? .5 : 1); p.rm = p.rl; }
  const refill = p => { for (const w of p.w) { w.s = W[w.id].s; w.a = W[w.id].g; } };

  // danni ai concetti
  // la difficoltà sale un poco a ogni ondata: vita, numero, passo, danni, teoremi (dalla 7) e capi in coppia (dalla 20)
  const hpOf = w => max(42 + 21 * (w - 1) + 1.9 * (w - 1) ** 2, 300 * 1.105 ** (w - 10)), manyOf = w => min(5 + 2.4 * w + .16 * w * w, 100), paceOf = w => 27 + min(1.6 * w + .07 * w * w, 42), hurtOf = w => 11 + .9 * min(w, 30), eliteOf = w => w < 7 ? 0 : min(.35, .06 + .025 * (w - 7));
  function pay(p, n) { n = round(n * (G.x2 > 0 ? 2 : 1) * (p.pk.borsa ? 1.250 : 1) * (p.bonus ? 1.100 : 1)); p.cfu += n; return n; }
  function harm(e, d, p, kx, ky) {
    if (e.hp <= 0) return; const E = EN[e.t]; if (G.zero > 0 && !E.boss) d = e.hp; else if (G.zero > 0) d *= 3;
    e.hp -= d; e.fl = .07; if (!E.boss) { const m = e.t === "mat" ? .3 : 1; e.kx += kx * m; e.ky += ky * m; }
    e.pt = (e.pt || 0) + min(d, e.hp + d) / e.mh; if (p && e.pt > .34 && e.hp > 0) { e.pt = 0; pay(p, E.boss ? 60 : 10); }
    if (e.hp <= 0) kill(e, p);
  }
  function kill(e, p, quiet) {
    const E = EN[e.t], i = G.E.indexOf(e); if (i < 0) return; G.E.splice(i, 1); let got = 0; if (p) { got = pay(p, 45 + E.v * (E.boss ? 1 : 1.500) + (e.el ? 40 : 0)); p.kills++; } G.kills++; G.score += E.v * (1 + floor(G.wave / 5)); fx("die", e.x, e.y, e.t, got || E.v);
    if (E.split && !e.small) for (let k = 0; k < E.split; k++) spawn("eps", e.x + (k - 1) * 6, e.y, .5);
    if (E.boss) { drop(e.x, e.y, "ammo"); for (const q of G.P) pay(q, 600); } else if (!quiet && random() < .026 && G.IT.length < 3) drop(e.x, e.y);
  }
  let bag = [];
  function drop(x, y, k) { if (!k) { if (!bag.length) bag = Object.keys(POW).sort(() => random() - .5); k = bag.pop(); } G.IT.push({ id: G.id++, k, x, y, l: 22 }); }
  function take(it, p) { fx("pow", it.x, it.y, it.k); if (it.k === "nuke") { for (const e of G.E.slice()) EN[e.t].boss ? harm(e, e.mh * .25, p, 0, 0) : kill(e, null, 1); for (const q of G.P) pay(q, 400); } if (it.k === "ammo") G.P.forEach(refill); if (it.k === "x2") G.x2 = 25; if (it.k === "zero") G.zero = 15; if (it.k === "abs") G.abs = 12; }
  function blast(x, y, r, d, p, c) { fx("boom", x, y, r, c); for (const e of G.E.slice()) { const q = hypot(e.x - x, e.y - 6 - y); if (q < r + EN[e.t].r) harm(e, d * (1 - .5 * q / (r + 9)), p, (e.x - x) / (q + 1) * 130, (e.y - y) / (q + 1) * 130); } }

  // ------------------------------------------------------------------ ondate
  function spawn(t, x, y, k = 1) { const E = EN[t], two = G.P.length > 1 ? 1.350 : 1, mh = hpOf(G.wave) * E.h * k * two * (E.boss ? .62 : 1); const e = { id: G.id++, t, x, y, hp: mh, mh, a: random() * 4, s: min(74, paceOf(G.wave) * E.s * (.9 + random() * .2)), cd: .5, kx: 0, ky: 0, fz: 0, fl: 0, up: k === 1 ? .7 : 0, sc: 2 + random() * 2, ph: 0, small: k < 1 }; if (k === 1 && !E.boss && t !== "eps" && random() < eliteOf(G.wave)) { e.el = 1; e.hp = e.mh = mh * 2.200; } G.E.push(e); return e; }
  function startWave() {
    G.wave++; const w = G.wave, two = G.P.length > 1 ? 1.600 : 1, n = round(manyOf(w) * two), bag = ["int", "int", "int"]; if (w > 1) bag.push("der", "der"); if (w > 2) bag.push("sum"); if (w > 3) bag.push("nab"); if (w > 4) bag.push("eps", "eps"); if (w > 5) bag.push("mat"); if (w > 6) bag.push("lim", "sum"); if (w > 9) bag.push("mat", "nab", "der"); if (w > 13) bag.push("mat", "der", "lim"); if (w > 18) bag.push("mat", "nab", "sum");
    G.q = Array.from({ length: n }, () => pick(bag)); G.boss = 0; if (w % 5 === 0) { G.q = G.q.slice(0, n * .55 | 0); G.q.splice(3, 0, BOSS[(w / 5 - 1) % 4]); if (w >= 20) G.q.splice(min(G.q.length, 16), 0, BOSS[(w / 5) % 4]); }
    G.ph = "fight"; G.sp = .6; for (const p of G.P) if (p.dead || p.down) { p.dead = false; p.down = 0; p.hp = p.mx; const q = alive()[0]; if (q) { p.x = q.x; p.y = q.y; } p.inv = 3; if (p.w.length === 0) p.w = [weap("laser")]; }
    fx("say", 0, 0, "Ondata " + w, w === 7 ? "Attenzione ai teoremi: cerchio d'oro, vita più che doppia" : WAVES[(w - 1) % WAVES.length]); fx("sfx", 0, 0, "lab-scatola", .6);
  }
  const maxAlive = () => min(CW < 700 ? 28 : 40, 18 + G.wave * 2) + (G.P.length > 1 ? 8 : 0);
  function waves(dt) {
    if (G.ph === "rest") { G.rt -= dt; if (G.rt <= 0) startWave(); return; }
    G.sp -= dt; if (G.q.length && G.sp <= 0 && G.E.length < maxAlive()) {
      G.sp = max(.16, 1.500 - G.wave * .075) * (.6 + random() * .8) / (G.P.length > 1 ? 1.350 : 1); const t = G.q.shift(), tg = alive()[0] ? pick(alive()) : G.P[0];
      const S = SPAWN.filter(s => G.open[s.r]).map(s => [hypot(s.x - tg.x, s.y - tg.y), s]).filter(([d]) => d > 70).sort((a, b) => a[0] - b[0]).slice(0, 5); const s = S.length ? pick(S)[1] : pick(SPAWN.filter(s => s.r === 4)); const e = spawn(t, s.x, s.y); bitsAt(s);
      if (EN[t].boss) { G.boss = e.id; fx("say", 0, 0, EN[t].n, EN[t].q, "#ff7d86"); fx("sfx", 0, 0, "nightmare-danno", .8); }
      if (t === "eps") for (let i = 0; i < 3; i++) spawn("eps", s.x + (random() - .5) * 8, s.y + (random() - .5) * 8, 1);
    }
    if (!G.q.length && !G.E.length) { G.ph = "rest"; G.rt = 15; G.score += 60 * G.wave; for (const p of G.P) { p.cfu += 100 + 20 * G.wave; if (p.down) { p.down = 0; p.hp = p.mx; p.inv = 2; } } fx("say", 0, 0, "Ondata superata", `+${100 + 20 * G.wave} CFU. Quindici secondi per comprare`, "#9be36f"); fx("sfx", 0, 0, "giusto", .6); }
  }
  const bitsAt = s => fx("ring", s.x, s.y, 14, "#a45cff");

  // strada verso la mucca più vicina: distanze sulla griglia, ricalcolate quattro volte al secondo
  const QF = new Int32Array(MW * MH);
  function field() { const f = G.f || (G.f = new Int16Array(MW * MH)); f.fill(-1); let h = 0, t = 0; const S = alive().map(p => [p.x, p.y]); if (G.CL) { S.length = 0; S.push([G.CL.x, G.CL.y]); } for (const [x, y] of S) { const k = floor(y / T) * MW + floor(x / T); if (f[k] < 0) { f[k] = 0; QF[t++] = k; } }
    while (h < t) { const k = QF[h++], d = f[k] + 1; for (const o of [1, -1, MW, -MW]) { const n = k + o; if (n >= 0 && n < f.length && f[n] < 0 && !G.g[n]) { f[n] = d; QF[t++] = n; } } } }
  function steer(e) { const i = floor(e.x / T), j = floor(e.y / T), f = G.f, k = j * MW + i; let b = f[k] < 0 ? 9999 : f[k], bi = i, bj = j; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const n = (j + dy) * MW + i + dx, v = f[n]; if (v == null || v < 0) continue; if (dx && dy && (G.g[j * MW + i + dx] || G.g[(j + dy) * MW + i])) continue; if (v + (dx && dy ? .4 : 0) < b) { b = v + (dx && dy ? .4 : 0); bi = i + dx; bj = j + dy; } } return [(bi + .5) * T - e.x, (bj + .5) * T - e.y]; }

  function enemies(dt0) {
    G.ff -= dt0; if (G.ff <= 0 || !G.f) { G.ff = .25; field(); } const dt = dt0 * (G.slow > 0 ? .22 : 1), L = alive(), cell = new Map();
    for (const e of G.E) { const k = (e.x >> 4) + (e.y >> 4) * 64; (cell.get(k) || cell.set(k, []).get(k)).push(e); }
    for (const e of G.E.slice()) {
      const E = EN[e.t]; e.fl -= dt0; if (e.up > 0) { e.up -= dt; continue; }
      if (e.fz > 0) e.fz -= dt0 * .35; const sp = e.s * (e.fz >= 1 ? 0 : 1 - e.fz * .7); e.a += dt * (sp / 9 + .5); e.cd -= dt;
      let tg = G.CL, bd = tg ? hypot(tg.x - e.x, tg.y - e.y) : 1e9; if (!tg) for (const p of L) { const d = hypot(p.x - e.x, p.y - e.y); if (d < bd) { bd = d; tg = p; } }
      let vx = 0, vy = 0; if (tg) { let [dx, dy] = bd < 64 && sees(e.x, e.y, tg.x, tg.y) && free((e.x + tg.x) / 2, (e.y + tg.y) / 2, 4) ? [tg.x - e.x, tg.y - e.y] : steer(e); const d = hypot(dx, dy) || 1; vx = dx / d * sp; vy = dy / d * sp; if (E.sh && bd < 105 && bd > 40 && sees(e.x, e.y, tg.x, tg.y)) { vx *= .1; vy *= .1; } if (bd < E.r + 5) vx = vy = 0; }
      for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) for (const o of cell.get((e.x >> 4) + gx + ((e.y >> 4) + gy) * 64) || []) if (o !== e) { const dx = e.x - o.x, dy = e.y - o.y, d = hypot(dx, dy) || .1, m = (E.r + EN[o.t].r) * .8; if (d < m) { vx += dx / d * (m - d) * 5; vy += dy / d * (m - d) * 5; } }
      // attacchi dei capi e del gradiente
      e.sc -= dt; if (E.sh && e.sc <= 0 && tg && bd < 150 && sees(e.x, e.y, tg.x, tg.y)) { e.sc = 2.300; const a = atan2(tg.y - 5 - (e.y - 8), tg.x - e.x); ebul(e.x, e.y - 8, a, 78); }
      if (E.boss && e.sc <= 0 && tg) { e.ph++; const a0 = atan2(tg.y - e.y, tg.x - e.x); if (e.ph % 3 === 0) { e.sc = 2.600; for (let i = 0; i < 14; i++) ebul(e.x, e.y - 18, i / 14 * TAU + e.ph, 62); } else if (e.ph % 3 === 1) { e.sc = 2; e.kx = cos(a0) * 300; e.ky = sin(a0) * 300; fx("ring", e.x, e.y, 24, E.c); } else { e.sc = 2.200; if (e.t === "riem" || e.t === "oral") for (let i = 0; i < 3; i++) { if (G.E.length < maxAlive()) spawn("der", e.x + (i - 1) * 8, e.y, .8); } else for (let i = -2; i <= 2; i++) ebul(e.x, e.y - 18, a0 + i * .22, 92); } }
      vx += e.kx; vy += e.ky; e.kx *= .02 ** dt0; e.ky *= .02 ** dt0; const l = hypot(vx, vy), mxv = E.boss ? 330 : 260; if (l > mxv) { vx *= mxv / l; vy *= mxv / l; } move(e, vx * dt0 * (G.slow > 0 && !(e.kx || e.ky) ? .22 : 1), vy * dt0 * (G.slow > 0 && !(e.kx || e.ky) ? .22 : 1), 4);
      if (e.fz > 0 && E.boss) e.fz = min(e.fz, .5);
      for (const p of L) if (e.cd <= 0 && hypot(p.x - e.x, p.y - e.y) < E.r + 7) { e.cd = .85; damage(p, hurtOf(G.wave) * E.d, e); }
    }
  }
  function ebul(x, y, a, v) { const vx = round(cos(a) * v), vy = round(sin(a) * v); if (G.net === "host" && G.ev.length < 90) G.ev.push(["eb", round(x), round(y), vx, vy]); G.EB.push({ x, y, vx, vy, l: 3 }); }
  function damage(p, d) { if (p.inv > 0 || p.sh > 0 || G.abs > 0 || p.down || p.dead) return; p.hp -= d; p.hurt = 0; p.inv = .4; p.red = .15; fx("hit", p.x, p.y - 8, "#ff4a5e"); if (p.i === me) { G.shake = max(G.shake, 4); SFX("nightmare-danno", .5); }
    if (p.hp > 0) return; p.hp = 0; if (p.pk.fenice) { p.pk.fenice = 0; p.hp = p.mx; p.inv = 3; fx("txt", p.x - 30, p.y - 30, "appello straordinario!", "#ffd35c"); fx("ring", p.x, p.y, 60, "#ffd35c"); for (const e of G.E) { const q = hypot(e.x - p.x, e.y - p.y); if (q < 80) { e.kx += (e.x - p.x) / (q + 1) * 260; e.ky += (e.y - p.y) / (q + 1) * 260; } } return; }
    p.rl = 0; if (G.P.length > 1) { p.down = 25; p.rev = 0; fx("say", 0, 0, (p.name || "Una mucca") + " è a terra", "Resta vicino per rialzarla", "#ff7d86"); } else p.dead = true; if (!alive().length) finish(); }

  // ------------------------------------------------------------------ acquisti, abilità, oggetti sulla mappa
  function near(p) { if (p.down || p.dead) return null; let best = null, bd = 30; DOORS.forEach((d, i) => { if (G.dr[i] || !(G.open[d.a] || G.open[d.b])) return; const q = hypot(max(0, abs(p.x - d.cx) - d.w * 8), max(0, abs(p.y - d.cy) - d.h * 8)); if (q < 16 && q < bd) { bd = q; best = { k: "door", i, c: d.c, s: "Apri: " + RM[G.open[d.a] ? d.b : d.a].n }; } });
    const b = BOXES[G.bx.i], q = hypot(p.x - b.x, p.y - b.y); if (q < 28 && G.open[b.r]) { if (!G.bx.st) best = { k: "box", c: 950, s: "Scatola a sorpresa" }; else if (G.bx.st < 0 && G.bx.who === p.i) best = { k: "take", c: 0, s: "Prendi: " + (W[G.bx.id] || {}).n }; } STN.forEach((t, i) => { if (!G.open[t.r]) return; const q = hypot(p.x - t.x, p.y - t.y); if (q < (t.k === "up" ? 30 : 25) && q < bd) { bd = q; best = Object.assign({ k: "st", i }, offer(p, t)); } }); return best; }
  // che cosa propone una postazione a p: s testo, c prezzo, no: perché adesso non si può
  function offer(p, t) {
    const D = stDef(t), w = p.w[p.cur], full = v => v.s >= W[v.id].s && v.a >= W[v.id].g;
    if (t.k === "w") { const h = p.w.find(v => v.id === t.id); return !h ? { s: D.n, c: D.c } : full(h) ? { s: D.n, c: 0, no: "scorta piena" } : { s: "Munizioni: " + D.n, c: round(ammoC(h) * .06) * 10 }; }
    if (t.k === "pk") return { s: D.n, c: D.c, no: p.pk[t.id] ? "ce l'hai già" : "" };
    if (t.k === "ab") return { s: D.n, c: D.c, no: p.ab === t.id ? "ce l'hai già" : "" };
    if (t.k === "ammo") return w.s === Infinity ? { s: D.n, c: 0, no: "quest'arma non finisce mai" } : { s: "Copia munizioni", c: ammoC(w), no: full(w) ? "scorta piena" : "" };
    if (t.k === "heal") return { s: D.n, c: D.c, no: p.hp >= p.mx ? "sei già in forma" : "" };
    if (t.k === "power") return { s: "Accendi la corrente", c: 0, no: G.pw ? "già accesa" : "" };
    if (t.k === "up") { const n = GR[w.u + 1]; return { s: n ? n.n + ": " + W[w.id].n : D.n, c: n ? n.c : 0, no: !G.pw ? "serve la corrente dal Laboratorio laser" : n ? "" : "arma già al massimo" }; }
    const v = G.tr[t.id]; return { s: D.n, c: D.c, no: D.pw && !G.pw ? "serve la corrente" : v > 0 ? "in funzione" : v < 0 ? "si ricarica: " + Math.ceil(-v) + " s" : "" };
  }
  const inside = r => STN.filter(t => t.r === r).map(t => stDef(t).n).join(", ");
  function sell(p, t) {
    if (t.k === "w") give(p, t.id);
    if (t.k === "pk") { p.pk[t.id] = 1; if (t.id === "latte") { p.mx = 150; p.hp = 150; } }
    if (t.k === "ab") { p.ab = t.id; p.cd = 0; }
    if (t.k === "ammo") { const w = p.w[p.cur]; w.s = W[w.id].s; w.a = W[w.id].g; p.rl = 0; }
    if (t.k === "heal") p.hp = p.mx;
    if (t.k === "up") { const w = p.w[p.cur]; w.u++; w.a = W[w.id].g; p.rl = 0; fx("ring", t.x, t.y - 10, 46, GR[w.u].col); fx("txt", p.x, p.y - 30, GR[w.u].n, GR[w.u].col); }
    if (t.k === "power") { G.pw = 1; fx("say", 0, 0, "Corrente tornata", "Acceleratore e griglia laser sono accesi", "#ffd35c"); fx("ring", t.x, t.y, 90, "#ffd35c"); fx("sfx", 0, 0, "lab-scatola", .7); }
    if (t.k === "trap") { G.tr[t.id] = TON; fx("say", 0, 0, TRP[t.id].n, "Attira qui i concetti", TRP[t.id].col); }
  }
  function traps(dt) {
    let hit = false; G.tk -= dt; if (G.tk <= 0) { G.tk = .25; hit = true; }
    for (const id in TRP) { const v = G.tr[id]; if (v < 0) G.tr[id] = min(0, v + dt); if (!(v > 0)) continue; G.tr[id] = v - dt > 0 ? v - dt : -TCD; if (!hit) continue; const D = TRP[id], L = G.E.filter(e => !(e.up > 0) && roomAt(e.x, e.y) === D.r), h = hpOf(G.wave);
      if (id === "laser") for (const e of L) harm(e, h * (EN[e.t].boss ? .35 : .2), null, 0, 0);
      if (id === "azoto") for (const e of L) { e.fz = 1.200; harm(e, h * .03, null, 0, 0); e.fl = 0; }
      if (id === "mele") for (let i = 0; i < 2 && L.length; i++) { const e = pick(L), x = e.x, y = e.y; fx("ring", x, y, 18, D.col); fx("hit", x, y - 6, D.col); for (const o of L) if (hypot(o.x - x, o.y - y) < 20) harm(o, h * .4, null, 0, 0); } }
  }
  function give(p, id) { const h = p.w.find(w => w.id === id); if (h) { h.a = W[id].g; h.s = W[id].s; p.cur = p.w.indexOf(h); } else if (p.w.length < (p.pk.tasca ? 3 : 2)) { p.w.push(weap(id)); p.cur = p.w.length - 1; } else p.w[p.cur] = weap(id); p.rl = 0; p.ft = .2; }
  const ammoC = w => round((W[w.id].c || 1400) * .32 * (1 + w.u * .5) / 10) * 10;
  // k: use (porta, scatola o postazione vicina) skill reload swap — torna true se riesce
  function act(p, k, id) {
    if (!p || G.over || p.dead) return false; const buy = c => { if (p.cfu < c) { if (p.i === me) SFX("sbagliato", .4); return false; } p.cfu -= c; if (p.i === me) SFX("nightmare-raccolto", .5); return true; };
    if (k === "swap") { const n = id != null ? +id : (p.cur + 1) % p.w.length; if (p.w[n] && n !== p.cur) { p.cur = n; p.rl = 0; p.ft = .15; } return true; }
    if (k === "reload") { reload(p); return true; }
    if (p.down) return false;
    if (k === "use") { const n = near(p); if (!n) return false; if (n.k === "door" && buy(n.c)) { const q = G.open[DOORS[n.i].a] ? DOORS[n.i].b : DOORS[n.i].a; openDoor(n.i); fx("say", 0, 0, RM[q].n, inside(q).slice(0, 90), 4); } if (n.k === "st") { if (n.no) { if (p.i === me) SFX("sbagliato", .4); return false; } if (!buy(n.c)) return false; sell(p, STN[n.i]); return true; } if (n.k === "box" && buy(n.c)) { const pool = Object.keys(W).filter(q => q !== "laser" && !p.w.some(w => w.id === q)); G.bx.st = 2.200; G.bx.who = p.i; G.bx.id = pick(pool.concat("feyn", p.w.some(w => w.id === "feyn") ? [] : "feyn").filter(q => !p.w.some(w => w.id === q)).concat(pool)); fx("sfx", 0, 0, "lab-scatola", .7); } if (n.k === "take") { give(p, G.bx.id); boxDone(); } return true; }
    if (k === "skill") return skill(p);
    return false;
  }
  function boxDone() { G.bx.st = 0; G.bx.id = ""; if (++G.bx.n % 4 === 0) { const o = BOXES.map((b, i) => i).filter(i => i !== G.bx.i && G.open[BOXES[i].r]); if (o.length) { const b = BOXES[G.bx.i]; fx("ring", b.x, b.y, 30, "#a45cff"); G.bx.i = pick(o); fx("say", 0, 0, "La scatola ha fatto tunnel", "Ora è in: " + RM[BOXES[G.bx.i].r].n, "#c59bff"); } } }
  function openDoor(i, quiet) { const d = DOORS[i]; if (G.dr[i]) return; G.dr[i] = true; G.open[d.a] = G.open[d.b] = true; for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) G.g[y * MW + x] = 0; if (!quiet) { fx("boom", d.cx, d.cy, 18, "#c99a5e"); } if (!G.open[BOXES[G.bx.i].r]) { const r = BOXES.findIndex(b => b.r === d.a || b.r === d.b); if (r >= 0 && G.net !== "guest") G.bx.i = r; } }
  function skill(p) {
    const A = AB[p.ab]; if (!A || p.cd > 0 || p.down) return false; p.cd = A.cd * (p.bonus === 2 ? .85 : 1); fx("sfx", 0, 0, "mimi-tunnel", .6);
    if (p.ab === "tunnel") { const m = hypot(p.in.x, p.in.y), a = m > .2 ? atan2(p.in.y, p.in.x) : p.aim; let bx = p.x, by = p.y; for (let d = 8; d <= 92; d += 4) { const x = p.x + cos(a) * d, y = p.y + sin(a) * d, r = roomAt(x, y); if (free(x, y, 5) && (r < 0 || G.open[r])) { bx = x; by = y; } } fx("ring", p.x, p.y, 16, "#c59bff"); p.x = bx; p.y = by; p.inv = .6; p.tp = 1; fx("ring", bx, by, 22, "#c59bff"); }
    if (p.ab === "meiss") { fx("ring", p.x, p.y, 84, "#6fd0ff"); for (const e of G.E.slice()) { const d = hypot(e.x - p.x, e.y - p.y); if (d < 92) { harm(e, 40 + hpOf(G.wave) * .3, p, (e.x - p.x) / (d + 1) * 330, (e.y - p.y) / (d + 1) * 330); } } }
    if (p.ab === "dilat") { G.slow = 5; fx("ring", p.x, p.y, 160, "#ffe56b"); }
    if (p.ab === "clone") { G.CL = { x: p.x, y: p.y, l: 7, i: p.i, dir: p.dir }; p.inv = .8; }
    if (p.ab === "higgs") { p.sh = 5; fx("ring", p.x, p.y, 30, "#ffd35c"); }
    return true;
  }

  // ------------------------------------------------------------------ passo del gioco
  function walk(p, dt) { let { x, y } = p.in, m = hypot(x, y); if (p.down || p.dead) m = 0; p.mv = m > .15 ? 1 : 0; if (!p.mv) return; if (m > 1) { x /= m; y /= m; } let sp = 78 * (p.pk.caffe ? 1.220 : 1); for (const e of G.E) if (EN[e.t].slow && !(e.up > 0) && hypot(e.x - p.x, e.y - p.y) < 40) { sp *= .62; break; } if (p.rl > 0) sp *= .92; move(p, x * sp * dt, y * sp * dt, 4.500); p.step += dt * 9 * min(1, m); if (!p.in.f) p.aim = atan2(y, x); }
  function face(p) { const a = ang(p.aim); p.dir = abs(a) < PI / 4 ? "r" : abs(a) > PI * 3 / 4 ? "l" : a > 0 ? "d" : "u"; }
  function target(p) { let b = null, bd = 175; for (const e of G.E) { if (e.up > .3) continue; const d = hypot(e.x - p.x, e.y - p.y) - (EN[e.t].boss ? 10 : 0); if (d < bd && sees(p.x, p.y - 5, e.x, e.y - 5)) { bd = d; b = e; } } return b; }
  function aimAt(p) { if (p.in.a != null) p.aim = p.in.a; else if (p.in.f) { const e = target(p); if (e) p.aim = atan2(e.y - 7 - (p.y - 5), e.x - p.x); } }
  function bullets(dt) {
    for (let i = G.B.length - 1; i >= 0; i--) { const b = G.B[i]; b.l -= dt; let dead = b.l <= 0; const n = 2; for (let s = 0; s < n && !dead; s++) { const nx = b.x + b.vx * dt / n, ny = b.y + b.vy * dt / n;
        if (tall(blk(nx, ny + 4))) { if (b.k === "bounce") { if (tall(blk(nx, b.y + 4))) b.vx *= -1; else b.vy *= -1; b.h = null; continue; } if (b.k === "box" || b.k === "hole") { b.vx = b.vy = 0; continue; } dead = true; if (!b.cos) show("hit", nx, ny, b.c); break; } b.x = nx; b.y = ny;
        if (b.k === "box" || b.k === "hole") continue;
        for (const e of G.E) { const E = EN[e.t]; if (e.hp <= 0 || b.h && b.h.includes(e.id) || abs(e.x - b.x) > E.r + 3 || abs(e.y - (E.boss ? 18 : 8) - b.y) > E.r + (E.boss ? 12 : 5)) continue; if (b.cos) { dead = b.p <= 1; if (!dead) (b.h = b.h || []).push(e.id); bits(b.x, b.y, 2, b.c, 40, .2); break; } (b.h = b.h || []).push(e.id); const kb = W[b.id].kb || 26, v = hypot(b.vx, b.vy) || 1; if (W[b.id].fz) e.fz = min(1.300, e.fz + .11); bits(b.x, b.y, 2, b.c, 45, .22); harm(e, b.m, G.P[b.o], b.vx / v * kb, b.vy / v * kb); if (--b.p <= 0) dead = true; break; } }
      if (b.k === "box" || b.k === "hole") { b.vx *= .05 ** dt; b.vy *= .05 ** dt; if (dead && !b.cos) { if (b.k === "hole") G.HO.push({ x: b.x, y: b.y, l: 2.600, m: b.m, o: b.o }); else if (random() < .5) { fx("txt", b.x - 12, b.y - 16, "non vivo", "#ff8d97"); blast(b.x, b.y, 52, b.m, G.P[b.o], "#ffb45c"); } else { fx("txt", b.x - 8, b.y - 16, "miao", "#9be36f"); G.CA.push({ x: b.x, y: b.y, l: 9, m: b.m * .5, o: b.o, cd: 0 }); } } }
      if (dead) G.B.splice(i, 1); }
    for (let i = G.EB.length - 1; i >= 0; i--) { const b = G.EB[i], s = G.slow > 0 ? .25 : 1; b.x += b.vx * dt * s; b.y += b.vy * dt * s; b.l -= dt; let dead = b.l <= 0 || tall(blk(b.x, b.y + 4)); if (!dead) for (const p of G.P) if (!p.dead && !p.down && abs(p.x - b.x) < 7 && abs(p.y - 7 - b.y) < 9) { if (!b.cos) damage(p, hurtOf(G.wave) * .75); dead = true; break; } if (dead) G.EB.splice(i, 1); }
  }
  function things(dt) {
    for (const h of G.HO) { h.l -= dt; const p = G.P[h.o]; for (const e of G.E.slice()) { const dx = h.x - e.x, dy = h.y - e.y, d = hypot(dx, dy); if (d < 92) { const f = EN[e.t].boss ? .15 : 1; e.kx += dx / (d + 6) * 640 * dt * f; e.ky += dy / (d + 6) * 640 * dt * f; if (d < 22) harm(e, h.m * dt * 2, p, 0, 0); } } if (h.l <= 0) blast(h.x, h.y, 46, h.m, p, "#ff9a3c"); } G.HO = G.HO.filter(h => h.l > 0);
    for (const c of G.CA) { c.l -= dt; c.cd -= dt; let b = null, bd = 220; for (const e of G.E) { const d = hypot(e.x - c.x, e.y - c.y); if (d < bd) { bd = d; b = e; } } if (b) { const [dx, dy] = [b.x - c.x, b.y - c.y]; c.f = dx < 0; c.x += dx / (bd + 1) * 120 * dt; c.y += dy / (bd + 1) * 120 * dt; if (bd < EN[b.t].r + 6 && c.cd <= 0) { c.cd = .3; harm(b, c.m, G.P[c.o], dx * 4, dy * 4); fx("hit", b.x, b.y - 6, "#fff"); } } } G.CA = G.CA.filter(c => c.l > 0);
    if (G.CL) { G.CL.l -= dt; if (G.CL.l <= 0) { const c = G.CL; G.CL = null; blast(c.x, c.y, 58, 60 + hpOf(G.wave) * .8, G.P[c.i], "#8ff0ff"); } }
    for (const it of G.IT) { it.l -= dt; for (const p of alive()) if (it.l > 0 && hypot(p.x - it.x, p.y - it.y) < 15) { it.l = 0; take(it, p); } } G.IT = G.IT.filter(i => i.l > 0);
    traps(dt);
    if (G.bx.st > 0) { G.bx.st -= dt; if (G.bx.st <= 0) G.bx.st = -9; } else if (G.bx.st < 0) { G.bx.st += dt; if (G.bx.st >= 0) boxDone(); }
    for (const k of ["x2", "zero", "abs", "slow"]) if (G[k] > 0) G[k] -= dt;
  }
  function tickP(p, dt) { p.ft -= dt; p.inv -= dt; p.sh -= dt; p.cd = max(0, p.cd - dt); p.flash -= dt; if (p.red > 0) p.red -= dt; p.hurt += dt; if (p.rl > 0) { p.rl -= dt; if (p.rl <= 0) { const w = p.w[p.cur], n = min(W[w.id].g - w.a, w.s); w.a += n; w.s -= n; p.rl = 0; } } }
  function update(dt) {
    G.t += dt; for (const p of G.P) { tickP(p, dt); if (p.dead) continue;
      if (p.down) { p.down -= dt; const q = alive().find(o => hypot(o.x - p.x, o.y - p.y) < 20); if (q) { p.rev += dt * 1; if (p.rev >= 2.500) { p.down = 0; p.hp = p.mx * .6; p.inv = 2; fx("txt", p.x - 14, p.y - 26, "in piedi!", "#9be36f"); fx("sfx", 0, 0, "giusto", .5); } } else p.rev = max(0, p.rev - dt); if (p.down < 0) { p.down = 0; p.dead = true; if (!alive().length) finish(); } continue; }
      if (p.hurt > (p.pk.latte ? 2.500 : 4) && p.hp < p.mx) p.hp = min(p.mx, p.hp + dt * 28); walk(p, dt); aimAt(p); face(p); if (p.in.f) fire(p); }
    if (G.over) return; waves(dt); enemies(dt); bullets(dt); things(dt); visual(dt);
  }
  function visual(dt) { for (const f of G.FX) { f.l -= dt; if (f.vx != null) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .1 ** dt; f.vy *= .1 ** dt; } if (f.ring) f.r += (f.R - f.r) * min(1, dt * 12); } G.FX = G.FX.filter(f => f.l > 0); for (const t of G.TX) { t.l -= dt; t.y -= dt * 16; } G.TX = G.TX.filter(t => t.l > 0); G.shake = max(0, G.shake - dt * 22); if (G.msg) { G.msg.t -= dt; if (G.msg.t <= 0) G.msg = null; } }

  // ------------------------------------------------------------------ comandi: tastiera e mouse, oppure leva tonda e pulsanti
  const K = {}, MS = { x: 0, y: 0, d: false, on: false }, ST = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, FB = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
  let touch = TOUCH;
  const pads = () => { const b = CH - (CW > CH ? 20 : 34), r = CW - 16; return { stick: [88, b - 74, 50], fire: [r - 62, b - 70, 46], ab: [r - 150, b - 40, 30], swap: [r - 42, b - 164, 28], rel: [r - 126, b - 122, 25] }; };
  const usePill = () => { const w = 250, y = CH - (CW > CH ? 78 : 262); return CW > CH ? [CW / 2 - w / 2, CH - 72, w, 50] : [CW / 2 - w / 2, y, w, 48]; };
  const send = (k, id) => { if (!G || G.over) return; if (G.net === "guest") { NET.out({ t: "by", k, id }); if (k === "swap" || k === "reload") act(mine(), k, id); } else act(mine(), k, id); if (shopT) shop(shopT); };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); if (!G || G.over || G.paused || shopT) return; const x = e.clientX, y = e.clientY; touch = e.pointerType !== "mouse"; if (!touch) { MS.x = x; MS.y = y; MS.on = true; if (e.button === 0) MS.d = true; if (e.button === 2) send("skill"); return; }
    try { cv.setPointerCapture(e.pointerId); } catch { } const P = pads(), hit = q => hypot(x - q[0], y - q[1]) < q[2] + 8;
    if (near(mine())) { const u = usePill(); if (x > u[0] && x < u[0] + u[2] && y > u[1] && y < u[1] + u[3]) return send("use"); }
    if (hit(P.ab)) return send("skill"); if (hit(P.swap)) return send("swap"); if (hit(P.rel)) return send("reload");
    if (x < CW * .5 && ST.id == null) Object.assign(ST, { id: e.pointerId, x, y, dx: 0, dy: 0 }); else if (FB.id == null) Object.assign(FB, { id: e.pointerId, x: hit(P.fire) ? P.fire[0] : x, y: hit(P.fire) ? P.fire[1] : y, dx: 0, dy: 0 }); });
  cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse") { MS.x = e.clientX; MS.y = e.clientY; MS.on = true; return; } for (const s of [ST, FB]) if (s.id === e.pointerId) { s.dx = e.clientX - s.x; s.dy = e.clientY - s.y; const m = hypot(s.dx, s.dy); if (s === ST && m > 62) { s.x += s.dx * (1 - 62 / m); s.y += s.dy * (1 - 62 / m); s.dx *= 62 / m; s.dy *= 62 / m; } } });
  const upP = e => { if (e.pointerType === "mouse") { MS.d = false; return; } for (const s of [ST, FB]) if (s.id === e.pointerId) { s.id = null; s.dx = s.dy = 0; } };
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(t, upP); addEventListener("pointerup", e => { if (e.pointerType === "mouse") MS.d = false; });
  box.addEventListener("contextmenu", e => e.preventDefault());
  const calm = () => { for (const k in K) K[k] = 0; MS.d = false; ST.id = FB.id = null; ST.dx = ST.dy = 0; };
  addEventListener("blur", calm);
  addEventListener("keydown", e => { if (box.hidden || KX && KX.isOpen() || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!G || G.over) { if (k === "escape") close(); return; }
    if (k === "escape") { e.preventDefault(); if (shopT) return closeShop(); return pause(); } if (k === "p") return pause(); if (k === "b" || k === "m") return shopT ? closeShop() : shop(); if (G.paused || shopT) return;
    if (/^(arrow|w$|a$|s$|d$| $)/.test(k)) e.preventDefault(); K[k] = 1; touch = false; if (e.repeat) return;
    if (k === "e") send("use"); if (k === "r") send("reload"); if (k === "q") send("swap"); if (k === " ") send("skill"); if (/^[123]$/.test(k)) send("swap", +k - 1); });
  addEventListener("keyup", e => { K[e.key.toLowerCase()] = 0; });
  cv.addEventListener("wheel", e => { if (G && !G.paused && !shopT) send("swap"); }, { passive: true });
  function input() { const p = mine(), i = p.in; if (shopT || G.paused) { i.x = i.y = 0; i.f = false; i.a = null; return; }
    if (touch) { i.x = ST.dx / 44; i.y = ST.dy / 44; const m = hypot(i.x, i.y); if (m > 1) { i.x /= m; i.y /= m; } if (m < .16) i.x = i.y = 0; i.f = FB.id != null; i.a = i.f && hypot(FB.dx, FB.dy) > 14 ? atan2(FB.dy, FB.dx) : null; }
    else { i.x = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0); i.y = (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0); if (i.x && i.y) { i.x *= .7071; i.y *= .7071; } i.f = MS.d || !!K.j; i.a = MS.on && !K.j ? atan2(MS.y / LZ + cam.oy - (p.y - 5), MS.x / LZ + cam.ox - p.x) : null; if (!MS.on && !i.f) i.a = null; } }

  // ------------------------------------------------------------------ disegno
  const cam = { x: 0, y: 0, ox: 0, oy: 0 };
  const disc = (x, y, r, c) => { ctx.fillStyle = c; for (let d = -r; d <= r; d++) { const w = round(sqrt(r * r - d * d)); ctx.fillRect(round(x - w), round(y + d), w * 2 + 1, 1); } };
  const ringP = (x, y, r, c, t = 1) => { ctx.fillStyle = c; const n = max(8, round(r * 5)); for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.fillRect(round(x + cos(a) * r), round(y + sin(a) * r), t, t); } };
  const lineP = (x0, y0, x1, y1, c, t = 1) => { ctx.fillStyle = c; const n = max(1, Math.ceil(max(abs(x1 - x0), abs(y1 - y0)))); for (let i = 0; i <= n; i++) ctx.fillRect(round(x0 + (x1 - x0) * i / n - t / 2), round(y0 + (y1 - y0) * i / n - t / 2), t, t); };
  const tx = (s, x, y, o) => PX.text(ctx, s, x, y, o);
  let shC = null, shK = "";
  function shade(ox, oy) { // buio della notte, con un cerchio di luce a gradini intorno a ogni mucca
    if (!shC || shC.width !== VW || shC.height !== VH) { shC = PX.mk(VW, VH); } const x = shC.getContext("2d"), [r, g, b, a] = night.sh; x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, VW, VH); x.fillStyle = `rgba(${r},${g},${b},${G.pw ? a * .6 : a})`; x.fillRect(0, 0, VW, VH); x.globalCompositeOperation = "destination-out";
    const lamp = (X, Y, R) => { for (const [k, o] of [[1, .3], [.82, .4], [.62, 1]]) { x.globalAlpha = o; x.fillStyle = "#000"; const q = round(R * k); for (let d = -q; d <= q; d += 2) { const w = round(sqrt(q * q - d * d) / 2) * 2; x.fillRect(round(X) - w, round(Y) + d, w * 2, 2); } } };
    for (const p of G.P) if (!p.dead) lamp(p.x - ox, p.y - 6 - oy, 112 + (p.flash > 0 ? 12 : 0)); for (const h of G.HO) lamp(h.x - ox, h.y - oy, 40); x.globalAlpha = 1; ctx.drawImage(shC, 0, 0); }
  function gun(p) { const w = p.w[p.cur]; if (!w) return; const D = W[w.id], a = p.aim, k = p.flash > 0 ? -1 : 0, x0 = p.x + cos(a) * (4 + k), y0 = p.y - 5 + sin(a) * (4 + k), L = w.id === "laser" ? 7 : 11, x1 = x0 + cos(a) * L, y1 = y0 + sin(a) * L; lineP(x0, y0, x1, y1, INK, 5); lineP(x0, y0, x1, y1, w.u ? GR[w.u].col : "#8d86a5", 3); lineP(x0 + cos(a) * L * .55, y0 + sin(a) * L * .55, x1, y1, D.col, 2); if (p.flash > 0) { disc(x1 + cos(a) * 3, y1 + sin(a) * 3, 3, "#fff"); disc(x1 + cos(a) * 6, y1 + sin(a) * 6, 2, D.col); } }
  function drawCow(p) { const X = round(p.x), Y = round(p.y); if (p.dead) return; ctx.fillStyle = "rgba(16,8,32,.38)"; ctx.fillRect(X - 7, Y + 3, 14, 3); ctx.fillRect(X - 5, Y + 2, 10, 5);
    if (p.down) { ctx.save(); ctx.translate(X, Y); ctx.rotate(PI / 2); ctx.drawImage(cowSpr(p.v, "r", 0, "r"), -14, -20); ctx.restore(); ringP(X, Y - 4, 15, "#ff7d86"); const f = p.rev / 2.500; ctx.fillStyle = INK; ctx.fillRect(X - 13, Y - 26, 26, 5); ctx.fillStyle = f ? "#9be36f" : "#ff7d86"; ctx.fillRect(X - 12, Y - 25, round(24 * (f || p.down / 25)), 3); return; }
    if (p.inv > .5 && floor(G.t * 14) % 2) ctx.globalAlpha = .45; const f = p.mv ? floor(p.step) % 4 : 0, back = p.dir === "u"; if (back) gun(p); ctx.drawImage(cowSpr(p.v, p.dir, f, p.red > 0 ? "r" : ""), X - 14, Y - 26); ctx.globalAlpha = 1; if (!back) gun(p);
    if (p.sh > 0 || G.abs > 0) { ringP(X, Y - 8, 16 + sin(G.t * 9), p.sh > 0 ? "#ffd35c" : "#6fd0ff", 2); } if (G.P.length > 1 && p.i !== me) tx((p.name || "").slice(0, 14), X, Y - 34, { c: "#ffd35c", a: "c" }); }
  function drawEn(e) { const E = EN[e.t], S = E.boss ? 84 : 40, f = floor(e.a) % 4, X = round(e.x), Y = round(e.y); ctx.fillStyle = "rgba(16,8,32,.36)"; ctx.fillRect(X - E.r, Y + 1, E.r * 2, 3); const im = enSpr(e.t, f, e.fl > 0 ? "w" : e.fz > .5 ? "f" : ""); if (e.up > 0) { const h = round((S - 6) * (1 - e.up / .7)); if (h > 0) ctx.drawImage(im, 0, 0, S, h, X - S / 2, Y + 3 - h, S, h); return; } ctx.drawImage(im, X - S / 2, Y - S + 8); if (e.el) { ringP(X, Y + 1, E.r + 4, "#ffd35c", 2); } if (E.slow) ringP(X, Y, 40, "rgba(143,240,224,.35)"); if (e.hp < e.mh && !E.boss && (e.t === "mat" || e.el || e.fl > 0)) { ctx.fillStyle = INK; ctx.fillRect(X - 9, Y - 30, 18, 3); ctx.fillStyle = "#ff7d86"; ctx.fillRect(X - 8, Y - 29, max(1, round(16 * e.hp / e.mh)), 1); } }
  function draw() {
    const p = mine(), look = G.P.length > 1 && p.dead ? alive()[0] || p : p; cam.x += (look.x - cam.x) * .18; cam.y += (look.y - cam.y) * .18; const mw = MW * T, mh = MH * T, sk = G.shake; let ox = cl(cam.x - VW / 2, -20, max(-20, mw - VW + 20)), oy = cl(cam.y - VH * (touch && VH > VW ? .44 : .5), -30, max(-30, mh - VH + (touch ? 70 : 20))); if (VW > mw + 40) ox = (mw - VW) / 2; ox = round(ox + (sk ? (random() - .5) * sk : 0)); oy = round(oy + (sk ? (random() - .5) * sk : 0)); cam.ox = ox; cam.oy = oy;
    ctx.fillStyle = "#0b0814"; ctx.fillRect(0, 0, VW, VH); ctx.save(); ctx.translate(-ox, -oy); ctx.drawImage(mapC, 0, 0);
    // porte chiuse
    DOORS.forEach((d, i) => { if (G.dr[i]) return; const X = d.x * T, Y = d.y * T, w = d.w * T, h = d.h * T; ctx.fillStyle = INK; ctx.fillRect(X, Y - 4, w, h + 4); ctx.fillStyle = "#9a5f30"; ctx.fillRect(X + 2, Y - 2, w - 4, h); ctx.fillStyle = "#c58348"; ctx.fillRect(X + 4, Y, w - 8, h - 10); ctx.fillStyle = "#6d3f1c"; for (let v = 8; v < h - 8; v += 9) ctx.fillRect(X + 4, Y + v, w - 8, 1); ctx.fillStyle = "#ffd35c"; ctx.fillRect(X + w / 2 - 2, Y + h / 2 - 2, 4, 5); ctx.fillStyle = INK; ctx.fillRect(X + w / 2 - 1, Y + h / 2, 1, 2); });
    // scatola a sorpresa
    const b = BOXES[G.bx.i]; if (G.open[b.r]) { const X = round(b.x), Y = round(b.y), hop = G.bx.st > 0 ? round(abs(sin(G.t * 16)) * 3) : 0; disc(X, Y + 2, 13, "rgba(165,123,255,.28)"); ctx.fillStyle = INK; ctx.fillRect(X - 11, Y - 9 - hop, 22, 16); ctx.fillStyle = "#6d36c4"; ctx.fillRect(X - 10, Y - 8 - hop, 20, 14); ctx.fillStyle = "#a57bff"; ctx.fillRect(X - 10, Y - 8 - hop, 20, 4); ctx.fillStyle = "#ffd35c"; ctx.fillRect(X - 10, Y - 3 - hop, 20, 1); tx("ψ", X, Y - 3 - hop, { c: "#fff", o: null, a: "c" }); if (G.bx.st) { const id = G.bx.st > 0 ? Object.keys(IC)[floor(G.t * 12) % 10] : G.bx.id; icon(ctx, id, X - 8, Y - 24 - round(sin(G.t * 4)), 1); } }
    BOXES.forEach((q, i) => { if (i !== G.bx.i && G.open[q.r]) { const X = round(q.x), Y = round(q.y); ctx.fillStyle = INK; ctx.fillRect(X - 7, Y - 5, 14, 11); ctx.fillStyle = "#8a6a48"; ctx.fillRect(X - 6, Y - 4, 12, 9); ctx.fillStyle = "#b08d62"; ctx.fillRect(X - 6, Y - 4, 12, 3); } });
    // macchine: spie, acceleratore acceso, trappole in funzione
    for (const s of STN) { if (!G.open[s.r]) continue; if (s.k === "up") { const X = round(s.x), Y = s.ty * T; for (let i = 0; i < 3; i++) if (G.pw) ringP(X, Y - 8, 7 + i * 5 + (G.t * 6 % 5), GR[1 + i].col); disc(X, Y - 8, 7, INK); disc(X, Y - 8, 6, G.pw ? "#a45cff" : "#3a2a4e"); tx("hf", X, Y - 11, { c: G.pw ? "#fff" : "#8a7fb0", o: null, a: "c" }); continue; } if (s.k !== "trap" && s.k !== "power") continue; const v = s.k === "trap" ? G.tr[s.id] : 0, ok = s.k === "power" ? G.pw : !(TRP[s.id].pw && !G.pw) && v === 0; ctx.fillStyle = ok ? "#7fe06a" : v > 0 ? "#ffd35c" : "#ff4a5e"; ctx.fillRect(s.tx * T + 12, s.ty * T + 7, 3, 3); }
    for (const id in TRP) { if (!(G.tr[id] > 0)) continue; const D = TRP[id], R = RM[D.r], X = R.x * T, Y = R.y * T, w = 17 * T, h = 13 * T; if (id === "laser") for (let i = 0; i < 6; i++) { const y = Y + (i * 35 + G.t * 26) % h; ctx.globalAlpha = .4; ctx.fillStyle = D.col; ctx.fillRect(X, round(y) - 1, w, 3); ctx.globalAlpha = 1; ctx.fillStyle = "#ffd0d6"; ctx.fillRect(X, round(y), w, 1); } else for (let i = 0; i < 46; i++) { const z = rnd(i, 7), f = (G.t * (id === "azoto" ? .35 : .9) + z) % 1, x = X + rnd(i, 3) * w, y = Y + (rnd(i, 5) + f * .3) % 1 * h; if (id === "azoto") { ctx.globalAlpha = .5 * (1 - f); disc(x, y, 3, D.col); ctx.globalAlpha = 1; } else if (i < 22) { const k = y - (1 - f) * 40; disc(x, k, 2, D.col); ctx.fillStyle = "#7fe06a"; ctx.fillRect(round(x), round(k) - 4, 1, 2); } } }
    for (const it of G.IT) if (it.l > 5 || floor(G.t * 8) % 2) { const P = POW[it.k], Y = round(it.y - 6 + sin(G.t * 5) * 2); disc(it.x, Y + 3, 11, INK); disc(it.x, Y + 3, 10, P.c); disc(it.x, Y + 3, 8, "#2a1740"); tx(P.g === "÷0" ? "1/0" : P.g, it.x + 1, Y, { c: P.c, a: "c", o: null }); }
    for (const h of G.HO) { const r = 13 + sin(G.t * 20); for (let i = 0; i < 3; i++) ringP(h.x, h.y, r + 5 + i * 7 - (G.t * 40 % 7), i % 2 ? "#ffd35c" : "#ff9a3c"); disc(h.x, h.y, round(r), "#ff9a3c"); disc(h.x, h.y, round(r) - 2, "#05020a"); }
    const L = [...G.E.map(e => [e.y, () => drawEn(e)]), ...G.P.map(q => [q.y, () => drawCow(q)])]; if (G.CL) L.push([G.CL.y, () => { ctx.globalAlpha = .75; ctx.drawImage(cowSpr(G.P[G.CL.i].v, "d", floor(G.t * 8) % 4, "g"), round(G.CL.x) - 14, round(G.CL.y) - 26); ctx.globalAlpha = 1; }]);
    for (const c of G.CA) L.push([c.y, () => { const X = round(c.x), Y = round(c.y), s = c.f ? -1 : 1, q = (a, y, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(s > 0 ? X + a : X - a - w, Y + y, w, h); }; q(-7, -7, 14, 8, INK); q(3, -12, 8, 8, INK); q(-6, -6, 12, 5, "#6d6480"); q(4, -10, 6, 5, "#8d84a5"); q(4, -13, 2, 3, "#6d6480"); q(8, -13, 2, 3, "#6d6480"); q(8, -8, 1, 1, "#9dff6a"); q(-9, -11, 2, 6, INK); q(-5 + (floor(G.t * 12) % 2) * 2, 0, 2, 2, INK); q(3 - (floor(G.t * 12) % 2) * 2, 0, 2, 2, INK); }]);
    L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    for (const s of G.B) { const x = round(s.x), y = round(s.y), v = hypot(s.vx, s.vy) || 1; if (s.k === "box") { ctx.fillStyle = INK; ctx.fillRect(x - 5, y - 5, 10, 9); ctx.fillStyle = "#c98a4e"; ctx.fillRect(x - 4, y - 4, 8, 7); ctx.fillStyle = "#ffe56b"; ctx.fillRect(x - 1, y - 4, 2, 7); } else if (s.k === "hole") { disc(x, y, 5, "#ff9a3c"); disc(x, y, 3, "#05020a"); } else if (s.id === "mela") { disc(x, y, 4, INK); disc(x, y, 3, s.c); ctx.fillStyle = "#7fe06a"; ctx.fillRect(x + 1, y - 5, 2, 2); } else if (s.id === "elio") { ctx.globalAlpha = .75; disc(x, y, s.l < .2 ? 4 : 2, s.c); ctx.globalAlpha = 1; } else if (s.id === "millikan") { disc(x, y, 2, INK); ctx.fillStyle = s.c; ctx.fillRect(x - 1, y - 1, 3, 3); } else { lineP(x - s.vx / v * 7, y - s.vy / v * 7, x, y, s.c, 2); ctx.fillStyle = "#fff"; ctx.fillRect(x - 1, y - 1, 2, 2); } }
    for (const s of G.EB) { disc(s.x, s.y, 4, INK); disc(s.x, s.y, 3, "#ff4a5e"); ctx.fillStyle = "#ffd9d9"; ctx.fillRect(round(s.x) - 1, round(s.y) - 1, 2, 2); }
    for (const f of G.FX) { if (f.ring) { ringP(f.x, f.y, f.r, f.c, f.l > f.m * .4 ? 2 : 1); } else if (f.arc) { const a = f.arc; if (!Array.isArray(a)) continue; for (let i = 2; i + 1 < a.length; i += 2) { let px = +a[i - 2], py = +a[i - 1]; for (let k = 1; k <= 5; k++) { const nx = +a[i - 2] + (a[i] - a[i - 2]) * k / 5 + (k < 5 ? (random() - .5) * 9 : 0), ny = +a[i - 1] + (a[i + 1] - a[i - 1]) * k / 5 + (k < 5 ? (random() - .5) * 9 : 0); lineP(px, py, nx, ny, f.c, 2); lineP(px, py, nx, ny, "#fff", 1); px = nx; py = ny; } } } else if (f.beam) { const [x, y, X, Y] = f.beam, w = Math.ceil(f.l / f.m * 6); lineP(x, y, X, Y, f.c, w + 2); lineP(x, y, X, Y, "#fff", max(1, w - 2)); } else { ctx.fillStyle = f.c; ctx.fillRect(round(f.x), round(f.y), f.s, f.s); } }
    // stanze ancora chiuse
    RM.forEach((R, i) => { if (G.open[i]) return; ctx.fillStyle = "rgba(8,5,18,.86)"; ctx.fillRect(R.x * T, (R.y - 1) * T, 17 * T, 14 * T); });
    ctx.restore(); shade(ox, oy); ctx.save(); ctx.translate(-ox, -oy); const nd = near(p); if (nd && nd.k === "door") { const d = DOORS[nd.i], L = STN.filter(t => t.r === (G.open[d.a] ? d.b : d.a)), w = L.reduce((a, t) => a + (t.k === "w" ? 20 : 15), 3); let x = round(d.cx - w / 2), y = round(d.y * T - 24); ctx.fillStyle = INK; ctx.fillRect(x - 1, y - 1, w + 2, 17); ctx.fillStyle = "#2a1f48"; ctx.fillRect(x, y, w, 15); x += 3; for (const t of L) { mini(ctx, t, x, y + 2); x += t.k === "w" ? 20 : 15; } } for (const t of G.TX) tx(t.s, t.x, t.y, { c: t.c, a: "c" }); ctx.restore(); hud(ox, oy);
  }
  // un articolo in piccolo: arma 16×9 oppure un quadretto col simbolo
  function mini(x, t, X, Y) { if (t.k === "w") return icon(x, t.id, X, Y + 1); x.fillStyle = INK; x.fillRect(X - 1, Y, 14, 11); x.fillStyle = stCol(t); x.fillRect(X, Y + 1, 12, 9); x.fillStyle = "#1b1233"; x.fillRect(X + 1, Y + 2, 10, 7); PX.text(x, t.k === "heal" ? "c" : stDef(t).i, X + 6, Y + 2, { c: t.k === "ab" ? "#8fe3ff" : "#ffd35c", o: null, a: "c" }); }
  const bar = (x, y, w, h, f, c, c2) => { ctx.fillStyle = INK; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = "#3a2a4e"; ctx.fillRect(x, y, w, h); const n = round(w * cl(f, 0, 1)); ctx.fillStyle = c; ctx.fillRect(x, y, n, h); ctx.fillStyle = c2; ctx.fillRect(x, y + h - 2, n, 2); };
  function hud(ox, oy) {
    const p = mine(), u = v => round(v / LZ), sL = u(parseFloat(getSafe.l) || 0) + u(12), T0 = u(62 + getSafe.t); bar(sL, T0, 62, 7, p.hp / p.mx, p.hp < 35 ? "#ff4a5e" : "#8de36f", p.hp < 35 ? "#a51c34" : "#4c9b45"); tx(String(Math.ceil(p.hp)), sL + 31, T0, { c: "#fff", a: "c" }); tx(num(p.cfu) + " CFU", sL, T0 + 12, { c: "#ffd35c", c2: "#f0a02f" }); let py = T0 + 23, px = sL; for (const k in PK) if (p.pk[k]) { ctx.fillStyle = INK; ctx.fillRect(px, py, 10, 11); ctx.fillStyle = "#3a2a66"; ctx.fillRect(px + 1, py + 1, 8, 9); tx(PK[k].i, px + 5, py + 2, { c: "#ffd35c", o: null, a: "c" }); px += 12; }
    G.P.forEach(q => { if (q.i !== me) { py += px > sL ? 14 : 0; tx((q.name || "").slice(0, 12), sL, py, { c: "#c9bee6" }); bar(sL, py + 10, 44, 4, q.dead ? 0 : q.down ? q.down / 25 : q.hp / q.mx, q.down ? "#ff4a5e" : "#8de36f", q.down ? "#a51c34" : "#4c9b45"); } });
    const cx = round(VW / 2), y0 = u((CW < 560 ? 62 : 14) + getSafe.t), rx = CW < 560 ? VW - sL : cx, al = CW < 560 ? "r" : "c"; tx("ONDATA " + max(1, G.wave), rx, y0, { c: "#fff", c2: "#c59bff", a: al }); tx(G.ph === "rest" ? "fra " + Math.ceil(max(0, G.rt)) + " s" : "restano " + (G.net === "guest" ? G.left || 0 : G.q.length + G.E.length), rx, y0 + 11, { c: "#b9addb", a: al }); tx(num(G.score), rx, y0 + 22, { c: "#ffd35c", a: al });
    let ty = y0 + 34; for (const [k, g, c] of [["x2", "×2", "#ffe56b"], ["zero", "1/0", "#ff7d86"], ["abs", "|x|", "#6fd0ff"], ["slow", "Δt", "#8ff0e0"]]) if (G[k] > 0) { tx(g + " " + Math.ceil(G[k]), rx, ty, { c, a: al }); ty += 10; }
    const bo = G.E.find(e => EN[e.t].boss); if (bo) { const w = min(150, VW - 24), y = CW < 560 ? T0 + 52 : ty + 6; tx(EN[bo.t].n, cx, y, { c: "#ff8d97", a: "c" }); bar(round(cx - w / 2), y + 11, w, 5, bo.hp / bo.mh, "#ff4a5e", "#a51c34"); }
    if (G.msg) { const m = G.msg, k = min(1, (m.m - m.t) * 5), s = PX.width(m.a, 2) < VW - 10 ? 2 : 1, y = round(VH * .27), ls = PX.wrap(m.b, VW - 20); ctx.globalAlpha = min(1, m.t * 3) * .72; ctx.fillStyle = INK; ctx.fillRect(0, y - 7, VW, s * 8 + 14 + ls.length * 10); ctx.globalAlpha = min(1, m.t * 3); tx(m.a, round(cx + (1 - k) * 40), y, { s, c: "#fff", c2: m.c, a: "c" }); ls.forEach((l, i) => tx(l, cx, y + s * 8 + 5 + i * 10, { c: "#d9cdf5", a: "c" })); ctx.globalAlpha = 1; }
    const w = p.w[p.cur], D = W[w.id], am = w.s === Infinity ? w.a + "/∞" : w.a + "/" + w.s, P = pads(), n = near(p);
    if (p.hp < 35 && !p.dead) { ctx.fillStyle = `rgba(200,20,50,${.18 + .1 * sin(G.t * 8)})`; for (const [a, b, c, d] of [[0, 0, VW, 4], [0, VH - 4, VW, 4], [0, 0, 4, VH], [VW - 4, 0, 4, VH]]) ctx.fillRect(a, b, c, d); }
    // freccia verso chi gioca con te, quando è fuori schermo
    G.P.forEach(q => { if (q.i === me || q.dead) return; const X = q.x - ox, Y = q.y - oy; if (X > 0 && X < VW && Y > 0 && Y < VH) return; const a = atan2(Y - VH / 2, X - VW / 2), x = cl(X, 14, VW - 14), y = cl(Y, 60, VH - 60); disc(x, y, 7, INK); disc(x, y, 6, q.down ? "#ff4a5e" : "#6d36c4"); lineP(x, y, x + cos(a) * 9, y + sin(a) * 9, "#ffd35c", 2); });
    if (touch) {
      const pad = ([x, y, r], c, on) => { disc(u(x), u(y), u(r), on ? "rgba(90,66,150,.8)" : "rgba(30,20,56,.62)"); ringP(u(x), u(y), u(r), c, 2); };
      const s = ST.id != null ? [ST.x, ST.y] : P.stick; disc(u(s[0]), u(s[1]), u(52), "rgba(30,20,56,.5)"); ringP(u(s[0]), u(s[1]), u(52), "#8a7fb0", 1); disc(u(s[0] + ST.dx * .72), u(s[1] + ST.dy * .72), u(24), INK); disc(u(s[0] + ST.dx * .72), u(s[1] + ST.dy * .72), u(22), "#c59bff"); disc(u(s[0] + ST.dx * .72) - 1, u(s[1] + ST.dy * .72) - 2, u(13), "#e6d8ff");
      pad(P.fire, "#ff8a4c", FB.id != null); const fx0 = u(P.fire[0]), fy0 = u(P.fire[1]); icon(ctx, w.id, fx0 - 16 + (FB.id != null ? cl(round(FB.dx / 6), -5, 5) : 0), fy0 - 13 + (FB.id != null ? cl(round(FB.dy / 6), -5, 5) : 0), 2); tx(p.rl > 0 ? "ricarica" : am, fx0, fy0 + 7, { c: w.a ? "#fff" : "#ff8d97", a: "c" }); if (p.rl > 0) bar(fx0 - 12, fy0 + 17, 24, 2, 1 - p.rl / (p.rm || 1), "#ffd35c", "#ffd35c");
      if (p.w.length > 1) { pad(P.swap, "#8a7fb0"); icon(ctx, p.w[(p.cur + 1) % p.w.length].id, u(P.swap[0]) - 8, u(P.swap[1]) - 4); } pad(P.rel, "#8a7fb0"); tx("R", u(P.rel[0]) + 1, u(P.rel[1]) - 3, { c: "#d9cdf5", a: "c" });
      if (p.ab) { pad(P.ab, p.cd > 0 ? "#5a4c7a" : "#6fd0ff"); tx(p.cd > 0 ? String(Math.ceil(p.cd)) : AB[p.ab].i, u(P.ab[0]) + 1, u(P.ab[1]) - (p.cd > 0 ? 3 : 7), { s: p.cd > 0 ? 1 : 2, c: p.cd > 0 ? "#9a90b2" : "#8fe3ff", a: "c" }); }
      if (n) { const q = usePill(), X = u(q[0]), Y = u(q[1]), WW = u(q[2]), HH = u(q[3]); ctx.fillStyle = INK; ctx.fillRect(X - 1, Y - 1, WW + 2, HH + 2); const b2 = n.no || (n.c ? n.c + " CFU" : n.k === "st" ? "gratis" : ""); ctx.fillStyle = !n.no && p.cfu >= n.c ? "#e8742f" : "#4a3f63"; ctx.fillRect(X, Y, WW, HH); tx(n.s, cx, Y + round(HH / 2) - (b2 ? 9 : 4), { c: "#fff", a: "c" }); if (b2) tx(b2, cx, Y + round(HH / 2) + 2, { c: "#ffe9b0", a: "c" }); }
    } else {
      const X = VW - 10, Y = VH - 34; icon(ctx, w.id, X - 34, Y - 6, 2); tx(p.rl > 0 ? "ricarica" : am, X, Y + 14, { c: w.a ? "#fff" : "#ff8d97", a: "r" }); tx(D.n, X, Y - 18, { c: w.u ? GR[w.u].col : "#d9cdf5", a: "r" }); if (p.rl > 0) bar(X - 40, Y + 25, 40, 2, 1 - p.rl / (p.rm || 1), "#ffd35c", "#ffd35c");
      if (p.ab) tx("SPAZIO " + AB[p.ab].n + (p.cd > 0 ? " " + Math.ceil(p.cd) + " s" : ""), 10, VH - 18, { c: p.cd > 0 ? "#8a7fb0" : "#8fe3ff" }); if (n) { const s = n.no ? n.s + ": " + n.no : "E  " + n.s + (n.c ? "  " + n.c + " CFU" : n.k === "st" ? "  gratis" : ""), q = PX.width(s) + 14, Y2 = VH - 62; ctx.fillStyle = INK; ctx.fillRect(round(cx - q / 2), Y2 - 5, q, 18); tx(s, cx, Y2, { c: n.no ? "#b9addb" : p.cfu >= n.c ? "#ffd35c" : "#ff8d97", a: "c" }); }
      if (MS.on) { const x = round(MS.x / LZ), y = round(MS.y / LZ); ctx.fillStyle = INK; ctx.fillRect(x - 6, y - 1, 13, 3); ctx.fillRect(x - 1, y - 6, 3, 13); ctx.fillStyle = "#ffd35c"; ctx.fillRect(x - 5, y, 3, 1); ctx.fillRect(x + 3, y, 3, 1); ctx.fillRect(x, y - 5, 1, 3); ctx.fillRect(x, y + 3, 1, 3); }
    }
    if (G.P.length > 1 && G.net && performance.now() - G.got > 2500 && NET.on()) tx("connessione lenta…", cx, VH - 80, { c: "#ff8d97", a: "c" });
  }
  const getSafe = { l: 0, t: 0 };
  const safe = () => { const d = document.createElement("div"); d.style.cssText = "position:absolute;padding:env(safe-area-inset-top) 0 0 env(safe-area-inset-left)"; box.append(d); const s = getComputedStyle(d); getSafe.t = parseFloat(s.paddingTop) || 0; getSafe.l = parseFloat(s.paddingLeft) || 0; d.remove(); };

  const eco = window.MX_ECO.on; let cost = 0;   // se un fotogramma costa troppo su questo dispositivo si passa a 30 al secondo
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!G) return attract(t); const step = G.paused && !G.net ? 250 : eco() || cost > 9 ? 30 : 13; if (last && t - last < step) return; const dt = min(.05, last ? (t - last) / 1000 : .016); last = t; const c0 = performance.now(); cv.style.cursor = !touch && !G.over && !G.paused && !shopT ? "none" : "";
    if (!G.over) { input(); if (G.net === "guest") NET.guest(dt); else if (!G.paused && !(shopT && !G.net)) { for (let r = dt; r > 0 && !G.over; r -= .025) update(min(r, .025)); } if (G && G.net === "host") NET.state(t); } else visual(dt);
    if (G) draw(); cost += (min(40, performance.now() - c0) - cost) * .03;
  }
  // dietro ai menu: il dipartimento che scorre, con qualche concetto in giro
  function attract(t) { if (last && t - last < (eco() ? 200 : 60)) return; last = t; if (!mapC) drawMap(); const X = round((sin(t / 9000) * .5 + .5) * max(0, MW * T - VW)), Y = round((cos(t / 12000) * .5 + .5) * max(0, MH * T - VH)); ctx.fillStyle = "#0b0814"; ctx.fillRect(0, 0, VW, VH); ctx.drawImage(mapC, -X, -Y); const ks = ["int", "der", "sum", "mat", "nab"]; for (let i = 0; i < 9; i++) { const x = (i * 71 + t / 40 * (.6 + i % 3 * .3)) % (VW + 60) - 30, y = (i * 53) % (VH - 40) + 34; ctx.drawImage(enSpr(ks[i % 5], floor(t / 160 + i) % 4), round(x) - 20, round(y) - 32); } ctx.fillStyle = "rgba(16,10,40,.42)"; ctx.fillRect(0, 0, VW, VH); }

  // ------------------------------------------------------------------ schermate
  const rec = k => +ls.get(k) || 0;
  const btns = () => { $("#svB").hidden = $("#svP").hidden = !G || G.over; };
  // chi esce a metà partita tiene record e muuoni
  function keep() { if (G && !G.over && G.score > 0) { const k = G.P.length > 1 ? "milkex.surv2" : "milkex.surv"; ls.set(k, max(rec(k), G.score)); if (k === "milkex.surv") ls.set("milkex.surv.w", max(rec("milkex.surv.w"), G.wave)); if (KX) KX.earn("surv", G.score / 45); } }
  function home() {
    keep();
    G = null; shopT = ""; NET.quit(); btns(); last = 0; const b = rec("milkex.surv"), w = rec("milkex.surv.w");
    over.innerHTML = `<div class="pan s"><i id="t1"></i><i id="t2"></i><p>È notte al dipartimento di fisica e i concetti di matematica sono usciti dalle lavagne. Resisti alle ondate, guadagna CFU, apri le porte e arma la tua mucca con quello che trovi nei laboratori.</p>
      ${b ? `<div class="rec">record ${num(b)} punti, ondata ${w}</div>` : ""}<div class="row"><button class="bt go" id="g1" type="button">Gioca</button><button class="bt" id="g2" type="button">In due, online</button></div><div class="row"><button class="bt" id="g3" type="button">Comandi</button></div><i id="kx"></i></div>`;
    slot("#t1", title("MUURVIVOR", min(5, floor((CW - 90) / 57)))); slot("#t2", title("la notte dei teoremi viventi", CW < 420 ? 1.500 : 2, "#d9cdf5", "#a57bff")); if (KX) slot("#kx", KX.row("surv", 0, { done: () => { night = NIGHT[eqId("notte")] || NIGHT[""]; drawMap(); } })); over.querySelector(".pan").append(window.MX_ECO.row());
    $("#g1").onclick = () => { SFX("clic"); me = 0; newGame("", [player(0, "", val("mucca"))]); btns(); }; $("#g2").onclick = () => { SFX("clic"); NET.lobby(); }; $("#g3").onclick = () => help(home);
  }
  function help(back) { over.innerHTML = `<div class="pan s"><i id="t1"></i><div class="keys">${touch ? "<b>Leva tonda</b><span>appoggia il pollice a sinistra e trascina per camminare</span><b>Fuoco</b><span>tieni premuto a destra: mira da sola; trascina per scegliere la direzione</span><b>Cerchio azzurro</b><span>abilità speciale, dopo averla comprata</span><b>R</b><span>ricarica</span><b>Tasto arancione</b><span>compra: compare vicino a porte, armi alle pareti, macchine e scatola</span><b>Mappa</b><span>che cosa si compra in ogni stanza</span>" : "<b>W A S D</b><span>cammina (o frecce)</span><b>Mouse</b><span>mira, tieni premuto per sparare</span><b>Spazio</b><span>abilità speciale</span><b>E</b><span>compra: porte, armi alle pareti, macchine, scatola</span><b>B o M</b><span>mappa: che cosa si compra in ogni stanza</span><b>Q, 1 2 3</b><span>cambia arma</span><b>R</b><span>ricarica</span><b>Esc</b><span>pausa</span>"}</div><p>Ogni colpo e ogni concetto sconfitto valgono CFU. Ogni stanza vende cose diverse; la corrente si accende nel Laboratorio laser e fa partire l'acceleratore, che potenzia le armi. A ogni ondata i concetti sono un po' più forti e ogni cinque arriva un capo. La vita torna da sola se per qualche secondo non ti toccano.</p><div class="row"><button class="bt go" id="bk" type="button">Ho capito</button></div></div>`; slot("#t1", title("COMANDI", 3)); $("#bk").onclick = back; }
  function pause() { if (!G || G.over) return; if (shopT) closeShop(); if (G.paused) return resume(); G.paused = true; calm(); over.innerHTML = `<div class="pan s"><i id="t1"></i>${G.net ? "<p>Online il gioco non si ferma: la tua mucca resta lì.</p>" : ""}<div class="row"><button class="bt go" id="a" type="button">Continua</button><button class="bt" id="b" type="button">Comandi</button><button class="bt" id="c" type="button">${G.net ? "Esci dalla partita" : "Finisci qui"}</button></div></div>`; over.querySelector(".pan").append(window.MX_ECO.row()); slot("#t1", title("PAUSA", 4)); $("#a").onclick = resume; $("#b").onclick = () => help(() => { G.paused = false; over.replaceChildren(); pause(); }); $("#c").onclick = () => { G.paused = false; if (G.net) { NET.quit(); } finish(true); }; }
  function resume() { if (!G) return; G.paused = false; last = 0; over.replaceChildren(); }
  function finish(left) {
    if (!G || G.over) return; G.over = true; shopT = ""; calm(); btns(); if (G.net === "host" && NET.on()) NET.out({ t: "end", s: G.score, w: G.wave }); const two = G.P.length > 1, k = two ? "milkex.surv2" : "milkex.surv", w = max(0, G.ph === "rest" ? G.wave : G.wave - 1), isRec = G.score > rec(k); ls.set(k, max(rec(k), G.score)); if (!two) ls.set("milkex.surv.w", max(rec("milkex.surv.w"), G.wave)); if (window.MX_SYNC && isRec) window.MX_SYNC();
    const muu = KX ? KX.earn("surv", G.score / 45 + w * 4) : 0; SFX(isRec ? "record" : "nightmare-fine", .7); const g = G;
    setTimeout(() => { if (G !== g) return; over.innerHTML = `<div class="pan s"><i id="t1"></i><p>${left ? "Partita chiusa prima del suono della campanella." : pick(["I concetti hanno avuto la meglio. Per stanotte.", "Dimostrazione interrotta: ci si rivede al prossimo appello.", "Bocciatura per manifesta inferiorità numerica."])}</p><div class="rec">${num(G.score)} punti · ondata ${max(1, G.wave)} · ${num(G.kills)} concetti</div><i id="kx"></i><ol id="svT"><li>classifica in arrivo…</li></ol><div class="row"><button class="bt go" id="a" type="button">${two ? "Altra partita in due" : "Gioca ancora"}</button><button class="bt" id="b" type="button">Menu</button></div></div>`;
      slot("#t1", title(isRec ? "NUOVO RECORD" : "BOCCIATURA", 4)); if (KX) slot("#kx", KX.row("surv", muu)); $("#a").onclick = () => { SFX("clic"); if (two) NET.lobby(); else { me = 0; newGame("", [player(0, "", val("mucca"))]); btns(); } }; $("#b").onclick = home; if (window.MX_SCORE_UI) window.MX_SCORE_UI($("#svT"), two ? "surv2" : "surv", rec(k)); }, left ? 0 : 900);
  }
  // mappa: che cosa si compra in ogni stanza e quanto costa. Si compra sul posto; da soli il gioco si ferma, in due no
  function shop(sel) {
    const p = mine(); if (!p || G.over || p.dead) return; if (G.paused) resume(); let here = roomAt(p.x, p.y); if (here < 0) here = 4; const y = over.scrollTop, fresh = !shopT; sel = sel || "r" + here; shopT = sel; calm(); const S = +sel.slice(1), IN = RM.map((_, r) => STN.filter(t => t.r === r));
    const door = r => { const L = DOORS.filter(d => (d.a === r || d.b === r)), near1 = L.filter(d => G.open[d.a] || G.open[d.b]); return G.open[r] ? "aperta" : near1.length ? num(min(...near1.map(d => d.c))) + " CFU" : "più avanti"; };
    const has = t => t.k === "w" ? p.w.some(w => w.id === t.id) && "Tua" : t.k === "pk" ? p.pk[t.id] && "Tuo" : t.k === "ab" ? p.ab === t.id && "Attiva" : t.k === "power" && G.pw && "Accesa", cost = t => t.k === "ammo" ? "secondo l'arma" : t.k === "power" ? "gratis" : t.k === "up" ? "da " + num(GR[1].c) : num(stDef(t).c), bxr = BOXES[G.bx.i].r;
    over.innerHTML = `<div class="pan" role="dialog" aria-label="Mappa"><div class="sh"><i id="t1"></i><span class="cfu">${num(p.cfu)} CFU</span><button class="bt" id="sx" type="button">Chiudi</button></div><div class="mpg">${RM.map((R, r) => `<button type="button" data-r="${r}" aria-pressed="${r === S}" class="${r === S ? "on" : ""}${G.open[r] ? "" : " no"}"><b>${esc(R.n.replace("Sala dell'a", "A"))}</b><canvas width="66" height="26" data-m="${r}"></canvas><small>${r === here ? "sei qui" : door(r)}</small></button>`).join("")}</div>
      <p class="mph"><b>${esc(RM[S].n)}</b> ${G.open[S] ? "" : door(S) === "più avanti" ? "Per arrivarci apri prima una stanza vicina." : `La porta costa ${door(S)}.`} ${G.open[S] && bxr === S ? "Qui c'è la scatola a sorpresa: 950 CFU per un'arma a caso." : ""}</p><div class="its">${IN[S].map((t, i) => `<div class="it${has(t) ? " me" : ""}"><canvas width="24" height="18" data-i="${i}"></canvas><b>${esc(stDef(t).n)}</b><span class="pz">${has(t) || cost(t)}</span><small>${esc(stDef(t).d)}${t.k === "ab" ? ` Si ricarica in ${stDef(t).cd} secondi.` : ""}</small></div>`).join("")}</div><p class="mph" style="margin:14px 0 0">Porti ${p.pk.tasca ? "tre" : "due"} armi e un'abilità: quella nuova prende il posto di quella in mano. Per comprare avvicinati e ${touch ? "tocca il tasto arancione" : "premi E"}.</p></div>`;
    slot("#t1", title("MAPPA", CW < 420 ? 2 : 3)); over.querySelectorAll("canvas[data-m]").forEach(c => { const x = c.getContext("2d"); let a = 1, b = 1; for (const t of IN[c.dataset.m]) { const w = t.k === "w" ? 18 : 15; if (a + w > 66) { a = 1; b += 13; } mini(x, t, a + 1, b); a += w; } });
    over.querySelectorAll("canvas[data-i]").forEach(c => { const t = IN[S][c.dataset.i], x = c.getContext("2d"); t.k === "w" ? icon(x, t.id, 4, 5) : PX.text(x, t.k === "heal" ? "c" : stDef(t).i, 12.500, 2, { s: 2, c: t.k === "ab" ? "#8fe3ff" : "#ffd35c", a: "c", o: null }); });
    over.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { SFX("clic", .4); shop("r" + b.dataset.r); over.querySelector(`[data-r="${b.dataset.r}"]`).focus({ preventScroll: true }); }); $("#sx").onclick = closeShop; over.scrollTop = fresh ? 0 : y;
  }
  function closeShop() { shopT = ""; last = 0; over.replaceChildren(); }

  // ------------------------------------------------------------------ in due, online
  const NET = (() => {
    const URLW = () => (window.MX_SCORES_URL || "https://milkex-auth.gabrieletucci05.workers.dev/scores").replace(/scores$/, "surv/ws").replace(/^http/, "ws"), NK = () => window.MX_NAME_KEY || "milkex.games.name"; let ws = null, role = "", nm = "", opp = null, asking = null, list = [], sIn = 0, sSt = 0, shopSig = "", inLobby = false;
    const tok = async () => { try { if (window.MX_GH_TOKEN) return window.MX_GH_TOKEN() || ""; } catch { } if (window.MX_GAMES) return ""; try { const r = await fetch("/api/fighttoken"); if (r.ok) return (await r.json()).tok || ""; } catch { } return ""; };
    const out = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }, on = () => !!ws && !!role;
    function quit() { const w = ws; ws = null; role = ""; inLobby = false; if (w) try { w.close(); } catch { } }
    async function lobby() {
      G = null; btns(); quit(); nm = (window.MX_NAME ? window.MX_NAME() : ls.get(NK())) || ""; const tk = await tok(); if (!nm && !tk) return askName();
      over.innerHTML = `<div class="pan s"><i id="t1"></i><p>Due mucche, più concetti e con più vita. Se una cade, l'altra la rialza standole vicino. Scegli con chi giocare, oppure entra con la prima persona libera.</p><div id="ask"></div><ul class="lob" id="lb"><li class="e">mi collego…</li></ul><p id="nt" aria-live="polite" style="min-height:24px"></p><div class="row"><button class="bt go" id="qk" type="button">Prima persona libera</button><button class="bt" id="bk" type="button">Indietro</button></div></div>`; slot("#t1", title("IN DUE", 4)); $("#bk").onclick = home; inLobby = true; asking = null;
      let w; try { w = new WebSocket(URLW()); } catch { return note("La sala non è raggiungibile."); } ws = w; w.onopen = () => out({ t: "find", game: "surv", name: nm, ch: eqId("mucca"), pid: window.MX_PID ? window.MX_PID() : "", tok: tk, lobby: 1 }); w.onmessage = e => { if (ws === w) msg(e.data); }; w.onclose = w.onerror = () => { if (ws !== w) return; ws = null; if (inLobby) note("Collegamento caduto: torna indietro e riprova."); else lost(); };
      $("#qk").onclick = e => { e.currentTarget.disabled = true; out({ t: "quick" }); note("Entro con la prima persona che arriva…"); };
    }
    function askName() { over.innerHTML = `<div class="pan s"><i id="t1"></i><p>È il nome che vede chi gioca con te. Meglio un soprannome che il tuo nome vero.</p><input maxlength="18" placeholder="es. Mucca di Fermi" autocomplete="nickname" aria-label="Soprannome"><div class="row"><button class="bt go" id="ok" type="button">Entra</button><button class="bt" id="bk" type="button">Indietro</button></div></div>`; slot("#t1", title("COME TI CHIAMI", 2)); const i = over.querySelector("input"), go = () => { const v = i.value.trim(); if (v.length < 2) return i.focus(); ls.set(NK(), v); lobby(); }; $("#ok").onclick = go; $("#bk").onclick = home; i.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") go(); }); i.focus(); }
    const note = s => { const n = over.querySelector("#nt"); if (n) n.textContent = s; };
    function drawList() { const u = over.querySelector("#lb"); if (!u) return; if (!list.length) { u.innerHTML = `<li class="e">Per ora non aspetta nessun altro. Resta qui: chi arriva compare nell'elenco.</li>`; return; } u.innerHTML = list.map(x => `<li><span><b>${esc(x.name)}</b></span><button class="bt" type="button" data-id="${esc(x.id)}" ${asking ? "disabled" : ""}>${asking === x.id ? "Invito inviato" : "Invita"}</button></li>`).join(""); u.querySelectorAll("[data-id]").forEach(b => b.onclick = () => { asking = b.dataset.id; out({ t: "ask", to: asking }); note("Aspetto la risposta…"); drawList(); const a = asking; setTimeout(() => { if (asking === a && inLobby) { asking = null; note("Nessuna risposta."); drawList(); } }, 18000); }); }
    function asked(f) { const d = over.querySelector("#ask"); if (!d || !f) return; SFX("giusto"); d.innerHTML = `<ul class="lob"><li style="flex-wrap:wrap"><span><b>${esc(f.name)}</b> ti invita</span><button class="bt go" type="button" data-o="1">Accetta</button><button class="bt" type="button" data-o="0">Rifiuta</button></li></ul>`; const T0 = setTimeout(() => ans(false), 15000), ans = ok => { clearTimeout(T0); if (d.isConnected) d.innerHTML = ""; out({ t: "answer", from: f.id, ok }); }; d.querySelectorAll("button").forEach(b => b.onclick = () => ans(b.dataset.o === "1")); }
    const skin = id => { const g = KX && KX.GAMES.surv, x = g && g.by && g.by[String(id)]; return x && x.s === "mucca" ? x.v : null; };
    const begin = () => { inLobby = false; over.replaceChildren(); };
    function msg(raw) {
      let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== "object") return;
      if (m.t === "lobby") { list = Array.isArray(m.list) ? m.list.slice(0, 30) : []; return drawList(); } if (m.t === "wait") { if (m.you && m.you.name) nm = m.you.name; return; } if (m.t === "asked") return asked(m.from);
      if (m.t === "refused") { asking = null; note(m.why === "no" ? "Invito rifiutato." : m.why === "busy" ? "Sta già rispondendo a un altro invito." : "Non è più in sala."); return drawList(); }
      if (m.t === "match") { role = m.role; opp = m.opp || {}; if (m.you && m.you.name) nm = m.you.name; if (role === "guest") out({ t: "hi", sk: eqId("mucca"), ab: eqId("abil") }); return; }
      if (m.t === "hi" && role === "host" && !G) { begin(); me = 0; const B = player(1, String(opp.name || "").slice(0, 18), skin(m.sk)); newGame("host", [player(0, nm, val("mucca")), B]); applyAb(B, String(m.ab)); G.P[0].name = nm; btns(); return out({ t: "go", sk: eqId("mucca") }); }
      if (m.t === "go" && role === "guest" && !G) { begin(); me = 1; newGame("guest", [player(0, String(opp.name || "").slice(0, 18), skin(m.sk)), player(1, nm, val("mucca"))]); btns(); return; }
      if (m.t === "left") return lost(); if (!G) return; G.got = performance.now();
      if (m.t === "in" && G.net === "host") { const p = G.P[1], i = p.in; i.x = cl(+m.x || 0, -1, 1); i.y = cl(+m.y || 0, -1, 1); i.f = !!m.f; i.a = typeof m.a === "number" && isFinite(m.a) ? m.a : null; return; }
      if (m.t === "by" && G.net === "host") { act(G.P[1], String(m.k), m.id); return; }
      if (m.t === "st" && G.net === "guest") return apply(m); if (m.t === "end" && G.net === "guest") { G.score = +m.s || 0; G.wave = +m.w || G.wave; finish(); }
    }
    function lost() { if (!G) { if (role) { role = ""; note("L'altra persona è uscita."); } return; } if (G.over) return; if (G.net === "host") { G.net = ""; G.P[1].dead = true; G.P[1].left = true; say("Resti da sola", (G.P[1].name || "L'altra persona") + " è uscita: si continua", 3.500, "#ff8d97"); quit(); if (!alive().length) finish(); } else { quit(); finish(true); } }
    const r1 = v => round(v * 10) / 10;
    function state(t) { if (t - sSt < 66 || !on()) return; sSt = t; const P = G.P.map(p => [r1(p.x), r1(p.y), p.dir, +p.aim.toFixed(2), Math.ceil(p.hp), p.mx, p.cfu, p.cur, p.w.map(w => [w.id, w.a, w.s === Infinity ? -1 : w.s, w.u]), p.ab, r1(p.cd), r1(max(0, p.down)), p.dead ? 1 : 0, r1(max(0, p.sh)), Object.keys(p.pk).filter(k => p.pk[k]).join(), p.kills, r1(p.rl), p.mv, r1(p.rev), p.tp ? 1 : 0, r1(max(0, p.inv))]); G.P[1].tp = 0;
      out({ t: "st", w: G.wave, h: G.ph, r: r1(G.rt), n: G.q.length + G.E.length, P, E: G.E.map(e => [e.id, e.t, round(e.x), round(e.y), round(e.hp / e.mh * 100), e.fz > .5 ? 1 : 0, r1(max(0, e.up)), e.el ? 1 : 0]), D: G.dr.map(d => d ? 1 : 0).join(""), B: [G.bx.i, r1(G.bx.st), G.bx.who, G.bx.id], U: G.IT.map(i => [i.id, i.k, round(i.x), round(i.y), round(i.l)]), H: G.HO.map(h => [round(h.x), round(h.y)]), C: G.CA.map(c => [round(c.x), round(c.y), c.f ? 1 : 0]), L: G.CL ? [round(G.CL.x), round(G.CL.y), G.CL.i] : 0, F: [G.x2, G.zero, G.abs, G.slow].map(v => r1(max(0, v))), S: [G.pw, r1(G.tr.laser), r1(G.tr.azoto), r1(G.tr.mele)], s: G.score, k: G.kills, v: G.ev }); G.ev = []; }
    function apply(m) {
      if (!Array.isArray(m.P) || !Array.isArray(m.E)) return; G.wave = +m.w || 0; G.ph = m.h === "rest" ? "rest" : "fight"; G.rt = +m.r || 0; G.left = +m.n || 0; G.score = +m.s || 0; G.kills = +m.k || 0;
      m.P.slice(0, 2).forEach((q, i) => { const p = G.P[i], sx = +q[0] || 0, sy = +q[1] || 0; if (i === me) { const d = hypot(sx - p.x, sy - p.y); if (d > 40 || q[19]) { p.x = sx; p.y = sy; } else if (d > 3) { p.x += (sx - p.x) * .16; p.y += (sy - p.y) * .16; } } else { p.tx = sx; p.ty = sy; p.dir = "udlr".includes(q[2]) ? q[2] : "d"; p.aim = +q[3] || 0; p.mv = q[17] ? 1 : 0; }
        if (+q[4] < p.hp - 1 && i === me) { G.shake = max(G.shake, 4); p.red = .15; SFX("nightmare-danno", .5); } p.hp = +q[4] || 0; p.mx = +q[5] || 100; p.cfu = +q[6] || 0; const ws2 = (Array.isArray(q[8]) ? q[8] : []).filter(w => W[w[0]]).slice(0, 3).map(w => ({ id: w[0], a: +w[1] || 0, s: +w[2] < 0 ? Infinity : +w[2] || 0, u: cl(+w[3] | 0, 0, 3) })); if (ws2.length) { p.w = ws2; p.cur = cl(+q[7] | 0, 0, ws2.length - 1); } p.ab = AB[q[9]] ? q[9] : ""; p.cd = +q[10] || 0; p.down = +q[11] || 0; p.dead = !!q[12]; p.sh = +q[13] || 0; p.pk = {}; String(q[14] || "").split(",").forEach(k => { if (PK[k]) p.pk[k] = 1; }); p.kills = +q[15] || 0; const rl = +q[16] || 0; if (rl > p.rl + .3) p.rm = rl; p.rl = rl; p.rev = +q[18] || 0; p.inv = +q[20] || 0; });
      const old = new Map(G.E.map(e => [e.id, e])); G.E = m.E.slice(0, 90).filter(q => EN[q[1]]).map(q => { let e = old.get(q[0]); if (!e) e = { id: q[0], t: q[1], x: +q[2], y: +q[3], a: random() * 4, fl: 0, kx: 0, ky: 0, mh: 100, hp: 100 }; e.tx = +q[2] || 0; e.ty = +q[3] || 0; if (q[4] < e.hp) e.fl = .07; e.hp = max(1, +q[4] || 1); e.fz = q[5] ? 1 : 0; e.up = +q[6] || 0; e.el = q[7] ? 1 : 0; return e; });
      String(m.D).split("").forEach((d, i) => { if (d === "1" && DOORS[i] && !G.dr[i]) openDoor(i); }); if (Array.isArray(m.B)) Object.assign(G.bx, { i: cl(+m.B[0] | 0, 0, BOXES.length - 1), st: +m.B[1] || 0, who: +m.B[2] | 0, id: W[m.B[3]] ? m.B[3] : "" });
      G.IT = (m.U || []).filter(u => POW[u[1]]).map(u => ({ id: u[0], k: u[1], x: +u[2], y: +u[3], l: +u[4] })); G.HO = (m.H || []).slice(0, 8).map(h => ({ x: +h[0], y: +h[1], l: 1 })); G.CA = (m.C || []).slice(0, 8).map(c => ({ x: +c[0], y: +c[1], f: !!c[2] })); G.CL = m.L ? { x: +m.L[0], y: +m.L[1], i: m.L[2] ? 1 : 0 } : null; if (Array.isArray(m.S)) { G.pw = m.S[0] ? 1 : 0; ["laser", "azoto", "mele"].forEach((k, i) => { G.tr[k] = +m.S[i + 1] || 0; }); } const F = m.F || []; ["x2", "zero", "abs", "slow"].forEach((k, i) => { G[k] = +F[i] || 0; });
      for (const v of (Array.isArray(m.v) ? m.v : []).slice(0, 100)) { if (v[0] === "shot" && +v[3] === me) continue; try { show(String(v[0]), +v[1] || 0, +v[2] || 0, v[3], v[4], v[5]); } catch { } }
      if (shopT) { const p = mine(), sig = [p.cfu, G.open, G.pw, roomAt(p.x, p.y), p.ab, Object.keys(p.pk), p.w.map(w => w.id + w.u + w.s)].join(); if (sig !== shopSig) { shopSig = sig; shop(shopT); } }
    }
    // chi non ospita: i propri passi e colpi si vedono subito, il resto segue lo stato ricevuto
    function guest(dt) { G.t += dt; const p = mine(), i = p.in; p.ft -= dt; p.flash -= dt; if (p.red > 0) p.red -= dt; if (!p.dead && !p.down) { walk(p, dt); aimAt(p); face(p); if (i.f && p.rl <= 0 && p.w[p.cur].a > 0) fire(p, true); }
      const o = G.P[0]; if (o.tx != null) { const k = min(1, dt * 14); o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; if (o.mv) o.step += dt * 9; } o.flash -= dt; for (const e of G.E) { const k = min(1, dt * 11); e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.a += dt * 6; e.fl -= dt; }
      bullets(dt); visual(dt); const t = performance.now(); if (t - sIn > 50) { sIn = t; out({ t: "in", x: +i.x.toFixed(2), y: +i.y.toFixed(2), a: i.a == null ? i.f ? +p.aim.toFixed(2) : null : +i.a.toFixed(2), f: i.f ? 1 : 0 }); } }
    return { lobby, quit, out, on, state, guest };
  })();

  // ------------------------------------------------------------------ anteprime dei premi
  if (KX) KX.art.surv = (c, it, s) => {
    if (it.s === "mucca") { c.imageSmoothingEnabled = false; c.drawImage(cowSpr(it.v, "d", 0), s / 2 - 42, s - 104, 84, 108); return true; }
    if (it.s === "notte") { const N = NIGHT[it.id] || NIGHT[""], o = night; night = N; mapC = null; const m = drawMap(); c.imageSmoothingEnabled = false; c.drawImage(m, RX[1] * T + 8, (RY[1] - 1) * T, 56, 56, 0, 0, s, s); c.fillStyle = `rgba(${N.sh.slice(0, 3)},.25)`; c.fillRect(0, 0, s, s); night = o; mapC = null; return true; }
  };

  // ------------------------------------------------------------------ apertura e chiusura
  const RC = document.documentElement.classList, sndB = $("#svS"), sndOn = () => ls.get("milkex.sound") !== "0";
  function close() { if (box.hidden) return; NET.quit(); keep(); G = null; shopT = ""; calm(); cancelAnimationFrame(raf); raf = 0; over.replaceChildren(); box.hidden = true; RC.remove("mxplaying", "mxsurv"); }
  $("#svH").onclick = () => { SFX("clic"); if (G && !G.over && !G.paused) return pause(); if (G) return home(); close(); };
  $("#svP").onclick = () => { SFX("clic"); pause(); }; $("#svB").onclick = () => { SFX("clic"); shopT ? closeShop() : shop(); };
  const sndPaint = () => { sndB.innerHTML = svg(sndOn() ? "snd" : "mute"); sndB.setAttribute("aria-pressed", String(sndOn())); }; sndB.onclick = () => { ls.set("milkex.sound", sndOn() ? "0" : "1"); sndPaint(); SFX("clic"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.net && !G.over && !G.paused && !box.hidden) pause(); });
  window.MX_SURV_OPEN = () => { RC.add("mxplaying", "mxsurv"); box.hidden = false; sndPaint(); night = NIGHT[eqId("notte")] || NIGHT[""]; size(); safe(); if (window.MX_SFX_PRELOAD) window.MX_SFX_PRELOAD("nightmare-sparo", "nightmare-colpito", "nightmare-danno", "nightmare-raccolto", "lab-cannone"); home(); if (!raf) raf = requestAnimationFrame(frame); };
  window.MX_SURV_CLOSE = close;
})();
