/* MILKeX — Sidereus: gioco incrementale sulla storia della scienza, dalla preistoria a oggi.
   Si accumulano Idee (clic sulla mucca e produttori automatici) e si spendono in Scoperte.
   Ogni scoperta si ottiene solo rispondendo alla sua domanda (parte obbligatoria);
   ogni tanto arriva un lampo di Eureka: una domanda facoltativa che, se giusta, moltiplica la produzione per un minuto.
   Il salvataggio è nel browser (localStorage) e il gioco va avanti anche a finestra chiusa (fino a 48 ore).
   Fase 1 (prototipo): Preistoria e Antichità. Le ere successive si aggiungono in DATA senza toccare il motore. */
(() => {
  if (window.MX_SIDEREUS_OPEN) return;

  // ---------------------------------------------------------------- dati
  // effetti: {click: ×k} clic · {prod: id, x: k} un produttore · {all: k} tutta la produzione · {clickPct: p} il clic vale anche p×(idee/s)
  const ERAS = [
    { id: "prei", name: "Preistoria", when: "fino al 3000 a.C." },
    { id: "anti", name: "Antichità", when: "3000 a.C. – 500 d.C." },
    { id: "medi", name: "Medioevo", when: "500 – 1450" },
    { id: "rivo", name: "Rivoluzione scientifica", when: "1450 – 1800" },
    { id: "otto", name: "Ottocento", when: "1800 – 1900" },
    { id: "nove", name: "Novecento", when: "1900 – 1990" },
    { id: "oggi", name: "Oggi", when: "dal 1990" },
    { id: "fron", name: "Frontiera", when: "quello che non sappiamo ancora" },
  ];
  const PRODUCERS = [
    { id: "racc", era: 0, name: "Raccoglitrice", desc: "osserva piante e animali", base: 15, rate: .1 },
    { id: "osse", era: 0, name: "Osservatore del cielo", desc: "segue Luna, Sole e stelle", base: 110, rate: 1 },
    { id: "arti", era: 0, name: "Artigiano", desc: "scheggia, intreccia, cuoce l'argilla", base: 1200, rate: 8 },
    { id: "scri", era: 1, name: "Scriba", desc: "conta, misura e annota su tavolette", base: 13e3, rate: 47 },
    { id: "filo", era: 1, name: "Filosofo naturale", desc: "si chiede di che cosa è fatto il mondo", base: 14e4, rate: 260 },
    { id: "bibl", era: 1, name: "Biblioteca di Alessandria", desc: "raccoglie tutto il sapere del Mediterraneo", base: 2e6, rate: 1400 },
    { id: "copi", era: 2, name: "Monaco copista", desc: "salva i libri antichi copiandoli a mano" },
    { id: "alch", era: 2, name: "Alchimista", desc: "distilla, scalda e pesa: la chimica prima della chimica" },
    { id: "univ", era: 2, name: "Università", desc: "Bologna, Parigi, Oxford: maestri e studenti" },
    { id: "acca", era: 3, name: "Accademia scientifica", desc: "dei Lincei, del Cimento, la Royal Society" },
    { id: "osso", era: 3, name: "Osservatorio", desc: "cannocchiali puntati sul cielo ogni notte" },
    { id: "labo", era: 3, name: "Gabinetto di fisica", desc: "pompe a vuoto, pendoli e bilance di precisione" },
    { id: "soci", era: 4, name: "Società scientifica", desc: "riviste, congressi e dibattiti" },
    { id: "poli", era: 4, name: "Politecnico", desc: "forma ingegneri e chimici" },
    { id: "indu", era: 4, name: "Laboratorio industriale", desc: "elettricità, coloranti, motori" },
    { id: "isti", era: 5, name: "Istituto di ricerca", desc: "fisici e biologi lavorano in squadra" },
    { id: "acce", era: 5, name: "Acceleratore di particelle", desc: "rompe la materia per guardarci dentro" },
    { id: "calc", era: 5, name: "Calcolatore elettronico", desc: "milioni di operazioni al secondo" },
    { id: "rete", era: 6, name: "Rete di ricerca globale", desc: "migliaia di scienziati collegati" },
    { id: "tele", era: 6, name: "Telescopio spaziale", desc: "osserva sopra l'atmosfera" },
    { id: "ia", era: 6, name: "Intelligenza artificiale", desc: "cerca schemi nei dati di tutta la scienza" },
    { id: "neut", era: 7, name: "Telescopio di neutrini", desc: "migliaia di occhi in fondo al Mediterraneo" },
    { id: "inte", era: 7, name: "Interferometro spaziale", desc: "tre sonde e un triangolo di luce" },
    { id: "qubi", era: 7, name: "Calcolatore quantistico", desc: "prova molte strade prima di misurare" },
  ];
  // studiosi dalla settima in poi: ogni livello costa circa ×14 e produce circa ×5,5 del precedente
  PRODUCERS.forEach((p, i) => { if (p.base == null) { p.base = Math.round(2e6 * Math.pow(14, i - 5) / 1e3) * 1e3; p.rate = Math.round(1400 * Math.pow(5.5, i - 5)); } });
  // q: [domanda, [risposta giusta, sbagliate…], spiegazione]
  const DISC = [
    { id: "fuoco", era: 0, name: "Il fuoco", year: "~ 400 000 a.C.", cost: 10, req: [], eff: { click: 2 },
      card: "Controllare il fuoco permette di cuocere il cibo, scaldarsi e allungare il giorno. È la prima tecnologia che trasforma la materia.",
      q: ["Che cosa succede chimicamente quando il legno brucia?", ["Il carbonio si combina con l'ossigeno dell'aria", "Il legno si trasforma in ossigeno", "L'aria si trasforma in fumo senza reazioni", "Il legno perde il suo calore interno"], "La combustione è un'ossidazione: carbonio e idrogeno del legno reagiscono con l'O₂ e liberano energia, CO₂ e acqua."] },
    { id: "pietra", era: 0, name: "Utensili di pietra", year: "~ 2,6 milioni di anni fa", cost: 50, req: [], eff: { prod: "racc", x: 2 },
      card: "Le prime schegge di selce (industria olduvaiana) sono anche il primo segno di un'idea trasmessa: un gesto imparato e ripetuto.",
      q: ["Perché la selce era la pietra preferita per gli utensili?", ["Si spezza in schegge con bordi molto taglienti", "È la pietra più leggera", "È magnetica", "Si scioglie facilmente col fuoco"], "La selce ha una frattura concoide: colpita bene si stacca in lame sottili e affilate."] },
    { id: "luna", era: 0, name: "Il calendario lunare", year: "~ 30 000 a.C.", cost: 250, req: ["fuoco"], eff: { prod: "osse", x: 2 },
      card: "Tacche incise su ossa (come l'osso di Ishango) sembrano contare i giorni del ciclo lunare: la prima misura del tempo.",
      q: ["Quanto dura circa un ciclo completo delle fasi lunari?", ["29,5 giorni", "7 giorni", "365 giorni", "12 giorni"], "Il mese sinodico, da luna nuova a luna nuova, dura circa 29,5 giorni."] },
    { id: "agri", era: 0, name: "L'agricoltura", year: "~ 10 000 a.C.", cost: 1000, req: ["pietra"], eff: { all: 1.5 },
      card: "Nella Mezzaluna Fertile si seminano grano e orzo e si addomesticano animali: nascono i villaggi e il tempo libero per osservare.",
      q: ["In quale regione è nata per prima l'agricoltura, secondo le prove archeologiche?", ["La Mezzaluna Fertile, in Medio Oriente", "La Scandinavia", "L'Australia", "L'Antartide"], "Tra Mesopotamia e Levante, circa 12 000 anni fa, compaiono i primi cereali coltivati."] },
    { id: "ruota", era: 0, name: "La ruota", year: "~ 3500 a.C.", cost: 4000, req: ["agri"], eff: { prod: "arti", x: 2 },
      card: "Prima del carro la ruota serve al vasaio: il tornio. Il punto difficile non è il cerchio ma l'asse che gira nel mozzo.",
      q: ["Perché una ruota rende più facile spostare un carico?", ["Sostituisce lo strisciamento con il rotolamento, che ha molto meno attrito", "Rende il carico più leggero", "Annulla la forza di gravità", "Aumenta la massa del carro"], "L'attrito volvente è molto minore di quello radente: serve molta meno forza per muovere lo stesso peso."] },
    { id: "scrittura", era: 0, name: "La scrittura", year: "~ 3200 a.C.", cost: 15000, req: ["luna", "ruota"], eff: { clickPct: .05 }, next: 1,
      card: "In Mesopotamia i segni cuneiformi su argilla nascono per contare grano e bestiame. Da qui in poi il sapere non si perde più con chi lo possiede.",
      q: ["Come si chiama la scrittura dei Sumeri, fatta premendo uno stilo sull'argilla?", ["Cuneiforme", "Geroglifica", "Alfabetica", "Runica"], "Lo stilo di canna lascia segni a forma di cuneo: da qui il nome cuneiforme."] },

    { id: "babi", era: 1, name: "I numeri babilonesi", year: "~ 1800 a.C.", cost: 6e4, req: [], eff: { prod: "scri", x: 2 },
      card: "I Babilonesi contano in base 60 con la notazione posizionale. La tavoletta YBC 7289 dà √2 con sei cifre decimali esatte.",
      q: ["Che cosa ci resta oggi della base 60 babilonese?", ["I 60 minuti dell'ora e i 360° dell'angolo giro", "Il sistema metrico decimale", "I numeri romani", "Il codice binario"], "Minuti, secondi e gradi seguono ancora la base sessagesimale."] },
    { id: "ippo", era: 1, name: "Ippocrate e la medicina", year: "~ 400 a.C.", cost: 2e5, req: [], eff: { all: 1.5 },
      card: "Ippocrate cerca le cause delle malattie nella natura e non negli dèi, e osserva i pazienti con metodo: nasce la medicina come scienza.",
      q: ["Quale novità porta Ippocrate nella medicina?", ["Cerca cause naturali delle malattie osservando i pazienti", "Scopre i batteri", "Inventa il vaccino", "Scopre la circolazione del sangue"], "I batteri, i vaccini e la circolazione arriveranno molti secoli dopo; Ippocrate porta il metodo dell'osservazione."] },
    { id: "pita", era: 1, name: "Il teorema di Pitagora", year: "~ 530 a.C.", cost: 7e5, req: ["babi"], eff: { prod: "filo", x: 2 },
      card: "I Pitagorici dimostrano che in un triangolo rettangolo a² + b² = c², e scoprono che la diagonale del quadrato non è una frazione: √2 è irrazionale.",
      q: ["In un triangolo rettangolo con cateti 3 e 4, quanto vale l'ipotenusa?", ["5", "7", "12", "√7"], "3² + 4² = 9 + 16 = 25, quindi l'ipotenusa è 5."] },
    { id: "atomi", era: 1, name: "L'atomismo di Democrito", year: "~ 420 a.C.", cost: 2.5e6, req: ["pita"], eff: { click: 3 },
      card: "Per Leucippo e Democrito la materia è fatta di particelle indivisibili, gli àtomoi, che si muovono nel vuoto. Un'intuizione che aspetterà 2300 anni.",
      q: ["Che cosa significa la parola greca «àtomos»?", ["Indivisibile", "Piccolissimo", "Invisibile", "Elettrico"], "a-tomos: che non si può tagliare. Oggi sappiamo che l'atomo è divisibile, ma il nome è rimasto."] },
    { id: "euclide", era: 1, name: "Gli Elementi di Euclide", year: "~ 300 a.C.", cost: 8e6, req: ["pita"], eff: { prod: "bibl", x: 2 },
      card: "Euclide ricava tutta la geometria da cinque postulati: è il modello di ogni teoria scientifica costruita per dimostrazioni.",
      q: ["Che cosa dimostra Euclide sui numeri primi?", ["Che sono infiniti", "Che sono tutti dispari", "Che sono esattamente 100", "Che finiscono dopo 1000"], "Se fossero finiti, il loro prodotto più 1 non sarebbe divisibile per nessuno di loro: contraddizione."] },
    { id: "archi", era: 1, name: "Archimede", year: "~ 250 a.C.", cost: 2.5e7, req: ["euclide"], eff: { all: 2 },
      card: "Leva, galleggiamento, l'area del cerchio e una stima di π tra 3 10/71 e 3 1/7: Archimede unisce matematica e fisica come nessuno prima.",
      q: ["Secondo il principio di Archimede, un corpo immerso in un fluido riceve una spinta verso l'alto pari", ["al peso del fluido spostato", "al proprio peso", "al volume del recipiente", "alla densità del corpo"], "La spinta è il peso del fluido spostato: se supera il peso del corpo, il corpo galleggia."] },
    { id: "erato", era: 1, name: "Eratostene misura la Terra", year: "~ 240 a.C.", cost: 8e7, req: ["euclide"], eff: { prod: "osse", x: 4 },
      card: "A Siene il Sole a mezzogiorno è allo zenit, ad Alessandria forma un angolo di 1/50 di giro: la circonferenza terrestre è 50 volte la distanza tra le città.",
      q: ["Che cosa usò Eratostene per misurare la circonferenza della Terra?", ["Le ombre del Sole in due città a distanza nota", "Un viaggio intorno al mondo", "La durata delle eclissi di Luna", "Il peso dell'aria"], "L'angolo delle ombre (circa 7,2°) e la distanza Siene–Alessandria danno il raggio terrestre con un errore di pochi punti percentuali."] },
    { id: "tolomeo", era: 1, name: "L'Almagesto di Tolomeo", year: "~ 150 d.C.", cost: 2.5e8, req: ["erato", "archi"], eff: { clickPct: .05 }, next: 2,
      card: "Tolomeo raccoglie l'astronomia greca in un modello geocentrico con epicicli che prevede bene i moti dei pianeti. Resterà lo standard per 1400 anni.",
      q: ["Nel modello di Tolomeo, al centro dell'universo c'è", ["la Terra", "il Sole", "la Luna", "Giove"], "È un modello geocentrico: i pianeti girano su epicicli intorno alla Terra. Copernico rimetterà il Sole al centro nel 1543."] },

    // ---------- Medioevo
    { id: "zero", era: 2, name: "Lo zero e le cifre indiane", year: "628", req: [], eff: { prod: "copi", x: 2 },
      card: "Brahmagupta tratta lo zero come un numero, con le sue regole di calcolo. Le cifre indiane, passate per il mondo arabo, arriveranno in Europa come «numeri arabi».",
      q: ["Quale regola su zero scrive Brahmagupta?", ["Un numero meno sé stesso fa zero", "Zero diviso zero fa uno", "Zero è un numero negativo", "Zero non si può sommare"], "Brahmagupta scrive a − a = 0 e a + 0 = a; sul quoziente 0/0 sbaglia, ed è ancora oggi indefinito."] },
    { id: "sapienza", era: 2, name: "La Casa della Sapienza", year: "~ 830", req: [], eff: { all: 1.5 },
      card: "A Baghdad il califfo al-Ma'mun riunisce traduttori e studiosi: le opere greche, persiane e indiane vengono tradotte in arabo e studiate di nuovo.",
      q: ["In quale città si trovava la Casa della Sapienza?", ["Baghdad", "Roma", "Parigi", "Pechino"], "Era a Baghdad, capitale del califfato abbaside e centro delle traduzioni scientifiche."] },
    { id: "algebra", era: 2, name: "L'algebra di al-Khwarizmi", year: "~ 820", req: ["zero"], eff: { prod: "alch", x: 2 },
      card: "Nel suo trattato al-Khwarizmi risolve le equazioni di secondo grado con metodi generali. «Al-jabr» dà il nome all'algebra, e il suo nome all'algoritmo.",
      q: ["Quale parola deriva dal nome di al-Khwarizmi?", ["Algoritmo", "Alchimia", "Alcool", "Almanacco"], "Algoritmo viene dalla forma latina del suo nome, Algoritmi; algebra viene invece dal titolo del libro, al-jabr."] },
    { id: "ottica", era: 2, name: "L'ottica di Alhazen", year: "1021", req: ["sapienza"], eff: { click: 3 },
      card: "Ibn al-Haytham dimostra con esperimenti che vediamo perché la luce entra nell'occhio, non perché l'occhio emette raggi. Studia la camera oscura e la rifrazione.",
      q: ["Secondo Alhazen, come vediamo gli oggetti?", ["La luce riflessa dagli oggetti entra nell'occhio", "L'occhio emette raggi che toccano gli oggetti", "Gli oggetti emettono piccole copie di sé stessi", "La vista dipende solo dal cervello"], "Alhazen confuta la teoria dell'emissione: è la luce che arriva all'occhio. E lo verifica con esperimenti, un passo verso il metodo scientifico."] },
    { id: "canone", era: 2, name: "Il Canone di Avicenna", year: "1025", req: ["sapienza"], eff: { prod: "univ", x: 2 },
      card: "Ibn Sina raccoglie tutta la medicina del tempo in un'opera che sarà studiata nelle università europee per sei secoli. Parla di contagio e di quarantena.",
      q: ["Per quanto tempo il Canone di Avicenna fu un testo di riferimento nelle università europee?", ["Circa sei secoli", "Circa dieci anni", "Mai: era vietato", "Solo durante la sua vita"], "Fu usato fino al XVII secolo: uno dei testi di medicina più longevi della storia."] },
    { id: "bussola", era: 2, name: "La bussola", year: "~ 1100", req: [], eff: { prod: "copi", x: 3 },
      card: "In Cina un ago magnetizzato che galleggia indica il sud. Arrivata in Europa, la bussola renderà possibili i viaggi in mare aperto.",
      q: ["Perché l'ago della bussola si orienta in direzione nord-sud?", ["Si allinea al campo magnetico terrestre", "È attratto dalla stella polare", "Segue la rotazione della Terra", "È spinto dal vento"], "L'ago è un piccolo magnete che si allinea alle linee del campo magnetico terrestre."] },
    { id: "fibonacci", era: 2, name: "Il Liber Abaci", year: "1202", req: ["algebra"], eff: { all: 1.5 },
      card: "Leonardo Pisano, detto Fibonacci, porta in Europa le cifre indo-arabiche e il calcolo posizionale. Nel libro compare la famosa sequenza dei conigli.",
      q: ["Qual è il numero che segue nella successione di Fibonacci 1, 1, 2, 3, 5, 8, …?", ["13", "11", "16", "10"], "Ogni termine è la somma dei due precedenti: 5 + 8 = 13."] },
    { id: "occhiali", era: 2, name: "Gli occhiali", year: "~ 1286", req: ["ottica"], eff: { prod: "copi", x: 2 },
      card: "In Italia, probabilmente a Pisa o a Venezia, si montano due lenti convergenti su una montatura. I copisti anziani possono continuare a leggere e scrivere.",
      q: ["Quale tipo di lente corregge la presbiopia?", ["Lente convergente", "Lente divergente", "Lente piana", "Specchio concavo"], "La presbiopia rende difficile mettere a fuoco da vicino: una lente convergente aiuta il cristallino."] },
    { id: "orologio", era: 2, name: "L'orologio meccanico", year: "~ 1300", req: ["bussola"], eff: { prod: "alch", x: 3 },
      card: "Lo scappamento a verga permette di scandire il tempo con ingranaggi e pesi. Le città si riempiono di torri con l'orologio: il tempo diventa misurabile per tutti.",
      q: ["A che cosa serve lo scappamento in un orologio meccanico?", ["Libera l'energia a piccoli scatti regolari", "Fa suonare le campane", "Ricarica il peso", "Indica le fasi lunari"], "Lo scappamento ferma e libera gli ingranaggi a intervalli regolari: senza, il peso cadrebbe tutto in una volta."] },
    { id: "impeto", era: 2, name: "La teoria dell'impeto", year: "~ 1340", req: ["fibonacci"], eff: { clickPct: .05 },
      card: "Giovanni Buridano spiega che un corpo lanciato continua a muoversi perché ha ricevuto un «impeto». È un passo verso il concetto di quantità di moto e di inerzia.",
      q: ["Quale concetto della fisica moderna anticipa l'impeto di Buridano?", ["La quantità di moto", "L'entropia", "La carica elettrica", "La temperatura"], "Buridano lega l'impeto alla velocità e alla quantità di materia: un'idea vicina a p = m·v."] },
    { id: "polvere", era: 2, name: "La polvere da sparo", year: "~ 850", req: [], eff: { click: 2 },
      card: "Gli alchimisti cinesi, cercando l'elisir dell'immortalità, mescolano salnitro, zolfo e carbone. Ne esce invece la prima esplosione chimica controllata.",
      q: ["Quali sono i tre ingredienti della polvere nera?", ["Salnitro, zolfo e carbone", "Sale, pepe e farina", "Ferro, rame e stagno", "Acqua, olio e cera"], "Il salnitro (nitrato di potassio) fornisce l'ossigeno che fa bruciare rapidamente zolfo e carbone."] },
    { id: "stampa", era: 2, name: "La stampa a caratteri mobili", year: "~ 1450", req: ["occhiali", "impeto", "canone"], eff: { all: 2 }, next: 3,
      card: "Gutenberg combina caratteri metallici, inchiostro a olio e torchio. In pochi decenni in Europa circolano milioni di libri: le idee viaggiano più veloci che mai.",
      q: ["Qual è il primo grande libro stampato da Gutenberg?", ["La Bibbia", "L'Almagesto", "La Divina Commedia", "Gli Elementi di Euclide"], "La Bibbia di Gutenberg, stampata a Magonza intorno al 1455."] },

    // ---------- Rivoluzione scientifica
    { id: "copernico", era: 3, name: "Copernico rimette il Sole al centro", year: "1543", req: [], eff: { prod: "acca", x: 2 },
      card: "Nel De revolutionibus Copernico propone che la Terra e i pianeti girino intorno al Sole. Il modello spiega in modo naturale il moto retrogrado dei pianeti.",
      q: ["Che cosa spiega in modo semplice il modello di Copernico?", ["Il moto retrogrado apparente dei pianeti", "Le maree", "Il colore del cielo", "Le eclissi di Luna"], "Il moto retrogrado appare quando la Terra «sorpassa» un pianeta esterno: non servono epicicli."] },
    { id: "vesalio", era: 3, name: "L'anatomia di Vesalio", year: "1543", req: [], eff: { all: 1.5 },
      card: "Andrea Vesalio seziona corpi umani e corregge centinaia di errori di Galeno, che aveva studiato soprattutto animali. Le sue tavole anatomiche sono capolavori.",
      q: ["Perché Galeno aveva commesso errori sull'anatomia umana?", ["Aveva sezionato soprattutto animali", "Non sapeva leggere", "Usava un microscopio difettoso", "Copiava dai Babilonesi"], "A Roma la dissezione umana era vietata: Galeno studiava scimmie e maiali e trasferiva i risultati all'uomo."] },
    { id: "tycho", era: 3, name: "Le osservazioni di Tycho Brahe", year: "1572", req: ["copernico"], eff: { prod: "osso", x: 2 },
      card: "Senza cannocchiale, Tycho misura le posizioni dei pianeti con una precisione mai vista. Osserva una nuova stella e dimostra che il cielo non è immutabile.",
      q: ["Che cosa osservò Tycho Brahe nel 1572?", ["Una supernova, una «stella nuova»", "Gli anelli di Saturno", "Le lune di Giove", "La galassia di Andromeda"], "La «stella nuova» del 1572 era una supernova: il cielo delle stelle fisse poteva cambiare."] },
    { id: "keplero", era: 3, name: "Le leggi di Keplero", year: "1609", req: ["tycho"], eff: { clickPct: .05 },
      card: "Dai dati di Tycho, Keplero scopre che i pianeti si muovono su ellissi con il Sole in un fuoco, e più veloci quando sono vicini al Sole.",
      q: ["Secondo la prima legge di Keplero, le orbite dei pianeti sono", ["ellissi con il Sole in uno dei fuochi", "cerchi perfetti con il Sole al centro", "spirali", "parabole"], "Keplero abbandona i cerchi: l'orbita di Marte si spiega solo con un'ellisse."] },
    { id: "galileo", era: 3, name: "Il Sidereus Nuncius", year: "1610", req: ["copernico"], eff: { click: 3 },
      card: "Galileo punta il cannocchiale verso il cielo: montagne sulla Luna, migliaia di stelle nella Via Lattea, quattro lune intorno a Giove. Lo racconta nel Sidereus Nuncius, il libro che dà il nome a questo gioco.",
      q: ["Quali scoperte racconta Galileo nel Sidereus Nuncius?", ["Le lune di Giove e i monti della Luna", "Gli anelli di Urano", "La gravitazione universale", "Le leggi del pendolo"], "Nel 1610 Galileo descrive i satelliti di Giove (le «stelle medicee») e i rilievi lunari."] },
    { id: "harvey", era: 3, name: "La circolazione del sangue", year: "1628", req: ["vesalio"], eff: { prod: "labo", x: 2 },
      card: "William Harvey calcola quanto sangue pompa il cuore: troppo per essere prodotto di continuo. Ne deduce che il sangue circola in un circuito chiuso.",
      q: ["Quale ragionamento convinse Harvey che il sangue circola?", ["Il cuore ne pompa troppo per essere prodotto di continuo dal cibo", "Il sangue cambia colore", "Il cuore batte una volta al giorno", "Il sangue è più pesante dell'acqua"], "Moltiplicando il volume pompato per i battiti, si ottengono chili di sangue all'ora: deve essere lo stesso che torna."] },
    { id: "cartesio", era: 3, name: "La geometria di Cartesio", year: "1637", req: [], eff: { prod: "acca", x: 2 },
      card: "Con gli assi cartesiani ogni curva diventa un'equazione e ogni equazione una curva: geometria e algebra si uniscono.",
      q: ["Nel piano cartesiano, l'equazione x² + y² = 1 descrive", ["una circonferenza di raggio 1", "una retta", "una parabola", "un'iperbole"], "I punti a distanza 1 dall'origine soddisfano x² + y² = 1."] },
    { id: "torricelli", era: 3, name: "Il barometro di Torricelli", year: "1643", req: ["galileo"], eff: { prod: "osso", x: 2 },
      card: "Un tubo pieno di mercurio capovolto in una vaschetta si svuota fino a 76 cm: sopra resta il vuoto. L'aria ha un peso, e la pressione atmosferica si può misurare.",
      q: ["A che altezza si ferma la colonna di mercurio di Torricelli al livello del mare?", ["Circa 76 cm", "Circa 10 m", "Circa 1 cm", "Arriva sempre in cima al tubo"], "La pressione atmosferica regge 760 mm di mercurio; con l'acqua servirebbero più di 10 m."] },
    { id: "calcolo", era: 3, name: "Il calcolo infinitesimale", year: "1684", req: ["cartesio"], eff: { all: 2 },
      card: "Newton e Leibniz, indipendentemente, inventano derivate e integrali. La notazione di Leibniz, dy/dx e ∫, è quella che usiamo ancora oggi.",
      q: ["Che cosa rappresenta geometricamente la derivata di una funzione in un punto?", ["La pendenza della retta tangente", "L'area sotto la curva", "Il valore massimo della funzione", "La lunghezza della curva"], "La derivata è il coefficiente angolare della tangente; l'area sotto la curva è l'integrale."] },
    { id: "newton", era: 3, name: "I Principia di Newton", year: "1687", req: ["keplero", "galileo"], eff: { prod: "labo", x: 3 },
      card: "Tre leggi del moto e la gravitazione universale: la stessa forza che fa cadere una mela tiene la Luna in orbita. Le leggi di Keplero diventano conseguenze.",
      q: ["Secondo la legge di gravitazione di Newton, se la distanza tra due corpi raddoppia, la forza", ["diventa un quarto", "si dimezza", "raddoppia", "resta uguale"], "F ∝ 1/r²: raddoppiando r la forza si divide per 4."] },
    { id: "linneo", era: 3, name: "La classificazione di Linneo", year: "1735", req: ["harvey"], eff: { click: 2 },
      card: "Linneo dà a ogni specie un nome di due parole, genere e specie, e la ordina in una gerarchia. Noi siamo Homo sapiens.",
      q: ["Nel nome scientifico Homo sapiens, «Homo» indica", ["il genere", "la specie", "la famiglia", "il regno"], "La nomenclatura binomiale scrive prima il genere (con la maiuscola) e poi l'epiteto della specie."] },
    { id: "lavoisier", era: 3, name: "La conservazione della massa", year: "1789", req: ["newton", "torricelli", "calcolo"], eff: { all: 2 }, next: 4,
      card: "Lavoisier pesa con cura reagenti e prodotti in recipienti chiusi: la massa totale non cambia. Nasce la chimica moderna, e il flogisto viene abbandonato.",
      q: ["Che cosa afferma la legge di Lavoisier?", ["In una reazione chimica la massa totale si conserva", "Il calore è un fluido", "L'aria è un elemento", "La massa aumenta bruciando"], "«Nulla si crea, nulla si distrugge, tutto si trasforma»: la massa dei prodotti è uguale a quella dei reagenti."] },

    // ---------- Ottocento
    { id: "volta", era: 4, name: "La pila di Volta", year: "1800", req: [], eff: { prod: "soci", x: 2 },
      card: "Dischi di zinco e rame separati da panno imbevuto di salamoia: la prima sorgente di corrente continua. Da qui parte tutta l'elettrotecnica.",
      q: ["Che cosa produce una pila?", ["Una corrente elettrica continua da una reazione chimica", "Un campo magnetico costante senza corrente", "Luce dal calore", "Elettricità statica per strofinio"], "La pila converte energia chimica in energia elettrica, con una differenza di potenziale costante."] },
    { id: "dalton", era: 4, name: "La teoria atomica di Dalton", year: "1808", req: [], eff: { prod: "poli", x: 2 },
      card: "Dalton riprende l'idea di Democrito con i dati della chimica: ogni elemento è fatto di atomi tutti uguali, che si combinano in rapporti di numeri interi.",
      q: ["Quale legge sperimentale sostiene la teoria atomica di Dalton?", ["Le proporzioni multiple: gli elementi si combinano in rapporti interi", "La legge di Ohm", "La legge di gravitazione", "Il principio di Archimede"], "Due elementi che formano più composti lo fanno in rapporti di massa semplici: segno di unità indivisibili."] },
    { id: "carnot", era: 4, name: "Il ciclo di Carnot", year: "1824", req: [], eff: { prod: "indu", x: 2 },
      card: "Sadi Carnot studia le macchine a vapore e trova il limite massimo di rendimento di qualunque motore termico: dipende solo dalle temperature.",
      q: ["Il rendimento massimo di una macchina termica tra le temperature T₁ > T₂ è", ["1 − T₂/T₁", "T₂/T₁", "1", "T₁ − T₂"], "η = 1 − T₂/T₁ (temperature assolute): nessun motore può superarlo."] },
    { id: "faraday", era: 4, name: "L'induzione di Faraday", year: "1831", req: ["volta"], eff: { click: 3 },
      card: "Muovendo un magnete dentro una bobina nasce una corrente. È il principio di ogni generatore elettrico e di ogni trasformatore.",
      q: ["Quando si genera una corrente indotta in una spira?", ["Quando varia il flusso magnetico che la attraversa", "Quando il magnete è fermo dentro la spira", "Solo con correnti alternate già presenti", "Quando la spira è di plastica"], "Legge di Faraday: la forza elettromotrice è proporzionale alla variazione del flusso magnetico."] },
    { id: "pasteur", era: 4, name: "La teoria dei germi", year: "1862", req: [], eff: { all: 1.5 },
      card: "Con i suoi flaconi a collo di cigno Pasteur dimostra che i microrganismi non nascono spontaneamente. Le malattie infettive hanno una causa: i germi.",
      q: ["Che cosa dimostrò l'esperimento dei flaconi a collo di cigno?", ["La vita microbica non nasce spontaneamente nel brodo sterile", "I batteri sono fatti di cellule", "I virus sono più piccoli dei batteri", "Il brodo bollito si guasta prima"], "Il collo curvo blocca i microbi dell'aria: il brodo resta limpido finché il collo non viene rotto."] },
    { id: "darwin", era: 4, name: "L'origine delle specie", year: "1859", req: [], eff: { prod: "soci", x: 2 },
      card: "Darwin spiega la varietà dei viventi con la selezione naturale: chi ha caratteri più adatti lascia più discendenti, e le specie cambiano nel tempo.",
      q: ["Che cosa dice la selezione naturale?", ["Gli individui più adatti all'ambiente lasciano in media più discendenti", "Gli organismi cambiano per volontà propria", "Le specie non cambiano mai", "Solo gli animali più grandi sopravvivono"], "Variazione ereditabile più riproduzione differenziale: i caratteri vantaggiosi si diffondono."] },
    { id: "maxwell", era: 4, name: "Le equazioni di Maxwell", year: "1865", req: ["faraday"], eff: { all: 2 },
      card: "Quattro equazioni unificano elettricità e magnetismo, e prevedono onde elettromagnetiche che viaggiano alla velocità della luce: la luce è un'onda elettromagnetica.",
      q: ["Quale conclusione trasse Maxwell dalle sue equazioni?", ["La luce è un'onda elettromagnetica", "La luce è fatta di particelle pesanti", "Il magnetismo non esiste senza ferro", "Le cariche si muovono più veloci della luce"], "La velocità delle onde previste, 1/√(ε₀μ₀), coincide con quella della luce."] },
    { id: "mendel", era: 4, name: "Le leggi di Mendel", year: "1866", req: ["darwin"], eff: { prod: "poli", x: 2 },
      card: "Incrociando piselli, il monaco Gregor Mendel scopre che i caratteri si ereditano come unità discrete, i futuri geni. Il suo lavoro resterà ignorato per 35 anni.",
      q: ["Incrociando due piante eterozigoti Aa, che frazione della prole mostra il carattere recessivo?", ["Un quarto", "La metà", "Tre quarti", "Nessuna"], "Solo aa mostra il carattere recessivo: 1 su 4 combinazioni (AA, Aa, aA, aa)."] },
    { id: "mendeleev", era: 4, name: "La tavola periodica", year: "1869", req: ["dalton"], eff: { prod: "indu", x: 3 },
      card: "Mendeleev ordina gli elementi per massa e proprietà, lascia caselle vuote e prevede elementi non ancora scoperti, come il gallio e il germanio.",
      q: ["Perché la tavola di Mendeleev fu così convincente?", ["Prevedeva elementi ancora sconosciuti con le loro proprietà", "Era in ordine alfabetico", "Conteneva solo i metalli", "Era stata votata dagli scienziati"], "Il gallio, scoperto nel 1875, aveva le proprietà previste per l'«eka-alluminio»."] },
    { id: "boltzmann", era: 4, name: "L'entropia di Boltzmann", year: "1877", req: ["carnot"], eff: { clickPct: .05 },
      card: "Boltzmann lega l'entropia al numero di modi microscopici di realizzare uno stato: S = k log W. Il secondo principio diventa una legge statistica.",
      q: ["Nella formula S = k log W, che cosa conta W?", ["Il numero di microstati compatibili con lo stato macroscopico", "Il lavoro compiuto", "Il peso del sistema", "Il numero di particelle"], "W è la molteplicità: più modi microscopici, più entropia."] },
    { id: "michelson", era: 4, name: "L'esperimento di Michelson e Morley", year: "1887", req: ["maxwell"], eff: { prod: "soci", x: 3 },
      card: "Un interferometro cerca il «vento d'etere» dovuto al moto della Terra. Non trova nulla: la velocità della luce è la stessa in tutte le direzioni.",
      q: ["Qual è stato il risultato dell'esperimento di Michelson e Morley?", ["Nessuna differenza nella velocità della luce nelle due direzioni", "La luce è più lenta nel verso del moto terrestre", "L'etere si muove con la Terra a velocità c", "La luce non interferisce"], "Il risultato nullo metterà in crisi l'etere e preparerà la relatività ristretta."] },
    { id: "raggix", era: 4, name: "I raggi X di Röntgen", year: "1895", req: ["maxwell"], eff: { all: 1.5 },
      card: "Un tubo a raggi catodici fa brillare uno schermo lontano: una radiazione sconosciuta attraversa la carta e la mano, ma non le ossa. La prima radiografia è della mano della moglie.",
      q: ["Perché nelle radiografie le ossa appaiono chiare?", ["Assorbono i raggi X più dei tessuti molli", "Emettono luce propria", "Riflettono i raggi X verso la sorgente", "Sono più calde"], "Le ossa contengono calcio, che assorbe molto i raggi X: la lastra dietro resta meno esposta."] },
    { id: "elettrone", era: 4, name: "La scoperta dell'elettrone", year: "1897", req: ["raggix", "mendeleev", "michelson"], eff: { all: 2 }, next: 5,
      card: "J.J. Thomson misura il rapporto carica/massa dei raggi catodici: sono particelle molto più leggere dell'atomo. L'atomo non è indivisibile.",
      q: ["Che cosa misurò J.J. Thomson per i raggi catodici?", ["Il rapporto tra carica e massa delle particelle", "La loro temperatura", "La massa del protone", "La velocità del suono nel tubo"], "Deviando i raggi con campi elettrici e magnetici ricavò e/m, circa 1800 volte quello dell'idrogeno ionizzato."] },

    // ---------- Novecento
    { id: "planck", era: 5, name: "I quanti di Planck", year: "1900", req: [], eff: { prod: "isti", x: 2 },
      card: "Per spiegare lo spettro del corpo nero Planck ipotizza che l'energia sia scambiata a pacchetti, E = hν. È l'inizio della fisica quantistica.",
      q: ["Secondo Planck, l'energia di un quanto di frequenza ν è", ["E = hν", "E = mc²", "E = ½ m v²", "E = kT"], "h è la costante di Planck, circa 6,6·10⁻³⁴ J·s."] },
    { id: "ristretta", era: 5, name: "La relatività ristretta", year: "1905", req: [], eff: { click: 3 },
      card: "Einstein parte da due postulati: le leggi fisiche e la velocità della luce sono le stesse in tutti i sistemi inerziali. Il tempo si dilata, le lunghezze si contraggono, E = mc².",
      q: ["Un orologio in moto rispetto a te", ["va più lento del tuo", "va più veloce del tuo", "va alla stessa velocità del tuo", "si ferma"], "Dilatazione dei tempi: Δt = γΔτ, con γ > 1."] },
    { id: "rutherford", era: 5, name: "Il nucleo atomico", year: "1911", req: [], eff: { prod: "acce", x: 2 },
      card: "Particelle alfa sparate su una lamina d'oro: quasi tutte passano, poche rimbalzano. Rutherford capisce che la massa dell'atomo è concentrata in un nucleo minuscolo.",
      q: ["Che cosa rivelò l'esperimento della lamina d'oro?", ["L'atomo ha un nucleo piccolo e denso", "L'atomo è una sfera piena di carica uniforme", "Gli elettroni sono nel nucleo", "L'oro è radioattivo"], "Le rare deflessioni a grande angolo erano spiegabili solo con una carica positiva concentrata."] },
    { id: "bohr", era: 5, name: "L'atomo di Bohr", year: "1913", req: ["planck", "rutherford"], eff: { prod: "isti", x: 2 },
      card: "Bohr fa girare gli elettroni solo su orbite permesse, e quando saltano tra un'orbita e l'altra emettono un fotone. Spiega le righe dello spettro dell'idrogeno.",
      q: ["Nel modello di Bohr, perché l'idrogeno emette luce solo a certe frequenze?", ["L'elettrone salta tra livelli di energia discreti", "Il nucleo vibra", "L'elettrone si avvicina a spirale al nucleo", "La luce viene filtrata dall'aria"], "hν = E_n − E_m: solo le differenze tra livelli permessi."] },
    { id: "generale", era: 5, name: "La relatività generale", year: "1915", req: ["ristretta"], eff: { all: 2 },
      card: "La gravità non è una forza ma la curvatura dello spazio-tempo prodotta da massa ed energia. Spiega l'orbita di Mercurio e prevede la deflessione della luce.",
      q: ["Quale fenomeno confermò la relatività generale nell'eclisse del 1919?", ["La deflessione della luce delle stelle vicino al Sole", "Le macchie solari", "La rotazione della Luna", "La velocità del suono nel vuoto"], "Eddington misurò lo spostamento delle stelle vicino al bordo del Sole: il valore previsto da Einstein."] },
    { id: "quantistica", era: 5, name: "La meccanica quantistica", year: "1926", req: ["bohr"], eff: { clickPct: .05 },
      card: "Heisenberg, Schrödinger, Born, Dirac: le particelle sono descritte da una funzione d'onda, e la teoria dà solo probabilità. Nasce il principio di indeterminazione.",
      q: ["Nell'interpretazione di Born, |ψ(x)|² rappresenta", ["la densità di probabilità di trovare la particella in x", "l'energia della particella", "la carica elettrica", "la velocità della particella"], "Il modulo quadro della funzione d'onda è una densità di probabilità."] },
    { id: "penicillina", era: 5, name: "La penicillina", year: "1928", req: [], eff: { prod: "calc", x: 2 },
      card: "Fleming nota che una muffa uccide i batteri nella piastra dimenticata. Prodotta in massa negli anni '40, la penicillina è il primo antibiotico.",
      q: ["Su che cosa agiscono gli antibiotici come la penicillina?", ["Sui batteri", "Sui virus", "Sui funghi della pelle", "Sulle cellule del sangue"], "Gli antibiotici colpiscono strutture dei batteri (la penicillina la parete cellulare); contro i virus non funzionano."] },
    { id: "hubble", era: 5, name: "L'universo in espansione", year: "1929", req: ["generale"], eff: { prod: "acce", x: 3 },
      card: "Hubble misura distanze e velocità delle galassie: più sono lontane, più velocemente si allontanano. L'universo si espande.",
      q: ["Che cosa dice la legge di Hubble?", ["La velocità di allontanamento di una galassia è proporzionale alla sua distanza", "Tutte le galassie si avvicinano", "Le galassie più lontane sono più lente", "Le galassie sono ferme"], "v = H₀ d: il segno di un universo in espansione uniforme."] },
    { id: "turing", era: 5, name: "La macchina di Turing", year: "1936", req: [], eff: { prod: "calc", x: 2 },
      card: "Turing definisce che cosa significa «calcolare» con una macchina ideale fatta di un nastro e di regole. Dimostra anche che alcuni problemi non si possono risolvere con un algoritmo.",
      q: ["Quale problema Turing dimostrò essere indecidibile?", ["Stabilire se un programma qualsiasi si fermerà", "Sommare due numeri", "Ordinare una lista", "Trovare il massimo di un elenco"], "Il problema dell'arresto: nessun algoritmo può deciderlo per ogni programma."] },
    { id: "fissione", era: 5, name: "La fissione nucleare", year: "1938", req: ["rutherford"], eff: { all: 1.5 },
      card: "Hahn e Strassmann trovano bario dopo aver bombardato l'uranio con neutroni; Meitner e Frisch capiscono che il nucleo si è spezzato liberando un'enorme energia.",
      q: ["Da dove viene l'energia liberata nella fissione?", ["Dalla differenza di massa tra il nucleo iniziale e i prodotti", "Dalla combustione dell'uranio", "Dagli elettroni che cambiano orbita", "Dal calore dei neutroni"], "I prodotti hanno meno massa del nucleo iniziale: la differenza diventa energia, E = Δm c²."] },
    { id: "transistor", era: 5, name: "Il transistor", year: "1947", req: ["quantistica"], eff: { prod: "calc", x: 3 },
      card: "Ai Bell Labs Bardeen, Brattain e Shockley costruiscono un amplificatore a semiconduttore. Piccolissimo e affidabile, rende possibili i computer moderni.",
      q: ["Di che materiale sono fatti di solito i transistor?", ["Semiconduttori come il silicio", "Rame puro", "Vetro", "Plastica isolante"], "Il silicio drogato permette di controllare la corrente con piccole tensioni."] },
    { id: "dna", era: 5, name: "La doppia elica del DNA", year: "1953", req: ["penicillina"], eff: { prod: "isti", x: 3 },
      card: "Dalle immagini di diffrazione di Rosalind Franklin, Watson e Crick ricavano la struttura del DNA: due filamenti che si appaiano A con T e C con G.",
      q: ["Nel DNA, l'adenina (A) si appaia con", ["la timina (T)", "la citosina (C)", "la guanina (G)", "un'altra adenina"], "Le coppie sono A–T e C–G, tenute insieme da legami a idrogeno."] },
    { id: "apollo", era: 5, name: "L'uomo sulla Luna", year: "1969", req: ["transistor", "hubble"], eff: { click: 3 },
      card: "L'Apollo 11 porta Armstrong e Aldrin sulla Luna. Il computer di bordo aveva meno memoria di una calcolatrice tascabile di oggi.",
      q: ["Quanto impiega la luce a viaggiare dalla Luna alla Terra?", ["Poco più di un secondo", "Circa 8 minuti", "Circa un'ora", "Circa un giorno"], "La Luna è a circa 384 000 km: la luce impiega circa 1,3 secondi."] },
    { id: "web", era: 5, name: "Il World Wide Web", year: "1989", req: ["turing", "apollo", "dna", "fissione"], eff: { all: 2 }, next: 6,
      card: "Al CERN Tim Berners-Lee propone un sistema di documenti collegati da link, per condividere le informazioni tra i fisici. In pochi anni cambia il mondo.",
      q: ["In quale laboratorio è nato il World Wide Web?", ["Il CERN di Ginevra", "La NASA", "Il MIT", "La Silicon Valley"], "Tim Berners-Lee lo propose al CERN nel 1989; il primo sito web era del CERN."] },

    // ---------- Oggi
    { id: "esopianeti", era: 6, name: "Il primo esopianeta", year: "1995", req: [], eff: { prod: "rete", x: 2 },
      card: "Mayor e Queloz trovano un pianeta gigante attorno alla stella 51 Pegasi, misurando il dondolio della stella. Oggi se ne conoscono migliaia.",
      q: ["Con quale metodo fu scoperto il primo esopianeta attorno a una stella simile al Sole?", ["La variazione di velocità radiale della stella", "Una fotografia diretta del pianeta", "Un'eclisse di Luna", "Una sonda spaziale"], "Il pianeta fa oscillare la stella: l'effetto Doppler nella sua luce rivela il compagno."] },
    { id: "oscura", era: 6, name: "L'espansione accelerata", year: "1998", req: [], eff: { prod: "tele", x: 2 },
      card: "Le supernove lontane sono più deboli del previsto: l'espansione dell'universo accelera. La causa, chiamata energia oscura, è ancora un mistero.",
      q: ["Quale tipo di oggetti fu usato come «candela standard» per scoprire l'accelerazione?", ["Le supernove di tipo Ia", "I pianeti", "Le comete", "Le nebulose planetarie"], "Le supernove Ia hanno una luminosità massima quasi uguale: dalla luminosità apparente si ricava la distanza."] },
    { id: "genoma", era: 6, name: "Il genoma umano", year: "2003", req: [], eff: { prod: "ia", x: 2 },
      card: "Dopo 13 anni il Progetto Genoma Umano legge quasi tutti i 3 miliardi di basi del nostro DNA. Oggi un genoma si legge in un giorno.",
      q: ["Circa quanti geni che codificano proteine ha l'essere umano?", ["Circa 20 000", "Circa 200", "Circa 2 milioni", "Circa 3 miliardi"], "Sono circa 20 000: molti meno di quanto si pensava. 3 miliardi è il numero di basi."] },
    { id: "higgs", era: 6, name: "Il bosone di Higgs", year: "2012", req: ["esopianeti"], eff: { click: 3 },
      card: "A LHC, al CERN, gli esperimenti ATLAS e CMS osservano una nuova particella di circa 125 GeV: è il bosone previsto da Higgs nel 1964, l'ultimo tassello del Modello Standard.",
      q: ["A che cosa è legato il campo di Higgs?", ["Alla massa delle particelle elementari", "Alla carica elettrica", "Alla gravità dei pianeti", "Al colore della luce"], "Le particelle che interagiscono col campo di Higgs acquistano massa."] },
    { id: "crispr", era: 6, name: "CRISPR", year: "2012", req: ["genoma"], eff: { prod: "rete", x: 3 },
      card: "Doudna e Charpentier trasformano un sistema di difesa dei batteri in uno strumento per modificare il DNA in un punto preciso, come un «taglia e incolla» genetico.",
      q: ["Da dove viene il sistema CRISPR-Cas9?", ["Dal sistema immunitario dei batteri contro i virus", "Dai globuli bianchi umani", "Dalle piante carnivore", "È stato progettato al computer da zero"], "I batteri conservano pezzi di DNA dei virus e usano Cas9 per tagliarli se tornano."] },
    { id: "onde", era: 6, name: "Le onde gravitazionali", year: "2015", req: ["oscura"], eff: { all: 2 },
      card: "LIGO registra un'increspatura dello spazio-tempo prodotta dalla fusione di due buchi neri a 1,3 miliardi di anni luce. Einstein le aveva previste cent'anni prima.",
      q: ["Di quanto cambiò la lunghezza dei bracci di LIGO (4 km) al passaggio dell'onda?", ["Meno di un millesimo del diametro di un protone", "Circa un millimetro", "Circa un metro", "Circa un centimetro"], "Una variazione relativa di circa 10⁻²¹: lo strumento più sensibile mai costruito."] },
    { id: "quantico", era: 6, name: "Il vantaggio quantistico", year: "2019", req: ["higgs"], eff: { prod: "ia", x: 2 },
      card: "Un processore a qubit superconduttori esegue in pochi minuti un calcolo che richiederebbe moltissimo tempo a un supercomputer classico. Il calcolo quantistico è iniziato.",
      q: ["Che cosa ha di speciale un qubit rispetto a un bit?", ["Può trovarsi in una sovrapposizione di 0 e 1", "Vale sempre 1", "Può valere da 0 a 10", "È più grande"], "Un qubit è α|0⟩ + β|1⟩: con molti qubit entangled si esplorano molti stati insieme."] },
    { id: "buconero", era: 6, name: "L'immagine di un buco nero", year: "2019", req: ["onde"], eff: { prod: "tele", x: 3 },
      card: "L'Event Horizon Telescope, una rete di radiotelescopi grande come la Terra, fotografa l'ombra del buco nero al centro della galassia M87.",
      q: ["Perché per fotografare il buco nero servì una rete di telescopi su tutta la Terra?", ["Per avere un'apertura grande quanto il pianeta e quindi una risoluzione altissima", "Per vederlo di giorno e di notte", "Perché il buco nero si muove velocemente", "Per avere più luce visibile"], "La risoluzione è circa λ/D: con D pari al diametro terrestre si distinguono dettagli piccolissimi."] },
    { id: "alphafold", era: 6, name: "AlphaFold", year: "2020", req: ["crispr", "quantico"], eff: { clickPct: .05 },
      card: "Una rete neurale prevede la forma tridimensionale delle proteine dalla loro sequenza con precisione vicina a quella sperimentale: un problema aperto da cinquant'anni.",
      q: ["Che cosa prevede AlphaFold?", ["La struttura 3D di una proteina dalla sequenza di amminoacidi", "Il meteo", "Le orbite dei pianeti", "Il prezzo delle azioni"], "Il «ripiegamento» della catena di amminoacidi ne determina la funzione."] },
    { id: "mrna", era: 6, name: "I vaccini a mRNA", year: "2020", req: ["crispr"], eff: { all: 1.5 },
      card: "Decenni di ricerca di Karikó e Weissman permettono vaccini che insegnano alle cellule a produrre una proteina del virus, sviluppati in meno di un anno.",
      q: ["Che cosa contiene un vaccino a mRNA?", ["Le istruzioni per far produrre alle cellule una proteina del virus", "Il virus vivo", "DNA che modifica il genoma", "Anticorpi già pronti"], "L'mRNA viene letto dai ribosomi e poi degradato; non entra nel nucleo e non modifica il DNA."] },
    { id: "webb", era: 6, name: "Il telescopio James Webb", year: "2021", req: ["buconero"], eff: { prod: "tele", x: 2 },
      card: "Uno specchio di 6,5 metri, dorato e pieghevole, osserva nell'infrarosso a 1,5 milioni di km dalla Terra: vede le prime galassie dell'universo.",
      q: ["Perché il James Webb osserva soprattutto nell'infrarosso?", ["La luce delle galassie più lontane è spostata verso il rosso dall'espansione", "L'infrarosso è più luminoso", "Lo specchio d'oro non riflette il visibile", "Per non disturbare la Terra"], "Il redshift cosmologico sposta la luce ultravioletta e visibile delle prime galassie nell'infrarosso."] },
    { id: "prossimo", era: 6, name: "Il prossimo passo", year: "domani", req: ["alphafold", "mrna", "webb"], eff: { all: 3 }, next: 7,
      card: "La storia della scienza non finisce: materia oscura, gravità quantistica, l'origine della vita. Le prossime scoperte toccano a chi studia oggi.",
      q: ["Quale di queste è ancora una domanda aperta della fisica?", ["Come unire relatività generale e meccanica quantistica", "Se la Terra gira intorno al Sole", "Se esistono gli atomi", "Quanto vale la velocità della luce"], "Una teoria quantistica della gravità coerente non esiste ancora."] },
    // scoperte rare: si sbloccano solo dalla seconda storia in poi (nuova partita+)
    { id: "lascaux", era: 0, rare: 1, name: "Le pitture di Lascaux", year: "~ 17 000 a.C.", req: [], eff: { all: 1.5 },
      card: "Cavalli, tori e cervi dipinti con ocra e carbone nel buio di una grotta: le prime immagini rimaste ci dicono che qualcuno osservava gli animali con attenzione e voleva ricordarli.",
      q: ["In quale paese si trova la grotta di Lascaux?", ["Francia", "Spagna", "Italia", "Germania"], "Lascaux è in Dordogna, nel sud-ovest della Francia; fu scoperta da quattro ragazzi nel 1940."] },
    { id: "anticitera", era: 1, rare: 1, name: "Il meccanismo di Anticitera", year: "~ 100 a.C.", req: [], eff: { all: 1.5 },
      card: "Trovato in un relitto greco nel 1901: decine di ruote dentate di bronzo che riproducevano i moti del Sole e della Luna e prevedevano le eclissi. Niente di così complesso si rivede per più di mille anni.",
      q: ["Che cosa calcolava il meccanismo di Anticitera?", ["Le posizioni di Sole e Luna e le eclissi", "L'ora esatta con un pendolo", "La profondità del mare", "Il peso del carico delle navi"], "Con i suoi ingranaggi era un calendario astronomico: fasi lunari, eclissi, perfino i cicli dei giochi olimpici."] },
    { id: "arcobaleno", era: 2, rare: 1, name: "L'arcobaleno spiegato", year: "~ 1304", req: [], eff: { all: 1.5 },
      card: "Teodorico di Freiberg riempie d'acqua sfere di vetro e segue i raggi di luce: l'arcobaleno nasce in ogni singola goccia, dove la luce si rifrange entrando, si riflette sul fondo e si rifrange di nuovo uscendo.",
      q: ["Come spiegò l'arcobaleno Teodorico di Freiberg?", ["Con la rifrazione e la riflessione della luce dentro ogni goccia", "Come riflesso del mare sulle nuvole", "Come luce emessa dalle nuvole stesse", "Come ombra della Terra sul cielo"], "Usò sfere di vetro piene d'acqua come gocce giganti: una spiegazione sperimentale che Cartesio ritroverà tre secoli dopo."] },
    { id: "animalcoli", era: 3, rare: 1, name: "Gli animalcoli di van Leeuwenhoek", year: "1676", req: [], eff: { all: 1.5 },
      card: "Con microscopi a una sola lente fatti da sé, un mercante di stoffe di Delft vede in una goccia d'acqua migliaia di «animaletti»: sono i primi microrganismi mai osservati.",
      q: ["Che cosa vide per primo van Leeuwenhoek?", ["Microrganismi in una goccia d'acqua", "Le lune di Giove", "La circolazione del sangue", "Le cellule del sughero"], "Protozoi e batteri: le cellule del sughero le aveva viste Hooke, le lune di Giove Galileo."] },
    { id: "radioattivita", era: 4, rare: 1, name: "La radioattività", year: "1896", req: [], eff: { all: 1.5 },
      card: "Henri Becquerel lascia dei sali di uranio su una lastra fotografica chiusa in un cassetto: la lastra si annerisce anche al buio. La materia emette energia da sola; Marie e Pierre Curie ne troveranno le sorgenti.",
      q: ["Come si accorse Becquerel della radioattività?", ["Sali di uranio annerivano lastre fotografiche anche al buio", "Un tubo a vuoto faceva brillare uno schermo", "Un ago magnetico si muoveva vicino a un filo", "Una stella cambiava colore"], "Pensava servisse la luce del Sole, ma le lastre rimaste nel cassetto erano annerite lo stesso."] },
    { id: "fondo", era: 5, rare: 1, name: "La radiazione cosmica di fondo", year: "1965", req: [], eff: { all: 1.5 },
      card: "Penzias e Wilson sentono nella loro antenna un fruscio che arriva da ogni direzione del cielo. Non sono i piccioni nell'antenna: è la luce rimasta dal Big Bang, raffreddata a meno di 3 gradi sopra lo zero assoluto.",
      q: ["Come fu scoperta la radiazione cosmica di fondo?", ["Un rumore radio che arrivava da tutte le direzioni", "Una foto del telescopio Hubble", "L'esplosione di una supernova vicina", "Un errore di calcolo di Einstein"], "Un'antenna per le telecomunicazioni captava un segnale debole e uguale ovunque: l'eco del Big Bang."] },
    { id: "sintetico", era: 6, rare: 1, name: "Il primo genoma sintetico", year: "2010", req: [], eff: { all: 1.5 },
      card: "Il gruppo di Craig Venter scrive al computer il DNA di un batterio, lo costruisce pezzo per pezzo in laboratorio e lo trapianta in una cellula: la cellula vive e si divide seguendo il genoma sintetico.",
      q: ["Che cosa fece nel 2010 il gruppo di Craig Venter?", ["Fece vivere un batterio con un genoma costruito in laboratorio", "Clonò la prima pecora", "Fotografò un singolo atomo", "Scoprì un pianeta abitabile"], "Il batterio Mycoplasma mycoides JCVI-syn1.0: nel suo DNA c'erano perfino delle «filigrane» con nomi e citazioni."] }
  ];
  // immagini vere da Wikimedia Commons: [file, che cosa si vede, autore e licenza]; si caricano solo con la rete
  const IMG = {"fuoco":["Large_bonfire.jpg","Un falò: legna che brucia all'aria aperta","Fir0002, CC BY-SA 3.0"],"pietra":["Handaxe_by_John_Frere.png","Utensili di selce disegnati da John Frere nel 1797, tra i primi a riconoscerli come opera umana","John Frere, pubblico dominio"],"luna":["Ishango_bone_(cropped).jpg","L'osso di Ishango (Congo, ~20 000 anni fa): le tacche incise forse contano giorni o fasi lunari","Joeykentin, CC BY-SA 4.0"],"agri":["Triticum_monococcum0.jpg","Spighe di farro piccolo (Triticum monococcum), uno dei primi cereali coltivati","CC BY-SA 3.0"],"ruota":["Ljubljana_Marshes_Wheel_with_axle_(oldest_wooden_wheel_yet_discovered).jpg","La ruota delle paludi di Lubiana con il suo asse, ~5150 anni fa: la più antica ruota di legno trovata","Petar Milošević, CC BY-SA 4.0"],"scrittura":["Cuneiform_script2.jpg","Una tavoletta d'argilla scritta, dalla Mesopotamia","pubblico dominio"],"babi":["YBC-7289-OBV-REV.jpg","La tavoletta YBC 7289 (~1800 a.C.): un quadrato con le diagonali e un numero scritto lungo una di esse","Urcia, A., Yale Peabody Museum of Natural…, CC0"],"ippo":["Hippocrates.jpg","Ippocrate in un'incisione","Unidentified engraver, pubblico dominio"],"pita":["Plimpton_322.jpg","La tavoletta babilonese Plimpton 322: un elenco di terne pitagoriche, mille anni prima di Pitagora","photo author unknown, pubblico dominio"],"atomi":["Bust_of_an_unknown_Greek_-_Museo_archeologico_nazionale_di_Napoli.jpg","Busto di un filosofo greco al Museo archeologico di Napoli, a lungo identificato con Democrito","CC BY-SA 3.0"],"euclide":["P._Oxy._I_29.jpg","Il papiro di Ossirinco I 29 (~100 d.C.): uno dei frammenti più antichi degli Elementi","Euclid, pubblico dominio"],"archi":["Retrato_de_un_erudito_(¿Arquímedes?),_por_Domenico_Fetti.jpg","Un erudito, forse Archimede, dipinto da Domenico Fetti (1620)","Domenico Fetti, pubblico dominio"],"erato":["Portrait_of_Eratosthenes.png","Eratostene in un ritratto immaginario","pubblico dominio"],"tolomeo":["Almageste_de_Ptolémée_-_BNF_Lat16200_f1.jpg","Una pagina di un manoscritto latino medievale dell'Almagesto","Almagest Master, pubblico dominio"],"zero":["Bakhshali_manuscript.jpg","Il manoscritto Bakhshali, uno dei più antichi testi di matematica indiana","National Geographic, pubblico dominio"],"sapienza":["Maqamat_hariri.jpg","Studiosi in una biblioteca, miniatura delle Maqamat di al-Hariri (1237)","Zereshk, pubblico dominio"],"algebra":["Image-Al-Kitāb_al-muḫtaṣar_fī_ḥisāb_al-ğabr_wa-l-muqābala.jpg","Una pagina del libro di al-Khwarizmi sul calcolo per «al-jabr» e «al-muqabala»","Muḥammad ibn Musa al-Khwarizmi, pubblico dominio"],"ottica":["Book_of_Optics_Cover_Page.jpg","Il frontespizio dell'edizione latina dell'Ottica di Alhazen (1572)","Ibn al-Haytham, Vitello, Friedrich Risner, pubblico dominio"],"canone":["Avicenna_canon_1597.jpg","Un'edizione del Canone di Avicenna del 1597","pubblico dominio"],"bussola":["2016_Busola.JPG","Una bussola","Jacek Halicki, CC BY-SA 4.0"],"fibonacci":["Liber_abbaci_magliab_f124r.jpg","Una pagina del Liber Abaci, con la successione di Fibonacci nel margine","pubblico dominio"],"occhiali":["2023_Okulary_korekcyjne.jpg","Occhiali da vista di oggi","Jacek Halicki, CC BY-SA 4.0"],"orologio":["Anchor_escapement_animation_217x328px.gif","Uno scappamento ad àncora","Chetvorno, CC0"],"impeto":["Iohannes_Buridanus_(Paris_ca._1370,_Kraków_cod._BJ_1771,_fol._142v).jpg","Giovanni Buridano in un manoscritto del Trecento","pubblico dominio"],"polvere":["Black_Powder-1.JPG","Polvere nera","Lord Mountbatten, CC BY-SA 3.0"],"stampa":["Gutenberg_Bible.jpg","Un libro stampato da Gutenberg (~1455)","Moses, et al, CC BY-SA 3.0"],"copernico":["De_revolutionibus_1543.png","Lo schema di Copernico nel De revolutionibus (1543): il Sole al centro","derivative work of Johannes Petreius 1543…, pubblico dominio"],"vesalio":["Vesalius_Fabrica_fronticepiece.jpg","Il frontespizio del De humani corporis fabrica di Vesalio (1543)","pubblico dominio"],"tycho":["SN_1572_Tycho's_Supernova.jpg","Il punto del cielo osservato da Tycho come appare oggi, in una foto composita","NASA/JPL-Caltech/WISE Team, pubblico dominio"],"keplero":["Astronomia_Nova.jpg","Il frontespizio dell'Astronomia nova di Keplero (1609)","Johannes Kepler, pubblico dominio"],"galileo":["Houghton_IC6.G1333.610sa_-_Sidereus_nuncius.jpg","Il frontespizio del Sidereus Nuncius (1610)","Galileo Galilei, pubblico dominio"],"harvey":["Illustrations_de_Exercitatio_anatomica_de_motu_cordis_et_sanguinis_in_animalibus..._-_(Non_identifié)_;_William_Harvey,_aut._du_texte_-_btv1b2100015j_(1_of_2).jpg","Le vene del braccio nel De motu cordis di Harvey (1628)","Harvey, William (1578-1657). Auteur du…, pubblico dominio"],"cartesio":["GeometryDescartes.JPG","Una pagina della Géométrie di Cartesio (1637)","pubblico dominio"],"torricelli":["Evangelista_Torricelli_by_Lorenzo_Lippi_(circa_1647,_Galleria_Silvano_Lodi_&_Due).jpg","Evangelista Torricelli dipinto da Lorenzo Lippi (~1647)","Lorenzo Lippi, pubblico dominio"],"calcolo":["Leibniz-Acta-1684-NovaMethodus.jpg","L'articolo del 1684 in cui Leibniz pubblica per la prima volta il calcolo differenziale","G. W. Leibniz, pubblico dominio"],"newton":["NewtonsPrincipia.jpg","Il frontespizio dei Principia di Newton (1687)","Isaac Newton, CC0"],"linneo":["Linnaeus1758-title-page.jpg","Il frontespizio del Systema naturae di Linneo (1758)","Carl Linnaeus, pubblico dominio"],"lavoisier":["David_-_Portrait_of_Monsieur_Lavoisier_(cropped).jpg","Lavoisier dipinto da Jacques-Louis David","Jacques-Louis David, pubblico dominio"],"volta":["VoltaBattery.JPG","Una pila di Volta: dischi di zinco e rame separati da panno bagnato","GuidoB, CC BY-SA 3.0"],"dalton":["John_Dalton._Mezzotint_by_C._Turner,_1834,_after_J._Lonsdale_Wellcome_V0001446_(cropped).jpg","John Dalton in una stampa del 1834","CC BY 4.0"],"carnot":["Carnot_title_page.png","Il frontespizio delle Riflessioni sulla potenza motrice del fuoco di Carnot (1824)","Sadi Carnot, CC0"],"faraday":["Faraday_disk_generator.jpg","Il disco di Faraday: il primo generatore elettrico","Émile Alglave, pubblico dominio"],"pasteur":["Louis_Pasteur,_foto_av_Paul_Nadar,_Crisco_edit.jpg","Louis Pasteur fotografato da Paul Nadar","Paul Nadar, pubblico dominio"],"darwin":["Darwin's_finches_by_Gould.jpg","I fringuelli delle Galápagos disegnati da John Gould","John Gould (14.Sep.1804 - 3.Feb.1881), pubblico dominio"],"maxwell":["James_Clerk_Maxwell_big.jpg","James Clerk Maxwell","digitized from an engraving by G. J.…, pubblico dominio"],"mendel":["Doperwt_rijserwt_peulen_Pisum_sativum.jpg","Baccelli di pisello, la pianta degli esperimenti di Mendel","Rasbak, CC BY-SA 3.0"],"mendeleev":["DIMendeleevCab.jpg","Mendeleev nel suo studio","pubblico dominio"],"boltzmann":["Boltzmann_equation.JPG","La tomba di Boltzmann a Vienna, con la formula S = k log W","CC BY-SA 3.0"],"michelson":["Michelson_morley_experiment_1887.jpg","L'interferometro di Michelson e Morley (1887)","Case Western Reserve University, pubblico dominio"],"raggix":["Anna_Berthe_Roentgen.gif","La mano di Anna Bertha Röntgen: la prima radiografia (1895)","Wilhelm Röntgen, pubblico dominio"],"elettrone":["Gas_discharge_tube,_named_after_William_Crookes,_c._1890_-_Röntgen-Gedächtnisstätte_Würzburg_-_Würzburg,_Germany_-_DSC04264.jpg","Un tubo di Crookes dell'Ottocento","Daderot, CC0"],"planck":["Max_Planck_by_Hugo_Erfurth_1938cr.jpg","Max Planck","Hugo Erfurth, pubblico dominio"],"ristretta":["Einstein_patentoffice.jpg","Einstein all'Ufficio brevetti di Berna, dove scrisse gli articoli del 1905","Lucien Chavan  (1868 - 1942), a friend of…, pubblico dominio"],"rutherford":["Ernest_Rutherford_LOC.jpg","Ernest Rutherford","George Grantham Bain Collection (Library…, pubblico dominio"],"bohr":["Niels_Bohr.jpg","Niels Bohr","The American Institute of Physics credits…, pubblico dominio"],"generale":["1919_eclipse_positive.jpg","L'eclissi del 29 maggio 1919 fotografata dalla spedizione di Eddington","Frank Watson Dyson / Arthur Eddington /…, pubblico dominio"],"quantistica":["Solvay_conference_1927.jpg","Il congresso Solvay del 1927: 17 dei 29 presenti erano o diventeranno Premi Muubel","Benjamin Couprie, pubblico dominio"],"penicillina":["Penicillium_Pengo.jpg","Penicillium visto da vicino","CC BY-SA 3.0"],"hubble":["Studio_portrait_photograph_of_Edwin_Powell_Hubble_(cropped).JPG","Edwin Hubble","Johan Hagemeyer, pubblico dominio"],"turing":["Wartime_picture_of_a_Bletchley_Park_Bombe.jpg","Una Bombe di Bletchley Park, la macchina per decifrare Enigma","pubblico dominio"],"fissione":["Lise_Meitner_NatGeo.jpg","Lise Meitner, che spiegò la fissione con Otto Frisch","Harris &amp; Ewing, pubblico dominio"],"transistor":["Replica-of-first-transistor.jpg","Replica del primo transistor (Bell Labs, 1947)","Federal employee, pubblico dominio"],"dna":["DNA_Structure+Key+Labelled.pn_NoBB.png","La doppia elica del DNA con le quattro basi","Zephyris, CC BY-SA 3.0"],"apollo":["A_Man_on_the_Moon,_AS11-40-5903_(cropped).jpg","Buzz Aldrin sulla Luna, fotografato da Neil Armstrong","Neil A. Armstrong, pubblico dominio"],"web":["NeXTcube.jpg","Un NeXTcube, il computer su cui girò il primo server web","CC BY-SA 3.0"],"esopianeti":["Artist_impression_of_the_exoplanet_51_Pegasi_b.jpg","51 Pegasi b immaginato da un artista","ESO/M. Kornmesser/Nick Risinger…, CC BY 4.0"],"oscura":["SN1994D.jpg","La galassia NGC 4526 fotografata dal telescopio Hubble","NASA/ESA, The Hubble Key Project Team and…, pubblico dominio"],"genoma":["NHGRI_human_male_karyotype.png","Il cariotipo umano: i 23 paia di cromosomi","Courtesy: National Human Genome Research…, pubblico dominio"],"higgs":["CMS_Higgs-event.jpg","Un evento in un rivelatore di particelle: le tracce di un urto tra protoni","Lucas Taylor / CERN, CC BY-SA 3.0"],"crispr":["4QYZ.png","La proteina Cas9 (in grigio) legata al suo RNA guida e al DNA","Boghog, CC BY-SA 4.0"],"onde":["LIGO_Hanford_aerial_05.jpg","LIGO Hanford: i due bracci lunghi 4 km","LIGO Laboratory, pubblico dominio"],"quantico":["Sycamore_Quantum_Chip.jpg","Sycamore, il processore quantistico di Google","Coldupnorth, CC BY-SA 4.0"],"buconero":["Black_hole_-_Messier_87_crop_max_res.jpg","Il buco nero al centro di M87: la prima immagine di un buco nero (2019)","Event Horizon Telescope, uploader cropped…, CC BY 4.0"],"alphafold":["T1044-alphafold3-layey-by-layer.gif","Una proteina ricostruita da AlphaFold strato per strato","Kathryn Tunyasuvunakool, Jonas Adler,…, CC BY 4.0"],"mrna":["Covid19_vaccine_biontech_pfizer_3.jpg","Una fiala di vaccino a mRNA contro il COVID-19","Arne Müseler, CC BY-SA 3.0 de"],"webb":["JWST_Full_Mirror.jpg","Lo specchio del James Webb: 18 esagoni dorati","NASA, pubblico dominio"],"prossimo":["Hubble_ultra_deep_field_high_rez_edit1.jpg","L'Hubble Ultra Deep Field: quasi ogni punto è una galassia","NASA and the European Space Agency.…, pubblico dominio"]};
  // domande degli Eureka: diverse da quelle che servono per comprare le scoperte
  const QE = {"fuoco":["Quale specie umana controllava già il fuoco centinaia di migliaia di anni fa?",["Homo erectus","Solo Homo sapiens","Nessuna prima dell'agricoltura","Solo i Neanderthal moderni"],"Le prove più solide (focolari, ossa bruciate) risalgono a centinaia di migliaia di anni fa e sono legate a Homo erectus e ai suoi discendenti."],"pietra":["Come si chiama l'utensile a goccia scheggiato su due facce, tipico dell'industria acheuleana?",["Amigdala","Punta di freccia","Macina","Ascia levigata"],"L'amigdala (o bifacciale) è scheggiata sulle due facce; fu usata per più di un milione di anni."],"luna":["Perché la Luna mostra sempre la stessa faccia alla Terra?",["Ruota su sé stessa nello stesso tempo in cui ci gira attorno","Non ruota su sé stessa","La Terra le fa ombra dall'altra parte","È piatta"],"È la rotazione sincrona: il periodo di rotazione è uguale a quello di rivoluzione, per effetto delle maree."],"agri":["Quale di questi animali fu addomesticato per primo, ancora prima dell'agricoltura?",["Il cane","La mucca","Il cavallo","Il gatto"],"Il cane discende da lupi addomesticati da cacciatori-raccoglitori più di 15 000 anni fa."],"ruota":["Che cosa rende possibile una ruota che gira su un asse fisso?",["Il foro centrale e il mozzo, che riducono l'attrito sull'asse","La forma quadrata","Un motore","Il peso del carico"],"Il difficile non è il disco ma l'accoppiamento preciso tra mozzo e asse: per questo la ruota arrivò tardi."],"scrittura":["Quale altra grande civiltà inventò la scrittura in modo indipendente, intorno al 3100 a.C.?",["L'Egitto, con i geroglifici","L'antica Roma","La Grecia classica","I Vichinghi"],"Mesopotamia ed Egitto svilupparono la scrittura quasi insieme; più tardi la inventarono anche Cina e Mesoamerica."],"babi":["Quale numero approssima la tavoletta YBC 7289 con quattro cifre in base 60?",["√2","π","Il numero di giorni dell'anno","1/3"],"Sulla diagonale del quadrato è scritto 1;24,51,10 = 1,414213…: √2 con sei decimali corretti."],"ippo":["Che cosa promettono ancora oggi molti medici con un giuramento che porta il nome di Ippocrate?",["Di agire per il bene del paziente e non fargli del male","Di non studiare anatomia","Di curare solo con le erbe","Di non insegnare la medicina"],"Il giuramento di Ippocrate, rivisto, è ancora pronunciato: il suo cuore è non nuocere al paziente."],"pita":["Quale di queste terne è pitagorica?",["5, 12, 13","4, 5, 6","2, 3, 4","6, 7, 8"],"5² + 12² = 25 + 144 = 169 = 13²."],"atomi":["Secondo Democrito, che cosa c'è tra un atomo e l'altro?",["Il vuoto","L'acqua","Il fuoco","Altri atomi più piccoli"],"Per gli atomisti esistono solo atomi e vuoto: senza vuoto gli atomi non potrebbero muoversi."],"euclide":["Quanti postulati mette Euclide alla base della sua geometria?",["Cinque","Uno","Dieci","Cento"],"Cinque postulati; il quinto, sulle parallele, è quello che nell'Ottocento porterà alle geometrie non euclidee."],"archi":["Quale numero Archimede stimò tra 3 + 10/71 e 3 + 1/7?",["π","√2","Il numero aureo","e"],"Inscrivendo e circoscrivendo poligoni di 96 lati al cerchio, ottenne 3,1408 < π < 3,1429."],"erato":["Quale valore ottenne Eratostene per la circonferenza della Terra, convertito nelle unità di oggi?",["Circa 40 000 km","Circa 4000 km","Circa 400 000 km","Circa 1000 km"],"250 000 stadi: a seconda dello stadio usato, tra 39 000 e 46 000 km. Il valore vero è 40 075 km all'equatore."],"tolomeo":["Che cosa sono gli epicicli del modello di Tolomeo?",["Piccoli cerchi su cui si muovono i pianeti, lungo cerchi più grandi","Comete","Stelle cadenti","Le orbite delle lune di Giove"],"Combinando cerchi su cerchi, Tolomeo riproduceva il moto apparente dei pianeti, compreso il moto retrogrado."],"zero":["Quanto fa un numero moltiplicato per zero?",["Zero","Il numero stesso","Uno","Non si può fare"],"Brahmagupta lo scrive già nel 628: qualsiasi numero per zero dà zero. La divisione per zero invece resta indefinita."],"sapienza":["Da quale lingua traducevano soprattutto gli studiosi della Casa della Sapienza?",["Il greco","Il latino","Il cinese","L'inglese"],"Tradussero in arabo Aristotele, Euclide, Tolomeo, Galeno: così molte opere greche arrivarono fino a noi."],"algebra":["Che cosa significa «al-jabr», da cui viene la parola algebra?",["Rimettere a posto, completare","Moltiplicare","Contare le stelle","Disegnare figure"],"Al-jabr è spostare un termine sottratto dall'altra parte dell'uguale: «ricomporre» l'equazione."],"ottica":["Quale strumento usò Alhazen per studiare come la luce viaggia in linea retta?",["La camera oscura","Il telescopio","Il microscopio","Il prisma"],"Nella camera oscura un foro proietta un'immagine capovolta: la prova che la luce si propaga in linea retta."],"canone":["In che lingua scrisse Avicenna il Canone della medicina?",["Arabo","Latino","Greco","Italiano"],"Lo scrisse in arabo; la traduzione latina di Gerardo da Cremona lo portò nelle università europee."],"bussola":["Il polo nord magnetico della Terra coincide con il polo nord geografico?",["No, è a qualche centinaio di km e si sposta","Sì, esattamente","Sì, ma solo d'estate","È all'equatore"],"Il polo magnetico si muove di decine di km all'anno: per questo le carte indicano la declinazione magnetica."],"fibonacci":["A quale numero si avvicina il rapporto tra due numeri di Fibonacci consecutivi?",["Il numero aureo, circa 1,618","π","2","√2"],"21/13 = 1,615…, 34/21 = 1,619…: il rapporto tende a φ = (1 + √5)/2."],"occhiali":["Quale lente si usa per correggere la miopia?",["Divergente","Convergente","Nessuna lente","Uno specchio"],"Nell'occhio miope l'immagine si forma davanti alla retina: una lente divergente la sposta indietro."],"orologio":["Da che cosa dipende il periodo di un pendolo per piccole oscillazioni?",["Dalla lunghezza del filo e dalla gravità","Dalla massa appesa","Da quanto lo si spinge","Dal colore"],"T = 2π√(L/g): né la massa né l'ampiezza (se piccola) contano, come notò Galileo."],"impeto":["Secondo Aristotele, che cosa serve perché un corpo continui a muoversi?",["Una causa che lo spinga di continuo","Niente, si muove da solo per sempre","Il vuoto","La luce"],"Per Aristotele senza motore il moto cessa; Buridano propose che il lancio dia un «impeto» al corpo."],"polvere":["In quale paese fu inventata la polvere da sparo?",["Cina","Grecia","Inghilterra","Egitto"],"Gli alchimisti cinesi la ottennero cercando l'elisir di lunga vita, intorno al IX secolo."],"stampa":["Quale invenzione cinese anticipò di secoli i caratteri mobili?",["La stampa xilografica, con blocchi di legno","Il torchio a vapore","La fotocopiatrice","La macchina da scrivere"],"In Cina si stampava con blocchi di legno incisi già nel VII secolo; Bi Sheng inventò caratteri mobili in argilla nell'XI."],"copernico":["Chi aveva già proposto il Sole al centro, quasi duemila anni prima di Copernico?",["Aristarco di Samo","Aristotele","Tolomeo","Platone"],"Aristarco (III secolo a.C.) mise il Sole al centro, ma la sua idea rimase minoritaria."],"vesalio":["Su che cosa basava Vesalio le sue descrizioni anatomiche?",["Sulla dissezione diretta di corpi umani","Solo sui libri di Galeno","Sulle stelle","Sugli animali domestici"],"Vesalio sezionava e osservava di persona: così corresse oltre 200 errori di Galeno."],"tycho":["Perché la supernova del 1572 mise in crisi l'idea di cieli immutabili?",["Non mostrava parallasse, quindi era lontanissima, tra le stelle","Era vicina alla Terra","Durò un secondo","Era visibile solo in Cina"],"Tycho non misurò alcuna parallasse: la «stella nuova» stava oltre la Luna, dove i cieli dovevano essere eterni."],"keplero":["Secondo la terza legge di Keplero, che relazione c'è tra periodo T e semiasse a dell'orbita?",["T² è proporzionale ad a³","T è proporzionale ad a","T² è proporzionale ad a","T non dipende da a"],"T²/a³ è uguale per tutti i pianeti: la chiave che Newton spiegherà con la gravitazione."],"galileo":["Quante lune di Giove scoprì Galileo nel 1610?",["Quattro","Una","Due","Dodici"],"Io, Europa, Ganimede e Callisto: le chiamò «stelle medicee»."],"harvey":["Che cosa fanno le valvole delle vene?",["Impediscono al sangue di tornare indietro","Producono sangue","Filtrano l'aria","Scaldano il sangue"],"Le valvole lasciano passare il sangue solo verso il cuore: uno degli indizi usati da Harvey."],"cartesio":["Quale frase rese famoso Cartesio come filosofo?",["«Penso, dunque sono»","«Eppur si muove»","«Datemi un punto d'appoggio»","«So di non sapere»"],"Cogito ergo sum, dal Discorso sul metodo (1637), lo stesso libro che contiene la Géométrie."],"torricelli":["Che cosa c'è nello spazio sopra il mercurio nel tubo di Torricelli?",["Quasi il vuoto","Aria compressa","Acqua","Mercurio gassoso ad alta pressione"],"È il «vuoto torricelliano»: c'è solo un po' di vapore di mercurio a pressione bassissima."],"calcolo":["Chi arrivò al calcolo infinitesimale in modo indipendente da Leibniz?",["Isaac Newton","Galileo Galilei","Euclide","Cartesio"],"Newton lo sviluppò prima ma pubblicò dopo; la disputa sulla priorità durò anni. Usiamo ancora la notazione di Leibniz."],"newton":["Che cosa dice il terzo principio della dinamica?",["A ogni azione corrisponde una reazione uguale e contraria","F = ma","Un corpo resta in quiete se nessuna forza agisce","L'energia si conserva"],"Se spingi un muro, il muro spinge te con la stessa forza in verso opposto."],"linneo":["Come si chiama il sistema di Linneo con due nomi per ogni specie?",["Nomenclatura binomiale","Tavola periodica","Albero genealogico","Sistema metrico"],"Genere + specie, come Bos taurus per la mucca."],"lavoisier":["Quale gas chiamò «ossigeno» Lavoisier, capendone il ruolo nella combustione?",["Il gas che serve per bruciare e respirare","Il gas delle bollicine","Il gas più leggero","Il gas delle paludi"],"Smontò la teoria del flogisto: bruciare è combinarsi con l'ossigeno."],"volta":["Da quale disputa nacque la pila di Volta?",["Da quella con Galvani sull'elettricità animale","Da quella con Newton sulla luce","Da quella con Darwin","Da quella con Pasteur"],"Galvani pensava che l'elettricità venisse dalle rane; Volta mostrò che veniva dal contatto tra metalli diversi."],"dalton":["Quale difetto della vista studiò Dalton, che ne soffriva?",["Il daltonismo","La miopia","La presbiopia","L'astigmatismo"],"Descrisse la propria cecità ai colori nel 1794: da lui prende il nome."],"carnot":["Una macchina termica può trasformare tutto il calore in lavoro?",["No, una parte va sempre ceduta a una sorgente più fredda","Sì, se è ben costruita","Sì, ma solo con l'acqua","Sì, a temperature altissime"],"È il secondo principio della termodinamica, che il lavoro di Carnot anticipa."],"faraday":["Su quale principio funzionano le centrali elettriche e le dinamo?",["L'induzione elettromagnetica","L'effetto fotoelettrico","La fissione","La pressione atmosferica"],"Una bobina che ruota in un campo magnetico vede un flusso variabile: nasce una corrente."],"pasteur":["Che cosa fa la pastorizzazione al latte?",["Lo scalda per uccidere la maggior parte dei microbi","Lo congela","Gli aggiunge vitamine","Lo filtra con la sabbia"],"Bastano 72 °C per 15 secondi: Pasteur la inventò per il vino e la birra."],"darwin":["Su quale nave Darwin fece il viaggio intorno al mondo?",["Il Beagle","Il Titanic","La Santa Maria","L'Endeavour di Cook nel 1768"],"Il viaggio del Beagle (1831–1836) lo portò anche alle Galápagos."],"maxwell":["Quanto vale la velocità della luce nel vuoto?",["Circa 300 000 km/s","Circa 300 km/s","Circa 3 milioni di km/s","È infinita"],"Maxwell la calcolò dalle costanti dell'elettricità e del magnetismo: c = 1/√(ε₀μ₀) ≈ 3·10⁸ m/s."],"mendel":["Che cosa sono gli «elementi» di Mendel, oggi?",["I geni","Le cellule","Le proteine","I cromosomi interi"],"Mendel parlava di fattori ereditari discreti: oggi li chiamiamo geni, e le loro varianti alleli."],"mendeleev":["Quale elemento previsto da Mendeleev come «eka-silicio» fu scoperto nel 1886?",["Germanio","Ossigeno","Ferro","Uranio"],"Massa, densità e proprietà del germanio corrispondevano a quelle previste dalla tavola."],"boltzmann":["In un sistema isolato, l'entropia col tempo",["Non diminuisce","Diminuisce sempre","Resta sempre zero","Oscilla con periodo di un anno"],"Il secondo principio: gli stati disordinati sono enormemente più numerosi, quindi il sistema ci va."],"michelson":["Quale ipotetico mezzo cercavano Michelson e Morley?",["L'etere luminifero","Il vuoto di Torricelli","Il flogisto","Il plasma"],"Se la luce viaggiasse nell'etere, la Terra in moto avrebbe dovuto sentire un «vento d'etere». Non c'era."],"raggix":["Che cosa sono i raggi X?",["Onde elettromagnetiche di altissima frequenza","Suoni acutissimi","Particelle di polvere","Raggi di luce visibile"],"Sono luce invisibile con lunghezza d'onda molto più corta di quella visibile."],"elettrone":["Che carica ha l'elettrone?",["Negativa","Positiva","Nessuna","Dipende dal colore"],"La carica è −1,6·10⁻¹⁹ C; Millikan la misurò nel 1909 con le gocce d'olio."],"planck":["Quale problema voleva risolvere Planck introducendo i quanti?",["Lo spettro della radiazione di corpo nero","Il moto dei pianeti","La forma della Terra","Il funzionamento della bussola"],"La fisica classica prevedeva energia infinita nell'ultravioletto: i quanti lo risolvono."],"ristretta":["Che cosa dice la formula E = mc²?",["Massa ed energia sono equivalenti","L'energia è la massa per la velocità","La luce non ha energia","La massa cresce col colore"],"Una piccola massa corrisponde a un'energia enorme, perché c² è grandissimo."],"rutherford":["Quale particella del nucleo scoprì Rutherford nel 1919?",["Il protone","Il neutrone","L'elettrone","Il fotone"],"Bombardando l'azoto con particelle α ne uscivano nuclei di idrogeno: i protoni."],"bohr":["Quale principio introdusse Bohr per dire che onde e particelle sono due facce della stessa realtà?",["La complementarità","L'indeterminazione","L'esclusione","La relatività"],"Un esperimento mostra l'aspetto ondulatorio o quello corpuscolare, mai tutti e due insieme."],"generale":["Secondo la relatività generale, un orologio vicino a una grande massa",["Va più lento","Va più veloce","Si ferma","Non cambia"],"È la dilatazione gravitazionale del tempo: i GPS devono correggerla ogni giorno."],"quantistica":["Che cosa dice il principio di indeterminazione di Heisenberg?",["Non si possono conoscere insieme con precisione arbitraria posizione e quantità di moto","Ogni misura è sbagliata","Gli elettroni non esistono","L'energia non si conserva"],"Δx·Δp ≥ ħ/2: è un limite della natura, non degli strumenti."],"penicillina":["Come si accorse Fleming della penicillina?",["Una muffa aveva ucciso i batteri in una piastra dimenticata","Studiando le stelle","Assaggiando del pane","Con un esperimento sui raggi X"],"Al ritorno dalle vacanze trovò una piastra contaminata da Penicillium, con un alone senza batteri."],"hubble":["Che cosa dimostrò Hubble nel 1924, prima dell'espansione?",["Che la nebulosa di Andromeda è una galassia fuori dalla Via Lattea","Che la Luna ha l'acqua","Che Marte ha i canali","Che il Sole è una stella fredda"],"Misurò la distanza delle cefeidi in Andromeda: era troppo lontana per far parte della nostra galassia."],"turing":["Che cosa propone il test di Turing?",["Un criterio per dire se una macchina conversa come un essere umano","Un test del sangue","Un modo per decifrare Enigma","Un esame di matematica"],"Se un interlocutore non distingue la macchina da una persona, la macchina «pensa» (Turing, 1950)."],"fissione":["Quale particella innesca la fissione dell'uranio-235?",["Un neutrone","Un elettrone","Un fotone di luce visibile","Un protone lentissimo"],"Il neutrone, senza carica, entra nel nucleo; la fissione ne libera altri: la reazione a catena."],"transistor":["Che cosa fa un transistor in un computer?",["Fa da interruttore comandato elettricamente","Conserva l'energia come una pila","Produce luce","Raffredda il processore"],"Acceso o spento: 0 o 1. Un processore moderno ne contiene decine di miliardi."],"dna":["Di quale scienziata erano le immagini di diffrazione decisive per scoprire la doppia elica?",["Rosalind Franklin","Marie Curie","Lise Meitner","Ada Lovelace"],"La «Foto 51» di Franklin e Gosling mostrava la forma a elica; Watson e Crick la videro senza che lei lo sapesse."],"apollo":["Perché sulla Luna le impronte degli astronauti restano per milioni di anni?",["Non c'è atmosfera, quindi niente vento né pioggia","La polvere è colla","La Luna è fredda","Gli astronauti le hanno coperte"],"Senza erosione da vento o acqua, solo i micrometeoriti le cancellano, lentissimamente."],"web":["Chi inventò il World Wide Web?",["Tim Berners-Lee","Bill Gates","Alan Turing","Steve Jobs"],"Al CERN, nel 1989, per far condividere i documenti ai fisici; lo regalò al mondo senza brevetto."],"esopianeti":["Perché 51 Pegasi b sorprese gli astronomi?",["È un gigante gassoso che gira attorno alla stella in 4 giorni","È più piccolo della Luna","Non ha una stella","È fatto di ghiaccio"],"Un «gioviano caldo»: nessuno si aspettava un pianeta così grande così vicino alla stella."],"oscura":["Che cosa si pensa che causi l'espansione accelerata dell'universo?",["L'energia oscura","I buchi neri","La luce delle stelle","La gravità della Luna"],"Non sappiamo che cosa sia: forma circa il 70% del contenuto energetico dell'universo."],"genoma":["Quante paia di basi ha circa il genoma umano?",["3 miliardi","3 milioni","3000","3000 miliardi"],"Circa 3,1 miliardi di paia di basi: solo l'1–2% codifica proteine."],"higgs":["Quale macchina ha scoperto il bosone di Higgs?",["Il Large Hadron Collider del CERN","Il telescopio Hubble","Il reattore di Chernobyl","LIGO"],"LHC fa scontrare protoni in un anello di 27 km; il bosone fu annunciato il 4 luglio 2012."],"crispr":["A chi andò il Nobel per la chimica 2020 per CRISPR?",["Emmanuelle Charpentier e Jennifer Doudna","Watson e Crick","Marie e Pierre Curie","Fleming e Florey"],"Mostrarono nel 2012 che Cas9 si può programmare per tagliare qualsiasi DNA."],"onde":["Da che cosa venivano le prime onde gravitazionali rivelate nel 2015?",["Dalla fusione di due buchi neri","Da un terremoto","Dal Sole","Da un'esplosione sulla Terra"],"Due buchi neri di circa 30 masse solari si fusero 1,3 miliardi di anni fa."],"quantico":["Quale fenomeno lega due qubit in modo che misurarne uno dica qualcosa dell'altro?",["L'entanglement","L'attrito","La rifrazione","La convezione"],"Lo stato entangled non si può descrivere qubit per qubit: è la risorsa dei computer quantistici."],"buconero":["Come si chiama il confine oltre il quale nulla sfugge da un buco nero?",["Orizzonte degli eventi","Fotosfera","Eclittica","Magnetosfera"],"Nell'immagine di M87 vediamo l'ombra del buco nero circondata dalla luce del gas caldo."],"alphafold":["Perché è importante conoscere la forma 3D di una proteina?",["Dalla forma dipende quello che la proteina fa","Serve solo per i disegni","Le proteine sono tutte uguali","Per sapere di che colore è"],"Enzimi, anticorpi e recettori funzionano grazie alla forma: conoscerla aiuta a progettare farmaci."],"mrna":["Che fine fa l'mRNA del vaccino nelle cellule?",["Viene degradato dopo pochi giorni","Entra nel DNA per sempre","Diventa un virus","Si accumula nel cervello"],"L'mRNA non entra nel nucleo e si degrada in fretta; resta la memoria del sistema immunitario."],"webb":["Dove si trova il telescopio James Webb?",["Nel punto L2, a 1,5 milioni di km dalla Terra","In orbita bassa come Hubble","Sulla Luna","Su una montagna in Cile"],"In L2 resta allineato con Terra e Sole e il suo scudo lo tiene a circa −230 °C."],"prossimo":["Di che cosa è fatta per lo più la materia dell'universo, secondo le misure di oggi?",["Materia oscura, che non vediamo","Stelle","Pianeti","Gas di idrogeno visibile"],"La materia oscura è circa cinque volte la materia ordinaria; sappiamo che c'è dalla gravità, non che cosa sia."]};
  // per approfondire: la voce di Wikipedia in italiano di ogni scoperta
  Object.assign(IMG, {
    lascaux: ["Lascaux_painting.jpg", "Uri, cavalli e cervi dipinti sulle pareti della grotta di Lascaux", "pubblico dominio"],
    anticitera: ["NAMA_Machine_d'Anticythère_1.jpg", "Il frammento principale del meccanismo di Anticitera al Museo archeologico nazionale di Atene", "Marsyas, CC BY 2.5"],
    arcobaleno: ["Double-alaskan-rainbow.jpg", "Un doppio arcobaleno in Alaska: ogni goccia rifrange e riflette la luce del Sole", "Eric Rolph, CC BY-SA 2.5"],
    animalcoli: ["Animalcules_observed_by_anton_van_leeuwenhoek_c1795_1228575.jpg", "Gli «animalcoli» visti al microscopio da van Leeuwenhoek, in un'incisione del Settecento", "John Pass, pubblico dominio"],
    radioattivita: ["Becquerel_plate.jpg", "La lastra fotografica di Becquerel annerita dai sali di uranio, con l'ombra di una croce di metallo", "Henri Becquerel, pubblico dominio"],
    fondo: ["Horn_Antenna-in_Holmdel,_New_Jersey.jpeg", "L'antenna a tromba di Holmdel con cui Penzias e Wilson sentirono la radiazione di fondo", "NASA, pubblico dominio"],
    sintetico: ["2011_Mycoplasma-mycoides.tif", "Una cellula di Mycoplasma mycoides dipinta da David Goodsell, con le sue molecole", "David Goodsell, CC BY 4.0"],
    nobel: ["Nobel_prize_medal_awarded_to_Alexander_Fleming,_1945._(9660573705).jpg", "Il rovescio della medaglia del Nobel per la medicina, assegnata ad Alexander Fleming nel 1945", "Science Museum London, CC BY-SA 2.0"],
  });
  const WIKI_RARE = { lascaux: "Grotta di Lascaux", anticitera: "Macchina di Anticitera", arcobaleno: "Teodorico di Freiberg", animalcoli: "Antoni van Leeuwenhoek", radioattivita: "Radioattività", fondo: "Radiazione cosmica di fondo", sintetico: "Mycoplasma laboratorium" };
  const WIKI = {"fuoco":"Fuoco","pietra":"Industria litica","luna":"Osso d'Ishango","agri":"Rivoluzione neolitica","ruota":"Ruota","scrittura":"Scrittura cuneiforme","babi":"Sistema di numerazione babilonese","ippo":"Ippocrate","pita":"Teorema di Pitagora","atomi":"Atomismo","euclide":"Elementi (Euclide)","archi":"Archimede","erato":"Eratostene","tolomeo":"Almagesto","zero":"0","sapienza":"Bayt al-Ḥikma","algebra":"Muḥammad ibn Mūsā al-Khwārizmī","ottica":"Alhazen","canone":"Il canone della medicina","bussola":"Bussola","fibonacci":"Liber abbaci","occhiali":"Occhiale","orologio":"Orologio meccanico","impeto":"Teoria dell'impeto","polvere":"Polvere da sparo","stampa":"Stampa a caratteri mobili","copernico":"Sistema eliocentrico","vesalio":"De humani corporis fabrica","tycho":"Tycho Brahe","keplero":"Leggi di Keplero","galileo":"Sidereus Nuncius","harvey":"Apparato circolatorio","cartesio":"La geometria","torricelli":"Barometro","calcolo":"Calcolo infinitesimale","newton":"Philosophiae Naturalis Principia Mathematica","linneo":"Nomenclatura binomiale","lavoisier":"Legge della conservazione della massa","volta":"Pila di Volta","dalton":"John Dalton","carnot":"Ciclo di Carnot","faraday":"Induzione elettromagnetica","pasteur":"Louis Pasteur","darwin":"L'origine delle specie","maxwell":"Equazioni di Maxwell","mendel":"Gregor Mendel","mendeleev":"Tavola periodica degli elementi","boltzmann":"Entropia","michelson":"Esperimento di Michelson-Morley","raggix":"Raggi X","elettrone":"Elettrone","planck":"Legge di Planck","ristretta":"Relatività ristretta","rutherford":"Esperimento di Rutherford","bohr":"Modello atomico di Bohr","generale":"Relatività generale","quantistica":"Meccanica quantistica","penicillina":"Penicillina","hubble":"Legge di Hubble","turing":"Macchina di Turing","fissione":"Fissione nucleare","transistor":"Transistor","dna":"DNA","apollo":"Apollo 11","web":"World Wide Web","esopianeti":"51 Pegasi b","oscura":"Energia oscura","genoma":"Progetto genoma umano","higgs":"Bosone di Higgs","crispr":"CRISPR","onde":"Onda gravitazionale","quantico":"Computer quantistico","buconero":"Event Horizon Telescope","alphafold":"AlphaFold","mrna":"Vaccino a RNA","webb":"Telescopio spaziale James Webb","prossimo":"Metodo scientifico"};

  // dal Medioevo in poi il costo cresce in ogni era di circa ×1000, scoperta dopo scoperta
  { const k = {}; DISC.forEach(d => { if (d.cost != null) return; const i = k[d.era] = (k[d.era] ?? -1) + 1; d.cost = Math.round(6e8 * Math.pow(1000, d.era - 2) * Math.pow(1.78, i) / Math.pow(10, Math.floor(Math.log10(6e8 * Math.pow(1000, d.era - 2) * Math.pow(1.78, i))) - 2)) * Math.pow(10, Math.floor(Math.log10(6e8 * Math.pow(1000, d.era - 2) * Math.pow(1.78, i))) - 2); }); }
  DISC.forEach(d => { if (d.rare) d.cost = 2 * Math.max(...DISC.filter(x => x.era === d.era && !x.rare).map(x => x.cost)); });
  Object.assign(WIKI, WIKI_RARE);
  const PBY = Object.fromEntries(PRODUCERS.map(p => [p.id, p])), DBY = Object.fromEntries(DISC.map(d => [d.id, d]));

  // ---------------------------------------------------------------- dopo la prima storia
  // Frontiera: problemi aperti davvero. Non si risolvono: si finanziano le tappe, che restano per sempre. sa: che cosa si sa; no: che cosa no; t: tappe [nome, domanda]
  const FRONT = [
    { id: "oscura", pic: "DM", name: "Materia oscura", sa: "Le galassie si muovono come se contenessero circa cinque volte più materia di quella che vediamo.", no: "Nessuno ha mai rivelato una sua particella. Non sappiamo di che cosa è fatta.", t: [
      ["Le curve di rotazione", ["Vera Rubin misurò la velocità delle stelle nelle galassie a spirale. Che cosa trovò?", ["Lontano dal centro la velocità resta quasi costante", "La velocità cala come per i pianeti intorno al Sole", "Lontano dal centro le stelle sono quasi ferme", "Le stelle esterne girano al contrario"], "Con la sola materia visibile la velocità dovrebbe calare. Serve altra massa, oppure una gravità diversa da come la conosciamo."]],
      ["L'ammasso Proiettile", ["Due ammassi di galassie si sono scontrati. Dove si trova quasi tutta la massa, secondo le lenti gravitazionali?", ["Con le galassie, separata dal gas caldo", "Nel gas caldo rimasto in mezzo", "Sparsa in modo uniforme", "Tutta in una sola galassia"], "Il gas contiene quasi tutta la materia ordinaria e nello scontro si è frenato. La massa è passata oltre."]],
      ["Un rivelatore sotto la montagna", ["Perché i rivelatori di materia oscura del Gran Sasso stanno sottoterra?", ["La roccia ferma quasi tutti i raggi cosmici", "Lì la gravità è molto più forte", "La materia oscura si accumula nelle grotte", "Così non serve raffreddarli"], "I raggi cosmici darebbero milioni di falsi segnali. Sotto 1400 metri di roccia ne arriva circa uno su un milione."]],
      ["Non vedere niente", ["Un esperimento cerca per anni e non trova nulla. Che cosa ha ottenuto?", ["Un limite: esclude le particelle che avrebbe dovuto vedere", "La prova che la materia oscura non esiste", "La prova che il rivelatore è rotto", "Niente di utile"], "Ogni risultato nullo restringe il campo. È così che si decide dove cercare dopo."]]] },
    { id: "gravita", pic: "ℏG", name: "Gravità quantistica", sa: "La relatività generale e la meccanica quantistica superano ogni prova, ciascuna nel suo campo.", no: "Non sappiamo descriverle insieme, per esempio al centro di un buco nero. Stringhe e gravità a loop sono proposte, ancora senza conferme.", t: [
      ["La scala di Planck", ["Combinando ℏ, G e c si ottiene una lunghezza. Quanto vale?", ["Circa 10⁻³⁵ metri", "Circa 10⁻¹⁰ metri, come un atomo", "Circa 10⁻¹⁵ metri, come un protone", "Circa 10⁻⁷ metri, come un virus"], "È la scala dove gli effetti quantistici della gravità dovrebbero contare. LHC arriva a circa 10⁻¹⁹ metri: siamo lontanissimi."]],
      ["Buchi neri che evaporano", ["Secondo Hawking, come cambia la temperatura di un buco nero se è più piccolo?", ["È più alta", "È più bassa", "Resta uguale", "È sempre zero"], "La temperatura va come 1/M. Per un buco nero con la massa del Sole sono circa 60 miliardesimi di kelvin: nessuno l'ha mai misurata."]],
      ["L'informazione perduta", ["Perché l'evaporazione di un buco nero è un paradosso?", ["Sembra cancellare l'informazione, e la meccanica quantistica non lo permette", "Crea energia dal nulla", "Va più veloce della luce", "Fa crescere la massa senza limite"], "Se la radiazione è solo calore, non dice che cosa era caduto dentro. Come se ne esce si discute ancora."]],
      ["Due masse in due posti", ["Due piccole masse interagiscono solo con la gravità. Se diventassero entangled, che cosa suggerirebbe?", ["Che la gravità si comporta in modo quantistico", "Che la teoria delle stringhe è dimostrata", "Che la gravità non esiste", "Che l'energia non si conserva"], "È un esperimento proposto nel 2017, per ora oltre le nostre capacità. Che cosa proverebbe con esattezza è discusso."]]] },
    { id: "vita", pic: "RNA", name: "Origine della vita", sa: "La vita c'era già almeno 3,5 miliardi di anni fa, e tutti i viventi conosciuti hanno un antenato comune.", no: "Non sappiamo come si passò dalla chimica alla prima cellula, né dove successe.", t: [
      ["Scintille in un'ampolla", ["Nel 1953 Miller e Urey fecero scoccare scintille in una miscela di gas. Che cosa ottennero?", ["Amminoacidi", "Cellule vive", "DNA completo", "Un virus"], "Erano i mattoni, non la vita. E l'atmosfera antica forse era diversa da quella che usarono."]],
      ["Il mondo a RNA", ["Perché l'RNA è un buon candidato per l'inizio?", ["Conserva informazioni e sa anche accelerare reazioni", "È più stabile del DNA", "Si forma solo dentro le cellule", "Non contiene carbonio"], "Oggi i due compiti sono divisi fra DNA e proteine. L'RNA sa farli entrambi, anche se meno bene."]],
      ["Sorgenti in fondo al mare", ["Che cosa offrivano le sorgenti idrotermali alcaline?", ["Energia da differenze chimiche naturali", "Luce per la fotosintesi", "Ossigeno puro", "Un posto senza gravità"], "Fra il fluido della sorgente e l'acqua del mare c'è una differenza di acidità simile a quella che le cellule usano ancora oggi. È un'ipotesi, non l'unica."]],
      ["LUCA", ["Che cos'è LUCA?", ["L'ultimo antenato comune di tutti i viventi di oggi", "Il primo essere vivente in assoluto", "Il fossile più antico mai trovato", "Il primo animale"], "Prima di LUCA c'erano già altre forme di vita, che non hanno lasciato discendenti. Lo si ricostruisce confrontando i geni."]]] },
    { id: "pnp", pic: "NP", name: "P contro NP", sa: "Per molti problemi controllare una soluzione è facile, ma i metodi che conosciamo per trovarla diventano lentissimi.", no: "Nessuno ha dimostrato che un metodo veloce non esista. In palio c'è un milione di dollari.", t: [
      ["Controllare è facile", ["Quale problema è facile da controllare ma, per quanto si sa, difficile da risolvere?", ["Un sudoku grande quanto si vuole", "Mettere in ordine un elenco", "Trovare il numero più grande di una lista", "Sommare due numeri"], "Controllare un sudoku pieno richiede poco. Per riempirlo, al crescere della griglia, non si conoscono metodi sempre veloci."]],
      ["Uno per tutti", ["Trovi un metodo veloce per un solo problema NP-completo. Che cosa succede?", ["Ne ottieni uno per tutti i problemi NP", "Vale solo per quel problema", "Vale solo per i casi piccoli", "Diventa più lento con il tempo"], "Ogni problema NP si può tradurre in uno NP-completo. Se ne conoscono migliaia: basterebbe risolverne uno."]],
      ["Se fossero uguali", ["Con un metodo veloce per i problemi NP, che cosa sarebbe a rischio?", ["Gran parte della crittografia di oggi", "Il teorema di Pitagora", "La tavola periodica", "La velocità della luce"], "Molti codici si basano su problemi facili da controllare e difficili da risolvere. Il metodo, però, dovrebbe essere veloce anche in pratica."]],
      ["Dimostrare che non si può", ["Perché provare tanti programmi lenti non basta a dimostrare che P è diverso da NP?", ["Bisogna escludere ogni metodo possibile, anche quelli mai pensati", "I computer di oggi sono troppo lenti", "I programmi contengono sempre errori", "Servono almeno mille programmi"], "Dire «non esiste» è molto più difficile di «non l'ho trovato». Vale in tutta la matematica."]]] },
    { id: "antimat", pic: "e⁺", name: "Antimateria scomparsa", sa: "Per quanto ne sappiamo, il Big Bang avrebbe dovuto creare materia e antimateria in parti uguali. Oggi vediamo quasi solo materia.", no: "Le differenze misurate fra le due sono troppo piccole per spiegarlo.", t: [
      ["Il positrone", ["Che cosa succede quando un elettrone incontra un positrone a bassa energia?", ["Si annichilano, di solito in fotoni", "Formano un protone", "Si respingono", "Si fermano e basta"], "Tutta la loro massa diventa energia. La PET, in ospedale, funziona così."]],
      ["Un miliardo e uno", ["Quanta materia in più c'era, all'inizio, rispetto all'antimateria?", ["Circa una particella ogni miliardo di coppie", "Il doppio", "Una particella ogni dieci", "Nessuna: erano uguali"], "Le coppie si sono annichilate, ed è rimasto quell'avanzo. Tutto quello che vedi viene da lì."]],
      ["Lo specchio imperfetto", ["Che cosa vuol dire che una particella viola la simmetria CP?", ["Materia e antimateria non si comportano in modo perfettamente speculare", "Va più veloce della luce", "Non conserva l'energia", "Non ha massa"], "Si vide nel 1964 nei kaoni. Nel 2025 LHCb l'ha annunciata anche nei barioni, la famiglia del protone. Non basta ancora."]],
      ["Antimateria che cade", ["Nel 2023 al CERN hanno lasciato libero dell'antidrogeno. Che cosa ha fatto?", ["È caduto verso il basso", "È salito", "È rimasto sospeso", "È diventato idrogeno"], "Cade come la materia, entro gli errori di misura. Se fosse salito, avremmo dovuto riscrivere la relatività generale."]]] },
    { id: "mente", pic: "Ψ", name: "La coscienza", sa: "Sappiamo quali zone del cervello lavorano in molte attività e che cosa si perde quando si danneggiano.", no: "Non sappiamo perché quell'attività sia accompagnata da un'esperienza, né come misurarla in un altro essere.", t: [
      ["Contare i neuroni", ["Quanti neuroni ha, più o meno, un cervello umano?", ["86 miliardi", "86 milioni", "8 miliardi", "1000 miliardi"], "Lo ha misurato il gruppo di Suzana Herculano-Houzel nel 2009, sciogliendo il tessuto e contando i nuclei."]],
      ["Due metà", ["Che cosa collega i due emisferi del cervello?", ["Il corpo calloso", "Il cervelletto", "Il midollo spinale", "Il nervo ottico"], "Circa 200 milioni di fibre. In chi le ha avute tagliate, per curare l'epilessia, i due emisferi possono dare risposte diverse."]],
      ["Una partita a tennis", ["Come si può cercare la coscienza in chi non riesce a rispondere?", ["Si chiede di immaginare un'azione e si guarda il cervello", "Si pesa il cervello", "Si misura solo il battito del cuore", "Si contano i neuroni"], "Nel 2006 una paziente ritenuta in stato vegetativo immaginò di giocare a tennis: si attivarono le stesse zone di chi è sveglio."]],
      ["Teorie a confronto", ["Due gruppi rivali scrivono prima quali risultati darebbero loro torto. Perché?", ["Così nessuno può adattare la teoria al risultato", "Per finire prima", "Per fare meno esperimenti", "Perché una teoria è già dimostrata"], "Nel 2025 due teorie della coscienza si sono sfidate così. Nessuna delle due ne è uscita intatta."]]] }];
  const NTAPPE = FRONT.length * 4;
  // albero dei Muubel: tre rami da cinque, si comprano dall'alto in basso. Spendere non toglie il +10% di ogni Premio
  const AC = [2, 5, 10, 20, 40];
  const ALBERO = [
    ["Mimì", "clic ed Eureka", [["m1", "Zoccolo svelto", "Ogni clic vale il triplo."], ["m2", "Occhio lungo", "I lampi di Eureka arrivano due volte più spesso."], ["m3", "Lampo lungo", "L'Eureka dura un minuto in più."], ["m4", "Lampo accecante", "L'Eureka moltiplica per 5 invece che per 3."], ["m5", "Un'idea tira l'altra", "Ogni clic vale anche il 2% delle intuizioni al secondo."]]],
    ["Mumù", "studiosi e attesa", [["u1", "Borse di studio", "Gli studiosi costano il 10% in meno."], ["u2", "Turno di notte", "A gioco chiuso le intuizioni crescono del 50% in più."], ["u3", "Fare scuola", "Ogni 50 studiosi dello stesso tipo, quel tipo rende il 25% in più."], ["u4", "Lunga assenza", "Il gioco va avanti da solo fino a 96 ore invece di 48."], ["u5", "Gravità comune", "Tutta la produzione raddoppia."]]],
    ["Memoria", "ricominciare", [["r1", "Stelle più vive", "Ogni stella d'oro dà il 2% invece dell'1%."], ["r2", "Ricordi del fuoco", "Le nuove storie cominciano con la Preistoria già scoperta."], ["r3", "Lo so già", "Le scoperte già d'oro si comprano senza domanda."], ["r4", "Ricordi di Atene", "Le nuove storie cominciano con anche l'Antichità già scoperta."], ["r5", "Ricordi del chiostro", "Le nuove storie cominciano con anche il Medioevo già scoperto."]]]];
  // storie alternative: una regola che cambia la partita e, arrivando al Prossimo passo, un premio per sempre
  const STORIE = [
    { id: "biblio", pic: "▤", n: "La Biblioteca non brucia", r: "Gli studiosi dell'Antichità rendono 20 volte tanto, ma le scoperte del Medioevo costano il triplo.", p: "Tutta la produzione +30%." },
    { id: "muta", pic: "☾", n: "Solo studiosi", r: "I clic non danno intuizioni. Cominci con 10 raccoglitrici.", p: "A gioco chiuso le intuizioni crescono del 50% in più." },
    { id: "sola", pic: "①", n: "Una scuola per era", r: "In ogni era puoi assumere un solo tipo di studioso, che rende quattro volte tanto. Scegli bene il primo.", p: "Ogni storia comincia con 25 studiosi per ogni tipo della Preistoria." },
    { id: "esame", pic: "⚖", n: "Esame severo", r: "Le scoperte costano il 30% in meno, ma ogni risposta sbagliata ti toglie metà delle intuizioni.", p: "Dopo un errore puoi riprovare subito." },
    { id: "gatto", pic: "ψ", n: "Il gatto di Schrödinger", r: "Un minuto la produzione è quasi ferma, il minuto dopo è due volte e mezza.", p: "Ogni clic vale il doppio." },
    // «Con le nostre zampe»: gli esperimenti sono in milk-sidlab*.js
    { id: "zampe", pic: "⚗", n: "Con le nostre zampe", r: "Al posto delle domande ci sono gli esperimenti: ogni scoperta la rifai tu, dalla prima all'ultima.", p: "Le scoperte costano il 10% in meno, e un vestito da scienziate." }];
  const SBY = Object.fromEntries(STORIE.map(s => [s.id, s]));

  // ---------------------------------------------------------------- stato e salvataggio
  const KEY = "milkex.sidereus", OFFLINE_MAX = () => (tr("u4") ? 96 : 48) * 3600;
  // nobel, past (idee delle storie precedenti), runs, seen (enciclopedia), quiz e clic restano anche dopo la rinascita
  const fresh = () => ({ v: 1, ideas: 0, total: 0, clicks: 0, era: 0, own: {}, disc: {}, wait: {}, boost: 0, last: Date.now(), quiz: { ok: 0, ko: 0 },
    nobel: 0, past: 0, runs: 0, seen: {}, gold: {}, start: Date.now(), done: 0,
    tree: {}, premi: {}, front: {}, lab: {}, mod: "", duro: 0 });   // lab: stelle degli esperimenti (1 riuscito, 2 preciso, 4 senza indizi)
      // tree: potenziamenti presi; premi: storie alternative finite; front: tappe finanziate (restano per sempre); mod: la storia di adesso
  // l'era è sempre quella aperta dalle scoperte fatte: un salvataggio con un'era sbagliata si corregge da solo
  const eraOf = d => { let e = 0; for (let x; e < 7 && (x = DISC.find(q => q.next === e + 1)) && d[x.id];) e++; return e; };
  const loadS = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(fresh(), s, { era: eraOf(s.disc || {}) }); } catch { } return fresh(); };
  let S = loadS();
  for (const k in S.disc) S.seen[k] = 1;   // salvataggi della prima versione
  // Premi Muubel: dipendono da tutte le idee avute in tutte le storie; ognuno dà +10% a tutta la produzione
  const NOBEL_UNIT = 1.5e22;   // prima storia completa (circa 2,5·10²⁴ idee): circa 12 Nobel
  // oltre i 40 crescono più piano, altrimenti dalla terza storia in poi tutto durerebbe pochi minuti; chi arriva in fondo ne riceve comunque almeno 25
  const nobelFor = () => { const n = Math.sqrt((S.past + S.total) / NOBEL_UNIT); return Math.floor(n > 40 ? 40 + TARA.NK * Math.log2(n / 40) : n); };
  const nobelGain = () => Math.max(S.era > 6 && S.disc.prossimo ? 25 : 0, nobelFor() - S.nobel);
  // taratura delle storie dopo la prima: DK rincaro delle scoperte a ogni storia (pieno all'ultima era, quasi niente nelle prime), FT costo delle quattro tappe, FS storie finite che servono per aprirle
  const TARA = { NK: 14, DK: 300, DG: 2.5, FT: [2e25, 3e28, 4e29, 1e30], FS: [1, 2, 4, 6] };
  const finite = () => (S.runs || 0) + (S.era > 6 ? 1 : 0), chiusa = r => { const n = S.front[r.id] || 0; return n < 4 && finite() < TARA.FS[n] ? TARA.FS[n] : 0; };   // chiusa: quante storie servono per la prossima tappa, 0 se è aperta
  const tr = id => !!(S.tree || {})[id], pr = id => !!(S.premi || {})[id], mod = id => S.mod === id;
  const tappe = () => FRONT.reduce((n, r) => n + Math.min(4, S.front[r.id] || 0), 0), stelle = () => 1 + (tr("r1") ? .02 : .01) * Object.keys(S.gold).length;
  const liberi = () => Math.max(0, S.nobel - ALBERO.reduce((n, [, , l]) => n + l.reduce((a, [id], i) => a + (tr(id) ? AC[i] : 0), 0), 0));   // Premi ancora da spendere
  const EUX = () => tr("m4") ? 5 : 3, EUS = () => (kab("bagno") ? 90 : 60) + (tr("m3") ? 60 : 0);
  const gatto = () => Math.floor(Date.now() / 60000) % 2 ? 2.5 : .1;
  const dcost = d => d.cost * (S.duro ? Math.pow(TARA.DK * Math.pow(TARA.DG, S.duro - 1), d.era / 6) : 1) * (mod("biblio") && d.era === 2 ? 3 : 1) * (mod("esame") ? .7 : 1) * (pr("zampe") ? .9 : 1);
  // tappe: ognuna costa più di quella prima; si può scegliere quale problema mandare avanti
  const fcost = r => TARA.FT[Math.min(3, S.front[r.id] || 0)] * Math.pow(1.5, FRONT.indexOf(r)) * (mod("esame") ? .7 : 1);
  const altra = p => mod("sola") ? PRODUCERS.find(q => q.era === p.era && q !== p && S.own[q.id]) : null;   // una scuola per era: quella già scelta
  // che cosa c'è già quando comincia una storia
  const prepara = () => { const n = mod("zampe") ? 0 : tr("r5") ? 3 : tr("r4") ? 2 : tr("r2") ? 1 : 0; for (const d of DISC) if (d.era < n && !d.rare) S.disc[d.id] = S.seen[d.id] = S.gold[d.id] = 1; S.era = eraOf(S.disc);
    if (pr("sola") && !mod("sola")) for (const p of PRODUCERS) if (!p.era) S.own[p.id] = 25; if (mod("muta")) S.own.racc = Math.max(10, S.own.racc || 0); };
  const save = () => { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };

  const cost = p => Math.ceil(p.base * (tr("u1") ? .9 : 1) * Math.pow(1.15, S.own[p.id] || 0));
  // casse e collezione (milk-chest.js): mantello, cielo, scintille e abilità; i muuoni arrivano da scoperte, ere, Eureka e clic
  const KX = window.MX_CHEST, kab = id => !!KX && KX.ab("sid", id), kv = s => KX ? KX.val("sid", s) : null, muu = n => KX ? KX.earn("sid", n) : 0, muuTx = n => n ? `<p>${KX.COIN} +${n} muuoni per le casse</p>` : "";
  const mult = () => { const m = { click: kab("mente") ? 1.5 : 1, all: (1 + .1 * S.nobel) * stelle() * (kab("giganti") ? 1.1 : 1) * Math.pow(1.1, tappe()) * (tr("u5") ? 2 : 1) * (pr("biblio") ? 1.3 : 1), pct: tr("m5") ? .02 : 0 };
    for (const p of PRODUCERS) { const k = (mod("biblio") && p.era === 1 ? 20 : 1) * (mod("sola") ? 4 : 1) * (tr("u3") ? 1 + .25 * Math.floor((S.own[p.id] || 0) / 50) : 1); if (k !== 1) m[p.id] = k; }
    for (const d of DISC) if (S.disc[d.id]) { const e = d.eff;
    if (e.click) m.click *= e.click; if (e.all) m.all *= e.all; if (e.clickPct) m.pct += e.clickPct; if (e.prod) m[e.prod] = (m[e.prod] || 1) * e.x; } return m; };
  const boostOn = () => S.boost > Date.now();
  const rate = media => { const m = mult(); let r = 0; for (const p of PRODUCERS) r += (S.own[p.id] || 0) * p.rate * (m[p.id] || 1); return r * m.all * (boostOn() ? EUX() : 1) * (mod("gatto") ? media ? 1.3 : gatto() : 1); };   // media: il tempo passato via, metà dei minuti per stato
  const clickVal = () => { if (mod("muta")) return 0; const m = mult(); return (tr("m1") ? 3 : 1) * (pr("gatto") ? 2 : 1) * (1 * m.click + m.pct * rate()) * (boostOn() ? EUX() : 1); };
  const add = n => { S.ideas += n; S.total += n; };

  // numeri: 1 234 · 12,3 mila · 4,56 mln · 7,89 mld · poi 1,23·10¹⁵
  const SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
  const fmt = n => {
    if (!isFinite(n)) return "∞";
    if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1).replace(".", ",") : Math.floor(n).toLocaleString("it-IT");
    if (n < 1e4) return Math.floor(n).toLocaleString("it-IT");
    const u = [[1e21, "trd"], [1e18, "trl"], [1e15, "bld"], [1e12, "bln"], [1e9, "mld"], [1e6, "mln"], [1e3, "mila"]];
    if (n < 1e24) { const [d, s] = u.find(([d]) => n >= d); return (n / d).toLocaleString("it-IT", { maximumFractionDigits: n / d < 100 ? 2 : 1 }) + " " + s; }
    const e = Math.floor(Math.log10(n)); return (n / 10 ** e).toFixed(2).replace(".", ",") + "·10" + String(e).replace(/./g, c => SUP[c]);
  };

  // ---------------------------------------------------------------- mucca e scenari delle ere
  const dark = () => document.documentElement.dataset.theme === "dark";
  // vestiti delle ere, disegnati da milk-cow.js nelle coordinate della mucca:
  // body: corpo centrato in (0, 0), ellisse 19 × 10,5, tagliato sul corpo (prende ombre e volume della mucca)
  // over: sopra il bordo del corpo · neck(x1, y1, x2, y2): il collo, dalla spalla alla testa · head: testa (occhio in 4,2 −2,6, muso in 7,5 3,4)
  // prop: oggetto dell'era davanti alla mucca (piedi a y 0)
  const INK = "rgba(42,34,54,.8)";
  const P = (c, d, fill, lw = .6, stroke = INK) => { const p = typeof d === "string" ? new Path2D(d) : d; if (fill) { c.fillStyle = fill; c.fill(p); } if (lw) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(p); } return p; };
  const E = (c, x, y, rx, ry, fill, lw = .5, rot = 0, stroke = INK) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, 6.283); return P(c, p, fill, lw, stroke); };
  const LG = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const RG = (c, x, y, r, ...st) => { const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .05, x, y, r); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const glow = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); };
  // piega di stoffa: un'ombra e, accanto, un filo di luce
  const fold = (c, d, sh = "rgba(20,10,40,.3)", hi = "rgba(255,255,255,.2)", w = 1) => { const p = new Path2D(d); c.lineCap = "round"; c.strokeStyle = sh; c.lineWidth = w; c.stroke(p); c.save(); c.translate(.55, .2); c.strokeStyle = hi; c.lineWidth = w * .55; c.stroke(p); c.restore(); };
  const spark = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); };
  const gold = (c, x, y, r) => E(c, x, y, r, r, RG(c, x, y, r, "#fff6c8", "#e8c25a", "#9a7420"), .3);
  const flame = (c, t, x, y, k) => {
    c.save(); c.translate(x, y); c.scale(k, k);
    glow(c, 0, -5, 13, "255,170,70", .45);
    const w = Math.sin(t * .013) * .8, h = 1 + Math.sin(t * .021) * .08 + Math.sin(t * .034) * .05;
    for (const [s, col] of [[1, "#e8542a"], [.78, "#ff9a3c"], [.55, "#ffd36b"], [.3, "#fff6d8"]]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(-4 * s, 0);
      c.bezierCurveTo(-5 * s, -5 * s * h, (-1 + w) * s, -8 * s * h, w * 1.6 * s, -13 * s * h);
      c.bezierCurveTo((2.4 + w) * s, -8 * s * h, 5.2 * s, -5 * s * h, 4 * s, 0);
      c.quadraticCurveTo(0, 2.2 * s, -4 * s, 0); c.fill();
    }
    for (let i = 0; i < 3; i++) { const u = ((t / 1100) + i / 3) % 1; c.fillStyle = `rgba(255,${180 - u * 80 | 0},80,${1 - u})`; c.beginPath(); c.arc(Math.sin(u * 7 + i * 2) * 2.5, -12 - u * 12, .6 * (1 - u * .5), 0, 6.283); c.fill(); }
    c.restore();
  };
  const neckAt = (x1, y1, x2, y2, u) => { const L = Math.hypot(x2 - x1, y2 - y1); return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, -(y2 - y1) / L, (x2 - x1) / L, Math.atan2(y2 - y1, x2 - x1)]; };
  // colletto: una fascia di traverso sul collo (il collo è largo 9)
  const collar = (c, x1, y1, x2, y2, u, w, col, half = 5.4) => {
    const [a, b, nx, ny] = neckAt(x1, y1, x2, y2, u);
    c.lineCap = "round";
    c.strokeStyle = INK; c.lineWidth = w + 1.1; c.beginPath(); c.moveTo(a - nx * half, b - ny * half); c.lineTo(a + nx * half, b + ny * half); c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
    return [a, b, nx, ny];
  };
  const OLD_FITS = [   // ora servono solo per gli oggetti (prop)
    { // Preistoria: pelle di leopardo annodata sulla spalla, collana di denti, torcia piantata tra i sassi
      body(c) {
        const pelt = new Path2D("M-22 -14H11C12 -9 13 -6 11 -2L9 1L7 -1L5 3L2.5 .5L0 4.5L-2.5 1.5L-5 5.5L-7.5 2.5L-10 6.5L-12.5 3.5L-15 7L-17.5 4L-20 7.5L-22 5Z");
        P(c, pelt, LG(c, 0, -11, 0, 7, "#f2c477", "#d99c50", "#b0703a"), .6);
        c.save(); c.clip(pelt);
        for (const [x, y] of [[-15, -7], [-8, -4], [-1, -8], [5, -5], [-12, 1], [-4, 1], [2, -1], [-18, -1], [8, -9], [-6, -10]]) {
          c.fillStyle = "rgba(200,130,60,.9)"; c.beginPath(); c.ellipse(x, y, 1.5, 1.1, .3, 0, 6.283); c.fill();
          c.fillStyle = "#4a2a14"; for (let k = 0; k < 4; k++) { const a = k * 1.57 + .4 + x; c.beginPath(); c.ellipse(x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.45, .75, .45, a, 0, 6.283); c.fill(); }
        }
        c.strokeStyle = "rgba(255,238,200,.4)"; c.lineWidth = .3;
        for (let i = 0; i < 46; i++) { const x = -21 + (i * 7.3) % 32, y = -11 + (i * 5.1) % 16; c.beginPath(); c.moveTo(x, y); c.lineTo(x - .7, y + 1.3); c.stroke(); }
        c.restore();
        P(c, "M9 -4C12 -1 14 3 15.5 8", null, 2.2, "#5a3418");
        c.setLineDash([.6, .7]); P(c, "M9 -4C12 -1 14 3 15.5 8", null, .3, "rgba(255,220,170,.7)"); c.setLineDash([]);
      },
      over(c) {
        P(c, "M8.4 -5.6c1.6-2 4.2-.9 3.8 1.3c-.3 1.9-3.2 2.5-4.2.8z", LG(c, 8, -6, 12, -2, "#ecb868", "#a0652c"), .5);
        P(c, "M10 -2.8l-1.5 3.6M11.6 -3l.7 3.8", null, 1, "#a0652c");
      },
      neck(c, t, x1, y1, x2, y2) {
        const [a, b, nx, ny] = neckAt(x1, y1, x2, y2, .5);
        c.strokeStyle = "#6a4426"; c.lineWidth = .55; c.beginPath(); c.moveTo(a - nx * 4.8, b - ny * 4.8); c.quadraticCurveTo(a + 1.4, b + 1, a + nx * 4.8, b + ny * 4.8); c.stroke();
        for (const k of [2.2, 3.4, 4.5]) { const x = a + nx * k + .4, y = b + ny * k; P(c, `M${x - .65} ${y}L${x + .65} ${y}L${x + .2} ${y + 2}Z`, "#fffaf0", .3); }
      },
      prop(c, t) {
        c.translate(31, 0);
        c.save(); c.rotate(.16);
        P(c, "M-1.1 -1L-1.7 -20H1.7L1.1 -1Z", LG(c, -1.7, 0, 1.7, 0, "#5a3820", "#b07a48", "#5a3820"), .55);
        c.strokeStyle = "rgba(60,30,10,.4)"; c.lineWidth = .25; for (const x of [-.6, .5]) { c.beginPath(); c.moveTo(x, -2); c.lineTo(x * 1.3, -18); c.stroke(); }
        for (const y of [-7, -11]) P(c, `M-1.6 ${y}L1.6 ${y - .8}L1.6 ${y + .6}L-1.6 ${y + 1.4}Z`, "#7a4a26", .35);
        P(c, "M-2.7 -19.6h5.4l-.5 -4.2h-4.4z", LG(c, -2.7, 0, 2.7, 0, "#7a6440", "#d8c49a", "#7a6440"), .5);
        c.strokeStyle = "rgba(80,60,30,.6)"; c.lineWidth = .3; for (const y of [-20.6, -21.8, -23]) { c.beginPath(); c.moveTo(-2.4, y); c.lineTo(2.4, y + .5); c.stroke(); }
        flame(c, t, 0, -23.4, 1.05);
        c.restore();
        for (const [x, y, rx, ry, col] of [[-3.2, -.9, 2.4, 1.6, "#8f857e"], [2.8, -1, 2.6, 1.7, "#7a706a"], [-.2, -2.2, 2.1, 1.5, "#a89e96"]]) E(c, x, y, rx, ry, LG(c, x, y - ry, x, y + ry, "#c4bcb4", col), .45);
      },
    },
    { // Antichità: toga con l'orlo di porpora e la fibula d'oro, corona d'alloro, sfera armillare
      body(c) {
        const toga = new Path2D("M-9 -14H22V14H-17C-15 6 -13 -2 -9 -14Z");
        P(c, toga, LG(c, -10, -10, 16, 10, "#fffdf6", "#f3ecdb", "#d9cdb0"), 0);
        for (const ex of [-14, -9.5, -5, -.5, 4, 8.5]) fold(c, `M12.6 -8.6Q${(12.6 + ex) / 2 + 3} ${-2} ${ex} 12`, "rgba(140,110,70,.32)", "rgba(255,255,255,.85)", 1);
        P(c, "M-9 -14C-13 -2 -15 6 -17 14", null, 2.6, "#6a2a6e");
        P(c, "M-7.8 -14C-11.8 -2 -13.8 6 -15.8 14", null, .45, "#e8c25a");
      },
      over(c) { gold(c, 12.6, -8.6, 2.1); E(c, 12.6, -8.6, .85, .85, RG(c, 12.6, -8.6, .85, "#ffb0c0", "#b5243e"), .25); },
      head(c) {
        c.save(); c.translate(2.4, -6.4); c.rotate(-.1);
        for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + side * (.25 + i * .36), x = Math.cos(a) * 6.4, y = Math.sin(a) * 2.4 + .6;
          c.save(); c.translate(x, y); c.rotate(Math.atan2(Math.cos(a) * 2.4, -Math.sin(a) * 6.4) * side + (i % 2 ? .55 : -.55) + (side < 0 ? Math.PI : 0));
          P(c, "M0 0C.9 -1.5 2.9 -1.6 3.8 -.2C2.8 1.1 1 1 0 0Z", LG(c, 0, -1, 0, 1, "#8fd070", "#4f8a3a"), .35, "#2f5a26");
          c.strokeStyle = "rgba(220,255,200,.6)"; c.lineWidth = .2; c.beginPath(); c.moveTo(.3, 0); c.lineTo(3.2, -.2); c.stroke();
          c.restore();
        }
        for (const x of [-.8, .8]) gold(c, x, -1.6, .55);
        c.restore();
      },
      prop(c, t) {
        c.translate(31, 0);
        E(c, 0, -.9, 5, 1.4, LG(c, -5, 0, 5, 0, "#6a4428", "#b5824e", "#6a4428"), .5);
        P(c, "M-1.5 -1.6L-.7 -11.4H.7L1.5 -1.6Z", LG(c, -1.5, 0, 1.5, 0, "#9a7420", "#f6dc8a", "#9a7420"), .45);
        const cy = -19.6, R = 7.4, sp = t * .0009;
        const ring = (rx, ry, rot, w = 1) => { const p = new Path2D(); p.ellipse(0, cy, Math.max(.05, rx), Math.max(.05, ry), rot, 0, 6.283); c.strokeStyle = INK; c.lineWidth = 1.5 * w; c.stroke(p); c.strokeStyle = "#e8c25a"; c.lineWidth = .85 * w; c.stroke(p); c.strokeStyle = "rgba(255,250,215,.75)"; c.lineWidth = .25 * w; c.stroke(p); };
        glow(c, 0, cy, 11, "255,220,140", .25);
        ring(R * Math.abs(Math.cos(sp)), R, 0);
        ring(R, R * .3, 0);
        ring(R, R * .3, .42 + Math.sin(sp) * .1, .8);
        E(c, 0, cy, 2.3, 2.3, RG(c, 0, cy, 2.3, "#d0ecff", "#4a7ad0", "#24407a"), .4);
        ring(R + 1, R + 1, 0, 1.2);
        gold(c, 0, cy - R - 1.6, .8);
      },
    },
    { // Medioevo: mantello da alchimista ricamato, cappello a punta che ondeggia, alambicco sul fuoco
      body(c) {
        const hem = "M22 5Q17 8.5 12 5.5Q6 9.5 0 6Q-6 10 -11 6.5Q-16 9.5 -22 6";
        const robe = new Path2D("M-22 -14H22V5Q17 8.5 12 5.5Q6 9.5 0 6Q-6 10 -11 6.5Q-16 9.5 -22 6Z");
        P(c, robe, LG(c, 0, -11, 0, 8, "#6248b0", "#3d2a80", "#271a56"), 0);
        c.save(); c.clip(robe);
        for (const x of [-15, -8, -1, 6, 13]) fold(c, `M${x + 2} -11Q${x - 1} -2 ${x + .5} 9`, "rgba(10,5,30,.4)", "rgba(200,180,255,.22)", 1.2);
        for (const [x, y, r] of [[-13, -5, 1.6], [-4, -8, 1.1], [5, -3, 1.4], [-9, 2, .9], [10, -8, 1], [-18, -1, .8], [15, 1, .9]]) spark(c, x, y, r, "#ffd36b");
        P(c, "M-1 -1A2.3 2.3 0 1 0 0 2.2A1.8 1.8 0 0 1 -1 -1Z", "#ffe9a8", 0);
        c.restore();
        P(c, hem, null, 1.6, "#2a1d52"); P(c, hem, null, .7, "#e8c25a");
        P(c, "M-21 -1Q0 2.6 21 -1", null, 1.4, INK); P(c, "M-21 -1Q0 2.6 21 -1", null, .9, "#d9b46a");
        P(c, "M8 .9l-1.1 5.2M8 .9l1.3 4.8", null, .8, "#d9b46a"); E(c, 8, .9, 1, .8, "#e8c97a", .35);
      },
      neck(c, t, x1, y1, x2, y2) { collar(c, x1, y1, x2, y2, .22, 4.4, "#4a3490"); collar(c, x1, y1, x2, y2, .44, .5, "#e8c25a", 5); },
      head(c, t) {
        c.save(); c.translate(1.8, -7.2); c.rotate(-.16);
        E(c, 1, .2, 8.6, 1.9, LG(c, -7, 0, 9, 0, "#2a1d56", "#5a40a8", "#2a1d56"), .55);
        const sw = Math.sin(t * .002) * .9;
        P(c, `M-4.6 0C-3.6 -5 -1.6 -10 1 -14C2.4 -16.4 ${5 + sw} -18 ${7.8 + sw} -16.2C${5 + sw} -15.8 3.6 -13.6 3.8 -10C4 -6.4 5.4 -3 6.6 0Z`, LG(c, -4, -8, 7, -8, "#7a5ed0", "#4a3294", "#2a1d5c"), .6);
        P(c, "M-4.3 -1.7Q1 -.5 6.2 -1.7L6.5 -.1Q1 1.2 -4.6 -.1Z", LG(c, -4, 0, 6, 0, "#9a7420", "#f6dc8a", "#9a7420"), .35);
        spark(c, .6, -6, 1.3, "#ffd36b"); spark(c, 2.4, -10.6, .8, "#ffe9a8"); spark(c, -1.8, -3.6, .6, "#ffe9a8");
        spark(c, 7.8 + sw, -16.4, .9, "#ffd36b");
        c.restore();
      },
      prop(c, t) {
        c.translate(31, 0);
        P(c, "M-5 0L-3.4 -6.2M5 0L3.4 -6.2M0 .4V-6", null, 1.4, INK); P(c, "M-5 0L-3.4 -6.2M5 0L3.4 -6.2M0 .4V-6", null, .7, "#5a5468");
        flame(c, t, 0, -5.4, .34);
        P(c, "M-4.8 -6.6H4.8", null, 1.1, "#3a3346");
        const cy = -11.8;
        glow(c, 0, cy, 9, "120,240,180", .25);
        E(c, 0, cy, 5.2, 5, RG(c, 0, cy, 5.2, "rgba(235,255,248,.6)", "rgba(170,225,205,.45)", "rgba(110,180,160,.6)"), .55);
        c.save(); const fl = new Path2D(); fl.ellipse(0, cy, 4.7, 4.5, 0, 0, 6.283); c.clip(fl);
        const lv = cy + .4 + Math.sin(t * .004) * .3;
        c.fillStyle = LG(c, 0, lv, 0, cy + 5, "#8cf6c4", "#24a070"); c.fillRect(-6, lv, 12, 9);
        for (let i = 0; i < 5; i++) { const u = ((t / 850) + i / 5) % 1; c.fillStyle = `rgba(235,255,245,${.95 - u * .6})`; c.beginPath(); c.arc(Math.sin(i * 2.4 + u * 4) * 2.6, cy + 4 - u * 4.6, .4 + u * .35, 0, 6.283); c.fill(); }
        c.restore();
        P(c, `M-1.2 ${cy - 4.6}V${cy - 9}Q-1 ${cy - 11} 1.6 ${cy - 10.6}L9.4 ${cy - 6.4}L8.8 ${cy - 5.4}L1.4 ${cy - 8.8}Q1.2 ${cy - 9} 1.2 ${cy - 8}V${cy - 4.6}Z`, "rgba(215,248,238,.6)", .5);
        E(c, 0, cy - 11.2, 1.6, .7, "#8a5a33", .4);
        c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = .7; c.beginPath(); c.arc(0, cy, 3.5, 3.6, 4.5); c.stroke();
        const d = (t / 1600) % 1; c.fillStyle = `rgba(124,240,184,${1 - d})`; c.beginPath(); c.arc(9.2, cy - 5.4 + d * 5, .5, 0, 6.283); c.fill();
      },
    },
    { // Rivoluzione scientifica: farsetto trapuntato, mantello, gorgiera di pizzo, basco con la piuma, cannocchiale
      body(c) {
        P(c, "M-22 -14H22V14H-22Z", LG(c, 0, -11, 0, 11, "#4e3e74", "#30254f", "#1c1434"), 0);
        for (let x = -3; x <= 16; x += 3) { c.fillStyle = LG(c, x, 0, x + 3, 0, "rgba(0,0,0,.18)", "rgba(220,200,255,.2)", "rgba(0,0,0,.18)"); c.fillRect(x, -12, 3, 24); }
        for (const y of [-6, -2.6, .8, 4.2]) gold(c, 14.6, y, .7);
        const cape = new Path2D("M-22 -14H-3C-5 -4 -8 4 -12 14H-22Z");
        P(c, cape, LG(c, -20, -10, -6, 8, "#2c2444", "#120e1e"), 0);
        fold(c, "M-8 -11Q-11 0 -16 12", "rgba(0,0,0,.45)", "rgba(200,180,255,.18)", 1.1);
        fold(c, "M-14.5 -11Q-16.5 0 -19.5 10", "rgba(0,0,0,.45)", "rgba(200,180,255,.18)", 1.1);
        P(c, "M-3 -14C-5 -4 -8 4 -12 14", null, 1.6, INK); P(c, "M-3 -14C-5 -4 -8 4 -12 14", null, .8, "#d9b46a");
      },
      neck(c, t, x1, y1, x2, y2) {
        const [a, b, , , ang] = neckAt(x1, y1, x2, y2, .3);
        c.save(); c.translate(a, b); c.rotate(ang);
        for (let k = 0; k < 18; k++) { const q = k / 18 * 6.283; E(c, Math.cos(q) * 2, Math.sin(q) * 6.1, 1.5, 1.3, LG(c, 0, -7, 0, 7, "#ffffff", "#e6dccb"), .32, q); }
        E(c, 0, 0, 2.1, 5.5, "#f8f2e6", .3);
        c.strokeStyle = "rgba(120,100,140,.45)"; c.lineWidth = .25;
        for (let k = 0; k < 18; k++) { const q = k / 18 * 6.283; c.beginPath(); c.moveTo(Math.cos(q) * .8, Math.sin(q) * 2.4); c.lineTo(Math.cos(q) * 2, Math.sin(q) * 6.6); c.stroke(); }
        c.restore();
      },
      head(c, t) {
        c.save(); c.translate(1.2, -7); c.rotate(-.3);
        c.save(); c.translate(-4, -1.8); c.rotate(-.6 + Math.sin(t * .003) * .07);
        P(c, "M0 0C-2.4 -4 -1.4 -9.4 3.2 -12.6C2.2 -8.4 3.4 -4.2 1.2 0Z", LG(c, 0, 0, 2, -12, "#fffaf0", "#dccbf6", "#b49ae6"), .4);
        c.strokeStyle = "rgba(120,95,170,.55)"; c.lineWidth = .22;
        for (let i = 1; i < 9; i++) { const y = -i * 1.3; c.beginPath(); c.moveTo(.4 + i * .1, y); c.lineTo(-1 + i * .25, y - 1.2); c.stroke(); }
        c.restore();
        P(c, "M-6.4 .6C-7 -3.6 1 -5.8 7.4 -2.4C9 -1.4 8.6 .4 7 .8C2 1.8 -3 1.6 -6.4 .6Z", LG(c, -6, -4, 6, 1, "#4a3a70", "#1e1636"), .5);
        c.strokeStyle = "rgba(220,200,255,.25)"; c.lineWidth = .5; c.beginPath(); c.moveTo(-4.6, -1.6); c.quadraticCurveTo(0, -4, 5, -2.4); c.stroke();
        P(c, "M-6.2 .2Q1 1.6 7.6 .2", null, .9, "#d9b46a");
        gold(c, -3.6, -.4, .8);
        c.restore();
      },
      prop(c) {
        c.translate(30, 0);
        for (const dx of [-5.6, 5.2, .6]) { P(c, `M0 -10.4L${dx} 0`, null, 1.6, INK); P(c, `M0 -10.4L${dx} 0`, null, .9, "#a8743e"); }
        gold(c, 0, -10.6, 1.3);
        c.save(); c.translate(0, -11.4); c.rotate(-.5);
        P(c, "M-11 -1.1H-6V1.1H-11Z", LG(c, 0, -1.1, 0, 1.1, "#9a7420", "#f6dc8a", "#7a5a18"), .45);
        P(c, "M-6 -1.7H1V1.7H-6Z", LG(c, 0, -1.7, 0, 1.7, "#9a7420", "#f6dc8a", "#7a5a18"), .45);
        P(c, "M1 -2.4H10V2.4H1Z", LG(c, 0, -2.4, 0, 2.4, "#8a5a33", "#d0975e", "#4a2a14"), .5);
        c.setLineDash([.5, .6]); P(c, "M1.6 -1.6H9.4M1.6 1.6H9.4", null, .2, "rgba(255,220,170,.7)"); c.setLineDash([]);
        for (const [x, h] of [[-6, 1.9], [1, 2.6], [5.5, 2.6], [10, 2.9]]) P(c, `M${x - .5} ${-h}h1v${2 * h}h-1z`, LG(c, 0, -h, 0, h, "#c9a040", "#fff1b0", "#9a7420"), .3);
        E(c, 10.6, 0, .6, 2.5, RG(c, 10.6, 0, 2.5, "#ffffff", "#a8d0ff", "#4a7ad0"), .3);
        c.restore();
      },
    },
    { // Ottocento: marsina col panciotto ricamato e l'orologio, colletto e papillon, cilindro e monocolo, bobina di Tesla
      body(c) {
        P(c, "M-22 -14H22V14H-22Z", LG(c, 0, -11, 0, 11, "#3c3e62", "#25263f", "#15162a"), 0);
        fold(c, "M-6 -11Q-8 0 -5 11", "rgba(0,0,0,.4)", "rgba(200,200,255,.14)"); fold(c, "M-14 -10Q-15.5 0 -13 10", "rgba(0,0,0,.4)", "rgba(200,200,255,.14)");
        const vest = new Path2D("M7 -14H22V14H9C11 6 10 -4 7 -14Z");
        P(c, vest, LG(c, 8, -10, 20, 10, "#a8404e", "#6a2030"), 0);
        c.save(); c.clip(vest); c.fillStyle = "rgba(255,215,170,.16)";
        for (let y = -12, r = 0; y < 14; y += 2.2, r++) for (let x = 8 + (r % 2) * 1.2; x < 22; x += 2.4) { c.beginPath(); c.moveTo(x, y - .7); c.lineTo(x + .5, y); c.lineTo(x, y + .7); c.lineTo(x - .5, y); c.fill(); }
        c.restore();
        P(c, "M7 -14C10 -4 11 6 9 14", null, 2.2, INK); P(c, "M7 -14C10 -4 11 6 9 14", null, 1.4, "#4c4e78");
        for (const y of [-5, -1, 3]) gold(c, 13.4, y, .65);
        P(c, "M13.4 -1Q15.6 3.2 18.8 2.2", null, .55, "#e8c25a"); gold(c, 18.8, 2.2, .9);
      },
      over(c) { P(c, "M-15 4L-19.6 15L-17.2 14.4L-12.6 5Z", LG(c, -18, 4, -14, 15, "#2c2e4c", "#14152a"), .5); },
      neck(c, t, x1, y1, x2, y2) {
        const [a, b, nx, ny] = collar(c, x1, y1, x2, y2, .2, 1.8, "#fffdf6");
        const x = a + nx * 3.4, y = b + ny * 3.4;
        P(c, `M${x} ${y}L${x - 3.2} ${y - 2}Q${x - 3.8} ${y} ${x - 3.2} ${y + 2}ZM${x} ${y}L${x + 3.2} ${y - 2}Q${x + 3.8} ${y} ${x + 3.2} ${y + 2}Z`, LG(c, x, y - 2, x, y + 2, "#d0505a", "#8a2030"), .45);
        E(c, x, y, .9, 1.1, "#a83040", .35);
      },
      head(c) {
        c.save(); c.translate(1.8, -7.6); c.rotate(-.1);
        P(c, "M-7 .4Q-7.6 -1.6 -6 -1.2Q1 .8 8 -1.2Q9.6 -1.6 9 .4Q1 2.6 -7 .4Z", LG(c, 0, -1.5, 0, 2, "#3e3a5a", "#14131f"), .45);
        P(c, "M-3.8 0L-4.4 -10.6Q1 -11.8 6.4 -10.6L5.8 0Z", LG(c, -4, 0, 6, 0, "#16141f", "#46426a", "#1a1828", "#0c0b14"), .5);
        E(c, 1, -10.9, 5.4, 1.1, "#2a2840", .45);
        P(c, "M-4 -2.6Q1 -1.6 6 -2.6L5.9 -.6Q1 .4 -3.9 -.6Z", LG(c, -4, 0, 6, 0, "#6a1f2e", "#b5404e", "#6a1f2e"), .3);
        c.restore();
        E(c, 4.2, -2.6, 2.5, 2.5, "rgba(220,235,255,.25)", .75, 0, "#d9b46a");
        c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = .4; c.beginPath(); c.arc(4.2, -2.6, 1.8, 3.6, 4.3); c.stroke();
        P(c, "M5.8 -.8Q6.8 3.6 4.6 7.4", null, .3, "#e8c25a");
      },
      prop(c, t) {
        c.translate(31, 0);
        P(c, "M-5 0V-3H5V0Z", LG(c, 0, -3, 0, 0, "#a8744a", "#5a3a22"), .5);
        P(c, "M-2 -3V-17H2V-3Z", LG(c, -2, 0, 2, 0, "#9a4c22", "#f6aa6a", "#7a3a18"), .5);
        c.strokeStyle = "rgba(90,40,15,.55)"; c.lineWidth = .3; for (let y = -3.8; y > -17; y -= .8) { c.beginPath(); c.moveTo(-2, y); c.lineTo(2, y - .3); c.stroke(); }
        P(c, "M-.5 -17V-19.4H.5V-17Z", "#9aa0a8", .3);
        const ty = -21;
        glow(c, 0, ty, 15, "190,170,255", .32 + .1 * Math.sin(t * .02));
        E(c, 0, ty, 5.4, 2.3, LG(c, 0, ty - 2.3, 0, ty + 2.3, "#ffffff", "#c8ccd8", "#6a6f80"), .5);
        E(c, 0, ty - .4, 2.4, .7, "#5a5f70", 0);
        let r = Math.floor(t / 90) * 7919 % 233280; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
        for (let k = 0; k < 3; k++) {
          const a0 = -Math.PI * (.08 + rnd() * .45); let x = Math.cos(a0) * 5, y = ty + Math.sin(a0) * 2;
          c.beginPath(); c.moveTo(x, y);
          for (let s = 0; s < 5; s++) { x += Math.cos(a0) * 1.9 + (rnd() - .5) * 2.4; y += Math.sin(a0) * 1.9 + (rnd() - .5) * 2.4; c.lineTo(x, y); }
          c.lineJoin = "round"; c.strokeStyle = "rgba(190,160,255,.55)"; c.lineWidth = 1.3; c.stroke(); c.strokeStyle = "#ffffff"; c.lineWidth = .4; c.stroke();
        }
      },
    },
    { // Novecento: camice col taschino, le penne e il cartellino, cravatta, capelli alla Einstein e occhiali tondi, atomo
      body(c) {
        P(c, "M-22 -14H22V14H-22Z", LG(c, 0, -11, 0, 11, "#ffffff", "#eef2f8", "#cfd7e6"), 0);
        for (const x of [-16, -9, -2]) fold(c, `M${x + 1} -11Q${x - 1.4} 0 ${x + .6} 11`, "rgba(100,115,150,.3)", "rgba(255,255,255,.95)", 1.1);
        P(c, "M9 -12Q7 0 10 13", null, .6, "rgba(100,115,150,.7)");
        P(c, "M9 -12L13.4 -6L10.6 -4.4Z", LG(c, 9, -12, 13, -4, "#ffffff", "#d8e0ec"), .5, "rgba(100,115,150,.7)");
        for (const y of [1, 6]) E(c, 9.8, y, .6, .6, "#f4f7fb", .35, 0, "rgba(100,115,150,.8)");
        P(c, "M1.8 -3.6V-6.6", null, 1, "#3a5ad0"); P(c, "M1.8 -6.6V-7.2", null, .7, "#c8ccd8");
        P(c, "M3.8 -3.6V-6", null, 1, "#d04a3a"); P(c, "M5.2 -3.6V-5.2", null, .9, "#e8b43a");
        P(c, "M.6 -3.8H6.4V2.4Q3.5 3.4 .6 2.4Z", "rgba(236,241,248,.95)", .5, "rgba(100,115,150,.75)");
        P(c, "M13 -1.6h3.8v5h-3.8z", "#ffffff", .4, "rgba(100,115,150,.8)");
        P(c, "M13.6 -1h1.6v1.8h-1.6z", "#7b4fd6", 0); P(c, "M13.6 1.8H16.2M13.6 2.8H15.6", null, .3, "rgba(100,115,150,.8)");
        P(c, "M14.9 -1.6V-3", null, .3, "#9aa0a8");
      },
      neck(c, t, x1, y1, x2, y2) {
        const [a, b, nx, ny] = collar(c, x1, y1, x2, y2, .18, 2, "#f6f9fc");
        const x = a + nx * 3.6, y = b + ny * 3.6;
        P(c, `M${x - .9} ${y}L${x + .9} ${y}L${x + 1.3} ${y + 4.6}L${x} ${y + 6}L${x - 1.3} ${y + 4.6}Z`, LG(c, x - 1, 0, x + 1, 0, "#3a4a9a", "#5a6ad0"), .4);
      },
      head(c, t) {
        // capelli alla Einstein: una nuvola di ciuffi bianchi dietro la fronte
        const puffs = [[-6.8, -6.4, 1.5], [-7.4, -2.2, 1.4], [-5.4, -3.8, 2.1], [-3.6, -6.4, 2], [-5, -.6, 1.8], [-1.4, -8, 1.7], [.8, -8.4, 1.2]];
        const wob = (i) => Math.sin(t * .003 + i * 1.7) * .25;
        for (const [i, [x, y, r]] of puffs.entries()) E(c, x + wob(i), y, r + .55, r + .5, INK, 0);
        for (const [i, [x, y, r]] of puffs.entries()) E(c, x + wob(i), y, r, r * .95, RG(c, x + wob(i), y, r, "#ffffff", "#f1edf7", "#cfc8de"), 0);
        c.strokeStyle = "rgba(150,140,175,.6)"; c.lineWidth = .25; c.lineCap = "round";
        for (const [x, y, r] of puffs) { c.beginPath(); c.arc(x, y, r * .55, 3.4, 4.6); c.stroke(); }
        E(c, 4.2, -2.6, 2.3, 2.3, "rgba(220,235,255,.22)", .65, 0, "#2a2236");
        c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = .4; c.beginPath(); c.arc(4.2, -2.6, 1.6, 3.6, 4.3); c.stroke();
        P(c, "M1.9 -2.9L-2.6 -3.8", null, .55, "#2a2236");
      },
      prop(c, t) {
        c.translate(31, 0);
        P(c, "M-4.4 0L-3.2 -2.4H3.2L4.4 0Z", LG(c, 0, -2.4, 0, 0, "#7a7090", "#3a3448"), .45);
        E(c, 0, -2.4, 3.2, .7, "#9a90b4", .35);
        glow(c, 0, -2.6, 5, "123,79,214", .45);
        const cy = -14 + Math.sin(t * .002) * .8, orb = [0, 1.05, -1.05];
        glow(c, 0, cy, 11, "160,130,255", .28);
        for (const a of orb) { c.save(); c.translate(0, cy); c.rotate(a); c.strokeStyle = "rgba(123,79,214,.85)"; c.lineWidth = .45; c.beginPath(); c.ellipse(0, 0, 8, 2.8, 0, 0, 6.283); c.stroke(); c.restore(); }
        for (const [x, y, col] of [[-.8, -.5, "#e0603a"], [.8, -.4, "#4a7ad0"], [0, .7, "#e0603a"], [-.7, .7, "#4a7ad0"], [.8, .6, "#e0603a"], [0, -1, "#4a7ad0"]]) E(c, x, cy + y, 1, 1, RG(c, x, cy + y, 1, "#ffffff", col), .25);
        orb.forEach((a, i) => { const q = t * .003 * (1 + i * .25) + i * 2, ex = Math.cos(q) * 8, ey = Math.sin(q) * 2.8, x = ex * Math.cos(a) - ey * Math.sin(a), y = ex * Math.sin(a) + ey * Math.cos(a); glow(c, x, cy + y, 2.4, "255,180,120", .8); E(c, x, cy + y, .7, .7, "#fff0e0", 0); });
      },
    },
    { // Oggi: felpa col cappuccio e il marsupio, cuffie, drone che vola
      body(c) {
        P(c, "M-22 -14H22V14H-22Z", LG(c, 0, -11, 0, 11, "#9276ea", "#6a4fc8", "#46329c"), 0);
        for (const x of [-15, -8]) fold(c, `M${x + 1} -11Q${x - 1.2} -1 ${x + .4} 7`, "rgba(30,15,80,.35)", "rgba(230,220,255,.25)", 1.1);
        P(c, "M-22 7.2H22V14H-22Z", LG(c, 0, 7, 0, 11, "#5a42b0", "#3a2a84"), 0);
        c.strokeStyle = "rgba(20,10,60,.3)"; c.lineWidth = .3; for (let x = -21; x < 22; x += 1.1) { c.beginPath(); c.moveTo(x, 7.6); c.lineTo(x, 12); c.stroke(); }
        P(c, "M-22 7.2H22", null, .5, "rgba(20,10,60,.5)");
        P(c, "M-3 -.4H8L10 6.6H-5Z", "rgba(40,20,110,.2)", .5, "rgba(30,15,90,.5)");
        c.fillStyle = "#ffb27a"; c.font = "italic 700 5px 'Latin Modern',Georgia,serif"; c.textAlign = "center"; c.fillText("χ²", 2.6, -3.2);
      },
      neck(c, t, x1, y1, x2, y2) {
        const [a, b, nx, ny] = collar(c, x1, y1, x2, y2, .2, 4.6, "#7d60dc");
        collar(c, x1, y1, x2, y2, .3, 1.2, "#4a35a0", 4.4);
        for (const k of [2.2, 3.8]) { const x = a + nx * k + .6, y = b + ny * k; P(c, `M${x} ${y}q.6 2.6 -.2 5`, null, .5, "#f4f0ff"); E(c, x - .2, y + 5.4, .35, .6, "#ff9a5a", 0); }
      },
      head(c) {
        for (const [col, lw] of [[INK, 2.3], ["#2a2236", 1.6], ["rgba(255,255,255,.3)", .4]]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.beginPath(); c.moveTo(-3.2, -1); c.bezierCurveTo(-4.6, -11.4, 6, -13.2, 7.2, -7); c.stroke(); }
        c.save(); c.translate(-3, -1.2); c.rotate(.25);
        P(c, "M-2.6 -3.8h5.2a1.6 1.6 0 0 1 1.6 1.6v4.4a1.6 1.6 0 0 1 -1.6 1.6h-5.2a1.6 1.6 0 0 1 -1.6 -1.6v-4.4a1.6 1.6 0 0 1 1.6 -1.6z", LG(c, -4, -4, 4, 4, "#ffc08a", "#e0702e", "#a8481a"), .5);
        E(c, -.4, 0, 1.8, 2.6, "rgba(255,255,255,.16)", 0);
        E(c, 2, -2.4, .5, .5, "#7cf0b8", 0); glow(c, 2, -2.4, 1.6, "124,240,184", .6);
        c.restore();
      },
      prop(c, t) {
        const hy = -17 + Math.sin(t * .003) * 1.6, x0 = 32;
        E(c, x0, -.5, 5 - (hy + 17) * .4, .9, "rgba(30,20,50,.18)", 0);
        c.translate(x0, hy); c.rotate(Math.sin(t * .0021) * .07);
        P(c, "M-8 -1.4H8", null, 1.6, INK); P(c, "M-8 -1.4H8", null, .9, "#4a4458");
        for (const x of [-8, 8]) { P(c, `M${x} -1.4V-3.2`, null, .7, "#2a2236"); E(c, x, -3.4, 4.2, .6, "rgba(210,220,240,.5)", 0); E(c, x, -3.4, 4.2 * Math.abs(Math.sin(t * .09 + x)), .35, "rgba(50,50,70,.75)", 0); }
        P(c, "M-4 -2.6Q0 -4.6 4 -2.6L4.6 .6Q0 2.4 -4.6 .6Z", LG(c, 0, -4, 0, 2, "#5a5470", "#1d1726"), .5);
        c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = .35; c.beginPath(); c.moveTo(-2.6, -2.8); c.quadraticCurveTo(0, -3.8, 2.6, -2.8); c.stroke();
        E(c, 0, 1.4, 1.6, 1.4, RG(c, 0, 1.4, 1.6, "#bcd4ff", "#3a5ab0", "#141e44"), .4);
        const on = (t % 1200) < 220; E(c, 3.4, -1.4, .55, .55, on ? "#ff6a3c" : "#7a3020", 0); if (on) glow(c, 3.4, -1.4, 2, "255,106,60", .7);
        E(c, -3.4, -1.4, .55, .55, "#5fd49a", 0);
      },
    },
  ];
  // ---- vestiti in 3D ----
  // Il corpo è un ellissoide visto di lato (19 × 10,5): le linee che girano attorno al corpo (orli, cinture) sono
  // "paralleli" y = k·10,5·√(1−(x/19)²), che si stringono verso le punte; i disegni sulla stoffa si schiacciano verso i bordi.
  // Collo e testa: gli anelli (colletti, collane, corone, tese) hanno una metà dietro, disegnata prima del collo o della testa
  // (neckBack, headBack), e una metà davanti (neck, head).
  const RX = 19, RY = 10.5;
  const latY = (k, x) => k * RY * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2));
  // parallelo k da x0 a x1; tuft > 0 fa i ciuffi o le smerlature (verso il basso), proporzionati alla curvatura
  const lat = (k, x0, x1, tuft = 0, n = 10, cmd = "M") => {
    let d = ""; const N = 40;
    for (let i = 0; i <= N; i++) { const u = i / N, x = x0 + (x1 - x0) * u, f = Math.sqrt(Math.max(0, 1 - (x / RX) ** 2)); d += (i ? "L" : cmd) + x.toFixed(2) + " " + (latY(k, x) + Math.abs(Math.sin(u * Math.PI * n)) * tuft * f).toFixed(2) + " "; }
    return d;
  };
  const onBody = (c, x, y, fn) => {
    const fx = Math.sqrt(Math.max(.06, 1 - (x / RX) ** 2)), r = RY * fx; if (Math.abs(y) > r) return;
    const fy = Math.sqrt(Math.max(.1, 1 - (y / r) ** 2)); c.save(); c.translate(x, y); c.scale(fx, fy); fn(c); c.restore();
  };
  // volume: luce in alto davanti, il bordo che gira via si scurisce
  const vol = (c, dark = .4) => {
    c.save(); c.scale(1, RY / RX);
    const g = c.createRadialGradient(6, -9, 0, 2, -2, RX + 1); g.addColorStop(0, "rgba(255,255,255,.24)"); g.addColorStop(.42, "rgba(255,255,255,0)"); g.addColorStop(.78, "rgba(20,10,40,0)"); g.addColorStop(1, `rgba(20,10,40,${dark})`);
    c.fillStyle = g; c.fillRect(-RX - 3, -RX - 3, 2 * RX + 6, 2 * RX + 6); c.restore();
  };
  const shadow = (c, w, x = 0) => E(c, x, -.1, w, 1, "rgba(30,20,50,.2)", 0);
  // il collo: a frazione u fra spalla e testa; n va di traverso (verso la gola), −u verso il petto
  const NK = (x1, y1, x2, y2, u) => { const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; return { a: x1 + (x2 - x1) * u, b: y1 + (y2 - y1) * u, ux, uy, nx: -uy, ny: ux, ang: Math.atan2(ux, -uy), dir: Math.atan2(uy, ux) }; };
  const ringPt = (N, r, d, th) => [N.a + r * Math.cos(th) * Math.cos(N.ang) - d * Math.sin(th) * Math.sin(N.ang), N.b + r * Math.cos(th) * Math.sin(N.ang) + d * Math.sin(th) * Math.cos(N.ang)];
  // mezzo anello attorno al collo: front = la metà davanti (verso il petto), altrimenti quella dietro
  const ringArc = (c, N, r, d, front, w, col, hi = "rgba(255,255,255,.45)") => {
    const path = () => { c.beginPath(); c.ellipse(N.a, N.b, r, d, N.ang, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI); };
    c.lineCap = "round"; path(); c.strokeStyle = INK; c.lineWidth = w + 1; c.stroke(); c.strokeStyle = front ? col : "rgba(0,0,0,0)"; c.lineWidth = w; c.stroke();
    if (!front) { c.strokeStyle = col; c.globalAlpha *= .75; c.stroke(); c.globalAlpha /= .75; }
    if (front && hi) { c.beginPath(); c.ellipse(N.a, N.b, r, Math.max(.1, d - w * .3), N.ang, .5, 2.6); c.strokeStyle = hi; c.lineWidth = w * .3; c.stroke(); }
  };
  // la gamba: [x, y, ginocchio x, y, piede x, y, spessore]; il corpo finisce in basso a by + latY(1, x), con by = y − 7
  const bodyBottom = L => L[1] - 7 + latY(1, L[0]);
  const sleeve = (c, L, far, len, w, fill, cuff, flare = 0, k = 1) => {
    const [x, y, kx, ky, fx, fy, lw] = L, top = L[1] - 7 + latY(k, L[0]) - .6, ex = x + (kx - x) * len, ey = y + (ky - y) * len + (fy - ky) * Math.max(0, len - 1), W = lw / 2 + w;
    const my = (top + ey) / 2, L1 = `M${x - W} ${top}Q${x - W - .3} ${my} ${ex - W - flare} ${ey}`, R1 = `M${x + W} ${top}Q${x + W + .6} ${my} ${ex + W + flare} ${ey}`;
    const d = `M${x - W} ${top}Q${x} ${top + 1} ${x + W} ${top}Q${x + W + .6} ${my} ${ex + W + flare} ${ey}Q${ex} ${ey + 1.2} ${ex - W - flare} ${ey}Q${x - W - .3} ${my} ${x - W} ${top}Z`;
    // l'interno della manica si vede appena sotto l'orlo
    E(c, ex, ey, W + flare, .95, "rgba(20,10,40,.75)", .4);
    P(c, d, fill, 0);
    c.save(); c.clip(new Path2D(d)); c.fillStyle = LG(c, x - W - flare, 0, x + W + flare, 0, "rgba(20,10,40,.3)", "rgba(255,255,255,.2)", "rgba(255,255,255,.05)", "rgba(20,10,40,.38)"); c.fillRect(x - W - flare - 1, top - 1, 2 * (W + flare) + 2, ey - top + 3);
    c.strokeStyle = "rgba(20,10,40,.25)"; c.lineWidth = .5; c.beginPath(); c.moveTo(x - W * .2, top + 1.4); c.quadraticCurveTo(x + .8, my, ex - W * .1, ey - .6); c.stroke(); c.restore();
    P(c, L1, null, .55); P(c, R1, null, .55); P(c, `M${ex - W - flare} ${ey}Q${ex} ${ey + 1.2} ${ex + W + flare} ${ey}`, null, .55);
    if (cuff) { c.beginPath(); c.ellipse(ex, ey, W + flare, .95, 0, 0, Math.PI); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1; c.strokeStyle = cuff; c.stroke(); }
    if (far) P(c, d, "rgba(20,10,40,.22)", 0);
    return [ex, ey, W + flare];
  };
  // anellini attorno a una zampa (lacci, polsini): si vede solo la metà davanti
  const legRing = (c, x, y, r, w, col) => { c.beginPath(); c.ellipse(x, y, r, .8, 0, 0, Math.PI); c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = w + .8; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };

  const NEW_FITS = [
    { // Preistoria: pelle di leopardo sulla schiena con l'orlo a ciuffi, collana di denti, fasce di pelo sulle zampe
      body(c) {
        let d = "M-22 -14H11C12.4 -10 12.4 -6 10.4 " + latY(.2, 10.4).toFixed(2) + " ";
        d += lat(.2, 10.4, -21, 2.4, 13, "L") + "L-22 -14Z";
        const pelt = new Path2D(d);
        P(c, pelt, LG(c, 0, -11, 0, 6, "#f4c87c", "#dca055", "#b0703a"), .6);
        c.save(); c.clip(pelt);
        for (const [x, y] of [[-15, -7], [-8, -4], [-1, -8], [5, -5], [-12, 0], [-4, 0], [2, -1], [-18, -2], [8, -9], [-6, -10], [-11, -10], [3, -11]])
          onBody(c, x, y, c => { c.fillStyle = "rgba(196,126,56,.9)"; c.beginPath(); c.ellipse(0, 0, 1.5, 1.1, .3, 0, 6.283); c.fill(); c.fillStyle = "#4a2a14"; for (let k = 0; k < 4; k++) { const a = k * 1.57 + .4 + x; c.beginPath(); c.ellipse(Math.cos(a) * 1.9, Math.sin(a) * 1.45, .75, .45, a, 0, 6.283); c.fill(); } });
        c.strokeStyle = "rgba(255,238,200,.4)"; c.lineWidth = .3;
        for (let i = 0; i < 50; i++) { const x = -21 + (i * 7.3) % 32, y = -11 + (i * 5.1) % 15; c.beginPath(); c.moveTo(x, y); c.lineTo(x - .7, y + 1.3); c.stroke(); }
        vol(c, .35);
        c.restore();
        // cinghia: gira attorno al petto, quindi segue un meridiano piegato
        P(c, `M9.6 -5Q14 -1 14.6 ${latY(1, 14.6) - .4}`, null, 2.4, INK); P(c, `M9.6 -5Q14 -1 14.6 ${latY(1, 14.6) - .4}`, null, 1.6, "#6a3e1e");
        c.setLineDash([.5, .6]); P(c, `M9.9 -4.6Q13.8 -.8 14.3 ${latY(1, 14.3) - .6}`, null, .25, "rgba(255,220,170,.8)"); c.setLineDash([]);
      },
      over(c) {
        P(c, "M8 -6.4c1.4-2.4 4.6-1.4 4.2 1c-.3 2-3.4 2.8-4.6 1z", LG(c, 8, -7, 12, -3, "#f0bc6c", "#a0652c"), .5);
        P(c, "M7.6 -5.2c-1.6-1.6-3.6-.4-3 1.2c.6 1.4 2.8 1 3.2-.2z", LG(c, 5, -6, 8, -3, "#dca055", "#8a5426"), .5);
        P(c, "M9.6 -3.2l-1.2 4.2M11.2 -3.4l.9 4", null, 1.1, INK); P(c, "M9.6 -3.2l-1.2 4.2M11.2 -3.4l.9 4", null, .7, "#b8783a");
      },
      neckBack(c, t, x1, y1, x2, y2) { ringArc(c, NK(x1, y1, x2, y2, .55), 5.1, 2.2, false, .55, "#6a4426"); },
      neck(c, t, x1, y1, x2, y2) {
        const N = NK(x1, y1, x2, y2, .55); ringArc(c, N, 5.1, 2.2, true, .55, "#7a4e2c", null);
        for (const [i, th] of [.25, .6, .95, 1.3, 1.65].entries()) {
          const [x, y] = ringPt(N, 5.1, 2.2, th), f = .45 + .55 * Math.sin(th), L = i === 2 ? 2.8 : 2;
          if (i % 2) { E(c, x, y + .2, .55 * f + .2, .55, RG(c, x, y + .2, .7, "#c98a52", "#6a3e1e"), .3); continue; }
          c.save(); c.translate(x, y); c.scale(f, 1);
          P(c, `M-.75 0Q-.6 ${L * .6} 0 ${L}Q.6 ${L * .6} .75 0Z`, LG(c, -.7, 0, .7, 0, "#fffdf4", "#e6dcc6"), .35);
          c.restore();
        }
      },
      legs(c, t, legs, far) {
        for (const L of legs) {
          const [x, y, kx, ky, fx, fy, w] = L, y0 = ky - 1, y1 = fy - 3.2, W = w * .45 + .5;
          let d = `M${kx - W} ${y0}H${kx + W}L${fx + W} ${y1}`;
          for (let i = 0; i <= 6; i++) d += `L${fx + W - i * 2 * W / 6} ${y1 + (i % 2 ? 1.1 : 0)}`;
          d += "Z";
          P(c, d, LG(c, kx - W, 0, kx + W, 0, "#b0703a", "#e8b46a", "#a0652c"), .5);
          c.fillStyle = "#4a2a14"; c.beginPath(); c.ellipse(kx - .4, (y0 + y1) / 2, .7, .5, .3, 0, 6.283); c.fill();
          legRing(c, (kx + fx) / 2, y0 + 1.2, W, .45, "#6a3e1e"); legRing(c, fx, y1 - 1, W, .45, "#6a3e1e");
          if (far) P(c, d, "rgba(20,10,40,.25)", 0);
        }
      },
    },
    { // Antichità: toga col rotolo di stoffa sul petto, orlo di porpora che ricade sotto la pancia, alloro in 3D, sandali
      body(c) {
        const edge = "C-12.5 -3 -14.4 5 -16.6 14";
        const toga = new Path2D("M-8.6 -14H22V14H-16.6 " + edge.replace("C-12.5 -3 -14.4 5 -16.6 14", "C-14.4 5 -12.5 -3 -8.6 -14") + "Z");
        P(c, toga, LG(c, -10, -10, 16, 10, "#fffdf6", "#f3ecdb", "#d9cdb0"), 0);
        c.save(); c.clip(toga);
        for (const ex of [-13.5, -9, -4.5, 0, 4.5, 9]) fold(c, `M12.6 -8.4Q${(12.6 + ex) / 2 + 3.4} -1 ${ex} ${latY(1, ex) + 1}`, "rgba(140,110,70,.3)", "rgba(255,255,255,.85)", 1.1);
        // il rotolo di stoffa che attraversa il petto: più spesso, con la sua luce
        const roll = new Path2D("M13.4 -10.4Q4 -1 -11 7.6L-12.4 4.6Q2 -3.4 11 -12.2Z");
        P(c, roll, LG(c, 0, -8, 3, 2, "#fffdf8", "#ece3cc", "#cbbd9c"), .5, "rgba(120,95,60,.6)");
        fold(c, "M11.6 -10.6Q2.4 -1.8 -11.4 6", "rgba(140,110,70,.35)", "rgba(255,255,255,.9)", .7);
        vol(c, .3);
        c.restore();
        P(c, "M-8.6 -14C-12.5 -3 -14.4 5 -16.6 14", null, 3, INK); P(c, "M-8.6 -14C-12.5 -3 -14.4 5 -16.6 14", null, 2.2, "#6a2a6e");
        P(c, "M-7.6 -14C-11.5 -3 -13.4 5 -15.6 14", null, .4, "#e8c25a");
      },
      over(c) {
        // la toga ricade sotto la pancia in un'ansa (sinus), con l'orlo di porpora
        const y0 = latY(.93, -1), y1 = latY(.93, 12);
        const sinus = new Path2D(lat(.93, -1, 12) + `Q10.4 ${y1 + 4.4} 5.4 ${y1 + 4}Q1 ${y0 + 4.2} -1 ${y0}Z`);
        P(c, sinus, LG(c, 0, 7, 0, 14, "#f6efdf", "#d6c9a8"), .5);
        c.save(); c.clip(sinus); for (const x of [1.4, 4.4, 7.4, 10]) fold(c, `M${x} ${latY(.93, x)}Q${x + 1} ${latY(.93, x) + 2} ${x + .4} ${latY(.93, x) + 5}`, "rgba(140,110,70,.35)", "rgba(255,255,255,.8)", .7); c.restore();
        P(c, `M12 ${y1}Q10.4 ${y1 + 4.4} 5.4 ${y1 + 4}Q1 ${y0 + 4.2} -1 ${y0}`, null, 1.3, "#6a2a6e");
        gold(c, 12.8, -8.8, 2.1); E(c, 12.8, -8.8, .85, .85, RG(c, 12.8, -8.8, .85, "#ffb0c0", "#b5243e"), .25);
      },
      headBack(c) { this.wreath(c, true); },
      head(c) { this.wreath(c, false); },
      wreath(c, back) {
        const cx = 2.2, cy = -7, rx = 6.8, ry = 2.5;
        c.save(); c.rotate(-.08);
        c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, back ? Math.PI : 0, back ? 2 * Math.PI : Math.PI); c.strokeStyle = "#5a3a1e"; c.lineWidth = .55; c.stroke();
        const N = 16;
        for (let i = 0; i < N; i++) {
          const th = (i + .5) / N * 6.283, isBack = Math.sin(th) < 0; if (isBack !== back) continue;
          const x = cx + Math.cos(th) * rx, y = cy + Math.sin(th) * ry, tang = Math.atan2(Math.cos(th) * ry, -Math.sin(th) * rx);
          c.save(); c.translate(x, y); c.rotate(tang + (i % 2 ? .32 : -.32) + Math.PI); c.scale(.82, (.55 + .45 * Math.abs(Math.sin(th))) * .85);
          P(c, "M0 0C.9 -1.5 2.9 -1.6 3.8 -.2C2.8 1.1 1 1 0 0Z", back ? LG(c, 0, -1, 0, 1, "#5f9a48", "#3a6a2c") : LG(c, 0, -1, 0, 1, "#9ad87a", "#4f8a3a"), .32, "#2f5a26");
          c.strokeStyle = "rgba(220,255,200,.55)"; c.lineWidth = .18; c.beginPath(); c.moveTo(.3, 0); c.lineTo(3.2, -.2); c.stroke();
          c.restore();
        }
        if (!back) for (const x of [-.9, .7]) gold(c, cx + x, cy + ry - .2, .55);
        c.restore();
      },
      legs(c, t, legs, far) {
        for (const L of legs) {
          const [, , kx, ky, fx, fy, w] = L, r = w * .4 + .35, col = far ? "#6a4426" : "#8a5a33";
          P(c, `M${fx - 3.1} ${fy + .3}h6.4v1.1h-6.4z`, "#5a3418", .35);
          for (const k of [0, 1]) legRing(c, fx, fy - 2.6 - k * 2.6, r, .4, col);
          c.lineCap = "round"; c.strokeStyle = col; c.lineWidth = .45;
          c.beginPath(); for (const k of [0]) { const ya = fy - 2.6, yb = ya - 2.6; c.moveTo(fx - r, ya + .5); c.lineTo(fx + r, yb + .5); c.moveTo(fx + r, ya + .5); c.lineTo(fx - r, yb + .5); } c.stroke();
          E(c, fx + r * .6, fy - 5.4, .45, .4, "#e8c25a", .25);
        }
      },
    },
    { // Medioevo: mantello smerlato con le stelle, cintura di corda, cappuccio sulla nuca, cappello con la tesa intera, maniche a campana
      body(c) {
        const hemD = lat(.55, 21, -21, 1.8, 8);
        const robe = new Path2D(hemD + "L-22 -14L22 -14Z");
        P(c, robe, LG(c, 0, -11, 0, 8, "#6a50b8", "#3d2a80", "#271a56"), 0);
        c.save(); c.clip(robe);
        for (const x of [-15, -8.5, -2, 4.5, 11]) fold(c, `M${x + 2} -11Q${x - 1} -2 ${x + .5} 9`, "rgba(10,5,30,.4)", "rgba(200,180,255,.22)", 1.2);
        for (const [x, y, r] of [[-13, -5, 1.7], [-4, -8, 1.2], [5, -3, 1.5], [-9, 2, 1], [10, -8, 1.1], [-17, -1, .9], [15, 1, 1], [1, 3.5, .8]]) onBody(c, x, y, c => spark(c, 0, 0, r, "#ffd36b"));
        onBody(c, -2, -1, c => P(c, "M-1 -2.2A2.4 2.4 0 1 0 1 2A1.9 1.9 0 0 1 -1 -2.2Z", "#ffe9a8", 0));
        vol(c, .45);
        c.restore();
        P(c, hemD, null, 1.8, "#21164a"); P(c, hemD, null, .8, "#e8c25a");
        const belt = lat(.08, -20.6, 20.6);
        P(c, belt, null, 1.8, INK); P(c, belt, null, 1.2, "#d9b46a");
        c.setLineDash([.5, .5]); P(c, belt, null, .9, "rgba(120,80,30,.6)"); c.setLineDash([]);
      },
      over(c) {
        const y = latY(.08, 7);
        E(c, 7, y, 1.2, .9, RG(c, 7, y, 1.2, "#f0d896", "#a8843a"), .4);
        for (const [dx, len] of [[-.6, 6.6], [.7, 5.8]]) { P(c, `M${7 + dx} ${y + .6}q${dx} ${len / 2} ${dx * .4} ${len}`, null, 1.1, INK); P(c, `M${7 + dx} ${y + .6}q${dx} ${len / 2} ${dx * .4} ${len}`, null, .7, "#d9b46a"); E(c, 7 + dx * 1.4, y + len + .9, .7, 1.1, LG(c, 0, y + len, 0, y + len + 2, "#e8c25a", "#9a7420"), .35); }
      },
      neckBack(c, t, x1, y1, x2, y2) {
        const N = NK(x1, y1, x2, y2, .25);
        c.save(); c.translate(N.a - N.nx * 3.4, N.b - N.ny * 3.4); c.rotate(N.dir);
        P(c, "M-6 1.4C-7 -3.4 -1 -5.6 3.6 -3.4C6 -2 5.6 1 4 2.4Z", LG(c, 0, -5, 0, 2, "#6a50b8", "#2e2066"), .55);
        fold(c, "M-4.4 .4C-3.6 -2.4 0 -3.6 3 -2.2", "rgba(10,5,30,.45)", "rgba(200,180,255,.25)", .8);
        c.restore();
        ringArc(c, N, 5.4, 2.2, false, 2.6, "#3d2a80");
      },
      neck(c, t, x1, y1, x2, y2) { const N = NK(x1, y1, x2, y2, .25); ringArc(c, N, 5.4, 2.2, true, 2.6, "#4a3494"); ringArc(c, N, 5.4, 3, true, .5, "#e8c25a", null); },
      hat: [1.8, -7.4, -.16],
      headBack(c) {
        c.save(); c.translate(...this.hat.slice(0, 2)); c.rotate(this.hat[2]);
        const b = new Path2D(); b.ellipse(1, .2, 8.8, 2.3, 0, Math.PI, 2 * Math.PI); b.closePath();
        P(c, b, LG(c, 0, -2, 0, .2, "#21164a", "#3d2a80"), .55);
        c.restore();
      },
      head(c, t) {
        c.save(); c.translate(...this.hat.slice(0, 2)); c.rotate(this.hat[2]);
        const sw = Math.sin(t * .002) * .9;
        P(c, `M-4.6 .2C-3.6 -5 -1.6 -10 1 -14C2.4 -16.4 ${5 + sw} -18 ${7.8 + sw} -16.2C${5 + sw} -15.8 3.6 -13.6 3.8 -10C4 -6.4 5.4 -3 6.6 .2Z`, LG(c, -4.6, 0, 6.6, 0, "#2a1d5c", "#7a5ed0", "#4a3294", "#21164a"), .6);
        P(c, "M-4.3 -1.6Q1 -.2 6.3 -1.6L6.6 .1Q1 1.6 -4.6 .1Z", LG(c, -4, 0, 6, 0, "#9a7420", "#f6dc8a", "#9a7420"), .35);
        spark(c, .8, -6, 1.3, "#ffd36b"); spark(c, 2.4, -10.6, .8, "#ffe9a8"); spark(c, -1.6, -3.8, .6, "#ffe9a8"); spark(c, 7.8 + sw, -16.4, .9, "#ffd36b");
        const f = new Path2D(); f.ellipse(1, .2, 8.8, 2.3, 0, 0, Math.PI); f.closePath();
        P(c, f, LG(c, 0, 0, 0, 2.6, "#5a40a8", "#2a1d5c"), .55);
        c.strokeStyle = "rgba(220,200,255,.35)"; c.lineWidth = .3; c.beginPath(); c.ellipse(1, .2, 8.3, 1.8, 0, .3, 2.8); c.stroke();
        c.restore();
      },
      legs(c, t, legs, far) { const L = legs[1]; const [ex, ey, W] = sleeve(c, L, far, .9, 1.2, LG(c, 0, L[1], 0, L[3], "#5a40a8", "#2e2066"), null, .9, .5); legRing(c, ex, ey, W, .7, "#e8c25a"); },
    },
    { // Rivoluzione scientifica: farsetto a costine, mantello, gorgiera vera (un disco attorno al collo), basco, maniche a sbuffo e calzoni
      body(c) {
        P(c, "M-22 -14H22V14H-22Z", LG(c, 0, -11, 0, 11, "#54447c", "#30254f", "#1c1434"), 0);
        for (let x = -3; x <= 18; x += 2.6) { const g = LG(c, x, 0, x + 2.6, 0, "rgba(0,0,0,.22)", "rgba(225,205,255,.22)", "rgba(0,0,0,.22)"); c.fillStyle = g; c.fillRect(x, -12, 2.6, 24); }
        const sash = new Path2D(lat(.18, -21, 21) + lat(.42, 21, -21, 0, 0, "L") + "Z");
        P(c, sash, LG(c, 0, 2, 0, 6, "#c0485a", "#7a2030"), .45);
        for (const y of [-7, -3.6, -.2, 3.2]) onBody(c, 15.6, y, c => gold(c, 0, 0, .75));
        const cape = new Path2D("M-22 -14H-2C-4 -4 -7.6 4 -12.6 14H-22Z");
        P(c, cape, LG(c, -20, -10, -6, 8, "#2e2648", "#120e1e"), 0);
        c.save(); c.clip(cape); fold(c, "M-7.6 -11Q-10.6 0 -15.6 12", "rgba(0,0,0,.5)", "rgba(200,180,255,.2)", 1.2); fold(c, "M-14.4 -11Q-16.4 0 -19.6 10", "rgba(0,0,0,.5)", "rgba(200,180,255,.2)", 1.2); c.restore();
        P(c, "M-2 -14C-4 -4 -7.6 4 -12.6 14", null, 1.6, INK); P(c, "M-2 -14C-4 -4 -7.6 4 -12.6 14", null, .8, "#d9b46a");
        vol(c, .45);
      },
      ruff(c, N, front) {
        const R = 7, D = 3.4;
        c.save(); c.translate(N.a, N.b); c.rotate(N.ang);
        if (front) { c.beginPath(); c.rect(-12, 0, 24, 12); c.clip(); }
        for (let i = 0; i < 24; i++) { const th = i / 24 * 6.283; E(c, Math.cos(th) * R, Math.sin(th) * D, 1.5, .7 + .6 * Math.abs(Math.cos(th)), LG(c, 0, -3, 0, 3, "#ffffff", "#e8dfcf"), .3, th); }
        E(c, 0, 0, R - .3, D - .2, LG(c, 0, -D, 0, D, "#ffffff", "#efe7d8", "#d8ccb8"), .3);
        c.strokeStyle = "rgba(120,100,140,.45)"; c.lineWidth = .22;
        for (let i = 0; i < 24; i++) { const th = i / 24 * 6.283; c.beginPath(); c.moveTo(Math.cos(th) * 2, Math.sin(th) * .8); c.lineTo(Math.cos(th) * (R - .4), Math.sin(th) * (D - .3)); c.stroke(); }
        c.restore();
      },
      neckBack(c, t, x1, y1, x2, y2) { this.ruff(c, NK(x1, y1, x2, y2, .3), false); },
      neck(c, t, x1, y1, x2, y2) { this.ruff(c, NK(x1, y1, x2, y2, .3), true); },
      cap: [1.2, -7, -.3],
      headBack(c, t) {
        c.save(); c.translate(...this.cap.slice(0, 2)); c.rotate(this.cap[2]);
        c.save(); c.translate(-4.4, -1.4); c.rotate(-.7 + Math.sin(t * .003) * .07);
        P(c, "M0 0C-2.4 -4 -1.4 -9.4 3.2 -12.6C2.2 -8.4 3.4 -4.2 1.2 0Z", LG(c, 0, 0, 2, -12, "#fffaf0", "#dccbf6", "#b49ae6"), .4);
        c.strokeStyle = "rgba(120,95,170,.55)"; c.lineWidth = .22; for (let i = 1; i < 9; i++) { const y = -i * 1.3; c.beginPath(); c.moveTo(.4 + i * .1, y); c.lineTo(-1 + i * .25, y - 1.2); c.stroke(); }
        c.restore();
        const b = new Path2D(); b.ellipse(.8, .2, 7, 1.6, 0, Math.PI, 2 * Math.PI); P(c, b, "#120e1e", .45);
        c.restore();
      },
      head(c) {
        c.save(); c.translate(...this.cap.slice(0, 2)); c.rotate(this.cap[2]);
        P(c, "M-6.4 .4C-7.4 -3.8 1 -6.4 7.6 -2.6C9.4 -1.4 8.8 .6 7 .8C2 1.8 -3 1.6 -6.4 .4Z", LG(c, -6, -5, 5, 1, "#5a4884", "#2a2048", "#140f24"), .5);
        c.strokeStyle = "rgba(225,205,255,.3)"; c.lineWidth = .5; c.beginPath(); c.moveTo(-4.6, -2); c.quadraticCurveTo(0, -4.6, 5, -2.8); c.stroke();
        const f = new Path2D(); f.ellipse(.8, .2, 7, 1.6, 0, 0, Math.PI); c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(f); c.strokeStyle = "#d9b46a"; c.lineWidth = .8; c.stroke(f);
        gold(c, -3.8, .6, .8);
        c.restore();
      },
      legs(c, t, legs, far) {
        // sbuffo sulla zampa davanti, calzoni a sbuffo con i tagli su quella dietro
        const F = legs[1], [ex, ey, W] = sleeve(c, F, far, .4, 1.6, LG(c, 0, F[1], 0, F[3], "#54447c", "#2a2048"), null, .6);
        for (let i = 0; i < 8; i++) { const th = i / 8 * Math.PI; E(c, ex + Math.cos(th) * W, ey + Math.sin(th) * .7, .9, .55, "#fffaf0", .25); }
        const H = legs[0], [x, y, , , , , w] = H, top = bodyBottom(H) - .6, r = w / 2 + 2;
        const d = `M${x - r} ${top}C${x - r - 1.4} ${top + 3} ${x - r} ${top + 5} ${x - r * .6} ${top + 5.6}L${x + r * .6} ${top + 5.6}C${x + r} ${top + 5} ${x + r + 1.4} ${top + 3} ${x + r} ${top}Z`;
        P(c, d, LG(c, x - r, 0, x + r, 0, "#1c1434", "#54447c", "#1c1434"), .5);
        c.save(); c.clip(new Path2D(d)); for (const dx of [-2, 0, 2]) { c.fillStyle = "#c0485a"; c.fillRect(x + dx - .35, top, .7, 6); } c.restore();
        legRing(c, x, top + 5.6, r * .6, .6, "#d9b46a");
        if (far) { P(c, d, "rgba(20,10,40,.22)", 0); }
      },
    },
    { // Ottocento: marsina con le code, panciotto, orologio a catena, colletto e papillon in 3D, cilindro con la tesa intera, polsini
      body(c) {
        P(c, "M-22 -14H22V14H-22Z", LG(c, 0, -11, 0, 11, "#40426a", "#25263f", "#15162a"), 0);
        fold(c, "M-6 -11Q-8 0 -5 11", "rgba(0,0,0,.4)", "rgba(200,200,255,.14)"); fold(c, "M-14 -10Q-15.5 0 -13 10", "rgba(0,0,0,.4)", "rgba(200,200,255,.14)");
        const vest = new Path2D("M7 -14H22V14H9C11 6 10 -4 7 -14Z");
        P(c, vest, LG(c, 8, -10, 20, 10, "#b04654", "#6a2030"), 0);
        c.save(); c.clip(vest);
        for (let y = -11, r = 0; y < 11; y += 2.2, r++) for (let x = 8 + (r % 2) * 1.2; x < 21; x += 2.4) onBody(c, x, y, c => { c.fillStyle = "rgba(255,215,170,.18)"; c.beginPath(); c.moveTo(0, -.7); c.lineTo(.5, 0); c.lineTo(0, .7); c.lineTo(-.5, 0); c.fill(); });
        c.restore();
        P(c, "M7 -14C10 -4 11 6 9 14", null, 2.4, INK); P(c, "M7 -14C10 -4 11 6 9 14", null, 1.6, "#4c4e78"); P(c, "M7.6 -14C10.4 -4 11.4 6 9.4 14", null, .3, "rgba(255,255,255,.3)");
        for (const y of [-5, -1.4, 2.2]) onBody(c, 13.4, y, c => gold(c, 0, 0, .7));
        P(c, "M13.4 -1.4C14.6 3.4 17.2 4.4 18.6 2.6", null, .9, "rgba(40,20,10,.35)"); P(c, "M13.4 -1.4C14.6 3.4 17.2 4.4 18.6 2.6", null, .5, "#f0cc66");
        onBody(c, 18.2, 2.4, c => { gold(c, 0, 0, 1.2); E(c, 0, 0, .8, .8, "#fffaf0", .2); });
        vol(c, .45);
      },
      over(c) {
        const y0 = latY(.5, -15), y1 = latY(.5, -10.6);
        P(c, `M-15.6 ${y0}L-20.4 14.6L-17.6 14.2L-13.4 ${y1 + 1}Z`, LG(c, -19, 4, -14, 14, "#2c2e4c", "#101122"), .5);
        P(c, `M-13.4 ${y1 + 1}L-16.4 14.8L-13.8 14.2L-10.6 ${y1}Z`, LG(c, -16, 4, -11, 14, "#3a3c60", "#14152a"), .5);
      },
      neckBack(c, t, x1, y1, x2, y2) { ringArc(c, NK(x1, y1, x2, y2, .22), 5.2, 2, false, 1.8, "#e8e4dc"); },
      neck(c, t, x1, y1, x2, y2) {
        const N = NK(x1, y1, x2, y2, .22); ringArc(c, N, 5.2, 2, true, 1.8, "#fffdf6");
        const [x, y] = ringPt(N, 5.2, 2, .55);
        c.save(); c.translate(x, y); c.rotate(N.dir + Math.PI / 2 - .3);
        for (const s of [-1, 1]) P(c, `M0 0L${s * 3.4} -2.1Q${s * 4} 0 ${s * 3.4} 2.1Z`, LG(c, 0, -2, 0, 2, s > 0 ? "#d85866" : "#b5404e", "#7a1a28"), .45);
        c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = .3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 1, 0); c.lineTo(s * 3, -1); c.moveTo(s * 1, 0); c.lineTo(s * 3, 1); c.stroke(); }
        E(c, 0, 0, .9, 1.1, LG(c, 0, -1, 0, 1, "#d04a58", "#8a2030"), .35);
        c.restore();
      },
      hat: [1.8, -7.6, -.1],
      headBack(c) {
        c.save(); c.translate(...this.hat.slice(0, 2)); c.rotate(this.hat[2]);
        P(c, "M-7.4 .6Q-8 -1.8 -6.2 -1.4Q1 -3 8.2 -1.4Q10 -1.8 9.4 .6Z", LG(c, 0, -2, 0, .6, "#14131f", "#2e2c44"), .45);
        c.restore();
      },
      head(c) {
        c.save(); c.translate(...this.hat.slice(0, 2)); c.rotate(this.hat[2]);
        P(c, "M-3.8 .2L-4.5 -10.6H6.5L5.8 .2Z", LG(c, -4.5, 0, 6.5, 0, "#0c0b14", "#4a4670", "#1a1828", "#0c0b14"), .5);
        E(c, 1, -10.6, 5.5, 1.2, LG(c, -4, -11, 6, -10, "#2a2840", "#4a4670", "#1a1828"), .45);
        P(c, "M-4 -2.6Q1 -1.4 6 -2.6L5.9 -.4Q1 .8 -3.9 -.4Z", LG(c, -4, 0, 6, 0, "#6a1f2e", "#c04a58", "#6a1f2e"), .3);
        P(c, "M-7.4 .6Q-6.6 3 1 3Q8.6 3 9.4 .6Q1 2 -7.4 .6Z", LG(c, 0, .6, 0, 3, "#3a3654", "#0c0b14"), .45);
        c.restore();
        E(c, 4.2, -2.6, 2.5, 2.5, "rgba(220,235,255,.25)", .75, 0, "#d9b46a");
        c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = .4; c.beginPath(); c.arc(4.2, -2.6, 1.8, 3.6, 4.3); c.stroke();
        P(c, "M5.8 -.8Q6.8 3.6 4.6 7.4", null, .3, "#e8c25a");
      },
      legs(c, t, legs, far) {
        const L = legs[1], [ex, ey, W] = sleeve(c, L, far, .8, 1.1, LG(c, 0, L[1], 0, L[3], "#40426a", "#15162a"), null);
        legRing(c, ex, ey + .4, W - .2, 1.1, "#fffdf6"); gold(c, ex + W * .5, ey + 1, .5);
      },
    },
    { // Novecento: camice col taschino che segue la pancia, cravatta, capelli alla Einstein attorno alla testa, occhiali con due lenti
      body(c) {
        P(c, "M-22 -14H22V14H-22Z", LG(c, 0, -11, 0, 11, "#ffffff", "#eef2f8", "#cfd7e6"), 0);
        for (const x of [-16, -9, -2]) fold(c, `M${x + 1} -11Q${x - 1.4} 0 ${x + .6} 11`, "rgba(100,115,150,.3)", "rgba(255,255,255,.95)", 1.1);
        P(c, "M9.6 -12Q7.6 0 10.4 13", null, .6, "rgba(100,115,150,.7)");
        P(c, "M9.6 -12L13.6 -6L10.8 -4.4Z", LG(c, 9, -12, 13, -4, "#ffffff", "#d8e0ec"), .5, "rgba(100,115,150,.7)");
        for (const y of [1, 6]) onBody(c, 10.2, y, c => E(c, 0, 0, .6, .6, "#f4f7fb", .35, 0, "rgba(100,115,150,.8)"));
        // taschino: il bordo sopra segue la curva della pancia
        const pk = new Path2D(lat(-.36, .4, 6.6) + `L6.6 2.6Q3.5 3.6 .4 2.6Z`);
        P(c, "M1.8 -3.4V-6.6", null, 1, "#3a5ad0"); P(c, "M1.8 -6.6V-7.2", null, .7, "#c8ccd8");
        P(c, "M3.8 -3.4V-6", null, 1, "#d04a3a"); P(c, "M5.2 -3.4V-5.2", null, .9, "#e8b43a");
        P(c, pk, "rgba(236,241,248,.97)", .5, "rgba(100,115,150,.75)");
        P(c, lat(-.36, .4, 6.6), null, .3, "rgba(255,255,255,1)");
        onBody(c, 15, 0, c => { P(c, "M-1.9 -2.5h3.8v5h-3.8z", "#ffffff", .4, "rgba(100,115,150,.8)"); P(c, "M-1.3 -1.9h1.6v1.8h-1.6z", "#7b4fd6", 0); P(c, "M-1.3 .9H1.3M-1.3 1.9H.7", null, .3, "rgba(100,115,150,.8)"); P(c, "M0 -2.5V-3.9", null, .35, "#9aa0a8"); });
        vol(c, .32);
      },
      neckBack(c, t, x1, y1, x2, y2) { ringArc(c, NK(x1, y1, x2, y2, .18), 5.2, 2, false, 1.8, "#dfe6f0"); },
      neck(c, t, x1, y1, x2, y2) {
        const N = NK(x1, y1, x2, y2, .18); ringArc(c, N, 5.2, 2, true, 1.8, "#f6f9fc");
        const [x, y] = ringPt(N, 5.2, 2, .5);
        P(c, `M${x - .9} ${y - .3}L${x + .9} ${y - .3}L${x + 1.3} ${y + 4.4}L${x + .1} ${y + 6}L${x - 1.1} ${y + 4.4}Z`, LG(c, x - 1, 0, x + 1.2, 0, "#2a3a8a", "#5a6ad0", "#2a3a8a"), .4);
        P(c, `M${x - .7} ${y + 1.4}L${x + 1} ${y + 2.4}M${x - .9} ${y + 3.2}L${x + 1.2} ${y + 4.2}`, null, .35, "rgba(255,210,170,.6)");
        E(c, x, y - .2, 1, .8, "#3a4a9a", .35);
        for (const s of [-1, 1]) P(c, `M${x} ${y - .6}l${s * 2.4} -.6l${s * -.6} 2.2z`, "#ffffff", .35, "rgba(100,115,150,.8)");
      },
      puffs: [[-4.2, -6.2, 2.2], [-2, -8.8, 2.1], [.9, -9.8, 1.9], [-5.4, -3, 1.7], [3.6, -9.6, 1.5], [-2.8, -7, 1.6], [.2, -8.6, 1.5], [-4.4, -4.4, 1.4], [2.6, -8.4, 1.2]],
      hair(c, t, idx) {
        for (const i of idx) { const [x, y, r] = this.puffs[i], w = Math.sin(t * .003 + i * 1.7) * .25; E(c, x + w, y, r + .55, r + .5, INK, 0); }
        for (const i of idx) { const [x, y, r] = this.puffs[i], w = Math.sin(t * .003 + i * 1.7) * .25; E(c, x + w, y, r, r * .95, RG(c, x + w, y, r, "#ffffff", "#f1edf7", "#cfc8de"), 0); c.strokeStyle = "rgba(150,140,175,.6)"; c.lineWidth = .25; c.beginPath(); c.arc(x + w, y, r * .55, 3.4, 4.6); c.stroke(); }
      },
      headBack(c, t) {
        this.hair(c, t, [0, 1, 2, 3, 4]);
        c.save(); c.globalAlpha *= .9; E(c, 9.7, -2.8, .55, 2, "rgba(220,235,255,.25)", .55, 0, "#2a2236"); c.restore();
      },
      head(c, t) {
        this.hair(c, t, [5, 6, 7, 8]);
        P(c, "M2 -3.2Q-.6 -4.2 -3.6 -3.4", null, .55, "#2a2236");
        E(c, 4.2, -2.6, 2.3, 2.3, "rgba(220,235,255,.22)", .65, 0, "#2a2236");
        c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = .4; c.beginPath(); c.arc(4.2, -2.6, 1.6, 3.6, 4.3); c.stroke();
        P(c, "M6.5 -3.2Q8 -3.9 9.3 -3.3", null, .55, "#2a2236");
      },
      legs(c, t, legs, far) {
        const L = legs[1], [ex, ey, W] = sleeve(c, L, far, .85, 1.2, LG(c, 0, L[1], 0, L[3], "#ffffff", "#d8e0ec"), "#e6ecf4", .4);
        fold(c, `M${L[0] - .6} ${bodyBottom(L) + 1}Q${L[0] + 1} ${(bodyBottom(L) + ey) / 2} ${L[0] - .2} ${ey - .6}`, "rgba(100,115,150,.35)", "rgba(255,255,255,.9)", .6);
      },
    },
    { // Oggi: felpa col bordo a coste lungo la pancia e la tasca curva, cappuccio sulla nuca, cuffie che girano attorno alla testa, scarpe da ginnastica
      body(c) {
        P(c, "M-22 -14H22V14H-22Z", LG(c, 0, -11, 0, 11, "#9a7ef0", "#6a4fc8", "#46329c"), 0);
        for (const x of [-15, -8]) fold(c, `M${x + 1} -11Q${x - 1.2} -1 ${x + .4} 6`, "rgba(30,15,80,.35)", "rgba(230,220,255,.25)", 1.1);
        const rib = new Path2D(lat(.66, -21, 21) + "L22 14L-22 14Z");
        P(c, rib, LG(c, 0, 6, 0, 11, "#5a42b0", "#34257a"), 0);
        c.save(); c.clip(rib); c.strokeStyle = "rgba(20,10,60,.35)"; c.lineWidth = .3; for (let x = -21; x < 22; x += 1) { c.beginPath(); c.moveTo(x, latY(.66, x)); c.lineTo(x, 12); c.stroke(); } c.restore();
        P(c, lat(.66, -21, 21), null, .5, "rgba(20,10,60,.55)");
        const pocket = new Path2D(lat(.02, -3, 8) + `L10.4 ${latY(.66, 10.4)}` + lat(.66, 10.4, -5.4, 0, 0, "L") + "Z");
        P(c, pocket, "rgba(40,20,110,.18)", .5, "rgba(30,15,90,.55)");
        P(c, lat(.02, -3, 8), null, .35, "rgba(230,220,255,.4)");
        onBody(c, 2.4, -4.6, c => { if (c.getTransform().a < 0) c.scale(-1, 1); c.fillStyle = "#ffb27a"; c.font = "italic 700 5px 'Latin Modern',Georgia,serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("χ²", 0, 0); });
        vol(c, .45);
      },
      neckBack(c, t, x1, y1, x2, y2) {
        const N = NK(x1, y1, x2, y2, .2);
        c.save(); c.translate(N.a - N.nx * 3.6, N.b - N.ny * 3.6); c.rotate(N.dir);
        P(c, "M-6.4 1.6C-7.6 -3.6 -1 -6 4 -3.6C6.4 -2.2 6 1 4.2 2.6Z", LG(c, 0, -5, 0, 2, "#9a7ef0", "#4a35a0"), .55);
        P(c, "M-4.6 .6C-3.6 -2.6 .6 -3.8 3.4 -2", null, 1.2, "rgba(30,15,80,.45)");
        c.restore();
        ringArc(c, N, 5.4, 2.2, false, 2.6, "#5a42b0");
      },
      neck(c, t, x1, y1, x2, y2) {
        const N = NK(x1, y1, x2, y2, .2); ringArc(c, N, 5.4, 2.2, true, 2.6, "#7d60dc");
        for (const th of [.35, .95]) { const [x, y] = ringPt(N, 5.4, 2.2, th), sw = Math.sin(t * .002 + th * 3) * .3; P(c, `M${x} ${y}q${.6 + sw} 2.8 ${-.2 + sw} 5.4`, null, .55, "#f4f0ff"); E(c, x - .2 + sw, y + 5.9, .38, .7, "#ff9a5a", .2); }
      },
      headBack(c) {
        for (const [col, lw] of [[INK, 2.3], ["#1d1726", 1.6]]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.beginPath(); c.moveTo(1.6, -10.4); c.quadraticCurveTo(6.4, -10.4, 6.8, -5.6); c.stroke(); }
        c.save(); c.translate(7, -4.4); c.rotate(-.2); E(c, 0, 0, 1.4, 2.6, LG(c, -1, 0, 1, 0, "#a8481a", "#e0702e"), .45); c.restore();
      },
      head(c) {
        for (const [col, lw] of [[INK, 2.3], ["#2a2236", 1.6], ["rgba(255,255,255,.3)", .4]]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.beginPath(); c.moveTo(-3.6, -5.6); c.quadraticCurveTo(-3.4, -10.6, 1.6, -10.4); c.stroke(); }
        c.save(); c.translate(-3.6, -3); c.rotate(.2);
        P(c, "M-1.4 -3.4h2.6a1.4 1.4 0 0 1 1.4 1.4v4a1.4 1.4 0 0 1 -1.4 1.4h-2.6z", "#1d1726", .45);
        E(c, -1.4, 0, 2, 3.4, LG(c, -3, -3, 1, 3, "#ffc08a", "#e0702e", "#a8481a"), .5);
        E(c, -1.6, -.2, 1.1, 2, "rgba(255,255,255,.18)", 0);
        E(c, -1.2, -2.2, .45, .45, "#7cf0b8", 0); glow(c, -1.2, -2.2, 1.6, "124,240,184", .6);
        c.restore();
      },
      legs(c, t, legs, far) {
        const F = legs[1], [ex, ey, W] = sleeve(c, F, far, .85, 1.2, LG(c, 0, F[1], 0, F[3], "#8a6ae0", "#4a35a0"), null);
        P(c, `M${ex - W} ${ey - 1.6}H${ex + W}V${ey}H${ex - W}Z`, "#5a42b0", .45); c.strokeStyle = "rgba(20,10,60,.4)"; c.lineWidth = .25; for (let x = ex - W + .6; x < ex + W; x += .8) { c.beginPath(); c.moveTo(x, ey - 1.5); c.lineTo(x, ey - .1); c.stroke(); }
        for (const L of legs) {
          const fx = L[4], fy = L[5];
          P(c, `M${fx - 2.8} ${fy - 2.6}Q${fx} ${fy - 3.6} ${fx + 2} ${fy - 2.4}Q${fx + 3.8} ${fy - 1.2} ${fx + 3.6} ${fy}L${fx - 3} ${fy}Z`, LG(c, 0, fy - 3, 0, fy, far ? "#d8d2e4" : "#ffffff", far ? "#a8a0bc" : "#dcd6ea"), .45);
          P(c, `M${fx - 3.2} ${fy - .1}H${fx + 3.8}Q${fx + 4} ${fy + 1.1} ${fx + 3.4} ${fy + 1.2}H${fx - 3.2}Q${fx - 3.6} ${fy + .6} ${fx - 3.2} ${fy - .1}Z`, far ? "#b06030" : "#f0884a", .4);
          P(c, `M${fx - 1.6} ${fy - 1.2}Q${fx + .6} ${fy - .4} ${fx + 2.6} ${fy - 1.4}`, null, .5, far ? "#5a42b0" : "#7b4fd6");
          P(c, `M${fx - .6} ${fy - 3.1}l.8 .5M${fx + .6} ${fy - 2.9}l.7 .5`, null, .3, "#9a90b4");
        }
      },
    },
  ];
  const PROP_SHADOW = [4.4, 5, 5.2, 6.2, 5, 4.4, 0];
  const FITS = NEW_FITS.map((f, i) => Object.assign({}, f, { prop(c, t, by) { c.translate(2.4, 0); if (PROP_SHADOW[i]) shadow(c, PROP_SHADOW[i], 31); OLD_FITS[i].prop.call(this, c, t, by); } }));
  FITS.push(FITS[6]);   // alla Frontiera si va vestite come oggi
  function cowSvg() { return `<canvas class="sd-cowcv"></canvas>`; }
  // scenario a tutto schermo: paesaggio largo, la mucca sta sul terreno al centro
  // il paese intorno alla mucca: case, alberi e mezzi dell'epoca, appoggiati sul terreno (y ≈ 404)
  function village(era, d) {
    const P = d ? { wall: "#3a2e5e", wallS: "#2c2250", edge: "#56467c", roof: "#6a3a58", roofS: "#4c2a44", wood: "#3e2d50", leaf: "#2e4a48", leafS: "#233a3b", olive: "#3c4a4c",
      win: "#ffcf7a", winO: .9, stone: "#4a3f6c", stoneS: "#382f58", thatch: "#5a4a48", thatchS: "#45383a", brick: "#5a3448", glass: "#34406c", hide: "#4c3c62", dark: "#140d22", sh: "rgba(0,0,0,.35)" }
      : { wall: "#f6ecda", wallS: "#e4d4b6", edge: "#b39a76", roof: "#bd6240", roofS: "#97482c", wood: "#8a6040", leaf: "#93aa78", leafS: "#76905f", olive: "#a3ae8c",
        win: "#4c3d6a", winO: .5, stone: "#dccdb1", stoneS: "#c7b493", thatch: "#d7ad62", thatchS: "#b88c44", brick: "#c4805f", glass: "#b4d0de", hide: "#dcbc8e", dark: "#5a3a22", sh: "rgba(90,60,30,.2)" };
    const G = (x, s, body, y = 404) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
    const sh = (w, x = 0) => `<ellipse cx="${x}" cy="1" rx="${w}" ry="${w * .13}" fill="${P.sh}"/>`;
    const win = (x, y, w, h, arch) => arch ? `<path d="M${x} ${y + h}v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z" fill="${P.win}" opacity="${P.winO}"/>`
      : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${P.win}" opacity="${P.winO}"/>`;
    const tree = (x, s = 1, leaf = P.leaf, leafS = P.leafS) => G(x, s, sh(28) + `<path d="M-4 0q3-26 -1-46h9q-4 22 2 46z" fill="${P.wood}"/>`
      + [[-16, -56, 22, 1], [16, -60, 24, 1], [-2, -80, 25, 0], [4, -52, 18, 0]].map(([cx, cy, r, k]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${k ? leafS : leaf}"/>`).join(""));
    const cypress = (x, h) => G(x, 1, sh(12) + `<path d="M0 0c-13-30 -13-${h * .7} 0-${h}c13 ${h * .3} 13 ${h * .7} 0 ${h}z" fill="${d ? P.leafS : "#66804f"}"/><path d="M0 -${h}c6 ${h * .3} 7 ${h * .6} 2 ${h * .9}" stroke="${P.leaf}" stroke-width="2" fill="none" opacity=".7"/>`);
    const smoke = (x, y) => `<g class="sd-puff" fill="${d ? "#5a4c78" : "#e6dccd"}"><circle cx="${x}" cy="${y}" r="5"/><circle cx="${x + 5}" cy="${y - 12}" r="7" style="animation-delay:-1s"/><circle cx="${x + 12}" cy="${y - 26}" r="9" style="animation-delay:-2s"/></g>`;
    const wheel = (x, y, r, col) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="none" stroke="${col}" stroke-width="${r * .28}"/><g class="sd-wh" stroke="${col}" stroke-width="1.2"><path d="M-${r} 0h${2 * r}M0 -${r}v${2 * r}M-${r * .7} -${r * .7}l${r * 1.4} ${r * 1.4}M${r * .7} -${r * .7}l-${r * 1.4} ${r * 1.4}"/></g><circle r="${r * .22}" fill="${col}"/></g>`;
    if (era === 0) {
      const tepee = (x, s, flip) => G(x, s, sh(44) + `<g transform="scale(${flip ? -1 : 1} 1)"><path d="M-40 0L0 -88L40 0z" fill="${P.hide}"/><path d="M0 -88L40 0H14z" fill="${P.sh}"/>
        <path d="M-29.5 -24H29.5L27.3 -29H-27.3zM-12.7 -60H12.7L10.9 -64H-10.9z" fill="${P.roof}"/><path d="M-12 0q12-34 24 0z" fill="${P.dark}"/>
        <path d="M-9 -104L3 -80M9 -104L-3 -80M0 -106V-82" stroke="${P.wood}" stroke-width="2.6" stroke-linecap="round"/></g>`);
      const mam = `<g class="sd-mam" transform="translate(262 358) scale(.4)" fill="${d ? "#2f2350" : "#c9a982"}"><path d="M-34 0v-24q0-30 34-34q30-2 38 20q6 16 2 38h-9v-14h-14v14h-9v-14h-20v14z"/>
        <path d="M40 -26q14 6 12 24q-1 10 5 12" fill="none" stroke="${d ? "#2f2350" : "#c9a982"}" stroke-width="7" stroke-linecap="round"/><path d="M38 -12q16 10 26 -2" fill="none" stroke="${d ? "#8a7aa8" : "#f4ead7"}" stroke-width="3" stroke-linecap="round"/></g>`;
      return mam + tepee(640, 1) + tepee(170, .74, 1);
    }
    if (era === 1) {
      const house = (x, s) => G(x, s, sh(50) + `<rect x="-38" y="-56" width="76" height="56" fill="${P.wall}" stroke="${P.edge}"/><rect x="18" y="-56" width="20" height="56" fill="${P.wallS}"/>
        <path d="M-45 -55L-6 -76H6L45 -55z" fill="${P.roof}"/><path d="M-45 -55h90v5h-90z" fill="${P.roofS}"/>${[-34, -26, -18, -10, -2, 6, 14, 22, 30].map(x => `<path d="M${x} -56V${-56 - 19 * Math.min(1, (45 - Math.abs(x)) / 39)}" stroke="${P.roofS}" stroke-width="1" opacity=".5"/>`).join("")}
        <path d="M-10 0v-26q10-9 20 0v26z" fill="${P.wood}"/>${win(-30, -44, 10, 13)}${win(22, -44, 9, 13)}`);
      const amph = (x, r) => G(x, 1, `<g transform="rotate(${r})"><path d="M0 0c-9-4 -12-18 -7-28c2-4 2-8 0-10h14c-2 2-2 6 0 10c5 10 2 24 -7 28z" fill="${P.roof}"/><path d="M-6 -36q-7 3 -4 10M6 -36q7 3 4 10" fill="none" stroke="${P.roofS}" stroke-width="1.6"/><path d="M-5 -20h10" stroke="${P.roofS}" stroke-width="1.2"/></g>`);
      const olive = x => G(x, 1, sh(30) + `<path d="M-6 0q-4-18 4-30q-8-8 -14-10M-2 -30q8-6 14-16M0 0h10q-6-14 -2-30" stroke="${P.wood}" stroke-width="5" fill="${P.wood}" stroke-linecap="round"/>`
        + [[-22, -46, 18], [6, -58, 22], [26, -46, 16], [-8, -64, 16]].map(([cx, cy, r], i) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .62}" fill="${i % 2 ? P.olive : P.leafS}"/>`).join(""));
      return house(585, 1) + house(682, .8) + olive(255) + amph(196, -6) + amph(210, 8);
    }
    if (era === 2) {
      const cottage = (x, s) => G(x, s, sh(52) + `<rect x="-40" y="-50" width="80" height="50" fill="${P.wall}" stroke="${P.edge}"/>
        <path d="M-40 -48h80M-40 -24h80M-22 -50v50M22 -50v50M-40 -48L-22 -24M22 -24L40 -48M-22 -24L-40 0M40 0L22 -24" stroke="${P.wood}" stroke-width="3"/>
        <rect x="-11" y="-22" width="22" height="22" fill="${P.wood}"/>${win(-4, -42, 9, 11)}
        <rect x="16" y="-96" width="11" height="30" fill="${P.stone}" stroke="${P.edge}"/>${smoke(22, -104)}
        <path d="M-50 -46Q-46 -62 0 -92Q46 -62 50 -46q-50 6 -100 0z" fill="${P.thatch}"/>${[-30, -15, 0, 15, 30].map(x => `<path d="M${x} -50q${x * .1} -14 ${x * .5} -${30 - Math.abs(x) * .5}" stroke="${P.thatchS}" stroke-width="1.4" fill="none"/>`).join("")}`);
      const hay = x => G(x, 1, sh(30) + `<path d="M-30 0q-2-40 30-44q32 4 30 44z" fill="${P.thatch}"/><path d="M-20 -8q20-6 40 0M-24 -22q24-8 48 0M-14 -34q14-6 28 0" stroke="${P.thatchS}" stroke-width="1.6" fill="none"/>`);
      const tower = x => G(x, 1, sh(30) + `<rect x="-20" y="-136" width="40" height="136" fill="${P.stone}" stroke="${P.edge}"/><rect x="8" y="-136" width="12" height="136" fill="${P.stoneS}"/>
        <path d="M-24 -136v-14h8v7h8v-7h8v7h8v-7h8v7h8v-7h8v14z" fill="${P.stone}" stroke="${P.edge}"/>${[-110, -84, -58, -32].map((y, i) => `<path d="M-20 ${y}h40M${i % 2 ? -6 : 4} ${y}v26" stroke="${P.edge}" stroke-width=".8" opacity=".6"/>`).join("")}
        <rect x="-3" y="-104" width="6" height="16" rx="3" fill="${P.dark}"/><path d="M-10 0v-22q10-10 20 0v22z" fill="${P.wood}"/>
        <path d="M0 -150v-36" stroke="${P.wood}" stroke-width="2.4"/><path class="sd-flag" d="M1 -186q10 -4 20 0t20 0v15q-10 -4 -20 0t-20 0z" fill="${P.roof}"/>`);
      const cart = x => G(x, 1, `<path d="M-34 -22h50l4 -12h-58z" fill="${P.wood}"/><path d="M16 -24l30 8" stroke="${P.wood}" stroke-width="3" stroke-linecap="round"/>${wheel(-14, -10, 11, d ? "#5a4670" : "#6b4a30")}`);
      return cottage(560, 1) + hay(648, .9) + tower(760) + cart(250);
    }
    if (era === 3) {
      const palazzo = x => G(x, 1, sh(66) + `<rect x="-62" y="-86" width="124" height="86" fill="${P.wall}" stroke="${P.edge}"/><rect x="-66" y="-92" width="132" height="7" fill="${P.stoneS}"/><rect x="-62" y="-46" width="124" height="4" fill="${P.stoneS}"/>
        ${[-50, -26, -2, 22, 46].map(x => win(x - 5, -78, 10, 22, 1)).join("")}${[-50, -26, 22, 46].map(x => win(x - 5, -36, 10, 20, 1)).join("")}
        <path d="M-10 0v-26a10 10 0 0 1 20 0v26z" fill="${P.wood}"/>${[-16, -11, -6].map(y => `<path d="M-62 ${y}h124" stroke="${P.edge}" stroke-width=".7" opacity=".5"/>`).join("")}`);
      const dome = x => G(x, 1, `<rect x="-30" y="-150" width="60" height="64" fill="${P.wall}" stroke="${P.edge}"/>${[-18, -6, 6, 18].map(x => win(x - 3, -136, 6, 14, 1)).join("")}
        <path d="M-34 -150Q-34 -214 0 -222Q34 -214 34 -150z" fill="${P.roof}"/><path d="M0 -222V-150M-18 -214Q-24 -184 -22 -150M18 -214Q24 -184 22 -150" stroke="${P.wall}" stroke-width="2.4" fill="none"/>
        <rect x="-6" y="-238" width="12" height="16" fill="${P.wall}" stroke="${P.edge}"/><path d="M-7 -238L0 -250L7 -238z" fill="${P.roofS}"/>`);
      return dome(232) + palazzo(232) + cypress(540, 92) + cypress(560, 70) + cypress(700, 104) + cypress(726, 80);
    }
    if (era === 4) {
      const brick = (x, h, w, peak) => `<g transform="translate(${x} 404)">${sh(w * .6)}<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${P.brick}" stroke="${P.edge}"/>
        ${peak ? `<path d="M${-w / 2 - 3} ${-h}L0 ${-h - 22}L${w / 2 + 3} ${-h}z" fill="${P.roofS}"/>` : `<rect x="${-w / 2 - 3}" y="${-h - 5}" width="${w + 6}" height="6" fill="${P.roofS}"/>`}
        <rect x="${w / 2 - 12}" y="${-h - (peak ? 26 : 18)}" width="8" height="16" fill="${P.brick}" stroke="${P.edge}"/>
        ${Array.from({ length: Math.floor((h - 26) / 24) }, (_, k) => win(-w / 2 + 8, -h + 10 + k * 24, 8, 12) + win(w / 2 - 16, -h + 10 + k * 24, 8, 12)).join("")}<rect x="-6" y="-20" width="12" height="20" fill="${P.wood}"/></g>`;
      const lamp = x => `<g transform="translate(${x} 404)">${d ? `<circle cx="0" cy="-74" r="30" fill="url(#sdglow)"/>` : ""}<path d="M0 0v-66M-6 0h12" stroke="${d ? "#8a7aa8" : "#3a3550"}" stroke-width="3"/>
        <path d="M-7 -66h14l-3 -14h-8z" fill="${d ? "#ffd36b" : "#f4e1a0"}" stroke="${d ? "#8a7aa8" : "#3a3550"}"/><path d="M-9 -80h18l-9 -6z" fill="${d ? "#8a7aa8" : "#3a3550"}"/></g>`;
      const loco = d ? "#2a2340" : "#3a3550", car = P.roof;
      const train = `<g class="sd-train" transform="translate(520 414)">
        <path d="M-12 -2L0 -22V-2z" fill="${loco}"/><rect x="0" y="-38" width="62" height="28" rx="11" fill="${loco}"/><rect x="8" y="-56" width="11" height="20" fill="${loco}"/><path d="M5 -60h17l-3 6h-11z" fill="${loco}"/>
        <rect x="52" y="-56" width="34" height="46" rx="3" fill="${loco}"/><rect x="48" y="-60" width="42" height="6" rx="2" fill="${P.roofS}"/>${win(60, -50, 16, 14)}
        <rect x="0" y="-12" width="88" height="6" fill="${P.roofS}"/>${smoke(14, -68)}
        ${[12, 34, 70].map(x => wheel(x, -5, 9, d ? "#8a7aa8" : "#2a2438")).join("")}
        ${[100, 186].map(x => `<rect x="${x}" y="-46" width="78" height="36" rx="4" fill="${car}"/><rect x="${x - 2}" y="-50" width="82" height="6" rx="3" fill="${P.roofS}"/>${[8, 26, 44, 62].map(k => win(x + k, -40, 10, 12)).join("")}${wheel(x + 14, -5, 7, d ? "#8a7aa8" : "#2a2438")}${wheel(x + 64, -5, 7, d ? "#8a7aa8" : "#2a2438")}`).join("")}
        <path d="M88 -18h12M178 -18h8" stroke="${loco}" stroke-width="3"/></g>`;
      return brick(196, 118, 46, 1) + brick(246, 96, 50, 0) + brick(294, 130, 44, 1) + lamp(560) + lamp(700) + train;
    }
    if (era === 5) {
      const radio = x => G(x, 1, `<path d="M-16 0L0 -164L16 0" fill="none" stroke="${d ? "#8a7aa8" : "#6a5a80"}" stroke-width="2.4"/><path d="${Array.from({ length: 8 }, (_, k) => { const y = -k * 20, w = 16 * (1 - k * 20 / 164), w2 = 16 * (1 - (k + 1) * 20 / 164); return `M${-w} ${y}L${w2} ${y - 20}M${w} ${y}L${-w2} ${y - 20}`; }).join("")}" stroke="${d ? "#8a7aa8" : "#6a5a80"}" stroke-width="1"/>
        <circle class="sd-blink" cx="0" cy="-168" r="4" fill="#ff5a4a"/>${d ? `<circle class="sd-blink" cx="0" cy="-168" r="14" fill="#ff5a4a" opacity=".25"/>` : ""}
        ${[-52, -80].map((y, i) => `<path d="M${-12 + i * 4} ${y}h${24 - i * 8}" stroke="${d ? "#8a7aa8" : "#6a5a80"}" stroke-width="2"/>`).join("")}`);
      const car = `<g class="sd-car" transform="translate(240 442)"><path d="M-44 -6q0-14 14-16l14-14q6-5 16-5h20q10 0 16 6l12 13q16 2 16 16v2h-108z" fill="${d ? "#5e9aa6" : "#5f9fa8"}"/>
        <path d="M-12 -32h14v12h-24zM6 -32h14q6 0 10 5l6 7h-30z" fill="${d ? "#ffe2a8" : "#e9f4f6"}" opacity=".9"/><path d="M-46 -2h112" stroke="${d ? "#c9c2dd" : "#fffcf6"}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="62" cy="-12" r="3" fill="${d ? "#ffe07a" : "#fff6dc"}"/>${wheel(-24, -2, 8, d ? "#1b1428" : "#2a2438")}${wheel(42, -2, 8, d ? "#1b1428" : "#2a2438")}</g>`;
      return radio(570) + tree(760, .9) + `<path d="M0 446H800" stroke="${d ? "#2a2040" : "#c4a682"}" stroke-width="10"/>` + car;
    }
    if (era === 6) {
      const tower = x => G(x, 1, sh(40) + `<rect x="-36" y="-170" width="72" height="170" fill="${P.glass}" stroke="${P.edge}"/>
        ${Array.from({ length: 10 }, (_, k) => `<path d="M-36 ${-17 * (k + 1)}h72" stroke="${d ? "#6a86c0" : "#fffcf6"}" stroke-width="1.2" opacity=".7"/>`).join("")}<path d="M-12 -170v170M12 -170v170" stroke="${d ? "#6a86c0" : "#fffcf6"}" stroke-width="1.2" opacity=".7"/>
        <path d="M-36 -120L20 -170H36L-36 -96z" fill="#fff" opacity="${d ? .1 : .4}"/>${d ? [[-30, -150], [-6, -116], [18, -82], [-30, -48], [18, -31]].map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="11" fill="${P.win}" opacity=".7"/>`).join("") : ""}
        <rect x="-40" y="-176" width="80" height="6" fill="${d ? "#c9c2dd" : "#e8e4f0"}"/>`);
      const bus = `<g class="sd-bus" transform="translate(560 442)"><rect x="-60" y="-44" width="124" height="40" rx="10" fill="${d ? "#e8e4f0" : "#fffcf6"}" stroke="${P.edge}"/>
        <rect x="-52" y="-38" width="104" height="16" rx="3" fill="${d ? "#3e5a92" : "#9ec2d4"}"/><path d="M-60 -16h124" stroke="#5aa86c" stroke-width="5"/><rect x="54" y="-38" width="8" height="18" rx="3" fill="${d ? "#3e5a92" : "#9ec2d4"}"/>
        <path d="M-30 -50h40l4 6h-48z" fill="#5aa86c"/>${wheel(-34, -4, 8, d ? "#1b1428" : "#2a2438")}${wheel(38, -4, 8, d ? "#1b1428" : "#2a2438")}</g>`;
      return tower(240) + tree(565, .85) + `<path d="M0 446H800" stroke="${d ? "#2a2040" : "#c4a682"}" stroke-width="10"/>` + bus;
    }
    return "";
  }
  // sfondi in pixel 3D (milk-sid3d.js), tenuti da parte: al massimo gli ultimi quattro
  const SCN = new Map(), sceneSvg = era => { const S3 = window.MX_SID3, k = era + (dark() ? "d" : "l"); if (!S3) return sceneFlat(era); let s = SCN.get(k); if (!s) { try { s = S3.scene(era, dark()); } catch (e) { console.warn("sfondo", e); return sceneFlat(era); } SCN.set(k, s); if (SCN.size > 4) SCN.delete(SCN.keys().next().value); } return s; };
  function sceneFlat(era) { era = Math.min(6, era); return sceneBase(era).replace(/<\/svg>$/, village(era, dark()) + "</svg>"); }
  function sceneBase(era) {
    const d = dark();
    const stars = Array.from({ length: 70 }, (_, i) => { const x = (i * 137) % 800, y = (i * 61) % 230, r = .6 + (i % 3) * .45;
      return `<circle class="${i % 5 ? "" : "tw"}" style="animation-delay:${-(i % 7) * .6}s" cx="${x}" cy="${y}" r="${r}" fill="${d ? "#efe6ff" : "#7a4fd0"}" opacity="${d ? .35 + (i % 4) * .15 : .1 + (i % 3) * .05}"/>`; }).join("");
    const sky = d ? `<linearGradient id="sdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0a1c"/><stop offset=".6" stop-color="#22173f"/><stop offset="1" stop-color="#3a2350"/></linearGradient>`
      : `<linearGradient id="sdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6efe2"/><stop offset=".65" stop-color="#f7e6d2"/><stop offset="1" stop-color="#f3d3b8"/></linearGradient>`;
    const glow = `<radialGradient id="sdglow"><stop offset="0" stop-color="#ffb36b" stop-opacity=".55"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></radialGradient>`;
    const head = `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" class="sd-scene"><defs>${sky}${glow}</defs><rect width="800" height="450" fill="url(#sdsky)"/>${stars}`;
    const C = d ? { far: "#2c1f4a", mid: "#22183b", near: "#170f29", line: "#c4a8ff", rock: "#3a2c5a" } : { far: "#ead8c0", mid: "#e2c8a6", near: "#d6b68e", line: "#8a5a33", rock: "#c9ab86" };
    if (era === 0) return head + `
      <circle cx="640" cy="90" r="26" fill="${d ? "#f3ecff" : "#fff6dc"}" opacity="${d ? .9 : .8}"/><circle cx="632" cy="84" r="5" fill="${d ? "#ddd0f4" : "#f0e2bd"}"/>
      <path d="M0 330L90 250L170 300L260 220L360 290L450 240L560 300L650 230L800 300V450H0z" fill="${C.far}"/>
      <path d="M0 360Q120 320 240 345T480 335T800 350V450H0z" fill="${C.mid}"/>
      <path d="M-10 450V250Q20 170 110 175Q170 180 190 260L200 450z" fill="${C.rock}"/><path d="M60 450V320Q70 280 110 285Q140 290 140 330V450z" fill="${C.near}"/>
      <g opacity="${d ? .5 : .55}" fill="${d ? "#ff9a5c" : "#b5462e"}"><path d="M40 250l3-10l3 10l4-8l1 9l5-6l-3 12q-7 6-13 0z"/><ellipse cx="160" cy="230" rx="6" ry="4"/></g>
      <g stroke="${C.line}" stroke-opacity="${d ? .55 : .6}" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M28 210q12-10 26-3q10 6 22 0M36 206l-4 10M62 206l3 10"/></g>
      <path d="M0 400Q200 380 400 392T800 385V450H0z" fill="${C.near}"/>
      <circle cx="560" cy="380" r="70" fill="url(#sdglow)"/>
      <g transform="translate(560 392)"><path d="M-18 6l36-8M-18-2l36 8" stroke="#6b4426" stroke-width="5" stroke-linecap="round"/>
        <path class="sd-flame" d="M0 0c-14-8-6-26 0-36c2 10 14 14 8 28c-2 6-4 8-8 8z" fill="#ff9a3c"/><path class="sd-flame b" d="M1 -2c-6-5-2-13 0-19c2 6 7 9 4 15z" fill="#ffe07a"/></g>
      ${[[700, 395], [470, 400], [300, 402]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="6" fill="${C.rock}"/>`).join("")}
      <g transform="translate(740 330)"><path d="M0 70V10" stroke="${d ? "#2a1d40" : "#9a7650"}" stroke-width="7"/><circle cx="0" cy="0" r="28" fill="${d ? "#24193d" : "#b9a37a"}"/><circle cx="-18" cy="14" r="18" fill="${d ? "#24193d" : "#b9a37a"}"/></g></svg>`;
    // dal Medioevo in poi: un paesaggio per era, con colline, edifici e cielo propri
    const hills = `<path d="M0 340Q140 290 280 320T560 300T800 320V450H0z" fill="${C.far}"/><path d="M0 380Q200 350 420 368T800 360V450H0z" fill="${C.mid}"/>`;
    const ground = `<path d="M0 405Q240 392 480 400T800 398V450H0z" fill="${C.near}"/>`;
    const wall = d ? "#2e2450" : "#efe5cf", edge = d ? "#4a3a6a" : "#cdbf9f", win = d ? "#ffcf7a" : "#7a4fd0";
    if (era === 2) return head + `<circle cx="640" cy="80" r="24" fill="${d ? "#f3ecff" : "#fff6dc"}" opacity=".85"/>` + hills + `
      <g transform="translate(70 0)"><rect x="0" y="250" width="120" height="130" fill="${wall}" stroke="${edge}"/><path d="M-6 250h132l-66-50z" fill="${d ? "#3a2d64" : "#c9a87a"}" stroke="${edge}"/>
        <circle cx="60" cy="290" r="16" fill="none" stroke="${edge}" stroke-width="3"/><circle cx="60" cy="290" r="6" fill="${win}" opacity=".7"/><path d="M50 380v-36q10-12 20 0v36z" fill="${d ? "#1b1428" : "#a8885c"}"/>
        <rect x="130" y="170" width="40" height="210" fill="${wall}" stroke="${edge}"/><path d="M126 170h48l-24-40z" fill="${d ? "#3a2d64" : "#c9a87a"}" stroke="${edge}"/><path d="M142 210v-14q8-8 16 0v14z" fill="${d ? "#1b1428" : "#6a5236"}"/><path d="M150 132v-14M144 124h12" stroke="${edge}" stroke-width="2"/></g>
      <g transform="translate(640 300)"><path d="M-12 80l6-70h12l6 70z" fill="${wall}" stroke="${edge}"/><g class="sd-mill" style="transform-origin:0 10px"><path d="M0 10l-40-28M0 10l40-28M0 10l-28 40M0 10l28 40" stroke="${d ? "#c4a8ff" : "#8a5a33"}" stroke-width="3"/></g></g>` + ground + `</svg>`;
    if (era === 3) return head + `<g fill="${d ? "#fff" : "#7a4fd0"}"><circle cx="560" cy="70" r="7" fill="${d ? "#f7d9b0" : "#d9a066"}"/>${[530, 548, 576, 590].map((x, i) => `<circle cx="${x}" cy="${70 + (i % 2 ? 1 : -1)}" r="1.8"/>`).join("")}</g>` + hills + `
      <g transform="translate(150 380) rotate(4)"><rect x="-26" y="-220" width="52" height="220" fill="${wall}" stroke="${edge}"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M-26 ${-30 - i * 32}h52" stroke="${edge}"/>${[-16, -4, 8].map(x => `<path d="M${x} ${-10 - i * 32}v-14q4-5 8 0v14" fill="none" stroke="${edge}"/>`).join("")}`).join("")}
        <rect x="-18" y="-244" width="36" height="24" fill="${wall}" stroke="${edge}"/></g>
      <g transform="translate(600 380)"><rect x="-50" y="-70" width="100" height="70" fill="${wall}" stroke="${edge}"/><path d="M-56 -70a56 56 0 0 1 112 0z" fill="${d ? "#3a2d64" : "#d8cbe8"}" stroke="${edge}"/><path d="M-6 -122l12 0l-2 52h-8z" fill="${d ? "#1b1428" : "#7a6a9a"}"/>
        <g transform="rotate(-30 0 -100)"><rect x="-4" y="-150" width="10" height="50" rx="2" fill="${d ? "#c4a8ff" : "#8a5a33"}"/></g></g>` + ground + `</svg>`;
    if (era === 4) return head + hills + `
      ${[[520, 210, 26], [580, 170, 22], [660, 230, 30]].map(([x, h, w]) => `<rect x="${x}" y="${380 - h}" width="${w}" height="${h}" fill="${d ? "#2a2040" : "#b7a48c"}" stroke="${edge}"/><g class="sd-smoke" fill="${d ? "#4a3d66" : "#d8ccbc"}" opacity=".8"><circle cx="${x + w / 2}" cy="${360 - h}" r="12"/><circle cx="${x + w / 2 + 14}" cy="${340 - h}" r="16"/><circle cx="${x + w / 2 + 34}" cy="${318 - h}" r="20"/></g>`).join("")}
      <rect x="470" y="300" width="260" height="80" fill="${wall}" stroke="${edge}"/>${[490, 530, 570, 610, 650, 690].map(x => `<rect x="${x}" y="320" width="22" height="30" fill="${win}" opacity="${d ? .75 : .35}"/>`).join("")}
      <g transform="translate(150 380)"><path d="M0 0v-120" stroke="${d ? "#c4a8ff" : "#3a3550"}" stroke-width="4"/><path d="M-12 -120h24l-4 -22h-16z" fill="${d ? "#3a2d64" : "#3a3550"}"/><circle cx="0" cy="-130" r="${d ? 26 : 0}" fill="url(#sdglow)"/><circle cx="0" cy="-130" r="6" fill="#ffd36b"/></g>
      <path d="M0 418H800M0 428H800" stroke="${edge}" stroke-width="3"/>${Array.from({ length: 27 }, (_, i) => `<rect x="${i * 30}" y="414" width="6" height="18" fill="${edge}"/>`).join("")}` + `</svg>`;
    if (era === 5) return head + `<path d="M0 390Q400 370 800 390V450H0z" fill="${C.mid}"/>
      ${[[20, 120], [70, 170], [130, 140], [190, 200], [250, 110], [300, 160], [370, 130]].map(([x, h]) => `<rect x="${x}" y="${390 - h}" width="48" height="${h}" fill="${d ? "#241a3e" : "#d9ccb8"}" stroke="${edge}"/>${Array.from({ length: Math.floor(h / 26) }, (_, k) => `<rect x="${x + 10}" y="${400 - h + k * 26}" width="8" height="10" fill="${win}" opacity="${d ? .6 : .25}"/><rect x="${x + 28}" y="${400 - h + k * 26}" width="8" height="10" fill="${win}" opacity="${d ? .4 : .2}"/>`).join("")}`).join("")}
      <ellipse cx="600" cy="420" rx="170" ry="22" fill="none" stroke="${d ? "#c4a8ff" : "#7a4fd0"}" stroke-width="3" stroke-dasharray="10 6" opacity=".7"/>
      <g class="sd-rocket" transform="translate(660 300)"><path d="M0 -70q12 16 12 46v34h-24v-34q0-30 12-46z" fill="${d ? "#efeaf8" : "#fffcf6"}" stroke="${edge}"/><circle cx="0" cy="-30" r="5" fill="#7a4fd0"/><path d="M-12 0l-10 14h10zM12 0l10 14h-10z" fill="#db6a2c"/>
        <path class="sd-flame" d="M-8 12q8 30 16 0z" fill="#ff9a3c"/></g>` + ground + `</svg>`;
    if (era === 6) return head + `
      ${[[150, 70, 0], [430, 50, 1], [700, 110, 2]].map(([x, y, i]) => `<g class="sd-sat" style="animation-delay:${-i * 3}s" transform="translate(${x} ${y})"><rect x="-6" y="-4" width="12" height="8" fill="${d ? "#c9c2dd" : "#8a7aa8"}"/><rect x="-26" y="-3" width="18" height="6" fill="#4a6ad0"/><rect x="8" y="-3" width="18" height="6" fill="#4a6ad0"/></g>`).join("")}` + hills + `
      ${[520, 600, 680, 760].map((x, i) => `<g transform="translate(${x} ${330 + i * 4})"><path d="M-2 60l1-60h2l1 60z" fill="${d ? "#c9c2dd" : "#fffcf6"}" stroke="${edge}"/><g class="sd-mill" style="animation-duration:${3 + i}s"><path d="M0 0l-4-34l4-4l4 4zM0 0l30 16l-2 6l-6-2zM0 0l-26 20l-4-4l2-6z" fill="${d ? "#c9c2dd" : "#fffcf6"}" stroke="${edge}" stroke-width=".8"/></g></g>`).join("")}
      <g transform="translate(150 390)"><path d="M-6 0l-10-40h32l-10 40z" fill="${wall}" stroke="${edge}"/><path d="M-70 -90q70 60 140 0q-70 -20 -140 0z" fill="${d ? "#3a2d64" : "#f1ece0"}" stroke="${edge}" stroke-width="2" transform="rotate(-20 0 -60)"/><path d="M0 -50l20 -40" stroke="${edge}" stroke-width="2"/></g>
      ${[300, 360, 420].map(x => `<path d="M${x} 400l20 -26h40l-20 26z" fill="#3b4a7a" stroke="${edge}"/>`).join("")}` + ground + `</svg>`;
    const col = (x, h) => `<g transform="translate(${x} 0)"><rect x="-9" y="${380 - h}" width="18" height="${h}" fill="${d ? "#2e2450" : "#f1e9d8"}" stroke="${d ? "#4a3a6a" : "#cdbf9f"}"/>
      ${[-4, 0, 4].map(k => `<path d="M${k} ${384 - h}V376" stroke="${d ? "#3d3060" : "#ddd1b6"}"/>`).join("")}<rect x="-13" y="${372 - h}" width="26" height="8" rx="2" fill="${d ? "#3a2d64" : "#e8dcc0"}"/></g>`;
    const cons = `<g stroke="${C.line}" stroke-opacity="${d ? .45 : .3}" fill="${d ? "#fff" : "#7a4fd0"}"><path d="M470 70L510 52L552 74L596 60M510 52L524 104" fill="none"/>${[[470, 70], [510, 52], [552, 74], [596, 60], [524, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join("")}</g>`;
    return head + cons + `
      <circle cx="650" cy="300" r="40" fill="${d ? "#e8dcff" : "#ffd9a8"}" opacity="${d ? .25 : .7}"/>
      <path d="M0 330H800V450H0z" fill="${d ? "#1a2a4a" : "#bcd6dc"}"/><g stroke="${d ? "#c4a8ff" : "#fff"}" stroke-opacity="${d ? .25 : .7}">${[340, 352, 366].map((y, i) => `<path d="M${520 + i * 30} ${y}h${120 - i * 20}M${80 + i * 60} ${y + 4}h60"/>`).join("")}</g>
      <path d="M0 375Q200 360 420 372T800 368V450H0z" fill="${C.mid}"/>
      <g><path d="M20 238L140 205L260 238z" fill="${d ? "#33285a" : "#efe5cf"}" stroke="${d ? "#4a3a6a" : "#cdbf9f"}"/><rect x="24" y="236" width="232" height="8" fill="${d ? "#3a2d64" : "#e8dcc0"}"/>
        ${[40, 85, 130, 175, 220].map(x => col(x + 5, 132)).join("")}<rect x="14" y="380" width="252" height="10" fill="${d ? "#3a2d64" : "#e8dcc0"}"/></g>
      <path d="M0 405Q240 392 480 400T800 398V450H0z" fill="${C.near}"/>
      <g transform="translate(720 330)"><path d="M0 80Q-4 40 6 10" stroke="${d ? "#3a2a50" : "#8a6a48"}" stroke-width="7" fill="none"/>
        ${[[-20, 0, 26], [16, -10, 24], [4, -26, 20], [-30, -18, 16]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="${d ? "#2a3a3a" : "#9db08a"}" opacity=".95"/>`).join("")}</g></svg>`;
  }

  const css = document.createElement("style");
  css.textContent = `
.sid{--bg:#f4eee3;--paper:#fffcf6;--paper2:#f7f1e6;--ink:#1d1726;--mut:#7a7385;--line:rgba(29,23,38,.1);--acc:#db6a2c;--vio:#7a4fd0;--ok:#2f8a4f;--ko:#c0384a;
  --grad:linear-gradient(135deg,#7b4fd6,#f0884a);--sh:0 1px 2px rgba(60,40,20,.06),0 14px 34px -16px rgba(60,40,20,.35);--glassbg:rgba(255,252,246,.78);
  position:fixed;inset:0;z-index:8000;color:var(--ink);font-family:"Geist",system-ui,sans-serif;overflow:hidden;background:var(--bg)}
:root[data-theme="dark"] .sid{--bg:#100c1b;--paper:#1a1529;--paper2:#221b35;--ink:#efeaf8;--mut:#9a90b2;--line:rgba(239,234,248,.1);--acc:#f2914f;--vio:#a184ec;--ok:#7fd49a;--ko:#ff7b8a;
  --sh:0 1px 2px rgba(0,0,0,.3),0 14px 34px -14px rgba(0,0,0,.7);--glassbg:rgba(26,21,41,.78)}
html.mxsid .gamebtn{display:none!important}
.sid button{font-family:inherit}
.sid .glass{background:var(--glassbg);border:1px solid var(--line);box-shadow:var(--sh);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2)}
/* il mondo: tutto lo schermo, il pannello ci galleggia sopra */
.sid .sd-world{position:absolute;inset:0;right:var(--pw);overflow:hidden}
.sid{--pw:420px}
.sid .sd-scene{position:absolute;inset:0;width:100%;height:100%}
.sid .sd-scene .tw{animation:sdTw 3s ease-in-out infinite}@keyframes sdTw{50%{opacity:.1}}
.sid .sd-mill{transform-box:fill-box;transform-origin:center;animation:sdSpin 8s linear infinite}@keyframes sdSpin{to{transform:rotate(360deg)}}
.sid .sd-smoke{animation:sdSmoke 6s ease-in-out infinite alternate}@keyframes sdSmoke{to{transform:translate(10px,-8px);opacity:.4}}
.sid .sd-rocket{animation:sdRk 4s ease-in-out infinite}@keyframes sdRk{50%{translate:0 -8px}}
.sid .sd-sat{animation:sdSat 9s ease-in-out infinite}@keyframes sdSat{50%{translate:30px 6px}}
:root.noanim .sid .sd-scene *{animation:none!important}
.sid .sd-puff circle{transform-box:fill-box;transform-origin:center;animation:sdPuff 3s ease-out infinite}@keyframes sdPuff{0%{opacity:0;transform:translate(0,4px) scale(.6)}30%{opacity:.9}100%{opacity:0;transform:translate(8px,-16px) scale(1.5)}}
.sid .sd-wh{transform-box:fill-box;transform-origin:center;animation:sdSpin 1.1s linear infinite}.sid .sd-train .sd-wh{animation-direction:reverse}
.sid .sd-train{animation:sdTrain 28s linear infinite}@keyframes sdTrain{from{translate:440px 0}to{translate:-880px 0}}
.sid .sd-car{animation:sdCar 16s linear infinite}@keyframes sdCar{from{translate:-360px 0}to{translate:720px 0}}
.sid .sd-bus{animation:sdBus 20s linear infinite}@keyframes sdBus{from{translate:-680px 0}to{translate:360px 0}}
.sid .sd-flag{transform-box:fill-box;transform-origin:0 50%;animation:sdFlag 1.4s ease-in-out infinite alternate}@keyframes sdFlag{to{transform:skewY(7deg) scaleX(.9)}}
.sid .sd-blink{animation:sdBlink 1.6s steps(2,jump-none) infinite}@keyframes sdBlink{50%{opacity:.1}}
.sid .sd-mam{animation:sdMam 26s ease-in-out infinite alternate}@keyframes sdMam{to{translate:-50px 0}}
@media (prefers-reduced-motion:reduce){.sid .sd-scene *{animation:none!important}}
.sid .sd-flame{transform-box:fill-box;transform-origin:50% 100%;animation:sdFl .5s ease-in-out infinite alternate}.sid .sd-flame.b{animation-duration:.35s}
@keyframes sdFl{to{transform:scale(.86,1.1) skewX(4deg)}}
.sid .sd-top{position:absolute;left:14px;right:14px;top:calc(12px + env(safe-area-inset-top));display:flex;align-items:flex-start;gap:8px;z-index:3;pointer-events:none}
.sid .sd-top>*{pointer-events:auto}
.sid .sd-title{font:400 24px "Latin Modern","CMU Serif",Georgia,serif;white-space:nowrap;padding:6px 16px;border-radius:999px;margin-left:2px}
.sid .sd-title i{background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:2px}
.sid .sd-title i u{text-decoration:none;letter-spacing:-.02em}
/* contatore al centro della scena */
.sid .sd-count{position:absolute;left:50%;top:calc(70px + env(safe-area-inset-top));translate:-50% 0;text-align:center;z-index:2;padding:12px 26px 12px;border-radius:24px;min-width:220px}
.sid .sd-count b{display:block;font:400 46px "Latin Modern",Georgia,serif;font-variant-numeric:tabular-nums;line-height:1.05}
.sid .sd-count b small{font-size:.42em;color:var(--mut);margin-left:6px;font-style:italic}
.sid .sd-count span{display:block;font:500 11.5px "Geist Mono",ui-monospace,monospace;color:var(--mut);margin-top:4px}
.sid .sd-count span em{font-style:normal;color:var(--acc)}
.sid .sd-boost{display:inline-flex!important;margin:8px auto 0;padding:4px 12px;border-radius:999px;background:var(--grad);color:#fff!important;animation:sdGlow 1.4s ease-in-out infinite}
.sid .sd-boost[hidden]{display:none!important}
@keyframes sdGlow{50%{box-shadow:0 0 0 6px rgba(240,136,74,.2)}}
.sid .sd-pod{position:absolute;left:50%;bottom:7%;translate:-50% 0;width:min(52%,500px);z-index:1}
.sid .sd-pod::before{content:"";position:absolute;left:4%;right:4%;bottom:-6%;height:26%;border-radius:50%;background:radial-gradient(ellipse at 50% 50%,rgba(20,10,30,.28),transparent 70%)}
.sid .sd-pod::after{content:"";position:absolute;inset:-12% -6% -4%;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--acc) 22%,transparent),transparent 62%);opacity:0;transition:opacity .25s;pointer-events:none}
.sid .sd-pod.boost::after{opacity:1}
.sid .sd-cow{position:relative;width:100%;cursor:pointer;border:0;background:none;padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation;animation:sdBob 3.2s ease-in-out infinite}
@keyframes sdBob{50%{transform:translateY(-6px)}}
.sid .sd-cow:focus-visible{outline:2px solid var(--acc);outline-offset:6px;border-radius:20px}
.sid .sd-cow{aspect-ratio:96/66}
.sid .sd-cowcv{position:absolute;inset:-140px;width:calc(100% + 280px);height:calc(100% + 280px);display:block;pointer-events:none}   /* margine attorno alla mucca: il bagliore della fiaccola e del fuoco non viene tagliato */
.sid .sd-cowcv{filter:drop-shadow(0 10px 12px rgba(30,15,50,.25))}
.sid .sd-cow.hit{animation:sdSquash .22s cubic-bezier(.3,1.6,.5,1)}
@keyframes sdSquash{40%{scale:1.06 .93}}
.sid .sd-pop{position:absolute;z-index:4;pointer-events:none;font:400 24px "Latin Modern",Georgia,serif;color:var(--acc);animation:sdPop .9s cubic-bezier(.2,.7,.3,1) forwards;white-space:nowrap;
  text-shadow:0 1px 0 var(--paper),0 0 10px var(--paper)}
@keyframes sdPop{to{transform:translateY(-80px);opacity:0}}
.sid .sd-spark{position:absolute;z-index:4;pointer-events:none;font-size:15px;animation:sdSp .7s ease-out forwards}
@keyframes sdSp{to{transform:translate(var(--dx),var(--dy)) rotate(120deg) scale(.4);opacity:0}}
/* linea del tempo in basso */
.sid .sd-time{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));translate:-50% 0;max-width:calc(100% - 28px);box-sizing:border-box;display:flex;align-items:center;padding:9px 16px;border-radius:999px;z-index:2;overflow-x:auto;scrollbar-width:none}
.sid .sd-time::-webkit-scrollbar{display:none}
.sid .sd-time .e{flex:none;display:flex;align-items:center;gap:7px;font:500 11px "Geist Mono",ui-monospace,monospace;color:var(--mut);white-space:nowrap}
.sid .sd-time .e i{width:11px;height:11px;border-radius:50%;border:2px solid var(--line);box-sizing:border-box;background:var(--paper)}
.sid .sd-time .e.done i{background:var(--vio);border-color:var(--vio)}
.sid .sd-time .e.now{color:var(--ink)}.sid .sd-time .e.now i{width:15px;height:15px;border:0;background:var(--grad);box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 22%,transparent)}
.sid .sd-time .e.lock{opacity:.55}
.sid .sd-time .ln{flex:none;width:28px;height:2px;margin:0 8px;border-radius:2px;background:var(--line);position:relative;overflow:hidden}
.sid .sd-time .ln b{position:absolute;inset:0 auto 0 0;background:var(--grad);transition:width .6s}
/* pannello */
.sid .sd-panel{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;bottom:calc(12px + env(safe-area-inset-bottom));width:calc(var(--pw) - 24px);border-radius:26px;display:flex;flex-direction:column;z-index:3;overflow:hidden}
.sid .sd-tabs{display:flex;gap:4px;margin:10px;padding:4px;border-radius:999px;background:color-mix(in srgb,var(--mut) 10%,transparent)}
.sid .sd-tabs button{flex:1;border:0;background:none;color:var(--mut);font:500 13px "Geist",system-ui,sans-serif;padding:8px 6px;border-radius:999px;cursor:pointer;position:relative}
.sid .sd-tabs button.on{background:var(--grad);color:#fff;box-shadow:0 6px 14px -8px rgba(224,112,58,.8)}
.sid .sd-tabs button .dot{position:absolute;top:5px;right:12px;width:7px;height:7px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 2px var(--paper)}
.sid .sd-tabs button.on .dot{display:none}
.sid .pane{display:none;flex:1;min-height:0;overflow:auto;padding:2px 14px 16px;scrollbar-width:thin}
.sid .pane.on{display:block}
.sid .sd-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 2px 12px}
.sid .sd-h span{font:500 11px "Geist Mono",ui-monospace,monospace;color:var(--mut)}
.sid .sd-bm{display:flex;gap:2px;padding:3px;border-radius:999px;background:color-mix(in srgb,var(--mut) 10%,transparent)}
.sid .sd-bm button{border:0;background:none;color:var(--mut);font:500 11px "Geist Mono",ui-monospace,monospace;padding:4px 10px;border-radius:999px;cursor:pointer}
.sid .sd-bm button.on{background:var(--paper);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.15)}
/* studiosi */
.sid .sd-row{position:relative;display:grid;grid-template-columns:auto 1fr auto;gap:2px 12px;align-items:center;width:100%;text-align:left;padding:12px 14px 14px;margin-bottom:9px;border-radius:18px;
  border:1px solid var(--line);background:var(--paper);color:var(--ink);cursor:pointer;overflow:hidden;transition:transform .15s,border-color .15s,opacity .2s}
.sid .sd-row:hover:not(:disabled){border-color:color-mix(in srgb,var(--acc) 55%,transparent);transform:translateY(-1px)}
.sid .sd-row:active:not(:disabled){transform:scale(.985)}
.sid .sd-row:disabled{cursor:default}
.sid .sd-row .ic{grid-row:1/4;width:46px;height:46px;border-radius:15px;display:grid;place-items:center;font:italic 22px "Latin Modern",Georgia,serif;color:#fff;background:var(--grad)}
.sid .sd-row:disabled .ic{background:color-mix(in srgb,var(--vio) 16%,transparent);color:var(--vio)}
.sid .sd-row b{font-weight:500;font-size:15px}
.sid .sd-row small{grid-column:2;color:var(--mut);font-size:12px;line-height:1.35}
.sid .sd-row .n{grid-row:1/4;grid-column:3;text-align:right;font:400 30px "Latin Modern",Georgia,serif;font-variant-numeric:tabular-nums;line-height:1}
.sid .sd-row .c{grid-column:2;justify-self:start;margin-top:6px;padding:3px 10px;border-radius:999px;font:500 11.5px "Geist Mono",ui-monospace,monospace;background:var(--grad);color:#fff}
.sid .sd-row .c.no{background:color-mix(in srgb,var(--mut) 14%,transparent);color:var(--mut)}
.sid .sd-row .pr{position:absolute;left:0;bottom:0;height:3px;background:var(--grad);opacity:.75;transition:width .3s}
.sid .sd-row.next{opacity:.5;border-style:dashed;background:transparent;cursor:default}
/* albero delle scoperte */
.sid .sd-era-h{display:flex;align-items:baseline;gap:8px;margin:14px 2px 4px;font:400 20px "Latin Modern",Georgia,serif}
.sid .sd-era-h span{font:500 11px "Geist Mono",ui-monospace,monospace;color:var(--mut)}
.sid .sd-tree{position:relative;margin:0 auto 8px}
.sid .sd-tree svg.ln{position:absolute;inset:0;overflow:visible;pointer-events:none}
.sid .sd-tree svg.ln path{fill:none;stroke:var(--line);stroke-width:2}
.sid .sd-tree svg.ln path.on{stroke:url(#sdTreeG);stroke-width:2.5}
.sid .sd-node{position:absolute;width:104px;translate:-50% 0;display:flex;flex-direction:column;align-items:center;gap:5px;border:0;background:none;padding:0;cursor:pointer;color:var(--ink);text-align:center}
.sid .sd-node .o{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font:italic 22px "Latin Modern",Georgia,serif;background:var(--paper);border:2px solid var(--line);color:var(--vio);transition:transform .15s;position:relative}
.sid .sd-node:hover .o{transform:scale(1.06)}
.sid .sd-node b{font-weight:500;font-size:12px;line-height:1.2}
.sid .sd-node small{font:500 10.5px "Geist Mono",ui-monospace,monospace;color:var(--mut)}
.sid .sd-node.done .o{background:var(--grad);border-color:transparent;color:#fff;font-style:normal}
.sid .sd-node.done small{color:var(--vio)}
.sid .sd-node.open .o{border-color:color-mix(in srgb,var(--vio) 45%,transparent)}
.sid .sd-node.open .o::after{content:"";position:absolute;inset:-6px;border-radius:50%;background:conic-gradient(var(--acc) var(--p,0%),transparent 0);mask:radial-gradient(circle,transparent 31px,#000 32px);-webkit-mask:radial-gradient(circle,transparent 31px,#000 32px)}
.sid .sd-node.ready .o{border-color:var(--acc);animation:sdReady 1.8s ease-in-out infinite}
.sid .sd-node.ready small{color:var(--acc)}
@keyframes sdReady{50%{box-shadow:0 0 0 7px color-mix(in srgb,var(--acc) 18%,transparent)}}
.sid .sd-node.lock{cursor:default;opacity:.45}
.sid .sd-node.lock .o{border-style:dashed;color:var(--mut)}
/* enciclopedia e statistiche */
.sid .sd-enc{display:grid;gap:8px}
.sid .sd-nobel{margin:4px 0 14px;padding:14px;border-radius:18px;background:var(--paper);border:1px solid color-mix(in srgb,var(--acc) 40%,transparent)}
.sid .sd-nobel .nb{display:flex;gap:12px;align-items:center;margin-bottom:12px}
.sid .sd-nobel .big{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;flex:none;background:radial-gradient(circle at 35% 30%,#ffe6a8,#d9a13a 60%,#a06a1c);color:#5a3a0a;font:400 22px "Latin Modern",Georgia,serif;box-shadow:inset 0 -2px 4px rgba(0,0,0,.2)}
.sid .sd-nobel b{display:block;font:400 20px "Latin Modern",Georgia,serif}
.sid .sd-nobel small{font:500 11px "Geist Mono",ui-monospace,monospace;color:var(--mut)}
.sid .sd-nobel .sd-btn{width:100%}
.sid .sd-btn:disabled{opacity:.45;cursor:default;transform:none}
.sid .sd-enc details{border:1px solid var(--line);border-radius:16px;padding:10px 14px;background:var(--paper)}
.sid .sd-enc summary{cursor:pointer;font-weight:500;display:flex;align-items:center;gap:10px;list-style:none}
.sid .sd-enc summary::-webkit-details-marker{display:none}
.sid .sd-enc summary i{width:28px;height:28px;border-radius:10px;display:grid;place-items:center;background:var(--grad);color:#fff;font:italic 14px "Latin Modern",Georgia,serif;flex:none}
.sid .sd-enc summary small{margin-left:auto;font:500 11px "Geist Mono",ui-monospace,monospace;color:var(--mut)}
.sid .sd-enc p{color:var(--mut);font-size:14px;line-height:1.55;margin:10px 0 2px}
.sid .sd-empty{color:var(--mut);font-size:14px;line-height:1.5;margin:0 4px}
.sid .sd-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.sid .sd-stats div{padding:10px 12px;border-radius:14px;background:var(--paper);border:1px solid var(--line)}
.sid .sd-stats b{display:block;font:400 22px "Latin Modern",Georgia,serif;font-variant-numeric:tabular-nums}
.sid .sd-stats span{font:500 10.5px "Geist Mono",ui-monospace,monospace;color:var(--mut)}
/* finestre */
.sid .sd-modal{position:absolute;inset:0;z-index:6;display:grid;place-items:center;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:rgba(20,12,36,.42);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.sid .sd-modal>div{position:relative;width:min(520px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:28px 26px 22px;border-radius:26px;background:var(--paper);border:1px solid var(--line);
  box-shadow:0 30px 80px -30px rgba(10,5,30,.6);animation:sdIn .35s cubic-bezier(.2,.8,.2,1)}
.sid .sd-modal>div::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--grad)}
@keyframes sdIn{from{opacity:0;transform:translateY(12px) scale(.98)}}
.sid .sd-modal .k{font:500 11px "Geist Mono",ui-monospace,monospace;letter-spacing:.04em;color:var(--vio)}
.sid .sd-modal h3{font:400 34px "Latin Modern",Georgia,serif;margin:4px 0 10px;line-height:1.05}
.sid .sd-modal .big{display:grid;place-items:center;width:64px;height:64px;margin:0 0 12px;border-radius:20px;background:var(--grad);color:#fff;font:italic 30px "Latin Modern",Georgia,serif}
.sid .sd-modal p{color:var(--mut);line-height:1.55;margin:0 0 14px;font-size:15px}
.sid .sd-modal .q{color:var(--ink);font-size:17px;line-height:1.45}
.sid .sd-modal .eff{display:inline-flex;gap:6px;padding:6px 12px;border-radius:999px;background:color-mix(in srgb,var(--acc) 12%,transparent);color:var(--acc);font:500 12px "Geist Mono",ui-monospace,monospace}
.sid .sd-opts{display:grid;gap:8px}
.sid .sd-opts button{border:1px solid var(--line);background:var(--paper2);color:var(--ink);border-radius:14px;padding:12px 14px;text-align:left;font-size:15px;cursor:pointer;transition:border-color .15s,transform .1s}
.sid .sd-opts button:hover:not(:disabled){border-color:var(--acc)}
.sid .sd-opts button.ok{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,var(--paper))}
.sid .sd-opts button.ko{border-color:var(--ko);background:color-mix(in srgb,var(--ko) 14%,var(--paper))}
.sid .sd-why{margin-top:12px;padding:12px 14px;border-radius:14px;background:var(--paper2);font-size:14px;line-height:1.5}
.sid .sd-acts{display:flex;gap:8px;justify-content:flex-end;margin-top:18px}
.sid .sd-btn{border:0;border-radius:999px;padding:11px 26px;font-size:16px;cursor:pointer;background:var(--grad);color:#fff;box-shadow:0 10px 24px -10px rgba(224,112,58,.7);transition:transform .15s}
.sid .sd-btn:hover{transform:translateY(-1px)}
.sid .sd-eureka{position:absolute;z-index:1;width:66px;height:66px;border-radius:50%;border:0;cursor:pointer;padding:0;color:#5b2fc0;font:700 30px "Geist",system-ui,sans-serif;line-height:66px;text-align:center;
  background:radial-gradient(circle,#fffaf0 0 34%,rgba(255,200,120,.9) 46%,rgba(255,154,92,0) 70%);animation:sdEu 1.6s ease-in-out infinite}
@keyframes sdEu{50%{transform:translateY(-8px) scale(1.08)}}
@media (max-width:1100px){.sid{--pw:380px}.sid .sd-pod{width:min(56%,380px)}}
@media (max-width:760px){
  .sid{--pw:0px}
  .sid .sd-world{bottom:auto;height:44%;right:0}
  .sid .sd-title{font-size:19px;padding:5px 12px}
  .sid .sd-count{top:auto;bottom:24px;left:12px;translate:none;min-width:0;padding:8px 14px;text-align:left;border-radius:18px}
  .sid .sd-count b{font-size:30px}
  .sid .sd-pod{width:min(44%,220px);bottom:calc(14px + 9%);left:70%}
  .sid .sd-time{top:calc(58px + env(safe-area-inset-top));bottom:auto;left:12px;translate:none;max-width:calc(100% - 24px);padding:6px 12px}
  .sid .sd-panel{top:calc(44% - 14px);left:0;right:0;bottom:0;width:auto;border-radius:24px 24px 0 0;border-bottom:0}
  .sid .pane{padding-bottom:calc(16px + env(safe-area-inset-bottom))}}
/* ---- la scena in primo piano: interfaccia sobria, un solo accento, pannello a tendina ---- */
.sid{--pv:var(--pw)}.sid.min{--pv:0px}
.sid .sd-world{inset:0;right:0;height:auto}
.sid #sdScene{position:absolute;inset:0;right:max(0px,calc(var(--pv) - 140px));transition:bottom .4s cubic-bezier(.2,.8,.2,1),right .4s cubic-bezier(.2,.8,.2,1)}
.sid .sd-pod{left:calc((100% - var(--pv)) / 2);width:min(calc((100% - var(--pv)) * .54),600px);bottom:5%;transition:left .4s cubic-bezier(.2,.8,.2,1),bottom .4s cubic-bezier(.2,.8,.2,1),width .4s}
.sid .sd-pod::before{bottom:-3%;height:16%}
.sid .sd-pod::after{display:none}
.sid .sd-cow{animation:none}
.sid .sd-count{left:16px;top:calc(68px + env(safe-area-inset-top));translate:none;min-width:0;text-align:left;padding:10px 16px 11px;border-radius:16px}
.sid .sd-count b{font-size:34px}
.sid .sd-boost{background:var(--acc);animation:none;margin:8px 0 0}
.sid .sd-time{left:calc((100% - var(--pv)) / 2);max-width:calc(100% - var(--pv) - 28px);transition:left .4s cubic-bezier(.2,.8,.2,1),max-width .4s}
.sid .sd-time .e.now i{background:var(--acc);box-shadow:none}
.sid .sd-time .e.done i{background:var(--vio)}
.sid .sd-time .ln b{background:var(--acc)}
.sid .sd-title{padding:6px 14px}
.sid .sd-title i{background:none;color:var(--acc);-webkit-text-fill-color:currentColor}
.sid .sd-panel{transition:height .4s cubic-bezier(.2,.8,.2,1),bottom .4s cubic-bezier(.2,.8,.2,1)}
.sid.min .sd-panel{bottom:auto}
.sid .sd-ph{display:flex;align-items:center;gap:6px;padding:10px 10px 0;touch-action:none;user-select:none;-webkit-user-select:none}
.sid.min .sd-ph{padding-bottom:10px}
.sid .sd-ph .sd-tabs{flex:1;margin:0}
.sid .sd-grab{display:none}
.sid .sd-fold{flex:none;width:36px;height:36px;border-radius:12px;border:1px solid var(--line);background:none;color:var(--mut);display:grid;place-items:center;cursor:pointer}
.sid .sd-fold:hover{color:var(--ink)}
.sid .sd-fold svg{transition:transform .3s}
.sid.min .sd-fold svg{transform:rotate(180deg)}
.sid.min .pane{display:none!important}
.sid .pane{padding-top:12px}
.sid .sd-tabs{background:color-mix(in srgb,var(--mut) 12%,transparent)}
.sid .sd-tabs button.on{background:var(--paper);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.14)}
.sid .sd-tabs button .dot{box-shadow:none;top:6px;right:10px}
.sid .sd-row{border-radius:14px}
.sid .sd-row:hover:not(:disabled){transform:none;border-color:color-mix(in srgb,var(--ink) 24%,transparent)}
.sid .sd-row .ic{width:42px;height:42px;border-radius:12px;background:color-mix(in srgb,var(--vio) 11%,transparent);color:var(--vio)}
.sid .sd-row:disabled .ic{background:color-mix(in srgb,var(--mut) 10%,transparent);color:var(--mut)}
.sid .sd-row .c{background:none;padding:0;color:var(--acc)}
.sid .sd-row .c.no{background:none;color:var(--mut)}
.sid .sd-row .pr{height:2px;background:var(--acc);opacity:.55}
.sid .sd-node.done .o{background:var(--vio);color:#fff}
.sid .sd-node.ready .o{animation:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 22%,transparent)}
.sid .sd-tree svg.ln path.on{stroke:var(--vio)}
.sid .sd-enc summary i{background:color-mix(in srgb,var(--vio) 11%,transparent);color:var(--vio)}
.sid .sd-btn{background:var(--acc);box-shadow:none}
.sid .sd-btn:hover{transform:none;filter:brightness(1.07)}
.sid .sd-modal>div::before{display:none}
.sid .sd-modal .big{background:color-mix(in srgb,var(--vio) 11%,transparent);color:var(--vio)}
@media (max-width:760px){
  .sid{--pv:0px;--sheet:60%}
  .sid.min{--sheet:calc(76px + env(safe-area-inset-bottom))}
  .sid #sdScene{bottom:calc(var(--sheet) - 24px)}
  .sid .sd-pod{left:50%;width:min(62%,320px);bottom:calc(var(--sheet) - 24px + 2%)}
  .sid:not(.min) .sd-pod{width:min(52%,250px)}
  .sid .sd-count{top:calc(108px + env(safe-area-inset-top));bottom:auto;left:12px;padding:7px 12px 8px;border-radius:14px}
  .sid .sd-count b{font-size:26px}
  .sid #sdScene{right:0;background:#f6efe2}:root[data-theme=dark] .sid #sdScene{background:#0e0a1c}
  .sid .sd-scene{top:auto;bottom:0;height:min(100%,calc(100vw * .94))}
  .sid .sd-time{left:12px;max-width:calc(100% - 24px)}
  .sid .sd-panel{top:auto;bottom:0;height:var(--sheet);left:0;right:0;width:auto;border-radius:24px 24px 0 0;border-bottom:0}
  .sid.min .sd-panel{bottom:0}
  .sid .sd-ph{flex-wrap:wrap;padding:0 10px 0}
  .sid.min .sd-ph{padding-bottom:calc(10px + env(safe-area-inset-bottom))}
  .sid .sd-grab{display:block;flex-basis:100%;height:18px;cursor:grab;position:relative}
  .sid .sd-grab::after{content:"";position:absolute;left:50%;top:7px;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:color-mix(in srgb,var(--mut) 45%,transparent)}
  .sid .sd-fold svg{transform:rotate(180deg)}.sid.min .sd-fold svg{transform:none}}
/* dettagli da quaderno di fisica, come nel resto di MILKeX */
.sid .sd-row .ic,.sid .sd-node .o,.sid .sd-enc summary i,.sid .sd-modal .big{font-style:normal!important;font-family:"Latin Modern","CMU Serif","Segoe UI Symbol","Noto Sans Symbols 2",Georgia,serif;font-variant-emoji:text}
.sid var{font:italic 1.08em "Latin Modern","CMU Serif",Georgia,serif;color:var(--vio)}
.sid sub{font-size:.75em}
.sid .sd-count .sd-k{display:block;font:400 11px "Geist Mono",ui-monospace,monospace;color:var(--mut);margin:0 0 2px}
.sid .sd-row small var,.sid .sd-row .c var{color:inherit}
.sid .sd-time .e small{font-size:9.5px;opacity:.6;margin-left:4px}
.sid .pane{background-image:linear-gradient(color-mix(in srgb,var(--mut) 9%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--mut) 9%,transparent) 1px,transparent 1px);background-size:20px 20px;background-attachment:local}
.sid .sd-row,.sid .sd-enc details{background:color-mix(in srgb,var(--paper) 92%,transparent)}
.sid .sd-h span{font-variant-numeric:tabular-nums}
/* guida */
.sid .sd-help{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);font:500 17px "Geist",system-ui,sans-serif;color:var(--ink);cursor:pointer;display:grid;place-items:center;padding:0;flex:none;align-self:center}
.sid .sd-tut{position:absolute;inset:0;z-index:7}
:root:not(#_#_) .sid .sd-modal>div::after,:root:not(#_#_) .sid .sd-tut .tb::before{display:none}
:root:not(#_#_) .sid .sd-modal .big{display:inline-block;width:auto;height:auto;margin:0 0 6px;padding:0;border:0;border-image:none;background:none;color:var(--acc);font-size:34px;line-height:1.1}
:root:not(#_#_) .sid .sd-modal h3{font:400 clamp(26px,6vw,34px)/1.1 "Latin Modern",Georgia,serif;margin:2px 0 12px}
:root:not(#_#_) .sid .sd-tut h4{font:400 24px/1.15 "Latin Modern",Georgia,serif}
.sid.gm-on>:not(.gm,.sl){visibility:hidden}
:root:not(#_#_) .sid .sd-modal .sd-btn[data-a=no]{background:var(--g-pan)!important;color:var(--g-tx)!important;border:1px solid var(--g-line)!important;box-shadow:none!important}
:root:not(#_#_) .sid .sd-modal .sd-acts{flex-wrap:wrap}:root:not(#_#_) .sid .sd-modal .sd-acts .sd-btn{white-space:nowrap}
@media (max-height:499px){.sid .sd-modal{padding:calc(8px + env(safe-area-inset-top)) 8px 8px}:root:not(#_#_) .sid .sd-modal>div{width:min(680px,100%);padding:16px 20px}.sid .sd-modal .ph:not(.in){height:64px;min-height:0;aspect-ratio:auto}}
.sid .sd-tut .hole{position:fixed;border-radius:20px;box-shadow:0 0 0 9999px rgba(14,9,26,.55);outline:2px solid var(--acc);outline-offset:2px;transition:all .35s cubic-bezier(.2,.8,.2,1);pointer-events:none}
.sid .sd-tut .tb{position:fixed;box-sizing:border-box;width:340px;padding:18px 18px 14px;border-radius:20px;background:var(--paper);color:var(--ink);border:1px solid var(--line);box-shadow:0 24px 60px -24px rgba(10,5,30,.6);animation:sdIn .3s cubic-bezier(.2,.8,.2,1);transition:left .35s,top .35s;
  background-image:linear-gradient(color-mix(in srgb,var(--mut) 9%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--mut) 9%,transparent) 1px,transparent 1px);background-size:18px 18px}
.sid .sd-tut .k{font:500 11px "Geist Mono",ui-monospace,monospace;color:var(--vio)}
.sid .sd-tut h4{font:400 24px "Latin Modern",Georgia,serif;margin:3px 0 6px}
.sid .sd-tut p{margin:0;color:var(--mut);font-size:14px;line-height:1.5}
.sid .sd-tut .ta{display:flex;gap:8px;align-items:center;margin-top:14px}
.sid .sd-tut .ta button:not(.sd-btn){border:0;background:none;color:var(--mut);font:inherit;font-size:13px;cursor:pointer;padding:6px 8px}
.sid .sd-tut .sk{margin-right:auto}
.sid .sd-tut .sd-btn{padding:8px 20px;font-size:14px}
.sid .sd-tut .tb{background-color:#fffcf6}:root[data-theme=dark] .sid .sd-tut .tb{background-color:#1d1730}
/* effetti */
.sid .sd-fxw{position:relative;display:flex;align-self:center}
.sid .sd-fxp{position:absolute;top:calc(100% + 8px);left:0;width:270px;box-sizing:border-box;padding:14px;border-radius:18px;background:#fffcf6;color:var(--ink);border:1px solid var(--line);box-shadow:0 20px 50px -20px rgba(10,5,30,.5);z-index:5;animation:sdIn .2s ease}
:root[data-theme=dark] .sid .sd-fxp{background:#1d1730}
.sid .sd-fxp[hidden]{display:none}
.sid .sd-fxp .k{font:500 11px "Geist Mono",ui-monospace,monospace;color:var(--vio);margin-bottom:8px}
.sid .sd-fxp .sd-bm{display:flex}.sid .sd-fxp .sd-bm button{flex:1;padding:6px 4px}
.sid .sd-fxp p{margin:10px 2px 0;font-size:13px;line-height:1.45;color:var(--mut)}
.sid.fx1 .sd-scene *,.sid.fx0 .sd-scene *{animation:none!important}
.sid.fx1 .glass,.sid.fx0 .glass,.sid.fx1 .sd-modal,.sid.fx0 .sd-modal{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.sid.fx1 .glass,.sid.fx0 .glass{background:color-mix(in srgb,#fffcf6 95%,transparent)!important}
:root[data-theme=dark] .sid.fx1 .glass,:root[data-theme=dark] .sid.fx0 .glass{background:color-mix(in srgb,#1d1730 95%,transparent)!important}
.sid.fx1 .sd-cowcv,.sid.fx0 .sd-cowcv{filter:none}
.sid.fx1 .sd-spark,.sid.fx0 .sd-spark,.sid.fx0 .sd-pop{display:none}
.sid.fx0 *,.sid.fx0 *::before,.sid.fx0 *::after{transition:none!important;animation:none!important}
/* la stessa carta millimetrata delle altre schermate di MILKeX (home, PDF, telefono) */
.sid{--mmk:rgba(29,23,38,.06);--mmc:rgba(29,23,38,.045);
  --mm:linear-gradient(var(--mmk) 1px,transparent 1px) 0 0/120px 120px,linear-gradient(90deg,var(--mmk) 1px,transparent 1px) 0 0/120px 120px,
    linear-gradient(var(--mmc) 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,var(--mmc) 1px,transparent 1px) 0 0/24px 24px}
:root[data-theme=dark] .sid{--mmk:rgba(239,234,248,.045);--mmc:rgba(239,234,248,.03)}
.sid .pane{background:none}
.sid .sd-panel,.sid .sd-modal>div,.sid .sd-tut .tb,.sid .sd-fxp,.sid .sd-count{background-image:none}
.sid .sd-panel::before,.sid .sd-modal>div::after,.sid .sd-tut .tb::before,.sid .sd-fxp::before,.sid .sd-count::before{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--mm);pointer-events:none;z-index:0}
.sid .sd-panel>*,.sid .sd-tut .tb>*,.sid .sd-fxp>*,.sid .sd-count>*,.sid .sd-modal>div>*{position:relative;z-index:1}
.sid .sd-count{position:absolute}
.sid .sd-modal>div::after{display:block}
@media (max-width:760px){
  /* sul telefono i tre pulsanti stanno in colonna sul bordo destro, a fianco del contatore e non sopra */
  .sid #sdTheme,.sid #sdHelp,.sid .sd-fxw{position:absolute;right:0}
  .sid #sdTheme{top:96px}.sid #sdHelp{top:140px}.sid .sd-fxw{top:184px}
  .sid #sdTheme,.sid #sdHelp,.sid #sdFx{width:36px;height:36px}
  .sid .sd-count{max-width:calc(100% - 76px)}
  .sid .sd-fxp{left:auto;right:44px;top:0}}
.sid .sd-world{cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}
.sid .sd-cow.hit{animation:none}
.sid .sd-glow{position:absolute;z-index:4;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle,rgba(255,246,220,.95) 0,rgba(255,190,110,.55) 22%,color-mix(in srgb,var(--vio) 25%,transparent) 45%,transparent 68%);animation:sdGl .7s ease-out forwards;mix-blend-mode:screen}
.sid .sd-ring{position:absolute;z-index:4;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;pointer-events:none;border:2px solid #ffd9a0;box-shadow:0 0 12px rgba(255,190,110,.7),inset 0 0 12px rgba(255,190,110,.5);animation:sdRing .6s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes sdRing{from{transform:scale(.1);opacity:1}to{transform:scale(1);opacity:0}}
:root:not([data-theme=dark]) .sid .sd-glow{mix-blend-mode:normal;opacity:.8}
@keyframes sdGl{from{transform:scale(.2);opacity:1}to{transform:scale(1.25);opacity:0}}
.sid .sd-part{position:absolute;z-index:4;border-radius:50%;pointer-events:none;box-shadow:0 0 6px currentColor;animation:sdPt .7s cubic-bezier(.2,.7,.3,1) forwards}
.sid .sd-part{box-shadow:0 0 8px 2px currentColor}
@keyframes sdPt{from{transform:translate(-50%,-50%) scale(1.3)}70%{opacity:1}to{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy) + 30px)) scale(.4);opacity:0}}
.sid .sd-reset{display:block;margin:18px auto 6px;border:1px solid color-mix(in srgb,var(--ko,#d9534f) 45%,transparent);background:none;color:var(--ko,#d9534f);font:500 13px "Geist",system-ui,sans-serif;padding:8px 18px;border-radius:999px;cursor:pointer}
.sid .sd-reset:hover{background:color-mix(in srgb,var(--ko,#d9534f) 10%,transparent)}
.sid .sd-btn.sd-danger{background:var(--ko,#d9534f)}
.sid .sd-in{width:100%;box-sizing:border-box;margin:2px 0 4px;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--paper2,transparent);color:var(--ink);font:500 15px "Geist Mono",ui-monospace,monospace;letter-spacing:.06em}
.sid .sd-in:focus{outline:2px solid var(--ko,#d9534f);outline-offset:1px}
/* risposta al tocco dei pulsanti: un piccolo rimbalzo del pulsante stesso */
.sid .sd-tapd{animation:sdTap .26s cubic-bezier(.2,.8,.3,1)!important}
@keyframes sdTap{0%{transform:scale(1)}30%{transform:scale(.97)}100%{transform:scale(1)}}
.sid .sd-row.sd-tapd{animation:sdTapR .26s cubic-bezier(.2,.8,.3,1)!important}
@keyframes sdTapR{0%{transform:scale(1)}30%{transform:scale(.988)}100%{transform:scale(1)}}
.sid .sd-row.sd-tapd .ic{animation:sdHop .5s cubic-bezier(.3,.6,.3,1)}
@keyframes sdHop{0%{transform:none}30%{transform:translateY(-6px) rotate(-8deg) scale(1.08)}60%{transform:translateY(0) rotate(3deg)}80%{transform:rotate(-1deg)}100%{transform:none}}
.sid .sd-row.sd-tapd .n{animation:sdPop .5s cubic-bezier(.2,.8,.3,1)}
@keyframes sdPop{0%{transform:scale(1)}35%{transform:scale(1.35);color:var(--acc)}100%{transform:scale(1)}}
.sid .sd-nope{animation:sdNo .35s ease!important}
@keyframes sdNo{20%{transform:translateX(-4px)}45%{transform:translateX(3px)}70%{transform:translateX(-2px)}100%{transform:none}}
.sid.fx0 .sd-tapd,.sid.fx0 .sd-nope{animation:none!important}
/* foto vere delle scoperte */
.sid .sd-fig{margin:4px 0 14px}
.sid .sd-fig .ph{position:relative;border-radius:16px;overflow:hidden;background:color-mix(in srgb,var(--mut) 12%,transparent);aspect-ratio:16/10;display:grid;place-items:center}
.sid .sd-fig .ph::before{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,color-mix(in srgb,var(--ink) 7%,transparent) 50%,transparent 70%);background-size:220% 100%;animation:sdShim 1.3s linear infinite}
.sid .sd-fig .ph.in::before{display:none}
.sid .sd-fig img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;opacity:0;transition:opacity .35s}
.sid .sd-fig .ph.in img{opacity:1}
.sid .sd-commons{position:relative;z-index:1;border:0;background:none;color:var(--ink);font:inherit;font-weight:500;padding:14px 20px;min-height:44px;cursor:pointer;display:grid;gap:2px}.sid .sd-commons small{font-weight:400;color:var(--mut)}.sid .sd-fig .ph:has(.sd-commons)::before{display:none}
@keyframes sdShim{from{background-position:120% 0}to{background-position:-120% 0}}
.sid .sd-fig figcaption{margin-top:7px;font-size:12.5px;line-height:1.45;color:var(--mut)}
.sid .sd-fig figcaption a{display:block;margin-top:2px;font:500 10.5px "Geist Mono",ui-monospace,monospace;color:color-mix(in srgb,var(--mut) 80%,transparent);text-decoration:none}
.sid .sd-fig figcaption a:hover{color:var(--acc)}
.sid .sd-enc .sd-fig{margin:8px 0 10px}
/* intestazione del pannello (N al lavoro, ×1 ×10 Max) sempre visibile mentre scorri */
.sid .pane>.sd-h{position:sticky;top:-12px;z-index:2;margin:-12px -14px 12px;padding:12px 16px 10px;background:color-mix(in srgb,var(--paper) 94%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.sid .sd-wiki{display:inline-flex;align-items:center;gap:5px;margin:2px 0 6px;font:500 12.5px "Geist",system-ui,sans-serif;color:var(--acc);text-decoration:none}
.sid .sd-wiki:hover{text-decoration:underline;text-underline-offset:3px}
/* sfondo vivo: costellazione delle scoperte e studiosi sul prato */
.sid .sd-deco{position:absolute;left:0;top:0;bottom:0;right:var(--pv,0px);pointer-events:none;transition:right .4s cubic-bezier(.2,.8,.2,1)}
.sid .sd-sky{position:absolute;left:12%;right:6%;top:calc(190px + env(safe-area-inset-top));height:calc(62% - 190px)}
.sid .sd-sky svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.sid .sd-sky path{stroke:var(--acc);stroke-width:1.2;stroke-dasharray:2 4;vector-effect:non-scaling-stroke;opacity:.55;fill:none}
:root[data-theme=dark] .sid .sd-sky path{stroke:#c4a8ff}
.sid .sd-st{position:absolute;translate:-50% -50%;width:34px;height:34px;padding:0;border-radius:50%;border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);pointer-events:auto;cursor:pointer;display:grid;place-items:center;
  background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--paper) 96%,transparent),color-mix(in srgb,var(--paper) 78%,transparent));color:var(--ink);font:400 15px "Latin Modern",Georgia,serif;
  box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 10%,transparent),0 0 18px color-mix(in srgb,#ffb36b 45%,transparent);transition:scale .2s cubic-bezier(.3,1.6,.5,1)}
.sid .sd-st i{font-style:normal;line-height:1;white-space:nowrap;font-size:.95em}
.sid .sd-st:hover{scale:1.15}.sid .sd-st:active{scale:.94}
.sid .sd-st:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
.sid .sd-st.off{width:7px;height:7px;border:0;pointer-events:none;background:var(--mut);opacity:.35;box-shadow:none}
:root[data-theme=dark] .sid .sd-st:not(.off){background:radial-gradient(circle at 40% 35%,#3a2d5e,#231a3d);color:#f3ecff;border-color:#c4a8ff66;box-shadow:0 0 0 4px #c4a8ff14,0 0 20px #ffcf7a55}
:root[data-theme=dark] .sid .sd-st.off{background:#efe6ff;opacity:.45}
.sid:not(.fx0) .sd-st:not(.off){animation:sdTw 5s ease-in-out var(--k,0s) infinite}
@keyframes sdTw{50%{box-shadow:0 0 0 6px color-mix(in srgb,var(--acc) 6%,transparent),0 0 26px color-mix(in srgb,#ffb36b 60%,transparent)}}
.sid .sd-st.new{animation:sdNew 1.4s cubic-bezier(.2,.9,.3,1.2) both!important}
@keyframes sdNew{0%{scale:0;opacity:0;box-shadow:0 0 0 0 #ffb36b}40%{scale:1.5;opacity:1;box-shadow:0 0 0 18px #ffb36b00,0 0 40px #ffb36b}100%{scale:1}}
.sid .sd-meadow{position:absolute;left:3%;right:3%;bottom:calc(70px + env(safe-area-inset-bottom));height:0}
.sid .sd-man{position:absolute;bottom:0;width:30px;height:55px;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer;translate:-50% 0;scale:var(--s,1);transform-origin:50% 100%}
.sid .sd-man span{display:block;width:100%;height:100%}
.sid .sd-man svg{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 1px rgba(40,20,10,.25));overflow:visible}
.sid .sd-man .lg{stroke:#3a2a3e;stroke-width:2.4;stroke-linecap:round}
:root[data-theme=dark] .sid .sd-man .lg{stroke:#1b1428}
.sid .sd-man:hover svg{translate:0 -2px}
.sid .sd-man:focus-visible{outline:2px solid var(--acc);outline-offset:2px;border-radius:6px}
.sid:not(.fx0):not(.fx1) .sd-man{animation:sdWalk var(--t,9s) ease-in-out var(--d,0s) infinite alternate}
.sid:not(.fx0):not(.fx1) .sd-man span{animation:sdFace var(--t,9s) steps(1) var(--d,0s) infinite alternate}
.sid:not(.fx0):not(.fx1) .sd-man .lg.a{animation:sdStep .5s ease-in-out infinite alternate}
.sid:not(.fx0):not(.fx1) .sd-man .lg.b{animation:sdStep .5s ease-in-out -.5s infinite alternate}
@keyframes sdWalk{0%,12%{transform:translateX(0)}88%,100%{transform:translateX(var(--w))}}
@keyframes sdFace{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}}
@keyframes sdStep{from{transform:translateY(0)}to{transform:translateY(-1.6px)}}
.sid .sd-back{position:absolute;right:16px;top:calc(72px + env(safe-area-inset-top));pointer-events:auto;cursor:pointer;border:0;padding:8px 14px;border-radius:999px;font:500 12px "Geist",system-ui,sans-serif;color:var(--mut);display:flex;gap:10px;align-items:center;white-space:nowrap;z-index:20}
.sid .sd-back b{font-weight:500;color:var(--acc)}
.sid .sd-time button.e{border:0;background:none;padding:0;cursor:pointer;font:inherit;font:500 11px "Geist Mono",ui-monospace,monospace}
.sid .sd-time button.e:hover{color:var(--ink)}
.sid .sd-time .e.view{color:var(--ink)}.sid .sd-time .e.view i{box-shadow:0 0 0 3px color-mix(in srgb,var(--vio) 35%,transparent)}
.sid .sd-enc details.flash,.sid .sd-row.flash{animation:sdFlash 1.6s ease-out}
@keyframes sdFlash{0%,30%{box-shadow:0 0 0 2px var(--acc);background-color:color-mix(in srgb,var(--acc) 10%,transparent)}100%{box-shadow:0 0 0 2px transparent}}
@media (max-width:760px){
  .sid .sd-deco{right:0;bottom:calc(var(--sheet) - 24px)}
  .sid:not(.min) .sd-sky{display:none}
  .sid.min .sd-sky{left:8%;right:14%;top:calc(250px + env(safe-area-inset-top));height:calc(100% - 250px - 210px)}
  .sid .sd-st{width:28px;height:28px;font-size:13px}
  .sid .sd-meadow{bottom:calc(24px + 2%);left:2%;right:2%}
  .sid .sd-man{width:22px;height:40px}
  .sid .sd-back{top:calc(196px + env(safe-area-inset-top));right:auto;left:12px;padding:6px 12px}.sid .sd-back span{display:none}
}

/* nuova partita+: stelle d'oro, scoperte rare */
.sid .sd-st.gold{border-color:#e7b94a;box-shadow:0 0 0 4px #f2c14e22,0 0 22px #f2c14e88}
.sid .sd-st.gold i{color:#a8741a}
:root[data-theme=dark] .sid .sd-st.gold{background:radial-gradient(circle at 40% 35%,#5a4620,#2e2410);border-color:#f2c14e;color:#ffe08a}
:root[data-theme=dark] .sid .sd-st.gold i{color:#ffe08a}
.sid .sd-st.dim{opacity:.55;filter:saturate(.6)}
.sid .sd-st.rare{width:40px;height:40px;font-size:17px}
.sid .sd-rare{display:flex;flex-direction:column;align-items:center;gap:6px;margin:2px auto 18px;padding:10px 0 12px;width:min(100%,330px);border:1px dashed color-mix(in srgb,#e7b94a 60%,transparent);border-radius:16px}
.sid .sd-rare .k{font:500 11px "Geist Mono",ui-monospace,monospace;color:#b07d1c}
:root[data-theme=dark] .sid .sd-rare .k{color:#f2c14e}
.sid .sd-rare .sd-node{position:relative;left:auto!important;top:auto!important;translate:none;transform:none}
.sid .sd-node.rare.lock{opacity:.6}
.sid .sd-node.rare .o{border-color:#e7b94a}
.sid .sd-enc details.gold summary i{color:#b07d1c;box-shadow:inset 0 0 0 1.5px #e7b94a}
:root[data-theme=dark] .sid .sd-enc details.gold summary i{color:#f2c14e}
.sid .sd-tag{font:500 10px "Geist Mono",ui-monospace,monospace;font-style:normal;color:#b07d1c;border:1px solid #e7b94a88;border-radius:999px;padding:1px 6px;margin-left:8px}

/* medaglia del Nobel sotto il contatore */
.sid .sd-world{isolation:isolate}
.sid .sd-medal{position:absolute;z-index:2;display:flex;align-items:center;gap:10px;padding:0 14px 0 0;border:0;background:none;cursor:pointer;color:var(--ink);-webkit-tap-highlight-color:transparent}
.sid .sd-medal svg{width:58px;height:58px;flex:none;filter:drop-shadow(0 3px 4px rgba(60,35,5,.35)) drop-shadow(0 0 10px rgba(242,193,78,.35));transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
.sid .sd-medal span{font:500 12px "Geist",system-ui,sans-serif;color:var(--mut);text-align:left;line-height:1.2;text-shadow:0 1px 2px color-mix(in srgb,var(--paper) 80%,transparent)}
.sid .sd-medal span b{display:block;font:400 22px "Latin Modern",Georgia,serif;color:#b07d1c}
:root[data-theme=dark] .sid .sd-medal span b{color:#f2c14e}
.sid .sd-medal:hover svg{transform:rotate(-8deg) scale(1.06)}.sid .sd-medal:active svg{transform:scale(.94)}
.sid .sd-medal:focus-visible{outline:2px solid var(--acc);outline-offset:4px;border-radius:999px}
.sid:not(.fx0) .sd-medal svg{animation:sdShine 6s ease-in-out infinite}
@keyframes sdShine{0%,80%,100%{filter:drop-shadow(0 3px 4px rgba(60,35,5,.35)) drop-shadow(0 0 10px rgba(242,193,78,.35))}90%{filter:drop-shadow(0 3px 4px rgba(60,35,5,.35)) drop-shadow(0 0 18px rgba(255,220,120,.8))}}
.sid .sd-mbig{display:flex;justify-content:center;margin:4px 0 6px}
.sid .sd-mbig svg{width:132px;height:132px;filter:drop-shadow(0 8px 14px rgba(60,35,5,.35))}
.sid .sd-mst{margin-top:12px}
@media (max-width:760px){.sid .sd-medal svg{width:44px;height:44px}.sid .sd-medal span b{font-size:18px}.sid .sd-medal span{font-size:11px}}

.sid .sd-part.gl{background:none!important;box-shadow:none!important;border-radius:0;width:auto!important;height:auto!important;font:italic 20px/1 "Latin Modern",Georgia,serif;text-shadow:0 0 6px rgba(20,10,40,.45)}
:root:not([data-theme="dark"]) .sid:has(.mxcsky){--glassbg:rgba(255,252,246,.95)}.sid .mxcbg{opacity:.92;-webkit-mask:linear-gradient(#000 30%,transparent 66%);mask:linear-gradient(#000 30%,transparent 66%)}
.sid .sd-chest{pointer-events:auto;align-self:center;--mxcf:var(--sdg,rgba(255,252,246,.86));--mxcl:var(--line);color:var(--ink)!important}:root[data-theme="dark"] .sid .sd-chest{--mxcf:rgba(26,21,41,.86)}
@media (max-width:760px){.sid .sd-chest{position:absolute;right:0;top:226px;padding:6px 11px!important}}
/* dopo la prima storia: Frontiera, albero dei Muubel, storie alternative */
.sid .sd-fp{margin:0 0 12px;color:var(--mut);font-size:13px;line-height:1.5}
.sid .sd-fr .tp{grid-row:1/4;grid-column:3;display:flex;gap:4px}.sid .sd-fr .tp i{width:10px;height:10px;border:1px solid var(--mut);box-sizing:border-box}.sid .sd-fr .tp i.on{background:#e7b94a;border-color:#a8741a}
.sid .sd-fr .ic{font-size:17px}
.sid .sd-tp details{border-top:1px solid var(--line);padding:2px 0}.sid .sd-tp summary{cursor:pointer;min-height:40px;display:flex;align-items:center;color:var(--ink);font-size:15px}.sid .sd-tp{margin:0 0 14px;border-bottom:1px solid var(--line)}
.sid .sd-storia{margin:0 0 12px;padding:12px 14px;border:1px solid var(--line);border-left:4px solid var(--acc);border-radius:8px;background:var(--paper)}.sid .sd-storia b{font-weight:600;font-size:15px}.sid .sd-storia p{margin:4px 0 0;font-size:13px;line-height:1.45;color:var(--mut)}
.sid .sd-nobel .sd-b2{margin-top:8px}
.sid .sd-pre{margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}.sid .sd-nobel .sd-pre>b{font:600 14px "Geist",system-ui,sans-serif}.sid .sd-pre p{display:flex;gap:10px;align-items:center;margin:8px 0 0;font-size:14px;color:var(--mut)}.sid .sd-pre p.ok{color:var(--ink)}
.sid .sd-pre i{flex:none;width:30px;height:30px;display:grid;place-items:center;border:1px solid var(--line);border-radius:6px;font-style:normal}.sid .sd-pre .ok i{background:#f2c14e;border-color:#a8741a;color:#3a2505}.sid .sd-pre small{display:block;font-family:inherit!important;font-size:12px!important}
.sid .sd-ve{flex:none;margin-left:auto;min-height:40px;padding:0 12px;border:1px solid var(--line);border-radius:6px;background:var(--paper);color:var(--ink);font:500 13px "Geist",system-ui,sans-serif;cursor:pointer}
.sid .sd-al{margin:0 0 16px;justify-content:flex-start}
.sid .sd-alb>div{width:min(860px,100%)}
.sid .sd-rami{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0 0 16px}.sid .sd-rami h4{margin:0 0 8px;font:600 16px "Geist",system-ui,sans-serif;color:var(--ink)}.sid .sd-rami h4 small{display:block;font-weight:400;font-size:12px;color:var(--mut)}
.sid .sd-rami button{display:block;width:100%;margin:0 0 8px;padding:10px 12px;text-align:left;border:1px solid var(--line);border-radius:8px;background:none;color:var(--ink);font:400 13px/1.4 "Geist",system-ui,sans-serif;cursor:pointer;opacity:.55}.sid .sd-rami button:disabled{cursor:default}
.sid .sd-rami button.si,.sid .sd-rami button.ha{opacity:1}.sid .sd-rami button.si:not(:disabled){border-color:var(--acc);box-shadow:inset 0 -3px 0 var(--acc)}.sid .sd-rami button.ha{background:color-mix(in srgb,#f2c14e 22%,transparent);border-color:#c8922a}
.sid .sd-rami b{display:block;font-weight:600;font-size:14px}.sid .sd-rami span{display:block;color:var(--mut)}.sid .sd-rami em{display:block;margin-top:4px;font:500 12px "Geist Mono",ui-monospace,monospace;color:var(--ink)}
.sid .sd-sc{display:grid;gap:8px;margin:0 0 16px}.sid .sd-sc label{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:8px;cursor:pointer;font-size:14px;line-height:1.45;color:var(--mut)}.sid .sd-sc label:has(:checked){border-color:var(--acc);background:color-mix(in srgb,var(--acc) 8%,transparent)}.sid .sd-sc label:has(:focus-visible){outline:2px solid var(--acc);outline-offset:2px}
.sid .sd-sc input{flex:none;width:18px;height:18px;margin:2px 0 0;accent-color:var(--acc)}.sid .sd-sc b{display:block;font-weight:600;color:var(--ink)}.sid .sd-sc em{font:500 11px "Geist Mono",ui-monospace,monospace;color:#b07d1c}.sid .sd-sc small{display:block;font-size:13px;color:var(--ink)}
@media (max-width:760px){.sid .sd-rami{grid-template-columns:minmax(0,1fr)}}
`;
  document.head.append(css);

  // ---------------------------------------------------------------- interfaccia
  // simboli: un segno per ogni studioso e scoperta (niente emoji: segni tipografici e lettere)
  const PIC0 = { racc: "✿", osse: "☾", arti: "◈", scri: "✎", filo: "φ", bibl: "▤",
    fuoco: "△", pietra: "◆", luna: "☽", agri: "❦", ruota: "⊕", scrittura: "ℵ", babi: "60", ippo: "⚕", pita: "a²", atomi: "⚛", euclide: "∴", archi: "π", erato: "⊙", tolomeo: "☉",
    copi: "✠", alch: "☿", univ: "Ⅲ", acca: "℘", osso: "✶", labo: "⚖", soci: "§", poli: "⚙", indu: "⌁", isti: "Ψ", acce: "◎", calc: "01", rete: "⌘", tele: "✧", ia: "∂", neut: "ν", inte: "◬", qubi: "Q",
    zero: "0", sapienza: "ب", algebra: "x²", ottica: "◐", canone: "⚕", bussola: "✣", fibonacci: "φ", occhiali: "∞", orologio: "◷", impeto: "→", polvere: "✺", stampa: "A",
    copernico: "☉", vesalio: "♡", tycho: "✦", keplero: "⬭", galileo: "☄", harvey: "♥", cartesio: "xy", torricelli: "Hg", calcolo: "∫", newton: "F", linneo: "✾", lavoisier: "⚗",
    volta: "+−", dalton: "●", carnot: "η", faraday: "Φ", pasteur: "✹", darwin: "✤", maxwell: "∇", mendel: "Aa", mendeleev: "Fe", boltzmann: "S", michelson: "c", raggix: "X", elettrone: "e⁻",
    planck: "h", ristretta: "γ", rutherford: "α", bohr: "n", generale: "G", quantistica: "ψ", penicillina: "✚", hubble: "H₀", turing: "T", fissione: "U", transistor: "⏚", dna: "§", apollo: "☾", web: "www",
    esopianeti: "♁", oscura: "Λ", genoma: "ATG", higgs: "H", crispr: "✂", onde: "∿", quantico: "|ψ⟩", buconero: "●", alphafold: "∑", mrna: "μ", webb: "⬡", prossimo: "?",
    lascaux: "♉", anticitera: "⊛", arcobaleno: "⌒", animalcoli: "∘", radioattivita: "☢", fondo: "≈", sintetico: "✳" };
  const PIC = new Proxy(PIC0, { get: (o, k) => o[k] && o[k] + "︎" });
  const YEARS = ["~10⁵ a.C.", "~500 a.C.", "~1000", "1543", "1800", "1900", "2000", "da adesso"];
  const TIMELINE = ["Preistoria", "Antichità", "Medioevo", "Rivoluzione scientifica", "Ottocento", "Novecento", "Oggi", "Frontiera"];
  const box = document.createElement("div"); box.className = "sid"; box.hidden = true;
  box.innerHTML = `<div class="sd-world" id="sdStage"><div id="sdScene"></div><div class="sd-deco" id="sdDeco"></div>
      <div class="sd-pod" id="sdPod"><button class="sd-cow" id="sdCow" type="button" aria-label="Pensa: aggiungi intuizioni"></button></div>
      <div class="sd-count glass"><span class="sd-k"><var>I</var>(<var>t</var>) =</span><b id="sdIdeas">0</b><span id="sdRate"></span><span class="sd-boost" id="sdBoost" hidden></span></div>
      <button class="sd-medal" id="sdMedal" type="button" hidden aria-label="I tuoi Premi Muubel"></button><div class="sd-time glass" id="sdTime"></div></div>
    <div class="sd-top"><span class="mxleft" style="display:flex;gap:8px;align-items:center"><button class="mxhome" type="button" title="Esci dal gioco (Esc)" aria-label="Esci dal gioco">${window.MX_HOME_ICON || "⌂"}<span>Home</span></button></span>
      <span class="sd-title glass">Sidereus <i>M<u>uu</u>ncius</i></span><button class="sd-help glass" id="sdHelp" type="button" title="Come si gioca" aria-label="Come si gioca">?</button>
      <button class="sd-help glass" id="sdTheme" type="button" title="Tema chiaro o scuro" aria-label="Tema chiaro o scuro"></button><span class="sd-fxw"><button class="sd-help glass" id="sdFx" type="button" title="Effetti e animazioni" aria-label="Effetti e animazioni" aria-expanded="false"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg></button>
      <div class="sd-fxp" id="sdFxP" hidden><div class="k">Effetti</div><div class="sd-bm" id="sdFxB"><button data-f="2">Pieni</button><button data-f="1">Ridotti</button><button data-f="0">Spenti</button></div><p id="sdFxT"></p></div></span></div>
    <div class="sd-panel glass" id="sdPanel">
      <div class="sd-ph" id="sdPh"><span class="sd-grab" aria-hidden="true"></span><div class="sd-tabs" id="sdTabs"><button data-p="prod" class="on">Studiosi</button><button data-p="disc">Scoperte</button><button data-p="enc">Enciclopedia</button></div>
        <button class="sd-fold" id="sdFold" type="button" aria-label="Chiudi il pannello" title="Chiudi o apri il pannello"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10l4-4 4 4"/></svg></button></div>
      <div class="pane on" data-p="prod"><div class="sd-h"><span id="sdOwn"></span><span class="sd-bm" id="sdBm"><button data-m="1">×1</button><button data-m="10">×10</button><button data-m="max">Max</button></span></div><div id="sdProd"></div></div>
      <div class="pane" data-p="disc"><div class="sd-h"><span id="sdDc"></span></div><div id="sdDisc"></div></div>
      <div class="pane" data-p="enc"><div class="sd-nobel" id="sdNobel"></div><div class="sd-enc" id="sdEnc"></div><div class="sd-stats" id="sdStats"></div><div class="sd-lb"><div class="k">Classifica · <var>I</var><sub>tot</sub>, intuizioni di tutte le storie</div><ol id="sdTop"><li>classifica in arrivo…</li></ol></div><button class="sd-reset" id="sdReset" type="button">Ricomincia da zero…</button></div>
    </div>`;
  document.body.append(box);
  const $ = s => box.querySelector(s);
  let skyGo = null;
  if (KX) { $(".sd-top").append(KX.button("sid", { small: 1, cls: "sd-chest" })); const sk = document.createElement("div"); sk.style.cssText = "position:absolute;inset:0;pointer-events:none"; $("#sdScene").after(sk); skyGo = KX.backdrop(sk, "sid"); }
  // pannello a tendina: sul computer si chiude verso l'alto, sul telefono scende in basso lasciando le sole schede
  const PKEY = "milkex.sidereus.ui", phone = () => innerWidth <= 760;
  function setFold(min, keep) { box.classList.toggle("min", min); $("#sdFold").setAttribute("aria-label", min ? "Apri il pannello" : "Chiudi il pannello"); if (!keep) try { localStorage.setItem(PKEY, min ? "min" : "open"); } catch { } }
  { let v = null; try { v = localStorage.getItem(PKEY); } catch { } setFold(v ? v === "min" : phone(), true); }
  $("#sdFold").onclick = () => setFold(!box.classList.contains("min"));
  { let y0 = null; const ph = $("#sdPh");
    ph.addEventListener("pointerdown", e => { if (!phone()) return; y0 = e.clientY; const grab = e.target.classList.contains("sd-grab");
      addEventListener("pointerup", u => { if (y0 == null) return; const dy = u.clientY - y0; y0 = null;
        if (dy > 28) setFold(true); else if (dy < -28) setFold(false); else if (grab) setFold(!box.classList.contains("min")); }, { once: true }); }); }
  $("#sdTabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (box.classList.contains("min")) setFold(false); box.querySelectorAll("#sdTabs button").forEach(x => x.classList.toggle("on", x === b));
    box.querySelectorAll(".pane").forEach(p => p.classList.toggle("on", p.dataset.p === b.dataset.p)); if (b.dataset.p === "enc") board(); if (b.dataset.p === "disc") fixLines(); };
  // classifica comune dei giochi: il punteggio sono le intuizioni di tutte le storie; si invia solo se è cresciuto
  let lbAt = 0;
  function board() {
    const lb = box.querySelector(".sd-lb"); if (lb.querySelector(".mxname")) return;
    if (!$("#sdTop")) { lb.querySelector("small")?.remove(); lb.insertAdjacentHTML("beforeend", '<ol id="sdTop"><li>classifica in arrivo…</li></ol>'); }
    const ol = $("#sdTop"); if (!ol || !window.MX_SCORE_UI || Date.now() - lbAt < 20000) return; lbAt = Date.now();
    const sc = Math.floor(S.past + S.total), sent = +(localStorage.getItem("milkex.sidereus.sent") || 0), send = sc > sent && sc >= 100 ? sc : 0;
    Promise.resolve(window.MX_SCORE_UI(ol, "sid", send)).then(() => { if (send && $("#sdTop")?.querySelector("li")) try { localStorage.setItem("milkex.sidereus.sent", send); } catch { } });
  }
  $("#sdBm").onclick = e => { const b = e.target.closest("button"); if (!b) return; S.bm = b.dataset.m === "max" ? "max" : +b.dataset.m; renderLists(); tickUi(); };
  if (window.MX_SOUND_BTN) $(".mxhome").after(window.MX_SOUND_BTN(), window.MX_SOUND_BTN("eco"), window.MX_SOUND_POP(true));
  const SFX = n => window.MX_SFX && window.MX_SFX(n);

  let sceneKey = "", VE = -1;   // VE: un'era passata che si sta riguardando (-1: quella di adesso)
  const vEra = () => VE >= 0 && VE < S.era ? VE : S.era;
  function drawScene() { const e = vEra(), k = e + (dark() ? "d" : "l"); if (k === sceneKey) return; sceneKey = k; $("#sdScene").innerHTML = sceneSvg(e); $("#sdScene").style.background = window.MX_SID3 ? window.MX_SID3.sky(e, dark()) : ""; $("#sdStage").style.background = window.MX_SID3 ? window.MX_SID3.side(e, dark()) : ""; decoKey = ""; drawDeco(); $("#sdCow").innerHTML = cowSvg(S.era); cowCv = $("#sdCow canvas"); }

  // nello sfondo: le scoperte dell'era come costellazione nel cielo (si tocca una stella per leggerne la scheda)
  // e gli studiosi che passeggiano sul prato, più numerosi e più grandi man mano che se ne assumono
  let decoKey = "", decoSeen = null;
  const MANC = ["#bd6240", "#7a4fd0", "#3f8f9a"];
  const person = (col, g, dk) => window.MX_SID3 ? `<svg viewBox="0 0 22 40" aria-hidden="true"><path class="lg a" d="M7.5 33v6"/><path class="lg b" d="M14.5 33v6"/>${window.MX_SID3.person(col, dk)}<text x="11.5" y="28" text-anchor="middle" font-size="8" fill="#fff" font-family="Latin Modern,Georgia,serif">${g}</text></svg>` : `<svg viewBox="0 0 22 40" aria-hidden="true"><circle cx="11" cy="7" r="5.5" fill="${dk ? "#e8c9a8" : "#efcfae"}"/><path d="M5.5 6.2q1-5.6 5.5-5.6t5.5 5.6q-5.5-2.6-11 0z" fill="${dk ? "#2a2040" : "#5a3a22"}"/>
    <path d="M3 34V21q0-7.5 8-7.5t8 7.5v13z" fill="${col}"/><text x="11" y="27.5" text-anchor="middle" font-size="8" fill="#fff" font-family="Latin Modern,Georgia,serif">${g}</text>
    <path class="lg a" d="M7.5 34v5"/><path class="lg b" d="M14.5 34v5"/></svg>`;
  function drawDeco() {
    const e = vEra(), dk = dark(), list = DISC.filter(d => d.era === e && (!d.rare || S.disc[d.id] || S.gold[d.id])), prods = PRODUCERS.filter(p => p.era === e);
    const tier = p => { const n = S.own[p.id] || 0; return n ? Math.min(4, 1 + Math.floor(Math.log10(n))) + ":" + Math.min(6, Math.floor(Math.log10(n + 1) * 2)) : 0; };
    const key = [e, dk, VE >= 0, list.map(d => S.disc[d.id] ? 1 : S.gold[d.id] ? 2 : 0).join(""), prods.map(tier).join(","), e > 6 ? tappe() + JSON.stringify(S.front) : ""].join("|");
    if (key === decoKey) return; decoKey = key;
    const got = new Set(list.filter(d => S.disc[d.id] || S.gold[d.id]).map(d => d.id)), fresh = decoSeen && decoSeen.e === e ? [...got].filter(id => !decoSeen.ids.has(id)) : [];
    decoSeen = { e, ids: got };
    // posizioni: l'albero delle scoperte, schiacciato in una fascia di cielo
    const rows = Math.max(1, ...list.map(d => (TREE[d.id] || [0, 0])[1])), at = d => { if (d.rare) return [50, -14]; const t = TREE[d.id] || [165, 0], i = list.indexOf(d);
      return [4 + (t[0] - 55) / 220 * 92 + (i % 2 ? 1.5 : -1.5), 6 + t[1] / rows * 88]; };
    const P = Object.fromEntries(list.map(d => [d.id, at(d)]));
    const lines = list.flatMap(d => d.req.filter(r => P[r] && got.has(r) && got.has(d.id)).map(r => `<path d="M${P[r][0]} ${P[r][1]}L${P[d.id][0]} ${P[d.id][1]}"/>`)).join("");
    const stars = list.map(d => { const [x, y] = P[d.id]; return got.has(d.id)
      ? `<button type="button" class="sd-st${fresh.includes(d.id) ? " new" : ""}${S.gold[d.id] ? " gold" : ""}${S.disc[d.id] ? "" : " dim"}${d.rare ? " rare" : ""}" data-d="${d.id}" style="left:${x}%;top:${y}%;--k:${(list.indexOf(d) % 5) * -.7}s" title="${d.name} · leggi nell'Enciclopedia" aria-label="${d.name}: leggi nell'Enciclopedia"><i>${PIC[d.id] || "✦"}</i></button>`
      : `<span class="sd-st off" style="left:${x}%;top:${y}%"></span>`; }).join("");
    // studiosi: da 1 a 4 figure per tipo (1, 10, 100, 1000…), sempre un po' più grandi
    let men = "", k = 0;
    prods.forEach((p, pi) => { const n = S.own[p.id] || 0; if (!n) return; const many = Math.min(4, 1 + Math.floor(Math.log10(n))), sc = .9 + Math.min(6, Math.log10(n + 1)) * .09;
      for (let j = 0; j < many; j++, k++) { const x = (7 + ((k * 37 + pi * 11) % 86)), w = 18 + (k * 13) % 30, dur = 7 + (k * 5) % 7;
        men += `<button type="button" class="sd-man" data-p="${p.id}" style="left:${x}%;--w:${(k % 2 ? -1 : 1) * w}px;--t:${dur}s;--d:${-(k * 1.7) % dur}s;--s:${(sc * (1 - j * .06)).toFixed(2)};z-index:${10 - j}" title="${p.name} · ${n.toLocaleString("it-IT")}" aria-label="${p.name}, ${n}"><span>${person(MANC[pi % 3], PIC[p.id] || "", dk)}</span></button>`; } });
    const aperti = e < 7 ? "" : FRONT.map((r, i) => { const n = Math.min(4, S.front[r.id] || 0); return `<button type="button" class="sd-st${n > 3 ? " gold" : n ? "" : " dim"}" data-f="${r.id}" style="left:${12 + i * 15.2}%;top:${[30, 62, 14, 74, 24, 56][i]}%;--k:${i * -.7}s" title="${r.name}" aria-label="${r.name}, ${n} tappe su 4"><i>${r.pic}</i></button>`; }).join("");
    $("#sdDeco").innerHTML = `<div class="sd-sky"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${stars}${aperti}</div><div class="sd-meadow">${men}</div>`
      + (VE >= 0 && VE < S.era ? `<button type="button" class="sd-back glass" id="sdBack"><span>Stai guardando ${ERAS[e].name === "Oggi" ? "Oggi" : "l" + (/^[AEIOU]/.test(ERAS[e].name) ? "'" : "a ") + ERAS[e].name}</span><b>Torna al presente →</b></button>` : "");
    if (fresh.length) SFX && setTimeout(() => box.querySelectorAll(".sd-st.new").forEach(b => b.classList.remove("new")), 2400);
  }
  function viewEra(i) { VE = i >= S.era ? -1 : i; sceneKey = ""; drawScene(); renderLists(); }
  function openEnc(id) {
    if (box.classList.contains("min")) setFold(false);
    $('#sdTabs [data-p="enc"]').click();
    const x = [...$("#sdEnc").children].find(c => c.dataset.id === id); if (!x) return;
    $("#sdEnc").querySelectorAll("details[open]").forEach(o => o !== x && (o.open = false));
    x.open = true; x.classList.remove("flash"); void x.offsetWidth; x.classList.add("flash");
    setTimeout(() => x.scrollIntoView({ block: "start", behavior: fxLevel() ? "smooth" : "auto" }), 60);
  }
  function openProd(id) {
    if (box.classList.contains("min")) setFold(false);
    $('#sdTabs [data-p="prod"]').click();
    const r = $(`#sdProd .sd-row[data-id="${id}"]`); if (!r) return;
    r.classList.remove("flash"); void r.offsetWidth; r.classList.add("flash");
    setTimeout(() => r.scrollIntoView({ block: "center", behavior: fxLevel() ? "smooth" : "auto" }), 60);
  }
  $("#sdDeco").addEventListener("click", e => { const fr = e.target.closest("[data-f]"); if (fr) { SFX("clic"); return ricerca(FRONT.find(r => r.id === fr.dataset.f)); } const st = e.target.closest(".sd-st[data-d]"), man = e.target.closest(".sd-man"), bk = e.target.closest("#sdBack");
    if (st) { SFX("clic"); openEnc(st.dataset.d); } else if (man) { SFX("clic"); openProd(man.dataset.p); } else if (bk) viewEra(-1); });
  $("#sdTime").addEventListener("click", e => { const b = e.target.closest("[data-e]"); if (b) { SFX("clic"); viewEra(+b.dataset.e); } });
  // la mucca degli altri giochi: Mimì in piedi (tema chiaro) o Mumù astronauta (tema scuro); muggisce al clic
  let cowCv = null, moo = 0;
  const POSE = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 };
  const FITS_COW = FITS.map((f, i) => Object.assign({}, f, { prop: null, id: "era" + i }));   // l'oggetto dell'era resta fermo: lo disegno a parte
  // premio di «Con le nostre zampe»: camice e occhialoni da laboratorio, in ogni era
  const SCIENZA = Object.assign({}, FITS_COW[5], { id: "scienza",
    headBack(c) { P(c, "M1.6 -4.8Q6 -6.6 9 -4.2", null, 2.6, INK); P(c, "M1.6 -4.8Q6 -6.6 9 -4.2", null, 1.6, "#c85a20"); },
    head(c) {
      P(c, "M-6.4 -3.6Q-2 -5.4 2.4 -4", null, 2.8, INK); P(c, "M-6.4 -3.6Q-2 -5.4 2.4 -4", null, 1.8, "#f0884a");
      E(c, 4.3, -2.8, 3.5, 3.1, LG(c, 1, -6, 7, 1, "#ffb27a", "#c85a20"), .6); E(c, 4.5, -2.8, 2.4, 2.1, LG(c, 2, -5, 7, 0, "rgba(190,240,255,.75)", "rgba(110,150,240,.45)"), .4, 0);
      P(c, "M3.2 -3.8L4.6 -4.6", null, .6, "rgba(255,255,255,.95)"); P(c, "M7.6 -3.4Q8.8 -3.9 9.6 -3.2", null, 1.2, "#c85a20"); } });
  const VESTE = e => pr("zampe") && S.camice ? SCIENZA : FITS_COW[e];
  // la mucca vive: pascola, si guarda intorno, va a usare l'oggetto dell'era e torna a brucare
  // l'oggetto sta a destra (x ≈ 36): per usarlo si ferma a distanza e lo guarda a testa alta; per brucare si sposta a sinistra e si gira
  const AI = { st: "idle", until: 0, x: 0, tx: 0, dir: 1, use: 0, act: 0, sky: 0, t0: 0, last: 0, moo: 0 };
  const MUS = [];   // le «μ» che escono quando muggisce, come nella home di MILKeX
  function doMoo(t) { moo = 1; MUS.push({ t0: t + 200, x: AI.x + AI.dir * 40, dir: AI.dir }); AI.moo = t + 9000 + Math.random() * 9000; }
  function think(t) {
    if (!AI.moo) AI.moo = t + 5000;
    if (t > AI.moo && AI.st !== "graze" && AI.sky < .3) doMoo(t);
    if (Math.abs(AI.tx - AI.x) > .3 || t < AI.until) return;
    const r = Math.random(), was = AI.st; AI.t0 = t;
    if (was !== "use" && r < .25) { AI.st = "use"; AI.tx = -13; AI.until = t + 4000 + Math.random() * 3000; }
    else if (r < .47) { AI.st = "graze"; AI.tx = -26 + Math.random() * 8; AI.until = t + 4000 + Math.random() * 4000; }
    else if (was !== "act" && r < .72) { AI.st = "act"; AI.tx = -30 + Math.random() * 3; AI.until = t + 5500 + Math.random() * 2500; }
    else if (was !== "sky" && r < .86) { AI.st = "sky"; AI.tx = AI.x; AI.until = t + 5000 + Math.random() * 3000; }
    else { AI.st = "idle"; AI.until = t + 2000 + Math.random() * 2000; if (Math.random() < .5) doMoo(t); }
  }
  // un'attività per ogni era, disegnata davanti al muso (x0 = punto davanti alla mucca, a = quanto è visibile, u = tempo in secondi)
  const star4 = (c, x, y, R) => { c.beginPath(); c.moveTo(x, y - R); c.quadraticCurveTo(x, y, x + R, y); c.quadraticCurveTo(x, y, x, y + R); c.quadraticCurveTo(x, y, x - R, y); c.quadraticCurveTo(x, y, x, y - R); c.fill(); };
  function eraAct(c, e, x0, a, u) {
    c.save(); c.globalAlpha = a; c.lineCap = "round"; c.lineJoin = "round"; c.translate(x0, 0); c.scale(1.7, 1.7); c.translate(-x0, 0);
    if (e === 0) {   // Preistoria: batte due selci e fa scintille
      const hit = (u * 1.6) % 1;
      c.fillStyle = "#8a7a6a"; c.beginPath(); c.ellipse(x0 - 1, -1.2, 2.2, 1.3, .3, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(x0 + 2.4 - Math.max(0, .3 - hit) * 6, -1.6, 1.8, 1.1, -.4, 0, 6.3); c.fill();
      if (hit < .45) for (let i = 0; i < 6; i++) { const g = hit / .45, an = -.4 - i * .45; c.globalAlpha = a * (1 - g); c.fillStyle = i % 2 ? "#ffb347" : "#ffe08a"; star4(c, x0 + Math.cos(an) * g * 9, -2 + Math.sin(an) * g * 9, .9); }
    } else if (e === 1) {   // Antichità: disegna nella sabbia il cerchio e il triangolo di Euclide
      const g = Math.min(1, (u % 6) / 3.5); c.strokeStyle = "#b08a52"; c.lineWidth = .6;
      c.save(); c.translate(x0 + 3, -1); c.scale(1, .32); c.beginPath(); c.arc(0, 0, 6, 0, 6.283 * g); c.stroke();
      if (g > .5) { const h = (g - .5) * 2; c.beginPath(); c.moveTo(-5.2, 3); c.lineTo(-5.2 + 5.2 * h, 3 - 9 * h); if (h > .99) { c.lineTo(5.2, 3); c.closePath(); } c.stroke(); } c.restore();
    } else if (e === 2) {   // Medioevo: le lettere del manoscritto volano via
      c.font = "italic 5px 'Latin Modern',Georgia,serif"; c.textAlign = "center"; c.fillStyle = "#6b4a2a";
      c.fillStyle = "#efe3c4"; c.fillRect(x0 - 3, -3.2, 7, 2.2); c.fillStyle = "#6b4a2a";
      for (let i = 0; i < 4; i++) { const k = (u * .5 + i / 4) % 1; c.globalAlpha = a * Math.sin(k * Math.PI); c.fillText("αβγδ"[i], x0 + 1 + Math.sin(k * 6 + i) * 3, -4 - k * 16); }
    } else if (e === 3) {   // Rivoluzione scientifica: la mela di Newton cade e rimbalza
      const k = (u % 3.2) / 3.2, y = k < .5 ? -34 + 33 * (k / .5) ** 2 : -1 - Math.abs(Math.sin((k - .5) * 9)) * 5 * (1 - k);
      c.fillStyle = "#d8402e"; c.beginPath(); c.arc(x0 + 2, y - 1.6, 1.8, 0, 6.3); c.fill(); c.strokeStyle = "#6b4426"; c.lineWidth = .4; c.beginPath(); c.moveTo(x0 + 2, y - 3.3); c.lineTo(x0 + 2.4, y - 4.4); c.stroke();
      c.fillStyle = "#5fa04a"; c.beginPath(); c.ellipse(x0 + 3.2, y - 4, 1, .5, -.5, 0, 6.3); c.fill();
    } else if (e === 4) {   // Ottocento: la pila di Volta fa scoccare le scintille
      c.fillStyle = "#b87333"; for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#c9c9c9" : "#b87333"; c.fillRect(x0 - 1.5, -1.2 - i * 1.3, 3, 1.1); }
      if ((u * 2.3) % 1 < .55) { c.strokeStyle = "#8fd3ff"; c.lineWidth = .5; c.beginPath(); let x = x0, y = -6.5; c.moveTo(x, y); for (let i = 0; i < 5; i++) { x += 1.2 + Math.random(); y -= 1.2 + Math.random() * 1.5; c.lineTo(x + (Math.random() - .5) * 2, y); } c.stroke(); }
    } else if (e === 5) {   // Novecento: un atomo che gira sopra la testa
      const cx = x0 - 2, cy = -22; c.strokeStyle = "#b18cff"; c.lineWidth = .4;
      for (let i = 0; i < 3; i++) { c.save(); c.translate(cx, cy); c.rotate(i * 1.05); c.beginPath(); c.ellipse(0, 0, 6, 2, 0, 0, 6.3); c.stroke(); const an = u * (2 + i) + i; c.fillStyle = i ? "#7b4fd6" : "#f0884a"; c.beginPath(); c.arc(Math.cos(an) * 6, Math.sin(an) * 2, .7, 0, 6.3); c.fill(); c.restore(); }
      c.fillStyle = "#f0884a"; c.beginPath(); c.arc(cx, cy, 1.1, 0, 6.3); c.fill();
    } else {   // Oggi: zeri e uni che salgono da un piccolo computer
      c.fillStyle = "#2a2236"; c.fillRect(x0 - 3, -4.4, 6.4, 4); c.fillStyle = "#7cf0b8"; c.fillRect(x0 - 2.4, -3.8, 5.2, 2.8); c.fillStyle = "#2a2236"; c.fillRect(x0 - 3.6, -.5, 7.6, .7);
      c.font = "4px ui-monospace,monospace"; c.textAlign = "center";
      for (let i = 0; i < 5; i++) { const k = (u * .45 + i / 5) % 1; c.globalAlpha = a * Math.sin(k * Math.PI); c.fillStyle = i % 2 ? "#7cf0b8" : "#b18cff"; c.fillText(i % 3 ? "1" : "0", x0 + 1 + Math.sin(i * 2.4) * 4, -6 - k * 16); }
    }
    c.restore();
  }
  const ease = (v, to, dt, ms) => v + (to - v) * Math.min(1, dt / ms);
  // sul telefono la mucca vestita cambia posa circa 15 volte al secondo (SLOW0, in milk-cow.js): se sta ferma sul posto è inutile ridisegnarla di più
  const COARSE = matchMedia("(pointer:coarse)").matches, ferma = () => COARSE && Math.abs(AI.tx - AI.x) <= .3 && !MUS.length && AI.use < .05 && AI.act < .03 && AI.sky < .03 && moo <= 0; let misR = null, misT = -1e9;
  function paintCow(t) {
    if (!cowCv || !window.MX_COW) return;
    if (t - misT > 300 || !misR || !misR.width || misR.cv !== cowCv) { const q = cowCv.getBoundingClientRect(); misR = { width: q.width, height: q.height, off: cowCv.offsetWidth, cv: cowCv }; misT = t; } const r = misR, dpr = Math.min(window.MX_ECO.on() ? 1.5 : 2.5, devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (!w) return;
    if (cowCv.width !== w || cowCv.height !== h) { cowCv.width = w; cowCv.height = h; }
    const dt = Math.min(100, t - (AI.last || t)); AI.last = t;
    const lv = fxLevel(), still = lv === 0;
    if (lv === 1 && t - (paintCow.l || 0) < 58) return; paintCow.l = t;   // effetti ridotti: la mucca si muove a 15 fotogrammi al secondo
    if (!still) think(t);
    const moving = !still && Math.abs(AI.tx - AI.x) > .3;
    if (moving) { const sg = Math.sign(AI.tx - AI.x); AI.dir = sg; AI.x += sg * Math.min(Math.abs(AI.tx - AI.x), dt * .006); POSE.p += dt * .011; }
    else if (AI.st === "use" || AI.st === "act") AI.dir = 1;
    else if (AI.st === "graze") AI.dir = -1;
    const using = !moving && AI.st === "use", acting = !moving && AI.st === "act", sky = !moving && AI.st === "sky";
    POSE.walk = ease(POSE.walk, moving ? 1 : 0, dt, 180);
    POSE.graze = ease(POSE.graze, moving ? 0 : AI.st === "graze" ? 1 : acting ? .25 : 0, dt, 450);
    POSE.closed = sky && ((t - AI.t0) % 3800) < 140 ? 1 : 0;
    AI.act = ease(AI.act, acting ? 1 : 0, dt, 500); AI.sky = ease(AI.sky, sky ? 1 : 0, dt, 700);
    POSE.chew = !moving && AI.st === "graze" ? 1 : 0;
    AI.use = ease(AI.use, using ? 1 : 0, dt, 400);
    const E = 140 * r.width / (r.off || r.width) * dpr, c = cowCv.getContext("2d"), k = (w - 2 * E) / 96;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(k, 0, 0, k, E + 48 * k, E + 60 * k);
    moo = Math.max(0, moo - .06); POSE.moo = Math.sin(Math.min(1, moo) * Math.PI);
    c.save(); c.translate(AI.x, 0); if (AI.dir < 0) c.scale(-1, 1);
    window.MX_COW.draw(c, t, POSE, false, KX ? KX.fit("sid", VESTE(vEra())) : VESTE(vEra()));
    c.restore();
    c.save(); FITS[vEra()].prop(c, t, -24); c.restore();
    // mentre usa l'oggetto le vengono le idee: scintille che salgono
    if (AI.use > .05) for (let i = 0; i < 4; i++) {
      const u = ((t / 1300) + i / 4) % 1, x = 33.4 + Math.sin(i * 2.1 + u * 5) * 4, y = -16 - u * 22;
      c.globalAlpha = AI.use * Math.sin(u * Math.PI); c.fillStyle = i % 2 ? "#f0884a" : "#7b4fd6";
      c.beginPath(); const R = 1.3 - u * .5; c.moveTo(x, y - R); c.quadraticCurveTo(x, y, x + R, y); c.quadraticCurveTo(x, y, x, y + R); c.quadraticCurveTo(x, y, x - R, y); c.quadraticCurveTo(x, y, x, y - R); c.fill();
    }
    c.globalAlpha = 1;
    if (AI.act > .03) eraAct(c, vEra(), AI.x + 44, AI.act, (t - AI.t0) / 1000);
    if (AI.sky > .03) for (let i = 0; i < 6; i++) {   // sdraiata a guardare il cielo: le stelle brillano sopra di lei
      const k = Math.sin(t / 600 + i * 1.7); c.globalAlpha = AI.sky * (.35 + .65 * Math.max(0, k)); c.fillStyle = i % 2 ? "#ffe08a" : "#c4a8ff";
      star4(c, AI.x + 6 + i * 7.5, -62 - (i * 37 % 11), .8 + Math.max(0, k) * .7);
    }
    c.globalAlpha = 1;
    for (let k = MUS.length - 1; k >= 0; k--) {   // μ che sale e svanisce
      const m = MUS[k], g = (t - m.t0) / 2200; if (g >= 1) { MUS.splice(k, 1); continue; } if (g < 0) continue;
      c.save(); c.globalAlpha = Math.sin(g * Math.PI) * .85; c.fillStyle = "#7b4fd6"; c.font = `italic ${7 + g * 6}px 'Latin Modern',Georgia,serif`; c.textAlign = "center";
      const lo = -E / k - 48 + 8, hi = (w - E) / k - 48 - 8;   /* resta dentro la tela, che altrimenti la taglia */
      c.fillText("μ", Math.min(hi, Math.max(lo, m.x + m.dir * (4 + g * 9))), Math.max(-E / k - 60 + 10, -50 - g * 18)); c.restore();
    }
  }

  // acquisti multipli: quanti se ne comprano e quanto costano (serie geometrica dei costi ×1,15)
  const howMany = p => { const c0 = cost(p); if (S.bm !== "max") return S.bm || 1;
    return Math.max(1, Math.floor(Math.log(S.ideas * .15 / c0 + 1) / Math.log(1.15))); };
  const costN = (p, n) => Math.ceil(cost(p) * (Math.pow(1.15, n) - 1) / .15);

  const unlocked = d => d.era <= S.era && (!d.rare || S.runs >= 1) && d.req.every(r => S.disc[r]);
  // albero: in ogni era la profondità è la catena più lunga di requisiti della stessa era
  // posizioni dell'albero calcolate una volta per tutte: nessun ramo incrocia un altro o passa sopra una scoperta [x, riga]
  const TREE = {"fuoco":[220,1],"pietra":[110,0],"luna":[220,2],"agri":[110,1],"ruota":[110,2],"scrittura":[165,3],"babi":[275,0],"ippo":[110,0],"pita":[275,1],"atomi":[275,2],"euclide":[165,2],"archi":[220,3],"erato":[110,3],"tolomeo":[165,4],"zero":[55,1],"sapienza":[275,2],"bussola":[165,0],"polvere":[275,5],"algebra":[55,2],"ottica":[275,3],"canone":[165,3],"orologio":[165,1],"fibonacci":[55,3],"occhiali":[220,4],"impeto":[55,4],"stampa":[110,5],"copernico":[165,0],"vesalio":[275,0],"cartesio":[55,3],"tycho":[110,1],"galileo":[220,2],"harvey":[275,1],"calcolo":[55,4],"keplero":[110,2],"torricelli":[220,4],"linneo":[275,5],"newton":[165,3],"lavoisier":[165,5],"volta":[55,0],"dalton":[275,3],"carnot":[275,0],"pasteur":[55,3],"darwin":[165,0],"faraday":[55,1],"mendel":[165,1],"mendeleev":[275,4],"boltzmann":[275,1],"maxwell":[110,2],"michelson":[165,3],"raggix":[110,4],"elettrone":[165,5],"planck":[55,0],"ristretta":[165,1],"rutherford":[275,0],"penicillina":[55,4],"turing":[275,5],"bohr":[55,1],"generale":[165,2],"fissione":[275,3],"dna":[55,5],"quantistica":[55,2],"hubble":[165,3],"transistor":[55,3],"apollo":[165,4],"web":[165,6],"esopianeti":[55,0],"oscura":[275,0],"genoma":[165,0],"higgs":[55,1],"crispr":[165,1],"onde":[275,1],"quantico":[55,2],"buconero":[275,3],"mrna":[220,2],"alphafold":[110,3],"webb":[275,4],"prossimo":[165,5]};
  // altezza di un nodo dell'albero: cerchio + nome (a capo a 104px) + costo
  let nhCtx;
  function nodeH(d) {
    nhCtx = nhCtx || document.createElement("canvas").getContext("2d"); nhCtx.font = '500 12px "Geist", system-ui, sans-serif';
    let n = 1, line = "";
    for (const w of d.name.split(" ")) { const t = line ? line + " " + w : w; if (line && nhCtx.measureText(t).width > 104) { n++; line = w; } else line = t; }
    return 54 + 5 + n * 14.4 + 5 + 13 + 4;
  }
  // con l'albero visibile, i rami partono dall'altezza vera di ogni nodo (nome e costo possono andare a capo)
  function fixLines() {
    box.querySelectorAll("#sdDisc .sd-tree").forEach(t => {
      const N = {}; t.querySelectorAll(".sd-node").forEach(n => N[n.dataset.id] = n);
      t.querySelectorAll("svg.ln path[data-r]").forEach(p => {
        const a = N[p.dataset.r], b = N[p.dataset.d]; if (!a || !b || !a.offsetHeight) return;
        const ax = parseFloat(a.style.left), bx = parseFloat(b.style.left), y0 = a.offsetTop + a.offsetHeight + 4, y1 = b.offsetTop, my = (y0 + y1) / 2;
        p.setAttribute("d", `M${ax} ${y0}C${ax} ${my} ${bx} ${my} ${bx} ${y1}`);
      });
    });
  }
  function treeLayout(list) {
    if (list.every(x => TREE[x.id])) { const pos = {}; let n = 0; list.forEach(x => { pos[x.id] = { x: TREE[x.id][0], y: 14 + TREE[x.id][1] * 120 }; n = Math.max(n, TREE[x.id][1] + 1); }); return { pos, W: 330, H: n * 120 }; }
    const dep = {}; const D = x => dep[x.id] ?? (dep[x.id] = Math.max(0, ...x.req.filter(r => DBY[r].era === x.era).map(r => D(DBY[r]) + 1)));
    list.forEach(D);
    const lv = []; list.forEach(x => (lv[dep[x.id]] = lv[dep[x.id]] || []).push(x));
    // al massimo 3 nodi per riga (le etichette larghe 104px non si toccano); ogni riga è ordinata
    // secondo la posizione media dei genitori, così i rami non si incrociano
    const W = 330, RH = 120, MAX = 3, pos = {}, rows = [];
    lv.forEach(r => {
      const bx = x => { const ps = x.req.filter(q => pos[q]); return ps.length ? ps.reduce((a, q) => a + pos[q].x, 0) / ps.length : W / 2; };
      r.sort((a, b) => bx(a) - bx(b));
      for (let k = 0; k < r.length; k += MAX) {
        const c = r.slice(k, k + MAX), i = rows.length; rows.push(c);
        c.forEach((x, j) => { pos[x.id] = { x: W * (j + .5) / c.length, y: 14 + i * RH }; });
      }
    });
    return { pos, W, H: rows.length * RH };
  }
  const COME = () => mod("zampe") ? ": fai l'esperimento per scoprirla" : ": rispondi alla domanda per scoprirla";
  const saputa = d => !mod("zampe") && tr("r3") && !!S.gold[d.id];
  // la Frontiera nell'elenco delle scoperte: un problema per riga, con le sue quattro tappe
  function frontiera() {
    const h = document.createElement("div"); h.className = "sd-era-h"; h.innerHTML = `${ERAS[7].name}<span>${tappe()} tappe su ${NTAPPE}</span>`;
    const p = document.createElement("p"); p.className = "sd-fp"; p.textContent = "Problemi ancora aperti. Non si risolvono qui, ma ogni tappa finanziata resta per sempre, anche nelle storie dopo, e fa crescere la produzione del 10%.";
    return [h, p, ...FRONT.map(r => { const n = Math.min(4, S.front[r.id] || 0), b = document.createElement("button"); b.type = "button"; b.className = "sd-row sd-fr" + (n > 3 ? " fatta" : chiusa(r) ? " fatta attesa" : ""); b.dataset.f = r.id;
      b.innerHTML = `<span class="ic">${r.pic}</span><b>${r.name}</b><span class="tp" aria-label="${n} tappe su 4">${[0, 1, 2, 3].map(i => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span><small>${n > 3 ? "Fin qui siamo arrivati" : chiusa(r) ? `Prossima tappa dopo ${chiusa(r)} storie finite` : "Prossima tappa: " + r.t[n][0]}</small>${n > 3 || chiusa(r) ? "" : '<span class="c"></span><span class="pr"></span>'}`;
      b.onclick = () => ricerca(r); return b; })];
  }
  function ricerca(r) {
    const n = Math.min(4, S.front[r.id] || 0), c = fcost(r), w = (S.wait["f:" + r.id] || 0) - Date.now(), ch = chiusa(r), ok = n < 4 && !ch && S.ideas >= c && w <= 0;
    const m = modal(`<div class="big">${r.pic}</div><div class="k">Problema aperto · ${n} tappe su 4</div><h3>${r.name}</h3><p><b>Che cosa si sa.</b> ${r.sa}</p><p><b>Che cosa non si sa.</b> ${r.no}</p>
      ${n ? `<div class="sd-tp">${r.t.slice(0, n).map(([t, q]) => `<details><summary>${t}</summary><p>${q[2]}</p></details>`).join("")}</div>` : ""}
      ${n < 4 ? `<p class="q">Prossima tappa: ${r.t[n][0]}</p>${ch ? `<p>Si apre dopo ${ch} storie finite. Ora sono ${finite()}.</p>` : ""}` : ""}<div class="sd-acts"><button class="sd-btn" type="button" data-a="no" style="background:none;color:var(--mut);box-shadow:none">Chiudi</button>${n < 4 && !ch ? `<button class="sd-btn" type="button" data-a="go" ${ok ? "" : "disabled"}>${w > 0 ? "Riprova fra " + Math.ceil(w / 1000) + " s" : (ok ? "Finanzia" : "Servono") + " · " + fmt(c)}</button>` : ""}</div>`);
    m.querySelector('[data-a="no"]').onclick = () => m.remove();
    const g = m.querySelector('[data-a="go"]'); if (g) g.onclick = () => {
      m.remove(); const [t, q] = r.t[n], k = modal(`<div class="big">${r.pic}</div><div class="k">${r.name} · tappa ${n + 1} di 4</div><h3>${t}</h3>`);
      question(k, r, ok => { k.remove(); if ((S.front[r.id] || 0) !== n || S.ideas < c) return;
        if (!ok) return sbaglio("f:" + r.id);
        S.ideas -= c; S.front[r.id] = n + 1; delete S.wait["f:" + r.id]; save(); renderLists(); tickUi(); const mu = muu(n > 2 ? 80 : 30), tutte = tappe() === NTAPPE; SFX("record");
        const f = modal(tutte ? `<div class="big">∞</div><div class="k">Frontiera · tutte le tappe</div><h3>Fin qui siamo arrivati</h3><p>Hai portato i sei problemi fino al punto in cui è ferma la scienza vera. Da qui nessuno conosce la risposta.</p><p>La prossima tappa la scrive chi studia adesso. Anche tu, magari.</p>${muuTx(mu + muu(500))}<div class="sd-acts"><button class="sd-btn" type="button">Torna al presente</button></div>`
          : `<div class="big">${r.pic}</div><div class="k">Tappa finanziata</div><h3>${t}</h3><p>${n > 2 ? r.no + " Le altre tappe non sono ancora state scritte." : "Il problema resta aperto, ma ora se ne sa di più."}</p><span class="eff">effetto · tutta la produzione +10%, per sempre</span>${muuTx(mu)}<div class="sd-acts"><button class="sd-btn" type="button">Avanti</button></div>`);
        f.querySelector(".sd-btn").onclick = () => f.remove(); }, q); };
  }
  // risposta sbagliata: di solito si aspetta un po' prima di riprovare
  function sbaglio(id) { if (mod("esame")) S.ideas *= .5; S.wait[id] = Date.now() + (pr("esame") ? 0 : 20000); save(); tickUi(); }
  function albero() {
    const m = modal(`<div></div>`); m.classList.add("sd-alb"); const di = () => {
      const lib = liberi();
      m.firstChild.innerHTML = `<div class="k">Albero dei Muubel</div><h3>${lib} da spendere</h3><p>Hai ${S.nobel} Premi Muubel. Il +10% di ognuno resta anche quando lo spendi, e quello che compri vale per sempre.</p><div class="sd-rami">${ALBERO.map(([n, s, l]) => `<section><h4>${n}<small>${s}</small></h4>${l.map(([id, t, d], i) => { const ha = tr(id), si = !ha && (!i || tr(l[i - 1][0])); return `<button type="button" data-t="${id}" class="${ha ? "ha" : si ? "si" : ""}" ${si && lib >= AC[i] ? "" : "disabled"}><b>${t}</b><span>${d}</span><em>${ha ? "Preso" : AC[i] + " Muubel"}</em></button>`; }).join("")}</section>`).join("")}</div><div class="sd-acts"><button class="sd-btn" type="button" data-a="no">Chiudi</button></div>`;
      m.querySelector('[data-a="no"]').onclick = () => m.remove(); };
    di(); m.setAttribute("aria-label", "Albero dei Muubel");
    m.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b || b.disabled) return; const y = m.firstChild.scrollTop; S.tree[b.dataset.t] = 1; SFX("record"); save(); di(); m.firstChild.scrollTop = y; renderLists(); tickUi(); });
  }
  function renderLists() {
    const era = ERAS[S.era];
    const inEra = DISC.filter(d => d.era === S.era && !d.rare), frac = inEra.length ? inEra.filter(d => S.disc[d.id]).length / inEra.length : 0;
    $("#sdTime").innerHTML = TIMELINE.slice(0, S.runs || S.era > 5 ? 8 : 7).map((n, i) => (i ? `<span class="ln"><b style="width:${i <= S.era ? 100 : i === S.era + 1 ? Math.round(frac * 100) : 0}%"></b></span>` : "") +
      (i <= S.era ? `<button type="button" data-e="${i}" class="e ${i < S.era ? "done" : "now"}${i === vEra() && VE >= 0 ? " view" : ""}" title="${i === S.era ? era.when + " · l'era di adesso" : "Torna a guardare " + n}"><i></i>${n}<small>${YEARS[i]}</small></button>`
        : `<span class="e lock"><i></i>${n}<small>${YEARS[i]}</small></span>`)).join("");
    box.querySelectorAll("#sdBm button").forEach(b => b.classList.toggle("on", String(S.bm || 1) === b.dataset.m));
    const prods = PRODUCERS.filter(p => p.era <= S.era).reverse(), m = mult();   // i più recenti in cima
    const rows = prods.map(p => {
      const b = document.createElement("button"); b.className = "sd-row"; b.dataset.id = p.id; b.type = "button";
      const each = p.rate * (m[p.id] || 1) * m.all, al = altra(p);
      b.innerHTML = `<span class="ic">${PIC[p.id] || "?"}</span><b>${p.name}</b><span class="n">${S.own[p.id] || 0}</span><small>${al ? `in questa storia hai scelto: ${al.name}` : `${p.desc} · <var>Ṗ</var> = ${fmt(each)} s⁻¹`}</small><span class="c"></span><span class="pr"></span>`;
      b.onclick = () => buy(p); return b; });
    const nx = PRODUCERS.find(p => p.era === S.era + 1);   // il prossimo studioso, ancora da sbloccare
    if (nx) { const b = document.createElement("div"); b.className = "sd-row next"; b.innerHTML = `<span class="ic">?</span><b>${nx.name}</b><small>arriva con l'era successiva</small>`; rows.unshift(b); }
    if (S.mod && SBY[S.mod]) { const s = SBY[S.mod], b = document.createElement("div"); b.className = "sd-storia"; b.innerHTML = `<b>${s.n}</b><p>${s.r}</p><p>Premio al Prossimo passo: ${s.p[0].toLowerCase() + s.p.slice(1)}</p>`; rows.unshift(b); }
    $("#sdProd").replaceChildren(...rows);
    $("#sdOwn").innerHTML = "<var>N</var> = " + PRODUCERS.reduce((a, p) => a + (S.own[p.id] || 0), 0) + " al lavoro";
    // albero delle scoperte, un blocco per era (dalla più recente)
    const parts = [];
    if (S.era > 6) parts.push(...frontiera());
    for (let e = Math.min(6, S.era); e >= 0; e--) {
      const list = DISC.filter(d => d.era === e && !d.rare), L = treeLayout(list);
      const h = document.createElement("div"); h.className = "sd-era-h"; h.innerHTML = `${ERAS[e].name}<span>${ERAS[e].when}</span>`;
      const t = document.createElement("div"); t.className = "sd-tree"; t.style.width = L.W + "px"; t.style.height = L.H + "px";
      // il ramo parte da sotto il nome e il costo della scoperta, non dal cerchio (così non li attraversa)
      const lines = list.flatMap(d => d.req.filter(r => DBY[r].era === e).map(r => { const a = L.pos[r], b = L.pos[d.id], y0 = a.y + nodeH(DBY[r]), my = (y0 + b.y) / 2;
        return `<path data-r="${r}" data-d="${d.id}" class="${S.disc[r] ? "on" : ""}" d="M${a.x} ${y0}C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}"/>`; })).join("");
      t.innerHTML = `<svg class="ln" width="${L.W}" height="${L.H}"><defs><linearGradient id="sdTreeG"><stop offset="0" stop-color="#7b4fd6"/><stop offset="1" stop-color="#f0884a"/></linearGradient></defs>${lines}</svg>`;
      for (const d of list) {
        const done = !!S.disc[d.id], open = unlocked(d), n = document.createElement("button"); n.type = "button"; n.dataset.id = d.id;
        n.className = "sd-node " + (done ? "done" : open ? "open" : "lock"); n.style.left = L.pos[d.id].x + "px"; n.style.top = L.pos[d.id].y + "px";
        const need = d.req.filter(r => !S.disc[r]).map(r => DBY[r].name).join(", ");
        n.title = done ? d.name + " · " + d.year : open ? d.name + (saputa(d) ? ": la sai già, basta comprarla" : COME()) : "Serve: " + need;
        n.innerHTML = `<span class="o">${done ? PIC[d.id] || "✓" : open ? PIC[d.id] || "?" : "?"}</span><b>${d.name}</b><small>${done ? d.year : fmt(dcost(d))}</small>`;
        n.onclick = () => done ? showCard(d) : open && ask(d); t.append(n);
      }
      parts.push(h, t);
      // la scoperta rara dell'era, sotto l'albero
      const rd = DISC.find(d => d.era === e && d.rare);
      if (rd) { const done = !!S.disc[rd.id], open = unlocked(rd), w = document.createElement("div"); w.className = "sd-rare";
        const n = document.createElement("button"); n.type = "button"; n.dataset.id = rd.id; n.className = "sd-node rare " + (done ? "done" : open ? "open" : "lock");
        n.title = done ? rd.name + " · " + rd.year : open ? rd.name + COME() : "Si sblocca dalla seconda storia, ricominciando con i Premi Muubel";
        n.innerHTML = `<span class="o">${done || open ? PIC[rd.id] : "?"}</span><b>${done || open ? rd.name : "Scoperta rara"}</b><small>${done ? rd.year : open ? fmt(dcost(rd)) : "dalla seconda storia"}</small>`;
        n.onclick = () => done ? showCard(rd) : open && ask(rd);
        w.innerHTML = `<span class="k">Scoperta rara · produzione ×1,5</span>`; w.append(n); parts.push(w); }
    }
    $("#sdDisc").replaceChildren(...parts); fixLines();
    $("#sdDc").innerHTML = "<var>n</var> = " + DISC.filter(d => S.disc[d.id]).length + "/" + DISC.length + " scoperte";
    const got = DISC.filter(d => S.seen[d.id]);
    $("#sdEnc").replaceChildren(...(got.length ? got.map(d => { const x = document.createElement("details"); x.dataset.id = d.id; if (S.gold[d.id]) x.className = "gold"; x.innerHTML = `<summary><i>${PIC[d.id] || ""}</i>${d.name}${d.rare ? '<em class="sd-tag">rara</em>' : ""}<small>${d.year}</small></summary>${fig(d)}<p>${d.card}</p>${WIKI[d.id] ? `<a class="sd-wiki" href="https://it.wikipedia.org/wiki/${encodeURIComponent(WIKI[d.id].replace(/ /g, "_"))}" target="_blank" rel="noopener">Approfondisci su Wikipedia<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 2.5h5v5M9.5 2.5l-7 7"/></svg></a>` : ""}`; return x; })
      : [Object.assign(document.createElement("p"), { className: "sd-empty", textContent: "Le scoperte che fai finiscono qui, con la loro storia." })]));
  }

  // la medaglia del Nobel: oro, bordo rialzato, una mu greca in rilievo al posto di Alfred Nobel
  function medalSvg(uid) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
      <radialGradient id="mg${uid}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff4c2"/><stop offset=".35" stop-color="#f4cf63"/><stop offset=".75" stop-color="#c8922a"/><stop offset="1" stop-color="#8a5c12"/></radialGradient>
      <linearGradient id="mr${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".45" stop-color="#d9a640"/><stop offset="1" stop-color="#7a500e"/></linearGradient>
      <linearGradient id="mp${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#e2b04a"/><stop offset="1" stop-color="#a87418"/></linearGradient>
      <path id="mt${uid}" d="M17 54A33 33 0 0 1 83 54"/><path id="mb${uid}" d="M14 50A36 36 0 0 0 86 50"/></defs>
      <circle cx="50" cy="50" r="48" fill="url(#mr${uid})"/><circle cx="50" cy="50" r="42.5" fill="url(#mg${uid})"/>
      <circle cx="50" cy="50" r="42.5" fill="none" stroke="#7a500e" stroke-opacity=".45" stroke-width="1"/><circle cx="50" cy="50" r="47.2" fill="none" stroke="#fff6cf" stroke-opacity=".6" stroke-width=".8"/>
      <g fill="#8a5c12" fill-opacity=".85" font-family="Georgia,'Latin Modern',serif" font-size="6.4" letter-spacing=".9"><text><textPath href="#mt${uid}" startOffset="50%" text-anchor="middle">PRAEMIUM · MUUBEL</textPath></text>
      <text font-size="4.6" letter-spacing=".5"><textPath href="#mb${uid}" startOffset="50%" text-anchor="middle">MIMÌ · ET · MUMÙ · MMXXVI</textPath></text></g>
      <text x="50.5" y="58" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-size="50" fill="#7a500e" fill-opacity=".45" transform="translate(1.2 1.6)">μ</text>
      <text x="50.5" y="58" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-size="50" fill="url(#mp${uid})" stroke="#7a500e" stroke-opacity=".6" stroke-width=".9" stroke-linejoin="round">μ</text>
      <path d="M22 30A33 33 0 0 1 46 17" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
  function placeMedal() {
    const md = $("#sdMedal"), on = S.nobel > 0; if (md.hidden === on) md.hidden = !on; if (!on) return;
    const k = S.nobel + "|" + dark(); if (md.dataset.k !== k) { md.dataset.k = k; md.innerHTML = medalSvg("s") + `<span><b>${S.nobel}</b> Premi Muubel</span>`; md.title = "I tuoi Premi Muubel: tocca per i dettagli"; }
    const c = box.querySelector(".sd-count"); md.style.top = (c.offsetTop + c.offsetHeight + 10) + "px"; md.style.left = c.offsetLeft + "px";
  }
  function nobelCard() {
    const gold = Object.keys(S.gold).length, rare = DISC.filter(d => d.rare && (S.disc[d.id] || S.seen[d.id])).length, row = (b, t) => `<div><b>${b}</b><span>${t}</span></div>`;
    const m = modal(`<div class="sd-mbig">${medalSvg("m")}</div><div class="k">Premi Muubel</div><h3>${S.nobel} Premi Muubel</h3>
      <p>Il Premio Muubel è il Nobel di Mimì e Mumù. Li hai vinti attraversando la storia della scienza ${S.runs === 1 ? "una volta" : S.runs + " volte"}, dalla Preistoria a oggi: ogni Muubel viene dalle intuizioni di tutte le tue storie, e ognuno rende tutta la produzione più veloce del 10%.</p>
      <div class="sd-acts sd-al"><button class="sd-btn" type="button" data-a="alb">Albero dei Muubel · ${liberi()} da spendere</button></div>
      <div class="sd-stats sd-mst">${row(S.runs, S.runs === 1 ? "storia completata" : "storie completate")}${row(fmt(S.past + S.total), "intuizioni in tutte le storie")}
        ${row("×" + (1 + .1 * S.nobel).toFixed(1).replace(".", ","), "produzione grazie ai Muubel")}${row(Object.keys(S.seen).length + " / " + DISC.length, "voci nell'Enciclopedia")}
        ${row(gold, gold === 1 ? "stella d'oro" : "stelle d'oro")}${row(rare + " / " + DISC.filter(d => d.rare).length, "scoperte rare")}${row(S.quiz.ok, "risposte giuste")}${row(S.clicks.toLocaleString("it-IT"), "clic")}</div>
      <div class="k" style="margin-top:18px">Il modello: i veri Premi Nobel</div>
      ${fig({ id: "nobel" })}
      <p>Alfred Nobel, il chimico svedese che inventò la dinamite, lasciò nel testamento del 1895 quasi tutto il suo patrimonio per premiare ogni anno chi avesse portato «il più grande beneficio all'umanità». I premi si assegnano dal 1901 per la fisica, la chimica, la medicina, la letteratura e la pace; dal 1969 c'è anche quello per l'economia.</p>
      <p>Ogni vincitore riceve un diploma, un premio in denaro e una medaglia d'oro con il profilo di Nobel, consegnata a Stoccolma (a Oslo quella per la pace) il 10 dicembre, anniversario della sua morte.</p>
      <a class="sd-wiki" href="https://it.wikipedia.org/wiki/Premio_Nobel" target="_blank" rel="noopener">Approfondisci su Wikipedia<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 2.5h5v5M9.5 2.5l-7 7"/></svg></a>
      <div class="sd-acts"><button class="sd-btn" type="button">Chiudi</button></div>`);
    m.querySelector(".sd-acts:not(.sd-al) .sd-btn").onclick = () => m.remove(); m.querySelector('[data-a="alb"]').onclick = () => { m.remove(); albero(); };
  }
  $("#sdMedal").addEventListener("click", () => { SFX("clic"); nobelCard(); });
  function tickUi() {
    drawDeco(); placeMedal();
    $("#sdIdeas").innerHTML = fmt(S.ideas) + "<small>intuizioni</small>";
    $("#sdRate").innerHTML = `<var>dI/dt</var> = <em>${fmt(rate())}</em> s⁻¹ · <var>ΔI</var><sub>clic</sub> = <em>${fmt(clickVal())}</em>`;
    const bo = $("#sdBoost"); bo.hidden = !boostOn(); $("#sdPod").classList.toggle("boost", boostOn()); if (boostOn()) bo.textContent = `Eureka ×${EUX()} · ` + Math.ceil((S.boost - Date.now()) / 1000) + " s";
    const pct = c => Math.min(100, S.ideas / c * 100).toFixed(1) + "%";
    box.querySelectorAll("#sdProd .sd-row[data-id]").forEach(b => { const p = PBY[b.dataset.id], n = howMany(p), c = costN(p, n), ok = S.ideas >= c && !altra(p); b.disabled = !ok;
      const el = b.querySelector(".c"); el.classList.toggle("no", !ok); el.innerHTML = (n > 1 ? "×" + n + " · " : "") + "<var>c</var> = " + fmt(c); b.querySelector(".pr").style.width = pct(c); });
    let ready = false;
    box.querySelectorAll("#sdDisc .sd-fr:not(.fatta)").forEach(b => { const r = FRONT.find(x => x.id === b.dataset.f), c = fcost(r), ok = S.ideas >= c && !((S.wait["f:" + r.id] || 0) > Date.now()), el = b.querySelector(".c"); ready = ready || ok; el.classList.toggle("no", !ok); el.innerHTML = "<var>c</var> = " + fmt(c); b.querySelector(".pr").style.width = pct(c); });
    box.querySelectorAll("#sdDisc .sd-node.open").forEach(n => { const d = DBY[n.dataset.id];
      const w = (S.wait[d.id] || 0) - Date.now(), ok = S.ideas >= dcost(d) && w <= 0; ready = ready || ok;
      n.classList.toggle("ready", ok); n.querySelector(".o").style.setProperty("--p", pct(dcost(d)));
      n.querySelector("small").textContent = w > 0 ? "riprova tra " + Math.ceil(w / 1000) + " s" : fmt(dcost(d)); });
    const tb = box.querySelector('#sdTabs [data-p="disc"]'); if (!!tb.querySelector(".dot") !== ready) tb.innerHTML = "Scoperte" + (ready ? '<span class="dot"></span>' : "");
    const g = nobelGain(), nb = $("#sdNobel"), show = S.nobel > 0 || S.era >= 4 || g > 0, lib = liberi(), key = [show, S.nobel, g, lib, S.mod, Object.keys(S.premi).length, S.camice].join();
    if (nb.dataset.k !== key) { nb.dataset.k = key; nb.hidden = !show;
      nb.innerHTML = `<div class="nb"><span class="big">M</span><div><b>${S.nobel} Premi Muubel</b><small>produzione ×${(1 + .1 * S.nobel).toFixed(1).replace(".", ",")} · ricominciando ne ricevi ${g}</small></div></div><button class="sd-btn" type="button" ${g ? "" : "disabled"}>Ricomincia la storia</button>${S.nobel ? `<button class="sd-btn sd-b2" type="button">Albero dei Muubel · ${lib} da spendere</button>` : ""}
        ${S.runs ? `<div class="sd-pre"><b>Storie alternative</b>${STORIE.map(s => `<p class="${pr(s.id) ? "ok" : ""}"><i>${pr(s.id) ? s.pic : "?"}</i><span>${s.n}<small>${pr(s.id) ? s.p : S.mod === s.id ? "la stai giocando" : "non ancora finita"}</small></span>${s.id === "zampe" && pr("zampe") ? `<button class="sd-ve" type="button" aria-pressed="${!!S.camice}">${S.camice ? "Togli il camice" : "Metti il camice"}</button>` : ""}</p>`).join("")}</div>` : ""}`;
      nb.querySelector("button").onclick = () => rebirth(false); const ve = nb.querySelector(".sd-ve"); if (ve) ve.onclick = () => { SFX("clic"); S.camice = S.camice ? 0 : 1; save(); tickUi(); }; const b2 = nb.querySelector(".sd-b2"); if (b2) b2.onclick = () => { SFX("clic"); albero(); }; }
    const te = box.querySelector('#sdTabs [data-p="enc"]'), nuo = ALBERO.some(([, , l]) => { const i = l.findIndex(([id]) => !tr(id)); return i >= 0 && liberi() >= AC[i]; }); if (!!te.querySelector(".dot") !== nuo) te.innerHTML = "Enciclopedia" + (nuo ? '<span class="dot"></span>' : "");
    $("#sdStats").innerHTML = `<div><b>${fmt(S.total)}</b><span>intuizioni in tutto</span></div><div><b>${S.clicks.toLocaleString("it-IT")}</b><span>clic</span></div>` +
      `<div><b>${S.quiz.ok}</b><span>risposte giuste</span></div><div><b>${S.quiz.ko}</b><span>risposte sbagliate</span></div>` +
      `<div><b>${Object.keys(S.seen).length} / ${DISC.length}</b><span>scoperte nell'enciclopedia</span></div><div><b>${S.runs + 1}</b><span>storia</span></div>`;
  }

  // ---------------------------------------------------------------- azioni
  function buy(p) { const n = howMany(p), c = costN(p, n); if (S.ideas < c) return; S.ideas -= c; S.own[p.id] = (S.own[p.id] || 0) + n; SFX("clic"); renderLists(); tickUi(); save(); }
  // si clicca dappertutto sulla scena: nel punto del clic un bagliore e uno sciame di particelle; la mucca resta ferma dov'è
  // pointerdown invece di click: conta subito al tocco (senza aspettare che il dito si alzi) e ogni dito conta a sé, così si può tamburellare veloce
  $("#sdStage").addEventListener("pointerdown", e => { if (e.button > 0 || e.target.closest(".sd-count,.sd-time,.sd-st,.sd-man,.sd-back,.sd-medal")) return; e.preventDefault(); tap(e); });
  $("#sdStage").addEventListener("click", e => { if (e.detail === 0 && !e.target.closest(".sd-count,.sd-time,.sd-st,.sd-man,.sd-back,.sd-medal")) tap(e); });   // tastiera (Invio sulla mucca)
  // ogni pulsante del gioco risponde al tocco con un piccolo rimbalzo; se è spento (es. intuizioni insufficienti) fa un breve "no"
  box.addEventListener("pointerdown", e => {
    if (e.button > 0) return;
    let b = e.target.closest("button,[role=button]");
    if (!b) b = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches?.("button:disabled") && box.contains(x));
    if (!b || !box.contains(b) || b.closest(".sd-eureka,.sd-cow")) return;   // la mucca ha già il suo bagliore
    // un piccolo rimbalzo del pulsante stesso (niente riquadri); se è spento, un breve "no" col capo
    const no = b.disabled || b.classList.contains("next"), cl = no ? "sd-nope" : "sd-tapd";
    const anim = el => { el.classList.remove("sd-nope", "sd-tapd"); void el.offsetWidth; el.classList.add(cl); setTimeout(() => el.classList.remove(cl), 560); };
    anim(b);
    // dopo un acquisto l'elenco si ridisegna: il rimbalzo continua sul pulsante nuovo nello stesso punto
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    box.addEventListener("click", () => setTimeout(() => { if (b.isConnected) return; const nb = document.elementFromPoint(x, y)?.closest("button"); if (nb && box.contains(nb)) anim(nb); }, 0), { once: true });
  }, true);

  function tap(e) {
    const v = clickVal(); add(v); S.clicks++; if (S.clicks % 100 === 0) muu(3);
    const r = $("#sdStage").getBoundingClientRect(), kb = !e.clientX && !e.clientY;
    const cx = kb ? r.width / 2 : e.clientX - r.left, cy = kb ? r.height * .7 : e.clientY - r.top, st = $("#sdStage");
    // niente numero "+N" sul clic: solo bagliore, onda e particelle
    const lv = fxLevel();
    if (lv > 0) for (const c of ["sd-glow", "sd-ring"]) { const g = document.createElement("span"); g.className = c; g.style.cssText = `left:${cx}px;top:${cy}px`; st.append(g); setTimeout(() => g.remove(), 800); }
    if (lv === 2 && st.querySelectorAll(".sd-part").length < 90) for (let k = 0; k < 14; k++) { const sp = document.createElement("span"), tv = kv("tocco"), tg = tv && tv.g ? [...tv.g] : null; sp.className = "sd-part" + (tg ? " gl" : ""); if (tg) sp.textContent = tg[Math.random() * tg.length | 0]; const a = k / 14 * 6.28 + Math.random() * .4, d = 55 + Math.random() * 60, z = 4 + Math.random() * 5;
      sp.style.cssText = `left:${cx}px;top:${cy}px;width:${z}px;height:${z}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 20}px;background:currentColor;color:${(tv ? tv.c : ["#ff9a4c", "#b18cff", "#ffd36b"])[k % (tv ? tv.c.length : 3)]};animation-duration:${.8 + Math.random() * .4}s`;
      st.append(sp); setTimeout(() => sp.remove(), 1250); }
    if (Math.random() < .12) doMoo(performance.now());
    tickUi();
  }

  function modal(html) { const m = document.createElement("div"); m.className = "sd-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.innerHTML = `<div>${html}</div>`; box.append(m);
    { const h = m.querySelector("h3"); if (h) m.setAttribute("aria-label", h.textContent); requestAnimationFrame(() => { const b = m.querySelector("[data-a=no],.sd-btn"); if (b && m.dataset.close !== "0" && !m.contains(document.activeElement)) b.focus({ preventScroll: true }); }); }
    m.addEventListener("click", e => { if (e.target === m && m.dataset.close !== "0") m.remove(); }); return m; }
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // domanda: done(true/false) dopo che si è letta la spiegazione
  // la foto vera della scoperta, con didascalia e crediti; se manca la rete il riquadro sparisce
  const seen = e => { const i = e.target; if (i.tagName !== "IMG" || !i.closest || !i.closest(".sd-fig")) return; if (e.type === "load") return void i.parentNode.classList.add("in");
    // al primo errore si riprova una volta dopo un momento, poi il riquadro sparisce
    if (i.dataset.again) return void i.closest("figure").remove();
    i.dataset.again = "1"; const src = i.src; setTimeout(() => { i.removeAttribute("src"); i.loading = "eager"; i.src = src; }, 2500); };
  for (const t of ["load", "error"]) document.addEventListener(t, seen, true);
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".sd-commons"); if (!b) return; e.stopPropagation(); try { localStorage.setItem("milkex.commons", "1"); } catch { }
    document.querySelectorAll(".sd-commons").forEach(x => { const i = new Image(); i.alt = x.dataset.alt; i.decoding = "async"; i.src = x.dataset.src; x.replaceWith(i); }); }, true);
  function fig(d) {
    const g = IMG[d.id]; if (!g) return "";
    // nell'app per computer la foto passa dal server di MILKeX (la scarica e la conserva); altrove direttamente da Commons
    const f = encodeURIComponent(g[0]), desk = !window.MX_GH_TOKEN && !window.MX_GAMES && /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
    const src = desk ? "/api/commons?f=" + f : "https://commons.wikimedia.org/wiki/Special:FilePath/" + f + "?width=720";
    const alt = g[1].replace(/"/g, "&quot;"), ok = desk || (() => { try { return localStorage.getItem("milkex.commons") === "1"; } catch { return false; } })();
    // la foto sta sui server di Wikimedia, che vedono l'indirizzo IP: si carica solo se la persona lo chiede
    return `<figure class="sd-fig"><div class="ph">${ok ? `<img src="${src}" alt="${alt}" loading="lazy" decoding="async">` : `<button type="button" class="sd-commons" data-src="${src}" data-alt="${alt}">Mostra la foto<small>si carica da Wikimedia Commons</small></button>`}</div>
      <figcaption>${g[1]}<a href="https://commons.wikimedia.org/wiki/File:${f}" target="_blank" rel="noopener">${g[2] ? g[2] + " · " : ""}Wikimedia Commons</a></figcaption></figure>`;
  }
  function question(m, d, done, qq = d.q) {
    const [q, opts, why] = qq, order = shuffle(opts.map((_, i) => i)), body = m.firstChild;
    const box2 = document.createElement("div"); box2.innerHTML = `<p class="q">${q}</p><div class="sd-opts">${order.map(i => `<button type="button" data-i="${i}">${opts[i]}</button>`).join("")}</div>`;
    body.append(box2);
    box2.querySelector(".sd-opts").onclick = e => { const b = e.target.closest("button"); if (!b) return; m.dataset.close = "0"; const ok = b.dataset.i === "0";
      box2.querySelectorAll(".sd-opts button").forEach(x => { x.disabled = true; if (x.dataset.i === "0") x.classList.add("ok"); });
      if (!ok) b.classList.add("ko");
      S.quiz[ok ? "ok" : "ko"]++; SFX(ok ? "giusto" : "sbagliato");
      box2.insertAdjacentHTML("beforeend", `<div class="sd-why">${ok ? "<b>Giusto.</b> " : "<b>Non è così.</b> "}${why}</div><div class="sd-acts"><button class="sd-btn" type="button">Continua</button></div>`);
      box2.querySelector(".sd-btn").onclick = () => done(ok); };
  }
  // esperimenti: dalla storia «Con le nostre zampe» o dal museo
  const LAB = () => window.MX_SIDLAB, inLab = () => !!LAB() && LAB().aperto, labStelle = (id, n) => { S.lab = S.lab || {}; const v = S.lab[id] || 0; S.lab[id] = v | n; save(); return !v; };
  const museo = () => LAB() && LAB().museo({ host: box, titolo: "Museo delle scoperte", testo: "Ogni strumento usato è rimasto qui. Rifai quando vuoi gli esperimenti già riusciti: tre stelle se riescono, sono precisi e non chiedi indizi.", voci: DISC.map(d => ({ id: d.id, pic: PIC[d.id] || "?" })), stelle: id => (S.lab || {})[id] || 0, chiuso: id => !(S.lab || {})[id], veste: id => VESTE(DBY[id].era), suStelle: labStelle });
  function ask(d) {
    if (S.ideas < dcost(d) || (S.wait[d.id] || 0) > Date.now()) return;
    const presa = () => {
      S.ideas -= dcost(d); S.disc[d.id] = 1; S.seen[d.id] = 1; if (S.runs >= 1) S.gold[d.id] = 1; delete S.wait[d.id]; save(); renderLists(); tickUi();
      const mu = muu(d.next != null ? 60 : d.rare ? 25 : 12);
      if (d.next != null) return newEra(d, mu);
      if (saltata) SFX("giusto"); else showCard(d, true, mu);
    }, saltata = saputa(d); if (saltata) return presa();
    if (mod("zampe") && LAB() && LAB().ha(d.id)) return LAB().apri(d.id, { host: box, veste: VESTE(d.era), nuova: true, fatto: n => { labStelle(d.id, n); presa(); } });
    const m = modal(`<div class="big">${PIC[d.id] || "?"}</div><div class="k">${d.year} · rispondi per scoprirla</div><h3>${d.name}</h3>${fig(d)}`);
    question(m, d, ok => {
      m.remove();
      if (!ok) return sbaglio(d.id);
      presa();
    });
  }
  function showCard(d, fresh, mu) {
    const e = d.eff, eff = e.click ? `clic ×${e.click}` : e.prod ? `${PBY[e.prod].name} ×${e.x}` : e.all ? `tutta la produzione ×${e.all}` : `ogni clic vale anche il ${Math.round(e.clickPct * 100)}% delle intuizioni al secondo`;
    const m = modal(`<div class="big">${PIC[d.id] || ""}</div><div class="k">${fresh ? "Nuova scoperta · " : ""}${d.year}</div><h3>${d.name}</h3>${fig(d)}<p>${d.card}</p><span class="eff">effetto · ${eff}</span>${muuTx(mu)}<div class="sd-acts"><button class="sd-btn" type="button">Avanti</button></div>`);
    m.querySelector(".sd-btn").onclick = () => m.remove();
  }
  function newEra(d, mu) {
    const nx = d.next;
    if (nx === 7) {   // fine della storia: si apre la Frontiera e si può rinascere con i Premi Muubel
      const st = SBY[S.mod], vinta = st && !pr(st.id); if (st) S.premi[st.id] = 1; if (vinta && st.id === "zampe") S.camice = 1; const mv = vinta ? muu(200) : 0;
      if (!S.done) S.done = Date.now(); S.era = 7; VE = -1; save(); SFX("record"); sceneKey = ""; drawScene(); renderLists(); tickUi();
      const days = ((S.done - S.start) / 864e5);
      const m = modal(`<div class="big">✦</div><div class="k">Fine della storia nota</div><h3>${d.name}</h3><p>${d.card}</p>
        <p>Hai attraversato tutta la storia della scienza in ${days < 1 ? Math.max(1, Math.round(days * 24)) + " ore" : days.toFixed(1).replace(".", ",") + " giorni"}. ${vinta ? `<b style="color:var(--acc)">${st.n}: finita.</b> Premio per sempre: ${st.p[0].toLowerCase() + st.p.slice(1)} ` : ""}</p><p>Davanti c'è la <b>Frontiera</b>: sei problemi che nessuno ha ancora risolto. Le tappe che finanzi restano per sempre.</p><p>Quando vuoi, puoi anche ricominciare dalla Preistoria con <b style="color:var(--acc)">${nobelGain()} Premi Muubel</b>: ognuno rende tutta la produzione più veloce del 10% e si spende nell'albero dei Muubel.</p>${muuTx(mu + mv)}
        <div class="sd-acts"><button class="sd-btn" type="button" data-a="no" style="background:none;color:var(--mut);box-shadow:none">Ricomincia la storia</button><button class="sd-btn" type="button" data-a="go">Vai alla Frontiera</button></div>`);
      m.querySelector('[data-a="go"]').onclick = () => { m.remove(); if (box.classList.contains("min")) setFold(false); $('#sdTabs [data-p="disc"]').click(); $("#sdDisc").closest(".pane").scrollTop = 0; };
      m.querySelector('[data-a="no"]').onclick = () => { m.remove(); rebirth(false); };
      return;
    }
    S.era = nx; VE = -1; save(); sceneKey = ""; drawScene(); renderLists(); SFX("record");
    const E = ERAS[nx], m = modal(`<div class="k">Nuova era · ${E.when}</div><h3>${E.name}</h3><p>${d.card}</p><p>Arrivano nuovi studiosi e nuove scoperte. Mimì e Mumù si sono vestite per l'occasione.</p>${muuTx(mu)}<div class="sd-acts"><button class="sd-btn" type="button">Comincia</button></div>`);
    m.querySelector(".sd-btn").onclick = () => m.remove();
  }

  // rinascita: si riparte dalla Preistoria; restano Nobel, enciclopedia e statistiche
  function rebirth(sure, scelta = "") {
    const g = nobelGain();
    if (!sure) {
      const m = modal(`<div class="big">M</div><div class="k">Premi Muubel</div><h3>Ricominciare la storia?</h3>
        <p>Torni alla Preistoria: intuizioni, studiosi e scoperte si azzerano. Tieni l'Enciclopedia, i Premi Muubel, l'albero e le tappe della Frontiera.</p>${S.runs ? "" : `<p>Dalla seconda storia in poi in ogni era c'è una <b>scoperta rara</b>, e ogni scoperta che rifai diventa una <b>stella d'oro</b> che resta per sempre.</p>`}
        <p>Ne ricevi <b style="color:var(--acc)">${g}</b> nuovi: in tutto ${S.nobel + g}, cioè tutta la produzione ×${(1 + .1 * (S.nobel + g)).toFixed(1).replace(".", ",")}.</p>
        <p class="q">Quale storia vuoi vivere?</p><div class="sd-sc" role="radiogroup" aria-label="Quale storia">${[{ id: "", n: "Com'è andata davvero", r: "Nessuna regola in più.", p: "" }, ...STORIE].map((s, i) => `<label><input type="radio" name="sdst" value="${s.id}" ${i ? "" : "checked"}><span><b>${s.n}${pr(s.id) ? " <em>finita</em>" : ""}</b>${s.r}${s.p ? `<small>Premio: ${s.p[0].toLowerCase() + s.p.slice(1)}</small>` : ""}</span></label>`).join("")}</div>
        <div class="sd-acts"><button class="sd-btn" type="button" data-a="no" style="background:none;color:var(--mut);box-shadow:none">Annulla</button><button class="sd-btn" type="button" data-a="go" ${g ? "" : "disabled"}>Ricomincia</button></div>`);
      m.querySelector('[data-a="no"]').onclick = () => m.remove();
      m.querySelector('[data-a="go"]').onclick = () => { const v = m.querySelector("input:checked").value; m.remove(); rebirth(true, v); };
      return;
    }
    if (!g) return;
    S = Object.assign(fresh(), { nobel: S.nobel + g, past: S.past + S.total, runs: S.runs + 1, seen: S.seen, gold: S.gold, quiz: S.quiz, clicks: S.clicks, bm: S.bm, tree: S.tree, premi: S.premi, camice: S.camice, front: S.front, lab: S.lab, mod: scelta, duro: Math.min(6, S.runs + 1), wipe: S.wipe });
    prepara();
    save(); sceneKey = ""; drawScene(); renderLists(); tickUi(); SFX("record"); muu(250);
    const m = modal(`<div class="big">M</div><div class="k">Storia n. ${S.runs + 1}</div><h3>${scelta ? SBY[scelta].n : "Di nuovo nella Preistoria"}</h3>${scelta ? `<p>${SBY[scelta].r}</p>` : ""}<p>Con ${S.nobel} Premi Muubel tutto va ${Math.round(S.nobel * 10)}% più veloce. ${liberi() >= 2 ? `Hai ${liberi()} Muubel da spendere nell'albero.` : ""}</p><div class="sd-acts">${liberi() >= 2 ? `<button class="sd-btn" type="button" data-a="alb" style="background:none;color:var(--mut);box-shadow:none">Apri l'albero</button>` : ""}<button class="sd-btn" type="button" data-a="ok">Comincia</button></div>`);
    m.querySelector('[data-a="ok"]').onclick = () => m.remove(); const al = m.querySelector('[data-a="alb"]'); if (al) al.onclick = () => { m.remove(); albero(); };
  }

  // ricominciare da zero: tre conferme, l'ultima scrivendo una parola, perché si perde tutto (anche Nobel ed enciclopedia)
  function wipe(step = 1) {
    const no = `<button class="sd-btn" type="button" data-a="no" style="background:none;color:var(--mut);box-shadow:none">Annulla</button>`;
    const txt = [, `<div class="k">Ricomincia da zero · 1/3</div><h3>Cancellare la partita?</h3><p>Torni alla Preistoria come la prima volta. A differenza dei Premi Muubel, <b>non tieni niente</b>.</p>`,
      `<div class="k">Ricomincia da zero · 2/3</div><h3>Sicura?</h3><p>Perdi ${fmt(S.total + S.past)} intuizioni, ${Object.keys(S.disc).length} scoperte di questa storia, ${Object.keys(S.seen).length} voci dell'enciclopedia, ${S.nobel} Premi Muubel, l'albero, le tappe della Frontiera e tutte le statistiche. Non si può annullare.</p>`,
      `<div class="k">Ricomincia da zero · 3/3</div><h3>Ultima conferma</h3><p>Scrivi <b>RICOMINCIA</b> per cancellare tutto.</p><input class="sd-in" type="text" autocomplete="off" spellcheck="false" placeholder="RICOMINCIA">`][step];
    const m = modal(`<div class="big">0</div>${txt}<div class="sd-acts">${no}<button class="sd-btn sd-danger" type="button" data-a="go" ${step === 3 ? "disabled" : ""}>${step === 3 ? "Cancella tutto" : "Continua"}</button></div>`);
    const go = m.querySelector('[data-a="go"]'), inp = m.querySelector(".sd-in");
    m.querySelector('[data-a="no"]').onclick = () => m.remove();
    if (inp) { inp.oninput = () => { go.disabled = inp.value.trim().toUpperCase() !== "RICOMINCIA"; }; inp.onkeydown = e => { if (e.key === "Enter" && !go.disabled) go.click(); }; setTimeout(() => inp.focus(), 50); }
    go.onclick = () => { m.remove(); if (step < 3) return wipe(step + 1);
      S = Object.assign(fresh(), { wipe: Date.now() }); save();   /* wipe: sugli altri dispositivi vince sulla partita vecchia */ sceneKey = ""; drawScene(); renderLists(); tickUi(); box.querySelector('#sdTabs button[data-p="prod"]').click(); tutorial(); };
  }
  $("#sdReset").onclick = () => wipe();

  // ---------------------------------------------------------------- Eureka: domanda facoltativa sulle scoperte già fatte, ×3 per un minuto
  let euT = 0, euEl = null;
  const nextEureka = () => { euT = Date.now() + (90 + Math.random() * 150) * (tr("m2") ? 500 : 1000); };
  function spawnEureka() {
    const got = DISC.filter(d => S.disc[d.id]); if (!got.length || euEl || box.querySelector(".sd-modal")) return nextEureka();
    const st = $("#sdStage").getBoundingClientRect();
    euEl = document.createElement("button"); euEl.className = "sd-eureka"; euEl.type = "button"; euEl.textContent = "!"; euEl.title = "Eureka: rispondi e moltiplica la produzione";
    // solo nello spazio libero della scena: sotto contatore e pulsanti, sopra (o a sinistra di) il pannello
    const pr = $("#sdPanel").getBoundingClientRect(), cr = box.querySelector(".sd-count").getBoundingClientRect(), hr = $("#sdHelp").getBoundingClientRect();
    const x0 = st.left + 16, x1 = (phone() || box.classList.contains("min") ? st.right : pr.left) - 82;
    const y0 = Math.max(cr.bottom, hr.bottom) + 20, y1 = (phone() ? pr.top : st.bottom) - 150;   // in basso resta la mucca
    if (x1 - x0 < 20 || y1 - y0 < 10) { euEl = null; return nextEureka(); }   // pannello aperto, niente spazio: riprova più tardi
    euEl.style.left = (x0 + Math.random() * (x1 - x0)) + "px"; euEl.style.top = (y0 + Math.random() * (y1 - y0)) + "px";
    box.append(euEl);
    const gone = setTimeout(() => { euEl && euEl.remove(); euEl = null; nextEureka(); }, 12000);
    euEl.onclick = () => { clearTimeout(gone); euEl.remove(); euEl = null; SFX("clic");
      const d = got[Math.floor(Math.random() * got.length)];
      const m = modal(`<div class="big">!</div><div class="k">Eureka · facoltativa</div><h3>Un lampo di genio</h3><p>Rispondi giusto e la produzione va ×${EUX()} per ${EUS()} secondi. La domanda riguarda <b>${d.name}</b>.</p>${fig(d)}`);
      question(m, d, ok => { m.remove(); if (ok) { S.boost = Date.now() + EUS() * 1000; muu(10); } save(); tickUi(); nextEureka(); }, QE[d.id] || d.q); };
  }

  // ---------------------------------------------------------------- ciclo
  let raf = 0, prev = 0, saveT = 0;
  // figure animate del paesaggio (fumo, treni, stelle, studiosi): vanno al passo della mucca, 30 volte al secondo, invece di far ridisegnare tutto lo schermo a ogni immagine
  const FRA = window.MX_FRA; let FIG = [], figT = -1e9;
  function figure_(t) {
    if (t - figT > 900) { figT = t; const W = $("#sdStage"); FIG = W && W.getAnimations ? W.getAnimations({ subtree: true }).filter(a => a.effect && a.effect.getTiming().iterations === Infinity) : []; for (const a of FIG) if (a.sd0 == null) { a.sd0 = t - (a.currentTime || 0); a.pause(); } }
    for (const a of FIG) a.currentTime = t - a.sd0;
  }
  function frame(t) {
    const dt = Math.min(1, (t - (prev || t)) / 1000); prev = t;
    add(rate() * dt);
    if (inLab()) { if (Date.now() - saveT > 10000) { saveT = Date.now(); save(); } prev = t; raf = FRA(frame, 200); return; }   // durante un esperimento la scena dietro sta ferma
    if (t - (frame.u || 0) > (fxLevel() < 2 ? 250 : 120)) { frame.u = t; tickUi(); drawScene(); }
    if (t - (frame.f || 0) > 27) { frame.f = t; figure_(t); } if (t - (frame.c || 0) > (ferma() ? 58 : 27)) { frame.c = t; paintCow(t); }
    if (Date.now() - saveT > 10000) { saveT = Date.now(); save(); }
    if (euT && Date.now() > euT) { euT = 0; spawnEureka(); }
    else if (!euT && !euEl && !box.querySelector(".sd-modal")) nextEureka();   // Eureka chiuso senza rispondere
    raf = FRA(frame);
  }
  function offline() {
    const s = Math.min(OFFLINE_MAX(), (Date.now() - (S.last || Date.now())) / 1000), wasBoost = S.boost; S.boost = 0;
    const gain = rate(1) * s * (kab("insonne") ? 1.25 : 1) * (tr("u2") ? 1.5 : 1) * (pr("muta") ? 1.5 : 1); S.boost = wasBoost;
    if (s > 30 && gain >= 1) { add(gain); const h = Math.floor(s / 3600), mi = Math.floor(s % 3600 / 60);
      const m = modal(`<div class="k">Bentornata</div><h3>Mentre eri via</h3><p>In ${h ? h + " h " : ""}${mi} min i tuoi studiosi hanno avuto <b style="color:var(--acc)">${fmt(gain)}</b> intuizioni.</p><div class="sd-acts"><button class="sd-btn" type="button">Bene</button></div>`);
      m.querySelector(".sd-btn").onclick = () => m.remove(); }
    save();
  }
  // il menu è quello comune (milk-lab.js): finché è aperto la partita è ferma e non si salva, così il tempo passato via conta fino a «Continua»
  let M0 = null; const viaMenu = () => { if (M0) { M0.via(); M0 = null; } }, viva = () => !box.hidden && !M0;
  const nuova = () => !(S.total > 0) && !S.runs, REGOLE = `<p>Accompagna Mimì e Mumù dalla preistoria a oggi. Premi sulla scena per avere <b>intuizioni</b>, assumi studiosi che ne producono da soli e spendile in <b>scoperte</b>.</p>
      <p>Ogni scoperta si conquista rispondendo alla sua domanda. Ogni tanto compare un <b>!</b>: è un lampo di Eureka, una domanda facoltativa che triplica la produzione per un minuto.</p>
      <p>Finita la prima storia puoi ricominciare con una regola diversa. In <b>Con le nostre zampe</b> le scoperte si fanno con gli esperimenti, che poi ritrovi nel museo.</p>
      <p>Il gioco va avanti anche quando lo chiudi, fino a 48 ore. Durante la partita il tasto <b>?</b> in alto rivede la guida passo per passo.</p>`;
  function menu() {
    const n = nuova(), via = { n: n ? "Comincia" : "Continua", pri: 1, k: "go", go: gioca }, sc = Object.keys(S.disc).length;
    M0 = window.MX_LAB.menu(box, { id: "sid", t: "Sidereus Muuncius", casse: "sid", esci: close, tasti: [via, ...(Object.keys(S.lab || {}).length ? [{ n: "Museo degli esperimenti", k: "lab", go: museo }] : []), { n: "Come si gioca", k: "help", go: () => M0.foglio({ t: "Come si gioca", html: REGOLE, tasti: [via] }) }],
      record: () => n ? null : { t: "Scoperte", v: `${sc}/${DISC.length}`, s: ERAS[S.era || 0].name } });
  }
  function gioca() {
    const n = nuova(); viaMenu(); sceneKey = ""; drawScene(); if (skyGo) skyGo(); offline(); renderLists(); tickUi(); nextEureka(); if (n) tutorial();
    prev = 0; FRA.via(raf); raf = FRA(frame);
    if (window.MX_SID_PENDING) { const p = window.MX_SID_PENDING; window.MX_SID_PENDING = null; setTimeout(() => window.MX_SIDEREUS_OFFER(p), 700); }   // c'è un'altra partita: si chiede quale tenere
  }

  // tutorial a passi: un riflettore sull'elemento e un fumetto con la spiegazione
  const TUT = [
    ["#sdPod", "Le intuizioni", "Clicca dove vuoi sulla scena, accanto a Mimì (o Mumù, col tema scuro): ogni clic è un'intuizione. Quanto vale un clic lo trovi nel contatore, <var>ΔI</var><sub>clic</sub>."],
    [".sd-count", "Il contatore", "<var>I</var>(<var>t</var>) sono le intuizioni che hai; <var>dI/dt</var> quante ne arrivano al secondo grazie agli studiosi, anche a gioco chiuso (fino a 48 ore)."],
    ["#sdPanel", "Studiosi", "Assumi studiosi con le intuizioni: ognuno ne produce <var>Ṗ</var> al secondo e il prezzo <var>c</var> cresce a ogni acquisto. Con ×1, ×10 e Max scegli quanti prenderne.", "prod"],
    ["#sdPanel", "Scoperte", "Nell'albero compri le scoperte: per conquistarle rispondi alla domanda. Moltiplicano la produzione o i clic e aprono le scoperte successive.", "disc"],
    ["#sdTime", "Le ere", "Sette ere, dalla Preistoria a oggi. Con le scoperte di un'era passi alla successiva: arrivano nuovi studiosi, Mimì cambia vestito e il paesaggio si riempie di nuove case. Tocca un'era già passata per tornare a guardarla."],
    [null, "Eureka", "Ogni tanto sulla scena compare un <b>!</b>: è un lampo di genio. Cliccalo e rispondi giusto: per un minuto la produzione è tripla."],
    ["#sdPanel", "Enciclopedia e Muubel", "Qui rileggi le scoperte fatte. Finita la storia puoi ricominciare con i Premi Muubel: ogni premio fa produrre di più nella partita dopo.", "enc"],
    ["#sdFold", "La scena", "Con questa freccia chiudi o riapri il pannello (sul telefono puoi anche trascinarlo) e lasci tutto lo spazio alla mucca. Rivedi questa guida dal <b>?</b> in alto."]];
  function tutorial(i = 0) {
    box.querySelector(".sd-tut")?.remove();
    if (i >= TUT.length) { box.querySelector('#sdTabs button[data-p="prod"]').click(); return; }
    const [sel, title, text, pane] = TUT[i];
    if (pane) { if (box.classList.contains("min")) setFold(false, true); box.querySelector(`#sdTabs button[data-p="${pane}"]`).click(); }
    const t = document.createElement("div"); t.className = "sd-tut";
    t.innerHTML = `<div class="hole"></div><div class="tb"><div class="k">Guida · ${i + 1}/${TUT.length}</div><h4>${title}</h4><p>${text}</p>
      <div class="ta"><button type="button" class="sk">Salta</button>${i ? '<button type="button" class="bk">Indietro</button>' : ""}<button type="button" class="sd-btn nx">${i === TUT.length - 1 ? "Gioca" : "Avanti"}</button></div></div>`;
    box.append(t);
    const hole = t.querySelector(".hole"), tb = t.querySelector(".tb");
    const place = () => {
      const el = sel && box.querySelector(sel), W = innerWidth, H = innerHeight;
      if (!el) { hole.style.cssText = `left:${W / 2}px;top:${H / 2}px;width:0;height:0`; tb.style.cssText = `left:${Math.max(12, W / 2 - 170)}px;top:${H / 2 - 90}px`; return; }
      const r = el.getBoundingClientRect(), pad = 8;
      hole.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + 2 * pad}px;height:${r.height + 2 * pad}px`;
      const bw = Math.min(340, W - 24), bh = tb.offsetHeight || 180;
      let x, y;
      if (r.width > W * .6 || r.height > H * .5) {   // elemento grande (pannello): fumetto accanto o sopra
        if (r.left > bw + 30) { x = r.left - bw - 18; y = Math.min(H - bh - 12, r.top + 40); } else { x = (W - bw) / 2; y = Math.max(12, r.top - bh - 18); }
      } else { x = Math.min(W - bw - 12, Math.max(12, r.left + r.width / 2 - bw / 2)); y = r.bottom + bh + 30 < H ? r.bottom + 18 : Math.max(12, r.top - bh - 18); }
      tb.style.cssText = `left:${x}px;top:${y}px;width:${bw}px`;
    };
    requestAnimationFrame(() => { place(); setTimeout(place, 450); });
    t.querySelector(".nx").onclick = () => tutorial(i + 1);
    t.querySelector(".sk").onclick = () => tutorial(TUT.length);
    const bk = t.querySelector(".bk"); if (bk) bk.onclick = () => tutorial(i - 1);
  }
  $("#sdHelp").onclick = () => tutorial();
  document.fonts && document.fonts.ready.then(fixLines); $("#sdFold").addEventListener("click", () => setTimeout(fixLines, 350));
  // link esterni (Wikipedia, Commons): nell'app per computer si aprono nel browser
  box.addEventListener("click", e => { const l = e.target.closest('a[target="_blank"]'); if (!l) return; const api = window.pywebview && window.pywebview.api; if (api && api.open_url) { e.preventDefault(); api.open_url(l.href); } });
  // tema chiaro o scuro: vale per tutto MILKeX (computer e telefono), la scena si ridisegna da sola
  const SUNI = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    MOONI = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  const themeIcon = () => { $("#sdTheme").innerHTML = dark() ? SUNI : MOONI; };
  themeIcon();
  $("#sdTheme").onclick = () => {
    const t = dark() ? "light" : "dark", cambia = () => {
    if (typeof settings !== "undefined" && typeof saveSettings === "function") { settings.theme = t; saveSettings(); }
    else { document.documentElement.dataset.theme = t; try { localStorage.setItem("mx.theme", t); } catch { } document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "light" ? "#f6f1e8" : "#100c1b"); }
    themeIcon(); sceneKey = ""; drawScene(); };
    window.MX_PIX && MX_PIX.tema ? MX_PIX.tema(cambia, t === "dark") : cambia();
  };
  // effetti del gioco: pieni, ridotti (paesaggio fermo, niente sfocature né scintille, mucca più leggera) o spenti (tutto fermo)
  const FXK = "milkex.sidereus.fx", FXT = ["Tutto fermo: la mucca e il paesaggio non si muovono, niente transizioni. Il più leggero per la batteria.",
    "Il paesaggio è fermo, niente sfocature né scintille; la mucca si muove ancora, ma più piano.", "Tutto animato: mezzi che passano, fumo, bandiere, scintille e sfocature."];
  function fxLevel() { if (document.documentElement.classList.contains("noanim")) return 0; let v = null; try { v = localStorage.getItem(FXK); } catch { } v = v == null ? 2 : +v; return window.MX_ECO.on() ? Math.min(1, v) : v; }   // col risparmio energetico al massimo «Ridotti»
  function fxApply() { const v = fxLevel(); box.classList.toggle("fx1", v === 1); box.classList.toggle("fx0", v === 0);
    box.querySelectorAll("#sdFxB button").forEach(b => b.classList.toggle("on", +b.dataset.f === v)); $("#sdFxT").textContent = FXT[v]; }
  fxApply();
  const fxOpen = on => { $("#sdFxP").hidden = !on; $("#sdFx").setAttribute("aria-expanded", String(on)); if (on) fxApply(); };
  $("#sdFx").onclick = e => { e.stopPropagation(); fxOpen($("#sdFxP").hidden); };
  $("#sdFxB").onclick = e => { const b = e.target.closest("button"); if (!b) return; try { localStorage.setItem(FXK, b.dataset.f); } catch { } if (b.dataset.f === "2" && window.MX_ECO.on()) window.MX_ECO.set(false); fxApply(); };
  addEventListener("mxeco", fxApply);
  box.addEventListener("click", e => { if (!$("#sdFxP").hidden && !e.target.closest(".sd-fxw")) fxOpen(false); });

  const RC = document.documentElement.classList;
  const withVeil = fn => (window.MX_VEIL && !RC.contains("noanim") ? window.MX_VEIL(fn) : fn());
  function close() {
    if (box.hidden) return;
    if (viva()) save();
    withVeil(() => { viaMenu(); FRA.via(raf); box.hidden = true; box.querySelectorAll(".sd-modal,.sd-eureka,.sd-tut").forEach(x => x.remove()); euEl = null;
      RC.remove("mxplaying", "mxsid"); document.documentElement.style.overflow = ""; });
  }
  $(".mxhome").onclick = close;
  addEventListener("keydown", e => { if (M0) return; if (!box.hidden && e.key === "Escape" && box.querySelector(".sd-tut")) { box.querySelector(".sd-tut").remove(); return; } if (!box.hidden && e.key === "Escape") { const m = box.querySelector(".sd-modal"); if (m && m.dataset.close !== "0") m.remove(); else if (!m) close(); } });
  addEventListener("visibilitychange", () => { if (viva() && document.visibilityState === "hidden") save(); });
  addEventListener("pagehide", () => { if (viva()) save(); });
  window.MX_SIDEREUS_BACK = () => {
    if (box.hidden) return; if (inLab()) { LAB().indietro(); return true; } if (M0) return false; const t = box.querySelector(".sd-tut"), m = [...box.querySelectorAll(".sd-modal")].pop();
    if (t) t.remove(); else if (m) { if (m.dataset.close !== "0") m.remove(); } else if (!$("#sdFxP").hidden) fxOpen(false);
    else { save(); FRA.via(raf); if (euEl) { euEl.remove(); euEl = null; } menu(); }
    return true;
  };
  window.MX_SIDEREUS_CLOSE = close;
  // progressi arrivati da un altro dispositivo (milk-game.js): si ricaricano a gioco chiuso, all'apertura si ridisegna tutto
  window.MX_SIDEREUS_ISOPEN = viva;
  window.MX_SID_TEST = { TARA, get S() { return S; }, set S(v) { S = Object.assign(fresh(), v); }, DISC, PRODUCERS, FRONT, ALBERO, AC, STORIE, rate, clickVal, cost, dcost, fcost, chiusa, finite, add, tr, altra, liberi, tappe, nobelGain, unlocked, rebirth, ask, ricerca, albero, rifai() { renderLists(); tickUi(); } };
  window.MX_SIDEREUS_RELOAD = () => { if (viva()) return; S = loadS(); for (const k in S.disc) S.seen[k] = 1; if (M0) { viaMenu(); menu(); } };
  // sincronizzazione a gioco aperto (milk-game.js): prima si salva la partita in memoria,
  // poi si carica quella fusa con l'altro dispositivo, senza chiedere niente
  window.MX_SIDEREUS_SAVE = () => { if (viva()) save(); };
  window.MX_SIDEREUS_APPLY = v => {
    let R; try { R = JSON.parse(v); } catch { return; } if (!R || R.v !== 1) return;
    S = Object.assign(fresh(), R); S.era = eraOf(S.disc); for (const k in S.disc) S.seen[k] = 1;
    VE = -1; sceneKey = ""; drawScene(); renderLists(); tickUi();
  };
  // a partita aperta arriva una partita più avanti da un altro dispositivo: si chiede se caricarla
  let offered = "";
  window.MX_SIDEREUS_OFFER = v => {
    let R; try { R = JSON.parse(v); } catch { return; } if (!R || R.v !== 1) return;
    const key = String(R.last || 0); if (offered === key || box.querySelector(".sd-offer")) return; offered = key;
    const desc = X => (X.runs ? `${X.runs === 1 ? "una storia completata" : X.runs + " storie completate"}, ${X.nobel || 0} Premi Muubel, ` : "") + `era: ${ERAS[X.era || 0].name}, ${fmt((X.past || 0) + (X.total || 0))} intuizioni in tutto`;
    const m = modal(`<div class="big">μ</div><div class="k">Due partite diverse</div><h3>Quale partita vuoi tenere?</h3>
      <p>Con il tuo account MILKeX c'è un'altra partita di Sidereus, diversa da questa. Scegli quale tenere: quella scelta diventa la partita di tutti i tuoi dispositivi, l'altra si perde.</p>
      <p><b>Su questo dispositivo:</b> ${desc(S)}.</p><p><b>Sull'altro dispositivo:</b> ${desc(R)}.</p>
      <div class="sd-acts"><button class="sd-btn" type="button" data-a="no">Tengo questa</button><button class="sd-btn" type="button" data-a="go">Prendo l'altra</button></div>`);
    m.classList.add("sd-offer"); m.dataset.close = "0";
    // la scelta vale ovunque: wipe più recente, così gli altri dispositivi la prendono senza chiedere di nuovo
    const chosen = () => { S.wipe = Date.now(); save(); window.MX_SYNC && window.MX_SYNC(); };
    m.querySelector('[data-a="no"]').onclick = () => { SFX("clic"); m.remove(); chosen(); };
    m.querySelector('[data-a="go"]').onclick = () => {
      SFX("clic"); m.remove();
      try { localStorage.setItem(KEY, v); } catch { }
      S = loadS(); for (const k in S.disc) S.seen[k] = 1; S.last = Date.now();
      VE = -1; sceneKey = ""; drawScene(); renderLists(); tickUi(); chosen();
    };
  };
  window.MX_SIDEREUS_OPEN = () => withVeil(() => {
    RC.add("mxplaying", "mxsid"); document.documentElement.style.overflow = "hidden";
    box.hidden = false; menu();
  });
})();
