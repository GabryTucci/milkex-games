/* MILKeX Games: monete, casse e collezione, uguali per tutti i giochi.
   Ogni gioco ha il suo portafoglio di muuoni (μ), le sue casse e i suoi premi: aspetto, sfondi, effetti e abilità.
   Si pagano solo con le monete vinte giocando. Per un gioco nuovo basta una voce in GAMES e qualche chiamata:
   MX_CHEST.earn(gioco, n) · MX_CHEST.button(gioco) · MX_CHEST.row(gioco, n) · MX_CHEST.eq(gioco, spazio) */
(() => {
  if (window.MX_CHEST) return;
  const KEY = "milkex.chest", DEV = "milkex.chest.dev";
  const RAR = [
    { n: "Comune", o: "1s", c: "#7f8aa3", back: 8 }, { n: "Rara", o: "2p", c: "#2f86d0", back: 18 },
    { n: "Epica", o: "3d", c: "#8d55e8", back: 40 }, { n: "Leggendaria", o: "4f", c: "#e08a1c", back: 120 }];
  // odds: probabilità di ogni rarità per ogni carta della cassa
  const BOXES = [
    { id: "schr", n: "Scatola di Schrödinger", p: 80, k: 1, odds: [.72, .235, .04, .005], q: "Finché non la apri, il premio è in sovrapposizione." },
    { id: "fara", n: "Cassa di Faraday", p: 180, k: 2, odds: [.52, .37, .10, .01], q: "Il campo elettrico resta fuori. La fortuna, si spera, dentro." },
    { id: "plan", n: "Scrigno di Planck", p: 400, k: 2, odds: [.22, .50, .25, .03], q: "«Un atto di disperazione»: così Max Planck descrisse la sua ipotesi dei quanti, in una lettera del 1931." },
    { id: "oriz", n: "Cassa dell'orizzonte", p: 800, k: 3, odds: [0, .45, .47, .08], q: "Di solito da un buco nero non esce niente. Stavolta sì, e non è radiazione di Hawking." }];
  const ATTESA = 3;   // giorni fra una leggendaria e la successiva, per ogni gioco: la collezione non si finisce in un pomeriggio, neanche con moltissimi muuoni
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
    mondi: { n: "Mimì e Mumù nel Muultiverso", s: { mucca: "Mimì", mumu: "Mumù", cielo: "Cieli", scia: "Polvere di salto", abil: "Abilità" }, i: [
      ["cometa", "mucca", 0, "Chioma di cometa", "La coda di una cometa non le sta dietro: punta sempre lontano dal Sole.", cow("#e4f6ff", "#aecfe4", "#ffffff", "#3fa7d8", "#2c4f8f")],
      ["pesca", "mucca", 0, "Stato fondamentale", "L'energia più bassa possibile. Dopo pranzo, anche la sua.", cow("#ffe9d6", "#e2bfa0", "#fff8f0", "#e8785a", "#8a4a6a")],
      ["cicogna", "mucca", 1, "Gatta di Everett", "In un ramo ha fatto cadere il vaso. In un altro pure.", cow("#e9e4f2", "#b9b0ca", "#faf8ff", "#4a4460", "#ef9a5a", "gatto")],
      ["cappel", "mucca", 1, "Campana di probabilità", "Quasi sempre vicino alla media, ogni tanto chissà dove.", only("gauss")],
      ["neon", "mucca", 1, "Insegna al neon", "Il neon puro brilla rosso arancio. Gli altri colori sono di altri gas.", cow("#2a1438", "#150820", "#4a2660", "#ff6a3c", "#ff9ad0")],
      ["dirac", "mucca", 2, "Mare di Dirac", "Per spiegare l'antimateria Dirac riempì il vuoto di elettroni. Tutto pieno.", cow("#d2ecff", "#86b4e0", "#f2faff", "#1f4fb0", "#28c0b8", "elica")],
      ["strega3", "mucca", 2, "Azione spettrale", "«Spukhafte Fernwirkung»: così Einstein chiamava l'entanglement, in una lettera a Born.", cow("#ece2ff", "#b7a2ea", "#fcf9ff", "#7dd86a", "#4a34a0", "mago")],
      ["bosone", "mucca", 3, "Rottura di simmetria", "2012, CERN: il bosone di Higgs, cercato per quasi mezzo secolo.", cow("#fff3cc", "#e6c566", "#fffdf0", "#d0457a", "#5a35b4", "corona")],
      ["psi4", "mucca", 3, "Funzione d'onda universale", "Un solo stato per tutto quanto, e nessuno fuori a guardarlo.", cow("#1c1440", "#0c0822", "#40308a", "#7fe8ff", "#ff9ae0", "aureola")],
      ["luna", "mumu", 0, "Polvere di Luna", "Sa di polvere da sparo, dissero gli astronauti. Lei dice di fieno.", cow("#dcdce4", "#a4a4b4", "#f6f6fa", "#8a8a9c", "#54546a")],
      ["ruggine", "mumu", 0, "Ossido di ferro", "Marte è rosso perché è arrugginito.", cow("#f2c8a4", "#c48c64", "#ffe6d0", "#b04a26", "#6a2c22")],
      ["antenna", "mumu", 1, "Piccoli omini verdi", "LGM-1: così Jocelyn Bell e Hewish annotarono per scherzo la prima pulsar, nel 1967.", cow("#dcf6c8", "#a4cc88", "#f4ffe8", "#4aa83a", "#2c5a4a", "elica")],
      ["giove", "mumu", 1, "Grande Macchia Rossa", "Una tempesta più larga della Terra. Dura da secoli e adesso si sta restringendo.", cow("#f4dcc0", "#cda882", "#fff2e2", "#c8502c", "#a8784c")],
      ["cappello", "mumu", 1, "Galassia Sombrero", "M104. Di profilo sembra proprio un cappello, da qui il nome.", only("cilindro")],
      ["anelli", "mumu", 2, "Divisione di Cassini", "Il vuoto fra gli anelli di Saturno che Giovanni Cassini vide nel 1675.", cow("#f8e6b8", "#d0b070", "#fffae4", "#b88a3c", "#6a5a8a", "saturno")],
      ["leavitt", "mumu", 2, "Le candele di Leavitt", "Henrietta Leavitt trovò come misurare le distanze: dal ritmo con cui certe stelle pulsano.", cow("#e2e6ff", "#a6aee0", "#fafbff", "#ffc24a", "#3a3f8a", "laurea")],
      ["nana", "mumu", 3, "Nana bianca", "Un cucchiaino pesa tonnellate. Non dirglielo.", cow("#f2fbff", "#b4d6f0", "#ffffff", "#8fd8ff", "#c4b0ff", "aureola")],
      ["buconero", "mumu", 3, "Orizzonte degli eventi", "Quello che succede oltre l'orizzonte resta oltre l'orizzonte.", cow("#1a1220", "#08050c", "#42304a", "#ff9a3c", "#ffd98a", "corona")],
      ["ambre", "cielo", 0, "Alba su un altro ramo", "Uguale alla nostra, tranne un dettaglio. Buona fortuna a trovarlo.", S("sun", "#2a1440", "#12081c", "#ff8a5c", "#ffd36b")],
      ["schiuma", "cielo", 1, "Schiuma quantistica", "Alla scala di Planck lo spazio potrebbe ribollire. L'idea è di Wheeler.", S("bubble", "#241050", "#0c0620", "#b18cff", "#ff9a5c")],
      ["rete", "cielo", 1, "Ponte di Einstein-Rosen", "1935: due universi, o due punti lontani, cuciti insieme sulla carta.", S("grid", "#0c1a3a", "#050a18", "#ff9a5c", "#8fb8ff")],
      ["fossile", "cielo", 2, "Radiazione fossile", "Penzias e Wilson ripulirono l'antenna dai piccioni. Il rumore restava: era il Big Bang.", S("cmb", "#102048", "#060a1c", "#ff9a5c", "#5ab4ff")],
      ["divora", "cielo", 3, "Buco nero al tramonto", "Di sera è più romantico, di mattina uguale.", S("hole", "#2a0c28", "#080310", "#ff8a4c", "#ffe0a8")],
      ["blu", "scia", 0, "Luce Čerenkov", "Il lampo blu di chi, nell'acqua, va più veloce della luce nell'acqua.", { c: ["#5ab4ff", "#c8f0ff"] }],
      ["oro", "scia", 1, "Oro di stelle", "Buona parte dell'oro nacque dallo scontro di stelle di neutroni.", { c: ["#ffd35c", "#fff0b0"] }],
      ["prisma3", "scia", 3, "Prisma di Newton", "Sette colori, dicono, perché le note erano sette.", { c: ["#ff5f6d", "#ffb347", "#5fe39a", "#5ab4ff", "#a57bff"] }],
      ["guida", "abil", 1, "Relatore gentile", "Risponde alle mail. Entro la settimana. Una specie rara.", 0, "Il primo aiuto di ogni livello è già aperto."],
      ["resto", "abil", 2, "Interessi composti", "«L'ottava meraviglia del mondo»: la frase gira col nome di Einstein, ma nessuno sa dove l'abbia detta.", 0, "Ogni livello finito rende il 20% di muuoni in più."]] },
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
  // seconda serie: solo aspetto, nessun vantaggio in partita
  const sv = (coat, coat2, ...k) => Object.assign(cow(...k), { coat, coat2 }), ar = (f, ...k) => ({ ...S(...k), f });
  const ALTRI = {
    night: [
      ["cartone", "nave", 0, "Modellino di cartone", "In scala 1:1. Quella che si è rimpicciolita è la scadenza.", { h: ["#b08a5a", "#6e5232"], s: "#ecd3a8", g: "230,200,150", a: "#8a6a40", b: "#f3e3c4", f: "255,190,110" }],
      ["voyager", "nave", 1, "Voyager", "Partita nel 1977 con un disco d'oro a bordo. Non ha ancora trovato un giradischi.", { h: ["#dfe3ea", "#7e8796"], s: "#ffffff", g: "255,226,150", a: "#c79a3a", b: "#4a5568", f: "200,225,255" }],
      ["vela", "nave", 2, "Vela solare", "La luce spinge. Poco, ma non si stanca mai: il contrario di te a mezzanotte.", { h: ["#f2d8ff", "#8a5ac0"], s: "#ffffff", g: "230,190,255", a: "#ffcf6a", b: "#ff9ad0", f: "255,230,170" }],
      ["curvat", "nave", 3, "Motore a curvatura", "Miguel Alcubierre, 1994: si sposta lo spazio, non la nave. Manca solo l'energia negativa.", { h: ["#1b2f6e", "#070d26"], s: "#7fe8ff", g: "110,220,255", a: "#4a7dff", b: "#c8f4ff", f: "120,200,255" }],
      ["vento", "cielo", 1, "Vento solare", "Un milione di tonnellate al secondo circa, e il Sole non se ne accorge.", S("aurora", "#0a1530", "#060a1a", "#ff8ac0", "#6fd0ff")],
      ["ligo", "cielo", 2, "Onde gravitazionali", "Settembre 2015: due buchi neri si fondono e LIGO sente lo spazio tremare per la prima volta.", S("grid", "#1a1038", "#070414", "#ff9a5c", "#8fd8ff")],
      ["termica", "cielo", 3, "Morte termica", "Fra moltissimo tempo non succederà più niente. Come il sabato sera prima dello scritto.", S("swirl", "#241026", "#0a0410", "#ff7a4a", "#6a5bd6")],
      ["raggix", "colpi", 2, "Raggi X", "Röntgen li provò sulla mano di sua moglie Anna. Lei non ne fu entusiasta.", { c: "#9dffd0", g: "X" }],
      ["cosmici", "colpi", 3, "Particella Oh-My-God", "Utah, 1991: una sola particella con l'energia di una palla lanciata forte. Il nome è quello vero.", { c: "#ff6fb0", g: "Ω" }]],
    flappy: [
      ["seppia", "mucca", 0, "Vecchia fotografia", "Congresso Solvay, 1927. Lei è in seconda fila, dietro a Dirac. Forse.", cow("#e8d5b0", "#bfa377", "#f8ebd0", "#8a6238", "#5a3d22")],
      ["laguna", "mucca", 1, "Onda di probabilità", "Un po' qui, un po' là, soprattutto a mensa.", cow("#d8fbff", "#9fd4e0", "#f4feff", "#1f9db0", "#2f5fd0")],
      ["pilota", "mucca", 2, "Onda pilota", "De Broglie e Bohm: la particella sa dove andare perché l'onda la guida. Il casco è per sicurezza.", cow("#fff0d8", "#dcc094", "#fffaf0", "#d0457a", "#2f86d0", "elica")],
      ["vuoto", "mucca", 3, "Regina del falso vuoto", "Sembra stabile. È quello che dicono tutti i minimi locali.", cow("#3a1030", "#1c0618", "#7a2a60", "#ffd35c", "#ff6f9f", "corona")],
      ["reticoli", "cielo", 1, "Reticolo di Bravais", "Nello spazio ce ne sono quattordici. Impararli tutti è un'altra storia.", S("hex", "#1f1a44", "#0c0a20", "#9fb8ff", "#ffc27a")],
      ["condens", "cielo", 2, "Condensato", "Bose e Einstein, 1925; il primo gas, 1995. Settant'anni per far raffreddare la minestra.", S("cmb", "#0c2a4a", "#040f20", "#6fe8ff", "#ffffff")],
      ["matriv", "cielo", 3, "Meccanica delle matrici", "Heisenberg la scrisse a Helgoland, dov'era scappato dal raffreddore da fieno.", S("rain", "#1a0f38", "#080414", "#c79aff", "#ffe08a")],
      ["tramonto", "scia", 2, "Diffusione di Rayleigh", "Va come 1/λ⁴: per questo il cielo è blu e il tramonto è rosso.", { c: ["#ff7a5c", "#ffb27a", "#5ab4ff"] }],
      ["interf", "scia", 3, "Frange d'interferenza", "Chiaro, scuro, chiaro, scuro: due strade percorse insieme.", { c: ["#ffffff", "#7a4fd0", "#ffffff", "#7a4fd0", "#ffffff"] }]],
    sid: [
      ["papiro", "mucca", 0, "Papiro di Rhind", "Trentasei secoli fa si risolvevano già frazioni. Si copiava già, anche: lo firmò uno scriba.", cow("#f0dcae", "#c9ac70", "#fff2d2", "#a8662a", "#5a4a2a")],
      ["maiolica", "mucca", 1, "Maiolica di Isfahan", "Piastrelle quasi aperiodiche, cinque secoli prima di Penrose.", cow("#e6f8ff", "#a9d2e4", "#ffffff", "#1f7fc0", "#d9a02c")],
      ["alcubo", "mucca", 2, "Astrologa di corte", "Keplero scriveva oroscopi per arrotondare. Gli stipendi della ricerca, già allora.", cow("#eee2ff", "#bda6e6", "#faf6ff", "#ffb648", "#33308a", "mago")],
      ["hypatia", "mucca", 3, "Cattedra di Alessandria", "Ipazia insegnava matematica e astronomia, e la gente veniva da lontano per ascoltarla.", cow("#fff6dc", "#e0c98e", "#fffdf4", "#c89a2c", "#8a2f5a", "laurea")],
      ["comete", "cielo", 1, "Ritorno di Halley", "Halley ne previde il ritorno e non fece in tempo a vederlo. La prossima è nel 2061.", S("aurora", "#0a1030", "#050818", "#bfe6ff", "#ffd9a0")],
      ["prospett", "cielo", 2, "Prospettiva centrale", "Brunelleschi la dimostrò a Firenze con uno specchio e un buco in una tavoletta.", S("sun", "#4a2a1a", "#1c0e08", "#ff9a5c", "#ffe2a6")],
      ["sfere", "cielo", 3, "Musica delle sfere", "Per i pitagorici i pianeti suonavano. Nel vuoto nessuno può smentirli.", S("wave", "#2a1a08", "#100904", "#ffd36b", "#c4a8ff")],
      ["vapore", "tocco", 2, "Sbuffi di vapore", "Sadi Carnot aveva ventott'anni quando capì che cosa può fare una macchina termica, e che cosa no.", { c: ["#ffffff", "#d8e6f0", "#ffcf9a"], g: "°" }],
      ["dadi", "tocco", 3, "Dadi del cavaliere", "Il cavaliere de Méré perdeva ai dadi e scrisse a Pascal. Nacque la probabilità.", { c: ["#ffffff", "#ff8a5c", "#ffd36b", "#8fd8ff"], g: "⚀⚁⚂⚃⚄⚅" }]],
    fight: [
      ["creta", "manto", 0, "Creta da scultura", "Deformazione plastica: dopo il primo gancio non si torna indietro.", { fur: ["#d8b49a", "#a07a60"], spots: ["#8a4f38", "#f0dccb"] }],
      ["oceano", "manto", 1, "Fossa delle Marianne", "Undici chilometri d'acqua sopra la testa: più di mille atmosfere. Un pugno è niente.", { fur: ["#7fb8d8", "#3f7a9e"], spots: ["#123a5a", "#bff0ff"] }],
      ["magma", "manto", 2, "Basalto e lava", "Fuori fredda, dentro milleduecento gradi.", { fur: ["#6a4a48", "#3a2224"], spots: ["#ff6a2c", "#ffc65a"] }],
      ["opale", "manto", 3, "Opale nobile", "I colori non sono un pigmento: è luce che si piega fra sferette di silice.", { fur: ["#f4f0ff", "#b8c8e8"], spots: ["#ff9ad0", "#7fe8d8"] }],
      ["padova", "arena", 1, "Teatro anatomico", "Padova, fine Cinquecento: posti in piedi, ottima visuale, spettacolo non per tutti.", ar(["#6a4a2c", "#4e351f", "#d9a566"], "sun", "#2e1a10", "#140a06", "#d98a4a", "#ffdca0")],
      ["aurorak", "arena", 2, "Stazione polare", "Meno ottanta, sei mesi di notte. Il pubblico tifa per scaldarsi.", ar(["#c8dcec", "#9fbcd4", "#5ff0c0"], "aurora", "#0a2038", "#061020", "#5ff0c0", "#8f7bff")],
      ["fluttua", "arena", 3, "Schiuma quantistica", "Wheeler immaginava che lo spazio, da vicinissimo, ribollisse. Attenta a dove metti gli zoccoli.", ar(["#3a2a66", "#281c4a", "#8fd8ff"], "bubble", "#1c1040", "#080418", "#b98cff", "#7fe0ff")],
      ["entrop", "colpi", 2, "Entropia crescente", "Ogni colpo aumenta il disordine dell'universo. Soprattutto della tua avversaria.", { c: "#b8ff5f" }],
      ["fissione", "colpi", 3, "Reazione a catena", "Chicago, 1942: la prima controllata fu sotto le tribune di uno stadio.", { c: "#ff8a2c" }]],
    chess: [
      ["terracotta", "pezzi", 0, "Terracotta", "Cotta a novecento gradi. Le tue aperture, un po' meno.", [{ f: "#f3c9a4", d: "#cf9468", s: "#4a2412", a: "#9a3f1c", b: "#a85a34" }, { f: "#8a3f28", d: "#642a1a", s: "#260d06", a: "#ffd9a8", b: "#f0b48a" }]],
      ["giada", "pezzi", 1, "Giada e corallo", "Uno è un silicato, l'altro l'ha costruito un animale. Pari e patta.", [{ f: "#ffe2d6", d: "#f0b09a", s: "#5a1f14", a: "#d0452f", b: "#e07a5f" }, { f: "#2f7a5c", d: "#1d553f", s: "#08241a", a: "#d8ffe6", b: "#a8e8c4" }]],
      ["turing", "pezzi", 2, "Macchina di Turing", "Alan Turing scrisse un programma per gli scacchi prima che ci fosse un computer capace di eseguirlo. Lo eseguì lui, a mano.", [{ f: "#d8ffd0", d: "#9ad68c", s: "#0f3310", a: "#1f8a2c", b: "#4aa84a" }, { f: "#1c2a20", d: "#101a14", s: "#030805", a: "#6fff8a", b: "#4dd96a" }]],
      ["nebul", "pezzi", 3, "Stelle e materia oscura", "Gli scuri sono cinque volte più numerosi, secondo le ultime misure. Sulla scacchiera, per fortuna, sedici.", [{ f: "#fff4c8", d: "#ffc96a", s: "#5a2c04", a: "#ff7a3c", b: "#ff9a4c" }, { f: "#3a1f6e", d: "#22104a", s: "#0a0420", a: "#c4a8ff", b: "#ff8ad8" }]],
      ["ardesia", "scacch", 1, "Ardesia", "Metamorfica: era fango, poi la pressione. Capita anche in finale di partita.", ["#c4ccd8", "#4a5870"]],
      ["ametista", "scacch", 2, "Ametista", "Quarzo con un po' di ferro. I greci la credevano un rimedio contro la sbornia.", ["#eadcff", "#6a3fae"]],
      ["escher", "cielo", 1, "Piano iperbolico", "Coxeter spiegò la geometria a Escher, che disse di non averci capito niente. Poi la disegnò.", S("hex", "#3a2410", "#180e06", "#ffcf8a", "#ff8a5c")],
      ["zugzw", "cielo", 2, "Teorema di Zermelo", "1913: in un gioco come gli scacchi, uno dei due può vincere sempre, oppure entrambi pattano. Quale, non si sa.", S("grid", "#12302c", "#061412", "#8ff0c4", "#ffd35c")],
      ["mosaico", "cielo", 3, "Partita immortale", "Londra, 1851: Anderssen sacrificò quasi tutto e vinse. Bilancio energetico discutibile.", S("sun", "#3a0f2a", "#12040e", "#ff5f7f", "#ffe08a")]],
    muule: [
      ["petri", "oggetti", 0, "Capsule di Petri", "Julius Petri aggiunse un coperchio di vetro. A volte la scienza è questo.", { o: "#1f2b26", b: '<circle cx="50" cy="50" r="46" fill="#e4f6e6" stroke="#7fb08a" stroke-width="4"/><circle cx="50" cy="50" r="40" fill="none" stroke="#ffffff" stroke-width="3"/>' }],
      ["francob", "oggetti", 1, "Francobolli", "«Tutta la scienza è o fisica o collezione di francobolli.» Attribuita a Rutherford, che poi vinse il Nobel per la chimica.", { o: "#2a1d3a", b: '<rect x="6" y="6" width="88" height="88" fill="#fff8ea" stroke="#d08a5c" stroke-width="5" stroke-dasharray="7 5"/>' }],
      ["benzol", "oggetti", 2, "Anelli aromatici", "Sei atomi di carbonio in cerchio, e gli elettroni di tutti.", { o: "#12283a", b: '<path d="M50 3l41 23.500v47L50 97 9 73.500v-47z" fill="#c8ecff" stroke="#2f86d0" stroke-width="5"/>' }],
      ["reliquie", "oggetti", 3, "Gocce d'ambra", "Resina di decine di milioni di anni fa. Dentro, ogni tanto, una zanzara con cattive idee.", { o: "#4a2204", b: '<path d="M50 3C78 22 95 42 95 62C95 84 75 97 50 97S5 84 5 62C5 42 22 22 50 3z" fill="#ffb93c" stroke="#a85a0c" stroke-width="5"/><ellipse cx="34" cy="50" rx="7" ry="14" transform="rotate(28 34 50)" fill="#fff" opacity=".55"/>' }],
      ["cobaltina", "mucca", 1, "Indicatore di umidità", "Il cloruro di cobalto è blu all'asciutto e rosa quando piove. Come lei.", cow("#dfe9ff", "#a8b9ea", "#f6f9ff", "#ff8ab0", "#2f4fc0")],
      ["alchim", "mucca", 2, "Vapori di iodio", "Dal solido al gas senza passare dal liquido. Viola, e molto scenografico.", cow("#efdcff", "#b996dc", "#fbf4ff", "#a03fd0", "#4a1f6e", "mago")],
      ["ossidiana", "mucca", 3, "Ossidiana", "Vetro di vulcano: si raffreddò troppo in fretta per diventare cristallo.", cow("#262032", "#120e1a", "#5a4f70", "#ff9a4c", "#7fe0d0", "aureola")],
      ["cristall", "cielo", 2, "Quasicristalli", "Dan Shechtman li vide nel 1982 e gli dissero di ristudiare il manuale. Nobel 2011.", S("hex", "#10304a", "#06121e", "#7fe8ff", "#ff9ad0")],
      ["vita", "cielo", 3, "Fumarole abissali", "Buio, trecento gradi, zolfo. C'è chi pensa che la vita sia cominciata così.", S("sun", "#06262c", "#020c10", "#ff7a3c", "#7ff0dc")]],
    surv: [
      ["tuta", "mucca", 0, "Turno in laboratorio", "Occhiali, camice, capelli raccolti. Il cartello lo dice da sempre.", sv("#8fc4e8", "#4a86b0", "#fbf7ef", "#e7dccb", "#fffdf8", "#4aa3d8", "#5a6b7a", "occhiali")],
      ["gaussm", "mucca", 1, "Coda della distribuzione", "Oltre tre sigma: quasi nessuno ci arriva, e chi ci arriva fa rumore.", sv("#ef7d3a", "#a8481a", "#fff0e0", "#dcc0a0", "#fffaf4", "#ef7d3a", "#2f6fd0", "gauss")],
      ["elettr", "mucca", 2, "Gabbia di Faraday", "I fulmini fuori, lei dentro, con la merenda.", sv("#5a6b8a", "#ffd35c", "#e4ecff", "#a9b9dc", "#fafcff", "#5fd8ff", "#3a4a8a", "elica")],
      ["corona2", "mucca", 3, "Sovrana dell'infinito", "Cantor dimostrò che alcuni infiniti sono più grandi di altri. Le ondate, per esempio.", sv("#a01f3a", "#ffd35c", "#fff4d8", "#dcc07a", "#fffdf2", "#d0457a", "#c98a17", "corona")],
      ["anello", "mucca", 3, "Toro topologico", "Per un topologo una tazza e una ciambella sono la stessa cosa. Lei è un'altra specie di toro.", sv("#1f8f8a", "#ffb648", "#dffcf6", "#9fd8cc", "#f6fffc", "#ff8a4c", "#1f6f6a", "saturno")],
      ["infrar", "colpi", 1, "Infrarosso", "William Herschel lo trovò nel 1800 con un termometro messo appena oltre il rosso.", { c: "#ff5a4a" }],
      ["smerald", "colpi", 2, "Laser verde", "532 nanometri: di solito è un infrarosso a cui hanno raddoppiato la frequenza.", { c: "#5fff8a" }],
      ["maser", "colpi", 2, "Maser", "Il fratello maggiore del laser: microonde invece della luce, sette anni prima.", { c: "#ff9af0" }],
      ["assiale", "colpi", 3, "Getto relativistico", "Alcuni buchi neri sparano materia quasi alla velocità della luce. Tu hai lo stesso piano.", { c: "#bfa0ff" }]],
    kart: [
      ["ruggine", "livrea", 0, "Ossido di ferro", "4 Fe + 3 O₂ → 2 Fe₂O₃. Il meccanico la chiama ruggine.", { k: ["#a8542c", "#e8c49a", "#5a2a14"] }],
      ["zebra", "livrea", 1, "Strisce di Turing", "Turing spiegò con due equazioni come nascono le macchie degli animali.", { k: ["#f4f4f8", "#1d1a26", "#ff8a4c"] }],
      ["bario", "livrea", 2, "Saggio alla fiamma", "Verde bario, rosso litio, giallo sodio: la chimica fa anche i fuochi d'artificio.", { k: ["#3fae6a", "#ffe27a", "#d6323f"] }],
      ["vuotok", "livrea", 3, "Nero assoluto", "Certi strati di nanotubi assorbono oltre il 99,9% della luce. Parcheggiala con attenzione.", { k: ["#0a0810", "#3a3450", "#7f6fff"] }],
      ["polare", "mucca", 1, "Collaudo in galleria del vento", "Consideriamo una mucca sferica. Poi misuriamola davvero.", { f: "#eef7ff", s1: "#5ab4ff", s2: "#33507a", coat: "#5ab4ff", coat2: "#ffffff", hat: "elica" }],
      ["felina", "mucca", 2, "Gatto che cade", "Atterra sempre in piedi, e conserva pure il momento angolare. È stato pubblicato.", { f: "#ffe6c8", s1: "#e08a3c", s2: "#7a4a22", coat: "#7a4a22", coat2: "#ffcf8a", hat: "gatto" }],
      ["zarina", "mucca", 3, "Prima al traguardo", "Emmy Noether: a ogni simmetria una legge di conservazione. A ogni curva, un sorpasso.", { f: "#2b2145", s1: "#7fe0ff", s2: "#ffd35c", coat: "#2f5fd0", coat2: "#ffd35c", hat: "corona" }],
      ["foglia", "scia", 2, "Fluorescenza", "Assorbe un colore, ne restituisce un altro. La differenza la tiene per sé.", { c: "#8dff5a" }],
      ["quasar", "scia", 3, "Quasar", "Così luminosi che li scambiarono per stelle. Stavano a miliardi di anni luce.", { c: "#c8a8ff" }]],
    lab: [
      ["biscotto", "mucca", 0, "Moto browniano", "Einstein lo spiegò nel 1905. Quello del biscotto nel latte resta da studiare.", cow("#f0d9b8", "#c4a578", "#fff0d8", "#7a4a2a", "#b8743c")],
      ["ottica", "mucca", 1, "Angolo di Brewster", "A quell'angolo il riflesso è tutto polarizzato. E gli occhiali da sole servono a qualcosa.", cow("#fff4e6", "#dcc8ac", "#fffdf8", "#2fa8a0", "#e0567a", "occhiali")],
      ["tesla2", "mucca", 2, "Corrente alternata", "Un po' va, un po' torna, cinquanta volte al secondo.", cow("#e8f0ff", "#aebfe6", "#fafcff", "#ffd13c", "#3f4fd0", "cuffie")],
      ["bosonica", "mucca", 3, "Sua Eccellenza il gravitone", "Previsto, cercato, mai visto. Riceve solo su appuntamento.", cow("#1b2a3a", "#0c141e", "#3f6080", "#7fffd8", "#ffb04c", "cilindro")],
      ["pendolo", "cielo", 1, "Pendolo di Foucault", "Parigi, 1851: «Siete invitati a veder girare la Terra».", S("wave", "#2a2410", "#100c06", "#ffd98a", "#8fc4ff")],
      ["tokamak", "cielo", 2, "Dentro il tokamak", "Plasma a oltre cento milioni di gradi, tenuto fermo da un campo magnetico e da molta pazienza.", S("swirl", "#3a0f3a", "#120414", "#ff7ad0", "#8fd8ff")],
      ["strighe", "cielo", 3, "Undici dimensioni", "Quattro le vediamo, le altre sarebbero arrotolate. Cercale dietro il divano.", S("grid", "#2a0f3a", "#0c0414", "#ff8ad8", "#8fffe0")],
      ["fosforo", "raggio", 2, "Fosforescenza", "Continua a brillare anche quando hai spento la luce. Come le domande sbagliate dell'orale.", { c: "#7dffb0" }],
      ["hawking", "raggio", 3, "Radiazione di Hawking", "Anche i buchi neri evaporano, con molta calma.", { c: "#ffd9a0" }]] };
  for (const g in ALTRI) GAMES[g].i.push(...ALTRI[g]);
  // a che cosa serve ogni tipo di oggetto: si legge nella collezione e sulla carta appena trovata
  const SERVE = { night: { nave: "Cambia la tua navicella", cielo: "Cambia lo sfondo della partita", colpi: "Cambia il colore dei tuoi colpi" },
    flappy: { mucca: "Cambia l'aspetto di Mimì", cielo: "Cambia lo sfondo del volo", scia: "Cambia la scia che Mimì lascia dietro" },
    sid: { mucca: "Cambia l'aspetto della mucca", cielo: "Cambia il cielo sopra di lei", tocco: "Cambia le scintille quando tocchi" },
    fight: { manto: "Cambia il mantello della tua mucca", arena: "Cambia l'arena dei combattimenti", colpi: "Cambia il colore dei tuoi colpi" },
    chess: { pezzi: "Cambia i pezzi", scacch: "Cambia le caselle della scacchiera", cielo: "Cambia lo sfondo intorno alla scacchiera" },
    mondi: { mucca: "Cambia l'aspetto di Mimì", mumu: "Cambia l'aspetto di Mumù", cielo: "Cambia il cielo di tutti gli universi", scia: "Cambia il colore della polvere quando salti" },
    muule: { oggetti: "Cambia la forma degli oggetti da combinare", mucca: "Cambia l'aspetto di Mimì e Mumù", cielo: "Cambia lo sfondo dei livelli" },
    surv: { mucca: "Cambia l'aspetto della tua mucca", notte: "Cambia i colori della notte", colpi: "Cambia il colore del raggio laser" },
    kart: { livrea: "Cambia i colori del kart", mucca: "Cambia casco e tuta", scia: "Cambia la scia delle derapate", pista: "Aggiunge una pista da scegliere prima della gara" },
    lab: { mucca: "Cambia l'aspetto di Mimì e Mumù", cielo: "Cambia lo sfondo del laboratorio", raggio: "Cambia il colore di raggi e scie" } };
  const serve = (g, s) => s === "abil" ? "Ti aiuta in partita: conta solo quella in uso" : SERVE[g][s];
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
  const game = g => { const d = data(), x = d.g[g] || (d.g[g] = {}), z = { e: {}, s: {}, o: {}, q: {}, qa: 0, f: "", d: 0, l: 0 }; for (const k in z) if (x[k] == null) x[k] = z[k]; return x; };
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
      M.g[g] = { e: mx(p.e, q.e), s: mx(p.s, q.s), o: mx(p.o, q.o), q: w.q || {}, qa: w.qa || 0, f: (p.f || "") > (q.f || "") ? p.f : q.f || "", d: Math.min(p.d || 0, q.d || 0), l: Math.max(p.l || 0, q.l || 0) }; }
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

  // giorni che mancano alla prossima leggendaria possibile (0: può già uscire), e probabilità vere di una cassa in questo momento
  const oggi = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const attesa = g => { const x = game(g), o = oggi(); if (x.l > o) x.l = o; return x.l ? Math.max(0, ATTESA - (o - x.l)) : 0; };
  const odds = (g, B) => attesa(g) ? [B.odds[0], B.odds[1], B.odds[2] + B.odds[3], 0] : B.odds;
  function roll(g, B) {
    const x = game(g), L = GAMES[g].i, out = [], had = i => x.o[i.id] || out.some(o => o.it === i); let any = false;
    for (let c = 0; c < B.k; c++) {
      let u = Math.random(), r = 0; for (; r < 3; r++) { if (u < B.odds[r]) break; u -= B.odds[r]; }
      if (r === 3) { if (attesa(g)) r = 2; else x.l = oggi(); }
      const news = L.filter(i => !had(i)); let P = L.filter(i => i.r === r && !out.some(o => o.it === i));
      // dopo sei casse senza niente di nuovo, la prossima carta è nuova di sicuro: mai una leggendaria, quella va trovata
      const news3 = news.filter(i => i.r < 3); if (r < 3 && (x.d || 0) >= 6 && !any && news3.length) { const m = Math.min(...news3.map(i => Math.abs(i.r - r))); P = news3.filter(i => Math.abs(i.r - r) === m); }
      if (r === 3 && P.some(i => !had(i))) P = P.filter(i => !had(i));   // una leggendaria non esce doppia finché ne manca un'altra
      if (!P.length) P = L.filter(i => i.r < 3 && !out.some(o => o.it === i));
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

  // ------------------------------------------------------------------ anteprime
  const art = {};   // ogni gioco può disegnare le sue anteprime: art[gioco](tela 2D, premio, lato) → true se l'ha fatto
  const POSE = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 };
  const GLY = { matricola: "+400", merito: "+10%", appunti: "7 · q", lode: "30 L", ripasso: "5 s", plastica: "×1,4", fortuna: "P(A)", doppio: "4 ♥", zero: "½ħω", sottile: "r → 0", larghi: "L²", mondi: "|Ψ⟩", mente: "×1,5", insonne: "∫ dt", bagno: "90 s", giganti: "+10%", scaldo: "Q", spinta: "Δp", rigen: "+5/s", fenice: "γ", quanto: "+ħω", quinta: "5 D", fotoel: "+2ħω", unific: "∀x", mossa: "+1", taratura: "±σ", due: "+2", enzima: "+5", borsa: "×1,5", lungo: "τ", raffica: "2 γ", fionda: "Δv", kfluido: "η = 0", kinerzia: "I = mr²", kquanti: "5 ħω", kadiab: "×1,3", kgluone: "g g", guida: "1° ↗", resto: "eˣ" };
  const ARCO = ["#ff5f6d", "#ffb347", "#ffe66b", "#5fe39a", "#5ab4ff", "#a57bff"];
  function preview(cv, it) {
    const s = 88, d = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = s * d; const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.save(); c.beginPath(); c.roundRect(0, 0, s, s, 16); c.clip();
    const v = it.v, col = RAR[it.r].c; let done = false;
    if (it.s === "cielo" || it.s === "arena") { sky(c, s, s, v, 21); if (v.f) { c.fillStyle = v.f[0]; c.fillRect(0, s * .78, s, s * .22); c.fillStyle = v.f[1]; for (let i = 0; i < 6; i += 2) c.fillRect(i * s / 6, s * .78, s / 6, s * .11), c.fillRect((i + 1) * s / 6, s * .89, s / 6, s * .11); c.fillStyle = v.f[2]; c.fillRect(0, s * .775, s, 1.5); } done = true; }
    else { const g = c.createRadialGradient(s * .5, s * .4, 4, s * .5, s * .5, s * .75); g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#e9dff5"); c.fillStyle = g; c.fillRect(0, 0, s, s); c.strokeStyle = "rgba(122,79,208,.1)"; c.lineWidth = 1; for (let i = 11; i < s; i += 11) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, s); c.moveTo(0, i); c.lineTo(s, i); c.stroke(); } }
    c.save(); try { if (!done && art[it.g]) done = art[it.g](c, it, s) === true; } catch { } c.restore();
    if (!done && it.s === "mucca" && window.MX_COW) { c.save(); c.translate(s * .46, s * .88); c.scale(1.28, 1.28); try { window.MX_COW.draw(c, 1200, POSE, false, v); } catch { } c.restore(); done = true; }
    if (!done && it.s === "mumu" && window.MX_COW && window.MX_COW.mumu) { c.save(); c.translate(s * .45, s * .9); c.scale(1.2, 1.2); try { window.MX_COW.mumu(c, 1200, POSE, v); } catch { } c.restore(); done = true; }
    if (!done && it.s === "abil") { c.fillStyle = col; const t = GLY[it.id] || "?"; let z = 34; do { c.font = `italic ${z}px "Latin Modern","CMU Serif",Georgia,serif`; z -= 2; } while (z > 12 && c.measureText(t).width > s - 18); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, s / 2, s / 2 + 1); done = true; }
    if (!done && v && v.c) { c.fillStyle = "#17102a"; c.fillRect(0, 0, s, s); const C = v.c === "arco" ? ARCO : [].concat(v.c); c.lineCap = "round"; C.forEach((k, i) => { c.strokeStyle = k; c.lineWidth = C.length > 3 ? 4 : 5; c.beginPath(); for (let x = 8; x <= s - 8; x += 2) c.lineTo(x, s * .5 + Math.sin(x * .14 + i * .5) * 12 * Math.sin((x - 8) / (s - 16) * 3.14) + (i - (C.length - 1) / 2) * 6); c.stroke(); }); if (v.g) { c.fillStyle = "#fff"; c.font = 'italic 24px "Latin Modern",Georgia,serif'; c.textAlign = "center"; c.fillText([...v.g].slice(0, 3).join(" "), s / 2, s * .92); } }
    c.restore();
  }

  // ------------------------------------------------------------------ stile
  const css = document.createElement("style");
  css.textContent = `
/* casse e collezione: schermata di MILKeX, segue il tema (i colori --g-* vengono da milk-gui3d.js). Colonne e righe divise da un filo, niente riquadri; un solo tasto pieno, quello del regalo.
   L'apertura (.kxst) è una scena del gioco e resta scura */
.kxst{--k-pan:#1d1533;--k-ink:#f4eefc;--k-2:#d9cdf5;--k-mut:#b3a6d0;--k-line:#55438a;--k-dk:#140c1e;--k-btn:#3a2a66;--k-go:#e8742f;--k-gold:#ffd35c}
.kx{--bg:#f6f1e8;position:fixed;inset:0;z-index:9500;background:var(--bg);color:var(--g-tx);display:flex;flex-direction:column;font:400 14px/1.5 "Geist",system-ui,sans-serif;cursor:default;touch-action:manipulation;-webkit-tap-highlight-color:transparent;animation:kxIn .2s ease}:root[data-theme="dark"] .kx{--bg:#100c1b}
.kx .kxw2{margin:0 0 16px;max-width:64ch;color:var(--ink-2);text-wrap:pretty}.kx .kxw2 button{border:0;background:none;padding:0;font:inherit;font-weight:500;color:var(--ink);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.kx .kxc0{padding:0 0 16px;border-bottom:1px solid var(--g-fil)}.kx .kxc0 p{margin:0 0 12px;max-width:64ch;color:var(--ink-2);text-wrap:pretty}.kx .kxc0 p b{font-weight:500;color:var(--ink)}.kx .kxc0 h3{margin:16px 0 8px;font:500 14px/1.4 "Geist",system-ui,sans-serif;color:var(--ink)}
.kx .kxc0 dl{margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px 16px}.kx .kxc0 dt{font-size:12.5px;color:var(--ink-2)}.kx .kxc0 dd{margin:0;font-weight:500;color:var(--ink)}.kx .kxc0 dd.no{font-weight:400;color:var(--ink-2)}
.kx .kxpr{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13.5px;color:var(--ink-2)}.kx .kxpr span{display:inline-flex;align-items:center;gap:6px}.kx .kxpr i{width:8px;height:8px;background:var(--r)}.kx .kxpr b{font-weight:500;color:var(--ink)}.kx .kxsv{margin:0 0 8px;color:var(--ink-2)}
@keyframes kxIn{from{opacity:0}}
.kx[hidden]{display:none}.kx *,.kxst *{box-sizing:border-box}.kx button,.kxst button{font:inherit;color:inherit;cursor:pointer;margin:0;border-radius:0}.kxst button:focus-visible{outline:2px solid #fff;outline-offset:3px}.kx button:focus-visible{outline:2px solid var(--g-pur);outline-offset:2px}
.kxpx{display:inline-block;image-rendering:pixelated;vertical-align:middle;max-width:100%}
.kx .kxt{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) 8px calc(8px + env(safe-area-inset-left));border-bottom:1px solid var(--g-fil)}
.kx .kxt h2{margin:0;flex:1;min-width:0;font:600 21px/1.25 "Geist",sans-serif}.kx .kxt h2 small{display:block;font:400 12px/1.4 "Geist",sans-serif;color:var(--g-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kx .kxb{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border:0;border-radius:8px;background:none;color:var(--g-2)}
.kx .kxw{display:inline-flex;align-items:center;gap:8px;flex:none;font:500 16px "Geist Mono",monospace;font-variant-numeric:tabular-nums}
.mxcoin{width:20px;height:20px;flex:none;vertical-align:-4px}
.kx .kxn{display:flex;gap:24px;padding:0 calc(16px + env(safe-area-inset-right)) 0 calc(16px + env(safe-area-inset-left));border-bottom:1px solid var(--g-fil)}.kx .kxn button{min-height:44px;padding:0;border:0;background:none;color:var(--g-2)}.kx .kxn button.on{color:var(--g-tx);font-weight:500;box-shadow:inset 0 -3px 0 var(--g-pur)}
.kx .kxs{flex:1;overflow:hidden auto;overscroll-behavior:contain;padding:16px calc(16px + env(safe-area-inset-right)) calc(24px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left))}.kx .kxi{max-width:1080px;margin:0 auto}
.kx .kxv{display:block;height:176px;overflow:hidden;position:relative;border-radius:8px;background:#171029}.kx .kxv canvas{position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated}
.kx .kxgo,.kx .kxit button{display:inline-flex;gap:8px;align-items:center;justify-content:center;min-height:36px;padding:0 16px;border:1px solid var(--g-fil);border-radius:8px;background:var(--g-pan);font-weight:500;white-space:nowrap}
.kx .kxgo[data-b=f]{min-height:44px;padding:0 24px;border-color:transparent;background:var(--g-go);color:var(--g-got);box-shadow:inset 0 -3px 0 var(--g-key)}
.kx .kxgo.no{background:none;color:var(--g-mut);cursor:default}.kx button:not(.no):active{transform:translateY(1px)}
@media (hover:hover){.kx .kxb:hover,.kx .kxgo:not(.no):hover,.kx .kxit button:hover{background:var(--g-hov)}.kx .kxgo[data-b=f]:hover{background:var(--g-goh)}}
.kx .kxf{display:flex;align-items:center;gap:16px;padding-bottom:16px;margin-bottom:16px;border-bottom:1px solid var(--g-fil)}.kx .kxf .kxv{flex:none;width:148px;height:104px}.kx .kxf>div{flex:1;min-width:0}.kx .kxf b{display:block;font-size:16px;font-weight:500}.kx .kxf div span{color:var(--g-2)}
.kx .kxg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.kx .kxc{display:flex;flex-direction:column;padding:0 16px;border-left:1px solid var(--g-fil)}.kx .kxc:first-child{border-left:0;padding-left:0}.kx .kxc:last-child{padding-right:0}
.kx .kxc h3{margin:12px 0 0;font-size:16px;font-weight:500;line-height:1.3}.kx .kxc p{margin:4px 0 12px;color:var(--g-2);flex:1}
.kx .kxm{display:flex;height:10px;margin:0 0 8px;-webkit-mask:repeating-linear-gradient(90deg,#000 0 4px,transparent 0 6px);mask:repeating-linear-gradient(90deg,#000 0 4px,transparent 0 6px)}.kx .kxm i{background:var(--r)}
.kx .kxo{display:grid;gap:2px;margin:0 0 16px;min-height:92px;align-content:start}.kx .kxo div{display:flex;align-items:center;gap:8px;color:var(--g-2)}.kx .kxo i{width:8px;height:8px;background:var(--r)}.kx .kxo b{margin-left:auto;font:400 13px "Geist Mono",monospace;color:var(--g-tx)}
.kx .kxh{color:var(--g-mut);max-width:68ch;margin:24px 0 0}
.kx .kxh3{display:flex;align-items:baseline;gap:8px;margin:24px 0 0;padding-bottom:8px;border-bottom:1px solid var(--g-fil);font-size:16px;font-weight:600}.kx .kxh3:first-child{margin-top:0}.kx .kxh3 small{font:400 13px "Geist Mono",monospace;color:var(--g-mut)}
.kx .kxl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));column-gap:24px}
.kx .kxit{display:grid;grid-template-columns:72px 1fr;gap:4px 16px;align-items:start;padding:12px 8px;min-width:0;border-bottom:1px solid var(--g-fil)}.kx .kxit.on{background:var(--g-soft);box-shadow:inset 3px 0 0 var(--g-pur)}
.kx .kxit canvas[data-i],.kx .kxit .kxq{width:72px;height:72px;grid-row:1/3;border-radius:8px;box-shadow:inset 0 -3px 0 var(--r)}.kx .kxit canvas[data-i]{border-bottom:3px solid var(--r)}.kx .kxit .kxq{display:grid;place-items:center;background:var(--g-hov);color:var(--g-mut);font-size:28px}
.kx .kxit h4{margin:0;font-weight:500;font-size:14px;line-height:1.4}.kx .kxr{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--g-mut)}.kx .kxr i{width:8px;height:8px;background:var(--r)}
.kx .kxit p{margin:4px 0 0;color:var(--g-2)}.kx .kxit p.e{color:var(--g-tx)}
.kx .kxit button{justify-self:start;margin-top:4px}
@media (max-width:900px){.kx .kxg{grid-template-columns:1fr 1fr;column-gap:24px}.kx .kxc,.kx .kxc:first-child,.kx .kxc:last-child{display:grid;grid-template-columns:112px minmax(0,1fr);grid-template-rows:repeat(4,auto) 1fr;column-gap:16px;align-items:start;padding:16px 0;border:0;border-bottom:1px solid var(--g-fil)}.kx .kxc>*{grid-column:2}.kx .kxc .kxv{grid-area:1/1/6/2;height:128px}.kx .kxc h3{margin:0}.kx .kxo{min-height:0}.kx .kxc .kxgo{align-self:end}}
@media (max-width:620px){.kx .kxg{grid-template-columns:minmax(0,1fr)}.kx .kxc:first-child{padding-top:0}
  .kx .kxf{flex-wrap:wrap;gap:12px 16px}.kx .kxf .kxv{width:112px;height:96px}.kx .kxgo[data-b=f]{flex:1 0 100%}}
@media (pointer:coarse){.kx .kxgo,.kx .kxit button{min-height:44px}}
.kxst{position:fixed;inset:0;z-index:9600;overflow:hidden;color:#f4eefc;background:#0d0718;font:400 15px/1.45 "Geist",system-ui,sans-serif;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.kxst .sc{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.kxst .ui{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:16px;padding:calc(16px + env(safe-area-inset-top)) 16px calc(26px + env(safe-area-inset-bottom));overflow:auto}
.kxst .tx{text-align:center;min-height:22px;flex:none}.kxst .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.kxst .cd{width:min(340px,88vw);margin:auto auto 0;flex:none;padding:18px 18px 16px;text-align:center;background:var(--k-pan);box-shadow:0 0 0 4px var(--r),0 0 0 8px var(--k-dk),8px 16px 0 8px rgba(0,0,0,.4);animation:kxCard .22s steps(4)}.kxst .cd+.tx{margin-bottom:auto}
@keyframes kxCard{from{transform:scale(.8);filter:brightness(3)}}
.kxst .cd>canvas:first-child{width:132px;height:132px;display:block;margin:0 auto 14px;box-shadow:0 0 0 2px var(--k-dk),0 0 0 4px var(--r)}.kxst .cd h3{margin:0 0 6px;font-size:0}.kxst .cd .rr{font-weight:500;font-size:14px;color:var(--rt)}.kxst .cd p{margin:9px 0 0;font-size:14.500px;color:var(--k-2)}.kxst .cd p.e{color:#fff;font-weight:500}
.kxst .cd .nw{display:inline-block;margin-top:12px;padding:5px 12px;font-size:13.500px;font-weight:500;background:var(--k-dk);color:var(--k-gold);box-shadow:inset 0 0 0 2px var(--k-line)}.kxst .cd .nw .mxcoin{width:16px;height:16px;vertical-align:-3px}
.kxst .en{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;flex:none}.kxst .en button{padding:12px 20px;min-height:46px}.kxst .en button.a{background:var(--k-go);color:#1d0d02;box-shadow:inset 2px 2px #ffb27a,inset -2px -2px #9c3f12,0 0 0 2px var(--k-dk)}
.mxcb{display:inline-flex!important;align-items:center;gap:7px;border-radius:8px!important;border:1px solid var(--mxcl,rgba(122,79,208,.4))!important;background:var(--mxcf,rgba(122,79,208,.12))!important;color:inherit!important;padding:8px 14px!important;margin:0!important;font:500 14px/1.2 "Geist",system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;box-shadow:none!important;cursor:pointer;width:auto!important;min-width:0!important;min-height:0!important;animation:none!important;white-space:nowrap}
.mxcb .bi{width:22px;height:20px;flex:none}.mxcb b{font:500 14px "Geist Mono",monospace!important;color:inherit!important}.mxcb .mxcoin{width:17px;height:17px}.mxcb i.dot{width:8px;height:8px;border-radius:50%;background:#f2914f}.mxcb:focus-visible{outline:2px solid #b18cff!important;outline-offset:2px}
.mxcr{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin:10px 0 12px;font:400 15px "Geist",system-ui,sans-serif}.mxcr>span{display:inline-flex;align-items:center;gap:6px}.mxcr>span b{font:500 18px "Geist Mono",monospace!important}
.mxcbg{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:0;pointer-events:none;background:none!important}.mxcbg.soft{opacity:.2}:root[data-theme="dark"] .mxcbg.soft{opacity:.62}
@media (max-height:480px){.kxst .ui{gap:8px;padding-top:12px;padding-bottom:12px}.kxst .cd{width:min(520px,80vw);padding:12px 16px;display:grid;grid-template-columns:104px 1fr;column-gap:16px;text-align:left}.kxst .cd>canvas:first-child{width:104px;height:104px;grid-row:1/9;margin:0}.kxst .cd .nw{justify-self:start}}
html.noanim .kx,html.noanim .kxst,html.noanim .kxst *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.kx,.kxst,.kxst *{animation:none!important}}`;
  document.head.append(css);

  // ------------------------------------------------------------------ schermate, in pixel art; le casse sono modelli 3D (milk-box3d.js)
  const SFX = (n, v) => window.MX_SFX && window.MX_SFX(n, v), pct = p => (p * 100).toLocaleString("it-IT") + "%", num = n => n.toLocaleString("it-IT");
  const RT = ["#b9c3d9", "#7cc4ff", "#c4a0ff", "#ffc65a"], GLOW = [[205, 222, 255], [80, 175, 255], [178, 105, 255], [255, 184, 60]];   // rarità scritta su fondo scuro; luce che esce dalla cassa
  const PX = window.MX_PX, B3 = window.MX_BOX3D, still = () => document.documentElement.classList.contains("noanim") || matchMedia("(prefers-reduced-motion:reduce)").matches;
  const TINT = [["#171029", "#7a4a2c", "#4a3352", "#33234a"], ["#101730", "#2c5a96", "#2a3a6e", "#1c2750"], ["#171029", "#6a35c0", "#432a7e", "#2e1c5a"], ["#0b0618", "#7a3326", "#33204f", "#1f1238"]], BOR = ["#d9a566", "#9fc4f0", "#b07aff", "#ff9a3c"];
  // scritta a pixel, su più righe se non ci sta
  function pix(t, o = {}) {
    const G3 = window.MX_GUI3; if (G3) { const s = o.s || 2, e = s < 2.6 ? G3.small(t, s * 7.6, o.c || "#fff", o.a) : G3.text(G3.nice(t), { h: s * 10, w: o.w, a: o.a, c: o.c || "#ffffff", c2: o.c2 || (o.c ? o.c : "#d9cdf5"), e: o.c2 ? "#8a3414" : "#3a2a66" }); e.style.display = "inline-block"; if (o.hide) { e.removeAttribute("role"); e.removeAttribute("aria-label"); e.setAttribute("aria-hidden", "true"); } return e; }
    const s = o.s || 2, L = PX.wrap(t, Math.max(30, (o.w || 9999) / s), 1), w = Math.max(...L.map(l => PX.width(l))) + 2, h = L.length * 11 - 1, c = PX.mk(w, h), x = c.getContext("2d"); L.forEach((l, i) => PX.text(x, l, o.a === "l" ? 1 : w / 2, 1 + i * 11, { c: o.c || "#fff", c2: o.c2, a: o.a === "l" ? "l" : "c" }));
    c.className = "kxpx"; c.style.width = w * s + "px"; c.style.aspectRatio = w + "/" + h; if (o.hide) c.setAttribute("aria-hidden", "true"); else { c.setAttribute("role", "img"); c.setAttribute("aria-label", t); } return c;
  }
  const put = (el, t, o) => { if (el) el.replaceChildren(pix(t, o)); }, GOLD = { c: "#ffe08a", c2: "#f0913a" };
  let root = null, cur = null, tab = "c", back = null, stage = null, step = null, spinT = 0;
  const grid = (rows, P, cls, w) => { let r = ""; rows.forEach((l, y) => { for (let x = 0; x < l.length;) { let n = 1; while (l[x + n] === l[x]) n++; if (P[l[x]]) r += `<path fill="${P[l[x]]}" d="M${x} ${y}h${n}v1h-${n}z"/>`; x += n; } }); return `<svg class="${cls}" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`; };
  const chi = grid([".111111111111.", "1aaeaaaaaaeaa1", "1abebbbbbbebb1", "1abebbbbbbebb1", "1eeeee11eeeee1", "11111e11e11111", "1cdeceeeecedc1", "1cdedd11ddedc1", "1cdedddddedc1.".padEnd(14, "1"), "1ccecccccceccc".slice(0, 13) + "1", ".111111111111."], { 1: "#140c1e", a: "#b58aff", b: "#8a4fe0", c: "#5a2ca8", d: "#7a40cf", e: "#f3bd3e" }, "bi", 14);
  const free = g => game(g).f !== day();
  function open(g, done) {
    if (!GAMES[g] || root) return; SFX("clic"); cur = g; tab = "c"; back = done || null; root = document.createElement("div"); root.className = "kx"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Casse di " + GAMES[g].n);
    for (const e of ["pointerdown", "pointerup", "pointermove", "touchstart", "mousedown", "wheel", "click"]) root.addEventListener(e, x => x.stopPropagation(), { passive: true });
    document.body.append(root); addEventListener("resize", paint); paint(); root.querySelector(".kxb").focus({ preventScroll: true });
  }
  function close() { if (!root) return; cancelAnimationFrame(spinT); removeEventListener("resize", paint); root.remove(); root = null; const f = back; back = null; for (const b of document.querySelectorAll(".mxcb[data-g]")) label(b); if (f) f(); }
  // vetrine: ogni cassa sul suo pavimento, si dondola piano e si gira quando ci si passa sopra
  function shelf() {
    cancelAnimationFrame(spinT); const L = [...root.querySelectorAll(".kxv")].map((v, j) => { const k = +v.dataset.k, cv = v.firstChild, W = v.clientWidth, H = v.clientHeight, q = W < 190 && H > 120 ? 1.5 : 2, w = Math.ceil(W / q), h = Math.ceil(H / q), s = B3.scene(cv); if (!w || !h) return null; s.size(w, h); const f = Math.min(w * 1.95, h * 2.75) * (k === 3 ? .87 : 1); Object.assign(s.cam, { cx: w / 2, cy: h * .82, f }); const o = { s, k, j, bg: B3.room(w, h, TINT[k], w / 2, h * .5, h * .62), hot: 0, box: v.closest(".kxc,.kxf"), n: -1 }; o.box.onpointerenter = () => { o.over = 1; }; o.box.onpointerleave = () => { o.over = 0; }; return o; }).filter(Boolean);
    const draw = (o, t) => { const s = o.s, u = o.hot, pop = Math.max(0, Math.sin(t * 9)) * u; s.clear(o.bg); s.shadow(0, 0, 1.55); s.chest(o.k, { yaw: -.5 + Math.sin(t * .8 + o.j) * .22 * (1 - u) + Math.sin(t * 3) * .2 * u, y: pop * .12, open: u * (.1 + .05 * Math.sin(t * 7)), glow: GLOW[Math.min(3, o.k)], lit: u, t, spin: t * .8 }); s.ink(); s.flush(); };
    const calm = still(); L.forEach(o => draw(o, .4)); if (calm || !L.length) return; let last = 0; const me = root;
    const tick = n => { if (root !== me) return; spinT = requestAnimationFrame(tick); if (stage || document.hidden || n - last < (matchMedia("(hover:none)").matches ? 110 : 62)) return; last = n; const sb = root.querySelector(".kxs").getBoundingClientRect(); for (const o of L) { const r = o.box.getBoundingClientRect(); if (r.bottom < sb.top || r.top > sb.bottom) continue; o.hot += ((o.over ? 1 : 0) - o.hot) * .3; if (o.hot < .01) o.hot = 0; draw(o, n / 1000); } }; spinT = requestAnimationFrame(tick);
  }
  function paint() {
    if (!root) return; const G = GAMES[cur], x = game(cur), att = attesa(cur), own = G.i.filter(i => x.o[i.id]).length, c = coins(cur), sc = root.querySelector(".kxs"), y = sc ? sc.scrollTop : 0;
    root.innerHTML = `<div class="kxt"><button class="kxb" type="button" aria-label="Torna al gioco" title="Torna al gioco (Esc)">${grid(["....11..", "...11...", "..11....", ".1111111", ".1111111", "..11....", "...11...", "....11.."], { 1: "currentColor" }, "ar", 8).replace("<svg", '<svg width="20" height="20"')}</button><h2>Casse<small>${G.n}</small></h2><span class="kxw" aria-label="${c} muuoni">${COIN}${num(c)}</span></div>
      <div class="kxn" role="tablist"><button type="button" role="tab" data-t="c" aria-selected="${tab === "c"}" class="${tab === "c" ? "on" : ""}">Casse</button><button type="button" role="tab" data-t="k" aria-selected="${tab === "k"}" class="${tab === "k" ? "on" : ""}">Collezione ${own}/${G.i.length}</button></div><div class="kxs"><div class="kxi"></div></div>`;
    root.querySelector(".kxb").onclick = () => { SFX("clic"); close(); };
    root.querySelectorAll(".kxn button").forEach(b => b.onclick = () => { if (tab === b.dataset.t) return; SFX("clic"); tab = b.dataset.t; root.querySelector(".kxs").scrollTop = 0; paint(); });
    const el = root.querySelector(".kxi"); cancelAnimationFrame(spinT);
    if (tab === "c") {
      const fr = free(cur), vet = k => `<span class="kxv" data-k="${k}"><canvas aria-hidden="true"></canvas></span>`;
      el.innerHTML = `<p class="kxw2">Dalle casse escono oggetti che cambiano l'aspetto di ${G.n} e abilità che ti aiutano in partita. Li scegli nella <button type="button" data-t="k">Collezione</button>.</p><div class="kxf">${vet(0)}<div><b>Scatola del giorno</b><span>${fr ? "Una Scatola di Schrödinger in regalo, ogni giorno e per ogni gioco." : "Già aperta. La prossima arriva domani: il tempo scorre in un verso solo."}</span></div>${fr ? '<button class="kxgo" type="button" data-b="f">Apri gratis</button>' : ""}</div>
        <div class="kxg">${BOXES.map((B, i) => `<div class="kxc" style="--b:${BOR[i]}">${vet(i)}<h3>${B.n}</h3><p>${B.q}</p><div class="kxm" aria-hidden="true">${odds(cur, B).map((p, r) => p ? `<i style="--r:${RAR[r].c};flex:${p}"></i>` : "").join("")}</div><div class="kxo">${odds(cur, B).map((p, r) => p ? `<div style="--r:${RAR[r].c}"><i></i>${RAR[r].n}<b>${pct(p)}</b></div>` : r === 3 ? `<div style="--r:${RAR[r].c}"><i></i>${RAR[r].n}<b>fra ${att === 1 ? "1 giorno" : att + " giorni"}</b></div>` : "").join("")}</div><button class="kxgo${c < B.p ? " no" : ""}" type="button" data-b="${i}" aria-disabled="${c < B.p}" aria-label="${c < B.p ? `${B.n}: mancano ${B.p - c} muuoni` : `Apri ${B.n} per ${B.p} muuoni`}">${c < B.p ? `Mancano ${COIN}${num(B.p - c)}` : `Apri ${COIN}${B.p}`}</button></div>`).join("")}</div>
        <p class="kxh">Le casse contengono da una a tre carte, con le probabilità scritte sopra per ogni carta. Dopo una leggendaria ne può uscire un'altra solo passati ${ATTESA} giorni, e non è mai un doppione finché te ne mancano. Un doppione ti restituisce dei muuoni, e dopo sei casse senza novità la successiva ne ha una di sicuro, leggendarie escluse. I muuoni si vincono solo giocando a ${G.n}.</p>`;
      el.querySelectorAll("[data-b]").forEach(b => b.onclick = () => buy(b.dataset.b)); el.querySelector(".kxw2 button").onclick = () => root.querySelector(".kxn [data-t=k]").click(); shelf();
    } else {
      const usa = Object.entries(G.s).map(([s, n]) => { const it = eq(cur, s); return `<div><dt>${n}</dt><dd${it ? "" : ' class="no"'}>${it ? it.n : s === "abil" ? "nessuna" : "originale"}</dd></div>`; }).join("");
      el.innerHTML = `<div class="kxc0"><p>Scegli che cosa usare in ${G.n}: un oggetto per tipo, e lo cambi quando vuoi. Solo le <b>abilità</b> ti aiutano in partita, tutto il resto cambia l'aspetto.</p><div class="kxpr" role="img" aria-label="${own} oggetti su ${G.i.length}">${RAR.map((R, r) => { const L = G.i.filter(i => i.r === r), h = L.filter(i => x.o[i.id]).length; return `<span style="--r:${R.c}"><i></i>${["Comuni", "Rare", "Epiche", "Leggendarie"][r]} <b>${h}/${L.length}</b></span>`; }).join("")}</div><h3>In uso adesso</h3><dl>${usa}</dl></div>` + Object.entries(G.s).map(([s, n]) => { const L = G.i.filter(i => i.s === s).sort((p, q) => p.r - q.r); return `<h3 class="kxh3">${n}<small>${L.filter(i => x.o[i.id]).length}/${L.length}</small></h3><p class="kxsv">${serve(cur, s)}.</p><div class="kxl">${L.map(i => { const h = x.o[i.id], on = h && x.q[s] === i.id, R = RAR[i.r]; return `<div class="kxit${on ? " on" : ""}${h ? "" : " no"}" style="--r:${R.c}">${h ? `<canvas data-i="${i.id}" aria-hidden="true"></canvas>` : '<div class="kxq" aria-hidden="true">?</div>'}<div><h4>${i.n}</h4><div class="kxr"><i></i>${R.n}, ${R.o}</div>${i.e ? `<p class="e">${i.e}</p>` : ""}${h ? `<p>${i.q}</p>` : i.e ? "" : "<p>Ancora chiuso in una cassa.</p>"}</div>${h ? `<button type="button" data-i="${i.id}" aria-pressed="${!!on}">${on ? "In uso, togli" : "Usa"}</button>` : ""}</div>`; }).join("")}</div>`; }).join("") + `<p class="kxh">Se togli un oggetto torna l'aspetto originale.</p>`;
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
  // apertura: la cassa cade, si carica (la luce sale di rarità fino a quella vera), scoppia e le carte escono volando
  function show(i, got) {
    const calm = still(), B = BOXES[i], best = Math.max(...got.map(o => o.it.r)); let n = -1, T = 0, busy = true, ph = "drop", t0 = performance.now(), last = 0, raf = 0, bgK = "", bg = null, S = null, ct = null, rar = 0, cyN = null, hitG = 0, vib = 0; const P = [], spk = B3.u32("#ffffff");
    stage = document.createElement("div"); stage.className = "kxst"; stage.setAttribute("role", "dialog"); stage.setAttribute("aria-label", B.n); for (const e of ["pointerdown", "pointerup", "touchstart", "mousedown"]) stage.addEventListener(e, x => x.stopPropagation(), { passive: true });
    stage.innerHTML = '<canvas class="sc" aria-hidden="true"></canvas><div class="ui"></div><div class="sr" aria-live="polite"></div>'; document.body.append(stage); const me = stage, ui = stage.querySelector(".ui"); S = B3.scene(stage.querySelector(".sc")); stage.tabIndex = -1; stage.focus({ preventScroll: true }); SFX("lab-scatola");
    const say = t => { const d = document.createElement("div"); d.className = "tx"; d.append(pix(t, { s: innerWidth < 560 ? 2 : innerHeight > 600 ? 3 : 2, w: innerWidth - 40, c: "#e8defc", hide: 1 })); me.querySelector(".sr").textContent = t; return d; };
    const go = p => { ph = p; t0 = performance.now(); if (calm) draw(t0 + 1e5); }, wait = (ms, f) => { clearTimeout(T); T = setTimeout(() => { if (stage === me) f(); }, calm ? 0 : ms); };
    const bolts = (k, r, up, R0 = 1) => { if (calm) return; for (let j = 0; j < k; j++) { const a = Math.random() * 6.283, v = r * (.4 + Math.random()); P.push({ x: Math.cos(a) * .7 * R0, y: up ? .95 : .06, z: Math.sin(a) * .45 * R0, vx: Math.cos(a) * v, vz: Math.sin(a) * v * .7, vy: up * (.5 + Math.random()), l: .5 + Math.random() * 1.1, m: 1.6, r: .035 + Math.random() * .05, c: up ? 0 : 1 }); } if (P.length > 320) P.splice(0, P.length - 320); };
    // la carta che vola è una texture: cornice della rarità e lo stesso disegno della collezione
    const cardTex = it => { const c = document.createElement("canvas"), R = RAR[it.r].c; preview(c, it); return B3.tex(40, 54, (r, x) => { r("#140c1e", 0, 0, 40, 54); r(R, 1, 1, 38, 52); r("#1d1533", 3, 3, 34, 48); x.imageSmoothingEnabled = true; try { x.drawImage(c, 5, 5, 30, 30); } catch { } for (let k = 0; k <= it.r; k++) r(R, 20 - (it.r + 1) * 3 + k * 6, 41, 4, 4); }); };
    const backT = B3.tex(40, 54, (r, x) => { r("#140c1e", 0, 0, 40, 54); r("#f3bd3e", 1, 1, 38, 52); r("#4a279a", 3, 3, 34, 48); for (let y = 3; y < 51; y++) for (let a = 3; a < 37; a++) if ((a + y) % 6 === 0 || (a - y + 60) % 6 === 0) r("#5f38bd", a, y); PX.text(x, "μ", 20, 20, { s: 2, a: "c", c: "#ffe08a", c2: "#f0913a" }); });
    function draw(now) {
      const Wd = me.clientWidth, Hd = me.clientHeight; if (!Wd) return; const q = Math.max(2, Math.round(Math.min(Wd, Hd) / 210)), w = Math.ceil(Wd / q), h = Math.ceil(Hd / q), t = now / 1000, u = (now - t0) / 1000, dt = calm ? 0 : Math.min(.05, (now - (last || now)) / 1000), low = Hd < 480; last = now; S.size(w, h);
      const f = Math.min(w * 1.5, h * 1.25, 330), key = w + "," + h; if (key !== bgK) { bgK = key; bg = B3.room(w, h, TINT[i], w / 2, h * .52, h * .6 | 0); }
      // inquadratura: la cassa al centro, poi scende per lasciare posto alle carte
      const cyT = h * (ph === "fly" || ph === "card" ? low ? .95 : .93 : ph === "end" ? .68 : .7); cyN = cyN == null || calm ? cyT : cyN + (cyT - cyN) * Math.min(1, dt * 7);
      let y = 0, sq = 1, op = 0, lit = 0, yaw = -.45, zoom = 1, roll = 0, X = 0, pw = 0, bm = 0, fl = 0, gh = 0; rar = best; vib *= .86;
      if (ph === "drop") { const a = Math.min(1, u / .42); y = (1 - a * a) * 4.2; yaw = -.45 + (1 - a) * 2.2; if (a >= 1) { const v = u - .42; if (!hitG) { hitG = 1; vib = 3; bolts(26, 1.6, 0, 1.5); SFX("lab-lancio", .4); } sq = 1 - .3 * Math.exp(-v * 7) * Math.cos(v * 22); } }
      else if (ph === "idle") { yaw += Math.sin(t * 1.4) * .12; y = Math.max(0, Math.sin(t * 3.2)) ** 6 * .12; }
      else if (ph === "charge") { const c = Math.min(1, u / 1.7), e = c * c; rar = Math.min(best, Math.floor(c * 1.15 * (best + 1))); zoom = 1 + e * .16; lit = .25 + c * .75; pw = e * .5; op = .02 + e * .07 * (1 + Math.sin(t * 40)); roll = Math.sin(t * 46) * .05 * (c + .2); X = Math.sin(t * 61) * .06 * c; sq = 1 + Math.sin(t * 30) * .05 * c; bm = e * .35; if (Math.random() < c) bolts(3, .7, 1.6);
        if (i === 0) gh = .15 + .35 * c; if (i === 2) op = Math.floor(c * 5) / 5 * .16; if (i === 3 && !calm) for (let k = 0; k < 3; k++) { const a = Math.random() * 6.283; P.push({ x: Math.cos(a) * 3, y: .5, z: Math.sin(a) * 3, s: 1, a, l: 1, m: 1, r: .06, c: 2 }); } }
      else { lit = 1; const v = ph === "burst" ? u : 9; op = v < .5 ? Math.min(1.12, v * 5) - Math.max(0, v - .24) * .5 : 1; if (v < .24) op = Math.min(1.12, v * 5); if (i === 2) op = Math.min(1, Math.ceil(op * 5) / 5); pw = ph === "end" ? .35 : .85; bm = ph === "end" ? .35 : ph === "burst" ? 1 : .7; fl = ph === "burst" ? .5 - u * 2.4 : 0; if (ph === "burst" && !(hitG & 2)) { hitG |= 2; vib = 7; bolts(best > 2 ? 150 : 80, 2, 4.6); } if (Math.random() < (best > 1 ? .5 : .2)) bolts(1, .5, 2.6); sq = ph === "burst" ? 1 + .22 * Math.exp(-u * 6) * Math.cos(u * 20) : 1; }
      const itR = (ph === "fly" || ph === "card") && got[n] ? got[n].it.r : rar, G = GLOW[itR], col = (0xff000000 | G[2] << 16 | G[1] << 8 | G[0]) >>> 0; me.style.setProperty("--r", RAR[itR].c);
      Object.assign(S.cam, { cx: w / 2 + (calm ? 0 : (Math.random() - .5) * vib), cy: cyN + (calm ? 0 : (Math.random() - .5) * vib), f: f * zoom, pitch: .34 }); S.clear(bg); S.shadow(0, 0, 1.6 / (1 + y * .35), 1 / (1 + y * .4));
      const o = { yaw, x: X, y, sq, open: op, glow: G, lit, t, roll, spin: t * (ph === "charge" ? 3 + u * 6 : 1.2) };
      if (gh && !calm) { const d = gh * (.6 + .4 * Math.sin(t * 9)); S.chest(i, { ...o, x: X - d, gh: 1 }); S.chest(i, { ...o, x: X + d, gh: 1 }); } S.chest(i, o); S.ink();
      if (pw) S.rays(col, t * 14, pw, w / 2 | 0, S.proj(0, .95, 0)[1] | 0); if (bm) S.beam(col, .9, .95, bm, t * 12);
      for (let k = P.length - 1; k >= 0; k--) { const p = P[k]; p.l -= dt; if (p.l <= 0) { P.splice(k, 1); continue; } if (p.s) { const d = Math.max(0, p.l) * 3; p.a += dt * 5; p.x = Math.cos(p.a) * d; p.z = Math.sin(p.a) * d; p.y = .5 + (1 - p.l) * .5; } else { p.vy -= 6.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .03) { p.y = .03; p.vy *= -.45; p.vx *= .7; p.vz *= .7; } } S.dot(p.x, p.y, p.z, p.r * Math.min(1, p.l * 3), p.c === 1 ? 0xff8a6a9a : p.c === 2 ? 0xff4ab0ff : (k + (t * 12 | 0)) % 4 ? col : spk); }
      if (ph === "fly" && ct) { const a = Math.min(1, u / .8), e = 1 - (1 - a) ** 3, zc = S.cam.d, top = (cyN - h * .42) / S.cam.f * zc; S.card(ct, backT, { x: Math.sin(a * 3.14) * .5, y: .9 + (top - .9) * e, z: .2, s: .35 + e * 1.15, yaw: (1 - e) * 15.7 }); }
      S.flash(fl); S.flush();
    }
    const loop = now => { if (stage !== me) return; raf = requestAnimationFrame(loop); if (document.hidden || now - last < 24) return; draw(now); };
    const card = () => { n++; if (n >= got.length) return end(); const { it, nw, back: bk } = got[n], R = RAR[it.r]; busy = true; ct = cardTex(it); ui.replaceChildren(); go("fly"); SFX("lab-lancio", .6);
      wait(820, () => { go("card"); vib = it.r > 1 ? 5 : 2; me.style.setProperty("--r", R.c); me.style.setProperty("--rt", RT[it.r]);
        ui.innerHTML = `<div class="cd"><canvas></canvas><h3></h3><div class="rr">${GAMES[it.g].s[it.s]}, ${R.n.toLowerCase()} (${R.o})</div><p class="e">${it.e || serve(it.g, it.s) + "."}</p><p>${it.q}</p><span class="nw">${nw ? "Nuovo" : `Doppione: +${bk} ${COIN}`}</span></div>`; put(ui.querySelector("h3"), it.n, { s: 2, w: Math.min(340, innerWidth * .88) - 36, ...GOLD }); ui.append(say(n + 1 < got.length ? `Tocca per la prossima, ${n + 1} di ${got.length}` : "Tocca per continuare")); me.querySelector(".sr").textContent = `${it.n}, ${R.n.toLowerCase()}. ${nw ? "Nuovo" : "Doppione"}`; preview(ui.querySelector("canvas"), it); SFX(it.r > 1 ? "record" : "nightmare-raccolto", it.r > 1 ? .8 : 1); wait(260, () => { busy = false; }); }); };
    const end = () => { const nw = got.filter(o => o.nw).map(o => o.it), c = coins(cur), again = c >= B.p; busy = false; step = null; go("end"); me.style.cursor = "default";
      ui.innerHTML = `<div class="en">${nw.length ? `<button type="button" class="a" data-e="u">${nw.length === 1 ? "Usa subito" : "Usa subito " + nw[nw.length - 1].n}</button>` : ""}${again ? `<button type="button" class="${nw.length ? "" : "a"}" data-e="a">Aprine un'altra, ${COIN} ${B.p}</button>` : ""}<button type="button" data-e="x">Torna alle casse</button></div>`; ui.prepend(say(nw.length ? (nw.length === 1 ? "Una novità in collezione" : nw.length + " novità in collezione") : "Solo doppioni: la fortuna è una variabile casuale"));
      ui.querySelectorAll("button").forEach(b => b.onclick = e => { e.stopPropagation(); SFX("clic"); const k = b.dataset.e; unstage(); if (k === "u") { const it = nw[nw.length - 1]; if (game(cur).q[it.s] !== it.id) equip(cur, it); tab = "k"; paint(); } else if (k === "a") buy(String(i)); else paint(); }); ui.querySelector("button").focus({ preventScroll: true }); };
    step = () => { if (busy) return; if (n >= 0) return card(); busy = true; go("charge"); ui.replaceChildren(say(LAMPI[Math.random() * LAMPI.length | 0] + "…")); SFX("lab-cannone", .5); wait(1700, () => { go("burst"); ui.replaceChildren(); SFX("lab-lancio"); if (best > 1) SFX("record", .5); wait(620, card); }); };
    stage.onclick = e => { e.stopPropagation(); if (step) step(); }; ui.append(say("Tocca per aprire")); go("drop"); if (!calm) raf = requestAnimationFrame(loop); else addEventListener("resize", function rs() { if (stage !== me) return removeEventListener("resize", rs); draw(performance.now() + 1e5); }); wait(900, () => { go("idle"); busy = false; });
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
