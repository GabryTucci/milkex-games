/* MILKeX Games: monete, casse e collezione, uguali per tutti i giochi.
   Ogni gioco ha il suo portafoglio di muuoni (μ), le sue casse e i suoi premi: aspetto, sfondi, effetti e abilità.
   Si pagano solo con le monete vinte giocando. Per un gioco nuovo basta una voce in GAMES e qualche chiamata:
   MX_CHEST.earn(gioco, n) · MX_CHEST.button(gioco) · MX_CHEST.row(gioco, n) · MX_CHEST.eq(gioco, spazio) */
(() => {
  if (window.MX_CHEST) return;
  const KEY = "milkex.chest", DEV = "milkex.chest.dev";
  const RAR = [
    { n: "Comune", o: "1s", c: "#7f8aa3", back: 20 }, { n: "Rara", o: "2p", c: "#2f86d0", back: 45 },
    { n: "Epica", o: "3d", c: "#8d55e8", back: 100 }, { n: "Leggendaria", o: "4f", c: "#e08a1c", back: 250 }];
  // odds: probabilità di ogni rarità per ogni carta della cassa
  const BOXES = [
    { id: "schr", n: "Scatola di Schrödinger", p: 80, k: 1, odds: [.70, .24, .05, .01], q: "Finché non la apri, il premio è in sovrapposizione." },
    { id: "fara", n: "Cassa di Faraday", p: 180, k: 2, odds: [.40, .42, .15, .03], q: "Il campo elettrico resta fuori. La fortuna, si spera, dentro." },
    { id: "plan", n: "Scrigno di Planck", p: 400, k: 2, odds: [0, .50, .38, .12], q: "«Un atto di disperazione»: così Max Planck descrisse la sua ipotesi dei quanti, in una lettera del 1931." },
    { id: "oriz", n: "Cassa dell'orizzonte", p: 800, k: 3, odds: [0, .10, .60, .30], q: "Di solito da un buco nero non esce niente. Stavolta sì, e non è radiazione di Hawking." }];
  const LAMPI = ["Collasso della funzione d'onda in corso", "Sommo su tutte le storie possibili", "Chiedo un parere al demone di Maxwell", "Approssimo la cassa con una sfera nel vuoto", "Trascuro l'attrito e la resistenza dell'aria", "Il gatto sta bene, tranquilli", "La risposta è 42, il premio non ancora", "Dimostrazione lasciata al lettore"];

  // ------------------------------------------------------------------ mantelli e cappelli della mucca
  // pal: m latte, ms ombra, hl luce, a macchie arancioni, b macchie viola · kxHat: disegno nelle coordinate della testa (base in 2 −8, occhio in 4,2 −2,6)
  const I = "#2a2236", path = (c, d, f, s = I, w = .7) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.stroke(p); } };
  const HAT = {
    laurea(c) { path(c, "M-3 -7.500C-3 -11 8 -11 8 -7Z", "#2b2340"); path(c, "M-8 -11.500L3 -15.500L14 -11L2.500 -7.500Z", "#3a2f58"); path(c, "M2.800 -11.500L-6 -10.500V-5", null, "#e8b53a", 1); path(c, "M-7 -5h2v2.600h-2z", "#e8b53a", null); },
    mago(c, t) { path(c, "M-4 -7.500C0 -14 -1 -20 6 -25C5 -18 8 -13 9 -7Z", "#4a34a0"); path(c, "M-8 -7C-4 -10.500 9 -10.500 13 -6.500C8 -4.800 -3 -5 -8 -7Z", "#5b43bd"); c.fillStyle = "#ffd36b"; for (const [x, y, r] of [[2, -12, 1.2], [4.500, -17, .9], [6, -10, .8]]) { c.globalAlpha = .6 + .4 * Math.sin(t * .004 + x); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); } c.globalAlpha = 1; },
    corona(c) { path(c, "M-4 -7L-5.500 -14L-1 -10.500L2.500 -16L6 -10.500L10.500 -13.500L9 -6.500C5 -8.500 0 -8.500 -4 -7Z", "#f3bd3e", "#7a4e0c"); for (const [x, y, k] of [[-1.500, -9.300, "#d0457a"], [2.600, -10, "#2f86d0"], [6.600, -9, "#3fae6a"]]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, 1, 0, 6.283); c.fill(); } },
    gauss(c) { path(c, "M-7 -7C-1 -7.500 0 -22 3 -22S7 -7.500 13 -6.500C8 -4.800 -2 -5 -7 -7Z", "#ef7d3a"); path(c, "M-1.500 -10.500C1 -9.500 5 -9.500 7.800 -10.300M.6 -15.500C2 -14.800 4 -14.800 5.500 -15.300", null, "#fff3e0", 1.1); c.fillStyle = "#fff3e0"; c.beginPath(); c.arc(3, -22.500, 1.700, 0, 6.283); c.fill(); },
    gatto(c) { path(c, "M-4.500 -6L-5 -15L1 -9.500Z", "#6d6480"); path(c, "M4 -9.500L10 -14.500L9.500 -5.500Z", "#6d6480"); path(c, "M-3.300 -8L-3.700 -12.300L-.8 -9.500Z", "#f0b3bd", null); path(c, "M5.600 -9L8.800 -12L8.400 -7Z", "#f0b3bd", null); path(c, "M11 2.200l6 -1.600M11 3.600l6 .4M11 5l5.600 2", null, I, .5); },
    aureola(c, t) { c.save(); c.translate(2, -16 + Math.sin(t * .003)); c.strokeStyle = "rgba(255,211,107,.45)"; c.lineWidth = 3.600; c.beginPath(); c.ellipse(0, 0, 8, 2.600, -.12, 0, 6.283); c.stroke(); c.strokeStyle = "#ffd36b"; c.lineWidth = 1.600; c.stroke(); c.restore(); },
    elica(c, t) { path(c, "M-4 -7C-3 -13 8 -13 9 -6.500C5 -8.500 0 -8.500 -4 -7Z", "#d0457a"); path(c, "M2.500 -11.800C2 -10 2 -9 2.300 -8.100", null, "#ffd36b", 2); path(c, "M2.500 -11.500V-15", null, I, 1); const k = Math.cos(t * .02) * 8; c.fillStyle = "#2f86d0"; c.strokeStyle = I; c.lineWidth = .6; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(2.500 + s * k / 2, -15, Math.abs(k / 2) + .3, 1.500, 0, 0, 6.283); c.fill(); c.stroke(); } },
    mela(c) { path(c, "M2.500 -15C-1.500 -17 -4 -13.500 -2 -10C-.5 -7.500 1.500 -8 2.500 -8.500C3.500 -8 5.500 -7.500 7 -10C9 -13.500 6.500 -17 2.500 -15Z", "#d8433f"); path(c, "M2.500 -15C2.500 -17 3.200 -18 4.200 -18.800", null, "#5a3a22", 1.200); path(c, "M3.200 -16.600C5 -19.500 8 -18.500 8.500 -17.500C7 -15.800 5 -15.600 3.200 -16.600Z", "#5fae4a"); },
    cilindro(c) { path(c, "M-3 -8L-3.500 -19C0 -20.500 6 -20.500 8.500 -19L8 -7.500Z", "#2b2340"); path(c, "M-3.200 -10.500C0 -9.300 5 -9.300 8.100 -10.200V-7.600C4 -6.800 0 -7 -3 -8Z", "#c0392f", null); path(c, "M-7.500 -7.500C-3 -9.800 8 -9.800 12.500 -7C8 -5 -3 -5.200 -7.500 -7.500Z", "#3a2f58"); },
    occhiali(c) { path(c, "M1.200 -2.600a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM1.200 -2.800L-4 -3.600M7.200 -3L10 -3.300", "rgba(190,220,255,.35)", "#1d1726", 1.100); path(c, "M2.600 -3.900l1.400 -1", null, "#fff", .7); },
    saturno(c, t) { c.save(); c.translate(2, -4); c.rotate(-.3); c.strokeStyle = "rgba(240,190,110,.9)"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 16, 4.500, 0, -.25, 3.390); c.stroke(); c.strokeStyle = "rgba(196,168,255,.9)"; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 19, 5.500, 0, -.25, 3.390); c.stroke(); const a = t * .0012 % 3.1; c.fillStyle = "#fff3c4"; c.beginPath(); c.arc(16 * Math.cos(a), 4.500 * Math.sin(a), 1.300, 0, 6.283); c.fill(); c.restore(); },
    cuffie(c) { path(c, "M-3.500 -3C-5 -13 9 -14 8.500 -4", null, "#3a2f58", 2); path(c, "M-5 -4.500h3.600v6h-3.600z", "#ef7d3a"); } };
  const MILK = { m: "#fbf7ef", ms: "#e7dccb", hl: "#fffdf8", a: "#f0884a", b: "#7b4fd6" };
  const cow = (m, ms, hl, a, b, hat) => ({ pal: { m, ms, hl, a, b }, kxHat: HAT[hat] }), only = hat => ({ pal: MILK, kxHat: HAT[hat] });

  // ------------------------------------------------------------------ premi
  // [id, spazio, rarità, nome, citazione o battuta, valore, effetto (solo abilità)]
  const S = (k, ...c) => ({ k, c });
  const GAMES = {
    night: { n: "Nightmare before the exam", s: { nave: "Navicelle", cielo: "Cieli", colpi: "Colpi", abil: "Abilità" }, i: [
      ["latta", "nave", 0, "Latta da laboratorio", "Costruita con tutti i fondi di ricerca disponibili. Si vede.", { h: ["#8d93a3", "#4a4f5e"], s: "#d5dae6", g: "213,218,230", a: "#5b6274", b: "#a9683c", f: "180,190,210" }],
      ["rossa", "nave", 0, "Penna rossa", "«Da rivedere.» Due parole, tre mesi di lavoro.", { h: ["#8c2436", "#3d0d18"], s: "#ff8d97", g: "255,111,122", a: "#c8243c", b: "#ffb09a", f: "255,90,90" }],
      ["rover", "nave", 1, "Curiosity", "Nel 2013 il rover Curiosity si cantò «Tanti auguri» da solo, su Marte. Tu almeno hai un esame.", { h: ["#c9824e", "#6b3417"], s: "#ffd9ae", g: "255,170,100", a: "#8a3d1c", b: "#e6a868", f: "255,150,80" }],
      ["boltz", "nave", 2, "Entropia", "«S = k log W»: è incisa sulla tomba di Ludwig Boltzmann, a Vienna.", { h: ["#13756c", "#06312f"], s: "#7ff0dc", g: "110,240,215", a: "#0f8f80", b: "#c8f7e6", f: "90,240,200" }],
      ["luna", "nave", 3, "Quella non è una luna", "«That's no moon.» Infatti è lo scritto di Analisi 2.", { h: ["#d9b24a", "#4d3407"], s: "#fff0b0", g: "255,215,107", a: "#2b2340", b: "#2b2340", f: "255,225,120" }],
      ["lavagna", "cielo", 0, "Lavagna", "«Quello che non so creare, non lo capisco.» Richard Feynman, sulla sua lavagna, 1988.", S("chalk", "#16352c", "#0a1d18", "#dff3e6")],
      ["nebulosa", "cielo", 1, "Nebulosa", "«Siamo fatti di materia stellare.» Carl Sagan, Cosmos.", S("neb", "#1c0f3a", "#07040f", "#d0457a", "#4b6bff")],
      ["fondo", "cielo", 2, "Radiazione di fondo", "Penzias e Wilson la scambiarono per un difetto dell'antenna, e diedero la colpa ai piccioni.", S("cmb", "#14204a", "#0a0d24", "#ff8a3c", "#4aa3ff")],
      ["buco", "cielo", 3, "Orizzonte degli eventi", "«I buchi neri non hanno capelli.» John Wheeler. Mumù invece sì, e tiene il casco.", S("hole", "#120a1c", "#040208", "#ff9a3c", "#ffe2a6")],
      ["gesso", "colpi", 0, "Gessi colorati", "Il rumore del gesso sulla lavagna fa più danni di una gaussiana.", { c: "#8fd3ff" }],
      ["gamma", "colpi", 1, "Fotoni", "«Ogni fotone interferisce solo con sé stesso.» Paul Dirac.", { c: "#ffe27a", g: "γ" }],
      ["muone", "colpi", 2, "Muoni", "«Chi l'ha ordinato?» Isidor Rabi, quando scoprirono il muone.", { c: "#d8b4ff", g: "μ" }],
      ["spettro", "colpi", 3, "Spettro visibile", "Newton contò sette colori anche perché sette sono le note.", { c: "arco", g: "λ" }],
      ["ripasso", "abil", 0, "Ripasso dell'ultimo minuto", "Funziona. Statisticamente no, ma funziona.", 0, "Inizi con 5 secondi di scudo."],
      ["plastica", "abil", 1, "Formulario plastificato", "Resiste al caffè, alle lacrime e al secondo appello.", 0, "Gli aiuti durano il 40% in più."],
      ["fortuna", "abil", 2, "Murphy al contrario", "Se qualcosa può andare bene, ogni tanto lo fa.", 0, "Gli aiuti cadono il doppio delle volte."],
      ["doppio", "abil", 3, "Caffè doppio", "Un matematico è una macchina che trasforma caffè in teoremi: la battuta è di Alfréd Rényi.", 0, "Inizi con 4 vite invece di 3."]] },
    flappy: { n: "Quantum Mimì", s: { mucca: "Mimì", cielo: "Campi", scia: "Scie", abil: "Abilità" }, i: [
      ["cacao", "mucca", 0, "Latte e cacao", "No, il latte al cacao non viene dalle mucche marroni. Ma guardala.", cow("#b98a63", "#8a5f40", "#d6ab84", "#5b3520", "#fbf0dc")],
      ["millim", "mucca", 0, "Carta millimetrata", "Ogni quadretto è un'incertezza da propagare.", cow("#e8f3ff", "#bcd3ee", "#ffffff", "#ef7d3a", "#4d8fd6", "occhiali")],
      ["gatta", "mucca", 1, "Gatta di Schrödinger", "Schrödinger propose il gatto nel 1935 per far notare quanto fosse assurda l'idea. Adesso ha le orecchie.", cow("#d8d2e2", "#aaa2ba", "#f0ecf6", "#6d6480", "#8c82a3", "gatto")],
      ["maga", "mucca", 2, "Maga di Clarke", "«Ogni tecnologia sufficientemente avanzata è indistinguibile dalla magia.» Arthur C. Clarke.", cow("#f0e9ff", "#c9b9ef", "#ffffff", "#ffb648", "#4a34a0", "mago")],
      ["anti", "mucca", 3, "Antimimì", "Dirac trovò l'antimateria in una radice quadrata: E² = p²c² + m²c⁴ ha anche la soluzione con il meno.", cow("#2b2145", "#160f28", "#4a3a78", "#5ad0ff", "#ffe27a", "aureola")],
      ["fenditure", "cielo", 1, "Due fenditure", "Per Feynman questo esperimento contiene «l'unico mistero» della meccanica quantistica.", S("wave", "#0d1c3a", "#060a18", "#6fb7ff", "#c4a8ff")],
      ["gesso", "cielo", 0, "Aula vuota", "La dimostrazione è elegante, ma il margine è troppo stretto per contenerla. Firmato: Fermat.", S("chalk", "#26313d", "#10161d", "#e6eef6")],
      ["bolle", "cielo", 2, "Camera a bolle", "Donald Glaser vinse il Nobel per questa. La storia che l'idea venne da un bicchiere di birra la smentì lui stesso.", S("bubble", "#10303a", "#05141b", "#bff3ff", "#ffb27a")],
      ["sintesi", "cielo", 3, "Tramonto nello spazio di Hilbert", "«Dobbiamo sapere, sapremo.» David Hilbert, 1930. Le palme sono infinite, ma numerabili.", S("sun", "#2a0f4a", "#0b0420", "#ff5f8f", "#ffc65a")],
      ["verde", "scia", 0, "Fosfori verdi", "Come un oscilloscopio lasciato acceso per tutto il fine settimana.", { c: ["#5fe39a"] }],
      ["latte", "scia", 1, "Via Lattea", "Galassia viene dal greco γάλα, latte. Era tutto scritto.", { c: ["#ffffff", "#ffe9c8"] }],
      ["ceren", "scia", 2, "Čerenkov", "Nell'acqua un elettrone può superare la luce. Il bagliore blu è la multa.", { c: ["#3fa9ff", "#8be0ff"] }],
      ["arco", "scia", 3, "Arcobaleno di Newton", "«Se ho visto più lontano, è perché stavo sulle spalle di giganti.» Isaac Newton, 1675.", { c: ["#ff5f6d", "#ffb347", "#ffe66b", "#5fe39a", "#5ab4ff", "#a57bff"] }],
      ["zero", "abil", 0, "Energia di punto zero", "Il vuoto non è mai del tutto fermo: E₀ = ½ħω.", 0, "Cominci con 4 secondi di effetto tunnel."],
      ["sottile", "abil", 1, "Approssimazione puntiforme", "Consideriamo una mucca sferica, di raggio trascurabile.", 0, "Negli urti Mimì conta come se fosse più piccola del 14%."],
      ["larghi", "abil", 2, "Buca più larga", "In una buca infinita Eₙ va come 1/L²: più spazio, meno ansia.", 0, "I varchi fra le barriere sono più alti del 10%."],
      ["mondi", "abil", 3, "Molti mondi", "Hugh Everett, 1957: ogni esito succede, in qualche ramo. In questo l'alieno ti ha mancato.", 0, "Il primo alieno che tocchi in ogni partita ti attraversa senza danni."]] },
    sid: { n: "Sidereus Muuuuncius", s: { mucca: "Mucca", cielo: "Cieli", tocco: "Scintille", abil: "Abilità" }, i: [
      ["marmo", "mucca", 0, "Marmo di Siracusa", "«Datemi un punto d'appoggio e solleverò il mondo.» Archimede, secondo Pappo.", cow("#eef0f2", "#c3c9d1", "#ffffff", "#8f9aa8", "#5f6b7b")],
      ["bronzo", "mucca", 0, "Bronzo di Anticitera", "Trentasette ingranaggi, si pensa. E nessuno ha mai trovato il manuale.", cow("#c79a55", "#8a6228", "#e8c583", "#2f8f80", "#6b4518")],
      ["mela", "mucca", 1, "Mela di Woolsthorpe", "Newton raccontò davvero di averla vista cadere. Che gli sia caduta in testa l'hanno aggiunto dopo.", only("mela")],
      ["mercante", "mucca", 1, "Gentiluomo della Royal Society", "«Nullius in verba»: non fidarti della parola di nessuno. Motto della Royal Society.", only("cilindro")],
      ["dottora", "mucca", 2, "Laurea ad honorem", "Elena Cornaro Piscopia, Padova, 1678: la prima donna laureata al mondo. Si laureò in filosofia.", only("laurea")],
      ["stellare", "mucca", 3, "Regina delle galassie", "Vera Rubin vide che le stelle esterne delle galassie correvano troppo. Mancava della materia, e manca ancora.", cow("#2c2460", "#17123a", "#5a4cb0", "#ff8ac0", "#7fe0ff", "corona")],
      ["aurora", "cielo", 0, "Aurora boreale", "Il nome «aurora boreale» di solito si attribuisce a Galileo, che però ne sbagliò la spiegazione.", S("aurora", "#07182e", "#0b2438", "#4fe3a1", "#8f7bff")],
      ["pianeti", "cielo", 1, "Pianeti medicei", "«Eppur si muove.» Attribuita a Galileo Galilei, che forse non la disse mai.", S("orb", "#1a1236", "#0c0820", "#e0a65a", "#c4a8ff")],
      ["van", "cielo", 2, "Notte stellata", "I vortici di Van Gogh hanno una statistica che ricorda la turbolenza di Kolmogorov. Lui non lo sapeva.", S("swirl", "#12255a", "#0a1433", "#ffd76a", "#7fb4ff")],
      ["origine", "cielo", 3, "Primi tre minuti", "«Se vuoi fare una torta di mele da zero, devi prima inventare l'universo.» Carl Sagan.", S("neb", "#3a0f22", "#12040c", "#ffb14a", "#ff5f7f")],
      ["rame", "tocco", 0, "Sali di rame", "Alla fiamma il rame è verde. Alla prova orale anche tu.", { c: ["#3fd19a", "#8ff0c4", "#1f9d8f"] }],
      ["oro", "tocco", 1, "Pietra filosofale", "Newton scrisse di alchimia circa un milione di parole. Oro ottenuto: zero.", { c: ["#ffd36b", "#fff0b8", "#e8a52c"] }],
      ["simboli", "tocco", 2, "Pioggia di formule", "«La matematica è l'arte di dare lo stesso nome a cose diverse.» Henri Poincaré.", { c: ["#b18cff", "#ff9a4c", "#7fd8ff"], g: "∫∂Σπ∇ħψ∞" }],
      ["super", "tocco", 3, "Supernova", "Nel 1572 Tycho Brahe vide una stella nuova, e il cielo smise di essere immutabile.", { c: ["#ffffff", "#ff7a5c", "#7fb4ff", "#ffd36b"], g: "✦✧" }],
      ["mente", "abil", 0, "Mente allenata", "Il caso favorisce solo le menti preparate, diceva Louis Pasteur.", 0, "Ogni clic vale il 50% in più."],
      ["insonne", "abil", 1, "Assistente insonne", "Un dottorando non dorme: aspetta che finisca la simulazione.", 0, "Mentre non giochi le intuizioni crescono il 25% in più."],
      ["bagno", "abil", 2, "Vasca di Archimede", "«Eureka!» E di corsa per le strade di Siracusa, senza passare dallo spogliatoio.", 0, "Il triplo della produzione dopo un Eureka dura 90 secondi invece di 60."],
      ["giganti", "abil", 3, "Spalle di giganti", "L'immagine è di Bernardo di Chartres, cinque secoli prima di Newton. Anche le citazioni hanno i loro giganti.", 0, "Tutta la produzione cresce del 10%."]] },
    fight: { n: "Muurtal Kombat", s: { manto: "Manti", arena: "Arene", colpi: "Aure", abil: "Abilità" }, i: [
      ["bruna", "manto", 0, "Bruna alpina", "In alta quota il tempo scorre più in fretta: d'alpeggio si invecchia prima, di qualche nanosecondo.", { fur: ["#c9a27c", "#91694a"], spots: ["#6b4229", "#f3e3cc"] }],
      ["notte", "manto", 0, "Notte prima degli esami", "Dormire? In questa sovrapposizione no.", { fur: ["#8f8aa8", "#5d5878"], spots: ["#2b2340", "#ef7d3a"] }],
      ["marte", "manto", 1, "Polvere di Marte", "La gravità lì è il 38% della nostra: i tuoi calci volanti sarebbero epici.", { fur: ["#e59a6b", "#a95a34"], spots: ["#7a2d18", "#ffd9ae"] }],
      ["vetro", "manto", 2, "Vetro all'uranio", "Sotto la luce ultravioletta brilla di verde. Si usava per i servizi da tavola.", { fur: ["#c8f57a", "#7fb52e"], spots: ["#2f7a3a", "#f3ffd0"] }],
      ["aurea", "manto", 3, "Sezione aurea", "φ = (1 + √5)/2 ≈ 1,618. Anche il gancio destro segue la spirale.", { fur: ["#ffd765", "#c98a17"], spots: ["#7a4e0c", "#fff4c4"] }],
      ["cern", "arena", 0, "Tunnel a 100 metri di profondità", "Nel 2009 l'LHC si fermò, e fra i sospettati finì un uccello con un pezzo di pane.", { ...S("grid", "#12233f", "#0a1222", "#5ab4ff", "#ef7d3a"), f: ["#3c4a66", "#2a354c", "#5ab4ff"] }],
      ["trinita", "arena", 1, "Deserto del New Mexico, 1945", "«Sono diventato Morte, il distruttore di mondi.» Oppenheimer, citando la Bhagavadgītā.", { ...S("sun", "#3a1430", "#1a0812", "#ff6a3c", "#ffd36b"), f: ["#8a5a3c", "#6e452d", "#ffb36b"] }],
      ["matrice", "arena", 2, "Dentro la matrice", "«Il cucchiaio non esiste.» L'autovalore invece sì, ed è reale perché la matrice è hermitiana.", { ...S("rain", "#04140c", "#020805", "#4dff9a", "#b8ffd6"), f: ["#0f3a24", "#0a2818", "#4dff9a"] }],
      ["disco", "arena", 3, "Disco di accrescimento", "Spettatori al sicuro oltre 3 raggi di Schwarzschild, l'orbita stabile più interna. Gli altri firmino la liberatoria.", { ...S("hole", "#1b0d26", "#07030c", "#ff9a3c", "#ffe2a6"), f: ["#3a2350", "#291739", "#ff9a3c"] }],
      ["acido", "colpi", 0, "Cartina di tornasole", "Rossa negli acidi, blu nelle basi, viola quando non hai studiato.", { c: "#ff7ab8" }],
      ["tesla", "colpi", 1, "Plasma freddo", "«Il presente è loro, il futuro è mio.» Attribuita a Nikola Tesla.", { c: "#6fe8ff" }],
      ["higgs", "colpi", 2, "Campo di Higgs", "Previsto nel 1964, trovato nel 2012: il pacco più in ritardo della fisica.", { c: "#ffe27a" }],
      ["tachi", "colpi", 3, "Tachioni", "Un tachione entra in un bar. Un tizio dice: «Qui non serviamo quelli che vanno più veloci della luce».", { c: "#ff5f8f" }],
      ["scaldo", "abil", 0, "Riscaldamento", "Attrito trasformato in calore: Q = μ N d. Con μ mucca.", 0, "Contro i bot cominci ogni round con un quarto di energia."],
      ["spinta", "abil", 1, "Impulso specifico", "F = Δp/Δt: più breve il contatto, più forte il pugno.", 0, "Contro i bot i tuoi colpi fanno l'8% in più."],
      ["rigen", "abil", 2, "Struttura dissipativa", "Ilya Prigogine: lontano dall'equilibrio l'ordine può nascere da solo.", 0, "Contro i bot recuperi 5 punti vita al secondo."],
      ["fenice", "abil", 3, "Paradosso dei gemelli", "Quella finita a terra era tua sorella. Tu sei tornata adesso da Alfa Centauri, più giovane.", 0, "Contro i bot, una volta per incontro, invece del K.O. riparti con 250 punti vita."]] },
    chess: { n: "Muu-Chess", s: { pezzi: "Pezzi", scacch: "Scacchiere", cielo: "Sfondi", abil: "Abilità" }, i: [
      ["bosso", "pezzi", 0, "Bosso ed ebano", "«Gli errori sono tutti lì sulla scacchiera, in attesa di essere fatti.» Savielly Tartakower.", [{ f: "#f0d3a0", d: "#d3aa6c", s: "#3b2412", a: "#a3431a", b: "#7a4a22" }, { f: "#5c3a26", d: "#40261a", s: "#1c0f08", a: "#f2b36a", b: "#e2b98a" }]],
      ["ghiaccio", "pezzi", 1, "Ghiaccio e fuoco", "ΔS dell'universo > 0: alla fine vince la termodinamica.", [{ f: "#e6f7ff", d: "#b5dff2", s: "#12344a", a: "#1f86c0", b: "#4aa3d8" }, { f: "#a82a1e", d: "#7a1a14", s: "#2c0705", a: "#ffd06b", b: "#ffb08a" }]],
      ["mate", "pezzi", 2, "Materia e antimateria", "Alla cattura dovrebbero annichilarsi in due fotoni. Il regolamento FIDE tace.", [{ f: "#d9fff0", d: "#9fe8cc", s: "#0b3a2c", a: "#0d8a63", b: "#1fae84" }, { f: "#5a1c6e", d: "#3d0f4e", s: "#1b0424", a: "#ff8ad8", b: "#f0b8ff" }]],
      ["shannon", "pezzi", 3, "Numero di Shannon", "Claude Shannon stimò circa 10¹²⁰ partite possibili. Gli atomi dell'universo osservabile sono circa 10⁸⁰.", [{ f: "#ffe59a", d: "#e9b93c", s: "#4a2e04", a: "#b23a1c", b: "#8a4fd0" }, { f: "#22243c", d: "#14152a", s: "#05060f", a: "#ffd35c", b: "#ffd35c" }]],
      ["verdeb", "scacch", 0, "Banco da torneo", "Verde e panna: il modello standard degli scacchi.", ["#eeeed2", "#7c9a5a"]],
      ["grafene", "scacch", 1, "Grafene", "Geim e Novoselov lo isolarono con lo scotch. Nobel 2010: tenete da parte il nastro adesivo.", ["#cfd6df", "#66727f"]],
      ["rame", "scacch", 2, "Rame e verderame", "Cu, dal latino cuprum: il metallo di Cipro. E di chi aspetta l'ossidazione.", ["#f3cda6", "#3f8f82"]],
      ["fourier", "scacch", 3, "Spazio di Fourier", "Alta frequenza sulle case, bassa in classifica.", ["#f7d6ff", "#7d4fc9"]],
      ["biblio", "cielo", 0, "Dimostrazioni alla lavagna", "«Nessuno potrà cacciarci dal paradiso che Cantor ha creato per noi.» David Hilbert, 1926.", S("chalk", "#1f3a33", "#0e1f1b", "#dff3e6")],
      ["reticolo", "cielo", 1, "Reticolo cristallino", "Dorothy Hodgkin leggeva le molecole dalle ombre dei raggi X. Tu prova a leggere tre mosse avanti.", S("hex", "#1b2a4a", "#0c1428", "#8fc4ff", "#ef7d3a")],
      ["deepb", "cielo", 2, "Deep Blue, 1997", "Kasparov perse la sesta partita in diciannove mosse. La macchina non festeggiò.", S("rain", "#071a3a", "#030a1a", "#6fb7ff", "#cfe6ff")],
      ["orizz", "cielo", 3, "Singolarità in h8", "«Dio non gioca a dadi.» Albert Einstein. A scacchi con Emanuel Lasker, invece, ci parlava volentieri.", S("hole", "#1a1030", "#080414", "#b98cff", "#ffd9a8")],
      ["quanto", "abil", 0, "Fluttuazione del vuoto", "ΔE·Δt ≳ ħ/2: si può prendere in prestito, se si restituisce in fretta.", 0, "Contro i bot cominci con un quanto in più."],
      ["quinta", "abil", 1, "Quinta dimensione", "Kaluza ne aggiunse una nel 1921 per unire gravità ed elettromagnetismo. A te basta un pulsante.", 0, "Contro i bot hai una quinta abilità, scelta a caso."],
      ["fotoel", "abil", 2, "Effetto fotoelettrico", "Il Nobel di Einstein è per questo, non per la relatività.", 0, "Contro i bot cominci con due quanti in più."],
      ["unific", "abil", 3, "Teoria del tutto", "Einstein la cercò per trent'anni. Qui è un premio in una cassa.", 0, "Contro i bot cominci con due quanti in più e hai sei abilità."]] },
    muule: { n: "Muulecole", s: { oggetti: "Oggetti", mucca: "Mimì e Mumù", cielo: "Sfondi", abil: "Abilità" }, i: [
      ["vetrini", "oggetti", 0, "Vetrini", "Antoni van Leeuwenhoek vendeva stoffe. Poi guardò una goccia d'acqua.", { o: "#241b38", b: '<rect x="4" y="4" width="92" height="92" rx="16" fill="#eef6fb" stroke="#9db7c9" stroke-width="4"/>' }],
      ["tavola", "oggetti", 1, "Tavola periodica", "Mendeleev lasciò dei buchi per elementi mai visti. Gallio, scandio e germanio arrivarono puntuali.", { o: "#1d1726", b: '<path d="M5 5h90v90H5z" fill="#ffe7b8" stroke="#c98a2c" stroke-width="5"/><path d="M12 12h16M12 19h9" stroke="#c98a2c" stroke-width="3.500"/>' }],
      ["orbite", "oggetti", 2, "Orbite di Bohr", "Niels Bohr teneva un ferro di cavallo sulla porta. Diceva che funziona anche se non ci credi: l'aneddoto è famoso, la fonte meno.", { o: "#1b1440", b: '<circle cx="50" cy="50" r="46" fill="#d9ccff" stroke="#7a4fd0" stroke-width="4"/><circle cx="50" cy="50" r="38" fill="none" stroke="#7a4fd0" stroke-width="2" stroke-dasharray="5 6"/>' }],
      ["medaglie", "oggetti", 3, "Medaglie Muubel", "Al Bohr Institute sciolsero due medaglie Nobel in acqua regia per nasconderle ai nazisti. Dopo la guerra le rifusero.", { o: "#3b2204", b: '<circle cx="50" cy="50" r="47" fill="#ffd45e" stroke="#a86a0c" stroke-width="5"/><circle cx="50" cy="50" r="39" fill="#fff0b8" stroke="#d9a02c" stroke-width="3"/>' }],
      ["menta", "mucca", 0, "Clorofilla", "6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Lei preferisce brucare.", cow("#dff5d8", "#aed3a4", "#f6fff2", "#3f9a4a", "#1f6b4a")],
      ["party", "mucca", 1, "Festa gaussiana", "Il 68% degli invitati arriva entro una deviazione standard dall'orario.", only("gauss")],
      ["chimica", "mucca", 2, "Regina dei due Nobel", "Marie Curie ne vinse uno in fisica e uno in chimica. I suoi quaderni sono ancora radioattivi.", cow("#dcffe9", "#9fdcb8", "#f4fff8", "#2fbf7a", "#4a4f6a", "corona")],
      ["saturna", "mucca", 3, "Signora degli anelli", "Galileo disegnò Saturno con due orecchie. Huygens capì che era un anello: uno per domarli tutti.", cow("#ffe6b8", "#d9ae6a", "#fff6df", "#b8642c", "#7a5cc9", "saturno")],
      ["alveare", "cielo", 0, "Esagoni", "Che l'alveare sia la tassellatura più economica lo dimostrò Thomas Hales solo nel 1999. Le api lo sapevano.", S("hex", "#4a2f0c", "#241505", "#ffc65a", "#ffe9b8")],
      ["bolle", "cielo", 1, "Brodo primordiale", "Miller e Urey, 1953: metano, ammoniaca, scintille e una settimana di pazienza.", S("bubble", "#0f3b3a", "#061c1f", "#9ff0dc", "#ffcf7a")],
      ["spirale", "cielo", 2, "Reazione oscillante", "Belousov non riuscì a pubblicarla: gli risposero che era impossibile. Oscillava lo stesso.", S("swirl", "#3a1240", "#170618", "#ff9a5c", "#ff6fae")],
      ["cosmo", "cielo", 3, "Laboratorio cosmico", "«La dose fa il veleno», secondo Paracelso. Qui la dose è una galassia.", S("neb", "#0d2a4a", "#04101f", "#4fd9c4", "#b06bff")],
      ["mossa", "abil", 0, "Cifra significativa in più", "Non serve a niente, finché il professore non la conta.", 0, "Una mossa in più in ogni livello, esami esclusi."],
      ["taratura", "abil", 1, "Strumenti tarati", "Errare è umano, stimare l'errore è scientifico.", 0, "Il punteggio di ogni livello vale il 10% in più, esami esclusi."],
      ["due", "abil", 2, "Eccesso di reagente", "Il limitante è sempre l'altro. O la pazienza.", 0, "Due mosse in più in ogni livello, esami esclusi."],
      ["enzima", "abil", 3, "Enzima perfetto", "La catalasi trasforma milioni di molecole al secondo. E non chiede il rimborso spese.", 0, "Una mossa in più in ogni livello e il catalizzatore ne aggiunge 5 invece di 3, esami esclusi."]] },
    surv: { n: "Muurvivor", s: { mucca: "Mucche", notte: "Notti", colpi: "Raggio laser", abil: "Abilità" }, i: [
      ["camice", "mucca", 0, "Assegnista di ricerca", "Contratto annuale, rinnovabile. Come le ondate.", Object.assign(cow("#fbf7ef", "#e7dccb", "#fffdf8", "#f0884a", "#7b4fd6", "occhiali"), { coat: "#ffffff", coat2: "#c3cbe0" })],
      ["mimetica", "mucca", 0, "Mimetica gaussiana", "Si nasconde benissimo entro una deviazione standard.", Object.assign(cow("#dfe8cf", "#b3c19a", "#f4f8ea", "#6f8f4a", "#3f5a34"), { coat: "#6f8f4a", coat2: "#3f5a34" })],
      ["fantasmi", "mucca", 1, "Acchiappateoremi", "Mai incrociare i flussi. Soprattutto se la divergenza non è nulla.", Object.assign(cow("#fff3dc", "#dcc7a0", "#fffaf0", "#b8642c", "#5a4a66", "cuffie"), { coat: "#c9a86a", coat2: "#8a6a3a" })],
      ["laurea", "mucca", 1, "Centodieci", "La corona d'alloro no, che poi Mumù la mangia.", Object.assign(cow("#fbf7ef", "#e7dccb", "#fffdf8", "#c8142c", "#2b2340", "laurea"), { coat: "#2b2340", coat2: "#c8142c" })],
      ["strega", "mucca", 2, "Teoria e stregoneria", "«Ogni tecnologia abbastanza avanzata è indistinguibile dalla magia.» Arthur C. Clarke.", Object.assign(cow("#e6ddff", "#b9a6ee", "#f6f2ff", "#ff9a3c", "#4a34a0", "mago"), { coat: "#4a34a0", coat2: "#2c1a6e" })],
      ["quanta", "mucca", 3, "Mucca di Schrödinger", "Finché nessuno la guarda è viva, morta e in sala studio.", Object.assign(cow("#1d1536", "#0f0a20", "#3a2a66", "#8dff7a", "#5fe3ff", "gatto"), { coat: "#3a2a66", coat2: "#8dff7a" })],
      ["marte", "notte", 0, "Notte marziana", "Un giorno su Marte dura 24 ore e 39 minuti: 39 minuti in più per ripassare.", {}],
      ["lava", "notte", 1, "Lavagna verde", "Il gesso è solfato di calcio. I dubbi, quelli, restano.", {}],
      ["aurora", "notte", 2, "Aurora boreale", "Vento solare contro ossigeno, a cento chilometri di quota. L'ossigeno diventa verde.", {}],
      ["neon", "notte", 3, "Neon", "Numero atomico 10. Non reagisce con nessuno, ma arreda.", {}],
      ["sodio", "colpi", 0, "Riga del sodio", "589 nanometri: il giallo dei lampioni di una volta.", { c: "#ffc02e" }],
      ["cherenkov", "colpi", 1, "Luce Čerenkov", "Il botto sonico della luce: azzurro, nell'acqua dei reattori.", { c: "#4fb8ff" }],
      ["bosone", "colpi", 2, "Bosone dorato", "«Penso che ce l'abbiamo.» Rolf Heuer, CERN, 4 luglio 2012.", { c: "#ffe98a" }],
      ["prisma", "colpi", 3, "Prisma", "Newton comprò il suo a una fiera. Il resto è spettro.", { c: "arco" }],
      ["matricola", "abil", 0, "Borsa per matricole", "Si spende tutta alla macchinetta del caffè.", 0, "Inizi con 400 CFU in più."],
      ["merito", "abil", 1, "Premio di merito", "«Il genio è uno per cento ispirazione.» Il resto è burocrazia.", 0, "Ogni guadagno in CFU vale il 10% in più."],
      ["appunti", "abil", 2, "Appunti di chi c'è già passato", "Macchiati di caffè, quindi autentici.", 0, "Inizi con il Cannone di Millikan già in tasca."],
      ["lode", "abil", 3, "E lode", "Non serve a niente. Finché non serve.", 0, "Inizi con un Appello straordinario: la prima volta che cadi ti rialzi."]] },
    kart: { n: "Mumù Kart", s: { livrea: "Livree", mucca: "Caschi e tute", scia: "Scie", pista: "Piste", abil: "Abilità" }, i: [
      ["rosso", "livrea", 0, "Spostamento verso il rosso", "Se ti vedono di questo colore ti stai già allontanando.", { k: ["#d6323f", "#ffd0a0", "#8a1626"] }],
      ["gesso", "livrea", 0, "Verde lavagna", "Le equazioni sul cofano sono ancora da dimostrare.", { k: ["#2f6654", "#fffaf0", "#7fc4a0"] }],
      ["cobalto", "livrea", 1, "Blu cobalto", "Dal tedesco Kobold: i minatori davano la colpa ai folletti.", { k: ["#1f4fc0", "#cfe0ff", "#ffd35c"] }],
      ["benzene", "livrea", 1, "Anello di benzene", "Kekulé disse di averlo visto in sogno: un serpente che si mordeva la coda.", { k: ["#ff8a2f", "#2b2340", "#fff0d6"] }],
      ["grafene", "livrea", 2, "Grafene", "Isolato con il nastro adesivo. Il Nobel del 2010 costò un rotolo di scotch.", { k: ["#2b2b36", "#8dff7a", "#5a5a6e"] }],
      ["superc", "livrea", 2, "Superconduttore", "Sotto la temperatura critica la resistenza è zero. Anche in salita.", { k: ["#5fd8ff", "#ffffff", "#2f6fd6"] }],
      ["oro", "livrea", 3, "Foglia d'oro di Rutherford", "«Come se una granata rimbalzasse su un foglio di carta velina.» Ernest Rutherford.", { k: ["#ffc72e", "#fff3b8", "#c9781c"] }],
      ["antim", "livrea", 3, "Antimateria", "Un grammo costerebbe più di qualunque auto al mondo. Non toccarla.", { k: ["#1a0f2e", "#ff4fd0", "#5fe3ff"] }],
      ["collaud", "mucca", 0, "Casco da collaudo", "Il manichino ha chiesto il trasferimento.", { f: "#fbf7ef", s1: "#ffb347", s2: "#2b2340", coat: "#ffd35c", coat2: "#2b2340", hat: "elica" }],
      ["dottor", "mucca", 1, "Dottoressa in curva", "Tesi: «Sulla traiettoria ideale di un corpo rigido con le corna».", { f: "#fbf7ef", s1: "#c8142c", s2: "#2b2340", coat: "#2b2340", coat2: "#c8142c", hat: "laurea" }],
      ["merlino", "mucca", 2, "Alchimista", "Newton scrisse più di alchimia che di ottica. Nessuno è perfetto.", { f: "#e6ddff", s1: "#4a34a0", s2: "#ff9a3c", coat: "#4a34a0", coat2: "#ffd35c", hat: "mago" }],
      ["gattok", "mucca", 2, "Passeggero quantistico", "Il gatto guida oppure no. Si saprà al traguardo.", { f: "#cfc6e8", s1: "#3a2a66", s2: "#8dff7a", coat: "#3a2a66", coat2: "#8dff7a", hat: "gatto" }],
      ["regina", "mucca", 3, "Regina delle scienze", "«La matematica è la regina delle scienze.» Carl Friedrich Gauss. Le altre stanno in coda.", { f: "#fffaf0", s1: "#ff5f8f", s2: "#ffd35c", coat: "#a01f5a", coat2: "#ffd35c", hat: "corona" }],
      ["neonk", "scia", 0, "Neon", "Ramsay e Travers lo trovarono nel 1898 e non riuscivano a smettere di guardarlo.", { c: "#ff5a3c" }],
      ["cerenk", "scia", 1, "Più veloce della luce", "Nell'acqua si può: la luce lì va a 225.000 chilometri al secondo.", { c: "#4fb8ff" }],
      ["plasma", "scia", 2, "Plasma", "Il quarto stato della materia, e il primo per abbondanza nell'universo visibile.", { c: "#ff5fe0" }],
      ["iride", "scia", 3, "Dispersione", "n dipende da λ. Tutto il resto è arcobaleno.", { c: "arco" }],
      ["kelvin", "pista", 1, "Zero assoluto", "Il terzo principio dice che non ci si arriva mai. In kart sì, e si scivola.", 0, "Sblocca la pista, che poi scegli prima della gara: attrito quasi assente."],
      ["bang", "pista", 3, "Un istante dopo il Big Bang", "Non fu un'esplosione nello spazio: era lo spazio che si allargava. Dappertutto, insieme.", 0, "Sblocca la pista, che poi scegli prima della gara: acceleratori ovunque e nessun bordo."],
      ["kfluido", "abil", 0, "Superfluidità", "L'elio a 2 kelvin si arrampica da solo fuori dal bicchiere.", 0, "Fuori strada rallenti molto meno."],
      ["kinerzia", "abil", 0, "Momento d'inerzia", "Le pattinatrici chiudono le braccia. Tu chiudi le corna.", 0, "Quando ti colpiscono giri per il 40% di tempo in meno."],
      ["kquanti", "abil", 1, "Energia di punto zero", "Anche il vuoto ha ½ħω. Tu ne hai cinque.", 0, "Inizi ogni gara con 5 quanti."],
      ["kadiab", "abil", 2, "Pompaggio ottico", "Kastler ci vinse il Nobel nel 1966: spinse gli atomi in alto con la luce.", 0, "Le derapate si caricano il 30% più in fretta."],
      ["kgluone", "abil", 3, "Colla forte", "I gluoni tengono insieme i quark, e questo fotone attaccato al volante.", 0, "Parti con un fotone in mano e con l'abilità già carica."]] },
    lab: { n: "Mimì e Mumù nel mondo della fisica", s: { mucca: "Mimì e Mumù", cielo: "Sfondi", raggio: "Raggi e scie", abil: "Abilità" }, i: [
      ["rosa", "mucca", 0, "Stato eccitato", "ħω = E₂ − E₁. Il rosa è l'imbarazzo della transizione.", cow("#ffe3ea", "#eab6c4", "#fff6f8", "#e0608a", "#8d55e8")],
      ["olandese", "mucca", 0, "Frisona classica", "Prima della teoria quantistica le mucche erano così: bianche o nere, senza ampiezze intermedie.", cow("#ffffff", "#d9d9de", "#ffffff", "#26222e", "#26222e")],
      ["elica", "mucca", 1, "Momento angolare", "Si conserva perché lo spazio è uguale in tutte le direzioni. Emmy Noether, 1918.", only("elica")],
      ["dj", "mucca", 1, "Onde stazionarie", "Chladni faceva ballare la sabbia sulle lastre con un archetto. Napoleone pagò per capire perché.", only("cuffie")],
      ["geiger", "mucca", 2, "Verde Geiger", "Tic. Tic tic. Tictictictic. Meglio fare un passo indietro.", cow("#d9ff9a", "#9acb4a", "#f4ffd9", "#4f8f1f", "#26402a", "occhiali")],
      ["relat", "mucca", 3, "Spostamento verso il blu", "Se la vedi così ti sta venendo incontro. A 0,3 c.", cow("#bfe0ff", "#7fb0ea", "#eaf5ff", "#2f5fd0", "#ffffff", "saturno")],
      ["fresnel", "cielo", 0, "Macchia di Poisson", "Poisson la calcolò per dimostrare che Fresnel aveva torto. Arago la cercò, e c'era.", S("wave", "#1a1440", "#0a0820", "#c4a8ff", "#ff9a4c")],
      ["curvo", "cielo", 1, "Spazio-tempo curvo", "«Lo spazio-tempo dice alla materia come muoversi, la materia dice allo spazio-tempo come curvarsi.» John Wheeler.", S("grid", "#0e2036", "#060d18", "#6fd0ff", "#ffb36b")],
      ["polo", "cielo", 2, "Polo Sud, IceCube", "Un chilometro cubo di ghiaccio per prendere particelle che non vogliono farsi prendere.", S("aurora", "#0a1a3a", "#0a2a3c", "#5ff0c0", "#5a8bff")],
      ["inflaz", "cielo", 3, "Inflazione cosmica", "Da più piccolo di un protone a un pompelmo in 10⁻³² secondi. Poi si lamentano dei prezzi.", S("cmb", "#2a1040", "#0c0418", "#ffb14a", "#b06bff")],
      ["ambra", "raggio", 0, "Ambra", "Elettrone viene da ἤλεκτρον, ambra. Tutto cominciò con uno straccio e della resina.", { c: "#ffb02e" }],
      ["viola", "raggio", 1, "Ultravioletto", "La catastrofe era solo per la fisica classica.", { c: "#a45cff" }],
      ["laser", "raggio", 2, "Laser a rubino", "All'inizio lo chiamavano «una soluzione in cerca di un problema». Theodore Maiman, 1960.", { c: "#ff3f5f" }],
      ["neutri", "raggio", 3, "Neutrini", "«Ho postulato una particella che non si può rivelare.» Wolfgang Pauli, 1930. La rivelarono nel 1956.", { c: "arco" }],
      ["borsa", "abil", 0, "Borsa di ricerca", "Tre anni, prorogabili, soggetti a disponibilità.", 0, "Guadagni il 50% di muuoni in più in laboratorio."],
      ["lungo", "abil", 1, "Stato metastabile", "Il tecnezio-99m resta eccitato per sei ore: abbastanza per una scintigrafia.", 0, "Mimì resta eccitata due volte più a lungo."],
      ["raffica", "abil", 2, "Cannone a doppio decadimento", "Un nucleo, due elettroni, forse zero neutrini. Lo stiamo ancora cercando.", 0, "Il cannone all'uranio spara due raggi gamma per volta."],
      ["fionda", "abil", 3, "Fionda gravitazionale", "Voyager 2 l'ha usata con Giove, Saturno, Urano e Nettuno. L'allineamento torna ogni 175 anni circa.", 0, "Mumù va molto più veloce quando la lanci."]] }
  };
  for (const g in GAMES) GAMES[g].i = GAMES[g].i.map(([id, s, r, n, q, v, e]) => ({ g, id, s, r, n, q, v, e })), GAMES[g].by = Object.fromEntries(GAMES[g].i.map(x => [x.id, x]));

  // ------------------------------------------------------------------ salvataggio
  // Ogni dispositivo conta per conto suo quanto ha guadagnato e speso (e, s): così due telefoni usati senza rete si sommano invece di cancellarsi
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  const dev = () => { let d = ls.get(DEV); if (!d) ls.set(DEV, d = Math.random().toString(36).slice(2, 8)); return d; };
  const parse = s => { try { const v = JSON.parse(s); return v && v.v === 1 && v.g ? v : null; } catch { return null; } };
  const sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0), day = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  let D = null, at = 0, ver = 0, raw = null;
  function data() { const t = performance.now(); if (D && t - at < 800) return D; at = t; const s = ls.get(KEY); if (D && s === raw) return D; raw = s; D = parse(s) || { v: 1, g: {} }; ver++; return D; }
  // sempre lo stesso oggetto, mai una copia: chi lo tiene in mano mentre altri lo rileggono deve scrivere su quello che poi si salva
  const game = g => { const d = data(), x = d.g[g] || (d.g[g] = {}), z = { e: {}, s: {}, o: {}, q: {}, qa: 0, f: "", d: 0 }; for (const k in z) if (x[k] == null) x[k] = z[k]; return x; };
  let syT = 0;
  function save() { raw = JSON.stringify(D); at = performance.now(); ver++; ls.set(KEY, raw); clearTimeout(syT); syT = setTimeout(() => { if (window.MX_SYNC) window.MX_SYNC(); }, 5000); }
  const START = 100;   // regalo di benvenuto, uguale su ogni dispositivo
  const coins = g => { const x = game(g); return Math.max(0, START + sum(x.e) - sum(x.s)); };
  const fresh = () => { at = 0; return data(); };
  function earn(g, n) { n = Math.round(n); if (!GAMES[g] || !(n > 0)) return 0; fresh(); const x = game(g), k = dev(); x.e[k] = (x.e[k] || 0) + n; save(); refresh(g); return n; }
  function spend(g, n) { const x = game(g), k = dev(); x.s[k] = (x.s[k] || 0) + n; }
  function merge(a, b) {
    const A = parse(a), B = parse(b); if (!B) return a; if (!A) return b; const M = { v: 1, g: {} }, mx = (p, q) => { const o = {}; for (const k of [...new Set([...Object.keys(p || {}), ...Object.keys(q || {})])].sort()) o[k] = Math.max(+(p || {})[k] || 0, +(q || {})[k] || 0); return o; };
    for (const g of [...new Set([...Object.keys(A.g), ...Object.keys(B.g)])].sort()) { const p = A.g[g] || {}, q = B.g[g] || {}, w = (q.qa || 0) > (p.qa || 0) ? q : p;
      M.g[g] = { e: mx(p.e, q.e), s: mx(p.s, q.s), o: mx(p.o, q.o), q: w.q || {}, qa: w.qa || 0, f: (p.f || "") > (q.f || "") ? p.f : q.f || "", d: Math.min(p.d || 0, q.d || 0) }; }
    return JSON.stringify(M);
  }
  const eq = (g, s) => { const x = data().g[g], id = x && x.q && x.q[s]; return id && GAMES[g] && x.o && x.o[id] ? GAMES[g].by[id] || null : null; };
  const ab = (g, id) => { const x = eq(g, "abil"); return !!x && x.id === id; };
  const val = (g, s) => { const x = eq(g, s); return x ? x.v : null; };
  const subs = [];
  const on = (g, f) => subs.push([g, f]);
  const tell = g => { for (const [k, f] of subs) if (k === g) try { f(); } catch { } };
  function equip(g, it) { fresh(); const x = game(g); if (x.q[it.s] === it.id) delete x.q[it.s]; else x.q[it.s] = it.id; x.qa = Date.now(); save(); tell(g); }
  // vestito della mucca scelto per quel gioco, unito a quello del gioco (epoche di Sidereus): il cappello della collezione prende il posto dell'altro
  const FC = new Map();
  function fit(g, base) { const v = val(g, "mucca"); if (!v) return base || null; const c = FC.get(g); if (c && c.v === v && c.b === base) return c.f; const f = Object.assign({}, base, v); if (v.kxHat) { f.head = null; f.headBack = null; } FC.set(g, { v, b: base, f }); return f; }

  function roll(g, B) {
    const x = game(g), L = GAMES[g].i, out = [], had = i => x.o[i.id] || out.some(o => o.it === i); let any = false;
    for (let c = 0; c < B.k; c++) {
      let u = Math.random(), r = 0; for (; r < 3; r++) { if (u < B.odds[r]) break; u -= B.odds[r]; }
      const news = L.filter(i => !had(i)); let P = L.filter(i => i.r === r && !out.some(o => o.it === i));
      // dopo tre casse senza niente di nuovo, la prossima carta è nuova di sicuro
      if ((x.d || 0) >= 3 && !any && news.length) { const m = Math.min(...news.map(i => Math.abs(i.r - r))); P = news.filter(i => Math.abs(i.r - r) === m); }
      if (!P.length) P = L.filter(i => !out.some(o => o.it === i));
      const it = P[Math.random() * P.length | 0], nw = !had(it); any = any || nw; out.push({ it, nw, back: nw ? 0 : RAR[it.r].back });
    }
    x.d = any ? 0 : (x.d || 0) + 1; const k = dev();
    for (const o of out) { x.o[o.it.id] = (x.o[o.it.id] || 0) + 1; if (o.back) x.e[k] = (x.e[k] || 0) + o.back; }
    return out.sort((p, q) => p.it.r - q.it.r);   // la più rara per ultima
  }

  // ------------------------------------------------------------------ sfondi: un solo pittore per tutti i giochi
  function sky(c, W, H, v, sd = 7) {
    let s = sd; const R = () => (s = (s * 16807 + 11) % 2147483647) / 2147483647, [a, b, x, y = x] = v.c, m = Math.min(W, H), M = Math.max(W, H), rgba = (h, o) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${o})`;
    c.save(); c.globalAlpha = 1; const g = c.createLinearGradient(0, 0, W * .2, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); c.lineCap = c.lineJoin = "round";
    const stars = (n, o = .8) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,255,255,${(.2 + R() * o).toFixed(2)})`; const r = .4 + R() * 1.1; c.fillRect(R() * W, R() * H, r, r); } };
    const blob = (px, py, r, h, o) => { const q = c.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, rgba(h, o)); q.addColorStop(1, rgba(h, 0)); c.fillStyle = q; c.fillRect(px - r, py - r, 2 * r, 2 * r); }, N = Math.min(260, W * H / 3500 | 0);
    switch (v.k) {
      case "chalk": { const F = ["∮ B·dl = μ₀I", "e^{iπ} + 1 = 0", "∇²ψ = −k²ψ", "ΔxΔp ≥ ħ/2", "F = ma", "∫ e^{−x²}dx = √π", "PV = nRT", "Σ 1/n² = π²/6", "det(A − λI) = 0", "G_{μν} = 8πT_{μν}", "S = k log W", "ds² = −c²dt² + dx²"].map(q => q.replace(/[{}]/g, "").replace("e^iπ", "eⁱᵖ").replace("e^−x²", "exp(−x²)").replace("eⁱᵖ", "exp(iπ)").replace("_μν", "μν").replace("_μν", "μν"));
        for (let i = 0; i < 7; i++) { c.save(); c.translate(R() * W, R() * H); c.rotate(-.5 + R()); c.fillStyle = rgba(x, .03); c.fillRect(-M * .25, -m * .05, M * .5, m * .1); c.restore(); }   // passate di cancellino
        const z = Math.max(9, Math.min(26, m / 22)), rows = Math.max(3, H / (z * 3.6) | 0); c.font = `italic ${z}px "Latin Modern",Georgia,serif`; c.fillStyle = rgba(x, .3); for (let r = 0, i = sd % 5; r < rows; r++) for (let k = R() * z * 5; k < W; k += z * (12 + R() * 6)) { c.save(); c.translate(k, (r + .5 + R() * .4) * H / rows); c.rotate(-.06 + R() * .12); c.fillText(F[i++ % F.length], 0, 0); c.restore(); } break; }
      case "neb": for (let i = 0; i < 9; i++) blob(W * (.1 + R() * .8), H * (.05 + R() * .8), M * (.14 + R() * .24), i % 2 ? x : y, .13 + R() * .16); stars(N); for (let i = 0; i < 5; i++) { const px = R() * W, py = R() * H; blob(px, py, m * .03, "#ffffff", .6); } break;
      case "cmb": for (let i = 0; i < 240; i++) blob(R() * W, R() * H, m * (.02 + R() * .075), R() < .5 ? x : y, .12 + R() * .2); break;
      case "hole": { stars(N * 1.4 | 0); const px = W * .68, py = H * .34, r = m * .17; blob(px, py, r * 4.2, x, .3); c.save(); c.translate(px, py); c.rotate(-.22);
        for (let i = 0; i < 26; i++) { const u = i / 25; c.strokeStyle = rgba(u < .4 ? y : x, .5 * (1 - u) + .06); c.lineWidth = r * .07; c.beginPath(); c.ellipse(0, 0, r * (1.25 + u * 1.5), r * (.2 + u * .3), 0, 0, 6.283); c.stroke(); }
        c.fillStyle = "#020104"; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill(); c.strokeStyle = rgba(y, .9); c.lineWidth = r * .06; c.beginPath(); c.arc(0, 0, r * 1.06, 0, 6.283); c.stroke(); c.strokeStyle = rgba(x, .35); c.lineWidth = r * .2; c.beginPath(); c.arc(0, 0, r * 1.18, 0, 6.283); c.stroke();
        for (let i = 0; i < 12; i++) { const u = i / 11; c.strokeStyle = rgba(u < .4 ? y : x, .75 * (1 - u) + .08); c.lineWidth = r * .07; c.beginPath(); c.ellipse(0, 0, r * (1.25 + u * 1.5), r * (.2 + u * .3), 0, .12, 3.02); c.stroke(); } c.restore(); break; }
      case "grid": { stars(N / 2 | 0, .5); const px = W * .62, py = H * .55, n = 26, q = M * 1.3 / n, f = (i, j) => { const gx = i * q - M * .15, gy = j * q * .62 - H * .1, dx = gx - px, dy = (gy - py) * 1.5, d = Math.hypot(dx, dy), k = m * m * .05 / (d * d / 12 + m * m * .035) * .25; return [gx - dx * k * .5, gy + k * m * .32]; }; c.lineWidth = Math.max(.6, m / 700);
        for (let h = 0; h < 2; h++) for (let i = 0; i <= n; i++) { c.strokeStyle = rgba(h ? x : y, h ? .34 : .22); c.beginPath(); for (let j = 0; j <= n * 2; j++) { const [u, w] = h ? f(j / 2, i) : f(i, j / 2); j ? c.lineTo(u, w) : c.moveTo(u, w); } c.stroke(); } blob(px, py + m * .02, m * .16, y, .5); break; }
      case "aurora": stars(N); for (let l = 0; l < 4; l++) { const y0 = H * (.12 + l * .1), h = H * (.3 + R() * .18), p = R() * 6; for (let i = 0; i < W; i += 3) { const u = i / W, yy = y0 + Math.sin(u * 5 + p) * H * .07 + Math.sin(u * 13 + p) * H * .025, o = .09 * (.55 + .45 * Math.sin(u * 21 + p * 2)) * Math.sin(Math.min(1, u * 3 + .2) * 1.57), q = c.createLinearGradient(0, yy, 0, yy + h); q.addColorStop(0, rgba(l % 2 ? y : x, 0)); q.addColorStop(.25, rgba(l % 2 ? y : x, o * 2)); q.addColorStop(1, rgba(y, 0)); c.fillStyle = q; c.fillRect(i, yy, 3.4, h); } } break;
      case "orb": stars(N); for (const [px, py, r, k] of [[.8, .24, .17, x], [.2, .16, .045, y], [.33, .36, .028, x], [.56, .1, .02, "#ffffff"], [.1, .5, .034, y]]) { const X = px * W, Y = py * H, q = r * m; const e = c.createRadialGradient(X - q * .4, Y - q * .4, q * .1, X, Y, q); e.addColorStop(0, "#fff6e0"); e.addColorStop(.35, k); e.addColorStop(1, a); c.fillStyle = e; c.beginPath(); c.arc(X, Y, q, 0, 6.283); c.fill();
        if (r > .1) { c.save(); c.beginPath(); c.arc(X, Y, q, 0, 6.283); c.clip(); for (let i = -4; i < 5; i++) { c.fillStyle = rgba(i % 2 ? "#7a3d1c" : "#fff0d0", .16); c.fillRect(X - q, Y + i * q * .22, 2 * q, q * .13); } c.restore(); } } break;
      case "swirl": for (let i = 0; i < 7; i++) { const X = W * (.08 + R() * .84), Y = H * (.06 + R() * .7), r = m * (.06 + R() * .11), h = i % 2 ? x : y; blob(X, Y, r * 1.5, h, .4); for (let k = 0; k < 9; k++) { c.strokeStyle = rgba(k % 3 ? h : "#ffffff", .32 - k * .022); c.lineWidth = m * .006; c.setLineDash([m * .035, m * .018]); c.beginPath(); c.arc(X, Y, r * (.35 + k * .2), R() * 6, R() * 6 + 4.6); c.stroke(); } } c.setLineDash([]); for (let k = 0; k < 26; k++) { c.strokeStyle = rgba(k % 2 ? y : "#ffffff", .1); c.lineWidth = m * .007; c.beginPath(); const y0 = R() * H; for (let i = 0; i <= 20; i++) { const u = i / 20; c.lineTo(u * W, y0 + Math.sin(u * 8 + k) * H * .035); } c.stroke(); } break;
      case "sun": { stars(N / 2 | 0); const X = W * .62, Y = H * .4, r = m * .24, hz = H * .62; blob(X, Y, r * 2.4, x, .35); const q = c.createLinearGradient(0, Y - r, 0, Y + r); q.addColorStop(0, y); q.addColorStop(1, x); c.save(); c.beginPath(); c.arc(X, Y, r, 0, 6.283); c.clip(); c.fillStyle = q; for (let i = 0; i < 20; i++) { const u = i / 20; c.fillRect(X - r, Y - r + u * 2 * r, 2 * r, r * .1 * (u < .45 ? 1.1 : 1.12 - u * .75)); } c.restore();
        const e = c.createLinearGradient(0, hz, 0, H); e.addColorStop(0, b); e.addColorStop(1, a); c.fillStyle = e; c.fillRect(0, hz, W, H - hz); c.strokeStyle = rgba(x, .5); c.lineWidth = Math.max(.7, m / 500); for (let i = 0; i < 10; i++) { const u = i / 10, yy = hz + (H - hz) * u * u; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); } for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(W / 2 + i * W * .045, hz); c.lineTo(W / 2 + i * W * .22, H); c.stroke(); } break; }
      case "rain": { const z = Math.max(8, Math.min(20, m / 30)), G = "01ψ∂∫λπ+−×=√Σħ"; c.font = `${z}px "Geist Mono",monospace`; c.textAlign = "center"; for (let i = z; i < W; i += z * 1.25) { const y0 = R() * H * 1.2 - H * .2, n = 6 + R() * 18 | 0; for (let k = 0; k < n; k++) { c.fillStyle = k === n - 1 ? rgba(y, .75) : rgba(x, .06 + .34 * k / n); c.fillText(G[R() * G.length | 0], i, y0 + k * z * 1.15); } } break; }
      case "wave": { const P = [[W * .36, -H * .02], [W * .64, -H * .02]], st = Math.max(5, m / 34); c.lineWidth = Math.max(1, st * .3); for (const [i, p] of P.entries()) for (let r = st; r < M * 1.25; r += st) { c.strokeStyle = rgba(i ? y : x, Math.max(.03, .34 - r / M * .3)); c.beginPath(); c.arc(p[0], p[1], r, 0, 3.1416); c.stroke(); } for (let i = 0; i < 9; i++) blob(W * (.5 + (i - 4) * .115), H, m * .12, i % 2 ? x : y, .5 * Math.exp(-((i - 4) ** 2) / 8)); break; }
      case "hex": { const r = Math.max(9, m / 13), h = r * Math.sqrt(3); for (let j = -1; j * h * .5 < H + h; j++) for (let i = -1; i * r * 3 < W + r * 3; i++) { const X = i * r * 3 + (j & 1 ? r * 1.5 : 0), Y = j * h * .5, o = R(); c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(X + r * .94 * Math.cos(k * 1.0472), Y + r * .94 * Math.sin(k * 1.0472)); c.closePath(); if (o > .82) { c.fillStyle = rgba(o > .93 ? y : x, .16); c.fill(); } c.strokeStyle = rgba(x, .1 + o * .16); c.lineWidth = Math.max(.7, r / 22); c.stroke(); if (o > .5) { c.fillStyle = rgba(y, .35); c.beginPath(); c.arc(X + r * .94, Y, r * .07, 0, 6.283); c.fill(); } } break; }
      case "bubble": for (let i = 0; i < 26; i++) { let X = R() * W, Y = R() * H, t = R() * 6.28, k = (R() - .5) * .16, l = m * .016; c.fillStyle = rgba(i % 3 ? x : y, .5); for (let j = 0; j < 110; j++) { X += Math.cos(t) * l; Y += Math.sin(t) * l; t += k; k *= 1.018; l *= .985; c.beginPath(); c.arc(X, Y, Math.max(.45, m / 620), 0, 6.283); c.fill(); } } for (let i = 0; i < 30; i++) { const X = R() * W, Y = R() * H, r = m * (.006 + R() * .022); c.strokeStyle = rgba(x, .28); c.lineWidth = 1; c.beginPath(); c.arc(X, Y, r, 0, 6.283); c.stroke(); } break;
    }
    c.restore();
  }
  // tela di sfondo per i giochi fatti di elementi HTML: sta dietro a tutto e si ridisegna solo quando cambia qualcosa
  function backdrop(host, g, o = {}) {
    let cv = null, key = "";
    const go = () => { const v = val(g, o.slot || "cielo"); if (!v) { if (cv) { cv.remove(); cv = null; } key = ""; host.classList.remove("mxcsky"); return; }
      const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return; const k = [W, H, v.k, v.c].join(); if (!cv) { cv = document.createElement("canvas"); cv.className = "mxcbg " + (o.cls || ""); cv.setAttribute("aria-hidden", "true"); host.prepend(cv); } host.classList.add("mxcsky"); if (k === key && cv.isConnected) return; if (!cv.isConnected) host.prepend(cv); key = k;
      const d = Math.min(1.5, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); sky(c, W, H, v); };
    on(g, go); addEventListener("resize", () => { if (cv) requestAnimationFrame(go); }); return go;
  }

  // ------------------------------------------------------------------ disegni delle casse
  const COIN = `<svg class="mxcoin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#f0ab2e" stroke="#8a5208" stroke-width="1.500"/><circle cx="12" cy="12" r="7.600" fill="#ffd976" stroke="#c98317" stroke-width="1"/><path d="M8.700 7.600V17M8.700 7.600V12.400C8.700 14 9.700 14.900 11.200 14.900S14 14 14 12.300V7.600M14 12.300C14 14.200 14.700 14.900 16 14.700" fill="none" stroke="#6b3d04" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  let uid = 0;
  function chest(k) {
    const u = "kx" + ++uid, gr = (n, a, b, h) => `<linearGradient id="${u}${n}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, st = 'stroke="#1d1726" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    const wrap = (defs, back, body, lid) => `<svg class="kxch" viewBox="0 0 140 124" aria-hidden="true"><defs>${defs}</defs><ellipse cx="70" cy="116" rx="54" ry="6" fill="#1d1726" opacity=".18"/><g class="bk">${back}</g><g class="gl"><ellipse cx="70" cy="54" rx="50" ry="13" fill="#fff6d0"/></g><g class="ld">${lid}</g><g class="bd">${body}</g></svg>`;
    const tx = (s, y, z, f) => `<text x="70" y="${y}" text-anchor="middle" font-family="'Latin Modern','CMU Serif',Georgia,serif" font-style="italic" font-size="${z}" fill="${f}">${s}</text>`;
    if (k === 0) return wrap(gr("a", "#e0b27a", "#b98048") + gr("b", "#efc88f", "#cf9a5c"), `<path d="M18 50h104l-10 12H28z" fill="#5a3c20" ${st}/>`,
      `<path d="M18 54h104v56H18z" fill="url(#${u}a)" ${st}/><path d="M62 54h16v56H62z" fill="#f3dcae" opacity=".75"/>${tx("|ψ⟩", 90, 26, "#4a2a10")}<path d="M28 100h14M28 105h9" stroke="#7a4a1e" stroke-width="2.500" stroke-linecap="round"/>`,
      `<path d="M18 54L6 34h58l6 20z" fill="url(#${u}b)" ${st}/><path d="M122 54l12-20H76l-6 20z" fill="url(#${u}b)" ${st}/>`);
    const T = [null, ["#b9c6d8", "#5f7088", "#dbe5f2", "#8597b0", "#ef7d3a", "#33415a", "Φ"], ["#8d5ae0", "#4a279a", "#a97cf2", "#6236bd", "#f3bd3e", "#2c1560", "ħ"], ["#2a2146", "#0d0818", "#40326e", "#1a1230", "#ff9a3c", "#ff9a3c", "∞"]][k];
    const [a, b, c, d, m, ink, s] = T;
    let deco = "", ld = "";
    if (k === 1) { deco = `<path d="M22 66h96M22 80h96M22 94h96M36 56v54M52 56v54M88 56v54M104 56v54" stroke="#33415a" stroke-width="1.800" opacity=".5"/>`; ld = `<path d="M24 42h92M36 28v26M52 23v31M88 23v31M104 28v26" stroke="#33415a" stroke-width="1.800" opacity=".5"/>`; }
    if (k === 2) { deco = `<path d="M30 56v54M110 56v54" stroke="#f3bd3e" stroke-width="8"/><path d="M30 56v54M110 56v54" stroke="#fff0b8" stroke-width="2"/>`; ld = `<path d="M30 54C30 40 32 30 36 26M110 54C110 40 108 30 104 26" stroke="#f3bd3e" stroke-width="8" fill="none"/>`; }
    if (k === 3) { deco = [[34, 70], [48, 98], [96, 72], [106, 96], [30, 100], [86, 102]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.2 + i % 3 * .5}" fill="#fff" opacity=".8"/>`).join("") + `<ellipse class="ring" cx="70" cy="82" rx="42" ry="9" fill="none" stroke="#ff9a3c" stroke-width="3" transform="rotate(-9 70 82)"/><ellipse cx="70" cy="82" rx="36" ry="6.500" fill="none" stroke="#ffe2a6" stroke-width="1.500" transform="rotate(-9 70 82)"/>`; ld = `<circle cx="44" cy="36" r="1.500" fill="#fff"/><circle cx="92" cy="30" r="1.200" fill="#fff"/><circle cx="104" cy="44" r="1.700" fill="#fff"/><path d="M22 47C40 41 100 41 118 47" stroke="#ff9a3c" stroke-width="2.500" fill="none"/>`; }
    return wrap(gr("a", a, b) + gr("b", c, d), `<path d="M18 50h104v12H18z" fill="#120b20" ${st}/>`,
      `<path d="M18 56h104v46q0 8-8 8H26q-8 0-8-8z" fill="url(#${u}a)" ${st}/>${deco}<path d="M18 56h104v7H18z" fill="${m}" ${st}/><circle cx="70" cy="${k === 3 ? 82 : 76}" r="14" fill="${k === 3 ? "#05020a" : m}" ${st}/>${tx(s, k === 3 ? 88 : 82, 19, ink)}`,
      `<path d="M18 56V44C18 26 40 18 70 18s52 8 52 26v12z" fill="url(#${u}b)" ${st}/>${ld}<path d="M18 49h104v7H18z" fill="${m}" ${st}/>`);
  }

  // ------------------------------------------------------------------ anteprime
  const art = {};   // ogni gioco può disegnare le sue anteprime: art[gioco](tela 2D, premio, lato) → true se l'ha fatto
  const POSE = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 };
  const GLY = { matricola: "+400", merito: "+10%", appunti: "7 · q", lode: "30 L", ripasso: "5 s", plastica: "×1,4", fortuna: "P(A)", doppio: "4 ♥", zero: "½ħω", sottile: "r → 0", larghi: "L²", mondi: "|Ψ⟩", mente: "×1,5", insonne: "∫ dt", bagno: "90 s", giganti: "+10%", scaldo: "Q", spinta: "Δp", rigen: "+5/s", fenice: "γ", quanto: "+ħω", quinta: "5 D", fotoel: "+2ħω", unific: "∀x", mossa: "+1", taratura: "±σ", due: "+2", enzima: "+5", borsa: "×1,5", lungo: "τ", raffica: "2 γ", fionda: "Δv", kfluido: "η = 0", kinerzia: "I = mr²", kquanti: "5 ħω", kadiab: "×1,3", kgluone: "g g" };
  const ARCO = ["#ff5f6d", "#ffb347", "#ffe66b", "#5fe39a", "#5ab4ff", "#a57bff"];
  function preview(cv, it) {
    const s = 88, d = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = s * d; const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.save(); c.beginPath(); c.roundRect(0, 0, s, s, 16); c.clip();
    const v = it.v, col = RAR[it.r].c; let done = false;
    if (it.s === "cielo" || it.s === "arena") { sky(c, s, s, v, 21); if (v.f) { c.fillStyle = v.f[0]; c.fillRect(0, s * .78, s, s * .22); c.fillStyle = v.f[1]; for (let i = 0; i < 6; i += 2) c.fillRect(i * s / 6, s * .78, s / 6, s * .11), c.fillRect((i + 1) * s / 6, s * .89, s / 6, s * .11); c.fillStyle = v.f[2]; c.fillRect(0, s * .775, s, 1.5); } done = true; }
    else { const g = c.createRadialGradient(s * .5, s * .4, 4, s * .5, s * .5, s * .75); g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#e9dff5"); c.fillStyle = g; c.fillRect(0, 0, s, s); c.strokeStyle = "rgba(122,79,208,.1)"; c.lineWidth = 1; for (let i = 11; i < s; i += 11) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, s); c.moveTo(0, i); c.lineTo(s, i); c.stroke(); } }
    c.save(); try { if (!done && art[it.g]) done = art[it.g](c, it, s) === true; } catch { } c.restore();
    if (!done && it.s === "mucca" && window.MX_COW) { c.save(); c.translate(s * .46, s * .88); c.scale(1.28, 1.28); try { window.MX_COW.draw(c, 1200, POSE, false, v); } catch { } c.restore(); done = true; }
    if (!done && it.s === "abil") { c.fillStyle = col; const t = GLY[it.id] || "?"; let z = 34; do { c.font = `italic ${z}px "Latin Modern","CMU Serif",Georgia,serif`; z -= 2; } while (z > 12 && c.measureText(t).width > s - 18); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, s / 2, s / 2 + 1); done = true; }
    if (!done && v && v.c) { c.fillStyle = "#17102a"; c.fillRect(0, 0, s, s); const C = v.c === "arco" ? ARCO : [].concat(v.c); c.lineCap = "round"; C.forEach((k, i) => { c.strokeStyle = k; c.lineWidth = C.length > 3 ? 4 : 5; c.beginPath(); for (let x = 8; x <= s - 8; x += 2) c.lineTo(x, s * .5 + Math.sin(x * .14 + i * .5) * 12 * Math.sin((x - 8) / (s - 16) * 3.14) + (i - (C.length - 1) / 2) * 6); c.stroke(); }); if (v.g) { c.fillStyle = "#fff"; c.font = 'italic 24px "Latin Modern",Georgia,serif'; c.textAlign = "center"; c.fillText([...v.g].slice(0, 3).join(" "), s / 2, s * .92); } }
    c.restore();
  }

  // ------------------------------------------------------------------ stile
  const css = document.createElement("style");
  css.textContent = `
.kx{--k-bg:#f6f1e8;--k-pan:#fffcf6;--k-ink:#1d1726;--k-2:#4a4357;--k-mut:#716a7d;--k-line:rgba(29,23,38,.14);--k-acc:#b9531a;--k-btn:#c75a1e;--k-vio:#6b41c2;position:fixed;inset:0;z-index:9500;background:var(--k-bg);color:var(--k-ink);display:flex;flex-direction:column;font:400 15px/1.45 "Geist",system-ui,sans-serif;cursor:default;touch-action:manipulation;-webkit-tap-highlight-color:transparent;animation:kxIn .22s ease-out}
:root[data-theme="dark"] .kx{--k-bg:#100c1b;--k-pan:#1a1529;--k-ink:#efeaf8;--k-2:#c9c0dc;--k-mut:#9a90b2;--k-line:rgba(239,234,248,.14);--k-acc:#f2914f;--k-btn:#f2914f;--k-vio:#b39af2}
@keyframes kxIn{from{opacity:0;transform:translateY(10px)}}
.kx[hidden]{display:none}.kx *{box-sizing:border-box}.kx button{font:inherit;color:inherit;cursor:pointer;margin:0}.kx button:focus-visible{outline:2px solid var(--k-vio);outline-offset:2px}
.kx .kxt{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) 10px calc(16px + env(safe-area-inset-left));border-bottom:1px solid var(--k-line)}
.kx .kxt h2{margin:0;flex:1;min-width:0;font:400 23px/1.15 "Latin Modern","CMU Serif",Georgia,serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--k-ink)}
.kx .kxt h2 small{display:block;font:400 12.500px/1.3 "Geist",sans-serif;color:var(--k-mut);overflow:hidden;text-overflow:ellipsis}
.kx .kxb{width:40px;height:40px;flex:none;border-radius:50%;border:1px solid var(--k-line);background:var(--k-pan);display:grid;place-items:center;padding:0}
.kx .kxw{display:inline-flex;align-items:center;gap:6px;flex:none;padding:7px 12px 7px 8px;border-radius:999px;background:var(--k-pan);border:1px solid var(--k-line);font:500 16px "Geist Mono",monospace;font-variant-numeric:tabular-nums}
.mxcoin{width:20px;height:20px;flex:none;vertical-align:-4px}
.kx .kxn{display:flex;gap:4px;padding:10px 16px 0;justify-content:center}.kx .kxn button{border:0;background:none;padding:9px 16px;border-radius:999px;color:var(--k-mut);font-weight:500}.kx .kxn button.on{background:var(--k-pan);color:var(--k-ink);box-shadow:inset 0 0 0 1px var(--k-line)}
.kx .kxs{flex:1;overflow:auto;overscroll-behavior:contain;padding:14px calc(16px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left))}.kx .kxi{max-width:1080px;margin:0 auto}
.kx .kxg{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.kx .kxc{display:flex;flex-direction:column;background:var(--k-pan);border:1px solid var(--k-line);border-radius:22px;padding:16px;text-align:center}
.kx .kxch{width:140px;height:124px;display:block;overflow:visible}.kx .kxc .kxch{margin:0 auto 6px}.kx .kxch .gl{opacity:0}
.kx .kxc h3{margin:0;font:400 20px/1.2 "Latin Modern","CMU Serif",Georgia,serif;color:var(--k-ink)}.kx .kxc p{margin:6px 0 10px;color:var(--k-mut);font-size:13.500px;flex:1}
.kx .kxo{display:grid;gap:4px;margin:0 0 12px;font-size:13px;text-align:left}.kx .kxo div{display:flex;align-items:center;gap:7px;color:var(--k-2)}.kx .kxo i{width:9px;height:9px;border-radius:50%;background:var(--r)}.kx .kxo b{margin-left:auto;font:500 13px "Geist Mono",monospace}
.kx .kxgo{border:0;border-radius:999px;background:var(--k-btn);color:#fff!important;font-weight:500;padding:11px 18px;display:inline-flex;gap:7px;align-items:center;justify-content:center}:root[data-theme="dark"] .kx .kxgo{color:#1d1006!important}.kx .kxgo:active{transform:scale(.97)}
.kx .kxgo.no{background:none;border:1px solid var(--k-line);color:var(--k-mut)!important}
.kx .kxf{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:var(--k-pan);border:1px solid var(--k-line);border-radius:22px;padding:12px 16px;margin-bottom:14px}.kx .kxf .kxch{width:70px;height:62px}.kx .kxf div{flex:1;min-width:180px}.kx .kxf b{font-weight:500;display:block}.kx .kxf span{color:var(--k-mut);font-size:13.500px}
.kx .kxh{color:var(--k-mut);font-size:13.500px;max-width:62ch;margin:18px auto 0;text-align:center}
.kx .kxh3{font:400 22px "Latin Modern","CMU Serif",Georgia,serif;margin:22px 0 10px;color:var(--k-ink)}.kx .kxh3:first-child{margin-top:4px}.kx .kxh3 small{font:400 13px "Geist Mono",monospace;color:var(--k-mut);margin-left:8px}
.kx .kxl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:12px}
.kx .kxit{display:grid;grid-template-columns:88px 1fr;gap:4px 14px;align-items:start;background:var(--k-pan);border:1px solid var(--k-line);border-radius:22px;padding:12px;min-width:0}.kx .kxit.on{border-color:var(--k-vio);box-shadow:inset 0 0 0 1px var(--k-vio)}
.kx .kxit canvas,.kx .kxit .kxq{width:88px;height:88px;border-radius:16px;grid-row:1/3}.kx .kxit .kxq{display:grid;place-items:center;border:1px dashed var(--k-line);color:var(--k-mut);font:italic 34px "Latin Modern",Georgia,serif}
.kx .kxit h4{margin:0;font-weight:500;font-size:15.500px;line-height:1.25;color:var(--k-ink)}.kx .kxr{display:flex;align-items:center;gap:6px;font-size:12.500px;color:var(--k-mut);margin:1px 0 4px}.kx .kxr i{width:8px;height:8px;border-radius:50%;background:var(--r)}
.kx .kxit p{margin:0;font-size:13.500px;color:var(--k-mut)}.kx .kxit p.e{color:var(--k-ink)}.kx .kxit p+p{margin-top:3px}
.kx .kxit button{justify-self:start;border:1px solid var(--k-line);background:none;border-radius:999px;padding:7px 15px;font-weight:500;font-size:13.500px;margin-top:6px}.kx .kxit.on button{background:var(--k-vio);border-color:var(--k-vio);color:#fff}:root[data-theme="dark"] .kx .kxit.on button{color:#160f28}
.kx .kxit.no{opacity:.72}
.kxst{position:fixed;inset:0;z-index:9600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px 16px calc(24px + env(safe-area-inset-bottom));color:#f4eefc;background:radial-gradient(circle at 50% 46%,#33225e,#120b22 60%,#07040f);font:400 15px/1.45 "Geist",system-ui,sans-serif;cursor:pointer;overflow:auto;user-select:none;-webkit-user-select:none;touch-action:manipulation;animation:kxFade .2s}
@keyframes kxFade{from{opacity:0}}.kxst *{box-sizing:border-box}
.kxst .kxch{width:min(300px,62vw,46vh);height:auto;overflow:visible;position:relative}.kxst .bx{position:relative;display:grid;place-items:center;animation:kxDrop .5s cubic-bezier(.3,1.5,.5,1)}
@keyframes kxDrop{from{transform:translateY(-70vh)}}
.kxst .sh .kxch{animation:kxSh .34s linear infinite}@keyframes kxSh{25%{transform:rotate(-3deg) translateY(-3px)}75%{transform:rotate(3deg) translateY(-1px)}}
.kxst .ld{transition:transform .45s cubic-bezier(.3,1.6,.5,1);transform-origin:18px 56px}.kxst .op .ld{transform:rotate(-38deg) translate(-4px,-16px)}.kxst .gl{opacity:0;transition:opacity .25s}.kxst .op .gl{opacity:1}
.kxst .ry{position:absolute;left:50%;top:40%;width:150vmin;height:150vmin;margin:-75vmin 0 0 -75vmin;opacity:0;pointer-events:none;background:repeating-conic-gradient(from 0deg,var(--r) 0 7deg,transparent 7deg 20deg);-webkit-mask:radial-gradient(circle,#000 6%,transparent 62%);mask:radial-gradient(circle,#000 6%,transparent 62%)}.kxst.rv .ry{opacity:.42;animation:kxSpin 30s linear infinite}
@keyframes kxSpin{to{transform:rotate(1turn)}}
.kxst .tx{font:italic 400 19px "Latin Modern","CMU Serif",Georgia,serif;color:#d9cdf5;text-align:center;min-height:28px;position:relative}
.kxst .cd{position:relative;width:min(340px,88vw);border-radius:26px;padding:20px 20px 18px;text-align:center;background:#fffcf6;color:#1d1726;border:4px solid var(--r);box-shadow:0 24px 70px -20px #000;animation:kxCard .5s cubic-bezier(.2,1.3,.4,1)}@keyframes kxCard{from{transform:scale(.3) rotateY(180deg);opacity:0}}
.kxst .cd canvas{width:132px;height:132px;border-radius:22px;display:block;margin:0 auto 12px}.kxst .cd h3{margin:0 0 2px;font:400 25px/1.15 "Latin Modern","CMU Serif",Georgia,serif;color:#1d1726}.kxst .cd .rr{font-weight:500;font-size:14px;color:var(--rt)}.kxst .cd p{margin:9px 0 0;font-size:14.500px;color:#4a4357}.kxst .cd p.e{color:#1d1726;font-weight:500}
.kxst .cd .nw{display:inline-block;margin-top:10px;border-radius:999px;padding:4px 12px;font-size:13px;font-weight:500;background:#efe7fb;color:#4b2a9e}.kxst .cd .nw .mxcoin{width:16px;height:16px;vertical-align:-3px}
.kxst .en{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;position:relative}.kxst .en button{font:500 15px "Geist",sans-serif;border-radius:999px;padding:11px 20px;cursor:pointer;border:1px solid rgba(255,255,255,.35);background:none;color:#f4eefc}.kxst .en button.a{background:#f2914f;border-color:#f2914f;color:#1d1006}
.mxcb{display:inline-flex!important;align-items:center;gap:7px;border-radius:999px!important;border:1px solid var(--mxcl,rgba(122,79,208,.4))!important;background:var(--mxcf,rgba(122,79,208,.12))!important;color:inherit!important;padding:8px 14px!important;margin:0!important;font:500 14px/1.2 "Geist",system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;box-shadow:none!important;cursor:pointer;width:auto!important;min-width:0!important;min-height:0!important;animation:none!important;white-space:nowrap}
.mxcb .bi{width:22px;height:20px;flex:none}.mxcb b{font:500 14px "Geist Mono",monospace!important;color:inherit!important}.mxcb .mxcoin{width:17px;height:17px}.mxcb i.dot{width:8px;height:8px;border-radius:50%;background:#f2914f}.mxcb:focus-visible{outline:2px solid #b18cff!important;outline-offset:2px}
.mxcr{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin:10px 0 12px;font:400 15px "Geist",system-ui,sans-serif}.mxcr>span{display:inline-flex;align-items:center;gap:6px}.mxcr>span b{font:500 18px "Geist Mono",monospace!important}
.mxcbg{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:0;pointer-events:none;background:none!important}.mxcbg.soft{opacity:.2}:root[data-theme="dark"] .mxcbg.soft{opacity:.62}
@media (max-width:560px){.kx .kxg{grid-template-columns:1fr 1fr;gap:10px}.kx .kxc{padding:12px 10px;border-radius:18px}.kx .kxc .kxch{width:108px;height:96px}.kx .kxc h3{font-size:17.500px}.kx .kxc p{font-size:12.500px}.kx .kxo{font-size:12px}.kx .kxgo{padding:10px 12px;font-size:14px}.kx .kxt h2{font-size:20px}}
@media (max-width:340px){.kx .kxg{grid-template-columns:1fr}}
@media (max-height:480px){.kxst{flex-direction:row;flex-wrap:wrap;gap:10px 22px}.kxst .cd{width:min(520px,80vw);padding:12px 16px;display:grid;grid-template-columns:104px 1fr;column-gap:16px;text-align:left}.kxst .cd canvas{width:104px;height:104px;grid-row:1/9;margin:0}.kxst .cd .nw{justify-self:start}.kxst .tx{width:100%}}
html.noanim .kx,html.noanim .kxst,html.noanim .kxst *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.kx,.kxst,.kxst *{animation:none!important}}`;
  document.head.append(css);

  // ------------------------------------------------------------------ schermate
  const SFX = (n, v) => window.MX_SFX && window.MX_SFX(n, v), pct = p => (p * 100).toLocaleString("it-IT") + "%", num = n => n.toLocaleString("it-IT");
  const RT = ["#5c667c", "#1f6bb0", "#6b35c9", "#a35c06"];   // rarità scritta su fondo chiaro
  let root = null, cur = null, tab = "c", back = null, stage = null, step = null;
  const chi = `<svg class="bi" viewBox="0 0 24 22" aria-hidden="true"><path d="M2.500 10V7.500C2.500 4 6 2.500 12 2.500S21.500 4 21.500 7.500V10z" fill="#a97cf2" stroke="currentColor" stroke-width="1.300"/><path d="M2.500 10h19v9.500h-19z" fill="#7a4fd0" stroke="currentColor" stroke-width="1.300"/><path d="M9.500 8.500h5v5h-5z" fill="#f3bd3e" stroke="currentColor" stroke-width="1.200"/></svg>`;
  const free = g => game(g).f !== day();
  function open(g, done) {
    if (!GAMES[g] || root) return; SFX("clic"); cur = g; tab = "c"; back = done || null; root = document.createElement("div"); root.className = "kx"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Casse di " + GAMES[g].n);
    for (const e of ["pointerdown", "pointerup", "pointermove", "touchstart", "mousedown", "wheel", "click"]) root.addEventListener(e, x => x.stopPropagation(), { passive: true });
    document.body.append(root); paint(); root.querySelector(".kxb").focus({ preventScroll: true });
  }
  function close() { if (!root) return; root.remove(); root = null; const f = back; back = null; for (const b of document.querySelectorAll(".mxcb[data-g]")) label(b); if (f) f(); }
  function paint() {
    const G = GAMES[cur], x = game(cur), own = G.i.filter(i => x.o[i.id]).length, c = coins(cur), sc = root.querySelector(".kxs"), y = sc ? sc.scrollTop : 0;
    root.innerHTML = `<div class="kxt"><button class="kxb" type="button" aria-label="Torna al gioco" title="Torna al gioco (Esc)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h2>Casse<small>${G.n}</small></h2><span class="kxw" aria-label="${c} muuoni">${COIN}${num(c)}</span></div>
      <div class="kxn" role="tablist"><button type="button" role="tab" data-t="c" aria-selected="${tab === "c"}" class="${tab === "c" ? "on" : ""}">Casse</button><button type="button" role="tab" data-t="k" aria-selected="${tab === "k"}" class="${tab === "k" ? "on" : ""}">Collezione ${own}/${G.i.length}</button></div><div class="kxs"><div class="kxi"></div></div>`;
    root.querySelector(".kxb").onclick = () => { SFX("clic"); close(); };
    root.querySelectorAll(".kxn button").forEach(b => b.onclick = () => { if (tab === b.dataset.t) return; SFX("clic"); tab = b.dataset.t; root.querySelector(".kxs").scrollTop = 0; paint(); });
    const el = root.querySelector(".kxi");
    if (tab === "c") {
      el.innerHTML = `<div class="kxf">${chest(0)}<div><b>Scatola del giorno</b><span>${free(cur) ? "Una Scatola di Schrödinger in regalo, ogni giorno e per ogni gioco." : "Già aperta. La prossima arriva domani: il tempo scorre in un verso solo."}</span></div>${free(cur) ? '<button class="kxgo" type="button" data-b="f">Apri gratis</button>' : ""}</div>
        <div class="kxg">${BOXES.map((B, i) => `<div class="kxc">${chest(i)}<h3>${B.n}</h3><p>${B.q}</p><div class="kxo">${B.odds.map((p, r) => p ? `<div style="--r:${RAR[r].c}"><i></i>${RAR[r].n}<b>${pct(p)}</b></div>` : "").join("")}</div><button class="kxgo${c < B.p ? " no" : ""}" type="button" data-b="${i}" aria-label="Apri ${B.n} per ${B.p} muuoni">${c < B.p ? `Mancano ${COIN}${num(B.p - c)}` : `Apri ${COIN}${B.p}`}</button></div>`).join("")}</div>
        <p class="kxh">Le casse contengono da una a tre carte, con le probabilità scritte sopra per ogni carta. Un doppione ti restituisce dei muuoni, e dopo tre casse senza novità la successiva ne ha una di sicuro. I muuoni si vincono solo giocando a ${G.n}.</p>`;
      el.querySelectorAll("[data-b]").forEach(b => b.onclick = () => buy(b.dataset.b));
    } else {
      el.innerHTML = Object.entries(G.s).map(([s, n]) => { const L = G.i.filter(i => i.s === s).sort((p, q) => p.r - q.r); return `<h3 class="kxh3">${n}<small>${L.filter(i => x.o[i.id]).length}/${L.length}</small></h3><div class="kxl">${L.map(i => { const h = x.o[i.id], on = h && x.q[s] === i.id, R = RAR[i.r]; return `<div class="kxit${on ? " on" : ""}${h ? "" : " no"}" style="--r:${R.c}">${h ? `<canvas data-i="${i.id}" aria-hidden="true"></canvas>` : '<div class="kxq">?</div>'}<div><h4>${i.n}</h4><div class="kxr"><i></i>${R.n}, ${R.o}</div>${i.e ? `<p class="e">${i.e}</p>` : ""}${h ? `<p>${i.q}</p>` : i.e ? "" : "<p>Ancora chiuso in una cassa.</p>"}</div>${h ? `<button type="button" data-i="${i.id}" aria-pressed="${!!on}">${on ? "In uso, togli" : "Usa"}</button>` : ""}</div>`; }).join("")}</div>`; }).join("") + `<p class="kxh">Puoi usare un oggetto per tipo. Se lo togli torna l'aspetto originale.</p>`;
      el.querySelectorAll("canvas[data-i]").forEach(v => preview(v, G.by[v.dataset.i])); el.querySelectorAll("button[data-i]").forEach(b => b.onclick = () => { SFX("clic"); const id = b.dataset.i; equip(cur, G.by[id]); paint(); const n = root.querySelector(`button[data-i="${id}"]`); if (n) n.focus({ preventScroll: true }); });
    }
    root.querySelector(".kxs").scrollTop = y;
  }
  function buy(b) {
    fresh(); const gift = b === "f", i = gift ? 0 : +b, B = BOXES[i], x = game(cur);
    if (gift) { if (!free(cur)) return paint(); x.f = day(); }
    else { if (coins(cur) < B.p) { SFX("sbagliato", .5); return; } spend(cur, B.p); }
    const got = roll(cur, B); save(); tell(cur); show(i, got);   // prima si salva: chi chiude a metà non perde niente
  }
  function show(i, got) {
    const calm = document.documentElement.classList.contains("noanim") || matchMedia("(prefers-reduced-motion:reduce)").matches, B = BOXES[i]; let n = -1, T = 0, busy = true;
    stage = document.createElement("div"); stage.className = "kxst"; stage.setAttribute("role", "dialog"); stage.setAttribute("aria-label", B.n); for (const e of ["pointerdown", "pointerup", "touchstart", "mousedown"]) stage.addEventListener(e, x => x.stopPropagation(), { passive: true });
    stage.innerHTML = `<div class="ry"></div><div class="bx">${chest(i)}</div><div class="tx" aria-live="polite">Tocca per aprire</div>`; stage.style.setProperty("--r", RAR[got[got.length - 1].it.r].c); document.body.append(stage); const me = stage; stage.tabIndex = -1; stage.focus({ preventScroll: true }); SFX("lab-scatola");
    const wait = (ms, f) => { clearTimeout(T); T = setTimeout(() => { if (stage === me) f(); }, calm ? 0 : ms); };
    const card = () => { n++; if (n >= got.length) return end(); const { it, nw, back: bk } = got[n], R = RAR[it.r]; stage.classList.add("rv"); stage.style.setProperty("--r", R.c); stage.style.setProperty("--rt", RT[it.r]);
      stage.innerHTML = `<div class="ry"></div><div class="cd"><canvas></canvas><h3>${it.n}</h3><div class="rr">${GAMES[it.g].s[it.s]}, ${R.n.toLowerCase()} (${R.o})</div>${it.e ? `<p class="e">${it.e}</p>` : ""}<p>${it.q}</p><span class="nw">${nw ? "Nuovo" : `Doppione: +${bk} ${COIN}`}</span></div><div class="tx">${n + 1 < got.length ? `Tocca per la prossima, ${n + 1} di ${got.length}` : "Tocca per continuare"}</div>`; preview(stage.querySelector("canvas"), it); SFX(it.r > 1 ? "record" : "nightmare-raccolto", it.r > 1 ? .8 : 1); busy = true; wait(260, () => { busy = false; }); };
    const end = () => { const nw = got.filter(o => o.nw).map(o => o.it), c = coins(cur), again = c >= B.p; busy = false; step = null; stage.classList.remove("rv"); stage.style.cursor = "default";
      stage.innerHTML = `<div class="bx op">${chest(i)}</div><div class="tx">${nw.length ? (nw.length === 1 ? "Una novità in collezione" : nw.length + " novità in collezione") : "Solo doppioni: la fortuna è una variabile casuale"}</div><div class="en">${nw.length ? `<button type="button" class="a" data-e="u">${nw.length === 1 ? "Usa subito" : "Usa subito " + nw[nw.length - 1].n}</button>` : ""}${again ? `<button type="button" class="${nw.length ? "" : "a"}" data-e="a">Aprine un'altra, ${B.p} μ</button>` : ""}<button type="button" data-e="x">Torna alle casse</button></div>`;
      stage.querySelectorAll("button").forEach(b => b.onclick = e => { e.stopPropagation(); SFX("clic"); const k = b.dataset.e; unstage(); if (k === "u") { const it = nw[nw.length - 1]; if (game(cur).q[it.s] !== it.id) equip(cur, it); tab = "k"; paint(); } else if (k === "a") buy(String(i)); else paint(); }); stage.querySelector("button").focus({ preventScroll: true }); };
    step = () => { if (busy) return; if (n >= 0) return card(); busy = true; const bx = stage.querySelector(".bx"), tx = stage.querySelector(".tx"); bx.classList.add("sh"); tx.textContent = LAMPI[Math.random() * LAMPI.length | 0] + "…"; SFX("lab-cannone", .5); wait(1150, () => { bx.classList.remove("sh"); bx.classList.add("op"); stage.classList.add("rv"); SFX("lab-lancio"); wait(520, card); }); };
    stage.onclick = e => { e.stopPropagation(); if (step) step(); }; wait(520, () => { busy = false; });
  }
  function unstage() { if (stage) stage.remove(); stage = null; step = null; }
  // la tastiera resta alle casse finché sono aperte: i giochi sotto non ricevono niente
  for (const ty of ["keydown", "keyup", "keypress"]) addEventListener(ty, e => { if (!root) return; e.stopImmediatePropagation(); if (ty !== "keydown") return;
    if (e.key === "Escape") { e.preventDefault(); if (stage) { unstage(); paint(); } else close(); return; }
    if (stage && step && (e.key === " " || e.key === "Enter")) { e.preventDefault(); if (!e.repeat) step(); return; }
    if (e.key === "Tab") { const q = [...(stage || root).querySelectorAll("button")]; if (!q.length) return e.preventDefault(); const k = q.indexOf(document.activeElement); if (k < 0 || e.shiftKey && k === 0 || !e.shiftKey && k === q.length - 1) { e.preventDefault(); q[e.shiftKey ? q.length - 1 : 0].focus(); } } }, true);

  // ------------------------------------------------------------------ pezzi da mettere nei giochi
  function label(b) { const g = b.dataset.g; b.innerHTML = `${chi}${b.dataset.s ? "" : "Casse"}<b>${num(coins(g))}</b>${free(g) ? '<i class="dot" title="Scatola del giorno da aprire"></i>' : ""}`; b.setAttribute("aria-label", `Casse e collezione: hai ${coins(g)} muuoni${free(g) ? ", scatola del giorno da aprire" : ""}`); b.title = "Casse e collezione"; }
  function button(g, o = {}) { const b = document.createElement("button"); b.type = "button"; b.className = "mxcb" + (o.cls ? " " + o.cls : ""); b.dataset.g = g; if (o.small) b.dataset.s = 1; label(b); b.addEventListener("pointerdown", e => e.stopPropagation()); b.addEventListener("click", e => { e.stopPropagation(); open(g, o.done); }); return b; }
  function row(g, n, o) { const d = document.createElement("div"); d.className = "mxcr"; if (n > 0) d.innerHTML = `<span>${COIN}<b>+${n}</b> ${n === 1 ? "muuone" : "muuoni"}</span>`; d.append(button(g, o)); return d; }
  const refresh = g => document.querySelectorAll(`.mxcb[data-g="${g}"]`).forEach(label);
  // moneta disegnata su una tela, per i giochi in cui si raccoglie
  function coin(c, x, y, r, t = 0) { const w = Math.max(.18, Math.abs(Math.cos(t * .003))); c.save(); c.translate(x, y); c.scale(w, 1); c.fillStyle = "#f0ab2e"; c.strokeStyle = "#8a5208"; c.lineWidth = r * .14; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill(); c.stroke(); c.fillStyle = "#ffd976"; c.beginPath(); c.arc(0, 0, r * .72, 0, 6.283); c.fill(); c.fillStyle = "#6b3d04"; c.font = `italic ${r * 1.35}px "Latin Modern",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("μ", 0, r * .38); c.restore(); }
  window.MX_CHEST = { GAMES, BOXES, RAR, ARCO, COIN, coins, earn, eq, val, ab, fit, on, merge, open, close, has: (g, id) => !!((data().g[g] || {}).o || {})[id], isOpen: () => !!root, button, row, refresh, sky, backdrop, coin, art, preview, roll, _reset: () => { at = 0; raw = 0; }, _give: (g, id) => { fresh(); game(g).o[id] = 1; save(); } };
})();
