/* MILKeX — Muurtal Kombat: picchiaduro 2D con mucche scienziate in piedi.
   Si sceglie una mucca (Muinstein, Murie, Muuton, Muppenheimer, Mesla, Muether, Schrödimuu, Muitner) e si affrontano
   tutte le altre una dopo l'altra, al meglio di tre round. Pugni, calci, salto, schivata e parata; combo di tasti e
   tre mosse speciali per ogni personaggio (l'ultima, la Super, quando la barra dell'energia è piena).
   Sul telefono i tasti sono sullo schermo (croce a sinistra, attacchi a destra); sul computer la tastiera.
   La prima sconfitta di una scalata si può recuperare con una domanda (MX_QUIZ di milk-game.js). */
(() => {
  if (window.MX_FIGHT_OPEN) return;
  // ------------------------------------------------------------------ stile
  const css = document.createElement("style");
  css.textContent = `
.mxft{--f-ink:#efeaf8;--f-mut:#b9addb;--f-acc:#ff9a5c;--f-vio:#b18cff;--f-glass:rgba(22,15,40,.66);--f-line:rgba(196,168,255,.28);background:#0b0716!important;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
html.mxfight .gamebtn{display:none!important}
.mxft canvas.wld{image-rendering:pixelated}.mxft canvas.hudc{pointer-events:none}
.mxft .ch canvas{image-rendering:pixelated}
.mxft .fthud{position:absolute;left:0;top:0;right:0;display:flex;align-items:center;gap:8px;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top));padding-left:calc(12px + env(safe-area-inset-left));padding-right:calc(12px + env(safe-area-inset-right));pointer-events:none;z-index:4}
.mxft .fthud .mxleft{pointer-events:auto}
.mxft .fthud .sp{flex:1}
.mxft .tb{pointer-events:auto;border:1px solid var(--f-line);background:var(--f-glass);color:var(--f-ink);border-radius:999px;padding:7px 13px;font:500 11px "Geist Mono",ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;}
.mxft .ftpad{position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));z-index:3;display:none}
.mxft.touch .ftpad{display:block}.mxft.ftmenu .ftpad{display:none!important}
.mxft .ftpad.l{left:calc(12px + env(safe-area-inset-left));width:176px;height:96px}
.mxft .ftpad.r{right:calc(10px + env(safe-area-inset-right));width:222px;height:222px;touch-action:none}
.mxft .kb{position:absolute;display:grid;place-items:center;border-radius:50%;border:1.5px solid var(--f-line);background:var(--f-glass);color:var(--f-ink);
  font:500 13px "Geist",system-ui,sans-serif;background:rgba(22,15,40,.72);touch-action:none;transition:transform .05s,background .05s;box-sizing:border-box}
.mxft .kb.on{transform:scale(.92);background:rgba(177,140,255,.42)}
.mxft .kb svg{width:28px;height:28px;pointer-events:none}.mxft .kb.big svg{width:32px;height:32px}
.mxft .kb small{display:block;font:500 9px "Geist Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--f-mut);margin-top:-2px}
.mxft .kb.big{width:74px;height:74px}.mxft .kb.med{width:56px;height:56px}.mxft .kb.dir{width:84px;height:84px;border-radius:24px}.mxft .kb.sh{width:56px;height:56px}
.mxft .kb.u{border-color:rgba(125,255,176,.7)}.mxft .kb.d,.mxft .kb.x{border-color:rgba(159,208,255,.75)}.mxft .ftpad.r .kb{pointer-events:none}
.mxft .kb.p{border-color:rgba(255,154,92,.7)}.mxft .kb.k{border-color:rgba(177,140,255,.8)}
.mxft .kb.hint{border-color:#ffd36b;box-shadow:0 0 0 2px #ffd36b,0 0 18px rgba(255,211,107,.75);color:#ffd36b}
.mxft .kb.sup{opacity:.45}.mxft .kb.sup.ready{opacity:1;border-color:#ffd36b;box-shadow:0 0 18px rgba(255,211,107,.6);animation:ftSup 1s ease-in-out infinite}
@keyframes ftSup{50%{box-shadow:0 0 30px rgba(255,211,107,.9)}}
.mxft .ftover{position:absolute;inset:0;display:grid;place-items:center;padding:14px;padding-top:calc(56px + env(safe-area-inset-top));padding-bottom:calc(14px + env(safe-area-inset-bottom));box-sizing:border-box;z-index:5;pointer-events:none}
.mxft .ftover:empty{display:none}
.mxft .ftover>div{pointer-events:auto;width:min(760px,100%);max-height:100%;overflow:auto;box-sizing:border-box;text-align:center;padding:24px 24px 22px;border-radius:26px;background:var(--f-glass);border:1px solid var(--f-line);
  backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);color:var(--f-ink);font-family:"Latin Modern","CMU Serif",Georgia,serif;animation:ftIn .3s cubic-bezier(.2,.8,.2,1)}
@keyframes ftIn{from{opacity:0;transform:translateY(10px) scale(.98)}}
.mxft .ftover .kick{font:500 11px "Geist Mono",ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--f-vio)}
.mxft .ftover h2{font-weight:400;font-size:44px;margin:6px 0 2px;line-height:1.02}
.mxft .ftover h2 em{font-style:italic;background:linear-gradient(90deg,var(--f-vio),var(--f-acc));-webkit-background-clip:text;background-clip:text;color:transparent}
.mxft .ftover .sub{font-style:italic;font-size:17px;color:var(--f-mut);margin:2px 0 12px}
.mxft .ftover p{font-size:15px;line-height:1.5;color:var(--f-mut);margin:6px auto 12px;max-width:520px}
.mxft .ftover .big{font-size:54px;line-height:1;margin:6px 0;color:var(--f-acc);font-variant-numeric:tabular-nums}
.mxft .ftover button.go{margin-top:6px;border:0;border-radius:999px;padding:12px 30px;color:#fff;font:inherit;font-size:18px;cursor:pointer;background:linear-gradient(135deg,#7a4fd0,#e0703a);box-shadow:0 10px 26px -10px rgba(224,112,58,.75)}
.mxft .ftover button.ghost{margin:6px 4px 0;border:1px solid var(--f-line);border-radius:999px;padding:10px 20px;background:none;color:var(--f-ink);font:inherit;font-size:15px;cursor:pointer}
.mxft .chs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0 12px}
.mxft .ch{position:relative;border:1px solid var(--f-line);border-radius:18px;background:rgba(255,255,255,.03);padding:8px 6px 9px;cursor:pointer;color:inherit;font:inherit;text-align:center}
.mxft .ch:hover,.mxft .ch.sel{border-color:var(--f-acc);background:rgba(255,154,92,.1)}
.mxft .ch canvas{position:static!important;inset:auto!important;width:100%!important;height:auto!important;aspect-ratio:1;display:block}
.mxft .ch b{display:block;font-weight:400;font-size:15px;line-height:1.1;margin-top:2px}
.mxft .ch small{display:block;font:500 9.5px "Geist Mono",ui-monospace,monospace;letter-spacing:.06em;color:var(--f-mut);margin-top:3px}
.mxft .ftcb{display:none!important}.mxft:has(.ftsel) .ftcb{display:inline-flex!important;padding:6px 12px!important}.mxft:has(.ftsel) #ftPause{display:none}
.mxft.ftnet #ftPause,.mxft.ftnet #ftMoves{display:none}
.mxft .ftover>div.ftsel{display:flex;flex-direction:column;align-items:center;overflow:hidden}
.mxft .ftsel>*{flex:none}.mxft .ftsel .chs{justify-content:center;margin:8px 0 6px}.mxft .ftsel #ftDesc{margin:2px auto 8px;min-height:2.9em}
.mxft .ftover>div.ftsel.scroll{overflow-y:auto;display:block;-webkit-overflow-scrolling:touch;touch-action:pan-y}.mxft .ftsel.scroll .ftact{position:sticky;bottom:-22px;z-index:2;margin:0 -24px -22px;padding:10px 12px 14px;background:#170f2b;border-top:1px solid var(--f-line)}
.mxft .ftside{width:100%}
.mxft .ftover>div.ftsel.wide{display:grid;grid-template-columns:auto minmax(220px,300px);column-gap:18px;align-items:center;width:min(980px,100%);padding:14px 18px}
.mxft .ftsel.wide>.kick,.mxft .ftsel.wide>h2,.mxft .ftsel.wide>.sub,.mxft .ftsel.wide>.ftside{grid-column:2}.mxft .ftsel.wide>h2{font-size:30px;margin:2px 0}.mxft .ftsel.wide>.sub{margin:0 0 6px;font-size:14px}
.mxft .ftsel.wide .chs{margin:0;grid-column:1;grid-row:1/-1;align-self:center}.mxft .ftover>div.ftsel.wide{grid-template-rows:1fr auto auto auto auto 1fr}
.mxft .ftsel.wide>.kick{grid-row:2}.mxft .ftsel.wide>h2{grid-row:3}.mxft .ftsel.wide>.sub{grid-row:4}.mxft .ftsel.wide>.ftside{grid-row:5}.mxft .ftsel.wide.lean>.kick{display:none}.mxft .ftsel.wide.lean>h2{font-size:24px;margin:0 0 4px}
.mxft .ftsel.wide.lean #ftDesc{font-size:12.5px;line-height:1.35;min-height:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:6px}
.mxft .ftsel.wide.lean .ftact button.go{padding:7px 14px;font-size:15px;margin:2px 0}.mxft .ftsel.wide.lean .ftact button.ghost{padding:5px 12px;font-size:13px;margin-top:3px}.mxft .ftsel.wide.lean .ftact .rec{margin-top:4px;font-size:11.5px}
.mxft .ftsel.lean .ch small{display:none}.mxft .ftsel.lean .ch b{font-size:12.5px;line-height:1.15}.mxft .ftsel.lean .ch{padding:4px 4px 6px}.mxft .ftsel.wide #ftDesc{font-size:13.5px;margin:0 0 8px;text-align:left}
.mxft .ftsel.wide .ftact button.go{padding:10px 18px;font-size:16px;margin:3px 0;width:100%}.mxft .ftsel.wide .ftact button.ghost{padding:8px 14px;font-size:14px}
.mxft .ftover>div.ftsel.wide.scroll{display:grid}.mxft .ftsel.wide.scroll .ftside{position:sticky;top:0;align-self:start}.mxft .ftsel.wide.scroll .ftact{position:static;margin:0;padding:0;background:none;border:0}
.mxft .ftact #ftEco.on{border-color:#7dffb0;color:#7dffb0}.mxft .ftact #ftEco.on::before{content:"● "}
.mxft .ftll{list-style:none;margin:8px auto 10px;padding:0;max-width:460px;display:grid;gap:6px;text-align:left}
.mxft .ftll li{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:10px;padding:6px 8px;border-radius:14px;border:1px solid var(--f-line,rgba(255,255,255,.12));background:rgba(255,255,255,.04)}
.mxft .ftll li.empty{display:block;text-align:center;color:var(--f-mut);font-size:13.5px;padding:12px}
.mxft .ftll canvas{position:static;width:44px;height:44px;display:block}.mxft .ftll b{display:block;font-weight:500}.mxft .ftll small{display:block;color:var(--f-mut);font-size:12px}
.mxft .ftover .ftll button.go,.mxft .ftover .ftask button.go,.mxft .ftover .ftask button.ghost{margin:0;padding:8px 14px;font-size:14px;white-space:nowrap;box-shadow:none}.mxft .mxu{color:#ffd36b;font-style:normal}
.mxft .ftask{display:grid;grid-template-columns:44px 1fr auto auto;min-width:0;align-items:center;gap:8px;max-width:460px;margin:6px auto;padding:8px 10px;border-radius:14px;border:1px solid #ffd36b;background:rgba(255,211,107,.1);text-align:left}
.mxft .ftask canvas{position:static;width:44px;height:44px;display:block}.mxft .ftask small{display:block;color:var(--f-mut);font-size:12px}
.mxft .ftlnote{font-size:13.5px;color:var(--f-mut);margin:2px auto 6px;max-width:460px}
.mxft .ftact .rec{display:block;margin-top:8px;font-size:12.5px;color:var(--f-mut)}
.mxft .ftover button.go.alt{background:none;border:1.5px solid var(--f-acc);box-shadow:none;color:var(--f-ink)}
.mxft .ftnote{font-size:13px!important}.mxft .ftsend ol{display:none}.mxft .ftsend .mxname{margin:6px auto 4px}
.mxft .ftname input{font:inherit;font-size:16px;padding:9px 14px;border-radius:999px;border:1px solid var(--f-line);background:rgba(255,255,255,.06);color:var(--f-ink);width:200px}
.mxft .ftname button{margin-left:6px;border:0;border-radius:999px;padding:10px 18px;font:inherit;background:var(--f-acc);color:#1a0f08;cursor:pointer}
.mxft .mv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;text-align:left;margin:8px auto 12px;max-width:520px;font-size:14.5px;color:var(--f-mut);align-items:baseline}
.mxft .mv .kk{display:flex;gap:4px;justify-content:flex-end;align-items:center;flex-wrap:wrap}
.mxft .mv .kk i{font:500 11.5px "Geist",system-ui,sans-serif;font-style:normal;color:var(--f-ink);background:rgba(177,140,255,.14);border:1px solid var(--f-line);border-radius:7px;padding:2px 7px;white-space:nowrap}
.mxft .mv .kk i.bp{border-color:rgba(255,154,92,.8);color:#ffb98a}.mxft .mv .kk i.bk{border-color:rgba(177,140,255,.9);color:#cdb6ff}.mxft .mv .kk i.bs{border-color:#ffd36b;color:#ffd36b}
.mxft .mv .kk i.ic{display:inline-grid!important;place-items:center;padding:3px 6px!important;width:auto!important;height:auto!important;border-radius:7px!important;box-sizing:content-box}.mxft .mv .kk i.ic svg{width:17px;height:17px;display:block}
.mxft .mv .kk .or{font-size:12px;color:var(--f-mut);margin:0 2px}
.mxft .mv kbd{font:500 12px "Geist Mono",ui-monospace,monospace;color:var(--f-ink);background:rgba(177,140,255,.14);border:1px solid var(--f-line);border-radius:7px;padding:2px 7px;white-space:nowrap;justify-self:end}
.mxft .mv b{font-weight:400;color:var(--f-ink)}.mxft .mv .sx{color:#ffd36b}
.mxft .mv h4{grid-column:1/-1;margin:8px 0 0;font:500 10.5px "Geist Mono",ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--f-vio)}
@media (max-width:620px){.mxft .chs{grid-template-columns:repeat(4,1fr);gap:6px}.mxft .ch{padding:5px 3px 6px;border-radius:14px}.mxft .ch b{font-size:12.5px}.mxft .ch small{display:none}
  .mxft .ftover>div{padding:18px 14px}.mxft .ftover h2{font-size:34px}.mxft .ftover p{font-size:14px}}
@media (max-width:460px){.mxft .ftpad.r{transform:scale(.8);transform-origin:right bottom}.mxft .ftpad.l{transform:scale(.8);transform-origin:left bottom}}
@media (max-height:500px){.mxft .ftpad.r{transform:scale(.84);transform-origin:right bottom}.mxft .ftpad.l{transform:scale(.88);transform-origin:left bottom}
  .mxft .ftover h2{font-size:30px}}`;
  document.head.append(css);

  // ------------------------------------------------------------------ personaggi
  // spots: le due macchie (viola e arancio come Mimì e Mumù, con qualche variante); acc: accessorio disegnato sulla mucca
  const CH = [
    { id: "einstein", name: "Albert Muinstein", who: "Albert Einstein", tag: "relatività", acc: "einstein", aura: "#ffd36b", spots: ["#7a4fd0", "#db6a2c"], spd: 1, pow: 1,
      s1: { name: "E = mc²", k: "proj", glyph: "E=mc²", dmg: 75, spd: 640, col: "#ffd36b" },
      s2: { name: "Dilatazione temporale", k: "slow", dur: 2800, col: "#b18cff" },
      sup: { name: "Onda gravitazionale", k: "wave", dmg: 290, col: "#b18cff" } },
    { id: "curie", name: "Marie Murie", who: "Marie Curie", tag: "radioattività", acc: "curie", aura: "#7dffb0", spots: ["#4a8f6a", "#db6a2c"], spd: 1.05, pow: .95,
      s1: { name: "Fiala di radio", k: "proj", arc: true, glyph: "Ra", dmg: 80, spd: 560, col: "#7dffb0" },
      s2: { name: "Nube di decadimento", k: "cloud", dmg: 22, dur: 3000, col: "#7dffb0" },
      sup: { name: "Radioattività", k: "aura", dur: 5000, mul: 1.8, col: "#7dffb0" } },
    { id: "newton", name: "Isaac Muuton", who: "Isaac Newton", tag: "gravitazione", acc: "newton", aura: "#ff6b6b", spots: ["#7a4fd0", "#b8862f"], spd: .95, pow: 1.05,
      s1: { name: "Mela", k: "proj", arc: true, glyph: "apple", dmg: 85, spd: 520, col: "#ff5a5a" },
      s2: { name: "Terzo principio", k: "counter", dur: 900, col: "#ffd36b" },
      sup: { name: "Gravitazione universale", k: "rain", n: 9, dmg: 42, glyph: "apple", col: "#ff5a5a" } },
    { id: "oppenheimer", name: "Robert Muppenheimer", who: "J. Robert Oppenheimer", tag: "fisica nucleare", acc: "oppenheimer", aura: "#ff9a5c", spots: ["#5b4a3a", "#db6a2c"], spd: 1, pow: 1.05,
      s1: { name: "Neutrone veloce", k: "proj", glyph: "n", dmg: 60, spd: 900, col: "#9fd0ff" },
      s2: { name: "Reazione a catena", k: "chain", n: 4, dmg: 45, col: "#ff9a5c" },
      sup: { name: "Bomba atomica", k: "nuke", dmg: 340, col: "#fff0be" } },
    { id: "tesla", name: "Nikola Mesla", who: "Nikola Tesla", tag: "elettromagnetismo", acc: "tesla", aura: "#9fd0ff", spots: ["#3f5fb0", "#db6a2c"], spd: 1.1, pow: .95,
      s1: { name: "Fulmine", k: "beam", dmg: 80, reach: 620, col: "#9fd0ff" },
      s2: { name: "Bobina di Tesla", k: "trap", dmg: 90, dur: 6000, col: "#9fd0ff" },
      sup: { name: "Corrente alternata", k: "storm", n: 6, dmg: 52, col: "#9fd0ff" } },
    { id: "noether", name: "Emmy Muether", who: "Emmy Noether", tag: "simmetrie", acc: "noether", aura: "#e7a6ff", spots: ["#7a4fd0", "#c0569a"], spd: 1.05, pow: 1,
      s1: { name: "Simmetria", k: "proj", glyph: "∮", dmg: 50, spd: 600, col: "#e7a6ff", twin: true },
      s2: { name: "Quantità conservata", k: "heal", amt: 130, col: "#7dffb0" },
      sup: { name: "Teorema di Noether", k: "mirror", dur: 4200, col: "#e7a6ff" } },
    { id: "schrodinger", name: "Erwin Schrödimuu", who: "Erwin Schrödinger", tag: "meccanica quantistica", acc: "schrodinger", aura: "#b18cff", spots: ["#7a4fd0", "#db6a2c"], spd: 1.05, pow: 1,
      s1: { name: "Gatto nella scatola", k: "proj", glyph: "box", dmg: 75, spd: 520, col: "#d9b27a" },
      s2: { name: "Sovrapposizione", k: "tele", dmg: 70, col: "#b18cff" },
      sup: { name: "Collasso della funzione d'onda", k: "clones", n: 3, dmg: 95, col: "#b18cff" } },
    { id: "meitner", name: "Lise Muitner", who: "Lise Meitner", tag: "fissione", acc: "meitner", aura: "#ffb36b", spots: ["#a04a3a", "#db6a2c"], spd: 1, pow: 1.05,
      s1: { name: "Fissione", k: "proj", glyph: "U", dmg: 55, spd: 560, col: "#ffb36b", split: true },
      s2: { name: "Nucleo in corsa", k: "dash", dmg: 85, col: "#ffb36b" },
      sup: { name: "Energia di legame", k: "blast", dmg: 300, col: "#ffb36b" } }];
  const DESC = {
    einstein: "Lancia E = mc², rallenta il tempo dell'avversaria e piega lo spazio-tempo con un'onda gravitazionale.",
    curie: "Fiale di radio che rimbalzano, nubi che consumano piano piano e un'aura radioattiva che rende ogni colpo più forte.",
    newton: "Mele a parabola e il terzo principio: ogni colpo ricevuto torna indietro, uguale e contrario. Poi piovono mele.",
    oppenheimer: "Neutroni velocissimi, una reazione a catena di esplosioni e, con l'energia piena, la bomba atomica.",
    tesla: "Il fulmine colpisce subito, la bobina resta a terra come una trappola, la corrente alternata è una tempesta.",
    noether: "Proiettili simmetrici in coppia, recupera energia perché si conserva, e con la Super restituisce ogni colpo.",
    schrodinger: "Lancia la scatola col gatto, compare alle spalle in sovrapposizione e con la Super si moltiplica.",
    meitner: "Il nucleo lanciato si spezza in due, scatta in avanti come un nucleo e libera l'energia di legame." };
  const byId = id => CH.find(c => c.id === id);

  // ------------------------------------------------------------------ pagina
  const box = document.createElement("div"); box.className = "mxgame mxft"; box.hidden = true;
  const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    P: ico('<path d="M6.5 9.5V8a2 2 0 0 1 4 0v1 M10.5 8.5V7a2 2 0 0 1 4 0v2 M14.5 8.5a2 2 0 0 1 4 0V13a6 6 0 0 1-6 6h-1.5A5.5 5.5 0 0 1 5 13.5V11a1.75 1.75 0 0 1 3.5 0v1.5"/><path d="M8.5 12.5c1.5-.6 3.5-.4 4.5 1"/>'),
    K: ico('<path d="M7 3h5l1 8 6.2 2.4a2 2 0 0 1 1.3 1.9V18H6.5L7 11z"/><path d="M6.5 15h14 M13 11l-1.5 2"/>'),
    U: ico('<path d="M12 15V4 M6.5 9.5 12 4l5.5 5.5"/><path d="M5 20h14" opacity=".6"/>'),
    D: ico('<path d="M6.5 6l5.5 5 5.5-5 M6.5 12l5.5 5 5.5-5"/><path d="M5 21h14" opacity=".6"/>'),
    X: ico('<path d="M4 15c3-6 9-8 16-6 M16 5l4 4-4.5 3"/><path d="M4 20h6 M4 9h3" opacity=".6"/>'),
    S: ico('<path d="M13.5 2.5 5 14h6l-1.5 7.5L19 10h-6z" fill="currentColor" fill-opacity=".25"/>'),
    F: ico('<path d="M5 12h13 M13 6l6 6-6 6"/>'), B: ico('<path d="M19 12H6 M11 6l-6 6 6 6"/>') };
  const dirSvg = r => `<svg viewBox="0 0 24 24" style="transform:rotate(${r}deg)"><path d="M8 5l8 7-8 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  box.innerHTML = '<canvas class="wld"></canvas><canvas class="hudc"></canvas><div class="fthud"><span class="mxleft"><button class="mxhome" type="button" title="Torna alla home (Esc)" aria-label="Torna alla home">' + (window.MX_HOME_ICON || "⌂") + '<span>Home</span></button></span><span class="sp"></span>' +
    '<button class="tb" id="ftMoves" type="button">Mosse</button><button class="tb" id="ftPause" type="button">Pausa</button></div>' +
    '<div class="ftpad l"><button class="kb dir" data-k="L" style="left:0;top:6px" aria-label="Indietro">' + ICON.B + '</button><button class="kb dir" data-k="R" style="left:92px;top:6px" aria-label="Avanti">' + ICON.F + '</button></div>' +
    // rombo: Salto in alto, Pugno a sinistra, Calcio a destra, Schiva in basso; nell'angolo in alto la Super
    '<div class="ftpad r"><button class="kb big u" data-k="U" style="left:74px;top:30px" aria-label="Salta">' + ICON.U + '</button>' +
    '<button class="kb big p" data-k="P" style="left:0;top:94px" aria-label="Pugno">' + ICON.P + '</button><button class="kb big k" data-k="K" style="left:148px;top:94px" aria-label="Calcio">' + ICON.K + '</button>' +
    '<button class="kb big x" data-k="X" style="left:74px;top:148px" aria-label="Schiva">' + ICON.X + '</button>' +
    '<button class="kb sh sup" data-k="S" style="left:162px;top:0" aria-label="Super">' + ICON.S + '</button></div>' +
    '<div class="ftover" id="ftO"></div>';
  document.body.append(box);
  const cv = box.querySelector("canvas.wld"), wg = cv.getContext("2d", { willReadFrequently: true }), hc = box.querySelector("canvas.hudc"), hg = hc.getContext("2d"), over = box.querySelector("#ftO"), supBtn = box.querySelector(".kb.sup");
  // il mondo si disegna su due tele piccole: lo sfondo (wg) e, sopra, ombre ed effetti (eg). g è quella su cui si disegna adesso
  const PXL = window.MX_PX, ec = PXL.mk(8, 8), eg = ec.getContext("2d", { willReadFrequently: true });
  const bc = PXL.mk(8, 8), bg = bc.getContext("2d", { willReadFrequently: true }); let bgAt = { x: 0, s: 0, t: -1e9, g: null };   // lo sfondo già pronto
  let g = wg;
  let TOUCH = false;   // si ricontrolla a ogni misura: un computer con lo schermo touch o un telefono emulato
  const RC = document.documentElement.classList;
  const SFX = (n, v) => { if (G && G.net === "host" && G.sfxq) G.sfxq.push([n, v]); return window.MX_SFX && window.MX_SFX(n, v); };   // online: chi fa girare la partita manda i suoni anche all'altra
  const MUSIC = on => window.MX_MUSIC && window.MX_MUSIC("mimi-musica", on);
  if (window.MX_SOUND_BTN) { const hb = box.querySelector(".mxhome"); hb.after(window.MX_SOUND_BTN(), window.MX_SOUND_BTN("music"), window.MX_SOUND_POP()); }
  const rec = () => { try { return +localStorage.getItem("milkex.fight") || 0; } catch { return 0; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // misure: lo schermo può ruotare, quindi si ricontrollano a ogni fotogramma
  let W = 0, H = 0, D = 1, PX = 1, S = 1, SB = 1, GY = 0, CAMX = 750, SAFE = 0;
  // risparmio energetico (lo stesso interruttore di tutti i giochi): 30 fotogrammi al secondo e meno pixel da disegnare
  let ECO = (() => { try { return localStorage.getItem("milkex.games.eco") === "1"; } catch { return false; } })();
  const safeTop = (() => { const p = document.createElement("div"); p.style.cssText = "position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden"; document.body.append(p); return () => p.offsetHeight || 0; })();
  const size = () => {
    TOUCH = matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0 && matchMedia("(max-width:1024px)").matches; box.classList.toggle("touch", TOUCH);
    D = Math.min(ECO ? 1 : TOUCH ? 1.5 : 2, devicePixelRatio || 1);   // sul telefono le scritte restano nitide anche a 1,5
    W = box.clientWidth || innerWidth; H = box.clientHeight || innerHeight;
    SAFE = safeTop();
    const portrait = H > W * 1.1;
    // terreno: in verticale sopra i tasti, in orizzontale in basso
    GY = TOUCH ? (portrait ? H - 210 : H - 34) : H - 70;
    const room = GY - SAFE - 110;   // spazio sopra il terreno per mucca e salto
    SB = S = Math.max(.45, W / 1330, Math.min(room / 330, W / (portrait ? 340 : 620), 1.35));   // mai più largo dell'anello, o si vedrebbe due volte la stessa cosa
    // pixel da sala giochi: la mucca è alta circa 100 pixel come gli sprite degli anni '90, e ogni pixel occupa un numero intero
    // di punti dello schermo, così sono tutti quadrati e uguali
    const dr = window.devicePixelRatio || 1, n = Math.max(Math.ceil(dr * 1.7), Math.round(dr * 232 * SB / (ECO ? 84 : 102))); PX = dr / n;
    cv.width = ec.width = Math.ceil(W * PX); cv.height = ec.height = Math.ceil(H * PX); hc.width = Math.round(W * D); hc.height = Math.round(H * D);
    cv.style.setProperty("width", cv.width / PX + "px", "important"); cv.style.setProperty("height", cv.height / PX + "px", "important"); cv.style.setProperty("right", "auto"); cv.style.setProperty("bottom", "auto");
  };
  addEventListener("resize", () => { if (!box.hidden) size(); });
  // l'arena è un anello lungo WORLD: chi esce da destra rientra da sinistra, quindi nessuna finisce al muro.
  // wr dà la distanza più corta sull'anello, col segno (positiva = a destra)
  const WORLD = 1500, wr = d => d - WORLD * Math.round(d / WORLD), gap = (a, b) => wr(b.x - a.x);

  // ------------------------------------------------------------------ disegno della mucca in piedi
  // coordinate locali: piedi a terra in (0,0), la mucca guarda a destra; altezza circa 230
  // ------------------------------------------------------------------ disegno delle mucche
  // stile a celle, come gli sprite delle sale giochi: colore pieno, ombra netta sul lato lontano dalla luce, contorno scuro
  const INK = "#2a2236", FUR = "#fbf7ef", FUR_S = "#cfc2d6", PINK = "#f5b9c6", PINK_S = "#d68a9e", HOOF = "#544566", HOOF_S = "#2f2640", MILK = FUR;
  const SHIRT = ["#f4f0e7", "#cdc4b8"];
  // fisico: m = lottatore (spalle larghe, braccia grosse), f = lottatrice (spalle più strette, vita sottile, fianchi e cosce forti, braccia toniche)
  // ar: raggi del braccio [spalla, bicipite, gomito, avambraccio al gomito, avambraccio, polso]; lr: raggi della gamba [anca, coscia, ginocchio, sotto il ginocchio, polpaccio, caviglia]
  const BUILD = {
    m: { f: false, sb: [-28, -84], sf: [36, -86], armL: 37, ar: [12, 13.5, 9, 10, 11.5, 7.5], fist: 11, lb: [-9, 0], lf: [11, 0], lr: [14.5, 15.5, 10, 10.5, 12, 7.5],
      neck: [13, -88, 16, -108, 12.5], head: [17, -112], hs: 1.04, nx: 18, ny: -97, hip: 22 },
    f: { f: true, sb: [-19, -82], sf: [26, -83], armL: 35, ar: [8.5, 9.6, 7, 7.6, 8.6, 6], fist: 8.8, lb: [-11, 2], lf: [11, 2], lr: [14, 13.5, 8.6, 8.8, 10, 6.2],
      neck: [8, -86, 11, -106, 8.5], head: [12, -109], hs: .97, nx: 11, ny: -94, hip: 25 } };
  // abiti: top = busto (colore, ombra); open = scollatura (v, coat, vest, round, none); inner = camicia o abito sotto; sl = maniche (0 niente, 1 corte, 2 fino al gomito, 3 lunghe)
  // thigh/shin = pantaloni o calze (null = pelo); baggy = pantaloni larghi; skirt = gonna; tails = falde dietro; front = falda davanti (camice o giacca lunga aperta)
  const LOOK = {
    einstein: { g: "m", top: ["#8f8b9e", "#625e74"], open: "v", inner: SHIRT, sl: 2, slc: ["#8f8b9e", "#625e74"], cuff: "#aaa6ba", thigh: ["#715c47", "#4b3c2e"], shin: ["#715c47", "#4b3c2e"], baggy: 3, belt: "#2e2538", knit: true },
    curie: { g: "f", top: ["#eef0f4", "#bfc5d3"], open: "coat", inner: ["#2f2a3b", "#1b1824"], sl: 3, slc: ["#eef0f4", "#bfc5d3"], cuff: "#2f2a3b", thigh: ["#2f2a3b", "#1b1824"], shin: ["#2f2a3b", "#1b1824"], tails: ["#eef0f4", "#bfc5d3"], front: true, collar: "#2f2a3b", belt: "#2f2a3b" },
    newton: { g: "m", top: ["#b03844", "#74202b"], open: "coat", inner: ["#e8d9b4", "#bda97c"], sl: 3, slc: ["#b03844", "#74202b"], cuff: "#e0b25a", trim: "#e0b25a", thigh: ["#5c4030", "#3b281c"], shin: SHIRT, tails: ["#b03844", "#74202b"], front: true, buttons: "#e0b25a" },
    oppenheimer: { g: "m", top: ["#ad9b73", "#7a6a4c"], open: "v", inner: SHIRT, sl: 3, slc: ["#ad9b73", "#7a6a4c"], cuff: SHIRT[0], thigh: ["#ad9b73", "#7a6a4c"], shin: ["#ad9b73", "#7a6a4c"], belt: "#4a3a2a" },
    tesla: { g: "m", top: ["#3d3454", "#221c31"], open: "v", inner: SHIRT, sl: 3, slc: ["#3d3454", "#221c31"], cuff: SHIRT[0], thigh: ["#3d3454", "#221c31"], shin: ["#3d3454", "#221c31"], tails: ["#3d3454", "#221c31"], stripe: "#6a5f86" },
    noether: { g: "f", top: ["#8559d8", "#5d3aa8"], open: "round", inner: null, sl: 1, slc: ["#8559d8", "#5d3aa8"], cuff: "#e7a6ff", thigh: ["#3d2d5c", "#271c3f"], shin: ["#3d2d5c", "#271c3f"], sash: "#e7a6ff" },
    schrodinger: { g: "m", top: ["#56457c", "#392c58"], open: "vest", inner: ["#cfdcf0", "#97a8c4"], sl: 2, slc: ["#cfdcf0", "#97a8c4"], cuff: "#b9c8e2", thigh: ["#615e72", "#424050"], shin: ["#615e72", "#424050"], belt: "#2e2538", buttons: "#e0b25a" },
    meitner: { g: "f", top: ["#3c4370", "#262b4c"], open: "none", inner: null, sl: 3, slc: ["#3c4370", "#262b4c"], cuff: SHIRT[0], thigh: ["#6d6680", "#4a4459"], shin: ["#6d6680", "#4a4459"], skirt: ["#3c4370", "#262b4c"], collar: "#3c4370" } };
  let TINT = null;   // se c'è, la mucca è una sagoma di un solo colore (immagini residue): niente contorni né dettagli
  // riempie una forma con l'ombra e sopra la parte illuminata spostata verso la luce (davanti e in alto)
  // quattro toni come negli sprite delle sale giochi: ombra profonda sul bordo lontano dalla luce, ombra, colore e un riflesso chiaro sul bordo illuminato
  const MIX = new Map();
  const mix = (a, b, k) => { const key = a + b + k; let v = MIX.get(key); if (v) return v;
    const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b);
    v = "#" + A.map((x, i) => Math.round(x + (B[i] - x) * k).toString(16).padStart(2, "0")).join(""); MIX.set(key, v); return v; };
  function cel(c, path, col, ox = 2.6, oy = -2.6) {
    if (TINT) { path(); c.fillStyle = TINT; c.fill(); return; }
    const rich = !ECO && Math.abs(ox) >= 2.2;   // con il risparmio energetico niente riflesso sul bordo: un terzo di lavoro in meno per le mucche
    path(); c.fillStyle = rich ? mix(col[1], "#1a1424", .38) : col[1]; c.fill();
    c.save(); path(); c.clip();
    if (!rich) { c.translate(ox, oy); path(); c.fillStyle = col[0]; c.fill(); c.restore(); return; }
    c.save(); c.translate(ox * 1.1, oy * 1.1); path(); c.fillStyle = col[1]; c.fill(); c.restore();
    c.save(); c.translate(ox * 2.3, oy * 2.3); path(); c.fillStyle = mix(col[0], "#ffffff", .45); c.fill();   // riflesso: tutta la parte illuminata...
    path(); c.clip(); c.translate(-ox * 3.3, -oy * 3.3); path(); c.fillStyle = col[0]; c.fill(); c.restore();   // ...poi il colore pieno lascia il riflesso solo sul bordo verso la luce
    c.restore();
  }
  const outline = (c, path, w = 4.5) => { if (TINT) return; path(); c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = "round"; c.stroke(); };
  // segmento di un arto da (x0,y0) a (x1,y1): raggio r0 all'inizio, rm dove c'è il muscolo (a "at" della lunghezza), r1 alla fine
  const seg = (c, x0, y0, x1, y1, r0, rm, r1, at = .5) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, a = Math.atan2(ny, nx);
    const mx = x0 + dx * at, my = y0 + dy * at, k = 2 * rm - (r0 + r1) / 2;
    c.beginPath(); c.moveTo(x0 + nx * r0, y0 + ny * r0);
    c.quadraticCurveTo(mx + nx * k, my + ny * k, x1 + nx * r1, y1 + ny * r1);
    c.arc(x1, y1, r1, a, a + Math.PI, true);
    c.quadraticCurveTo(mx - nx * k, my - ny * k, x0 - nx * r0, y0 - ny * r0);
    c.arc(x0, y0, r0, a + Math.PI, a, true); c.closePath();
  };
  const FURC = [FUR, FUR_S];   // cambia col mantello scelto nella collezione (ch.fur)
  const KX = window.MX_CHEST, kab = id => !!KX && !!G && !G.net && KX.ab("fight", id), kv = s => KX ? KX.val("fight", s) : null;   // le abilità valgono solo contro i bot
  const dress = ch => { const m = kv("manto"), a = kv("colpi"); if (!m && !a) return ch; const o = { ...ch }; if (m) { o.fur = m.fur; o.spots = m.spots; } if (a) { o.aura = a.c; o.s1 = { ...ch.s1, col: a.c }; } return o; };
  // macchia della mucca dentro una forma (solo sul pelo)
  const spot = (c, path, x, y, rx, ry, col, rot = 0) => { if (TINT) return; c.save(); path(); c.clip(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.283); c.fill(); c.fillStyle = "rgba(42,34,54,.22)"; c.beginPath(); c.ellipse(x - 2, y + 3, rx, ry, rot, 0, 6.283); c.fill(); c.restore(); };
  // zoccolo: mano (pugno) o piede
  function fist(c, x, y, r, ang) {
    const p = () => { c.beginPath(); c.ellipse(x, y, r * 1.05, r, ang, 0, 6.283); };
    outline(c, p, 4.5); cel(c, p, [HOOF, HOOF_S], r * .3, -r * .3);
    if (TINT) return;
    c.strokeStyle = HOOF_S; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(ang) * r * .2, y + Math.sin(ang) * r * .2); c.lineTo(x + Math.cos(ang) * r * 1.02, y + Math.sin(ang) * r * 1.02); c.stroke();
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(x - r * .15, y - r * .45, r * .38, r * .2, -.4, 0, 6.283); c.fill();
  }
  function hoof(c, x, y, s, B) {   // s = angolo dello stinco: il piede resta perpendicolare
    c.save(); c.translate(x, y); c.rotate(-s);
    const w = B.f ? 19 : 22, p = () => { c.beginPath(); c.moveTo(-8, -6); c.lineTo(w - 6, -5); c.quadraticCurveTo(w + 2, -3, w, 6); c.lineTo(-8, 7); c.quadraticCurveTo(-12, 0, -8, -6); c.closePath(); };
    outline(c, p, 4.5); cel(c, p, [HOOF, HOOF_S], 2, -2);
    if (!TINT) { c.strokeStyle = HOOF_S; c.lineWidth = 2; c.beginPath(); c.moveTo(w * .45, -5); c.lineTo(w * .5, 6); c.stroke(); c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(-9, 4, w + 9, 3); }
    c.restore();
  }
  // braccio: a = angolo dalla verticale verso avanti, bend = piega del gomito (positivo: avambraccio verso l'alto)
  function arm(c, sx, sy, a, bend, B, L, ch) {
    const len = B.armL, r = B.ar, ex = sx + Math.sin(a) * len, ey = sy + Math.cos(a) * len;
    const hx = ex + Math.sin(a + bend) * len * .92, hy = ey + Math.cos(a + bend) * len * .92;
    const up = () => seg(c, sx, sy, ex, ey, r[0], r[1], r[2], .38), lo = () => seg(c, ex, ey, hx, hy, r[3], r[4], r[5], .3);
    outline(c, up, 5); outline(c, lo, 5);
    const sl = L.sl, slc = L.slc;
    // avambraccio
    cel(c, lo, sl >= 3 ? slc : FURC, 2.2, -2.2);
    if (sl < 3) spot(c, lo, ex + (hx - ex) * .45, ey + (hy - ey) * .45, r[4] * .9, r[4] * .55, ch.spots[1], a + bend);
    if (sl >= 3 && !TINT) { const cx = ex + (hx - ex) * .8, cy = ey + (hy - ey) * .8; seg(c, cx, cy, hx, hy, r[5] + 2, r[5] + 2.4, r[5] + 1.6); c.fillStyle = L.cuff; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    // braccio
    cel(c, up, sl >= 2 ? slc : FURC, 2.4, -2.4);
    if (!TINT && sl !== 2) { c.fillStyle = (sl >= 3 ? slc : FURC)[0]; c.beginPath(); c.arc(ex, ey, r[2] - .6, 0, 6.283); c.fill(); }
    if (sl === 0) spot(c, up, sx + (ex - sx) * .5, sy + (ey - sy) * .5, r[1], r[1] * .6, ch.spots[0], a);
    if (sl === 1 && !TINT) { const mx = sx + (ex - sx) * .55, my = sy + (ey - sy) * .55; const sp = () => seg(c, sx, sy, mx, my, r[0] + 1.5, r[1] + 1.8, r[1] + 1.2, .5); cel(c, sp, slc, 2, -2); outline(c, sp, 2.5); c.strokeStyle = L.cuff; c.lineWidth = 2.5; c.beginPath(); c.arc(mx, my, r[1] + .2, a + 1.9, a + 4.4); c.stroke(); }
    if (sl === 2 && !TINT) { seg(c, sx + (ex - sx) * .78, sy + (ey - sy) * .78, ex, ey, r[2] + 3, r[2] + 3.6, r[2] + 3); c.fillStyle = L.cuff; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    // muscolo: linea del bicipite sul pelo o piega della stoffa
    if (!TINT && !B.f) { c.strokeStyle = sl >= 2 ? "rgba(0,0,0,.22)" : "rgba(42,34,54,.3)"; c.lineWidth = 2; c.beginPath(); const mx = sx + (ex - sx) * .5, my = sy + (ey - sy) * .5; c.arc(mx, my, r[1] * .7, a + 3.6, a + 4.6); c.stroke(); }
    fist(c, hx, hy, B.fist, Math.atan2(hy - ey, hx - ex));
    return [hx, hy];
  }
  function leg(c, hx, hy, a, bend, B, L, ch, len) {
    const r = B.lr, bg = L.baggy || 0, kx = hx + Math.sin(a) * len, ky = hy + Math.cos(a) * len, s = a - bend, fx = kx + Math.sin(s) * len, fy = ky + Math.cos(s) * len;
    const th = () => seg(c, hx, hy, kx, ky, r[0] + bg, r[1] + bg, r[2] + bg * .6, .35), sh = () => seg(c, kx, ky, fx, fy, r[3] + bg * .6, r[4] + bg, r[5] + bg * .8, .3);
    outline(c, th, 5); outline(c, sh, 5);
    cel(c, sh, L.shin || FURC, 2.2, -2.2);
    cel(c, th, L.thigh || FURC, 2.6, -2.6);
    if (!TINT) { c.fillStyle = (L.thigh || FURC)[0]; c.beginPath(); c.arc(kx, ky, r[2] + bg * .6 - .6, 0, 6.283); c.fill(); }
    if (!L.thigh) spot(c, th, hx + (kx - hx) * .5, hy + (ky - hy) * .5, r[1] * .8, r[1] * .55, ch.spots[0], a);
    if (!TINT) {   // ginocchio e piega dei pantaloni, riga laterale per Mesla
      if (L.stripe) { c.strokeStyle = L.stripe; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke(); }
      if (L.shin && L.thigh && L.shin[0] !== L.thigh[0]) { if (L.buttons) { c.fillStyle = L.buttons; c.beginPath(); c.arc(kx + (fx - kx) * .12 + 6, ky + (fy - ky) * .12, 2.2, 0, 6.283); c.fill(); } }
    }
    hoof(c, fx, fy, s, B);
  }
  // busto in tre quarti, rivolto a destra; l'origine è l'anca
  function torsoPath(c, B) {
    c.beginPath();
    if (!B.f) {
      c.moveTo(-17, 6); c.quadraticCurveTo(-22, -26, -30, -54); c.quadraticCurveTo(-40, -76, -31, -89); c.quadraticCurveTo(-20, -99, 0, -98); c.lineTo(24, -99);
      c.quadraticCurveTo(46, -97, 45, -80); c.quadraticCurveTo(47, -57, 31, -47); c.quadraticCurveTo(25, -24, 21, 6);
    } else {
      c.moveTo(-23, 8); c.quadraticCurveTo(-25, -14, -16, -36); c.quadraticCurveTo(-23, -60, -24, -80); c.quadraticCurveTo(-19, -95, -2, -95); c.lineTo(16, -95);
      c.quadraticCurveTo(33, -93, 32, -79); c.quadraticCurveTo(39, -63, 31, -53); c.quadraticCurveTo(24, -44, 15, -37); c.quadraticCurveTo(27, -15, 23, 8);
    }
    c.closePath();
  }
  function torso(c, B, L, ch, t) {
    const tp = () => torsoPath(c, B);
    outline(c, tp, 5);
    cel(c, tp, L.open === "vest" ? L.inner : L.top, 6, -5);
    if (TINT) return;
    c.save(); tp(); c.clip();
    const f = B.f, nx = B.nx, ny = B.ny;
    if (L.open === "v" || L.open === "coat") {   // scollatura aperta: camicia o abito sotto, con i risvolti
      const coat = L.open === "coat", x0 = nx - 8, x1 = nx + 10, bl = coat ? [nx - 1, 12] : [nx + 2, -50], br = coat ? [nx + 8, 12] : [nx + 2, -50];
      const op = () => { c.beginPath(); c.moveTo(x0, ny - 4); c.lineTo(x1, ny - 4); c.lineTo(br[0], br[1]); c.lineTo(bl[0], bl[1]); c.closePath(); };
      cel(c, op, L.inner, 4, -3);
      // risvolti piccoli ai lati della scollatura
      c.fillStyle = L.top[1]; c.beginPath(); c.moveTo(x0, ny - 4); c.lineTo(x0 - 7, ny + 1); c.lineTo(x0 + 3, ny + 24); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x1, ny - 4); c.lineTo(x1 + 7, ny + 1); c.lineTo(x1 - 2, ny + 24); c.closePath(); c.fill();
      c.strokeStyle = L.trim || INK; c.lineWidth = L.trim ? 3.2 : 2.2; c.beginPath(); c.moveTo(x0, ny - 4); c.lineTo(bl[0], bl[1]); c.moveTo(x1, ny - 4); c.lineTo(br[0], br[1]); c.stroke();
      if (!coat && !L.knit) { c.fillStyle = L.top[1]; c.beginPath(); c.arc(nx + 3, -40, 2.6, 0, 6.283); c.fill(); }   // bottone della giacca
    } else if (L.open === "vest") {   // gilet sopra la camicia
      const vp = () => { c.beginPath(); c.moveTo(-60, -84); c.lineTo(nx - 10, -92); c.lineTo(nx + 4, -48); c.lineTo(nx + 30, -84); c.lineTo(80, -84); c.lineTo(80, 30); c.lineTo(-60, 30); c.closePath(); };
      cel(c, vp, L.top, 5, -4); outline(c, vp, 2.5);
      c.fillStyle = L.buttons; for (const y of [-38, -24, -10]) { c.beginPath(); c.arc(nx + 6, y, 2.4, 0, 6.283); c.fill(); }
      c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 2; c.beginPath(); c.moveTo(nx - 22, -30); c.lineTo(nx - 8, -30); c.stroke();   // taschino
    } else if (L.open === "round") {   // scollo rotondo sul pelo
      const op = () => { c.beginPath(); c.ellipse(nx + 2, ny - 2, 15, 9, -.1, 0, 6.283); };
      cel(c, op, FURC, 2, -2); outline(c, op, 2.5);
    }
    // pieghe e cuciture: busto muscoloso o vita sottile
    c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 2;
    if (!f) { c.beginPath(); c.moveTo(-26, -66); c.quadraticCurveTo(-14, -60, -8, -72); c.stroke(); c.beginPath(); c.moveTo(-6, -34); c.quadraticCurveTo(4, -28, 10, -36); c.stroke(); }
    else { c.beginPath(); c.moveTo(-14, -40); c.quadraticCurveTo(0, -34, 14, -40); c.stroke(); c.beginPath(); c.moveTo(-10, -66); c.quadraticCurveTo(0, -60, 8, -70); c.stroke(); }
    if (L.knit) { c.strokeStyle = "rgba(0,0,0,.12)"; for (let x = -34; x < 40; x += 7) { c.beginPath(); c.moveTo(x, -6); c.lineTo(x, 8); c.stroke(); } }
    if (L.buttons && L.open === "coat") { c.fillStyle = L.buttons; for (const y of [-70, -50, -30, -10]) { c.beginPath(); c.arc(nx + 16, y, 2.6, 0, 6.283); c.fill(); } }
    if (L.sash) { c.fillStyle = L.sash; c.fillRect(-40, -16, 90, 9); c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(-40, -9, 90, 2); }
    if (L.belt && L.open !== "coat") { c.fillStyle = L.belt; c.fillRect(-40, -4, 90, 8); c.fillStyle = "#e0b25a"; c.fillRect(nx + 2, -4, 8, 8); }
    if (L.belt && L.open === "coat") { c.fillStyle = L.belt; c.fillRect(nx - 8, -24, 24, 7); }
    c.restore();
    outline(c, tp, 4);
  }
  // coda della mucca: oscilla e si muove con il corpo
  function tail(c, hipY, P, t, ch) {
    const sw = Math.sin(t / 230) * 8 - (P.lean || 0) * 18, p = () => { c.beginPath(); c.moveTo(-18, hipY - 14); c.bezierCurveTo(-36, hipY - 10, -40 + sw * .4, hipY + 8, -42 + sw, hipY + 30); };
    if (TINT) { c.strokeStyle = TINT; c.lineWidth = 6; p(); c.stroke(); return; }
    c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 11; p(); c.stroke(); c.strokeStyle = FUR_S; c.lineWidth = 6.5; p(); c.stroke(); c.save(); c.translate(-1, -1); c.strokeStyle = FUR; c.lineWidth = 4; p(); c.stroke(); c.restore();
    const tx = -42 + sw, ty = hipY + 36, tu = () => { c.beginPath(); c.moveTo(tx - 6, ty - 8); c.quadraticCurveTo(tx - 10, ty + 6, tx - 2, ty + 12); c.quadraticCurveTo(tx + 1, ty + 6, tx + 4, ty + 11); c.quadraticCurveTo(tx + 8, ty, tx + 5, ty - 8); c.closePath(); };
    outline(c, tu, 3.5); cel(c, tu, [ch.spots[0], INK], 1.5, -1.5);
  }
  // falde della giacca o del camice; side: -1 dietro, 1 davanti
  function flap(c, hipY, P, t, col, side, long) {
    const sw = Math.sin(t / 260 + side) * 3 - (P.lean || 0) * 22 - (P.crouch || 0) * 6, L = (long ? 58 : 50) - (P.crouch || 0) * 22;
    const p = side < 0 ? () => { c.beginPath(); c.moveTo(-24, hipY - 6); c.lineTo(-2, hipY - 6); c.lineTo(-4 + sw, hipY + L); c.quadraticCurveTo(-22 + sw, hipY + L + 6, -38 + sw * 1.3, hipY + L - 6); c.closePath(); }
      : () => { c.beginPath(); c.moveTo(8, hipY - 6); c.lineTo(26, hipY - 6); c.lineTo(34 + sw, hipY + L - 8); c.quadraticCurveTo(24 + sw, hipY + L, 12 + sw, hipY + L - 2); c.closePath(); };
    outline(c, p, 4); cel(c, p, col, 3, -2);
  }
  function drawCow(c, ch, P, t, tint) {
    TINT = tint || null; FURC[0] = ch.fur ? ch.fur[0] : FUR; FURC[1] = ch.fur ? ch.fur[1] : FUR_S;
    const L = LOOK[ch.id] || LOOK.einstein, B = BUILD[L.g], cr = P.crouch || 0, hipY = -96 + cr * 44, lean = P.lean || 0, len = 48 - cr * 6;
    c.save(); c.rotate(P.rot || 0); c.lineCap = "round"; c.lineJoin = "round";
    tail(c, hipY, P, t, ch);
    if (L.tails) flap(c, hipY, P, t, L.tails, -1, L.front);
    leg(c, B.lb[0], hipY + B.lb[1], P.legB ?? -.34, P.kneeB ?? .45, B, L, ch, len);
    leg(c, B.lf[0], hipY + B.lf[1], P.legF ?? .4, P.kneeF ?? .55, B, L, ch, len);
    // bacino: pantaloni o gonna
    c.save(); c.translate(0, hipY); c.rotate(lean * .5);
    if (L.skirt) {
      const aF = Math.min(.9, P.legF ?? .4), aB = Math.max(-.8, P.legB ?? -.34), d = 40;
      const fx = B.lf[0] + Math.sin(aF) * d + Math.cos(aF) * 15, fy = Math.cos(aF) * d - Math.sin(aF) * 15, bx = B.lb[0] + Math.sin(aB) * d - Math.cos(aB) * 15, by = Math.cos(aB) * d + Math.sin(aB) * 15;
      const sp = () => { c.beginPath(); c.moveTo(-B.hip, -8); c.lineTo(B.hip, -8); c.quadraticCurveTo(B.hip + 4, fy * .4, fx, fy); c.quadraticCurveTo((fx + bx) / 2, Math.max(fy, by) + 6, bx, by); c.quadraticCurveTo(-B.hip - 4, by * .4, -B.hip, -8); c.closePath(); };
      outline(c, sp, 4.5); cel(c, sp, L.skirt, 4, -3);
      if (!TINT) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(fx - 4, fy - 2); c.lineTo(fx - 14, fy - 24); c.stroke(); }   // spacco per calciare
    } else {
      const pp = () => { c.beginPath(); c.roundRect(-B.hip, -12, B.hip * 2 + (B.f ? 0 : 2), 26, 11); };
      outline(c, pp, 4.5); cel(c, pp, L.thigh, 3, -3);
      if (L.front) { c.save(); c.rotate(-Math.max(0, Math.min(.9, (P.legF ?? .4) - .4)) * .6); flap(c, 0, P, t, L.tails, 1, true); c.restore(); }
    }
    c.restore();
    // busto, collo e testa
    c.save(); c.translate(0, hipY); c.rotate(lean);
    // braccio lontano (quello avanzato, per il jab): parte dalla spalla sul lato dell'avversaria, dietro al busto
    const hand = arm(c, B.sf[0], B.sf[1], P.armFa ?? .75, P.armFb ?? 2.15, B, L, ch);
    const n = B.neck, np = () => seg(c, n[0], n[1], n[2], n[3], n[4], n[4] * 1.05, n[4] * .95);
    outline(c, np, 4.5); cel(c, np, L.collar ? [L.collar, L.collar] : FURC, 2, -2);
    torso(c, B, L, ch, t);
    if (!TINT) accBody(c, ch, B, L);
    c.save(); c.translate(B.head[0], B.head[1]); c.rotate(P.head || 0); c.scale(B.hs, B.hs);
    head(c, ch, P, t, B);
    c.restore();
    if (!TINT) accHand(c, ch, hand, P, t);
    // braccio vicino (quello arretrato, per il diretto): parte dalla spalla verso di noi e passa davanti al busto; nel diretto la spalla ruota in avanti
    const ba = P.armBa ?? .35; arm(c, B.sb[0] + 22 * Math.max(0, Math.min(1, (ba - 1.1) * 2.5)), B.sb[1], ba, P.armBb ?? 2.3, B, L, ch);
    c.restore();
    c.restore();
    TINT = null;
  }
  function head(c, ch, P, t, B) {
    if (TINT) { c.fillStyle = TINT; c.beginPath(); c.ellipse(4, -6, 27, 29, 0, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(20, 10, 18, 14, 0, 0, 6.283); c.fill(); return; }
    c.strokeStyle = INK; c.lineWidth = 3;
    // corna e orecchio
    const horn = (pts) => () => { c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.quadraticCurveTo(pts[6], pts[7], pts[8], pts[9]); c.closePath(); };
    for (const h of [horn([-14, -26, -22, -46, -7, -50, -11, -37, -5, -28]), horn([8, -28, 10, -50, 24, -46, 15, -37, 17, -26])]) { outline(c, h, 3); cel(c, h, ["#f3e6c6", "#c9b48a"], 1.5, -1.5); }
    const ear = () => { c.beginPath(); c.ellipse(-27, -12, 15, 7.5, -.45, 0, 6.283); };
    outline(c, ear, 3); cel(c, ear, FURC, 1.5, -1.5); c.fillStyle = PINK; c.beginPath(); c.ellipse(-27, -12, 8.5, 3.6, -.45, 0, 6.283); c.fill();
    // testa e macchia
    const hp = () => { c.beginPath(); c.ellipse(4, -6, 26, 28, 0, 0, 6.283); };
    outline(c, hp, 4); cel(c, hp, FURC, 4, -4); spot(c, hp, -14, -20, 13, 11, ch.spots[0], .4);
    // muso
    const mp = () => { c.beginPath(); c.ellipse(21, 10, 17.5, 13.5, -.05, 0, 6.283); };
    outline(c, mp, 3.5); cel(c, mp, [PINK, PINK_S], 2.5, -2.5);
    c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(16, 3, 5, 2.4, -.3, 0, 6.283); c.fill();
    c.fillStyle = INK; c.beginPath(); c.ellipse(17, 8, 2.4, 3.6, .15, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(27, 8, 2.4, 3.6, -.1, 0, 6.283); c.fill();
    c.strokeStyle = PINK_S; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 17); c.quadraticCurveTo(21, 20, 29, 17); c.stroke();   // bocca
    // occhio: chiuso se colpita o KO
    c.strokeStyle = INK;
    if (P.eye === "x") { c.lineWidth = 2.8; c.beginPath(); c.moveTo(8, -18); c.lineTo(16, -10); c.moveTo(16, -18); c.lineTo(8, -10); c.stroke(); }
    else if (P.eye === "shut") { c.lineWidth = 2.8; c.beginPath(); c.moveTo(7, -13); c.quadraticCurveTo(12, -9, 17, -13); c.stroke(); }
    else {
      c.fillStyle = "#fff"; c.beginPath(); c.ellipse(12, -14, 5.5, 6.5, 0, 0, 6.283); c.fill(); c.lineWidth = 1.6; c.stroke();
      c.fillStyle = INK; c.beginPath(); c.ellipse(14, -13.5, 3.4, 4.6, 0, 0, 6.283); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(15, -15.5, 1.4, 0, 6.283); c.fill();
      if (B.f) { c.lineWidth = 2; c.beginPath(); c.moveTo(16, -20); c.lineTo(20, -23); c.moveTo(13, -21); c.lineTo(15, -25); c.stroke(); }   // ciglia
      // sopracciglio: deciso per i lottatori, sottile per le lottatrici; aggrottato in combattimento
      c.lineWidth = B.f ? 2.2 : 3.6; c.beginPath(); c.moveTo(4, P.eye === "fierce" ? -25 : -23); c.lineTo(20, P.eye === "fierce" ? -20 : -23); c.stroke();
    }
    accHead(c, ch, t);
  }
  // accessori dei personaggi
  function accHead(c, ch, t) {
    c.lineWidth = 2.5; c.strokeStyle = INK;
    switch (ch.acc) {
      case "einstein": {   // capelli bianchi spettinati e baffoni
        c.fillStyle = "#f4f1ea";
        for (const [x, y, r] of [[-22, -30, 9], [-10, -38, 10], [4, -40, 9], [16, -34, 8], [-30, -18, 8], [-26, -4, 7]]) { c.beginPath(); c.arc(x, y + Math.sin(t / 300 + x) * 1.2, r, 0, 6.283); c.fill(); c.stroke(); }
        c.fillStyle = "#d9d4ca"; c.beginPath(); c.ellipse(21, 22, 13, 5, 0, 0, 6.283); c.fill(); c.stroke(); break;
      }
      case "curie": {   // capelli raccolti con lo chignon, ciocca sulla fronte
        hair(c, ["#5a4434", "#35281e"], () => { c.beginPath(); c.moveTo(18, -27); c.quadraticCurveTo(8, -40, -8, -37); c.quadraticCurveTo(-28, -32, -30, -12); c.quadraticCurveTo(-30, 2, -24, 6); c.quadraticCurveTo(-18, -8, -12, -14); c.quadraticCurveTo(0, -26, 18, -27); c.closePath(); },
          () => { c.beginPath(); c.arc(-25, -31, 11, 0, 6.283); });
        c.strokeStyle = "#35281e"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-10, -34); c.quadraticCurveTo(-20, -24, -22, -6); c.moveTo(0, -35); c.quadraticCurveTo(-12, -26, -16, -14); c.stroke(); break;
      }
      case "newton": {   // parrucca riccia
        c.fillStyle = "#efe6d4";
        for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-30 + (i % 2) * 6, -30 + i * 8, 8, 0, 6.283); c.fill(); c.stroke(); }
        c.beginPath(); c.ellipse(-4, -32, 22, 10, -.1, 3.2, 6.4); c.fill(); c.stroke(); break;
      }
      case "oppenheimer": {   // cappello porkpie
        c.fillStyle = "#8a7a5c"; c.beginPath(); c.ellipse(0, -30, 34, 6, -.05, 0, 6.283); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-18, -30); c.lineTo(-15, -48); c.lineTo(17, -48); c.lineTo(20, -30); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = "#3a2f2a"; c.fillRect(-17, -36, 36, 5);
        c.strokeStyle = "#6b4426"; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 18); c.lineTo(42, 22); c.stroke();   // pipa
        c.fillStyle = "#6b4426"; c.fillRect(40, 14, 7, 9); break;
      }
      case "tesla": {   // capelli neri pettinati con la riga in mezzo e baffi sottili
        hair(c, ["#2c2438", "#17121f"], () => { c.beginPath(); c.moveTo(20, -26); c.quadraticCurveTo(12, -42, -6, -39); c.quadraticCurveTo(-28, -34, -29, -14); c.quadraticCurveTo(-24, -20, -14, -22); c.quadraticCurveTo(0, -30, 8, -26); c.quadraticCurveTo(14, -30, 20, -26); c.closePath(); });
        c.strokeStyle = "#4a3f5e"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, -38); c.quadraticCurveTo(6, -32, 8, -27); c.stroke();
        c.strokeStyle = "#1d1726"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(12, 21); c.quadraticCurveTo(21, 17, 31, 22); c.stroke();
        if (Math.sin(t / 90) > .4) { c.strokeStyle = "#9fd0ff"; c.lineWidth = 2; c.beginPath(); c.moveTo(-30, -40); c.lineTo(-36, -50); c.lineTo(-30, -52); c.lineTo(-38, -62); c.stroke(); }
        break;
      }
      case "noether": {   // caschetto corto con la frangia
        hair(c, ["#4a3428", "#2e2019"], () => { c.beginPath(); c.moveTo(20, -24); c.quadraticCurveTo(14, -40, -6, -38); c.quadraticCurveTo(-30, -34, -31, -10); c.quadraticCurveTo(-32, 10, -26, 18); c.lineTo(-12, 16); c.quadraticCurveTo(-16, 2, -12, -10); c.quadraticCurveTo(-4, -20, 6, -20); c.quadraticCurveTo(14, -20, 20, -24); c.closePath(); });
        c.strokeStyle = "#2e2019"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4, -36); c.quadraticCurveTo(-20, -26, -22, 6); c.moveTo(6, -36); c.quadraticCurveTo(0, -28, 2, -22); c.stroke();
        glasses(c); break;
      }
      case "schrodinger": {   // capelli corti tirati indietro e occhiali tondi
        hair(c, ["#4a3428", "#2e2019"], () => { c.beginPath(); c.moveTo(10, -32); c.quadraticCurveTo(-4, -40, -18, -34); c.quadraticCurveTo(-30, -26, -29, -10); c.quadraticCurveTo(-22, -18, -14, -22); c.quadraticCurveTo(-2, -28, 10, -32); c.closePath(); });
        glasses(c); break; }
      case "meitner": {   // capelli grigi ondulati con lo chignon basso
        hair(c, ["#b3adb9", "#7f7889"], () => { c.beginPath(); c.moveTo(18, -27); c.quadraticCurveTo(10, -41, -6, -38); c.quadraticCurveTo(-29, -34, -30, -14); c.quadraticCurveTo(-31, -2, -26, 4); c.quadraticCurveTo(-18, -8, -12, -14); c.quadraticCurveTo(2, -28, 18, -27); c.closePath(); },
          () => { c.beginPath(); c.ellipse(-27, 0, 10, 9, .3, 0, 6.283); });
        c.strokeStyle = "#7f7889"; c.lineWidth = 1.6; c.beginPath(); for (const x of [-16, -6, 4]) { c.moveTo(x + 6, -36); c.quadraticCurveTo(x - 4, -30, x - 8, -18); } c.stroke(); break;
      }
    }
  }
  const hair = (c, col, ...parts) => { for (const p of parts) { outline(c, p, 3); cel(c, p, col, 2, -2); } };
  const glasses = c => { c.strokeStyle = INK; c.lineWidth = 2.2; c.fillStyle = "rgba(200,230,255,.25)"; c.beginPath(); c.arc(12, -14, 8, 0, 6.283); c.fill(); c.stroke(); c.beginPath(); c.moveTo(4, -14); c.lineTo(-6, -16); c.stroke(); };
  function accBody(c, ch, B, L) {
    const x = B.nx, y = B.ny; c.strokeStyle = INK; c.lineWidth = 2.5;
    const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); c.stroke(); };
    switch (ch.acc) {
      case "einstein": poly([x - 10, y - 4, x, y + 6, x - 4, y + 12, x - 14, y + 2], SHIRT[0]); poly([x + 12, y - 4, x + 2, y + 6, x + 8, y + 12, x + 16, y + 2], SHIRT[0]); break;   // colletto aperto
      case "oppenheimer": poly([x - 8, y - 4, x + 2, y + 4, x - 4, y + 10], SHIRT[0]); poly([x + 12, y - 4, x + 2, y + 4, x + 10, y + 10], SHIRT[0]);
        poly([x - 1, y + 3, x + 5, y + 3, x + 7, y + 38, x + 2, y + 45, x - 3, y + 38], "#3f5fb0"); c.fillStyle = "#2d4686"; c.fillRect(x - 1, y + 14, 7, 3); break;   // cravatta
      case "tesla": poly([x - 8, y - 6, x + 2, y + 2, x - 6, y + 6], SHIRT[0]); poly([x + 12, y - 6, x + 2, y + 2, x + 10, y + 6], SHIRT[0]);
        poly([x + 2, y + 5, x - 8, y, x - 8, y + 11], SHIRT[0]); poly([x + 2, y + 5, x + 12, y, x + 12, y + 11], SHIRT[0]); break;   // colletto ad ali e papillon bianco
      case "schrodinger": poly([x + 2, y + 4, x - 10, y - 2, x - 10, y + 11], "#c63a3a"); poly([x + 2, y + 4, x + 14, y - 2, x + 14, y + 11], "#c63a3a"); c.fillStyle = "#8e2424"; c.fillRect(x - 1, y + 1, 6, 6); break;
      case "newton": poly([x - 6, y - 4, x + 10, y - 4, x + 12, y + 8, x + 6, y + 6, x + 8, y + 20, x + 1, y + 16, x - 2, y + 26, x - 6, y + 12], SHIRT[0]); break;   // jabot di pizzo
      case "curie": c.fillStyle = "#e0b25a"; c.beginPath(); c.arc(x + 2, y + 8, 3.2, 0, 6.283); c.fill(); c.stroke(); break;   // spilla sul colletto alto
      case "meitner": c.fillStyle = SHIRT[0]; for (let i = 0; i < 9; i++) { const a = .5 + i * .27; c.beginPath(); c.arc(x + 1 + Math.cos(a) * 13, y - 6 + Math.sin(a) * 12, 2.7, 0, 6.283); c.fill(); }   // perle
        c.fillStyle = "#f4f0e7"; c.beginPath(); c.moveTo(x - 6, y + 2); c.lineTo(x + 2, y + 16); c.lineTo(x + 10, y + 2); c.closePath(); c.fill(); break;
      case "noether": c.strokeStyle = "#e0b25a"; c.lineWidth = 1.8; c.beginPath(); c.arc(x + 2, y - 6, 12, .6, 2.6); c.stroke(); c.fillStyle = "#e0b25a"; c.beginPath(); c.arc(x + 2, y + 6, 2.6, 0, 6.283); c.fill(); break;   // collanina
    }
  }
  function accHand(c, ch, [x, y], P, t) {
    if (P.orb) {   // energia che si concentra nella mano prima della mossa speciale
      const r = P.orb.r, gr = c.createRadialGradient(x, y, 1, x, y, r * 2.2); gr.addColorStop(0, "#fff"); gr.addColorStop(.3, P.orb.col); gr.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * 2.2, 0, 6.283); c.fill();
      c.strokeStyle = P.orb.col; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = t / 90 + i * 1.257, d = r * 3.2 + Math.sin(t / 60 + i) * 6; c.beginPath(); c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.lineTo(x + Math.cos(a) * d * .6, y + Math.sin(a) * d * .6); c.stroke(); }
      return;
    }
    if (ch.acc === "curie" && !P.fist) { c.fillStyle = "rgba(125,255,176,.85)"; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 4, y - 18, 8, 16, 3); c.fill(); c.stroke(); }
    if (ch.acc === "newton" && !P.fist) { c.fillStyle = "#e23b3b"; c.beginPath(); c.arc(x + 2, y - 8, 7, 0, 6.283); c.fill(); c.strokeStyle = "#3a6b2a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 2, y - 15); c.lineTo(x + 5, y - 20); c.stroke(); }
  }

  // ------------------------------------------------------------------ mosse comuni
  // st: avvio, ac: colpo attivo, rc: recupero (ms); h: alto, medio, basso; kb: spinta; stun: stordimento; up: lancia in aria; kd: atterra
  const MV = {
    P1: { an: "jab", st: 60, ac: 70, rc: 110, dmg: 38, reach: 92, h: "high", kb: 120, stun: 260, next: { P: "P2", K: "PK" } },
    P2: { an: "cross", st: 60, ac: 80, rc: 130, dmg: 44, reach: 98, h: "high", kb: 150, stun: 300, next: { P: "P3", K: "PPK" } },
    P3: { an: "upper", st: 90, ac: 90, rc: 260, dmg: 70, reach: 90, h: "mid", kb: 220, stun: 500, up: 760 },
    PK: { an: "kick", st: 90, ac: 90, rc: 220, dmg: 62, reach: 128, h: "mid", kb: 380, stun: 420 },
    PPK: { an: "spin", st: 110, ac: 120, rc: 300, dmg: 95, reach: 132, h: "mid", kb: 520, stun: 600, kd: true },
    K1: { an: "kick", st: 110, ac: 90, rc: 230, dmg: 58, reach: 130, h: "mid", kb: 300, stun: 360, next: { K: "KK" } },
    KK: { an: "high", st: 110, ac: 90, rc: 280, dmg: 72, reach: 126, h: "high", kb: 420, stun: 460 },
    FK: { an: "front", st: 130, ac: 100, rc: 260, dmg: 78, reach: 140, h: "mid", kb: 640, stun: 420, step: 260 },
    DP: { an: "low", st: 60, ac: 70, rc: 130, dmg: 32, reach: 90, h: "low", kb: 80, stun: 240, crouch: true, next: { P: "DP", K: "DK" } },
    DK: { an: "sweep", st: 120, ac: 110, rc: 300, dmg: 64, reach: 140, h: "low", kb: 160, stun: 600, kd: true, crouch: true },
    JP: { an: "airp", st: 50, ac: 160, rc: 60, dmg: 46, reach: 96, h: "air", kb: 180, stun: 340, air: true },
    JK: { an: "airk", st: 70, ac: 180, rc: 80, dmg: 60, reach: 120, h: "air", kb: 260, stun: 380, air: true },
    UP: { an: "upper", st: 80, ac: 100, rc: 300, dmg: 64, reach: 92, h: "mid", kb: 160, stun: 520, up: 820, crouch: false } };

  // ------------------------------------------------------------------ stato del gioco
  let G = null, raf = 0, last = 0, CK = 0;
  const now = () => CK;                  // tempo di gioco
  const rt = () => performance.now();    // tempo vero: scritte, pause dei colpi, rallentatore
  // azioni a tempo nel tempo di gioco (si fermano con la pausa e con i colpi)
  const later = (ms, fn) => { if (G) G.jobs.push({ at: now() + ms, fn }); return true; };
  function fighter(ch, x, dir, cpu) {
    return { ch, x, y: 0, vx: 0, vy: 0, dir, cpu, hp: 1000, meter: 0, st: "idle", t0: 0, mv: null, mvT: 0, hitDone: false, chainUntil: 0,
      stunUntil: 0, iUntil: 0, dodgeCd: 0, kdUntil: 0, slowUntil: 0, auraUntil: 0, counterUntil: 0, mirrorUntil: 0, shieldUntil: 0, flash: 0,
      held: { L: 0, R: 0, U: 0, D: 0 }, buf: [], combo: 0, comboT: 0, cd: {}, ai: { next: 0, plan: null } };
  }
  function newRun(chId) {
    const me = dress(byId(chId)), others = CH.filter(c => c.id !== chId).sort(() => Math.random() - .5);
    G = { me, ladder: others, stage: 0, score: 0, revived: false, phase: "menu", shake: 0, freezeUntil: 0, banner: null, fx: [], proj: [], traps: [], clouds: [], parts: [], txt: [],
      flashUntil: 0, nuke: null, slowmo: 0, paused: false, jobs: [], comboShow: null };
  }
  function newMatch() {
    G.wins = [0, 0]; G.round = 1; G.phx = 0;
    newRound();
  }
  function newRound() {
    const opp = G.ladder[G.stage];
    if (G.roster) {   // 2 contro 2: posti 0-1 lato viola, 2-3 lato arancio; i posti senza persona sono bot
      G.F = G.roster.map((r, i) => { const tm = i < 2 ? 0 : 1, f = fighter(byId(r.ch) || CH[0], [530, 640, 860, 970][i], tm ? -1 : 1, !!r.cpu);
        f.tm = tm; f.slot = i; f.lvl = .55; f.touch = !!r.touch; f.pname = r.name; return f; });
      G.A = G.F[0]; G.B = G.F[2];
    } else {
    G.A = fighter(G.me, 585, 1, false); G.B = fighter(opp, 915, -1, !G.net);
    G.A.tm = 0; G.B.tm = 1; G.A.slot = 0; G.B.slot = 1; G.F = [G.A, G.B];
    G.B.lvl = LVL(G.stage) + (G.round - 1) * .03; if (G.B.cpu) G.B.meter = Math.max(0, G.stage - 2) * 14;
    G.A.touch = TOUCH; G.B.touch = !!G.oppTouch;   // sul telefono non ci si abbassa: la parata prende anche i colpi bassi
    if (G.net) { G.A.pname = G.myName; G.B.pname = G.oppName; }
    }
    if (kab("scaldo")) G.A.meter = 25;
    G.timer = 60; G.proj = []; G.traps = []; G.clouds = []; G.parts = []; G.txt = []; G.fx = []; G.nuke = null; G.jobs = []; G.comboShow = null;
    G.phase = "intro"; G.t0 = now(); G.roundDmg = 0; G.tookDmg = 0;
    G.banner = { a: "Round " + G.round, b: "Combatti!", t: rt() };
    CAMX = WORLD / 2;
  }

  // ------------------------------------------------------------------ comandi
  // la direzione dei comandi è relativa a dove guarda la mucca: F avanti, B indietro
  const KEYS = { ArrowLeft: "L", a: "L", A: "L", ArrowRight: "R", d: "R", D: "R", ArrowUp: "U", w: "U", W: "U", ArrowDown: "D", s: "D", S: "D",
    j: "P", J: "P", z: "P", Z: "P", k: "K", K: "K", x: "K", X: "K", l: "X", L: "X", c: "X", C: "X", i: "S", I: "S", v: "S", V: "S" };
  function press(f, k) {
    if (!G || G.paused) return;
    if (k in f.held) f.held[k] = 1;
    const tok = k === "L" ? (f.dir > 0 ? "B" : "F") : k === "R" ? (f.dir > 0 ? "F" : "B") : k;
    f.buf.push([tok, now()]); if (f.buf.length > 14) f.buf.shift();
    if (G.phase !== "fight") return;
    if (k === "S") return trySuper(f);
    // pugno, calcio, salto e schivata: se la mucca è occupata il tasto resta in memoria per un attimo e parte appena può
    if (k === "P" || k === "K" || k === "U" || k === "X") { f.want = { k, at: now() }; act(f); return; }
    // due volte avanti (o indietro): scatto
    if (tok === "F" && seq(f, ["F", "F"], 300)) dashStep(f, 1);
    if (tok === "B" && seq(f, ["B", "B"], 300)) dashStep(f, -1);
  }
  const BUFFER = 240;
  function act(f) {
    const w = f.want; if (!w) return;
    if (now() - w.at > BUFFER) { f.want = null; return; }
    const ok = w.k === "U" ? jump(f) : w.k === "X" ? dodge(f) : attack(f, w.k, w.at);
    if (ok) f.want = null;
  }
  // movimento della croce prima del tasto: l'ultima direzione deve essere quella finale, le altre in ordine (anche con altre in mezzo)
  function motion(f, s, at, win) {
    const d = f.buf.filter(([k, tt]) => (k === "D" || k === "F" || k === "B") && tt <= at && at - tt <= win).map(e => e[0]);
    if (!d.length || d[d.length - 1] !== s[s.length - 1]) return false;
    let j = s.length - 2;
    for (let i = d.length - 2; i >= 0 && j >= 0; i--) if (d[i] === s[j]) j--;
    return j < 0;
  }
  const release = (f, k) => { if (k in f.held) f.held[k] = 0; };
  // la sequenza è stata premuta negli ultimi `win` ms (gli ultimi tasti del buffer)
  function seq(f, s, win) {
    const b = f.buf; if (b.length < s.length) return false;
    const tail = b.slice(-s.length);
    for (let i = 0; i < s.length; i++) if (tail[i][0] !== s[i]) return false;
    return now() - tail[0][1] < win;
  }
  const busy = f => f.st === "attack" || f.st === "hit" || f.st === "ko" || f.st === "down" || f.st === "dodge" || f.st === "cast";
  const onGround = f => f.y <= 0.5;
  function jump(f) {
    if (busy(f) || !onGround(f)) return false;
    f.vy = 1060; const hx = f.held.R - f.held.L;
    f.vx = hx * 320 * spd(f); f.st = "jump"; f.jt = now(); f.flip = hx * f.dir > 0; f.airUsed = false; SFX("mimi-salto", .5);
    return true;
  }
  const spd = f => (f.slowUntil > now() ? .5 : 1) * f.ch.spd;
  function dashStep(f, d) { if (busy(f) || !onGround(f)) return; f.vx = d * f.dir * (d > 0 ? 980 : 820); f.dashT = now(); f.dashD = d; dust(f.x, 4, -d * f.dir); }
  function dodge(f) {
    const t = now();
    if (f.st === "ko" || f.st === "down" || f.st === "hit") return false;
    if (t < f.dodgeCd) return true;   // ancora in ricarica: il tasto si scarta
    if (f.st === "attack" && t - f.mvT < (f.mv.st || 0)) { /* annulla l'avvio */ } else if (f.st === "attack" || f.st === "cast") return false;
    const fwd = (f.dir > 0 ? f.held.R : f.held.L) ? 1 : -1;   // avanti: rotola attraverso l'avversaria
    f.st = "dodge"; f.t0 = t; f.iUntil = t + 330; f.dodgeCd = t + 650; f.mv = null;
    f.vx = fwd * f.dir * (fwd > 0 ? 820 : 640); f.rollF = fwd > 0; if (!onGround(f)) f.vy = Math.max(f.vy, 200);
    return true;
  }
  // specialità: ↓ → Pugno (S1), ← → Calcio (S2), ↓ ↓ Pugno o tasto Super (Super).
  // Si fanno da ferme o subito dopo un colpo andato a segno (cancel, come nei picchiaduro da sala giochi).
  function attack(f, b, at = now()) {
    const t = now();
    if (f.st === "hit" || f.st === "ko" || f.st === "down" || f.st === "dodge" || f.st === "cast") return false;
    const free = f.st !== "attack", m = f.mv;
    const cancel = !free && f.hitDone && !m.air && m.id !== "dash" && t - f.mvT > m.st;
    if ((free && onGround(f)) || cancel) {
      if (b === "P" && f.meter >= 100 && motion(f, ["D", "D"], at, 500)) { trySuper(f); return true; }
      if (b === "P" && motion(f, ["F", "D", "F"], at, 600)) return startMove(f, "UP");
      if (b === "P" && (motion(f, ["D", "F"], at, 450) || motion(f, ["B", "F"], at, 450))) return special(f, "s1");
      if (b === "K" && (motion(f, ["B", "F"], at, 450) || motion(f, ["D", "F"], at, 450))) return special(f, "s2");
    }
    // combo: il colpo successivo parte appena quello prima è arrivato; se premuto troppo presto aspetta nel buffer
    if (!free) {
      const nx = m.next && m.next[b];
      if (nx && (f.hitDone || t - f.mvT >= m.st + m.ac)) return startMove(f, nx);   // dopo che il colpo è arrivato (o è andato a vuoto)
      return false;
    }
    if (!onGround(f)) { if (f.airUsed) return true; f.airUsed = true; return startMove(f, b === "P" ? "JP" : "JK"); }
    const fwd = f.dir > 0 ? f.held.R : f.held.L;
    if (f.held.D) return startMove(f, b === "P" ? "DP" : "DK");
    if (b === "K" && fwd) return startMove(f, "FK");
    return startMove(f, b === "P" ? "P1" : "K1");
  }
  function startMove(f, id) {
    const m = MV[id]; if (!m) return false;
    f.st = "attack"; f.mv = { ...m, id }; f.mvT = now(); f.hitDone = false;
    if (!m.air && onGround(f)) f.vx *= .3;
    if (m.step) f.vx = f.dir * m.step;
    if (id === "P3" || id === "UP") { f.vy = 260; }   // il montante salta un po'
    SFX("lab-lancio", .35);
    return true;
  }
  // ------------------------------------------------------------------ mosse speciali
  function special(f, slot) {
    const sp = f.ch[slot], t = now();
    if (!onGround(f) && sp.k !== "proj") return false;
    if ((f.cd[slot] || 0) > t) { if (!f.cpu) say(f, "ricarica…", "#b9addb"); return true; }
    f.cd[slot] = t + (slot === "s1" ? 1100 : 2600);
    f.st = "cast"; f.t0 = t; f.mv = { an: "cast", st: 220, ac: 0, rc: 240, slot, col: sp.col }; f.mvT = t; f.vx = 0; f.hitDone = false;
    G.banner = { a: sp.name, b: "", t: rt(), small: true, col: sp.col, who: f };
    return later(220 / (f.slowUntil > now() ? .5 : 1), () => { if (f.st === "cast" && G.phase === "fight") doSpecial(f, sp, false); });
  }
  function trySuper(f) {
    if (!G || G.phase !== "fight" || f.meter < 100 || f.st === "ko" || f.st === "down" || f.st === "hit" || f.st === "cast") return;
    const sp = f.ch.sup, t = now();
    f.meter = 0; f.st = "cast"; f.t0 = t; f.mv = { an: "super", st: 120, ac: 0, rc: 300, col: sp.col, sup: true }; f.mvT = t; f.vx = 0; f.iUntil = t + 500; f.want = null;
    G.freezeUntil = rt() + 900; G.banner = { a: sp.name, b: "SUPER · " + f.ch.name, t: rt(), col: sp.col, who: f, sup: true };
    SFX("record", .6);
    later(120, () => { if (G.phase === "fight") doSpecial(f, sp, true); });
  }
  // avversarie di f (in 2 contro 2 sono due): foe è la più vicina ancora in piedi
  const foes = f => G.F.filter(o => o.tm !== f.tm);
  const foe = f => { let b = null, bd = 1e9; for (const o of foes(f)) { const d = Math.abs(gap(f, o)) + (o.st === "ko" ? 1e6 : 0); if (d < bd) { bd = d; b = o; } } return b; };
  const mine = () => (G.roster ? G.F[G.mySlot] || G.A : G.net === "guest" ? G.B : G.A);   // la mucca che comando io
  const myTeam = () => (G.roster ? G.mySlot < 2 ? 0 : 1 : G.net === "guest" ? 1 : 0);
  function doSpecial(f, sp, sup) {
    const o = foe(f), t = now(), d = f.dir, pw = f.ch.pow;
    switch (sp.k) {
      case "proj": {
        const mk = (vy, y, dmg, extra) => G.proj.push({ o: f, x: f.x + d * 60, y, vx: d * sp.spd, vy, g: sp.arc ? 1500 : 0, dmg: dmg * pw, glyph: sp.glyph, col: sp.col, r: 22, born: t, split: sp.split, ...extra });
        if (sp.twin) { mk(0, 150, sp.dmg); mk(0, 70, sp.dmg); }
        else mk(sp.arc ? 620 : 0, sp.arc ? 140 : 120, sp.dmg);
        SFX("nightmare-sparo", .8); break;
      }
      case "beam": {
        G.fx.push({ k: "bolt", x0: f.x + d * 50, x1: f.x + d * sp.reach, y: 130, t, col: sp.col, dur: 260 });
        for (const o of foes(f)) if (gap(f, o) * d > 0 && Math.abs(gap(f, o)) < sp.reach && o.y < 150) hit(f, o, sp.dmg * pw, { h: "mid", kb: 260, stun: 520, proj: true });
        SFX("nightmare-sparo"); break;
      }
      case "slow": o.slowUntil = t + sp.dur; G.fx.push({ k: "ring", x: o.x, y: 110, t, col: sp.col, dur: 700 }); say(o, "tempo dilatato", sp.col); SFX("mimi-tunnel", .7); break;
      case "cloud": G.clouds.push({ o: f, x: o.x, t, until: t + sp.dur, dmg: sp.dmg * pw, col: sp.col, tick: 0 }); SFX("mimi-tunnel", .6); break;
      case "counter": f.counterUntil = t + sp.dur; f.st = "idle"; say(f, "azione = −reazione", sp.col); break;
      case "chain": for (let i = 0; i < sp.n; i++) later(i * 140, () => { if (!G || G.phase !== "fight") return; const x = f.x + d * (110 + i * 95);
        G.fx.push({ k: "boom", x, y: 50, t: now(), col: sp.col, dur: 420, r: 60 }); SFX("nightmare-colpito", .7);
        for (const o of foes(f)) if (Math.abs(wr(o.x - x)) < 70 && o.y < 120) hit(f, o, sp.dmg * pw, { h: "mid", kb: 200, stun: 380, proj: true }); }); break;
      case "trap": G.traps.push({ o: f, x: f.x + d * 170, t, until: t + sp.dur, dmg: sp.dmg * pw, col: sp.col, used: false }); break;
      case "heal": f.hp = Math.min(1000, f.hp + sp.amt); f.shieldUntil = t + 1800; G.fx.push({ k: "ring", x: f.x, y: 110, t, col: sp.col, dur: 800 }); say(f, "+" + sp.amt, sp.col); SFX("nightmare-raccolto"); f.st = "idle"; break;
      case "tele": {
        G.fx.push({ k: "ghost", x: f.x, y: 0, t, col: sp.col, dur: 400, who: f });
        f.x = o.x - o.dir * 80; f.dir = o.dir; f.y = 0;
        SFX("mimi-tunnel", .8); later(90, () => { if (G.phase === "fight") { f.st = "idle"; startMove(f, "P3"); } }); break;
      }
      case "dash": f.st = "attack"; f.mv = { an: "front", st: 0, ac: 320, rc: 200, dmg: sp.dmg * pw / f.ch.pow, reach: 110, h: "mid", kb: 560, stun: 520, id: "dash" }; f.mvT = now(); f.hitDone = false; f.vx = d * 1050; G.fx.push({ k: "trail", t, who: f, col: sp.col, dur: 350 }); break;
      case "wave": G.fx.push({ k: "wave", x: f.x, t, col: sp.col, dur: 1100, d, hit: false, o: f, dmg: sp.dmg * pw }); SFX("lab-cannone", .8); break;
      case "aura": f.auraUntil = t + sp.dur; G.fx.push({ k: "ring", x: f.x, y: 110, t, col: sp.col, dur: 900 }); say(f, "colpi ×" + sp.mul, sp.col); break;
      case "rain": for (let i = 0; i < sp.n; i++) later(i * 120, () => { if (!G || G.phase !== "fight") return;
        G.proj.push({ o: f, x: o.x + (Math.random() - .5) * 220, y: 620 + Math.random() * 120, vx: 0, vy: -200, g: 1700, dmg: sp.dmg * pw, glyph: sp.glyph, col: sp.col, r: 20, born: now(), rain: true }); }); break;
      case "storm": for (let i = 0; i < sp.n; i++) later(i * 160, () => { if (!G || G.phase !== "fight") return; const x = o.x + (Math.random() - .5) * 90;
        G.fx.push({ k: "strike", x, t: now(), col: sp.col, dur: 240 }); SFX("nightmare-sparo", .7);
        if (Math.abs(wr(o.x - x)) < 70) hit(f, o, sp.dmg * pw, { h: "mid", kb: 120, stun: 300, proj: true, unblock: i % 2 === 0 }); }); break;
      case "mirror": f.mirrorUntil = t + sp.dur; G.fx.push({ k: "ring", x: f.x, y: 110, t, col: sp.col, dur: 900 }); say(f, "invarianza!", sp.col); break;
      case "clones": for (let i = 0; i < sp.n; i++) later(i * 260, () => { if (!G || G.phase !== "fight") return; const dd = i % 2 ? -1 : 1;
        G.fx.push({ k: "clone", x0: o.x - dd * 420, x1: o.x + dd * 420, t: now(), dur: 380, who: f, col: sp.col, d: dd });
        later(190, () => { if (G.phase === "fight") hit(f, o, sp.dmg * pw, { h: "mid", kb: 260 * dd * o.dir, stun: 420, proj: true, unblock: true }); }); }); break;
      case "blast": G.fx.push({ k: "boom", x: f.x + d * 90, y: 90, t, col: sp.col, dur: 900, r: 260 }); G.shake = 18; SFX("lab-cannone");
        for (const o of foes(f)) if (Math.abs(gap(f, o)) < 330) hit(f, o, sp.dmg * pw, { h: "mid", kb: 900, stun: 900, kd: true, proj: true, unblock: true }); break;
      case "nuke": {
        // la bomba cade sull'avversaria, poi lampo bianco e fungo atomico
        const x = o.x; G.nuke = { x, t, col: sp.col };
        later(650, () => { if (G.phase !== "fight") return; G.flashUntil = now() + 520; G.shake = 26; SFX("lab-cannone"); SFX("nightmare-danno");
          if (o.iUntil < now()) hit(f, o, sp.dmg * pw, { h: "mid", kb: 1100 * (gap(f, o) > 0 ? 1 : -1) * o.dir * -1, stun: 1200, kd: true, proj: true, unblock: false, chip: .45 }); });
        break;
      }
    }
    if (f.st === "cast") later(sup ? 300 : 240, () => { if (f.st === "cast") f.st = "idle"; });
  }
  // ------------------------------------------------------------------ colpi
  function say(f, s, col) { G.txt.push({ x: f.x, y: 250, s, col: col || "#fff", t: now() }); }
  function dust(x, n = 5, dir = 0) { if (!G) return; for (let i = 0; i < n; i++) G.fx.push({ k: "dust", x: x + (Math.random() - .5) * 50, vx: (dir || (Math.random() - .5) * 2) * (60 + Math.random() * 90), t: now() + i * 12, dur: 380 + Math.random() * 220, r: 10 + Math.random() * 12 }); }
  function sparks(x, y, col, n = 10) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 200 + Math.random() * 420; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 100, t: now(), col, life: 260 + Math.random() * 260 }); } }
  // o.kb è la spinta nel verso in cui guarda chi colpisce
  function hit(a, d, dmg, o) {
    const t = now();
    if (d.st === "ko") return false;
    if (d.iUntil > t) { say(d, "schivato", "#b9addb"); return false; }
    // Terzo principio (Newton) e Teorema di Noether: il colpo torna indietro
    if (d.counterUntil > t || d.mirrorUntil > t) {
      if (d.counterUntil > t) d.counterUntil = 0;
      sparks(d.x, 130, d.ch.s2.col, 16); say(d, d.mirrorUntil > t ? "riflesso!" : "−F", d.ch.aura);
      const back = Math.max(40, dmg * (d.mirrorUntil > t ? .8 : 1.3));
      hurt(a, back, d, { kb: 380, stun: 480 }); a.vx = -a.dir * 380; G.fx.push({ k: "spark", x: d.x + d.dir * 40, y: 130, t, col: d.ch.aura, dur: 220, big: true });
      return false;
    }
    const front = gap(d, a) * d.dir > 0;   // l'attacco arriva davanti a chi para
    const back = (d.dir > 0 ? d.held.L : d.held.R);
    const canBlock = !o.unblock && front && back && onGround(d) && (d.st === "idle" || d.st === "walk" || d.st === "crouch" || d.st === "block");
    const crouching = d.held.D;
    const blocked = canBlock && !(o.h === "low" && !crouching && !d.touch) && !(o.h === "air" && crouching);   // d.touch: sul telefono non ci si abbassa, la parata prende anche i colpi bassi
    if (blocked) {
      const chip = dmg * (o.chip || .12);
      d.hp = Math.max(1, d.hp - chip); d.st = "block"; d.t0 = t; d.stunUntil = t + 160; d.vx = -d.dir * 220;
      sparks(d.x + gap(d, a) / 2, 120, "#9fd0ff", 6); a.meter = Math.min(100, a.meter + 3); d.meter = Math.min(100, d.meter + 5);
      G.fx.push({ k: "bspark", x: d.x + d.dir * 36, y: o.h === "low" ? 50 : 130, t, col: "#9fd0ff", dur: 180 }); a.vx = -a.dir * 160;
      G.hitstop = rt() + 70; SFX("clic", .6);
      return true;
    }
    hurt(d, dmg * (a.auraUntil > t ? (a.ch.sup.mul || 1.6) : 1), a, o);
    return true;
  }
  function hurt(d, dmg, a, o) {
    const t = now();
    if (d.shieldUntil > t) dmg *= .5;
    if (a === G.A && kab("spinta")) dmg *= 1.08;
    const chainN = a.comboT > t && (d.st === "hit" || d.st === "down" || !onGround(d)) ? a.combo + 1 : 1;
    if (chainN > 2) dmg *= Math.max(.4, 1 - (chainN - 2) * .12);
    if (chainN >= 7) o = { ...o, kd: true };
    if (d.cpu && d.lvl) dmg /= .82 + d.lvl * .42;
    if (a.cpu && a.lvl) dmg *= .72 + a.lvl * .4;
    dmg = Math.round(dmg);
    d.hp = Math.max(0, d.hp - dmg); d.flash = t;
    if (a.mv && !o.proj) { d.seen = d.seen || {}; const k = a.mv.id || a.mv.an; for (const j in d.seen) d.seen[j] *= .75; d.seen[k] = (d.seen[k] || 0) + 1; }   // il bot impara i colpi che si ripetono
    if (d.hp <= 0 && d === G.A && !G.phx && kab("fenice")) { G.phx = 1; d.hp = 250; d.iUntil = t + 900; say(d, "gemella!", d.ch.aura); SFX("giusto"); G.fx.push({ k: "ring", x: d.x, t, dur: 700, col: d.ch.aura, big: true }); }
    if (d.tm === 0) G.tookDmg += dmg; else G.roundDmg += dmg;
    // combo: colpi che arrivano mentre l'avversaria è ancora stordita
    if (a.comboT > t && (d.st === "hit" || d.st === "down" || !onGround(d))) a.combo++; else a.combo = 1;
    a.comboT = t + 900;
    if (a.combo >= 2) G.comboShow = { n: a.combo, t: rt(), side: a.tm };
    if (a === G.A) G.score += Math.round(dmg * .5 * (1 + (a.combo - 1) * .25));
    a.meter = Math.min(100, a.meter + dmg * .09); d.meter = Math.min(100, d.meter + dmg * .06);
    d.st = "hit"; d.t0 = t; d.mv = null; d.want = null; d.stunUntil = t + (o.stun || 300); d.hitH = o.h;
    const away = gap(a, d) > 0 ? 1 : -1;
    d.vx = away * Math.abs(o.kb || 200);
    if (o.up || o.kd || !onGround(d)) { d.vy = Math.max(d.vy, o.up || (o.kd ? 420 : 300)); d.air = true; }
    if (o.kd) d.kdNext = true;
    const hy = o.h === "low" ? 40 : o.h === "high" ? 175 : 125;
    sparks(d.x - away * 30, hy, o.proj ? a.ch.aura : "#ffd36b", 14);
    G.fx.push({ k: "spark", x: d.x - away * 30, y: hy + d.y, t, col: o.proj ? a.ch.aura : "#ffd36b", dur: dmg > 80 ? 260 : 180, big: dmg > 60 });
    if (onGround(a) && !o.proj) a.vx = -a.dir * 110;   // chi colpisce rimbalza un po' indietro
    G.hitstop = rt() + (dmg > 80 ? 150 : dmg > 50 ? 100 : 75); G.shake = Math.max(G.shake, Math.min(16, dmg / 7));
    if (dmg > 60 || (a.combo || 0) >= 3) { G.zk = Math.max(G.zk || 0, dmg > 80 ? .09 : .05); dust(d.x, 4, -a.dir); }   // colpo forte o fine combo: la telecamera dà uno strattone
    SFX(dmg > 80 ? "nightmare-danno" : "nightmare-colpito", .9);
    if (d.hp <= 0) ko(d, a);
  }
  function ko(d, a) {
    d.st = "ko"; d.t0 = now(); d.vy = 620; d.vx = (gap(a, d) > 0 ? 1 : -1) * 420;
    // 2 contro 2: finché la compagna è in piedi il round continua
    if (G.F.some(o => o.tm === d.tm && o.st !== "ko")) { G.banner = { a: "K.O.", b: (d.pname || d.ch.name), t: rt(), col: "#ff9a5c", small: true, who: d }; SFX("nightmare-fine", .6); return; }
    G.slowmo = rt() + 1100; G.phase = "koing"; G.koT = now(); G.flashUntil = now() + 140;
    G.banner = { a: "K.O.", b: "", t: rt(), col: "#ff9a5c", big: true };
    SFX("nightmare-fine");
  }

  // ------------------------------------------------------------------ intelligenza dell'avversaria
  // lvl va da 0,1 (prima avversaria) a 0,9 (ultima): cambiano i riflessi, quanto para, quanto punisce i colpi a vuoto,
  // quanto riconosce i colpi ripetuti e quanto fa male. Sopra i due terzi usa le combo lunghe e ferma chi salta.
  const LVL = st => [.1, .2, .33, .46, .6, .75, .9][Math.min(6, st)];
  function think(f) {
    const o = foe(f), t = now(), L = f.lvl, ai = f.ai, dx = gap(f, o), dist = Math.abs(dx), R = Math.random;
    const tap = k => { press(f, k); release(f, k); }, toward = () => { f.held[dx > 0 ? "R" : "L"] = 1; }, away = () => { f.held[dx > 0 ? "L" : "R"] = 1; };
    // fra una decisione e l'altra il bot tiene premuti gli stessi tasti: prima li lasciava a ogni fotogramma
    // e camminava a scatti, come se corresse sul posto
    if (busy(f)) { f.held.L = f.held.R = f.held.D = 0; if (ai.blk > t) holdBack(f); if (ai.crouch > t) f.held.D = 1;
      if (f.st === "down" || f.st === "hit") ai.up = 1; ai.next = Math.min(ai.next, t + 40); return; }
    // si è appena rialzata: chi è brava si toglie di lì invece di farsi riprendere
    if (ai.up) { ai.up = 0; const r = R(); if (r < L * .5) { if (R() < .5) toward(); else away(); tap("X"); ai.next = t + 260; return; } if (r < L * .5 + .3) { ai.blk = t + 420; holdBack(f); ai.next = t + 160; return; } }
    if (t < ai.next) { if (ai.blk > t) { f.held.L = f.held.R = 0; holdBack(f); } if (ai.crouch > t) f.held.D = 1; return; }
    f.held.L = f.held.R = f.held.D = 0;
    const react = 460 - L * 380;
    // colpo in arrivo: ogni attacco si valuta una volta sola, con un ritardo di riflessi
    const shot = G.proj.find(p => p.o.tm !== f.tm && Math.abs(wr(p.x - f.x)) < 260 && wr(f.x - p.x) * (p.vx || 1) >= 0), atk = o.st === "attack" && dist < 200 && o.mv && t - o.mvT >= (1 - L) * 90;
    const id = atk ? o.mvT : shot ? shot.born + .5 : 0;
    if (id && ai.saw !== id) {
      ai.saw = id;
      const rep = atk ? Math.min(.35, ((f.seen || {})[o.mv.id] || 0) * .13 * (L + .2)) : 0, r = R();
      if (r < .16 + L * .5 + rep) { ai.blk = t + 340; ai.crouch = o.mv && o.mv.h === "low" ? t + 340 : 0; holdBack(f); if (ai.crouch) f.held.D = 1; ai.next = t + 110; ai.pun = R() < L ? t + 700 : 0; return; }
      if (r < .24 + L * .62 + rep) { if (R() < .3 + L * .3) toward(); tap("X"); ai.next = t + 330; ai.pun = t + 800; return; }
    }
    // punisce chi ha appena mancato o si è fatta parare
    if (ai.pun > t && dist < 150 && o.st !== "attack") { ai.pun = 0; combo(f, L > .6 ? "PPK" : "PP"); if (L > .75) later(420, () => { if (G.phase === "fight" && f.st === "attack") seqPress(f, ["D", "F", "P"]); }); ai.next = t + 520; return; }
    if (atk && dist < 150 && R() < L * .1) { combo(f, "P"); ai.next = t + 260; return; }
    // chi salta addosso trova il montante
    if (o.y > 60 && dist < 150 && gap(o, f) * o.vx > 0 && R() < L * .22) { startMove(f, "UP"); ai.next = t + 500; return; }
    // energia piena: Super, meglio se l'avversaria non può difendersi
    if (f.meter >= 100 && dist < 560 && R() < .02 + L * .06 + (o.st === "hit" || o.st === "cast" ? L * .3 : 0)) { trySuper(f); ai.next = t + 600; return; }
    if (dist > 230) {
      if (R() < .012 + L * .035 && !((f.cd.s1 || 0) > t)) { seqPress(f, ["D", "F", "P"]); ai.next = t + 500; return; }
      if (R() < .006 + L * .02 && !((f.cd.s2 || 0) > t)) { seqPress(f, ["B", "F", "K"]); ai.next = t + 600; return; }
      toward(); if (R() < .01) tap("U"); else if (L > .45 && dist > 330 && R() < L * .08) dashStep(f, 1);
      ai.next = t + 60; return;
    }
    if (dist < 150) {
      const r = R(), go = .025 + L * .13;
      if (r < go) { const c = (L < .3 ? ["P", "P", "K", "PP", "DP"] : L < .65 ? ["P", "PP", "PPP", "PPK", "K", "KK", "DK", "DP"] : ["PPP", "PPK", "PPK", "PK", "KK", "DK", "PPS", "PPS", "KKS"])[Math.floor(R() * (L < .3 ? 5 : L < .65 ? 8 : 9))];
        combo(f, c); ai.next = t + 330 + (1 - L) * 420; return; }
      if (r < go + .01) { seqPress(f, ["B", "F", "K"]); ai.next = t + 500; return; }
      if (r < go + .03 + L * .02) { away(); if (L > .5 && R() < .4) dashStep(f, -1); ai.next = t + 200; return; }
      ai.next = t + 50; return;
    }
    toward(); ai.next = t + 70;
    if (R() < .03 + L * .07) { combo(f, R() < .5 ? "FK" : "K"); ai.next = t + 400; }
  }
  const holdBack = f => { f.held[gap(f, foe(f)) > 0 ? "L" : "R"] = 1; };
  function seqPress(f, s) {
    const map = tok => tok === "F" ? (f.dir > 0 ? "R" : "L") : tok === "B" ? (f.dir > 0 ? "L" : "R") : tok;
    s.forEach((k, i) => later(i * 45, () => { if (G.phase !== "fight") return; const m = map(k); press(f, m); release(f, m); }));
  }
  function combo(f, c) {
    if (c === "FK") return seqPress(f, ["F", "K"]);
    if (c === "DK" || c === "DP") { f.held.D = 1; f.ai.crouch = now() + 300; press(f, c[1]); return; }
    [...c].forEach((k, i) => later(i * (130 + Math.random() * 50), () => { if (G.phase !== "fight") return; if (k === "S") { if (f.hitDone) special(f, "s1"); } else press(f, k); }));   // S: mossa speciale attaccata alla combo
  }

  // ------------------------------------------------------------------ aggiornamento
  function step(f, dt, t) {
    const o = foe(f), sl = f.slowUntil > t ? .5 : 1, dts = dt * sl;
    if (f.want) act(f);
    // stati a tempo
    if (f.st === "hit" && t > f.stunUntil && onGround(f)) { if (f.kdNext) { f.kdNext = false; f.st = "down"; f.t0 = t; f.kdUntil = t + 650; f.iUntil = t + 900; } else f.st = "idle"; }
    if (f.st === "down" && t > f.kdUntil) { f.st = "idle"; f.iUntil = Math.max(f.iUntil, t + 200); }
    if (f.st === "block" && t > f.stunUntil) f.st = "idle";
    if (f.st === "dodge" && t - f.t0 > 360) f.st = "idle";
    if (f.st === "attack") {
      const m = f.mv, e = (t - f.mvT) * sl;
      if (e > m.st && e < m.st + m.ac && !f.hitDone && m.dmg) {
        for (const o of foes(f)) {
          if (o.st === "ko") continue;
          const dx = gap(f, o) * f.dir, dy = o.y - f.y;
          const lowOK = m.h !== "high" || o.st !== "crouch";
          if (dx > -10 && dx < m.reach + 36 && Math.abs(dy) < (m.air ? 150 : 110) && lowOK && !(m.h === "low" && o.y > 50)) {
            f.hitDone = true;
            hit(f, o, m.dmg * f.ch.pow, { h: m.h, kb: m.kb, stun: m.stun, up: m.up, kd: m.kd });
          }
        }
      }
      if (e > m.st + m.ac + m.rc || (m.air && onGround(f) && e > 120)) { f.st = onGround(f) ? "idle" : "jump"; f.mv = null; }
    }
    // movimento
    const free = f.st === "idle" || f.st === "walk" || f.st === "crouch" || f.st === "jump";
    if (onGround(f) && free) {
      f.dir = gap(f, o) > 0 ? 1 : -1;
      if (f.held.D) { f.st = "crouch"; f.vx *= .7; }
      else {
        const hx = f.held.R - f.held.L, back = hx * f.dir < 0;
        if (hx && !(f.dashT && t - f.dashT < 180)) { f.vx = hx * 270 * spd(f) * (back ? .78 : 1); f.st = "walk"; }
        else if (!(f.dashT && t - f.dashT < 180)) { f.vx *= .6; f.st = "idle"; }
      }
    }
    if (!onGround(f) || f.vy > 0) {
      f.vy -= 2700 * dts / 1000; f.y += f.vy * dts / 1000;
      if (f.y <= 0) { if (f.vy < -500 && (f.st === "hit" || f.st === "ko")) { f.vy = -f.vy * .35; f.y = .6; G.shake = Math.max(G.shake, 6); sparks(f.x, 5, "#d8c8b0", 8); dust(f.x, 7); f.x += f.vx * dts / 1000; return; }   // rimbalzo a terra
        f.y = 0; f.vy = 0; if (f.st === "jump") { f.st = "idle"; f.land = t; dust(f.x, 4); } if (f.st === "attack" && f.mv && f.mv.air) { f.st = "idle"; f.mv = null; } f.vx *= .4; }
    } else if (f.st !== "walk" && !(f.dashT && t - f.dashT < 170)) f.vx *= Math.pow(.0009, dt / 1000 * (f.st === "dodge" || f.st === "hit" ? .7 : 1.4));
    f.x += f.vx * dts / 1000;
    f.x = (f.x % WORLD + WORLD) % WORLD;
  }
  function update(dt, t) {
    if (G.jobs.length) { const due = G.jobs.filter(j => j.at <= t); G.jobs = G.jobs.filter(j => j.at > t); for (const j of due) j.fn(); }
    if (G.phase === "fight") for (const f of G.F) if (f.cpu) think(f);
    for (const f of G.F) step(f, dt, t);
    if (G.phase === "fight" && G.A.st !== "ko" && kab("rigen")) G.A.hp = Math.min(1000, G.A.hp + dt * .005);
    // le mucche non si compenetrano (tranne mentre una rotola; quelle a terra K.O. si scavalcano)
    for (let i = 0; i < G.F.length; i++) for (let j = i + 1; j < G.F.length; j++) {
      let A = G.F[i], B = G.F[j]; if (A.st === "ko" || B.st === "ko") continue;
      if (gap(A, B) < 0) [A, B] = [B, A];
      const dd = gap(A, B), min = 66;
      if (dd < min && A.st !== "dodge" && B.st !== "dodge" && Math.abs(A.y - B.y) < 120) {
        const push = (min - dd) / 2;
        A.x -= push; B.x += push;
      }
    }
    // proiettili
    for (const p of G.proj) {
      if (Math.random() < .7) G.parts.push({ x: p.x - Math.sign(p.vx || 1) * 14, y: p.y + (Math.random() - .5) * 16, vx: -p.vx * .1, vy: 60, t, col: p.col, life: 260 });
      p.vy -= p.g * dt / 1000; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000;
      if (p.y < 18 && p.g) { p.dead = true; G.fx.push({ k: "boom", x: p.x, y: 20, t, col: p.col, dur: 300, r: 34 });
        if (p.rain) for (const o of foes(p.o)) if (Math.abs(wr(o.x - p.x)) < 60 && o.y < 60) hit(p.o, o, p.dmg, { h: "air", kb: 100, stun: 300, proj: true }); }
      for (const o of foes(p.o)) if (!p.dead && o.st !== "ko" && Math.abs(wr(o.x - p.x)) < 44 && p.y > o.y && p.y < o.y + (o.st === "crouch" ? 120 : 210)) {
        p.dead = true; hit(p.o, o, p.dmg, { h: p.rain ? "air" : "mid", kb: 260 * Math.sign(p.vx || 1) * p.o.dir, stun: 420, proj: true });
        G.fx.push({ k: "boom", x: p.x, y: p.y, t, col: p.col, dur: 300, r: 40 });
      }
      // la fissione: a metà strada il nucleo si spezza in due
      if (!p.dead && p.split && t - p.born > 380) { p.dead = true; for (const vy of [380, -60]) G.proj.push({ ...p, split: false, vy, g: 900, dmg: p.dmg * .8, glyph: "·", r: 15, born: t }); }
      if (Math.abs(p.vx) * (t - p.born) > 800e3 || t - p.born > 4000) p.dead = true;   // mezzo giro dell'anello e poi si spegne
    }
    // due proiettili che si scontrano si annullano
    for (const p of G.proj) for (const q of G.proj) if (p !== q && p.o.tm !== q.o.tm && !p.dead && !q.dead && Math.abs(wr(p.x - q.x)) < 36 && Math.abs(p.y - q.y) < 36) { p.dead = q.dead = true; sparks(p.x, p.y, "#fff", 10); }
    G.proj = G.proj.filter(p => !p.dead);
    // trappole e nubi
    for (const tr of G.traps) for (const o of foes(tr.o)) { if (!tr.used && o.st !== "ko" && Math.abs(wr(o.x - tr.x)) < 55 && o.y < 40) { tr.used = true; G.fx.push({ k: "strike", x: tr.x, t, col: tr.col, dur: 260 }); hit(tr.o, o, tr.dmg, { h: "low", kb: 300, stun: 700, proj: true, unblock: true }); } }
    G.traps = G.traps.filter(tr => !tr.used && t < tr.until);
    for (const c of G.clouds) { if (t <= c.tick) continue; let hitAny = false;
      for (const o of foes(c.o)) if (Math.abs(wr(o.x - c.x)) < 120 && o.st !== "ko") { hitAny = true; o.hp = Math.max(1, o.hp - c.dmg); o.flash = t; if (o.tm === 1) G.score += 8; }
      if (hitAny) c.tick = t + 450; }
    G.clouds = G.clouds.filter(c => t < c.until);
    // onda gravitazionale: colpisce quando l'anello raggiunge l'avversaria
    for (const e of G.fx) if (e.k === "wave") for (const o of foes(e.o)) { const r = (t - e.t) / e.dur * 900; e.hitS = e.hitS || []; if (!e.hitS.includes(o.slot) && o.st !== "ko" && Math.abs(wr(o.x - e.x)) < r) { e.hitS.push(o.slot); hit(e.o, o, e.dmg, { h: "mid", kb: 700, stun: 900, kd: true, proj: true, unblock: true }); } }
    // particelle
    for (const p of G.parts) { p.vy -= 1300 * dt / 1000; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; }
    G.parts = G.parts.filter(p => t - p.t < p.life); if (G.parts.length > 220) G.parts.splice(0, G.parts.length - 220);
    // immagini residue (scia) per scatti, rotolate, montanti e Super
    for (const f of G.F) { const tr = f.st === "dodge" || f.st === "cast" && f.mv && f.mv.sup || f.st === "attack" && /dash|UP|P3|PPK|FK/.test(f.mv.id) || Math.abs(f.vx) > 700;
      if (tr && t - (f.trT || 0) > 34) { f.trT = t; (f.trail = f.trail || []).push({ x: f.x, y: f.y, P: pose(f, t), dir: f.dir, t }); }
      if (f.trail) f.trail = f.trail.filter(s => t - s.t < 170); }
    G.txt = G.txt.filter(x => t - x.t < 900);
    G.fx = G.fx.filter(e => t - e.t < e.dur);
    G.shake *= Math.pow(.002, dt / 1000);
  }

  // ------------------------------------------------------------------ disegno
  const dark = () => document.documentElement.dataset.theme === "dark";
  // ------------------------------------------------------------------ animazioni
  // Ogni colpo ha tre fasi come nei picchiaduro da sala giochi: caricamento (il corpo arretra), colpo (scatta tutto
  // in un fotogramma, un po' oltre) e ritorno in guardia. Le pose sono angoli delle articolazioni, interpolati.
  const STANCE = { armFa: .75, armFb: 2.15, armBa: .45, armBb: 2.0, legF: .4, legB: -.34, kneeF: .55, kneeB: .45, lean: .1, crouch: .12, head: 0, dy: 0, rot: 0, spin: 0 };
  const lerpP = (a, b, k) => { const o = { ...a }; for (const key in b) if (typeof b[key] === "number") o[key] = (a[key] ?? STANCE[key] ?? 0) + (b[key] - (a[key] ?? STANCE[key] ?? 0)) * k; return o; };
  const easeOut = x => 1 - (1 - x) * (1 - x), easeIO = x => x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x);
  const CR = { crouch: 1, legF: .95, legB: -.15, kneeF: 2.0, kneeB: 1.7, lean: .28, armFa: .95, armFb: 2.0, armBa: .7, armBb: 2.2 };
  // [caricamento, colpo] per ogni animazione
  const ANIM = {
    jab: [{ armFa: .55, armFb: 2.35, lean: .04 }, { armFa: 1.55, armFb: .05, lean: .26, legF: .5 }],
    cross: [{ armBa: .3, armBb: 2.6, lean: -.05, armFa: .6, armFb: 2.4 }, { armBa: 1.45, armBb: .05, lean: .38, legB: -.6, kneeB: .15, armFa: .3, armFb: 2.55 }],
    upper: [{ crouch: .6, armFa: .25, armFb: 1.5, lean: .24, kneeF: 1, kneeB: .9 }, { crouch: 0, armFa: 2.85, armFb: .3, lean: -.16, legF: .12, kneeF: .1, legB: -.15, kneeB: .2, head: -.2 }],
    kick: [{ legF: .95, kneeF: 2.1, lean: -.14, armFa: 1.0, armFb: 2.0, armBa: .1, armBb: 1.9 }, { legF: 1.7, kneeF: -.05, lean: -.4, armFa: 1.1, armFb: 1.9, armBa: -.4, armBb: 1.1 }],
    front: [{ legF: 1.15, kneeF: 2.3, lean: -.16, armBa: .2, armBb: 2 }, { legF: 1.55, kneeF: 0, lean: -.34, armBa: -.3, armBb: 1.3 }],
    high: [{ legF: 1.25, kneeF: 2.3, lean: -.22, armBa: .1, armBb: 1.8 }, { legF: 2.4, kneeF: -.05, lean: -.62, armFa: 1.2, armFb: 1.7, armBa: -.55, armBb: 1, head: -.1 }],
    spin: [{ spin: Math.PI, legF: .9, kneeF: 1.9, lean: -.1 }, { spin: Math.PI * 2, legF: 1.75, kneeF: 0, lean: -.45, armBa: -.45, armBb: 1.1, armFa: 1.3, armFb: 1.4 }],
    low: [{ ...CR, armFa: .6, armFb: 2.2 }, { ...CR, armFa: 1.62, armFb: .04, lean: .42 }],
    sweep: [{ ...CR, legF: .35, kneeF: 1.7, lean: .4, rot: .05 }, { ...CR, legF: 1.5, kneeF: -.05, lean: .5, legB: -.1, kneeB: 2.1, rot: .12, armFa: 1.6, armFb: .6 }],
    airp: [{ legF: 1, kneeF: 2, legB: .4, kneeB: 1.8, armFa: .5, armFb: 2.4 }, { legF: 1, kneeF: 2, legB: .4, kneeB: 1.8, armFa: 1.25, armFb: .05, lean: .25 }],
    airk: [{ legF: 1, kneeF: 2.2, legB: .5, kneeB: 1.9, lean: -.05 }, { legF: 1.15, kneeF: -.05, legB: .45, kneeB: 2, lean: -.3, armFa: 1.1, armFb: 2.1, armBa: .7, armBb: 2.3 }],
    cast: [{ armFa: .2, armFb: 1.7, armBa: .1, armBb: 1.8, lean: -.22, crouch: .25, legB: -.5, kneeF: .7 }, { armFa: 1.57, armFb: .02, armBa: 1.5, armBb: .06, lean: .3, legF: .62, kneeF: .45, legB: -.62, kneeB: .15 }],
    super: [{ armFa: 2.9, armFb: .35, armBa: 2.75, armBb: .45, lean: -.18, crouch: .28, head: -.25 }, { armFa: 1.57, armFb: .02, armBa: 1.5, armBb: .06, lean: .3, legF: .62, kneeF: .4, legB: -.62 }],
  };
  function attackPose(f, t, an, st, ac, rc) {
    const e = t - f.mvT, [w, s] = ANIM[an] || ANIM.jab;
    const base = an === "airp" || an === "airk" ? lerpP(STANCE, { legF: 1, kneeF: 2, legB: .4, kneeB: 1.8 }, 1) : STANCE;
    if (e < st) return lerpP(base, w, easeOut(e / Math.max(1, st)));
    if (e < st + ac) { const k = (e - st) / Math.max(1, ac); return lerpP(w, s, Math.min(1, k * 3.5)); }   // il colpo scatta subito
    return lerpP(s, base, easeIO(Math.min(1, (e - st - ac) / Math.max(1, rc))));
  }
  function pose(f, t) {
    let P;
    const breathe = Math.sin(t / 170);
    switch (f.st) {
      case "idle": P = lerpP(STANCE, { crouch: .1 + breathe * .07, kneeF: .42 + breathe * .1, kneeB: .36 + breathe * .1, armFa: .75 + breathe * .06, armBa: .4 - breathe * .05, dy: 0, lean: .1 + breathe * .02 }, 1);
        if (f.land && t - f.land < 110) P = lerpP(P, CR, .6 * (1 - (t - f.land) / 110)); break;   // atterraggio: piega le ginocchia
      case "walk": { const w = Math.sin(t / 85) * (f.vx * f.dir >= 0 ? 1 : -1), b = Math.abs(Math.cos(t / 85));
        P = lerpP(STANCE, { legF: .3 + w * .5, legB: -.24 - w * .5, kneeF: .5 + Math.max(0, -w) * .9, kneeB: .4 + Math.max(0, w) * .9, dy: -b * 5, armFa: .8 + w * .12, armBa: .4 - w * .1, lean: .14 }, 1); break; }
      case "crouch": P = lerpP(STANCE, CR, 1); break;
      case "jump": { const k = Math.min(1, (t - (f.jt || t)) / 720);
        P = lerpP(STANCE, { legF: 1.1, kneeF: 2.3, legB: .5, kneeB: 2.1, armFa: 1.2, armFb: 1.9, armBa: .9, armBb: 2.1, lean: .1 }, Math.min(1, k * 4));
        if (f.flip) P.rot = easeIO(Math.min(1, k * 1.25)) * Math.PI * 2; break; }   // salto in avanti con capriola
      case "block": P = lerpP(STANCE, { armFa: 1.15, armFb: 1.85, armBa: .95, armBb: 2.0, lean: -.14, head: .15, ...(f.held.D ? CR : {}) }, 1); P.eye = "shut"; break;
      case "hit": { const k = Math.min(1, (t - f.t0) / 90), rec = Math.max(0, Math.min(1, (t - f.t0 - 120) / Math.max(1, f.stunUntil - f.t0 - 120)));
        const hurtP = f.hitH === "low" ? { lean: .45, crouch: .35, head: .3, armFa: .5, armFb: 1.2, armBa: .3, armBb: 1.0 } : f.hitH === "high" ? { lean: -.42, head: -.55, armFa: .3, armFb: .5, armBa: .15, armBb: .4, legF: .45 } : { lean: .4, crouch: .25, head: .25, armFa: .55, armFb: 1.9, armBa: .4, armBb: 2.0 };
        P = lerpP(lerpP(STANCE, hurtP, easeOut(k)), STANCE, onGround(f) ? rec * rec : 0);
        if (!onGround(f)) { P = lerpP(STANCE, { lean: -.5, head: -.5, legF: .7, kneeF: 1.3, legB: .2, kneeB: .8, armFa: 2.8, armFb: .4, armBa: 2.6, armBb: .5 }, 1); P.rot = -Math.min(1.6, (t - f.t0) / 300) * (f.kdNext ? 1 : .35); }
        P.eye = "shut"; break; }
      case "down": { const e = t - f.t0, up = Math.max(0, (e - (f.kdUntil - f.t0) + 260) / 260);   // a terra, poi si rialza
        P = lerpP(STANCE, { rot: -1.5, dy: -42, legF: .6, kneeF: .5, armFa: 2.8, armFb: .3, armBa: 2.2, armBb: .4, lean: -.2 }, 1 - easeIO(Math.min(1, up))); P.eye = up > 0 ? "shut" : "x"; break; }
      case "ko": { const k = Math.min(1, (t - f.t0) / 420); P = lerpP(STANCE, { rot: -1.5, dy: -36, legF: .7, kneeF: .4, armFa: 2.9, armFb: .3, armBa: 2.5, armBb: .4, lean: -.3, head: -.3 }, easeOut(k)); P.eye = "x"; break; }
      case "dodge": { const k = Math.min(1, (t - f.t0) / 340);
        P = f.rollF ? lerpP(STANCE, { ...CR, rot: k * Math.PI * 2, armFa: 1.3, armFb: 2.2, armBa: 1.1, armBb: 2.3, dy: -10 }, 1) : lerpP(STANCE, { lean: -.5, crouch: .45, legF: .9, kneeF: 1.6, kneeB: 1.2, legB: -.5, head: -.2, dy: -Math.sin(k * Math.PI) * 26 }, Math.sin(k * Math.PI) * .9 + .1);
        P.alpha = .7; break; }
      case "cast": P = attackPose(f, t, f.mv && f.mv.sup ? "super" : "cast", f.mv ? f.mv.st : 160, 60, f.mv ? f.mv.rc : 200);
        if (f.mv && t - f.mvT < f.mv.st + 80) P.orb = { col: f.mv.col || f.ch.aura, r: 6 + Math.min(1, (t - f.mvT) / Math.max(1, f.mv.st)) * (f.mv.sup ? 26 : 14) };
        break;
      case "attack": { const m = f.mv; P = attackPose(f, t, m.an, m.st, m.ac, m.rc); P.fist = true;
        if (m.an === "upper" || m.id === "P3" || m.id === "UP") P.dy = -Math.sin(Math.min(1, Math.max(0, (t - f.mvT - m.st) / (m.ac + m.rc))) * Math.PI) * 18;
        P.active = t - f.mvT >= m.st && t - f.mvT < m.st + m.ac; P.an = m.an; break; }
      default: P = { ...STANCE };
    }
    // slancio (dx), allungamento e schiacciamento (sx, sy) come nei cartoni e nelle sale giochi
    P.dx = 0; P.sx = 1; P.sy = 1;
    if (f.st === "attack" || f.st === "cast") {
      const m = f.mv, st = m ? m.st || 160 : 160, ac = m ? m.ac || 80 : 80, e = t - f.mvT, big = f.st === "cast" || (m && (m.kd || m.up));
      if (e < st) { const k = easeOut(e / Math.max(1, st)); P.dx = -7 * k; P.sx = 1 - .06 * k; P.sy = 1 + .05 * k; }
      else { const k = Math.max(0, 1 - (e - st) / (ac + 140)); P.dx = (big ? 20 : 13) * k; P.sx = 1 + (big ? .1 : .07) * k; P.sy = 1 - .06 * k; }
    } else if (f.st === "idle" && f.land && t - f.land < 140) { const k = 1 - (t - f.land) / 140; P.sx = 1 + .12 * k; P.sy = 1 - .14 * k; }
    else if (f.st === "jump" && t - (f.jt || 0) < 130) { const k = 1 - (t - f.jt) / 130; P.sx = 1 - .1 * k; P.sy = 1 + .14 * k; }
    else if (f.st === "hit") { const k = Math.max(0, 1 - (t - f.t0) / 160); P.sx = 1 - .08 * k; P.sy = 1 + .04 * k; P.dx = -10 * k;
      if (rt() < (G.hitstop || 0)) P.dx += (Math.random() - .5) * 9; }   // trema durante il fermo immagine del colpo
    else if (f.st === "idle") P.dy = (P.dy || 0) - Math.abs(Math.sin(t / 170)) * 3;   // molleggia sul posto
    P.eye = P.eye || "fierce";
    return P;
  }
  const toX = x => wr(x - CAMX) * S + W / 2, toY = y => GY - y * S;
  // ------------------------------------------------------------------ sprite
  // La mucca si disegna piccola su una tela sua, poi ogni pixel diventa pieno o vuoto e prende il colore più vicino della sua
  // tavolozza (come i 16 colori per sprite delle schede da sala giochi), col contorno scuro di un pixel. Le pose vanno a scatti,
  // una dozzina al secondo da ferme e il doppio nei colpi, e finché la posa non cambia lo sprite si riusa.
  const HEX = v => (typeof v === "string" ? v : JSON.stringify(v)).match(/#[0-9a-f]{6}\b/gi) || [];
  const LUTS = new Map();
  function lutOf(ch) {
    const k = [ch.id, ch.fur, ch.spots, ch.aura].join(); let T = LUTS.get(k); if (T) return T;
    const src = accHead.toString(), a = src.indexOf(`case "${ch.acc}"`), own = a < 0 ? "" : src.slice(a, src.indexOf('case "', a + 8) < 0 ? undefined : src.indexOf('case "', a + 8));
    const base = [...HEX(LOOK[ch.id] || {}), ...(ch.fur || [FUR, FUR_S]), PINK, PINK_S, HOOF, HOOF_S, ...ch.spots], hi = base.map(c => mix(c, "#ffffff", .45)), lo = base.map(c => mix(c, "#1a1424", .38));
    T = PXL.lut([INK, "#ffffff", ...base, ...hi, ...lo, "#f3e6c6", "#c9b48a", ...HEX(own), ...HEX(accBody.toString()).slice(0, 12), ch.aura, ch.s1.col, ch.s2.col, ch.sup.col, "#e23b3b", "#3a6b2a", "#7dffb0"]);
    LUTS.set(k, T); return T;
  }
  const POOL = {};
  // rende una tela con la mucca e il punto dei piedi (ax, ay); s: pixel per unità, fx: verso e rotazione su sé stessa
  function cowSprite(slot, ch, P, t, s, fx, o = {}) {
    const p = POOL[slot] || (POOL[slot] = { c: PXL.mk(8, 8), k: "" }); if (!p.x) p.x = p.c.getContext("2d", { willReadFrequently: true });
    if (o.key && p.k === o.key) return p; p.k = o.key || "";
    const roll = Math.abs(P.rot || 0) > .2, w = Math.ceil((roll ? 290 : 165) * s), up = Math.ceil((roll ? 300 : 285) * s), dn = Math.ceil((roll ? 270 : 26) * s);
    p.c.width = w * 2; p.c.height = up + dn; p.ax = w; p.ay = up;
    p.x.setTransform(s * fx * (P.sx || 1), 0, 0, s * (P.sy || 1), w, up);
    drawCow(p.x, ch, P, t);
    p.x.setTransform(1, 0, 0, 1, 0, 0);
    PXL.hard(p.x, w * 2, up + dn, { lut: lutOf(ch), ink: "#1a1424", flat: o.flat, dither: o.dither });
    return p;
  }
  // tempo a scatti: la posa cambia a fotogrammi, come negli sprite
  const tick = (f, t) => f.st === "attack" || f.st === "cast" ? f.mvT + Math.floor((t - f.mvT) / 34) * 34 : f.st === "idle" || f.st === "walk" || f.st === "crouch" ? Math.floor(t / 80) * 80 : f.t0 != null && f.st !== "jump" ? f.t0 + Math.floor((t - f.t0) / 42) * 42 : Math.floor(t / 42) * 42;
  const spinX = P => { const c = Math.cos(P.spin || 0); return Math.abs(c) < .2 ? .2 * Math.sign(c || 1) : c; };
  const look = f => G.net && f === mine() ? dress(f.ch) : f.ch;   // online il mantello lo vedi tu, l'altra persona vede la mucca originale
  // sotto la mucca, sulla tela degli effetti: ombra, scie, aure e l'arco bianco del colpo
  function drawUnder(f, t) {
    const P = f._P = pose(f, tick(f, t)), ch = look(f);
    if (f.trail) f.trail.forEach((q, i) => { const k = 1 - (t - q.t) / 170; if (k <= 0) return;
      g.save(); g.globalAlpha = .42 * k; g.translate(toX(q.x), toY(q.y) + (q.P.dy || 0) * S); g.scale(S * q.dir * spinX(q.P), S); drawCow(g, ch, q.P, t, i % 2 ? ch.aura : "#5a6bff"); g.restore(); });
    g.save(); g.translate(toX(f.x) + (P.dx || 0) * f.dir * S, toY(f.y) + (P.dy || 0) * S);
    g.save(); g.translate(0, -(P.dy || 0) * S); g.scale(1, .2); g.fillStyle = "rgba(8,4,18,.55)"; g.beginPath(); g.arc(0, f.y * S / .2, (62 - Math.min(34, f.y / 8)) * S, 0, 6.283); g.fill(); g.restore();
    g.scale(S * f.dir * spinX(P), S);
    if (f.auraUntil > t || f.mirrorUntil > t || f.counterUntil > t || f.shieldUntil > t) {
      g.save(); g.globalAlpha = .34 + Math.sin(t / 70) * .1; g.fillStyle = f.ch.aura; g.beginPath(); g.ellipse(0, -115, 80 + Math.sin(t / 50) * 4, 132, 0, 0, 6.283); g.fill(); g.restore(); }
    if (f.cpu === false && f.meter >= 100) { g.save(); g.globalAlpha = .26 + Math.sin(t / 90) * .1; g.fillStyle = "#ffd36b"; g.beginPath(); g.ellipse(0, -110, 70, 124, 0, 0, 6.283); g.fill(); g.restore(); }
    if (f.slowUntil > t) { g.save(); g.strokeStyle = "#b18cff"; g.lineWidth = 5; g.setLineDash([8, 10]); g.beginPath(); g.arc(0, -120, 90, t / 400, t / 400 + 5); g.stroke(); g.restore(); }
    if (P.active) {
      const hipY = -96 + (P.crouch || 0) * 44; g.save(); g.globalAlpha = .8; g.strokeStyle = "#fff"; g.lineCap = "butt";
      if (/kick|front|high|spin|sweep|airk/.test(P.an)) { const a1 = Math.PI / 2 - (P.legF || 0), a0 = a1 + (P.an === "front" ? .25 : .9);
        g.lineWidth = 18; g.beginPath(); g.arc(12, hipY, 96, a1, a0); g.stroke(); g.lineWidth = 7; g.strokeStyle = "#ffd36b"; g.beginPath(); g.arc(12, hipY, 102, a1, a1 + .5); g.stroke(); }
      else if (P.an === "upper") { g.lineWidth = 16; g.beginPath(); g.arc(10, -150, 70, -1.9, -.3); g.stroke(); }
      else { const y = -172 + (P.crouch || 0) * 44; g.lineWidth = 10; g.beginPath(); g.moveTo(20, y); g.lineTo(78, y); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(30, y - 14); g.lineTo(70, y - 14); g.moveTo(30, y + 14); g.lineTo(70, y + 14); g.stroke(); }
      g.restore();
    }
    if (f.st === "cast" && f.mv && t - f.mvT >= (f.mv.st || 160) && f.ringAt !== f.mvT) { f.ringAt = f.mvT; G.fx.push({ k: "ring", x: f.x, t, dur: f.mv.sup ? 700 : 420, col: f.mv.col || f.ch.aura, big: !!f.mv.sup }); dust(f.x, 6); if (f.mv.sup) G.zk = .12; }
    g.restore();
  }
  // la mucca, sulla tela del mondo a pixel interi
  function drawFighter(f, t, sx, sy) {
    const P = f._P, ch = look(f), s = S * PX, hitF = t - f.flash < 110 ? (Math.floor((t - f.flash) / 38) % 2 ? 0 : "#fff6e0") : 0, tt = tick(f, t);
    const key = [ch.id, ch.fur, ch.aura, f.st, f.mv && f.mv.id, tt, f.t0, f.mvT, f.dir, f.held && f.held.D, s.toFixed(3), hitF, P.eye].join();
    const p = cowSprite("f" + f.slot, ch, P, tt, s, f.dir * spinX(P), { key, flat: hitF, dither: P.alpha < 1 ? 1 : 0 });
    wg.drawImage(p.c, Math.round((toX(f.x) + (P.dx || 0) * f.dir * S) * PX) - p.ax + sx, Math.round((toY(f.y) + (P.dy || 0) * S) * PX) - p.ay + sy);
  }
  function glyph(p, x, y, r) {
    g.save(); g.translate(x, y);
    const rr = r * S;
    if (p.glyph === "apple") { g.rotate(now() / 150); g.fillStyle = "#e23b3b"; g.beginPath(); g.arc(0, 0, rr, 0, 6.283); g.fill(); g.strokeStyle = "#3a6b2a"; g.lineWidth = 3 * S; g.beginPath(); g.moveTo(0, -rr); g.lineTo(rr * .3, -rr * 1.5); g.stroke(); g.fillStyle = "#5a9b3a"; g.beginPath(); g.ellipse(rr * .5, -rr * 1.2, rr * .45, rr * .22, -.5, 0, 6.283); g.fill(); }
    else if (p.glyph === "box") { g.rotate(Date.now() / 140); g.fillStyle = "#d9b27a"; g.strokeStyle = INK; g.lineWidth = 2.5 * S; g.fillRect(-rr, -rr, rr * 2, rr * 2); g.strokeRect(-rr, -rr, rr * 2, rr * 2);
      g.fillStyle = INK; g.font = `${rr}px Georgia,serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 0, 1); }
    else {
      const pl = 1 + Math.sin(now() / 45) * .12; g.scale(pl, pl);
      g.strokeStyle = p.col; g.lineWidth = Math.max(1, 2 * S); g.globalAlpha = .7; g.beginPath(); g.ellipse(0, 0, rr * 1.5, rr * .5, now() / 120, 0, 6.283); g.stroke(); g.globalAlpha = 1;
      const grd = g.createRadialGradient(0, 0, 0, 0, 0, rr * 1.8); grd.addColorStop(0, "#fff"); grd.addColorStop(.35, p.col); grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd; g.beginPath(); g.arc(0, 0, rr * 1.8, 0, 6.283); g.fill();
      if (p.glyph && p.glyph !== "·") { g.fillStyle = "#1d1726"; g.font = `italic ${Math.round(rr * (p.glyph.length > 2 ? .62 : 1))}px "Latin Modern",Georgia,serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.glyph, 0, 1); }
    }
    g.restore();
  }
  // ------------------------------------------------------------------ arene
  // Ogni avversaria combatte nel suo luogo. Piani a parallasse (k: quanto seguono la telecamera; 1 = come le mucche)
  // e un pavimento a scacchi in prospettiva, come nei picchiaduro in 2D con profondità.
  const LX = (x, k) => W / 2 + (x - CAMX) * S * k;
  const LO = (x, k) => { const P = (WORLD + 250) / k, d = x + WORLD / 4 - CAMX; return W / 2 + (d - P * Math.round(d / P)) * S * k; };   // cose uniche (una torre, una casa): tornano a ogni giro
  const HY = () => GY - 40 * S;   // dove il pavimento incontra lo sfondo
  const Y = h => HY() - h * S;
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // ripete fn(x, i) lungo tutto lo schermo per un piano con parallasse k
  const rep = (step, k, fn) => { const hw = W / (2 * S * k); for (let x = Math.floor((CAMX - hw) / step) * step - step; x < CAMX + hw + step; x += step) fn(x, Math.round(x / step)); };
  const box3 = (x, y, w, h, col, side, top, dep = 10) => {   // parallelepipedo visto un po' dall'alto: fronte, lato e tetto
    const d = dep * S;
    g.fillStyle = top; g.beginPath(); g.moveTo(x, y); g.lineTo(x + d, y - d * .6); g.lineTo(x + w + d, y - d * .6); g.lineTo(x + w, y); g.fill();
    g.fillStyle = side; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + d, y - d * .6); g.lineTo(x + w + d, y + h - d * .6); g.lineTo(x + w, y + h); g.fill();
    g.fillStyle = col; g.fillRect(x, y, w, h);
  };
  const sphere = (x, y, r, light, mid, dark) => { const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, light); gr.addColorStop(.6, mid); gr.addColorStop(1, dark); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); };
  const sky = cols => { const gr = g.createLinearGradient(0, 0, 0, HY()); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, W, HY() + 2); };
  function floor(a, b, line) {
    const hy = HY(), kOf = y => 1 + (y - GY) / (90 * S) * .45, rows = 10, bot = H + 4;
    // tutte le piastrelle di un colore in un solo tracciato: due riempimenti invece di uno per piastrella (batteria)
    for (const par of [1, 0]) {
      g.fillStyle = par ? a : b; g.beginPath();
      let y0 = hy;
      for (let i = 1; i <= rows; i++) {
        const y1 = hy + (bot - hy) * Math.pow(i / rows, 1.35), k0 = kOf(y0), k1 = kOf(y1);
        for (let X = Math.floor((CAMX - W / S) / 100) * 100 - 200, j = Math.round(X / 100); X < CAMX + W / S + 200; X += 100, j++) {
          if (((i + j) % 2 + 2) % 2 !== par) continue;
          g.moveTo(LX(X, k0), y0); g.lineTo(LX(X + 100, k0), y0); g.lineTo(LX(X + 100, k1), y1); g.lineTo(LX(X, k1), y1); g.closePath();
        }
        y0 = y1;
      }
      g.fill();
    }
    const fog = g.createLinearGradient(0, hy, 0, hy + 60 * S); fog.addColorStop(0, "rgba(10,6,20,.45)"); fog.addColorStop(1, "rgba(10,6,20,0)"); g.fillStyle = fog; g.fillRect(0, hy, W, 60 * S);
    if (line) { g.fillStyle = line; g.fillRect(0, hy - 1, W, 2); }
  }
  const STAGES = {
    einstein: { name: "Berna, 1905 · l'ufficio brevetti", draw(t) {
      sky(["#2a1a52", "#8a3f6e", "#f0a060"]);
      sphere(LO(300, .05), Y(150), 34 * S, "#fff6d0", "#ffc070", "#f08a50");
      rep(260, .12, (x, i) => { const px = LX(x, .12), h = 150 + hash(i) * 90;   // le Alpi
        g.fillStyle = "#5a4a82"; g.beginPath(); g.moveTo(px - 170 * S, Y(30)); g.lineTo(px, Y(h)); g.lineTo(px + 170 * S, Y(30)); g.fill();
        g.fillStyle = "#463a6a"; g.beginPath(); g.moveTo(px, Y(h)); g.lineTo(px + 170 * S, Y(30)); g.lineTo(px + 40 * S, Y(30)); g.fill();
        g.fillStyle = "#f4eefc"; g.beginPath(); g.moveTo(px - 40 * S, Y(h - 40)); g.lineTo(px, Y(h)); g.lineTo(px + 40 * S, Y(h - 40)); g.lineTo(px + 10 * S, Y(h - 30)); g.fill(); });
      rep(170, .45, (x, i) => { const px = LX(x, .45), h = 110 + hash(i + 7) * 50, w = 140 * S;   // case con i portici
        box3(px, Y(h), w, h * S, "#5a3f5e", "#3e2a44", "#7a4a5a", 14);
        g.fillStyle = "#3a2a40"; for (let a = 0; a < 3; a++) { g.beginPath(); g.ellipse(px + (24 + a * 46) * S, Y(18), 16 * S, 22 * S, 0, 3.14, 6.28); g.fill(); g.fillRect(px + (8 + a * 46) * S, Y(18), 32 * S, 18 * S); }
        g.fillStyle = "#ffd36b"; for (let a = 0; a < 4; a++) for (let r = 0; r < 2; r++) if (hash(i * 9 + a + r * 4) > .35) g.fillRect(px + (14 + a * 32) * S, Y(h - 20 - r * 34), 12 * S, 16 * S); });
      const tx = LO(520, .45);   // la Zytglogge con l'orologio
      box3(tx - 40 * S, Y(250), 80 * S, 250 * S, "#7a5048", "#5a3a36", "#8a5a50", 16);
      g.fillStyle = "#3a5a8a"; g.beginPath(); g.moveTo(tx - 48 * S, Y(250)); g.lineTo(tx, Y(320)); g.lineTo(tx + 56 * S, Y(250)); g.fill();
      sphere(tx, Y(195), 26 * S, "#fffbe8", "#f0d890", "#b08a40");
      g.strokeStyle = "#2a2236"; g.lineWidth = Math.max(1, 3 * S); g.beginPath(); g.moveTo(tx, Y(195)); g.lineTo(tx + Math.sin(t / 900) * 18 * S, Y(195) - Math.cos(t / 900) * 18 * S);
      g.moveTo(tx, Y(195)); g.lineTo(tx + Math.sin(t / 10800) * 12 * S, Y(195) - Math.cos(t / 10800) * 12 * S); g.stroke();
      floor("#7a6e80", "#685c70", "#c79a6a"); } },
    curie: { name: "Parigi · il laboratorio dei Curie", draw(t) {
      sky(["#1a2620", "#24382c", "#2c4234"]);
      rep(300, .25, (x, i) => { const px = LX(x, .25);   // finestre sulla Parigi di notte
        g.fillStyle = "#0e1830"; g.fillRect(px, Y(240), 90 * S, 130 * S); g.fillStyle = "#3a5a8a"; g.fillRect(px + 6 * S, Y(234), 78 * S, 118 * S);
        g.fillStyle = "#fff6d0"; g.fillRect(px + 20 * S, Y(200), 3 * S, 3 * S); g.fillRect(px + 60 * S, Y(160), 3 * S, 3 * S);
        g.fillStyle = "#5a3e2a"; g.fillRect(px + 43 * S, Y(234), 4 * S, 118 * S); g.fillRect(px + 6 * S, Y(176), 78 * S, 4 * S); });
      rep(210, .4, (x, i) => { const px = LX(x, .4);   // scaffali con le fiale che brillano
        for (const sh of [150, 90]) { box3(px, Y(sh), 190 * S, 8 * S, "#6b4a30", "#4a3220", "#8a6040", 8);
          for (let a = 0; a < 4; a++) { const vx = px + (20 + a * 44) * S, on = .55 + .45 * Math.sin(t / 300 + i + a + sh);
            const gl = g.createRadialGradient(vx, Y(sh + 16), 1, vx, Y(sh + 16), 26 * S); gl.addColorStop(0, `rgba(125,255,176,${.5 * on})`); gl.addColorStop(1, "rgba(125,255,176,0)"); g.fillStyle = gl; g.fillRect(vx - 26 * S, Y(sh + 42), 52 * S, 52 * S);
            g.fillStyle = hash(i + a) > .4 ? "#7dffb0" : "#c8e8ff"; g.fillRect(vx - 6 * S, Y(sh + 28), 12 * S, 28 * S); g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(vx - 4 * S, Y(sh + 26), 3 * S, 18 * S); } } });
      rep(480, .75, (x, i) => { const px = LX(x, .75);   // banco con la storta e l'elettrometro
        box3(px, Y(64), 220 * S, 10 * S, "#7a5434", "#5a3c24", "#9a6c44", 18); g.fillStyle = "#4a3220"; g.fillRect(px + 10 * S, Y(54), 10 * S, 54 * S); g.fillRect(px + 200 * S, Y(54), 10 * S, 54 * S);
        sphere(px + 60 * S, Y(84), 18 * S, "#e8fff0", "#7dffb0", "#2a8a5a"); g.fillStyle = "#c8e8ff"; g.fillRect(px + 56 * S, Y(118), 8 * S, 20 * S);
        box3(px + 130 * S, Y(110), 50 * S, 46 * S, "#a07a40", "#7a5a2a", "#c09a5a", 10); sphere(px + 155 * S, Y(124), 8 * S, "#fff", "#d0d0e0", "#707090"); });
      floor("#7a5434", "#68462a", "#3a2818"); } },
    newton: { name: "Woolsthorpe · sotto il melo", draw(t) {
      sky(["#3a7ad0", "#7ab8ec", "#d8eef8"]);
      for (let i = 0; i < 5; i++) { const cx = ((i * 260 + t * .01) % (W + 300)) - 150, cy = Y(220 + (i % 3) * 30);   // nuvole
        g.fillStyle = "#fff"; for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 26], [50, 0, 20]]) { g.beginPath(); g.arc(cx + dx * S, cy + dy * S, r * S, 0, 6.283); g.fill(); }
        g.fillStyle = "#dce8f4"; g.fillRect(cx - 18 * S, cy + 6 * S, 86 * S, 10 * S); }
      rep(380, .18, (x, i) => { g.fillStyle = i % 2 ? "#6aa850" : "#5a9a44"; g.beginPath(); g.ellipse(LX(x, .18), Y(10), 260 * S, (70 + hash(i) * 40) * S, 0, 3.14, 6.28); g.fill(); });
      const hx = LO(160, .5);   // la casa di Woolsthorpe
      box3(hx, Y(130), 200 * S, 130 * S, "#c8b494", "#a8946e", "#d8c4a0", 20);
      g.fillStyle = "#6a6a78"; g.beginPath(); g.moveTo(hx - 10 * S, Y(130)); g.lineTo(hx + 100 * S, Y(180)); g.lineTo(hx + 210 * S, Y(130)); g.fill();
      g.fillStyle = "#3a4a6a"; for (let a = 0; a < 4; a++) g.fillRect(hx + (20 + a * 46) * S, Y(100), 20 * S, 28 * S);
      rep(70, .6, x => { const px = LX(x, .6); g.fillStyle = "#8a6a44"; g.fillRect(px, Y(34), 6 * S, 34 * S); g.fillRect(px - 32 * S, Y(26), 70 * S, 4 * S); });
      const ax = LO(660, .6);   // il melo
      g.fillStyle = "#6a4426"; g.fillRect(ax - 14 * S, Y(150), 28 * S, 150 * S); g.fillStyle = "#4a2e18"; g.fillRect(ax + 6 * S, Y(150), 8 * S, 150 * S);
      for (const [dx, dy, r] of [[-60, 170, 60], [50, 175, 64], [0, 220, 74], [-20, 160, 50]]) { const cx = ax + dx * S, cy = Y(dy); const gr = g.createRadialGradient(cx - r * S * .3, cy - r * S * .4, 2, cx, cy, r * S); gr.addColorStop(0, "#8ad060"); gr.addColorStop(.6, "#4a9a3a"); gr.addColorStop(1, "#2a6a2a"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * S, 0, 6.283); g.fill(); }
      for (let a = 0; a < 9; a++) sphere(ax + (hash(a) - .5) * 180 * S, Y(150 + hash(a + 3) * 110), 7 * S, "#ffb0a0", "#e23b3b", "#8a1a1a");
      const fall = (t % 5200) / 5200; if (fall < .35) sphere(ax + 40 * S, Y(170) + fall / .35 * (HY() - Y(170)), 7 * S, "#ffb0a0", "#e23b3b", "#8a1a1a");   // ogni tanto cade una mela
      floor("#5c9b3e", "#4c8a32", "#3a6a28"); } },
    oppenheimer: { name: "Los Alamos · il deserto di Trinity", draw(t) {
      sky(["#2a2050", "#a85a70", "#f4b070"]);
      rep(520, .1, (x, i) => { const px = LX(x, .1), h = 80 + hash(i) * 60; g.fillStyle = "#8a4a40"; g.beginPath(); g.moveTo(px - 200 * S, Y(0)); g.lineTo(px - 120 * S, Y(h)); g.lineTo(px + 110 * S, Y(h)); g.lineTo(px + 190 * S, Y(0)); g.fill();
        g.fillStyle = "#a85a48"; g.fillRect(px - 120 * S, Y(h), 230 * S, 10 * S); });
      rep(240, .55, (x, i) => { if (hash(i + 2) < .5) return; const px = LX(x, .55); g.fillStyle = "#3a6a3a"; g.fillRect(px, Y(50), 10 * S, 50 * S); g.fillRect(px - 14 * S, Y(36), 14 * S, 6 * S); g.fillRect(px - 14 * S, Y(50), 6 * S, 14 * S); g.fillRect(px + 10 * S, Y(30), 12 * S, 6 * S); g.fillRect(px + 16 * S, Y(42), 6 * S, 12 * S); });
      const bx = LO(240, .5); box3(bx, Y(40), 150 * S, 40 * S, "#8a8478", "#6a6458", "#a8a294", 22); g.fillStyle = "#1a1a20"; g.fillRect(bx + 30 * S, Y(28), 90 * S, 8 * S);
      const tx = LO(760, .5);   // la torre di Trinity con il Gadget
      g.strokeStyle = "#4a3a3a"; g.lineWidth = Math.max(1, 3 * S); g.beginPath();
      g.moveTo(tx - 50 * S, Y(0)); g.lineTo(tx - 16 * S, Y(250)); g.moveTo(tx + 50 * S, Y(0)); g.lineTo(tx + 16 * S, Y(250));
      for (let a = 0; a < 8; a++) { const y0 = a * 31, y1 = y0 + 31, w0 = 50 - y0 * .136, w1 = 50 - y1 * .136; g.moveTo(tx - w0 * S, Y(y0)); g.lineTo(tx + w1 * S, Y(y1)); g.moveTo(tx + w0 * S, Y(y0)); g.lineTo(tx - w1 * S, Y(y1)); }
      g.stroke(); box3(tx - 26 * S, Y(268), 52 * S, 18 * S, "#6a5a50", "#4a3e38", "#8a7a6a", 8);
      sphere(tx, Y(284), 16 * S, "#d0d0e0", "#7a7a90", "#2a2a3a");
      floor("#d8a070", "#c89060", "#a87048"); } },
    tesla: { name: "Wardenclyffe · la torre di Tesla", draw(t) {
      sky(["#05060f", "#121838", "#2a2f5a"]);
      if (t % 4300 < 90) { g.fillStyle = "rgba(200,220,255,.35)"; g.fillRect(0, 0, W, HY()); }   // lampi lontani
      rep(160, .05, (x, i) => { g.fillStyle = "#1a1e3a"; g.beginPath(); g.ellipse(LX(x, .05), Y(240 + hash(i) * 40), 120 * S, 30 * S, 0, 0, 6.283); g.fill(); });
      rep(90, .25, (x, i) => { const px = LX(x, .25), h = 60 + hash(i) * 50; g.fillStyle = "#0c1024"; g.beginPath(); g.moveTo(px - 30 * S, Y(0)); g.lineTo(px, Y(h)); g.lineTo(px + 30 * S, Y(0)); g.fill(); });
      const bx = LO(220, .5); box3(bx, Y(90), 170 * S, 90 * S, "#6a3a30", "#4a2820", "#8a4a3a", 18);
      g.fillStyle = "#ffd36b"; for (let a = 0; a < 3; a++) { g.beginPath(); g.ellipse(bx + (34 + a * 50) * S, Y(56), 12 * S, 16 * S, 0, 3.14, 6.28); g.fill(); g.fillRect(bx + (22 + a * 50) * S, Y(56), 24 * S, 20 * S); }
      const tx = LO(600, .5);   // la torre e la cupola
      g.strokeStyle = "#5a5a70"; g.lineWidth = Math.max(1, 3 * S); g.beginPath(); g.moveTo(tx - 46 * S, Y(0)); g.lineTo(tx - 14 * S, Y(260)); g.moveTo(tx + 46 * S, Y(0)); g.lineTo(tx + 14 * S, Y(260));
      for (let a = 0; a < 9; a++) { const y0 = a * 29, y1 = y0 + 29, w0 = 46 - y0 * .123, w1 = 46 - y1 * .123; g.moveTo(tx - w0 * S, Y(y0)); g.lineTo(tx + w1 * S, Y(y1)); g.moveTo(tx + w0 * S, Y(y0)); g.lineTo(tx - w1 * S, Y(y1)); }
      g.stroke();
      const gr = g.createRadialGradient(tx - 20 * S, Y(290), 2, tx, Y(270), 60 * S); gr.addColorStop(0, "#c8d0e8"); gr.addColorStop(.6, "#6a7090"); gr.addColorStop(1, "#2a2e48"); g.fillStyle = gr; g.beginPath(); g.ellipse(tx, Y(262), 60 * S, 34 * S, 0, 3.14, 6.28); g.fill();
      if (Math.random() < .5) { g.strokeStyle = "#9fd0ff"; g.lineWidth = Math.max(1, 2 * S); g.beginPath(); let x = tx + (Math.random() - .5) * 80 * S, y = Y(270); g.moveTo(x, y); for (let a = 0; a < 6; a++) { x += (Math.random() - .5) * 40 * S; y -= 14 * S; g.lineTo(x, y); } g.stroke(); }
      floor("#2a2f48", "#22263a", "#6a7aa8"); } },
    noether: { name: "Gottinga · l'aula di matematica", draw(t) {
      sky(["#d8c8a8", "#e8dcc0", "#cdb894"]);
      const F = ["∂L/∂q̇", "δS = 0", "jᵘ", "∂ᵤ jᵘ = 0", "E = const", "p = const", "L = T − V", "dQ/dt = 0"];
      rep(360, .35, (x, i) => { const px = LX(x, .35);   // lavagne con le formule
        box3(px, Y(230), 260 * S, 140 * S, "#2c4a3a", "#1e3428", "#6b4a30", 6); g.strokeStyle = "#6b4a30"; g.lineWidth = Math.max(1, 5 * S); g.strokeRect(px, Y(230), 260 * S, 140 * S);
        g.fillStyle = "rgba(240,240,230,.85)"; g.font = `italic ${Math.max(6, Math.round(18 * S))}px Georgia,serif`; g.textBaseline = "top";
        for (let r = 0; r < 3; r++) g.fillText(F[((i * 3 + r) % F.length + F.length) % F.length], px + (16 + r * 20) * S, Y(214 - r * 40));
        g.fillStyle = "#b8a080"; g.fillRect(px + 280 * S, Y(250), 30 * S, 250 * S); g.fillStyle = "#a08868"; g.fillRect(px + 302 * S, Y(250), 8 * S, 250 * S); });
      const lx = LO(500, .8); box3(lx - 50 * S, Y(80), 100 * S, 80 * S, "#7a5434", "#5a3c24", "#9a6c44", 20);
      g.fillStyle = "#f4efe6"; g.fillRect(lx - 30 * S, Y(92), 50 * S, 8 * S);
      floor("#9a6a3a", "#86592f", "#5a3a1e"); } },
    schrodinger: { name: "Vienna · la scatola del gatto", draw(t) {
      sky(["#0e0820", "#1e1238", "#2e1a4e"]);
      g.strokeStyle = "#b18cff"; g.lineWidth = Math.max(1, 3 * S); g.beginPath();   // la funzione d'onda al neon
      for (let sx = 0; sx <= W; sx += 4) { const wx = (sx - W / 2) / (S * .3) + CAMX * .3, y = Y(200) + Math.sin(wx / 40 + t / 500) * 30 * S * Math.cos(wx / 300); sx ? g.lineTo(sx, y) : g.moveTo(sx, y); }
      g.stroke(); g.strokeStyle = "rgba(177,140,255,.3)"; g.lineWidth = Math.max(2, 9 * S); g.stroke();
      rep(240, .35, (x, i) => { const px = LX(x, .35); g.fillStyle = "#24163e"; g.fillRect(px, Y(260), 14 * S, 260 * S); g.fillStyle = "#ffd36b"; sphere(px + 7 * S, Y(150), 6 * S, "#fff6d0", "#ffd36b", "#a07a20"); });
      const bx = LO(520, .6);   // la scatola gigante: gli occhi del gatto si accendono e si spengono (vivo o morto?)
      box3(bx - 110 * S, Y(170), 220 * S, 170 * S, "#a07a48", "#7a5a32", "#c09a64", 40);
      g.strokeStyle = "#5a3e22"; g.lineWidth = Math.max(1, 3 * S); g.strokeRect(bx - 110 * S, Y(170), 220 * S, 170 * S); g.beginPath(); g.moveTo(bx - 110 * S, Y(170)); g.lineTo(bx + 110 * S, Y(0)); g.moveTo(bx + 110 * S, Y(170)); g.lineTo(bx - 110 * S, Y(0)); g.stroke();
      g.fillStyle = "#1a0e10"; g.fillRect(bx - 40 * S, Y(110), 80 * S, 36 * S);
      if (Math.sin(t / 900) > -.2) { g.fillStyle = "#c8ff6b"; g.fillRect(bx - 24 * S, Y(98), 12 * S, 8 * S); g.fillRect(bx + 12 * S, Y(98), 12 * S, 8 * S); g.fillStyle = "#1a0e10"; g.fillRect(bx - 19 * S, Y(98), 3 * S, 8 * S); g.fillRect(bx + 17 * S, Y(98), 3 * S, 8 * S); }
      const cx = LO(300, .6); box3(cx, Y(60), 60 * S, 60 * S, "#4a4a5a", "#32323e", "#6a6a7a", 10); sphere(cx + 30 * S, Y(36), 14 * S, "#fffbe8", "#e8e0c8", "#8a8470");
      g.strokeStyle = "#c0392b"; g.beginPath(); g.moveTo(cx + 30 * S, Y(36)); g.lineTo(cx + 30 * S + Math.sin(t / 120) * 10 * S, Y(46)); g.stroke();
      floor("#e8e0f0", "#2a2236", "#b18cff"); } },
    meitner: { name: "L'acceleratore di particelle", draw(t) {
      sky(["#141a28", "#222c40", "#2a3448"]);
      rep(260, .4, (x, i) => { const px = LX(x, .4);   // archi del tunnel con le luci
        g.strokeStyle = "#4a5468"; g.lineWidth = Math.max(2, 16 * S); g.beginPath(); g.ellipse(px, Y(0), 150 * S, 280 * S, 0, 3.14, 6.28); g.stroke();
        sphere(px, Y(260), 8 * S, "#fffbe0", "#ffd36b", "#a07a20"); });
      const tg = g.createLinearGradient(0, Y(110), 0, Y(40));   // il tubo dei magneti, lungo tutto il tunnel
      tg.addColorStop(0, "#8ab0ff"); tg.addColorStop(.35, "#3a6ad0"); tg.addColorStop(1, "#14306a"); g.fillStyle = tg; g.fillRect(0, Y(110), W, 70 * S);
      rep(200, .75, (x, i) => { const px = LX(x, .75); g.fillStyle = "#ffd36b"; g.fillRect(px, Y(112), 10 * S, 74 * S); g.fillStyle = "#c8c8d8"; g.fillRect(px + 80 * S, Y(40), 14 * S, 40 * S); });
      const run = ((t / 4) % (W + 200)) - 100; g.fillStyle = "#fff"; g.fillRect(run, Y(78), 6 * S, 4 * S); g.fillStyle = "rgba(159,208,255,.5)"; g.fillRect(run - 40 * S, Y(78), 40 * S, 4 * S);   // un fascio che corre
      floor("#5a6070", "#4c5262", "#ffd36b"); } }
  };
  let arC = null, arK = "";
  // tavolozza di ogni arena: i suoi colori più le sfumature del cielo; i passaggi fra due colori si fanno con la retinatura
  const SLUT = new Map();
  function stageLut(id, src) {
    let T = SLUT.get(id); if (T) return T;
    const L = HEX(src), out = [...L, "#ffffff", "#0b0716"];
    for (const m of src.matchAll(/sky\(\[([^\]]+)\]/g)) { const c = HEX(m[1]); for (let i = 0; i + 1 < c.length; i++) for (const k of [.2, .4, .6, .8]) out.push(mix(c[i], c[i + 1], k)); }
    for (const c of HEX((src.match(/floor\([^)]*\)/) || [""])[0])) out.push(mix(c, "#0a0614", .25), mix(c, "#0a0614", .42));
    T = PXL.lut(out); SLUT.set(id, T); return T;
  }
  function background(t) {
    const av = kv("arena"); if (av) {   // arena della collezione: cielo dipinto una volta sola e pavimento nei suoi colori
      const k = [cv.width, cv.height, av.k, av.c].join(); if (k !== arK) { arK = k; arC = arC || PXL.mk(8, 8); arC.width = cv.width; arC.height = cv.height; KX.sky(arC.getContext("2d"), cv.width, cv.height, av, 9); }
      g.drawImage(arC, 0, 0, cv.width / PX, cv.height / PX); floor(...av.f); return null;
    }
    const id = (G && G.ladder[G.stage] || CH[0]).id, st = STAGES[id] || STAGES.einstein;
    st.draw(t); return stageLut(id, st.draw.toString());
  }
  // ------------------------------------------------------------------ scritte e barre in stile sala giochi
  const px = v => Math.max(1, Math.round(v * D)) / D;   // grandezza di un pixel delle scritte: sempre un numero intero di punti
  const fit = (str, w, want) => { const m = PXL.width(str); let v = px(want); while (m * v > w && v > 1 / D) v = Math.max(1 / D, v - 1 / D); return v; };
  const T5 = (str, x, y, o) => PXL.text(hg, str, x, y, o);
  function bars(t) {
    const g = hg, small = W < 700, u = px(small ? 1.4 : 2.4), top = SAFE + 54, pad = small ? 10 : 18, cw = small ? 60 : 92, w = Math.floor((W - pad * 2 - cw) / 2);
    const box4 = (x, y, w, h) => { g.fillStyle = "#0a0612"; g.fillRect(x - u * 2, y - u * 2, w + u * 4, h + u * 4); g.fillStyle = "#f4efe6"; g.fillRect(x - u, y - u, w + u * 2, h + u * 2); g.fillStyle = "#4a0f1e"; g.fillRect(x, y, w, h); };
    const bar = (f, x, flip, top, hb, dots) => {
      g.globalAlpha = f.st === "ko" && G.roster ? .5 : 1; box4(x, top, w, hb);
      const k = f.hp / 1000, gk = f.ghost ?? k; f.ghost = gk > k ? gk - .004 : k;
      const seg = (v, a, b) => { const n = Math.round(w * v / u) * u, bx = flip ? x + w - n : x; g.fillStyle = a; g.fillRect(bx, top, n, hb); g.fillStyle = b; g.fillRect(bx, top + Math.round(hb / u * .62) * u, n, hb - Math.round(hb / u * .62) * u); };
      seg(gk, "#ff5a4a", "#c8322e"); seg(k, k < .25 && Math.floor(t / 160) % 2 ? "#ffb02e" : "#ffe14a", k < .25 ? "#e06a1a" : "#f0a81e"); g.fillStyle = "rgba(255,255,255,.75)"; const hn = Math.round(w * k / u) * u; g.fillRect(flip ? x + w - hn : x, top, hn, u);
      // energia per la Super: quattro tacche
      const m = f.meter / 100, my = top + hb + u * 4, mw = Math.round(w * .6), mh = u * 3, mx = flip ? x + w - mw : x; g.fillStyle = "#0a0612"; g.fillRect(mx - u, my - u, mw + u * 2, mh + u * 2); g.fillStyle = "#1d2a5a"; g.fillRect(mx, my, mw, mh);
      g.fillStyle = m >= 1 ? (Math.floor(t / 90) % 2 ? "#ffffff" : "#6be0ff") : "#3a9bff"; const mm = Math.round(mw * m / u) * u; g.fillRect(flip ? mx + mw - mm : mx, my, mm, mh); g.fillStyle = "#0a0612"; for (let i = 1; i < 4; i++) g.fillRect(Math.round(mx + mw * i / 4), my, u, mh);
      const nm = ((f.pname ? f.pname + " · " + f.ch.name.split(" ").pop() : f.ch.name) + (G.roster && f.cpu ? " · bot" : "")).toUpperCase(), ts = fit(nm, w - (dots ? 34 : 0), small ? 1.4 : 2), ny = my + mh + u * 3;
      T5(nm, flip ? x + w : x, ny, { s: ts, a: flip ? "r" : "l", c: f === mine() ? "#ffe14a" : "#ffffff" }); g.globalAlpha = 1;
      if (dots) for (let i = 0; i < G.wins[f.tm]; i++) { const sx = PXL.width(nm, ts) + ts * (4 + i * 8); T5("★", flip ? x + w - sx : x + sx, ny, { s: ts, a: flip ? "r" : "l", c: "#ffe14a", c2: "#f07a1e" }); }
    };
    const hb = px(small ? 11 : 17);
    if (G.roster) {   // 2 contro 2: due barre più sottili per lato
      const h2 = px(small ? 7 : 11), st = h2 + (small ? 30 : 44);
      bar(G.F[0], pad, false, top, h2, true); bar(G.F[1], pad, false, top + st, h2, false);
      bar(G.F[2], W - pad - w, true, top, h2, true); bar(G.F[3], W - pad - w, true, top + st, h2, false);
    } else { bar(G.A, pad, false, top, hb, true); bar(G.B, W - pad - w, true, top, hb, true); }
    const n = Math.max(0, Math.ceil(G.timer)), ts = px(small ? 3.4 : 5); T5(String(n).padStart(2, "0"), W / 2, top - u * 3, { s: ts, a: "c", c: n < 10 && Math.floor(t / 200) % 2 ? "#ff5a4a" : "#fff6c8", c2: n < 10 ? "#ff5a4a" : "#ffb02e" });
    const sub = G.roster ? "2 VS 2" : G.net ? "ONLINE" : `${G.stage + 1}/${G.ladder.length}`, s2 = px(small ? 1 : 1.6), sy = top - u * 3 + ts * 9 + 3;
    T5(sub, W / 2, sy, { s: s2, a: "c", c: "#b9e0ff" }); if (!G.net) T5(String(G.score), W / 2, sy + s2 * 10, { s: s2, a: "c", c: "#ffffff" });
    if (H > W * 1.1) {   // in verticale c'è spazio sopra l'arena: il suo nome
      const [a, b] = STAGES[G.ladder[G.stage].id].name.toUpperCase().split(" · "), y = top + (G.roster ? 104 : 78);
      T5(a, W / 2, y, { s: fit(a, W - 40, 2), a: "c", c: "#ffffff", c2: "#cdb6ff" }); if (b) T5(b, W / 2, y + 22, { s: fit(b, W - 40, 1.34), a: "c", c: "#ffb98a" });
    }
  }
  function drawFx(t) {
    for (const tr of G.traps) { const x = toX(tr.x), y = toY(0); g.fillStyle = "#3a3550"; g.fillRect(x - 8 * S, y - 46 * S, 16 * S, 46 * S); g.strokeStyle = tr.col; g.lineWidth = 2;
      for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x, y - (10 + i * 8) * S, 14 * S, 4 * S, 0, 0, 6.283); g.stroke(); }
      g.fillStyle = tr.col; g.beginPath(); g.arc(x, y - 52 * S, 8 * S, 0, 6.283); g.fill();
      if (Math.random() < .3) { g.beginPath(); g.moveTo(x, y - 52 * S); g.lineTo(x + (Math.random() - .5) * 50 * S, y - (60 + Math.random() * 30) * S); g.stroke(); } }
    for (const c of G.clouds) { const k = 1 - (t - c.t) / (c.until - c.t); g.save(); g.globalAlpha = .35 * k + .1;
      for (let i = 0; i < 6; i++) { g.fillStyle = c.col; g.beginPath(); g.arc(toX(c.x + Math.sin(t / 400 + i) * 70), toY(40 + (i % 3) * 30), (40 + i * 6) * S, 0, 6.283); g.fill(); } g.restore(); }
    for (const e of G.fx) {
      const k = (t - e.t) / e.dur; if (k < 0 || k > 1) continue;   // chi è ospite riceve effetti appena finiti o non ancora partiti
      g.save();
      if (e.k === "dust") {   // nuvoletta di polvere che si allarga e sale
        if (k < 0) { g.restore(); continue; }
        const x = toX(e.x + e.vx * k * .5), y = toY(8 + k * 26), r = e.r * S * (.6 + k * 1.2);
        g.globalAlpha = .5 * (1 - k); g.fillStyle = "#e8dccb"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
        g.fillStyle = "rgba(120,100,80,.35)"; g.beginPath(); g.arc(x + r * .2, y + r * .25, r * .8, 0, 6.283); g.fill();
      } else if (e.k === "ring") {   // onda d'urto sul pavimento
        const x = toX(e.x), y = toY(0), r = (e.big ? 260 : 150) * S * easeOut(Math.min(1, k));
        g.globalAlpha = 1 - k; g.strokeStyle = e.col; g.lineWidth = (e.big ? 10 : 6) * S * (1 - k) + 1;
        g.beginPath(); g.ellipse(x, y, r, r * .2, 0, 0, 6.283); g.stroke();
        g.globalAlpha = (1 - k) * .5; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * .7, r * .14, 0, 0, 6.283); g.stroke();
      } else if (e.k === "spark") {   // scintilla a stella all'impatto, come nelle sale giochi
        const x = toX(e.x), y = toY(e.y), r = (e.big ? 46 : 32) * S * (.5 + easeOut(Math.min(1, k * 1.6)));
        g.globalAlpha = 1 - k * k; g.translate(x, y); g.rotate(e.t % 7);
        for (const [rr, col] of [[r, e.col], [r * .55, "#fff"]]) { g.fillStyle = col; g.beginPath();
          for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, d = i % 2 ? rr * .32 : rr * (i % 4 ? .75 : 1); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.fill(); }
      }
      else if (e.k === "bspark") { const x = toX(e.x), y = toY(e.y); g.globalAlpha = 1 - k; g.strokeStyle = e.col; g.lineWidth = Math.max(2, 5 * S);
        g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + .52, d = (24 + k * 20) * S; g.lineTo(x + Math.cos(a) * d * .6, y + Math.sin(a) * d); } g.closePath(); g.stroke(); }
      else if (e.k === "boom") { g.globalAlpha = 1 - k; g.fillStyle = e.col; g.beginPath(); g.arc(toX(e.x), toY(e.y), e.r * S * (.4 + k), 0, 6.283); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(toX(e.x), toY(e.y), e.r * S * .4 * (1 - k), 0, 6.283); g.fill(); }
      else if (e.k === "ring") { g.globalAlpha = 1 - k; g.strokeStyle = e.col; g.lineWidth = 5; g.beginPath(); g.ellipse(toX(e.x), toY(e.y), (40 + k * 120) * S, (60 + k * 160) * S, 0, 0, 6.283); g.stroke(); }
      else if (e.k === "bolt" || e.k === "strike") {
        g.globalAlpha = 1 - k; g.strokeStyle = e.col; g.lineWidth = 4; g.shadowColor = e.col; g.shadowBlur = TOUCH ? 0 : 16; g.beginPath();
        if (e.k === "bolt") { const n = 10; const bx = toX(e.x0); g.moveTo(bx, toY(e.y)); for (let i = 1; i <= n; i++) g.lineTo(bx + (e.x1 - e.x0) * S * i / n, toY(e.y + (Math.random() - .5) * 40)); }
        else { g.moveTo(toX(e.x) + 30, 0); for (let i = 1; i <= 8; i++) g.lineTo(toX(e.x) + (Math.random() - .5) * 40, GY * i / 8); }
        g.stroke(); g.lineWidth = 1.5; g.strokeStyle = "#fff"; g.stroke();
      }
      else if (e.k === "wave") { const r = k * 900 * S; g.globalAlpha = 1 - k; g.strokeStyle = e.col; g.lineWidth = 8; for (const rr of [r, r * .8, r * .6]) { g.beginPath(); g.ellipse(toX(e.x), toY(110), rr, rr * .5, 0, 0, 6.283); g.stroke(); } }
      else if (e.k === "ghost" || e.k === "clone") {
        const x = e.k === "ghost" ? e.x : e.x0 + (e.x1 - e.x0) * k;
        g.globalAlpha = .5 * (1 - (e.k === "ghost" ? k : 0)); g.translate(toX(x), toY(0)); g.scale(S * (e.k === "clone" ? e.d : e.who.dir), S);
        drawCow(g, e.who.ch, lerpP(STANCE, ANIM.cast[1], 1), t, e.col);
      }
      else if (e.k === "trail") { const f = e.who; g.globalAlpha = .35 * (1 - k); g.fillStyle = e.col; g.fillRect(toX(f.x) - f.dir * 140 * S, toY(180), f.dir * 120 * S, 150 * S); }
      g.restore();
    }
    for (const p of G.proj) glyph(p, toX(p.x), toY(p.y), p.r);
    for (const p of G.parts) { const k = 1 - (t - p.t) / p.life; g.globalAlpha = k; g.fillStyle = p.col; g.fillRect(toX(p.x) - 2, toY(p.y) - 2, 4, 4); }
    g.globalAlpha = 1;
    // bomba atomica: la bomba cade, poi il fungo
    if (G.nuke) {
      const n = G.nuke, e = t - n.t, x = toX(n.x);
      if (e < 650) { const y = (e / 650) * GY; g.fillStyle = "#3a3550"; g.beginPath(); g.ellipse(x, y - 30, 14 * S + 6, 30 * S + 10, 0, 0, 6.283); g.fill(); g.fillStyle = "#ffd36b"; g.fillRect(x - 10, y - 70 * S - 20, 20, 12); }
      else if (e < 3200) {
        const k = Math.min(1, (e - 650) / 900), fade = 1 - Math.max(0, (e - 2400) / 800);
        g.save(); g.globalAlpha = fade;
        const stemH = 260 * S * k, capR = (60 + 110 * k) * S;
        const gr = g.createLinearGradient(0, GY - stemH - capR, 0, GY); gr.addColorStop(0, "#fff0be"); gr.addColorStop(.4, "#ff9a5c"); gr.addColorStop(1, "#7a1424");
        g.fillStyle = gr; g.beginPath(); g.moveTo(x - 30 * S, GY); g.quadraticCurveTo(x - 20 * S, GY - stemH * .6, x - 26 * S, GY - stemH); g.lineTo(x + 26 * S, GY - stemH); g.quadraticCurveTo(x + 20 * S, GY - stemH * .6, x + 30 * S, GY); g.fill();
        g.beginPath(); g.ellipse(x, GY - stemH - capR * .3, capR * 1.3, capR * .75, 0, 0, 6.283); g.fill();
        g.fillStyle = "rgba(255,240,190,.55)"; g.beginPath(); g.ellipse(x, GY - stemH * .45, capR * .9, capR * .22, 0, 0, 6.283); g.fill();
        g.fillStyle = "rgba(255,154,92,.5)"; g.beginPath(); g.ellipse(x, GY, capR * 2, 18 * S, 0, 0, 6.283); g.fill();
        g.restore();
      } else G.nuke = null;
    }
  }
  function floatTxt(t) {   // scritte volanti, sulla tela nitida
    for (const x of G.txt) { const k = (t - x.t) / 900; hg.globalAlpha = k > .7 ? 1 - (k - .7) / .3 : 1; T5(String(x.s).toUpperCase(), toX(x.x), toY(x.y + k * 40) - 6, { s: px(x.big ? 2.7 : W < 700 ? 1.4 : 2), a: "c", c: x.col }); }
    hg.globalAlpha = 1;
  }
  // quando si può continuare la combo i tasti giusti si illuminano; ogni tanto compare una combo consigliata
  const kbP = box.querySelector('.kb[data-k="P"]'), kbK = box.querySelector('.kb[data-k="K"]');
  const nm = k => k === "P" ? "Pugno" : "Calcio";
  function hints(t) {
    const A = mine(), g = hg; let now2 = null;
    if (G.phase === "fight" && A.st === "attack" && A.mv) {
      const m = A.mv, e = t - A.mvT, keys = m.next && (A.hitDone || e >= m.st + m.ac) && e < m.st + m.ac + m.rc ? Object.keys(m.next) : [];
      const sp = A.hitDone && !m.air && m.id !== "dash";
      if (keys.length || sp) now2 = { keys, sp };
    }
    kbP.classList.toggle("hint", !!now2 && (now2.keys.includes("P") || now2.sp)); kbK.classList.toggle("hint", !!now2 && now2.keys.includes("K"));
    let msg = null, col = "#ffd36b";
    if (now2) { msg = "Adesso: " + (now2.keys.length ? now2.keys.map(nm).join(" o ") : "") + (now2.sp ? (now2.keys.length ? " · oppure " : "") + (TOUCH ? "← → Pugno" : "↓ → Pugno") : ""); G.lastHint = t; }
    else if (G.phase === "fight") {
      if (!G.tip || t - G.tip.t > 3400) { G.tip = null;
        if (t - (G.lastTip || G.t0) > 7500 && (A.st === "idle" || A.st === "walk")) {
          const ch = A.ch, L = A.meter >= 100 ? ["Barra gialla piena: tocca Super!"] : ["Pugno · Pugno · Pugno: montante che lancia in aria", "Pugno · Pugno · Calcio: calcio rotante che butta a terra", "Calcio · Calcio: doppio calcio",
            "→ Calcio: calcio che spinge via", `${TOUCH ? "←" : "↓"} → Pugno: ${ch.s1.name}`, `← → Calcio: ${ch.s2.name}`, `Pugno e subito ${TOUCH ? "←" : "↓"} → Pugno: colpo più mossa speciale`, ...(TOUCH ? [] : ["↓ Calcio: spazzata, si para solo abbassati"]), "Schiva quando l'avversaria carica un colpo"];
          G.tip = { s: L[Math.floor(Math.random() * L.length)], t }; G.lastTip = t;
        } }
      if (G.tip) { msg = "Prova: " + G.tip.s; col = "#efeaf8"; }
    }
    if (!msg) return;
    const k = G.tip && !now2 ? Math.min(1, (t - G.tip.t) / 200, (3400 - (t - G.tip.t)) / 300) : 1;
    const y = SAFE + 52 + (H > W * 1.1 ? 124 : 66);
    g.save(); g.globalAlpha = Math.max(0, k); g.font = `500 ${W < 500 ? 11.5 : 13}px "Geist",system-ui,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = Math.min(W - 24, g.measureText(msg).width + 26);
    g.fillStyle = "rgba(20,10,36,.78)"; g.beginPath(); g.roundRect(W / 2 - w / 2, y - 14, w, 28, 14); g.fill();
    g.strokeStyle = now2 ? "#ffd36b" : "rgba(196,168,255,.4)"; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = col; g.fillText(msg, W / 2, y + 1, W - 40); g.restore();
  }
  function comboHud(t) {
    const c = G.comboShow; if (!c) return; const e = t - c.t; if (e > 1100) { G.comboShow = null; return; }
    const x = c.side ? W - 16 : 16, y = SAFE + (W < 700 ? 128 : 150), big = px((W < 700 ? 4 : 6) * (e < 90 ? 1.35 : 1)), a = c.side ? "r" : "l";
    if (e > 900 && Math.floor(e / 50) % 2) return;
    const w = T5(String(c.n), x, y, { s: big, a, c: "#fff6c8", c2: "#ff9a1e" });
    T5(c.n > 4 ? "COLPI!!" : "COLPI!", c.side ? x - w - 8 : x + w + 8, y + big * 3, { s: px(W < 700 ? 1.6 : 2.4), a, c: "#ffffff", c2: "#ff7a5a" });
  }
  function banner(t) {
    const g = hg, b = G.banner; if (!b) return;
    const e = t - b.t, dur = b.sup ? 1300 : b.small ? 700 : 1500; if (e > dur) { G.banner = null; return; }
    if (e > dur - 220 && Math.floor(e / 45) % 2) return;   // sparisce lampeggiando
    const k = Math.min(1, e / 160), low = c => mix(/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#ffd36b", "#c8321e", .5), A = String(b.a).toUpperCase();
    g.save();
    if (b.sup) {   // Super: schermo scurito, la mucca entra di lato e il nome della mossa
      g.fillStyle = "rgba(5,3,12,.6)"; g.fillRect(0, 0, W, H);
      const bt = Math.round(H * .34), bh = Math.round(H * .32), z = px(W < 700 ? 2 : 3);
      g.fillStyle = "#160a30"; g.fillRect(0, bt, W, bh); g.beginPath(); g.rect(0, bt, W, bh); g.clip();
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 3 ? "#2e1a5e" : b.col; const hh = z * (1 + i % 2), v = 1.1 + (i * 7 % 5) * .3; g.fillRect(W + 240 - ((e * v + i * 173) % (W + 480)), bt + Math.floor((i * 37 % 97) / 97 * bh / z) * z, 120 + (i * 53 % 160), hh); }
      if (b.who) { const p = cowSprite("ban", b.who.ch, lerpP(STANCE, ANIM.super[0], 1), Math.floor(e / 80) * 80, bh / 150 / z, 1, { key: "ban" + b.who.ch.id + b.a + Math.floor(e / 80) + z }), dw = p.c.width * z, dh = p.c.height * z;
        g.imageSmoothingEnabled = false; g.drawImage(p.c, Math.round(W * .2 - p.ax * z - (1 - easeOut(k)) * W * .5), bt + bh * 1.86 - p.ay * z, dw, dh); }
      g.fillStyle = b.col; g.fillRect(0, bt, W, z); g.fillRect(0, bt + bh - z, W, z);
      const x0 = W * .4, L = PXL.wrap(A, W * .57, px(W < 700 ? 2 : 4)), ts = fit(L.reduce((m, l) => PXL.width(l) > PXL.width(m) ? l : m, ""), W * .57, W < 700 ? 2.7 : 6);
      L.forEach((l, i) => T5(l, x0 + (1 - k) * 90, bt + bh / 2 - L.length * ts * 5 + i * ts * 10, { s: ts, c: "#ffffff", c2: b.col }));
      T5(String(b.b).toUpperCase(), x0, bt + bh / 2 + L.length * ts * 5 + 6, { s: fit(String(b.b), W * .55, W < 700 ? 1.4 : 2), c: "#ffe14a" });
    } else if (b.small) {
      const ts = fit(A, W * .8, W < 700 ? 2 : 3), hw = PXL.width(A, ts) / 2 + 6; T5(A, Math.max(hw, Math.min(W - hw, toX(b.who.x))), toY(310), { s: ts, a: "c", c: "#ffffff", c2: b.col || "#ffd36b" });
    } else {
      const ts = fit(A, W * .86, (b.big ? 13 : 9) * (W < 700 ? .72 : 1) * (e < 70 ? 1.3 : 1)), y = (SAFE + GY) / 2 - ts * 6;
      T5(A, W / 2, y, { s: ts, a: "c", c: "#fff6c8", c2: low(b.col) }); if (b.b && e > 260) T5(String(b.b).toUpperCase(), W / 2, y + ts * 11, { s: fit(b.b, W * .8, W < 700 ? 2.7 : 4), a: "c", c: "#ffffff", c2: "#6be0ff" });
    }
    g.restore();
  }

  // ------------------------------------------------------------------ ciclo
  function frame(t) {
    if (box.hidden) return;
    raf = requestAnimationFrame(frame);
    // schermi a 90-120 Hz: senza limite il telefono disegnerebbe il doppio dei fotogrammi per niente
    const idle = !G || !G.A || G.paused || G.phase === "over";
    // telefono e tablet: 30 fotogrammi al secondo (il gioco va a tempo reale, quindi alla stessa velocità) e la metà del lavoro; 24 con il risparmio energetico
    if (last && t - last < (idle ? 120 : ECO ? 40 : TOUCH ? 31 : 15)) return;
    if (box.clientWidth !== W || box.clientHeight !== H) size();
    box.classList.toggle("ftmenu", !!over.firstElementChild);   // con una finestra aperta i tasti non la coprono
    box.classList.toggle("ftnet", !!(G && G.net));   // online niente pausa
    const rdt = Math.min(50, t - (last || t)); last = t;
    g = wg; g.setTransform(PX, 0, 0, PX, 0, 0); hg.setTransform(D, 0, 0, D, 0, 0); hg.clearRect(0, 0, W, H);
    if (G && G.net === "guest") NET.apply();   // chi è ospite ridisegna lo stato che manda l'host
    if (!G || !G.A) { g.fillStyle = "#0b0716"; g.fillRect(0, 0, W, H); return; }
    let dt = rdt;
    if (G.net === "guest") { CK += rdt; }
    else {
    if (G.paused || t < G.freezeUntil || t < (G.hitstop || 0)) dt = 0;   // fermo immagine sui colpi e sulla Super
    if (t < G.slowmo) dt *= .3;
    CK += dt;
    if (G.phase === "intro" && CK - G.t0 > 1500) G.phase = "fight";
    if (G.phase === "fight" && dt) { G.timer -= dt / 1000; if (G.timer <= 0) timeUp(); }
    if (G.phase === "koing" && CK - G.koT > 1900 * .3 + 900) roundOver();
    if (dt) update(dt, CK);
    if (G.net === "host" && G.phase !== "over") NET.send(t);
    }
    if (!G || !G.A) return;
    const T = CK;
    // telecamera: a metà fra le due mucche, dentro l'arena; se si allontanano troppo per lo schermo stretto si allarga l'inquadratura
    G.zk = (G.zk || 0) * Math.pow(.003, rdt / 1000);
    // sull'anello la telecamera segue la mia mucca e si sposta verso le altre; quando sono quasi agli antipodi torna su di me,
    // così non salta quando la strada più corta cambia verso
    const me = mine(), rest = G.F.filter(f => f !== me && f.st !== "ko"), pull = d => { const a = Math.abs(d); return a < 430 ? d / 2 : d / 2 * Math.max(0, 1 - (a - 430) / (WORLD / 2 - 430)); };
    const off = rest.length ? rest.reduce((v, f) => v + pull(gap(me, f)), 0) / rest.length : 0, cam = me.x + off;
    const span = Math.max(...[me, ...rest].map(f => Math.abs(wr(f.x - cam))));
    const zq = Math.round(Math.min(1, W / (Math.min(span, 330) * 2 + 230) / SB) * 16) / 16;   // zoom a scatti: i pixel non tremano
    const zs = Math.max(SB * .58, Math.min(SB, zq * SB)) * (1 + G.zk);
    S += (zs - S) * Math.min(1, rdt / (G.zk > .01 ? 40 : 150)); if (Math.abs(zs - S) < SB * .006) S = zs;
    CAMX += wr(cam - CAMX) * Math.min(1, rdt / 110);
    // la telecamera si ferma sui pixel interi; anche lo scossone va a pixel interi
    const camT = CAMX, u = S * PX; CAMX = Math.round(CAMX * u) / u;
    // lo sfondo è la parte che costa di più: si ridisegna solo se l'inquadratura si è spostata (al massimo 30 volte al secondo) o ogni ottavo di secondo per ciò che si muove
    const moved = CAMX !== bgAt.x || S !== bgAt.s || bc.width !== cv.width || bc.height !== cv.height || bgAt.g !== G.ladder[G.stage], since = t - bgAt.t;
    const redo = since < 0 || moved && since > (TOUCH ? 0 : 27) || since > 125 || bgAt.g !== G.ladder[G.stage]; if (moved && !redo) CAMX = bgAt.x;
    const shx = G.shake > .5 ? Math.round((Math.random() - .5) * G.shake * PX) : 0, shy = G.shake > .5 ? Math.round((Math.random() - .5) * G.shake * PX) : 0;
    if (redo) {
      if (bc.width !== cv.width || bc.height !== cv.height) { bc.width = cv.width; bc.height = cv.height; }
      g = bg; g.setTransform(PX, 0, 0, PX, 0, 0); const T0 = background(T); if (T0) PXL.pal(bg, cv.width, cv.height, T0, 17); else PXL.post(bg, cv.width, cv.height);
      bgAt = { x: CAMX, s: S, t, g: G.ladder[G.stage] };
    }
    g = wg; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bc, shx, shy);
    // ombre, scie ed effetti sulla loro tela: la trasparenza diventa retinatura, come sugli schermi delle sale giochi
    g = eg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ec.width, ec.height); g.setTransform(PX, 0, 0, PX, 0, 0);
    for (const f of G.F) drawUnder(f, T);
    drawFx(T); PXL.hard(eg, ec.width, ec.height, { da: 1, deep: 1 });
    g = wg; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ec, shx, shy);
    // chi attacca sta davanti
    const act = f => f.st === "ko" ? 0 : f.st === "attack" || f.st === "cast" ? 2 : 1;
    const order = [...G.F].sort((a, b) => act(a) - act(b) || (a === mine()) - (b === mine()));
    for (const f of order) drawFighter(f, T, shx, shy);
    g.setTransform(PX, 0, 0, PX, 0, 0); CAMX = camT;
    if (T < G.flashUntil) { g.fillStyle = `rgba(255,250,235,${Math.min(1, (G.flashUntil - T) / 300)})`; g.fillRect(0, 0, W, H); }
    bars(T); nameTags(); floatTxt(T); comboHud(t); banner(t);
    supBtn.classList.toggle("ready", mine().meter >= 100);
  }
  // online: sopra ogni mucca il nome (oro e «tu» per la propria, «bot» per i bot) nel colore del suo lato e un triangolino;
  // chi è fuori dall'inquadratura ha una freccia sul bordo dalla parte in cui si arriva prima
  function nameTags() {
    for (const f of G.F) { if (f.st === "ko") continue;
      const me = f === mine(), x = toX(f.x), col = me ? "#ffe14a" : f.tm ? "#ff9a5c" : "#b18cff", ts = px(W < 700 ? 1.4 : 2);
      if (!me && (x < -24 || x > W + 24)) { const l = x < 0; if (Math.floor(CK / 260) % 3) T5(l ? "←" : "→", l ? 8 : W - 8, toY(150), { s: px(W < 700 ? 3 : 4), a: l ? "l" : "r", c: "#ffffff", c2: col }); continue; }
      if (!G.net) continue;
      const nm = (me ? "tu" : f.cpu ? "bot" : (f.pname || f.ch.name.split(" ").pop())).toUpperCase(); T5(nm, x, toY(f.y + 285) - ts * 12, { s: ts, a: "c", c: col }); T5("↓", x, toY(f.y + 285) - ts * 3, { s: ts, a: "c", c: col, }); }
  }
  function timeUp() {
    G.phase = "koing"; G.koT = now(); G.slowmo = 0;
    G.banner = { a: "Tempo!", b: "", t: rt(), col: "#ffd36b" };
    const hp = tm => G.F.filter(f => f.tm === tm).reduce((s, f) => s + f.hp, 0), a = hp(0), b = hp(1);
    G.timeWin = a === b ? -1 : a > b ? 0 : 1;
  }
  function roundOver() {
    const down = tm => G.F.every(f => f.tm !== tm || f.st === "ko");
    let w = G.timeWin != null ? G.timeWin : (down(0) ? 1 : 0);
    if (G.timeWin == null && down(0) && down(1)) w = -1;
    G.timeWin = null;
    if (w === 0) { G.score += 300 + Math.round(G.timer) * 10 + (G.tookDmg === 0 ? 1000 : 0); if (G.tookDmg === 0) G.banner = { a: "Perfetto!", b: "+1000", t: rt(), col: "#ffd36b" }; }
    if (w >= 0) G.wins[w]++;
    if (G.net) { if (G.wins[0] >= 2 || G.wins[1] >= 2) return NET.over(G.wins[0] >= 2 ? 0 : 1); G.round++; return newRound(); }
    if (G.wins[0] >= 2) return matchWon();
    if (G.wins[1] >= 2) return matchLost();
    G.round++; newRound();
  }

  // ------------------------------------------------------------------ schermate
  function portrait(c, ch, big) {   // anche i ritratti sono sprite: 92 pixel di lato
    const n = big ? 104 : 92; c.width = c.height = n; c.style.imageRendering = "pixelated";
    const x = c.getContext("2d"), a = PXL.rgb(/^#[0-9a-f]{6}/i.test(ch.aura) ? ch.aura : "#b18cff");
    x.clearRect(0, 0, n, n);
    const gr = x.createRadialGradient(n / 2, n * .42, 2, n / 2, n / 2, n * .62); gr.addColorStop(0, `rgba(${a},.4)`); gr.addColorStop(1, `rgba(${a},0)`); x.fillStyle = gr; x.fillRect(0, 0, n, n);
    PXL.hard(x, n, n, { da: 1, deep: 1 });
    const p = cowSprite("por", ch, { ...STANCE, eye: "fierce" }, 0, n / 262, 1); x.drawImage(p.c, Math.round(n * .48) - p.ax, Math.round(n * .97) - p.ay);
  }
  function movesHtml(ch) {
    // i tasti come appaiono sullo schermo: frecce, Pugno (arancio) e Calcio (viola)
    const NM = { P: "Pugno", K: "Calcio", S: "Super", X: "Schiva", F: "Avanti", B: "Indietro", D: "Abbassati", U: "Salta" }, CL = { P: "bp", K: "bk", S: "bs", X: "bx" };
    const kb = s => s.split(" ").map(k => k === "·" ? '<span class="or">o</span>' : ICON[k] ? `<i class="ic ${CL[k] || ""}" title="${NM[k]}" aria-label="${NM[k]}">${ICON[k]}</i>` : `<i>${k}</i>`).join("");
    const row = (keys, what, sx) => `<div class="kk">${kb(keys)}</div>${sx ? `<b class="sx">${what}</b>` : `<span>${what}</span>`}`;
    // sul telefono non c'è il tasto per abbassarsi: le mosse si fanno con avanti e indietro
    return `<div class="mv"><h4>${esc(ch.name)} · ispirata a ${esc(ch.who)}</h4>
      ${row(TOUCH ? "B F P" : "D F P · B F P", esc(ch.s1.name), 1)}${row("B F K", esc(ch.s2.name), 1)}
      ${row(TOUCH ? "S" : "S · D D P", esc(ch.sup.name) + ' <span style="color:var(--f-mut)">(quando la barra gialla è piena)</span>', 1)}
      <h4>Combo per tutte le mucche</h4>
      ${row("P P P", "uno, due e montante che lancia in aria")}
      ${row("P P K", "calcio rotante che butta a terra")}
      ${row("K K", "doppio calcio, il secondo alto")}
      ${row("F K", "calcio frontale che spinge via")}
      ${TOUCH ? "" : row("D P", "pugno basso") + row("D K", "spazzata: si para solo abbassati") + row("F D F P", "montante contro chi salta")}
      ${row(TOUCH ? "P B F P" : "P D F P", "colpo e subito mossa speciale: se il primo colpo arriva, la speciale parte senza pausa")}
      ${row("F F", "scatto in avanti (← ← indietro)")}
      ${row("X", "rotola indietro senza farsi colpire; con → rotola oltre l'avversaria")}
      ${row("B", TOUCH ? "tieni premuto per parare, anche i colpi bassi" : "tieni premuto per parare: abbassata pari anche i colpi bassi")}
      ${row("U P · U K", "colpi in salto: si parano solo in piedi")}</div>
      <p style="font-size:13px">Le frecce sono relative alla tua mucca: → verso l'avversaria, ← lontano da lei. Le combo si fanno premendo i tasti uno dopo l'altro, a ritmo.${TOUCH ? "" : "<br>Tastiera: frecce o WASD per muoverti, J Pugno, K Calcio, L Schiva, I Super, Esc pausa."}</p>`;
  }
  // scelta della mucca: tutte e otto e il tasto per combattere stanno nello schermo senza scorrere;
  // se non c'è abbastanza spazio (ritratti troppo piccoli) si scorre, ma i tasti restano sempre in basso
  function selectScreen() {
    MUSIC(false); NET.quit();
    if (G && G.net) G = null;
    const sel = G && G.me ? G.me.id : (localStorage.getItem("milkex.fight.ch") || CH[0].id);
    over.innerHTML = `<div class="ftsel"><div class="kick">MILKeX · picchiaduro</div><h2>Muurtal <em>Kombat</em></h2><div class="sub">la fisica si decide sul ring</div>
      <div class="chs">${CH.map(c => `<button class="ch${c.id === sel ? " sel" : ""}" data-id="${c.id}" type="button"><canvas></canvas><b>${esc(c.name)}</b><small>${esc(c.tag)}</small></button>`).join("")}</div>
      <div class="ftside"><p id="ftDesc"></p>
      <div class="ftact"><button class="go" id="ftGo" type="button">Contro i bot</button> <button class="go alt" id="ftNet" type="button">Online 1 contro 1</button> <button class="go alt" id="ftNet2" type="button">Online 2 contro 2</button><br>
      <button class="ghost" id="ftMv" type="button">Mosse</button> <button class="ghost${ECO ? " on" : ""}" id="ftEco" type="button" aria-pressed="${ECO}">Risparmio energetico</button>
      <small class="rec">Record personale ${rec()}</small></div></div></div>`;
    let cur = byId(sel) ? sel : CH[0].id; if (KX && !box.querySelector(".ftcb")) box.querySelector("#ftPause").after(KX.button("fight", { small: 1, cls: "ftcb", done: () => { if (over.querySelector(".ftsel")) fitSel(); } }));   // sta al posto di Pausa: nel pannello toglierebbe spazio alle mucche
    const desc = () => { const c = byId(cur); over.querySelector("#ftDesc").innerHTML = `<b style="color:var(--f-ink)">${esc(c.name)}</b> · ${esc(DESC[c.id])}`; try { localStorage.setItem("milkex.fight.ch", cur); } catch { } };
    over.querySelectorAll(".ch").forEach(b => {
      b.onclick = e => { e.stopPropagation(); cur = b.dataset.id; over.querySelectorAll(".ch").forEach(x => x.classList.toggle("sel", x === b)); desc(); SFX("clic"); };
      b.ondblclick = () => start(cur); });
    desc(); fitSel();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (over.querySelector(".ftsel")) fitSel(); });
    setTimeout(() => { if (over.querySelector(".ftsel")) fitSel(); }, 350);   // dopo la rotazione o l'ingresso a tutto schermo le misure cambiano
    over.querySelector("#ftGo").onclick = () => start(cur);
    over.querySelector("#ftEco").onclick = e => { ECO = !ECO; try { localStorage.setItem("milkex.games.eco", ECO ? "1" : "0"); } catch { } e.currentTarget.classList.toggle("on", ECO); e.currentTarget.setAttribute("aria-pressed", ECO); size(); };
    over.querySelector("#ftNet").onclick = () => { SFX("clic"); NET.find(cur); };
    over.querySelector("#ftNet2").onclick = () => { SFX("clic"); NET.find2(cur); };
    over.querySelector("#ftMv").onclick = () => movesScreen(byId(cur), selectScreen);
  }
  function fitSel() {
    const pan = over.querySelector(".ftsel"); if (!pan) return;
    const grid = pan.querySelector(".chs"), n = CH.length, gap = 8;
    const bw = box.clientWidth || W, bh = box.clientHeight || H, wide = bw > bh * 1.15 && bw >= 560;   // schermo largo e basso: mucche a sinistra, descrizione e tasti a destra
    pan.classList.toggle("wide", wide);
    pan.classList.remove("scroll", "lean"); pan.querySelectorAll(".sub").forEach(x => x.hidden = false);
    const fits = () => pan.scrollHeight <= pan.clientHeight + 1;
    const avail = () => pan.classList.contains("wide") ? pan.clientWidth - 36 - 18 - Math.min(300, Math.max(220, pan.clientWidth * .3)) : pan.clientWidth - (cs => parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight))(getComputedStyle(pan));   // non la griglia: dopo una rotazione è ancora larga come prima
    const lay = (cols, cw) => { grid.style.gridTemplateColumns = `repeat(${cols},${cw}px)`; grid.dataset.cols = cols; };
    let ok = false;
    // prima con i nomi sotto i ritratti, poi anche senza il sottotitolo
    for (const lean of [false, true]) {
      if (lean) { pan.querySelectorAll(".sub").forEach(x => x.hidden = true); pan.classList.add("lean"); }
      for (const cols of (pan.classList.contains("wide") ? [4, 8] : [4])) {
        const max = Math.min(150, Math.floor((avail() - gap * (cols - 1)) / cols));
        for (let cw = max; cw >= 58 && !ok; cw -= 4) { lay(cols, cw); ok = fits(); }
        if (ok) break;
      }
      if (ok) break;
    }
    if (!ok) {   // non ci sta: ritratti comodi e si scorre, con i tasti sempre in vista
      pan.querySelectorAll(".sub").forEach(x => x.hidden = false); pan.classList.remove("lean");
      const cols = 4; lay(cols, Math.max(66, Math.min(130, Math.floor((avail() - gap * (cols - 1)) / cols)))); pan.classList.add("scroll");
    }
    pan.querySelectorAll(".ch").forEach(b => portrait(b.querySelector("canvas"), dress(byId(b.dataset.id))));
  }
  addEventListener("resize", () => { if (!box.hidden) requestAnimationFrame(() => { size(); fitSel(); }); });

  // ------------------------------------------------------------------ classifiche
  const FIGHT_URL = (window.MX_SCORES_URL || "https://milkex-auth.gabrieletucci05.workers.dev/scores").replace(/scores$/, "fight");
  // ------------------------------------------------------------------ 1 contro 1 online
  // Una sala (Worker di Cloudflare) mette in coppia chi cerca un incontro. Chi arriva prima fa girare la partita («host»)
  // e manda lo stato all'altra 30 volte al secondo; l'altra («guest») manda solo i tasti e ridisegna quello che riceve.
  const NET = (() => {
    let ws = null, role = null, snap = null, lastSend = 0, waitT = 0, myCh = null, pend = null, me = "";
    const name = () => { try { return localStorage.getItem(window.MX_NAME_KEY || "milkex.games.name") || ""; } catch { return ""; } };
    const pid = () => (window.MX_PID ? window.MX_PID() : "");
    // account GitHub (se c'è): telefono e MILKeX Games ce l'hanno nella pagina, il computer lo chiede al suo server
    const ghTok = async () => {
      try { if (window.MX_GH_TOKEN) return window.MX_GH_TOKEN() || ""; } catch { }
      if (window.MX_GAMES) return "";
      try { const r = await fetch("/api/fighttoken"); if (r.ok) return (await r.json()).tok || ""; } catch { }
      return "";
    };
    const out = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
    function quit() { if (ws) { const w = ws; ws = null; try { w.close(); } catch { } } role = null; snap = null; }
    // il nome con cui si compare: lo stesso della classifica dei giochi; la prima volta si sceglie
    function askName(then) {
      over.innerHTML = `<div><div class="kick">online · 1 contro 1</div><h2>Come ti <em>chiami</em>?</h2><p>Il nome che vede chi gioca contro di te e che compare in classifica.</p>
        <div class="mxname ftname"><div><input maxlength="18" placeholder="es. Marco" autocomplete="nickname"><button type="button">Entra</button></div></div>
        <button class="ghost" type="button" id="ftBk">Indietro</button></div>`;
      const inp = over.querySelector("input"), go = () => { const v = inp.value.trim(); if (v.length < 2) { inp.focus(); return; } try { localStorage.setItem(window.MX_NAME_KEY || "milkex.games.name", v); } catch { } then(); };
      over.querySelector(".ftname button").onclick = go;
      inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") go(); });
      over.querySelector("#ftBk").onclick = () => selectScreen();
      setTimeout(() => inp.focus(), 50);
    }
    async function find(ch) {
      myCh = ch;
      if (!name() && !(await ghTok())) return askName(() => find(ch));   // con l'account GitHub il nome c'è già
      quit(); waitT = Date.now(); me = name();
      over.innerHTML = `<div class="ftlobby"><div class="kick">online · 1 contro 1</div><h2>Sala <em>d'attesa</em></h2>
        <p class="ftlnote">Scegli chi sfidare: la sfida arriva a chi è qui in sala, che può accettare o rifiutare. Anche gli altri vedono te.</p>
        <div id="ftAsk"></div>
        <ul class="ftll" id="ftList"><li class="empty">mi collego alla sala…</li></ul>
        <p id="ftWait"></p>
        <button class="go" id="ftQuick" type="button">Primo disponibile</button> <button class="go alt" id="ftBots" type="button">Gioca con i bot</button> <button class="ghost" id="ftCancel" type="button">Annulla</button></div>`;
      const info = over.querySelector("#ftWait");
      over.querySelector("#ftBots").onclick = () => { quit(); start(ch); };
      over.querySelector("#ftQuick").onclick = e => { SFX("clic"); quick = true; e.currentTarget.disabled = true; out({ t: "quick" }); info.textContent = "entro con il primo che arriva…"; };
      over.querySelector("#ftCancel").onclick = () => { SFX("clic"); quit(); selectScreen(); };
      let w; try { w = new WebSocket(FIGHT_URL.replace(/^http/, "ws") + "/ws"); } catch { return fail("la sala non è raggiungibile"); }
      ws = w;
      quick = false; asking = null;
      w.onopen = async () => out({ t: "find", name: me, ch, pid: pid(), touch: TOUCH, tok: await ghTok(), lobby: 1 });
      w.onmessage = e => { if (ws === w) msg(e.data); };
      w.onclose = () => { if (ws !== w) return; ws = null;
        if (G && G.net && G.phase !== "over") lost("La connessione si è interrotta.");
        else if (!G || !G.net) fail("la sala non è raggiungibile"); };
      // nessuno in coda: si continua ad aspettare, ma si ricorda che si può giocare subito con i bot
      const tick = setInterval(() => {
        if (!info.isConnected || ws !== w) return clearInterval(tick);
        const s2 = Math.round((Date.now() - waitT) / 1000);
        if (w.readyState === 1 && !role && quick) info.textContent = s2 < 20 ? `in attesa di un'altra persona… ${s2}s` : `nessuno ancora (${s2}s). Puoi aspettare o giocare con i bot.`;
      }, 1000);
    }
    let quick = false, asking = null, askT = 0, lastList = [];
    const who = x => `${esc(x.name)}${x.mx ? '<i class="mxu"> μ</i>' : ""}`;
    function lobbyList(list) {
      lastList = list;
      const ul = over.querySelector("#ftList"); if (!ul) return;
      if (!list.length) { ul.innerHTML = `<li class="empty">Per ora non aspetta nessun altro. Resta qui: appena arriva qualcuno compare nell'elenco.</li>`; return; }
      ul.innerHTML = list.map(x => { const c = byId(x.ch) || CH[0];
        return `<li><canvas data-ch="${c.id}"></canvas><span><b>${who(x)}</b><small>${esc(c.name)} · Elo ${+x.elo || 0}</small></span>
          <button type="button" class="go" data-id="${esc(x.id)}"${asking ? " disabled" : ""}>${asking === x.id ? "Sfida inviata…" : "Sfida"}</button></li>`; }).join("");
      ul.querySelectorAll("canvas").forEach(c => requestAnimationFrame(() => portrait(c, byId(c.dataset.ch))));
      ul.querySelectorAll("button[data-id]").forEach(b => b.onclick = () => {
        SFX("clic"); asking = b.dataset.id; askT = Date.now(); out({ t: "ask", to: asking }); lobbyList(lastList);
        const info = over.querySelector("#ftWait"); if (info) info.textContent = "sfida inviata: aspetto la risposta…";
        setTimeout(() => { if (asking === b.dataset.id && Date.now() - askT >= 17500) refused({ why: "late" }); }, 18000);
      });
    }
    function refused(m) {
      if (m.to && asking && m.to !== asking) return;
      asking = null;
      const info = over.querySelector("#ftWait");
      if (info) info.textContent = m.why === "busy" ? "Sta già rispondendo a un'altra sfida: riprova fra poco." : m.why === "gone" ? "Non è più in sala." : m.why === "late" ? "Nessuna risposta alla sfida." : `${m.name || "Dall'altra parte"} ha rifiutato la sfida.`;
      lobbyList(lastList);
    }
    function asked(f) {
      const box = over.querySelector("#ftAsk"); if (!box) return out({ t: "answer", from: f.id, ok: false });
      const c = byId(f.ch) || CH[0]; SFX("giusto");
      box.innerHTML = `<div class="ftask"><canvas></canvas><div><b>${who(f)}</b> ti sfida<small>${esc(c.name)} · Elo ${+f.elo || 0}</small></div>
        <button class="go" type="button" data-ok="1">Accetta</button><button class="ghost" type="button" data-ok="0">Rifiuta <span>15</span></button></div>`;
      requestAnimationFrame(() => { const cv = box.querySelector("canvas"); if (cv) portrait(cv, c); });
      let n = 15; const t = setInterval(() => { n--; const sp = box.querySelector("span"); if (sp) sp.textContent = n; if (n <= 0) answer(false); }, 1000);
      const answer = ok => { clearInterval(t); box.innerHTML = ""; out({ t: "answer", from: f.id, ok }); };
      box.querySelectorAll("button").forEach(b => b.onclick = () => { SFX("clic"); answer(b.dataset.ok === "1"); });
    }
    function fail(why) {
      const info = over.querySelector("#ftWait");
      if (info) info.innerHTML = `Partite online non disponibili ora (${esc(why)}). Puoi giocare con i bot.`;
    }
    function msg(raw) {
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (m.t === "wait") { if (m.you && m.you.name) me = m.you.name; const i = over.querySelector("#ftWait"); if (i && quick) i.textContent = "in attesa di un'altra persona…"; return; }
      if (m.t === "lobby") return lobbyList(m.list || []);
      if (m.t === "asked") return asked(m.from);
      if (m.t === "refused") return refused(m);
      if (m.t === "match") return matched(m);
      if (m.t === "st") { snap = m; return; }
      if (m.t === "in") { if (G && G.net === "host" && G.F) { const f = m.s != null ? G.F[m.s] : G.B; if (f && f !== mine() && !f.cpu) (m.d ? press : release)(f, m.k); } return; }
      if (m.t === "rooms") return roomList(m);
      if (m.t === "m2") return matched2(m);
      if (m.t === "rleft") { if (G && G.net === "host" && G.roster) { const r = G.roster[m.slot], f = G.F && G.F[m.slot]; if (r) r.cpu = true; if (f) { f.cpu = true; f.held = { L: 0, R: 0, U: 0, D: 0 }; say(f, (f.pname || "") + " è uscita: ora è un bot", "#b9addb"); } } return; }
      if (m.t === "go") return go();
      if (m.t === "end") { if (G && G.net === "guest") { if (m.wins) G.wins = m.wins; ended(m.w === myTeam()); } return; }
      if (m.t === "ranked") { pend = m; const el = over.querySelector("#ftElo"); if (el) elo(el); return; }
      if (m.t === "left") { if (G && G.net && G.phase !== "over") lost(G.roster ? "Chi faceva girare la partita è uscito: l'incontro finisce qui." : "Dall'altra parte hanno lasciato l'incontro: vinci a tavolino."); }
    }
    function matched(m) {
      role = m.role; pend = null;
      if (m.you && m.you.name) me = m.you.name;   // con l'accesso a GitHub si compare col proprio account
      const opp = byId(m.opp.ch) || CH[0], meCh = byId(myCh);
      // l'arena è quella della mucca dell'host, per tutte e due
      G = { me: role === "host" ? meCh : opp, ladder: [role === "host" ? opp : meCh], stage: 0, score: 0, revived: true, phase: "menu", shake: 0, freezeUntil: 0, banner: null, fx: [], proj: [], traps: [], clouds: [], parts: [], txt: [],
        flashUntil: 0, nuke: null, slowmo: 0, paused: false, jobs: [], comboShow: null, net: role, sfxq: [], wins: [0, 0], round: 1,
        myName: role === "host" ? me : m.opp.name, oppName: role === "host" ? m.opp.name : me, oppTouch: role === "host" ? !!m.opp.touch : TOUCH, oppLabel: m.opp.name };
      SFX("giusto");
      over.innerHTML = `<div><div class="kick">online · incontro trovato</div><h2>${esc(me)} <em>contro</em><br>${esc(m.opp.name)}</h2>
        <div class="sub">${esc(meCh.name)} contro ${esc(opp.name)}<br>arena: ${esc(STAGES[G.ladder[0].id].name)}</div>
        <div class="chs" style="grid-template-columns:1fr 1fr;max-width:300px;margin:10px auto"><div class="ch"><canvas></canvas></div><div class="ch"><canvas style="transform:scaleX(-1)"></canvas></div></div>
        <p id="ftCd">si comincia fra 3…</p></div>`;
      const cs = over.querySelectorAll("canvas"); requestAnimationFrame(() => { portrait(cs[0], meCh); portrait(cs[1], opp); });
      if (role === "host") {
        let n = 3; const cd = setInterval(() => { n--; const el = over.querySelector("#ftCd"); if (!G || !G.net) return clearInterval(cd);
          if (n > 0) { if (el) el.textContent = "si comincia fra " + n + "…"; return; }
          clearInterval(cd); out({ t: "go" }); go(); }, 1000);
      } else {
        let n = 3; const cd = setInterval(() => { n--; const el = over.querySelector("#ftCd"); if (!el || n <= 0) return clearInterval(cd); el.textContent = "si comincia fra " + n + "…"; }, 1000);
      }
    }
    // ---------------------------------------------------------------- 2 contro 2
    // Stanze: chi crea la stanza fa girare la partita. Ci si mette sul lato viola o arancio, vicino a chi si vuole come compagna;
    // da 2 persone in su chi ha creato la stanza può iniziare: i posti vuoti li prendono i bot.
    let rooms = { list: [], you: "", in: "" };
    async function find2(ch) {
      myCh = ch;
      if (!name() && !(await ghTok())) return askName(() => find2(ch));
      quit(); me = name(); rooms = { list: [], you: "", in: "" };
      over.innerHTML = `<div class="ftlobby"><div class="kick">online · 2 contro 2</div><h2>Stanze <em>2 contro 2</em></h2>
        <p class="ftlnote">Entra in una stanza dal lato che vuoi: chi sta sul tuo lato è la tua compagna. Con almeno due persone chi ha creato la stanza può iniziare, e i posti vuoti li prendono i bot.</p>
        <div id="ftRooms"><p class="ftlnote">mi collego alla sala…</p></div>
        <p id="ftWait"></p>
        <button class="go" id="ftNew" type="button">Crea una stanza</button> <button class="ghost" id="ftCancel" type="button">Indietro</button></div>`;
      over.querySelector("#ftNew").onclick = () => { SFX("clic"); out({ t: "rnew" }); };
      over.querySelector("#ftCancel").onclick = () => { SFX("clic"); quit(); selectScreen(); };
      let w; try { w = new WebSocket(FIGHT_URL.replace(/^http/, "ws") + "/ws"); } catch { return fail("la sala non è raggiungibile"); }
      ws = w;
      w.onopen = async () => out({ t: "find", name: me, ch, pid: pid(), touch: TOUCH, tok: await ghTok(), team2: 1 });
      w.onmessage = e => { if (ws === w) msg(e.data); };
      w.onclose = () => { if (ws !== w) return; ws = null;
        if (G && G.net && G.phase !== "over") lost("La connessione si è interrotta.");
        else if (!G || !G.net) fail("la sala non è raggiungibile"); };
    }
    const SIDE = ["viola", "arancio"], SCOL = ["#9b7bff", "#ff9a5c"];
    function roomList(m) {
      rooms = m; if (m.you && m.you.name) me = m.you.name;
      const el = over.querySelector("#ftRooms"); if (!el) return;
      const mine2 = m.list.find(r => r.id === m.in), nb = over.querySelector("#ftNew");
      if (nb) nb.hidden = !!mine2;
      const slot = (x, sd) => x ? `<li><canvas data-ch="${esc(x.ch)}"></canvas><span><b>${who(x)}${x.id === m.me ? " (tu)" : ""}</b><small>${esc((byId(x.ch) || CH[0]).name)}</small></span></li>`
        : `<li class="empty" style="padding:8px">posto libero${sd != null ? "" : ""}</li>`;
      const side = (r, sd, act) => { const ms = r.members.filter(x => x.side === sd);
        return `<div style="flex:1;min-width:150px"><div style="color:${SCOL[sd]};font-size:13px;margin:4px 0">Lato ${SIDE[sd]}</div><ul class="ftll" style="margin:0">${slot(ms[0], sd)}${slot(ms[1], sd)}</ul>
          ${act && ms.length < 2 && !ms.some(x => x.id === m.me) ? `<button class="go alt" type="button" data-room="${esc(r.id)}" data-side="${sd}" style="margin-top:6px">${m.in === r.id ? "Passa qui" : "Entra qui"}</button>` : ""}</div>`; };
      const room = r => `<div class="ftroom" style="max-width:520px;margin:8px auto;padding:10px;border-radius:14px;border:1px solid ${r.id === m.in ? "#ffd36b" : "rgba(255,255,255,.12)"};text-align:left">
          <div style="font-size:13px;color:var(--f-mut)">stanza di ${who(r.host)} · ${r.members.length} di 4</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">${side(r, 0, true)}${side(r, 1, true)}</div>
          ${r.id === m.in ? `<div style="margin-top:8px">${r.host.id === m.me ? `<button class="go" type="button" id="ftStart"${r.members.length < 2 ? " disabled" : ""}>${r.members.length < 2 ? "Aspetta almeno un'altra persona" : r.members.length < 4 ? `Inizia (${4 - r.members.length} bot)` : "Inizia"}</button> ` : `<small style="color:var(--f-mut)">inizia chi ha creato la stanza</small> `}<button class="ghost" type="button" id="ftLeave">Esci dalla stanza</button></div>` : ""}</div>`;
      const others = m.list.filter(r => r.id !== m.in);
      el.innerHTML = (mine2 ? room(mine2) : "") + (others.length ? others.map(room).join("") : mine2 ? "" : `<p class="ftlnote">Nessuna stanza aperta: creane una e aspetta che entri qualcun altro.</p>`);
      el.querySelectorAll("canvas").forEach(c => requestAnimationFrame(() => portrait(c, byId(c.dataset.ch) || CH[0])));
      el.querySelectorAll("button[data-room]").forEach(b => b.onclick = () => { SFX("clic"); out({ t: "rjoin", room: b.dataset.room, side: +b.dataset.side }); });
      const st = el.querySelector("#ftStart"); if (st) st.onclick = () => { SFX("clic"); st.disabled = true; out({ t: "rstart" }); };
      const lv = el.querySelector("#ftLeave"); if (lv) lv.onclick = () => { SFX("clic"); out({ t: "rleave" }); };
    }
    function matched2(m) {
      role = m.role; pend = null;
      const host = m.roster[m.host] || m.roster.find(r => !r.cpu), arena = byId(host.ch) || CH[0];
      G = { me: byId(myCh) || CH[0], ladder: [arena], stage: 0, score: 0, revived: true, phase: "menu", shake: 0, freezeUntil: 0, banner: null, fx: [], proj: [], traps: [], clouds: [], parts: [], txt: [],
        flashUntil: 0, nuke: null, slowmo: 0, paused: false, jobs: [], comboShow: null, net: role, sfxq: [], wins: [0, 0], round: 1,
        roster: m.roster, mySlot: m.slot, myName: me, oppName: "" };
      SFX("giusto");
      const team = sd => m.roster.slice(sd * 2, sd * 2 + 2).map(r => `<div class="ch"><canvas data-ch="${esc(r.ch)}"></canvas><b>${r.cpu ? "bot" : esc(r.name)}</b></div>`).join("");
      over.innerHTML = `<div><div class="kick">online · 2 contro 2</div><h2>Lato <em>viola</em> contro lato <em>arancio</em></h2>
        <div class="sub">arena: ${esc(STAGES[arena.id].name)}</div>
        <div class="chs" style="grid-template-columns:repeat(4,1fr);max-width:440px;margin:10px auto">${team(0)}${team(1)}</div>
        <p id="ftCd">si comincia fra 3…</p></div>`;
      over.querySelectorAll("canvas").forEach((c, i) => requestAnimationFrame(() => { portrait(c, byId(c.dataset.ch) || CH[0]); if (i >= 2) c.style.transform = "scaleX(-1)"; }));
      let n = 3; const cd = setInterval(() => { n--; const el = over.querySelector("#ftCd"); if (!G || !G.net) return clearInterval(cd);
        if (n > 0) { if (el) el.textContent = "si comincia fra " + n + "…"; return; }
        clearInterval(cd); if (role === "host") { out({ t: "go" }); go(); } }, 1000);
    }
    function go() {
      if (!G || !G.net) return;
      over.innerHTML = ""; MUSIC(true);
      if (G.net === "host") newMatch();
    }
    // host: lo stato della partita, compatto (numeri arrotondati, niente bot né memoria dei tasti)
    const SKIP = { ai: 1, seen: 1, buf: 1, cd: 1, want: 1, jobs: 1, sfxq: 1, me: 1, ladder: 1, ghost: 1 };
    function send(t) {
      if (!ws || ws.readyState !== 1 || t - lastSend < 33) return; lastSend = t;
      const fz = f => { const o = {}; for (const k in f) if (!SKIP[k]) o[k] = k === "ch" ? f.ch.id : f[k]; return o; };
      const b = G.banner ? { ...G.banner, t: rt() - G.banner.t } : null, c = G.comboShow ? { ...G.comboShow, t: rt() - G.comboShow.t } : null;
      const st = { t: "st", T: CK, F: G.F.map(fz), phase: G.phase, timer: G.timer, round: G.round, wins: G.wins, banner: b, comboShow: c,
        proj: G.proj, traps: G.traps, clouds: G.clouds, fx: G.fx, txt: G.txt, parts: G.parts.slice(-70), nuke: G.nuke, shake: G.shake, flashUntil: G.flashUntil, zk: G.zk, sfx: G.sfxq };
      G.sfxq = [];
      try { ws.send(JSON.stringify(st, function (k, v) {
        if (v && typeof v === "object" && v.ch && typeof v.ch === "object" && G.F.includes(v)) return "@" + v.slot;
        if (typeof v === "number" && !Number.isInteger(v)) return Math.round(v * 10) / 10;
        return v;
      })); } catch (e) { console.warn("Muurtal Kombat: stato non inviato", e); }
    }
    // guest: si applica l'ultimo stato arrivato
    function apply() {
      const m = snap; if (!m || !G) return; snap = null;
      const fix = f => { f.ch = byId(f.ch) || CH[0]; return f; };
      const F = (m.F || [m.A, m.B]).map(fix);
      if (G.F) F.forEach((f, i) => { if (G.F[i]) f.ghost = G.F[i].ghost; });
      const ref = v => /^@\d$/.test(v) ? F[+v[1]] : v === "@A" ? F[0] : v === "@B" ? F[1] : v;
      const walk = o => { if (!o || typeof o !== "object") return; for (const k in o) { const v = o[k]; if (typeof v === "string" && v[0] === "@") o[k] = ref(v); else if (v && typeof v === "object" && k !== "P") walk(v); } };
      for (const k of ["proj", "traps", "clouds", "fx", "banner"]) walk(m[k]);
      G.F = F; G.A = F[0]; G.B = G.roster ? F[2] : F[1]; CK = m.T;
      for (const k of ["phase", "timer", "round", "wins", "proj", "traps", "clouds", "fx", "txt", "parts", "nuke", "shake", "flashUntil", "zk"]) G[k] = m[k];
      G.banner = m.banner ? { ...m.banner, t: rt() - m.banner.t } : null;
      G.comboShow = m.comboShow ? { ...m.comboShow, t: rt() - m.comboShow.t } : null;
      for (const [n, v] of m.sfx || []) window.MX_SFX && window.MX_SFX(n, v);
    }
    const key = (k, d) => out({ t: "in", k, d, s: G && G.roster ? G.mySlot : undefined });
    // host: fine dell'incontro, lo dice alla sala (classifica) e all'avversaria
    function over_(w) {
      out({ t: "end", w, wins: G.wins }); if (!G.roster) out({ t: "result", win: w });
      ended(w === myTeam());
    }
    function elo(el) {
      if (!pend) return;
      const won = pend.me === "win", r = won ? pend.win : pend.lose;
      el.textContent = `Punteggio Elo ${r.elo} (${won ? "+" : "−"}${pend.d})`;
    }
    function ended(won) {
      if (!G) return;
      G.phase = "over"; MUSIC(false); SFX(won ? "record" : "mimi-fine");
      const opp = G.net === "host" ? G.oppName : G.myName, t2 = !!G.roster, mt = myTeam();
      const mates = t2 ? G.F.filter(f => f.tm === mt && f !== mine()).map(f => f.cpu ? "un bot" : f.pname).join("") : "";
      over.innerHTML = `<div><div class="kick">online · fine dell'incontro</div><h2>${won ? (t2 ? "Avete" : "Hai") + " <em>vinto</em>!" : "<em>K.O.</em>"}</h2>
        <div class="sub">${t2 ? `in squadra con ${esc(mates)}` : `${won ? "hai battuto" : "ha vinto"} ${esc(opp)}`} · round ${G.wins[mt]} a ${G.wins[1 - mt]}</div>
        <p id="ftElo">${t2 ? "il 2 contro 2 non conta per la classifica" : "aggiorno la classifica…"}</p>
        <button class="go" id="ftAgainN" type="button">Un altro incontro</button> <button class="ghost" id="ftSel" type="button">Cambia mucca</button></div>`;
      if (!t2) elo(over.querySelector("#ftElo"));
      if (KX) over.querySelector("#ftAgainN").before(KX.row("fight", KX.earn("fight", won ? 40 : 15)));
      const ch = myCh;
      over.querySelector("#ftAgainN").onclick = () => { SFX("clic"); G = null; (t2 ? find2 : find)(ch); };
      over.querySelector("#ftSel").onclick = () => { SFX("clic"); quit(); G = null; selectScreen(); };
    }
    function lost(why) {
      if (!G) return;
      const wasHost = G.net === "host"; G.phase = "over"; MUSIC(false);
      setTimeout(() => { if (G && G.phase === "over") quit(); }, 1500);   // aspetta un attimo il punteggio Elo dalla sala
      over.innerHTML = `<div><div class="kick">online</div><h2>Incontro <em>interrotto</em></h2><p>${esc(why)}</p><p id="ftElo"></p>
        <button class="go" id="ftAgainN" type="button">Cerca un altro incontro</button> <button class="ghost" id="ftSel" type="button">Cambia mucca</button></div>`;
      const ch = myCh, t2 = !!G.roster;
      over.querySelector("#ftAgainN").onclick = () => { SFX("clic"); G = null; (t2 ? find2 : find)(ch); };
      over.querySelector("#ftSel").onclick = () => { SFX("clic"); G = null; selectScreen(); };
      void wasHost;
    }
    return { find, find2, quit, send, apply, key, over: over_, name };
  })();
  function movesScreen(ch, back) {
    over.innerHTML = `<div><div class="kick">mosse</div><h2>${esc(ch.name)}</h2>${movesHtml(ch)}<button class="go" type="button">${back ? "Indietro" : "Riprendi"}</button></div>`;
    over.querySelector("button.go").onclick = () => { SFX("clic"); if (back) back(); else { over.innerHTML = ""; G.paused = false; } };
  }
  function start(id) {
    SFX("clic"); newRun(id); stageScreen();
  }
  function stageScreen() {
    const opp = G.ladder[G.stage];
    over.innerHTML = `<div><div class="kick">incontro ${G.stage + 1} di ${G.ladder.length}</div><h2>${esc(G.me.name)} <em>contro</em><br>${esc(opp.name)}</h2>
      <div class="sub">${esc(opp.who)} · ${esc(opp.tag)}<br>arena: ${esc(STAGES[opp.id].name)}</div><div class="chs" style="grid-template-columns:1fr 1fr;max-width:340px;margin:10px auto"><div class="ch"><canvas></canvas></div><div class="ch"><canvas style="transform:scaleX(-1)"></canvas></div></div>
      <p>${esc(DESC[opp.id])}</p><p class="ftnote" aria-label="difficoltà ${Math.min(7, G.stage + 1)} su 7">Difficoltà <span style="color:#ffd36b">${"★".repeat(Math.min(7, G.stage + 1))}</span><span style="opacity:.35">${"★".repeat(Math.max(0, 6 - G.stage))}</span></p><button class="go" type="button">Inizia</button></div>`;
    const cs = over.querySelectorAll("canvas"); requestAnimationFrame(() => { portrait(cs[0], G.me); portrait(cs[1], opp); });
    over.querySelector("button.go").onclick = () => { over.innerHTML = ""; SFX("clic"); MUSIC(true); newMatch(); };
  }
  function matchWon() {
    G.phase = "over"; G.score += 1000 * (G.stage + 1); SFX("giusto");
    const opp = G.ladder[G.stage], mu = KX ? KX.earn("fight", 25 + 10 * G.stage) : 0; G.muu = (G.muu || 0) + mu;
    G.stage++;
    if (G.stage >= G.ladder.length) return endScreen(true);
    over.innerHTML = `<div><div class="kick">vittoria</div><h2>Hai battuto <em>${esc(opp.name)}</em></h2><div class="big">${G.score}</div><p>punti finora · prossimo incontro ${G.stage + 1} di ${G.ladder.length}</p>
      <button class="go" type="button">Avanti</button></div>`;
    if (KX) over.querySelector("button.go").before(KX.row("fight", mu, { done: () => { G.me = dress(byId(G.me.id)); } }));
    over.querySelector("button.go").onclick = () => { SFX("clic"); stageScreen(); };
  }
  function matchLost() {
    G.phase = "over"; MUSIC(false);
    if (!G.revived && window.MX_QUIZ) {   // la prima sconfitta si può recuperare rispondendo a una domanda
      G.revived = true; SFX("sbagliato");
      setTimeout(() => {
        const host = document.createElement("div"); over.replaceChildren(host);
        window.MX_QUIZ(host, ok => {
          if (ok === "restart") { over.innerHTML = ""; if (KX) KX.earn("fight", 10); return selectScreen(); }
          if (!ok) { over.innerHTML = ""; return endScreen(false); }
          over.innerHTML = "";
          // si rigioca il round decisivo con l'energia piena per tutte e due
          G.wins = [1, 1]; G.round = 3; newRound(); G.phase = "wait"; G.banner = null;
          (window.MX_COUNTDOWN || ((b, d) => d()))(box, () => { if (!G) return; G.phase = "intro"; G.t0 = now(); G.banner = { a: "Round decisivo", b: "Combatti!", t: rt() }; MUSIC(true); });
        });
      }, 400);
      return;
    }
    endScreen(false);
  }
  function endScreen(won) {
    G.phase = "over"; MUSIC(false);
    const best = rec(), isRec = G.score > best;
    if (isRec) { try { localStorage.setItem("milkex.fight", G.score); } catch { } }
    SFX(won || isRec ? "record" : "mimi-fine");
    over.innerHTML = `<div><div class="kick">${won ? "scalata completata" : isRec ? "nuovo record" : "fine dell'esperimento"}</div>
      <h2>${won ? "Premio <em>Muubel</em>!" : isRec ? "Record!" : "<em>K.O.</em>"}</h2><div class="sub">${won ? esc(G.me.name) + " ha battuto tutta la storia della fisica" : "sei arrivata all'incontro " + (G.stage + 1) + " di " + G.ladder.length}</div>
      <div class="big">${G.score}</div><p>record personale ${Math.max(best, G.score)}</p>
      <div class="ftsend"><ol id="ftTop"></ol></div><p class="ftnote">Il punteggio va nella classifica dei giochi: la trovi con la coppa nella schermata dei giochi.</p>
      <button class="go" id="ftAgain" type="button">Gioca ancora</button></div>`;
    if (KX) { G.muu = (G.muu || 0) + KX.earn("fight", won ? 150 : 10); over.querySelector("#ftAgain").before(KX.row("fight", G.muu)); }
    over.querySelector("#ftAgain").onclick = () => { SFX("clic"); selectScreen(); };
    if (window.MX_SCORE_UI) window.MX_SCORE_UI(over.querySelector("#ftTop"), "fight", Math.max(best, G.score)); else over.querySelector("#ftTop").remove();
  }
  function pause(on) {
    if (!G || !G.A || G.phase === "over" || G.net) return;   // online non ci si ferma
    G.paused = on;
    if (on) {
      over.innerHTML = `<div><div class="kick">pausa</div><h2>Muurtal <em>Kombat</em></h2><p>${esc(G.me.name)} contro ${esc(G.B.ch.name)} · round ${G.round}</p>
        <button class="go" id="ftRes" type="button">Riprendi</button> <button class="ghost" id="ftMv2" type="button">Mosse</button> <button class="ghost" id="ftQuit" type="button">Cambia mucca</button></div>`;
      over.querySelector("#ftRes").onclick = () => pause(false);
      over.querySelector("#ftMv2").onclick = () => movesScreen(G.me, () => pause(true));
      over.querySelector("#ftQuit").onclick = () => { G.paused = false; G.phase = "over"; selectScreen(); };
    } else over.innerHTML = "";
  }

  // ------------------------------------------------------------------ tastiera e tasti sullo schermo
  addEventListener("keydown", e => {
    if (box.hidden) return;
    if (e.key === "Escape") { if (G && G.phase === "fight" && !G.paused) return pause(true); return close(); }
    const k = KEYS[e.key]; if (!k || !G || !G.A) return;
    e.preventDefault(); if (e.repeat) return;
    myPress(k);
  });
  addEventListener("keyup", e => { if (box.hidden || !G || !G.A) return; const k = KEYS[e.key]; if (k) myRelease(k); });
  const padR = box.querySelector(".ftpad.r"), rKeys = [...padR.querySelectorAll(".kb")], fingers = new Map();
  const keysAt = (x, y) => {
    const out = [];
    for (const b of rKeys) {
      const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = Math.hypot(x - cx, y - cy), rad = r.width / 2;
      if (b.classList.contains("sh") ? d < rad * 1.05 : d < rad * 1.36) out.push(b);   // il pollice in mezzo a due tasti li preme tutti e due
    }
    return out;
  };
  const syncR = () => {   // un tasto resta premuto finché almeno un dito lo tocca
    const want = new Set(); for (const s of fingers.values()) for (const b of s) want.add(b);
    for (const b of rKeys) {
      const on = b.classList.contains("on");
      if (want.has(b) && !on) { b.classList.add("on"); if (G && G.A) myPress(b.dataset.k); }
      else if (!want.has(b) && on) { b.classList.remove("on"); if (G && G.A) myRelease(b.dataset.k); }
    }
  };
  padR.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); try { padR.setPointerCapture(e.pointerId); } catch { } fingers.set(e.pointerId, keysAt(e.clientX, e.clientY)); syncR(); });
  padR.addEventListener("pointermove", e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, keysAt(e.clientX, e.clientY)); syncR(); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) padR.addEventListener(ev, e => { if (fingers.delete(e.pointerId)) syncR(); });
  padR.addEventListener("contextmenu", e => e.preventDefault());
  // croce sinistra: ogni dito è seguito dall'appoggio fino a quando si alza, e si può scivolare da una freccia all'altra
  const padL = box.querySelector(".ftpad.l"), lKeys = [...padL.querySelectorAll(".kb")], lFingers = new Map();
  const dirAt = (x, y) => {
    let best = null, bd = 1e9;
    for (const b of lKeys) { const r = b.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < bd) { bd = d; best = b; } }
    const r = best && best.getBoundingClientRect();
    return best && bd < r.width * 1.1 ? best : null;
  };
  const syncL = () => {
    const want = new Set([...lFingers.values()].filter(Boolean));
    for (const b of lKeys) {
      const on = b.classList.contains("on");
      if (want.has(b) && !on) { b.classList.add("on"); if (G && G.A) myPress(b.dataset.k); }
      else if (!want.has(b) && on) { b.classList.remove("on"); if (G && G.A) myRelease(b.dataset.k); }
    }
  };
  padL.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); try { padL.setPointerCapture(e.pointerId); } catch { } lFingers.set(e.pointerId, dirAt(e.clientX, e.clientY)); syncL(); });
  padL.addEventListener("pointermove", e => { if (!lFingers.has(e.pointerId)) return; lFingers.set(e.pointerId, dirAt(e.clientX, e.clientY)); syncL(); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) padL.addEventListener(ev, e => { if (lFingers.delete(e.pointerId)) syncL(); });
  padL.addEventListener("contextmenu", e => e.preventDefault());
  // rete di sicurezza: quando sullo schermo non resta nessun dito, tutti i tasti si rilasciano
  const freeAll = () => { lFingers.clear(); fingers.clear(); syncL(); syncR(); };
  box.addEventListener("touchend", e => { if (!e.touches.length) freeAll(); }, { passive: true });
  box.addEventListener("touchcancel", e => { if (!e.touches.length) freeAll(); }, { passive: true });
  addEventListener("blur", freeAll);
  box.querySelector("#ftMoves").onclick = e => { e.stopPropagation(); if (G && G.net && G.A && G.phase !== "over") return; if (G && G.A && G.phase === "fight") { G.paused = true; movesScreen(G.me, null); } else movesScreen(byId(G && G.me ? G.me.id : CH[0].id), selectScreen); };
  box.querySelector("#ftPause").onclick = e => { e.stopPropagation(); if (G && G.A && G.phase === "fight") pause(!G.paused); };
  const myPress = k => { if (G && G.net === "guest") NET.key(k, 1); else if (G && G.A) press(mine(), k); };
  const myRelease = k => { if (G && G.net === "guest") NET.key(k, 0); else if (G && G.A) release(mine(), k); };
  box.querySelector(".mxhome").onclick = e => { e.stopPropagation(); close(); };
  // l'app va in secondo piano: pausa
  document.addEventListener("visibilitychange", () => { if (document.hidden) freeAll(); if (document.hidden && !box.hidden && G && G.A && G.phase === "fight" && !G.paused) pause(true); });

  const withVeil = fn => (window.MX_VEIL && !RC.contains("noanim") ? window.MX_VEIL(fn) : fn());
  function close() {
    if (box.hidden) return;
    withVeil(() => {
      cancelAnimationFrame(raf); box.hidden = true; MUSIC(false); NET.quit();
      document.documentElement.classList.remove("mxplaying", "mxfight"); document.documentElement.style.overflow = "";
    });
  }
  window.MX_FIGHT_CLOSE = close;
  window.MX_FIGHT_OPEN = () => withVeil(() => {
    document.documentElement.classList.add("mxplaying", "mxfight"); document.documentElement.style.overflow = "hidden";
    box.hidden = false; size(); G = null; selectScreen(); cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(frame);
    if (window.MX_SFX_PRELOAD) window.MX_SFX_PRELOAD("nightmare-colpito", "nightmare-danno", "nightmare-sparo", "clic");
  });
  // per l'icona del gioco in MILKeX Mobile e Games
  if (KX) KX.art.fight = (c, it, s) => { if (it.s !== "manto" && it.s !== "colpi") return; const o = CH.find(x => x.id === (localStorage.getItem("milkex.fight.ch") || "")) || CH[5], v = it.v; const gr = c.createRadialGradient(s / 2, s * .45, 4, s / 2, s / 2, s * .7); gr.addColorStop(0, (v.c || "#b18cff") + (v.c ? "dd" : "66")); gr.addColorStop(1, "#1a1030"); c.fillStyle = gr; c.fillRect(0, 0, s, s); c.translate(s / 2, s * .97); c.scale(s / 262, s / 262); drawCow(c, v.fur ? { ...o, ...v } : o, { ...STANCE, eye: "fierce" }, 0); return true; };
  window.MX_FIGHT_PORTRAIT = (c, id) => portrait(c, byId(id) || CH[0], true);
})();
