/* MILKeX — Mumù Kart: corse in pixel art viste da dietro, su strade 3D con salite, giri della morte, cannoni e avvitamenti.
   La guida si calcola sulla mappa piatta (x, y, più z = altezza sopra la strada); A.lift dice dove cade ogni punto nello spazio.
   Dieci mucche, ognuna col suo veicolo e la sua abilità. Da soli contro i bot, a tempo, oppure online fino a 10.
   Online ognuno fa muovere il proprio kart e lo racconta a chi ospita, che muove anche i bot e rimanda tutto a tutti;
   se chi ospita esce, il server passa il compito a un'altra persona e la gara continua. Disegni e piste: milk-kart-art.js. */
(() => {
  if (window.MX_KART_OPEN) return;
  const A = window.MX_KART_ART, { CH, BY, TR, TB, path, at, lift } = A, PX = window.MX_PX, KX = window.MX_CHEST, SFX = (n, v = .5) => { try { window.MX_SFX && window.MX_SFX(n, v); } catch { } };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const { sin, cos, atan2, hypot, floor, round, max, min, abs, random, PI, sqrt, sign } = Math, TAU = PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, pick = a => a[random() * a.length | 0], INK = "#140c1e", nrm = a => atan2(sin(a), cos(a));
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } }, js = (k, d) => { try { return JSON.parse(ls.get(k)) || d; } catch { return d; } };
  const num = n => round(n).toLocaleString("it-IT"), clock = t => { t = max(0, t); const m = floor(t / 60), s = t - m * 60; return m + ":" + (s < 9.995 ? "0" : "") + s.toFixed(2).replace(".", ","); };
  const eqId = s => { const x = KX && KX.eq("kart", s); return x ? x.id : ""; }, ab = id => !!KX && KX.ab("kart", id), item = (id, s) => { const g = KX && KX.GAMES.kart, x = g && g.by[String(id)]; return x && x.s === s ? x : null; };

  // ------------------------------------------------------------------ oggetti: w = peso per chi è in testa e per chi è in coda
  const IT = {
    fot: { n: "Fotone", d: "Una spinta alla velocità della luce, o quasi.", w: [2, 5] },
    ele: { n: "Elettrone", d: "Va dritto e rimbalza sui bordi. Parte all'indietro se lo lanci mentre freni o, sul telefono, senza premere GAS.", w: [4, 1] },
    pos: { n: "Positrone", d: "Insegue chi hai davanti finché non si annichila.", w: [1.5, 4] },
    buca: { n: "Buca di potenziale", d: "Si lascia dietro. Chi ci cade ci resta per un po'.", w: [5, .2] },
    campo: { n: "Campo magnetico", d: "Uno scudo che para un colpo solo.", w: [3, 1] },
    ent: { n: "Entanglement", d: "Scambia il tuo stato con chi hai davanti, posizione compresa.", w: [0, 2.2] },
    inc: { n: "Indeterminazione", d: "A chi ti precede si invertono destra e sinistra.", w: [0, 2] },
    nova: { n: "Supernova", d: "Percorre la pista fino a chi è in testa. E scoppia.", w: [0, 1.6] },
    higgs: { n: "Bosone di Higgs", d: "Diventi pesantissima: niente ti ferma e chi tocchi gira.", w: [0, 2.6] }
  }, ITK = Object.keys(IT);
  const CLS = [{ id: "eV", v: 178, m: 1, sk: .82, el: .26, gu: 3.8, d: "per prendere confidenza" }, { id: "keV", v: 212, m: 1.3, sk: .892, el: .19, gu: 2.8, d: "velocità da esame" }, { id: "MeV", v: 248, m: 1.6, sk: .945, el: .13, gu: 2, d: "si curva solo in derapata" }], PTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2], CUPS = ["Coppa Quantistica", "Coppa Cosmica"];
  const STM = 3;   // stelle che servono per caricare l'abilità
  // quanto valgono le abilità, tarate in gara: ognuna deve far guadagnare circa lo stesso sulle avversarie
  const AV = { mimi: [4, 1.2], mumu: [1.9, 1.42], einstein: [4, 2.2, .62], curie: [6, 1.1, .7, 115], newton: [3, 1.05], oppenheimer: [155], tesla: [3], noether: [6, 1.09], schrodinger: [4, 1.17], meitner: [1.1, 1.3] };
  const DRC = ["#cdb8f2", "#b06bff", "#5fe3ff", "#ffd35c"], DRN = ["", "ULTRAVIOLETTO", "RAGGI X", "RAGGI GAMMA"], DRT = [.62, 1.35, 2.3];

  // ------------------------------------------------------------------ pagina
  const css = document.createElement("style");
  css.textContent = `
.mxkt{position:fixed;inset:0;z-index:8400;background:#0b0814;color:#f3edff;font:400 16px/1.5 "Geist",system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.mxkt[hidden]{display:none}.mxkt *{box-sizing:border-box}.mxkt>canvas{position:absolute;inset:0;image-rendering:pixelated;display:block}
.mxkt button{font:inherit;color:inherit;cursor:pointer;margin:0}.mxkt :focus-visible{outline:3px solid #ffd35c;outline-offset:2px}
.mxkt .ktt{position:absolute;top:calc(10px + env(safe-area-inset-top));display:flex;gap:8px;z-index:6}.mxkt .ktl{left:calc(12px + env(safe-area-inset-left))}.mxkt .ktr{right:calc(12px + env(safe-area-inset-right))}
.mxkt .ib{width:44px;height:44px;padding:0;display:grid;place-items:center;background:#241a3e;border:3px solid #140c1e;box-shadow:inset 2px 2px 0 #55438a,inset -2px -2px 0 #170f2b}.mxkt .ib[hidden]{display:none}.mxkt .ib svg{width:21px;height:21px}.mxkt .ib:active{box-shadow:inset 2px 2px 0 #170f2b,inset -2px -2px 0 #55438a}
.mxkt .kto{position:absolute;inset:0;z-index:5;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;display:grid;place-items:center;padding:calc(66px + env(safe-area-inset-top)) calc(14px + env(safe-area-inset-right)) calc(20px + env(safe-area-inset-bottom)) calc(14px + env(safe-area-inset-left));background:rgba(11,8,20,.62)}.mxkt .kto:empty{display:none}
.mxkt .pan{width:min(780px,100%);padding:24px}.mxkt .pan.s{max-width:480px;text-align:center}
.mxkt .pan canvas{image-rendering:pixelated;max-width:100%}.mxkt .pan canvas.t{display:block;margin:0 auto 10px}.mxkt .pan p{margin:0 0 12px;color:var(--g-2);text-wrap:pretty}.mxkt .pan.s p{max-width:44ch;margin-inline:auto}
.mxkt .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:14px 0 4px}
.mxkt .bt{min-height:44px;padding:8px 18px}.mxkt .bt:disabled{opacity:.45;cursor:default}
.mxkt .rec{font:500 14px "Geist Mono",monospace;color:#ffd35c;margin:0 0 6px}.mxkt ol{margin:10px auto 4px;padding:0;list-style:none;max-width:340px;text-align:left;font-size:14.5px;color:#c9bee6}
.mxkt .ktc{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--s-2) var(--s-4);margin:var(--s-3) auto 0!important;color:var(--ink-2)}.mxkt .ktc b{color:var(--ink)}
.mxkt .chp-el canvas{width:39px;height:39px;image-rendering:pixelated;grid-row:1/9}.mxkt .chp-el>div{grid-template-columns:44px minmax(0,1fr)}
.mxkt :is(.kg,.tg,.tabs) button{border:1px solid var(--g-fil);border-radius:8px;background:none;color:var(--g-tx)}.mxkt :is(.kg,.tg,.tabs) button.on{border-color:var(--g-pur);background:var(--g-soft);box-shadow:inset 0 -3px 0 var(--g-pur)}@media (hover:hover){.mxkt :is(.kg,.tg,.tabs) button:not(.on,:disabled):hover{background:var(--g-hov)}}
.mxkt .ktg{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:var(--s-5);align-items:start;margin-top:var(--s-4)!important}
.mxkt .kg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:var(--s-2)}.mxkt .kg button{padding:0;aspect-ratio:1.15;display:grid;place-items:center;overflow:hidden}.mxkt .kg canvas{width:100%;height:auto;margin-bottom:-6%;image-rendering:pixelated}
.mxkt .kd{display:grid;grid-template-columns:150px minmax(0,1fr);gap:var(--s-2) var(--s-4);align-items:start}.mxkt .kd>canvas{width:150px;height:150px;image-rendering:pixelated}.mxkt .kd h3{margin:0;font:500 var(--t-section)/1.25 "Geist",system-ui,sans-serif}.mxkt .kd small{font-size:var(--t-body)}.mxkt .kd p{margin-top:var(--s-3);color:var(--ink-2)}
.mxkt .st{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:var(--t-body);color:var(--ink-2);margin-top:var(--s-3);align-items:center;max-width:320px}.mxkt .st i{height:8px;border-radius:2px;background:linear-gradient(var(--g-pur) 0 0) 0/var(--v) 100% no-repeat var(--g-fil)}
.mxkt .tg{display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));gap:var(--s-2);margin-top:var(--s-4)}.mxkt .tg button{display:flex;gap:var(--s-3);align-items:center;padding:var(--s-2);text-align:left;font-size:var(--t-body);line-height:1.3;font-weight:500}.mxkt .tg canvas{width:52px;height:52px;flex:none;image-rendering:pixelated}.mxkt .tg button:disabled{opacity:.55;cursor:default}.mxkt .tg small{display:block;font-weight:400}
.mxkt .tg.cop{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}.mxkt .tg.cop button{flex-wrap:wrap;padding:var(--s-4)}.mxkt .tg.cop span{flex-basis:100%;font-size:var(--t-item)}.mxkt .tg.cop canvas{width:60px;height:60px}
.mxkt h4{margin:14px 0 8px;font-size:14px;font-weight:500;color:var(--g-tx)}.mxkt .tabs{display:flex;gap:8px;flex-wrap:wrap}.mxkt .tabs button{flex:1;min-height:44px;padding:7px 12px;font-weight:500;font-size:14px}.mxkt .tabs button small{display:block;font-weight:400;font-size:12px;line-height:1.35;color:var(--g-mut)}
.mxkt .lob{list-style:none;margin-block:12px;padding:0;display:grid}.mxkt .lob li{display:flex;align-items:center;gap:10px;border-top:1px solid var(--g-fil);padding:5px 10px;min-height:44px;color:var(--g-tx)}.mxkt .lob li.me{background:var(--g-soft);box-shadow:inset 3px 0 0 var(--g-pur)}.mxkt .lob li>span{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mxkt .lob li>b{font:500 14px "Geist Mono",monospace;min-width:26px;color:var(--g-mut)}.mxkt .lob li>em{font:400 13px "Geist Mono",monospace;color:var(--g-2)}.mxkt .lob li.e{color:var(--g-mut)}.mxkt .lob canvas{width:40px;height:40px;margin:-8px -4px -4px;image-rendering:pixelated}
.mxkt .lob.two{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0 var(--s-5)}
.mxkt input{font:inherit;width:100%;max-width:260px;padding:10px 12px;background:var(--g-pan);border:1px solid var(--g-fil);border-radius:8px;color:var(--g-tx);user-select:text;-webkit-user-select:text}.mxkt .mxname small,.mxkt .mxname label{color:#b9addb}
@media (max-width:859px),(max-height:499px){.mxkt .ktg{grid-template-columns:minmax(0,1fr);gap:var(--s-4)}}@media (max-height:499px){.mxkt .ktg{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.mxkt .kd{grid-template-columns:110px minmax(0,1fr)}.mxkt .kd>canvas{width:110px;height:110px}}
@media (max-width:480px){.mxkt .pan{padding:18px 14px}.mxkt .kd{grid-template-columns:112px minmax(0,1fr);gap:4px 12px}.mxkt .kd>canvas{width:112px;height:112px}.mxkt .tg{grid-template-columns:1fr 1fr}.mxkt .tg canvas{width:44px;height:44px}.mxkt .tg.cop canvas{width:52px;height:52px}}
.mxkt .dia{text-align:left;margin:14px 0 4px;border-block:1px solid var(--g-fil)}.mxkt .dia summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:var(--g-tx);font-weight:500}.mxkt .dia summary::after{content:"";width:8px;height:8px;margin-left:auto;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}.mxkt .dia[open] summary::after{transform:rotate(225deg)}.mxkt .dia p{max-width:none!important;margin:0 0 6px!important}
html.mxkart{overflow:hidden}`;
  document.head.append(css);
  const I = { home: '<path d="M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6"/>', pause: '<path d="M8 5v14M16 5v14"/>', snd: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>', mute: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>' }, svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">${I[k]}</svg>`;
  const box = document.createElement("div"); box.className = "mxkt"; box.hidden = true; box.setAttribute("role", "application"); box.setAttribute("aria-label", "Mumù Kart");
  box.innerHTML = `<canvas></canvas><div class="ktt ktl"><button class="ib" id="ktH" type="button" aria-label="Esci dal gioco">${svg("home")}</button><button class="ib" id="ktS" type="button" aria-label="Suoni">${svg("snd")}</button></div><div class="ktt ktr"><button class="ib" id="ktP" type="button" aria-label="Pausa">${svg("pause")}</button></div><div class="kto" id="ktO"></div>`;
  document.body.append(box);
  const cv = box.querySelector("canvas"), ctx = cv.getContext("2d", { alpha: false }), over = box.querySelector("#ktO"), $ = s => box.querySelector(s);
  // la stessa scritta scolpita del menu, come in ogni gioco
  const title = (s, sc = 4, c = "#ffd35c", c2 = "#f0742f") => { if (window.MX_GUI3) return window.MX_GUI3.title(s, sc); const w = PX.width(s) + 2, d = PX.mk(w, 11), x = d.getContext("2d"); PX.text(x, s, 1, 1, { c, c2, o: INK }); d.className = "t"; d.style.width = w * min(sc, floor((min(innerWidth, 480) - 60) / w * 2) / 2 || 1) + "px"; d.setAttribute("role", "img"); d.setAttribute("aria-label", s); return d; };
  const slot = (id, c) => { const e = over.querySelector(id); if (e) e.replaceWith(c); };

  let F0 = 200; const LC = document.createElement("canvas"), LX = LC.getContext("2d"); let ZB = null, CW = 0, CV = 0, Z = 3, VW = 0, VH = 0, LZ = 1, F = 200, HOR = 80, CD = 80, CHH = 33, img = null, buf = null, safeT = 0, safeL = 0, safeB = 0;
  function size() {
    const DR = min(3, devicePixelRatio || 1); CW = box.clientWidth || innerWidth; CV = box.clientHeight || innerHeight; const short = min(CW, CV), want = short < 560 ? 196 : 236; Z = max(1, round(DR * short / want)); VW = Math.ceil(CW * DR / Z); VH = Math.ceil(CV * DR / Z); LZ = Z / DR; cv.width = VW; cv.height = VH; cv.style.width = VW * LZ + "px"; cv.style.height = VH * LZ + "px"; ctx.imageSmoothingEnabled = false;
    const s = min(VW, VH), tall = VH > VW; F = F0 = s * 1.05; CD = F * .373; HOR = round(tall ? VH * .33 : VH * .4); CHH = CD * (tall ? .62 : .47); img = ctx.createImageData(VW, VH); buf = new Uint32Array(img.data.buffer); ZB = new Float32Array(VW * VH); LC.width = VW; LC.height = VH; SK = null;
    const d = document.createElement("div"); d.style.cssText = "position:absolute;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom) env(safe-area-inset-left)"; box.append(d); const q = getComputedStyle(d); safeT = parseFloat(q.paddingTop) || 0; safeL = parseFloat(q.paddingLeft) || 0; safeB = parseFloat(q.paddingBottom) || 0; d.remove();
  }
  addEventListener("resize", () => { if (!box.hidden) size(); });

  // ------------------------------------------------------------------ stato della gara
  // piste della seconda versione: record, fantasmi e stanze online hanno un nome loro, perché i tracciati di prima non sono confrontabili
  const V3 = "_3d", tid = id => String(id || "").replace(V3, ""), is3 = id => String(id || "").endsWith(V3), agg = m => /-v3$/.test(String(m.ch || ""));
  let G = null, me = 0, raf = 0, last = 0, SK = null, MAP = null, AUTO = false, Q = [], queue = new Set();
  let st = Object.assign({ ch: "mumu", tr: "fend", cl: 0, cup: 0 }, js("milkex.kart.pick", {})); if (!BY[st.ch]) st.ch = "mumu"; if (!TB[st.tr]) st.tr = "fend"; st.cl = cl(st.cl | 0, 0, 2); st.cup = st.cup ? 1 : 0; st.sens = [0, 1, 2].includes(st.sens) ? st.sens : 1; delete st.tilt;
  const keep = () => ls.set("milkex.kart.pick", JSON.stringify(st)), hasT = T => !T.chest || !!(KX && KX.has && KX.has("kart", T.id)), look = () => [st.ch, eqId("livrea"), eqId("mucca"), eqId("scia"), "v3"].join("-");
  function parseLook(s) { const [c, l, m, t] = String(s || "").split("-"), li = item(l, "livrea"), mu = item(m, "mucca"), sc = item(t, "scia"); return { ch: BY[c] ? c : "mumu", liv: li ? { id: li.id, k: li.v.k } : null, suit: mu ? Object.assign({ id: mu.id }, mu.v) : null, tr: sc ? sc.v.c : null }; }
  function racer(i, o) {
    const C = BY[o.ch] || CH[0]; return { i, ch: C.id, C, liv: o.liv || null, suit: o.suit || null, trc: o.tr || null, name: o.name || C.n, human: !!o.human, own: o.own !== false, cpu: !o.human, x: 0, y: 0, z: 0, vz: 0, a: 0, va: 0, v: 0, st: 0, ix: 0, lap: -1, lat: 0, in: { x: 0, d: false, b: false, g: true }, dr: 0, dc: 0, bo: 0, bp: 1.3, sp: 0, iv: 0, sh: 0, mir: 0, hi: 0, tun: 0, sup: 0, aur: 0, slo: 0, rev: 0, sl: 0, zap: 0, fall: 0, it: "", roll: 0, coins: 0, en: 0, fin: 0, best: 0, ls: 0, pos: i + 1, lane: random() * 1.2 - .6, think: 1 + random() * 3, sk: 1, trick: 0, hop: 0, wrong: 0, hold: 0, ab: o.ab || "" };
  }
  const total = R => R.lap * G.N + R.ix, near = (R, w = 14) => { const S = G.S, N = G.N; let b = R.ix, bd = 1e9; for (let k = -w; k <= w; k++) { const j = (R.ix + k + N) % N, s = S[j], d = (s.x - R.x) ** 2 + (s.y - R.y) ** 2; if (d < bd) { bd = d; b = j; } } const d = b - R.ix; if (R.lap != null) { if (d < -N / 2) R.lap++; else if (d > N / 2) R.lap--; } R.ix = b; const s = S[b]; R.lat = (R.x - s.x) * -s.ty + (R.y - s.y) * s.tx; return s; };
  // la pista può passare sopra sé stessa: due cose sono vicine solo se lo sono anche lungo il percorso
  const vic = (a, b, m = 40) => { const d = abs(a.ix - b.ix); return min(d, G.N - d) < m; }, volo = R => !!(G && G.S[R.ix] && G.S[R.ix].cn);
  const say = (t, s, l = 2, c = "#ffd35c") => { if (G) G.msg = { t, s, l, c }; }, mine = () => G && G.R[me];

  function setup(o) {   // o: { mode, tr, cls, list, net }
    const T = TB[o.tr] || TR[0], S = path(T); if (!MAP || MAP.id !== T.id) { MAP = Object.assign({ id: T.id }, A.paint(T)); SK = null; }
    G = { mode: o.mode, T, S, N: S.length, cls: o.cls, C: CLS[o.cls], net: o.net || "", R: o.list, t: o.net ? -6.4 : -4.2, laps: 3, O: [], D: [], FX: [], PA: [], BX: [], QU: [], PR: A.props(T), msg: null, paused: false, over: false, done: 0, ev: [], id: 1, first: 0, shake: 0, sem: 0, got: performance.now(), rec: [], ghost: null, demo: o.mode === "demo", cam: null };
    G.R.forEach((R, k) => { const g = o.order ? o.order.indexOf(R.i) : k, q = at(T, 1 - (46 + g * 21) / T.L, g % 2 ? .42 : -.42); Object.assign(R, { x: q.x, y: q.y, a: q.a, va: q.a, ix: q.i, lap: -1, v: 0 }); R.sk = R.human ? 1 : G.C.sk + (random() - .5) * .05; if (o.mode === "time") R.it = "fot"; });
    G.SO0 = T.so.map(([s]) => at(T, s).i); if (o.mode !== "time") for (const s of T.q) for (let k = 0; k < 5; k++) { const q = at(T, s, (k - 2) * .4); G.BX.push({ x: q.x, y: q.y, ix: q.i, l: (k - 2) * .4, off: 0 }); }
    for (const [s, l] of T.c) for (let k = 0; k < 5; k++) { const q = at(T, s + k * 34 / T.L, l + sin(k) * .12); G.QU.push({ x: q.x, y: q.y, ix: q.i, off: 0 }); }
    // stelle: a tre a tre, a metà strada fra un gruppo di scatole e l'altro, mai dove si vola o si gira a testa in giù
    if (o.mode !== "time") T.q.forEach((s, i) => { const e = T.q[(i + 1) % T.q.length] + (i + 1 < T.q.length ? 0 : 1); let j = at(T, (s + (e - s) * .5) % 1).i, n = 0; const no = k => { for (let d = -5; d < 6; d++) { const q = S[(k + d + S.length) % S.length]; if (q.cn || q.gp || q.lp || q.rl) return true; } return G.SO0.some(o => abs(o - k) < 8); }; while (no(j) && n++ < 160) j = (j + 1) % S.length; const l = i % 2 ? .4 : .58; for (const k of [-l, 0, l]) { const q = at(T, j / S.length, k); G.QU.push({ x: q.x, y: q.y, ix: q.i, l: k, off: 0, st: 1 }); } });
    G.SO = T.so.map(([s, l, r, k]) => { const q = at(T, s, l); return { x: q.x, y: q.y, ix: q.i, l, r, k }; }); G.MV = T.mv.map(m => ({ m, x: 0, y: 0, z: 0, ix: 0, l: 0, on: true })); G.ZP = T.b.map(([s, l]) => { const q = at(T, s, l); return { x: q.x, y: q.y, a: q.a, ix: q.i, l }; }); G.JP = [...T.j, ...T.gp.map(g => g[0])].map(s => at(T, s)); G.JP.forEach((z, i) => { z.ix = z.i; z.k0 = G.S[z.i].k * 1.1; z.gp = i >= T.j.length ? T.gp[i - T.j.length][1] : 0; }); G.TP = T.tp.map(([s, t, l]) => ({ ix: at(T, s).i, t, l })); G.tp = -1; G.tap = null;
    Q = []; queue.clear(); if (A.size && A.size() > 700) A.clear(); movers(); rank(); G.cam = { x: 0, y: 0, a: 0, z: 0, C: [0, 0, 0], f: [1, 0, 0], r: [0, 1, 0], u: [0, 0, 1] }; camera(1); last = 0; return G;
  }
  // sprite del kart: se l'angolo giusto non è ancora pronto si usa il più vicino e si mette in coda
  const near24 = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 8, -8, 10, -10, 12];
  function sprite(R, a) { const i = ((round(a / TAU * 24) % 24) + 24) % 24, c = A.peek(R.ch, R.liv, R.suit, i); if (c) return c; const k = R.i + "." + i; if (!queue.has(k)) { queue.add(k); Q.push([R, i]); } for (const d of near24) { const q = A.peek(R.ch, R.liv, R.suit, (i + d + 24) % 24); if (q) return q; } return A.kart(R.ch, R.liv, R.suit, i / 24 * TAU); }
  function warm(ms) { const t = performance.now(); while (Q.length && performance.now() - t < ms) { const [R, i] = Q.shift(); A.kart(R.ch, R.liv, R.suit, i / 24 * TAU); } }

  // ------------------------------------------------------------------ eventi: accadono qui e, online, da tutte le altre
  function emit(e) { onEv(e); if (G.net) G.ev.push(e); }
  function onEv(e) {
    const [k, i] = e, R = G.R[i]; if (!R && k !== "b" && k !== "q") return;
    HX = R ? R.ix : 0; if (k === "b") { const b = G.BX[i]; if (b) { HX = b.ix; b.off = 4.5; burst(b.x, b.y, 8, ["#7b4fd6", "#ffd35c", "#c79a62"], 8); } return; }
    if (k === "q") { const q = G.QU[i]; if (q) q.off = q.st ? 3 : 9; return; }
    if (k === "o") { const [, , it, id, x, y, a, ix, tg] = e, o = { k: it, id, by: i, x, y, a, ix: cl(ix | 0, 0, G.N - 1), t: 0, tg: tg == null ? -1 : tg, v: { ele: 440, pos: 390, nova: 620, neu: 430 }[it] || 0, z: it === "mela" ? 170 : 0, l: { ele: 6, pos: 9, nova: 16, neu: 2.2, buca: 60, mela: 3 }[it] || 5 }; if (G.O.length < 60) G.O.push(o); if (i === me) SFX(it === "buca" ? "lab-scatola" : "lab-lancio", .5); return; }
    if (k === "x") { const j = G.O.findIndex(o => o.id === e[2]); if (j >= 0) { const o = G.O[j]; HX = o.ix; burst(o.x, o.y, 12, o.k === "nova" ? ["#fff", "#8fe3ff", "#5ab4ff"] : ["#fff", "#ffd35c", "#ff8a4c"], 10); if (o.k === "nova") { ring(o.x, o.y, 90, "#8fe3ff"); ring(o.x, o.y, 60, "#ffffff"); } G.O.splice(j, 1); } return; }
    if (k === "h") { const by = G.R[e[3]]; if (i === me) { G.shake = 5; SFX("nightmare-danno", .6); if (by && by !== R) say("Colpita!", (e[2] ? e[2] + " di " : "") + by.name, 1.4, "#ff8d97"); } else if (e[3] === me) { SFX("nightmare-colpito", .5); say("Presa " + R.name, e[2] || "", 1.2, "#9dff9a"); } burst(R.x, R.y, 10, ["#ffd35c", "#fff", "#ff8a4c"], 12); return; }
    if (k === "sw") { const [, , j, x1, y1, a1, i1, l1, x2, y2, a2, i2, l2] = e, P = G.R[j]; if (!P) return; if (P.own && !P.fin) Object.assign(P, { x: x1, y: y1, a: a1, va: a1, ix: cl(i1 | 0, 0, G.N - 1), lap: l1 | 0, z: 0 }); if (R.own && !R.fin) Object.assign(R, { x: x2, y: y2, a: a2, va: a2, ix: cl(i2 | 0, 0, G.N - 1), lap: l2 | 0, z: 0 }); for (const q of [P, R]) { HX = q.ix; ring(q.x, q.y, 34, "#c59bff"); q.jump = 1; } if (j === me) say("Scambiata!", R.name + " era entangled con te", 1.8, "#c59bff"); if (i === me || j === me) SFX("mimi-tunnel", .5); return; }
    if (k === "inc") { for (const j of e[2] || []) { const P = G.R[j]; if (P && P.own && !P.fin && !solid(P)) { P.rev = 3.6; if (j === me) { say("Indeterminazione", "destra e sinistra sono scambiate", 2, "#b5efe0"); SFX("nightmare-danno", .4); } } } return; }
    if (k === "ab") { const [, , id, x, y, L] = e; ability(R, id, +x || 0, +y || 0, L || []); }
  }
  function ability(R, id, x, y, L) {
    const far = R.i !== me; if (!far) { SFX("lab-cannone", .5); say(R.C.an, "", 1.2, "#8fe3ff"); }
    if (id === "mimi") R.tun = AV.mimi[0]; if (id === "noether") R.mir = AV.noether[0]; if (id === "curie") R.aur = AV.curie[0]; if (id === "schrodinger") R.sup = AV.schrodinger[0]; if (id === "mumu" && R.own) { R.sl = R.bo = max(R.bo, AV.mumu[0]); R.bp = AV.mumu[1]; }
    if (id === "einstein") for (const j of L) { const P = G.R[j]; if (!P || P === R || !P.own || P.fin || solid(P)) continue; P.slo = AV.einstein[1]; if (P.i === me) say("Il tempo rallenta", "Albert Muinstein: t' = γ t", 2, "#ffd35c"); }
    if (id === "oppenheimer") { ring(x, y, 190, "#ffd35c"); ring(x, y, 150, "#ff8a4c"); ring(x, y, 90, "#ffffff"); for (const P of G.R) if (P !== R && P.own && vic(P, R) && hypot(P.x - x, P.y - y) < AV.oppenheimer[0]) hurt(P, R.i, "Reazione a catena"); if (!far || hypot(mine().x - x, mine().y - y) < 300) G.shake = 6; }
    if (id === "tesla") for (const j of L) { const P = G.R[j]; if (!P) continue; P.zap = .5; if (P.own) hurt(P, R.i, "Fulmine"); }
  }
  const solid = R => volo(R) || R.iv > 0 || R.tun > 0 || R.sup > 0 || R.hi > 0 || R.mir > 0 || R.fin || R.fall > 0;
  function hurt(R, by, what, t = 1.15) {
    if (!R.own || solid(R) || R.sp > 0) return false; if (R.sh > 0) { R.sh = 0; R.iv = .6; ring(R.x, R.y, 26, "#8fb8ff"); if (R.i === me) { SFX("lab-rimbalzo", .5); say("Parato", "il campo magnetico ha retto", 1, "#8fb8ff"); } return true; }
    R.sp = R.st1 = t * (R.ab === "kinerzia" ? .6 : 1); R.v *= .3; R.dr = 0; R.dc = 0; R.bo = 0; R.sl = 0; R.iv = R.sp + 2.2; R.coins = max(0, R.coins - 3); emit(["h", R.i, what, by]); return true;
  }
  const ahead = (R, n = 1) => G.R.filter(P => P !== R && !P.fin && total(P) > total(R)).sort((a, b) => total(a) - total(b)).slice(0, n);
  // chi ha più vicino: prima chi sta davanti, poi chi insegue, così anche la prima in classifica può usare l'abilità
  const vicine = (R, n) => { const L = ahead(R, n); return L.length < n ? L.concat(G.R.filter(P => P !== R && !P.fin && total(P) <= total(R)).sort((a, b) => total(b) - total(a)).slice(0, n - L.length)) : L; };
  function give(R) { const r = G.R.length > 1 ? (R.pos - 1) / (G.R.length - 1) : 0; let s = 0; const W = ITK.map(k => { let w = IT[k].w[0] + (IT[k].w[1] - IT[k].w[0]) * r; if (k === "nova" && (r < .5 || G.O.some(o => o.k === "nova"))) w = 0; if (k === "higgs" && r < .45) w = 0; s += w; return w; }); let u = random() * s; for (let i = 0; i < W.length; i++) { u -= W[i]; if (u <= 0) return ITK[i]; } return "fot"; }
  function shoot(R, k, a, back, tg) { const o = back ? -26 : 26; emit(["o", R.i, k, R.i + "-" + G.id++, round(R.x + cos(R.a) * o), round(R.y + sin(R.a) * o), +a.toFixed(3), R.ix, tg == null ? -1 : tg]); }
  function use(R) {
    if (!R.it || R.roll > 0 || R.sp > 0 || R.fall > 0 || R.fin || G.t < 0 || volo(R)) return; const k = R.it, back = R.in.b || R.i === me && !R.cpu && tilting() && !R.in.g; R.it = "";
    if (k === "fot") { R.bo = max(R.bo, 1.5); R.bp = 1.38; if (R.i === me) SFX("mimi-salto", .5); if (G.mode === "time" && (R.fots = (R.fots || 0) + 1) < 3) R.it = "fot"; }
    if (k === "ele") shoot(R, "ele", back ? R.a + PI : R.a, back); if (k === "pos") { const p = ahead(R)[0]; shoot(R, "pos", R.a, false, p ? p.i : -1); } if (k === "nova") { const p = G.R.filter(P => !P.fin).sort((a, b) => total(b) - total(a))[0]; shoot(R, "nova", R.a, false, p ? p.i : -1); } if (k === "buca") shoot(R, "buca", R.a, true);
    if (k === "campo") { R.sh = 9; if (R.i === me) SFX("lab-scatola", .5); } if (k === "higgs") { R.hi = 6; if (R.i === me) SFX("record", .4); }
    if (k === "ent") { const P = ahead(R)[0]; if (P && !solid(P)) emit(["sw", R.i, P.i, round(R.x), round(R.y), +R.a.toFixed(2), R.ix, R.lap, round(P.x), round(P.y), +P.a.toFixed(2), P.ix, P.lap]); else { R.bo = max(R.bo, 1); if (R.i === me) say("Nessuno da scambiare", "ti resta una spinta", 1.2); } }
    if (k === "inc") emit(["inc", R.i, ahead(R, 9).map(P => P.i)]);
  }
  function special(R) {
    if (R.en < STM) { if (R.i === me && !R.cpu && G.t > 0 && G.mode !== "time") say(R.C.an, STM - R.en === 1 ? "manca una stella" : "mancano " + (STM - R.en) + " stelle", 1, "#8fe3ff"); return; } if (R.sp > 0 || R.fall > 0 || R.fin || G.t < 0 || G.mode === "time" || volo(R)) return; R.en = 0; const id = R.ch;
    if (id === "newton") { const L = vicine(R, AV.newton[0]); for (const P of L) emit(["o", R.i, "mela", R.i + "-" + G.id++, round(P.x), round(P.y), 0, P.ix, P.i]); if (R.i === me) say(R.C.an, "", 1.2, "#8fe3ff"); return; }
    if (id === "meitner") { for (const d of [-.2, 0, .2]) shoot(R, "neu", R.a + d, false); R.bo = max(R.bo, AV.meitner[0]); R.bp = AV.meitner[1]; if (R.i === me) say(R.C.an, "", 1.2, "#8fe3ff"); return; }
    emit(["ab", R.i, id, round(R.x), round(R.y), id === "tesla" || id === "einstein" ? vicine(R, AV[id][0]).map(P => P.i) : []]);
  }

  // ------------------------------------------------------------------ scintille e anelli
  let HX = 0;   // dove cercare sulla pista le scintille che nascono adesso
  function part(x, y, z, vx, vy, vz, l, c, s = 1.6) { if (G.PA.length < 170) G.PA.push({ ix: HX, x, y, z, vx, vy, vz, l, c, s }); }
  function burst(x, y, n, C, z = 6) { for (let i = 0; i < n; i++) { const a = random() * TAU, v = 20 + random() * 60; part(x, y, z, cos(a) * v, sin(a) * v, 30 + random() * 70, .3 + random() * .4, pick(C), 2.2); } }
  function ring(x, y, R, c) { G.FX.push({ ix: HX, x, y, r: 4, R, l: .55, c }); }

  // ------------------------------------------------------------------ guida
  function movers() { const T = G.T, t = max(0, G.t) + (G.t < 0 ? G.t : 0); for (const o of G.MV) { const [k, s, l, v, m] = o.m; let S = s, L = l; o.on = true; o.z = 0; if (m === 0) S = (s + v * .62 * t) % 1; else if (m === 3) L = sin(t * .8 + s * 23) * .82; else { o.z = cl(sin(t * m * .9 + s * 17) * 1.8 - .45, -1, 0) * 38; o.on = o.z > -26; } const q = at(T, S, L); o.x = q.x; o.y = q.y; o.ix = q.i; o.l = L; { const s = G.S[q.i]; if (s.cn || s.gp || s.lp || s.rl) o.on = false; } o.r = m === 0 ? 12 : m === 3 ? 14 : 9; o.h = m === 3 && k !== "cancellino" ? 0 : 0; } }
  function level(d) { return d >= DRT[2] ? 3 : d >= DRT[1] ? 2 : d >= DRT[0] ? 1 : 0; }
  function drive(R, dt) {
    const T = G.T, C = R.C, n = R.in, mineR = R.i === me, go = G.t >= 0, S = G.S, q0 = S[R.ix], Tw = q0.w, kk = q0.k; HX = R.ix;
    for (const k of ["bo", "iv", "sh", "mir", "hi", "tun", "sup", "aur", "slo", "rev", "sl", "sp", "zap"]) if (R[k] > 0) R[k] = max(0, R[k] - dt);
    if (R.roll > 0) { R.roll -= dt; if (R.roll <= 0) { R.it = give(R); if (mineR && !R.cpu) SFX("nightmare-raccolto", .5); } }
    if (R.fall > 0) { R.fall -= dt; R.z -= 90 * dt + (1.3 - R.fall) * 160 * dt; if (R.fall <= 0) { let j = R.ix; while (S[j].gp || S[j].cn) j = (j + 1) % G.N; if (j < R.ix) R.lap++; R.ix = j; const s = S[j]; Object.assign(R, { x: s.x, y: s.y, a: s.a, va: s.a, z: 30, vz: 0, v: 40, iv: 2, lat: 0, sp: 0, st: 0, dr: 0, dc: 0 }); } return; }
    if (!go) { if (R.cpu) return; if (touch && !tilting() ? n.d : n.g || !touch && n.d) { if (!R.hold) R.hold = G.t; } else R.hold = 0; return; }
    // cannone: si vola seguendo la traiettoria, senza guidare
    if (q0.cn) {
      if (!R.can) { R.can = 1; R.sp = R.rev = 0; if (mineR && !R.cpu) { SFX("lab-cannone", .8); G.shake = 6; } burst(R.x, R.y, 16, ["#ffffff", "#ffd35c", "#ff8a4c"], 14); }
      R.v += (400 - R.v) * min(1, dt * 6); R.dr = 0; R.dc = 0; R.vz = 0; R.z = max(0, R.z - 160 * dt); const t = S[(R.ix + 6) % G.N], l = R.lat * .8, a = atan2(t.y + t.tx * l - R.y, t.x - t.ty * l - R.x); R.a = nrm(R.a + nrm(a - R.a) * min(1, dt * 14)); R.va = a; R.x += cos(a) * R.v * dt / kk; R.y += sin(a) * R.v * dt / kk; near(R); if (random() < dt * 60) part(R.x - cos(a) * 10, R.y - sin(a) * 10, 5, 0, 0, 0, .5, pick(["#ffd35c", "#ff8a4c", "#ffffff"]), 2.6); return;
    }
    if (R.can) { R.can = 0; R.bo = max(R.bo, .8); R.bp = 1.3; R.va = R.a = q0.a; if (mineR && !R.cpu) { G.shake = 4; SFX("lab-rimbalzo", .4); } burst(R.x, R.y, 10, ["#ffffff", "#cdb8f2"], 2); }
    let ix = n.x; if (R.rev > 0) ix = -ix; R.st += (ix - R.st) * min(1, dt * 10);
    const top = G.C.v * (1 + (C.sp - 3) * .017) * (1 + min(10, R.coins) * .005) * R.sk * (1 - cl(q0.m, -.5, .5) * .3), off = abs(R.lat) > Tw + 4, air = R.z > .5; let tg = n.b && !R.fin ? (R.v > 20 ? 0 : -45) : n.g ? top : 0;
    if (off && !air && R.tun <= 0 && R.hi <= 0 && R.bo <= 0) tg *= (R.ab === "kfluido" ? .78 : .55) + (C.pe - 3) * .02; if (R.bo > 0) tg = top * R.bp; if (R.hi > 0) tg = max(tg, top * 1.2); if (R.sup > 0) tg = max(tg, top * AV.schrodinger[1]); if (R.tun > 0) tg = max(tg, top * AV.mimi[1]); if (R.mir > 0 && !off) tg = max(tg, top * AV.noether[1]); if (R.aur > 0 && !off) tg = max(tg, top * AV.curie[1]); if (R.slo > 0) tg *= AV.einstein[2];
    for (const P of G.R) if (P !== R && P.aur > 0 && !solid(R) && vic(P, R) && hypot(P.x - R.x, P.y - R.y) < AV.curie[3]) { tg *= AV.curie[2]; if (random() < dt * 14) part(R.x, R.y, 12, 0, 0, 24, .5, "#7dffb0"); }
    if (R.sp > 0) { tg = 0; R.v += (tg - R.v) * min(1, dt * 1.4); } else { const k = tg > R.v ? R.bo > 0 || R.hi > 0 ? 5 : (.85 + C.ac * .17) * (1.35 - .5 * R.v / top) : n.b ? 2.6 : 1.9; R.v += (tg - R.v) * min(1, dt * k); }
    // derapata: si accumula energia, e al rilascio diventa una spinta
    const hm = 1 + (C.ma - 3) * .06; let w = 0;
    if (R.sp <= 0) {
      if (n.d && !R.dr && abs(R.st) > (mineR && touch ? .16 : .28) && R.v > 90 && !air) { R.dr = sign(R.st); R.dc = 0; R.hop = 1; if (mineR && !R.cpu) SFX("lab-rimbalzo", .18); }
      if (n.d && air && !R.trick && R.vz > -160 && R.z > 6) { R.trick = 1; if (mineR) SFX("mimi-salto", .4); }
      if (R.dr) { w = (R.dr * 1.42 + R.st * 1.08) * hm; const l0 = level(R.dc); R.dc += dt * (.62 + .5 * max(0, R.st * R.dr)) * (off ? .3 : 1) * (R.ab === "kadiab" ? 1.3 : 1); if (level(R.dc) > l0 && mineR && !R.cpu) SFX("giusto", .16); if (!n.d || R.v < 70) { const l = level(R.dc); if (l && n.d === false) { R.bo = max(R.bo, [0, .6, 1.05, 1.7][l]); R.bp = 1.27 + l * .03; if (mineR && !R.cpu) { SFX("mimi-salto", .35); G.sem = 0; G.dl = { l, t: 1 }; } } R.dr = 0; R.dc = 0; } }
      else w = R.st * 1.95 * hm * (1.16 - .22 * min(1.3, R.v / top)); w *= min(1, abs(R.v) / 85) * (air ? .5 : 1) * sign(R.v || 1);
    }
    if (R.sl > 0) { const P = ahead(R)[0], s = P && hypot(P.x - R.x, P.y - R.y) < 260 ? { x: P.x - S[P.ix].ty * 24, y: P.y + S[P.ix].tx * 24 } : S[(R.ix + 14) % G.N]; w += nrm(atan2(s.y - R.y, s.x - R.x) - R.a) * 3; }
    // vicino al bordo la pista accompagna chi gioca: più a eV, meno a MeV
    if (R.human && !R.fin && !air && R.sp <= 0 && abs(R.lat) > Tw * .8 && R.v > 60) { const s = S[(R.ix + 6) % G.N], d = nrm(atan2(s.y - R.y, s.x - R.x) - R.va), e = min(1.6, (abs(R.lat) / Tw - .8) * (q0.wl ? 1.2 : 2.6)); if (abs(d) < 2 && sign(d) === -sign(R.lat)) w += cl(d, -.9, .9) * G.C.gu * e; }
    R.a = nrm(R.a + w * dt); const grip = T.ice ? R.dr ? 1.9 : 2.6 : R.dr ? 5.5 : 13; R.va = nrm(R.va + nrm(R.a - R.va) * min(1, dt * grip)); if (R.sp > 0) R.va = R.va;
    R.x += cos(R.va) * R.v * dt / kk; R.y += sin(R.va) * R.v * dt / kk;
    if (T.well) { const dx = T.well[0] - R.x, dy = T.well[1] - R.y, d = hypot(dx, dy) || 1, k = 30 * T.well[2] * min(1.5, 420 / d) * (R.hi > 0 ? .3 : 1) * dt; R.x += dx / d * k; R.y += dy / d * k; }
    // salti
    const g = (q0.lp || q0.rl ? 700 : 330 * (T.grav || 1)) + (R.jg ? 0 : (R.v / kk) ** 2 * q0.kz); if (g < -12 && R.z <= 0 && !R.vz && R.v > 100) { R.vz = 16; R.z = .6; if (mineR && !R.cpu) SFX("mimi-salto", .16); }   // in cima a un dosso preso forte la strada scende più in fretta di te
    if (R.z > 0 || R.vz) { R.z += R.vz * dt; R.vz -= max(g, R.z > 45 ? 200 : -400) * dt; if (R.z <= 0) { R.z = 0; R.vz = 0; R.jg = 0; if (R.trick) { R.bo = max(R.bo, .9); R.bp = 1.3; R.trick = 0; if (mineR) { say("Atterraggio perfetto", "", .8, "#8fe3ff"); } } burst(R.x, R.y, 5, ["#ffffff", "#cdb8f2"], 2); } } R.hop = max(0, R.hop - dt * 4.5);
    const s = near(R), out = s.w + s.sh, giu = () => { R.fall = 1.3; R.dr = 0; R.v *= .4; R.coins = max(0, R.coins - 2); if (mineR && !R.cpu) { SFX("mimi-fine", .4); say("Nel vuoto", pick(["ti recupera una geodetica", "l'energia di punto zero ti riporta su", "reinserimento in orbita"]), 1.5, "#c59bff"); } };
    if (s.gp && R.z <= 0 && R.tun <= 0) return giu();
    if (abs(R.lat) > out) {
      if (s.wl || R.tun > 0) { const k = sign(R.lat), over = abs(R.lat) - out; R.x -= -s.ty * k * over; R.y -= s.tx * k * over; R.lat = k * out; const nx = -s.ty * k, ny = s.tx * k, vn = cos(R.va) * nx + sin(R.va) * ny; if (vn > 0 && R.v > 0) { if (vn > .3) { if (R.v > 80 && mineR && !R.cpu) { SFX("lab-rimbalzo", .3); G.cam.mu = 1; } R.v *= 1 - vn * .5; R.dr = 0; R.dc = 0; } const vx = cos(R.va) - nx * vn * 1.25, vy = sin(R.va) - ny * vn * 1.25; R.va = atan2(vy, vx); if (R.sp <= 0) R.a = nrm(R.a + nrm(R.va - R.a) * .5); } }
      else if (R.z <= 0 && abs(R.lat) > out + 7) return giu();
    }
    const wr = nrm(R.va - s.a), bad = abs(wr) > 2 && R.v > 30 && R.sp <= 0; R.wrong = bad ? R.wrong + dt : 0;
    if (!air) { for (const z of G.ZP) { if (!vic(z, R)) continue; const dx = R.x - z.x, dy = R.y - z.y, u = dx * cos(z.a) + dy * sin(z.a), v = -dx * sin(z.a) + dy * cos(z.a); if (abs(u) < 32 && abs(v) < 24) { if (R.bo < .9 && mineR && !R.cpu) SFX("mimi-salto", .35); R.bo = max(R.bo, 1); R.bp = 1.36; } } for (const z of G.JP) { if (!vic(z, R)) continue; const dx = R.x - z.x, dy = R.y - z.y, u = dx * z.tx + dy * z.ty; if (u > -10 && u < 30 && abs(R.lat) < Tw && hypot(dx, dy) < 90 && R.v > 90) { R.jg = z.gp; R.vz = z.gp ? cl(165 * (T.grav || 1) * (z.gp * 8 + 62) * z.k0 / R.v, 118, 230) : 118; R.z = 1; R.dr = 0; R.dc = 0; if (mineR && !R.cpu) SFX("mimi-salto", .3); } } }
    // ostacoli
    if (R.tun <= 0 && R.sup <= 0 && R.z < 16) { for (const o of G.SO) { if (!vic(o, R)) continue; const dx = R.x - o.x, dy = R.y - o.y, d = hypot(dx, dy) || 1; if (d < o.r + 9) { R.x = o.x + dx / d * (o.r + 9.5); R.y = o.y + dy / d * (o.r + 9.5); if (R.v > 60) { R.v *= .45; if (mineR && !R.cpu) { SFX("lab-rimbalzo", .4); G.shake = 3; } } R.va = R.a = nrm(R.a + nrm(atan2(dy, dx) - R.a) * .16); } } for (const o of G.MV) if (o.on && vic(o, R) && hypot(R.x - o.x, R.y - o.y) < o.r + 8) { if (R.hi > 0) continue; hurt(R, -1, "", 1); } }
    // scatole e quanti
    for (let i = 0; i < G.BX.length; i++) { const b = G.BX[i]; if (b.off <= 0 && vic(b, R) && hypot(b.x - R.x, b.y - R.y) < 17 && R.z < 16) { emit(["b", i]); if (!R.it && R.roll <= 0) { R.roll = 1.05; if (mineR && !R.cpu) SFX("lab-scatola", .4); } } }
    for (let i = 0; i < G.QU.length; i++) { const b = G.QU[i]; if (b.off <= 0 && vic(b, R) && hypot(b.x - R.x, b.y - R.y) < 14 && R.z < 16) { if (b.st && R.en >= STM) continue; emit(["q", i]); if (b.st) { R.en++; burst(b.x, b.y, 6, ["#8fe3ff", "#ffffff"], 8); if (mineR && !R.cpu) { SFX(R.en >= STM ? "giusto" : "nightmare-raccolto", .4); if (R.en >= STM) say("Abilità carica", R.C.an, 1.3, "#8fe3ff"); } continue; } R.coins = min(10, R.coins + 1); if (mineR && !R.cpu) SFX("nightmare-raccolto", .22); } }
    // giri
    if (R.lap > R.ls) { R.ls = R.lap; if (R.lap > 0) { const t = G.t - (R.lt || 0); R.lt = G.t; if (!R.best || t < R.best) R.best = t; } if (R.lap >= G.laps && !R.fin) { R.fin = max(.01, G.t); R.end = R.pos; if (R.human && !G.first) G.first = G.t; if (mineR) arrived(); } else if (mineR && !R.cpu && R.lap === G.laps - 1) { say("Ultimo giro", "adesso o mai più, entro ħ/2", 2); SFX("giusto", .5); } }
    trail(R, dt);
  }
  function trail(R, dt) {
    const bx = R.x - cos(R.a) * 11, by = R.y - sin(R.a) * 11, rx = -sin(R.a), ry = cos(R.a); if (R.z > 1) return;
    if (R.dr) { const l = R.own ? level(R.dc) : 1; if (random() < dt * 40) for (const k of [-1, 1]) part(bx + rx * k * 7, by + ry * k * 7, 1, -cos(R.a) * 30 + (random() - .5) * 40, -sin(R.a) * 30 + (random() - .5) * 40, 20 + random() * 40, .22, DRC[l], 1.8); }
    if (R.bo > 0 || R.hi > 0) { if (random() < dt * 60) { const C = R.trc === "arco" ? KX.ARCO : R.trc ? [R.trc, "#ffffff"] : ["#ffd35c", "#ff8a4c", "#fff3dc"]; part(bx + rx * (random() - .5) * 12, by + ry * (random() - .5) * 12, 4 + random() * 4, -cos(R.a) * 60, -sin(R.a) * 60, 6, .35, R.hi > 0 ? pick(KX ? KX.ARCO : C) : pick(C), 2.6); } }
    else if (R.trc && R.v > 100 && random() < dt * 22) part(bx + rx * (random() - .5) * 10, by + ry * (random() - .5) * 10, 3, 0, 0, 5, .45, R.trc === "arco" ? pick(KX.ARCO) : R.trc, 1.9);
    if (abs(R.lat) > G.S[R.ix].w + 4 && R.v > 70 && random() < dt * 24) part(bx, by, 1, (random() - .5) * 40, (random() - .5) * 40, 30, .35, G.T.th.s[0], 2);
  }
  // urti fra kart: ognuno sposta i propri, chi pesa di più si muove di meno
  function bump() { const L = G.R; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (!a.own && !b.own || a.tun > 0 || b.tun > 0 || a.sup > 0 || b.sup > 0 || a.fall > 0 || b.fall > 0 || abs(a.z - b.z) > 14 || G.t < 0 || !vic(a, b) || volo(a) || volo(b)) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy) || .1; if (d > 19) continue; const pa = a.C.pe + (a.hi > 0 ? 20 : 0), pb = b.C.pe + (b.hi > 0 ? 20 : 0), k = (19 - d) / d; if (a.own) { a.x -= dx * k * pb / (pa + pb); a.y -= dy * k * pb / (pa + pb); } if (b.own) { b.x += dx * k * pa / (pa + pb); b.y += dy * k * pa / (pa + pb); } if (a.hi > 0 && b.hi <= 0) hurt(b, a.i, "Bosone di Higgs"); if (b.hi > 0 && a.hi <= 0) hurt(a, b.i, "Bosone di Higgs"); if ((i === me || j === me) && abs(a.v - b.v) > 25 && !(G.bt > G.t)) { G.bt = G.t + .4; SFX("lab-rimbalzo", .22); } } }

  // ------------------------------------------------------------------ oggetti in volo
  function things(dt) {
    const T = G.T, S = G.S, N = G.N, dead = [];
    for (const o of G.O) {
      HX = o.ix; o.t += dt; o.l -= dt; if (o.l <= 0) { dead.push(o); continue; }
      if (o.k === "mela") { const P = G.R[o.tg]; if (!P) { dead.push(o); continue; } o.x = P.x; o.y = P.y; o.z -= (40 + o.t * 190) * dt; if (o.z <= 6) { if (P.own) hurt(P, o.by, "Mela", AV.newton[1]); burst(o.x, o.y, 8, ["#e03a3a", "#ffb0a0", "#7ed957"]); dead.push(o); } continue; }
      if (o.v) {
        if (o.k === "pos" || o.k === "nova") { const P = G.R[o.tg], d = P && vic(P, o) ? hypot(P.x - o.x, P.y - o.y) : 1e9, q = d < 150 ? P : S[(o.ix + 7) % N], w = nrm(atan2(q.y - o.y, q.x - o.x) - o.a); o.a += cl(w, -1, 1) * min(1, dt * 11); }
        { const k = S[o.ix].k; o.x += cos(o.a) * o.v * dt / k; o.y += sin(o.a) * o.v * dt / k; } const s = near(o, 10), out = s.w + s.sh; if (s.cn && o.k === "ele") o.a = s.a; if (abs(o.lat) > out && o.k !== "nova") { if (s.wl && o.k === "ele") { const k = sign(o.lat), nx = -s.ty * k, ny = s.tx * k, vx = cos(o.a), vy = sin(o.a), vn = vx * nx + vy * ny; if (vn > 0) o.a = atan2(vy - 2 * vn * ny, vx - 2 * vn * nx); o.x -= nx * (abs(o.lat) - out); o.y -= ny * (abs(o.lat) - out); } else if (o.k !== "pos") { burst(o.x, o.y, 6, ["#fff", "#8fe3ff"]); dead.push(o); continue; } }
        if (random() < dt * 30) part(o.x, o.y, 5, 0, 0, 8, .3, { ele: "#8fb8ff", pos: "#ff9aac", nova: "#ffffff", neu: "#d9d3e6" }[o.k], 1.8);
      }
      for (const P of G.R) {
        if (!P.own || P.fall > 0 || !vic(P, o) || o.by === P.i && o.t < (o.k === "buca" ? 1.2 : .5) || P.z > 14 || o.k === "nova" && o.tg !== P.i) continue; const d = hypot(P.x - o.x, P.y - o.y); if (d > (o.k === "nova" ? 24 : o.k === "buca" ? 14 : 16)) continue; if (P.tun > 0 || P.sup > 0 || P.fin && o.k !== "nova") continue;
        if (P.mir > 0 && o.v && o.k !== "nova") { o.a += PI; o.tg = o.by; o.by = P.i; o.t = 0; ring(P.x, P.y, 24, "#e7a6ff"); continue; }
        hurt(P, o.by, { ele: "Elettrone", pos: "Positrone", nova: "Supernova", neu: "Neutrone", buca: "Buca di potenziale" }[o.k], o.k === "nova" ? 1.7 : 1.15); if (o.k === "nova") for (const V of G.R) if (V !== P && V.own && vic(V, o) && hypot(V.x - o.x, V.y - o.y) < 80) hurt(V, o.by, "Supernova"); emit(["x", P.i, o.id]); break;
      }
    }
    if (dead.length) G.O = G.O.filter(o => !dead.includes(o));
    // due oggetti che si incontrano si annullano
    for (const o of G.O) if (o.v && o.k !== "nova") for (const p of G.O) if (p !== o && !p.x0 && p.k !== "mela" && p.k !== "nova" && p.by !== o.by && vic(p, o) && hypot(p.x - o.x, p.y - o.y) < 12) { o.l = p.l = 0; burst(o.x, o.y, 14, ["#fff", "#ff4f6d", "#4f9bff"]); ring(o.x, o.y, 30, "#ffffff"); }
    for (const b of G.BX) if (b.off > 0) b.off -= dt; for (const b of G.QU) if (b.off > 0) b.off -= dt;
  }

  // ------------------------------------------------------------------ i bot
  function bot(R, dt) {
    const S = G.S, N = G.N, W0 = G.S[R.ix].w, n = R.in, lk = floor(10 + max(60, R.v) * .042), cv1 = S[(R.ix + lk) % N].c, q = S[(R.ix + lk) % N]; let l = R.lane * .55 + cl(cv1 * 42, -.6, .6); n.g = true; n.b = false;
    R.think -= dt; if (R.think <= 0) { R.think = 1.5 + random() * 3; R.lane = cl(R.lane + (random() - .5) * .9, -.8, .8); }
    const dist = o => (o.ix - R.ix + N) % N; for (const z of G.ZP) { const d = dist(z); if (d > 3 && d < 34) l = z.l; }
    if (!R.it && R.roll <= 0) { let b = null, bd = 9; for (const z of G.BX) { const d = dist(z); if (z.off <= 0 && d > 2 && d < 30) { const e = abs(z.l - R.lat / W0); if (e < bd) { bd = e; b = z; } } } if (b) l = b.l; }
    if (R.en < STM) for (const z of G.QU) { if (!z.st || z.off > 0) continue; const d = dist(z); if (d > 2 && d < 26 && abs(z.l - R.lat / W0) < .45) l = z.l; }
    const dodge = (o, lt, r, rg) => { const d = dist(o); if (d < 1 || d > rg) return; const g = (r + 17) / W0, cur = R.lat / W0; if (abs(l - lt) < g) l = cl(lt + (cur >= lt ? g : -g), -.95, .95); if (abs(l) > .9) l = lt - sign(lt || 1) * g; };
    for (const o of G.SO) dodge(o, o.l, o.r, 30); for (const o of G.MV) dodge(o, o.l, o.r + 3, o.m[4] ? 30 : 75); for (const o of G.O) if (o.k === "buca") { const s = S[o.ix], lt = ((o.x - s.x) * -s.ty + (o.y - s.y) * s.tx) / W0; if (R.sk > .95 || o.by % 2) dodge(o, lt, 12, 22); }
    const tx = q.x - q.ty * l * q.w, ty = q.y + q.tx * l * q.w; let d = nrm(atan2(ty - R.y, tx - R.x) - R.a); if (R.rev > 0) d = -d * .6; n.x = cl(d * 3.2, -1, 1); if (abs(d) > 1.1) n.g = R.v < 80;
    let c = 0; for (let k = 2; k < 16; k += 2) c += S[(R.ix + k) % N].c; c /= 7; if (!R.dr) n.d = abs(c) > .0072 && sign(c) === sign(R.st) && abs(R.st) > .3 && R.v > 110 && random() < dt * (3 + G.cls * 3); else if (abs(c) < .0035 || sign(d) !== R.dr && abs(d) > .16) n.d = false; if (R.z > 10 && !R.trick && random() < dt * 1.5) n.d = true; else if (R.z > 1 && R.trick) n.d = false;
    // elastico: chi è troppo avanti rallenta un po', chi è troppo indietro recupera
    const H = G.R.filter(P => P.human && !P.fin); if (H.length) { const g = total(R) - max(...H.map(total)), base = G.C.sk + (R.i * 7 % 5 - 2) * .009; R.sk = base * (g > 0 ? 1 - min(G.C.el, g / 900) : 1 + min(.07, -g / 900)); }
    // oggetti e abilità
    R.uw = (R.uw || 0) - dt; if (R.it && R.uw <= 0 && G.t > 4) { R.uw = .8 + random() * 2; const P = ahead(R)[0], k = R.it, gap = P ? total(P) - total(R) : 1e9, dir = P ? abs(nrm(atan2(P.y - R.y, P.x - R.x) - R.a)) : 9; let ok = random() < .5; if (k === "ele") ok = gap < 40 && dir < .12; if (k === "fot") ok = abs(c) < .004; if (k === "pos") ok = gap < 160; if (k === "campo") ok = random() < .4; if (k === "ent") ok = gap > 12 && !!P; if (k === "buca") ok = random() < .35; if (ok || random() < .08) use(R); }
    if (R.en >= STM && random() < dt * .22) { const near2 = G.R.filter(P => P !== R && hypot(P.x - R.x, P.y - R.y) < 130).length; if (R.ch === "oppenheimer" ? near2 > 1 : R.ch === "curie" ? near2 > 0 : true) special(R); }
  }
  function rank() { const L = [...G.R].sort((a, b) => a.fin && b.fin ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : total(b) - total(a)); L.forEach((R, i) => { R.pos = i + 1; }); return L; }

  function tick(dt) {
    const t0 = G.t; G.t += dt; if (t0 < 0 && G.t >= 0) { for (const R of G.R) { if (!R.own) continue; const h = R.cpu ? random() < .35 : R.hold && R.hold > -1.05 || touch && R.hold && R.hold > -1.15; R.v = 20; if (h) { R.bo = 1; R.bp = 1.34; if (R.i === me) say("Partenza coerente", "tutti i fotoni in fase", 1.1, "#8fe3ff"); } if (R.ab === "kgluone") { R.it = R.it || "fot"; R.en = STM; } if (R.ab === "kquanti") R.coins = 5; } SFX("record", .35); }
    for (const s of [-3, -2, -1]) if (t0 < s && G.t >= s) SFX("clic", .8);
    movers(); for (const R of G.R) { if (R.own) { if ((R.cpu || AUTO) && G.t >= -.2) bot(R, dt); drive(R, dt); } else ghost(R, dt); } bump(); things(dt); rank();
    for (const p of G.PA) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = max(0, p.z + p.vz * dt); p.vz -= 160 * dt; } G.PA = G.PA.filter(p => p.l > 0); for (const f of G.FX) { f.l -= dt; f.r += (f.R - f.r) * min(1, dt * 9); } G.FX = G.FX.filter(f => f.l > 0); G.shake = max(0, G.shake - dt * 14); if (G.msg && (G.msg.l -= dt) <= 0) G.msg = null; if (G.dl && (G.dl.t -= dt) <= 0) G.dl = null;
    // tappe: passando sotto un portale compare il titolo, con un testo diverso a ogni giro
    { const R = mine(); if (R && !G.demo && G.t > 0 && !R.fin && R.lap >= 0) { let n = -1; G.TP.forEach((p, i) => { if (p.ix <= R.ix) n = i; }); const key = max(0, R.lap) * 10 + n; if (n >= 0 && key > G.tp) { G.tp = key; const p = G.TP[n]; G.tap = { t: p.t, s: p.l[cl(R.lap, 0, 2)], l: 4 }; } if (G.tap && !(G.msg && G.msg.l > 0) && (G.tap.l -= dt) <= 0) G.tap = null; } else G.tap = null; }
    if (G.mode === "time" && G.t >= 0 && !G.R[0].fin && G.t * 6 >= G.rec.length) { const R = G.R[0]; G.rec.push([round(R.x), round(R.y), +R.a.toFixed(2), round(R.z), R.ix]); }
  }
  // kart degli altri dispositivi: seguono l'ultima posizione ricevuta, portata avanti con la velocità
  function ghost(R, dt) { const n = R.net; for (const k of ["bo", "sh", "mir", "hi", "tun", "sup", "aur", "sp", "zap", "fall"]) if (R[k] > 0) R[k] = max(0, R[k] - dt); if (!n) return; const age = min(.35, (performance.now() - n.at) / 1000), kv = n.v / G.S[R.ix].k, x = n.x + cos(n.va) * kv * age, y = n.y + sin(n.va) * kv * age, k = R.jump || hypot(x - R.x, y - R.y) > 160 ? 1 : min(1, dt * 11); R.jump = 0; R.x += (x - R.x) * k; R.y += (y - R.y) * k; R.z += (n.z - R.z) * min(1, dt * 14); R.a = nrm(R.a + nrm(n.a - R.a) * min(1, dt * 12)); R.va = n.va; R.v = n.v; HX = R.ix; trail(R, dt); }

  // ------------------------------------------------------------------ comandi
  const K = {}, SP = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, DB = { id: null }, GA = { id: null }; let touch = matchMedia("(pointer:coarse)").matches;
  // sterzo inclinando il telefono come un volante. Dal sensore si ricava dov'è l'alto nel riferimento dello schermo: così vale in verticale, in orizzontale e con il telefono quasi piatto, senza calibrare
  const TL = { on: false, ok: false, v: 0, at: 0, wl: null, no: "" }, SENS = [54, 40, 28], tiltable = () => touch && "DeviceOrientationEvent" in window;
  // sul telefono si guida sempre inclinando; la leva resta solo se il sensore manca o il permesso è negato (si aspettano i primi dati per un attimo)
  const tilting = () => tiltable() && !TL.no && (TL.ok || TL.on && performance.now() - TL.at < 1500);
  function onTilt(e) {
    if (e.beta == null || e.gamma == null) return; const b = e.beta * PI / 180, g = e.gamma * PI / 180, ux = -cos(b) * sin(g), uy = sin(b);
    const o = (typeof window.orientation === "number" ? window.orientation : screen.orientation ? screen.orientation.angle : 0) * PI / 180, sx = ux * cos(o) - uy * sin(o);
    const d = Math.asin(cl(-sx, -1, 1)) * 180 / PI, q = abs(d) < 3 ? 0 : cl((abs(d) - 3) / (SENS[st.sens] - 3), 0, 1) ** 1.3 * sign(d); TL.v = TL.ok ? TL.v + (q - TL.v) * .4 : q; TL.ok = true; TL.no = "";
  }
  const awake = async () => { try { if (navigator.wakeLock && !TL.wl) { TL.wl = await navigator.wakeLock.request("screen"); TL.wl.addEventListener("release", () => { TL.wl = null; }); if (!TL.on) TL.wl.release(); } } catch { } };   // senza dita sullo schermo il telefono si spegnerebbe a metà gara
  function sense(on) { if (on === TL.on) return; TL.on = on; TL.v = 0; TL.at = performance.now(); if (on) { addEventListener("deviceorientation", onTilt); awake(); try { screen.orientation.lock(screen.orientation.type).catch(() => { }); } catch { } } else { removeEventListener("deviceorientation", onTilt); TL.ok = false; if (TL.wl) TL.wl.release().catch(() => { }); try { screen.orientation.unlock(); } catch { } } }
  // su iPhone il permesso si chiede solo dopo un tocco, e di nuovo a ogni visita
  async function allow() { const D = window.DeviceOrientationEvent; if (!D || !D.requestPermission) return true; let y = false; try { y = await D.requestPermission() === "granted"; } catch { } TL.no = y || TL.ok ? "" : "Il telefono non ha dato il permesso ai sensori di movimento: per ora si guida con la leva. Tocca una sensibilità per riprovare."; return y; }
  function steer(e) {
    if (!e) return; if (!tiltable()) return e.remove(); const d = document.createElement("div");
    d.innerHTML = `<h4>Sensibilità dello sterzo</h4><div class="tabs">${["Bassa", "Media", "Alta"].map((n, i) => `<button type="button" data-w="${i}">${n}</button>`).join("")}</div><p aria-live="polite" style="margin-top:8px"></p>`;
    const show = () => { d.querySelectorAll("[data-w]").forEach(b => { const y = +b.dataset.w === st.sens; b.classList.toggle("on", y); b.setAttribute("aria-pressed", String(y)); }); d.querySelector("p").textContent = TL.no || "Gira il telefono come un volante."; };
    d.querySelectorAll("[data-w]").forEach(b => b.onclick = async () => { SFX("clic", .4); st.sens = +b.dataset.w; keep(); show(); await allow(); show(); });
    show(); e.replaceWith(d);
  }
  // inclinando: gas a destra; a sinistra deriva, oggetto e abilità, così il pollice destro non lascia mai l'acceleratore
  const pads = () => { const b = CV - safeB - (CW > CV ? 16 : 40), r = CW - 14, l = safeL + 14; if (tilting()) return CW > CV ? { gas: [r - 60, b - 60, 54], dr: [l + 60, b - 60, 50], it: [l + 164, b - 46, 40], ab: [l + 142, b - 138, 34] } : { gas: [r - 64, b - 66, 56], dr: [l + 58, b - 66, 52], it: [l + 48, b - 184, 40], ab: [l + 144, b - 128, 34] }; return CW > CV ? { stick: [safeL + 92, b - 78, 56], dr: [r - 60, b - 60, 50], it: [r - 164, b - 46, 40], ab: [r - 142, b - 138, 34] } : { stick: [92, b - 96, 56], dr: [r - 62, b - 66, 52], it: [r - 52, b - 184, 40], ab: [r - 158, b - 128, 34] }; };
  const live = () => G && !G.over && !G.paused;
  cv.addEventListener("pointerdown", e => { e.preventDefault(); if (!live()) return; touch = e.pointerType !== "mouse"; if (!touch) return; try { cv.setPointerCapture(e.pointerId); } catch { } const x = e.clientX, y = e.clientY, P = pads(), hit = q => hypot(x - q[0], y - q[1]) < q[2] + 9; if (hit(P.it)) return use(mine()); if (hit(P.ab)) return special(mine()); if (tilting()) { if (x > CW * .5) GA.id = e.pointerId; else DB.id = e.pointerId; return; } if (hit(P.dr) || x > CW * .55) { DB.id = e.pointerId; return; } if (SP.id == null) Object.assign(SP, { id: e.pointerId, x, y, dx: 0, dy: 0 }); });
  cv.addEventListener("pointermove", e => { if (SP.id !== e.pointerId) return; SP.dx = e.clientX - SP.x; SP.dy = e.clientY - SP.y; const m = hypot(SP.dx, SP.dy); if (m > 60) { SP.x += SP.dx * (1 - 60 / m); SP.y += SP.dy * (1 - 60 / m); SP.dx *= 60 / m; SP.dy *= 60 / m; } });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(t, e => { if (SP.id === e.pointerId) { SP.id = null; SP.dx = SP.dy = 0; } if (DB.id === e.pointerId) DB.id = null; if (GA.id === e.pointerId) GA.id = null; });
  box.addEventListener("contextmenu", e => e.preventDefault());
  const calm = () => { for (const k in K) K[k] = 0; SP.id = DB.id = GA.id = null; SP.dx = SP.dy = 0; }; addEventListener("blur", calm);
  addEventListener("keydown", e => { if (box.hidden || M0 || KX && KX.isOpen() || /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === "escape") { e.preventDefault(); if (live()) return pause(); if (G && G.paused) return resume(); return; } if (!live()) return; if (k === "p") return pause(); if (/^(arrow| $|enter)/.test(k)) e.preventDefault(); K[k] = 1; touch = false; if (e.repeat) return; if (k === "e" || k === "enter" || k === "z") use(mine()); if (k === "q" || k === "x") special(mine()); });
  addEventListener("keyup", e => { K[e.key.toLowerCase()] = 0; });
  function input() { const R = mine(), n = R.in; if (R.cpu) return; if (G.paused) { n.x = 0; n.d = false; n.b = false; n.g = false; return; } if (touch) { if (tiltable()) sense(true); const y = tilting(), x = y ? TL.v : SP.dx / 42; n.x = abs(x) < (y ? .01 : .1) ? 0 : cl(x, -1, 1); n.b = !y && SP.dy > 38 && abs(SP.dx) < 40; n.d = DB.id != null; n.g = !y || GA.id != null; } else { n.x = (K.arrowright || K.d ? 1 : 0) - (K.arrowleft || K.a ? 1 : 0); n.g = !!(K.arrowup || K.w); n.b = !!(K.arrowdown || K.s); n.d = !!(K[" "] || K.shift); } }

  // ------------------------------------------------------------------ disegno
  const D3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], NO = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  // la telecamera sta sulla strada dietro al kart e guarda come la strada a metà fra i due: così segue salite, avvitamenti e giri della morte
  function camera(k) {
    const R = G.R[me] || G.R[0], c = G.cam, S = G.S, N = G.N; let ta = R.fall > 0 ? c.a : R.a - R.dr * .16; if (G.over || R.fin) ta = R.a + PI * .82; c.mu = k === 1 ? 0 : max(0, (c.mu || 0) - k * .2); c.a = k === 1 ? ta : nrm(c.a + nrm(ta - c.a) * k * (1 - .72 * c.mu)); const kk = S[R.ix].k; c.k = k === 1 ? kk : c.k + (kk - c.k) * min(1, k * 1.6); c.x = R.x - cos(c.a) * CD / c.k; c.y = R.y - sin(c.a) * CD / c.k; if (R.fall <= 0) c.z = k === 1 ? R.z : c.z + (R.z * .62 - c.z) * min(1, k * 1.4);
    let L = lift(G.T, c.x, c.y, CHH + c.z, R.ix, 14); const p0 = L.i + L.f; c.C = L.P.slice(); L = lift(G.T, R.x, R.y, 0, R.ix, 3); let d = L.i + L.f - p0; if (d > N / 2) d -= N; if (d < -N / 2) d += N; const m = (p0 + d / 2 + N) % N, i = floor(m) % N, f = m - floor(m), a = S[i], b = S[(i + 1) % N], mx = q => [0, 1, 2].map(j => a[q][j] * (1 - f) + b[q][j] * f), T0 = NO(mx("T")); let Ri = mx("R");
    // sui dossi lo sguardo resta quasi fermo: la salita si legge dalla strada, non dalla telecamera che va su e giù. Nei giri della morte e negli avvitamenti segue la strada come sempre
    const T = T0, pz = cl(T0[2], -1, 1), p1 = Math.asin(pz), li = S[R.ix].lp || S[R.ix].rl || a.lp || a.rl || abs(p1) > .9; c.fe = k === 1 ? (li ? 0 : 1) : li ? max(0, (c.fe ?? 1) - k * .5) : min(1, (c.fe ?? 1) + k * .25); c.pi = k === 1 || li || c.pi === undefined ? p1 : c.pi + (p1 - c.pi) * min(1, k * .22); c.pi = cl(c.pi, p1 - .2, p1 + .2); c.ri = k === 1 || li || c.ri === undefined ? Ri[2] : c.ri + (Ri[2] - c.ri) * min(1, k * .35);
    if (c.fe > 0) { const s = p1 + (c.pi - p1) * c.fe, o = hypot(T0[0], T0[1]) || 1; T[0] = T0[0] / o * cos(s); T[1] = T0[1] / o * cos(s); T[2] = sin(s); Ri[2] += (c.ri - Ri[2]) * c.fe; } const e = D3(Ri, T); Ri = NO([Ri[0] - T[0] * e, Ri[1] - T[1] * e, Ri[2] - T[2] * e]); const U = [T[1] * Ri[2] - T[2] * Ri[1], T[2] * Ri[0] - T[0] * Ri[2], T[0] * Ri[1] - T[1] * Ri[0]];
    c.lo = (c.lo || 0) + ((S[R.ix].lp ? 1 : 0) - (c.lo || 0)) * min(1, k * .5); const y = nrm(c.a - (a.a + nrm(b.a - a.a) * f)), cy = cos(y), sy = sin(y); c.f = T.map((v, j) => v * cy + Ri[j] * sy); c.r = T.map((v, j) => Ri[j] * cy - v * sy); c.u = U; if (c.fe > 0 && R.fall <= 0) { const v = [0, 1, 2].map(j => L.P[j] - c.C[j]), g = max(-CHH * .5, (D3(v, U) + CHH + c.z) * c.fe); for (let j = 0; j < 3; j++) c.C[j] += U[j] * g; }
    // negli avvitamenti la strada gira fra la telecamera e il kart: la telecamera si sposta per tenerlo al centro
    c.rl = (c.rl || 0) + ((S[R.ix].rl || a.rl ? 1 : 0) - (c.rl || 0)) * min(1, k * 1.2); if (c.rl > .01) { const v = [0, 1, 2].map(j => L.P[j] - c.C[j]), e = D3(v, c.r) * c.rl, g = (D3(v, c.u) + CHH) * c.rl; for (let j = 0; j < 3; j++) c.C[j] += c.r[j] * e + c.u[j] * g; }
    if (c.C[2] < 5 && G.T.edge === "wall") c.C[2] = 5;
  }
  const tx = (s, x, y, o) => PX.text(ctx, s, x, y, o), disc = (x, y, r, c) => { ctx.fillStyle = c; for (let i = -r; i < r; i++) { const w = round(sqrt(max(0, r * r - (i + .5) ** 2))); ctx.fillRect(round(x) - w, round(y) + i, w * 2, 1); } };
  const hoop = (x, y, r, c, t = 1) => { ctx.fillStyle = c; const n = max(12, round(r * 5)); for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.fillRect(round(x + cos(a) * r), round(y + sin(a) * r), t, t); } };
  function draw() {
    if (!SK) { SK = A.skies(G.T, HOR + 8); }
    const c = G.cam, sx = G.shake ? (random() - .5) * G.shake : 0, sy = G.shake ? (random() - .5) * G.shake : 0, a = c.a, cx0 = VW / 2 + round(sx), lo = c.lo, F = F0 * (1 - .27 * lo), hor = HOR + round(sy + VH * .13 * lo) - 2, C = c.C, Cf = c.f, Cr = c.r, Cu = c.u, T = G.T; c.F = F; c.cx = cx0; c.hor = hor;
    // cielo: ruota e sale con la telecamera
    { const pit = Math.asin(cl(Cf[2], -1, 1)), rol = atan2(Cr[2], Cu[2]), yaw = hypot(Cf[0], Cf[1]) > .2 ? atan2(Cf[1], Cf[0]) : c.yw || 0, th = T.th, dv = cl(F * Math.tan(cl(pit, -1.3, 1.3)), -VH * 3, VH * 3), R = VW + VH; c.yw = yaw; ctx.save(); ctx.translate(cx0, hor); if (abs(rol) > .004) ctx.rotate(-rol); ctx.translate(0, round(dv)); ctx.fillStyle = th.sky[0]; ctx.fillRect(-R, -R * 4, R * 2, R * 4); ctx.fillStyle = T.edge === "wall" ? th.sky[2] : th.g[0]; ctx.fillRect(-R, 0, R * 2, R * 4);
      if (T.edge !== "wall") { ctx.save(); ctx.scale(1, -1); ctx.globalAlpha = .55; for (let o = -(((yaw / TAU + 1) * 1024) % 1024) - 1024; o < R; o += 1024) ctx.drawImage(SK[0], round(o), -HOR - 8); ctx.restore(); }
      for (let k = 0; k < 2; k++) for (let o = -(((yaw / TAU + 1) * 1024 * (k + 1)) % 1024) - 1024; o < R; o += 1024) ctx.drawImage(SK[k], round(o), -HOR - 6); ctx.restore(); }
    A.mesh.draw(T, MAP, c, buf, ZB, VW, VH, G.t); LX.putImageData(img, 0, 0); ctx.drawImage(LC, 0, 0);
    // tutto quello che sta in piedi, dal più lontano al più vicino. p: [x, y, scala, distanza, direzione dell'alto sullo schermo]
    const L = [], pw = (P, U) => { const X = P[0] - C[0], Y = P[1] - C[1], Q = P[2] - C[2], z = X * Cf[0] + Y * Cf[1] + Q * Cf[2]; if (z < 14) return null; const s = F / z, ux = D3(U, Cr), uy = D3(U, Cu); return [cx0 + (X * Cr[0] + Y * Cr[1] + Q * Cr[2]) * s, hor - (X * Cu[0] + Y * Cu[1] + Q * Cu[2]) * s, s, z, ux, uy]; };
    const pro = (o, h = 0) => { const q = lift(T, o.x, o.y, h, o.ix, 6); return pw(q.P, q.U); };
    // quanto si vede di una figura: la nascondono i dossi, i ponti e le gallerie che ha davanti
    const vis = (p, h) => { const x = round(p[0]), lim = (1 / p[3]) * (1 + 16 / p[3]); if (x < 0 || x >= VW) return [0, VH]; const y0 = min(VH - 1, round(p[1])), y1 = max(0, round(p[1] - h * p[2])); if (y0 < 0 || y1 >= VH) return null; const hid = y => ZB[y * VW + x] > lim; let b = y0; while (b > y1 && hid(b)) b--; if (b <= y1) return null; let e = b; while (e > y1 && !hid(e)) e--; return b === y0 && e <= y1 ? [0, VH] : [e <= y1 ? 0 : e, b === y0 ? VH : b + 1]; };
    const put = (p, fn, zm, pad, h, own) => { if (p && p[3] < zm && p[0] > -pad - 60 * p[2] && p[0] < VW + pad + 60 * p[2] && p[1] > -80 * p[2] && p[1] < VH + 90 * p[2]) { const v = own ? [0, VH] : p[5] < .3 ? vis(p, 1) || vis([p[0] + p[4] * 14 * p[2], p[1] - p[5] * 14 * p[2], p[2], p[3]], 1) : vis(p, h); if (v) L.push([p[3], p, v[0] === 0 && v[1] === VH ? fn : q => { ctx.save(); ctx.beginPath(); ctx.rect(0, v[0], VW, v[1] - v[0]); ctx.clip(); fn(q); ctx.restore(); }]); } };
    const add = (o, fn, zm = 1300, pad = 60, h = 26, own = false) => put(pro(o), fn, zm, pad, h, own);
    const bill = (sp, p, sc, z = 0, al = 1) => { const k = p[2] * sc / sp.sc, w = sp.width * k; if (w < 2) return; const s = abs(k - 1) < .06 ? 1 : k; if (al < 1) ctx.globalAlpha = al; if (abs(p[4]) > .07 || p[5] < 0) { ctx.save(); ctx.translate(round(p[0] + p[4] * z * p[2]), round(p[1] - p[5] * z * p[2])); ctx.rotate(atan2(p[4], p[5])); ctx.drawImage(sp, round(-sp.width * s / 2), round(-(sp.height - sp.base) * s), round(sp.width * s), round(sp.height * s)); ctx.restore(); } else ctx.drawImage(sp, round(p[0] - sp.width * s / 2), round(p[1] - z * p[2] - (sp.height - sp.base) * s), round(sp.width * s), round(sp.height * s)); if (al < 1) ctx.globalAlpha = 1; };
    const shade = (p, r) => { if (p[5] < .5) return; const w = round(r * p[2]), q = max(1, round(w * .3)); if (w < 2) return; ctx.fillStyle = "rgba(10,4,20,.4)"; for (let i = -q; i <= q; i++) { const v = round(w * sqrt(1 - (i / (q + .5)) ** 2)); ctx.fillRect(round(p[0]) - v, round(p[1]) + i, v * 2, 1); } };
    const UP = [0, 0, 1], PP = [0, 0, 0]; for (const o of G.PR) { PP[0] = o.x; PP[1] = o.y; PP[2] = o.z; put(pw(PP, UP), p => bill(A.obj(o.k), p, 1.75 * o.s), 1100, 60, 40 * o.s); } for (const o of G.SO) add(o, p => { shade(p, o.r + 4); bill(A.obj(o.k), p, 1.6); });
    for (const o of G.MV) if (o.z > -37 && !(G.S[o.ix].cn || G.S[o.ix].gp || G.S[o.ix].lp)) add(o, p => { if (o.m[4] % 1 || o.m[4] === 1) { shade(p, 12); const sp = A.obj(o.k), k = p[2] * 1.15 / sp.sc, v = (sp.height - sp.base) + o.z * 1.6; if (v > 4) ctx.drawImage(sp, 0, 0, sp.width, v, round(p[0] - sp.width * k / 2), round(p[1] - v * k), round(sp.width * k), round(v * k)); } else { shade(p, o.r); bill(A.obj(o.k), p, 1.35, o.k === "asteroide" || o.k === "luna" ? 3 + 2 * sin(G.t * 3) : 0); } });
    const bf = floor((G.t + 9) * 7) % 6; for (const o of G.BX) if (o.off <= 0) add(o, p => { shade(p, 7); bill(A.obj("cassa", "", bf * .2618), p, 1.05, 4 + 2 * sin(G.t * 4 + o.l * 3)); }, 800); const pie = mine() && mine().en >= STM; for (const o of G.QU) if (o.off <= 0) o.st ? add(o, p => { shade(p, 6); bill(A.star(), p, 1.05, 5 + 2 * sin(G.t * 4 + o.l * 5), pie ? .4 : 1); }, 800) : add(o, p => bill(A.obj("quanto"), p, .9, 3), 620);
    for (const o of G.O) add(o, p => { shade(p, 7); bill(A.obj(o.k), p, o.k === "nova" ? 1.7 : o.k === "mela" ? 1.5 : 1, o.z + (o.v ? 2 : 0)); });
    if (G.ghost) { const g = G.ghost, k = max(0, G.t) * 6, i = floor(k), u = g[i], v = g[i + 1]; if (u && v) { const f = k - i, x = u[0] + (v[0] - u[0]) * f, y = u[1] + (v[1] - u[1]) * f; add({ x, y, ix: u[4] || 0 }, p => { const rel = nrm(u[2] + nrm(v[2] - u[2]) * f - a) - atan2(p[0] - cx0, F); bill(sprite(G.gR, -rel), p, .95, u[3], .42); }); } }
    for (const R of G.R) add(R, p => kartDraw(R, p, a, cx0, bill, shade), 1700, 60, 24 + max(0, R.z), R.i === me);
    for (const q of G.PA) { const p = pro(q, q.z); if (p && p[3] < 700 && p[0] > 0 && p[0] < VW && p[1] > 0 && p[1] < VH && ZB[round(p[1]) * VW + round(p[0])] < 1 / (p[3] - 14)) L.push([p[3], p, p => { const s = max(1, round(q.s * p[2])); ctx.fillStyle = q.c; ctx.fillRect(round(p[0]), round(p[1]), s, s); }]); }
    L.sort((p, q) => q[0] - p[0]); for (const [, p, fn] of L) fn(p);
    for (const f of G.FX) { const n = 36, s = f.l > .25 ? 3 : 2; ctx.fillStyle = f.c; for (let i = 0; i < n; i++) { const p = pro({ x: f.x + cos(i / n * TAU) * f.r, y: f.y + sin(i / n * TAU) * f.r, ix: f.ix }); if (p) ctx.fillRect(round(p[0]), round(p[1] - 3 * p[2]), max(1, round(s * min(3, p[2]))), max(1, round(s * min(2, p[2] * .6)))); } }
    const R = mine(); if (R && (R.bo > .15 || R.hi > 0)) { ctx.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 9; i++) { const q = random() * TAU, r = max(VW, VH) * (.42 + random() * .12); ctx.fillRect(round(VW / 2 + cos(q) * r), round(VH / 2 + sin(q) * r * .7), 1 + abs(cos(q)) * 12 | 0, 1); } }
    if (R && R.slo > 0) { ctx.fillStyle = "rgba(255,211,92,.12)"; ctx.fillRect(0, 0, VW, VH); } if (R && R.tun > 0) { ctx.fillStyle = "rgba(141,85,232,.14)"; ctx.fillRect(0, 0, VW, VH); }
    if (over.childElementCount === 0) hud();
  }
  function kartDraw(R, p, ca, cx0, bill, shade) {
    let rel = nrm(R.a - ca) - atan2(p[0] - cx0, F0); if (R.dr) rel += R.dr * .42; else rel += R.st * .13; if (R.sp > 0) rel += (R.sp) * 11; if (R.trick) rel += R.vz * .055; if (volo(R)) rel += G.t * 5; const mineR = R.i === me && !R.fin, z = max(R.z, R.fall > 0 ? -400 : 0) + sin(R.hop * PI) * 7; if (R.fall > 0 && R.z < -140) return; if (R.z >= 0 && !volo(R)) shade(p, 13);
    const blink = R.iv > 0 && R.sp <= 0 && floor(G.t * 14) % 2 && !R.fin; const sp = sprite(R, -rel), al = blink ? .35 : R.tun > 0 ? .55 : R.i !== me && p[3] < CD * .82 ? .5 : 1, bob = R.v > 40 && R.z <= 0 && floor(G.t * 12 + R.i) % 2 ? .35 : 0;
    if (R.sup > 0) { const w = 20 + 5 * sin(G.t * 9); for (const k of [-1, 1]) bill(sp, [p[0] + k * w * p[2], p[1], p[2], p[3]], .95, z, .4); } bill(sp, p, .95, z + bob, al);
    const S = p[2], hoopP = (r, c, n = 26) => { ctx.fillStyle = c; for (let i = 0; i < n; i++) { const q = i / n * TAU + G.t * 3; ctx.fillRect(round(p[0] + cos(q) * r * S), round(p[1] - (z + 11) * S + sin(q) * r * S * .8), max(1, round(S * .9)), max(1, round(S * .9))); } };
    if (R.sh > 0) hoopP(19, G.t * 8 % 2 < 1 ? "#8fb8ff" : "#ff8d97"); if (R.mir > 0) { hoopP(20, "#e7a6ff"); hoopP(17, "#ffd35c", 14); } if (R.hi > 0) hoopP(19, (KX ? KX.ARCO : ["#ffd35c"])[floor(G.t * 12) % 6] || "#ffd35c", 34); if (R.aur > 0) { ctx.fillStyle = floor(G.t * 10) % 2 ? "#7dffb0" : "#baffc8"; for (let i = 0; i < 40; i++) { const q = i / 40 * TAU + G.t, r = AV.curie[3] * (.9 + .1 * sin(i * 9 + G.t * 6)); ctx.fillRect(round(p[0] + cos(q) * r * S), round(p[1] - 2 * S + sin(q) * r * S * CHH / (CHH + p[3]) * 1.1), max(1, round(S)), max(1, round(S))); } }
    if (R.rev > 0 || R.slo > 0) tx(R.rev > 0 ? "?" : "…", p[0], p[1] - 34 * S, { c: "#b5efe0", a: "c" }); if (R.zap > 0) { ctx.fillStyle = floor(G.t * 30) % 2 ? "#ffffff" : "#8fe3ff"; let x = p[0]; for (let y = p[1] - 10 * S; y > 0; y -= 7) { const nx = x + (random() - .5) * 12; ctx.fillRect(round(min(x, nx)), round(y - 7), max(2, round(abs(nx - x))), 2); ctx.fillRect(round(nx), round(y - 7), 2, 7); x = nx; } }
    if (G.net && R.human && !mineR && p[3] < 700) tx(R.name, p[0], p[1] - 40 * S - 8, { c: "#ffffff", a: "c" });
  }
  const u = v => round(v / LZ);
  function icon(k, x, y, s = 1) { const c = A.obj(k, "i"); ctx.drawImage(c, round(x), round(y), 26 * s, 26 * s); }
  function hud() {
    const R = mine(), T = u(safeT + 68), Lx = u(safeL + 14), wide = VW > VH, cx = round(VW / 2); if (!R) return;
    if (G.R.length > 1) { const n = R.fin ? R.end : R.pos, w = PX.width(String(n), 4); tx(n, Lx, T, { s: 4, c: n === 1 ? "#ffe98a" : n < 4 ? "#ffffff" : "#d9cdf5", c2: n === 1 ? "#f0a02f" : n < 4 ? "#cdb8f2" : "#a57bff" }); tx("°", Lx + w + 3, T, { s: 2, c: "#ffd35c" }); }
    const y1 = T + (G.R.length > 1 ? 37 : 0); tx("giro " + cl(R.lap + 1, 1, G.laps) + "/" + G.laps, Lx, y1, { c: "#ffffff" }); tx(clock(R.fin || G.t), Lx, y1 + 12, { c: "#cdb8f2" }); if (G.mode !== "time") { tx("ħω " + R.coins, Lx, y1 + 24, { c: R.coins >= 10 ? "#ffd35c" : "#ffc98a" }); } else if (G.bestT) tx("record " + clock(G.bestT), Lx, y1 + 24, { c: "#ffd35c" });
    // mappa
    const mx = VW - u(14) - 64, my = T; if (G.T.mm) { ctx.globalAlpha = .9; ctx.drawImage(G.T.mm, mx, my); ctx.globalAlpha = 1; for (const P of G.R) if (P !== R) { ctx.fillStyle = INK; ctx.fillRect(mx + (P.x >> 5) - 1, my + (P.y >> 5) - 1, 4, 4); ctx.fillStyle = P.C.k[0]; ctx.fillRect(mx + (P.x >> 5), my + (P.y >> 5), 2, 2); } ctx.fillStyle = INK; ctx.fillRect(mx + (R.x >> 5) - 3, my + (R.y >> 5) - 3, 7, 7); ctx.fillStyle = floor(G.t * 4) % 2 ? "#ffffff" : "#ffd35c"; ctx.fillRect(mx + (R.x >> 5) - 2, my + (R.y >> 5) - 2, 5, 5); }
    // oggetto
    const roll = R.roll > 0 ? ITK[floor(G.t * 16) % ITK.length] : R.it, P = pads();
    if (!touch) { const X = cx - 17, Y = u(safeT + 12); ctx.fillStyle = INK; ctx.fillRect(X, Y, 34, 34); ctx.fillStyle = R.it ? "#5a3f9a" : "#241a3e"; ctx.fillRect(X + 2, Y + 2, 30, 30); if (roll) { icon(roll, X + 4, Y + 4); if (R.it) tx(IT[R.it].n, cx, Y + 38, { a: "c", c: "#fff" }); } if (G.mode !== "time") { const ok = R.en >= STM; tx((ok ? "Q  " : "") + R.C.an, 10, VH - 16, { c: ok ? "#8fe3ff" : "#a79cc6" }); for (let i = 0; i < STM; i++) { ctx.fillStyle = INK; ctx.fillRect(10 + i * 12, VH - 27, 10, 7); ctx.fillStyle = i < R.en ? "#8fe3ff" : "#3a2a66"; ctx.fillRect(11 + i * 12, VH - 26, 8, 5); } } }
    else if (!R.fin) {
      const pad = ([x, y, r], c, on, bg) => { disc(u(x), u(y), u(r), INK); disc(u(x), u(y), u(r) - 1, on ? "#5a3f9a" : bg || "#2a1f4c"); hoop(u(x), u(y), u(r) - 3, c); };
      if (tilting()) { const [x, y, q] = P.gas, on = GA.id != null; pad([x, y, q], on ? "#8dff9a" : "#4fc46a", on, on ? null : "#1c4a34"); tx("GAS", u(x) + 1, u(y) - 7, { s: 2, a: "c", c: "#fff" });
        // indicatore dello sterzo, in basso al centro
        const w = u(CW > CV ? 150 : 96), X = round(cx - w / 2), Y = u(CV - safeB - 22), k = round(cx + TL.v * w / 2); ctx.fillStyle = INK; ctx.fillRect(X - 2, Y - 2, w + 4, 7); ctx.fillStyle = "#3a2a66"; ctx.fillRect(X, Y, w, 3); ctx.fillStyle = "#d9cdf5"; ctx.fillRect(round(cx), Y - 1, 1, 5); ctx.fillStyle = INK; ctx.fillRect(k - 3, Y - 4, 7, 11); ctx.fillStyle = "#ffd35c"; ctx.fillRect(k - 2, Y - 3, 5, 9); }
      else { const s = SP.id != null ? [SP.x, SP.y] : P.stick; ctx.globalAlpha = .55; disc(u(s[0]), u(s[1]), u(54), "#1e1438"); ctx.globalAlpha = 1; hoop(u(s[0]), u(s[1]), u(54), "#8a7fb0"); const kx = u(s[0] + SP.dx * .7), ky = u(s[1] + SP.dy * .5); disc(kx, ky, u(25), INK); disc(kx, ky, u(23), "#c59bff"); disc(kx - 1, ky - 2, u(14), "#e6d8ff"); }
      const lv = level(R.dc); pad(P.dr, R.dr ? DRC[lv] : "#ff8a4c", DB.id != null); tx("DERIVA", u(P.dr[0]) + 1, u(P.dr[1]) - 3, { a: "c", c: "#fff" }); if (R.dr) { const q = min(1, R.dc / DRT[2]), n = round(q * 40); ctx.fillStyle = DRC[lv]; for (let i = 0; i < n; i++) { const w = -PI / 2 + i / 40 * TAU; ctx.fillRect(round(u(P.dr[0]) + cos(w) * (u(P.dr[2]) + 2)), round(u(P.dr[1]) + sin(w) * (u(P.dr[2]) + 2)), 2, 2); } }
      pad(P.it, R.it ? "#ffd35c" : "#5a4c7a", false, R.it ? "#5a3f9a" : null); if (roll) icon(roll, u(P.it[0]) - 13, u(P.it[1]) - 14); else tx("?", u(P.it[0]) + 1, u(P.it[1]) - 7, { s: 2, a: "c", c: "#5a4c7a" }); if (G.mode !== "time") { const ok = R.en >= STM, X = u(P.ab[0]), Y = u(P.ab[1]), r = u(P.ab[2]) + 2; pad(P.ab, ok ? "#6fd0ff" : "#5a4c7a", false, ok ? "#1f4a6e" : null); for (let i = 0; i < R.en * 12; i++) { if (!ok && i % 12 > 9) continue; const w = -PI / 2 + i / (STM * 12) * TAU; ctx.fillStyle = "#8fe3ff"; ctx.fillRect(round(X + cos(w) * r), round(Y + sin(w) * r), 2, 2); } if (!ok) tx(R.en + "/" + STM, X + 1, Y - 3, { a: "c", c: "#c9bfe6" }); else { const q = u(P.ab[2] * 1.5); ctx.drawImage(A.star(), round(X - q / 2), round(Y - q / 2), q, q); } }
    }
    if (R.dr && !touch) { const w = 40, q = min(1, R.dc / DRT[2]), lv = level(R.dc); ctx.fillStyle = INK; ctx.fillRect(cx - w / 2 - 1, VH - 22, w + 2, 6); ctx.fillStyle = DRC[lv]; ctx.fillRect(cx - w / 2, VH - 21, round(w * q), 4); }
    const my2 = VW < 340 ? max(y1 + 40, round(VH * .24)) : round(VH * .3); if (G.dl) tx(DRN[G.dl.l], cx, my2 + 34, { a: "c", c: DRC[G.dl.l] });
    if (G.t < 0) { const n = Math.ceil(-G.t), s = n > 3 ? "" : "n = " + n; if (s) { tx(s, cx, my2, { s: 4, a: "c", c: ["#ff5f6d", "#ffb347", "#ffe66b"][3 - n] || "#fff", c2: ["#c8142c", "#e8742f", "#f0a02f"][3 - n] }); tx(n === 1 ? touch && !tilting() ? "premi DERIVA adesso" : "adesso accelera" : "livelli energetici in discesa", cx, my2 + 38, { a: "c", c: "#d9cdf5" }); } else { tx(G.T.n, cx, my2 + 4, { s: PX.width(G.T.n, 2) < VW - 20 ? 2 : 1, a: "c", c: "#ffffff", c2: "#cdb8f2" }); PX.wrap(G.T.d, min(230, VW - 24)).forEach((l, i) => tx(l, cx, my2 + 28 + i * 11, { a: "c", c: "#d9cdf5" })); } }
    else if (G.t < .9) tx("FOTONE!", cx, my2, { s: 3, a: "c", c: "#8fe3ff", c2: "#5ab4ff" }); else if (R.wrong > .7) tx("CONTROMANO", cx, my2, { s: 2, a: "c", c: "#ff8d97" });
    else if (G.msg) { const s = PX.width(G.msg.t, 2) < VW - 16 ? 2 : 1; tx(G.msg.t, cx, my2, { s, a: "c", c: G.msg.c }); if (G.msg.s) PX.wrap(G.msg.s, VW - 24).forEach((l, i) => tx(l, cx, my2 + 9 * s + 4 + i * 11, { a: "c", c: "#e6dcff" })); }
    else if (G.tap && over.childElementCount === 0) { const q = G.tap, w = min(236, VW - 20), l0 = PX.wrap(q.s, w - 12), y = wide ? (touch ? T - 4 : u(safeT + 12) + 52) : y1 + 40, l = VH > VW && y + 15 + l0.length * 10 > VH * .57 ? [] : l0, h = 15 + l.length * 10; ctx.fillStyle = "rgba(14,8,28,.66)"; ctx.fillRect(round(cx - w / 2), y - 4, w, h + 3); tx(q.t, cx, y, { a: "c", c: "#ffd35c" }); l.forEach((r, i) => tx(r, cx, y + 13 + i * 10, { a: "c", c: "#f3edff" })); }
    if (G.net && performance.now() - G.got > 2500) tx("connessione lenta…", cx, VH - 40, { a: "c", c: "#ff8d97" });
  }

  // motore: un ronzio che sale con la velocità
  let AC = null, OS = null, GN = null, ZT = 0; function engine(R) { const on = R && ls.get("milkex.sound") !== "0" && !G.paused && !G.over; try { if (!AC) { if (!on) return; AC = new (window.AudioContext || window.webkitAudioContext)(); OS = AC.createOscillator(); GN = AC.createGain(); const f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 420; OS.type = "sawtooth"; OS.connect(f); f.connect(GN); GN.connect(AC.destination); GN.gain.value = 0; OS.start(); } if (on && AC.state === "suspended") AC.resume(); if (on) { clearTimeout(ZT); ZT = 0; } else if (!ZT && AC.state === "running") ZT = setTimeout(() => { ZT = 0; if (AC) AC.suspend().catch(() => { }); }, 700); GN.gain.setTargetAtTime(on ? .022 : 0, AC.currentTime, .08); if (on) OS.frequency.setTargetAtTime(46 + abs(R.v) * .36 + (R.bo > 0 ? 24 : 0) + (floor(G.t * 9) % 2) * 2, AC.currentTime, .05); } catch { } }

  const eco = window.MX_ECO.on;
  let cost = 0;   // quanto costa un fotogramma su questo dispositivo: se è troppo si passa a 30 al secondo, che scalda meno
  const FRA = window.MX_FRA;
  function frame(t) {
    if (!G || KX && KX.isOpen() || M0 && !(G.net && !G.over)) { raf = FRA(frame, 100); return; } const step = G.paused && !G.net ? 250 : eco() || cost > 9 ? 27 : 13; const presto = last && t - last < step; raf = FRA(frame, presto || step < 40 ? 0 : 90); if (presto) return; const dt = min(.06, last ? (t - last) / 1000 : .016); last = t; const c0 = performance.now();
    input(); if (!(G.paused && !G.net)) { for (let r = dt; r > 0; r -= .02) tick(min(r, .02)); camera(min(1, dt * 7)); } if (G.net) NET.pump(t); warm(G.t < 0 ? 9 : 4); draw(); if (G.t > 1) cost += (min(40, performance.now() - c0) - cost) * .03; engine(mine()); if (G.net && G.first && G.t > G.first + 45 && !mine().fin) { mine().fin = G.t; mine().end = mine().pos; arrived(true); }
  }

  // ------------------------------------------------------------------ schermate
  const paused = () => { $("#ktP").hidden = !live(); };
  const small = (id, liv, suit, i = 14) => { /* i: 0 di spalle, 12 di fronte */ const s = A.kart(id, liv, suit, i / 24 * TAU), c = PX.mk(66, 58); c.getContext("2d").drawImage(s, -19, -28); return c; };
  const best = () => js("milkex.kart.best", {}), pts = () => +ls.get("milkex.kart") || 0;
  // menu, scelte e regole sono pagine del laboratorio (milk-lab.js) davanti alla pista
  let M0 = null; const viaMenu = () => { if (M0) { M0.via(); M0 = null; sndPaint(); } };
  function menu(solo) {
    const vai = m => () => { if (tiltable()) allow(); garage(m, home); }, p = pts();
    M0 = window.MX_LAB.menu(box, { id: "kart", t: "Mumù Kart", casse: "kart", esci: close, solo, tasti: [{ n: "Gran Premio", pri: 1, k: "gp", go: vai("gp") }, { n: "Gara singola", k: "race", go: vai("race") }, { n: "A tempo", k: "time", go: vai("time") }, { n: "Online fino a 10", k: "net", go: () => { if (tiltable()) allow(); NET.lobby(); } }, { n: "Comandi e oggetti", k: "help", go: () => help(home) }],
      record: () => p ? { t: "Miglior Coppa Muubel", v: num(p), s: "punti" } : null });
  }
  const foglio = f => { over.replaceChildren(); if (M0) return M0.foglio(f); menu(f); return $(".gm .chp-tx"); };
  function home() { NET.quit(); G = null; engine(null); sense(false); paused(); over.replaceChildren(); if (M0) M0.casa(); else menu(); }
  function help(back) {
    const riga = (k, d) => `<b>${k}</b><span>${d}</span>`, fine = () => { if (back !== home) viaMenu(); back(); };
    const c = foglio({ t: "Comandi e oggetti", indietro: false, dietro: fine, tasti: [{ n: "Ho capito", pri: 1, k: "ok", go: fine }], html: `<div class="ktc">${touch ? `${tiltable() && !TL.no ? riga("Volante", "Inclina il telefono a destra e a sinistra, come un volante.") + riga("GAS", "Tienilo premuto per accelerare; se lo lasci rallenti.") : riga("Leva", "Trascina a destra e sinistra per curvare; tutta giù per frenare. L'acceleratore è automatico.")}${riga("DERIVA", "Tienilo premuto mentre curvi: le scintille passano da ultravioletto a raggi X a raggi gamma, e quando lasci parte la spinta.")}${riga("Cerchio giallo", "Usa l'oggetto.")}${riga("★", `Abilità della tua mucca. Si carica raccogliendo ${STM} stelle azzurre in pista.`)}` : riga("↑ o W", "Accelera.") + riga("← → o A D", "Curva.") + riga("↓ o S", "Frena, retromarcia.") + riga("Spazio", "Derapata: tieni premuto mentre curvi e lascia quando le scintille cambiano colore.") + riga("E o Invio", "Usa l'oggetto.") + riga("Q", `Abilità della tua mucca. Si carica raccogliendo ${STM} stelle azzurre in pista.`) + riga("Esc", "Pausa.")}</div>
      <i id="sw"></i><h3>Partenza e salti</h3><p>Alla partenza ${touch && !(tiltable() && !TL.no) ? "premi DERIVA" : "comincia ad accelerare"} quando compare n = 1. Sui salti premi la deriva in aria: atterri con una spinta.</p><h3>Percorsi</h3><p>Sui dossi presi forte si vola. Nei cannoni si entra e basta: ti sparano in un altro pezzo di pista. Nei giri della morte e negli avvitamenti si guida come in piano. In salita rallenti, in discesa acceleri. Ogni portale apre una tappa del viaggio, con un testo diverso a ogni giro.</p><h3>Oggetti</h3><div class="chp-el">${ITK.map(k => `<div><canvas data-i="${k}" width="26" height="26" aria-hidden="true"></canvas><b>${IT[k].n}</b><p>${IT[k].d}</p></div>`).join("")}</div>` });
    steer(c.querySelector("#sw")); c.querySelectorAll("[data-i]").forEach(q => q.getContext("2d").drawImage(A.obj(q.dataset.i, "i"), 0, 0));
  }
  // scelta della mucca; poi pista e velocità
  const scegli = (L, b) => L.forEach(q => { q.classList.toggle("on", q === b); q.setAttribute("aria-pressed", String(q === b)); });
  let spinT = 0; function garage(mode, back, done) {
    const c0 = parseLook(look()), c = foglio({ t: "Chi guida?", dietro: back, tasti: [{ n: done ? "Scelgo questa" : "Avanti", pri: 1, k: "ok", go: () => done ? done() : tracks(mode) }], html: `<div class="ktg"><div class="kg">${CH.map(c => `<button type="button" data-c="${c.id}" aria-label="${esc(c.n)}"></button>`).join("")}</div><div class="kd"><canvas id="big" width="150" height="150" aria-hidden="true"></canvas><div id="inf"></div></div></div>`,
      dopo: (c, p) => { if (KX) p.append(KX.row("kart", 0, { done: () => { if (c.isConnected) garage(mode, back, done); } })); } }), B = c.querySelectorAll("[data-c]");
    const show = () => { const C = BY[st.ch], L = parseLook(look()); scegli(B, [...B].find(b => b.dataset.c === st.ch)); $("#inf").innerHTML = `<h3>${esc(C.n)}</h3><small>${esc(C.v)}</small><div class="st">${[["Velocità", C.sp], ["Accelerazione", C.ac], ["Manovra", C.ma], ["Peso", C.pe]].map(([n, v]) => `<span>${n}</span><i style="--v:${v * 20}%"></i>`).join("")}</div><p><b>${esc(C.an)}.</b> ${esc(C.ad)}</p>`; clearInterval(spinT); let i = 14; const b = $("#big"), x = b.getContext("2d"), dr = () => { if (!b.isConnected) return clearInterval(spinT); x.clearRect(0, 0, 150, 150); x.drawImage(A.kart(L.ch, L.liv, L.suit, i / 24 * TAU, true), 0, 0); i = (i + 1) % 24; }; dr(); if (!eco()) spinT = setInterval(dr, 110); };
    B.forEach(b => { b.append(small(b.dataset.c, b.dataset.c === st.ch ? c0.liv : null, c0.suit)); b.onclick = () => { SFX("clic", .4); st.ch = b.dataset.c; keep(); show(); }; }); show();
  }
  const clsUI = () => `<div class="tabs">${CLS.map((c, i) => `<button type="button" data-k="${i}" class="${i === st.cl ? "on" : ""}">${c.id}<small>${c.d}</small></button>`).join("")}</div>`;
  const trackUI = () => { const b = best(); return TR.filter(T => !T.chest || hasT(T)).map(T => `<button type="button" data-t="${T.id}" class="${T.id === st.tr ? "on" : ""}"><span>${esc(T.n)}${b[T.id + V3] ? `<small>${clock(b[T.id + V3])}</small>` : ""}</span></button>`).join("") + TR.filter(T => T.chest && !hasT(T)).map(T => `<button type="button" disabled data-t="${T.id}"><span>${esc(T.n)}<small>si trova nelle casse</small></span></button>`).join(""); };
  const minis = c => c.querySelectorAll("[data-t]").forEach(b => { if (!b.querySelector("canvas")) b.prepend(A.mini(TB[b.dataset.t])); });
  function tracks(mode) {
    const gp = mode === "gp", c = foglio({ t: gp ? "Che coppa?" : "Su che pista?", dietro: () => garage(mode, home), tasti: [{ n: "Si parte", pri: 1, k: "ok", go: () => { CUP = null; if (gp) CUP = { L: TR.filter(t => t.cup === st.cup), n: 0, pt: {}, sc: 0, muu: 0 }; start(mode); } }],
      html: (gp ? `<div class="tg cop">${CUPS.map((c, i) => `<button type="button" data-u="${i}"><span>${c}<small>${TR.filter(t => t.cup === i).map(t => esc(t.n)).join(", ")}</small></span></button>`).join("")}</div>` : `<div class="tg">${trackUI()}</div><p id="td" aria-live="polite" style="margin-top:12px!important;min-height:44px"></p>`) + (mode === "time" ? "" : `<h3>Energia</h3>${clsUI()}`) });
    if (gp) { const U = c.querySelectorAll("[data-u]"); U.forEach(b => { TR.filter(t => t.cup === +b.dataset.u).forEach(t => b.append(A.mini(t))); b.onclick = () => { SFX("clic", .4); st.cup = +b.dataset.u; keep(); scegli(U, b); }; }); scegli(U, U[st.cup]); }
    else { if (!hasT(TB[st.tr])) st.tr = "fend"; minis(c); const V = c.querySelectorAll("[data-t]"), de = () => { $("#td").textContent = TB[st.tr].d; scegli(V, [...V].find(b => b.dataset.t === st.tr)); }; de(); V.forEach(b => { b.onclick = () => { SFX("clic", .4); st.tr = b.dataset.t; keep(); de(); }; }); }
    const K = c.querySelectorAll("[data-k]"); K.forEach(b => b.onclick = () => { SFX("clic", .4); st.cl = +b.dataset.k; keep(); scegli(K, b); });
  }
  let CUP = null;
  // il caricamento lascia respirare la pagina: prima la scritta, poi pista e sprite
  function start(mode) {
    const tr = CUP ? CUP.L[CUP.n].id : st.tr; viaMenu(); over.innerHTML = `<div class="pan s"><i id="t1"></i><p id="ld">${esc(TB[tr].n)}: preparo la pista…</p></div>`; slot("#t1", title(CUP ? "GARA " + (CUP.n + 1) + " DI 4" : "PRONTI", 3)); $("#ktP").hidden = true;
    setTimeout(() => { if (box.hidden) return; me = 0; const L = [racer(0, Object.assign(parseLook(look()), { human: true, name: "Tu", ab: eqId("abil") }))]; if (mode !== "time") CH.filter(c => c.id !== st.ch).forEach((c, i) => L.push(racer(i + 1, { ch: c.id }))); const order = CUP && CUP.n ? L.map(R => R.i).sort((a, b) => (CUP.pt[a] || 0) - (CUP.pt[b] || 0)) : [1, 2, 3, 4, 5, 6, 7, 0, 8, 9]; setup({ mode, tr, cls: mode === "time" ? 1 : st.cl, list: L, order }); if (mode === "time") { G.bestT = best()[tr + V3] || 0; const g = js("milkex.kart.ghost." + tr + V3, null); if (g && Array.isArray(g.p) && BY[g.c]) { G.ghost = g.p; G.gR = racer(9, { ch: g.c }); } } preload(go); }, 40);
  }
  function preload(cb) { const J = []; for (let k = 0; k < 9; k++) for (const R of G.R) J.push([R, [0, 1, 23, 2, 22, 3, 21, 4, 20][k]]); for (const k of [...new Set([...G.PR.map(o => o.k), ...G.SO.map(o => o.k), ...G.MV.map(o => o.m[0])])]) A.obj(k); const g = G, n = J.length, stp = () => { if (G !== g) return; const t = performance.now(); while (J.length && performance.now() - t < 24) { const [R, i] = J.shift(); A.kart(R.ch, R.liv, R.suit, i / 24 * TAU); } const e = $("#ld"); if (e) e.textContent = `${G.T.n}: monto i kart, ${round((1 - J.length / n) * 100)}%`; if (J.length) setTimeout(stp, 0); else { for (const R of G.R) for (let i = 5; i < 20; i++) { queue.add(R.i + "." + i); Q.push([R, i]); } Q.sort((a, b) => abs(abs(a[1] - 12) - 12) - abs(abs(b[1] - 12) - 12)); cb(); } }; stp(); }
  function go() { over.replaceChildren(); last = 0; calm(); paused(); }
  function pause() { if (!live()) return; G.paused = true; calm(); paused(); engine(null); if (!G.net && TL.wl) TL.wl.release().catch(() => { }); over.innerHTML = `<div class="pan s"><i id="t1"></i>${G.net ? "<p>Online la gara non si ferma: intanto il tuo kart rallenta.</p>" : ""}<div class="row"><button class="bt go" id="a" type="button">Continua</button><button class="bt" id="b" type="button">Comandi</button>${G.net ? "" : `<button class="bt" id="r" type="button">Ricomincia</button>`}<button class="bt" id="c" type="button">Esci</button></div><i id="sw"></i></div>`; steer($("#sw")); over.querySelector(".pan").append(window.MX_ECO.row()); slot("#t1", title("PAUSA", 4)); $("#a").onclick = resume; $("#a").focus({ preventScroll: true }); $("#b").onclick = () => { SFX("clic"); help(() => { if (!G || G.over) return; G.paused = false; pause(); }); }; if (!G.net) $("#r").onclick = () => { SFX("clic"); start(G.mode); }; $("#c").onclick = () => { SFX("clic"); G.over = true; CUP = null; home(); }; }
  function resume() { if (!G) return; if (TL.on) awake(); G.paused = false; last = 0; over.replaceChildren(); paused(); }

  // arrivo: la mucca guida da sola e la classifica compare dopo un attimo
  function arrived(late) {
    const R = mine(), g = G; R.cpu = true; R.in.d = false; SFX(R.end <= 3 ? "record" : "mimi-fine", .6); paused(); say(late ? "Tempo scaduto" : R.end + "° posto", late ? "" : clock(R.fin), 3, R.end === 1 ? "#ffe98a" : "#ffffff"); setTimeout(() => { if (G === g && !box.hidden) results(); }, 2300);
  }
  function est(R) { if (R.fin) return R.fin; const k = (G.laps * G.N - total(R)) * (G.T.E / G.N) / (G.C.v * R.sk * 1.02); return G.t + max(.2, k); }
  function results() {
    const R = mine(), g = G; g.over = true; paused(); engine(null); const T = G.T, pos = R.end, m = G.C.m; let muu = 0, extra = "", isRec = false;
    if (G.mode === "time") { const b = best(), old = b[T.id + V3]; isRec = !old || R.fin < old; if (isRec) { b[T.id + V3] = +R.fin.toFixed(2); ls.set("milkex.kart.best", JSON.stringify(b)); if (G.rec.length < 1500) ls.set("milkex.kart.ghost." + T.id + V3, JSON.stringify({ c: st.ch, p: G.rec })); if (window.MX_SYNC) window.MX_SYNC(); } muu = KX ? KX.earn("kart", isRec ? 18 : 8) : 0; over.innerHTML = `<div class="pan s"><i id="t1"></i><p>${esc(T.n)}, tre giri in <b>${clock(R.fin)}</b>. Miglior giro ${clock(R.best)}.${isRec ? old ? ` Hai tolto ${(old - R.fin).toFixed(2).replace(".", ",")} secondi al record.` : " Da ora il tuo fantasma corre con te." : ` Il record resta ${clock(old)}.`}</p><i id="kx"></i>${diario(T)}<div class="row"><button class="bt go" id="a" type="button">Riprova</button><button class="bt" id="b" type="button">Altra pista</button><button class="bt" id="c" type="button">Menu</button></div></div>`; slot("#t1", title(isRec ? "NUOVO RECORD" : "ARRIVO", 4)); if (KX) slot("#kx", KX.row("kart", muu)); $("#a").onclick = () => { SFX("clic"); start("time"); }; $("#b").onclick = () => tracks("time"); $("#c").onclick = home; return; }
    const ord = G.net ? rank() : [...G.R].sort((a, b) => est(a) - est(b)), my = G.net ? pos : ord.indexOf(R) + 1, sc = round(PTS[my - 1] * 100 * m + max(0, 130 - R.fin * G.C.v / 212 * 6412 / T.E) * 6 * m); muu = KX ? KX.earn("kart", (8 + PTS[my - 1] * 1.7) * (1 + G.cls * .15) * (G.net ? 1.25 : 1)) : 0;
    if (CUP) { ord.forEach((P, i) => { CUP.pt[P.i] = (CUP.pt[P.i] || 0) + PTS[i]; }); CUP.sc += sc; CUP.n++; }
    const li = (P, i, ex) => `<li class="${P === R ? "me" : ""}"><b>${i + 1}</b><span data-p="${P.i}">${esc(P.human && G.net ? P.name + ", " + P.C.n : P === R ? "Tu, " + P.C.n : P.C.n)}</span><em>${ex}</em></li>`, paint = () => over.querySelectorAll("[data-p]").forEach(e => { const P = G.R[e.dataset.p]; e.before(small(P.ch, P.liv, P.suit)); });
    const rows = () => (G.net ? rank() : ord).map((P, i) => li(P, i, G.net && !P.fin ? "in gara…" : clock(est(P)) + (CUP ? "  +" + PTS[i] : ""))).join("");
    over.innerHTML = `<div class="pan s"><i id="t1"></i><p>${pick(my === 1 ? ["Prima. Anche nel riferimento del laboratorio.", "Vittoria con significatività oltre le cinque sigma."] : my <= 3 ? ["Sul podio, entro l'errore sperimentale.", "Quasi uno stato fondamentale: manca un salto."] : my <= 6 ? ["A metà classifica: distribuzione normale.", "Risultato compatibile con zero sforzo, dicono i revisori."] : ["Dal fondo si vede meglio la gara.", "In un sistema di riferimento opportuno hai vinto."])}</p><ul class="lob" id="rs">${rows()}</ul><i id="kx"></i>${diario(T)}<div class="row">${CUP ? `<button class="bt go" id="a" type="button">${CUP.n < 4 ? "Classifica della coppa" : "Premiazione"}</button>` : G.net ? `<button class="bt go" id="a" type="button">${NET.host() ? "Altra gara insieme" : "Aspetto chi ospita"}</button><button class="bt" id="c" type="button">Esci</button>` : `<button class="bt go" id="a" type="button">Ancora</button><button class="bt" id="b" type="button">Altra pista</button><button class="bt" id="c" type="button">Menu</button>`}</div></div>`;
    slot("#t1", title(my + "° POSTO", 4)); over.scrollTop = 0; paint(); if (KX) slot("#kx", KX.row("kart", muu)); if (G.net) { const t = setInterval(() => { const e = $("#rs"); if (G !== g || !e) return clearInterval(t); e.innerHTML = rows(); paint(); const a = $("#a"); if (a && !a.disabled) a.textContent = NET.host() ? "Altra gara insieme" : "Aspetto chi ospita"; }, 1000); }
    $("#a").onclick = e => { SFX("clic"); if (CUP) return standings(); if (G.net) { if (NET.host()) NET.again(); else { e.currentTarget.disabled = true; } return; } start("race"); }; if ($("#b")) $("#b").onclick = () => tracks("race"); if ($("#c")) $("#c").onclick = () => { CUP = null; home(); };
  }
  // dopo la gara si può rileggere con calma quello che si è attraversato
  const diario = T => `<details class="dia"><summary>Il viaggio di questa pista</summary>${T.tp.map(([, t, l]) => `<h4>${esc(t)}</h4>${l.map(x => `<p>${esc(x)}</p>`).join("")}`).join("")}</details>`;
  function standings() {
    const L = [...G.R].sort((a, b) => CUP.pt[b.i] - CUP.pt[a.i] || (a.i ? 1 : -1)), my = L.findIndex(P => P.i === 0) + 1, end = CUP.n >= 4, score = CUP.sc; let muu = 0, isRec = false; if (end) { isRec = score > pts(); if (isRec) { ls.set("milkex.kart", score); if (window.MX_SYNC) window.MX_SYNC(); } muu = KX ? KX.earn("kart", [90, 60, 45][my - 1] || 25) : 0; SFX(my <= 3 ? "record" : "mimi-fine", .7); }
    over.innerHTML = `<div class="pan s"><i id="t1"></i>${end ? `<p>${my === 1 ? "La Coppa Muubel è tua: medaglia, diploma e una mungitura gratis a Stoccolma." : my <= 3 ? "Podio della Coppa Muubel. Al comitato è piaciuta soprattutto la traiettoria." : "La Coppa Muubel va altrove. Come succede quasi ogni anno."}</p><div class="rec">${num(score)} punti${isRec ? ", nuovo record" : ""}</div>` : `<p>${CUPS[st.cup]}, dopo ${CUP.n === 1 ? "la prima gara" : CUP.n + " gare"}. La prossima: ${esc(CUP.L[CUP.n].n)}.</p>`}<ul class="lob">${L.map((P, i) => `<li class="${P.i === 0 ? "me" : ""}"><b>${i + 1}</b><span data-p="${P.i}">${esc(P.i === 0 ? "Tu, " + P.C.n : P.C.n)}</span><em>${CUP.pt[P.i]} punti</em></li>`).join("")}</ul>${end ? `<i id="kx"></i><ol id="ktT"><li>classifica in arrivo…</li></ol>` : ""}<div class="row"><button class="bt go" id="a" type="button">${end ? "Altra coppa" : "Prossima gara"}</button><button class="bt" id="c" type="button">Menu</button></div></div>`;
    slot("#t1", title(end ? my === 1 ? "COPPA MUUBEL" : "FINE COPPA" : "CLASSIFICA", 4)); over.scrollTop = 0; over.querySelectorAll("[data-p]").forEach(e => { const P = G.R[e.dataset.p]; e.before(small(P.ch, P.liv, P.suit)); }); if (end) { if (KX) slot("#kx", KX.row("kart", muu)); if (window.MX_SCORE_UI) window.MX_SCORE_UI($("#ktT"), "kart", pts()); }
    $("#a").onclick = () => { SFX("clic"); if (end) { CUP = null; tracks("gp"); } else start("gp"); }; $("#c").onclick = () => { CUP = null; home(); };
  }

  // ------------------------------------------------------------------ online, fino a 10
  const NET = (() => {
    const URLW = () => (window.MX_SCORES_URL || "https://milkex-auth.gabrieletucci05.workers.dev/scores").replace(/scores$/, "kart/ws").replace(/^http/, "ws"), NK = () => window.MX_NAME_KEY || "milkex.games.name"; let ws = null, nm = "", list = [], myId = "", room = "", view = "", hostS = -1, sT = 0, box2 = [], quick = false;
    const tok = async () => { try { if (window.MX_GH_TOKEN) return window.MX_GH_TOKEN() || ""; } catch { } if (window.MX_GAMES) return ""; try { const r = await fetch("/api/fighttoken"); if (r.ok) return (await r.json()).tok || ""; } catch { } return ""; };
    const out = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }, host = () => hostS === me, note = s => { const n = $("#nt"); if (n) n.textContent = s; };
    function quit() { const w = ws; ws = null; room = ""; view = ""; hostS = -1; quick = false; if (w) try { w.close(); } catch { } }
    async function lobby() {
      quit(); G = null; engine(null); paused(); nm = (window.MX_NAME ? window.MX_NAME() : ls.get(NK())) || ""; const tk = await tok(); if (!nm && !tk) return askName(); view = "list";
      foglio({ t: "Online", dietro: home, html: `<p>Fino a 10 persone nella stessa gara. Si parte da 2 in su: i posti vuoti li prendono i bot.</p><ul class="lob" id="lb"><li class="e">mi collego…</li></ul><p id="nt" aria-live="polite" style="min-height:24px"></p>`, tasti: [{ n: "Prima stanza libera", pri: 1, k: "qk", go: () => { quick = true; tryQuick(true); } }, { n: "Crea una stanza", k: "nw", go: () => out({ t: "rnew", tr: st.tr + V3, cl: st.cl }) }] });
      let w; try { w = new WebSocket(URLW()); } catch { return note("La sala non è raggiungibile."); } ws = w; w.onopen = () => out({ t: "find", game: "kart", name: nm, ch: look(), pid: window.MX_PID ? window.MX_PID() : "", tok: tk, lobby: 1 }); w.onmessage = e => { if (ws === w) msg(e.data); }; w.onclose = w.onerror = () => { if (ws !== w) return; ws = null; const v = view; view = ""; if (v === "race") alone(); else { room = ""; if (v !== "list") lobbyDown(); else note("Collegamento caduto: torna indietro e riprova."); } };
    }
    function lobbyDown() { foglio({ t: "Linea caduta", dietro: home, html: "<p>Il collegamento con la sala è caduto.</p>", tasti: [{ n: "Riprova", pri: 1, k: "ok", go: lobby }] }); }
    function tryQuick(make) { if (!quick || room) return; const r = list.find(x => x.members.length < 10 && is3(x.tr)); if (r) { quick = false; out({ t: "rjoin", room: r.id }); } else if (make && myId) { quick = false; out({ t: "rnew", tr: st.tr + V3, cl: st.cl }); } }
    function askName() { const go = async () => { if (await F.salva()) lobby(); }, c = foglio({ t: "Come ti chiami?", dietro: home, html: `<p>È il nome che vede chi gioca con te. Meglio un soprannome che il tuo nome vero.</p><p><input maxlength="18" placeholder="es. Mucca di Fermi" autocomplete="nickname" aria-label="Soprannome"></p>`, tasti: [{ n: "Entra", pri: 1, k: "ok", go }] }), i = c.querySelector("input"), F = window.MX_NAME_FIELD(i); i.addEventListener("keydown", e => { if (e.key === "Enter") { e.stopPropagation(); go(); } }); i.focus(); }
    const trName = id => (TB[tid(id)] || TR[0]).n;
    function drawList() { const e = $("#lb"); if (!e || view !== "list") return; e.innerHTML = list.length ? list.map(r => `<li><span><b>${esc(r.host.name)}</b><br><small>${esc(trName(r.tr))}, ${(CLS[r.cl] || CLS[1]).id}</small></span><em>${r.members.length}/10</em><button class="lab-btn" type="button" data-r="${esc(r.id)}" ${r.members.length > 9 || !is3(r.tr) ? "disabled" : ""}>${is3(r.tr) ? "Entra" : "Versione vecchia"}</button></li>`).join("") : `<li class="e">Nessuna stanza aperta. Creane una: compare subito a chi arriva.</li>`; e.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { SFX("clic"); out({ t: "rjoin", room: b.dataset.r }); }); }
    function drawRoom() {
      const r = list.find(x => x.id === room); if (!r) return; const mineH = room === myId, n = r.members.length, y = ($(".gm .chp-b") || over).scrollTop, fresh = view !== "room"; view = "room"; const T = TB[tid(r.tr)] || TR[0], vec = r.members.filter(m => !agg(m));
      const esco = () => { out({ t: "rleave" }); room = ""; lobby(); }, cambia = () => { view = "garage"; const b = () => { out({ t: "rch", ch: look() }); view = ""; drawRoom(); }; garage("net", b, b); };
      const c = foglio({ t: "Stanza di " + r.host.name.slice(0, 18), indietro: false, dietro: esco, tasti: [...(mineH ? [{ n: "Via alla gara", pri: 1, k: "ok", no: n < 2 || vec.length > 0, go: () => { const b = $(".gm [data-k=ok]"); if (b) b.disabled = true; out({ t: "rstart" }); } }] : []), { n: "Cambia mucca", k: "kc", go: cambia }, { n: "Esci dalla stanza", k: "bk", go: esco }],
        html: `<p>${esc(T.n)}, ${(CLS[r.cl] || CLS[1]).id}. ${n < 2 ? "Serve almeno un'altra persona." : `${n} persone${n < 10 ? ` e ${10 - n} bot` : ""}.`}${mineH ? "" : " Parte chi ospita la stanza."}${vec.length ? ` Le piste sono nuove: ${vec.map(m => esc(m.name)).join(", ")} deve prima aggiornare MILKeX.` : ""}</p><ul class="lob two">${r.members.map(m => `<li class="${m.id === myId ? "me" : ""}"><span data-l="${esc(m.ch)}">${esc(m.name)}${m.id === r.id ? " · ospita" : ""}</span></li>`).join("")}</ul>${mineH ? `<h3>Pista</h3><div class="tg">${trackUI()}</div><h3>Energia</h3>${clsUI()}` : ""}` });
      $(".gm .chp-b").scrollTop = fresh ? 0 : y; c.querySelectorAll("[data-l]").forEach(e => { const L = parseLook(e.dataset.l); e.before(small(L.ch, L.liv, L.suit, 3)); });
      if (mineH) { minis(c); const V = c.querySelectorAll("[data-t]"), K = c.querySelectorAll("[data-k]"); scegli(V, [...V].find(b => b.dataset.t === T.id)); scegli(K, K[r.cl]); V.forEach(b => { b.onclick = () => { SFX("clic", .4); st.tr = b.dataset.t; keep(); out({ t: "rset", tr: st.tr + V3, cl: st.cl }); }; }); K.forEach(b => { b.onclick = () => { SFX("clic", .4); st.cl = +b.dataset.k; keep(); out({ t: "rset", tr: st.tr + V3, cl: st.cl }); }; }); }
    }
    function msg(raw) {
      let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== "object") return;
      if (m.t === "rooms") { list = (Array.isArray(m.list) ? m.list : []).filter(r => r && r.host && Array.isArray(r.members)).slice(0, 20); myId = m.me; const was = room; room = m.in || ""; if (view === "race") return; if (room) { if (view !== "garage") drawRoom(); } else if (was && view !== "list") lobby(); else { drawList(); tryQuick(true); } return; }
      if (m.t === "k10") return begin(m); if (m.t === "again") { if (view === "race") { view = ""; hostS = -1; G = null; paused(); if (list.length) drawRoom(); } return; }
      if (!G || !G.net) return; G.got = performance.now();
      if (m.t === "host") { hostS = m.slot | 0; if (!host()) { for (const P of G.R) if (!P.human) P.own = false; } dropped(m.left == null ? -1 : m.left | 0); if (host()) take2(); return; } if (m.t === "rleft") return dropped(m.slot | 0);
      if (m.t === "in" && host()) { const s = m.s | 0, R = G.R[s]; if (!R || !R.human || R.own) return; take(R, m.p); if (Array.isArray(m.e)) for (const e of m.e.slice(0, 20)) if (okEv(e, s)) { box2.push([s, e]); safe(e); } return; }
      if (m.t === "st" && !host()) { if (Array.isArray(m.P)) for (const p of m.P.slice(0, 10)) { const R = Array.isArray(p) && G.R[p[0] | 0]; if (R && !R.own) take(R, p[1]); } if (Array.isArray(m.e)) for (const q of m.e.slice(0, 60)) if (Array.isArray(q) && q[0] !== me && okEv(q[1])) safe(q[1]); const d = (+m.r || 0) - G.t; if (abs(d) > .4) G.t += d; else G.t += d * .1; }
    }
    // un evento ricevuto deve avere la forma giusta; chi non ospita può parlare solo di sé, delle scatole e di quello che l'ha colpita
    const num2 = v => typeof v === "number" && isFinite(v);
    function okEv(e, s) { if (!Array.isArray(e) || e.length > 14 || !["b", "q", "o", "x", "h", "sw", "inc", "ab"].includes(e[0]) || !num2(e[1])) return false; if (s != null && !["b", "q"].includes(e[0]) && e[1] !== s) return false; if (e[0] === "h") { e[2] = String(e[2] || "").slice(0, 24); if (!/^[\p{L} ]*$/u.test(e[2])) e[2] = ""; } if (e[0] === "o" && !(["ele", "pos", "buca", "nova", "neu", "mela"].includes(e[2]) && [4, 5, 6, 7].every(i => num2(e[i])))) return false; if (e[0] === "sw" && !e.slice(2).every(num2)) return false; if (e[0] === "ab" && G.R[e[1]] && e[2] !== G.R[e[1]].ch) return false; if ((e[0] === "inc" && !Array.isArray(e[2]))) return false; return true; }
    const safe = e => { try { onEv(e); } catch { } };
    function begin(m) {
      const ro = Array.isArray(m.roster) ? m.roster.slice(0, 10) : []; if (ro.length < 2 || !ro[m.slot]) return; me = m.slot | 0; hostS = m.host | 0; view = "race"; box2 = []; CUP = null; const used = new Set(ro.map(r => parseLook(r.ch).ch)), free = CH.map(c => c.id).filter(c => !used.has(c)); while (free.length < 10) free.push(CH[free.length % 10].id);
      const L = ro.map((r, i) => racer(i, Object.assign(parseLook(r.ch), { human: true, own: i === me, name: String(r.name || "Mucca").slice(0, 18), ab: i === me ? eqId("abil") : "" }))); for (let i = L.length; i < 10; i++) L.push(racer(i, { ch: free[i - ro.length], own: hostS === me }));
      viaMenu(); over.innerHTML = `<div class="pan s"><i id="t1"></i><p id="ld">preparo la pista…</p></div>`; slot("#t1", title("PRONTI", 3)); const T = TB[tid(m.tr)] || TR[0]; setTimeout(() => { if (view !== "race" || !ws) return; setup({ mode: "net", net: 1, tr: T.id, cls: cl(m.cl | 0, 0, 2), list: L }); preload(go); }, 30);
    }
    const r1 = v => round(v * 10) / 10, bits = R => (R.sp > 0 ? 1 : 0) | (R.sh > 0 ? 2 : 0) | (R.aur > 0 ? 4 : 0) | (R.tun > 0 ? 8 : 0) | (R.sup > 0 ? 16 : 0) | (R.bo > 0 ? 32 : 0) | (R.dr < 0 ? 64 : 0) | (R.dr > 0 ? 128 : 0) | (R.fall > 0 ? 256 : 0) | (R.hi > 0 ? 512 : 0) | (R.mir > 0 ? 1024 : 0);
    const pack = R => [r1(R.x), r1(R.y), r1(max(-200, R.z)), +R.a.toFixed(2), +R.va.toFixed(2), round(R.v), R.ix, R.lap, bits(R), R.fin ? +R.fin.toFixed(2) : 0, R.coins];
    function take(R, p) {
      if (!Array.isArray(p) || p.length < 10 || !p.slice(0, 10).every(num2)) return; R.net = { x: cl(p[0], -200, 2248), y: cl(p[1], -200, 2248), z: cl(p[2], -300, 300), a: p[3], va: p[4], v: cl(p[5], -80, 500), at: performance.now() }; R.ix = cl(p[6] | 0, 0, G.N - 1); R.lap = cl(p[7] | 0, -2, 5); const b = p[8] | 0, on = (k, q, t = .3) => { R[k] = b & q ? max(R[k], t) : min(R[k], .05); }; on("sp", 1); on("sh", 2); on("aur", 4); on("tun", 8); on("sup", 16); on("bo", 32); on("fall", 256); on("hi", 512); on("mir", 1024); R.dr = b & 64 ? -1 : b & 128 ? 1 : 0; if (p[9] > 0 && !R.fin) { R.fin = p[9]; if (R.human && !G.first) G.first = G.t; } R.coins = p[10] | 0;
    }
    function pump(t) { if (t - sT < 75 || view !== "race" || !ws) return; sT = t; const ev = G.ev; G.ev = []; if (host()) { out({ t: "st", r: +G.t.toFixed(2), P: G.R.filter(R => R.own || R.net).map(R => [R.i, R.own ? pack(R) : relay(R)]), e: [...ev.map(e => [me, e]), ...box2].slice(0, 60) }); box2 = []; } else out({ t: "in", s: me, p: pack(mine()), e: ev.slice(0, 20) }); }
    const relay = R => { const n = R.net; return [r1(n.x), r1(n.y), r1(n.z), +n.a.toFixed(2), +n.va.toFixed(2), n.v, R.ix, R.lap, bits(R), R.fin, R.coins]; };
    // chi esce lascia il volante a un bot; se ero io a dover ospitare, da adesso muovo io i bot
    function dropped(s) { const R = G && G.R[s]; if (R && R.human && s !== me) { R.human = false; if (!G.over) say(R.name + " è uscita", "al volante sale un bot", 2, "#d9cdf5"); R.name = R.C.n; } if (host()) take2(); }
    function take2() { for (const P of G.R) if (!P.human && !P.own) { P.own = true; P.cpu = true; P.net = null; P.ls = max(0, P.lap); P.sk = G.C.sk; } }
    function alone() { if (!G || !G.net) return; hostS = me; for (const P of G.R) if (P.i !== me) { P.human = false; } dropped(-1); for (const P of G.R) if (!P.own) { P.own = true; P.cpu = true; P.net = null; P.ls = max(0, P.lap); } G.net = ""; if (G.over) return; say("Collegamento caduto", "la gara continua con i bot", 2.5, "#ff8d97"); }
    return { lobby, quit, pump, host, give: () => { if (view === "race" && host() && G.R.some(R => R.human && !R.own)) out({ t: "rgive" }); }, again: () => { if (ws) out({ t: "ragain" }); else lobby(); }, on: () => !!ws, get view() { return view; } };
  })();

  // ------------------------------------------------------------------ anteprime dei premi
  if (KX) { let was = eqId("pista"); KX.on("kart", () => { const p = eqId("pista"); if (p && p !== was) { st.tr = p; keep(); } was = p; }); }   // la pista scelta nella collezione è già pronta per la gara
  if (KX) KX.art.kart = (c, it, s) => {
    c.imageSmoothingEnabled = false; if (it.s === "livrea") { c.drawImage(A.kart(BY[st.ch] ? st.ch : "mumu", { id: it.id, k: it.v.k }, null, 20 / 24 * TAU), -10, -22, 110, 110); return true; }
    if (it.s === "mucca") { c.drawImage(A.kart("mumu", null, Object.assign({ id: it.id }, it.v), 13 / 24 * TAU), 14, 10, 78, 62, 0, 0, s, s * .8); return true; } if (it.s === "pista") { c.drawImage(A.mini(TB[it.id], s), 0, 0, s, s); return true; }
  };

  // ------------------------------------------------------------------ apertura e chiusura
  const RC = document.documentElement.classList, sndB = $("#ktS"), sndOn = () => ls.get("milkex.sound") !== "0";
  function close() { if (box.hidden) return; viaMenu(); sense(false); NET.quit(); clearInterval(spinT); G = null; CUP = null; MAP = null; SK = null; calm(); FRA.via(raf); raf = 0; if (AC) { try { AC.close(); } catch { } AC = null; } over.replaceChildren(); box.hidden = true; RC.remove("mxplaying", "mxkart"); }
  window.MX_KART_BACK = () => { if (box.hidden) return; if (M0) return false; if (live()) pause(); else if (G && !G.over && G.net) resume(); else if (G || NET.view) { CUP = null; if (G) G.over = true; home(); } else return false; return true; };   // online la freccia non fa mai lasciare la gara: c'è il tasto
  $("#ktH").onclick = () => { SFX("clic"); if (live()) return pause(); if (G || NET.view) { CUP = null; if (G) G.over = true; return home(); } close(); };
  $("#ktP").onclick = () => { SFX("clic"); pause(); };
  const sndPaint = () => { sndB.innerHTML = svg(sndOn() ? "snd" : "mute"); sndB.setAttribute("aria-pressed", String(sndOn())); }; sndB.onclick = () => { ls.set("milkex.sound", sndOn() ? "0" : "1"); sndPaint(); SFX("clic"); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden || box.hidden) return; engine(null); if (G && G.net) return NET.give(); if (live() && !mine().fin) pause(); });
  window.MX_KART_OPEN = () => { RC.add("mxplaying", "mxkart"); box.hidden = false; sndPaint(); size(); if (window.MX_SFX_PRELOAD) window.MX_SFX_PRELOAD("lab-lancio", "lab-rimbalzo", "lab-scatola", "lab-cannone", "nightmare-danno", "nightmare-colpito", "nightmare-raccolto", "mimi-salto", "mimi-tunnel", "record", "giusto"); home(); if (!raf) raf = FRA(frame); };
  window.MX_KART_CLOSE = close; window.MX_KART_TEST = { get G() { return G; }, get me() { return me; }, auto: v => { AUTO = v; }, AV, STM, special, hurt, total, via: (tr, mode, c) => { CUP = null; st.tr = tr; st.cl = c; start(mode); }, corri: s => { for (; s > 0 && G; s -= .02) { input(); tick(.02); camera(.14); } }, disegna: () => { const t = performance.now(); draw(); return performance.now() - t; } };
})();
