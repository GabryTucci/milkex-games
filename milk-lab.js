/* MILKeX Games: il laboratorio. Una stanza in pixel 3D dove ogni oggetto è un gioco. È la schermata iniziale di MILKeX Games e la sezione Giochi di MILKeX Mobile
   (gamesScreen, in mobile/app.js) e la finestra dei giochi sul computer (MX_GAMES_OPEN, in milk-game.js). Lo stile è in milk-lab.css.
   Gli oggetti sono immagini già calcolate (lab/gioco-forma-g|n.webp, giorno e notte): le disegna tools_lab/genera.mjs. Muri, pavimento e luci si disegnano qui, alla misura della finestra.
   Un gioco nuovo: una voce in G, le sue misure in MISURE, il disegno in tools_lab/oggetti.js e un posto in PIANI.
   MX_LAB → { G, by, casa, figura, ridisegna, apri } e, per i menu dei giochi, { el, via, eco, frecce, piano, pezzo, TAVOLO, TZOOM, scala, menu } */
(() => {
  if (window.MX_LAB) return;
  const RAD = document.documentElement, ARTE = new URL("lab/", document.currentScript.src).href, scuro = () => RAD.dataset.theme === "dark", tocco = () => matchMedia("(hover:none),(pointer:coarse)").matches;
  // il segno del fuoco sul tasto principale di un menu si vede solo se si sta usando la tastiera (data-tasti), non appena si apre
  addEventListener("keydown", e => { if (/^(Tab|Arrow|Enter$)/.test(e.key)) RAD.dataset.tasti = ""; }, true); addEventListener("pointerdown", () => delete RAD.dataset.tasti, true);
  const js = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

  // ------------------------------------------------------------------ i giochi
  // qui solo il nome: che cosa si fa, record e comandi stanno nel menu di ogni gioco
  const G = [
    { id: "flap", n: "Quantum Mimì", go: () => window.MX_FLAPPY && window.MX_FLAPPY(true) },
    { id: "kart", n: "Mumù Kart", go: () => window.MX_KART && window.MX_KART() },
    { id: "night", n: "Nightmare before the exam", go: () => window.MX_GAME_OPEN && window.MX_GAME_OPEN({ full: 1 }) },
    { id: "mondi", n: "Mimì e Mumù nel Muultiverso", go: () => window.MX_MONDI && window.MX_MONDI() },
    { id: "muule", n: "Muulecole", go: () => window.MX_MUULE && window.MX_MUULE() },
    { id: "surv", n: "Muurvivor", go: () => window.MX_SURV && window.MX_SURV() },
    { id: "fight", n: "Muurtal Kombat", go: () => window.MX_FIGHT && window.MX_FIGHT() },
    { id: "chess", n: "Muu-Chess", sospesa: () => { const d = js("milkex.chess.game"); return d && d.mv ? (d.mv.length >> 1) + 1 : 0; }, go: () => window.MX_CHESS && window.MX_CHESS() },
    { id: "sid", n: "Sidereus Muuncius", iniziata: () => { const d = js("milkex.sidereus"); return !!(d && d.disc && Object.keys(d.disc).length); }, go: () => window.MX_SIDEREUS && window.MX_SIDEREUS() },
    { id: "lab", n: "Mimì e Mumù nel mondo della fisica", go: () => window.MX_LAB_GO && window.MX_LAB_GO() }];
  const by = id => G.find(g => g.id === id);
  // l'ultimo gioco aperto: { id, t }, solo su questo dispositivo (è scritto in mobile/privacy.html)
  const LAST = "milkex.games.last", ultimo = () => { const v = js(LAST); return v && by(v.id); };
  let aperto = "";
  function apri(g) { aperto = g.id; try { localStorage.setItem(LAST, JSON.stringify({ id: g.id, t: Date.now() })); } catch { } g.go(); }

  // ------------------------------------------------------------------ misure
  // larghezza e altezza di ogni oggetto, in unità. grande: stanza e menu; alta: la figura piccola delle classifiche
  const MISURE = {
    grande: { mondi: [176, 150], muule: [190, 150], surv: [222, 150], flap: [214, 150], sid: [198, 150], fight: [226, 150], chess: [176, 150], lab: [170, 150], kart: [140, 150], night: [126, 150] },
    alta: { mondi: [91, 73], muule: [91, 73], surv: [92, 73], flap: [91, 73], sid: [91, 73], fight: [147, 74], chess: [91, 73], lab: [92, 73], kart: [91, 73], night: [92, 73] }
  };
  // nel menu di un gioco: lo stesso modello della forma «grande», disegnato ZOOM volte più grande (m-gioco-zoom-g|n), così da vicino resta nitido
  const ZOOM = [.4, .5, .6, .7, .8, .9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.5, 2.8, 3.2];
  // quanta parte del disegno è vuota sopra l'oggetto
  const VUOTO = { night: .42, kart: .22, muule: .13, fight: .1, chess: .09, lab: .05 };
  // il giro dell'oggetto quando si apre un gioco: n fotogrammi in righe da r, grandi z volte la forma «grande» (zt: volte le unità di TAVOLO, per Muu-Chess). l, a: quanto un fotogramma è più largo e più alto del disegno fermo; L: i giochi che girando occupano di più
  const GIRO = { n: 36, r: 6, z: 1.6, zt: 1, l: 1.3, a: 1.3, L: { flap: 2.1, chess: 1.7 } };
  // le figure di Muu-Chess, in unità: chi gioca contro di te e tavolino con la scacchiera (la stessa inquadratura: si sovrappongono), mappamondo, due mucche. Si disegnano TZOOM volte più grandi. File t-nome-zoom-g|n; t-viso-nome: solo la testa
  const TAVOLO = { bot: [276, 236], tav: [276, 236], globo: [98, 92], due: [112, 78] }, TZOOM = [.25, .3, .35, .4, .45, .5, .6, .7, .8, .9, 1, 1.1, 1.25, 1.4, 1.6, 2];
  /* Quanto ingrandire un disegno fatto in più grandezze (Z): z è la grandezza da usare, p i px dello schermo per ogni suo pixel (vedi sotto), k = z·p i px per unità.
     Prende il k più grande che sta in max */
  // il pixel è grande uguale in tutti i menu (circa 2 px, 1,35 sul telefono, 3 sugli schermi alti) e sempre un numero intero di pixel fisici: cambia quanto è grande il disegno, non il pixel
  const FINE = 1;   // nella stanza gli oggetti sono più piccoli, quindi il pixel è più fine: circa 1 px sul telefono, 1,25 sul computer
  function scala(Z, max, fine) { const D = window.devicePixelRatio || 1, w = innerWidth, h = innerHeight, tel = w < 700 || h < 500, P = fine ? tel ? 1 : 1.25 * Math.max(1, h / 1000) : tel ? 1.35 : Math.max(2, h / 500), m = Math.max(1, Math.round(D * P)); let b = null, giu = null; for (const z of Z) { const k = z * m / D, c = { z, p: m / D, k }; if (!giu || k < giu.k) giu = c; if (k <= max + 1e-6 && (!b || k > b.k)) b = c; } return b || giu; }
  const PIANI = { due: [["muule", "mondi", "surv", "flap", "sid"], ["fight", "chess", "lab", "kart", "night"]], tre: [["flap", "muule", "surv"], ["fight", "chess", "sid"], ["mondi", "lab", "kart", "night"]], cinque: [["flap", "sid"], ["muule", "surv"], ["chess", "lab"], ["kart", "night"], ["fight", "mondi"]] };
  const PIU = { night: 1.35 };   // nella stanza: chi nel suo riquadro lascia tanto vuoto sopra si disegna più grande
  const ARIA = 14;   // spazio minimo tra la testa di un oggetto e il soffitto, in unità
  /* La disposizione (due, tre o cinque piani) e le misure, in px: k(id) px per unità di ogni oggetto, kw px per unità del muro, alto l'altezza di un oggetto. et: altezza dei nomi.
     Su due e tre piani gli oggetti hanno tutti la stessa scala, la più grande che ci sta; se in altezza non ci sta niente la stanza scorre. Sul telefono ogni oggetto riempie la sua metà */
  function scegli(w, h, et) {
    const basso = innerHeight < 500, piani = w < 560 ? "cinque" : w < 808 && !basso ? "tre" : "due", R = PIANI[piani], G = MISURE.grande;
    if (piani === "cinque") { const alto = w * .375, kw = w / 195; return { piani, alto, kw, aria: 9, k: id => { const n = R.find(r => r.includes(id)).length; return Math.min((w / n - 10) / G[id][0], alto / G[id][1] * (PIU[id] || 1)); } }; }
    const aria = basso ? 9 : ARIA, largo = Math.min(...R.map(r => (w - 10 * r.length) / r.reduce((a, id) => a + G[id][0] * (PIU[id] || 1), 0))), su = (h / R.length - et) / (150 + aria), k = Math.min(largo, Math.max(su, (basso ? 84 : 120) / 150)); return { piani, alto: 150 * k, kw: k, aria, k: id => k * (PIU[id] || 1) };
  }

  // ------------------------------------------------------------------ muro, pavimento e luci
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(b => (b + .5) / 16), rgb = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; }, caso = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const T = n => ({ muro: (n ? ["#171029", "#1a1230", "#1f1638", "#241a42", "#2a1d4c"] : ["#d6c8e6", "#dcd0ea", "#e2d7ee", "#e7ddf0", "#ece3f3"]).map(rgb), luce: rgb(n ? "#5c3a62" : "#fff6e2"), assi: (n ? ["#24132e", "#4a2b46", "#40253f"] : ["#9a6448", "#cf9b72", "#c58e66"]).map(rgb), zoc: (n ? ["#54408c", "#3b2a66", "#150d24"] : ["#ffffff", "#fbf4ea", "#8a5a52"]).map(rgb), tubo: (n ? ["#7a62c4", "#4a3888", "#120b22", "#c75a1e"] : ["#d9c8f2", "#a88fd6", "#6e55a0", "#f0884a"]).map(rgb), filo: rgb(n ? "#120b22" : "#5a4494"), lamp: ["#8a3414", "#db6a2c", "#db6a2c", "#db6a2c", "#ffd76a"].map(rgb), ombra: rgb(n ? "#1c0f24" : "#7d4c3f") });
  // og: [x, larghezza] di ogni oggetto; lampade: le x. q: pixel del disegno per unità; dx: di quanti pixel il disegno comincia prima del bordo (multiplo di 4, per il retino)
  function muro(c, W, H, og, lampade, q = 1, dx = 0) {
    c.width = W; c.height = H; const x = c.getContext("2d"), im = x.createImageData(W, H), d = new Uint32Array(im.data.buffer), C = T(scuro()), R = Math.round, pav = R(H - 27 * q), riga = (y, a, v) => d.fill(v, R(y) * W, Math.max(R(y) + 1, R(y + a)) * W), rett = (X, y, w, h, v) => { for (let b = R(y); b < R(y + h); b++) for (let a = Math.max(0, R(X)); a < Math.min(W, R(X + w)); a++) d[b * W + a] = v; }, passo = 5 * q, giunto = Math.max(1, R(q * .7));
    for (let y = 0; y < pav; y++) for (let X = 0; X < W; X++) d[y * W + X] = C.muro[Math.min(4, Math.floor(y / pav * 4.4 + B4[(y & 3) << 2 | X & 3]))];
    for (let y = pav; y < H; y++) { const r = Math.floor((y - pav) / passo), sotto = (y - pav) - r * passo >= passo - giunto; for (let X = 0; X < W; X++) { const u = (X - dx) / q + r * 27, t = Math.floor(u / 60); d[y * W + X] = sotto || (u - t * 60) * q < giunto ? C.assi[0] : caso(t * 3 + r * 17) * .7 > B4[(y & 3) << 2 | X & 3] ? C.assi[1] : C.assi[2]; } }
    for (const X0 of lampade) { const h = pav - 21 * q; for (let y = 0; y < h; y++) { const w = 5 * q + Math.min(y, 100 * q) * .62; for (let X = Math.max(0, Math.floor(X0 - w)); X < Math.min(W, X0 + w); X++) if ((1 - Math.abs(X - X0) / w) * (1 - y / h) * 1.1 > B4[(y & 3) << 2 | X & 3]) d[(y + R(16 * q)) * W + X] = C.luce; } }
    riga(pav - 5 * q, q, C.zoc[0]); riga(pav - 4 * q, 3 * q, C.zoc[1]); riga(pav - q, q, C.zoc[2]); riga(H - 1, 1, C.zoc[2]); riga(3 * q, q, C.tubo[0]); riga(4 * q, 3 * q, C.tubo[1]); riga(7 * q, q, C.tubo[2]); for (let X = 40 * q + dx - Math.ceil(dx / 80 / q) * 80 * q; X < W; X += 80 * q) rett(X, 2 * q, 4 * q, 6 * q, C.tubo[3]);
    for (const X0 of lampade) { rett(X0, 7 * q, q, 5 * q, C.filo); const h = R(5 * q); for (let b = 0; b < h; b++) { const w = (1.5 + b / q) * q; for (let a = -R(w); a < R(w); a++) if (X0 + a >= 0 && X0 + a < W) d[(R(11 * q) + b) * W + R(X0) + a] = C.lamp[Math.min(4, Math.floor(b / q))]; } }
    for (const [ox, w] of og) { const X0 = R(ox + w * .47), rx = R(w * .42), ry = 5 * q; for (let b = -R(ry); b <= ry; b++) for (let a = -rx; a <= rx; a++) { const e = a * a / rx / rx + b * b / ry / ry, y = R(H - 9 * q) + b, X = X0 + a; if (X >= 0 && X < W && y < H && (e < .7 || e < 1 && (X + y & 1))) d[y * W + X] = C.ombra; } }
    x.putImageData(im, 0, 0);
  }

  /* il piano di un tavolo davanti al muro, per il menu di un gioco: W × H pixel del disegno, prof la profondità del tavolo. ombre: [centro x, y dal fondo, raggio x, raggio y]. q: pixel del disegno per unità, come in muro; W, H, prof e ombre sono già in pixel */
  function piano(c, W, H, prof, ombre, q = 1) {
    const n = scuro(); c.width = W; c.height = H; const x = c.getContext("2d"), im = x.createImageData(W, H), d = new Uint32Array(im.data.buffer), M = T(n).muro, pav = H - prof, L = (n ? ["#59344e", "#472a45", "#7d4d62", "#150d24", "#2f1a30", "#1c0f24"] : ["#d6a27a", "#c58e66", "#f2cda6", "#8a5a52", "#8a5540", "#7d4c3f"]).map(rgb), riga = (y, a, v) => d.fill(v, y * W, (y + a) * W);
    for (let y = 0; y < pav; y++) for (let X = 0; X < W; X++) d[y * W + X] = M[Math.min(4, Math.floor(y / pav * 4.4 + B4[(y & 3) << 2 | X & 3]))];
    for (let y = pav; y < H; y++) for (let X = 0; X < W; X++) d[y * W + X] = Math.sin(X / q * .02 + Math.floor(y / q) * .9 + Math.sin(X / q * .011 + Math.floor(y / q)) * 2) * .5 + .3 + (y - pav) / prof * .3 > B4[(y & 3) << 2 | X & 3] ? L[0] : L[1];
    const u = Math.max(1, Math.round(q)); riga(pav - u, u, L[3]); riga(pav, u, L[2]); riga(H - 6 * u, 6 * u, L[4]); riga(H - 6 * u, u, L[2]); riga(H - u, u, L[3]);
    for (const [ox, su, rx, ry] of ombre) { const X0 = Math.round(ox), Y0 = H - Math.round(su); for (let b = -ry; b <= ry; b++) for (let a = -Math.round(rx); a <= rx; a++) { const e = a * a / rx / rx + b * b / ry / ry, X = X0 + a, y = Y0 + b; if (X >= 0 && X < W && y > pav && y < H - 6 * u && (e < .55 || e < 1 && (X + y & 1))) d[y * W + X] = L[5]; } }
    x.putImageData(im, 0, 0);
  }
  // una figura di Muu-Chess: «tav», «mossa», «globo», «due», «bot-einstein»… alla grandezza z
  const pezzo = (id, z) => { const m = TAVOLO[id.startsWith("bot-") ? "bot" : id === "mossa" ? "tav" : id], i = immagine("t-" + id, z, Math.round(m[0] * z), Math.round(m[1] * z)); i.style.cssText = `--w:${m[0]};--h:${m[1]}`; return i; };

  // ------------------------------------------------------------------ comandi
  function el(tag, a, ...figli) { const e = document.createElement(tag); for (const [k, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (k.startsWith("on")) e[k] = v; else e.setAttribute(k, v === true ? "" : v); } for (const k of figli.flat(3)) if (k != null && k !== false && k !== "" && k !== 0) e.append(k); return e; }
  const immagine = (id, f, w, h) => el("img", { src: `${ARTE}${id}-${f}-${scuro() ? "n" : "g"}.webp`, width: w, height: h, alt: "", draggable: "false" });
  // il segno di «avvia»: un triangolo a gradini
  const via = () => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 4 7"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "lab-via"); const p = document.createElementNS(s.namespaceURI, "path"); p.setAttribute("d", "M0 0h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1z"); s.append(p); return s; };
  const cssPx = n => Math.round(n * 100) / 100 + "px";
  // l'avversario che si vede negli scacchi: quello della partita sospesa, se no l'ultimo scelto (gli stessi dati del menu di Muu-Chess)
  const BOT = ["schrodinger", "tesla", "oppenheimer", "curie", "meitner", "newton", "einstein", "noether"], rivale = () => { const d = js("milkex.chess.game"), c = js("milkex.chess.cfg"); return BOT[d && d.mode === "bot" ? d.bot : c && c.bot != null ? c.bot : 2] || BOT[2]; };
  // l'oggetto di un gioco nella stanza, k px per unità: { e, w, h } con le misure in px
  const modello = (id, k) => {
    if (id !== "chess") { const [w, h] = MISURE.grande[id], S = scala(ZOOM, k, FINE), i = immagine("m-" + id, S.z, Math.round(w * S.z), Math.round(h * S.z)); return figure([i], w * S.k, h * S.k, S); }
    const [w, h] = TAVOLO.tav, S = scala(TZOOM, k * MISURE.grande.chess[0] / w, FINE), d = js("milkex.chess.game"), f = n => immagine("t-" + n, S.z, Math.round(w * S.z), Math.round(h * S.z)); return figure([f("bot-" + rivale()), f(d && d.mv ? "mossa" : "tav")], w * S.k, h * S.k, S); };
  const figure = (I, w, h, S) => { const e = el("span", { class: "lab-og", style: `width:${cssPx(w)};height:${cssPx(h)}` }, I); return { e, w, h, S }; };
  const oggetto = (g, k, kw, prima) => { const o = modello(g.id, k), v = o.h / MISURE.grande[g.id][1];
    // i disegni hanno un po' di vuoto sotto l'appoggio, proporzionale alla loro grandezza: così posano tutti alla stessa altezza
    return el("button", { type: "button", class: "lab-ogg", "data-id": g.id, onpointerenter: () => prepara(g.id), onpointerdown: () => prepara(g.id), onfocus: () => prepara(g.id), onclick: e => vola(g, e.currentTarget, prima) }, el("span", { class: "lab-fig", style: `padding-bottom:${cssPx(Math.max(0, 5 * kw + 4 * (kw - v) - (g.id === "chess" ? 4 * v : 0)))}` }, o.e),
      el("span", { class: "lab-et" }, el("span", { class: "lab-nome" }, via(), el("span", {}, g.n)))); };

  // ------------------------------------------------------------------ dalla stanza al menu e ritorno
  /* Andata: il gioco si apre subito, nascosto da una copia della stanza (.lab-volo). Quando il menu è pronto si misura dov'è il suo oggetto, e la copia si avvicina fino a farlo coincidere, mentre l'oggetto fa un giro su sé stesso
     e la stanza sfuma nel menu vero. All'arrivo l'oggetto è già nel suo posto e della sua grandezza: non c'è niente da aggiustare. Ritorno: la stessa animazione all'indietro.
     Si muovono solo transform e opacity, con animazioni del browser: restano fluide anche se intanto il gioco si sta caricando. Con le animazioni spente o il risparmio energetico si passa subito */
  const DURATA = 880, CURVA = "cubic-bezier(.45,.05,.2,1)"; let volo = false; const attendono = [], inVolo = () => volo, dopo = f => { volo ? attendono.push(f) : f(); }, arrivato = () => { volo = false; attendono.splice(0).forEach(f => setTimeout(f, 30)); };   // dopo(f): quando il volo è finito
  const giri = new Map(), prepara = id => { const k = id === "chess" ? "chess-" + rivale() : id === "lab" ? "lab-" + (scuro() ? "n" : "g") : id; if (!giri.has(k)) { const i = new Image(); i.src = `${ARTE}giro-${k}.webp`; giri.set(k, i.decode().then(() => window.createImageBitmap ? createImageBitmap(i) : i).catch(() => { giri.delete(k); return null; })); if (giri.size > 2) giri.delete(giri.keys().next().value); } return giri.get(k); };
  const fermo = () => matchMedia("(prefers-reduced-motion:reduce)").matches || RAD.classList.contains("noanim") || !!(window.MX_ECO && window.MX_ECO.on());
  const attesa = ms => new Promise(r => setTimeout(r, ms)), quadro = () => Promise.race([new Promise(r => requestAnimationFrame(r)), attesa(60)]), visibile = e => !!e && e.getClientRects().length > 0;
  // una copia ferma di e, tele comprese, nello stesso punto dello schermo. figli: solo quelli da copiare
  function copia(e, figli) {
    const r = e.getBoundingClientRect(), c = e.cloneNode(!figli); if (figli) figli.forEach(f => c.append(f.cloneNode(true)));
    const tele = q => figli ? figli.flatMap(f => [...(f.matches("canvas") ? [f] : []), ...f.querySelectorAll("canvas")]) : [...q.querySelectorAll("canvas")], A = tele(e), B = [...c.querySelectorAll("canvas")]; A.forEach((a, i) => { if (a.width && a.height && B[i]) { B[i].width = a.width; B[i].height = a.height; B[i].getContext("2d").drawImage(a, 0, 0); } });
    c.style.cssText += `;position:absolute!important;margin:0!important;transform:none!important;animation:none!important;visibility:visible;left:${r.left}px;top:${r.top}px;right:auto;bottom:auto;width:${r.width}px;height:${r.height}px`; c.removeAttribute("hidden");
    const g = c.querySelector("#mxhelp"); if (g) { g.removeAttribute("id"); g.className = "lab-ic"; }   // il «?» vero è uno solo: la copia non deve prenderne il posto (guida, più sotto)
    return c;
  }
  // la copia della stanza che contiene l'oggetto id: { e: tutta, scena: la parte che si avvicina, R: dov'è l'oggetto }
  function stanza(lab, id, ampia) {
    const box = lab.querySelector(".lab-box"), e = copia(lab), b2 = e.querySelector(".lab-box"), scena = b2.querySelector(".lab-scena"), vero = box.querySelector(`[data-id="${id}"] .lab-og`), S = box.querySelector(".lab-scena").getBoundingClientRect(), R = vero.getBoundingClientRect(); b2.classList.add("lab-ferma"); b2.style.setProperty("--su", -box.scrollTop + "px");
    let tubo = null;   // la colonna di Quantum Mimì, staccata dal muro: resta finché non parte quella che vola
    // il muro continua ai lati, così avvicinandosi non finisce
    if (ampia) { const T = [...box.querySelectorAll(".lab-muro")], C = [...scena.querySelectorAll(".lab-muro")], V = box.getBoundingClientRect(); T.forEach((t, i) => { const r = t.getBoundingClientRect(), a = t.dati; if (!a || r.bottom < V.top - 40 || r.top > V.bottom + 40) return; const p = r.width / t.width, N = Math.ceil(V.width * .5 / p / 4) * 4, c = C[i]; muro(c, a.W + 2 * N, a.H, a.og.map(([x, w]) => [x + N, w]), a.lampade.map(x => x + N), a.q, N); if (a.colonna) { let d = c; if (id === "flap") { tubo = d = el("canvas", { class: "lab-muro" }); d.width = c.width; d.height = c.height; d.style.cssText = `width:${c.width * p}px;height:${r.height}px;left:${-N * p}px`; c.after(d); } a.colonna(d, N); } c.style.width = c.width * p + "px"; c.style.left = -N * p + "px"; }); }
    return { e, box: b2, scena, S, R, tubo, su: id === "flap" && ((vero.closest(".lab-piano").querySelector(".lab-muro") || {}).dati || {}).su || 0, og: scena.querySelector(`[data-id="${id}"] .lab-og`) };
  }
  /* L'oggetto che vola: disegnato già alla grandezza del menu (B) e rimpicciolito fino a quella della stanza, così non si sgrana.
     da: fotogramma da cui parte il giro. Senza il foglio del giro si usa la figura del menu */
  function attore(id, giro, B, figura, col) {
    const e = el("div", { class: "lab-attore", style: `left:${B.left}px;top:${B.top}px;width:${B.width}px;height:${B.height}px` }), { n, r, l, a, L } = GIRO; let foglio = null;
    /* la colonna di Quantum Mimì. col: { img, menu, stanza }, le due altezze sopra al disegno, in px dello schermo all'arrivo. Il pezzo in comune c'è sempre; quello in più, fino al soffitto più alto dei due,
       appare o sparisce insieme alla stanza: così non se ne vede mai la fine tagliata */
    let pronta = Promise.resolve(); const piu = [];
    if (col && col.img.naturalHeight) { const k = B.height / col.img.naturalHeight, su = Math.max(1, Math.ceil(Math.max(col.menu, col.stanza) / k)), dietro = Math.round(col.img.naturalHeight * .1) * k, base = Math.min(col.menu, col.stanza), tutta = su * k, I = [];
      const pezzo = (da, a, sotto) => { const i = colonnaSola(col.img, su); I.push(i); i.style.cssText = `left:0;top:${da - tutta}px;width:${B.width}px;height:${tutta + dietro}px`; const d = el("div", { class: "lab-tubo", style: `top:${-da}px;width:${B.width}px;height:${da - a + sotto}px` }, i); e.append(d); return d; };
      pezzo(base, 0, dietro); if (tutta - base > .5) piu.push(pezzo(tutta, base, 0)); pronta = Promise.race([Promise.all(I.map(i => i.decode().catch(() => { }))), attesa(300)]); }
    // una tela piccola che mostra un fotogramma per volta: il foglio intero, ingrandito, peserebbe troppo sul telefono
    if (giro) { const w = B.width * (L[id] || l), h = B.height * a; foglio = el("canvas", { class: "lab-fgiro", style: `left:${(B.width - w) / 2}px;top:${(B.height - h) / 2}px;width:${w}px;height:${h}px` }); foglio.width = giro.width / r; foglio.height = giro.height / Math.ceil(n / r); e.append(foglio); }
    else { const f = copia(figura); f.style.left = f.style.top = "0px"; f.style.width = "100%"; f.style.height = "100%"; e.append(f); }
    if (!foglio) return { e, pronta, piu, cresce: !!col && col.menu > col.stanza, gira: () => [] };
    const t = foglio.getContext("2d"), W = foglio.width, H = foglio.height; let ora = -1; const mostra = k => { if (k === ora) return; ora = k; t.clearRect(0, 0, W, H); t.drawImage(giro, k % r * W, Math.floor(k / r) * H, W, H, 0, 0, W, H); }; mostra(0);
    // l'animazione vuota fa da orologio: il giro resta al passo con lo zoom
    return { e, pronta, piu, cresce: !!col && col.menu > col.stanza, gira(o) { const A = foglio.animate([{ opacity: 1 }, { opacity: 1 }], o), passo = () => { if (!foglio.isConnected) return; const p = A.effect.getComputedTiming().progress; if (p != null) mostra(Math.floor(p * n + 1e-6) % n); requestAnimationFrame(passo); }; requestAnimationFrame(passo); return [A]; } };
  }
  function anima(st, at, B, verso, su) {
    const { S, R, scena } = st, z = B.width / R.width, o = { duration: DURATA, fill: "both", direction: verso, easing: CURVA }, ox = B.left - S.left + (S.left - R.left) * z, oy = B.top - S.top + (S.top - R.top) * z; scena.style.transformOrigin = "0 0";
    const lin = { ...o, easing: "linear" };
    return [scena.animate([{ transform: "translate(0px,0px) scale(1)" }, { transform: `translate(${ox}px,${oy}px) scale(${z})` }], o),
      at.e.animate([{ transform: `translate(${R.left - B.left}px,${R.top - B.top}px) scale(${1 / z})` }, { transform: "translate(0px,0px) scale(1)" }], o), ...at.gira(o), ...at.piu.map(d => d.animate(at.cresce ? [{ opacity: 0 }, { opacity: 0, offset: .42 }, { opacity: 1, offset: .86 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 1, offset: .42 }, { opacity: 0, offset: .86 }, { opacity: 0 }], lin)),
      st.e.animate([{ opacity: 1 }, { opacity: 1, offset: .42 }, { opacity: 0, offset: .86 }, { opacity: 0 }], lin),
      ...(su ? [su.animate([{ opacity: 0 }, { opacity: 0, offset: .42 }, { opacity: 1, offset: .86 }, { opacity: 1 }], lin)] : []),
      ...[...st.e.querySelectorAll(".lab-et,.lab-bar,.lab-striscia,.lab-piede")].map(e => e.animate([{ opacity: 1 }, { opacity: 0, offset: .26 }, { opacity: 0 }], lin))];
  }
  // il titolo e il record del menu stanno sopra all'oggetto anche mentre vola
  const scritte = m => { const e = m.cloneNode(false); e.classList.add("lab-scritte"); e.removeAttribute("role"); for (const t of m.querySelectorAll(".cht-t,.gm-rec")) if (visibile(t) && !t.parentElement.closest(".cht-t")) { const c = copia(t); c.style.cssText += ";width:" + Math.ceil(t.getBoundingClientRect().width + 1) + "px"; e.append(c); } return e; };
  const tubo = (st, B, img, col) => st.su || col ? { img, menu: col ? Math.max(0, parseFloat(img.dataset.su) || 0) : 0, stanza: Math.max(0, st.su) * B.width / st.R.width } : null;
  const finite = A => Promise.race([Promise.all(A.map(a => a.finished.catch(() => { }))), attesa(DURATA + 700)]);
  // il menu aperto adesso: { m, fig } con la sua figura grande; null se non c'è o se mostra un'altra pagina
  const menuAperto = () => { for (const m of document.querySelectorAll(".gm:not(.gm-f),.chp-casa")) { if (m.closest(".lab-volo") || !visibile(m)) continue; const fig = m.matches(".gm") ? m.querySelector(".cht>img:not(.lab-col)") : m.querySelector(".cht-duo:not(.terra)"); if (fig && fig.getBoundingClientRect().width) return { m, fig, col: m.querySelector(".lab-col") }; } return null; };
  const immagini = e => e.matches("img") ? [e] : [...e.querySelectorAll("img")], pronte = e => Promise.race([Promise.all(immagini(e).map(i => i.decode().catch(() => { }))), attesa(700)]);
  // fermo in un punto per due fotogrammi di fila
  async function posato(f) { let a = "", t = Date.now(); while (Date.now() - t < 700) { const e = f(), r = e && e.getBoundingClientRect(), k = r && [r.left, r.top, r.width].map(Math.round).join(); if (k && k === a) return e; a = k; await quadro(); } return f(); }

  // si parte quando il gioco ha finito di prepararsi: tre fotogrammi puntuali di fila, o al massimo 900 ms
  async function calma() { const t0 = performance.now(); let p = t0, n = 0; while (n < 3 && performance.now() - t0 < 900) { await quadro(); const t = performance.now(); n = t - p < 26 ? n + 1 : 0; p = t; } }
  async function vola(g, b, prima) {
    if (volo) return; const lab = b && b.closest(".mxlab"), og = b && b.querySelector(".lab-og"); if (!og || fermo() || !og.animate || !visibile(og)) { if (prima) prima(); return apri(g); }
    volo = true; const V = el("div", { class: "lab-volo", "aria-hidden": "true" }), foglio = prepara(g.id); let st = null, partito = false; const spia = new MutationObserver(() => { if (RAD.classList.contains("mxplaying")) partito = true; });   /* si accorge del gioco anche se si apre e si chiude tra due controlli */ spia.observe(RAD, { attributes: true, attributeFilter: ["class"] }); const vedi = v => { const m = menuAperto(); if (m) for (const e of [m.fig, m.col]) if (e) e.style.visibility = v; };
    const fine = () => { spia.disconnect(); V.remove(); vedi(""); if (window.MX_PIX) window.MX_PIX.salta = false; RAD.classList.remove("lab-invola"); arrivato(); };
    try {
      st = stanza(lab, g.id, 1); V.append(st.e); document.body.append(V); if (window.MX_SFX) window.MX_SFX("clic"); await quadro(); await quadro();
      if (window.MX_PIX) window.MX_PIX.salta = true; RAD.classList.add("lab-invola"); if (prima) prima(); apri(g);
      // se il gioco si fa attendere (la prima volta si scarica) l'oggetto intanto gira sul posto
      const t0 = Date.now(); let M = null, at = null, A = null; const inGioco = () => RAD.classList.contains("mxplaying") || !!document.querySelector("#app>.screen.lab:not(.back-leave)"); while (!(M = menuAperto()) && Date.now() - t0 < 9000) { if (inGioco()) partito = true; else if (partito) return;   /* chi esce subito, con Esc o la freccia del telefono, ritrova la stanza libera */ if (!at && Date.now() - t0 > 380) { const i = await Promise.race([foglio, attesa(1)]); if (i && !(M = menuAperto())) { at = attore(g.id, i, st.R); V.append(at.e); st.og.style.visibility = "hidden"; A = at.gira({ duration: 1700, iterations: Infinity })[0]; } } await attesa(16); }
      if (!M) return; await pronte(M.fig); await calma(); const F = await posato(() => { const m = menuAperto(); return m && (g.id !== "flap" || m.fig.dataset.su) && m.fig; }); if (!F) return; await pronte(F);
      // il giro d'attesa finisce prima di partire, un po' più in fretta
      if (A) { const p = 1 - (A.effect.getComputedTiming().progress || 0); A.updatePlaybackRate(2.4); await attesa(p * 1700 / 2.4); }
      const i = await Promise.race([foglio, attesa(300)]), F2 = (menuAperto() || {}).fig; if (!F2) return; const B = F2.getBoundingClientRect(), nuovo = attore(g.id, i || null, B, F2, tubo(st, B, F2, (menuAperto() || {}).col)); await nuovo.pronta; const su = scritte(M.m); V.append(nuovo.e, su); const An = anima(st, nuovo, B, "normal", su); if (at) at.e.remove(); st.og.style.visibility = "hidden"; if (st.tubo) st.tubo.style.visibility = "hidden"; vedi("hidden");
      await finite(An); vedi(""); su.remove(); st.e.remove(); await finite([nuovo.e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: "both" })]);
    } finally { fine(); }
  }
  /* Uscire da un menu verso la stanza. esci: chiude il gioco. Se il menu non mostra la sua figura, o sotto non c'è la stanza, si esce come sempre.
     Ci passano la casetta, Esc e la freccia del telefono */
  async function torna(esci) {
    const M = !volo && menuAperto(), id = M && (M.m.matches(".gm") ? M.m.dataset.id : "chess"), schermo = M && M.m.closest(".screen"); if (!M || fermo() || !M.fig.animate || !(schermo || document.querySelector(`.lab-box [data-id="${id}"]`))) return esci();
    volo = true; const V = el("div", { class: "lab-volo", "aria-hidden": "true" }), foglio = prepara(id), figura = copia(M.fig), su = scritte(M.m); let og = null; const fine = () => { V.remove(); if (og) og.style.visibility = ""; if (window.MX_PIX) window.MX_PIX.salta = false; RAD.classList.remove("lab-invola"); arrivato(); };
    try {
      const B = M.fig.getBoundingClientRect(), box = M.m.closest(".mxch") || M.m.parentElement, sotto = copia(box, [...box.children].filter(c => c.contains(M.m) || c.matches(".chud"))), I = [...(M.m.matches(".gm") ? sotto.querySelectorAll(".gm .cht>img:not(.lab-col)") : sotto.querySelectorAll(".chp-casa .cht-duo:not(.terra)"))][0], CS = sotto.querySelector(".lab-col"); V.append(sotto); document.body.append(V); await quadro();
      if (window.MX_PIX) window.MX_PIX.salta = true; RAD.classList.add("lab-invola"); esci();
      const cerca = () => [...document.querySelectorAll(`.lab-box [data-id="${id}"] .lab-og`)].reverse().find(e => !e.closest(".lab-volo") && visibile(e)), t0 = Date.now(); while ((visibile(M.m) || !cerca()) && Date.now() - t0 < 2500) await quadro(); if (visibile(M.m) || !cerca()) return;
      const b = cerca().closest(".lab-ogg"), vb = b.closest(".lab-box"), r = b.getBoundingClientRect(), q = vb.getBoundingClientRect(); if (r.top < q.top || r.bottom > q.bottom) b.scrollIntoView({ block: "nearest" });
      og = await posato(cerca); if (!og) return; await pronte(og); const st = stanza(og.closest(".mxlab"), id, 1), i = await Promise.race([foglio, attesa(300)]), at = attore(id, i || null, B, figura, tubo(st, B, M.fig, CS)); await at.pronta;
      st.e.style.opacity = 0; V.append(st.e, at.e, su); const An = anima(st, at, B, "reverse", su); st.og.style.visibility = "hidden"; if (st.tubo) st.tubo.style.visibility = "hidden"; if (I) I.style.visibility = "hidden"; if (CS) CS.style.visibility = "hidden"; st.e.style.opacity = "";
      await finite(An); st.og.style.visibility = ""; sotto.remove(); await finite([at.e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: "both" })]);
    } finally { fine(); }
  }
  // le frecce portano al comando più vicino in quella direzione; Tab resta com'è
  function frecce(dove, sel) {
    dove.addEventListener("keydown", e => {
      const V = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], da = e.target.closest(sel); if (!V || !da || e.ctrlKey || e.altKey || e.metaKey) return; e.preventDefault(); e.stopPropagation();
      const c = r => [r.left + r.width / 2, r.top + r.height / 2], a = c(da.getBoundingClientRect()); let best = null, bd = 1e9; for (const x of dove.querySelectorAll(sel)) { if (x === da || !x.offsetParent) continue; const p = c(x.getBoundingClientRect()), dx = p[0] - a[0], dy = p[1] - a[1], av = dx * V[0] + dy * V[1], q = av + (Math.abs(dx * V[1]) + Math.abs(dy * V[0])) * 2.2; if (av > 6 && q < bd) { bd = q; best = x; } } if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: "nearest" }); }
    });
  }
  // risparmio energetico: è l'interruttore di MX_ECO (milk-game.js), che può arrivare dopo
  function eco() { const s = el("span", {}); (function put(n) { if (!window.MX_ECO) return n < 80 && setTimeout(put, 250, n + 1); const b = window.MX_ECO.row().querySelector("button"); b.classList.add("lab-eco"); s.append(b); })(0); return s; }

  /* Disegna la stanza dentro box, che è la parte che scorre; sotto (o in alto, col telefono in orizzontale) sta la striscia con l'ultimo gioco.
     o.piede: comandi in più, scritti per esteso, che si usano di rado. o.guida: il «?», da solo in fondo alla striscia. o.eco false: il risparmio energetico sta nelle impostazioni. o.prima(g): da fare prima di aprire un gioco */
  // continua verso l'alto la colonna di Quantum Mimì: ripete due file di blocchi (22 unità su 131, viste con l'angolo .16; vedi FILA in tools_lab/oggetti.js) prese dal disegno (img, posato in x, su) fino a tetto
  function colonna(tela, img, x, su, tetto) {
    if (su <= tetto) return; const c = tela.getContext("2d"), h = img.naturalHeight, f = Math.max(4, Math.round(h * 22 * Math.cos(.16) / 131)), da = Math.round(h * .03); c.imageSmoothingEnabled = false;
    for (let y = su + da; y > tetto - f; y -= f) { const v = Math.max(tetto, y), g = v - y; if (g < f) c.drawImage(img, 0, da + g, img.naturalWidth, f - g, x, v, img.naturalWidth, f - g); }
  }
  // la stessa, da sola: alta su pixel, più la fascia che resta dietro al disegno
  const colonnaSola = (img, su) => { const c = el("canvas"); c.width = img.naturalWidth; c.height = su + Math.round(img.naturalHeight * .1); colonna(c, img, 0, su, 0); return el("img", { class: "lab-col", src: c.toDataURL(), alt: "", draggable: "false", width: c.width, height: c.height }); };   // un'immagine e non una tela: così il browser la posa sugli stessi pixel del disegno
  function casa(box, o = {}) {
    const scena = el("div", { class: "lab-scena" }), piede = el("div", { class: "lab-piede" }, o.eco !== false && eco(), o.piede && o.piede()), str = el("div", { class: "lab-striscia" }); let ora = "", mossi = 0;
    box.replaceChildren(scena, piede); box.after(str);
    // solo l'ultimo gioco aperto: quello che è rimasto in sospeso si riprende dal menu del gioco
    const striscia = () => { const g = ultimo(), b = el("div", { class: "lab-testo" });
      if (g) b.append("L'ultimo gioco che hai aperto. Oppure ", tocco() ? "tocca" : "premi", " un oggetto della stanza."); else b.append(tocco() ? "Tocca un oggetto della stanza: ognuno è un gioco." : "Premi un oggetto della stanza: ognuno è un gioco.");
      str.classList.toggle("vuota", !g); str.replaceChildren(...[g && el("button", { type: "button", class: "lab-btn pri", onclick: () => vola(g, scena.querySelector(`[data-id="${g.id}"]`), o.prima) }, g.id === "lab" ? "Entra nel mondo della fisica" : (g.iniziata && g.iniziata() ? "Continua " : "Gioca a ") + g.n), b, o.guida].filter(Boolean)); };
    const monta = forza => {
      if (volo && !forza) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; const largo = innerWidth >= 1000 && innerHeight >= 500; if (largo !== (piede.parentNode === str)) { largo ? str.append(piede) : box.append(piede); }
      const chi = () => [w, h, scuro(), rivale(), by("chess").sospesa() > 0].join(); if (!forza && chi() === ora) return; let S = scegli(w, h, mossi || 56);
      const a = document.activeElement, tieni = scena.contains(a) ? a.dataset.id : "", y = box.scrollTop, costruisci = () => { scena.dataset.piani = S.piani; scena.style.setProperty("--k", "1px"); scena.replaceChildren(...PIANI[S.piani].map(r => el("div", { class: "lab-piano", style: `grid-template-columns:${r.map(id => { const l = MISURE.grande[id][0] * S.k(id); return `minmax(${S.piani === "cinque" ? 0 : l + "px"},${Math.max(l + 10, S.alto * 1.2)}fr)`; }).join(" ")}` }, el("canvas", { class: "lab-muro", "aria-hidden": "true" }), r.map(id => oggetto(by(id), S.k(id), S.kw, o.prima))))); };
      costruisci(); let P = [...scena.children]; const misura = () => P.map(p => Math.max(...[...p.querySelectorAll(".lab-et")].map(e => e.offsetHeight))); let E = misura(), et = Math.max(...E);
      if (et !== mossi) { mossi = et; const S2 = scegli(w, h, et); if (Math.abs(S2.alto - S.alto) > .5) { S = S2; costruisci(); P = [...scena.children]; E = misura(); } } ora = chi();
      // altezza dei piani: riempiono la finestra. Sul telefono ce ne sta un numero intero e in basso spunta il soffitto di quello dopo, così a riposo nessun nome è tagliato
      const minimo = S.alto + S.aria * S.kw, n = S.piani === "cinque" ? Math.max(1, Math.floor((h - 16) / (minimo + Math.max(...E)))) : P.length, alto = (h - (S.piani === "cinque" ? 16 : 0)) / n, D = scala([1], 1, FINE).p, q = S.kw / D;
      P.forEach((p, i) => {
        const H = Math.max(Math.ceil(minimo / D), Math.floor((alto - E[i]) / D)), W = Math.ceil(w / D); p.style.setProperty("--st", H * D + "px"); p.style.minHeight = S.piani === "cinque" ? Math.floor(alto) + "px" : "";
        const x0 = p.getBoundingClientRect().left, R = [...p.querySelectorAll(".lab-og")].map(m => { const r = m.getBoundingClientRect(); return [(r.left - x0) / D, r.width / D]; }), O = [...p.querySelectorAll(".lab-ogg")].slice(1).map(b => (b.getBoundingClientRect().left - x0) / D), cv = p.firstChild, L = O.length ? O : [W * .1, W * .9]; cv.style.width = W * D + "px"; cv.style.height = H * D + "px"; muro(cv, W, H, R, L, q); cv.dati = { W, H, q, og: R, lampade: L };
        // la colonna di Quantum Mimì arriva al soffitto anche quando la stanza è alta
        const j = p.querySelector('[data-id="flap"] img'); if (j) j.decode().then(() => { if (!j.isConnected) return; const a = j.getBoundingClientRect(), c = cv.getBoundingClientRect(), x = Math.round((a.left - c.left) / D), y = Math.round((a.top - c.top) / D); cv.dati.colonna = (t, dx) => colonna(t, j, x + dx, y, Math.round(8 * q)); cv.dati.colonna(cv, 0); cv.dati.su = (y - Math.round(8 * q)) * D; }, () => { });
      });
      box.scrollTop = y; if (tieni) { const f = scena.querySelector(`[data-id="${tieni}"]`); if (f) f.focus({ preventScroll: true }); }
    };
    box.lab = () => { const a = document.activeElement, id = scena.contains(a) ? a.dataset.id : a === document.body || !a.getClientRects().length ? aperto : ""; striscia(); monta(1); const f = id && scena.querySelector(`[data-id="${id}"]`); if (f) f.focus({ preventScroll: true }); };
    striscia(); new ResizeObserver(() => monta()).observe(box); if (document.fonts) document.fonts.ready.then(() => box.isConnected && monta(1));
    frecce(scena, ".lab-ogg");
    return box;
  }
  /* Il menu di un gioco: ti sei avvicinato al suo oggetto nella stanza. Copre tutto il riquadro del gioco (box), quindi la partita sotto non cambia.
     o: { id, t: nome, fig: id dell'oggetto, tasti: [{ n, go, pri, k }], testo (html): solo se dice qualcosa che cambia, mai la descrizione del gioco, record: () => ({ t: etichetta, v: valore, s: il resto }) o niente, appeso al muro da solo, casse: gioco di MX_CHEST, musica: true, esci }
     solo: una pagina (come in foglio) al posto del menu, per le regole aperte durante la partita
     → { e, via(): toglie il menu, foglio({ t, html, tasti, dopo }): una pagina con testo o scelte, casa(): torna al menu } */
  function menu(box, o) {
    const g = el("div", { class: "mxlab chp gm", "data-id": o.fig || o.id, tabindex: "-1", role: "group", "aria-label": o.t }), barra = el("div", { class: "gm-bar" }), corpo = el("div", { class: "chp-b" }), piede = el("div", { class: "chp-f" }); let ora = "", foglio = null, chiuso = false, scelto = 0;
    const casetta = el("button", { type: "button", class: "mxhome", "aria-label": "Esci dal gioco", title: "Esci dal gioco (Esc)", onclick: () => torna(() => o.esci()) }), nome = el("b", {}, o.t); casetta.innerHTML = window.MX_HOME_ICON || "";
    barra.append(casetta, ...(window.MX_SOUND_BTN ? [window.MX_SOUND_BTN(), o.musica && window.MX_SOUND_BTN("music")].filter(Boolean) : []), nome, ...(o.barra || [])); g.append(barra, corpo, piede);
    // la partita sotto non deve sentire né dita né tasti; Esc in una pagina torna al menu
    for (const n of ["pointerdown", "pointermove", "pointerup", "touchstart", "touchmove", "touchend", "mousedown", "click", "wheel"]) g.addEventListener(n, e => e.stopPropagation(), { passive: true });
    const esc = () => { if (foglio) (foglio.dietro || casa)(); else torna(() => o.esci()); }; g.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); esc(); } else if (e.key !== "Tab") e.stopPropagation(); });
    // la freccia del telefono (MX_INDIETRO, in milk-game.js): da una pagina a quella prima; dal menu risponde false e si esce dal gioco. f.gesto: dove porta la freccia, se non è lo stesso posto di Esc
    g.indietro = () => { if (!foglio) return false; (foglio.gesto || foglio.dietro || (o.tasti && o.tasti.length ? casa : o.esci))(); return true; };
    // se il tasto premuto è sparito dalla pagina il fuoco non è più qui dentro: Esc vale lo stesso
    const fuori = e => { if (e.key === "Escape" && !chiuso && e.target === document.body && !(window.MX_CHEST && window.MX_CHEST.isOpen())) { e.stopImmediatePropagation(); esc(); } }; document.addEventListener("keydown", fuori, true);
    const tasto = (b, i) => el("button", { type: "button", class: "lab-btn" + (b.pri ? " pri" : ""), "data-k": b.k, disabled: b.no, onclick: () => { if (!foglio) scelto = i; if (window.MX_SFX) window.MX_SFX("clic"); b.go(); } }, b.pri && !foglio && via(), b.n);
    const forma = () => { const w = box.clientWidth, h = box.clientHeight; g.dataset.f = h < 500 && w > h ? "basso" : w < 700 ? "tel" : ""; g.classList.toggle("largo", w >= 1000); return [w, h]; };
    const monta = forza => {
      const [w, h0] = forma(); if (foglio || !w || !h0) return; const st = corpo.firstChild, h = corpo.clientHeight - (st.nextSibling ? st.nextSibling.offsetHeight : 0), k0 = [w, h, scuro()].join(); if (!forza && k0 === ora) return; ora = k0;
      const D = window.devicePixelRatio || 1, tel = g.dataset.f, tit = window.MX_GUI3 ? window.MX_GUI3.text(o.t, { h: tel === "basso" ? 28 : tel ? w < 350 ? 28 : 36 : 52, w: tel === "basso" ? w * .34 : w - 40, a: "l", f: /^Muurtal/.test(o.t) && window.MX_KFONT ? "Muurtal" : "" }) : el("span", {}, o.t), ht = el("h2", { "aria-label": o.t }, tit), cv = el("canvas", { "aria-hidden": "true" });
      const id = o.fig || o.id, rec = o.record && o.record(), targa = rec && el("div", { class: "gm-rec" }, el("span", {}, rec.t), el("b", {}, rec.v), rec.s && el("span", {}, rec.s)), stretto = tel === "tel", alto = (tel === "basso" ? 0 : (parseFloat(tit.style.height) || 60) + 44) + (stretto && targa ? 40 : 0), liberi = Math.max(tel ? 150 : 200, h - alto);
      // vuoto: quanta parte dell'immagine è trasparente sopra l'oggetto. q: pixel del disegno per unità, k: px dello schermo per pixel del disegno
      const vuoto = VUOTO[id] || 0, [a0, b0] = MISURE.grande[id], S = scala(ZOOM, Math.min(w * (tel === "basso" ? .48 : .94) / a0, liberi / (b0 * (1 - vuoto) + 6))), q = S.z, k = S.p, a = Math.round(a0 * q), b = Math.round(b0 * q);
      const H = Math.max(Math.ceil(h / k), Math.ceil(b * (1 - vuoto) + 8 * q)), W = Math.ceil(w / k), img = immagine("m-" + id, q, a, b), x = Math.round((W - a) / 2), giu = Math.round(5 * q); st.style.cssText = `--k:${k}px;--st:${H * k}px;height:${h}px`;
      img.style.cssText = `position:absolute;left:${x * k}px;bottom:${giu * k}px;width:${a * k}px;height:${b * k}px`; cv.style.cssText = `width:${W * k}px;height:${H * k}px;top:auto!important;bottom:0`; muro(cv, W, H, [[x, a]], w < 700 ? [] : [Math.round(W * .77)], q);
      img.onclick = () => { const b = o.tasti.find(q => q.pri); if (b) b.go(); }; st.replaceChildren(cv, img, el("div", { class: "cht-t", style: `top:${Math.round(8 * S.k + (tel === "basso" ? 6 : 12))}px` }, ht, stretto && targa), !stretto && targa && Object.assign(targa, { style: `top:${Math.round(8 * S.k + (tel === "basso" ? 10 : 20))}px` }) || "");
      // la colonna di Quantum Mimì arriva al soffitto
      if (id === "flap") img.decode().then(() => { if (!cv.isConnected) return; const tetto = Math.round(8 * q), su = H - giu - b - tetto; img.dataset.su = Math.max(0, su) * k; if (su <= 0) return; const c = colonnaSola(img, su); c.style.cssText = `left:${x * k}px;top:${tetto * k}px;width:${a * k}px;height:${c.height * k}px`; c.style.visibility = img.style.visibility; img.before(c); }, () => { });
    };
    function casa() {
      foglio = null; g.classList.remove("gm-f"); corpo.scrollTop = 0; ora = ""; const T = el("div", { class: "gm-tasti" }, o.tasti.map(tasto)); corpo.replaceChildren(el("div", { class: "cht" }), T); const p = el("p", {}); p.innerHTML = typeof o.testo === "function" ? o.testo() : o.testo || "";
      piede.replaceChildren(...(p.innerHTML ? [p] : []), ...(o.piede ? [o.piede()].flat() : []), ...(o.casse && window.MX_CHEST ? [window.MX_CHEST.row(o.casse, 0, { done: () => { if (!chiuso && !foglio) casa(); } })] : []), eco()); forma(); monta(1); frecce(T, "button"); (T.children[scelto] || T.firstChild).focus({ preventScroll: true });
    }
    // una pagina: f.html è testo o un elemento; f.tasti stanno sotto, sempre visibili; dietro: dove porta Esc (di norma il menu)
    function pagina(f) {
      foglio = f; g.classList.add("gm-f"); forma(); const c = el("div", { class: "chp-tx" }, el("h2", {}, f.t)); if (typeof f.html === "string") c.insertAdjacentHTML("beforeend", f.html); else c.append(f.html); corpo.replaceChildren(c); corpo.scrollTop = 0;
      // il tasto principale sta sempre in basso a destra
      const T = (f.tasti || []).map(tasto); piede.replaceChildren(...(f.indietro === false ? [] : [el("button", { type: "button", class: "lab-btn", "data-k": "indietro", onclick: () => { if (window.MX_SFX) window.MX_SFX("clic"); (f.dietro || casa)(); } }, "Indietro")]), ...T.filter(b => !b.matches(".pri")), ...(f.nota ? [el("p", {}, f.nota)] : []), ...T.filter(b => b.matches(".pri"))); (piede.querySelector(".pri:not(:disabled)") || piede.querySelector("button") || g).focus({ preventScroll: true }); if (f.dopo) f.dopo(c, piede); return c;
    }
    box.querySelectorAll(":scope>.gm").forEach(x => x.via ? x.via() : x.remove()); box.append(g); box.classList.add("gm-on");
    const a = new ResizeObserver(() => { forma(); monta(); }), b = new MutationObserver(() => monta()); a.observe(box); b.observe(RAD, { attributes: true, attributeFilter: ["data-theme"] }); if (document.fonts) document.fonts.ready.then(() => { if (!chiuso) monta(1); });
    g.via = () => { if (chiuso) return; chiuso = true; document.removeEventListener("keydown", fuori, true); a.disconnect(); b.disconnect(); if (g.contains(document.activeElement)) document.activeElement.blur(); g.remove(); if (!box.querySelector(":scope>.gm")) box.classList.remove("gm-on"); };
    if (o.solo) pagina({ indietro: false, ...o.solo }); else casa(); return { e: g, via: g.via, indietro: g.indietro, foglio: pagina, casa, get aperto() { return !chiuso; } };
  }

  const voce = ([n, f, d]) => `<div><b>${n}</b><em>${f}</em><span>${d}</span></div>`;
  // «Che cosa si può fare» nel laboratorio di Mimì e Mumù: telefono (mobile/app.js) e computer (milk-game.js, laboratorio.html)
  const regole = () => {
    const mimi = `<h3>Mimì, nel mondo quantistico (tema chiaro)</h3><div class="chp-el gm-voci">${[
      ["La mucca", "Eₙ → E₁ + ħω", "Colpita sale di un livello, poi ricade a terra ed emette un fotone. Se la colpisci ancora mentre è in alto sale di più, fino a E₅, e il fotone cambia colore."],
      ["Spettro del giorno", "ν = ΔE / h", "Ogni giorno un elemento diverso, con i colori delle sue righe vere. Colpisci i fotoni con il cannone nell'ordine indicato: il salto da E₂ dà la riga meno energetica, quello da E₅ la più energetica. Fuori ordine non conta. Completo vale 60 muuoni, una volta al giorno."],
      ["Cannone all'uranio", "E = hν", "Tocca l'icona e il cannone compare in basso al centro. La canna segue il puntatore; col dito, tieni premuto e trascina. Vicino alla mucca o a un fotone la mira si aggancia: lascia per sparare un proiettile."],
      ["Scatola di Schrödinger", "|ψ⟩ = α|viva⟩ + β|morta⟩", "Trascinala sulla mucca per chiuderla dentro. Tocca la scatola per aprirla e far uscire la mucca."],
      ["Scanner a raggi X", "|α|² = |β|² = ½", "Compare quando la mucca è nella scatola. Passalo sopra: ogni passaggio è una nuova misura, viva o morta, 50% e 50%."]].map(voce).join("")}</div>`;
    const mumu = `<h3>Mumù, nel mondo astronomico (tema scuro)</h3><div class="chp-el gm-voci">${[
      ["Mumù astronauta", "p = m v", "Prendila e lanciala: vola nella direzione in cui la lasci e rimbalza sui bordi. Dopo tre rimbalzi torna a galleggiare."],
      ["Costellazione di oggi", "12 costellazioni vere", "Ogni giorno una costellazione diversa. Lancia Mumù sulle stelle nell'ordine indicato: la prossima è quella fra i quattro angoli arancioni. Completa vale 60 muuoni, una volta al giorno."],
      ["Buco nero", "F = G m M / r²", "La gravità curva i lanci che gli passano vicino: usala per girargli intorno. Chi supera l'orizzonte non torna, e Mumù ricomincia dal suo posto. Le stelle già toccate restano."]].map(voce).join("")}</div>`;
    return `<p>Nessuna classifica e nessuna fine: si prova e si guarda che cosa succede. Il tasto del tema cambia mondo.</p>` + (document.documentElement.dataset.theme === "dark" ? mumu + mimi : mimi + mumu); };

  const ridisegna = () => document.querySelectorAll(".mxlab .lab-box").forEach(b => b.lab && b.lab());
  let gioca = RAD.classList.contains("mxplaying"), tema = RAD.dataset.theme;
  new MutationObserver(() => { const g = RAD.classList.contains("mxplaying"), t = RAD.dataset.theme; if (gioca && !g || t !== tema) ridisegna(); gioca = g; tema = t; }).observe(RAD, { attributes: true, attributeFilter: ["class", "data-theme"] });

  // la guida «?» (milk-tour.js) è una sola: nella schermata dei giochi sta nella striscia in basso, altrove torna in basso a destra
  const guida = () => { const b = document.getElementById("mxhelp"); if (!b || !window.MX_GAMES) return; const S = [...document.querySelectorAll("#app>.screen")].pop(), posto = S && S.querySelector(".lab-guida");
    if (posto) { if (b.parentNode !== posto) { posto.append(b); document.body.classList.remove("mxh"); } } else if (b.parentNode !== document.body) { document.body.append(b); document.body.classList.add("mxh"); } };
  if (window.MX_GAMES) { new MutationObserver(guida).observe(document.body, { childList: true }); guida(); }
  // si torna alla stanza da un'altra schermata (il laboratorio della mucca): di nuovo sull'oggetto da cui si era partiti
  { const a = document.getElementById("app"); let era = null; if (a) new MutationObserver(() => { guida(); const S = [...a.querySelectorAll(":scope>.screen")].pop(); if (S !== era && S && S.matches(".s-games")) setTimeout(ridisegna, 450); era = S; }).observe(a, { childList: true }); }

  // l'oggetto di un gioco da solo, per esempio nelle classifiche. Accetta anche il vecchio nome del gruppo grafico ("gchess")
  const figura = id => { id = id.replace(/^g(?=[a-z]{3,})/, ""); const m = MISURE.alta[id]; return m && immagine(id, "alta", ...m); };
  window.MX_LAB = { regole, G, by, casa, figura, ridisegna, apri, el, via, eco, frecce, piano, pezzo, TAVOLO, TZOOM, scala, menu, torna, inVolo, dopo };
})();
