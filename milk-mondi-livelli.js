/* MILKeX Games — Mimì e Mumù nel Muultiverso: i livelli. Ogni riga della mappa è una fila di caselle (vedi livello in milk-mondi-sim.js):
   # blocco, = passerella, ~ vuoto, M Mimì, U Mumù, X uscita, o muone, * appunto, ! fotone, e errore di misura, ? cartello (testi in sg, da sinistra a destra e dall'alto in basso).
   Le altre lettere sono in k: p pedana (n peso, k "eq" esatto, lab sigle, latch resta giù), d porta, b barriera quantistica, c cassa (m massa, l sigla), l laser, s sensore. h: tre aiuti, dal più vago al più chiaro.
   Dopo ogni modifica: node milkex/tools_mondi/risolvi.mjs */
(() => {
  const R = typeof window !== "undefined" ? window : globalThis;
  const M = [{ n: "Meccanica", s: "Officina Galileo", c: "la costante di gravitazione G" }, { n: "Quanti", s: "Campo quantistico", c: "la costante di Planck h" }, { n: "Relatività", s: "Osservatorio", c: "la velocità della luce c" }, { n: "Tutte le scienze", s: "Il castello del Demone", c: "la costante di Boltzmann k" }, { n: "I due mondi insieme", s: "Il confine fra i mondi", c: "il confine fra i due mondi" }];
  const L = [
    { m: 0, n: "Principio d'inerzia", pw: "", map: [
      "####################################",
      "#..............#........#..........#",
      "#..............#........#..........#",
      "#..............#........#..........#",
      "#.......*......#...*....#.....*....#",
      "#..............#........#..........#",
      "#......===.....E..===...D...===....#",
      "#..............E........D..........#",
      "#.M.U.?...##.......P?.Q.D..oo....X.#",
      "####################################"], k: { E: { t: "d", ex: "p" }, P: { t: "p", n: 1, ch: "p", latch: 1 }, Q: { t: "p", n: 3, ch: "q", latch: 1 }, D: { t: "d", ex: "q" } },
      sg: ["Un corpo resta fermo finché una forza non lo spinge. Muovi una mucca e cambia con l'altra: per uscire servono tutte e due.", "Questa pedana vuole 3 kg. Mimì ne pesa 1, Mumù 3."],
      h: ["Una delle due è abbastanza piccola da passare sotto la porta.", "Mimì passa nel buco basso e preme la prima pedana.", "La seconda pedana chiede 3 kg: ci va Mumù. Poi portale entrambe all'uscita."] },
    { m: 0, n: "Attrito", pw: "", map: [
      "########################################",
      "#.................#..........#.........#",
      "#.................#..........#.........#",
      "#..*..............#..........#....*....#",
      "#.................#....*.....#.........#",
      "#.................#.........##.........#",
      "#.======..........D...====...F..===....#",
      "#.................D..........F.........#",
      "#.M.U.?...c....P..D...e.R....F..o.o..X.#",
      "########################################"], k: { c: { t: "c", m: 2 }, P: { t: "p", n: 5, ch: "p" }, D: { t: "d", ex: "p|r" }, R: { t: "p", n: 1, ch: "r", latch: 1 }, F: { t: "d", ex: "r" } },
      sg: ["Per spostare una cassa bisogna vincere l'attrito, che cresce con il peso: F = μ·m·g. Mimì sposta fino a 2 kg, Mumù fino a 8."],
      h: ["5 kg non li ha nessuna delle due. Ma i pesi si sommano.", "La cassa pesa 2 kg e Mumù 3: devono stare insieme sulla pedana.", "Spingi la cassa sulla pedana, sali sulla cassa con Mumù e manda Mimì oltre la porta."] },
    { m: 0, n: "Macchina di Atwood", pw: "", map: [
      "##############################",
      "#............................#",
      "#............................#",
      "#............................#",
      "#............................#",
      "#.......==..........*........#",
      "#*.c.c............o.o.....X..#",
      "######.........###############",
      "#..............###############",
      "#..............#",
      "#........#.....#",
      "#........#.....#",
      "#.M.U.?..#..*..#",
      "################"], k: { c: { t: "c", m: 2 } }, lifts: [{ x: 6, w: 2, y: 13, a: 7, b: 13, con: 1 }, { x: 12, w: 3, y: 7, a: 7, b: 13, con: 0 }],
      sg: ["Due pedane appese alla stessa carrucola: scende la più carica. George Atwood la costruì a fine Settecento per studiare la caduta dei corpi."],
      h: ["Una pedana sale solo se l'altra pesa di più.", "Mimì sulla pedana di sinistra, Mumù salta su quella di destra dal pilastro: Mimì sale.", "Dall'alto Mimì spinge le due casse sulla pedana: 4 kg contro 3, e sale Mumù."] },
    { m: 0, n: "In base due", pw: "", map: [
      "############################################",
      "#...........................#.......#......#",
      "#...........................#.......#......#",
      "#......*....................#.......#......#",
      "#...........................#...*...#...*..#",
      "#...........................#.......#......#",
      "#....====..........====.....D..==...F......#",
      "#...........................D.......F......#",
      "#.M.U.?.a..b...c...QQQ......D.?..R..F.oo.X.#",
      "############################################"], k: { a: { t: "c", m: 2 }, b: { t: "c", m: 4 }, c: { t: "c", m: 1 }, Q: { t: "p", k: "eq", n: 6, ch: "q" }, D: { t: "d", ex: "q", la: 1 }, R: { t: "p", k: "eq", n: 4, ch: "r", latch: 1 }, F: { t: "d", ex: "r" } },
      sg: ["Con pesi da 1, 2 e 4 kg si ottiene ogni peso da 1 a 7: sono le cifre della base due. Qui serve esattamente 6, cioè 110.", "Serve 4 in punto, e casse qui non ce ne sono."],
      h: ["6 = 4 + 2. Che cosa va tolto di mezzo?", "La cassa da 1 kg va spinta oltre la pedana, poi arrivano quella da 4 e quella da 2.", "Nella seconda stanza 4 = 3 + 1: Mimì sulla schiena di Mumù."] },

    { m: 1, n: "Effetto tunnel", pw: "t", map: [
      "########################################",
      "#......#.............##................#",
      "#......#.............##................#",
      "#......#.....*.......##....*...........#",
      "#......#..........!..##................#",
      "#..*...#........#######.............*..#",
      "#......B.............CC..........===...#",
      "#......B.............CC................#",
      "#.M.U.?B....P..?.....CC..R..oo......X..#",
      "########################################"], k: { B: { t: "b", ex: "p" }, P: { t: "p", n: 1, ch: "p", latch: 1 }, C: { t: "b", ex: "r" }, R: { t: "p", n: 1, ch: "r", latch: 1 } },
      sg: ["Per una particella un muro sottile non è un muro. La probabilità di passare crolla con lo spessore: T ≈ e^(−2κL). Vai contro la barriera e usa il potere di Mimì.", "Questa è spessa due. Con più energia κ diminuisce: a Mimì serve un fotone."],
      h: ["Mimì passa le barriere sottili, Mumù no: aprile la strada dall'altra parte.", "Il fotone è troppo in alto per Mimì da sola. Chi può farle da scala?", "Mimì salta sulla schiena di Mumù sotto la sporgenza, prende il fotone e attraversa la barriera doppia."] },
    { m: 1, n: "Livelli energetici", pw: "t", map: [
      "##########################################",
      "#....#............................###....#",
      "#....#............................###....#",
      "#....#.................!.*........###..*.#",
      "#....#...............######.......###....#",
      "#.*..#............................###....#",
      "#....B............................CCC....#",
      "#....B......##....................CCC....#",
      "#.!..B..M.U.##..k...?.....e.......CCC.RX.#",
      "##########################################"], k: { B: { t: "b" }, k: { t: "c", m: 3 }, C: { t: "b", ex: "r" }, R: { t: "p", n: 1, ch: "r", latch: 1 } },
      sg: ["Bohr, 1913: l'energia di un atomo sale solo a gradini, e ogni gradino costa un fotone. Una barriera spessa tre ne chiede due."],
      h: ["Servono due fotoni: uno è vicino alla partenza, l'altro molto in alto.", "Cassa, Mumù, Mimì: uno sopra l'altro.", "Spingi la cassa sotto la sporgenza, sali con Mumù sulla cassa, poi con Mimì dal gradino alla sua schiena e su."] },
    { m: 1, n: "Sovrapposizione", pw: "ts", map: [
      "############################################",
      "#...............#......#........#..........#",
      "#...............#......#........#..........#",
      "#...*...........#......#........#.....*....#",
      "#...............#......#........#..........#",
      "#...............#......#........#..........#",
      "#...............D......E........G...===....#",
      "#...............D......E........G..........#",
      "#.M.U.?.........D.?S...E........G..oo....X.#",
      "##########.....############..###############",
      "##########.....############..###############",
      "##########....#############.################",
      "##########....#############.################",
      "##########P..*#############T################",
      "############################################"], k: { P: { t: "p", n: 1, ch: "p", latch: 1 }, D: { t: "d", ex: "p" }, S: { t: "p", n: 3, ch: "s" }, E: { t: "d", ex: "s|t" }, T: { t: "p", n: 1, ch: "t", latch: 1 }, G: { t: "d", ex: "t" } },
      sg: ["Mimì può stare in due posti insieme. Usa il suo potere per lasciare qui una copia; usalo di nuovo e la misura la fa ricomparire dove l'avevi lasciata.", "La porta resta aperta solo con 3 kg sulla pedana."],
      h: ["Da quella buca Mimì non risale a salti. Pensaci prima di scendere.", "Lascia la copia sul bordo, scendi, premi la pedana e torna alla copia.", "Mumù tiene aperta la porta, Mimì lascia la copia vicino alla seconda buca e fa lo stesso."] },
    { m: 1, n: "L'osservatore", pw: "ts", map: [
      "##########################################",
      "#.............#.............#............#",
      "#.............#.............#............#",
      "#......*......#.......*.....#......*.....#",
      "#.............#.............#............#",
      "#.............#.............#............#",
      "#.............B.............C............#",
      "#.............B.............C............#",
      "#.M.U..P.?....B..R..k.?.Q...C...T..oo..X.#",
      "##########################################"], k: { P: { t: "p", n: 3, ch: "p" }, B: { t: "b", ex: "r" }, R: { t: "p", n: 1, ch: "r", latch: 1 }, k: { t: "c", m: 2 }, Q: { t: "p", n: 5, ch: "q" }, C: { t: "b", ex: "t" }, T: { t: "p", n: 1, ch: "t", latch: 1 } }, eyes: [{ x: 11, y: 3, w: 7, h: 6, off: "p" }, { x: 25.5, y: 3, w: 6, h: 6, off: "q" }],
      sg: ["Un sistema osservato di continuo non cambia: è l'effetto Zenone quantistico. Finché l'occhio guarda, niente tunnel e niente copie.", "Quest'occhio si chiude con 5 kg."],
      h: ["L'occhio si chiude quando la sua pedana è premuta.", "Mumù resta sulla pedana mentre Mimì attraversa.", "Per il secondo occhio servono cassa e Mumù insieme sulla pedana."] },

    { m: 2, n: "Pozzo gravitazionale", pw: "tsw", map: [
      "########################################",
      "#.............................#........#",
      "#.............................#........#",
      "#.................*....########........#",
      "#..........................k..#........#",
      "#.............#######...#######...*....#",
      "#.............#######.........#........#",
      "#.*...........#######.........D........#",
      "#.M.U.?..oo........c#....P....D..oo..X.#",
      "########################################"], k: { c: { t: "c", m: 4 }, k: { t: "c", m: 4 }, P: { t: "p", n: 4, ch: "p" }, D: { t: "d", ex: "p" } },
      sg: ["Newton, 1687: ogni massa attira ogni altra massa. Il potere di Mumù apre un pozzo gravitazionale che tira le casse alla sua altezza. Con il pozzo acceso puoi muovere Mimì."],
      h: ["Quello che non si può spingere forse si può tirare.", "Mumù davanti al cunicolo tira fuori la cassa: diventa il gradino per salire. Mimì passa dalla sua schiena.", "Da sopra il blocco Mumù tira la cassa del cunicolo alto: cade, e la si spinge sulla pedana."] },
    { m: 2, n: "Peso su Marte", pw: "tsw", map: [
      "##############################################",
      "#....................................#.......#",
      "#....................................#.......#",
      "#.....................*..............#.......#",
      "#..................#######...........#.......#",
      "#..................#######...........#...*...#",
      "#..................#######...........#.......#",
      "#.*................#######...........#.......#",
      "#..................#######...........#.......#",
      "#..................#######...........D.......#",
      "#..................#######...........D.......#",
      "#.M.U.?.........?...c..........P.....D.RoXo..#",
      "##############################################"], zone: [{ x: 14, y: 0, w: 32, h: 13, g: .38 }], k: { c: { t: "c", m: 4 }, P: { t: "p", n: 2.6, ch: "p" }, D: { t: "d", ex: "p|r" }, R: { t: "p", n: .3, ch: "r", latch: 1 } },
      sg: ["La massa è sempre la stessa, il peso no: P = m·g. Di là dalla linea c'è la gravità di Marte, 0,38 volte quella della Terra.", "Qui 4 kg pesano come 1,5 sulla Terra. Le pedane misurano il peso, non la massa."],
      h: ["Su Marte Mimì può spingere cose che sulla Terra non muove, e tutti saltano molto più in alto.", "Mimì entra nel cunicolo e spinge la cassa fuori dall'altra parte. Mumù passa sopra.", "La pedana vuole 2,6: la cassa e Mumù insieme pesano 7 × 0,38 = 2,66."] },
    { m: 2, n: "Dilatazione del tempo", pw: "tsw", map: [
      "############################################",
      "#..............########.........#######....#",
      "#..............########.........#######....#",
      "#...*..........########....*....#######....#",
      "#..............########.........#######..*.#",
      "#..............########.........#######....#",
      "#.............................D............#",
      "#.............................D............#",
      "#.M.U.?..................R.?Q.D.........TX.#",
      "############################################"], k: { R: { t: "p", n: 1, ch: "r", latch: 1 }, Q: { t: "p", n: 3, ch: "q" }, D: { t: "d", ex: "q|t" }, T: { t: "p", n: 1, ch: "t", latch: 1 } }, pist: [{ x: 15, w: 2, y0: 6, y1: 9, per: .8, ph: 0, off: "r" }, { x: 18, w: 2, y0: 6, y1: 9, per: .8, ph: .5, off: "r" }, { x: 32, w: 1, y0: 6, y1: 9, per: .55, ph: 0, off: "t" }, { x: 34, w: 1, y0: 6, y1: 9, per: .55, ph: .4, off: "t" }],
      sg: ["Vicino a una grande massa il tempo scorre più piano: lo prevede la relatività generale, e i satelliti del GPS devono correggere i loro orologi. Le presse vanno troppo veloci, per ora.", "La porta vuole 3 kg sulla pedana."],
      h: ["Se il tempo delle presse rallentasse, ci si passerebbe.", "Mumù accende il pozzo vicino alle presse, poi si cambia e passa Mimì.", "Nella seconda parte Mumù accende il pozzo stando sulla pedana."] },
    { m: 2, n: "Lente gravitazionale", pw: "tsw", map: [
      "##########################################",
      "#........................#...............#",
      "#........................#...............#",
      "l........................#...............#",
      "#....*...................#...............#",
      "#........................#.......*.......#",
      "#............======......s...............#",
      "#........................D...............#",
      "#.M.U.?..................D..R..oo.....X..#",
      "##########################################"], k: { l: { t: "l", d: 1 }, s: { t: "s", ch: "s" }, D: { t: "d", ex: "s|r" }, R: { t: "p", n: 1, ch: "r", latch: 1 } },
      sg: ["Eddington, eclissi del 1919: la luce delle stelle passa vicino al Sole e si piega. Il raggio deve arrivare al sensore, ma va dritto."],
      h: ["La luce piega verso le masse. Chi ne ha una che si può accendere?", "Mumù deve stare sotto il raggio, sulla passerella, con il pozzo acceso.", "Prova più punti della passerella finché il raggio scende sul sensore, poi passa con Mimì."] },

    { m: 3, n: "Bilancio di reazione", pw: "tsw", map: [
      "##############################################",
      "#..........................#.................#",
      "#..........................#.................#",
      "#..........................#....*............#",
      "#..H....................O..#.................#",
      "########...............#####.................#",
      "#.........*................D.................#",
      "#..........................D....===..........#",
      "#.M.U.?...C....h..QQQ......D..?..e..o.o...X..#",
      "##############################################"], k: { H: { t: "c", m: 1, l: "H" }, h: { t: "c", m: 1, l: "H" }, C: { t: "c", m: 2, l: "C" }, O: { t: "c", m: 2, l: "O" }, Q: { t: "p", lab: "HHO", ch: "q", see: "H₂O" }, D: { t: "d", ex: "q", la: 1 } },
      sg: ["«Nulla si crea, nulla si distrugge»: Lavoisier pesava tutto prima e dopo. La pedana chiede gli atomi di una molecola d'acqua, né uno di più né uno di meno.", "2 H₂ + O₂ → 2 H₂O. I conti tornano sempre, se tornano gli atomi."],
      h: ["H₂O: due idrogeni e un ossigeno. Il carbonio non c'entra.", "Il carbonio va spinto lontano, oltre la pedana o fuori dai piedi. Gli atomi in alto li fa cadere Mimì.", "Mimì sale dalla schiena di Mumù e si mette dietro l'atomo per spingerlo giù."] },
    { m: 3, n: "Doppia elica", pw: "tsw", map: [
      "##############################################",
      "#............................#...............#",
      "#............................#...............#",
      "#...*........................#...............#",
      "#..........................a.#.......*.......#",
      "#.........................####...............#",
      "#.......#####................D....===........#",
      "#.......#####................D...............#",
      "#.M.U.?.#t.....g...1..2..3...D.?...o.o....X..#",
      "##############################################"], k: { a: { t: "c", m: 1, l: "A" }, t: { t: "c", m: 1, l: "T" }, g: { t: "c", m: 1, l: "G" }, 1: { t: "p", lab: "T", ch: "a", see: "A" }, 2: { t: "p", lab: "G", ch: "b", see: "C" }, 3: { t: "p", lab: "A", ch: "c", see: "T" }, D: { t: "d", ex: "a&b&c", la: 1 } },
      sg: ["Nel DNA le basi si appaiano sempre allo stesso modo: A con T, C con G. Completa il filamento.", "Rosalind Franklin fotografò la doppia elica ai raggi X: è la Foto 51, del 1952."],
      h: ["Sulla pedana A va la cassa T, sulla C va la G, sulla T va la A.", "La cassa T è in fondo a un cunicolo: si tira. La A è in alto a destra: si fa cadere.", "Prima porta la G sulla C. Poi Mumù, da destra, tira fuori la T con il pozzo e la spinge sulla A. La A cade da sola sulla T se Mimì la spinge da dietro."] },
    { m: 3, n: "Porte logiche", pw: "tsw", map: [
      "##################################################",
      "#.............................#............#.....#",
      "#.............................#............#.....#",
      "#...*.........................#............#.....#",
      "#.............................#......*.....#.....#",
      "#.............................#............#.....#",
      "#...................====......D......#######..*..#",
      "#.............................D............E.....#",
      "#.M.U.?.d..b..5...c..VV...e...D?.P..k..Q...E.oXo.#",
      "##################################################"], k: { d: { t: "c", m: 4, l: "4" }, b: { t: "c", m: 2, l: "2" }, 5: { t: "c", m: 5, l: "5" }, c: { t: "c", m: 3, l: "3" }, V: { t: "p", lab: "25", ch: "v", see: "7 = p + q" }, D: { t: "d", ex: "v", la: 1 }, k: { t: "c", m: 2 }, P: { t: "p", n: 1, ch: "p" }, Q: { t: "p", n: 1, ch: "q", latch: 0 }, E: { t: "d", ex: "p^q" } },
      sg: ["7 come somma di due numeri primi: un solo modo, e il 4 non è primo. Goldbach si chiedeva se funziona per ogni numero pari oltre il 2: non lo sappiamo ancora.", "XOR: la porta si apre se è premuta una pedana sola, non due e non zero."],
      h: ["I primi fino a 7 sono 2, 3, 5 e 7. Quali due fanno 7?", "Il 3 va spinto oltre le pedane, poi arrivano 5 e 2. Il 4 resta indietro.", "Per lo XOR basta la cassa su una pedana: poi nessuno deve toccare l'altra."] },
    { m: 3, n: "Il Demone di Maxwell", pw: "tsw", boss: 1, map: [
      "######################################################################",
      "#............#..............#######.........#................#.......#",
      "#............#..............#######.........l................#.......#",
      "#............#..............#######.........#................#.......#",
      "#......*.....#..............#######....*....#......*.........#.......#",
      "#............#..............#######.........#....======......s.......#",
      "#............B..............................G................F.......#",
      "#............B..............................G..##............F.......#",
      "#.M.U.P.?....B..R........?...............T..G..##?...........FZ..X...#",
      "######################################################################"], k: { P: { t: "p", n: 3, ch: "p" }, B: { t: "b", ex: "r" }, R: { t: "p", n: 1, ch: "r", latch: 1 }, Z: { t: "p", n: 1, ch: "u", latch: 1 }, T: { t: "p", n: 1, ch: "t", latch: 1 }, G: { t: "d", ex: "r&t" }, l: { t: "l", d: 1 }, s: { t: "s", ch: "s" }, F: { t: "d", ex: "r&t&s|u" } }, eyes: [{ x: 9.5, y: 3, w: 8, h: 6, off: "p" }], pist: [{ x: 28, w: 2, y0: 6, y1: 9, per: .7, ph: 0, off: "t" }, { x: 31, w: 2, y0: 6, y1: 9, per: .7, ph: .5, off: "t" }],
      sg: ["Il Demone divide le molecole veloci dalle lente senza spendere energia: così l'entropia scenderebbe da sola. Ma deve ricordare ogni molecola, e la sua memoria è di tre bit.", "Un bit è pieno. Le presse sono sue.", "Landauer, 1961: cancellare un bit costa energia, almeno k·T·ln 2. Riempi l'ultimo e il Demone dovrà pagare."],
      h: ["Tre bit, tre poteri: l'occhio, il tempo, la luce.", "Primo: Mumù chiude l'occhio e Mimì attraversa. Secondo: Mumù rallenta le presse e passa Mimì.", "Terzo: Mumù sulla passerella piega il raggio fino al sensore; la porta resta aperta solo finché arriva la luce."] }];
  // ---- seconda stanza di ogni livello, attaccata a destra della prima: fl riga del pavimento all'ingresso, e0 fotoni già presi, z gravità. % parete finta, $ reperto segreto
  const B = [
    { map: [
      "###########################################",
      "#............#.............G..*......######",
      "#............#.............G.........######",
      "#............#..........####.........######",
      "#.....P......#.............#.........######",
      "#....====....#......S......#.........######",
      "#............D.....====....F.........######",
      ".............D.............F.........%%...#",
      ".........?...D.?.Q.........F...R..X..%%o$o#",
      "###########################################"], fl: 9, k: {P: {t: "p", n: 1, ch: "p"}, Q: {t: "p", n: 3, ch: "q", latch: 1}, D: {t: "d", ex: "p|q"}, S: {t: "p", n: 3, ch: "s"}, G: {t: "d", ex: "s"}, R: {t: "p", n: 1, ch: "r", latch: 1}, F: {t: "d", ex: "r"}},
      sg: ["Questa porta si richiude: chi la apre non può passarci.","Un corpo in moto porta con sé quello che ha sopra. Mimì resta in groppa anche mentre Mumù salta."],
      h: ["Mimì può tenere aperta una porta per Mumù.","Mimì sale sulla pedana in alto dalla schiena di Mumù. Mumù passa e preme la pedana da 3 kg.","Poi Mumù porta Mimì in groppa sul ripiano: da lì Mimì salta ancora più su."] },
    { map: [
      "###########################################",
      "#...................#.....................#",
      "#...................#.....................#",
      "#...................#.........*...........#",
      "#....b..............#.................X...#",
      "#..====.............#............##########",
      "#...................D............##########",
      "....................D............##########",
      "..........a.e..PP.?.D..R.....c...%oo$o#####",
      "###########################################"], fl: 9, k: {b: {t: "c", m: 2}, a: {t: "c", m: 4}, c: {t: "c", m: 5}, P: {t: "p", n: 7, ch: "p"}, R: {t: "p", n: 3, ch: "r", latch: 1}, D: {t: "d", ex: "p|r"}},
      sg: ["Sette chili. Dall'altra parte però ne servono tre."],
      h: ["Conta chi deve passare: la pedana di là vuole 3 kg.","7 = 4 + 2 + 1. Sul ripiano in alto c'è una cassa che solo Mimì può raggiungere.","Alla fine la cassa da 5 kg fa da gradino per Mumù."] },
    { map: [
      "##################################",
      "#.............####################",
      "#.............####################",
      "#.............####################",
      "#...c.........####################",
      "#..====.......#..............#####",
      "#.............#....*.........#####",
      "..............#P.............%..##",
      "........?.....###............%o$##",
      "###########...#............==#####",
      "####..#####...#..............#####",
      "####..#####...#..............#####",
      "####..#####...#..........===.#####",
      "####..#####..................D...#",
      "####..#####.....?............D.X.#",
      "####..############################",
      "####k.############################",
      "##################################"], fl: 9, k: {k: {t: "c", m: 4}, c: {t: "c", m: 2}, P: {t: "p", n: 1, ch: "p", latch: 1}, D: {t: "d", ex: "p"}}, lifts: [{x: 4, w: 2, y: 17, a: 11, b: 17, con: 1}, {x: 11, w: 3, y: 9, a: 9, b: 15, con: 0}, {x: 18, w: 2, y: 15, a: 9, b: 15, con: 3}, {x: 22, w: 2, y: 9, a: 9, b: 15, con: 2}],
      sg: ["Il contrappeso nascosto è di 4 kg: in perfetto equilibrio con voi due. L'equilibrio non porta da nessuna parte.","Qui sotto la carrucola è la stessa. Pensate a chi deve salire."],
      h: ["Per scendere bisogna pesare più del contrappeso.","Fai cadere la cassa dal ripiano, spingila sulla pedana e salite tutte e due.","Sotto: Mimì sulla pedana bassa, Mumù salta su quella alta passando dalla passerella."] },
    { map: [
      "#######################################################",
      "#.............................#.............#......####",
      "#.............................#.............#......####",
      "#.....................*.......#.............#......####",
      "#.............................#...m.........#......%o$#",
      "#.............................#..====.......#....==####",
      "#.............................D.............E......####",
      "..............................D.............E......####",
      "....a..b..c..d.?..R...T..QQ...D.........V...E.X....####",
      "#######################################################"], fl: 9, k: {a: {t: "c", m: 4}, b: {t: "c", m: 1}, c: {t: "c", m: 2}, d: {t: "c", m: 3}, m: {t: "c", m: 2}, R: {t: "p", n: 5, ch: "r", k: "eq"}, T: {t: "p", n: 4, ch: "t", k: "eq"}, Q: {t: "p", n: 5, ch: "q", k: "eq"}, D: {t: "d", ex: "q&r&t", la: 1}, V: {t: "p", n: 6, ch: "v", k: "eq"}, E: {t: "d", ex: "v", la: 1}},
      sg: ["5 + 4 + 5 = 14. Casse e mucche insieme pesano 14 kg: non avanza niente."],
      h: ["Serve ogni chilo che c'è, mucche comprese.","Le casse non si scavalcano fra loro: parti da quella più a destra. 3 + 2 = 5.","La cassa da 1 con Mumù fa 4, quella da 4 con Mimì fa 5."] },
    { map: [
      "################################################",
      "#............B.......########..............#####",
      "#............B.*.....########..............#####",
      "#.........####.......########..............#####",
      "#............#.......########..............%...#",
      "#............#.......########..............%o$o#",
      "#....====....D.......########..............#####",
      ".............D.......CC...EEE..............#####",
      ".............D...P.?.CC.!.EEE...R.....X....#####",
      "################################################"], fl: 9, e0: 1, k: {B: {t: "b"}, P: {t: "p", n: 1, ch: "p", latch: 1}, D: {t: "d", ex: "p"}, C: {t: "b", ex: "r"}, E: {t: "b", ex: "r"}, R: {t: "p", n: 1, ch: "r", latch: 1}},
      sg: ["Una buca di potenziale: dentro c'è un fotone, fuori due barriere diverse. Entrare è più facile che uscire."],
      h: ["Il primo passaggio è in alto, più in alto di quanto Mimì arrivi dal suolo.","Mumù salta sul ripiano con Mimì in groppa, poi Mimì salta sul muro e attraversa la barriera.","Nella camera chiusa Mimì prende il fotone: con quello esce dall'altra parte."] },
    { map: [
      "####################################################",
      "#..................###................####.........#",
      "#..................BBB................####.........#",
      "#..................BBB.*.......!......%o$o#........#",
      "#...............######......==========####.........#",
      "#.....k.........######................####.........#",
      "#...=====..........D..................####.........#",
      "...................D..................CCCC.........#",
      "...................D....P........e.?..CCCC..R...X..#",
      "####################################################"], fl: 9, e0: 2, k: {k: {t: "c", m: 3}, B: {t: "b"}, P: {t: "p", n: 1, ch: "p", latch: 1}, D: {t: "d", ex: "p"}, C: {t: "b", ex: "r"}, R: {t: "p", n: 1, ch: "r", latch: 1}},
      sg: ["Spessa quattro: servono tre fotoni."],
      h: ["Anche questa volta serve una torre di tre.","Mumù salta sul ripiano e fa cadere la cassa. Cassa, Mumù, Mimì sotto il muro.","La cassa serve ancora: spingila oltre la porta, sotto l'ultimo fotone."] },
    { map: [
      "############################################",
      "#.........#..................#.............#",
      "#.........#..................#.............#",
      "#.........#....*.............G.............#",
      "#.........#.............?....G.............#",
      "#.........#...........######.#.............#",
      "#.........D...........######.#.............#",
      "..........D...........######.#.............#",
      "....Q.....D.?.....b...######.#...F....X....#",
      "###############..###########.###############",
      "###############..###########.###############",
      "###############..###########.###############",
      "###############T.%o$########A###############",
      "############################################"], fl: 9, k: {Q: {t: "p", n: 3, ch: "q"}, T: {t: "p", n: 1, ch: "t"}, D: {t: "d", ex: "q|t"}, b: {t: "p", n: 3, ch: "b"}, A: {t: "p", n: 1, ch: "a", latch: 1}, G: {t: "d", ex: "a&b|f"}, F: {t: "p", n: 1, ch: "f", latch: 1}}, lifts: [{x: 20, w: 2, y: 9, a: 5, b: 9, ex: "f", osc: 1}],
      sg: ["In fondo alla buca c'è una pedana che non resta giù. Chi ci sta sopra deve restarci finché serve.","Un pozzo senza uscita. Per una particella sola, almeno."],
      h: ["Mentre Mimì tiene la pedana, Mumù passa. Poi Mimì deve poter tornare.","Copia sul bordo, giù nella buca, Mumù attraversa, potere per risalire.","Sul blocco alto: copia, giù nel pozzo, ritorno. Poi Mumù va sulla pedana da 3 kg."] },
    { map: [
      "###########################################",
      "#................#.........#..........#####",
      "#................#.........#..........#####",
      "#................#...*.....#..........%...#",
      "#....k...........#.........#..........%o$o#",
      "#..====..........#.........#......===.#####",
      "#................B.........D..........#####",
      ".................B.........D..........#####",
      "..........?.Q....B.........D..X.......#####",
      "#####################..####################",
      "#####################..####################",
      "#####################..####################",
      "#####################T.####################",
      "###########################################"], fl: 9, k: {k: {t: "c", m: 2}, Q: {t: "p", n: 5, ch: "q"}, B: {t: "b", ex: "t"}, T: {t: "p", n: 1, ch: "t", latch: 1}, D: {t: "d", ex: "t"}}, eyes: [{x: 14.5, y: 3, w: 11, h: 10, off: "q"}],
      sg: ["L'occhio guarda la barriera e anche la buca. Una copia osservata non resta copia."],
      h: ["L'occhio deve restare chiuso per tutto il viaggio di Mimì, andata e ritorno.","La cassa è sul ripiano: solo Mimì può farla cadere. Cassa e Mumù pesano 5 kg.","Mimì attraversa, lascia la copia prima della buca, preme e ritorna. Mumù non si muove."] },
    { map: [
      "#################################################",
      "#.............###..............#######......#####",
      "#.............###..............#######......#####",
      "#.............###...*..........#######......#####",
      "#.............###..............#######......#####",
      "#.............###...........VV....k.W#......#####",
      "#.............DDD.......=============F......#####",
      "..............DDD....................F......#####",
      "......?........a....?................F...X..%o$##",
      "#########P#######################################",
      "#################################################"], fl: 9, k: {a: {t: "c", m: 4}, k: {t: "c", m: 4}, P: {t: "p", n: 4, ch: "p"}, D: {t: "d", ex: "p"}, V: {t: "p", n: 4, ch: "v"}, W: {t: "p", n: 1, ch: "w", latch: 1}, F: {t: "d", ex: "v&w"}},
      sg: ["La pedana è in fondo alla buca, la cassa in fondo al cunicolo. Le orbite sono solo cadute ben prese.","Dietro la cassa c'è posto solo per Mimì."],
      h: ["Una cassa tirata dal pozzo cade dove trova il vuoto.","Mumù sul bordo della buca accende il pozzo: la cassa esce dal cunicolo e ci cade dentro.","In alto: Mumù subito a sinistra delle pedane tira la cassa, poi Mimì entra nel cunicolo libero."] },
    { map: [
      "########################################",
      "#.....................#................#",
      "#.....................#................#",
      "#.....................#................#",
      "#.....................#................#",
      "#.....................#................#",
      "#.....................#................#",
      "#.....................#................#",
      "##########............#...*............#",
      "#.....a...............#...........X....#",
      "##########..====......#.......##########",
      "#.....................#.......##########",
      "#.....................#.......##########",
      "#.....................#.......##########",
      "#.....................#.......##########",
      "#.....................D.......##########",
      "......................D.......##########",
      ".............?....Q...D.......%oo$######",
      "########################################"], fl: 18, z: 0.38, k: {a: {t: "c", m: 4}, Q: {t: "p", n: 3.04, ch: "q"}, D: {t: "d", ex: "q", la: 1}},
      sg: ["Otto chili di massa, su Marte, pesano come 3,04 kg sulla Terra."],
      h: ["Tutto quello che ha una massa serve su quella pedana.","Mumù arriva fin sulla passerella: da lì il pozzo tira fuori la cassa.","Cassa, Mumù e Mimì una sopra l'altra: 8 × 0,38 = 3,04. Poi Mimì sale dalla schiena di Mumù."] },
    { map: [
      "####################################################",
      "#....................G.........########.#..........#",
      "#....................G..*......########.#..........#",
      "#..........###########.........########.#..........#",
      "#..........%o$o#######.........########.#..........#",
      "#..........###########.........########.#..........#",
      "#......===.....................E........B..........#",
      "...............................E........B..........#",
      ".........?...............R...Q.E........B..T...X...#",
      "####################################################"], fl: 9, k: {R: {t: "p", n: 1, ch: "r", latch: 1}, G: {t: "d", ex: "r"}, Q: {t: "p", n: 3, ch: "q"}, E: {t: "d", ex: "q|t"}, B: {t: "b", ex: "t"}, T: {t: "p", n: 1, ch: "t", latch: 1}}, pist: [{x: 12, w: 2, y0: 6, y1: 9, per: 0.7, ph: 0, off: "r"}, {x: 15, w: 2, y0: 6, y1: 9, per: 0.7, ph: 0.4, off: "r"}, {x: 18, w: 2, y0: 6, y1: 9, per: 0.7, ph: 0.7, off: "r"}, {x: 33, w: 1, y0: 6, y1: 9, per: 0.5, ph: 0.3, off: "t"}, {x: 35, w: 1, y0: 6, y1: 9, per: 0.5, ph: 0.8, off: "t"}],
      sg: ["Tre presse, e il pozzo arriva solo a sei caselle. La gravità attraversa anche il soffitto."],
      h: ["Mumù non deve per forza stare davanti alle presse.","Dalla passerella Mumù sale sopra le presse e accende il pozzo a metà.","Alla fine Mumù rallenta le presse dalla pedana, e Mimì attraversa anche la barriera."] },
    { map: [
      "##################################################",
      "#...........#...............*........#.......#####",
      "#...........#........................#.......#####",
      "#...........l....a...................#.......#####",
      "#...........#...====.................#.......%...#",
      "#...........#........................#.......%o$o#",
      "#........................======......s.......#####",
      ".....................................E.......#####",
      ".........?.....#.................P...E...X...#####",
      "##################################################"], fl: 9, k: {l: {t: "l", d: 1}, s: {t: "s", ch: "s"}, a: {t: "c", m: 2}, P: {t: "p", n: 2, ch: "p"}, E: {t: "d", ex: "s&p", la: 1}},
      sg: ["Eclissi totale: una cassa copre il raggio. E alla porta non basta la luce."],
      h: ["La cassa va tolta dal raggio, ma non va buttata.","Mumù sul gradino, Mimì dalla sua schiena: spingi la cassa giù dal ripiano e poi sulla pedana.","Con la cassa sulla pedana, Mumù piega il raggio dalla passerella."] },
    { map: [
      "##################################################",
      "#.......................####........#........#####",
      "#.......................####........#........#####",
      "#.................*.....####........#........#####",
      "#....c..................####....R...#........#####",
      "#..====.................####..====..#........#####",
      "#.......................DDDD........E........#####",
      "........................DDDD........E........#####",
      ".........a..h.?..QQQ......b.........E..S..X..%o$##",
      "#####################.############################",
      "##################################################"], fl: 9, k: {c: {t: "c", m: 2, l: "C"}, a: {t: "c", m: 2, l: "O"}, h: {t: "c", m: 1, l: "H"}, b: {t: "c", m: 2, l: "O"}, Q: {t: "p", lab: "COO", ch: "q", see: "CO₂"}, D: {t: "d", ex: "q", la: 1}, R: {t: "p", n: 1, ch: "r"}, S: {t: "p", n: 3, ch: "z", latch: 1}, E: {t: "d", ex: "r|z"}},
      sg: ["Anidride carbonica: un carbonio e due ossigeni. L'idrogeno qui è di troppo, ma può tappare un buco."],
      h: ["L'idrogeno va tolto di mezzo, e la buca oltre le pedane è profonda giusto una cassa.","Spingi l'idrogeno nella buca. L'ossigeno nel cunicolo ci passa sopra se lo tira Mumù.","Il carbonio è sul ripiano: lo fa cadere Mimì. Poi Mimì tiene aperta l'ultima porta dall'alto."] },
    { map: [
      "#######################################################",
      "#.............................#....................####",
      "#.............................#....................####",
      "#.....................*.......#........####........####",
      "#......u......................#...........#........####",
      "#....====.....................#...........#........####",
      "#.............................D...====....F........####",
      "..............................D...........F........####",
      "....a.......g..t.?.1..2..3....D...........F..R..X..%$##",
      "#######################################################"], fl: 9, k: {1: {t: "p", lab: "A", ch: "a", see: "T"}, 2: {t: "p", lab: "U", ch: "b", see: "A"}, 3: {t: "p", lab: "G", ch: "c", see: "C"}, u: {t: "c", m: 1, l: "U"}, a: {t: "c", m: 1, l: "A"}, g: {t: "c", m: 1, l: "G"}, t: {t: "c", m: 1, l: "T"}, D: {t: "d", ex: "a&b&c", la: 1}, R: {t: "p", n: 1, ch: "r", latch: 1}, F: {t: "d", ex: "r"}},
      sg: ["Ora si copia il DNA in RNA. Nell'RNA la T non esiste: di fronte alla A si mette la U. Viene fuori AUG, il segnale da cui parte ogni proteina."],
      h: ["Una delle casse è di troppo: nell'RNA non c'è posto per la T.","Spingi la T oltre tutte le pedane, poi G, U e A in quest'ordine.","La U è sul ripiano. Alla fine Mumù porta Mimì in groppa fino al ripiano, e Mimì salta sul muro."] },
    { map: [
      "#########################################################",
      "#...............#...........####............#........####",
      "#...............#...........####............#........####",
      "#...............#.......*...####............#........####",
      "#...............#...........####............#........####",
      "#...............#...........####............#........####",
      "#...............D...........EEEE............F........####",
      "................D...........EEEE............F........####",
      "..?.A.k..B...C..D..K.?.WW....V......Y...Z...F..J..X..%$##",
      "#########################################################"], fl: 9, k: {k: {t: "c", m: 2}, A: {t: "p", n: 1, ch: "a"}, B: {t: "p", n: 1, ch: "b"}, C: {t: "p", n: 1, ch: "c"}, D: {t: "d", ex: "a&b|b&c|a&c|k"}, K: {t: "p", n: 3, ch: "k", latch: 1}, W: {t: "p", n: 4, ch: "u"}, V: {t: "p", n: 1, ch: "v", tx: "NOT"}, E: {t: "d", ex: "u&!v|j"}, Y: {t: "p", n: 1, ch: "x"}, Z: {t: "p", n: 1, ch: "y"}, F: {t: "d", ex: "x^y|j"}, J: {t: "p", n: 3, ch: "j", latch: 1}}, cr: [{x: 29.4, y: 9, m: 4}],
      sg: ["Porta di maggioranza: si apre se sono premute almeno due pedane su tre. Così votano i computer delle sonde spaziali.","NOT: questa pedana deve restare libera, e ora non lo è."],
      h: ["Due voti su tre: uno può darlo una cassa.","Cassa su una pedana e Mimì su un'altra: Mumù passa. Poi il pozzo tira la cassa giù dalla pedana NOT.","La cassa tirata deve finire sulla pedana da 4 kg. All'ultima porta, una pedana sola delle due."] },
    { map: [
      "##################################################################",
      "#.............###...#........#........................#..........#",
      "#.............###...#........#........................#..........#",
      "#.............###...#..*.....l........................#..........#",
      "#.............###...#........#........................#..........#",
      "#.............###...#........#........................#..........#",
      "#.............DDD...B.....................======......s..........#",
      "..............DDD...B.................................E..........#",
      "......?...PP...a....B............?....................E..Z...X...#",
      "#######################..#########################################",
      "#######################..#########################################",
      "#######################..#########################################",
      "#######################T.%o$######################################",
      "##################################################################"], fl: 9, k: {P: {t: "p", n: 4, ch: "p"}, a: {t: "c", m: 4}, D: {t: "d", ex: "t"}, B: {t: "b", ex: "t"}, T: {t: "p", n: 1, ch: "t", latch: 1}, l: {t: "l", d: 1}, s: {t: "s", ch: "s"}, E: {t: "d", ex: "s|z"}, Z: {t: "p", n: 1, ch: "z", latch: 1}}, eyes: [{x: 17, y: 3, w: 9.5, h: 10, off: "p"}],
      sg: ["L'ultimo occhio del Demone. Questa volta Mumù non può restare a tenerlo chiuso.","Resta la luce. Anche il Demone ha bisogno di vedere."],
      h: ["Una cassa può tenere chiuso l'occhio al posto di Mumù.","Mumù tira la cassa dal cunicolo sulle pedane. Mimì passa dal cunicolo, attraversa, lascia la copia e scende.","Poi Mumù piega il raggio dalla passerella e Mimì passa la porta."] }];
  // unisce le due stanze: le lettere e i canali della seconda diventano altri simboli, così non si confondono con quelli della prima
  function unisci(A, b, dx) {
    const fa = A.map.findIndex((r, y) => y > 1 && r[dx - 2] === "#"), dy = fa - b.fl, su = Math.max(0, -dy), W = dx + b.map[0].length, H = Math.max(A.map.length + su, b.map.length + dy + su), g = Array.from({ length: H }, () => Array(W).fill("#")), C = c => String.fromCharCode(0x500 + c.charCodeAt(0)), K = c => String.fromCharCode(0x400 + c.charCodeAt(0)), E = e => e.replace(/[a-z]/g, K), k = {};
    A.map.forEach((r, y) => { for (let x = 0; x < dx; x++) g[y + su][x] = r[x] === "X" ? "." : r[x] || "#"; }); b.map.forEach((r, y) => { [...r].forEach((c, x) => g[y + dy + su][x + dx] = b.k[c] ? C(c) : c); });
    for (const c in b.k) { const q = { ...b.k[c] }; if (q.ch) q.ch = K(q.ch); if (q.ex) q.ex = E(q.ex); k[C(c)] = q; }
    const sp = (l, x, y) => (l || []).map(q => { const n = { ...q, x: q.x + x }; if (q.ex) n.ex = x ? E(q.ex) : q.ex; if (q.off) n.off = x ? E(q.off) : q.off; for (const c of ["y", "a", "b", "y0", "y1"]) if (c in q) n[c] = q[c] + y; return n; }), y1 = dy + su, nl = (A.lifts || []).length;
    return { ...A, map: g.map(r => r.join("")), k: { ...A.k, ...k }, dx, dy: y1, su, sg: [...A.sg, ...b.sg], h: [A.h, b.h], lifts: [...sp(A.lifts, 0, su), ...sp(b.lifts, dx, y1).map(l => l.con === undefined ? l : { ...l, con: l.con + nl })], pist: [...sp(A.pist, 0, su), ...sp(b.pist, dx, y1)], eyes: [...sp(A.eyes, 0, su), ...sp(b.eyes, dx, y1)], zone: [...(A.zone || []).map(z => ({ ...z, y: 0, h: H })), ...(b.z ? [{ x: dx, y: 0, w: W - dx, h: H, g: b.z }] : [])], cr: (b.cr || []).map(c => ({ ...c, x: c.x + dx, y: c.y + y1 })) };
  }
  const UNO = L.slice(); L.forEach((l, i) => { const w = l.map[0].length; L[i] = unisci(l, B[i], w - 1); });
  // ---- livelli a stanze: ogni stanza è un rompicapo con le sue misure; un livello ne mette in fila da due a quattro. Pavimento alla riga 9, porta d'uscita nell'ultima colonna
  const p = (n, ch, z) => ({ t: "p", n, ch, ...z }), GIU = { latch: 1 }, d = (ex, z) => ({ t: "d", ex, ...z }), cs = (m, l, v) => l ? { t: "c", m, l, v } : { t: "c", m };
  const ST = {
    // Mimì sotto il muro, Mumù sulla pedana da 3 kg
    basso: ({ n = 2 }) => ({ W: 17 + n, f: q => { q.f(6, 1, 5 + n, 5); q.f(6, 6, 5 + n, 7, "A"); q.s(9 + n, 8, "P"); q.s(12 + n, 8, "Q"); q.s(5, 3, "*"); }, k: { A: d("p"), P: p(1, "p", GIU), Q: p(3, "q", GIU) }, ex: "q" }),
    // pedana sul ripiano: ci arriva solo Mimì dalla schiena di Mumù
    alto: ({ x = 7, tieni }) => ({ W: x + (tieni ? 16 : 10), f: q => { q.f(x, 5, x + 3, 5, "="); q.s(x + 2, 4, "P"); q.s(x + 1, 2, "*"); if (tieni) { q.f(x + 7, 1, x + 7, 5); q.f(x + 7, 6, x + 7, 8, "A"); q.s(x + 11, 8, "Q"); } }, k: { P: p(1, "p", tieni ? {} : GIU), A: d("p|q"), Q: p(3, "q", GIU) }, ex: tieni ? "q" : "p" }),
    // cassa, Mumù, Mimì
    torre: ({ m = 2, su }) => ({ W: su ? 26 : 20, f: q => { const x = su ? 17 : 11; if (su) { q.f(3, 5, 6, 5, "="); q.s(5, 4, "c"); } else q.s(5, 8, "c"); q.f(x, 4, x + 3, 4, "="); q.s(x + 2, 3, "P"); q.s(x, 1, "*"); }, k: { c: cs(m), P: p(1, "p", GIU) }, ex: "p" }),
    // casse da mettere sulle pedane: r sul ripiano, c per terra, [x, massa, sigla]; pd: [x, larghezza, che cosa vuole]
    pesi: ({ c = [], r = [], pd, ex, la = 1, W = 22, n = [3, 2] }) => { const k = {}; let i = 0; const f = q => { r.forEach(([x]) => { q.f(x - 2, 5, x + 1, 5, "="); }); r.forEach(([x], j) => q.s(x, 4, "abcdefgh"[j])); c.forEach(([x], j) => q.s(x, pd.some(([X, w]) => x >= X && x < X + w) ? 7 : 8, "abcdefgh"[j + r.length])); pd.forEach(([x, w], j) => q.f(x, 8, x + w - 1, 8, "PQRS"[j])); q.s(...n, "*"); }; for (const [, m, l, v] of [...r, ...c]) k["abcdefgh"[i++]] = cs(m, l, v); pd.forEach(([, , z], j) => k["PQRS"[j]] = { t: "p", n: 1, ch: "pqrs"[j], ...z }); return { W, f, k, ex: ex || pd.map((_, j) => "pqrs"[j]).join("&"), la }; },
    // la molla lancia Mimì tre volte più in alto di Mumù
    molla: ({ x = 6, h = 3 }) => ({ W: x + 14, f: q => { q.s(x, 9, "^"); q.f(x + 3, h, x + 6, h, "="); q.s(x + 5, h - 1, "P"); q.s(x + 10, 8, "Q"); q.s(x, 2, "*"); }, k: { P: p(1, "p"), Q: p(3, "q") }, ex: "p&q", la: 1 }),
    // il nastro porta la cassa dove Mumù non passa
    nastro: ({ m = 4, n = 4 }) => ({ W: 28, f: q => { q.s(4, 8, "c"); q.f(7, 9, 9 + n, 9, ">"); q.f(9, 1, 8 + n, 5); q.f(9, 6, 8 + n, 7, "A"); q.s(10 + n, 8, "P"); q.f(18, 5, 21, 5, "="); q.s(20, 4, "R"); q.s(5, 2, "*"); }, k: { c: cs(m), A: d("p", { la: 1 }), P: p(m, "p"), R: p(1, "r", GIU) }, ex: "r" }),
    // due pedane appese: scende Mumù, sale Mimì
    carrucola: () => ({ W: 22, f: q => { q.f(14, 7, 15, 8); q.f(6, 3, 9, 3, "="); q.s(8, 2, "P"); q.s(12, 3, "*"); }, k: { P: p(1, "p", GIU) }, lifts: [{ x: 3, w: 2, y: 9, a: 5, b: 9, con: 1 }, { x: 17, w: 2, y: 5, a: 5, b: 9, con: 0 }], ex: "p" }),
    // il montacarichi va finché qualcuno tiene la pedana
    monta: ({ h = 3 }) => ({ W: 20, f: q => { q.s(4, 8, "Q"); q.f(10, h, 13, h, "="); q.s(12, h - 1, "P"); q.s(15, 4, "*"); }, k: { Q: p(3, "q"), P: p(1, "p", GIU) }, lifts: [{ x: 7, w: 2, y: 9, a: h, b: 9, ex: "q", osc: 1 }], ex: "p" }),
    // presse; pw: vanno così veloci che serve il pozzo
    presse: ({ per = 2.4, xs = [8, 11] }) => { const e = xs[xs.length - 1]; return { W: e + 10, f: q => { q.f(xs[0] - 1, 1, e + 2, 5); q.s(e + 5, 8, "R"); q.s(4, 4, "*"); }, k: { R: p(1, "r", GIU) }, pist: xs.map((x, i) => ({ x, w: 2, y0: 6, y1: 9, per, ph: i * .4 % 1, off: "r" })), ex: "r" }; },
    // il salto lungo lo fa Mumù, con Mimì in groppa
    groppa: () => ({ W: 24, f: q => { q.f(7, 9, 11, 9, "."); q.f(7, 10, 11, 10, "~"); q.f(12, 8, 14, 8); q.s(18, 8, "V"); q.s(9, 3, "*"); }, k: { V: p(4, "v", GIU) }, ex: "v" }),
    // la pedana è in fondo a una buca larga una cassa
    buca: ({ c = [[5, 2]], n = 2, x = 11 }) => { const k = { P: p(n, "p") }; c.forEach(([, m], i) => k["abc"[i]] = cs(m)); return { W: x + 9, f: q => { c.forEach(([X], i) => q.s(X, 8, "abc"[i])); q.s(x, 9, "P"); q.s(x + 3, 3, "*"); }, k, ex: "p", la: 1 }; },
    // una tiene la porta all'altra, e poi viceversa
    staffetta: () => ({ W: 24, f: q => { q.s(4, 8, "P"); q.f(8, 1, 8, 5); q.f(8, 6, 8, 8, "A"); q.s(12, 8, "Q"); q.f(14, 5, 17, 5, "="); q.s(16, 4, "R"); q.s(11, 3, "*"); }, k: { P: p(1, "p"), A: d("p|q"), Q: p(3, "q", GIU), R: p(1, "r", GIU) }, ex: "r" }),
    // barriera spessa n; f: fotoni sul ripiano
    tunnel: ({ n = 1, f = 0 }) => { const x = f ? 14 : 7; return { W: x + n + 8, f: q => { if (f) { q.f(6, 5, 9, 5, "="); q.s(7, 4, "!"); } q.f(x, 1, x + n - 1, 5); q.f(x, 6, x + n - 1, 8, "B"); q.s(x + n + 3, 8, "R"); q.s(4, 3, "*"); }, k: { B: { t: "b", ex: "r" }, R: p(1, "r", GIU) }, ex: "r" }; },
    // la camera col fotone: si entra da una barriera e si esce da una più spessa
    camera: ({ a = 1, b = 2 }) => ({ W: 18 + a + b, f: q => { q.f(6, 1, 10 + a + b, 5); q.f(6, 6, 5 + a, 8, "B"); q.f(11 + a, 6, 10 + a + b, 8, "C"); q.s(8 + a, 8, "!"); q.s(14 + a + b, 8, "R"); q.s(3, 3, "*"); }, k: { B: { t: "b", ex: "r" }, C: { t: "b", ex: "r" }, R: p(1, "r", GIU) }, ex: "r" }),
    // buca senza uscita: si torna con la copia
    pozzo: ({ p: h = 4 }) => ({ W: 18, f: q => { q.f(8, 9, 9, 8 + h, "."); q.s(8, 8 + h, "T"); q.s(9, 3, "*"); }, k: { T: p(1, "t", GIU) }, ex: "t" }),
    // la pedana in fondo va tenuta premuta finché passa Mumù
    tieni: () => ({ W: 25, f: q => { q.f(6, 9, 7, 12, "."); q.s(6, 12, "T"); q.f(13, 1, 13, 5); q.f(13, 6, 13, 8, "A"); q.s(17, 8, "Q"); q.s(20, 3, "*"); }, k: { T: p(1, "t"), A: d("t|q"), Q: p(3, "q", GIU) }, ex: "q" }),
    // un cunicolo sotto il pavimento
    sotto: ({ l = 6 }) => ({ W: 14 + l, f: q => { q.f(6, 9, 6, 12, "."); q.f(6, 12, 6 + l, 12, "."); q.s(6 + l, 12, "T"); q.s(4 + l, 12, "*"); }, k: { T: p(1, "t", GIU) }, ex: "t" }),
    // l'occhio si chiude con n kg
    occhio: ({ m = 2, n = 5, su }) => ({ W: 26, f: q => { if (su) { q.f(3, 5, 6, 5, "="); q.s(5, 4, "c"); } else q.s(4, 8, "c"); q.s(10, 8, "Q"); q.f(16, 1, 16, 5); q.f(16, 6, 16, 8, "B"); q.s(20, 8, "R"); q.s(22, 3, "*"); }, k: { c: cs(m), Q: p(n, "q"), B: { t: "b", ex: "r" }, R: p(1, "r", GIU) }, eyes: [{ x: 13.5, y: 3, w: 6, h: 6, off: "q" }], ex: "r" }),
    // la cassa è in fondo a un cunicolo: la tira il pozzo
    tira: ({ m = 4, n = 4, v = 0 }) => ({ W: 20 + v, f: q => { q.f(10, 1, 13 + v, 5); q.f(10, 6, 13 + v, 7, "A"); q.s(12 + v, 8, "c"); q.s(5, 8, "P"); q.s(7, 3, "*"); }, k: { c: cs(m), P: p(n, "p"), A: d("p", { la: 1 }) } }),
    // il raggio va piegato fino al sensore
    lente: ({ a = 3, b = 6, x = 9, y = 6 }) => ({ W: 27, f: q => { q.s(0, a, "l"); q.f(x, y, x + 5, y, "="); q.f(22, 1, 22, 5); q.s(22, b, "s"); q.f(22, b + 1, 22, 8, "A"); if (b > 6) q.f(22, 6, 22, b - 1); q.s(24, 8, "R"); q.s(6, 1, "*"); }, k: { l: { t: "l", d: 1 }, s: { t: "s", ch: "s" }, A: d("s|r"), R: p(1, "r", GIU) }, ex: "r" }),
    // come su Giove: tutto pesa di più, il salto è corto e la cassa fa da gradino
    giove: ({ h = 2 }) => ({ W: 20, f: q => { q.s(4, 8, "c"); q.f(9, 9 - h, 14, 8); q.s(12, 3 + h, "*"); }, k: { c: cs(3) }, z: 2.5 }),
    // un muro alto h
    muro: ({ h = 6, z }) => ({ W: 20, f: q => { q.f(8, 9 - h, 11, 8); q.s(15, 3, "*"); q.s(14, 8, "V"); }, k: { V: { t: "p", n: 4 * (z || 1), ch: "v", latch: 1 } }, ex: "v", z }),
    // ponte di Einstein-Rosen: di qua entra la cassa, di là cade sulla pedana
    verme: ({ m = 4 }) => ({ W: 26, f: q => { q.s(3, 8, "c"); q.f(6, 7, 8, 7); q.s(6, 8, "("); q.s(8, 8, "#"); q.f(11, 1, 11, 5); q.f(11, 6, 11, 8, "A"); q.s(14, 5, ")"); q.s(14, 8, "P"); q.f(17, 5, 20, 5, "="); q.s(19, 4, "R"); q.s(5, 3, "*"); }, k: { c: cs(m), P: p(m, "p"), A: d("p", { la: 1 }), R: p(1, "r", GIU) }, ex: "r" }),
    // il ponte porta Mimì in una stanza chiusa, un altro la riporta fuori
    camerone: () => ({ W: 24, f: q => { q.f(10, 1, 17, 5); q.f(11, 2, 16, 4, "."); q.f(4, 5, 7, 5, "="); q.s(6, 4, "("); q.s(12, 4, ")"); q.s(15, 4, "P"); q.s(14, 3, "*"); q.s(20, 8, "Q"); }, k: { P: p(1, "p"), Q: p(3, "q") }, ex: "p&q", la: 1 }),
    // due montacarichi: Mumù alza Mimì, poi Mimì accende quello che alza tutte e due oltre il muro
    scala: () => ({ W: 23, f: q => { q.s(4, 8, "Q"); q.f(10, 4, 12, 4, "="); q.s(12, 3, "P"); q.f(17, 4, 18, 8); q.s(11, 2, "*"); }, k: { Q: p(3, "q"), P: p(1, "p", GIU) }, lifts: [{ x: 7, w: 2, y: 9, a: 4, b: 9, ex: "q", osc: 1 }, { x: 15, w: 2, y: 9, a: 4, b: 9, ex: "p", osc: 1 }] }),
    // la molla lancia Mimì oltre un muro che nessuna delle due salta
    oltremuro: ({ x = 6 }) => ({ W: x + 13, f: q => { q.s(x, 9, "^"); q.f(x + 3, 4, x + 4, 5); q.f(x + 3, 6, x + 4, 8, "A"); q.s(x + 8, 8, "P"); q.s(x, 2, "*"); }, k: { A: d("p"), P: p(1, "p", GIU) }, ex: "p" }),
    // un nastro contrario sotto una pressa: in aria il nastro non trascina
    controvento: ({ per = 3.4 }) => ({ W: 23, f: q => { q.f(7, 9, 13, 9, "<"); q.f(9, 1, 13, 5); q.s(18, 8, "R"); q.s(4, 4, "*"); }, k: { R: p(1, "r", GIU) }, pist: [{ x: 10, w: 2, y0: 6, y1: 9, per, ph: 0, off: "r" }], ex: "r" }),
    // Mimì spinge la cassa nel cunicolo mentre Mumù pesa sul tetto
    cunicolo: ({ m = 2, z = 1 }) => ({ W: 21, f: q => { q.f(7, 6, 15, 7); q.s(9, 8, "c"); q.s(13, 8, "P"); q.s(11, 5, "Q"); q.s(17, 3, "*"); }, k: { c: cs(m), P: p(+(m * z).toFixed(2), "p"), Q: p(+(3 * z).toFixed(2), "q") }, ex: "p&q", la: 1, ...(z === 1 ? {} : { z }) }),
    // una chiusa: le due porte non sono mai aperte insieme
    chiusa: () => ({ W: 25, f: q => { q.s(4, 8, "P"); q.f(9, 1, 9, 5); q.f(9, 6, 9, 8, "A"); q.f(14, 1, 14, 5); q.f(14, 6, 14, 8, "B"); q.s(18, 8, "Q"); q.s(12, 3, "*"); }, k: { P: p(1, "p"), A: d("!p|q"), B: d("p|q"), Q: p(1, "q", GIU) }, ex: "q" }),
    // sul balcone ci si arriva solo dal ponte, e da lì si fa cadere la cassa
    balcone: ({ m = 4 }) => ({ W: 21, f: q => { q.s(5, 8, "("); q.f(9, 4, 13, 4, "="); q.s(9, 3, ")"); q.s(12, 3, "c"); q.s(14, 8, "P"); q.s(10, 1, "*"); }, k: { c: cs(m), P: p(m, "p", GIU) }, ex: "p" }),
    // buca senza uscita, ma l'occhio guarda il bordo comodo
    spiata: ({ p: h = 4 }) => ({ W: 19, f: q => { q.f(8, 9, 9, 8 + h, "."); q.s(8, 8 + h, "T"); q.s(9, 3, "*"); }, k: { T: p(1, "t", GIU) }, eyes: [{ x: 1, y: 3, w: 7, h: 6, off: "t" }], ex: "t" }),
    // la cassa è chiusa fra due barriere: la può spingere solo chi ci entra
    cassaforte: ({ m = 2 }) => ({ W: 21, f: q => { q.f(6, 1, 14, 5); q.f(6, 6, 6, 8, "B"); q.f(14, 6, 14, 8, "C"); q.s(9, 8, "c"); q.s(12, 8, "P"); q.s(3, 3, "*"); }, k: { c: cs(m), P: p(m, "p", GIU), B: { t: "b", ex: "p" }, C: { t: "b", ex: "p" } }, ex: "p" }),
    // la porta si apre quando la luce non arriva più
    eclissi: () => ({ W: 22, f: q => { q.s(4, 8, "l"); q.s(15, 8, "s"); q.f(7, 5, 10, 5, "="); q.s(9, 4, "c"); q.s(12, 3, "*"); }, k: { c: cs(2), l: { t: "l", d: 1 }, s: { t: "s", ch: "s" } }, ex: "!s", la: 1 }),
    // Mumù sale con la cassa, Mimì tiene su il montacarichi
    ascensore: ({ m = 5 }) => ({ W: 24, f: q => { q.s(4, 8, "c"); q.f(9, 5, 14, 5, "="); q.s(13, 4, "P"); q.s(18, 8, "Q"); q.s(16, 3, "*"); }, k: { c: cs(m), P: p(m, "p", GIU), Q: p(1, "q") }, lifts: [{ x: 6, w: 3, y: 9, a: 5, b: 9, ex: "q" }], ex: "p" }),
    // ---- stanze del quinto universo: i due mondi e i poteri nuovi
    // la nuvola ferma Mimì finché la stella non è in orbita, la roccia ferma Mumù finché la particella non è misurata
    muri: ({ s = 9, o = 14 }) => ({ W: o + 11, f: q => { q.f(6, 1, 6, 8, "N"); q.s(s, 8, "S"); q.s(o, 8, "O"); q.f(o + 1, 1, o + 1, 8, "R"); q.s(o + 6, 6, "Q"); q.s(3, 3, "*"); }, k: { N: d("s", { w: 0 }), S: { t: "c", m: 6, st: 1 }, O: { t: "o", ch: "s" }, R: d("q", { w: 1 }), Q: { t: "q", ch: "q" } } }),
    // il ponte di Mumù c'è solo finché dura la misura di Mimì
    ponte: ({ t = 5 }) => ({ W: 23, f: q => { q.f(7, 9, 16, 9, "B"); q.f(7, 10, 16, 10, "~"); q.f(8, 7, 9, 7, "{"); q.f(12, 7, 13, 7, "{"); q.s(15, 5, "Q"); q.s(10, 4, "*"); }, k: { B: d("!q", { w: 1 }), Q: { t: "q", ch: "q", d: t } } }),
    // due casse legate: Mumù spinge quella fuori, si muove quella dentro
    legate: ({ m = 4 }) => ({ W: 23, f: q => { q.f(9, 1, 19, 5); q.f(9, 6, 11, 7, "A"); q.s(3, 8, "a"); q.s(14, 8, "b"); q.s(17, 8, "P"); q.s(6, 3, "*"); }, k: { a: cs(m), b: cs(m), P: p(m, "p", GIU), A: d("p", { la: 1 }) }, ex: "p" }),
    // da onda Mimì passa la fenditura e cammina sulle frange chiare, ma non pesa sulle pedane
    fenditure: () => ({ W: 26, f: q => { q.f(6, 1, 6, 5); q.f(6, 6, 6, 8, "G"); q.f(9, 9, 17, 9, "B"); q.f(9, 10, 17, 10, "~"); q.f(10, 7, 11, 7, "-"); q.f(14, 7, 15, 7, "-"); q.s(20, 8, "R"); q.s(23, 8, "Q"); q.s(12, 4, "*"); }, k: { G: d("r", { on: 1 }), B: d("!r"), R: p(1, "r", GIU), Q: p(3, "q", GIU) }, ex: "q" }),
    // dal livello più basso si sale con il fotone rosso, poi con il verde
    atomo: () => ({ W: 25, f: q => { q.f(2, 5, 4, 5, "="); q.s(3, 4, "r"); q.f(11, 6, 13, 6, "{"); q.f(11, 3, 13, 3, "{"); q.s(12, 8, "A"); q.s(14, 4, "v"); q.f(16, 3, 19, 3, "="); q.s(18, 2, "P"); q.s(22, 8, "Q"); q.s(8, 3, "*"); }, k: { r: { t: "f", c: "r" }, v: { t: "f", c: "v" }, A: { t: "a", li: [9, 6, 3] }, P: p(1, "p", GIU), Q: p(3, "q") }, ex: "p&q", la: 1 }),
    // si attraversa saltando da un pianeta all'altro, con Mimì in groppa
    pianeti: ({ r = 1.5, y = [7, 6] }) => ({ W: 29, f: q => { q.f(6, 9, 21, 11, "."); q.f(6, 12, 21, 12, "~"); q.s(10, y[0], "a"); q.s(17, y[1], "b"); q.s(25, 8, "V"); q.s(13, 3, "*"); }, k: { a: { t: "pl", r }, b: { t: "pl", r }, V: p(4, "v", GIU) }, ex: "v" }),
    // la stella non si calpesta: ci si gira intorno e ci si lascia lanciare
    fionda: ({ r = 1.6, l = 13 }) => ({ W: l + 13, f: q => { q.f(6, 9, 5 + l, 11, "."); q.f(6, 12, 5 + l, 12, "~"); q.s(11, 6, "a"); q.s(l + 9, 8, "V"); q.s(11, 1, "*"); }, k: { a: { t: "pl", r, f: 1 }, V: p(4, "v", GIU) }, ex: "v" }),
    // due massi troppo pesanti: il buco nero li inghiotte, ma per poco
    massi: () => ({ W: 26, f: q => { q.f(11, 1, 17, 5); q.s(13, 8, "a"); q.s(13, 7, "b"); q.s(22, 8, "V"); q.s(5, 3, "*"); }, k: { a: cs(12), b: cs(12), V: p(4, "v", GIU) }, ex: "v" }),
    // il muro è troppo spesso per il tunnel: si passa dal buco nero
    hawking: ({ n = 4 }) => ({ W: 17 + n, f: q => { q.f(9, 1, 8 + n, 5); q.f(9, 6, 8 + n, 8, "A"); q.s(12 + n, 8, "R"); q.s(4, 3, "*"); }, k: { A: d("r"), R: p(1, "r", GIU) }, ex: "r" }),
    // il raggio rosso passa troppo in alto: lo piega Mumù, lo assorbe Mimì
    piega: ({ a = 4 }) => ({ W: 23, f: q => { q.s(0, a, "l"); q.f(9, 3, 11, 3, "{"); q.s(10, 8, "A"); q.f(14, 3, 17, 3, "="); q.s(16, 2, "P"); q.s(20, 8, "Q"); q.s(6, 5, "*"); }, k: { l: { t: "l", d: 1, c: "r" }, A: { t: "a", li: [9, 3] }, P: p(1, "p", GIU), Q: p(3, "q") }, ex: "p&q", la: 1 }),
    // la barriera si assottiglia per un attimo: vicino al pozzo l'attimo dura
    pulsante: ({ pu = 1.6 }) => ({ W: 17, f: q => { q.f(8, 1, 8, 5); q.f(8, 6, 8, 8, "B"); q.s(13, 8, "R"); q.s(4, 3, "*"); }, k: { B: { t: "b", ex: "r", pu }, R: p(1, "r", GIU) }, ex: "r" })
  };
  // il reperto: a, b fine e inizio, in basso; c, d in alto; e nel soffitto di un passaggio; f in una buca
  // ---- arene: un pezzo di livello con dentro dei nemici e un cancello che si apre quando non ce ne sono più. arena("cc", { v }) = due Corazze, "re" = uno Spigolo e un Errore
  const PRIMI = {
    e: "Un Errore di misura cammina avanti e indietro. Basta saltarci sopra.", c: "La Corazza regge urti leggeri. A parità di salto, l'energia dell'urto cresce con la massa.", r: "Lo Spigolo punge da ogni lato. Ma una cassa in moto non sente dolore.", p: "L'Aerostato galleggia dove nessuna delle due arriva da sola.",
    z: "La Sentinella guarda sempre la mucca che si muove, ma ci mette un po' a girarsi. Alle spalle non ha difese.", m: "Una Cellula colpita si divide in due. E poi?", n: "Il Neutrino passa attraverso tutto, anche attraverso di voi. Solo dove l'occhio lo osserva si lascia toccare.", g: "Un Legame tiene chiusa la barriera dall'interno. Chi può passarci in mezzo?",
    a: "Antimimì è fatta di antimateria: chi la tocca torna indietro. Se però incontra una copia di Mimì, si annichilano.", s: "L'Asteroide gira troppo in alto. Troppo vicino a una massa grande, le maree lo spezzano: è il limite di Roche.", t: "Il Tachione è troppo veloce per saltarci sopra. Vicino a un pozzo, però, il suo tempo rallenta.", o: "L'Ombra sta in una nicchia dove non arriva nessuno. La luce sì, se qualcuno la piega." };
  function arena(tt, z = {}) {
    const o = tt.includes("o"), g = tt.includes("g"), P = [...tt].filter(t => t !== "g" && t !== "o"), W = o ? 26 : 17 + P.length, F = W - 2, b = z.b || 6, ne = [], v = z.v || 1, eyes = [], VB = { e: 1.6, c: 1.4, r: 1.3, p: 1.2, z: .75, m: 1.5, n: 1.8, a: 1.5, s: 1, t: 10 }, r = P.includes("r"), A = r ? 7 : 5, E = F - 1.2;
    P.forEach((t, i) => { const x = A + (E - A) * (i + 1) / (P.length + .35), e = { t, x: x, y: 9, a: A, b: E, v: t === "z" ? VB.z / v : VB[t] * v }; if (t === "p") e.y = 5.4; if (t === "s") { e.y = 4.2; e.f = i * 2.1; } if (t === "z") e.x = 8 + i * 3; if (t === "n") eyes.push(...(eyes.length ? [] : [{ x: 9, y: 1, w: 3, h: 8 }]));
      ne.push(e); if (t === "m") { const n = ne.length - 1; for (let k = 0; k < 2; k++) { ne.push({ t: "m", pa: n, l: 1, x, y: 9, a: A, b: E, v: e.v * (1.3 + k * .3) }); } if (z.g) for (const p of [n + 1, n + 2]) for (let k = 0; k < 2; k++) ne.push({ t: "m", pa: p, l: 2, x, y: 9, a: A, b: E, v: e.v * (1.7 + k * .3) }); } });
    if (g) ne.push({ t: "g", x: F + .5, y: 9 }); if (o) ne.push({ t: "o", x: F + .5, y: b + 1 });
    return { W, ne, eyes, t: [...new Set(tt)], f: q => { q.f(F, 1, F, 8); if (o) { q.s(0, b - 3, "l"); q.f(z.x || 9, 6, (z.x || 9) + 5, 6, "="); q.s(F, b, "."); q.f(F, b + 1, F, 8, "Z"); } else q.f(F, 6, F, 8, "Z"); if (r) q.s(4, 8, "c"); }, k: { l: { t: "l", d: 1 }, c: cs(r ? 2 : 1), Z: g ? { t: "b" } : d("") }, r };
  }
  // l'arena di un boss: fasi, una lettera per colpo. n: due ripari di roccia; d: il cannone di luce e il ripiano da cui piegarla
  function tana(f, z = {}) { const n = f.includes("n"), l = f.includes("d"), W = l ? 26 : n ? 25 : 20, F = W - 1; return { W, ne: [], eyes: [], t: [], capo: f, f: q => { q.f(F, 1, F, 5); q.f(F, 6, F, 8, "Z"); if (n) { q.f(6, 7, 6, 8); q.f(W - 8, 7, W - 8, 8); } if (l) { q.s(0, 3, "l"); q.f(9, 6, 14, 6, "="); } if (z.s) q.s(1, 8, "?"); q.s(3, 4, "*"); }, k: { l: { t: "l", d: 1 }, Z: d("") } }; }
  function componi(L) {
    const pz = L.st.map(([n, z]) => { const r = ST[n](z || {}); if ((z || {}).z) r.z = z.z; return r; }), H = 14, col = []; let x = 0; const tg = [0], k = {}, AR = (L.ar || []).map(a => typeof a === "string" ? [a] : a), out = { ne: [], ar: [], lifts: [], pist: [], eyes: [], zone: [] };
    const q0 = o => ({ f: (a, b, c, e, t = "#") => { for (let y = b; y <= e; y++) for (let i = a; i <= c; i++) (col[i + o] = col[i + o] || [])[y] = t; }, s: (a, b, t) => [...t].forEach((c, i) => (col[a + o + i] = col[a + o + i] || [])[b] = c) }), vuoto = w => { for (let i = x; i < x + w; i++) col[i] = Array.from({ length: H }, (_, y) => y === 0 || y > 8 ? "#" : "."); };
    const w0 = "bd".includes(L.s) ? 6 : 1; vuoto(w0 + 6); { const q = q0(0); q.f(0, 1, w0 - 1, 8); if (L.s === "b") q.s(2, 8, "$o.%"); if (L.s === "d") q.s(2, 4, "$o.%"); q.s(w0 + 1, 8, "M.U.?"); } x = w0 + 6;
    const metti = () => { const a = AR.shift(); if (!a) return; const r = a[0][0] === "@" ? tana(a[0].slice(1), a[1]) : arena(a[0], a[1]), X = x, bs = r.capo && (a[1] || {}).s; if (bs) L.sg.push(bs); const j = out.ar.length, T = c => String.fromCharCode(c.charCodeAt(0) + 0x3800 + j * 0x100), ch = T("n"), nu = r.t.find(t => !VISTI.has(t)); vuoto(r.W); const q = q0(X); r.f(q); r.t.forEach(t => VISTI.add(t)); if (nu) { q.s(1, 8, "?"); L.sg.push(PRIMI[nu]); }
      for (let a = X; a < X + r.W; a++) for (let y = 0; y < H; y++) { const c = col[a][y]; if (r.k[c]) { const n = { ...r.k[c] }; if (c === "Z") n.ex = ch; if (c === "c") n.a = X + 4.4; col[a][y] = T(c); k[T(c)] = n; } }
      const n0 = out.ne.length; for (const e of r.ne) out.ne.push({ ...e, x: e.x + X, ...(e.a !== undefined ? { a: e.a + X, b: e.b + X } : {}), ...(e.pa !== undefined ? { pa: e.pa + n0 } : {}), ch }); for (const e of r.eyes) out.eyes.push({ ...e, x: e.x + X }); out.ar.push({ x0: X, x1: X + r.W, t: r.t, ch, ...(r.capo ? { capo: r.capo } : {}) }); if (r.capo) out.bo = { x0: X, x1: X + r.W - 1, ch, fasi: r.capo }; x += r.W; };
    pz.forEach((r, i) => {
      if (i) { if (L.s === "e" && i === 1) { vuoto(10); q0(x).f(4, 1, 9, 5); q0(x).s(4, 4, "%.o$"); x += 10; } if (i === 1 || i === pz.length - 1) metti(); tg.push(x); }
      const W = r.W, X = x, T = (c, j) => String.fromCharCode(c.charCodeAt(0) + 0x3000 + i * 0x100), E = e => e.replace(/[a-z]/g, T); vuoto(W); const q = q0(X); r.f(q); if (r.ex) { q.f(W - 1, 1, W - 1, 5); q.f(W - 1, 6, W - 1, 8, "Z"); r.k.Z = d(r.ex, r.la ? { la: 1 } : {}); }
      for (let a = X; a < X + W; a++) for (let y = 0; y < H; y++) { const c = col[a][y]; if (r.k[c]) { const n = { ...r.k[c] }; if (n.ch) n.ch = T(n.ch); if (n.ex) n.ex = E(n.ex); col[a][y] = T(c); k[T(c)] = n; } }
      const nl = out.lifts.length; for (const l of r.lifts || []) out.lifts.push({ ...l, x: l.x + X, ...(l.ex ? { ex: E(l.ex) } : { con: l.con + nl }) }); for (const l of r.pist || []) out.pist.push({ ...l, x: l.x + X, off: E(l.off) }); for (const l of r.eyes || []) out.eyes.push({ ...l, x: l.x + X, off: E(l.off) }); if (r.z) out.zone.push({ x: X, y: 0, w: W, h: H, g: r.z }); x += W; });
    while (AR.length) metti(); vuoto(L.s === "f" ? 13 : 12); { const q = q0(x); q.s(3, 8, "X"); if (L.s === "f") { q.f(6, 9, 7, 10, "."); q.s(8, 10, "%.$"); q.f(12, 1, 12, 8); } else { q.f(6, 1, 11, 8); if (L.s === "a") q.s(6, 8, "%.o$"); if (L.s === "c") q.s(6, 4, "%.o$"); } }
    return { ...L, map: Array.from({ length: H }, (_, y) => col.map(c => c[y]).join("")), k: { ...L.k, ...k }, tg, ...out };
  }
  // livelli vecchi: le mucche partono da un'arena messa prima della prima stanza. Tutto il resto si sposta di sh caselle; l'arena si legge per ultima, così appunti e casse tengono il loro numero
  function anteponi(L, a) {
    if (!a) return L; const [tt, z] = typeof a === "string" ? [a] : a, r = arena(tt, z), H = L.map.length, m = L.map.findIndex(q => q.includes("M")), dy = m - 8, sh = 6 + r.W, C = Array.from({ length: sh }, () => Array.from({ length: H }, (_, y) => y - dy < 1 || y - dy > 8 ? "#" : ".")), T = c => String.fromCharCode(c.charCodeAt(0) + 0x3f00), ch = T("n"), k = {}, sg = (L.sg || []).slice(), so = L.map.reduce((q, w) => q + [...w].filter(c => c === "?").length, 0), nu = r.t.find(t => !VISTI.has(t)), put = (x, y, c) => { const Y = y + dy; if (Y >= 0 && Y < H) { const o = r.k[c]; if (o) { k[T(c)] = { ...o, ...(c === "Z" ? { ex: ch } : c === "c" ? { a: 10.4 } : {}) }; c = T(c); } C[x + 6][Y] = c; } };
    r.f({ f: (a, b, c, e, t = "#") => { for (let y = b; y <= e; y++) for (let x = a; x <= c; x++) put(x, y, t); }, s: (x, y, t) => [...t].forEach((c, i) => put(x + i, y, c)) }); for (let y = 0; y < H; y++) C[0][y] = "#"; C[2][m] = "M"; C[4][m] = "U"; r.t.forEach(t => VISTI.add(t)); if (nu) { while (sg.length < so) sg.push(""); sg.push(PRIMI[nu]); put(1, 8, "?"); }
    const X = q => (q || []).map(e => ({ ...e, x: e.x + sh })); return { ...L, sh, sg, dx: L.dx + sh, k: { ...L.k, ...k }, map: L.map.map((w, y) => C.map(c => c[y]).join("") + (y > m - 3 && y <= m && w[0] === "#" ? "." : w[0]) + w.slice(1).replace(/[MU]/g, ".")), lifts: X(L.lifts), pist: X(L.pist), zone: X(L.zone), cr: X(L.cr), eyes: [...X(L.eyes), ...r.eyes.map(e => ({ ...e, x: e.x + 6, y: e.y + dy }))], ar: [{ x0: 6, x1: sh, t: r.t, ch }], ne: r.ne.map(e => ({ ...e, x: e.x + 6, y: e.y + dy, ...(e.a !== undefined ? { a: e.a + 6, b: e.b + 6 } : {}), ch })) };
  }
  const ANTE = ["e", "ep", "c", "zp", "c", 0, "a", "anc", "p", "sa", "t", "oa", "st", "at", "gs", ["tsz", { v: 1.2 }]];
  const n = (m, n, s, st, z) => ({ m, n, s, st: st.map(q => typeof q === "string" ? [q] : q), pw: ["", "t", "tsw", "tsw"][m], ...z }), eq = n => ({ n, k: "eq" }), lab = (l, see) => ({ lab: [...l].sort().join(""), see });
  const NUOVI = [
    n(0, "Azione e reazione", "a", [["basso", { n: 3 }], "alto"]),
    n(0, "Quantità di moto", "b", ["staffetta", "buca"]),
    n(0, "Legge di Hooke", "f", ["molla", ["oltremuro", { x: 7 }]]),
    n(0, "Baricentro", "c", ["torre", ["pesi", { c: [[6, 3], [10, 1]], pd: [[15, 1, eq(4)]] }]]),
    n(0, "Sistemi di riferimento", "e", ["nastro", "controvento"]),
    n(0, "Moto dei proiettili", "a", ["groppa", ["torre", { su: 1 }]]),
    n(0, "Equilibrio", "d", [["pesi", { c: [[5, 2], [9, 3]], pd: [[14, 2, eq(6)]] }], "carrucola"]),
    n(0, "Lavoro", "f", ["ascensore", ["buca", { c: [[5, 4], [8, 2]], n: 6, x: 13 }]]),
    n(0, "Pendolo", "c", ["presse", "chiusa", ["buca", { c: [[4, 5]], n: 5, x: 10 }]]),
    n(0, "Energia potenziale", "b", [["molla", { x: 5 }], ["torre", { m: 5 }], "cunicolo"]),
    n(0, "Urti", "e", [["nastro", { m: 6, n: 6 }], ["pesi", { c: [[4, 1], [7, 4], [10, 2]], pd: [[15, 2, eq(6)]] }], "chiusa"]),
    n(0, "Macchine semplici", "a", ["carrucola", "scala", ["alto", { x: 5, tieni: 1 }]]),
    n(0, "Conservazione dell'energia", "d", ["oltremuro", "groppa", ["pesi", { r: [[5, 2]], c: [[10, 5]], pd: [[15, 2, eq(8)]] }]]),
    n(0, "Moto perpetuo", "f", [["controvento", { per: 3 }], ["presse", { per: 2, xs: [7, 10, 13] }], "carrucola"]),
    n(0, "Centro di massa", "c", [["pesi", { r: [[5, 1]], c: [[9, 2]], pd: [[14, 1, eq(2)], [17, 1, eq(4)]], W: 24 }], ["ascensore", { m: 6 }], "groppa"]),
    n(0, "Gravitazione universale", "b", [["presse", { per: 1.8, xs: [7, 10] }], ["pesi", { c: [[4, 4], [7, 2], [10, 1]], pd: [[14, 1, eq(5)], [18, 1, eq(5)]], W: 25 }], "scala", ["molla", { h: 3 }]]),

    n(1, "Il quanto d'azione", "a", ["tunnel", "cunicolo"]),
    n(1, "Effetto fotoelettrico", "c", [["tunnel", { n: 2, f: 1 }], "buca"]),
    n(1, "Onda e particella", "f", ["tunnel", "camera", "chiusa"]),
    n(1, "Decadimento alfa", "e", [["camera", { a: 1, b: 2 }], ["torre", { m: 3 }]]),
    n(1, "Microscopio a effetto tunnel", "b", ["molla", "cassaforte", ["tunnel", { n: 2, f: 1 }]]),
    n(1, "Spin", "d", [["pesi", { c: [[5, 2], [12, 2]], pd: [[5, 1, { n: 1 }], [12, 1, { n: 1 }]], ex: "p^q", la: 0, W: 20 }], "eclissi"]),
    n(1, "Il gatto di Schrödinger", "a", ["pozzo", ["alto", { tieni: 1 }]], { pw: "ts" }),
    n(1, "Collasso", "c", ["sotto", "cassaforte"], { pw: "ts" }),
    n(1, "Principio di esclusione", "f", [["pesi", { c: [[4, 1], [7, 1]], pd: [[12, 1, eq(1)], [15, 1, eq(1)], [18, 1, eq(3)]], W: 25 }], ["spiata", { p: 3 }]], { pw: "ts" }),
    n(1, "Indeterminazione", "e", ["spiata", "oltremuro"], { pw: "ts" }),
    n(1, "Entanglement", "b", [["sotto", { l: 9 }], "chiusa", "occhio"], { pw: "ts" }),
    n(1, "Interferenza", "d", [["pesi", { c: [[8, 2]], pd: [[5, 1, { n: 1 }], [8, 1, { n: 1 }], [12, 1, { n: 1 }]], ex: "(p^r)&!q", la: 0 }], "tieni", "eclissi"], { pw: "ts" }),
    n(1, "Laser", "c", ["camera", ["occhio", { m: 3, n: 6 }], "balcone"], { pw: "ts" }),
    n(1, "Teletrasporto", "a", [["sotto", { l: 8 }], "tieni", ["cassaforte", { m: 1 }]], { pw: "ts" }),
    n(1, "Decoerenza", "f", [["occhio", { m: 4, n: 7 }], "spiata", ["ascensore", { m: 6 }]], { pw: "ts" }),
    n(1, "L'equazione di Schrödinger", "e", ["eclissi", "tieni", ["camera", { a: 1, b: 2 }], ["occhio", { m: 5, n: 8 }]], { pw: "ts" }),

    n(2, "La Luna", "a", [["muro", { h: 6, z: .17 }], "tira"]),
    n(2, "Massa e peso", "c", [["pesi", { c: [[5, 5], [9, 2]], pd: [[14, 2, eq(3.04)]], z: .38 }], ["cunicolo", { m: 5, z: .38 }]]),
    n(2, "Ponte di Einstein-Rosen", "f", ["verme", ["balcone", { m: 5 }]]),
    n(2, "Giove", "b", ["giove", "tira"]),
    n(2, "Orbite", "e", [["tira", { v: 2 }], ["buca", { c: [[4, 3], [7, 2]], n: 5, x: 12 }], "camerone"]),
    n(2, "Maree", "d", [["tira", { m: 5, n: 8 }], "giove"]),
    n(2, "Il paradosso dei gemelli", "c", [["presse", { per: .8, xs: [8, 11] }], "chiusa"]),
    n(2, "Onde gravitazionali", "a", [["controvento", { per: 2.6 }], "tira"]),
    n(2, "Stella di neutroni", "f", ["giove", ["pesi", { c: [[5, 2], [9, 1]], pd: [[14, 2, eq(7.5)]], z: 2.5, n: [6, 6] }], "verme"]),
    n(2, "Redshift", "b", ["lente", "eclissi"]),
    n(2, "Anello di Einstein", "e", [["lente", { a: 2, b: 5, x: 8, y: 6 }], "camerone"]),
    n(2, "Orizzonte degli eventi", "d", [["balcone", { m: 6 }], "spiata", ["tira", { m: 7, n: 7, v: 1 }]]),
    n(2, "Velocità di fuga", "c", [["muro", { h: 6, z: .38 }], "oltremuro", ["presse", { per: .8, xs: [7, 10] }]]),
    n(2, "Principio di equivalenza", "a", ["ascensore", "giove", "lente"]),
    n(2, "Energia oscura", "f", ["camerone", ["presse", { per: .6, xs: [8, 11] }], ["torre", { su: 1 }]]),
    n(2, "Big Bang", "b", ["verme", ["tira", { m: 5, n: 8, v: 2 }], ["presse", { per: .7, xs: [7, 10] }], ["lente", { a: 3, b: 6, x: 10 }]]),

    n(3, "Sale da cucina", "c", [["pesi", { c: [[4, 1, "K"], [7, 2, "N", "Na"], [10, 2, "C", "Cl"]], pd: [[14, 2, lab("NC", "NaCl")]] }], "alto"]),
    n(3, "Fibonacci", "a", [["pesi", { c: [[4, 1], [7, 2], [10, 3]], pd: [[14, 1, eq(3)], [17, 2, eq(5)]], W: 25 }], "scala"]),
    n(3, "Ammoniaca", "f", [["pesi", { r: [[5, 1, "H"]], c: [[8, 1, "H"], [11, 1, "H"], [14, 2, "N"]], pd: [[18, 4, lab("HHHN", "NH₃")]], W: 28 }], "monta"]),
    n(3, "Numeri perfetti", "b", [["pesi", { c: [[4, 3], [7, 2], [10, 1], [13, 5]], pd: [[17, 3, eq(6)]], W: 27 }], ["balcone", { m: 6 }]]),
    n(3, "Spinta di Archimede", "e", [["muro", { h: 6, z: .38 }], ["torre", { m: 4 }]]),
    n(3, "Catalizzatore", "d", [["nastro", { m: 5 }], ["pesi", { c: [[4, 1, "H"], [7, 2, "O"], [10, 2, "O"]], pd: [[14, 2, lab("OO", "O₂")]] }], "camerone"]),
    n(3, "Reazione a catena", "c", [["buca", { c: [[5, 3]], n: 3 }], "chiusa", "tira"]),
    n(3, "Crittografia", "a", [["pesi", { c: [[5, 2], [9, 2]], pd: [[5, 1, { n: 1 }], [9, 1, { n: 1 }], [13, 1, { n: 1 }]], ex: "(p^q)&r", la: 0, W: 22 }], "cassaforte", "molla"]),
    n(3, "Selezione naturale", "f", [["presse", { per: .9, xs: [7, 10] }], "cunicolo", "verme"]),
    n(3, "Rete neurale", "b", [["pesi", { c: [[3, 2]], pd: [[6, 1, { n: 1 }], [10, 1, { n: 1 }], [14, 1, { n: 1 }]], ex: "p&q|q&r|p&r", W: 21 }], ["occhio", { m: 3, n: 6 }]]),
    n(3, "Tavola periodica", "e", [["pesi", { r: [[5, 1, "H"]], c: [[8, 2, "E", "He"], [11, 3, "L", "Li"]], pd: [[15, 1, lab("H", "1")], [18, 1, lab("E", "2")]], W: 25 }], "carrucola"]),
    n(3, "Enzimi", "d", [["pesi", { c: [[4, 1, "A"], [7, 1, "B"], [10, 1, "C"]], pd: [[14, 1, lab("A", "A")], [17, 1, lab("B", "B")]], W: 24 }], "tieni", "camera"]),
    n(3, "Tettonica a zolle", "c", [["presse", { per: .7, xs: [8, 11] }], ["buca", { c: [[4, 6], [7, 3]], n: 9, x: 12 }], "groppa"]),
    n(3, "Algoritmi", "a", [["pesi", { c: [[4, 3], [7, 1], [10, 2]], pd: [[14, 1, eq(1)], [17, 1, eq(2)], [20, 1, eq(3)]], W: 27 }], "cassaforte", "scala"]),
    n(3, "Teoria del caos", "f", ["lente", ["tira", { m: 4, n: 7 }], ["oltremuro", { x: 8 }]]),
    n(3, "Entropia", "b", [["pesi", { c: [[4, 4], [7, 2], [10, 2]], pd: [[14, 2, eq(4)], [18, 2, eq(7)]], W: 26 }], ["spiata", { p: 4 }], ["presse", { per: .6, xs: [7, 10] }], "verme"]),

    // ---- quinto universo: ogni livello insegna un potere, gli ultimi li mescolano
    n(4, "Due mondi, una stanza", "a", ["muri", "ponte"], { pw: "", nv: 1 }),
    n(4, "Azione a distanza", "c", ["legate", "muri", "torre"], { pw: "e", nv: 1 }),
    n(4, "La doppia fenditura", "f", ["fenditure", "cunicolo", ["ponte", { t: 4 }]], { pw: "o", nv: 1 }),
    n(4, "Righe spettrali", "b", ["atomo", "legate", "monta"], { pw: "fe", nv: 1 }),
    n(4, "Piccoli pianeti", "d", ["pianeti", "muri", "staffetta", ["pianeti", { r: 1.3, y: [6, 7] }]], { pw: "", nv: 1 }),
    n(4, "Effetto fionda", "a", ["fionda", "fenditure", "pianeti"], { pw: "o", nv: 1 }),
    n(4, "Orizzonte portatile", "c", ["massi", "pianeti", "balcone"], { pw: "b", nv: 1 }),
    n(4, "Radiazione di Hawking", "e", ["hawking", "pulsante", "muri", "atomo"], { pw: "tbhwf", nv: 1 }),
    n(4, "Lente e livelli", "b", ["piega", "legate", ["pulsante", { pu: 1.4 }], "fionda"], { pw: "tfwe", nv: 1 }),
    n(4, "Il confine", "d", ["massi", "piega", "hawking"], { pw: "tfbwh", nv: 1 }),
    // ---- i boss dei primi quattro universi, facoltativi
    n(0, "Il Maglio", "a", ["presse"], { pw: "", nv: 1 }),
    n(1, "Il Gatto è vivo", "a", ["ponte"], { pw: "", nv: 1 }),
    n(2, "La Pulsar", "a", ["tira"], { pw: "w", nv: 1 }),
    n(3, "Il Demone è tornato", "a", ["lente"], { pw: "w", nv: 1 })];
  // ---- i nemici dei livelli nuovi: una arena dopo la prima stanza, le altre più avanti
  const NEMICI = [
    ["e"], ["r"], ["c"], ["ep"], ["p"], [["r", { v: 1.5 }]], ["cc"], ["zp"], ["ec", "p"], ["m", "r"], [["rr", { v: 1.3 }], "z"], [["pp", { v: 1.2 }], "c"], ["mc", [ "z", { v: 1.3 }]], [["m", { g: 1 }], ["cr", { v: 1.8 }]], ["zc", ["pp", { v: 1.6 }]], [["mm", { v: 1.2 }], ["zz", { v: 1.4 }]],
    ["gc"], ["n"], ["gz"], [["n", { v: 1.5 }]], ["nn"], ["gz", "p"], ["a"], [["ac", { v: 1.4 }]], ["ga", "c"], [["nn", { v: 1.5 }], "ac"], [["aa", { v: 1.2 }], "gn"], [["n", { v: 2 }], "zac"], [["gm", { v: 1.2 }], ["a", { v: 1.8 }]], [["anc", { v: 1.4 }], "gr"], [["aa", { v: 1.6 }], "gc"], [["nna", { v: 1.4 }], ["gmc", { v: 1.3 }]],
    ["s"], ["t"], ["ssa"], ["o", "g"], [["t", { v: 1.15 }]], ["sc", "a"], ["oe", "n"], [["tt", { v: 1.1 }], "g"], [["sss", { v: 1.2 }], "zp"], ["ot", "a"], [["ts", { v: 1.2 }], "p"], [["o", { b: 5, x: 8 }], "gs"], [["tt", { v: 1.2 }], ["am", { v: 1.3 }]], ["os", ["ta", { v: 1.2 }]], [["sst", { v: 1.3 }], ["zn", { v: 1.3 }]], [["ott", { v: 1.2 }], ["gsa", { v: 1.4 }]],
    ["mz"], ["at"], ["rc", "s"], ["ona"], [["mm", { v: 1.3 }], "t"], [["m", { g: 1, v: 1.2 }], "gc"], [["aa", { v: 1.6 }], "os"], [["zz", { v: 1.5 }], "gt"], [["m", { g: 1, v: 1.4 }], "ss"], [["nnz", { v: 1.4 }], "ta"], ["os", ["rr", { v: 2 }]], [["am", { v: 1.6 }], "gc"], [["tts", { v: 1.2 }], "pp"], [["zan", { v: 1.4 }], "ot"], [["sst", { v: 1.4 }], ["gmz", { v: 1.4 }]], [["ots", { v: 1.3 }], ["m", { g: 1, v: 1.7 }], ["gzta", { v: 1.4 }]],
    [["ez", { v: 1.2 }]], [["cc", { v: 1.2 }]], [["m", { g: 1, v: 1.2 }]], [["pp", { v: 1.4 }]], [["rz", { v: 1.3 }], "cp"], [["cm", { v: 1.3 }]], [["zc", { v: 1.4 }]], [["t", { v: 1 }], "sz"], ["o", ["mt", { v: 1 }]], [["zm", { v: 1.4 }], ["cs"], ["@mgnmgn", { s: "La Decoerenza cambia forma a ogni colpo: prima schiaccia, poi si sdoppia, poi acceca." }]],
    [["@mmmm", { s: "Attiralo con Mimì e spostati all'ultimo. Quando resta incastrato, Mumù gli salta sopra." }]], [["@gggg", { s: "Mimì lo tocca e lui sceglie dove stare. Poi Mumù gli salta sopra, e in fretta." }]], [["@nnn", { s: "Le rocce riparano dal fascio. Mumù accende il pozzo dietro la prima, Mimì corre nel nucleo." }]], [["@dddd", { s: "Mumù sulla passerella piega il raggio fino al Demone. Mimì salta le scariche e lo colpisce quando cade." }]]];
  const VISTI = new Set();
  // tre aiuti per nemico
  const HN = {
    e: ["È il più semplice di tutti.", "Saltaci sopra, con Mimì o con Mumù.", "Aspetta che venga verso di te e salta quando è a due passi."],
    c: ["Rimbalzi? Serve un urto più forte.", "Mumù pesa il triplo di Mimì.", "Passa a Mumù e saltaci sopra."],
    r: ["Non toccarlo: usa qualcos'altro.", "C'è una cassa qui vicino.", "Spingi la cassa verso destra finché lo travolge."],
    p: ["Da sola nessuna delle due ci arriva.", "Mimì sulla schiena di Mumù salta più in alto.", "Metti Mumù poco di lato, Mimì in groppa, e salta per atterrarci sopra."],
    z: ["Non può guardare da due parti insieme.", "Ti segue con lo sguardo, ma con un attimo di ritardo.", "Una mucca per lato: cambia mucca e toccala subito alle spalle. Oppure scavalcala e torna indietro di corsa."],
    m: ["Ogni salto la divide in due più piccole.", "Le più piccole non si dividono più.", "Salta su una, allontanati e aspetta le altre una alla volta."],
    n: ["Qui l'occhio è un alleato.", "Dentro il fascio il Neutrino è in un punto preciso.", "Aspetta accanto al fascio e saltaci sopra quando ci entra."],
    g: ["Sta dentro la barriera.", "Mimì può attraversarla con il tunnel.", "Mimì davanti alla barriera, poi il potere: ci passa in mezzo e il Legame si spezza."],
    a: ["Materia e antimateria si annichilano.", "Serve una Mimì che puoi permetterti di perdere: la copia.", "Lascia la copia sul suo cammino, allontanati e aspetta."],
    s: ["Non serve arrivarci: può venire lui.", "Il pozzo di Mumù attira.", "Mumù ferma sotto l'orbita, pozzo acceso, finché l'Asteroide si spezza."],
    t: ["È questione di tempo. Il suo.", "Vicino al pozzo di Mumù tutto rallenta.", "Mumù accende il pozzo accanto alla sua corsa, poi passa a Mimì e saltaci sopra."],
    o: ["Le ombre non sopportano la luce.", "Il raggio passa troppo in alto, ma il pozzo lo piega.", "Mumù sulla passerella con il pozzo acceso: prova più punti finché il raggio entra nella nicchia."] };
  // ---- aiuti per tipo di stanza, dal più vago al più chiaro
  const HS = {
    basso: ["Una delle due è abbastanza piccola da passare sotto.", "Mimì passa nel buco e preme la pedana di là.", "La seconda pedana vuole 3 kg: ci va Mumù."],
    alto: ["Da sola Mimì non arriva al ripiano. Chi può farle da scala?", "Mumù sotto il ripiano, Mimì sulla sua schiena, poi salta.", "Se la porta si richiude, Mimì resta sulla pedana finché Mumù non è passata e ha premuto la sua."],
    torre: ["Il ripiano è troppo alto anche per due.", "Una cassa sotto il ripiano, Mumù sopra la cassa, Mimì sopra Mumù.", "Se la cassa è su un ripiano, la fa cadere Mimì: sale dalla schiena di Mumù e la spinge da sinistra."],
    pesi: ["Conta che cosa serve, e che cosa è di troppo. Anche le mucche pesano: 1 e 3 kg.", "Le casse non si scavalcano: comincia da quella più a destra.", "Quello che non serve va spinto oltre le pedane, o lasciato lontano. Se sbagli, torna indietro nel tempo."],
    molla: ["La molla dà a tutte la stessa energia: chi pesa meno sale di più.", "Mimì sulla molla arriva al ripiano alto.", "Mimì sulla pedana in alto e Mumù su quella da 3 kg, nello stesso momento."],
    nastro: ["La cassa può andare dove Mumù non passa.", "Spingi la cassa sul nastro: ci pensa lui a portarla sulla pedana.", "Poi Mimì sale sul ripiano dalla schiena di Mumù."],
    carrucola: ["Una pedana sale solo se l'altra pesa di più.", "Mimì sulla pedana bassa, Mumù su quella alta passando dal gradino.", "Quando Mimì è in alto, salta sul ripiano."],
    monta: ["Il montacarichi va solo se qualcuno tiene la pedana.", "La pedana vuole 3 kg, quindi in alto ci va Mimì.", "Mumù ferma sulla pedana, Mimì sul montacarichi quando è in basso, poi salta sul ripiano."],
    presse: ["Guarda il ritmo prima di passare.", "Di là c'è una pedana che le ferma: basta che passi una sola.", "Se sono troppo veloci, Mumù accende il pozzo lì vicino e il loro tempo rallenta. Poi passa Mimì."],
    groppa: ["Il fosso è troppo largo per Mimì, non per Mumù.", "Mimì sale in groppa e Mumù salta all'ultimo momento.", "La pedana vuole 4 kg: tutte e due insieme."],
    buca: ["La pedana è sul fondo, e in fondo ci può cadere una cassa.", "Se le casse sono due, servono tutte e due: una sopra l'altra.", "Le spinge Mumù, partendo da quella più vicina alla buca."],
    staffetta: ["Una tiene aperta la porta all'altra.", "Mimì sulla prima pedana, Mumù passa e preme quella da 3 kg.", "Poi Mimì la raggiunge e sale sul ripiano dalla sua schiena."],
    tunnel: ["Solo Mimì attraversa le barriere. Per quelle spesse serve energia.", "Il fotone sul ripiano si prende dalla schiena di Mumù.", "Di là c'è la pedana che apre la strada a Mumù."],
    camera: ["Entrare costa meno che uscire.", "Mimì attraversa la barriera sottile e prende il fotone nella camera.", "Con il fotone attraversa quella spessa, poi preme la pedana."],
    pozzo: ["Da laggiù non si risale a salti.", "Prima di scendere, lascia una copia sul bordo.", "Copia, giù nella buca, pedana, e poi di nuovo il potere per tornare."],
    tieni: ["La pedana in fondo non resta giù da sola.", "Mimì lascia una copia sul bordo e scende. Mumù intanto passa la porta.", "Mumù preme la pedana da 3 kg, poi Mimì torna alla copia."],
    sotto: ["Il cunicolo ha un'entrata sola, e l'uscita non c'è.", "Lascia la copia prima di scendere.", "Cammina fino alla pedana in fondo, poi usa il potere per tornare."],
    occhio: ["Finché l'occhio guarda, niente tunnel.", "La sua pedana vuole il peso della cassa e di Mumù insieme.", "Cassa sulla pedana, Mumù sopra la cassa, e Mimì attraversa la barriera."],
    tira: ["Quello che non si può spingere forse si può tirare.", "Mumù accende il pozzo davanti al cunicolo e la cassa esce.", "Poi va spinta sulla pedana. Se non basta, sali anche tu sulla cassa."],
    lente: ["La luce passa troppo in alto, ma si può piegare.", "Mumù sulla passerella, con il pozzo acceso: il raggio curva verso di lei.", "Prova più punti finché la luce tocca il sensore, poi passa con Mimì."],
    giove: ["Qui tutto pesa due volte e mezza, anche voi.", "Spingi la cassa contro il gradino: Mimì sale sulla cassa e da lì in groppa a Mumù.", "Dalla schiena di Mumù Mimì supera il gradino. Mumù ci arriva dalla cassa."],
    muro: ["Con poca gravità si salta molto più in alto.", "Il muro si supera con un salto, tenendo premuto il tasto.", "Di là la pedana vuole il peso di tutte e due."],
    verme: ["Quello che entra da una bocca esce dall'altra.", "Spingi la cassa dentro il ponte: cade sulla pedana dall'altra parte.", "Poi Mimì sale sul ripiano dalla schiena di Mumù."],
    scala: ["Due montacarichi, e ognuno aspetta qualcuno.", "Mumù sulla pedana da 3 kg fa salire Mimì, che lassù accende l'altro.", "Poi salite tutte e due sul secondo montacarichi e passate sopra il muro."],
    oltremuro: ["Il muro è troppo alto per i vostri salti.", "La molla spinge più in alto chi pesa meno.", "Mimì sulla molla, poi verso destra in volo. Di là c'è la pedana che apre."],
    controvento: ["Il nastro trascina solo chi lo tocca.", "Salta: in aria vai a velocità piena.", "Aspetta che la pressa risalga e attraversa a saltelli. Di là la pedana ferma tutto."],
    cunicolo: ["Una sotto e una sopra.", "La cassa nel cunicolo la può spingere solo Mimì.", "Mimì porta la cassa sulla pedana in fondo, Mumù sale sul tetto e preme la sua."],
    chiusa: ["Le due porte non sono mai aperte insieme.", "Una entra quando la pedana è libera, l'altra poi la preme.", "Mimì fra le due porte, Mumù sulla pedana: la seconda si apre e di là c'è il comando per tutte e due."],
    balcone: ["Lassù non ci si arriva a salti.", "Il ponte di Einstein-Rosen porta sul balcone.", "Ci va Mumù, che spinge la cassa giù dal bordo destro: cade sulla pedana."],
    spiata: ["L'occhio guarda proprio il bordo più comodo.", "Una copia osservata sparisce. Ma l'altro bordo non lo guarda nessuno.", "Mimì salta la buca, lascia la copia a destra, scende sulla pedana e torna."],
    cassaforte: ["La cassa è chiusa fra due barriere.", "Mimì può entrarci con il tunnel.", "Una volta dentro, spingi la cassa verso destra fino alla pedana."],
    eclissi: ["Qui la porta vuole il buio.", "Il raggio corre rasoterra: serve qualcosa che lo fermi.", "Mimì sul ripiano dalla schiena di Mumù, poi spinge la cassa giù nel raggio."],
    ascensore: ["La cassa deve salire sul ripiano.", "Mimì tiene la pedana di là, Mumù sale insieme alla cassa.", "Spingi la cassa sul montacarichi, fermati lì con Mumù, passa a Mimì e premi. Poi Mumù spinge la cassa in fondo."],
    camerone: ["La stanza chiusa non ha porte, ma il ponte ci arriva.", "Mimì sale sul ripiano ed entra nel ponte.", "Mimì sulla pedana di là, Mumù su quella da 3 kg. Poi Mimì rientra nel ponte."],
    muri: ["Ogni muro ferma una mucca sola: cambia mucca e guarda.", "Mumù attraversa la nuvola e spinge la stella nella sua orbita. La nuvola si apre per Mimì.", "Ora Mimì attraversa la roccia e tocca la particella: la roccia si apre per Mumù."],
    ponte: ["La particella decide se il ponte c'è oppure no.", "Mimì passa sulle nuvolette e tocca la particella: il ponte di Mumù appare per qualche secondo.", "Porta Mumù sul bordo prima, poi misura con Mimì, cambia e corri."],
    legate: ["Quella cassa là dietro non la raggiunge nessuna delle due forti.", "Mimì passa sotto la porta: segna la prima cassa e poi lega la seconda.", "Togli Mimì di mezzo e spingi con Mumù la cassa di qua: l'altra va sulla pedana."],
    fenditure: ["Fra le sbarre ci passa solo un'onda.", "Da onda Mimì cammina sulle frange chiare, ma non preme niente.", "Prima delle frange resta onda. Sulla pedana torna particella, e per Mumù si apre tutto."],
    atomo: ["Ogni salto vuole un fotone del colore giusto.", "Il fotone rosso è sul ripiano a sinistra. Con quello, dal livello più basso si sale di uno.", "Dal secondo livello salta a prendere il fotone verde, torna sul livello e sali ancora."],
    pianeti: ["Mumù può camminare tutto intorno a un pianeta.", "Mimì in groppa, poi un salto verso il primo pianeta.", "Gira fino al lato giusto e salta tenendo premuto: più in alto vai, prima lasci la presa."],
    fionda: ["Vicino alla stella Mumù comincia a girare da sola.", "Porta Mimì in groppa e salta verso la stella: accelera a ogni giro.", "Premi il salto quando stai per muoverti verso destra e in alto."],
    massi: ["Dodici chili l'uno: non si spostano. Ma si possono togliere.", "Mumù vicino ai massi, poi il buco nero.", "Tornano dopo pochi secondi. Mumù passi subito, poi fai lo stesso per Mimì, o portala in groppa."],
    hawking: ["Il muro è troppo spesso per il tunnel.", "Mumù apre il buco nero contro il muro, con Mimì accanto.", "Passa subito a Mimì e usa il suo potere vicino al buco nero: esce di là."],
    piega: ["A Mimì serve un fotone rosso, e quello rosso passa in alto.", "Mumù con il pozzo piega il raggio verso il basso, fino a Mimì.", "Mimì sul livello più basso, colpita dal raggio, poi il salto di livello."],
    pulsante: ["La barriera si assottiglia, ma per troppo poco.", "Vicino al pozzo di Mumù il tempo rallenta, anche per la barriera.", "Pozzo acceso accanto alla barriera, poi Mimì usa il tunnel appena la barra diventa verde."]
  };
  // ---- per ogni livello a stanze: cartello, un appunto per stanza, reperto segreto (nome, testo, disegno; | alla fine di ogni riga, mezza figura da specchiare)
  const TX = [
    ["Se spingi un muro, il muro spinge te. Terza legge di Newton.", ["Un razzo non si appoggia all'aria: butta fuori gas da una parte e va dall'altra.", "Quando cammini spingi indietro la Terra. Si sposta anche lei, ma pesa troppo perché si noti."], "Il modellino di razzo", "Vola anche nel vuoto, dove da spingere non c'è niente. Tranne il suo gas.", ".....r|....rR|....ww|....wb|....ww|....wa|...rwa|..rrwa|..r.wa|.....o|.....y"],
    ["Quantità di moto: massa per velocità. In un sistema isolato non cambia mai.", ["Un treno lento può avere più quantità di moto di un proiettile.", "Il rinculo di un cannone è la quantità di moto che torna in pari."], "La palla da biliardo", "In un urto dritto fra palle uguali si scambiano le velocità.", "...rrr|..rrRR|.rrrRr|rrrwww|rrwwbb|rrwbww|rrwwbb|rrrwww|.rrrrr|..rrrr|...rrd"],
    ["F = −k·x: più la molla è schiacciata, più spinge. L'energia che dà è sempre quella.", ["Hooke pubblicò la sua legge come anagramma, per non farsi copiare. La soluzione arrivò due anni dopo.", "Stessa energia, un terzo della massa: si sale il triplo. È m·g·h."], "La molla di Hooke", "Ut tensio, sic vis: come l'allungamento, così la forza.", "..aaaa|.....g|...ggg|..g...|...ggg|.....g|...ggg|..g...|...ggg|.....g|..aaaa"],
    ["Una torre sta in piedi finché il suo baricentro cade dentro la base.", ["La Torre di Pisa pende di circa quattro gradi. Il baricentro cade ancora dentro la base.", "Chi salta in alto di schiena può far passare il baricentro sotto l'asticella."], "La Torre di Pisa", "Cominciò a pendere mentre la costruivano, nel XII secolo.", "...www|...wbw|..wwww|..wbwb|..wwww|..wbwb|..wwww|..wbwb|..wwww|..wbwb|.nnnnn"],
    ["Chi è fermo sul nastro si muove per chi sta a terra. Hanno ragione tutti e due.", ["Adesso, all'equatore, la Terra ti porta a più di 1600 km/h. Non te ne accorgi.", "Se il treno parte piano, per un attimo sembra che si muova quello accanto."], "La valigia smarrita", "Ferma sul nastro, ha comunque fatto tre volte il giro.", "......|...nnn|...n..|oooooo|oOoooo|oOoooy|oOoooy|oOoooo|oooooo|.b....|......"],
    ["Galileo separò il moto in due: dritto in avanti, sempre più veloce verso il basso.", ["Un proiettile sparato in orizzontale e uno lasciato cadere toccano terra insieme, se non c'è l'aria.", "Senza aria la gittata più lunga si ha a 45 gradi."], "La palla di cannone", "Tartaglia studiò la sua traiettoria nel 1537, prima di Galileo.", "......|...ggg|..gAag|.gAagg|.gaggg|.ggggb|.ggggb|.gggbb|..gbbb|...bbb|.nnnnn"],
    ["Equilibrio non vuol dire niente forze. Vuol dire che la somma è zero.", ["Con una leva abbastanza lunga e un punto d'appoggio, Archimede diceva di poter sollevare il mondo.", "La bilancia a bracci uguali confronta masse: darebbe lo stesso risultato anche sulla Luna."], "La bilancia", "La usavano già gli Egizi, più di quattromila anni fa.", ".....y|.....y|.yyyyy|.y...y|a.a..y|a.a..y|YYY..y|.y...y|.....y|....yy|..nnnn"],
    ["Lavoro: forza per spostamento. Reggere una cassa ferma stanca, ma in fisica il lavoro è zero.", ["Un joule è circa il lavoro per alzare una mela di un metro.", "James Watt misurò i suoi motori in cavalli per venderli a chi i cavalli li aveva."], "Il motore di Watt", "Il condensatore separato di Watt risparmiava gran parte del carbone.", "..gg..|..ggaa|..gg.a|.ooo.a|.oOo.a|.ooo.a|.ooorr|.ooorn|bbbbrn|bbbbrr|nnnnnn"],
    ["Il periodo di un pendolo dipende dalla lunghezza, non dal peso di chi oscilla.", ["Si racconta che Galileo misurasse un lampadario del Duomo di Pisa contando i battiti del polso.", "Christiaan Huygens costruì il primo orologio a pendolo nel 1656.", "Nel 1851 il pendolo di Foucault mostrò a tutta Parigi che la Terra gira."], "Il pendolo di Foucault", "Gira lui o gira il pavimento? Gira il pavimento.", ".nnnnn|.....g|.....g|.....g|.....g|.....g|....yy|...yYy|...yyy|....yy|aaaaay"],
    ["In alto l'energia sta ferma e aspetta. Si chiama potenziale.", ["Una diga è una batteria piena d'acqua alta.", "Sulla montagna russa la prima salita paga tutte le altre.", "Un saltatore con l'asta trasforma la corsa in altezza."], "Il vagoncino", "Dopo la prima salita non ha più motore.", "......|..y.y.|..n.n.|rrrrrr|rRRrrr|rrrryy|.rrrrr|..b.gg|......|aaaaaa|n..n.."],
    ["Negli urti la quantità di moto si conserva sempre. L'energia cinetica solo se niente si ammacca.", ["Le auto si accartocciano apposta: un urto più lungo fa meno male.", "Nella culla di Newton, se parte una sfera, dall'altra parte ne esce una.", "Rutherford bombardò una lamina d'oro. Qualche particella tornò indietro, e così trovò il nucleo."], "La culla di Newton", "Tic, tac. Prima o poi si ferma, perché il suono e il calore costano.", "nnnnnn|n....g|n..g.g|n.g..g|ng...g|g....g|a...aa|A...aA|n...aa|n.....|nnnnnn"],
    ["Leva, carrucola, piano inclinato, vite, cuneo, ruota. Tutte scambiano forza con strada.", ["Un piano inclinato lungo il doppio dell'altezza chiede metà della forza, senza attrito.", "La vite è un piano inclinato arrotolato.", "Le macchine semplici non regalano lavoro: lo dividono in bocconi più piccoli."], "La vite di Archimede", "Alza l'acqua girando. Si usa ancora.", ".....n|...aan|..aA.n|...aan|.....n|...aan|..aA.n|...aan|.....n|...vvv|pppppp"],
    ["L'energia cambia forma, ma il conto finale torna sempre.", ["Joule scaldò dell'acqua facendo girare delle palette: calore e lavoro sono la stessa moneta.", "Fermando un'auto, la sua energia finisce nei freni. Per questo scottano.", "Emmy Noether, 1918: l'energia si conserva perché le leggi della fisica sono le stesse ieri e oggi."], "Le palette di Joule", "Un peso che scende scalda l'acqua. Di pochissimo, ma la scalda.", ".....g|....gg|.....g|a....g|appppp|ap.ppg|apgggg|apppgg|appppg|appppg|aaaaaa"],
    ["Nel 1775 l'Accademia di Parigi smise di esaminare progetti di moto perpetuo.", ["Una macchina che gira per sempre senza energia non è mai stata costruita, e non per sfortuna.", "Leonardo paragonò chi cerca il moto perpetuo a chi cerca l'oro degli alchimisti.", "La Luna gira da miliardi di anni, ma le maree la rallentano: si allontana di quasi quattro centimetri l'anno."], "La ruota sbilanciata", "Doveva girare da sola per sempre. Fa due giri scarsi.", "...yyy|..y..n|.yr..n|y.r..n|y..n.n|ynnnnY|y..n.n|y....n|.y.r.n|..yr.n|...yyy"],
    ["Più corpi, un punto solo: il centro di massa si muove come se tutto il peso stesse lì.", ["Il centro di massa di Terra e Luna è dentro la Terra, ma lontano dal suo centro.", "Un martello lanciato ruota intorno al suo centro di massa, e quel punto fa una parabola perfetta.", "Una ciambella ha il centro di massa nel buco, dove ciambella non ce n'è."], "La ciambella", "Il suo centro di massa non si può mangiare.", "......|...ppp|..ppwp|.ppppp|.pyp..|.ppp..|.pppo.|.ooppp|..oooo|...ooo|......"],
    ["F = G·m₁·m₂ / r². La stessa legge fa cadere le mele e girare la Luna.", ["Cavendish misurò la gravità fra sfere di piombo nel 1798. Così si poté pesare la Terra.", "Raddoppia la distanza e la forza diventa un quarto.", "Halley usò le leggi di Newton per prevedere il ritorno di una cometa. Tornò, e ora ha il suo nome.", "Fra le quattro forze fondamentali la gravità è di gran lunga la più debole."], "Le sfere di Cavendish", "Una forza minuscola, misurata guardando un filo che si torce.", "...nnn|.....g|.....g|.....g|.aaaaa|.a...g|.r....|ggg...|gAg...|ggg...|nnnnnn"],

    ["Planck, 1900: l'energia si scambia a pacchetti, E = h·f. Lui stesso sperava fosse un trucco di calcolo.", ["La costante h è minuscola: per questo nella vita di ogni giorno i gradini non si vedono.", "Una lampadina emette miliardi di miliardi di fotoni al secondo."], "La lampada di Planck", "Cercava la formula della luce dei corpi caldi. Trovò i quanti.", "...yyy|..yYYY|.yYwww|.yYwoo|.yYwow|.yyYoo|..yyyo|...yyy|...ggg|...aaa|....gg"],
    ["Einstein, 1905: la luce strappa elettroni a un metallo solo se il colore è quello giusto.", ["Luce rossa fortissima: niente. Ultravioletto debole: elettroni. Conta il singolo fotone.", "Per questo Einstein ebbe il Nobel, non per la relatività."], "La cella solare", "Ogni fotone buono mette in moto un elettrone.", "......|gggggg|gppgpp|gpPgpp|gggggg|gppgpp|gppgpp|gggggg|.....a|.....a|...aaa"],
    ["Un elettrone arriva come una particella e si distribuisce come un'onda.", ["Louis de Broglie propose nel 1924 che anche la materia avesse una lunghezza d'onda.", "Davisson e Germer videro gli elettroni diffrangere su un cristallo di nichel nel 1927.", "L'esperimento funziona anche con molecole di decine di atomi, come il fullerene."], "Il fullerene", "Sessanta atomi di carbonio a forma di pallone. Anche lui fa interferenza.", "...ggg|..g.a.|.ga..a|gaaaaa|ga....|g.a..a|ga....|gaaaaa|.ga..a|..g.a.|...ggg"],
    ["Una particella alfa esce dal nucleo senza avere l'energia per scavalcare. Ci passa attraverso.", ["Gamow lo spiegò con l'effetto tunnel nel 1928.", "L'uranio 238 impiega in media miliardi di anni, il polonio 212 meno di un milionesimo di secondo."], "Il contatore Geiger", "Ogni clic è un atomo che ha appena deciso.", "...nnn|...n..|yyyyyy|ywwwww|ywwwrw|ywwrww|yyyyyy|yggygy|yyyyyy|.....g|...ggg"],
    ["Una punta sfiora la superficie senza toccarla, e gli elettroni passano per tunnel.", ["Binnig e Rohrer costruirono il microscopio a effetto tunnel nel 1981. Il Nobel arrivò cinque anni dopo.", "Se la punta si allontana di un decimo di nanometro, la corrente cala di circa dieci volte.", "Nel 1989 all'IBM scrissero il nome dell'azienda con 35 atomi di xeno."], "Trentacinque atomi", "Il marchio più piccolo del mondo, atomo per atomo.", "......|p.pp..|......|p.p.p.|......|p.pp..|......|p.p.p.|......|p.pp..|gggggg"],
    ["Lo spin ha due soli risultati: su o giù. Mai a metà. Qui la porta vuole una pedana sola.", ["Stern e Gerlach, 1922: un fascio di atomi d'argento si divide in due, non si sparpaglia.", "L'elettrone va girato due volte, 720 gradi, per tornare uguale a prima."], "La trottola", "Lo spin non è una trottola. Ma il nome è rimasto.", ".....g|.....g|.....g|.rrrrr|rrRRRr|yyyyyy|.rrrrr|..oooo|...ooo|....oo|.....g"],
    ["Schrödinger inventò il gatto per far vedere quanto suonasse assurda la teoria.", ["Il gatto vero sarebbe misurato in continuazione, dall'aria e dalla luce. È per questo che non lo vedi in due stati.", "Oggi «stati gatto» di luce si preparano in laboratorio."], "La scatola", "Chiusa. Dentro c'è qualcosa che forse fa le fusa.", "......|......|onnnnn|oooooo|OOOOOO|OOOOOy|OOObbb|OObyby|OObbbb|OOOOOO|......"],
    ["Prima della misura, più possibilità. Dopo, una sola. Che cosa succeda in mezzo si discute ancora.", ["Max Born, 1926: l'onda dà la probabilità di trovare la particella.", "Einstein scrisse che Dio non gioca a dadi. I dadi, finora, gli danno torto."], "Il dado", "Prima del lancio sei facce. Dopo, una.", "......|.wwwww|wwwwww|wbbwww|wbbwww|wwwwbb|wwwwbb|wbbwww|wbbwww|wwwwww|.aaaaa"],
    ["Pauli, 1925: due elettroni non possono stare nello stesso identico stato. Una cassa per pedana.", ["Senza il principio di esclusione tutti gli elettroni cadrebbero nel livello più basso, e la chimica non ci sarebbe.", "È anche il motivo per cui una nana bianca non crolla su se stessa."], "La nana bianca", "Grande come la Terra, pesante quanto il Sole.", ".....w|.a...w|..a.ww|...www|..wwww|wwwwww|..wwww|...www|..a.ww|.a...w|.....w"],
    ["Heisenberg, 1927: più conosci la posizione, meno conosci la velocità.", ["Non è colpa degli strumenti: è fatta così la natura.", "Per lo stesso motivo un atomo non è mai del tutto fermo, nemmeno allo zero assoluto."], "Il righello sfocato", "Preciso sulla posizione. Sul resto non garantisce.", "......|......|yyyyyy|yYYYYY|yb.b.b|yb.b.b|yb...b|yYYYYY|yyyyyy|......|......"],
    ["Due particelle entangled danno risultati legati anche a grande distanza. Ma non ci si può mandare un messaggio.", ["Einstein la chiamava «spettrale azione a distanza».", "John Bell trovò nel 1964 il modo di metterla alla prova.", "Aspect, Clauser e Zeilinger hanno avuto il Nobel per questi esperimenti nel 2022."], "I guanti di Bell", "Trovi il destro, l'altro è il sinistro. Con i quanti è più strano di così.", "......|r.r.r.|r.r.r.|r.r.r.|rrrrr.|rRrrrr|rRrrrr|rrrrr.|.rrrr.|.wwww.|......"],
    ["Due onde insieme possono sommarsi o annullarsi. Qui troppe pedane premute non aprono niente.", ["Thomas Young mostrò le frange della luce all'inizio dell'Ottocento.", "Mandando gli elettroni uno per volta, le frange si formano lo stesso.", "Le cuffie che cancellano il rumore usano l'interferenza: un'onda uguale e contraria."], "Le due fenditure", "Feynman diceva che qui dentro c'è l'unico mistero.", "gggggg|ggg.gg|ggg.gg|ggg.gg|ggg.gg|gggggg|......|y..y..|y..y..|Y..Y..|Y..Y.."],
    ["Un fotone convince un atomo a emetterne un altro identico. E così via.", ["Einstein previde l'emissione stimolata nel 1917. Il primo laser si accese nel 1960.", "Theodore Maiman usò un cristallo di rubino.", "Con un laser si misura la distanza della Luna: sugli specchi lasciati dalle missioni Apollo."], "Il rubino di Maiman", "Il cuore del primo laser. Si chiamava «una soluzione in cerca di un problema».", "......|...rrr|..rRRR|.rRrrr|rRrrrr|rrrrrr|.rrrrr|..rrdd|...rdd|....rd|.....r"],
    ["Il teletrasporto quantistico sposta uno stato, non la materia. E l'originale non resta.", ["Lo stato di un fotone fu teletrasportato per la prima volta nel 1997.", "Serve comunque una telefonata normale: più veloci della luce non si va.", "Copiare uno stato quantistico sconosciuto è impossibile. È un teorema."], "Il telefono di servizio", "Senza una chiamata normale, niente teletrasporto.", "......|.rrrrr|rrrrrr|rr..rr|....rr|..rrrr|.rrwww|.rrwbw|.rrwww|.rrrrr|......"],
    ["Basta che l'ambiente dia un'occhiata, e la sovrapposizione si perde.", ["Per questo i computer quantistici lavorano a un soffio dallo zero assoluto.", "Un granello di polvere perde la sovrapposizione in un tempo ridicolmente breve.", "La decoerenza spiega perché il mondo grande sembra classico."], "Il criostato", "Dentro fa più freddo che nello spazio profondo.", ".yyyyy|.....y|..yyyy|..y..y|..yyyy|...y.y|...yyy|....yy|....yy|.....p|.....p"],
    ["iħ ∂ψ/∂t = Ĥψ. La scrisse nel 1926, dopo una vacanza in montagna.", ["Dice come cambia l'onda nel tempo. Non dice che cosa vedrai: solo con quale probabilità.", "Risolta per l'idrogeno, dà proprio i livelli di Bohr.", "Le soluzioni sono gli orbitali: nuvole, non orbite.", "La lettera ψ si legge «psi»."], "La lettera ψ", "Nessuno l'ha mai vista. Funziona benissimo.", "......|.p...p|pPp..p|.pp..p|.pp..p|.pp..p|..pp.p|...ppp|.....p|.....p|....pp"],

    ["Sulla Luna si pesa circa un sesto. Un salto dura un'eternità.", ["Nel 1971 David Scott lasciò cadere un martello e una piuma sulla Luna: toccarono terra insieme.", "Le impronte degli astronauti sono ancora lì: non c'è vento che le cancelli."], "La piuma di Scott", "Era di falco. Arrivò a terra insieme al martello.", "....w.|...www|...wwa|..wwwa|..wwwa|..wwwa|...wwa|...wwa|....wa|.....a|.....n"],
    ["Le pedane misurano il peso: massa per gravità. Con g = 0,38 servono 8 kg di massa per pesarne 3,04.", ["In orbita gli astronauti non hanno peso ma hanno ancora massa: per fermarli serve una spinta.", "La gravità della Terra cambia un poco da un posto all'altro: ai poli si pesa di più."], "Il chilogrammo campione", "Un cilindro di platino e iridio. In pensione dal 2019: ora il chilo si definisce con h.", ".....g|....gg|..aaaa|.a....|.a.ggg|.a.gAa|.a.gAa|.a.gaa|.a.ggg|aaaaaa|nnnnnn"],
    ["Einstein e Rosen, 1935: due punti lontani dello spazio potrebbero essere uniti da un ponte.", ["Le equazioni lo permettono. Uno vero non è mai stato visto.", "Secondo i calcoli quel ponte si chiuderebbe prima che qualcuno riesca a passare."], "La mela col buco", "Il verme passa dentro e fa prima. Da qui il nome inglese, wormhole.", ".....n|....vn|.rrrrr|rrRrrr|rRrrrr|rrrrbb|rrrbbb|rrrrbb|.rrrrr|.rrrrr|..rr.r"],
    ["Alla sommità delle nubi di Giove la gravità è due volte e mezza la nostra.", ["Giove pesa più di tutti gli altri pianeti messi insieme.", "La Grande Macchia Rossa è una tempesta più larga della Terra."], "Giove in miniatura", "Undici Terre in fila per fare il suo diametro.", "...ooo|..oooo|.wwwww|oooooo|OOOOOO|wwwwrr|oooorr|OOOOOO|.wwwww|..oooo|...ooo"],
    ["Essere in orbita vuol dire cadere di continuo, e mancare sempre la Terra.", ["La Stazione Spaziale fa un giro della Terra in circa un'ora e mezza.", "Keplero capì che le orbite sono ellissi studiando Marte.", "Un satellite a 36 000 km gira insieme alla Terra e sembra fermo nel cielo."], "Lo Sputnik", "Ottobre 1957. Una sfera di metallo, quattro antenne e un bip.", "......|...aaa|..aAAa|..aAaa|..aaaa|...aaa|...g.g|..g...|..g..g|.g....|g....g"],
    ["La Luna tira di più il lato vicino della Terra. Il mare si allunga, e gira la marea.", ["Anche la roccia sotto i tuoi piedi si alza e si abbassa, di qualche decina di centimetri.", "Su Io, una luna di Giove, le maree scaldano l'interno: è il corpo più vulcanico che conosciamo."], "La conchiglia", "L'ha lasciata l'alta marea delle sei.", "......|....pp|..pwpw|.pwpwp|pwpwpw|pwpwpw|pwpwpw|.pwpwp|..pwpw|...ppp|....pp"],
    ["Un gemello viaggia quasi alla velocità della luce, l'altro resta. Al ritorno il viaggiatore è più giovane.", ["Nel 1971 degli orologi atomici fecero il giro del mondo in aereo. Al ritorno non segnavano la stessa ora di quelli rimasti.", "I muoni nati in alta atmosfera arrivano a terra solo perché il loro tempo rallenta."], "La cartolina del gemello", "«Torno presto.» Spedita quarant'anni fa.", "......|wwwwww|wppppp|wpYppp|wpppnn|wppnnn|wvvvvv|wwwwww|wgg.gg|wwwwww|......"],
    ["Due buchi neri si fondono e lo spazio vibra. L'onda arriva dopo più di un miliardo di anni.", ["LIGO le sentì per la prima volta il 14 settembre 2015.", "Lo spostamento da misurare era molto più piccolo di un protone."], "Lo specchio di LIGO", "Appeso a fili di vetro. Sente passare le onde dello spazio.", ".nnnnn|.g....|.g....|.g.aaa|..aAAA|.aAApp|.aAppp|.aAppp|..appp|...aaa|......"],
    ["Una stella più pesante del Sole in una palla da venti chilometri. Qui, per fortuna, solo 2,5 g.", ["Un cucchiaino della sua materia peserebbe miliardi di tonnellate.", "Jocelyn Bell scoprì le pulsar nel 1967. Il segnale era così regolare che lo chiamarono LGM, omini verdi.", "Alcune girano centinaia di volte al secondo."], "La pulsar", "Un faro che lampeggia. Preciso quasi come un orologio atomico.", "p.....|pp....|.pp.aa|..paAA|...aAw|...aww|...aAw|...aAA|....aa|......|......"],
    ["La luce che esce da un pozzo gravitazionale perde energia e scivola verso il rosso.", ["Pound e Rebka lo misurarono nel 1960 in una torre alta poco più di venti metri.", "Hubble vide che più una galassia è lontana, più la sua luce è spostata verso il rosso."], "Il prisma", "Newton ci divise la luce del Sole in un arcobaleno.", ".....a|.....a|....aA|....aA|...aAA|...aAA|..aAAA|..aAAA|.aAAAA|.aAAAA|aaaaaa"],
    ["Quando sorgente, lente e osservatore sono allineati, la luce arriva da tutti i lati: un anello.", ["Einstein pensava che non l'avremmo mai visto. Oggi se ne conoscono molti.", "Con le lenti gravitazionali si pesa anche la materia che non si vede."], "L'anello di Einstein", "Una galassia sola, vista tutta intorno.", "...ppp|..p...|.p....|p.....|p...oo|p...oy|p...oo|p.....|.p....|..p...|...ppp"],
    ["Oltre l'orizzonte degli eventi neanche la luce torna indietro.", ["Karl Schwarzschild trovò la soluzione nel 1916, mentre era al fronte.", "La prima immagine dell'ombra di un buco nero è del 2019: quello di M87.", "Hawking, 1974: i buchi neri dovrebbero evaporare, lentissimamente."], "La foto di M87", "Una ciambella sfocata, grande più del Sistema solare.", "......|...rrr|..rooo|.rorrr|.robbb|.robbb|.oybbb|.oyybb|..oyyy|...ooo|......"],
    ["Per lasciare la Terra senza più motore servono circa 11,2 km al secondo.", ["Per lasciare Marte ne bastano circa 5.", "La velocità di fuga non dipende dalla massa di chi parte.", "Se diventa pari a quella della luce, hai un buco nero."], "Il casco", "Visiera dorata, contro il Sole. Dentro, qualche pelo viola e arancione.", "...www|..wwww|.wwwww|.wyyyy|wwyYYy|wwyYyy|wwyyyy|.wwyyy|.wwwww|.rwwww|..aaaa"],
    ["In un ascensore chiuso non puoi sapere se ti tira la gravità o se stai accelerando.", ["Einstein partì da qui per arrivare alla relatività generale.", "Per questo in un ascensore anche la luce deve curvare, e quindi curva anche vicino a una massa.", "Gli aerei per i voli a gravità zero cadono apposta: circa venti secondi per volta."], "La cabina dell'ascensore", "Accelera o pesa? Da dentro non si capisce.", ".....g|.....g|gggggg|gaaaaa|ganaaa|ganaaa|gaaaaa|gaaaaa|gaaaaa|gaaaaa|gggggg"],
    ["L'universo si espande sempre più in fretta. Non sappiamo che cosa lo spinga, e l'abbiamo chiamata energia oscura.", ["La scoperta è del 1998, da supernove più deboli del previsto.", "Sembra essere circa il settanta per cento di tutto quello che c'è.", "La materia di cui siamo fatti noi arriva appena al cinque per cento."], "Il palloncino", "Disegnaci dei punti e gonfialo: si allontanano tutti, e nessuno è al centro.", "...ppp|..pppp|.pwppp|.pwppb|.ppppp|.pbppp|..pppp|...ppp|.....p|.....g|....g."],
    ["Non fu un'esplosione nello spazio: fu lo spazio a dilatarsi. Circa 13,8 miliardi di anni fa.", ["Penzias e Wilson trovarono un fruscio in antenna, nel 1964. All'inizio diedero la colpa ai piccioni.", "Era la luce più antica che c'è: la radiazione cosmica di fondo.", "Il nome Big Bang lo diede Fred Hoyle, che alla teoria non credeva.", "I primi atomi si formarono dopo circa 380 000 anni."], "L'antenna di Penzias e Wilson", "I piccioni erano innocenti.", "......|aaaaaa|aAAAAA|.aAAAA|..aAAA|...aAA|....aa|....gg|...ggg|..g..g|.nnnnn"],

    ["Il sodio regala un elettrone al cloro, e i due si attaccano. Il potassio (K) farebbe lo stesso, ma non è lui che serve.", ["Il sodio da solo reagisce con violenza con l'acqua, il cloro da solo è velenoso. Insieme condiscono la pasta.", "I cristalli di sale sono cubi perché gli ioni si mettono in fila così."], "La saliera", "Cloruro di sodio, qualche grano di riso contro l'umidità.", "...ggg|..gbgb|..gggg|..aaaa|..aAAA|.aAwww|.aAwww|.awwww|.awwww|.awwww|.aaaaa"],
    ["1, 1, 2, 3, 5, 8: ogni numero è la somma dei due prima. Qui servono 3 e 5.", ["Fibonacci la usò nel 1202 per contare conigli.", "Le spirali di un girasole sono spesso numeri di Fibonacci, una accanto all'altra."], "Il girasole", "Conta le spirali: 34 da una parte, 55 dall'altra. Di solito.", "..y.yy|.yyyyy|yyynnn|.ynnon|yynonn|yynnon|.ynonn|yyynnn|..yy.y|..v..v|...vvv"],
    ["NH₃: tre idrogeni e un azoto. Serve per i concimi che sfamano mezzo mondo.", ["Fritz Haber trovò come farla dall'aria, Carl Bosch come farne tanta.", "Prima dei concimi di sintesi si andava a prendere il guano fino in Perù."], "Il sacco di concime", "Azoto preso dall'aria. Puzza un po'.", "...nnn|....yy|..nnnn|.nnnnn|.nnwww|.nnwvv|.nnwvv|.nnwww|.nnnnn|.nnnnn|..nnnn"],
    ["6 = 1 + 2 + 3: è la somma dei suoi divisori. I numeri così si chiamano perfetti.", ["Il prossimo è 28, poi 496, poi 8128. Li conoscevano già i Greci.", "Nessuno ha mai trovato un numero perfetto dispari. E nessuno sa se esiste."], "Il papiro", "Pieno di divisori. Manca la parte sui dispari.", ".nnnnn|nYYYYY|.nnnnn|..YYYY|..YbbY|..YYYY|..Ybbb|..YYYY|.nnnnn|nYYYYY|.nnnnn"],
    ["Un corpo immerso riceve una spinta pari al peso del liquido che sposta. In acqua sembri pesare molto meno.", ["Il ghiaccio galleggia perché è meno denso dell'acqua. Se no i laghi gelerebbero dal fondo.", "Una nave d'acciaio galleggia perché è piena d'aria."], "La corona di Gerone", "Oro puro o no? Archimede lo scoprì con l'acqua, dicono, nella vasca.", "......|......|y....y|yy..yy|yy..yy|yyyyyy|yYYYYY|yryyvy|yyyyyy|OOOOOO|......"],
    ["Un catalizzatore fa correre la reazione e alla fine è ancora lì, uguale a prima.", ["La marmitta dell'auto usa platino, palladio e rodio.", "L'ossigeno che respiri viaggia a coppie: O₂.", "L'ozono è fatto di tre ossigeni. In alto ci protegge, in basso irrita i polmoni."], "La marmitta catalitica", "Dentro c'è un nido d'ape con un velo di platino.", "......|......|.ggggg|gaaaaa|gaAAAA|gagygy|gaygyg|gaAAAA|gaaaaa|.ggggg|......"],
    ["Un neutrone rompe un nucleo, che libera altri neutroni. Il trucco è non farli crescere.", ["Lise Meitner e Otto Frisch capirono la fissione a fine 1938, durante una passeggiata nella neve.", "Enrico Fermi accese il primo reattore nel 1942, sotto le tribune di uno stadio di Chicago.", "Le tessere del domino sono una reazione a catena da salotto."], "Le tessere del domino", "La prima cade. Le altre non hanno scelta.", "......|wwwww.|wbwbw.|wwwww.|wwbww.|bbbbb.|wbwww.|wwwww.|wwwbw.|wwwww.|......"],
    ["Lo XOR mescola messaggio e chiave. Con la stessa chiave si torna indietro.", ["Se la chiave è casuale, lunga quanto il messaggio e usata una volta sola, nessuno può decifrarlo.", "Giulio Cesare spostava le lettere di tre posti.", "Turing e i suoi colleghi a Bletchley Park leggevano i messaggi di Enigma."], "Il rotore di Enigma", "Ogni lettera cambia l'alfabeto della prossima.", "...ggg|..gaaa|.gayay|gayaaa|gaaagg|gyagbb|gaaagg|gayaaa|.gayay|..gaaa|...ggg"],
    ["Chi è più adatto all'ambiente lascia più figli. Con abbastanza tempo, basta questo.", ["Darwin aspettò vent'anni prima di pubblicare. Lo convinse una lettera di Wallace.", "I batteri resistenti agli antibiotici sono evoluzione che si vede in pochi anni.", "Balene e mucche hanno antenati in comune. Mumù è contenta."], "Il fringuello", "Un becco per ogni isola delle Galápagos.", "......|...nnn|..nnnn|..nnbw|oonnnn|.onnnn|..nYnn|..nYYn|...nYn|....o.|....o."],
    ["Un neurone artificiale somma i segnali e si accende oltre una soglia: qui, due pedane su tre.", ["Il cervello ha circa 86 miliardi di neuroni.", "Il primo percettrone, di Frank Rosenblatt, è della fine degli anni Cinquanta."], "Il neurone", "Ascolta tutti, poi decide se sparare.", "p....p|.p..p.|..pppp|pppPPp|..pPyy|..pPyy|pppPPp|..pppp|.p...p|p....p|.....p"],
    ["Ogni elemento ha il suo numero: quanti protoni ha nel nucleo. Idrogeno 1, elio 2, litio 3.", ["Mendeleev lasciò caselle vuote per elementi non ancora scoperti. Li trovarono dopo.", "Il mendelevio, numero 101, si chiama così in suo onore."], "La casella vuota", "Mendeleev ci scrisse eka-alluminio. Era il gallio.", "aaaaaa|a....a|a.oo.a|a....a|aaaaaa|a....a|a.pp.a|a....a|aaaaaa|......|......"],
    ["Un enzima riconosce la sua molecola come una serratura la sua chiave. A su A, B su B.", ["Un enzima può lavorare migliaia di molecole al secondo.", "La lattasi digerisce il lattosio. A molti adulti, dopo l'infanzia, ne resta poca.", "I nomi degli enzimi finiscono quasi sempre in «-asi»."], "La chiave", "Emil Fischer usò questo paragone nel 1894.", "...yyy|..y...|..y...|..y...|...yyy|.....y|.....y|.....y|...yyy|.....y|...yyy"],
    ["Le placche si muovono di pochi centimetri l'anno, più o meno come crescono le unghie.", ["Wegener propose la deriva dei continenti nel 1912. Per decenni non gli credettero.", "L'Himalaya cresce ancora, perché l'India continua a spingere.", "Africa e Sud America combaciano anche nei fossili."], "Il fossile di ammonite", "Viveva nel mare. L'hanno trovato in cima a una montagna.", "......|...nnn|..nYnn|.nnYYn|nYnn.n|nYn.nn|nYn.nn|nnYnnn|.nnYYn|..nnnn|......"],
    ["Metti in ordine: 1, 2, 3. Un algoritmo è una ricetta che non lascia dubbi.", ["La parola viene da al-Khwarizmi, matematico del IX secolo.", "Ada Lovelace pubblicò nel 1843 un programma per una macchina mai finita.", "Per cercare un nome in un elenco ordinato di un milione bastano venti tentativi: ogni volta si dimezza."], "La scheda perforata", "Un buco vuol dire sì. Il telaio di Jacquard ci tesseva i fiori.", "......|yyyyyy|ybyyby|yyybyy|ybybyy|yyyyyb|ybyyby|yybyyy|yyyyyy|......|......"],
    ["Una differenza minuscola all'inizio diventa enorme alla fine. Non è caso: è caos.", ["Lorenz se ne accorse riscrivendo un numero con tre decimali invece di sei.", "Il tempo si prevede bene per pochi giorni, non per mesi.", "Anche un pendolo doppio è caotico, e bastano due aste."], "La farfalla di Lorenz", "Il suo battito d'ali, si dice, può cambiare il tempo dall'altra parte del mondo.", "......|.pp..b|pppp.b|poopbb|popppb|ppppbb|.ppppb|..pppb|.pop.b|.ppp.b|......"],
    ["Il disordine totale non diminuisce mai. Per mettere a posto una stanza, ne scaldi un'altra.", ["Sulla tomba di Boltzmann a Vienna c'è scritto S = k·log W.", "Un frigorifero raffredda dentro e scalda di più fuori.", "Un uovo rotto non torna intero: i modi di essere rotto sono molti di più.", "L'entropia è la cosa che più somiglia a una freccia del tempo."], "L'uovo rotto", "Ritentare non serve.", "......|...www|..wwww|.wwwww|.wwaww|.waww.|......|.ww.ww|wwwyyy|.wwyyY|...www"],
    ["Mimì vive fra gli atomi, Mumù fra le stelle. Qui i due mondi si toccano: quello che ferma una non ferma l'altra.", ["Tra un atomo e una persona c'è un fattore dieci miliardi. Tra una persona e il Sole, circa un miliardo.", "Una teoria che unisca la meccanica quantistica e la gravità di Einstein non l'ha ancora trovata nessuno."], "Il righello di Planck", "La lunghezza di Planck è circa 1,6 × 10⁻³⁵ metri. Su questo righello non ci sta una tacca.", "......|yyyyyy|yYYYYY|yYbYYb|yYbYYb|yYYYYb|yYYYYY|yyyyyy|......|......|......"],
    ["Due casse legate si muovono insieme, anche se in mezzo c'è un muro.", ["Einstein la chiamava azione spettrale a distanza. Gli esperimenti gli diedero torto: Nobel 2022 ad Aspect, Clauser e Zeilinger.", "L'entanglement non serve a mandare messaggi più veloci della luce.", "Due particelle legate non hanno risposte nascoste già pronte: lo mostra il teorema di Bell."], "I guanti spaiati", "Ne trovi uno e sai che l'altro è il destro. Bell mostrò che gli atomi fanno qualcosa di più strano.", "......|.p.p..|.p.p..|pppp..|pppp.p|ppppp.|.ppp..|.ppp..|.www..|.www..|......"],
    ["Da onda Mimì passa le fenditure e cammina sulle frange chiare. Ma un'onda non pesa niente.", ["Nel 1801 Thomas Young fece passare la luce da due fenditure e vide righe chiare e scure.", "Nel 1961 Claus Jönsson ci riuscì con gli elettroni.", "Anche mandando un elettrone alla volta, dopo un po' le righe appaiono lo stesso."], "La lastra di Young", "Righe chiare e scure. La prima prova che la luce fa le onde.", "bbbbbb|bbwbbw|bbwbbw|bbwbbw|bbwbbw|bbwbbw|bbwbbw|bbwbbw|bbbbbb|......|......"],
    ["Un atomo sale di livello solo con l'energia esatta. Qui il blu vale rosso più verde.", ["Fraunhofer, 1814: nella luce del Sole mancano centinaia di righe sottili. Le assorbono gli atomi.", "Bohr, 1913: l'elettrone dell'idrogeno può stare solo su certi livelli.", "I colori dei fuochi d'artificio sono righe spettrali: rosso dallo stronzio, verde dal bario."], "Il prisma", "Entra luce bianca, escono i suoi colori.", "......|.....A|....AA|....Aa|...AAa|...Aaa|..AAar|..Aaay|.AAavv|.AAppp|......"],
    ["Vicino a un pianeta il basso è verso il centro. Se salti abbastanza in alto, lasci la presa.", ["Dalla cometa 67P basterebbe un salto per non tornare più giù.", "Gli astronauti in orbita non sono senza gravità: cadono intorno alla Terra.", "Un corpo celeste diventa rotondo da solo quando supera qualche centinaio di chilometri.", "Marte ha due lune piccole e bitorzolute: Fobos e Deimos."], "La rosa sotto la campana", "Su un pianeta così piccolo ne basta una.", "....AA|...A..|..A..r|..A.rr|..A.rR|..A..r|..A..v|..A.vv|..A..v|.aaaaa|......"],
    ["Una stella non si calpesta. Mumù ci gira intorno sempre più in fretta e si lancia al momento giusto.", ["Voyager 2 usò la spinta di Giove, Saturno e Urano per arrivare a Nettuno.", "La sonda non ruba velocità dal nulla: il pianeta rallenta, ma di pochissimo.", "Cambiare rotta senza motore fu un'idea degli anni Sessanta: servivano solo conti molto precisi."], "Il disco d'oro", "Le due Voyager ne portano una copia, con saluti in 55 lingue.", "...yyy|.yyYYY|.yYYyy|yYYyyY|yYyyYY|yYyyYb|yYyyYY|yYYyyY|.yYYyy|.yyYYY|...yyy"],
    ["Il buco nero inghiotte casse e nemici, ma dura poco. Poi restituisce le casse dov'erano.", ["Se la Terra diventasse un buco nero avrebbe un raggio di 9 millimetri.", "La prima immagine dell'ombra di un buco nero è del 2019: quello al centro di M87.", "Vicino a un buco nero piccolo le maree ti allungherebbero. Il nome ufficiale è spaghettificazione."], "La foto sfocata", "Un anello arancione un po' storto. Ci sono voluti otto osservatori sparsi per il mondo.", "bbbbbb|bbbooo|bboooo|bboObb|booObb|booObb|booYbb|bboYYb|bbooYY|bbbooo|bbbbbb"],
    ["Accanto a un buco nero il vuoto non è davvero vuoto. Mimì può uscire dall'altra parte.", ["Hawking, 1974: i buchi neri perdono energia e alla fine evaporano.", "Uno con la massa del Sole ci metterebbe circa 10⁶⁷ anni.", "Più un buco nero è piccolo, più è caldo e più in fretta sparisce.", "Nessuno ha ancora osservato la radiazione di Hawking: è troppo debole."], "L'enciclopedia del baseball", "Hawking perse una scommessa sui buchi neri e pagò con questa.", "......|rrrrrr|rRRRRR|rRwwww|rRwRwR|rRwwww|rRRRRR|rRRRRR|rwwwww|rrrrrr|......"],
    ["La gravità piega la luce, la luce muove l'atomo, il tempo rallenta. Qui serve tutto insieme.", ["Eddington, 1919: durante un'eclissi le stelle vicine al Sole apparivano spostate. La luce curva.", "Gli orologi atomici in montagna vanno un po' più veloci di quelli al mare.", "Un navigatore che ignorasse la relatività sbaglierebbe di chilometri in un giorno.", "Nel 2017 due stelle di neutroni si scontrarono: arrivarono insieme le onde gravitazionali e la luce."], "L'orologio atomico", "Perde meno di un secondo in milioni di anni.", "......|.aaaaa|.aAAAA|.aAbbb|.aAbrr|.aAbbb|.aAAAA|.aAyAy|.aAAAA|.aaaaa|.gg..."],
    ["In fondo c'è la Decoerenza: tiene separati i due mondi e non vuole che si parlino.", ["Un oggetto grande non si vede mai in due posti: aria e luce lo misurano di continuo.", "Nel 2019 una molecola di circa duemila atomi ha ancora fatto interferenza con se stessa.", "LIGO sente spostamenti molto più piccoli di un protone, con specchi da 40 chili.", "Il gatto di Schrödinger era una protesta: voleva mostrare quanto la teoria fosse strana."], "Il gomitolo dei due mondi", "Un filo solo, due colori. Se ne tiri uno si muove anche l'altro.", "......|...ppp|..pppo|.ppoop|.poopp|.oopoo|.opppo|.ppoop|..oopp|...opp|......"],
    ["Il Maglio insegue Mimì. Se la manca resta incastrato, e allora tocca a Mumù.", ["Un maglio che cade ha energia m·g·h: il doppio dell'altezza, il doppio della botta.", "I magli mossi dall'acqua battevano il ferro già nel Medioevo."], "Il chiodo storto", "Lui non ha colpa. Era l'angolo.", "......|..aaaa|..AAAA|....aA|....aA|....aA|....aa|...aA.|..aA..|..a...|......"],
    ["Il Gatto sta in due posti insieme. Se Mimì lo tocca, deve sceglierne uno.", ["Schrödinger parlò del suo gatto in un articolo del 1935.", "In laboratorio si chiamano stati gatto: tanti fotoni insieme, in due stati alla volta."], "La scatola chiusa", "Non aprirla. O aprila. Dentro è la stessa cosa finché non guardi.", "......|......|nnnnnn|nOOOOO|nOOOOO|nOOnOO|nOOOnO|nOOOOO|nOOOOO|nnnnnn|......"],
    ["Il fascio della Pulsar gira veloce. Vicino al pozzo di Mumù rallenta, e Mimì può entrare nel nucleo.", ["Jocelyn Bell scoprì la prima pulsar nel 1967. Per scherzo il segnale fu chiamato LGM, omini verdi.", "La pulsar più veloce che conosciamo fa 716 giri al secondo."], "Il rotolo di carta", "Il primo segnale era un segno di pochi millimetri su metri e metri di carta.", "......|.wwwww|w.wwww|wwwwww|wwwwww|wrwwrw|wrwrrw|wwrwww|wwwwww|.wwwww|......"],
    ["Il Demone è tornato, con uno scudo che teme la luce. Mumù la piega, Mimì colpisce.", ["Maxwell immaginò il suo demone nel 1867.", "Nel 2010 a Tokyo ne hanno costruito uno vero, con una pallina minuscola: l'informazione diventa energia."], "La porticina", "Si apre solo per le molecole veloci. Cigola.", "......|..nnnn|..nOOO|..nOOO|..nOOO|..nOOO|..nOOy|..nOOO|..nOOO|..nnnn|......"]];
  const POS = [[0, 2, 7, 13], [0, 4, 8, 13], [0, 4, 8, 13], [0, 4, 9, 19]], ORD = POS.flatMap((q, w) => { let j = 0; return Array.from({ length: 20 }, (_, i) => q.includes(i) ? w * 4 + q.indexOf(i) : 16 + w * 16 + j++); }); for (let i = 80; i < 94; i++) ORD.push(i);
   for (const i of ORD) { if (i < 16) { L[i] = anteponi(L[i], ANTE[i]); L[i].id = i; if (i === 5) L[i].et = ["c", "z"]; } else { const l = NUOVI[i - 16]; l.id = i; l.sg = [TX[i - 16][0]]; l.ar = NEMICI[i - 16]; l.h = l.st.map(q => HS[q[0]]); L[i] = componi(l); } }
  // ------------------------------------------------------------------ i due mondi in ogni livello
  // DU: passerelle e gradini che esistono per una mucca sola, "x,y,quanti,casella" (scelti da tools_mondi/mondi.mjs: le soluzioni note restano identiche)
  const DU = { 0: "64,5,4,{ 31,6,3,} 42,6,3,{ 52,6,3,} 78,6,4,}", 1: "67,5,4,{ 27,6,6,} 47,6,4,} 57,6,3,}", 2: "56,5,4,{ 32,7,2,{ 80,9,2,} 33,12,1,] 33,13,1,] 33,14,1,]", 3: "101,5,4,{ 30,6,4,} 56,6,2,{", 4: "57,6,3,{ 68,6,4,}", 5: "69,4,9,{ 45,6,5,}", 6: "60,6,3,{", 7: "70,5,4,{", 9: "82,10,4,}", 11: "89,4,4,{ 15,6,6,} 45,6,6,} 98,6,6,}", 12: "100,5,4,{ 57,7,3,}", 13: "75,5,4,{ 59,6,3,} 104,6,4,}", 14: "44,6,4,}", 15: "75,5,6,} 137,6,6,}", 16: "52,5,4,{", 17: "26,5,4,{", 18: "16,3,4,{", 19: "18,4,4,{", 20: "25,5,4,{", 21: "66,4,4,{ 52,5,4,{", 22: "59,3,4,{", 25: "20,3,4,{ 60,4,4,{", 26: "25,5,4,{", 27: "13,3,4,{ 58,4,3,{ 94,5,4,{", 28: "95,5,4,{", 29: "96,3,4,{", 30: "10,5,4,{ 59,5,6,}", 31: "127,3,4,{ 86,4,3,{", 33: "13,5,4,{", 35: "67,4,4,{", 36: "21,3,4,{ 78,5,4,}", 37: "57,5,4,}", 38: "50,5,4,{", 43: "104,5,4,{", 46: "98,5,6,}", 47: "14,5,4,}", 50: "62,4,5,} 24,5,4,{", 52: "82,5,4,{", 54: "37,6,6,}", 57: "72,5,4,{ 21,6,6,} 48,6,6,}", 58: "67,5,4,{ 15,6,6,}", 59: "41,6,6,}", 61: "16,5,6,} 40,6,6,} 105,6,6,}", 62: "108,4,4,{ 11,5,4,{ 94,5,4,{", 63: "29,5,4,{ 47,6,6,} 135,6,6,}", 64: "55,5,4,{", 65: "61,4,3,{", 66: "64,3,4,{ 10,5,4,{", 67: "74,4,5,} 48,6,6,}", 68: "67,4,4,{", 69: "30,5,4,{ 102,5,4,{", 70: "80,6,6,}", 71: "96,3,4,{", 72: "102,5,4,{", 74: "74,3,4,{ 10,5,4,{ 51,6,6,}", 77: "111,4,3,{ 84,6,6,}", 78: "16,6,6,}", 79: "47,6,6,}" };
  for (const i in DU) { const m = L[i].map.map(r => [...r]); for (const q of DU[i].split(" ")) { const [x, y, n, t] = q.split(","); for (let j = 0; j < +n; j++) m[y][+x + j] = t; } L[i] = { ...L[i], map: m.map(r => r.join("")) }; }
  const PRIMA = L.slice();
  // Il confine: il passaggio con cui comincia ogni livello. La roccia ferma solo Mumù, la nuvola ferma solo Mimì, e quello che una fa nel suo mondo apre la strada nell'altro.
  // f riempie le caselle (y 8 è la riga dove si cammina, 9 il pavimento, 10 il vuoto). R e r roccia, N e n nuvola, P pedana di Mimì, Q pedana di Mumù
  const rc = ex => d(ex, { w: 1 }), nu = ex => d(ex, { w: 0 }), CONF = {
    muri: ({ g = 1 }) => ({ W: 11 + 2 * g, f: q => { q.f(2, 1, 1 + g, 8, "R"); q.s(4 + g, 8, "P"); q.f(6 + g, 1, 5 + 2 * g, 8, "N"); q.s(8 + 2 * g, 8, "Q"); }, k: { R: rc("p"), N: nu("q") }, s: "La roccia esiste solo nel mondo di Mumù, la nuvola solo in quello di Mimì. Cambia mucca e guarda che cosa sparisce." }),
    muri2: ({ g = 1 }) => ({ W: 11 + 2 * g, f: q => { q.f(2, 1, 1 + g, 8, "N"); q.s(4 + g, 8, "Q"); q.f(6 + g, 1, 5 + 2 * g, 8, "R"); q.s(8 + 2 * g, 8, "P"); }, k: { R: rc("p"), N: nu("q") }, s: "Per Mumù questa nuvola è aria. Per Mimì è un muro." }),
    tieni: ({ g = 1 }) => ({ W: 13 + g, f: q => { q.f(2, 1, 1 + g, 8, "N"); q.f(4 + g, 8, 5 + g, 8, "Q"); q.f(8 + g, 1, 8 + g, 8, "R"); q.s(11 + g, 8, "P"); }, k: { R: rc("p"), N: nu("q|p"), Q: p(3, "q") }, s: "La nuvola si apre solo mentre Mumù preme. Nel mondo di Mimì, poi, la roccia non c'è." }),
    dentro: ({ g = 5 }) => ({ W: 7 + 2 * g, f: q => { q.f(2, 1, 1 + g, 8, "R"); q.s(2 + (g >> 1), 8, "P"); q.f(4 + g, 1, 3 + 2 * g, 8, "N"); q.s(4 + g + (g >> 1), 8, "Q"); }, k: { R: rc("p"), N: nu("q") }, s: "Un atomo è quasi tutto vuoto: Mimì cammina dentro la roccia. Mumù cammina dentro la nuvola." }),
    piani: ({ v }) => ({ W: 23, f: q => { const a = v ? 11 : 0, b = v ? 0 : 9; q.f(2 + a, 7, 4 + a, 7, "{"); q.f(6 + a, 5, 8 + a, 5, "{"); q.s(7 + a, 4, "P"); q.f(2 + b, 6, 4 + b, 6, "}"); q.f(6 + b, 3, 8 + b, 3, "}"); q.s(7 + b, 2, "Q"); q.f(21, 1, 21, 5); q.f(21, 6, 21, 8, "Z"); }, k: { Z: d("p&q", { la: 1 }) }, s: "Ognuna ha i suoi gradini, e l'altra ci passa attraverso. La porta vuole tutte e due le pedane." }),
    vuoto: ({ v }) => ({ W: 25, giu: 1, f: q => { const [t, u, A, B, P, Q] = v ? ["}", "{", nu, rc, "Q", "P"] : ["{", "}", rc, nu, "P", "Q"]; q.f(2, 9, 9, 9, v ? "n" : "r"); q.f(2, 10, 9, 10, "~"); q.f(3, 7, 4, 7, t); q.f(7, 7, 8, 7, t); q.s(11, 8, P); q.f(13, 9, 20, 9, v ? "r" : "n"); q.f(13, 10, 20, 10, "~"); q.f(14, 7, 15, 7, u); q.f(18, 7, 19, 7, u); q.s(22, 8, Q); }, k: { r: rc("!p"), n: nu("!q") }, s: v ? "Le pietre reggono solo Mumù. Dall'altra parte lei fa apparire un ponte nel mondo di Mimì." : "Le nuvolette reggono solo Mimì. Dall'altra parte lei fa apparire un ponte nel mondo di Mumù." }) };
  // secondi in più nell'obiettivo del voto, e gli aiuti in pausa
  const TPC = { muri: 15, muri2: 15, tieni: 18, dentro: 18, vuoto: 25, piani: 35 };
  const HC = ["Cambia mucca e guarda: quello che per una è un muro, per l'altra non c'è.", "La roccia e le pietre contano solo per Mumù, le nuvole solo per Mimì. Manda avanti chi può passare.", "Mimì preme la pedana oltre la roccia, Mumù quella oltre la nuvola: ognuna apre la strada all'altra."];
  function confine(L, [tipo, z], c, fine) {
    const r = CONF[tipo](z || {}), map = L.map.slice(), Y0 = map.findIndex(q => q.includes(fine ? "X" : "M")), dy = Y0 - 8, W0 = map[0].length; while (map.length < Y0 + 3) map.push("#".repeat(W0));
    const H = map.length, a = fine ? 0 : 6, n = r.W + a, C = Array.from({ length: n }, () => Array.from({ length: H }, (_, y) => y < dy + 1 || y > Y0 ? "#" : ".")), K = { P: p(1, "p", GIU), Q: p(3, "q", GIU), ...r.k }, T = q => String.fromCharCode((fine ? 0xe200 : 0xe000) + q.charCodeAt(0)), k = {}, put = (x, y, q) => { if (K[q]) { const o = K[q]; k[T(q)] = { ...o, ...(o.ch ? { ch: T(o.ch) } : {}), ...(o.ex ? { ex: o.ex.replace(/[a-z]/g, T) } : {}) }; q = T(q); } C[x + a][y + dy] = q; };
    r.f({ f: (x0, y0, x1, y1, t = "#") => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, t); }, s: (x, y, t) => put(x, y, t) }); if (a) { C[0][Y0] = "M"; C[2][Y0] = "U"; C[4][Y0] = "\u00bf"; } else C[0][Y0] = "\u00a1";
    const X = x => x >= c ? x + n : x, S = (q, ab) => (q || []).map(e => ({ ...e, x: X(e.x), ...(ab && e.a !== undefined ? { a: X(e.a) } : {}), ...(ab && e.b !== undefined ? { b: X(e.b) } : {}) })), kk = {}; for (const q in L.k) { const o = L.k[q]; kk[q] = o.t === "c" && o.a ? { ...o, a: o.a + n } : o; }
    return { ...L, k: { ...kk, ...k }, piu: (L.piu || 0) + TPC[tipo], ...(fine ? { af: r.s, fx: c, fn: n } : { av: r.s, cf: c + n, cn: n }), map: map.map((q, y) => { const v = fine ? q : q.replace(/[MU]/g, "."); return v.slice(0, c) + C.map(w => w[y]).join("") + v.slice(c); }), lifts: S(L.lifts), pist: S(L.pist), eyes: S(L.eyes), cr: S(L.cr), ne: S(L.ne, 1), zone: (L.zone || []).map(e => e.x < c ? { ...e, w: e.w + (e.x + e.w > c ? n : 0) } : { ...e, x: e.x + n }), ar: (L.ar || []).map(e => ({ ...e, x0: X(e.x0), x1: X(e.x1) })), ...(L.sh ? { sh: L.sh + n } : {}), ...(L.dx ? { dx: X(L.dx) } : {}), ...(L.tg ? { tg: L.tg.map((x, i) => i ? X(x) : 0) } : {}) };
  }
  // quale confine tocca a ogni livello, nell'ordine in cui si giocano: prima da soli, poi più spessi, dal terzo universo a specchio
  const GIRO = [["muri"], ["tieni"], ["piani"], ["vuoto"], ["dentro"], ["muri2"], ["piani", { v: 1 }], ["tieni", { g: 3 }], ["vuoto", { v: 1 }], ["muri", { g: 3 }], ["dentro", { g: 7 }]];
  ORD.slice(0, 80).forEach((i, j) => { const m = L[i].map, y = m.findIndex(r => r.includes("M")); const g = q => GIRO[q % GIRO.length];
    if (i === 5 || !DU[i]) L[i] = confine(L[i], g(i === 5 ? j : j + 4), m.find(r => r.includes("X")).indexOf("X") - 1, 1); if (i !== 5) L[i] = confine(L[i], g(j), m[y].indexOf("M")); });   // il livello 5 comincia in mezzo: il confine sta in fondo. Dove le stanze non hanno pezzi di un mondo solo ce n'è uno anche prima dell'uscita
  // ------------------------------------------------------------------ i percorsi: tratti da piattaforme fra una prova e l'altra, con dislivelli, macchine e nemici
  // Ogni pezzo si passa anche da sole (lo prova tools_mondi/percorsi.mjs), comincia e finisce sul pavimento (riga 9) e si può mettere allo specchio.
  // q.f riempie, q.b scava una buca con i fumi in fondo, q.m mette i muuoni; E: dove stanno i nemici [x, y dei piedi, da, a, tipi]. Tipi: T a terra, V in volo, S salta, G il Grave che cade da y (sesto numero: dove atterra)
  const { min, floor, round } = Math, PEZ = {
    colline: v => ({ W: 34, f: q => { q.f(4, 7, 9, 8); q.f(8, 5, 13, 8); q.b(14, 16); q.f(17, 6, 22, 8); q.b(23, 25); q.f(26, 7, 30, 8); q.m([14, 3], [15, 2], [16, 3], [24, 5]); }, E: [["T", 11, 5, 8.6, 13.4], ["S", 20, 6, 17.6, 22.4], ["V", 24.5, 5, 22, 27], ["T", 28, 7, 26.6, 30.4]] }),
    grotta: v => ({ W: 36, f: q => { q.f(4, 9, 7, 15, "."); q.f(8, 1, 27, 8); q.f(8, 11, 27, 15, "."); q.f(28, 9, 31, 15, "."); q.f(6, 14, 7, 14, "="); q.f(4, 12, 5, 12, "="); q.f(6, 10, 7, 10, "="); q.f(12, 15, 14, 15); q.f(12, 14, 14, 14, "."); q.f(17, 16, 19, 16, "~"); q.f(18, 11, 18, 11); q.f(22, 15, 24, 15); q.f(28, 14, 29, 14, "="); q.f(30, 12, 31, 12, "="); q.f(28, 10, 29, 10, "="); q.m([18, 13], [13, 13], [23, 13], [28, 8]); }, E: [["T", 10, 16, 8, 11.6], ["T", 13.5, 15, 12.6, 14.6], ["G", 21, 12.5, 0, 0, 16], ["S", 26, 16, 25, 27.6]] }),
    torri: v => ({ W: 34, f: q => { q.b(4, 28); q.f(6, 8, 8, 14); q.f(11, 6, 12, 14); q.f(15, 7, 17, 14); q.f(20, 5, 21, 14); q.f(24, 7, 26, 14); q.m([10, 4], [13, 4], [18, 4], [23, 4]); }, E: [["V", 14, 5, 12, 16], ["S", 16.5, 7, 15.5, 17.5], ["V", 22.5, 4.2, 20, 26]] }),
    crollo: v => ({ W: 36, f: q => { q.b(4, 30); q.f(4, 9, 9, 9, ":"); q.f(10, 8, 11, 14); q.f(14, 8, 16, 8, ":"); q.f(19, 7, 21, 7, ":"); q.f(24, 8, 25, 14); q.f(26, 9, 30, 9, ":"); q.m([7, 6], [15, 5], [20, 4], [28, 6]); }, E: [["V", 17.5, 6, 14, 21], ["S", 25, 8, 24.4, 25.6]] }),
    navette: v => ({ W: 38, f: q => { q.b(4, 31); q.f(16, 7, 18, 14); q.m([9, 5], [12, 5], [22, 4], [26, 4]); }, nav: [{ x: 4.4, y: 9, w: 3, dx: 7.6, per: 5.6 }, { x: 20, y: 7, w: 3, dx: 8, dy: 1.6, per: 6.4, ph: .5 }], E: [["T", 17.5, 7, 16.5, 18.5], ["V", 25, 4.6, 21, 29]] }),
    giostra: v => ({ W: 38, f: q => { q.b(6, 29); q.f(17, 8, 18, 14); q.m([11, 3], [11, 6], [24, 3], [24, 6]); }, nav: [0, .25, .5, .75].map(ph => ({ x: 11.5, y: 8, r: 3.2, w: 2.4, per: 9, ph })).concat([0, .25, .5, .75].map(ph => ({ x: 24.2, y: 8, r: 3.2, w: 2.4, per: -9, ph }))), E: [["S", 18, 8, 17.4, 18.6]] }),
    rotori: v => ({ W: 38, f: q => { q.f(6, 7, 9, 8); q.f(14, 6, 18, 8); q.f(23, 7, 26, 8); q.f(27, 5, 30, 8); q.f(31, 7, 33, 8); q.b(11, 12); q.b(20, 21); q.m([11, 5], [16, 2], [20, 4], [28, 3]); }, rot: [{ x: 12, y: 6.4, r: 2.3, per: 3.6 }, { x: 21, y: 5.6, r: 2.6, per: -3.4, ph: .3 }], E: [["T", 16, 6, 14.6, 18.4], ["T", 25, 7, 23.6, 26.4]] }),
    ascesa: v => ({ W: 34, f: q => { q.f(12, 3, 14, 8); q.f(5, 7, 7, 7, "="); q.f(9, 5, 11, 5, "="); q.f(5, 3, 7, 3, "="); q.f(17, 5, 20, 5, "="); q.f(21, 7, 25, 8); q.m([6, 1], [13, 1], [18, 3], [23, 5]); }, spa: [{ x: 28.5, y: 6.4, d: -1, l: 12, v: 5.5, per: 2.8 }], E: [["T", 10.5, 5, 9.5, 11.5], ["T", 6, 3, 5.5, 7.5], ["S", 23, 7, 21.6, 25.4]], cann: [[29, 7]] }),
    batteria: v => ({ W: 38, f: q => { q.f(7, 7, 9, 8); q.f(14, 7, 16, 8); q.f(21, 7, 23, 8); q.b(17, 20); q.f(27, 7, 29, 8); q.m([11, 5], [18, 4], [19, 4], [25, 5]); }, spa: [{ x: 30.9, y: 8.4, d: -1, l: 1.8, v: 5, per: 1.9 }, { x: 30.6, y: 6.3, d: -1, l: 25, v: 5.5, per: 2.6 }], E: [["T", 12, 9, 10.6, 13.4], ["S", 25, 9, 24.4, 26.6]], cann: [[31, 7]] }),
    pendoli: v => ({ W: 38, f: q => { q.f(5, 7, 32, 8); q.b(12, 13, 7); q.b(20, 22, 7); q.b(28, 28, 7); q.m([12, 4], [21, 4], [28, 4]); }, rot: [{ x: 9.5, y: 0.6, r: 5.2, per: 3, sw: .95 }, { x: 17, y: 0.6, r: 5.2, per: 3.4, sw: .95, ph: .4 }, { x: 25.5, y: 0.6, r: 5.2, per: 2.8, sw: 1, ph: .2 }], E: [["T", 18, 7, 14.6, 19.4], ["G", 30.5, 2.5, 0, 0, 7]] }),
    nastri: v => ({ W: 36, f: q => { q.f(5, 9, 13, 9, "<"); q.b(14, 15); q.f(16, 9, 22, 9, ">"); q.b(23, 25); q.f(26, 9, 30, 9, "<"); q.f(8, 7, 9, 7, "="); q.m([9, 5], [14, 6], [24, 6]); }, pist: [{ x: 18, w: 2, y0: 3, y1: 9, per: 2.8, ph: .1 }], E: [["T", 11, 9, 5.6, 13.4], ["T", 28, 9, 26.6, 30.4]], tetto: [[18, 2, 3]] }),
    presse: v => ({ W: 36, f: q => { q.f(6, 5, 24, 5); q.f(6, 1, 24, 4); q.b(12, 13); q.b(19, 20); q.f(27, 7, 30, 8); q.m([12, 7], [19, 7], [28, 5]); }, pist: [{ x: 9, w: 2, y0: 6, y1: 9, per: 2.4 }, { x: 15, w: 2, y0: 6, y1: 9, per: 2.4, ph: .4 }, { x: 22, w: 2, y0: 6, y1: 9, per: 2.2, ph: .7 }], E: [["S", 29, 7, 27.6, 30.4]] }),
    frana: v => ({ W: 34, f: q => { q.b(8, 25); q.f(4, 7, 7, 8); q.f(9, 6, 11, 6, ":"); q.f(13, 4, 15, 4, ":"); q.f(17, 3, 18, 14); q.f(20, 5, 22, 5, ":"); q.f(24, 7, 25, 14); q.m([10, 4], [14, 2], [21, 3]); }, rot: [{ x: 28.5, y: 5.2, r: 2.2, per: 3.8 }], E: [["V", 14, 3, 11, 16], ["T", 6, 7, 4.6, 7.4]] }),
    abisso: v => ({ W: 38, f: q => { q.f(4, 9, 32, 16, "."); q.f(4, 17, 32, 17, "~"); q.f(4, 11, 7, 11, "="); q.f(10, 13, 13, 16); q.f(16, 14, 19, 14, ":"); q.f(22, 13, 25, 16); q.f(27, 11, 29, 11, "="); q.f(31, 10, 32, 16); q.m([9, 10], [15, 11], [20, 11], [28, 9]); }, spa: [{ x: 26.4, y: 12.4, d: -1, l: 15, v: 4.5, per: 3 }], E: [["T", 12, 13, 10.6, 13.4], ["V", 17.5, 11.5, 15, 21], ["T", 24, 13, 22.6, 25.4]], cann: [[26, 13]] })
  };
  // ------------------------------------------------------------------ le tane: tratti che si superano solo con un potere temporaneo, preso all'ingresso (P). Se lo si perde, torna dopo cinque secondi.
  // "|" cristallo, che solo il campo di Higgs frantuma. E: mostri; * davanti al tipo: il cancello (D) si apre quando sono tutti sconfitti. Le prova tools_mondi/tane.mjs
  const CRI = (q, x, w = 1, a = 1) => q.f(x, a, x + w - 1, 8, "|"), COV = {
    guardia: v => ({ W: 28, D: 25, s: "Il Barione regge tre colpi e carica chi vede. Prendi il raggio gamma e spara.", f: q => { q.f(5, 7, 6, 8); q.f(7, 6, 8, 8); q.f(14, 7, 17, 7, "="); }, P: [[7, 6, "g"]], E: [["*b", 19, 9, 11, 23.4], ...(v > .45 ? [["*b", 14, 9, 11, 23.4]] : [])] }),
    quarzo: v => ({ W: 32, D: 29, s: "Il Quarzo punge e la luce lo attraversa. Con il campo di Higgs pesi abbastanza da frantumarlo, cristalli compresi.", f: q => { CRI(q, 8); CRI(q, 19, 2); q.f(12, 7, 14, 7, "="); }, P: [[4, 9, "h"]], E: [["*q", 12, 9, 9.6, 18.2], ["*q", 25, 9, 21.6, 28.2], ...(v > .35 ? [["*q", 16, 9, 9.6, 18.2]] : []), ...(v > .7 ? [["*q", 23, 9, 21.6, 28.2]] : [])] }),
    corsa: v => ({ W: 42, D: 39, s: "Supernova: dieci secondi in cui niente ti ferma. Corri, senza fermarti a guardare.", f: q => { q.f(8, 1, 35, 4); q.f(18, 8, 20, 8); q.f(28, 8, 29, 8); }, P: [[4, 9, "n"]], E: [["q", 12, 9, 9.6, 17.2], ["q", 15, 9, 9.6, 17.2], ["b", 24, 9, 21.6, 27.2], ["q", 26, 9, 21.6, 27.2], ["*b", 34, 9, 30.8, 38.2], ...(v > .5 ? [["f", 22, 7, 19, 26], ["q", 32, 9, 30.8, 38.2]] : [])] }),
    plasma: v => ({ W: 32, D: 29, s: "Il Plasma scotta da ogni lato e spara. Due fotoni bastano, ma colpiscilo quando scende alla tua altezza.", f: q => { q.b(9, 10); q.f(11, 7, 14, 8); q.b(16, 17); q.f(18, 7, 21, 8); }, P: [[4, 9, "g"]], E: [["*f", 13, 6, 10, 17], ["*f", 24, 7.6, 20, 28], ...(v > .5 ? [["*f", 19, 5.8, 15, 23]] : [])] }),
    muraglia: v => ({ W: 38, D: 35, s: "Tre muri di cristallo e chi li sorveglia. Se perdi il campo di Higgs, torna a prenderlo.", f: q => { CRI(q, 8); CRI(q, 18, 2); CRI(q, 28, 2); q.f(12, 7, 14, 7, "="); }, P: [[4, 9, "h"], [22, 9, "h"]], E: [["*b", 13, 9, 9.8, 17], ["*q", 25, 9, 20.6, 27.2], ["*b", 32, 9, 30.8, 34], ...(v > .5 ? [["*q", 21.5, 9, 20.6, 27.2]] : [])] }),
    assedio: v => ({ W: 38, D: 35, s: "Il Plasma tiene la torre, il Barione la porta. I fotoni vanno dritti: scegli da dove sparare.", f: q => { q.f(9, 7, 11, 8); q.f(12, 5, 16, 8); q.f(17, 7, 20, 8); q.b(22, 23); }, P: [[5, 9, "g"]], E: [["*f", 15, 4.2, 11, 19], ["*b", 30, 9, 25.8, 33.6], ...(v > .4 ? [["q", 14, 5, 12.4, 16.4]] : []), ...(v > .7 ? [["*f", 28, 6.5, 24, 33]] : [])] }),
    pioggia: v => ({ W: 40, D: 37, s: "Cadono i Gravi e il pavimento punge. Con la supernova passi in mezzo a tutto, finché dura.", f: q => { q.f(14, 8, 15, 8); q.b(21, 22); q.f(28, 8, 29, 8); }, P: [[4, 9, "n"]], E: [["h", 10, 2.5, 0, 0, 9], ["q", 12, 9, 8.6, 13.4], ["h", 18, 2.5, 0, 0, 9], ["q", 18, 9, 16.6, 20.4], ["h", 26, 2.5, 0, 0, 9], ["q", 25, 9, 23.6, 27.4], ["*b", 33, 9, 30.8, 36.2], ...(v > .5 ? [["f", 20, 6, 15, 26]] : [])] }),
    miniera: v => ({ W: 36, D: 33, s: "La strada è chiusa, il pavimento è di cristallo. Con il campo di Higgs, salta.", f: q => { q.f(8, 9, 10, 9, "|"); q.f(8, 10, 10, 14, "."); q.f(11, 11, 27, 14, "."); q.f(13, 1, 14, 8); q.f(19, 11, 20, 14, "|"); q.f(26, 9, 28, 14, "."); q.f(27, 13, 28, 13, "="); q.f(26, 11, 27, 11, "="); q.f(27, 9, 28, 9, "="); }, P: [[4, 9, "h"], [12, 15, "h"]], E: [["*q", 16, 15, 13.6, 18.2], ["*b", 23, 15, 21.8, 26], ...(v > .5 ? [["*q", 14.5, 15, 13.6, 18.2]] : [])] })
  }, VT = { b: 1.9, q: 2.2, f: 1, h: 1 };
  function covo(nome, lv, ch) {
    const r = COV[nome](lv), C = {}, F = 1 + lv * .3, q = { f: (a, b, c, e, t = "#") => { for (let y = b; y <= e; y++) for (let x = a; x <= c; x++) C[x + "," + y] = t; }, b: (a, b, y = 9) => { q.f(a, y, b, 13, "."); q.f(a, 14, b, 14, "~"); } }; r.f(q);
    return { W: r.W, C, mo: [], nav: [], rot: [], spa: [], pist: [], ne: r.E.map(([t, x, y, a, b, g]) => { const z = t.slice(-1); return { t: z, x: x + .5, y, v: VT[z] * F, ...(g ? { g } : { a: a + .5, b: b + .5 }), ...(t[0] === "*" ? { ch } : {}) }; }), pt: r.P, pd: [{ x: r.D, y0: 1, y1: 8, ch, n: nome, lv }], sv: [{ x: 2.5, y: 9, s: r.s }], tana: 1 };
  }
  // chi sta in ogni posto, dal più tranquillo al più cattivo: cambia da universo a universo e sale con i livelli
  const POSTI = { T: ["ee", "ec", "em", "cr", "am", "ra"], V: ["pp", "pp", "ps", "ps", "sp", "ss"], S: ["ke", "kk", "kr", "kk", "ka", "kk"], G: ["hh", "hh", "hh", "hh", "hh", "hh"] }, VEL = { e: 1.8, c: 1.5, m: 1.7, r: 1.4, a: 1.7, p: 1.4, s: 1, k: 1.6, h: 1 };
  // lv: 0..1 quanto è difficile. sp: allo specchio
  function pezzo(nome, lv, seme, sp) {
    const r = PEZ[nome](lv), W = r.W, C = {}, mo = [], M = x => sp ? W - 1 - x : x, MM = (x, w = 0) => sp ? W - x - w : x, inv = { "<": ">", ">": "<" }, F = 1 + lv * .35;
    const q = { f: (a, b, c, e, t = "#") => { for (let y = b; y <= e; y++) for (let x = a; x <= c; x++) C[M(x) + "," + y] = sp && inv[t] || t; }, b: (a, b, y = 9) => { q.f(a, y, b, 13, "."); q.f(a, 14, b, 14, "~"); }, m: (...L) => { for (const [x, y] of L) mo.push([M(x), y]); } }; r.f(q); for (const [x, y] of r.cann || []) q.f(x, y, x, 8); for (const [x, w, h] of r.tetto || []) q.f(x, 1, x + w - 1, h - 1);
    const ne = []; r.E.forEach(([t, x, y, a, b, g], i) => { const L = POSTI[t][min(5, floor(lv * 5.99))], z = L[(seme + i) % 2]; const e = { t: z, x: MM(x), y, v: VEL[z] * F }; if (z === "h") e.g = g; else { e.a = MM(sp ? b : a); e.b = MM(sp ? a : b); } if (z === "s") { e.y = y - .3; e.f = i * 2; e.a -= .6; e.b += .6; } ne.push(e); if (z === "m") for (let k = 0; k < 2; k++) ne.push({ ...e, pa: ne.length - 1 - k, l: 1, v: e.v * (1.2 + k * .2) }); });
    return { W, C, mo, ne, nav: (r.nav || []).map(n => n.r ? { ...n, x: MM(n.x), per: (sp ? -n.per : n.per) / F } : { ...n, x: MM(n.x, n.w), dx: sp ? -n.dx : n.dx, per: n.per / F }), rot: (r.rot || []).map(n => ({ ...n, x: MM(n.x), per: (sp ? -n.per : n.per) / F })), spa: (r.spa || []).map(n => ({ ...n, x: MM(n.x), d: sp ? -n.d : n.d, per: n.per / F })), pist: (r.pist || []).map(p => ({ ...p, x: MM(p.x, p.w), per: p.per / F })) };
  }
  // infila un pezzo nella colonna c di un livello; Y0: riga dove si cammina. ini: ci si spostano le mucche alla partenza. fin: sta in fondo, prima del muro, e il varco va alla sua fine
  function percorso(L, [nome, sp], lv, seme, c, Y0, ini, fin) {
    const r = COV[nome] ? covo(nome, lv, "ωψφ"[(L.pd || []).length]) : pezzo(nome, lv, seme, sp), dy = Y0 - 8, a = ini ? 6 : 2, n = r.W + a, W0 = L.map[0].length, map = L.map.slice(); while (map.length < dy + 19) map.push("#".repeat(W0));
    const H = map.length, col = x => Array.from({ length: H }, (_, y) => { const v = r.C[x - a + "," + (y - dy)]; return x >= a && v || (y < dy + 1 || y > Y0 ? "#" : "."); }), C = Array.from({ length: n }, (_, x) => col(x)); if (ini) { C[1][Y0] = "M"; C[3][Y0] = "U"; } if (fin) C[n - 1][Y0] = "X"; const cx = c + a;
    const X = x => x >= c ? x + n : x, S = (q, ab) => (q || []).map(e => ({ ...e, x: X(e.x), ...(ab && e.a !== undefined ? { a: X(e.a) } : {}), ...(ab && e.b !== undefined ? { b: X(e.b) } : {}) })), G = (q, yy) => q.map(e => ({ ...e, x: e.x + cx, ...(e.a !== undefined ? { a: e.a + cx, b: e.b + cx } : {}), ...(e.g ? { g: e.g + dy } : {}), ...(yy ? { y0: e.y0 + dy, y1: e.y1 + dy } : { y: e.y + dy }) })), n0 = (L.ne || []).length, kk = {}; for (const q in L.k) { const o = L.k[q]; kk[q] = o.t === "c" && o.a ? { ...o, a: X(o.a) } : o; }
    return { ...L, k: kk, pz: [...(L.pz || []), nome + (sp ? "/sp" : "")], piu: (L.piu || 0) + round(r.W * (r.tana ? .9 : .5)), pt: [...(L.pt || []).map(([x, y, k]) => [X(x), y, k]), ...(r.pt || []).map(([x, y, k]) => [x + cx, y + dy, k])], pd: [...(L.pd || []).map(p => ({ ...p, x: X(p.x) })), ...(r.pd || []).map(p => ({ ...p, x: p.x + cx, y0: p.y0 + dy, y1: p.y1 + dy }))], sv: [...S(L.sv), ...G(r.sv || [])], map: map.map((q, y) => { const v = ini ? q.replace(/[MU]/g, ".") : fin ? q.replace("X", ".") : q; return v.slice(0, c) + C.map(w => w[y]).join("") + v.slice(c); }), lifts: S(L.lifts), eyes: S(L.eyes), cr: S(L.cr), zone: (L.zone || []).map(e => e.x < c ? { ...e, w: e.w + (e.x + e.w > c ? n : 0) } : { ...e, x: e.x + n }), ar: (L.ar || []).map(e => ({ ...e, x0: X(e.x0), x1: X(e.x1) })), ...(L.bo ? { bo: { ...L.bo, x0: X(L.bo.x0), x1: X(L.bo.x1) } } : {}), ...(L.sh ? { sh: X(L.sh) } : {}), ...(L.dx ? { dx: X(L.dx) } : {}), ...(L.cf ? { cf: X(L.cf) } : {}), ...(L.fx ? { fx: X(L.fx) } : {}), ...(L.tg ? { tg: L.tg.map((x, i) => i ? X(x) : 0) } : {}),
      ne: [...S(L.ne, 1), ...G(r.ne).map(e => e.pa !== undefined ? { ...e, pa: e.pa + n0 } : e)], pist: [...S(L.pist), ...G(r.pist, 1)], nav: [...S(L.nav), ...G(r.nav)], rot: [...S(L.rot), ...G(r.rot)], spa: [...S(L.spa), ...G(r.spa)], mo: [...(L.mo || []).map(([x, y]) => [X(x), y]), ...r.mo.map(([x, y]) => [x + cx, y + dy])], per: [...(L.per || []).map(p => [X(p[0]), X(p[1]), p[2]]), [c + (ini ? 0 : 1), c + n - .5, Y0 + 1]] };
  }
  // le tane, una per livello dal terzo in poi: le prime tre presentano i tre poteri
  const TANE = Object.keys(COV), viste = new Set();
  // l'ordine in cui si incontrano: ogni universo comincia con i suoi, e nessun livello ripete il precedente
  const TURNI = [["colline", "torri", "rotori", "grotta", "navette", "pendoli", "ascesa", "crollo", "nastri", "giostra", "batteria", "presse", "frana", "abisso"], ["crollo", "navette", "grotta", "frana", "rotori", "abisso", "torri", "ascesa", "batteria", "giostra", "colline", "pendoli", "presse", "nastri"], ["giostra", "abisso", "torri", "rotori", "navette", "frana", "colline", "batteria", "crollo", "ascesa", "pendoli", "grotta", "nastri", "presse"], ["presse", "rotori", "batteria", "abisso", "pendoli", "crollo", "giostra", "nastri", "torri", "frana", "grotta", "navette", "ascesa", "colline"]];
  const SENZA = L.slice(); let conto = 0;
  function percorri(i, j) { const u = min(3, floor(j / 20)), g = j % 20, lv = min(1, .1 + g / 19 * .5 + u * .16), T = TURNI[u], A = [T[g % 14], (g + (g > 13)) % 2], B = [T[(g + 5 + floor(g / 14)) % 14], (g + 1) % 2]; D = [T[(g + 9 + floor(g / 14) * 2) % 14], g % 2]; let l = L[i]; const riga = c => l.map.findIndex(r => r.includes(c));
    // la fine: se davanti al muro c'è posto si allunga il livello e il varco va in fondo, altrimenti il percorso entra subito prima del varco
    const coda = (P, v, k) => { const y = riga("X"), r = l.map[y], W = r.length, f = r[W - 2] === "." && l.map[y + 1][W - 2] === "#"; return percorso(l, P, v, k, f ? W - 1 : r.indexOf("X") - 1, y, 0, f); };
    // dal quinto livello di ogni universo i percorsi sono tre: alla partenza, a metà e prima della fine
    if (g > 3) { if (l.tg && l.tg.length > 2) l = percorso(l, D, min(1, lv + .15), j + 2, l.tg[l.tg.length - 1], 8); else l = coda(D, min(1, lv + .15), j + 2); }
    if (l.tg && l.tg.length > 1) l = percorso(l, B, min(1, lv + .1), j + 1, l.tg[1], 8); else l = coda(B, min(1, lv + .1), j + 1);
    // la tana: subito dopo il primo percorso, o a metà livello
    if (j > 1) { const N = TANE[j < 10 ? j - 2 : (j * 3 + u) % 8], y = riga("M"), v = min(1, lv + .1); l = j % 2 && l.tg && l.tg.length > 1 ? percorso(l, [N, 0], v, j, l.tg[1], 8) : percorso(l, [N, 0], v, j, l.map[y].indexOf("M"), y, 1); }
    const y = riga("M"); if (j > 1) { const N = l.pd[0].n; if (viste.has(N)) l = { ...l, sv: [] }; viste.add(N); }   // il cartello di una tana c'è solo la prima volta che la si incontra
    L[i] = percorso(l, A, lv, j, l.map[y].indexOf("M"), y, 1); }
  ORD.slice(0, 90).forEach((i, j) => percorri(i, j));
  // per ogni universo, i livelli nell'ordine in cui si giocano. Il boss dei primi quattro sta in fondo ed è facoltativo
  const UN = [0, 1, 2, 3].map(w => [...ORD.slice(w * 20, w * 20 + 20), 90 + w]); UN.push(ORD.slice(80, 90));
  // l'ordine in cui si giocano: venti per universo. I numeri sono gli id, che non cambiano mai perché i salvataggi li usano
  R.MX_MONDI_L = { M, L, PRIMA, SENZA, PEZ, COV, TANE, covo, pezzo, percorso, TURNI, B, UNO, ORD, UN, TX, HN, HC, ST, componi };
})();
