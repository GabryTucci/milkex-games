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
.mxft.ftcine .ftpad,.mxft.ftcine #ftMoves,.mxft.ftcine #ftPause{visibility:hidden;pointer-events:none}
.mxft .fthud .sp{flex:1}
.mxft .tb{pointer-events:auto;border:1px solid var(--f-line);background:var(--f-glass);color:var(--f-ink);border-radius:999px;padding:7px 13px;font:500 11px "Geist Mono",ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;}
.mxft .ftpad{position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));z-index:3;display:none}
.mxft.touch .ftpad{display:block}.mxft.ftmenu .ftpad{display:none!important}
.mxft .ftpad.l{left:env(safe-area-inset-left);bottom:env(safe-area-inset-bottom);width:178px;height:120px;touch-action:none}
.mxft .ftpad.r{right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom);width:224px;height:236px;touch-action:none}
.mxft .kb{position:absolute;display:block;padding:0;border:0;background:none;color:#fff6e6;--k:239,234,248;pointer-events:none;user-select:none;-webkit-user-select:none;touch-action:none;filter:drop-shadow(0 2px 0 rgba(8,5,16,.45))}
.mxft .kb svg{position:absolute;pointer-events:none;overflow:visible}
.mxft .kb .fc{inset:0;width:100%;height:100%}.mxft .kb .fc .f{fill:rgba(20,13,36,.5)}.mxft .kb .fc .e{fill:rgba(var(--k),.85)}
.mxft .kb .ic{left:calc(50% - 14px);top:calc(50% - 14px);width:28px;height:28px}
.mxft .kb.on{transform:translateY(2px);filter:none}.mxft .kb.on .fc .f{fill:rgba(var(--k),.6)}
.mxft .kb.u{--k:125,255,176}.mxft .kb.x{--k:159,208,255}.mxft .kb.p,.mxft .kb.sp{--k:255,154,92}.mxft .kb.k,.mxft .kb.sp.due{--k:177,140,255}
.mxft .kb.hint{color:#ffd36b;--k:255,211,107}.mxft .kb.hint .fc .f{fill:rgba(90,62,10,.7)}
.mxft .kb.sp .i2,.mxft .kb.sp.due .i1{display:none}.mxft .kb.sp.due .i2{display:block}
.mxft .kb.sp::after{content:"";position:absolute;inset:2px;border-radius:50%;background:linear-gradient(rgba(8,5,16,.72) calc(var(--r,0)*100%),transparent 0);pointer-events:none}
.mxft .kb b{position:absolute;left:-20px;right:-20px;top:calc(100% + 1px);text-align:center;font:400 10px/1 "Muurtal","Geist",system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000;opacity:0;transition:opacity .4s;pointer-events:none}.mxft .ftpad.nomi .kb b{opacity:1}
.mxft .ftsw{display:flex;flex-wrap:wrap;justify-content:center;gap:0 24px;margin-top:8px}:root:not(#_#_) .mxft .ftsw .mxecow{width:auto;margin:0}:root:not(#_#_) .mxft .ftsw .mxecor{margin:0!important}.mxft .kb.sup{--k:255,211,107;color:#ffd36b;visibility:hidden}.mxft .kb.sup.ready{visibility:visible;animation:ftSup 1s steps(4) infinite}
@keyframes ftSup{50%{filter:brightness(1.5) drop-shadow(0 0 6px rgba(255,211,107,.9))}}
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
.mxft.ftnet #ftPause,.mxft.ftnet #ftMoves{display:none}
.mxft .gm{--f-ink:var(--g-tx);--f-mut:var(--g-mut);--f-line:var(--g-fil);--f-vio:var(--g-pur);--f-acc:var(--accent-text)}
.mxft .ftp{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:var(--s-5);align-items:start;margin-top:var(--s-4)!important}
.mxft .ftc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--s-2)}.mxft .ftc button{min-width:0;padding:var(--s-1) 2px;border:1px solid var(--g-fil);border-radius:8px;background:none;color:var(--g-tx);font:500 var(--t-body)/1.25 "Geist",system-ui,sans-serif;text-align:center;cursor:pointer}.mxft .ftc button.on{border-color:var(--g-pur);background:var(--g-soft);box-shadow:inset 0 -3px 0 var(--g-pur)}@media (hover:hover){.mxft .ftc button:not(.on):hover{background:var(--g-hov)}}
.mxft .gm canvas[data-ch]{position:static!important;inset:auto!important;display:block;width:100%;height:auto;aspect-ratio:1;image-rendering:pixelated}
.mxft .ftd h3{margin:0;font:500 var(--t-section)/1.25 "Geist",system-ui,sans-serif}.mxft .ftd p{margin-top:var(--s-3);color:var(--ink-2)}
.mxft .ftll{list-style:none;margin-block:var(--s-3);padding:0;display:grid}.mxft .ftll li{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-3);padding:var(--s-2) 0;border-top:1px solid var(--g-fil)}.mxft .ftll li.empty{color:var(--g-mut);min-height:61px}.mxft .ftll li>span{flex:1;min-width:0}.mxft .ftll b{display:block}.mxft .ftll small{display:block}.mxft .gm .ftll canvas[data-ch]{width:44px;height:44px;flex:none}.mxft .mxu{color:var(--accent-text,#ffd36b);font-style:normal}
:root:not(#_#_) .mxft .gm .ftll li{border:0;border-top:1px solid var(--g-fil);border-radius:0;background:none}:root:not(#_#_) .mxft .gm .ftll li:last-child{border-bottom:1px solid var(--g-fil)}
.mxft .ftrm{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 var(--s-5)}.mxft .ftrm h4{margin:0 0 var(--s-1);font:500 var(--t-body)/1.4 "Geist",system-ui,sans-serif}.mxft .ftrm h4::before{content:"";display:inline-block;width:10px;height:10px;margin-right:6px;border-radius:2px;background:var(--c)}.mxft .ftrm .ftll{margin-block:0 var(--s-2)}
.mxft .ftnote{font-size:13px!important}.mxft .ftsend ol{display:none}.mxft .ftsend .mxname{margin:6px auto 4px}
.mxft .ftin{width:100%;max-width:260px;padding:10px 12px;border:1px solid var(--g-fil);border-radius:8px;background:var(--g-pan);color:var(--g-tx);font:inherit;font-size:16px;user-select:text;-webkit-user-select:text}
.mxft .mv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;text-align:left;margin:8px auto 12px;max-width:520px;font-size:14.5px;color:var(--f-mut);align-items:baseline}
.mxft .mv .kk{display:flex;gap:4px;justify-content:flex-end;align-items:center;flex-wrap:wrap}
.mxft .mv .kk i{font:500 11.5px "Geist",system-ui,sans-serif;font-style:normal;color:var(--f-ink);background:rgba(177,140,255,.14);border:1px solid var(--f-line);border-radius:7px;padding:2px 7px;white-space:nowrap}
.mxft .mv .kk i.bp{border-color:rgba(255,154,92,.8);color:#ffb98a}.mxft .mv .kk i.bk{border-color:rgba(177,140,255,.9);color:#cdb6ff}.mxft .mv .kk i.bs{border-color:#ffd36b;color:#ffd36b}
.mxft .mv .kk i.ic{display:inline-grid!important;place-items:center;padding:3px 6px!important;width:auto!important;height:auto!important;border-radius:7px!important;box-sizing:content-box}.mxft .mv .kk i.ic svg{width:17px;height:17px;display:block}
.mxft .mv .kk .or{font-size:12px;color:var(--f-mut);margin:0 2px}
.mxft .mv kbd{font:500 12px "Geist Mono",ui-monospace,monospace;color:var(--f-ink);background:rgba(177,140,255,.14);border:1px solid var(--f-line);border-radius:7px;padding:2px 7px;white-space:nowrap;justify-self:end}
.mxft .gm .mv{max-width:640px;margin-block:0;gap:var(--s-2) var(--s-4);font-size:var(--t-body);color:var(--ink-2)}:root:not(#_#_) .mxft .gm .mv h4{margin:var(--s-4) 0 0;font:500 var(--t-item)/1.4 "Geist",system-ui,sans-serif;letter-spacing:0;text-transform:none;color:var(--ink)}:root:not(#_#_) .mxft .gm .mv .kk i{border:1px solid var(--g-fil);border-image:none;border-radius:6px!important;background:none;color:var(--g-tx)}:root:not(#_#_) .mxft .gm .mv .sx{color:var(--accent-text);font-weight:500}
.mxft .mv b{font-weight:400;color:var(--f-ink)}.mxft .mv .sx{color:#ffd36b}
.mxft .mv h4{grid-column:1/-1;margin:8px 0 0;font:500 10.5px "Geist Mono",ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--f-vio)}
@media (max-width:699px){.mxft #ftAsk li>span{flex-basis:calc(100% - 60px)}.mxft #ftAsk .lab-btn{flex:1}.mxft .ftp{grid-template-columns:minmax(0,1fr);gap:var(--s-4)}}@media (max-height:499px){.mxft .ftc{grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}.mxft .ftp{grid-template-columns:minmax(0,1fr);gap:var(--s-3);margin-top:var(--s-2)!important}.mxft .ftd p{margin-top:var(--s-1)}}
@media (max-width:620px){.mxft .chs{grid-template-columns:repeat(4,1fr);gap:6px}.mxft .ch{padding:5px 3px 6px;border-radius:14px}.mxft .ch b{font-size:12.5px}.mxft .ch small{display:none}
  .mxft .ftover>div{padding:18px 14px}.mxft .ftover h2{font-size:34px}.mxft .ftover p{font-size:14px}}
@media (max-width:350px){.mxft .ftpad.r{transform:scale(.86);transform-origin:right bottom}.mxft .ftpad.l{transform:scale(.8);transform-origin:left bottom}}
@media (max-height:500px){
  .mxft .ftover h2{font-size:30px}.mxft .ftover>div{padding:12px 20px 14px}.mxft .ftover>div>.chs{max-width:124px!important;margin-block:4px!important}.mxft .ftsend+.ftnote{display:none}:root:not(#_#_) .mxft .ftover :is(.sub,.big,p){margin-block:2px 4px}:root:not(#_#_) .mxft .ftover .big{font-size:30px}:root:not(#_#_) .mxft .ftover .mxcr{margin-block:4px}}
  /* il carattere del gioco: titoli, nomi, tasti e numeri. Un pixel del disegno è un decimo del corpo: 15, 20, 30 e 40 cadono giusti sulla griglia */
  :root:not(#_#_#_) .mxft .gm h2,:root:not(#_#_#_) .mxft .ftover h2{font-family:"Muurtal","Geist",system-ui,sans-serif;font-weight:400;font-style:normal;font-synthesis:none;letter-spacing:0;font-size:30px;line-height:1.3;text-wrap:balance}
  :root:not(#_#_#_) .mxft .gm-bar>b,:root:not(#_#_#_) .mxft .gm h3,:root:not(#_#_#_) .mxft .ftover h3{font-family:"Muurtal","Geist",system-ui,sans-serif;font-weight:400;font-style:normal;font-synthesis:none;letter-spacing:0;font-size:20px;line-height:1.3}
  :root:not(#_#_#_) .mxft .gm .mv h4,:root:not(#_#_#_) .mxft .gm h4,:root:not(#_#_#_) .mxft .ftover h4,:root:not(#_#_#_) .mxft .ftover .kick,:root:not(#_#_#_) .mxft .kick{font-family:"Muurtal","Geist",system-ui,sans-serif;font-weight:400;font-style:normal;font-synthesis:none;letter-spacing:0;font-size:15px;line-height:1.4;text-transform:none}
  :root:not(#_#_#_) .mxft .mxcb,:root:not(#_#_#_) .mxft .mxcb b,:root:not(#_#_#_) .mxft .tb,:root:not(#_#_#_) .mxft .lab-btn,:root:not(#_#_#_) .mxft .ftover button.go,:root:not(#_#_#_) .mxft .ftover button.ghost{font-family:"Muurtal","Geist",system-ui,sans-serif!important;font-weight:400!important;font-style:normal;font-synthesis:none;letter-spacing:0;font-size:15px!important;line-height:1.3}
  :root:not(#_#_#_) .mxft .ftover .big{font-family:"Muurtal","Geist",system-ui,sans-serif;font-weight:400;font-style:normal;font-synthesis:none;letter-spacing:0;font-size:40px;line-height:1.2}
  @media (max-width:699px),(max-height:499px){:root:not(#_#_#_) .mxft .gm h2,:root:not(#_#_#_) .mxft .ftover h2{font-size:20px!important}:root:not(#_#_#_) .mxft .gm-bar>b{font-size:15px}:root:not(#_#_#_) .mxft .ftover .big{font-size:30px}}`;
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
  // icone a pixel, 14 × 14: # pieno, + mezzo tono
  const bmp = (t, cls = "") => { let a = "", b = ""; t.trim().split(/\s+/).forEach((r, y) => { for (let x = 0; x < r.length; x++) { if (r[x] === "#") a += `M${x} ${y}h1v1h-1z`; else if (r[x] === "+") b += `M${x} ${y}h1v1h-1z`; } }); return `<svg class="ic ${cls}" viewBox="0 0 14 14" shape-rendering="crispEdges" fill="currentColor"><path d="${b}" opacity=".45"/><path d="${a}"/></svg>`; };
  const PIX = {
    P: `.............. ...##.##.##... ..#++#++#++#.. ..#++#++#++##. ..#++#++#++#+# .####++#++#++# #++++##.##+++# #+++++++#++++# .####+++#++++# ..#+++++++++#. ..#+++++++++#. ...#+++++++#.. ...#########.. ..............`,
    K: `.............. ..######...... ..#++++#...... ..######...... ..#++++#...... ..#++++#...... ..#++++##..... ..#++++++##... ..#++++++++##. ..#++++++++++# ..############ ..##..####.### .............. ..............`,
    U: `.............. ......##...... .....####..... ....######.... ...########... ..####..####.. ..##..##..##.. .....####..... ....######.... ...###..###... ...#......#... .............. ..++++++++++.. ..............`,
    X: `.............. .....#####.... ...##.....#... ..#.........#. ..#.........#. .#.........### .#........#### ............## .+.........#.. .............. +++.+++....... .............. ++++++.+++.... ..............`,
    S: `.............. .......###.... ......###..... .....###...... ....###....... ...########... ..########.... .....####..... ....###....... ....##........ ...##......... ...#.......... .............. ..............`,
    1: `.............. .............. .......####... .....##++++#.. +++.#++##++#.. ....#+####++#. ++++#+####++#. ....#++##+++#. +++.#++++++#.. .....#++++#... ......####.... .............. .............. ..............`,
    2: `......##...... ......##...... .....#++#..... .....#++#..... ....#++++#.... .###++##++###. #++++####++++# #++++####++++# .###++##++###. ....#++++#.... .....#++#..... .....#++#..... ......##...... ......##......`,
    G: `.............. .......+...... .......+...... ...#.......#.. ...##.....##.. ...###...###.. ##########.... ##########.... ...###...###.. ...##.....##.. ...#.......#.. .......+...... .......+...... ..............`,
    D: `.............. ..##......##.. ..###....###.. ...###..###... ....######.... .....####..... ..##..##..##.. ..###....###.. ...###..###... ....######.... .....####..... ......##...... .............. ..++++++++++..`,
    F: `.............. .............. ......##...... ......###..... .......###.... ........###... .###########.. .###########.. ........###... .......###.... ......###..... ......##...... .............. ..............`,
    B: `.............. .............. ......##...... .....###...... ....###....... ...###........ ..###########. ..###########. ...###........ ....###....... .....###...... ......##...... .............. ..............` };
  PIX.G = `.............. .............. ...#......#... ...##....##... ...###..###... #######..##### #######..##### ...###..###... ...##....##... ...#......#... .............. .....++++..... .............. ..............`;
  const ICON = Object.fromEntries(Object.entries(PIX).map(([k, t]) => [k, bmp(t)])); ICON.E = ICON[1];
  // la faccia del tasto: un tondo a pixel da 2, con il filo colorato
  const face = d => { const n = d / 2, r = n / 2, dentro = (x, y) => x >= 0 && y >= 0 && x < n && y < n && Math.hypot(x + .5 - r, y + .5 - r) <= r; let f = "", e = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (dentro(x, y)) { const p = `M${x} ${y}h1v1h-1z`; if (dentro(x - 1, y) && dentro(x + 1, y) && dentro(x, y - 1) && dentro(x, y + 1)) f += p; else e += p; }
    return `<svg class="fc" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path class="f" d="${f}"/><path class="e" d="${e}"/></svg>`; };
  // un tasto: x e y sono il centro, contati dall'angolo in basso (a destra per i colpi, a sinistra per le frecce)
  const tasto = (k, cls, nome, d, x, y, lato, ic) => `<button class="kb ${cls}" type="button" data-k="${k}" aria-label="${nome}" style="width:${d}px;height:${d}px;${lato}:${x - d / 2}px;bottom:${y - d / 2}px">${face(d)}${ic || ICON[k]}${lato === "right" ? `<b>${nome}</b>` : ""}</button>`;
  const dirSvg = r => `<svg viewBox="0 0 24 24" style="transform:rotate(${r}deg)"><path d="M8 5l8 7-8 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  box.innerHTML = '<canvas class="wld"></canvas><canvas class="hudc"></canvas><div class="fthud"><span class="mxleft"><button class="mxhome" type="button" title="Esci dal gioco (Esc)" aria-label="Esci dal gioco">' + (window.MX_HOME_ICON || "⌂") + '<span>Home</span></button></span><span class="sp"></span>' +
    '<button class="tb" id="ftMoves" type="button">Mosse</button><button class="tb" id="ftPause" type="button">Pausa</button></div>' +
    '<div class="ftpad l">' + tasto("L", "dir", "Indietro", 62, 47, 50, "left", ICON.B) + tasto("R", "dir", "Avanti", 62, 121, 50, "left", ICON.F) + '</div>' +
    // ad arco attorno al pollice: Pugno al centro, gli altri a pari distanza. Presa: Pugno e Calcio insieme, o il punto in mezzo. La Super compare solo quando è pronta
    '<div class="ftpad r">' + tasto("P", "p", "Pugno", 62, 104, 70, "right") + tasto("K", "k", "Calcio", 54, 46, 130, "right") + tasto("E", "sp", "Speciale", 48, 116, 152, "right", bmp(PIX[1], "i1") + bmp(PIX[2], "i2")) +
    tasto("U", "u", "Salta", 48, 173, 112, "right") + tasto("X", "x", "Schiva", 48, 180, 46, "right") + tasto("S", "sup", "Super", 46, 46, 204, "right") + '</div>' +
    '<div class="ftover" id="ftO"></div>';
  document.body.append(box);
  const cv = box.querySelector("canvas.wld"), wg = cv.getContext("2d", { willReadFrequently: true }), hc = box.querySelector("canvas.hudc"), hg = hc.getContext("2d"), over = box.querySelector("#ftO"), supBtn = box.querySelector(".kb.sup"), spBtn = box.querySelector(".kb.sp");
  // il mondo si disegna su due tele piccole: lo sfondo (wg) e, sopra, ombre ed effetti (eg). g è quella su cui si disegna adesso
  const PXL = { ...window.MX_PX, ...window.MX_KFONT }, ec = PXL.mk(8, 8), eg = ec.getContext("2d", { willReadFrequently: true });
  const bc = PXL.mk(8, 8), bg = bc.getContext("2d", { willReadFrequently: true }); let bgAt = { x: 0, s: 0, t: -1e9, g: null };   // lo sfondo già pronto
  let g = wg;
  let TOUCH = false;   // si ricontrolla a ogni misura: un computer con lo schermo touch o un telefono emulato
  const RC = document.documentElement.classList;
  const SFX = (n, v) => { if (G && G.net === "host" && G.sfxq) G.sfxq.push([n, v]); return window.MX_SFX && window.MX_SFX(n, v); };   // online: chi fa girare la partita manda i suoni anche all'altra
  const MUSIC = on => window.MX_MUSIC && window.MX_MUSIC("mimi-musica", on);
  if (window.MX_SOUND_BTN) { const hb = box.querySelector(".mxhome"); hb.after(window.MX_SOUND_BTN(), window.MX_SOUND_BTN("music"), window.MX_SOUND_BTN("eco"), window.MX_SOUND_POP()); }
  const rec = () => { try { return +localStorage.getItem("milkex.fight") || 0; } catch { return 0; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // misure: lo schermo può ruotare, quindi si ricontrollano a ogni fotogramma
  let W = 0, H = 0, D = 1, PX = 1, S = 1, SB = 1, GY = 0, CAMX = 750, SAFE = 0;
  // risparmio energetico (lo stesso interruttore di tutti i giochi): 30 fotogrammi al secondo e meno pixel da disegnare
  let ECO = window.MX_ECO.on(); addEventListener("mxeco", () => { ECO = window.MX_ECO.on(); if (!box.hidden) size(); });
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
    // pixel da sala giochi: la mucca è alta circa 115 pixel, e ogni pixel occupa un numero intero
    // di punti dello schermo, così sono tutti quadrati e uguali
    const dr = window.devicePixelRatio || 1, n = Math.max(Math.ceil(dr * 1.7), Math.round(dr * 232 * SB / (ECO ? 88 : 116))); PX = dr / n;
    cv.width = ec.width = Math.ceil(W * PX); cv.height = ec.height = Math.ceil(H * PX); hc.width = Math.round(W * D); hc.height = Math.round(H * D);
    cv.style.setProperty("width", cv.width / PX + "px", "important"); cv.style.setProperty("height", cv.height / PX + "px", "important"); cv.style.setProperty("right", "auto"); cv.style.setProperty("bottom", "auto");
  };
  addEventListener("resize", () => { if (!box.hidden) size(); });
  // l'arena è un anello lungo WORLD: chi esce da destra rientra da sinistra, quindi nessuna finisce al muro.
  // wr dà la distanza più corta sull'anello, col segno (positiva = a destra)
  const WORLD = 1500, wr = d => d - WORLD * Math.round(d / WORLD), gap = (a, b) => wr(b.x - a.x);

  // ------------------------------------------------------------------ disegno della mucca in piedi
  // le mucche sono modelli 3D: li costruisce milk-fight3d.js; qui ci sono i loro abiti. L'arena la disegna milk-fight-arena.js
  const F3 = window.MX_F3D, AR = window.MX_ARENA;
  const SHIRT = ["#f4f0e7", "#cdc4b8"];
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
  const MIX = new Map();
  const mix = (a, b, k) => { const key = a + b + k; let v = MIX.get(key); if (v) return v;
    const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b);
    v = "#" + A.map((x, i) => Math.round(x + (B[i] - x) * k).toString(16).padStart(2, "0")).join(""); MIX.set(key, v); return v; };
  const KX = window.MX_CHEST, kab = id => !!KX && !!G && !G.net && KX.ab("fight", id), kv = s => KX ? KX.val("fight", s) : null;   // le abilità valgono solo contro i bot
  const dress = ch => { const m = kv("manto"), a = kv("colpi"); if (!m && !a) return ch; const o = { ...ch }; if (m) { o.fur = m.fur; o.spots = m.spots; } if (a) { o.aura = a.c; o.s1 = { ...ch.s1, col: a.c }; } return o; };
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
    UP: { an: "upper", st: 80, ac: 100, rc: 300, dmg: 64, reach: 92, h: "mid", kb: 160, stun: 520, up: 820, crouch: false },
    // la presa: afferra chi para, ma da vicino e solo chi è in piedi. A vuoto lascia scoperte. Chi è afferrata si libera con lo stesso tasto (vedi catchIt)
    GR: { an: "grab", st: 95, ac: 70, rc: 340, dmg: 0, reach: 72, h: "mid", kb: 0, stun: 0, grab: true, step: 160 } };

  // ------------------------------------------------------------------ stato del gioco
  let G = null, raf = 0, last = 0, CK = 0, hudAt = 0;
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
    G.warm = null; G.roundDmg = 0; G.tookDmg = 0; G.cine = null; G.fin = null; G.banner = null;
    if (G.round === 1 && !RC.contains("noanim")) { G.phase = "cine"; G.cine = { k: "intro", l: G.roster ? [0, 2, 1, 3] : [0, 1], i: 0, t0: now(), br: G.roster ? 1 : 0 }; }   // prima dell'incontro si presentano tutte
    else roundIntro();
    CAMX = WORLD / 2;
  }

  // ------------------------------------------------------------------ comandi
  // la direzione dei comandi è relativa a dove guarda la mucca: F avanti, B indietro
  const KEYS = { ArrowLeft: "L", a: "L", A: "L", ArrowRight: "R", d: "R", D: "R", ArrowUp: "U", w: "U", W: "U", ArrowDown: "D", s: "D", S: "D",
    j: "P", J: "P", z: "P", Z: "P", k: "K", K: "K", x: "K", X: "K", l: "X", L: "X", c: "X", C: "X", i: "S", I: "S", v: "S", V: "S", u: "1", U: "1", o: "2", O: "2", h: "G", H: "G" };
  const roundIntro = () => { G.phase = "intro"; G.t0 = now(); G.banner = { a: "Round " + G.round, b: "Combatti!", t: rt() }; };
  // ------------------------------------------------------------------ scene filmate (milk-fight-cine.js)
  // fine di una scena: la presentazione passa alla prossima e poi al round, la mossa finale chiude l'incontro
  function cineNext() {
    const c = G.cine; if (!c) return;
    if (c.k === "intro") { if (++c.i < c.l.length) { c.t0 = now(); return; } G.cine = null; roundIntro(); }
    else { const v = G.F[c.v]; G.cine = null; v.st = "ko"; v.t0 = now() - 900; v.x = ((v.x + G.F[c.l[0]].dir * 60) % WORLD + WORLD) % WORLD; v.vx = v.vy = v.y = 0; G.phase = "koing"; G.koT = now() - 1250; }
    CAMX = mine().x; S = SB; bgAt.t = -1e9;
  }
  // un tocco o un tasto salta la scena; online no, la stanno guardando anche altre persone
  const cineSkip = () => { if (G && !G.net && !G.paused && G.phase === "cine" && G.cine && now() - G.cine.t0 > (G.cine.k === "fin" ? 900 : 250)) { SFX("clic", .5); cineNext(); } };
  // l'ultimo colpo dell'incontro non atterra: chi ha perso barcolla e chi vince ha qualche secondo per la mossa finale
  function finishHer(d, a) {
    d.st = "dizzy"; d.t0 = now(); d.hp = 0; d.vx = d.vy = 0; d.mv = d.want = null; d.kdNext = false; d.counterUntil = d.mirrorUntil = d.auraUntil = d.shieldUntil = d.slowUntil = 0; for (const k in d.held) d.held[k] = 0;
    G.proj = []; G.traps = []; G.clouds = []; G.jobs = []; G.nuke = null; a.slowUntil = 0; if (a.st === "cast") a.st = "idle";
    G.phase = "finish"; G.fin = { a: a.slot, v: d.slot, t: now(), go: a.cpu ? Math.random() < .4 + (a.lvl || .5) * .5 : null }; G.slowmo = rt() + 500; G.flashUntil = now() + 140;
    G.banner = { a: "Finiscila!", b: "", t: rt(), col: "#ff3c2e", big: true }; SFX("nightmare-fine"); SFX("lab-cannone", .5);
  }
  function ultimate(f) {
    if (!G || G.phase !== "finish" || f.slot !== G.fin.a || f.st === "hit" || f.st === "ko") return false;
    const v = G.F[G.fin.v]; f.dir = gap(f, v) > 0 ? 1 : -1; f.st = "idle"; f.mv = f.want = null; f.y = v.y = 0; f.vx = f.vy = v.vx = v.vy = 0; f.flash = v.flash = -1e9;
    G.fx = []; G.parts = []; G.txt = []; G.jobs = []; G.banner = null; G.shake = 0; G.hitstop = G.slowmo = G.freezeUntil = 0; G.flashUntil = 0;
    if (f === G.A && !f.cpu) G.score += 500;
    G.phase = "cine"; G.cine = { k: "fin", l: [f.slot], i: 0, v: v.slot, t0: now() }; SFX("record", .8); return true;
  }
  function press(f, k) {
    if (!G || G.paused) return;
    if (G.phase === "cine") return cineSkip();
    if (k in f.held) f.held[k] = 1;
    const tok = k === "L" ? (f.dir > 0 ? "B" : "F") : k === "R" ? (f.dir > 0 ? "F" : "B") : k;
    f.buf.push([tok, now()]); if (f.buf.length > 14) f.buf.shift();
    const fin = G.phase === "finish" && f.slot === G.fin.a; if (G.phase !== "fight" && !fin) return;
    if (k === "S") return fin ? ultimate(f) : trySuper(f);
    // Pugno e Calcio insieme valgono come il tasto Presa: il colpo già partito diventa una presa
    const ins = !fin && (k === "P" || k === "K") && f.buf.some(([q, at]) => q === (k === "P" ? "K" : "P") && now() - at <= 80);
    if ((k === "G" || ins) && f.st === "hit" && now() < (f.techUntil || 0)) return tech(f);
    if (ins && f.want && f.want.k !== k && /[PK]/.test(f.want.k)) k = "G";
    else if (ins && f.st === "attack" && !f.hitDone && !f.mv.air && /^(P1|K1|FK|DP|DK)$/.test(f.mv.id) && now() - f.mvT <= 90) { startMove(f, "GR"); return; }
    // pugno, calcio, salto e schivata: se la mucca è occupata il tasto resta in memoria per un attimo e parte appena può
    if ("PKUX12G".includes(k)) { f.want = { k, at: now() }; act(f); return; }
    // due volte avanti (o indietro): scatto
    if (tok === "F" && seq(f, ["F", "F"], 300)) dashStep(f, 1);
    if (tok === "B" && seq(f, ["B", "B"], 300)) dashStep(f, -1);
  }
  const BUFFER = 240;
  function act(f) {
    const w = f.want; if (!w) return;
    if (now() - w.at > BUFFER) { f.want = null; return; }
    const ok = w.k === "U" ? jump(f) : w.k === "X" ? dodge(f) : w.k === "G" ? grab(f) : w.k === "1" || w.k === "2" ? cast(f, "s" + w.k) : attack(f, w.k, w.at);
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
  function dashStep(f, d) { if (busy(f) || !onGround(f)) return; f.vx = d * f.dir * (d > 0 ? 980 : 820); f.dashT = now(); f.dashD = d; dust(f.x, 2, -d * f.dir); }
  function dodge(f) {
    const t = now();
    if (f.st === "ko" || f.st === "down" || f.st === "hit") return false;
    if (t < f.dodgeCd) return true;   // ancora in ricarica: il tasto si scarta
    if (f.st === "attack" && !f.mv.lock && t - f.mvT < (f.mv.st || 0)) { /* annulla l'avvio */ } else if (f.st === "attack" || f.st === "cast") return false;
    const fwd = (f.dir > 0 ? f.held.R : f.held.L) ? 1 : -1;   // avanti: rotola attraverso l'avversaria
    f.st = "dodge"; f.t0 = t; f.iUntil = t + 330; f.dodgeCd = t + 650; f.mv = null;
    f.vx = fwd * f.dir * (fwd > 0 ? 820 : 640); f.rollF = fwd > 0; if (!onGround(f)) f.vy = Math.max(f.vy, 200);
    return true;
  }
  // specialità con un tasto solo: valgono negli stessi momenti di quelle fatte con la croce
  function cast(f, slot) {
    if (busy(f) && f.st !== "attack") return false;
    const m = f.mv, free = f.st !== "attack", cancel = !free && f.hitDone && !m.air && m.id !== "dash" && now() - f.mvT > m.st;
    return (free && onGround(f)) || cancel ? special(f, slot) : false;
  }
  function grab(f) {
    if (G.phase !== "fight") return true;
    return busy(f) || !onGround(f) ? false : startMove(f, "GR");
  }
  // si può afferrare chi è a terra e in sé: non chi è stordita, sta parando un colpo proprio adesso, rotola o si sta rialzando
  const canCatch = (o, t) => o.y < 8 && o.iUntil <= t && t >= (o.stunUntil || 0) + 180 && t >= (o.noGr || 0) && !/^(hit|down|ko|dodge|dizzy|jump)$/.test(o.st);
  const HOLD = 330;
  function catchIt(a, o) {
    const t = now(); a.comboT = 0; o.st = "hit"; o.t0 = t; o.mv = o.want = null; o.hitH = "mid"; o.vx = o.vy = o.y = 0; o.counterUntil = 0; o.stunUntil = t + HOLD + 230; o.dir = -a.dir; o.x = a.x + a.dir * 70;
    o.heldBy = a.slot; o.techUntil = t + 270; a.vx = 0; a.mv = { an: "toss", st: HOLD, ac: 120, rc: 210, id: "GT", lock: true, kd: true }; a.mvT = t; a.hitDone = false; o.grd = 0;
    // la stessa mucca che afferra di continuo: ogni presa fa meno male e chi la subisce se l'aspetta. Dopo sette secondi senza prese si riparte da capo
    a.grN = t - (a.grT || -1e9) < 7000 ? Math.min(3, (a.grN || 0) + 1) : 0; a.grT = t; o.noGr = t + 2200; const forza = [1, .7, .45, .3][a.grN];
    G.hitstop = rt() + 60; SFX("clic", .8); say(o, "presa!", "#ffd36b");
    if (o.cpu && Math.random() < .06 + (o.lvl || .5) * .4 + a.grN * .15) later(110 + Math.random() * 120, () => tech(o));
    later(HOLD, () => {
      const mia = o.heldBy === a.slot; if (mia) o.heldBy = null;
      if (mia && G.phase === "fight" && o.st === "hit" && a.st === "attack" && a.mv && a.mv.id === "GT") { a.hitDone = true; hurt(o, 110 * forza * a.ch.pow * (a.auraUntil > now() ? a.ch.sup.mul || 1.6 : 1), a, { h: "mid", kb: 620, stun: 620, up: 520, kd: true }); }
    });
  }
  // chi è afferrata si libera: nessuna perde vita e si torna a distanza
  function tech(o) {
    const t = now(), a = o.heldBy != null && G.F[o.heldBy]; if (!a || G.phase !== "fight" || o.st !== "hit" || t >= o.techUntil) return;
    o.heldBy = null; o.techUntil = 0; for (const [f, d] of [[o, a.dir], [a, -a.dir]]) { f.st = "block"; f.t0 = t; f.stunUntil = t + 180; f.mv = f.want = null; f.vx = d * 420; }
    sparks((o.x + a.x) / 2, 130, "#9fd0ff", 10); say(o, "libera!", "#9fd0ff"); SFX("mimi-salto", .6);
  }
  // specialità: ↓ → Pugno (S1), ← → Calcio (S2), ↓ ↓ Pugno o tasto Super (Super).
  // Si fanno da ferme o subito dopo un colpo andato a segno (cancel, come nei picchiaduro da sala giochi).
  function attack(f, b, at = now()) {
    const t = now();
    if (f.st === "hit" || f.st === "ko" || f.st === "down" || f.st === "dodge" || f.st === "cast") return false;
    const free = f.st !== "attack", m = f.mv;
    const cancel = !free && f.hitDone && !m.air && m.id !== "dash" && t - f.mvT > m.st;
    if ((free && onGround(f)) || cancel) {
      if (b === "P" && (f.meter >= 100 || G.phase === "finish") && motion(f, ["D", "D"], at, 500)) { G.phase === "finish" ? ultimate(f) : trySuper(f); return true; }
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
    if (G.phase === "finish") return ultimate(f);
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
      d.hp = Math.max(1, d.hp - chip); d.st = "block"; d.t0 = t; d.stunUntil = t + 160; d.grd = Math.min(5, (d.grd || 0) + 1); d.vx = -d.dir * 220;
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
    sparks(d.x - away * 30, hy, o.proj ? a.ch.aura : "#ffd36b", dmg > 60 ? 6 : 3);
    G.fx.push({ k: "spark", x: d.x - away * 30, y: hy + d.y, t, col: o.proj ? a.ch.aura : "#ffd36b", dur: dmg > 80 ? 260 : 180, big: dmg > 60 });
    if (onGround(a) && !o.proj) a.vx = -a.dir * 110;   // chi colpisce rimbalza un po' indietro
    G.hitstop = rt() + (dmg > 80 ? 150 : dmg > 50 ? 100 : 75); G.shake = Math.max(G.shake, dmg > 50 ? Math.min(9, dmg / 12) : 0);
    if (dmg > 60 || (a.combo || 0) >= 3) { G.zk = Math.max(G.zk || 0, dmg > 80 ? .05 : .025); if (dmg > 80) dust(d.x, 3, -a.dir); }   // colpo forte o fine combo: la telecamera dà uno strattone
    SFX(dmg > 80 ? "nightmare-danno" : "nightmare-colpito", .9);
    if (d.hp <= 0) ko(d, a);
  }
  function ko(d, a) {
    if (G.phase === "fight" && a && G.wins[a.tm] === 1 && a.st !== "ko" && !G.F.some(o => o !== d && o.tm === d.tm && o.st !== "ko")) return finishHer(d, a);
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
      if (atk && o.mv.grab) { if (R() < .08 + L * .42 + (o.grN || 0) * .15) { away(); tap(R() < .6 ? "X" : "U"); ai.next = t + 320; } else ai.next = t + 90; return; }   // da una presa non ci si para: si salta o si rotola via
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
    // chi para spesso, o sta ferma in guardia, si fa afferrare
    if (dist < 106 && canCatch(o, t) && R() < .005 + L * .015 + (o.grd || 0) * (.012 + L * .025) + (o.held[dx > 0 ? "R" : "L"] ? .01 + L * .03 : 0)) { grab(f); ai.next = t + 420; return; }
    // chi arretra in guardia resta sempre appena fuori portata: scatto e presa
    if (dist >= 106 && dist < 215 && o.held[dx > 0 ? "R" : "L"] && canCatch(o, t) && R() < .006 + L * .03) { dashStep(f, 1); later(95, () => { if (G.phase === "fight" && Math.abs(gap(f, o)) < 135) grab(f); }); ai.next = t + 520; return; }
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
      if (m.grab && e > m.st && e < m.st + m.ac) { const o = foes(f).find(o => canCatch(o, t) && gap(f, o) * f.dir > -10 && gap(f, o) * f.dir < m.reach + 36); if (o) { catchIt(f, o); return; } }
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
    if (onGround(f) && free && !(f.vy > 0)) {   // appena saltata non torna a camminare
      f.dir = gap(f, o) > 0 ? 1 : -1;
      if (f.held.D) { f.st = "crouch"; f.vx *= .7; }
      else {
        const hx = f.held.R - f.held.L, back = hx * f.dir < 0;
        // colpo o presa in arrivo da vicino: chi tiene indietro si ferma in guardia invece di camminare via
        if (back && o.st === "attack" && o.mv && !o.mv.lock && Math.abs(gap(f, o)) < 190 && t - o.mvT < o.mv.st + o.mv.ac) { f.vx *= .3; f.st = "idle"; }
        else if (hx && !(f.dashT && t - f.dashT < 180)) { f.vx = hx * 270 * spd(f) * (back ? .78 : 1); f.st = "walk"; }
        else if (!(f.dashT && t - f.dashT < 180)) { f.vx *= .6; f.st = "idle"; }
      }
    }
    if (!onGround(f) || f.vy > 0) {
      f.vy -= 2700 * dts / 1000; f.y += f.vy * dts / 1000;
      if (f.y <= 0) { if (f.vy < -500 && (f.st === "hit" || f.st === "ko")) { f.vy = -f.vy * .35; f.y = .6; G.shake = Math.max(G.shake, 6); sparks(f.x, 5, "#d8c8b0", 8); dust(f.x, 7); f.x += f.vx * dts / 1000; return; }   // rimbalzo a terra
        f.y = 0; f.vy = 0; if (f.st === "jump") { f.st = "idle"; f.land = t; dust(f.x, 2); } if (f.st === "attack" && f.mv && f.mv.air) { f.st = "idle"; f.mv = null; } f.vx *= .4; }
    } else if (f.st !== "walk" && !(f.dashT && t - f.dashT < 170)) f.vx *= Math.pow(.0009, dt / 1000 * (f.st === "dodge" || f.st === "hit" ? .7 : 1.4));
    f.x += f.vx * dts / 1000;
    f.x = (f.x % WORLD + WORLD) % WORLD;
  }
  function update(dt, t) {
    if (G.jobs.length) { const due = G.jobs.filter(j => j.at <= t); G.jobs = G.jobs.filter(j => j.at > t); for (const j of due) j.fn(); }
    if (G.phase === "fight") for (const f of G.F) if (f.cpu) think(f);
    if (G.phase === "finish") { const e = t - G.fin.t, a = G.F[G.fin.a], v = G.F[G.fin.v]; if (a.cpu && e > 1500) { if (G.fin.go) ultimate(a); else ko(v, a); } else if (e > 6500) ko(v, a); if (G.phase === "cine") return; }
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
      if (Math.random() < .2) G.parts.push({ x: p.x - Math.sign(p.vx || 1) * 14, y: p.y + (Math.random() - .5) * 16, vx: -p.vx * .1, vy: 60, t, col: p.col, life: 260 });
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
    for (const f of G.F) { const tr = f.st === "attack" && f.mv.id === "dash";
      if (tr && t - (f.trT || 0) > 70) { f.trT = t; if (f._S) (f.trail = f.trail || []).push({ x: f.x, y: f.y, P: f._P, S: f._S, dir: f.dir, t }); }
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
  // ogni personaggio ha la sua guardia e il suo carattere: volto = [in guardia, quando vince, quando l'avversario è a terra]
  // GB(davanti, dietro, anche): le gambe si danno come fa chi disegna, cioè dove stanno i piedi e quanto sono alte le anche (87: gambe dritte)
  const passoG = (x, h, cr = .12) => window.MX_PASSO(x, h, 45 - cr * 5.6);
  const GB = (f, b, h, cr) => { const F = passoG(f, h, cr), B = passoG(b, h, cr); return { legF: F[0], kneeF: F[1], legB: B[0], kneeB: B[1], piF: f, piB: b, an: h }; };
  const GUARDIA = {
    einstein: { armFa: .85, armFb: 1.75, armBa: .3, armBb: 2.15, ...GB(22, -26, 80), lean: .08, tw: .05 },
    curie: { armFa: .8, armFb: 2.0, armBa: .35, armBb: 2.25, ...GB(18, -26, 81), lean: .1, tw: -.05 },
    newton: { armFa: 1.2, armFb: .85, armBa: -.45, armBb: 1.9, ...GB(26, -22, 82), lean: .02, tw: .25 },
    oppenheimer: { armFa: .5, armFb: 1.6, armBa: .1, armBb: 1.8, ...GB(15, -17, 84), lean: .03, tw: .1 },
    tesla: { armFa: 1.15, armFb: 1.2, armBa: .5, armBb: 1.9, ...GB(24, -24, 81), lean: .05, tw: .12 },
    noether: { armFa: 1.05, armFb: 1.35, armBa: .3, armBb: 1.85, ...GB(30, -30, 73), lean: .06, tw: .08 },
    schrodinger: { armFa: .85, armFb: 1.95, armBa: .45, armBb: 2.1, ...GB(20, -24, 78), lean: .16, tw: 0 },
    meitner: { armFa: 1.2, armFb: 1.15, armBa: .25, armBb: 2.2, ...GB(20, -24, 82), lean: .02, tw: .18 } };
  const VOLTO = { einstein: ["furbo", "linguaccia", "linguaccia"], curie: ["arrabbiato", "felice", "furbo"], newton: ["arrabbiato", "sorrisone", "risata"], oppenheimer: ["pensieroso", "furbo", "fischio"], tesla: ["furbo", "entusiasta", "sorrisone"], noether: ["arrabbiato", "entusiasta", "occhiolino"], schrodinger: ["perplesso", "risata", "occhiolino"], meitner: ["furbo", "felice", "fischio"] };
  const guardia = ch => ({ ...STANCE, ...GUARDIA[ch.id] });
  // la vittoria: [posa bassa, posa alta], ci si dondola in mezzo
  const TRIONFO = {
    einstein: [{ armFa: 2.5, armFb: .6, armBa: -.6, armBb: 2.4, lean: -.12, head: -.15, legF: .5, kneeF: .5, legB: -.4, kneeB: .2 }, { armFa: 2.9, armFb: .2, armBa: -.7, armBb: 2.3, lean: -.24, head: -.2, legF: .35, kneeF: .1, legB: -.3, kneeB: .05 }],
    curie: [{ armFa: 2.6, armFb: .35, armBa: -.7, armBb: 2.3, lean: -.05, legF: .4, kneeF: .3, legB: -.4, kneeB: .1 }, { armFa: 2.85, armFb: .1, armBa: -.7, armBb: 2.3, lean: -.14, head: -.15, legF: .3, kneeF: .05, legB: -.35, kneeB: .05 }],
    newton: [{ armFa: 1.5, armFb: 1.2, armBa: -.7, armBb: 2.3, lean: -.1, legF: .6, kneeF: .5, legB: -.4, kneeB: .05 }, { armFa: 1.9, armFb: .7, armBa: -.7, armBb: 2.3, lean: -.24, head: -.25, legF: .5, kneeF: .3, legB: -.4, kneeB: .05 }],
    oppenheimer: [{ armFa: .4, armFb: 2.3, armBa: -.7, armBb: 2.3, lean: -.06, legF: .3, kneeF: .15, legB: -.25, kneeB: .05 }, { armFa: .6, armFb: 2.3, armBa: -.7, armBb: 2.3, lean: -.14, head: -.1, legF: .3, kneeF: .05, legB: -.25, kneeB: .05 }],
    tesla: [{ armFa: 2.1, armFb: .3, armBa: -1.6, armBb: -.5, lean: -.12, legF: .5, kneeF: .3, legB: -.5, kneeB: .05, apri: 1 }, { armFa: 2.4, armFb: .2, armBa: -2, armBb: -.4, lean: -.26, head: -.25, legF: .5, kneeF: .15, legB: -.5, kneeB: .05, apri: 1 }],
    noether: [{ armFa: 1.3, armFb: 2.3, armBa: 1.1, armBb: 2.2, lean: .1, legF: .5, kneeF: .9, legB: -.4, kneeB: .6 }, { armFa: 2.7, armFb: .25, armBa: -2.4, armBb: -.3, tw: .3, lean: -.14, head: -.2, legF: .2, kneeF: .05, legB: -.2, kneeB: .05 }],
    schrodinger: [{ armFa: 1.2, armFb: 2.2, armBa: -.7, armBb: 2.4, lean: .14, legF: .4, kneeF: .5, legB: -.3, kneeB: .3 }, { armFa: 2.7, armFb: .5, armBa: -.7, armBb: 2.4, lean: -.16, head: -.15, legF: .3, kneeF: .05, legB: -.3, kneeB: .05 }],
    meitner: [{ armFa: .9, armFb: 1.9, armBa: .7, armBb: 2, lean: .04, legF: .25, kneeF: .1, legB: -.2, kneeB: .05, apri: 1 }, { armFa: 2.3, armFb: .6, armBa: -.6, armBb: 2.3, lean: -.14, head: -.1, legF: .25, kneeF: .05, legB: -.25, kneeB: .05, apri: 1 }] };
  const PB = (b, h) => { const q = passoG(b, h); return { legB: q[0], kneeB: q[1] }; };   // solo la gamba d'appoggio, per i calci
  const CR = { crouch: 1, ...GB(24, -18, 47, 1), lean: .24, armFa: .8, armFb: 2.05, armBa: .45, armBb: 2.25 };
  // [caricamento, colpo] per ogni animazione: il peso va sulla gamba dietro e poi passa su quella davanti, il busto (tw) si svita e il braccio arriva per ultimo
  const ANIM = {
    jab: [{ armFa: .5, armFb: 2.3, armBa: .45, armBb: 2.25, lean: .02, tw: -.2, ...GB(26, -20, 79) }, { armFa: 1.5, armFb: .08, armBa: .3, armBb: 2.35, lean: .2, tw: .36, ...GB(26, -36, 77) }],
    cross: [{ armBa: -.15, armBb: 2.35, armFa: .9, armFb: 1.8, lean: 0, tw: .3, ...GB(28, -18, 78) }, { armBa: 1.5, armBb: .08, armFa: .35, armFb: 2.35, lean: .28, tw: -.3, ...GB(22, -42, 75) }],
    upper: [{ armFa: -.1, armFb: 1.5, armBa: .45, armBb: 2.2, lean: .32, tw: -.35, ...GB(24, -24, 64) }, { armFa: 2.6, armFb: .5, armBa: -.15, armBb: 1.7, lean: -.12, tw: .4, ...GB(14, -20, 86) }],
    kick: [{ legF: 1.15, kneeF: 1.9, ...PB(-4, 82), lean: -.04, tw: -.2, armFa: .85, armFb: 1.9, armBa: .3, armBb: 2.1 }, { legF: 1.62, kneeF: .08, ...PB(3, 84), lean: -.34, tw: .3, armFa: .45, armFb: 1.5, armBa: -.4, armBb: 1.2 }],
    front: [{ legF: 1.4, kneeF: 2.1, ...PB(-6, 82), lean: .04, armFa: .85, armFb: 2.0, armBa: .4, armBb: 2.15 }, { legF: 1.52, kneeF: .06, ...PB(-8, 83), lean: -.26, tw: .18, armFa: .5, armFb: 1.8, armBa: -.2, armBb: 1.7 }],
    high: [{ legF: 1.35, kneeF: 2.1, ...PB(-2, 82), lean: -.08, tw: -.25, armFa: .95, armFb: 1.8, armBa: .25, armBb: 1.95 }, { legF: 2.25, kneeF: .08, ...PB(6, 85), lean: -.56, tw: .36, armFa: .5, armFb: 1.2, armBa: -.5, armBb: 1 }],
    spin: [{ spin: Math.PI, legF: .95, kneeF: 1.9, lean: .06, ...PB(-2, 80), armFa: .95, armFb: 2, armBa: .6, armBb: 2 }, { spin: Math.PI * 2, legF: 1.75, kneeF: .08, ...PB(4, 84), lean: -.4, tw: .3, armBa: -.5, armBb: 1, armFa: .7, armFb: 1.5 }],
    low: [{ ...CR, armFa: .45, armFb: 2.35, tw: -.2, lean: .18 }, { ...CR, ...GB(28, -30, 48, 1), armFa: 1.5, armFb: .08, lean: .34, tw: .34 }],
    sweep: [{ ...CR, legF: 1, kneeF: 2.0, lean: .3, tw: -.25, armFa: .6, armFb: 1.6 }, { ...CR, legF: 1.42, kneeF: .06, lean: .04, tw: .3, armFa: .8, armFb: 1.5, armBa: -.5, armBb: .9 }],
    airp: [{ legF: 1.1, kneeF: 1.9, legB: .1, kneeB: 1.5, armFa: .2, armFb: 2.3, lean: -.06, tw: -.25 }, { legF: .7, kneeF: 1.6, legB: -.2, kneeB: 1.2, armFa: 1.2, armFb: .08, armBa: -.2, armBb: 1.6, lean: .28, tw: .36 }],
    airk: [{ legF: 1.2, kneeF: 2.0, legB: .35, kneeB: 1.8, lean: .06 }, { legF: 1.2, kneeF: .06, legB: .35, kneeB: 1.9, lean: -.22, armFa: .8, armFb: 1.7, armBa: -.4, armBb: 1.2, tw: .25 }],
    cast: [{ armFa: .1, armFb: 1.7, armBa: -.2, armBb: 1.9, lean: -.08, tw: .3, ...GB(28, -18, 76) }, { armFa: 1.45, armFb: .15, armBa: 1.35, armBb: .25, lean: .24, tw: .2, ...GB(24, -40, 75) }],
    grab: [{ armFa: .8, armFb: 1.2, armBa: .65, armBb: 1.35, lean: 0, ...GB(24, -22, 79), apri: 1 }, { armFa: 1.4, armFb: .35, armBa: 1.25, armBb: .45, lean: .28, tw: .22, ...GB(26, -36, 75), apri: 1 }],
    toss: [{ armFa: 1.2, armFb: .85, armBa: 1.05, armBb: .95, lean: .12, ...GB(24, -24, 68), tw: .2, apri: 1 }, { armFa: 2.5, armFb: .3, armBa: 2.3, armBb: .35, lean: -.22, ...GB(20, -26, 83), tw: .2, apri: 1 }],
    super: [{ armFa: 2.5, armFb: .6, armBa: -1.6, armBb: -.3, lean: -.16, ...GB(24, -24, 76), tw: .3 }, { armFa: 1.45, armFb: .12, armBa: 1.35, armBb: .2, lean: .28, tw: .2, ...GB(26, -42, 73) }],
  };
  // da una posa all'altra non si muove tutto insieme: partono anche e busto, poi le spalle, gli avambracci arrivano per ultimi
  const RIT = { armFa: .12, armBa: .12, armFb: .26, armBb: .26, head: .2 };
  const catena = (a, b, k, f = easeIO) => { const o = { ...a }; for (const n in b) if (typeof b[n] === "number") { const r = RIT[n] || 0, u = f(Math.max(0, Math.min(1, (k - r) / (1 - .26)))), p = a[n] ?? STANCE[n] ?? 0; o[n] = p + (b[n] - p) * u; } return o; };
  // quanto è avanti il colpo, da -1 (caricato) a 1 (arrivato), poi torna a 0: il braccio è disteso proprio quando il colpo comincia a valere
  const CARICA = .58;
  function attackPose(f, t, an, st, ac, rc) {
    const e = t - f.mvT, [w, s] = ANIM[an] || ANIM.jab, G0 = guardia(f.ch), aria = an === "airp" || an === "airk", giu = an === "low" || an === "sweep";
    const base = aria ? lerpP(G0, { legF: 1, kneeF: 1.8, legB: .4, kneeB: 1.6 }, 1) : giu ? lerpP(G0, CR, 1) : G0, c = st * CARICA, fine = st + ac * .25;
    if (e < c) { const k = e / Math.max(1, c), q = catena(base, w, k, easeOut); return q; }
    if (e < fine) return catena(w, s, (e - c) / Math.max(1, fine - c), easeOut);
    if (e < st + ac) return lerpP(s, { lean: s.lean + .03, tw: (s.tw || 0) * 1.08 }, (e - fine) / Math.max(1, st + ac - fine));   // il corpo finisce il gesto
    const S1 = s.spin ? { ...s, spin: 0 } : s; return catena(S1, base, Math.min(1, (e - st - ac) / Math.max(1, rc)));
  }
  // da ferme e in cammino i fotogrammi si ripetono: si calcolano una volta sola. Sui dispositivi lenti sono la metà
  const CYC = 2 * Math.PI * 170, NF = () => F3.lento() ? 14 : 26, cyc = t => { const n = NF(); return Math.floor((t % CYC) / CYC * n) * CYC / n; };
  // il passo segue la strada fatta, così i piedi non scivolano: PASSO è quanto si avanza in un ciclo di due passi
  const PASSO = 118, NP = () => F3.lento() ? 10 : 18, fase = f => { const n = NP(), k = ((f.ph || 0) / PASSO % 1 + 1) % 1; return Math.floor(k * n) / n; };
  const piede = k => k < .5 ? [1 - k * 4, 0] : [-1 + 2 * easeIO((k - .5) * 2), Math.sin((k - .5) * 2 * Math.PI)];
  // le capriole: il corpo si raccoglie (ginocchia al petto, schiena curva, mento giù), gira attorno al proprio centro e si riapre prima di poggiare i piedi
  const tappe = (k, L) => { let i = 0; while (i < L.length - 2 && k > L[i + 1][0]) i++; const [a, A] = L[i], [b, B] = L[i + 1]; return lerpP(A, B, easeIO(Math.max(0, Math.min(1, (k - a) / (b - a))))); };
  const giro = (k, a, b) => { const u = Math.max(0, Math.min(1, (k - a) / (b - a))), r = (u * .45 + u * u * (3 - 2 * u) * .55) * Math.PI * 2; return r > Math.PI * 2 - .7 ? r - Math.PI * 2 : r; };
  const PALLA = { crouch: 1, legF: 2.1, kneeF: 2.35, legB: 1.95, kneeB: 2.3, lean: .75, arco: 1.25, head: .6, armFa: 1, armFb: .9, armBa: .8, armBb: 1, tw: -.45 };
  const ROTOLO = { tuffo: { crouch: 1, legF: 1.1, kneeF: 1.5, legB: -.35, kneeB: .5, lean: .9, arco: .6, head: .45, armFa: 1.75, armFb: .35, armBa: 1.55, armBb: .4, tw: -.3, apri: 1 },
    esce: { crouch: .9, legF: 1.5, kneeF: 1.75, legB: .5, kneeB: 2, lean: .42, arco: .45, head: -.2, armFa: 1.3, armFb: .7, armBa: 1, armBb: .9, tw: -.2 } };
  const SALTO = { stacca: { legF: .9, kneeF: 1.3, legB: -.4, kneeB: .25, armFa: 2.5, armFb: .4, armBa: 2.1, armBb: .5, lean: .12, arco: 0, tw: 0 },
    apre: { legF: .75, kneeF: .75, legB: .1, kneeB: .7, armFa: 1.5, armFb: .7, armBa: -.5, armBb: .8, lean: .12, arco: .1, tw: .1 } };
  const SU = { pv: 98, px: 4, dy: 0 };
  function pose(f, t) {
    let P; const STANCE = guardia(f.ch), tc = cyc(t), breathe = Math.sin(tc / 170), onda = Math.cos(tc / 170);
    switch (f.st) {
      case "idle":
        if (G && (G.phase === "koing" || G.phase === "over") && f.hp > 0) { const T = TRIONFO[f.ch.id] || TRIONFO.einstein; P = lerpP(lerpP(STANCE, T[0], 1), T[1], .5 + breathe * .5); P.dy = -Math.max(0, breathe) * 7; break; }
        // i piedi restano piantati: il peso ondeggia da una gamba all'altra, le anche salgono e scendono, busto e mani seguono in ritardo
        P = { ...STANCE, ...GB(STANCE.piF - onda * 2.6, STANCE.piB - onda * 2.6, STANCE.an - 1.6 + breathe * 1.6), armFa: STANCE.armFa + Math.sin(tc / 170 - .9) * .06, armFb: STANCE.armFb + Math.sin(tc / 170 - 1.5) * .07, armBa: STANCE.armBa + Math.sin(tc / 170 - 1.2) * .05, armBb: STANCE.armBb + Math.sin(tc / 170 - 1.8) * .06, lean: STANCE.lean + Math.cos(tc / 170 - .4) * .022, tw: STANCE.tw + Math.cos(tc / 170 - .3) * .06, head: STANCE.head - Math.cos(tc / 170 - .8) * .02, dy: 0 };
        if (f.hp < 250) P = lerpP(P, { lean: STANCE.lean + .16 + breathe * .04, head: .1, armFa: .5, armBa: .15 }, .6);   // sfinita: si piega e abbassa le mani
        if (f.land && t - f.land < 200) P = lerpP(P, CR, .5 * (1 - easeIO((t - f.land) / 200))); break;   // atterraggio: piega le ginocchia
      case "walk": { const av = f.vx * f.dir >= 0, k = fase(f), A = piede(k), B = piede((k + .5) % 1), s = Math.sin(k * 2 * Math.PI), c = Math.cos(k * 2 * Math.PI), h = Math.min(82, STANCE.an + 2) - 1.5 - Math.cos(k * 4 * Math.PI) * 1.8, F = passoG(9 + A[0] * 28, h - A[1] * 15), D = passoG(-9 + B[0] * 28, h - B[1] * 15);
        P = { ...STANCE, legF: F[0], kneeF: F[1], legB: D[0], kneeB: D[1], armFa: STANCE.armFa - c * .1, armFb: STANCE.armFb - s * .06, armBa: STANCE.armBa + c * .1, armBb: STANCE.armBb + s * .06, lean: STANCE.lean + (av ? .07 : -.08), tw: STANCE.tw - c * .12, libero: 1 }; break; }
      case "crouch": P = lerpP(STANCE, CR, 1); break;
      case "jump": { const k = Math.min(1, (t - (f.jt || t)) / 720);
        const su = { legF: .75, kneeF: 1.1, legB: -.3, kneeB: .3, armFa: 1.7, armFb: 1.1, armBa: -.1, armBb: 1.6, lean: .1, tw: .15 }, alto = { legF: 1.2, kneeF: 1.9, legB: .55, kneeB: 1.7, armFa: 1.2, armFb: 1.6, armBa: .1, armBb: 1.8, lean: .16, tw: .1 }, giu = { legF: .5, kneeF: .6, legB: -.15, kneeB: .5, armFa: 1.5, armFb: 1.1, armBa: -.4, armBb: 1.1, lean: .04, tw: .12 };
        P = k < .4 ? lerpP(lerpP(STANCE, su, easeOut(Math.min(1, k * 6))), alto, easeIO(Math.min(1, Math.max(0, k - .1) / .3))) : lerpP(alto, giu, easeIO(Math.min(1, (k - .4) / .5))); 
        if (f.flip) { P = tappe(k, [[0, { ...STANCE, ...SU }], [.14, { ...SALTO.stacca, ...SU }], [.28, { ...PALLA, pv: 70, px: 20, dy: -28 }], [.58, { ...PALLA, pv: 70, px: 20, dy: -28 }], [.8, { ...SALTO.apre, ...SU }], [1, { ...giu, ...SU }]]); P.rot = giro(k, .12, .8); } break; }   // salto in avanti con capriola
      case "dizzy": P = CINE.dizzy(t); break;
      case "block": P = lerpP(STANCE, { armFa: 1.05, armFb: 2.0, armBa: .8, armBb: 2.1, lean: -.08, head: .16, tw: -.12, ...GB(24, -30, 76), ...(f.held.D ? { ...CR, head: .14 } : {}) }, 1); P.eye = "shut"; break;
      case "hit": { const k = Math.min(1, (t - f.t0) / 90), rec = Math.max(0, Math.min(1, (t - f.t0 - 120) / Math.max(1, f.stunUntil - f.t0 - 120)));
        const hurtP = f.hitH === "low" ? { lean: .42, head: .2, armFa: .7, armFb: 1.2, armBa: -.1, armBb: 1.2, ...GB(24, -20, 66), tw: .2, apri: 1 } : f.hitH === "high" ? { lean: -.34, head: -.42, armFa: 1.15, armFb: 1, armBa: -.4, armBb: .9, ...GB(28, -20, 79), tw: .34, apri: 1 } : { lean: .46, head: .24, armFa: 1, armFb: 1.1, armBa: .7, armBb: 1.2, ...GB(28, -14, 74), tw: .08, apri: 1 };
        P = lerpP(lerpP(STANCE, hurtP, easeOut(k)), STANCE, onGround(f) ? easeIO(rec) : 0);
        if (!onGround(f)) { const z = Math.sin(t / 110) * .14; P = lerpP(STANCE, { lean: -.3, head: -.3, legF: 1 + z, kneeF: .8, legB: .35 - z, kneeB: .8, armFa: 1.9 - z, armFb: .7, armBa: -.9 + z, armBb: .4, tw: .25, apri: 1 }, easeOut(Math.min(1, (t - f.t0) / 120))); P.rot = -Math.min(1.6, (t - f.t0) / 300) * (f.kdNext ? 1 : .35); }
        P.eye = "shut"; break; }
      case "down": { const e = t - f.t0, up = Math.max(0, (e - (f.kdUntil - f.t0) + 260) / 260);   // a terra, poi si rialza
        P = lerpP(STANCE, { rot: -1.5, dy: -42, legF: .6, kneeF: .5, armFa: 2.8, armFb: .3, armBa: 2.2, armBb: .4, lean: -.2 }, 1 - easeIO(Math.min(1, up))); P.eye = up > 0 ? "shut" : "x"; break; }
      case "ko": { const k = Math.min(1, (t - f.t0) / 420); P = lerpP(STANCE, { rot: -1.5, dy: -36, legF: .7, kneeF: .4, armFa: 2.9, armFb: .3, armBa: 2.5, armBb: .4, lean: -.3, head: -.3 }, easeOut(k)); P.eye = "x"; break; }
      case "dodge": { const k = Math.min(1, (t - f.t0) / 340);
        if (f.rollF) { P = tappe(k, [[0, STANCE], [.2, ROTOLO.tuffo], [.38, PALLA], [.6, PALLA], [.78, ROTOLO.esce], [1, { ...CR, arco: 0 }]]); P.rot = giro(k, .06, .84); P.pv = 68; P.px = 16; P.suolo = 1; } else P = lerpP(STANCE, { lean: -.5, crouch: .45, legF: .9, kneeF: 1.6, kneeB: 1.2, legB: -.5, head: -.2, dy: -Math.sin(k * Math.PI) * 26 }, Math.sin(k * Math.PI) * .9 + .1);
        break; }
      case "cast": P = attackPose(f, t, f.mv && f.mv.sup ? "super" : "cast", f.mv ? f.mv.st : 160, 60, f.mv ? f.mv.rc : 200);
        if (f.mv && t - f.mvT < f.mv.st + 80) P.orb = { col: f.mv.col || f.ch.aura, r: 6 + Math.min(1, (t - f.mvT) / Math.max(1, f.mv.st)) * (f.mv.sup ? 26 : 14) };
        break;
      case "attack": { const m = f.mv; P = attackPose(f, t, m.an, m.st, m.ac, m.rc); P.fist = !P.apri;
        if (m.an === "upper" || m.id === "P3" || m.id === "UP") P.dy = -Math.sin(Math.min(1, Math.max(0, (t - f.mvT - m.st) / (m.ac + m.rc))) * Math.PI) * 18;
        P.active = t - f.mvT >= m.st && t - f.mvT < m.st + m.ac; P.an = m.an; break; }
      default: P = { ...STANCE };
    }
    P.viso = volto(f, t, P); if (f.st !== "jump" && !(f.mv && (f.mv.air || f.mv.an === "airp" || f.mv.an === "airk") && f.st === "attack") && f.st !== "dodge" && f.st !== "dizzy" && Math.abs(P.rot || 0) < .2 && !(f.y > 1)) P.terra = 1; else delete P.terra;
    // slancio (dx), allungamento e schiacciamento (sx, sy) come nei cartoni e nelle sale giochi
    P.dx = 0; P.sx = 1; P.sy = 1;
    if (f.st === "attack" || f.st === "cast") {
      const m = f.mv, st = m ? m.st || 160 : 160, ac = m ? m.ac || 80 : 80, e = t - f.mvT, big = f.st === "cast" || (m && (m.kd || m.up));
      const c = st * CARICA, a = ac * .25, k = e < c ? -easeOut(e / Math.max(1, c)) : e < st + a ? -1 + 2 * easeIO((e - c) / Math.max(1, st + a - c)) : 1 - easeIO(Math.min(1, (e - st - a) / Math.max(120, ac + (m && m.rc || 160) * .8)));
      P.dx = k < 0 ? 6 * k : (big ? 18 : 12) * k; P.sx = 1 + .025 * k; P.sy = 1 - .02 * k;
    } else if (f.st === "idle" && f.land && t - f.land < 140) { const k = 1 - (t - f.land) / 140; P.sx = 1 + .05 * k; P.sy = 1 - .06 * k; }
    else if (f.st === "jump" && t - (f.jt || 0) < 130) { const k = 1 - (t - f.jt) / 130; P.sx = 1 - .04 * k; P.sy = 1 + .06 * k; }
    else if (f.st === "hit") { const k = Math.max(0, 1 - (t - f.t0) / 160); P.dx = -8 * k;
      if (rt() < (G.hitstop || 0)) P.dx += (Math.random() - .5) * 5; }   // trema durante il fermo immagine del colpo
    P.eye = P.eye || "fierce"; if (!P.spin && !P.pv && Math.abs(P.rot || 0) < .2 && f.st !== "hit") P.head = (P.head || 0) - (P.lean || 0) * .5;   // lo sguardo resta sull'avversario anche quando il busto si piega
    return P;
  }
  // l'espressione del momento, con i volti del modello: rabbia e urlo nei colpi, dolore, spavento, scherno, fatica, noia, gioia
  function volto(f, t, P) {
    const V = VOLTO[f.ch.id] || VOLTO.einstein, m = f.mv, e = t - f.mvT;
    switch (f.st) {
      case "attack": return m && (m.an === "grab") ? "sorrisone" : m && m.an === "toss" ? e < m.st ? "sorrisone" : "urlo" : m && e >= m.st && e < m.st + m.ac + (m.rc || 0) * .5 ? "urlo" : "arrabbiato";
      case "cast": return m && e < m.st ? m.sup ? "risata" : "furbo" : "urlo";
      case "block": return t < f.stunUntil ? "dolore" : "arrabbiato";
      case "hit": return f.y > 1 || f.heldBy != null || f.hitH === "high" && t - f.t0 < 130 ? "sorpreso" : "dolore";
      case "down": return P.eye === "x" ? "linguaccia" : "imbarazzato";
      case "ko": return "linguaccia";
      case "dizzy": return Math.floor(t / 900) % 2 ? "assonnato" : "perplesso";
      case "dodge": return f.rollF ? "arrabbiato" : "fischio";
      case "jump": return f.flip ? "entusiasta" : "felice";
    }
    if (!G || !G.F || f.hp == null) return V[0];
    if ((G.phase === "koing" || G.phase === "over") && f.hp > 0) return V[1];
    const o = G.F.find(o => o.tm !== f.tm && (o.st === "down" || o.st === "hit" && o.y > 20)); if (o) return V[2];
    if (f.hp < 120) return "triste"; if (f.hp < 250) return "imbarazzato";
    if (f.st === "idle" && G.phase === "fight" && t - Math.max(f.mvT || 0, f.t0 || 0, f.land || 0, f.jt || 0, G.t0 + 1500) > 7000) return "assonnato";   // nessuno attacca: si annoia
    return V[0];
  }
  // da uno stato all'altro non si salta: per un decimo di secondo la posa nuova nasce da quella che si vedeva
  const liscia = (f, t, P) => {
    const k = f.st + (f.mv && (f.st === "attack" || f.st === "cast") ? f.mvT : "") + (f.st === "walk" ? f.vx * f.dir >= 0 : ""), gira = p => p.spin || Math.abs(p.rot || 0) > .2;
    if (f._k !== k) { f._da = f._k && f._P && !gira(f._P) && !gira(P) ? f._P : null; f._k = k; f._kT = t; f._kD = f.st === "attack" || f.st === "cast" ? Math.min(90, (f.mv && f.mv.st || 120) * CARICA) : f.st === "hit" ? 50 : f.st === "walk" || f.st === "idle" ? 150 : 100; }
    const u = f._da ? (t - f._kT) / f._kD : 1; if (!(u >= 0 && u < 1)) { f._da = null; return P; }
    const v = easeIO(F3.lento() ? Math.ceil(u * 3) / 3 : Math.round(u * 6) / 6), o = { ...P }; for (const n in P) if (typeof P[n] === "number" && n !== "terra" && n !== "suolo" && n !== "pv" && n !== "px" && n !== "alpha" && n !== "piF" && n !== "piB" && n !== "an") o[n] = (f._da[n] ?? P[n]) + (P[n] - (f._da[n] ?? P[n])) * v; return o; };
  const toX = x => wr(x - CAMX) * S + W / 2, toY = y => GY - y * S;
  // ------------------------------------------------------------------ sprite
  // Ogni posa è un modello 3D trasformato in pixel (MX_F3D.cow) e tenuto da parte: la stessa posa non si ricalcola. I fotogrammi vanno a
  // scatti, una dozzina al secondo da ferme e il doppio nei colpi, come negli sprite delle sale giochi.
  const HEX = v => (typeof v === "string" ? v : JSON.stringify(v)).match(/#[0-9a-f]{6}\b/gi) || [];
  const zs = () => Math.round(S * PX * 100) / 100;   // misura degli sprite a passi: durante lo zoom si riusano quelli già fatti
  const cow = (ch, P, tt, s, v) => F3.cow(ch, LOOK[ch.id] || LOOK.einstein, P, tt, s, v);
  const blit = (c, p, x, y, dir) => { if (dir > 0) { c.drawImage(p.c, x - p.ax, y - p.ay); return; } c.setTransform(-1, 0, 0, 1, x, 0); c.drawImage(p.c, -p.ax, y - p.ay); c.setTransform(1, 0, 0, 1, 0, 0); };
  // tempo a scatti: la posa cambia a fotogrammi, contati dall'inizio della mossa così tornano uguali ogni volta
  const from = (a, t, q) => a + Math.floor((t - a) / q) * q;
  const tick = (f, t) => f.st === "attack" || f.st === "cast" ? from(f.mvT, t, F3.lento() ? 34 : 20) : f.st === "jump" ? from(f.jt || 0, t, F3.lento() ? 42 : 26) : f.st === "idle" || f.st === "walk" || f.st === "crouch" || f.t0 == null ? t : from(f.t0, t, F3.lento() ? 42 : 26);
  const sway = (f, tt) => f.st === "attack" || f.st === "cast" ? tt - f.mvT : f.st === "walk" ? fase(f) * CYC : f.st === "idle" ? cyc(tt) : f.st === "crouch" || f.st === "block" || f.st === "dizzy" ? 0 : f.st === "jump" ? tt - (f.jt || 0) : f.st === "ko" || f.st === "down" ? 0 : f.t0 != null ? tt - f.t0 : 0;
  const look = f => G.net && f === mine() ? dress(f.ch) : f.ch;   // online il mantello lo vedi tu, l'altra persona vede la mucca originale
  const atX = (f, P) => Math.round((toX(f.x) + (P.dx || 0) * f.dir * S) * PX), atY = (y, P) => Math.round((toY(y) + (P.dy || 0) * S) * PX);
  // mentre appare "Round 1" si preparano, poche alla volta, le pose che servono sempre (attesa, passo, colpi base): così il combattimento non ha scatti
  function warm() {
    if (!G.warm) { G.warm = []; const add = (st, id, n, q) => { for (let i = 0; i < n; i++) for (const f of G.F) G.warm.push([f, st, id, i * q + (MV[id] ? 0 : 1)]); };
      add("idle", "", NF(), CYC / NF()); add("walk", "", NP(), PASSO / NP()); add("walk", "-", NP(), PASSO / NP()); for (const id of ["P1", "K1", "P2", "P3", "KK"]) { const m = MV[id]; const q = F3.lento() ? 34 : 20; add("attack", id, Math.ceil((m.st + m.ac + m.rc) / q), q); } }
    const end = performance.now() + 4;
    while (G.warm.length && performance.now() < end) { const [f, st, id, e] = G.warm.shift(), k = { ch: f.ch, st, mv: MV[id] ? { ...MV[id], id } : null, mvT: 0, dir: 1, vx: id === "-" ? -1 : 1, ph: e, y: 0, held: {} }; F3.shade(cow(look(f), pose(k, e), Math.round(sway(k, e)), zs())); }
  }
  // prima di tutto l'ombra della posa; poi le immagini residue. Direttamente sulla tela del mondo, a pixel interi
  let giroD = 0;   // a chi tocca calcolare la posa nuova, quando il dispositivo è lento
  function drawShade(f, t, sx, sy) {
    if (f.st === "walk") { const d = f._x == null ? 0 : wr(f.x - f._x) * f.dir, m = Math.min(40, Math.max(0, t - (f._xt || t))) * .1; f.ph = (f.ph || 0) + (Math.abs(d) > m && Math.abs(d) < 60 ? d : m * (f.vx * f.dir >= 0 ? 1 : -1)); } f._x = f.x; f._xt = t;
    const tt = tick(f, t), P = f._P = liscia(f, t, pose(f, tt)), ch = look(f), s = zs(), p = f._S = cow(ch, P, f._tt = Math.round(sway(f, tt)), s, f._sS === s && (f.slot + giroD) & 1 ? f._S : null), x = atX(f, P) + sx, y0 = Math.round(toY(0) * PX) + sy; f._sS = s;
    const h = F3.shade(p); wg.setTransform(f.dir, 0, 0, 1, x, 0); wg.drawImage(h.c, -h.ax - Math.round(f.y * S * PX * .3), y0 - h.h + 2); wg.setTransform(1, 0, 0, 1, 0, 0);
    if (f.trail) f.trail.forEach((q, i) => { const k = 1 - (t - q.t) / 170; if (k <= 0 || ECO && i & 1) return; blit(wg, F3.tint(q.S, ch.aura, 1), Math.round(toX(q.x) * PX) + sx, atY(q.y, q.P) + sy, q.dir); });
    if (f.st === "cast" && f.mv && t - f.mvT >= (f.mv.st || 160) && f.ringAt !== f.mvT) { f.ringAt = f.mvT; G.fx.push({ k: "ring", x: f.x, t, dur: f.mv.sup ? 700 : 420, col: f.mv.col || f.ch.aura, big: !!f.mv.sup }); if (f.mv.sup) G.zk = .07; }
  }
  // sotto la mucca, sulla tela degli effetti: aure e l'arco bianco del colpo; rende true se ha disegnato qualcosa
  const calcio = P => /high|spin|sweep|upper|airk/.test(P.an);   // la scia del colpo solo per i colpi larghi
  const glows = (f, t) => f.auraUntil > t || f.mirrorUntil > t || f.counterUntil > t || f.shieldUntil > t || f.slowUntil > t || f._P.active && calcio(f._P);
  function drawUnder(f, t) {
    const P = f._P;
    g.save(); g.translate(toX(f.x) + (P.dx || 0) * f.dir * S, toY(f.y) + (P.dy || 0) * S); g.scale(S * f.dir, S);
    const halo = (col, a, rx, ry) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(0, -115, rx, ry, 0, 0, 6.283); g.fill(); g.globalAlpha = a * .8; g.beginPath(); g.ellipse(0, -115, rx * .78, ry * .84, 0, 0, 6.283); g.fill(); g.globalAlpha = 1; };
    if (f.auraUntil > t || f.mirrorUntil > t || f.counterUntil > t || f.shieldUntil > t) halo(f.ch.aura, .2, 80, 132);
    if (f.slowUntil > t) { g.strokeStyle = "#b18cff"; g.lineWidth = 5; g.setLineDash([8, 10]); for (const y of [-40, -120, -200]) { g.beginPath(); g.ellipse(0, y, 74, 18, 0, t / 400 + y, t / 400 + y + 5); g.stroke(); } g.setLineDash([]); }
    if (P.active && calcio(P)) {   // mezzaluna del colpo, larga in mezzo e a punta alle estremità
      const hipY = -96 + (P.crouch || 0) * 44, moon = (x, y, r, a0, a1, w, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, a0, a1, a1 < a0); const n = 10; for (let i = n; i >= 0; i--) { const k = i / n, a = a0 + (a1 - a0) * k, q = r - w * Math.sin(k * Math.PI) - 1; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }, col = f.mv && f.mv.kd || f.mv && f.mv.up ? "#ffd36b" : look(f).aura;
      if (/kick|front|high|spin|sweep|airk/.test(P.an)) { const a1 = Math.PI / 2 - (P.legF || 0) - .1, a0 = a1 + (P.an === "front" ? .6 : 1.3); moon(10, hipY, 122, a0 - .3, a1, 11, col); }
      else if (P.an === "upper") { moon(4, -140, 100, .4, -1.2, 11, col); }
    }
    g.restore();
  }
  // la mucca, sulla tela del mondo a pixel interi; chi prende un colpo si legge dalla posa, dal volto e dalla scintilla
  function drawFighter(f, t, sx, sy) {
    const P = f._P, p = P.alpha < 1 ? F3.tint(f._S, "", 1) : f._S;
    blit(wg, p, atX(f, P) + sx, atY(f.y, P) + sy, f.dir);
    if (f.st === "dizzy") for (let i = 0; i < 5; i++) { const a = t / 240 + i * 1.2566, n = Math.sin(a) > 0 ? 3 : 2; wg.fillStyle = i % 2 ? "#ffe14a" : "#ffffff"; wg.fillRect(Math.round((toX(f.x) + (Math.cos(a) * 44 + f.dir * 22) * S) * PX), Math.round((toY(f.y + 236) - Math.sin(a) * 11 * S) * PX), n, n); }
  }
  // ------------------------------------------------------------------ oggetti in 3D: proiettili, bobina, bomba e fungo atomico
  const PROP = new Map(), prop = (k, fn) => { let p = PROP.get(k); if (!p) { if (PROP.size > 260) PROP.clear(); PROP.set(k, p = fn()); } return p; };
  const solid = (k, r, u, fn, o) => prop(k + "|" + r.toFixed(1), () => F3.prop(r * u, r * u, r * u / 2, r * u / 2, r, fn, { th: .5, ...o }));   // r: raggio in pixel; u: lato della tela in raggi
  function orb(p, tt) {
    const r = Math.max(3, p.r * S * PX), n = Math.floor(tt / 45) % 12, a = n / 12 * 2 * Math.PI, gl = p.glyph;
    if (gl === "apple") return solid("ap" + n, r, 5, (M, q) => { const Q = q.RX(q.RZ(M, a), .5); q.ell(Q, 0, .1, 0, 1.12, 1, 1.12, q.mat("#f03c3c", "#8e1230", 1), (u, v) => v < -.9 ? q.mat("#8a5a34") : 0); q.limb(Q, [[0, -.8, 0], [.2, -1.6, 0]], [.16, .16], q.mat("#6a4426")); q.ell(q.RZ(Q, -.5), .9, -1.1, 0, .62, .26, .4, q.mat("#6cc04a", "#2a6a30")); });
    if (gl === "box") return solid("bx" + n, r, 5, (M, q) => { const w = q.mat("#e4ae6c", "#83503c"), d = q.mat("#b87c48", "#5e3834"), i = q.mat("#3a2030"), pf = (u, v) => { const e = Math.min(u, 1 - u, v, 1 - v); if (e < .11) return d; const x = u - .5, y = v - .5; return Math.abs(x) < .07 && y > .2 && y < .32 || Math.abs(x) < .06 && y > -.02 && y < .14 || Math.abs(Math.hypot(x, y + .14) - .15) < .055 && (y < -.12 || x > 0) ? i : 0; }; q.box(q.RY(q.RX(q.RZ(M, a), .5), .6 + a), -.95, -.95, -.95, 1.9, 1.9, 1.9, { a: w, pf, pr: pf, pu: pf }); });
    if (gl === "Ra") return solid("ra" + n, r, 5.4, (M, q) => { const Q = q.RX(q.RZ(M, a), .4), G = q.mat("#8dffbc", "#38d488", 0, 1); q.ell(Q, 0, .35, 0, 1, 1, 1, q.mat("#e4f8ff", "#86aebe", 1), (u, v) => v > -.15 ? G : 0); q.limb(Q, [[0, -.5, 0], [0, -1.35, 0]], [.36, .36], q.mat("#e4f8ff", "#86aebe", 1)); q.limb(Q, [[0, -1.5, 0], [0, -1.75, 0]], [.4, .36], q.mat("#a8703e", "#5c3828")); });
    if (gl === "U" || gl === "·") return solid("nu" + n + p.col + gl, r, 4.6, (M, q) => { const Q = q.RX(q.RY(M, a), .5 + a), A = q.mat("#ff6a4c", "#96263c", 1), B = q.mat("#6aa4ff", "#2a469c", 1), N = gl === "U" ? 16 : 7; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, z = i * 2.4, w = Math.sqrt(1 - y * y), k = gl === "U" ? .78 : .56; q.ell(Q, Math.cos(z) * w * k, y * k, Math.sin(z) * w * k, .46, .46, .46, i & 1 ? A : B); } });
    // sfera di energia con l'orbita che le gira attorno
    return solid("or" + n + p.col, r, 5.6, (M, q) => { const c = q.mat(p.col, null, 0, 1), w = q.mat("#ffffff", "#ffffff", 0, 1), Q = q.RX(q.RZ(M, .4), 1.1); q.ell(M, 0, 0, 0, 1.12, 1.12, 1.12, c, (u, v) => u * u + v * v < (gl === "n" ? .3 : .62) ? w : 0); const P = []; for (let i = 0; i <= 14; i++) { const b = a + i * .34; P.push([Math.cos(b) * 1.9, 0, Math.sin(b) * 1.9]); } P.pop(); q.limb(Q, P.map(([x, , z]) => [x, z, 0]), P.map((_, i) => .05 + i * .012), c); q.ell(Q, P[13][0], P[13][2], 0, .3, .3, .3, w); }, { noink: 1 });
  }
  const stamp = (p, x, y) => wg.drawImage(p.c, Math.round(x * PX - p.ax), Math.round(y * PX - p.ay));
  function drawProj(p) {
    const x = toX(p.x), y = toY(p.y); if (x < -90 || x > W + 90) return; stamp(orb(p, now() + (p.born || 0) * .37), x, y);
    if (/^(E=mc²|∮)$/.test(p.glyph || "")) window.MX_PX.text(wg, p.glyph === "∮" ? "∫" : p.glyph, x * PX, y * PX - 4, { s: 1, a: "c", c: "#2a1840", o: "#fff6c8" });
  }
  const coil = (s, col, n) => prop("co" + s + col + n, () => F3.prop(90 * s, 110 * s, 45 * s, 90 * s, s, (M0, q) => { const M = q.RX(M0, -.16), cu = q.mat("#f09a58", "#8a4430", 1), z = q.mat("#e8f6ff", "#9fd0ff", 0, 1); q.loft(M, [[-6, 0, 1, 1], [-6, 0, 20, 20], [4, 0, 22, 22]], 14, q.mat("#6a6492", "#2c2650")); q.limb(M, [[0, -6, 0], [0, -48, 0]], [8, 8], cu, t => t * 9 % 1 < .35 ? q.mat("#a85438", "#5c2c30") : 0); q.loft(M, [[-64, 0, 6, 6], [-62, 0, 15, 15], [-56, 0, 19, 19], [-50, 0, 15, 15], [-48, 0, 6, 6]], 14, q.mat("#e4ecff", "#6c78a8", 1)); let a = [0, -66, 0]; for (let i = 0; i < 3; i++) { const b = [Math.sin(n * 5 + i * 2.6) * 16, -72 - i * 7, 6]; q.limb(M, [a, b], [1.5, 1.2], z); a = b; } }));
  const bomb = s => prop("bo" + s, () => F3.prop(110 * s, 170 * s, 55 * s, 110 * s, s, (M, q) => { const Q = q.RY(M, .6), m = q.mat("#5c6480", "#262a44", 1), y = q.mat("#ffc93a", "#a86c1c"); q.ell(Q, 0, 0, 0, 34, 46, 34, m, (u, v) => Math.abs(v - .1) < .07 ? y : 0); for (let i = 0; i < 4; i++) q.box(q.RY(Q, i * Math.PI / 2), 6, -84, -2, 26, 44, 4, { a: q.mat("#7a84a4", "#343a5c") }); }));
  // fungo: palle di fumo impilate, più calde sotto; k da 0 a 1 mentre cresce
  const shroom = (s, k) => prop("fu" + s + k, () => F3.prop(560 * s, 480 * s, 280 * s, 460 * s, s, (M, q) => {
    const H = 280 * k, C = [q.mat("#fff2c0", "#ffb84e", 0, 1), q.mat("#ffbc62", "#d8562c"), q.mat("#f0844a", "#8a2c34"), q.mat("#b86058", "#4a2044")], b = (x, y, z, r, m) => q.ell(M, x, y, z, r, r * .82, r, C[m], (u, v, w) => { const n = Math.sin(u * 8 + x) + Math.sin(v * 9 + y) + Math.sin(w * 7); return n > 1.7 && m < 3 ? C[m + 1] : n < -1.8 && m ? C[m - 1] : 0; });
    for (let i = 0; i < 9; i++) b(Math.sin(i * 2.3) * 9, -H * i / 9, Math.cos(i * 2.3) * 9, 24 + (i < 2 ? 12 : 0), i < 3 ? 1 : 2); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = (60 + 120 * k); b(Math.cos(a) * r, -4, Math.sin(a) * r * .4, 20 + 8 * Math.sin(i * 5), 3); }
    const R = 44 + 70 * k; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; b(Math.cos(a) * R, -H - 14 * k, Math.sin(a) * R * .7, R * .52, i % 3 ? 2 : 1); } for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b(Math.cos(a) * R * .6, -H - 44 * k, Math.sin(a) * R * .5, R * .5, 2 + (i & 1)); } b(0, -H - 60 * k, 0, R * .55, 3); b(0, -H - 6, R * .5, R * .42, 0);
  }, { th: 14 }));
  // ------------------------------------------------------------------ arene
  // Ogni avversaria combatte nel suo luogo: scenari 3D già pronti su piani a parallasse e pavimento in prospettiva (milk-fight-arena.js)
  const STAGES = { einstein: "Berna, 1905 · l'ufficio brevetti", curie: "Parigi · il laboratorio dei Curie", newton: "Woolsthorpe · sotto il melo", oppenheimer: "Los Alamos · il deserto di Trinity", tesla: "Wardenclyffe · la torre di Tesla", noether: "Gottinga · l'aula di matematica", schrodinger: "Vienna · la scatola del gatto", meitner: "L'acceleratore di particelle" };
  let arC = null, arK = "";
  const HY = () => GY - 40 * S;   // dove il pavimento incontra lo sfondo
  const stageId = () => (G && G.ladder[G.stage] || CH[0]).id;
  const view = (s = S) => ({ w: cv.width, h: cv.height, hy0: (GY - 40 * SB) * PX, hy: (GY - 40 * s) * PX, gy: GY * PX, s: s * PX, s0: SB * PX, cam: CAMX });
  function background(t) { AR.draw(bg, stageId(), arenaO(view()), t); }
  function arenaO(o) {
    const av = kv("arena"); if (av) {   // arena della collezione: cielo dipinto una volta sola e pavimento nei suoi colori
      const k = [cv.width, cv.height, av.k, av.c].join(); if (k !== arK) { arK = k; arC = arC || PXL.mk(8, 8); arC.width = cv.width; arC.height = cv.height; const c = arC.getContext("2d", { willReadFrequently: true }); KX.sky(c, cv.width, cv.height, av, 1); }
      o.back = window.MX_CIELI ? window.MX_CIELI.mosso(arC, av.k, { p: 1 }) : arC; o.f = av.f; }
    return o;
  }
  const CINE = window.MX_CINE({
    F3, PXL, ANIM, volto: id => VOLTO[id] || VOLTO.einstein, dress: look, look: id => LOOK[id] || LOOK.einstein, sfx: SFX,
    get W() { return W; }, get H() { return H; }, get PX() { return PX; }, get SB() { return SB; }, get lite() { return ECO || TOUCH; }, get tall() { return H > W * 1.1; },
    rim: () => kv("arena") ? "" : AR.rim(stageId()), film: (x, v, o, t) => { const q = view(SB); AR.film(x, stageId(), v, { ...arenaO(q), ...o }, t); }
  });
  // ------------------------------------------------------------------ scritte e barre in stile sala giochi
  const px = v => Math.max(1, Math.round(v * D)) / D;   // grandezza di un pixel delle scritte: sempre un numero intero di punti
  const fit = (str, w, want) => { const m = PXL.width(str); let v = px(want); while (m * v > w && v > 1 / D) v = Math.max(1 / D, v - 1 / D); return v; };
  const T5 = (str, x, y, o) => PXL.text(hg, str, x, y, o);
  // telefono in orizzontale: vite e tempo sono piccoli e stanno nella riga dei tasti in alto, fra quelli di sinistra e «Mosse». Così il ring resta libero
  const basso = () => H < 500 && W > H;
  let riga = null, rigaT = -1e9;
  const fra = t => { if (t - rigaT > 500 || t < rigaT) { rigaT = t; const a = box.querySelector(".fthud .mxleft").getBoundingClientRect(), b = box.querySelector("#ftMoves").getBoundingClientRect(), o = box.getBoundingClientRect(), x0 = a.right - o.left + 14, x1 = b.left - o.left - 14, m = Math.min(W / 2 - x0, x1 - W / 2); riga = m >= 125 ? { pad: W / 2 - m, top: SAFE + 16 } : { pad: W * .16, top: SAFE + 58 }; } return riga; };
  function bars(t) {
    const g = hg, low = basso(), R = low ? fra(t) : null, small = W < 700 || low, u = px(low ? 1 : small ? 1.4 : 2.4), top = R ? R.top : SAFE + 54, pad = R ? R.pad : small ? 10 : 18, cw = low ? 48 : small ? 60 : 92, w = Math.floor((W - pad * 2 - cw) / 2);
    const box4 = (x, y, w, h) => { g.fillStyle = "#0a0612"; g.fillRect(x - u * 2, y - u * 2, w + u * 4, h + u * 4); g.fillStyle = "#f4efe6"; g.fillRect(x - u, y - u, w + u * 2, h + u * 2); g.fillStyle = "#4a0f1e"; g.fillRect(x, y, w, h); };
    const bar = (f, x, flip, top, hb, dots) => {
      g.globalAlpha = f.st === "ko" && G.roster ? .5 : 1; box4(x, top, w, hb);
      const k = f.hp / 1000, gk = f.ghost ?? k; f.ghost = gk > k ? gk - .008 : k;
      const seg = (v, a, b) => { const n = Math.round(w * v / u) * u, bx = flip ? x + w - n : x; g.fillStyle = a; g.fillRect(bx, top, n, hb); g.fillStyle = b; g.fillRect(bx, top + Math.round(hb / u * .62) * u, n, hb - Math.round(hb / u * .62) * u); };
      seg(gk, "#ff5a4a", "#c8322e"); seg(k, k < .25 && Math.floor(t / 160) % 2 ? "#ffb02e" : "#ffe14a", k < .25 ? "#e06a1a" : "#f0a81e"); g.fillStyle = "rgba(255,255,255,.75)"; const hn = Math.round(w * k / u) * u; g.fillRect(flip ? x + w - hn : x, top, hn, u);
      // energia per la Super: quattro tacche
      const m = f.meter / 100, my = top + hb + u * 4, mw = Math.round(w * .6), mh = u * 3, mx = flip ? x + w - mw : x; g.fillStyle = "#0a0612"; g.fillRect(mx - u, my - u, mw + u * 2, mh + u * 2); g.fillStyle = "#1d2a5a"; g.fillRect(mx, my, mw, mh);
      g.fillStyle = m >= 1 ? (Math.floor(t / 90) % 2 ? "#ffffff" : "#6be0ff") : "#3a9bff"; const mm = Math.round(mw * m / u) * u; g.fillRect(flip ? mx + mw - mm : mx, my, mm, mh); g.fillStyle = "#0a0612"; for (let i = 1; i < 4; i++) g.fillRect(Math.round(mx + mw * i / 4), my, u, mh);
      const nm = ((f.pname ? f.pname + " · " + f.ch.name.split(" ").pop() : f.ch.name) + (G.roster && f.cpu ? " · bot" : "")).toUpperCase(), wn = w - (dots ? low ? 24 : 34 : 0), v0 = low ? 1.2 : small ? 1.4 : 2, corto = PXL.width(nm, px(v0)) > wn && !f.pname, nome = corto ? nm.replace(/^\S+ /, "") : nm, ts = fit(nome, wn, v0), ny = my + mh + u * 3;
      T5(nome, flip ? x + w : x, ny, { s: ts, a: flip ? "r" : "l", c: f === mine() ? "#ffe14a" : "#ffffff" }); g.globalAlpha = 1;
      if (dots) for (let i = 0; i < G.wins[f.tm]; i++) { const sx = PXL.width(nome, ts) + ts * (4 + i * 8); T5("★", flip ? x + w - sx : x + sx, ny, { s: ts, a: flip ? "r" : "l", c: "#ffe14a", c2: "#f07a1e" }); }
    };
    const hb = px(low ? 8 : small ? 11 : 17);
    if (G.roster) {   // 2 contro 2: due barre più sottili per lato
      const h2 = px(low ? 5 : small ? 7 : 11), st = h2 + (low ? 24 : small ? 30 : 44);
      bar(G.F[0], pad, false, top, h2, true); bar(G.F[1], pad, false, top + st, h2, false);
      bar(G.F[2], W - pad - w, true, top, h2, true); bar(G.F[3], W - pad - w, true, top + st, h2, false);
    } else { bar(G.A, pad, false, top, hb, true); bar(G.B, W - pad - w, true, top, hb, true); }
    const n = Math.max(0, Math.ceil(G.timer)), ts = px(low ? 2.4 : small ? 3.4 : 5); T5(String(n).padStart(2, "0"), W / 2, top - u * 3, { s: ts, a: "c", c: n < 10 && Math.floor(t / 200) % 2 ? "#ff5a4a" : "#fff6c8", c2: n < 10 ? "#ff5a4a" : "#ffb02e" });
    const sub = G.roster ? "2 VS 2" : G.net ? "ONLINE" : `${G.stage + 1}/${G.ladder.length}`, s2 = px(small ? 1 : 1.6), sy = top - u * 3 + ts * 9 + 3;
    T5(sub, W / 2, sy, { s: s2, a: "c", c: "#b9e0ff" }); if (!G.net) T5(String(G.score), W / 2, sy + s2 * 10, { s: s2, a: "c", c: "#ffffff" });
    if (H > W * 1.1) {   // in verticale c'è spazio sopra l'arena: il suo nome
      const [a, b] = STAGES[G.ladder[G.stage].id].toUpperCase().split(" · "), y = top + (G.roster ? 104 : 78);
      T5(a, W / 2, y, { s: fit(a, W - 40, 2), a: "c", c: "#ffffff", c2: "#cdb6ff" }); if (b) T5(b, W / 2, y + 22, { s: fit(b, W - 40, 1.34), a: "c", c: "#ffb98a" });
    }
  }
  function drawFx(t) {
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
        const x = toX(e.x), y = toY(e.y), r = (e.big ? 38 : 24) * S * (.5 + easeOut(Math.min(1, k * 1.6)));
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
        const x = e.k === "ghost" ? e.x : e.x0 + (e.x1 - e.x0) * k, d = e.k === "clone" ? e.d : e.who.dir, p0 = cow(e.who.ch, { ...lerpP(guardia(e.who.ch), ANIM.cast[1], 1), viso: "urlo", terra: 1 }, 0, zs()), p = e.k === "clone" ? p0 : F3.tint(p0, e.col);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = e.k === "ghost" ? .5 * (1 - k) : .75; blit(g, p, Math.round(toX(x) * PX), Math.round(toY(0) * PX), d);
      }
      else if (e.k === "trail") { const f = e.who; g.globalAlpha = .35 * (1 - k); g.fillStyle = e.col; g.fillRect(toX(f.x) - f.dir * 140 * S, toY(180), f.dir * 120 * S, 150 * S); }
      g.restore();
    }
    if (G.nuke) { const n = G.nuke, e = t - n.t;   // il fungo cresce a scatti e poi si dirada
      if (e >= 3200) G.nuke = null; else if (e >= 650) { const p = shroom(zs(), Math.ceil(Math.min(1, (e - 650) / 900) * 8) / 8); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - Math.max(0, (e - 2400) / 800); g.drawImage(p.c, Math.round(toX(n.x) * PX - p.ax), Math.round(GY * PX - p.ay)); g.globalAlpha = 1; } }
  }
  // sopra tutto il resto: bobine, proiettili, scintille e la bomba che cade
  function drawSolids(t) {
    wg.setTransform(1, 0, 0, 1, 0, 0);
    for (const tr of G.traps) stamp(coil(zs(), tr.col, Math.floor(t / 90) % 4), toX(tr.x), toY(0));
    for (const p of G.proj) drawProj(p);
    for (const p of G.parts) { const k = 1 - (t - p.t) / p.life, n = k > .6 ? 3 : k > .25 ? 2 : 1; wg.fillStyle = p.col; wg.fillRect(Math.round(toX(p.x) * PX), Math.round(toY(p.y) * PX), n, n); }
    if (G.nuke && t - G.nuke.t < 650) stamp(bomb(zs()), toX(G.nuke.x), (t - G.nuke.t) / 650 * GY - 40 * S);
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
    kbP.classList.toggle("hint", !!now2 && (now2.keys.includes("P") || now2.sp && !TOUCH)); if (TOUCH) spBtn.classList.toggle("hint", !!now2 && now2.sp && !(((A.cd || {})[spK() === "2" ? "s2" : "s1"] || 0) > CK)); kbK.classList.toggle("hint", !!now2 && now2.keys.includes("K"));
    let msg = null, col = "#ffd36b";
    if (now2) { msg = "Adesso: " + (now2.keys.length ? now2.keys.map(nm).join(" o ") : "") + (now2.sp ? (now2.keys.length ? " · oppure " : "") + (TOUCH ? "una mossa speciale" : "↓ → Pugno") : ""); G.lastHint = t; }
    else if (G.phase === "fight") {
      if (!G.tip || t - G.tip.t > 3400) { G.tip = null;
        if (t - (G.lastTip || G.t0) > 7500 && (A.st === "idle" || A.st === "walk")) {
          const ch = A.ch, L = A.meter >= 100 ? ["Barra azzurra piena: è pronta la Super!"] : ["Pugno · Pugno · Pugno: montante che lancia in aria", "Pugno · Pugno · Calcio: calcio rotante che butta a terra", "Calcio · Calcio: doppio calcio",
            "→ Calcio: calcio che spinge via", ...(TOUCH ? [`Speciale: ${ch.s1.name}`, `Freccia premuta + Speciale: ${ch.s2.name}`] : [`↓ → Pugno: ${ch.s1.name}`, `← → Calcio: ${ch.s2.name}`]), "Un colpo a segno e subito una mossa speciale", "L'avversaria para sempre? Da vicino Pugno e Calcio insieme: presa", "Ti afferra? Subito Pugno e Calcio insieme per liberarti", ...(TOUCH ? [] : ["↓ Calcio: spazzata, si para solo abbassati"]), "Schiva quando l'avversaria carica un colpo"];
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
    const x = c.side ? W - 16 : 16, y = SAFE + (basso() ? 72 : W < 700 ? 128 : 150), big = px((W < 700 || basso() ? 4 : 6) * (e < 90 ? 1.35 : 1)), a = c.side ? "r" : "l";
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
      if (b.who) { const p = cow(look(b.who), { ...lerpP({ ...STANCE, eye: "fierce" }, ANIM.super[0], 1), viso: "urlo", terra: 1 }, 0, Math.round(bh / 150 / z * 100) / 100, {});
        g.imageSmoothingEnabled = false; g.drawImage(p.c, Math.round(W * .2 - p.ax * z - (1 - easeOut(k)) * W * .5), bt + bh * 1.86 - p.ay * z, p.w * z, p.h * z); }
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

  // vibrazione sul telefono (non c'è su iPhone): si ricava dallo stato, così online vale anche per chi è ospite
  const VK = "milkex.games.vibra", vib = () => { try { return localStorage.getItem(VK) !== "0"; } catch { return true; } };
  let BZ = {};
  function buzz() {
    if (!TOUCH || !navigator.vibrate || !vib()) return;
    const m = mine(), o = foes(m).reduce((s, f) => s + f.hp, 0), p = BZ, held = m.heldBy != null, para = m.st === "block" ? m.t0 : 0; BZ = { g: G, r: G.round, m: m.hp, o, ph: G.phase, para, held };
    if (p.g !== G || p.r !== G.round) return;
    const via = p.m - m.hp, v = p.ph !== G.phase && /^(koing|finish)$/.test(G.phase) ? [70, 50, 120] : via >= 25 ? via > 80 ? 55 : 28 : held && !p.held ? 35 : para && para !== p.para ? 14 : p.o - o > 80 ? 20 : 0;
    if (v) navigator.vibrate(v);
  }
  // ------------------------------------------------------------------ ciclo
  const FRA = window.MX_FRA;
  function frame(t) {
    if (box.hidden) return;
    if (M0 && !(G && G.net)) { raf = FRA(frame, 100); return; }
    // schermi a 90-120 Hz: senza limite il telefono disegnerebbe il doppio dei fotogrammi per niente
    const idle = !G || !G.A || G.paused || G.phase === "over";
    // telefono e tablet: 30 fotogrammi al secondo (il gioco va a tempo reale, quindi alla stessa velocità) e la metà del lavoro; 24 con il risparmio energetico
    const passo = idle ? 120 : ECO || TOUCH ? 27 : 15, presto = last && t - last < passo; raf = FRA(frame, presto || passo < 40 ? 0 : 90); if (presto) return;
    if (box.clientWidth !== W || box.clientHeight !== H) size();
    box.classList.toggle("ftmenu", !!over.firstElementChild);   // con una finestra aperta i tasti non la coprono
    box.classList.toggle("ftcine", !!(G && G.A && G.phase === "cine"));
    box.classList.toggle("ftnet", !!(G && G.net));   // online niente pausa
    const rdt = Math.min(50, t - (last || t)); last = t;
    g = wg; g.setTransform(PX, 0, 0, PX, 0, 0); hg.setTransform(D, 0, 0, D, 0, 0); const hud = !G || !G.A || t - hudAt > 30 || t < hudAt; if (hud) { hudAt = t; hg.clearRect(0, 0, W, H); }   // barre e scritte: 30 volte al secondo bastano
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
    if (G.net !== "guest" && G.phase === "cine" && G.cine && CK - G.cine.t0 >= CINE.dur(G.cine, G.F)) cineNext();
    if (dt && G.phase !== "cine") update(dt, CK);
    if (G.net === "host" && G.phase !== "over") NET.send(t);
    }
    if (!G || !G.A) return;
    buzz();
    const T = CK;
    if (G.phase === "cine" && G.cine) {   // scena filmata: la disegna tutta la regia
      CINE.draw(wg, G.cine, G.F, T, G.net !== "guest"); bgAt.t = -1e9;
      if (G.cine.k === "intro" && (G.wq = !G.wq)) { F3.rim(kv("arena") ? "" : AR.rim(stageId())); warm(); }   // tra un fotogramma e l'altro del filmato si preparano le pose dell'incontro
      if (hud && !over.firstElementChild) CINE.plate(hg, G.cine, G.F, T, T5, { W, H, fit, px, skip: G.net ? "" : TOUCH ? "tocca per saltare" : "premi un tasto per saltare" });
      return;
    }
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
      background(T);
      bgAt = { x: CAMX, s: S, t, g: G.ladder[G.stage] };
    }
    g = wg; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bc, shx, shy);
    F3.rim(kv("arena") ? "" : AR.rim(stageId()));
    giroD++; for (const f of G.F) drawShade(f, T, shx, shy);
    // aure, polvere ed esplosioni sulla loro tela: la trasparenza diventa retinatura. Se non ce ne sono si salta tutto il passaggio
    const lit = G.F.filter(f => glows(f, T)); if (lit.length || G.fx.length || G.clouds.length || G.nuke) {
      g = eg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ec.width, ec.height); g.setTransform(PX, 0, 0, PX, 0, 0);
      for (const f of lit) drawUnder(f, T);
      drawFx(T); PXL.hard(eg, ec.width, ec.height, { da: 1, deep: 1 });
      g = wg; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ec, shx, shy);
    }
    // chi attacca sta davanti
    const act = f => f.st === "ko" ? 0 : f.st === "attack" || f.st === "cast" ? 2 : 1;
    const order = [...G.F].sort((a, b) => act(a) - act(b) || (a === mine()) - (b === mine()));
    for (const f of order) drawFighter(f, T, shx, shy);
    drawSolids(T); g = wg; g.setTransform(PX, 0, 0, PX, 0, 0); CAMX = camT;
    if (T < G.flashUntil) { g.fillStyle = `rgba(255,250,235,${Math.min(1, (G.flashUntil - T) / 300)})`; g.fillRect(0, 0, W, H); }
    if (hud) { bars(T); nameTags(); floatTxt(T); comboHud(t); banner(t); }
    const fin = G.phase === "finish" && G.fin && G.fin.a === mine().slot; supBtn.classList.toggle("ready", fin || mine().meter >= 100);
if (TOUCH) { const m = mine(), due = spK() === "2", k = due ? "s2" : "s1", r = Math.round(Math.max(0, Math.min(1, (((m.cd || {})[k] || 0) - CK) / (due ? 2600 : 1100))) * 12) / 12, n = "Speciale: " + m.ch[k].name;
      spBtn.classList.toggle("due", due); if (spBtn._r !== r) spBtn.style.setProperty("--r", spBtn._r = r); if (spBtn._n !== n) spBtn.setAttribute("aria-label", spBtn._n = n);
      supBtn.parentNode.classList.toggle("nomi", G.stage === 0 && (G.wins[0] + G.wins[1]) === 0 && (G.phase === "intro" || G.timer > 52)); }   // i nomi dei tasti solo all'inizio del primo round
    if (hud && fin && T - G.fin.t > 900) { const u = px(W < 700 ? 2 : 3), y = SAFE + (basso() ? 84 : W < 700 ? 150 : 170), k = 1 - (T - G.fin.t) / 6500, bw = Math.min(W * .6, 340); if (Math.floor(T / 260) % 4) T5(TOUCH ? "tocca SUPER: mossa finale" : "premi il tasto I per la mossa finale", W / 2, y, { s: u, a: "c", c: "#ffffff", c2: "#ffd36b" }); hg.fillStyle = "#0a0612"; hg.fillRect(W / 2 - bw / 2 - 2, y + u * 13 - 2, bw + 4, u * 3 + 4); hg.fillStyle = "#ff5a3c"; hg.fillRect(W / 2 - bw / 2, y + u * 13, bw * Math.max(0, k), u * 3); }
    if (G.phase === "intro") warm();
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
  function portrait(c, ch, big, turn = 0, tt = 0, viso = "") {   // mezzo busto in 3D, 92 pixel di lato
    const n = big ? 104 : 92; if (c.width !== n || c.height !== n) c.width = c.height = n; c.style.imageRendering = "pixelated";
    const x = c.getContext("2d", { willReadFrequently: true }), a = PXL.rgb(/^#[0-9a-f]{6}/i.test(ch.aura) ? ch.aura : "#b18cff");
    x.clearRect(0, 0, n, n);
    const gr = x.createRadialGradient(n / 2, n * .42, 2, n / 2, n / 2, n * .62); gr.addColorStop(0, `rgba(${a},.4)`); gr.addColorStop(1, `rgba(${a},0)`); x.fillStyle = gr; x.fillRect(0, 0, n, n);
    PXL.hard(x, n, n, { da: 1, deep: 1 }); F3.rim(ch.aura && /^#[0-9a-f]{6}/i.test(ch.aura) ? ch.aura.slice(0, 7) : "");
    const b = Math.sin(tt / 170), p = F3.face(ch, LOOK[ch.id] || LOOK.einstein, { ...STANCE, viso: viso || (VOLTO[ch.id] || VOLTO.einstein)[0], armFa: .5 + b * .05, armFb: 2.1, armBa: .2 - b * .05, crouch: .12 + b * .03 }, tt, n, 1, turn); x.drawImage(p.c, p.x, p.y);
  }
  // nella scelta la mucca toccata fa un giro su sé stessa
  let turnR = 0; const spinFace = (c, ch) => { cancelAnimationFrame(turnR); if (ECO || document.documentElement.classList.contains("noanim")) return; const t0 = performance.now(); let l = 0; const go = t => { const k = Math.min(1, (t - t0) / 620); if (!c.isConnected) return; if (t - l > 38 || k === 1) { l = t; portrait(c, ch, false, k < 1 ? easeIO(k) * 2 * Math.PI : 0, 0, (VOLTO[ch.id] || VOLTO.einstein)[1]); } if (k < 1) turnR = requestAnimationFrame(go); }; turnR = requestAnimationFrame(go); };
  function movesHtml(ch) {
    // i tasti come appaiono sullo schermo: frecce, Pugno (arancio) e Calcio (viola)
    const NM = { P: "Pugno", K: "Calcio", S: "Super", X: "Schiva", G: "Presa", E: "Speciale", F: "Avanti", B: "Indietro", D: "Abbassati", U: "Salta" }, CL = { P: "bp", K: "bk", S: "bs", X: "bx", E: "bp" };
    const kb = s => s.split(" ").map(k => k === "·" ? '<span class="or">o</span>' : k === "+" ? '<span class="or">+</span>' : ICON[k] ? `<i class="ic ${CL[k] || ""}" title="${NM[k]}" aria-label="${NM[k]}">${ICON[k]}</i>` : `<i>${k}</i>`).join("");
    const row = (keys, what, sx) => `<div class="kk">${kb(keys)}</div>${sx ? `<b class="sx">${what}</b>` : `<span>${what}</span>`}`;
    // sul telefono non c'è il tasto per abbassarsi: le mosse si fanno con avanti e indietro
    return `<div class="mv"><h4>${esc(ch.name)} · ispirata a ${esc(ch.who)}</h4>
      ${row(TOUCH ? "E · B F P" : "D F P · B F P", esc(ch.s1.name), 1)}${row(TOUCH ? "F + E · B F K" : "B F K", esc(ch.s2.name), 1)}
      ${row(TOUCH ? "S" : "S · D D P", esc(ch.sup.name) + ' <span style="color:var(--f-mut)">(quando la barra azzurra è piena)</span>', 1)}
      ${row(TOUCH ? "S" : "S · D D P", esc(CINE.name(ch.id)) + ' <span style="color:var(--f-mut)">(mossa finale: quando compare «Finiscila!», alla fine dell’incontro)</span>', 1)}
      <h4>Combo per tutte le mucche</h4>
      ${row("P P P", "uno, due e montante che lancia in aria")}
      ${row("P P K", "calcio rotante che butta a terra")}
      ${row("K K", "doppio calcio, il secondo alto")}
      ${row("F K", "calcio frontale che spinge via")}
      ${TOUCH ? "" : row("D P", "pugno basso") + row("D K", "spazzata: si para solo abbassati") + row("F D F P", "montante contro chi salta")}
      ${row(TOUCH ? "P E" : "P D F P", "colpo e subito mossa speciale: se il primo colpo arriva, la speciale parte senza pausa")}
      ${row(TOUCH ? "P + K" : "G · P + K", `presa, da vicino${TOUCH ? " (tocca in mezzo ai due tasti)" : ""}: afferra e lancia anche chi para. Si evita saltando o schivando; se ti afferrano premila subito per liberarti. Ripetuta di seguito fa sempre meno male`)}
      ${row("F F", "scatto in avanti (← ← indietro)")}
      ${row("X", "rotola indietro senza farsi colpire; con → rotola oltre l'avversaria")}
      ${row("B", TOUCH ? "tieni premuto per parare, anche i colpi bassi" : "tieni premuto per parare: abbassata pari anche i colpi bassi")}
      ${row("U P · U K", "colpi in salto: si parano solo in piedi")}</div>
      <p style="font-size:13px">Le frecce sono relative alla tua mucca: → verso l'avversaria, ← lontano da lei. Le combo si fanno premendo i tasti uno dopo l'altro, a ritmo.${TOUCH ? "" : "<br>Tastiera: frecce o WASD per muoverti, J Pugno, K Calcio, L Schiva, H Presa (o J e K insieme), U e O mosse speciali, I Super, Esc pausa."}</p>`;
  }
  // menu, scelta della mucca, sala online e mosse sono pagine del laboratorio (milk-lab.js) davanti al ring
  let M0 = null; const viaMenu = () => { if (M0) { M0.via(); M0 = null; } }, $ = q => box.querySelector(q);
  const mia = () => { let v = ""; try { v = localStorage.getItem("milkex.fight.ch"); } catch { } return byId(v) || CH[0]; };
  function menu(solo) {
    const r = rec();
    M0 = window.MX_LAB.menu(box, { id: "fight", t: "Muurtal Kombat", casse: "fight", esci: close, solo, tasti: [{ n: "Contro i bot", pri: 1, k: "bot", go: () => scelta("bot") }, { n: "Online 1 contro 1", k: "net", go: () => scelta("net") }, { n: "Online 2 contro 2", k: "net2", go: () => scelta("net2") }, { n: "Mosse", k: "mosse", go: () => movesScreen(mia(), home) }],
      record: () => r ? { t: "Record", v: r.toLocaleString("it-IT", { useGrouping: "always" }), s: "punti" } : null });
  }
  const foglio = f => { over.innerHTML = ""; if (M0) return M0.foglio(f); menu(f); return $(".gm .chp-tx"); };
  function home() { MUSIC(false); NET.quit(); G = null; over.innerHTML = ""; if (M0) M0.casa(); else menu(); }
  function scelta(come = "bot") {
    MUSIC(false); NET.quit(); if (G && (G.net || G.phase === "over")) G = null; let cur = mia().id; const go = () => { if (come === "bot") start(cur); else { SFX("clic"); (come === "net" ? NET.find : NET.find2)(cur); } };
    const c = foglio({ t: "Chi combatte?", dietro: home, tasti: [{ n: come === "bot" ? "Combatti" : come === "net" ? "Vai alla sala" : "Vai alle stanze", pri: 1, k: "ok", go }, { n: "Mosse", k: "mosse", go: () => movesScreen(byId(cur), () => scelta(come)) }],
      html: `<div class="ftp"><div class="ftc">${CH.map(c => `<button type="button" data-id="${c.id}" aria-label="${esc(c.name)}" title="${esc(c.name)}"><canvas data-ch="${c.id}"></canvas></button>`).join("")}</div><div class="ftd" id="ftDesc" aria-live="polite"></div></div>` }), B = c.querySelectorAll(".ftc button");
    const desc = () => { const q = byId(cur); B.forEach(b => { b.classList.toggle("on", b.dataset.id === cur); b.setAttribute("aria-pressed", String(b.dataset.id === cur)); }); $("#ftDesc").innerHTML = `<h3>${esc(q.name)}</h3><small>${esc(q.tag)}</small><p>${esc(DESC[q.id])}</p>`; try { localStorage.setItem("milkex.fight.ch", cur); } catch { } };
    B.forEach(b => { portrait(b.querySelector("canvas"), dress(byId(b.dataset.id))); b.onclick = () => { cur = b.dataset.id; desc(); SFX("clic"); spinFace(b.querySelector("canvas"), dress(byId(cur))); }; b.ondblclick = go; }); desc();
  }
  addEventListener("resize", () => { if (!box.hidden) requestAnimationFrame(size); });

  // ------------------------------------------------------------------ classifiche
  const FIGHT_URL = (window.MX_SCORES_URL || "https://milkex-auth.gabrieletucci05.workers.dev/scores").replace(/scores$/, "fight");
  // ------------------------------------------------------------------ 1 contro 1 online
  // Una sala (Worker di Cloudflare) mette in coppia chi cerca un incontro. Chi arriva prima fa girare la partita («host»)
  // e manda lo stato all'altra 30 volte al secondo; l'altra («guest») manda solo i tasti e ridisegna quello che riceve.
  const NET = (() => {
    let ws = null, role = null, snap = null, lastSend = 0, waitT = 0, myCh = null, pend = null, me = "";
    const name = () => { try { return window.MX_NAME ? window.MX_NAME() : localStorage.getItem(window.MX_NAME_KEY || "milkex.games.name") || ""; } catch { return ""; } };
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
    function askName(then, come) {
      const go = async () => { if (await F.salva()) then(); };
      const i = foglio({ t: "Come ti chiami?", dietro: () => scelta(come), html: `<p>Il nome che vede chi gioca contro di te e che compare in classifica. Meglio un soprannome che il tuo nome vero.</p><p><input class="ftin" maxlength="18" placeholder="es. Mucca di Fermi" autocomplete="nickname" aria-label="Soprannome"></p>`, tasti: [{ n: "Entra", pri: 1, k: "ok", go }] }).querySelector("input"), F = window.MX_NAME_FIELD(i);
      i.addEventListener("keydown", e => { if (e.key === "Enter") { e.stopPropagation(); go(); } }); i.focus();
    }
    async function find(ch) {
      myCh = ch;
      if (!name() && !(await ghTok())) return askName(() => find(ch), "net");   // con l'account GitHub il nome c'è già
      quit(); waitT = Date.now(); me = name();
      foglio({ t: "Sala d'attesa", dietro: () => scelta("net"), tasti: [{ n: "Primo disponibile", pri: 1, k: "quick", go: () => { quick = true; $(".gm [data-k=quick]").disabled = true; out({ t: "quick" }); info.textContent = "entro con il primo che arriva…"; } }, { n: "Gioca con i bot", k: "bot", go: () => { quit(); start(ch); } }],
        html: `<p>Scegli chi sfidare: la sfida arriva a chi è qui in sala, che può accettare o rifiutare. Anche gli altri vedono te.</p><div id="ftAsk"></div><ul class="ftll" id="ftList"><li class="empty">mi collego alla sala…</li></ul><p id="ftWait" aria-live="polite"></p>` });
      const info = $("#ftWait");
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
      const ul = $("#ftList"); if (!ul) return;
      if (!list.length) { ul.innerHTML = `<li class="empty">Per ora non aspetta nessun altro. Resta qui: appena arriva qualcuno compare nell'elenco.</li>`; return; }
      ul.innerHTML = list.map(x => { const c = byId(x.ch) || CH[0];
        return `<li><canvas data-ch="${c.id}"></canvas><span><b>${who(x)}</b><small>${esc(c.name)} · Elo ${+x.elo || 0}</small></span>
          <button type="button" class="lab-btn" data-id="${esc(x.id)}"${asking ? " disabled" : ""}>${asking === x.id ? "Sfida inviata…" : "Sfida"}</button></li>`; }).join("");
      ul.querySelectorAll("canvas").forEach(c => requestAnimationFrame(() => portrait(c, byId(c.dataset.ch))));
      ul.querySelectorAll("button[data-id]").forEach(b => b.onclick = () => {
        SFX("clic"); asking = b.dataset.id; askT = Date.now(); out({ t: "ask", to: asking }); lobbyList(lastList);
        const info = $("#ftWait"); if (info) info.textContent = "sfida inviata: aspetto la risposta…";
        setTimeout(() => { if (asking === b.dataset.id && Date.now() - askT >= 17500) refused({ why: "late" }); }, 18000);
      });
    }
    function refused(m) {
      if (m.to && asking && m.to !== asking) return;
      asking = null;
      const info = $("#ftWait");
      if (info) info.textContent = m.why === "busy" ? "Sta già rispondendo a un'altra sfida: riprova fra poco." : m.why === "gone" ? "Non è più in sala." : m.why === "late" ? "Nessuna risposta alla sfida." : `${m.name || "Dall'altra parte"} ha rifiutato la sfida.`;
      lobbyList(lastList);
    }
    function asked(f) {
      const box = $("#ftAsk"); if (!box) return out({ t: "answer", from: f.id, ok: false });
      const c = byId(f.ch) || CH[0]; SFX("giusto");
      box.innerHTML = `<ul class="ftll"><li><canvas data-ch="${c.id}"></canvas><span><b>${who(f)} ti sfida</b><small>${esc(c.name)} · Elo ${+f.elo || 0}</small></span>
        <button class="lab-btn pri" type="button" data-ok="1">Accetta</button><button class="lab-btn" type="button" data-ok="0">Rifiuta <i class="sec" style="font-style:normal;margin-left:.4em">15</i></button></li></ul>`;
      requestAnimationFrame(() => { const cv = box.querySelector("canvas"); if (cv) portrait(cv, c); });
      let n = 15; const t = setInterval(() => { n--; const sp = box.querySelector(".sec"); if (sp) sp.textContent = n; if (n <= 0) answer(false); }, 1000);
      const answer = ok => { clearInterval(t); box.innerHTML = ""; out({ t: "answer", from: f.id, ok }); };
      box.querySelectorAll("button").forEach(b => b.onclick = () => { SFX("clic"); answer(b.dataset.ok === "1"); });
    }
    function fail(why) {
      const info = $("#ftWait");
      if (info) info.innerHTML = `Partite online non disponibili ora (${esc(why)}). Puoi giocare con i bot.`;
    }
    function msg(raw) {
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (m.t === "wait") { if (m.you && m.you.name) me = m.you.name; const i = $("#ftWait"); if (i && quick) i.textContent = "in attesa di un'altra persona…"; return; }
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
      SFX("giusto"); viaMenu();
      over.innerHTML = `<div><div class="kick">online · incontro trovato</div><h2>${esc(me)} <em>contro</em><br>${esc(m.opp.name)}</h2>
        <div class="sub">${esc(meCh.name)} contro ${esc(opp.name)}<br>arena: ${esc(STAGES[G.ladder[0].id])}</div>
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
      if (!name() && !(await ghTok())) return askName(() => find2(ch), "net2");
      quit(); me = name(); rooms = { list: [], you: "", in: "" };
      foglio({ t: "Stanze 2 contro 2", dietro: () => scelta("net2"), tasti: [{ n: "Crea una stanza", pri: 1, k: "new", go: () => out({ t: "rnew" }) }],
        html: `<p>Entra in una stanza dal lato che vuoi: chi sta sul tuo lato è la tua compagna. Con almeno due persone chi ha creato la stanza può iniziare, e i posti vuoti li prendono i bot.</p><div id="ftRooms"><p>mi collego alla sala…</p></div><p id="ftWait" aria-live="polite"></p>` });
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
      const el = $("#ftRooms"); if (!el) return;
      const mine2 = m.list.find(r => r.id === m.in), nb = $(".gm [data-k=new]");
      if (nb) nb.hidden = !!mine2;
      const slot = (x, sd) => x ? `<li><canvas data-ch="${esc(x.ch)}"></canvas><span><b>${who(x)}${x.id === m.me ? " (tu)" : ""}</b><small>${esc((byId(x.ch) || CH[0]).name)}</small></span></li>`
        : `<li class="empty">posto libero</li>`;
      const side = (r, sd, act) => { const ms = r.members.filter(x => x.side === sd);
        return `<div><h4 style="--c:${SCOL[sd]}">Lato ${SIDE[sd]}</h4><ul class="ftll">${slot(ms[0], sd)}${slot(ms[1], sd)}</ul>
          ${act && ms.length < 2 && !ms.some(x => x.id === m.me) ? `<button class="lab-btn" type="button" data-room="${esc(r.id)}" data-side="${sd}">${m.in === r.id ? "Passa qui" : "Entra qui"}</button>` : ""}</div>`; };
      const room = r => `<h3>${r.id === m.in ? "La tua stanza" : `Stanza di ${who(r.host)}`} <small>${r.members.length} di 4</small></h3><div class="ftrm">${side(r, 0, true)}${side(r, 1, true)}</div>
          ${r.id === m.in ? `<p style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:16px">${r.host.id === m.me ? `<button class="lab-btn pri" type="button" id="ftStart"${r.members.length < 2 ? " disabled" : ""}>${r.members.length < 2 ? "Aspetta almeno un'altra persona" : r.members.length < 4 ? `Inizia (${4 - r.members.length} bot)` : "Inizia"}</button>` : "<span>Inizia chi ha creato la stanza.</span>"}<button class="lab-btn" type="button" id="ftLeave">Esci dalla stanza</button></p>` : ""}`;
      const others = m.list.filter(r => r.id !== m.in);
      el.innerHTML = (mine2 ? room(mine2) : "") + (others.length ? others.map(room).join("") : mine2 ? "" : `<p>Nessuna stanza aperta: creane una e aspetta che entri qualcun altro.</p>`);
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
      SFX("giusto"); viaMenu();
      const team = sd => m.roster.slice(sd * 2, sd * 2 + 2).map(r => `<div class="ch"><canvas data-ch="${esc(r.ch)}"></canvas><b>${r.cpu ? "bot" : esc(r.name)}</b></div>`).join("");
      over.innerHTML = `<div><div class="kick">online · 2 contro 2</div><h2>Lato <em>viola</em> contro lato <em>arancio</em></h2>
        <div class="sub">arena: ${esc(STAGES[arena.id])}</div>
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
    const SKIP = { ai: 1, seen: 1, buf: 1, want: 1, jobs: 1, sfxq: 1, me: 1, ladder: 1, ghost: 1 };
    function send(t) {
      if (!ws || ws.readyState !== 1 || t - lastSend < 33) return; lastSend = t;
      const fz = f => { const o = {}; for (const k in f) if (!SKIP[k]) o[k] = k === "ch" ? f.ch.id : f[k]; return o; };
      const b = G.banner ? { ...G.banner, t: rt() - G.banner.t } : null, c = G.comboShow ? { ...G.comboShow, t: rt() - G.comboShow.t } : null;
      const st = { t: "st", T: CK, F: G.F.map(fz), phase: G.phase, timer: G.timer, round: G.round, wins: G.wins, banner: b, comboShow: c,
        proj: G.proj, traps: G.traps, clouds: G.clouds, fx: G.fx, txt: G.txt, parts: G.parts.slice(-70), nuke: G.nuke, cine: G.cine, fin: G.fin, shake: G.shake, flashUntil: G.flashUntil, zk: G.zk, sfx: G.sfxq };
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
      for (const k of ["phase", "timer", "round", "wins", "proj", "traps", "clouds", "fx", "txt", "parts", "nuke", "cine", "fin", "shake", "flashUntil", "zk"]) G[k] = m[k];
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
        <button class="ghost" id="ftSel" type="button">Cambia mucca</button> <button class="go" id="ftAgainN" type="button">Un altro incontro</button></div>`;
      if (!t2) elo(over.querySelector("#ftElo"));
      if (KX) over.querySelector("#ftSel").before(KX.row("fight", KX.earn("fight", won ? 40 : 15)));
      const ch = myCh;
      over.querySelector("#ftAgainN").onclick = () => { SFX("clic"); G = null; (t2 ? find2 : find)(ch); };
      over.querySelector("#ftSel").onclick = () => { SFX("clic"); quit(); const m = t2 ? "net2" : "net"; G = null; scelta(m); };
    }
    function lost(why) {
      if (!G) return;
      const wasHost = G.net === "host"; G.phase = "over"; MUSIC(false);
      setTimeout(() => { if (G && G.phase === "over") quit(); }, 1500);   // aspetta un attimo il punteggio Elo dalla sala
      over.innerHTML = `<div><div class="kick">online</div><h2>Incontro <em>interrotto</em></h2><p>${esc(why)}</p><p id="ftElo"></p>
        <button class="go" id="ftAgainN" type="button">Cerca un altro incontro</button> <button class="ghost" id="ftSel" type="button">Cambia mucca</button></div>`;
      const ch = myCh, t2 = !!G.roster;
      over.querySelector("#ftAgainN").onclick = () => { SFX("clic"); G = null; (t2 ? find2 : find)(ch); };
      over.querySelector("#ftSel").onclick = () => { SFX("clic"); G = null; scelta(t2 ? "net2" : "net"); };
      void wasHost;
    }
    return { find, find2, quit, send, apply, key, over: over_, name };
  })();
  // senza back si torna dov'eri: all'incontro in corso o alla finestra che era aperta
  function movesScreen(ch, back) {
    const fine = back || (() => { viaMenu(); if (G) G.paused = false; }), f = { t: "Le mosse di " + ch.name, indietro: false, dietro: fine, html: movesHtml(ch), tasti: [{ n: "Ho capito", pri: 1, k: "ok", go: fine }] };
    if (M0) M0.foglio(f); else menu(f);
  }
  function start(id) {
    SFX("clic"); viaMenu(); newRun(id); stageScreen();
  }
  function stageScreen() {
    const opp = G.ladder[G.stage];
    over.innerHTML = `<div><div class="kick">incontro ${G.stage + 1} di ${G.ladder.length}</div><h2>${esc(G.me.name)} <em>contro</em><br>${esc(opp.name)}</h2>
      <div class="sub">${esc(opp.who)} · ${esc(opp.tag)}<br>arena: ${esc(STAGES[opp.id])}</div><div class="chs" style="grid-template-columns:1fr 1fr;max-width:340px;margin:10px auto"><div class="ch"><canvas></canvas></div><div class="ch"><canvas style="transform:scaleX(-1)"></canvas></div></div>
      <p>${esc(DESC[opp.id])}</p><p class="ftnote" aria-label="difficoltà ${Math.min(7, G.stage + 1)} su 7">Difficoltà <span style="color:#ffd36b">${"★".repeat(Math.min(7, G.stage + 1))}</span><span style="opacity:.35">${"★".repeat(Math.max(0, 6 - G.stage))}</span></p><button class="go" type="button">Inizia</button></div>`;
    const cs = over.querySelectorAll("canvas"); requestAnimationFrame(() => { portrait(cs[0], G.me); portrait(cs[1], opp); }); setTimeout(() => { if (!kv("arena")) AR.prep(opp.id, view(SB)); }, 90);   // l'arena si costruisce mentre si legge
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
        if (M0 || box.hidden) return; const host = document.createElement("div"); over.replaceChildren(host);
        window.MX_QUIZ(host, ok => {
          if (M0 || box.hidden) return;   // nel frattempo si è tornati alla scelta
          if (ok === "restart") { over.innerHTML = ""; if (KX) KX.earn("fight", 10); return scelta(); }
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
    over.querySelector("#ftAgain").onclick = () => { SFX("clic"); scelta(); };
    if (window.MX_SCORE_UI) window.MX_SCORE_UI(over.querySelector("#ftTop"), "fight", Math.max(best, G.score)); else over.querySelector("#ftTop").remove();
  }
  function pause(on) {
    if (!G || !G.A || G.phase === "over" || G.net) return;   // online non ci si ferma
    G.paused = on;
    if (on) {
      over.innerHTML = `<div><h2>Pausa</h2><p>${esc(G.me.name)} contro ${esc(G.B.ch.name)} · round ${G.round}</p>
        <button class="ghost" id="ftQuit" type="button">Cambia mucca</button> <button class="ghost" id="ftMv2" type="button">Mosse</button> <button class="go" id="ftRes" type="button">Riprendi</button></div>`;
      const sw = document.createElement("div"); sw.className = "ftsw"; sw.append(window.MX_ECO.row()); over.firstElementChild.append(sw);
      if (TOUCH && navigator.vibrate) { const w = document.createElement("div"), b = document.createElement("button"), dip = () => { const on = vib(); b.classList.toggle("on", on); b.setAttribute("aria-checked", String(on)); }; w.className = "mxecow ftvib"; b.type = "button"; b.className = "mxecor"; b.setAttribute("role", "switch"); b.innerHTML = "Vibrazione<i></i>"; b.onclick = () => { const on = !vib(); try { localStorage.setItem(VK, on ? "1" : "0"); } catch { } dip(); if (on) navigator.vibrate(30); }; dip(); w.append(b); sw.append(w); }
      over.querySelector("#ftRes").onclick = () => pause(false);
      over.querySelector("#ftMv2").onclick = () => { SFX("clic"); movesScreen(G.me, () => { viaMenu(); pause(true); }); }; over.querySelector("#ftRes").focus({ preventScroll: true });
      over.querySelector("#ftQuit").onclick = () => { G.paused = false; G.phase = "over"; scelta(); };
    } else over.innerHTML = "";
  }

  // ------------------------------------------------------------------ tastiera e tasti sullo schermo
  addEventListener("keydown", e => {
    if (box.hidden || M0) return;
    if (G && G.phase === "cine" && !G.paused && !e.repeat && /^(Escape|Enter| )$/.test(e.key)) { e.preventDefault(); return cineSkip(); }
    if (e.key === "Escape") { if (G && G.phase === "fight" && !G.paused) return pause(true); return close(); }
    const k = KEYS[e.key]; if (!k || !G || !G.A) return;
    e.preventDefault(); if (e.repeat) return;
    myPress(k);
  });
  addEventListener("keyup", e => { if (box.hidden || !G || !G.A) return; const k = KEYS[e.key]; if (k) myRelease(k); });
  const spK = () => box.querySelector(".ftpad.l .kb.on") ? "2" : "1";   // Speciale: da solo la prima mossa, con una freccia premuta la seconda
  const padR = box.querySelector(".ftpad.r"), rKeys = [...padR.querySelectorAll(".kb")], fingers = new Map();
  const kP = rKeys.find(b => b.dataset.k === "P"), kK = rKeys.find(b => b.dataset.k === "K");
  // risponde il tasto più vicino al dito, anche ben fuori dal disegno. Il punto a metà fra Pugno e Calcio li preme insieme (la presa), ma solo se ci si appoggia: scivolando da uno all'altro no
  const keysAt = (x, y, giu) => {
    const l = []; for (const b of rKeys) { if (b === supBtn && !b.classList.contains("ready")) continue; const r = b.getBoundingClientRect(); l.push([b, Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2), r.width / 2]); }
    l.sort((a, b) => a[1] - a[2] - b[1] + b[2]); const [a, b] = l;
    if (a[1] > a[2] + 18) return [];
    if (giu && [a[0], b[0]].includes(kP) && [a[0], b[0]].includes(kK) && a[1] > a[2] && b[1] < b[2] + 18) return [kP, kK];
    return [a[0]];
  };
  const syncR = () => {   // un tasto resta premuto finché almeno un dito lo tocca
    const want = new Set(); for (const s of fingers.values()) for (const b of s) want.add(b);
    for (const b of rKeys) {
      const on = b.classList.contains("on");
      if (want.has(b) && !on) { b.classList.add("on"); if (G && G.A) myPress(b === spBtn ? spK() : b.dataset.k); }
      else if (!want.has(b) && on) { b.classList.remove("on"); if (G && G.A && b !== spBtn) myRelease(b.dataset.k); }
    }
  };
  padR.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); try { padR.setPointerCapture(e.pointerId); } catch { } fingers.set(e.pointerId, keysAt(e.clientX, e.clientY, 1)); syncR(); });
  padR.addEventListener("pointermove", e => { const ora = fingers.get(e.pointerId); if (!ora) return; const n = keysAt(e.clientX, e.clientY); if (ora.length > 1 && n.length) return; fingers.set(e.pointerId, n); syncR(); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) padR.addEventListener(ev, e => { if (fingers.delete(e.pointerId)) syncR(); });
  padR.addEventListener("contextmenu", e => e.preventDefault());
  // croce sinistra: ogni dito è seguito dall'appoggio fino a quando si alza, e si può scivolare da una freccia all'altra
  const padL = box.querySelector(".ftpad.l"), lKeys = [...padL.querySelectorAll(".kb")], lFingers = new Map();
  const dirAt = (x, y) => {
    let best = null, bd = 1e9;
    for (const b of lKeys) { const r = b.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < bd) { bd = d; best = b; } }
    const r = best && best.getBoundingClientRect();
    return best && bd < r.width * 1.25 ? best : null;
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
  cv.addEventListener("pointerdown", cineSkip);
  box.querySelector("#ftMoves").onclick = e => { e.stopPropagation(); if (G && G.net && G.A && G.phase !== "over") return; if (G && G.A && G.phase === "fight") { G.paused = true; movesScreen(G.me, null); } else movesScreen(G && G.me ? G.me : mia(), null); };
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
      FRA.via(raf); viaMenu(); box.hidden = true; MUSIC(false); NET.quit();
      document.documentElement.classList.remove("mxplaying", "mxfight"); document.documentElement.style.overflow = "";
    });
  }
  // un passo indietro con la freccia del telefono: prima la pausa, poi la scelta della mucca. Online si chiede, e per lasciare serve il tasto
  window.MX_FIGHT_BACK = () => {
    if (box.hidden) return; if (M0) return false; if (!G) return false;
    if (G.net && G.phase !== "over") {
      const p = over.querySelector("#ftNo"); if (p) { p.click(); return true; } if (!G.A) { const c = G.roster ? "net2" : "net"; NET.quit(); G = null; over.innerHTML = ""; scelta(c); return true; }
      over.innerHTML = `<div><h2>Lasci l'incontro?</h2><p>Online l'incontro non si ferma, e se esci vince l'altra parte.</p><button class="ghost" id="ftSi" type="button">Lascia</button> <button class="go" id="ftNo" type="button">Continua</button></div>`;
      over.querySelector("#ftNo").onclick = () => { over.innerHTML = ""; }; over.querySelector("#ftSi").onclick = () => { const c = G && G.roster ? "net2" : "net"; NET.quit(); G = null; over.innerHTML = ""; scelta(c); }; return true;
    }
    if (G.phase === "fight" && !G.paused) { pause(true); return true; }
    if (G.phase === "cine" && !G.paused) { cineSkip(); return true; } if (G.phase === "intro") return true;
    const s = over.querySelector("#ftSel,#ftQuit"); box.querySelectorAll(".mxcd").forEach(x => x.remove()); if (s) s.click(); else { G.paused = false; G.phase = "over"; NET.quit(); scelta(); }
    return true;
  };
  window.MX_FIGHT_CLOSE = close; window.MX_FIGHT_TEST = { get G() { return G; }, press, release, now, passo: ms => { CK += ms; if (G.phase === "intro" && CK - G.t0 > 1500) G.phase = "fight"; if (G.phase === "fight") { G.timer -= ms / 1000; if (G.timer <= 0) timeUp(); } if (G.phase !== "cine") update(ms, CK); } };
  window.MX_FIGHT_OPEN = () => withVeil(() => {
    document.documentElement.classList.add("mxplaying", "mxfight"); document.documentElement.style.overflow = "hidden";
    box.hidden = false; size(); G = null; home(); FRA.via(raf); last = 0; raf = FRA(frame);
    if (window.MX_SFX_PRELOAD) window.MX_SFX_PRELOAD("nightmare-colpito", "nightmare-danno", "nightmare-sparo", "clic");
  });
  // per l'icona del gioco in MILKeX Mobile e Games
  if (KX) KX.art.fight = (c, it, s) => { if (it.s !== "manto" && it.s !== "colpi") return; const o = CH.find(x => x.id === (localStorage.getItem("milkex.fight.ch") || "")) || CH[5], v = it.v; const gr = c.createRadialGradient(s / 2, s * .45, 4, s / 2, s / 2, s * .7); gr.addColorStop(0, (v.c || "#b18cff") + (v.c ? "dd" : "66")); gr.addColorStop(1, "#1a1030"); c.fillStyle = gr; c.fillRect(0, 0, s, s); const q = PXL.mk(8, 8); portrait(q, v.fur ? { ...o, ...v } : v.c ? { ...o, aura: v.c } : o); c.imageSmoothingEnabled = false; c.drawImage(q, 0, 0, s, s); return true; };
  window.MX_FIGHT_PORTRAIT = (c, id) => portrait(c, byId(id) || CH[0], true);
})();
