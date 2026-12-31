/* MILKeX — Nightmare before the exam (solo tema scuro, nella home).
   La mucca astronauta difende MILKeX dagli alieni dei concetti che fanno paura (Fourier, Jacobiano, tensori…).
   Clic sull'icona in basso a destra: si apre a tutto schermo; si torna alla home con la casetta in alto a sinistra.
   Comandi: ← → o A D per muoversi, Spazio per sparare; con mouse o dito la mucca segue il puntatore e spara da sola.
   Record personale salvato sul computer; classifica di tutti gli utenti di MILKeX su GitHub. */
(() => {
  if (window.MX_GAME_OPEN) return;
  const BASE = (document.currentScript && document.currentScript.src || "").replace(/milk-game\.js.*$/, "") || "/";
  // fuori dalla home (editor, AI) il gioco c'è solo per le attese: niente pulsante fisso, si apre da "Gioca nell'attesa"
  if (!document.querySelector("main") && !window.MX_PLAYGROUND) document.documentElement.classList.add("mxwaitonly");
  const dark = () => document.documentElement.dataset.theme === "dark";
  const css = document.createElement("style");
  css.textContent = `
.gamebtn{position:fixed;right:22px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:3500;width:64px;height:58px;box-sizing:border-box;border-radius:12px;display:grid;place-items:center;cursor:pointer;
  background:#1a1529;border:1px solid rgba(239,234,248,.12);transition:background-color .14s}
.gamebtn svg{width:42px;height:36px;display:block}
.gamebtn.on{background:#f2914f}
:root:not([data-theme="dark"]) .gamebtn,html.noanim .gamebtn{display:none}
/* Quantum Mimì: nella stessa fila, con tutti e due i temi (scuro: accanto a Nightmare; chiaro: accanto agli strumenti della mucca) */
:root .gamebtn.qm{display:grid;right:96px}   /* a sinistra della guida (?) che sta nell'angolo */
html:not(.mxpg) .gamebtn:not(.qm){display:none!important}
:root:not([data-theme="dark"]) .gamebtn.qm{right:var(--qmr,244px);background:#fffcf6;border-color:rgba(42,34,54,.14)}
html.mxwaitonly .gamebtn.qm{display:none!important}   /* con le animazioni ridotte il pulsante Giochi resta: è un comando, non un effetto */
@media (max-width:699px){:root .gamebtn.qm{right:68px}}
.mxwait{display:none;position:fixed;left:50%;top:var(--mxwt,64px);transform:translateX(-50%);z-index:8150;align-items:center;gap:8px;
  padding:4px 6px 4px 10px;font-size:11px!important;opacity:.9;border-radius:8px;background:rgba(26,21,41,.92);border:1px solid rgba(196,168,255,.3);color:#efeaf8;font:500 13px system-ui,sans-serif;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.4)}
html.mxplaying .mxwait{display:flex}
.mxwait.done{opacity:1}.mxwait button{padding:3px 10px!important;font-size:11px}
.mxwait i{width:9px;height:9px;border-radius:50%;border:2px solid #f2914f;border-top-color:transparent;animation:mxsp .8s linear infinite}
@keyframes mxsp{to{transform:rotate(360deg)}}
.mxwait.done{border-color:#7fe07a;animation:mxpop .4s ease}.mxwait.ko{border-color:#ff5a6e}
.mxwait button{border:0;border-radius:6px;padding:5px 12px;background:#f2914f;color:#1d1222;font-weight:600;cursor:pointer}
@keyframes mxpop{50%{transform:translateX(-50%) scale(1.08)}}
html.mxwaitonly .gamebtn{display:none}
body:has(#splash:not(.out)) .gamebtn{display:none!important}   /* niente pulsante del gioco durante l'animazione di avvio */
html.mxplaying .gamebtn{display:none!important}   /* durante il gioco si esce dal pulsante Home in alto a sinistra */
/* barra in alto dei giochi: Home a sinistra, vite (e sotto i punti) al centro, record a destra */
.mxhome{pointer-events:auto;width:42px;height:42px;border-radius:8px;display:grid;place-items:center;cursor:pointer;padding:0;
  background:rgba(26,21,41,.85);border:1px solid rgba(239,234,248,.16);color:#efeaf8;transition:transform .15s,border-color .15s}
.mxhome svg{width:22px;height:22px}.mxhome:hover{border-color:#f2914f;color:#f2914f}.mxhome:active{transform:scale(.94)}
.mxhome span{display:none}
.mxleft{display:flex;align-items:center;gap:8px}.mxleft .mxsnd{width:34px;height:34px}.mxleft .mxsnd svg{width:18px;height:18px}.mxsnd.off{opacity:.55}
.mxleft{position:relative}.mxsndpop{display:none}
/* risparmio energetico: un solo interruttore per tutti i giochi (MX_ECO) */
.mxecor{display:inline-flex;align-items:center;gap:12px;margin:10px auto;padding:9px 14px;min-height:40px;box-sizing:border-box;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:8px;background:none;color:inherit;font:500 14px "Geist",system-ui,sans-serif;letter-spacing:0;text-transform:none;text-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mxecor:focus-visible{outline:2px solid #f2914f;outline-offset:2px}
.mxecor i{position:relative;width:34px;height:20px;border-radius:10px;background:color-mix(in srgb,currentColor 26%,transparent);flex:none;transition:background .15s}
.mxecor i::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}
.mxecor.on i{background:#d9702f}.mxecor.on i::after{transform:translateX(14px)}
.mxecow .mxecor{width:auto!important;background:none!important;box-shadow:none!important;color:inherit!important;font:500 14px "Geist",system-ui,sans-serif!important;padding:9px 14px!important;border:1px solid color-mix(in srgb,currentColor 22%,transparent)!important;border-radius:8px!important;transform:none!important}
.mxgame>:has(.mxsndpop.on),.sid>:has(.mxsndpop.on){z-index:30!important}   /* il riquadro sta sopra alla scheda del menu */
.mxsndpop button{white-space:nowrap;text-align:left;color:#efeaf8!important}
.mxecow{display:flex;justify-content:center;width:100%}
html.mxeco .mxgame *,html.mxeco .sid *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html.mxeco .mxintro .ghost{animation:none!important}
html.mxplaying:not(.mxmini) .gpic{visibility:hidden}html.mxplaying:not(.mxmini) .gpic *,html.mxeco .gpic *{animation-play-state:paused!important}   /* le figure dell'elenco non si muovono dietro al gioco */
@media (max-width:699px){.mxleft{gap:6px}.mxleft .mxsnd{width:38px;height:38px}.mxleft .mxsnd svg{width:19px;height:19px}.mxleft .mxsnd[data-k="music"],.mxleft .mxsnd[data-k="eco"]{display:none}.mxleft .mxsnd.off{opacity:1}
  .mxsndpop.on{display:flex;flex-direction:column;gap:2px;position:absolute;top:calc(100% + 8px);left:0;z-index:5;pointer-events:auto;min-width:170px;padding:6px;border-radius:14px;
    background:rgba(26,21,41,.96);border:1px solid rgba(239,234,248,.16);box-shadow:0 10px 30px rgba(0,0,0,.4)}
  .mxsndpop button{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 10px;border:0;border-radius:10px;background:none;color:#efeaf8;font:500 14px system-ui,sans-serif;cursor:pointer}
  .mxsndpop button:active{background:rgba(239,234,248,.08)}
  .mxsndpop i{position:relative;width:34px;height:20px;border-radius:10px;background:rgba(239,234,248,.2);transition:background .15s;flex:none}
  .mxsndpop i::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#efeaf8;transition:transform .15s}
  .mxsndpop button.on i{background:#f2914f}.mxsndpop button.on i::after{transform:translateX(14px)}
  .mxsndpop button:disabled{opacity:.45}}
:root:not([data-theme="dark"]) .mxfl .mxhome{background:rgba(255,253,250,.85);border-color:rgba(106,63,208,.22);color:#1f1830}
@media (max-width:699px){.mxhome{width:38px;height:38px}.mxhome svg{width:20px;height:20px}}
html.mxplaying #offline{display:none!important}
@media (max-width:699px){.gamebtn{right:12px;bottom:calc(12px + env(safe-area-inset-bottom));width:48px;height:44px;border-radius:14px}.gamebtn svg{width:32px;height:28px}}
.mxgame{position:fixed;inset:0;z-index:8000;background:#0b0814;touch-action:none;cursor:crosshair}
.mxgame[hidden]{display:none}
/* domanda vero/falso della seconda possibilità */
/* titolo e domanda in Latin Modern, come nei quiz di MILKeX; tasti ed esito (viola giusto, rosso sbagliato) sono in milk-gui3d.js, da cui vengono anche i colori --g-* */
.mxquiz{text-align:center;width:400px;max-width:min(100%,calc(100vw - 72px));box-sizing:border-box;margin:0 auto;font:400 14px/1.5 "Geist",system-ui,sans-serif}
.mxquiz .k{font-size:14px;color:var(--g-mut)}
.mxquiz h3{font:400 28px/1.2 "Latin Modern","CMU Serif",Georgia,serif;margin:4px 0 12px;color:var(--g-tx)}
.mxquiz .q{font:400 20px/1.4 "Latin Modern","CMU Serif",Georgia,serif!important;color:var(--g-tx)!important;margin:0 0 24px!important;text-wrap:pretty}
.mxquiz .q.t{font:400 16px/1.5 "Geist",system-ui,sans-serif!important;color:var(--g-2)!important}
.mxquiz .b{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:stretch}
.mxquiz .b button{flex:1 1 140px;max-width:220px;min-height:48px;display:inline-flex;align-items:center;justify-content:center;text-align:center;line-height:1.15!important;margin:0!important;padding:8px 16px!important;font-size:16px!important}
.mxdim{background:rgba(8,5,18,.66);pointer-events:auto!important;animation:mxDimIn .35s ease both}
.mxfl .mxdim{background:rgba(20,14,40,.5)}
@keyframes mxDimIn{from{background:rgba(8,5,18,0)}}   /* niente sfocatura: a tutto schermo sopra una tela è la cosa più pesante per il telefono */
.mxquiz .tm{display:flex;align-items:center;gap:12px;margin:0 auto 24px;max-width:320px}   /* una tacca al secondo */
.mxquiz .tm div{flex:1;height:10px;background:var(--g-fil);-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(100%/7 - 3px),transparent 0 calc(100%/7));mask:repeating-linear-gradient(90deg,#000 0 calc(100%/7 - 3px),transparent 0 calc(100%/7))}
.mxquiz .tm i{display:block;height:100%;width:100%;background:var(--g-go)}
.mxquiz .tm span{flex:none;min-width:2ch;font:500 16px "Geist Mono",ui-monospace,monospace;text-align:right;color:var(--g-tx)}
.mxquiz .tm.hurry i{background:var(--g-bad)}.mxquiz .tm.hurry span{color:var(--g-bad)}
.mxquiz .r{font:400 14px/1.5 "Geist",system-ui,sans-serif!important;margin:16px 0 0!important;color:var(--g-2)!important;text-wrap:pretty}
.mxquiz .r b{font-weight:500;color:var(--g-tx)}
#mxchoose{position:fixed;inset:0;z-index:8300;display:grid;place-items:center;background:rgba(29,23,38,.35);padding:16px;box-sizing:border-box;animation:mxcIn .2s ease}
@keyframes mxcIn{from{opacity:0}}
#mxchoose .mxc{width:min(440px,100%);background:#fffcf6;border:1px solid rgba(42,34,54,.12);border-radius:22px;padding:22px;box-shadow:0 24px 60px -20px rgba(42,34,54,.5);
  font-family:"Latin Modern","CMU Serif",Georgia,serif;color:#2a2236;text-align:center}
#mxchoose .k{font-family:"Geist Mono",ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#7a4fd0}
#mxchoose h3{font-weight:400;font-size:28px;margin:2px 0 14px}
#mxchoose button{display:block;width:100%;text-align:left;margin:8px 0;padding:12px 16px;border-radius:14px;border:1px solid rgba(42,34,54,.14);background:#fff;cursor:pointer;font:inherit;color:inherit}
#mxchoose button:hover{border-color:#db6a2c}
#mxchoose button b{display:block;font-weight:400;font-size:21px}#mxchoose button b em{color:#db6a2c}
#mxchoose button b.gth{font-family:"MX Fraktur","Old English Text MT",serif;color:#9e1328}
#mxchoose button span{font-style:italic;font-size:14px;color:#6a6276}
#mxchoose button.no{text-align:center;border:0;background:none;color:#6a6276;font-size:15px}
:root[data-theme="dark"] #mxchoose .mxc{background:#1a1529;border-color:rgba(196,168,255,.22);color:#efeaf8}
:root[data-theme="dark"] #mxchoose button{background:#221b35;border-color:rgba(196,168,255,.18)}
:root[data-theme="dark"] #mxchoose button span,:root[data-theme="dark"] #mxchoose button.no{color:#b5aacb}:root[data-theme="dark"] #mxchoose button.no{background:none}
:root[data-theme="dark"] #mxchoose .k{color:#c4a8ff}:root[data-theme="dark"] #mxchoose button b.gth{color:#ff6f7a}
/* nell'attesa della compilazione: finestra più piccola sopra la pagina, così si vede che MILKeX sta ancora lavorando */
.mxgame.mini{inset:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(1000px,72vw);height:min(700px,76vh);border-radius:20px;overflow:hidden;
  border:1px solid rgba(239,234,248,.18);box-shadow:0 30px 90px rgba(0,0,0,.55),0 0 0 100vmax rgba(11,8,20,.28)}
@media (max-width:699px){.mxgame.mini{width:94vw;height:72vh;top:auto;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%)}}
.mxgame.mini .mxover{overflow:auto;padding:12px 0}.mxgame.mini .mxover>div{max-width:calc(100% - 24px);padding:18px 20px}
.mxgame.mini .mxhud{padding-top:12px!important}
html.mxplaying.mxmini{overflow:auto!important}
.mxcd{position:absolute;inset:0;display:grid;place-items:center;z-index:30;pointer-events:none}
.mxcd b{font:400 min(34vw,190px)/1 'Latin Modern',Georgia,serif;color:#fff;text-shadow:0 0 30px rgba(177,140,255,.85),0 6px 30px rgba(0,0,0,.5);animation:mxcdk .95s ease-out both}
.mxcd small{position:absolute;top:calc(50% + min(19vw,105px));left:0;right:0;text-align:center;font:500 12px 'Geist Mono',ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:rgba(239,234,248,.8)}
@keyframes mxcdk{0%{transform:scale(1.6);opacity:0}25%{transform:scale(1);opacity:1}80%{opacity:1}100%{transform:scale(.85);opacity:0}}
.mxgame{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
.mxgame canvas{position:absolute;inset:0;width:100%;height:100%}
.mxhud{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:14px 22px;color:#efeaf8;
  font-family:"Geist Mono",ui-monospace,monospace;font-size:14px;pointer-events:none}
.mxhud{padding-top:calc(14px + env(safe-area-inset-top))!important}
@supports (-webkit-touch-callout:none){@media (display-mode:standalone){.mxgame.mxmd,.mxgame.sid{bottom:auto;height:max(100%,100vh)}}}   /* iPad come app: il gioco arriva fino in fondo allo schermo */
@media (display-mode:standalone){.mxhud{padding-top:max(36px,calc(14px + env(safe-area-inset-top)))!important}}   /* iPad/iPhone come app: sotto la barra di stato */
.mxhud{display:grid!important;grid-template-columns:1fr auto 1fr;pointer-events:none;padding-bottom:10px!important;
  background:linear-gradient(180deg,rgba(11,8,20,.92),rgba(11,8,20,.72));border-bottom:1px solid rgba(239,234,248,.08);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.mxhud>span:first-child{justify-self:start}.mxhud>span:last-child{justify-self:end}   /* vite sempre al centro */
.mxhud .hc{display:flex;flex-direction:column;align-items:center;gap:3px}
.mxhud .hc .sc{font-size:15px;line-height:1}.mxhud .hc .sc b{font-size:19px}
.mxhud .lives{display:flex;gap:6px;padding:6px 12px;border-radius:8px;background:rgba(26,21,41,.85);border:1px solid rgba(239,234,248,.14)}
.mxhud .lives svg{width:30px;height:25px;transition:opacity .3s,filter .3s}
.mxhud .lives svg.off{opacity:.22;filter:grayscale(1)}
.mxhud{font-family:"MX Fraktur","Old English Text MT",serif!important;font-size:18px!important;color:#e9dcc0!important}
.mxover p,.mxover small,.mxover ol,.mxover button,.mxintro .legend{font-family:"Latin Modern","CMU Serif",Georgia,serif!important}
.mxover p{font-size:16px!important;font-style:italic;color:#d9cfe8!important}
.mxover button{font-size:18px!important;font-weight:400!important;letter-spacing:.02em}
.mxover ol{font-size:15px!important}
.mxintro .legend{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;text-align:left;margin:6px auto 14px;max-width:480px;font-size:14px}
.mxintro .legend .lt{grid-column:1/-1;font-family:"MX Fraktur","Old English Text MT",serif;color:#e9dcc0;font-size:17px;text-align:center;margin-bottom:2px}
.mxintro .legend .li{display:grid;grid-template-columns:24px auto;column-gap:8px;align-items:center}
.mxintro .legend .li b{font-weight:400}.mxintro .legend .li span{grid-column:2;color:#b5aacb;font-style:italic;font-size:13px;line-height:1.2}
.mxhud b{font-family:"Latin Modern",serif;font-weight:400;font-size:22px;color:#f2914f}
.mxover{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
.mxover>div{pointer-events:auto;background:rgba(26,21,41,.92);border:1px solid rgba(239,234,248,.12);border-radius:12px;padding:26px 30px;color:#efeaf8;
  text-align:center;min-width:280px;max-width:92vw;font-family:"Geist",system-ui,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.5)}
.mxover h2{font-family:"Latin Modern",serif;font-weight:400;font-size:30px;margin:0 0 6px}
.mxover p{color:#b5aacb;margin:6px 0 14px;line-height:1.45}
.mxover button{background:#f2914f;color:#1d1222;border:0;box-shadow:inset 0 -3px 0 rgba(0,0,0,.28);border-radius:8px;padding:10px 22px;font:inherit;font-weight:600;cursor:pointer}
.mxover ol{text-align:left;margin:10px auto 16px;padding-left:22px;font-family:"Geist Mono",monospace;font-size:13px;color:#d9ccff;max-width:260px}
.mxover ol li.me{color:#f2914f}
.mxover .mxu,.mxfl .mxu{font-style:italic;font-family:"Latin Modern",serif;color:#c4a8ff;font-size:.95em}
.mxname{margin:10px auto 14px;max-width:300px;text-align:center}
.mxname label{display:block;font-family:"Latin Modern",serif;font-style:italic;font-size:15px;opacity:.85;margin-bottom:6px}
.mxname div{display:flex;gap:6px}
.mxname input{flex:1;min-width:0;padding:9px 12px;border-radius:8px;border:1px solid rgba(196,168,255,.35);background:rgba(255,255,255,.06);color:inherit;font:15px "Geist",system-ui,sans-serif;outline:0}
.mxname input:focus{border-color:#f2914f}
.mxname button{margin:0!important;padding:9px 16px!important;font-size:15px!important}
.mxname small{display:block;margin-top:6px;opacity:.6;font-size:11.5px}
:root:not([data-theme="dark"]) .mxfl .mxname input{background:#fff;border-color:rgba(106,63,208,.25)}
.mxover small{display:block;color:#9a90b2;font-size:12px;margin-top:8px}
.mxintro{position:relative;overflow:hidden;padding:34px 40px 28px!important;min-width:min(560px,92vw)!important;
  background:radial-gradient(ellipse 80% 60% at 50% 0%,rgba(180,30,50,.28),transparent 70%),linear-gradient(180deg,#1a1022,#0d0814)!important;border-color:rgba(242,145,79,.25)!important}
.mxintro .clock{font-family:"Geist Mono",monospace;font-size:13px;color:#ff6f7a;letter-spacing:.1em;margin-bottom:6px;animation:mxBlink 1s steps(2) infinite}
.mxintro .clock span{color:#9a90b2}
@keyframes mxBlink{50%{opacity:.45}}
.mxintro h2.goth{font-family:"MX Fraktur","Old English Text MT","Blackletter","Fraktur",serif!important;font-size:64px!important;line-height:1;margin:2px 0 0!important;
  color:#f3e7d8;text-shadow:0 0 18px rgba(255,60,80,.55),0 0 2px #ff3c50,0 4px 0 #3a0a14;letter-spacing:.01em}
.mxintro .drip{display:block;height:22px;width:62%;margin:-2px auto 0;filter:drop-shadow(0 0 6px rgba(200,36,60,.5))}
.mxintro .clock b{font-weight:500;color:#ff6f7a}
.mxintro .sub{font-family:"Latin Modern",serif;font-style:italic;font-size:26px;color:#c4a8ff;margin:4px 0 2px}
.mxintro .eqs{font-family:"Latin Modern",serif;font-style:italic;color:rgba(196,168,255,.55);font-size:14px;margin:10px 0 4px;letter-spacing:.04em}
.mxintro .ghost{position:absolute;font-family:"Latin Modern",serif;font-style:italic;color:rgba(242,145,79,.16);pointer-events:none;animation:mxFloat 6s ease-in-out infinite}
@keyframes mxFloat{50%{transform:translateY(-10px) rotate(-4deg)}}
.mxintro button{margin-top:6px;font-size:16px;padding:12px 30px;box-shadow:0 0 22px rgba(242,145,79,.4)}
@media (max-width:699px){
.mxover{padding:58px 12px 12px;box-sizing:border-box}
.mxover>div{max-width:100%;box-sizing:border-box;max-height:calc(100dvh - 80px);overflow:auto}
.mxintro{padding:20px 16px 18px!important;min-width:0!important;width:100%}
.mxintro h2.goth{font-size:clamp(32px,11vw,46px)!important}
.mxintro .sub{font-size:19px}
.mxintro .clock{font-size:11px}
.mxover p{font-size:14px!important;line-height:1.4}
.mxintro .legend{gap:8px 10px;font-size:13px;margin:4px auto 10px}
.mxintro .legend .lt{font-size:15px}
.mxintro .legend .li span{font-size:12px}
.mxover button{font-size:16px!important}
.mxhud{padding:10px 12px;font-size:14px!important}
.mxhud b{font-size:17px}
.mxhud .lives{padding:4px 8px;gap:4px}.mxhud .lives svg{width:22px;height:19px}
.mxintro .ghost{display:none}}`;
  document.head.append(css);
  const ICON = `<svg viewBox="0 0 48 40"><ellipse cx="24" cy="31" rx="18" ry="6" fill="#2a2140" stroke="#c4a8ff" stroke-width="1.4"/>
<circle cx="14" cy="32" r="1.6" fill="#f2914f"/><circle cx="24" cy="32.5" r="1.6" fill="#f2914f"/><circle cx="34" cy="32" r="1.6" fill="#f2914f"/>
<ellipse cx="24" cy="24" rx="10" ry="6" fill="#fbf7ef"/><ellipse cx="20.5" cy="22.5" rx="3.4" ry="2.4" fill="#7a4fd0"/><ellipse cx="28" cy="25" rx="2.6" ry="2" fill="#db6a2c"/>
<path d="M19 9l-2-4M29 9l2-4" stroke="#e9dcc0" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="13" r="5.6" fill="#fbf7ef"/>
<ellipse cx="24" cy="16" rx="3.2" ry="2" fill="#f0b3bd"/><circle cx="22" cy="11.6" r="1" fill="#1d1726"/><circle cx="26" cy="11.6" r="1" fill="#1d1726"/>
<circle cx="24" cy="13" r="9" fill="rgba(188,212,255,.18)" stroke="rgba(220,232,255,.9)" stroke-width="1.2"/></svg>`;
  const btn = document.createElement("div"); btn.className = "gamebtn"; btn.title = "Nightmare before the exam: clic per giocare, di nuovo clic per tornare"; btn.innerHTML = ICON;
  document.body.append(btn);
  // pulsante di Quantum Mimì (home del computer, entrambi i temi)
  if (window.MX_PLAYGROUND) document.documentElement.classList.add("mxpg");
  const qbtn = document.createElement("div"); qbtn.className = "gamebtn qm"; qbtn.title = "MILKeX Games: tutti i giochi"; qbtn.setAttribute("role", "button"); qbtn.setAttribute("aria-label", "Giochi");
  qbtn.innerHTML = `<svg viewBox="0 0 48 40"><path d="M14 10h20c7 0 11 5 12 13l1 6c.6 4-2 7-5 7-2.6 0-4-1.6-5.6-4L34 29H14l-2.4 3c-1.6 2.4-3 4-5.6 4-3 0-5.6-3-5-7l1-6C3 15 7 10 14 10z" fill="#fbf7ef" stroke="#2a2236" stroke-width="1.6"/>
<path d="M13 16v8M9 20h8" stroke="#7a4fd0" stroke-width="2.6" stroke-linecap="round"/><circle cx="33" cy="17.5" r="2.2" fill="#db6a2c"/><circle cx="37.5" cy="22" r="2.2" fill="#7a4fd0"/><circle cx="28.5" cy="22" r="2.2" fill="#7a4fd0"/><circle cx="33" cy="26.5" r="2.2" fill="#db6a2c"/>
<path d="M21 6l-1.5-3M27 6l1.5-3" stroke="#d8c9a8" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  qbtn.onclick = () => window.MX_GAMES_OPEN && window.MX_GAMES_OPEN();
  if (!window.MX_PLAYGROUND) document.body.append(qbtn);
  // tema chiaro: si mette subito a sinistra degli strumenti della mucca (la loro larghezza cambia con lo schermo)
  const placeQ = () => { const d = document.querySelector(".cowdock"); if (d && d.offsetWidth) qbtn.style.setProperty("--qmr", (innerWidth - d.getBoundingClientRect().left + 10) + "px"); };
  setInterval(placeQ, 1500); addEventListener("resize", placeQ);
  // ---------- suoni dei giochi (file in static/sounds, fatti dall'autore; quelli non elencati qui restano muti) ----------
  // tutti i file hanno lo stesso volume (normalizzati a −16 LUFS, la musica a −20): qui non si corregge niente a mano
  const SOUNDS = ["nightmare-sparo", "nightmare-colpito", "nightmare-raccolto", "nightmare-danno", "nightmare-fine", "record",
    "mimi-salto", "mimi-tunnel", "mimi-fine", "mimi-musica", "lab-lancio", "lab-rimbalzo", "lab-cannone", "lab-scatola", "giusto", "sbagliato", "clic"];
  const sndBase = (window.ROOT || "/") + "sounds/";
  // due interruttori indipendenti: i suoni (effetti) e la musica
  const soundOn = () => { try { return localStorage.getItem("milkex.sound") !== "0"; } catch { return true; } };
  const musicOn = () => { try { return localStorage.getItem("milkex.music") !== "0"; } catch { return true; } };
  const PHONE = () => matchMedia("(max-width:699px), (pointer:coarse) and (max-width:1024px)").matches;
  // sul telefono si spara di continuo: suoni più corti e poche voci insieme, così non si accavallano
  const LIMIT = { "nightmare-sparo": { phone: .12, voices: 2, gap: 70 }, "nightmare-colpito": { phone: .2, voices: 3, gap: 40 }, "lab-rimbalzo": { voices: 3, gap: 60 } };
  let AC = null, master = null; const bufs = {}, live = {}, lastT = {};
  const ac = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .8; master.connect(AC.destination); } catch { AC = null; } } riposo(); return AC; };
  // l'audio acceso consuma anche in silenzio: dopo qualche secondo senza suoni si ferma, e riparte da solo al suono dopo. Con la pagina nascosta si fermano subito anche le musiche
  let ripT = 0; const riposo = () => { clearTimeout(ripT); ripT = setTimeout(() => { if (AC && AC.state === "running") AC.suspend().catch(() => { }); }, 6000); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearTimeout(ripT); if (AC && AC.state === "running") AC.suspend().catch(() => { }); if (music) music.pause(); } else if (musicOn()) unlockMusic(); });
  const loadSnd = name => bufs[name] || (bufs[name] = fetch(sndBase + name + ".mp3").then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, ko) => ac().decodeAudioData(b, ok, ko))).catch(() => null));
  window.MX_SFX = (name, vol = 1) => {
    if (!soundOn() || !SOUNDS.includes(name) || !ac()) return;
    if (AC.state !== "running") AC.resume().catch(() => { });
    const L = LIMIT[name] || {}, now = performance.now();
    if (L.gap && now - (lastT[name] || 0) < L.gap) return;
    live[name] = (live[name] || []).filter(s => s.on);
    if (L.voices && live[name].length >= L.voices) { const o = live[name].shift(); try { o.g.gain.setTargetAtTime(0, AC.currentTime, .015); o.src.stop(AC.currentTime + .06); } catch { } }
    lastT[name] = now;
    loadSnd(name).then(buf => {
      if (!buf) return;
      const src = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime, s = { src, g, on: true };
      src.buffer = buf; g.gain.value = vol; src.connect(g); g.connect(master);
      const max = PHONE() && L.phone ? Math.min(L.phone, buf.duration) : buf.duration;
      src.onended = () => { s.on = false; };
      live[name].push(s); src.start(t);
      if (max < buf.duration) { g.gain.setValueAtTime(vol, t + max - .04); g.gain.linearRampToValueAtTime(0, t + max); src.stop(t + max + .01); }
    });
  };
  // si caricano subito, così il primo colpo non arriva in ritardo
  window.MX_SFX_PRELOAD = (...names) => { if (soundOn() && ac()) names.forEach(loadSnd); };
  let music = null;
  window.MX_MUSIC = (name, on) => {   // musica di sottofondo a ripetizione
    if (!on || !SOUNDS.includes(name)) { musicWanted = false; if (music) music.pause(); return; }
    if (!musicOn()) { musicWanted = true; if (music && music.dataset.n === name) music.pause(); else { if (music) music.pause(); music = new Audio(sndBase + name + ".mp3"); music.dataset.n = name; music.loop = true; music.volume = .7; } return; }
    if (!music || music.dataset.n !== name) { if (music) music.pause(); music = new Audio(sndBase + name + ".mp3"); music.dataset.n = name; music.loop = true; music.volume = .7; }
    musicWanted = true;
    if (music.paused && !musicTry) { musicTry = true; music.play().then(() => { musicTry = false; }, () => { musicTry = false; musicBlocked = true; }); }
  };
  // il browser (soprattutto sul telefono) lascia partire la musica solo dentro un tocco o un tasto: se era stata bloccata, riparte al primo
  let musicWanted = false, musicTry = false, musicBlocked = false;
  const unlock = () => { if (musicBlocked && music && music.paused && musicOn() && document.documentElement.classList.contains("mxplaying")) { musicBlocked = false; music.play().catch(() => { musicBlocked = true; }); } };
  for (const ev of ["pointerdown", "touchend", "keydown", "click"]) addEventListener(ev, unlock, true);
  // riaccesa la musica col suo interruttore: riparte subito se un gioco la stava chiedendo
  const unlockMusic = () => { if (music && musicWanted && music.paused && document.documentElement.classList.contains("mxplaying")) music.play().catch(() => { musicBlocked = true; }); };
  const SPK = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>${on ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'}</svg>`;
  const NOTE = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6l10-2v11.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16.5" cy="15.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/>${on ? "" : '<path d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'}</svg>`;
  // interruttori nella barra in alto dei giochi, accanto alla casetta: l'altoparlante per i suoni, la nota per la musica (indipendenti).
  // Sul telefono, dove c'è anche la musica, l'altoparlante apre un riquadro con i due interruttori; senza musica (Nightmare) accende e spegne e basta.
  const flip = key => { try { localStorage.setItem(key, localStorage.getItem(key) === "0" ? "1" : "0"); } catch { } if (music && !musicOn()) music.pause(); if (musicOn()) unlockMusic(); paintSnd(); };
  // risparmio energetico, uguale per tutti i giochi: metà delle immagini al secondo, meno pixel, niente sfocature né effetti.
  // Finché non si sceglie, segue l'impostazione «Prestazioni» di MILKeX.
  const EK = "milkex.games.eco", ecoCl = document.documentElement.classList, ecoOn = () => { if (ecoCl.contains("noanim")) return true; let v = null; try { v = localStorage.getItem(EK) ?? localStorage.getItem("milkex.flappy.lite"); } catch { } return v != null ? v === "1" : ecoCl.contains("bglite") || ecoCl.contains("bgstill"); };
  const ecoSet = v => { try { localStorage.setItem(EK, v ? "1" : "0"); } catch { } ecoPaint(); dispatchEvent(new Event("mxeco")); };
  const ecoPaint = () => { const on = ecoOn(); ecoCl.toggle("mxeco", on); document.querySelectorAll(".mxecor").forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-checked", on); }); paintSnd(); };
  const ecoRow = () => { const w = document.createElement("div"), b = document.createElement("button"); w.className = "mxecow"; b.type = "button"; b.className = "mxecor" + (ecoOn() ? " on" : ""); b.setAttribute("role", "switch"); b.setAttribute("aria-checked", ecoOn()); b.title = "Meno immagini al secondo e meno effetti, in tutti i giochi: la batteria dura di più e il dispositivo scalda meno"; b.innerHTML = "Risparmio energetico<i></i>"; b.onclick = e => { e.stopPropagation(); ecoSet(!ecoOn()); }; b.addEventListener("pointerdown", e => e.stopPropagation()); w.append(b); return w; };
  /* prossimo fotogramma, ma non prima di ms millisecondi: intanto il processore dorme.
     Solo per menu, pause e attese lunghe: il timer può arrivare tardi, e in partita farebbe saltare delle immagini. A 30 al secondo si conta con soglia 27, così un piccolo ritardo non ne perde una */
  window.MX_FRA = (f, ms = 0) => { const h = { t: 0, r: 0 }; if (ms > 4) h.t = setTimeout(() => { h.t = 0; h.r = requestAnimationFrame(f); }, ms); else h.r = requestAnimationFrame(f); return h; };
  window.MX_FRA.via = h => { if (!h) return; clearTimeout(h.t); cancelAnimationFrame(h.r); };
  window.MX_ECO = { on: ecoOn, set: ecoSet, row: ecoRow };
  const BAT = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8h15v8.500h-15zM21 10.500v3.500" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>${on ? '<path d="M8 14.300c-.3-3 2-4.600 6-4.400.2 3.600-1.700 5.300-4.300 4.700M7.300 15.200l3.400-2.900" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M6.500 11v2.500M9.700 11v2.500M12.900 11v2.500" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'}</svg>`;
  setTimeout(ecoPaint); new MutationObserver(() => { if (ecoCl.contains("mxeco") !== ecoOn()) { ecoPaint(); dispatchEvent(new Event("mxeco")); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const paintSnd = () => {
    document.querySelectorAll(".mxsnd").forEach(b => {
      if (b.dataset.k === "eco") { const on = ecoOn(); b.innerHTML = BAT(on); b.style.color = on ? "#4fae6c" : ""; b.title = on ? "Risparmio energetico attivo: tocca per toglierlo" : "Attiva il risparmio energetico"; b.setAttribute("aria-label", b.title); b.setAttribute("aria-pressed", on); return; }
      const m = b.dataset.k === "music", on = m ? musicOn() : soundOn();
      b.innerHTML = m ? NOTE(on) : SPK(on); b.classList.toggle("off", !on);
      b.title = m ? (on ? "Togli la musica" : "Attiva la musica") : (on ? "Togli i suoni" : "Attiva i suoni"); b.setAttribute("aria-label", b.title);
    });
    document.querySelectorAll(".mxsndpop").forEach(p => {
      for (const [k, v] of [["sound", soundOn()], ["music", musicOn()], ["eco", ecoOn()]]) { const x = p.querySelector(`[data-k="${k}"]`); if (x) x.classList.toggle("on", v); }
    });
  };
  window.MX_SOUND_POP = noMusic => {   // telefono: riquadro con Suoni, Musica (se il gioco ne ha) e Risparmio energetico, aperto dall'altoparlante
    const pop = document.createElement("div"); pop.className = "mxsndpop";
    pop.innerHTML = '<button type="button" data-k="sound">Suoni<i></i></button><button type="button" data-k="music">Musica<i></i></button><button type="button" data-k="eco">Risparmio energetico<i></i></button>'; if (noMusic) pop.querySelector('[data-k="music"]').remove();
    pop.querySelectorAll("button").forEach(x => {
      x.onclick = e => { e.stopPropagation(); if (x.dataset.k === "eco") return ecoSet(!ecoOn()); flip(x.dataset.k === "music" ? "milkex.music" : "milkex.sound"); };
      x.addEventListener("pointerdown", e => e.stopPropagation());
    });
    pop.addEventListener("pointerdown", e => e.stopPropagation());
    document.addEventListener("pointerdown", () => pop.classList.remove("on"));
    return pop;
  };
  window.MX_SOUND_BTN = kind => {
    const b = document.createElement("button"); b.type = "button"; b.className = "mxhome mxsnd"; b.dataset.k = kind || "sound";
    b.onclick = e => {
      e.stopPropagation();
      if (b.dataset.k === "eco") return ecoSet(!ecoOn());
      if (b.dataset.k !== "music" && getComputedStyle(b.parentNode.querySelector('[data-k="eco"]') || b).display === "none") { const pop = b.parentNode.querySelector(".mxsndpop"); if (pop) { pop.classList.toggle("on"); paintSnd(); return; } }
      flip(b.dataset.k === "music" ? "milkex.music" : "milkex.sound");
    };
    b.addEventListener("pointerdown", e => e.stopPropagation());
    setTimeout(paintSnd); return b;
  };
  const box = document.createElement("div"); box.className = "mxgame"; box.hidden = true;
  box.innerHTML = '<canvas></canvas><div class="mxhud"><span><button type="button" class="mxhome" aria-label="Esci dal gioco" title="Esci dal gioco (Esc)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.2L12 4l8.5 7.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9a1 1 0 0 0 1 1h3.5v-5.5h3V20H17a1 1 0 0 0 1-1v-9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg><span>Home</span></button></span><span class="hc"><span id="gL" class="lives"></span><span class="sc">Punti <b id="gS">0</b></span></span><span>Record <b id="gR">0</b></span></div><div class="mxover" id="gO"></div>';
  document.body.append(box);
  const cv = box.querySelector("canvas"), ctx = cv.getContext("2d"), over = box.querySelector("#gO");
  box.querySelector(".mxhome").parentNode.classList.add("mxleft"); box.querySelector(".mxhome").after(window.MX_SOUND_BTN(), window.MX_SOUND_BTN("eco"), window.MX_SOUND_POP(true));   // Nightmare: niente musica
  box.querySelector(".mxhome").addEventListener("click", e => { e.stopPropagation(); if (!box.hidden) btn.click(); });
  box.querySelector(".mxhome").addEventListener("pointerdown", e => e.stopPropagation());
  window.MX_HOME_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.2L12 4l8.5 7.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9a1 1 0 0 0 1 1h3.5v-5.5h3V20H17a1 1 0 0 0 1-1v-9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>`;
  // telefoni: niente bagliori (shadowBlur è la parte più pesante del disegno) e testo pre-impostato
  const LOW = matchMedia("(pointer:coarse)").matches || innerWidth < 700;
  const SB = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "shadowBlur"); let ECO = ecoOn();
  Object.defineProperty(ctx, "shadowBlur", { set(v) { if (!LOW && !ECO) SB.set.call(ctx, v); }, get() { return LOW || ECO ? 0 : SB.get.call(ctx); } });
  let W = 0, H = 0, D = 1, BY = 0, LIFT = 0; const SHR = 64, SHY = 65;   // raggio dello scudo e altezza del suo centro
  // telefono e tablet: l'astronave sta più in alto, sopra il dito che la guida dalla striscia in basso
  const TOUCH = matchMedia("(pointer:coarse)").matches;
  const size = () => { D = Math.min(ECO ? 1 : innerWidth < 700 ? 1.5 : 2, devicePixelRatio || 1); W = box.clientWidth || innerWidth; H = box.clientHeight || innerHeight; cv.width = W * D; cv.height = H * D;
    LIFT = TOUCH ? Math.round(Math.min(104, Math.max(72, H * .115))) : 0; BY = H - LIFT; };
  addEventListener("resize", () => { if (!box.hidden) size(); });
  addEventListener("mxeco", () => { ECO = ecoOn(); for (const k in LABELS) delete LABELS[k]; if (!box.hidden) size(); });
  // il telefono può svuotare le tele quando l'app va in secondo piano: al ritorno si ricostruiscono
  const back = () => { if (document.hidden) return; for (const k in LABELS) delete LABELS[k]; if (!box.hidden) size(); };
  document.addEventListener("visibilitychange", back); addEventListener("pageshow", back); cv.addEventListener("contextrestored", back);

  // ---------- alieni: concetti di fisica e matematica che fanno paura ----------
  // ogni alieno è il disegno del concetto, con gli occhi: la paura prende forma
  const SCARY = [
    ["Fourier", "#c4a8ff", (c, k) => { c.beginPath(); for (let x = -18; x <= 18; x += 1.5) { const y = -6 * Math.sin(x * .35 + k) - 3 * Math.sin(x * 1.05 + 2 * k) - 2 * Math.sin(x * 1.75); x === -18 ? c.moveTo(x, y) : c.lineTo(x, y); } c.lineTo(18, 10); c.lineTo(-18, 10); c.closePath(); c.fill(); }],
    ["Dirac", "#f2914f", (c, k) => { c.beginPath(); c.moveTo(-18, 10); c.lineTo(-3, 9); c.lineTo(0, -20 - 3 * Math.sin(k * 2)); c.lineTo(3, 9); c.lineTo(18, 10); c.lineTo(18, 13); c.lineTo(-18, 13); c.closePath(); c.fill(); }],
    ["tensore", "#bcd4ff", (c, k) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.fillRect(-12 + i * 9, -12 + j * 9 + (i === 1 ? Math.sin(k) * 1.5 : 0), 7, 7); c.fillRect(-17, -14, 2, 28); c.fillRect(15, -14, 2, 28); c.fillRect(-17, -14, 5, 2); c.fillRect(-17, 12, 5, 2); c.fillRect(12, -14, 5, 2); c.fillRect(12, 12, 5, 2); }],
    ["spinore", "#a184ec", (c, k) => { c.save(); c.rotate(k * 1.5); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 13, .3, 5.6); c.stroke(); c.beginPath(); c.moveTo(13 * Math.cos(5.6) + 6, 13 * Math.sin(5.6) - 2); c.lineTo(13 * Math.cos(5.6) - 3, 13 * Math.sin(5.6) - 7); c.lineTo(13 * Math.cos(5.6) - 2, 13 * Math.sin(5.6) + 5); c.fill(); c.restore(); }],
    ["Rotore", "#ffb889", (c, k) => { c.lineWidth = 4; c.beginPath(); for (let a = 0; a < 14; a += .2) { const r = 1 + a * 1.15; const x = r * Math.cos(a + k * 2), y = r * Math.sin(a + k * 2) * .8; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }],
    ["Gaussiana", "#c4a8ff", (c, k) => { c.beginPath(); c.moveTo(-18, 12); for (let x = -18; x <= 18; x++) c.lineTo(x, 12 - 28 * Math.exp(-x * x / (40 + 8 * Math.sin(k)))); c.closePath(); c.fill(); }],
    ["Jacobiano", "#f2914f", (c, k) => { c.fillRect(-16, -14, 3, 28); c.fillRect(13, -14, 3, 28); c.font = "italic 13px 'Latin Modern',serif"; c.textAlign = "center"; c.fillText("∂x∂y", 0, -2); c.fillText("∂u∂v", 0, 11); }],
    ["Schrödinger", "#bcd4ff", (c, k) => { c.beginPath(); for (let x = -18; x <= 18; x++) { const y = -Math.exp(-x * x / 60) * 14 * Math.cos(x * .8 - k * 3); x === -18 ? c.moveTo(x, y) : c.lineTo(x, y); } c.lineWidth = 4; c.stroke(); }],
    ["Lorentz", "#a184ec", (c, k) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(-15, -16); c.lineTo(15, -16); c.closePath(); c.moveTo(0, 0); c.lineTo(-15, 16); c.lineTo(15, 16); c.closePath(); c.fill(); c.fillRect(-1, -18, 2, 36); }],
    ["entropia", "#ffb889", (c, k) => { for (let i = 0; i < 16; i++) { const a = i * 2.39 + k * (i % 3 ? .6 : -.8), r = 4 + (i * 7) % 13; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r * .8, 2.6, 0, 6.283); c.fill(); } }],
    ["Riemann", "#c4a8ff", (c, k) => { c.lineWidth = 2.4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-18, i * 6); c.quadraticCurveTo(0, i * 6 + 10 * Math.cos(k + i * .4) - 4, 18, i * 6); c.stroke(); c.beginPath(); c.moveTo(i * 8, -14); c.quadraticCurveTo(i * 8 + 5, 0, i * 8, 14); c.stroke(); } }],
    ["Oscillatore armonico", "#bcd4ff", (c, k) => { const y = 6 * Math.sin(k * 2.2); c.fillRect(-14, -18, 28, 3); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -15);
      for (let i = 1; i <= 8; i++) c.lineTo(i % 2 ? -6 : 6, -15 + i * (17 + y) / 8); c.lineTo(0, 2 + y); c.stroke(); c.fillRect(-9, 2 + y, 18, 12); }],
    ["Taylor", "#ffb889", (c, k) => { c.lineWidth = 3.4; c.beginPath(); for (let x = -18; x <= 18; x++) { const y = -9 * Math.sin(x / 7); x === -18 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
      c.globalAlpha = .55; c.lineWidth = 1.8; const n = 1 + Math.floor(k) % 3; c.beginPath(); for (let x = -18; x <= 18; x++) { const u = x / 7; let s = 0, f = 1; for (let j = 0; j < n; j++) { const e = 2 * j + 1; f = j ? f * (e - 1) * e : 1; s += (j % 2 ? -1 : 1) * u ** e / f; } const y = Math.max(-16, Math.min(16, -9 * s)); x === -18 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.globalAlpha = 1; }],
    ["Doppia fenditura", "#a184ec", (c, k) => { c.fillRect(-16, -16, 4, 10); c.fillRect(-16, -2, 4, 4); c.fillRect(-16, 6, 4, 10);
      for (let y = -15; y <= 15; y += 2) { const I = Math.cos(y * .55 + Math.sin(k) * .3) ** 2 * Math.exp(-y * y / 260); c.globalAlpha = .25 + .75 * I; c.fillRect(2, y, 6 + 10 * I, 1.6); } c.globalAlpha = 1; }],
    ["Navier-Stokes", "#f2914f", (c, k) => { c.beginPath(); c.moveTo(0, -18); c.bezierCurveTo(10, -6, 16, 2, 14, 8); c.bezierCurveTo(12, 16, -12, 16, -14, 8); c.bezierCurveTo(-16, 2, -10, -6, 0, -18); c.fill(); c.globalAlpha = .5; c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-5 + Math.sin(k) * 2, 2, 3, 5, .4, 0, 6.283); c.fill(); c.globalAlpha = 1; }]];
  // personaggi in pixel 3D (milk-night3d.js): si caricano la prima volta che servono; finché non ci sono, o senza, restano i disegni qui sopra
  let n3P = null; const night3 = () => {
    if (window.MX_NIGHT3 || n3P) return window.MX_NIGHT3; const wait = g => new Promise((ok, ko) => { let n = 0; const q = () => window[g] ? ok() : ++n > 100 ? ko() : setTimeout(q, 80); q(); });
    n3P = Promise.resolve(window.MX_COW || (window.MX_COW_LIB = 1, load("milk-cow.js"))).then(() => wait("MX_COW3")).then(() => load("milk-night3d.js")).catch(() => { setTimeout(() => { n3P = null; }, 15000); });
  };
  // gli stessi alieni, disegnabili su un'altra tela (Quantum Mimì): occhi che guardano verso lookX
  window.MX_ALIEN = (c, x, y, i, t, lookX, sc = 1.35) => {
    const [name, col, draw] = SCARY[i % SCARY.length], k = t * .003 + i;
    const N3 = night3(); if (N3) { N3.alien(c, x, y, i, k, (lookX - x) / 120, sc * 1.1); return { name, col }; }
    c.save(); c.translate(x, y + Math.sin(k) * 1.5); c.scale(sc, sc);
    c.fillStyle = col; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 1;
    draw(c, k);
    const look = Math.max(-1.4, Math.min(1.4, (lookX - x) / 120));
    for (const ex of [-6, 6]) {
      c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, -3, 3.6, 0, 6.283); c.fill();
      c.fillStyle = "#1d1726"; c.beginPath(); c.arc(ex + look, -2, 1.8, 0, 6.283); c.fill();
    }
    c.strokeStyle = "#1d1726"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, -8); c.lineTo(-3, -6); c.moveTo(9, -8); c.lineTo(3, -6); c.stroke();
    c.restore();
    return { name, col };
  };
  window.MX_ALIEN_N = SCARY.length;
  // un cuore disegnato come una μ: la gamba sinistra scende a punta, l'arco destro chiude il cuore
  const MUHEART = `<svg viewBox="0 0 30 26"><path d="M15 24C10 20 3 15 3 9C3 5 6 2.5 9.5 2.5C12 2.5 14 4 15 6C16 4 18 2.5 20.5 2.5C24 2.5 27 5 27 9C27 15 20 20 15 24Z" fill="#c8243c" stroke="#ff6f7a" stroke-width="1.2"/>
<path d="M11.5 7V21M11.5 10V14C11.5 16.5 13 17.6 15 17.6C17 17.6 18.5 16.5 18.5 14V7M18.5 14C18.5 16.5 19.2 17.6 20.6 17.6" fill="none" stroke="#fff4e6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="skewX(-10) translate(2 0)"/></svg>`;
  // ---------- aiuti dell'esame: cadono ogni tanto dagli alieni colpiti, si prendono con la mucca
  const HELPS = [
    { id: "form", name: "Formulario", desc: "scudo: ferma i colpi per 8 s", col: "#bcd4ff", d: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM8 20a3 3 0 0 1 0-6h11M9 8h6M9 11h4" },
    { id: "calc", name: "Calcolatrice", desc: "tre colpi alla volta per 8 s", col: "#f2914f", d: "M6 2h12v20H6zM8.5 4.5h7v4h-7zM9 12h1M12 12h1M15 12h1M9 15h1M12 15h1M15 15h1M9 18h1M12 18h4" },
    { id: "rule", name: "Righello", desc: "spari molto più veloce per 8 s", col: "#c4a8ff", d: "M3 15L15 3l6 6L9 21zM7 13l2 2M10 10l2 2M13 7l2 2M16 4l1 1" },
    { id: "gomma", name: "Gomma", desc: "cancella tutti i colpi nemici", col: "#ff9fb0", d: "M4 16l8-8 7 7-5 5H8zM11 9l7 7M8 20h12" },
    { id: "caffe", name: "Caffè", desc: "una vita in più", col: "#e9c49a", d: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 4h-2M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4" }];
  HELPS.forEach(h => { h.p = new Path2D(h.d); });
  const helpSvg = (h, s = 26) => window.MX_NIGHT3 && MX_NIGHT3.aiutoImg ? `<img src="${MX_NIGHT3.aiutoImg(h.id)}" alt="" width="${Math.round(s * 1.7)}" height="${Math.round(s * 1.7)}" style="image-rendering:pixelated">` : `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="${h.d}" fill="none" stroke="${h.col}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  let G = null;
  // casse e collezione (milk-chest.js): navicella, cielo, colpi e abilità scelti; i muuoni cadono ogni tanto dagli alieni
  const KX = () => window.MX_CHEST, kab = id => !!KX() && KX().ab("night", id), kv = s => KX() ? KX().val("night", s) : null;
  const MUUON = { id: "muu", col: "#ffd35c" };
  let skyC = null, skyK = "";
  function paintSky(v) { const k = [W, H, D, v.k, v.c].join(); if (k !== skyK) { skyK = k; skyC = skyC || document.createElement("canvas"); skyC.width = W * D; skyC.height = H * D; const c = skyC.getContext("2d"); c.setTransform(D, 0, 0, D, 0, 0); KX().sky(c, W, H, v); c.fillStyle = "rgba(11,8,20,.42)"; c.fillRect(0, 0, W, H); } ctx.drawImage(skyC, 0, 0, W, H); if (window.MX_CIELI) { ctx.globalAlpha = .6; window.MX_CIELI.moto(ctx, W, H, v.k); ctx.globalAlpha = 1; } }
  const rec = () => { try { return +localStorage.getItem("milkex.invaders") || 0; } catch { return 0; } };
  function newGame() {
    G = { ship: { x: W / 2, w: 46 }, shots: [], bombs: [], aliens: [], score: 0, lives: kab("doppio") ? 4 : 3, maxL: kab("doppio") ? 4 : 3, muu: 0, wave: 0, dir: 1, speed: .03, last: 0, cool: 0,
      keys: {}, ptr: null, over: false, boom: [], drops: [], fx: {}, stars: Array.from({ length: LOW ? 70 : 160 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.3 + .2]) };
    viaMenu(); nextWave(); if (kab("ripasso")) G.fx.form = performance.now() + 5000;
    over.innerHTML = ""; hud();
  }
  function nextWave() {
    G.wave++;
    const cols = Math.max(4, Math.min(8, Math.floor((W - 80) / 120))), rows = Math.min(5, 2 + G.wave);
    const gx = Math.min(130, (W - 80) / cols);
    G.aliens = [];
    // in ogni riga i nomi lunghi si alternano a quelli corti: due etichette lunghe non stanno mai vicine
    // le righe partono sotto la barra in alto e si stringono se lo schermo è basso (restano lontane dalla mucca)
    const TOP0 = LOW ? 150 : 152, RS = Math.max(58, Math.min(80, (BY - 230 - TOP0) / Math.max(1, rows - 1)));
    for (let r = 0; r < rows; r++) {
      const row = Array.from({ length: cols }, (_, c) => SCARY[(r * cols + c + G.wave * 5) % SCARY.length]);
      const byLen = [...row].sort((a, b) => b[0].length - a[0].length), long = byLen.slice(0, Math.floor(cols / 2)), short = byLen.slice(Math.floor(cols / 2));
      const order = []; for (let i = 0; i < cols; i++) order.push(i % 2 ? (long.shift() || short.shift()) : (short.shift() || long.shift()));
      order.forEach((k, c) => G.aliens.push({ x: 60 + c * gx + gx / 2, y: TOP0 + r * RS, k, ph: Math.random() * 6, pts: (rows - r) * 10 }));
    }
    G.speed = .03 + G.wave * .016 + Math.max(0, G.wave - 4) * .01; G.dir = 1;
  }
  function hud() {
    box.querySelector("#gS").textContent = G.score; box.querySelector("#gR").textContent = Math.max(rec(), G.score);
    box.querySelector("#gL").innerHTML = Array.from({ length: G.maxL }, (_, i) => i).map(i => MUHEART.replace("<svg ", `<svg class="${i < G.lives ? "" : "off"}" `)).join("");
  }
  function shoot() {
    if (G.cool > 0 || G.over) return;
    const fx = G.fx || {};
    if (fx.calc) for (const dx of [-14, 0, 14]) G.shots.push({ x: G.ship.x + dx, y: BY - 86, vx: dx * .006 });
    else G.shots.push({ x: G.ship.x, y: BY - 86, vx: 0 });
    window.MX_SFX("nightmare-sparo");
    G.cool = fx.rule ? 110 : 260;
  }
  const LABELS = {};
  function drawAlien(a, t) {
    const [name, col, draw] = a.k, k = t * .003 + a.ph;
    a.col = col; a.name = name;
    const N3 = night3(); if (N3) N3.alien(ctx, a.x, a.y, SCARY.indexOf(a.k), k, (G.ship.x - a.x) / 120, 1.38); else {
    ctx.save(); ctx.translate(a.x, a.y + Math.sin(k) * 1.5); ctx.scale(1.35, 1.35);
    if (W >= 700 && G.aliens.length < 30) { ctx.shadowColor = col; ctx.shadowBlur = 8; }
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineJoin = "round";
    draw(ctx, k);
    ctx.shadowBlur = 0;
    // gli occhi cattivi, che seguono la mucca
    const look = Math.max(-1.4, Math.min(1.4, (G.ship.x - a.x) / 120));
    for (const ex of [-6, 6]) {
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, -3, 3.6, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#1d1726"; ctx.beginPath(); ctx.arc(ex + look, -2, 1.8, 0, 6.283); ctx.fill();
    }
    ctx.strokeStyle = "#1d1726"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(-3, -6); ctx.moveTo(9, -8); ctx.lineTo(3, -6); ctx.stroke();
    ctx.restore(); }
    // il nome è disegnato una volta sola e poi copiato
    let lab = LABELS[name];
    if (!lab) {
      // i nomi lunghi vanno su due righe (Oscillatore / armonico, Navier- / Stokes), così restano stretti
      const lines = name.length > 10 ? (name.includes(" ") ? [name.slice(0, name.indexOf(" ")), name.slice(name.indexOf(" ") + 1)] : name.includes("-") ? [name.slice(0, name.indexOf("-") + 1), name.slice(name.indexOf("-") + 1)] : [name]) : [name];
      lab = LABELS[name] = document.createElement("canvas"); const g = lab.getContext("2d"); g.font = "italic 24px 'Latin Modern',serif";
      lab.width = Math.ceil(Math.max(...lines.map(l => g.measureText(l).width))) + 8; lab.height = 6 + 26 * lines.length;
      g.font = "italic 24px 'Latin Modern',serif"; g.fillStyle = "rgba(239,234,248,.75)"; g.textAlign = "center"; lines.forEach((l, i) => g.fillText(l, lab.width / 2, 24 + i * 26));
    }
    ctx.drawImage(lab, a.x - lab.width / 4, a.y + 24, lab.width / 2, lab.height / 2);
  }
  function drawShip(t, c = ctx, sx = G.ship.x, sy = BY - 60, score = G.score, V = kv("nave")) {   // la mucca astronauta (Mumù) dentro la sua navicella, con qualche dettaglio da nerd
    const x = sx, y = sy, N3 = night3();
    if (N3) { if (c === ctx) { const v = (sx - (G.px === undefined ? sx : G.px)) / 3; G.px = sx; G.tilt = (G.tilt || 0) * .8 + Math.max(-2.4, Math.min(2.4, v)) * .2; } N3.ship(c, x, y, t, { score, V, tilt: c === ctx ? G.tilt : 0, sc: c === ctx ? 1.35 : 1.12 }); return; }
    c.save(); c.translate(x, y);
    const g = c.createRadialGradient(0, 0, 4, 0, 0, 36); g.addColorStop(0, `rgba(${V ? V.g : "242,145,79"},.22)`); g.addColorStop(1, `rgba(${V ? V.g : "242,145,79"},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 36, 0, 6.283); c.fill();
    // fiamma del propulsore sotto lo scafo, che sfarfalla
    const fl = 7 + Math.sin(t * .05) * 2 + Math.sin(t * .13) * 1.2;
    const fg = c.createLinearGradient(0, 16, 0, 18 + fl); fg.addColorStop(0, "rgba(255,236,160,.95)"); fg.addColorStop(.5, `rgba(${V ? V.f : "242,145,79"},.7)`); fg.addColorStop(1, "rgba(122,79,208,0)");
    c.fillStyle = fg; c.beginPath(); c.moveTo(-6, 16); c.quadraticCurveTo(0, 18 + fl * 1.6, 6, 16); c.closePath(); c.fill();
    // antenna con la lucina che lampeggia
    c.strokeStyle = "#8f86a8"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(19, 6); c.lineTo(23, -10); c.stroke();
    const on = (t % 1200) < 600; c.fillStyle = on ? "#7fe07a" : "#2f5a33"; c.beginPath(); c.arc(23, -10.5, 2, 0, 6.283); c.fill();
    if (on) { c.fillStyle = "rgba(127,224,122,.25)"; c.beginPath(); c.arc(23, -10.5, 4.5, 0, 6.283); c.fill(); }
    // scafo: disco con la cupola bassa e le linee dei pannelli
    const hg = c.createLinearGradient(0, 2, 0, 18); hg.addColorStop(0, V ? V.h[0] : "#3a2f58"); hg.addColorStop(1, V ? V.h[1] : "#1c1530");
    c.fillStyle = hg; c.strokeStyle = V ? V.s : "#c4a8ff"; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(0, 10, 29, 9, 0, 0, 6.283); c.fill(); c.stroke();
    c.strokeStyle = "rgba(196,168,255,.35)"; c.lineWidth = .8;
    c.beginPath(); c.ellipse(0, 10, 21, 5.5, 0, 0, 6.283); c.stroke();
    for (const px of [-18, -9, 9, 18]) { c.beginPath(); c.moveTo(px, 4.2 + Math.abs(px) * .05); c.lineTo(px * 1.12, 16.5 - Math.abs(px) * .08); c.stroke(); }
    // rivetti sul bordo
    c.fillStyle = "rgba(233,220,192,.6)"; for (let a = 0; a < 6.283; a += .5) { const rx = Math.cos(a) * 26.5, ry = 10 + Math.sin(a) * 7.6; if (ry > 9) { c.beginPath(); c.arc(rx, ry, .7, 0, 6.283); c.fill(); } }
    // fila di LED che contano in binario (il punteggio, bit per bit)
    const bits = (score >> 0) & 255;
    for (let b = 0; b < 8; b++) { const lit = (bits >> (7 - b)) & 1, lx = -12.25 + b * 3.5;
      c.fillStyle = lit ? "#f2914f" : "rgba(242,145,79,.22)"; c.beginPath(); c.arc(lx, 13.4, 1.15, 0, 6.283); c.fill(); }
    // decalcomania ħ sul fianco
    c.fillStyle = "rgba(196,168,255,.85)"; c.font = "italic 7px 'Latin Modern',serif"; c.textAlign = "center"; c.fillText("ħ", -21, 12.5);
    // la mucca: corpo latte a macchie, testa con il casco
    const el = (f, x, y, rx, ry, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 6.283); c.fill(); }, K = "#261a3a";
    el(K, 0, -2, 15.8, 9.8); el("#fbf7ef", 0, -2, 15, 9); el(V ? V.a : "#7a4fd0", -8, -3, 4.6, 4, .3); el(V ? V.b : "#db6a2c", 9, -1, 3.8, 3.4, -.3); el("rgba(74,48,120,.22)", 0, 4, 13, 3);
    // collare del casco: sul bordo inferiore della bolla, attorno al collo
    el(K, 0, -7, 9, 3.2); el("#cfd5ec", 0, -7, 8.2, 2.5); for (const bx of [-5, 0, 5]) el("#ff9a4c", bx, -6.6, .9, .9);
    // testa di fronte: orecchie, corna, macchia, ciuffo, muso e occhi grandi
    for (const k of [-1, 1]) { c.fillStyle = "#f2e4bf"; c.strokeStyle = K; c.lineWidth = .8; c.beginPath(); c.moveTo(k * 2.2, -22.5); c.quadraticCurveTo(k * 5.4, -23.5, k * 5, -27.4); c.quadraticCurveTo(k * 7.4, -23.5, k * 5, -20.5); c.closePath(); c.fill(); c.stroke();
      el(K, k * 7.6, -18.6, 3.7, 2.1, k * .35); el(k < 0 ? "#fbf7ef" : V ? V.a : "#7a4fd0", k * 7.6, -18.6, 3, 1.5, k * .35); el("#f0b3bd", k * 7.4, -18.5, 1.8, .8, k * .35); }
    el(K, 0, -16.6, 7, 7.4); el("#fbf7ef", 0, -16.6, 6.3, 6.7);
    c.save(); c.beginPath(); c.ellipse(0, -16.6, 6.3, 6.7, 0, 0, 6.283); c.clip(); el(V ? V.a : "#7a4fd0", 4.8, -19.5, 3.6, 4.6, .2); el(V ? V.b : "#db6a2c", -1, -23, 4.4, 2.6, -.15); c.restore();
    el("#f0b3bd", 0, -12.6, 5, 3.2); el("rgba(255,255,255,.45)", 0, -14.4, 3, .8); el("#a8566a", -1.8, -12.8, .7, .95); el("#a8566a", 1.8, -12.8, .7, .95);
    for (const k of [-1, 1]) { if (t % 4300 < 130) { c.fillStyle = K; c.fillRect(k * 2.9 - 1.3, -17.4, 2.6, .8); } else { el(K, k * 2.9, -17.4, 1.35, 1.8); el("#fff", k * 2.9 - .4, -18.1, .6, .6); } }
    // bolla del casco: poggia sul collare
    c.strokeStyle = "rgba(220,232,255,.85)"; c.fillStyle = "rgba(188,212,255,.16)"; c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, -17.5, 11.6, .55, 2.6, true); c.fill(); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -17.5, 9.4, 3.6, 4.4); c.stroke();
    c.restore();
  }
  // la stessa navicella su un'altra tela (scheda di Nightmare in MILKeX Mobile)
  window.MX_DRAW_SHIP = (cv2, x, y, scale, t = performance.now(), score = 42) => { const g = cv2.getContext("2d"); g.save(); g.translate(x, y); g.scale(scale, scale); drawShip(t, g, 0, 0, score); g.restore(); };
  // striscia di comando sotto l'astronave (solo touch): si trascina qui il dito, l'astronave resta visibile sopra
  function drawPad(t) {
    const y0 = BY - 8;
    const g = ctx.createLinearGradient(0, y0, 0, H); g.addColorStop(0, "rgba(196,168,255,0)"); g.addColorStop(.35, "rgba(196,168,255,.07)"); g.addColorStop(1, "rgba(196,168,255,.12)");
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, H - y0);
    ctx.strokeStyle = "rgba(196,168,255,.22)"; ctx.setLineDash([4, 6]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y0 + 14); ctx.lineTo(W, y0 + 14); ctx.stroke(); ctx.setLineDash([]);
    // guida: dove sta il dito e dove sta l'astronave
    const x = G.ship.x, a = G.ptr != null ? .55 : .3 + .1 * Math.sin(t * .004);
    ctx.strokeStyle = `rgba(242,145,79,${a})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, BY + 18); ctx.lineTo(x, H - LIFT * .35); ctx.stroke();
    ctx.fillStyle = `rgba(242,145,79,${a})`; ctx.beginPath(); ctx.arc(x, H - LIFT * .35, 5, 0, 6.283); ctx.fill();
    if (G.ptr == null && !G.over) { ctx.fillStyle = "rgba(239,234,248,.45)"; ctx.font = "italic 13px 'Latin Modern',serif"; ctx.textAlign = "center"; ctx.fillText("trascina il dito qui sotto", W * .42, H - LIFT * .12); }
  }
  function frame(t) {
    if (box.hidden) return;
    if (menuN && G.vista) return void window.MX_FRA(frame, 100);   // il menu copre tutto: dietro basta un'immagine ferma
    // al massimo 60 immagini al secondo; 30 col risparmio energetico e dietro ai menu, dove si muovono solo le stelle
    const idle = G.over && !G.boom.length, passo = idle ? ECO ? 200 : 45 : ECO ? 27 : 13, presto = !!G.last && t - G.last < passo; window.MX_FRA(frame, presto || passo < 40 ? 0 : passo - 20); if (presto) return; G.vista = 1;
    // rotazione dello schermo: il telefono cambia le misure dopo l'evento resize, quindi si controllano a ogni fotogramma
    if (box.clientWidth !== W || box.clientHeight !== H) { const ow = W; size(); if (ow && G.ship) G.ship.x = Math.max(30, Math.min(W - 30, G.ship.x * W / ow)); }
    const dt = Math.min(40, t - (G.last || t)); G.last = t;
    ctx.setTransform(D, 0, 0, D, 0, 0); { const v = kv("cielo"); if (v) paintSky(v); else { ctx.fillStyle = "#0b0814"; ctx.fillRect(0, 0, W, H); } }
    for (const s of G.stars) { s[1] += s[2] * dt * .02; if (s[1] > H) s[1] = 0; ctx.fillStyle = `rgba(255,255,255,${.25 + s[2] * .4})`; ctx.fillRect(s[0], s[1], s[2], s[2]); }
    if (!G.over) {
      // movimento della mucca: tastiera o puntatore
      const sp = .45 * dt;
      if (G.keys.ArrowLeft || G.keys.a) G.ship.x -= sp;
      if (G.keys.ArrowRight || G.keys.d) G.ship.x += sp;
      // col dito l'astronave lo segue subito anche negli scatti veloci (prima era limitata alla velocità della tastiera)
      if (G.ptr != null) { const d = G.ptr - G.ship.x, fast = TOUCH ? 2.6 * dt : sp; G.ship.x += Math.max(-fast, Math.min(fast, d * Math.min(1, dt / 30))); if (G.cool <= 0) shoot(); }
      if (G.keys[" "]) shoot();
      G.ship.x = Math.max(30, Math.min(W - 30, G.ship.x)); G.cool -= dt;
      // alieni: avanti e indietro, e scendono quando toccano il bordo
      let edge = false;
      for (const a of G.aliens) { a.x += G.dir * G.speed * dt; if (a.x < 40 || a.x > W - 40) edge = true; }
      if (edge) { G.dir *= -1; for (const a of G.aliens) { a.y += 18; a.x += G.dir * 4; } }
      if (G.aliens.length && Math.random() < dt * (.0009 + G.wave * .00045)) {
        const a = G.aliens[Math.floor(Math.random() * G.aliens.length)];
        const big = G.wave >= 3 && Math.random() < Math.min(.45, .12 + G.wave * .05);
        G.bombs.push({ x: a.x, y: a.y + 14, big, v: (big ? .2 : .28) + G.wave * .02 });
      }
      // aiuti: durata, effetti
      for (const k in G.fx) if (G.fx[k] < t) delete G.fx[k];
      // colpi
      for (let i = G.shots.length - 1; i >= 0; i--) {
        const s = G.shots[i]; s.y -= .7 * dt; s.x += (s.vx || 0) * dt;
        const hit = G.aliens.findIndex(a => Math.abs(a.x - s.x) < 24 && Math.abs(a.y - s.y) < 22);
        if (hit >= 0) { const a = G.aliens[hit]; G.score += a.pts;
          if (Math.random() < .09) G.drops.push({ x: a.x + 18, y: a.y, h: MUUON });
          if (!G.drops.some(d => d.h !== MUUON) && Math.random() < Math.max(.02, .11 * Math.pow(.78, G.wave - 1)) * (kab("fortuna") ? 2 : 1)) G.drops.push({ x: a.x, y: a.y, h: HELPS[Math.floor(Math.random() * HELPS.length)] }); G.boom.push({ x: a.x, y: a.y, t, c: a.col, n: a.name }); G.aliens.splice(hit, 1); G.shots.splice(i, 1); window.MX_SFX("nightmare-colpito"); hud(); continue; }
        if (s.y < -10) G.shots.splice(i, 1);
      }
      for (let i = G.bombs.length - 1; i >= 0; i--) {
        const b = G.bombs[i]; b.y += (b.v || .28) * dt;
        if (G.fx.form) {   // il formulario: i colpi si fermano sulla superficie della sfera
          const dx = b.x - G.ship.x, dy = b.y - (BY - SHY); if (Math.abs(dy) < SHR && Math.hypot(dx, dy) < SHR + (b.big ? 10 : 2)) { G.bombs.splice(i, 1); G.shHit = [Math.atan2(dy, dx), t]; G.boom.push({ x: b.x, y: b.y, t, c: "#e3ecff" }); window.MX_SFX("lab-rimbalzo", .5); continue; } }
        if (Math.abs(b.x - G.ship.x) < (b.big ? 36 : 24) && b.y > BY - 84 && b.y < BY - 36) {
          G.bombs.splice(i, 1);
          G.lives--; window.MX_SFX("nightmare-danno"); G.boom.push({ x: G.ship.x, y: BY - 60, t, c: "#f2914f" }); hud(); if (G.lives <= 0) lose("vite"); continue; }
        if (b.y > H) G.bombs.splice(i, 1);
      }
      // aiuti che cadono
      for (let i = G.drops.length - 1; i >= 0; i--) {
        const d = G.drops[i]; d.y += .12 * dt;
        if (Math.abs(d.x - G.ship.x) < 30 && d.y > BY - 90 && d.y < BY - 30) {
          const id = d.h.id; G.drops.splice(i, 1);
          if (id === "muu") { G.muu += 2; G.boom.push({ x: G.ship.x, y: BY - 90, t, c: d.h.col, n: "+2 μ" }); window.MX_SFX("nightmare-raccolto", .7); continue; }
          if (id === "gomma") { for (const b of G.bombs) G.boom.push({ x: b.x, y: b.y, t, c: "#ff9fb0" }); G.bombs = []; }
          else if (id === "caffe") G.lives = Math.min(G.maxL, G.lives + 1);
          else G.fx[id] = t + Math.max(3500, 8000 - (G.wave - 1) * 700) * (kab("plastica") ? 1.4 : 1);
          G.boom.push({ x: G.ship.x, y: BY - 90, t, c: d.h.col, n: d.h.name }); window.MX_SFX("nightmare-raccolto");
          hud(); continue;
        }
        if (d.y > H) G.drops.splice(i, 1);
      }
      if (!G.over && G.aliens.some(a => a.y > BY - 110)) lose("alieni");
      if (!G.aliens.length) nextWave();
    }
    // disegno
    for (const a of G.aliens) drawAlien(a, t);
    { const v = kv("colpi"); if (v && v.g) { ctx.font = "italic 21px 'Latin Modern',serif"; ctx.textAlign = "center"; }
      ctx.fillStyle = v && v.c !== "arco" ? v.c : "#fff4e6";
      G.shots.forEach((s, i) => { if (v && v.c === "arco") ctx.fillStyle = KX().ARCO[(i + (s.y / 40 | 0) + 600) % 6]; if (v && v.g) ctx.fillText(v.g, s.x, s.y + 2); else ctx.fillRect(s.x - 1.5, s.y - 10, 3, 12); }); }
    ctx.strokeStyle = "#f2914f"; ctx.lineWidth = 2;
    for (const b of G.bombs) {
      if (b.big) {                                  // una gaussiana che cade
        ctx.save(); ctx.fillStyle = "rgba(200,36,60,.85)"; ctx.shadowColor = "#ff3c50"; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(b.x - 26, b.y);
        for (let x = -26; x <= 26; x += 2) ctx.lineTo(b.x + x, b.y - 22 * Math.exp(-x * x / 90)); ctx.closePath(); ctx.fill(); ctx.restore();
      } else { ctx.beginPath(); for (let k = 0; k < 4; k++) ctx.lineTo(b.x + (k % 2 ? 3 : -3), b.y - 12 + k * 4); ctx.stroke(); }
    }
    for (const d of G.drops) {
      if (d.h === MUUON) { KX() && KX().coin(ctx, d.x, d.y, 12, t + d.x * 9); continue; }
      if (window.MX_NIGHT3 && MX_NIGHT3.aiuto) {   // il solido, con quattro angoli del suo colore: si riconosce subito fra i colpi
        const r = 24 + (t / 260 & 1), X = Math.round(d.x), Y = Math.round(d.y); ctx.fillStyle = d.h.col; for (const i of [-1, 1]) for (const j of [-1, 1]) { ctx.fillRect(X + i * r - (i > 0 ? 6 : 0), Y + j * r - (j > 0 ? 2 : 0), 6, 2); ctx.fillRect(X + i * r - (i > 0 ? 2 : 0), Y + j * r - (j > 0 ? 6 : 0), 2, 6); }
        MX_NIGHT3.aiuto(ctx, d.x, d.y, d.h.id, t); ctx.font = "italic 12px 'Latin Modern',serif"; ctx.textAlign = "center"; ctx.fillText(d.h.name, d.x, d.y + 38); continue;
      }
      ctx.save(); ctx.translate(d.x, d.y); ctx.fillStyle = "rgba(26,21,41,.9)"; ctx.strokeStyle = d.h.col; ctx.lineWidth = 1.4;
      ctx.shadowColor = d.h.col; ctx.shadowBlur = 12; ctx.beginPath(); ctx.roundRect(-17, -17, 34, 34, 9); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.translate(-12, -12); ctx.lineWidth = 1.8; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(d.h.p); ctx.restore();
      ctx.fillStyle = d.h.col; ctx.font = "italic 12px 'Latin Modern',serif"; ctx.textAlign = "center"; ctx.fillText(d.h.name, d.x, d.y + 30);
    }
    if (LIFT) drawPad(t);
    // scudo: metà dietro la navicella e metà davanti
    const N3 = window.MX_NIGHT3, form = G.fx.form; if (!form) G.sh0 = 0; else if (!G.sh0) G.sh0 = t;
    const sh = form && N3 && N3.shield && { a: t - G.sh0, z: form - t, hit: G.shHit && [G.shHit[0], t - G.shHit[1]] };
    if (sh) N3.shield(ctx, G.ship.x, BY - SHY, SHR, t, { ...sh, back: 1 });
    if (!G.over || G.lives > 0) drawShip(t);
    if (sh) N3.shield(ctx, G.ship.x, BY - SHY, SHR, t, sh);
    else if (form) { ctx.save(); ctx.strokeStyle = "rgba(188,212,255,.8)"; ctx.lineWidth = 2; ctx.shadowColor = "#bcd4ff"; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(G.ship.x, BY - 66, 40 + Math.sin(t * .01) * 2, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.restore(); }
    // aiuti attivi, con il tempo che resta
    let ax = 22;
    for (const k in G.fx) { const h = HELPS.find(x => x.id === k), left = Math.max(0, (G.fx[k] - t) / 8000);
      ctx.save(); ctx.translate(ax, H - 40); if (window.MX_NIGHT3 && MX_NIGHT3.aiuto) MX_NIGHT3.aiuto(ctx, 12, 10, h.id, 110, .85); else { ctx.strokeStyle = h.col; ctx.lineWidth = 1.8; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(h.p); }
      ctx.fillStyle = h.col; ctx.fillRect(0, 28, 24 * Math.min(1, left * 8000 / Math.max(3500, 8000 - (G.wave - 1) * 700)), 3); ctx.restore(); ax += 36; }
    if (G.boom.length > (LOW ? 14 : 40)) G.boom.splice(0, G.boom.length - (LOW ? 14 : 40));
    G.boom = G.boom.filter(e => {
      const u = (t - e.t) / 600; if (u >= 1) return false;
      ctx.fillStyle = e.c; ctx.globalAlpha = 1 - u;
      const nk = LOW ? 8 : 14; for (let k = 0; k < nk; k++) { const a = k / nk * 6.283, r = u * 34; ctx.fillRect(e.x + Math.cos(a) * r - 2, e.y + Math.sin(a) * r - 2, 4, 4); }
      if (e.n) { ctx.font = "italic 13px 'Latin Modern',serif"; ctx.textAlign = "center"; ctx.fillText(HELPS.some(h => h.name === e.n) ? e.n + "!" : e.n[0] === "+" ? e.n : "capito!", e.x, e.y - 18 - u * 20); }
      ctx.globalAlpha = 1; return true;
    });
  }
  // ---------- seconda possibilità: una domanda vero/falso di scienze di base ----------
  // [affermazione, vera?, spiegazione breve]. Una sola seconda possibilità per partita.
  const QUIZ = [
    ["La luce nel vuoto viaggia a circa 300 000 km al secondo.", true, "c ≈ 3·10⁸ m/s."],
    ["Il suono si propaga anche nel vuoto.", false, "Il suono ha bisogno di un mezzo (aria, acqua, solidi)."],
    ["L'acqua pura bolle a 100 °C al livello del mare.", true, "A 1 atm l'acqua bolle a 100 °C."],
    ["Lo zero assoluto corrisponde a 0 °C.", false, "Lo zero assoluto è 0 K, cioè −273,15 °C."],
    ["La formula chimica dell'acqua è H₂O.", true, "Due atomi di idrogeno e uno di ossigeno."],
    ["Il simbolo chimico dell'oro è Ag.", false, "L'oro è Au; Ag è l'argento."],
    ["Un protone ha carica elettrica positiva.", true, "Protone +e, elettrone −e, neutrone 0."],
    ["L'elettrone è più pesante del protone.", false, "Il protone è circa 1836 volte più pesante."],
    ["In assenza di aria una piuma e un martello cadono insieme.", true, "Senza attrito l'accelerazione di gravità è uguale per tutti i corpi."],
    ["Sulla Luna l'accelerazione di gravità è maggiore che sulla Terra.", false, "È circa 1/6 di quella terrestre."],
    ["L'energia si misura in joule.", true, "1 J = 1 N·m."],
    ["La forza si misura in watt.", false, "La forza si misura in newton; il watt è una potenza."],
    ["Un numero primo ha esattamente due divisori.", true, "1 e sé stesso."],
    ["1 è un numero primo.", false, "Per definizione un primo ha esattamente due divisori: 1 ne ha uno solo."],
    ["La somma degli angoli interni di un triangolo è 180°.", true, "Nella geometria euclidea sì."],
    ["π è un numero razionale.", false, "π è irrazionale (e anche trascendente)."],
    ["La derivata di x² è 2x.", true, "d(xⁿ)/dx = n xⁿ⁻¹."],
    ["L'integrale di 1/x è x².", false, "È log|x| + costante."],
    ["√2 è circa 1,414.", true, "√2 ≈ 1,41421."],
    ["0,999… (periodico) è uguale a 1.", true, "Sono due scritture dello stesso numero."],
    ["Il pH di una soluzione acida è maggiore di 7.", false, "Acida: pH < 7; basica: pH > 7."],
    ["L'ossigeno è il gas più abbondante nell'aria.", false, "È l'azoto (circa il 78%); l'ossigeno è circa il 21%."],
    ["Il diamante e la grafite sono fatti entrambi di carbonio.", true, "Sono due forme diverse dello stesso elemento."],
    ["Il ferro è attratto da una calamita.", true, "Il ferro è ferromagnetico."],
    ["L'alluminio è fortemente attratto da una calamita.", false, "L'alluminio è paramagnetico: l'effetto è debolissimo."],
    ["La Terra impiega circa 24 ore a ruotare su sé stessa.", true, "Il giorno siderale è di circa 23 h 56 min."],
    ["Il Sole è un pianeta.", false, "Il Sole è una stella."],
    ["La luce del Sole impiega circa 8 minuti ad arrivare sulla Terra.", true, "Circa 8 minuti e 20 secondi."],
    ["Giove è il pianeta più grande del Sistema solare.", true, "Ha una massa circa 318 volte quella terrestre."],
    ["Mercurio è il pianeta più lontano dal Sole.", false, "È il più vicino; il più lontano è Nettuno."],
    ["Il DNA si trova nel nucleo delle cellule eucariote.", true, "Anche nei mitocondri, in piccola parte."],
    ["Le piante assorbono ossigeno per fare la fotosintesi.", false, "Assorbono CO₂ e liberano ossigeno."],
    ["Il cuore umano ha quattro cavità.", true, "Due atri e due ventricoli."],
    ["Il tempo di dimezzamento di un nucleo radioattivo dipende dalla temperatura.", false, "Non dipende dalle condizioni esterne."],
    ["E = mc² lega massa ed energia.", true, "Massa ed energia sono equivalenti (Einstein, 1905)."],
    ["In un circuito la corrente si misura in volt.", false, "La corrente si misura in ampere; la tensione in volt."],
    ["La legge di Ohm dice che V = R·I.", true, "Tensione = resistenza × corrente."],
    ["Un oggetto in moto rettilineo uniforme ha accelerazione nulla.", true, "Velocità costante: accelerazione zero."],
    ["Se la somma delle forze è zero un corpo deve per forza essere fermo.", false, "Può muoversi di moto rettilineo uniforme (primo principio)."],
    ["Il ghiaccio galleggia sull'acqua perché è meno denso.", true, "L'acqua solida è circa il 9% meno densa di quella liquida."],
    ["Il mercurio è un metallo liquido a temperatura ambiente.", true, "Fonde a circa −39 °C."],
    ["Gli atomi di uno stesso elemento hanno tutti lo stesso numero di neutroni.", false, "Possono differire: sono gli isotopi."],
    ["Il numero atomico è il numero di protoni nel nucleo.", true, "Identifica l'elemento."],
    ["Il logaritmo naturale di e vale 1.", true, "ln e = 1."],
    ["Il seno di 90° vale 0.", false, "sin 90° = 1; è il coseno di 90° a valere 0."],
    ["Due rette parallele nel piano non si incontrano mai.", true, "Nella geometria euclidea."],
    ["Il volume di una sfera è 4/3 π r³.", true, "E la superficie è 4 π r²."],
    ["Un anno luce è un'unità di tempo.", false, "È una distanza: quella percorsa dalla luce in un anno."],
    ["L'arcobaleno nasce dalla dispersione della luce nelle gocce d'acqua.", true, "Rifrazione e riflessione separano i colori."],
    ["Il colore del cielo è blu perché riflette il mare.", false, "È la diffusione di Rayleigh: la luce blu viene diffusa di più."],
    ["L'atomo è per lo più spazio vuoto.", true, "Il nucleo è circa 100 000 volte più piccolo dell'atomo."],
    ["Il sale da cucina è cloruro di sodio.", true, "NaCl."],
    ["La velocità del suono in aria è circa 340 m/s.", true, "A temperatura ambiente."],
    ["Un elettronvolt è più grande di un joule.", false, "1 eV ≈ 1,6·10⁻¹⁹ J."],
    ["Il calore passa spontaneamente da un corpo freddo a uno caldo.", false, "Va dal caldo al freddo (secondo principio della termodinamica)."],
    ["La costante di Planck lega energia e frequenza di un fotone.", true, "E = hf."],
    ["Un fotone ha massa a riposo nulla.", true, "Per questo nel vuoto viaggia sempre a c."],
    ["Il principio di indeterminazione riguarda posizione e quantità di moto.", true, "Δx·Δp ≥ ħ/2."],
    ["Il principio di indeterminazione dipende solo da strumenti poco precisi.", false, "Vale anche con strumenti perfetti: è una proprietà della natura."],
    ["L'effetto tunnel permette a una particella di superare una barriera più alta della sua energia.", true, "La funzione d'onda non si annulla dentro la barriera."],
    ["Più una barriera è spessa, più l'effetto tunnel è probabile.", false, "La probabilità cala in modo circa esponenziale con lo spessore."],
    ["Gli elettroni possono fare interferenza come le onde.", true, "Si vede nell'esperimento della doppia fenditura."],
    ["Due elettroni di un atomo possono avere tutti i numeri quantici uguali.", false, "Lo vieta il principio di esclusione di Pauli."],
    ["Lo spin dell'elettrone vale 1/2.", true, "In unità di ħ: è un fermione."],
    ["I fotoni sono fermioni.", false, "Sono bosoni: hanno spin 1."],
    ["Il gatto di Schrödinger fu un esperimento eseguito davvero.", false, "Era un esperimento mentale, del 1935."],
    ["L'entanglement permette di mandare messaggi più veloci della luce.", false, "Le misure sono correlate, ma non trasmettono informazione."],
    ["Il modulo quadro della funzione d'onda dà una densità di probabilità.", true, "È la regola di Born."],
    ["L'energia minima di un oscillatore armonico quantistico è zero.", false, "È ħω/2: l'energia di punto zero."],
    ["Einstein ebbe il Nobel per la teoria della relatività.", false, "Lo ebbe per l'effetto fotoelettrico."],
    ["Nell'effetto fotoelettrico più luce rossa basta sempre a estrarre elettroni.", false, "Conta la frequenza: sotto la soglia non ne esce nessuno."],
    ["La lunghezza d'onda di de Broglie diminuisce se la quantità di moto cresce.", true, "λ = h/p."],
    ["I livelli energetici dell'atomo di idrogeno sono discreti.", true, "Eₙ ≈ −13,6 eV/n²."],
    ["L'energia di ionizzazione dell'idrogeno è circa 13,6 eV.", true, "Dallo stato fondamentale."],
    ["Un qubit può trovarsi in una sovrapposizione di 0 e 1.", true, "Quando lo misuri ottieni 0 oppure 1."],
    ["L'antiparticella dell'elettrone è il positrone.", true, "Stessa massa, carica opposta."],
    ["Un protone è formato da tre quark di valenza.", true, "Due up e un down."],
    ["Anche l'elettrone è formato da quark.", false, "È un leptone, per quanto sappiamo elementare."],
    ["Il bosone di Higgs fu osservato al CERN nel 2012.", true, "Dagli esperimenti ATLAS e CMS."],
    ["I neutrini hanno carica elettrica negativa.", false, "Sono neutri, come dice il nome."],
    ["L'elio superfluido scorre senza viscosità.", true, "L'elio-4 lo diventa sotto circa 2,17 K."],
    ["In un superconduttore la resistenza elettrica in corrente continua è nulla.", true, "Sotto la temperatura critica."],
    ["La luce ultravioletta ha più energia per fotone di quella infrarossa.", true, "Ha frequenza maggiore."],
    ["I raggi X sono onde sonore ad alta frequenza.", false, "Sono onde elettromagnetiche."],
    ["Le onde radio viaggiano alla velocità della luce.", true, "Sono onde elettromagnetiche anche loro."],
    ["Nel vetro la luce viaggia più veloce che nel vuoto.", false, "È più lenta: circa 200 000 km/s."],
    ["Il suono è più veloce nell'acqua che nell'aria.", true, "Circa 1500 m/s contro 340 m/s."],
    ["Il suono nell'aria è un'onda longitudinale.", true, "L'aria oscilla nella direzione di propagazione."],
    ["La frequenza si misura in hertz.", true, "1 Hz = 1 oscillazione al secondo."],
    ["Il periodo è l'inverso della frequenza.", true, "T = 1/f."],
    ["Raddoppiando la velocità raddoppia l'energia cinetica.", false, "Quadruplica: E = ½mv²."],
    ["La quantità di moto di un sistema isolato si conserva.", true, "Vale anche negli urti anelastici."],
    ["In un urto perfettamente anelastico l'energia cinetica si conserva.", false, "Una parte diventa calore e deformazione."],
    ["Massa e peso sono la stessa cosa.", false, "Il peso è una forza: P = mg."],
    ["La pressione si misura in pascal.", true, "1 Pa = 1 N/m²."],
    ["La pressione di un liquido aumenta con la profondità.", true, "p = p₀ + ρgh."],
    ["A pari volume immerso, un oggetto più pesante riceve più spinta di Archimede.", false, "La spinta dipende dal fluido spostato, non dal peso dell'oggetto."],
    ["Il periodo di un pendolo semplice dipende dalla massa appesa.", false, "Per piccole oscillazioni T = 2π√(L/g)."],
    ["Un pendolo più lungo oscilla più lentamente.", true, "Il periodo cresce come √L."],
    ["Il lavoro si misura in joule.", true, "Come l'energia."],
    ["Una forza perpendicolare allo spostamento non compie lavoro.", true, "cos 90° = 0."],
    ["In orbita sulla Stazione Spaziale la gravità è nulla.", false, "È circa il 90% di quella al suolo: si galleggia perché si è in caduta libera."],
    ["L'entropia di un sistema isolato non diminuisce.", true, "È il secondo principio della termodinamica."],
    ["Un motore termico può convertire in lavoro tutto il calore assorbito in un ciclo.", false, "Lo vieta il secondo principio."],
    ["In un gas ideale la temperatura misura l'energia cinetica media delle molecole.", true, "È proporzionale a kT."],
    ["A temperatura costante, dimezzando il volume di un gas ideale la pressione raddoppia.", true, "È la legge di Boyle."],
    ["L'acqua bolle a temperatura più bassa in alta montagna.", true, "La pressione atmosferica è minore."],
    ["Mentre l'acqua bolle la sua temperatura continua a salire.", false, "A pressione costante resta ferma: il calore serve al passaggio di stato."],
    ["0 kelvin corrispondono a circa −273,15 °C.", true, "È lo zero assoluto."],
    ["Due cariche dello stesso segno si attraggono.", false, "Si respingono."],
    ["La forza di Coulomb diminuisce col quadrato della distanza.", true, "Come la gravità."],
    ["Due resistenze in serie si sommano.", true, "R = R₁ + R₂."],
    ["Due resistenze uguali in parallelo danno una resistenza doppia.", false, "Danno la metà."],
    ["Tagliando a metà una calamita si ottengono un polo nord e un polo sud isolati.", false, "Si ottengono due calamite, ognuna con due poli."],
    ["Un campo magnetico può cambiare la direzione di una carica in moto.", true, "Con la forza di Lorentz."],
    ["La potenza elettrica è tensione per corrente.", true, "P = VI."],
    ["Un campo magnetico variabile può generare corrente in una spira.", true, "È l'induzione di Faraday."],
    ["Per la relatività un orologio in moto risulta rallentato.", true, "È la dilatazione dei tempi."],
    ["Un oggetto con massa può raggiungere la velocità della luce.", false, "Servirebbe energia infinita."],
    ["Gli orologi vicino a una grande massa vanno più lenti.", true, "I satelliti GPS ne devono tenere conto."],
    ["Le onde gravitazionali sono state rivelate per la prima volta nel 2015.", true, "Dagli interferometri LIGO."],
    ["La luce può essere deviata dalla gravità.", true, "Fu osservato durante l'eclissi del 1919."],
    ["Venere è il pianeta più caldo del Sistema solare.", true, "Più di Mercurio, per l'effetto serra."],
    ["Saturno è l'unico pianeta con gli anelli.", false, "Li hanno anche Giove, Urano e Nettuno."],
    ["Le stagioni dipendono dalla distanza fra Terra e Sole.", false, "Dipendono dall'inclinazione dell'asse terrestre."],
    ["Dalla Terra vediamo sempre circa la stessa faccia della Luna.", true, "Ruota su sé stessa nello stesso tempo in cui ci gira attorno."],
    ["Le fasi lunari sono causate dall'ombra della Terra.", false, "Dipendono da quanta parte illuminata vediamo; l'ombra causa le eclissi."],
    ["L'eclissi di Sole avviene con la Luna nuova.", true, "La Luna passa fra la Terra e il Sole."],
    ["Le stelle blu sono più fredde di quelle rosse.", false, "È il contrario."],
    ["Il Sole produce energia per fissione nucleare.", false, "Per fusione dell'idrogeno in elio."],
    ["Il Sole diventerà un buco nero.", false, "Ha troppo poca massa: finirà come nana bianca."],
    ["L'universo ha circa 13,8 miliardi di anni.", true, "Lo si ricava anche dalla radiazione cosmica di fondo."],
    ["La nostra galassia si chiama Andromeda.", false, "È la Via Lattea; Andromeda è una galassia vicina."],
    ["La stella più vicina al Sole è Proxima Centauri.", true, "È a circa 4,2 anni luce."],
    ["Marte ha due lune.", true, "Fobos e Deimos."],
    ["Le maree sono dovute soprattutto alla Luna.", true, "Contribuisce anche il Sole."],
    ["Un isotopo si distingue per il numero di neutroni.", true, "Il numero di protoni è lo stesso."],
    ["Il carbonio-14 si usa per datare reperti di milioni di anni.", false, "Arriva a circa 50 000 anni: si dimezza in 5730."],
    ["L'elemento più abbondante nell'universo è l'idrogeno.", true, "Circa tre quarti della materia ordinaria, in massa."],
    ["Il simbolo del sodio è So.", false, "È Na, dal latino natrium."],
    ["Il simbolo del potassio è K.", true, "Dal latino kalium."],
    ["I gas nobili reagiscono facilmente.", false, "Hanno il guscio esterno completo."],
    ["L'elio è un gas nobile.", true, "È il più leggero del gruppo."],
    ["Una mole contiene circa 6,022·10²³ particelle.", true, "È il numero di Avogadro."],
    ["Un catalizzatore si consuma nella reazione.", false, "La accelera e alla fine si ritrova."],
    ["Nei legami covalenti gli atomi condividono elettroni.", true, "Nei legami ionici invece si trasferiscono."],
    ["L'ossidazione è una perdita di elettroni.", true, "La riduzione è un acquisto."],
    ["Un pH 3 è dieci volte più acido di un pH 4.", true, "La scala del pH è logaritmica."],
    ["L'ozono è formato da tre atomi di ossigeno.", true, "O₃."],
    ["La molecola di metano contiene quattro atomi di carbonio.", false, "È CH₄: un carbonio e quattro idrogeni."],
    ["Il bronzo è un elemento chimico.", false, "È una lega di rame e stagno."],
    ["In una reazione chimica la massa totale si conserva.", true, "È la legge di Lavoisier."],
    ["Il ghiaccio secco è acqua molto fredda.", false, "È anidride carbonica solida."],
    ["La derivata di sin x è cos x.", true, "E quella di cos x è −sin x."],
    ["La derivata di eˣ è x·eˣ⁻¹.", false, "È ancora eˣ."],
    ["La derivata di una costante è zero.", true, "Non cambia mai."],
    ["L'integrale definito di una funzione può essere negativo.", true, "Se l'area sotto l'asse prevale."],
    ["Ogni funzione continua è derivabile.", false, "|x| è continua ma in 0 non è derivabile."],
    ["Ogni funzione derivabile è continua.", true, "La derivabilità implica la continuità."],
    ["La serie armonica 1 + 1/2 + 1/3 + … converge.", false, "Diverge, anche se molto lentamente."],
    ["La somma 1/2 + 1/4 + 1/8 + … vale 1.", true, "È una serie geometrica."],
    ["Per ogni x reale sin²x + cos²x = 1.", true, "È la relazione fondamentale."],
    ["Il quadrato dell'unità immaginaria i vale −1.", true, "È la sua definizione."],
    ["log(a + b) è uguale a log a + log b.", false, "È log(a·b) che vale log a + log b."],
    ["Il prodotto di matrici è sempre commutativo.", false, "In generale AB è diverso da BA."],
    ["Una matrice con determinante zero non è invertibile.", true, "È una matrice singolare."],
    ["Il prodotto scalare di due vettori perpendicolari è zero.", true, "cos 90° = 0."],
    ["2 è l'unico numero primo pari.", true, "Tutti gli altri pari sono divisibili per 2."],
    ["Esistono infiniti numeri primi.", true, "Lo dimostrò già Euclide."],
    ["51 è un numero primo.", false, "51 = 3 × 17."],
    ["Qualsiasi numero diverso da zero elevato a 0 fa 1.", true, "Perché aⁿ/aⁿ = 1."],
    ["Un esagono ha sei lati.", true, "E sei angoli, per un totale di 720°."],
    ["Il teorema di Pitagora vale per tutti i triangoli.", false, "Solo per quelli rettangoli."],
    ["Se una moneta equilibrata dà testa 5 volte, al lancio dopo è più probabile croce.", false, "I lanci sono indipendenti: resta 1/2."],
    ["In 23 persone è più probabile che no trovarne due nate lo stesso giorno.", true, "La probabilità è circa del 50,7%."],
    ["Gli antibiotici curano le infezioni da virus.", false, "Agiscono sui batteri."],
    ["I globuli rossi trasportano l'ossigeno.", true, "Grazie all'emoglobina."],
    ["Gli esseri umani hanno di solito 46 cromosomi.", true, "23 coppie."],
    ["I mitocondri producono gran parte dell'ATP della cellula.", true, "Con la respirazione cellulare."],
    ["Usiamo solo il 10% del nostro cervello.", false, "È un mito: lo usiamo tutto."],
    ["I ragni sono insetti.", false, "Sono aracnidi: hanno otto zampe."],
    ["Nel DNA l'adenina si accoppia con la timina.", true, "E la guanina con la citosina."],
    ["Le balene sono pesci.", false, "Sono mammiferi."],
    ["I diamanti si formano di solito dal carbone fossile.", false, "Nascono da altro carbonio, a grande profondità nel mantello."],
    ["Il nucleo interno della Terra è solido.", true, "Quello esterno è liquido."],
  ];
  // si pescano senza ripetizioni, e il giro continua anche nelle partite dei giorni dopo: le già viste restano segnate nel browser
  const VISTE = "milkex.quiz.viste";
  const nextQuiz = () => { let v = []; try { v = JSON.parse(localStorage.getItem(VISTE) || "[]"); } catch { } if (!Array.isArray(v)) v = [];
    let L = QUIZ.map((_, i) => i).filter(i => !v.includes(i)); if (!L.length) { v = v.slice(-20); L = QUIZ.map((_, i) => i).filter(i => !v.includes(i)); }
    const n = L[Math.random() * L.length | 0]; v.push(n); try { localStorage.setItem(VISTE, JSON.stringify(v)); } catch { } return QUIZ[n]; };
  // host: il pannello in cui mostrarla. Prima si sceglie: rispondere a una domanda (7 secondi) o ricominciare da zero.
  // done(true): risposta giusta, si riprende · done(false): sbagliata o tempo scaduto · done("restart"): nuova partita
  const QUIZ_SECONDS = 7;
  // dopo una risposta giusta: 3, 2, 1 al centro dello schermo per prepararsi, poi done()
  window.MX_COUNTDOWN = (box, done) => {
    const el = document.createElement("div"); el.className = "mxcd"; box.append(el);
    let n = 3;
    const step = () => {
      if (!el.isConnected) return;
      if (!n) { el.remove(); return done(); }
      el.innerHTML = `<b>${n}</b><small>preparati</small>`; window.MX_SFX && window.MX_SFX("clic"); n--; setTimeout(step, 1000);
    };
    step();
  };
  window.MX_QUIZ = (host, done) => {
    const stop = e => e.stopPropagation();
    const el = document.createElement("div"); el.className = "mxquiz";
    el.innerHTML = `<div class="k">Eliminato</div><h3>Seconda possibilità</h3>
      <p class="q t">Rispondi a una domanda vero/falso di scienze in ${QUIZ_SECONDS} secondi: se indovini riprendi da dove eri.</p>
      <div class="b"><button type="button" data-c="quiz">Rispondi</button><button type="button" data-c="restart" class="alt">Ricomincia da zero</button></div>`;
    host.replaceChildren(el);
    const back = host.parentElement; if (back) back.classList.add("mxdim");   // sfondo oscurato e sfocato: risalta la finestra
    const fin = done; done = v => { if (back) back.classList.remove("mxdim"); fin(v); };
    el.querySelectorAll("button").forEach(b => b.addEventListener("pointerdown", stop));
    el.querySelector('[data-c="restart"]').onclick = e => { stop(e); done("restart"); };
    el.querySelector('[data-c="quiz"]').onclick = e => { stop(e); window.MX_SFX("clic"); ask(); };
    function ask() {
      const [q, ok, why] = nextQuiz();
      el.innerHTML = `<div class="k">Seconda possibilità</div><h3>Vero o falso?</h3><p class="q">${q}</p>
        <div class="tm"><div><i></i></div><span>${QUIZ_SECONDS}</span></div>
        <div class="b"><button type="button" data-a="1">Vero</button><button type="button" data-a="0">Falso</button></div><p class="r" hidden></p>`;
      const bar = el.querySelector(".tm i"), num = el.querySelector(".tm span"), t0 = performance.now();
      let answered = false;
      const tick = () => {   // conto alla rovescia: la barra si svuota in 7 secondi
        if (answered || !el.isConnected) return;
        const left = Math.max(0, QUIZ_SECONDS * 1000 - (performance.now() - t0));
        bar.style.width = (left / (QUIZ_SECONDS * 10)) + "%"; num.textContent = Math.ceil(left / 1000);
        el.querySelector(".tm").classList.toggle("hurry", left < 3000);
        if (left <= 0) return answer(null);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      function answer(b) {
        if (answered) return; answered = true;
        const right = !!b && (b.dataset.a === "1") === ok;
        if (b) b.classList.add(right ? "yes" : "no");
        if (!right) el.querySelector(`[data-a="${ok ? 1 : 0}"]`).classList.add("yes");
        const r = el.querySelector(".r"); r.hidden = false;
        r.innerHTML = (right ? "<b>Giusto!</b> Si riparte da dove eri. " : b ? "<b>Sbagliato.</b> " : "<b>Tempo scaduto.</b> ") + why;
        window.MX_SFX(right ? "giusto" : "sbagliato");
        setTimeout(() => done(right), right ? 1600 : 2600);
      }
      el.querySelectorAll("[data-a]").forEach(b => { b.addEventListener("pointerdown", stop); b.onclick = e => { stop(e); answer(b); }; });
    }
  };
  // iPhone e iPad: quando si gira il dispositivo l'avviso «resize» può arrivare prima che la pagina abbia la misura nuova, e un gioco resterebbe
  // con quella vecchia. Una sonda grande come lo schermo ripete l'avviso quando la misura cambia davvero
  if (window.ResizeObserver && matchMedia("(pointer:coarse)").matches) {
    const s = document.createElement("div"); s.style.cssText = "position:fixed;inset:0;visibility:hidden;pointer-events:none;z-index:-1"; s.setAttribute("aria-hidden", "true"); let v = "", t = 0;
    const put = () => { if (!document.body) return setTimeout(put, 50); document.body.append(s); new ResizeObserver(() => { const n = s.clientWidth + "x" + s.clientHeight; if (v && n !== v) { clearTimeout(t); t = setTimeout(() => dispatchEvent(new Event("resize")), 60); } v = n; }).observe(s); }; put();
  }
  // ---------- classifica unica dei giochi (MILKeX, MILKeX Mobile, MILKeX Games) ----------
  // Sta nel Worker di Cloudflare. Chi usa MILKeX compare con il suo account GitHub (verificato, con la μ accanto);
  // su MILKeX Games si gioca senza account e si sceglie un nome la prima volta.
  const SCORES = "https://milkex-auth.gabrieletucci05.workers.dev/scores";
  const NAMEKEY = "milkex.games.name";
  // codice casuale di questo dispositivo: solo chi l'ha scritta può rinominare la propria riga
  const mxPid = () => { let p = ""; try { p = localStorage.getItem("milkex.games.pid") || ""; if (!p) { p = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => x.toString(16).padStart(2, "0")).join(""); localStorage.setItem("milkex.games.pid", p); } } catch { } return p; };
  window.MX_PID = mxPid; window.MX_NAME_KEY = NAMEKEY; window.MX_SCORES_URL = SCORES;   // per Muurtal Kombat online
  // il nome con cui si compare in tutti i giochi: con l'accesso è sempre quello di GitHub (non si sceglie e non si cambia), senza è il soprannome
  window.MX_NAME = () => { if (ghTok()) return (window.MX_GH_LOGIN && window.MX_GH_LOGIN()) || ""; try { return localStorage.getItem(NAMEKEY) || ""; } catch { return ""; } };
  // MILKeX Games: cambio nome, la riga in classifica segue il nuovo nome
  window.MX_RENAME = async (from, name) => {
    const r = await fetch(SCORES, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rename: 1, from, name, pid: mxPid() }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "classifica non raggiungibile");
    return j;
  };
  // il soprannome è unico in tutti i giochi. Senza rete si tiene lo stesso: il controllo lo rifà il server al primo punteggio
  const nameCall = async (name, solo) => {
    let r, j; try { r = await fetch(SCORES.replace(/scores$/, "name"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, pid: mxPid(), solo: solo ? 1 : undefined }) }); j = await r.json(); } catch { return ""; }
    return r.status === 409 || r.status === 400 ? j.error || "questo nome non si può usare" : "";
  };
  window.MX_NAME_FREE = () => nameCall(""); window.MX_NAME_CLAIM = n => nameCall(n);
  // campo del soprannome: dice subito se il nome è preso. salva(): true se il nome è stato preso e salvato
  window.MX_NAME_FIELD = (inp, cur = "") => {
    const p = document.createElement("p"), dico = s => { p.textContent = s ? s[0].toUpperCase() + s.slice(1) + "." : ""; p.hidden = !s; inp.setAttribute("aria-invalid", !!s); }; p.className = "mxnerr"; p.setAttribute("role", "status"); p.style.cssText = "margin:6px 0 0;color:var(--danger-text)"; dico("");
    const w = inp.closest(".mxname"); if (w) inp.parentNode.after(p); else inp.after(p); let t = 0, n = 0, busy = false;
    inp.addEventListener("input", () => { clearTimeout(t); dico(""); const v = inp.value.trim(), q = ++n; if (v.length > 1 && v !== cur) t = setTimeout(async () => { const e = await nameCall(v, 1); if (q === n) dico(e); }, 450); });
    return { dico, salva: async () => {
      const v = inp.value.trim(); if (v.length < 2) { inp.focus(); return false; } if (busy) return false; busy = true; clearTimeout(t); n++;
      const e = await nameCall(v); busy = false; if (!inp.isConnected) return false; if (e) { dico(e); inp.focus(); return false; }
      try { localStorage.setItem(NAMEKEY, v); } catch { } return true; } };
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // MILKeX Games: orario firmato dal server all'apertura, rimandato con il punteggio (il server scarta quelli impossibili)
  let ticket = "";
  const TIENI = "milkex.games.ticket";   // un orario firmato resta sul dispositivo: serve ai punteggi fatti senza rete. Si cambia ogni trenta giorni
  const orario = () => { try { return localStorage.getItem(TIENI) || ""; } catch { return ""; } };
  const getTicket = () => window.MX_GAMES && !ticket ? fetch(SCORES + "?ticket=1").then(r => r.json()).then(j => { ticket = ticket || j.ticket || ""; if (ticket && !(Date.now() - parseInt(orario(), 36) < 30 * 864e5)) try { localStorage.setItem(TIENI, ticket); } catch { } }).catch(() => { }) : Promise.resolve();
  setTimeout(getTicket, 0); addEventListener("online", getTicket);
  // ---------- punteggi in attesa: ogni punteggio si segna prima di mandarlo e si toglie quando il server risponde. Senza rete, o chiudendo prima, parte più tardi
  const CODA = "milkex.games.coda";
  const coda = () => { try { const v = JSON.parse(localStorage.getItem(CODA)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; } };
  const scriviCoda = c => { try { if (Object.keys(c).length) localStorage.setItem(CODA, JSON.stringify(c)); else localStorage.removeItem(CODA); } catch { } dispatchEvent(new Event("mxconto")); };
  const inCoda = (g, s) => { const c = coda(), o = c[g]; if (!o || s > o.s) { c[g] = { s, t: o && o.t || orario() || ticket || undefined }; scriviCoda(c); } };
  const viaCoda = (g, s) => { const c = coda(); if (c[g] && c[g].s <= s) { delete c[g]; scriviCoda(c); } };
  const senzaRete = e => e instanceof TypeError || e instanceof SyntaxError || e && (e.stato >= 500 || e.stato === 429);   // SyntaxError: una rete che chiede l'accesso risponde con una sua pagina
  const attesa = () => window.AbortSignal && AbortSignal.timeout ? { signal: AbortSignal.timeout(15000) } : {};
  window.MX_CODA = () => Object.keys(coda()).length;
  let mando = null;
  window.MX_CODA_GO = () => mando || (mando = (async () => {
    let n = 0; const nome = window.MX_NAME(); if (navigator.onLine === false || window.MX_GAMES && !nome && !ghTok()) return 0;
    if (window.MX_CODA() && !orario()) await getTicket();
    for (const [g, o] of Object.entries(coda())) {
      if (o.no > Date.now() && o.n === nome) continue;   // rifiutato da poco con questo nome
      if (g === "mondi") { if (await window.MX_MONDI_SCORE()) n++; continue; }
      try { await scoreCall(g, o.s, nome || null, o.t || orario()); n++; }
      catch (e) { if (senzaRete(e)) break; const c = coda(); if (c[g]) { c[g].no = Date.now() + 36e5; c[g].n = nome; c[g].k = (c[g].k || 0) + 1; if (c[g].k > 24) delete c[g]; scriviCoda(c); } }
    }
    return n;
  })().finally(() => { mando = null; }));
  async function scoreCall(game, score, name, orarioDi) {
    if (!score) return chiamaPunti(game, score, name);
    inCoda(game, score);
    const j = await chiamaPunti(game, score, name, orarioDi).catch(e => { throw e && (e.name === "TimeoutError" || e.name === "AbortError") ? new TypeError("rete") : e; });
    viaCoda(game, score); return j;
  }
  async function chiamaPunti(game, score, name, orarioDi) {
    if (!score) getTicket();
    if (window.MX_GH_TOKEN || window.MX_GAMES) {   // dal browser direttamente al Worker
      const hd = { "Content-Type": "application/json" };
      if (window.MX_GH_TOKEN && window.MX_GH_TOKEN()) hd.Authorization = "Bearer " + window.MX_GH_TOKEN();   // su MILKeX Games solo chi ha fatto l'accesso
      const r = score ? await fetch(SCORES, { method: "POST", headers: hd, body: JSON.stringify({ game, score, name, pid: window.MX_GAMES ? mxPid() : undefined, ticket: orarioDi || ticket || undefined }), ...attesa() }) : await fetch(SCORES + "?game=" + game);
      const j = await r.json(); if (r.status === 401 && j.expired && window.MX_GH_EXPIRED) window.MX_GH_EXPIRED();
      if (!r.ok) throw Object.assign(new Error(j.error || ""), { preso: !!j.preso, stato: r.status });
      return { me: (j.me && j.me.name) || name || "", top: j.top.map(x => ({ login: x.name, score: x.score, milkex: x.milkex })) };
    }
    // MILKeX sul computer: passa dal server, che firma con l'account GitHub dell'utente
    const r = await fetch("/api/score?game=" + (game === "mimi" || game === "sid" || game === "fight" || game === "chess" || game === "muule" || game === "mondi" || game === "surv" || game === "surv2" || game === "kart" ? game : ""), score ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ score }) } : {});
    const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.error || ""), { stato: r.status });
    return j;
  }
  // Mimì e Mumù nel Muultiverso: in classifica va la somma dei voti migliori, livello per livello. Chi ha finito un livello prima che ci fossero i voti prende il minimo, 18
  const mondiVoti = () => { try { const v = JSON.parse(localStorage.getItem("milkex.mondi")); return v && v.v === 1 ? Object.values(v.l || {}).reduce((s, q) => s + Math.max(18, Math.min(31, q[4] || 0)), 0) : 0; } catch { return 0; } };
  // si manda a fine livello e aprendo la classifica, solo se è cambiata; senza un nome si aspetta che venga scelto
  window.MX_MONDI_SCORE = async () => {
    const s = mondiVoti(), nome = window.MX_NAME(), segno = nome + ":" + s; if (!s || window.MX_GAMES && !nome && !ghTok()) return null;
    try { if (localStorage.getItem("milkex.mondi.sent") === segno) { viaCoda("mondi", s); return null; } } catch { }
    try { const j = await scoreCall("mondi", s, nome || null); try { localStorage.setItem("milkex.mondi.sent", segno); } catch { } return j; } catch { return null; }
  };
  // ---------- progressi in comune: chi ha accesso a MILKeX ritrova le stesse partite sul computer, sul telefono e su MILKeX Games.
  // Chi gioca su MILKeX Games senza account può creare un codice personale (MX_CODE, più sotto); senza codice i progressi restano sul dispositivo.
  const SAVES = SCORES.replace(/scores$/, "saves"), SYNC_KEYS = ["milkex.sidereus", "milkex.flappy", "milkex.invaders", "milkex.chess", "milkex.muule", "milkex.mondi", "milkex.surv", "milkex.surv2", "milkex.surv.w", "milkex.kart", "milkex.kart.best", "milkex.chest"];
  const ghTok = () => (window.MX_GH_TOKEN && window.MX_GH_TOKEN()) || "";
  const CODEKEY = "milkex.games.code", NSYNC = "milkex.games.nsync", lsg = k => { try { return localStorage.getItem(k) || ""; } catch { return ""; } }, lss = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { } };
  const myCode = () => window.MX_GAMES && !ghTok() ? lsg(CODEKEY) : "";
  const syncable = () => !!ghTok() || !!myCode() || (!window.MX_GH_TOKEN && !window.MX_GAMES);   // sul computer passa dal server di MILKeX
  async function syncCall(body, cod = myCode()) {
    const tok = ghTok(), hd = body ? { "Content-Type": "application/json" } : {};
    if (tok) hd.Authorization = "Bearer " + tok; else if (cod) hd.Authorization = "Code " + cod;
    const r = await fetch(tok || cod ? SAVES : "/api/gamesave", { method: body ? "POST" : "GET", headers: hd, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(!tok && cod && r.status === 401 ? "il server non è ancora aggiornato, riprova più tardi" : j.error || "salvataggi non raggiungibili"), { gone: !!j.gone });
    return j;
  }
  // ---------- codice personale: gli stessi progressi su più dispositivi, senza account. Chi ha il codice vede e cambia i progressi.
  // Il soprannome viaggia col codice (con il codice del dispositivo, che dimostra di chi è la riga in classifica): lo prende solo chi non ne ha già uno.
  const ALF = "0123456789ABCDEFGHJKMNPQRSTVWXYZ", io = () => ({ name: lsg(NAMEKEY), pid: mxPid() });
  const locali = () => { const o = {}; for (const k of SYNC_KEYS) { const v = lsg(k); if (v) o[k] = v; } return o; };
  const crea = async () => { const c = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => ALF[x & 31]).join(""); await syncCall({ saves: locali(), io: io(), nuovo: 1 }, c); return c; };
  window.MX_CODE = {
    get: myCode,
    pulisci: s => { const c = String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"); return c.length === 16 && [...c].every(x => ALF.includes(x)) ? c : ""; },
    mostra: c => c.replace(/(.{4})(?=.)/g, "$1-"),
    nuovo: async () => { const c = await crea(); lss(CODEKEY, c); lss(NSYNC, lsg(NAMEKEY)); window.MX_SYNC_STATE = { at: Date.now(), err: "" }; return c; },
    unisci: async c => {
      const j = await syncCall(null, c), R = j.io || {};
      if (syncing) await syncing;
      if (!lsg(NAMEKEY) && R.pid) { lss("milkex.games.pid", R.pid); lss(NAMEKEY, R.name); }
      lss(CODEKEY, c); lss(NSYNC, lsg(NAMEKEY));
      if (!await window.MX_SYNC()) throw new Error(window.MX_SYNC_STATE.err);
    },
    cambia: async () => {   // il codice vecchio smette di valere: se non si riesce a cancellarlo si torna indietro
      if (syncing) await syncing; await window.MX_SYNC(); const old = myCode(); if (!old) throw new Error("il codice non vale più"); const c = await crea();
      try { await syncCall({ cancella: 1 }, old); } catch (e) { syncCall({ cancella: 1 }, c).catch(() => { }); throw e; }
      lss(CODEKEY, c); return c;
    },
    togli: async () => { await window.MX_SYNC(); lss(CODEKEY, ""); lss(NSYNC, ""); }
  };
  // il nome cambiato qui va agli altri dispositivi, quello cambiato altrove arriva qui; chi ha un'altra riga in classifica tiene la sua
  function nomi(R) {
    const me = io(); if (!R || R.pid !== me.pid) return null;
    if (me.name !== lsg(NSYNC)) return me.name !== R.name ? me : null;
    if (R.name !== me.name) lss(NAMEKEY, R.name); return null;
  }
  const sidOf = v => { try { const s = JSON.parse(v); return s && s.v === 1 ? s : null; } catch { return null; } };
  // Sidereus: due salvataggi della stessa partita (stesso «Ricomincia da zero») si fondono invece di scartarne uno.
  // Prima vinceva solo chi aveva più intuizioni e le scoperte fatte sull'altro dispositivo andavano perse.
  // Restano sempre enciclopedia, scoperte d'oro, Nobel, quiz e clic; nella stessa storia anche scoperte, studiosi ed era.
  // Se una delle due ha completato più storie, la storia in corso è la sua.
  function mergeSid(A, B) {
    const mx = (a, b) => Math.max(+a || 0, +b || 0), uni = (a, b) => Object.assign({}, b || {}, a || {});
    const ra = A.runs || 0, rb = B.runs || 0, tot = X => (X.past || 0) + (X.total || 0);
    const M = JSON.parse(JSON.stringify(ra !== rb ? (ra > rb ? A : B) : (tot(A) >= tot(B) ? A : B)));
    M.seen = Object.assign({}, A.seen, B.seen, A.disc, B.disc); M.gold = uni(A.gold, B.gold);
    M.nobel = mx(A.nobel, B.nobel); M.past = mx(A.past, B.past); M.runs = mx(ra, rb);
    // albero, premi delle storie alternative e tappe della Frontiera sono per sempre: restano tutti quelli presi su ogni dispositivo
    M.tree = uni(A.tree, B.tree); M.premi = uni(A.premi, B.premi); M.front = {}; for (const k of new Set([...Object.keys(A.front || {}), ...Object.keys(B.front || {})])) M.front[k] = mx((A.front || {})[k], (B.front || {})[k]);
    M.lab = {}; for (const k of new Set([...Object.keys(A.lab || {}), ...Object.keys(B.lab || {})])) M.lab[k] = (A.lab || {})[k] | (B.lab || {})[k];   // stelle degli esperimenti
    M.clicks = mx(A.clicks, B.clicks); M.done = mx(A.done, B.done);
    M.quiz = { ok: mx(A.quiz && A.quiz.ok, B.quiz && B.quiz.ok), ko: mx(A.quiz && A.quiz.ko, B.quiz && B.quiz.ko) };
    if (ra === rb) {
      M.disc = uni(A.disc, B.disc);
      M.own = {}; for (const k of new Set([...Object.keys(A.own || {}), ...Object.keys(B.own || {})])) M.own[k] = mx((A.own || {})[k], (B.own || {})[k]);
      M.era = 0; for (const g of ["scrittura", "tolomeo", "stampa", "lavoisier", "elettrone", "web", "prossimo"]) { if (!M.disc[g]) break; M.era++; }   // l'era dipende solo dalle scoperte: un salvataggio sbagliato si corregge
      M.total = mx(A.total, B.total); M.ideas = mx(A.ideas, B.ideas); M.boost = mx(A.boost, B.boost);
      M.wait = uni(A.wait, B.wait); for (const k in M.disc) delete M.wait[k];
      if (A.start && B.start) M.start = Math.min(A.start, B.start);
    }
    for (const k in M.disc) M.seen[k] = 1;
    M.last = mx(A.last, B.last);
    return M;
  }
  window.MX_SID_MERGE = mergeSid;
  // a = locale, b = remoto: quale tenere (il più avanti vince; per Sidereus si fondono; «Ricomincia da zero» vince sulla partita vecchia)
  function better(k, a, b) {
    if (b == null) return a; if (a == null) return b;
    if (k === "milkex.chest") return window.MX_CHEST ? window.MX_CHEST.merge(a, b) : a;   // monete e premi: si sommano, non se ne perde nessuno
    if (k === "milkex.muule") {   // Muulecole: per ogni livello restano le stelle e i punti migliori, gli aiuti sono quelli dell'ultima partita
      const J = s => { try { const v = JSON.parse(s); return v && v.v === 1 ? v : null; } catch { return null; } }, A = J(a), B = J(b); if (!B) return a; if (!A) return b;
      const M = { ...((B.at || 0) > (A.at || 0) ? B : A), l: {} };
      for (const i of Object.keys({ ...A.l, ...B.l }).sort((x, y) => x - y)) { const x = A.l[i] || [0, 0], y = B.l[i] || [0, 0]; M.l[i] = [Math.max(x[0], y[0]), Math.max(x[1], y[1])]; }
      return JSON.stringify(M);
    }
    if (k === "milkex.mondi") {   // Muultiverso: per ogni livello restano tutti gli appunti e i muuoni presi e il tempo più basso
      const J = s => { try { const v = JSON.parse(s); return v && v.v === 1 ? v : null; } catch { return null; } }, A = J(a), B = J(b); if (!B) return a; if (!A) return b;
      const M = { ...((B.at || 0) > (A.at || 0) ? B : A), l: {}, st: { ...A.st, ...B.st } }; const og = Math.floor(Date.now() / 864e5) + 1, an = Math.max(0, ...[A.an, B.an].filter(v => v > 0 && v <= og)); if (an) M.an = an; else delete M.an; if (A.ax || B.ax) M.ax = { ...A.ax, ...B.ax };   // giorno dell'ultima anomalia premiata: vale su tutti i dispositivi
      for (const i of Object.keys({ ...A.l, ...B.l }).sort((x, y) => x - y)) { const N = q => q ? q.length < 4 ? [q[0], 0, q[2] || 0, 0, 0] : q : [0, 0, 0, 0, 0], x = N(A.l[i]), y = N(B.l[i]); M.l[i] = [x[0] | y[0], x[1] && y[1] ? Math.min(x[1], y[1]) : x[1] || y[1], x[2] | y[2], x[3] | y[3], Math.max(x[4] || 0, y[4] || 0)]; }
      return JSON.stringify(M);
    }
    if (k === "milkex.chess") {   // Muu-Chess: vale l'Elo di chi ha giocato più partite, il record è il più alto
      const J = s => { try { return JSON.parse(s) || {}; } catch { return {}; } }, A = J(a), B = J(b), M = (B.n || 0) > (A.n || 0) || (B.n || 0) === (A.n || 0) && (B.at || 0) > (A.at || 0) ? B : A;
      return JSON.stringify({ ...M, best: Math.max(A.best || 0, B.best || 0) });
    }
    if (k === "milkex.kart.best") {   // Mumù Kart: per ogni pista resta il tempo più basso
      const J = s => { try { const v = JSON.parse(s); return v && typeof v === "object" ? v : {}; } catch { return {}; } }, A = J(a), B = J(b), M = {};
      for (const i of Object.keys({ ...A, ...B }).sort()) M[i] = Math.min(+A[i] || 1e9, +B[i] || 1e9);
      return JSON.stringify(M);
    }
    if (k !== "milkex.sidereus") return String(Math.max(+a || 0, +b || 0));
    const A = sidOf(a), B = sidOf(b); if (!B) return a; if (!A) return b;
    if ((A.wipe || 0) !== (B.wipe || 0)) return (A.wipe || 0) > (B.wipe || 0) ? a : b;
    const M = JSON.stringify(mergeSid(A, B));
    return M === JSON.stringify(A) ? a : M === JSON.stringify(B) ? b : M;
  }
  let syncing = null;
  // stato dell'ultima sincronizzazione, mostrato nelle impostazioni: quando è riuscita o perché no
  window.MX_SYNC_STATE = { at: 0, err: "" };
  window.MX_SYNC = () => {
    if (syncing) return syncing;
    if (!syncable()) { window.MX_SYNC_STATE.err = "nessun account collegato"; return Promise.resolve(false); }
    syncing = run().finally(() => { syncing = null; });
    return syncing;
  };
  async function run() {
    try {
      const cod = myCode(); await chest(); const j0 = await syncCall(null, cod), rem = j0.saves || {}, out = {}, nm = cod ? nomi(j0.io) : null; let push = !!nm;
      const sidOpen = window.MX_SIDEREUS_ISOPEN && window.MX_SIDEREUS_ISOPEN();
      if (sidOpen && window.MX_SIDEREUS_SAVE) window.MX_SIDEREUS_SAVE();   // a gioco aperto la partita in memoria può essere più avanti di quella salvata
      for (const k of SYNC_KEYS) {
        let loc = null; try { loc = localStorage.getItem(k); } catch { }
        let v = better(k, loc, rem[k]); if (v == null) continue;
        if (v !== loc) {
          try { localStorage.setItem(k, v); } catch { }
          // Sidereus: la partita fusa (o quella ricominciata su un altro dispositivo) si carica subito, anche a gioco aperto
          if (k === "milkex.sidereus") { if (sidOpen && window.MX_SIDEREUS_APPLY) window.MX_SIDEREUS_APPLY(v); else if (window.MX_SIDEREUS_RELOAD) window.MX_SIDEREUS_RELOAD(); }
        }
        out[k] = v; if (v !== rem[k]) push = true;
      }
      if (push) await syncCall(nm ? { saves: out, io: nm } : { saves: out }, cod);
      if (cod) lss(NSYNC, nm ? nm.name : j0.io && j0.io.pid === mxPid() ? j0.io.name : lsg(NAMEKEY));
      window.MX_SYNC_STATE = { at: Date.now(), err: "" };
      return true;
    } catch (e) {
      window.MX_SYNC_STATE.err = e instanceof TypeError ? "rete non raggiungibile" : e.message || "rete non raggiungibile";
      if (e.gone && myCode()) { lss(CODEKEY, ""); lss(NSYNC, ""); dispatchEvent(new Event("mxcodeout")); }   // codice cambiato o cancellato da un altro dispositivo
      return false;
    }
  }
  // all'avvio, ogni due minuti e quando si lascia la pagina
  setTimeout(() => window.MX_SYNC(), 1500);
  setInterval(() => { if (!document.hidden) allinea(); }, 120000);
  // appena torna la rete: prima i progressi (si uniscono a quelli in rete), poi i punteggi in attesa
  const allinea = async avvisa => { const c = await window.MX_SYNC(), n = await window.MX_CODA_GO(); if (avvisa) dispatchEvent(new CustomEvent("mxrete", { detail: { progressi: c, punti: n } })); };
  let tornaT = 0; addEventListener("online", () => { clearTimeout(tornaT); tornaT = setTimeout(() => allinea(true), 1500); });
  setTimeout(() => window.MX_CODA_GO(), 5000);
  document.addEventListener("visibilitychange", () => window.MX_SYNC());
  const synced = () => Promise.race([window.MX_SYNC(), new Promise(r => setTimeout(r, window.MX_SYNC_STATE.err === "rete non raggiungibile" ? 1200 : 6000))]);   // prima di aprire un gioco, senza farlo aspettare troppo
  // punteggi grandi (le intuizioni di Sidereus) in notazione scientifica: 2,83 × 10⁶
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  window.MX_FMT_SCORE = n => { n = Number(n) || 0; if (n < 1e6) return Math.floor(n).toLocaleString("it-IT");
    const e = Math.floor(Math.log10(n)), m = n / 10 ** e; return m.toFixed(2).replace(".", ",") + " × 10" + String(e).replace(/\d/g, d => SUP[d]); };
  function drawTop(el, j) {
    el.innerHTML = j.top.length ? j.top.map(x => `<li data-s="${+x.score || 0}" class="${String(x.login).toLowerCase() === String(j.me).toLowerCase() ? "me" : ""}">${esc(x.login)}${x.milkex ? ' <i class="mxu" title="utente di MILKeX">μ</i>' : ""} — ${window.MX_FMT_SCORE(x.score)}</li>`).join("") : "<li>sei il primo!</li>";
  }
  // el: l'elenco della classifica nel pannello di fine partita
  window.MX_SCORE_UI = async (el, game, score, fatto) => {   // fatto(): che cosa fare al posto di disegnare l'elenco
    if (!el) return;
    const name = window.MX_NAME() || null;
    const chiedi = msg => {   // MILKeX Games senza account: la prima volta si sceglie il nome, e se intanto l'ha preso un altro si sceglie di nuovo
      const box = document.createElement("div"); box.className = "mxname";
      box.innerHTML = `<label>Il tuo nome per la classifica</label><div><input maxlength="18" placeholder="es. Marco" autocomplete="nickname"><button type="button">Entra</button></div><small>Lo vedono tutti i giocatori. Puoi cambiarlo dalle impostazioni dei giochi.</small>`;
      el.replaceWith(box);
      const inp = box.querySelector("input"), F = window.MX_NAME_FIELD(inp), go = async () => {
        if (!await F.salva()) return;
        const ol = document.createElement("ol"); ol.className = el.className; ol.id = el.id; if (el.dataset.style) ol.dataset.style = el.dataset.style; ol.innerHTML = "<li>classifica in arrivo…</li>"; box.replaceWith(ol);
        window.MX_SCORE_UI(ol, game, score, fatto);
      };
      box.querySelector("button").onclick = e => { e.stopPropagation(); go(); };
      inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") go(); });
      inp.addEventListener("pointerdown", e => e.stopPropagation());
      if (msg) { inp.value = name; F.dico(msg); }
      setTimeout(() => inp.focus(), 50);
    };
    if (window.MX_GAMES && score && !name && !ghTok()) return chiedi();
    try { const j = await scoreCall(game, score, name); if (fatto) return fatto(); if (el.isConnected) (el.dataset.style === "q" ? window.MX_DRAW_TOP_Q : drawTop)(el, j); }
    catch (e) { if (e.preso && window.MX_GAMES && !ghTok() && el.isConnected) return chiedi("questo nome è già usato da un'altra persona: scegline un altro"); if (el.isConnected && score && senzaRete(e)) el.outerHTML = "<small>La classifica ora non risponde. Il punteggio è salvato qui e ci andrà da solo appena torna la rete.</small>"; else if (el.isConnected) el.outerHTML = `<small>Classifica non disponibile${e && e.message ? " (" + esc(e.message) + ")" : ""}.</small>`; }
  };
  const LBCSS = `
.lbbox{--lin:var(--line-2,rgba(128,118,150,.3));--sec:var(--ink-3,var(--mut));--vio:var(--purple,#7a4fd0);--sof:var(--purple-soft,rgba(122,79,208,.12))}
.lbbox .mxu{color:var(--vio);font-style:italic;font-family:"Latin Modern",serif}
.lbask{margin:0 0 8px!important}
.lbg{display:grid;grid-template-columns:minmax(0,1fr)}
.lbbox button{font:inherit;color:var(--ink);cursor:pointer;border:0;border-radius:0;background:none}
/* i giochi sono righe divise da un filo, con l'oggetto del laboratorio */
.lbbox .lbc{display:flex;align-items:center;gap:16px;min-height:60px;padding:6px 8px;border-bottom:1px solid var(--lin);text-align:left}
.lbc b{flex:1;min-width:0;font-weight:500;font-size:16px;line-height:1.25;overflow-wrap:break-word}.lbc::after{content:"";width:7px;height:7px;margin-right:4px;border:solid var(--sec);border-width:1.5px 1.5px 0 0;transform:rotate(45deg)}
.lbbox .gpic{display:grid;place-items:end center;width:64px;height:48px;flex:none;border:0;border-radius:0;background:none;box-shadow:none;overflow:hidden}.lbbox .gpic img{position:static;width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;image-rendering:auto}
@media (hover:hover){.lbbox :is(.lbc,.lbk):hover{background:var(--cream-2,var(--glass2))}}.lbbox button:active{background:var(--cream-2,var(--glass2))}.lbbox button:focus-visible{outline:2px solid var(--vio);outline-offset:-2px;border-radius:6px}
.lbh{display:flex;align-items:center;gap:8px;margin:0 0 12px}.lbh>b{font-weight:600;font-size:16px;min-width:0}
.lbbox .lbk{display:flex;align-items:center;gap:4px;min-height:44px;padding:0 12px 0 4px;border-radius:8px;font-size:14px;color:var(--ink-2,var(--mut))}
.lbs{display:flex;margin:0 0 12px;border:1px solid var(--lin);border-radius:8px;overflow:hidden}.lbbox .lbs button{flex:1;min-height:44px;font-size:14px}.lbs button+button{border-left:1px solid var(--lin)!important}
.lbbox .lbs button.on{background:var(--sof);box-shadow:inset 0 -3px 0 var(--vio);font-weight:500}
.lbnone{padding:56px 12px 12px;text-align:center;color:var(--sec)}.lbbox .lbr{display:block;margin:0 auto;min-height:44px;padding:0 16px;border:1px solid var(--lin);border-radius:8px}
/* podio: caselle della tavola periodica Au/Ag/Cu in pixel 3D (podium3), gli altri come livelli n=4…10 */
.lbpod{min-height:180px;margin:0 0 8px}
.podium{position:relative;display:grid;grid-template-columns:1fr 1.12fr 1fr;align-items:end;padding:36px 12px 0;border-bottom:1px solid var(--lin);overflow:hidden}
.pcap{position:absolute;top:4px;left:0;right:0;text-align:center;font:italic 14px "Latin Modern",Cambria,serif;color:var(--sec)}
.podium .pcv{position:absolute;left:12px;bottom:0;image-rendering:pixelated;pointer-events:none}
.pstep{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0}.p1{z-index:1}
.pwho{display:flex;align-items:baseline;gap:3px;max-width:100%;box-sizing:border-box;padding:0 4px;font-size:14px;color:var(--ink)}
.pwho b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pwho.me b{color:var(--vio);font-weight:600}
.pscore{white-space:nowrap;font:400 13px "Geist Mono",ui-monospace,monospace;color:var(--sec);margin:2px 0 6px;font-variant-numeric:tabular-nums}
.lbbox .pscore small{display:inline;margin:0;font-size:12px}
.ptile{position:relative;width:100%;margin-top:18px;font:600 12px "Geist Mono",ui-monospace,monospace;color:#1d1726}
.p1 .ptile{height:136px}.p2 .ptile{height:110px}.p3 .ptile{height:92px}
.pz,.pA{position:absolute;top:9px}.pz{left:11px}.pA{right:11px}.psym{visibility:hidden}.pnm{position:absolute;left:0;right:0;bottom:8px;text-align:center}
.pstep.empty{visibility:hidden}
.plev{list-style:none;margin:0;padding:0;font:14px "Geist Mono",ui-monospace,monospace}
.plev li{display:grid;grid-template-columns:36px minmax(0,1fr) 60px minmax(52px,max-content);align-items:center;gap:8px;min-height:40px;padding:0 8px;border-bottom:1px solid var(--lin);color:var(--ink)}
.plev li.me{background:var(--sof);box-shadow:inset 3px 0 0 var(--vio)}
.pn{color:var(--sec);font-size:12px}
.pnm2{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:"Geist",system-ui,sans-serif}
.pbar{height:8px;background:var(--lin);-webkit-mask:repeating-linear-gradient(90deg,#000 0 4px,transparent 0 6px);mask:repeating-linear-gradient(90deg,#000 0 4px,transparent 0 6px)}
.pbar i{display:block;height:100%;background:var(--ink-3,var(--mut))}.plev .me .pbar i{background:var(--vio)}
.psc{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.lbbox .mxname{max-width:340px;margin:16px auto}:root:not(#_#_) .lbbox .mxname :is(input,button){min-height:44px!important;border:1px solid var(--sec)!important;border-image:none!important;border-radius:8px!important}.lbbox .mxname small{opacity:1;font-size:12px;color:var(--sec)}
.lbfoot{font-size:12px;line-height:1.5;color:var(--sec)}`;
  // ---------- schermata delle classifiche: prima si sceglie il gioco, poi si vede il podio. La stessa su telefono, sito e computer ----------
  const BOARDS = [   // gruppo grafico, nome, elenchi [chiave, etichetta], che cosa conta
    ["gnight", "Nightmare", [["nightmare"]], "Conta il punteggio migliore di una partita."],
    ["gflap", "Quantum Mimì", [["mimi"]], "Conta il punteggio migliore di una partita."],
    ["gsid", "Sidereus Muuncius", [["sid"]], "Contano le intuizioni di tutte le tue storie."],
    ["gfight", "Muurtal Kombat", [["fight", "Contro i bot"], ["elo", "Online"]], "Conta il punteggio migliore della scalata contro i bot."],
    ["gchess", "Muu-Chess", [["chess", "Contro i bot"], ["chesselo", "Online"]], "Il miglior Elo raggiunto contro i bot, in partite senza mosse annullate. Si parte da 800."],
    ["gmuule", "Muulecole", [["muule"]], "Conta la somma dei tuoi record in tutti i livelli."],
    ["gmondi", "Mimì e Mumù nel Muultiverso", [["mondi"]], "Conta la somma dei tuoi voti migliori in tutti i livelli: ognuno vale fino a 31, cioè 30 e lode."],
    ["gsurv", "Muurvivor", [["surv", "Da soli"], ["surv2", "In due"]], "Conta il punteggio migliore di una partita."],
    ["gkart", "Mumù Kart", [["kart"]], "Conta il punteggio migliore di un Gran Premio intero: quattro gare, piazzamenti e tempi."]];
  const ELO = "Chi vince gli incontri online sale, chi perde scende: si parte da 1000 e battere chi è più in alto fa guadagnare di più.";
  const PCAP = { mimi: "|ψ⟩ = Σ cₙ|n⟩", fight: "F = m·a", elo: "ΔR = K·(S − E)", chess: "ΔR = K·(S − E)", chesselo: "ΔR = K·(S − E)", muule: "S = k ln Ω", mondi: "Ĥ|Ψ⟩ = 0", surv: "∀ε>0 ∃δ>0", surv2: "|ψ⟩ = |↑↓⟩ + |↓↑⟩", kart: "a = v²/r" };
  const MU = '<i class="mxu" title="utente di MILKeX">μ</i>', none = t => `<p class="lbnone">${t}</p>`;
  // podio: i primi tre su tre caselle della tavola periodica (Au, Ag, Cu), gli altri come livelli energetici
  function podium(rows, game) {
    const E = [["79", "Au", "Oro", "196,97"], ["47", "Ag", "Argento", "107,87"], ["29", "Cu", "Rame", "63,546"]], F = window.MX_FMT_SCORE, top = rows[0].score || 1;
    const step = i => { const r = rows[i], [z, sym, nm, A] = E[i]; if (!r) return `<div class="pstep empty p${i + 1}"></div>`;
      return `<div class="pstep p${i + 1}${r.me ? " me" : ""}"><div class="pwho${r.me ? " me" : ""}"><b>${esc(r.name)}</b>${r.mx ? MU : ""}</div><div class="pscore">${F(r.score)}<small>${/elo|chess/.test(game) ? " Elo" : " pt"}</small></div><div class="ptile"><span class="pz">${z}</span><span class="pA">${A}</span><span class="psym">${sym}</span><span class="pnm">${nm}</span></div></div>`; };
    return `<div class="podium"><div class="pcap" aria-hidden="true">${PCAP[game] || "ΔE · Δt ≥ ħ/2"}</div>${step(1)}${step(0)}${step(2)}</div>` + (rows.length > 3 ? `<ol class="plev" start="4">${rows.slice(3).map((r, k) =>
      `<li class="${r.me ? "me" : ""}"><span class="pn">n=${k + 4}</span><span class="pnm2">${esc(r.name)}${r.mx ? " " + MU : ""}</span><span class="pbar"><i style="width:${Math.max(4, 100 * r.score / top)}%"></i></span><span class="psc">${F(r.score)}</span></li>`).join("")}</ol>` : "");
  }
  // Podio in pixel 3D: visto di fronte e un po' dall'alto, con le facce superiori che vanno verso il centro. Si disegna una volta e di nuovo solo se cambia la larghezza
  const B4P = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  function podium3(box) {
    const G3 = window.MX_GUI3, pod = box.querySelector(".podium"); if (!G3 || !pod) return;
    const cv = document.createElement("canvas"); cv.className = "pcv"; cv.setAttribute("aria-hidden", "true"); pod.prepend(cv);
    const Q = 2, DP = 8, COL = ["#f2b632", "#b4b9cc", "#d8733c"]; let last = 0;
    const paint = () => {
      const W = Math.floor((pod.clientWidth - 24) / Q); if (W < 60 || W === last) return; last = W;
      const st = [1, 2, 3].map(n => pod.querySelector(".p" + n)), hs = st.map(e => { const t = e.querySelector(".ptile"); return t ? Math.round(t.offsetHeight / Q) : 0; }), H = hs[0] + DP + 2; cv.width = W; cv.height = H; cv.style.width = W * Q + "px"; cv.style.height = H * Q + "px";
      const x = cv.getContext("2d", { willReadFrequently: true }), im = x.createImageData(W, H), d = new Uint32Array(im.data.buffer), INK = 0xff1e0c14, ME = 0xffd04f7a, mid = W / 2;
      const blk = i => {
        const e = st[i]; if (e.classList.contains("empty")) return; const a = Math.round(e.offsetLeft / Q) - 6, b = i === 2 ? W : Math.round((e.offsetLeft + e.offsetWidth) / Q) - 6, w = b - a, y0 = H - hs[i], P = G3.ramp(COL[i]), me = e.classList.contains("me") ? ME : INK, sy = e.querySelector(".psym").textContent, fs = i ? 22 : 28;
        const put = (X, y, v) => { d[y * W + X] = P[Math.max(0, Math.min(5, Math.round(v + B4P[(y & 3) << 2 | X & 3] * .9)))]; };
        // faccia superiore: si stringe verso il punto di fuga al centro
        for (let k = 0; k <= DP; k++) { const s = 1 - k * .012, l = Math.round(mid + (a - mid) * s), r = Math.round(mid + (b - mid) * s), y = y0 - k; if (y < 0) continue; for (let X = Math.max(0, l); X < Math.min(W, r); X++) if (k === DP || X === l || X === r - 1) d[y * W + X] = me; else put(X, y, 4.7 - k * .13 - Math.abs((X - l) / (r - l) - .35) * 1.1); }
        // lettere in rilievo
        const t = document.createElement("canvas"); t.width = w; t.height = hs[i]; const c = t.getContext("2d", { willReadFrequently: true }); c.font = `800 ${fs}px "Geist","Segoe UI",system-ui,sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sy, w / 2, hs[i] / 2 - (i ? 1 : 2)); const T = c.getImageData(0, 0, w, hs[i]).data, on = (X, y) => X >= 0 && y >= 0 && X < w && y < hs[i] && T[(y * w + X) * 4 + 3] > 120;
        for (let y = 0; y < hs[i]; y++) for (let X = 0; X < w; X++) {
          const Y = y0 + y, j = Y * W + a + X; if (!X || X === w - 1 || !y) { d[j] = y ? me : P[5]; continue; }
          if (on(X, y)) { d[j] = P[!on(X, y - 1) || !on(X - 1, y) ? 5 : !on(X, y + 1) || !on(X + 1, y) ? 3 : 4]; if (!on(X, y - 1)) d[j] = P[5]; continue; }
          if (on(X, y - 1) || on(X, y - 2) || on(X - 1, y - 1)) { d[j] = P[0]; continue; } if (on(X, y - 3) || on(X + 1, y) || on(X - 1, y) || on(X, y + 1)) { d[j] = P[1]; continue; }
          if (y === 1 || X === 1) { d[j] = P[4]; continue; } if (X === w - 2) { d[j] = P[1]; continue; }
          const g = X + y * .55, u = g / w; let v = 3.35 - y / hs[i] * 1.25 + (u > .3 && u < .46 || u > .52 && u < .57 ? .75 : 0);   // riflesso obliquo del metallo
          const q = i === 1 ? w - X : i === 2 ? X : 99; if (q < 9) v -= (9 - q) * .17;   // ombra del blocco centrale
          put(a + X, Y, v);
        }
      };
      blk(1); blk(2); blk(0); x.putImageData(im, 0, 0);
    };
    paint(); if (window.ResizeObserver) { const ro = new ResizeObserver(() => cv.isConnected ? paint() : ro.disconnect()); ro.observe(pod); }
    if (document.fonts && document.fonts.load) document.fonts.load('800 20px "Geist"', "Au").then(() => { last = 0; paint(); }, () => { });
  }
  let myName = "";
  // el: dove disegnarla; pic(gruppo): il disegno del gioco; me(): il nome di chi guarda, se si conosce già
  window.MX_BOARD = (el, { pic, me } = {}) => {
    if (!document.getElementById("mxlbcss")) { const st = document.createElement("style"); st.id = "mxlbcss"; st.textContent = LBCSS; document.head.append(st); }
    el.classList.add("lbbox"); let seq = 0;
    const art = (b, at) => { const p = pic && pic(at); if (p) b.prepend(p); };
    const home = back => {
      seq++; el.innerHTML = '<p class="lbask">Di quale gioco?</p><div class="lbg"></div>';
      for (const B of BOARDS) { const b = document.createElement("button"); b.type = "button"; b.className = "lbc " + B[0]; b.innerHTML = `<b>${B[1]}</b>`; art(b, B[0]); b.onclick = () => open(B); el.lastChild.append(b); if (back === B) setTimeout(() => b.focus({ preventScroll: true }), 0); }
    };
    const open = B => {
      el.innerHTML = `<div class="lbh ${B[0]}"><button type="button" class="lbk" aria-label="Tutti i giochi"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>Giochi</button><b>${B[1]}</b></div>${B[2].length > 1 ? `<div class="lbs">${B[2].map(([g, l]) => `<button type="button" data-g="${g}">${l}</button>`).join("")}</div>` : ""}<div class="lbpod" aria-live="polite"></div><p class="lbfoot"></p>`;
      art(el.querySelector(".lbh"), B[0]); const k = el.querySelector(".lbk"); el.querySelector(".lbh").prepend(k); k.onclick = () => home(B); k.focus({ preventScroll: true });
      el.querySelectorAll("[data-g]").forEach(b => b.onclick = () => load(B, b.dataset.g)); load(B, B[2][0][0]);
    };
    const load = async (B, g) => {
      const n = ++seq, out = el.querySelector(".lbpod"), elo = g === "elo" || g === "chesselo";
      el.querySelectorAll("[data-g]").forEach(b => { const on = b.dataset.g === g; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      el.querySelector(".lbfoot").textContent = (elo ? ELO : B[3]) + " Si vedono i primi 10; la μ indica chi usa MILKeX."; out.innerHTML = none("Classifica in arrivo…");
      let rows; const stored = window.MX_NAME();
      try {
        if (elo) {
          const r = await fetch(SCORES.replace(/scores$/, g === "elo" ? "fight/rank" : "chess/rank"), { cache: "no-store" }); if (!r.ok) throw 0; const j = await r.json(), who = ((me && me()) || myName || stored).toLowerCase();
          rows = (j.top || []).map(x => ({ name: x.name, score: +x.elo || 0, mx: x.mx, me: !!who && x.name.toLowerCase() === who }));
        } else {
          const j = g === "mondi" && await window.MX_MONDI_SCORE() || await scoreCall(g, 0, stored || null); if (j.me) myName = String(j.me); const who = String(j.me || (me && me()) || stored).toLowerCase();
          rows = (j.top || []).map(x => ({ name: String(x.login), score: +x.score || 0, mx: x.milkex, me: !!who && String(x.login).toLowerCase() === who }));
        }
      } catch { if (n === seq) { out.innerHTML = none(navigator.onLine === false ? "Senza rete la classifica non si vede. I punteggi fatti adesso ci andranno da soli appena torna." : "Classifica non raggiungibile. Controlla la connessione.") + '<button type="button" class="lbr">Riprova</button>'; out.querySelector(".lbr").onclick = () => load(B, g); } return; }
      if (n !== seq) return;   // nel frattempo si è scelto altro
      out.innerHTML = rows.length ? podium(rows.slice(0, 10), g) : none(elo ? "Ancora nessuna partita online: giocane una per entrare in classifica." : "Ancora nessun punteggio: gioca una partita per entrare in classifica."); podium3(out);
      if (g === "mondi" && window.MX_GAMES && !stored && !ghTok() && mondiVoti()) { const ol = document.createElement("ol"); out.append(ol); window.MX_SCORE_UI(ol, g, mondiVoti(), () => load(B, g)); }   // ha già dei voti ma non un nome
    };
    home();
  };
  // l'esame è sempre fra poco: mezz'ora da adesso, arrotondata per eccesso al quarto d'ora (18:02 → 18:45)
  let EXAM = null;
  function examTime(fresh) {
    if (!EXAM || fresh) { const d = new Date(Date.now() + 30 * 60000); const m = Math.ceil(d.getMinutes() / 15) * 15; d.setMinutes(m, 0, 0);
      EXAM = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
    return EXAM;
  }
  // eliminati: la prima volta nella partita c'è una domanda vero/falso per ripartire
  function lose(why) {
    if (G.over) return;
    if (G.revived) return gameOver();
    G.over = true; G.revived = true;
    setTimeout(() => {
      if (menuN || box.hidden) return; const host = document.createElement("div"); host.className = "mxintro nm"; over.replaceChildren(host);
      window.MX_QUIZ(host, ok => {
        if (menuN || box.hidden) return;   // nel frattempo si è tornati al menu
        if (ok === "restart") return gameOver();   // niente domanda: schermata di fine (bocciato o record) come sempre
        if (!ok) return gameOver();
        over.innerHTML = ""; G.lives = 1; G.bombs = [];
        if (why === "alieni") for (const a of G.aliens) a.y -= 170;
        hud();
        // il gioco resta fermo durante il conto alla rovescia
        window.MX_COUNTDOWN(box, () => { if (!G || box.hidden) return; G.over = false; G.last = 0; G.fx.form = performance.now() + 3000; hud(); });   // qualche secondo di scudo per ripartire tranquilli
      });
    }, 650);
  }
  async function gameOver() {
    G.over = true;
    const best = rec(), isRec = G.score > best;
    if (isRec) { try { localStorage.setItem("milkex.invaders", G.score); } catch { } }
    window.MX_SFX(isRec ? "record" : "nightmare-fine");
    hud();
    const now = new Date(), hh = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    over.innerHTML = `<div class="mxintro">
      <i class="ghost" style="left:6%;top:14%;font-size:30px">∮</i><i class="ghost" style="right:8%;top:10%;font-size:26px;animation-delay:-2s">∇×B</i>
      <i class="ghost" style="left:9%;bottom:16%;font-size:24px;animation-delay:-4s">∂ψ/∂t</i><i class="ghost" style="right:9%;bottom:20%;font-size:28px;animation-delay:-1s">det J</i>
      <div class="clock"><b>${hh}</b> <span>· esame alle ${examTime()}</span></div>
      <h2 class="goth">${isRec ? "Nuovo record" : "Bocciato"}</h2>${DRIP}
      <div class="sub">${isRec ? "l'esame forse si passa" : "ci rivediamo al prossimo appello (con l'orale obbligatorio)"}</div>
      <p><b style="font:700 30px 'Geist Mono',monospace;color:#ffd35c">${G.score}</b> punti · ondata ${G.wave}<br>record personale ${Math.max(best, G.score)}</p>
      <ol id="gTop"><li>classifica in arrivo…</li></ol><button id="gAgain">Gioca ancora</button><small>${mini ? "Premi la casetta in alto a sinistra per chiudere il gioco" : "Premi la casetta in alto a sinistra per tornare alla home"}</small></div>`;
    if (KX()) over.querySelector("#gAgain").before(KX().row("night", KX().earn("night", G.score / 40 + (G.wave - 1) * 4 + G.muu)));
    over.querySelector("#gAgain").onclick = () => { newGame(); };
    window.MX_SCORE_UI(over.querySelector("#gTop"), "nightmare", Math.max(best, G.score));   // sempre il record: anche quelli fatti prima della classifica unica
  }
  const DRIP = `<svg class="drip" viewBox="0 0 300 26" preserveAspectRatio="none"><path d="M0 0H300V4C292 4 290 6 288 12C286 18 282 18 281 12C280 6 276 5 262 5C250 5 247 7 246 16C245 24 239 24 238 16C237 8 232 5 214 5C196 5 194 6 193 9C192 12 188 12 187 9C186 6 180 5 156 5C140 5 137 8 136 20C135 26 129 26 128 20C127 9 122 5 104 5C86 5 83 7 82 11C81 14 77 14 76 11C75 7 70 5 56 5C44 5 41 8 40 14C39 20 33 20 32 14C31 7 26 4 0 4Z" fill="#9e1328"/><path d="M0 0H300V2H0Z" fill="#c8243c"/></svg>`;
  // il menu: l'oggetto del gioco nel laboratorio (milk-lab.js). Senza rete il laboratorio può mancare: allora si gioca subito
  let menuN = null; const viaMenu = () => { if (menuN) { menuN.via(); menuN = null; } };
  function start() {
    over.innerHTML = ""; if (!window.MX_LAB) return newGame(); const esame = examTime(true), vai = { n: "Inizia", pri: 1, k: "go", go: () => newGame() };
    menuN = window.MX_LAB.menu(box, { id: "night", t: "Nightmare before the exam", casse: "night", esci: () => btn.click(), tasti: [vai, { n: "Come si gioca", k: "regole", go: () => menuN.foglio({ t: "Come si gioca", tasti: [vai],
      html: `<p>La notte prima dell'esame i concetti che fanno paura prendono vita e attaccano Mumù, la mucca astronauta, nella sua navicella. Più vai avanti più sono veloci, e dalla terza ondata lanciano gaussiane.</p>
        <h3>Comandi</h3><p>Con il mouse o con il dito la mucca ti segue e spara da sola. Con la tastiera ti muovi con ← e → e spari con Spazio.</p>
        <h3>Aiuti per l'esame</h3><p>Cadono dagli alieni colpiti.</p><div class="chp-el mono">${HELPS.map(h => `<div>${helpSvg(h, 28)}<b>${h.name}</b><p>${h.desc[0].toUpperCase() + h.desc.slice(1)}.</p></div>`).join("")}</div>` }) }],
      testo: () => `L'esame è alle <b>${esame}</b>.`, record: () => rec() ? { t: "Record", v: (+rec()).toLocaleString("it-IT", { useGrouping: "always" }) } : null });
  }
  // MILKeX Mobile: il gioco parte dalla sezione Giochi; il pulsante serve solo per uscire
  if (window.MX_PLAYGROUND) setInterval(() => { btn.style.display = box.hidden ? "none" : ""; }, 400);
  let mini = false;   // aperto da "Gioca nell'attesa": finestra ridotta
  const openNight = () => { if (box.hidden) { mini = !window.MX_PLAYGROUND; btn.click(); } };
  // Quantum Mimì: si carica la prima volta che serve, insieme al disegno di Mimì se la pagina non ce l'ha
  const load = src => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = BASE + src; s.onload = ok; s.onerror = ko; document.body.append(s); });
  // monete, casse e collezione di tutti i giochi: servono anche a Nightmare e al laboratorio, quindi si caricano subito
  let chestP = null; const chest = () => window.MX_CHEST ? Promise.resolve() : chestP || (chestP = Promise.all([window.MX_PX || load("milk-pixel.js")]).then(() => window.MX_BOX3D || load("milk-box3d.js")).then(() => window.MX_CIELI || load("milk-cieli.js")).then(() => load("milk-chest.js")).catch(() => { chestP = null; }));
  chest().then(() => { if (!KX()) return; KX().art.night = (c, it, s) => { if (it.s !== "nave") return; c.fillStyle = "#0b0814"; c.fillRect(0, 0, s, s); c.translate(s / 2, s * .56); c.scale(1.25, 1.25); drawShip(1200, c, 0, 0, 170, it.v); return true; }; });
  // il laboratorio (milk-lab.js) disegna i menu dei giochi
  const lab = () => Promise.all([css1("milk-lab.css"), window.MX_LAB || load("milk-lab.js")]);
  // full: dalla home (schermo intero); senza: nell'attesa, finestra ridotta sopra la pagina
  window.MX_FLAPPY = async full => {
    await chest();
    if (!window.MX_COW) { window.MX_COW_LIB = 1; await load("milk-cow.js").catch(() => { }); }
    if (!window.MX_FLAPPY_OPEN) await load("milk-flappy.js");
    await synced(); await lab();
    window.MX_FLAPPY_OPEN(!full && !window.MX_PLAYGROUND);
  };
  window.MX_SIDEREUS = async () => {
    await chest();
    if (!window.MX_COW) { window.MX_COW_LIB = 1; await load("milk-cow.js").catch(() => { }); }   // la mucca è la stessa degli altri giochi
    await synced();
    await lab();   // il menu comune (milk-lab.js)
    // sfondi in pixel 3D: se il motore non arriva restano quelli disegnati
    for (let i = 0; i < 40 && !window.MX_F3D; i++) await new Promise(r => setTimeout(r, 80));
    if (window.MX_F3D && !window.MX_SID3) await load("milk-sid3d.js").catch(() => { });
    if (!window.MX_SIDLAB) for (const f of ["", "-solidi", "-modelli", "-antico", "-fasi", "-medio", "-moderno", "-ottocento", "-novecento", "-oggi", "-rare"]) await load(`milk-sidlab${f}.js`).catch(() => { });   // gli esperimenti, un file per epoca
    if (!window.MX_SIDEREUS_OPEN) await load("milk-sidereus.js");
    window.MX_SIDEREUS_OPEN();
  };

  window.MX_FIGHT = async () => {
    await lab();
    await chest();
    await synced();
    if (!window.MX_PX) await load("milk-pixel.js");
    if (!window.MX_F3D) await load("milk-fight3d.js");
    if (!window.MX_CORPO) await load("milk-fight-corpo.js");
    if (!window.MX_MUCCA) await load("milk-fight-mucca.js"); if (!window.MX_KFONT) await load("milk-fight-font.js");
    if (!window.MX_ARENA) await load("milk-fight-arena.js");
    if (!window.MX_CINE) await load("milk-fight-cine.js");
    if (!window.MX_FIGHT_OPEN) await load("milk-fight.js");
    window.MX_FIGHT_OPEN();
  };
  window.MX_CHESS = async () => {
    await chest();
    await synced();
    await lab();   // il menu è un tavolo del laboratorio
    if (!window.MX_CHESS_OPEN) await load("milk-chess.js");
    window.MX_CHESS_OPEN();
  };
  window.MX_MUULE = async () => {
    await chest();
    if (!window.MX_COW) { window.MX_COW_LIB = 1; await load("milk-cow.js").catch(() => { }); }
    await synced();
    if (!window.MX_PX) await load("milk-pixel.js");
    await lab(); if (!window.MX_MUULE_OPEN) await load("milk-muule.js");
    window.MX_MUULE_OPEN();
  };

  window.MX_MONDI = async () => {
    await chest();
    if (!window.MX_COW) { window.MX_COW_LIB = 1; await load("milk-cow.js").catch(() => { }); }
    await synced();
    if (!window.MX_PX) await load("milk-pixel.js"); if (!window.MX_F3D) await load("milk-fight3d.js"); if (!window.MX_COW3) await load("milk-cow3d.js");
    await lab(); if (!window.MX_MONDI_SIM) await load("milk-mondi-sim.js"); if (!window.MX_MONDI_L) await load("milk-mondi-livelli.js"); if (!window.MX_MONDI_OPEN) await load("milk-mondi.js");
    window.MX_MONDI_OPEN();
  };

  window.MX_SURV = async () => {
    await lab();
    await chest();
    await synced();
    if (!window.MX_PX) await load("milk-pixel.js");
    if (!window.MX_SURV_OPEN) await load("milk-surv.js");
    window.MX_SURV_OPEN();
  };

  window.MX_KART = async () => {
    await lab();
    await chest();
    await synced();
    if (!window.MX_PX) await load("milk-pixel.js");
    if (!window.MX_KART_ART) await load("milk-kart-art.js");
    if (!window.MX_KART_OPEN) await load("milk-kart.js");
    window.MX_KART_OPEN();
  };

  // MILKeX Games sul computer: lo stesso laboratorio del telefono (milk-lab.js), a tutto schermo
  const css1 = f => document.querySelector(`link[href*="${f}"]`) ? null : new Promise((ok, no) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + f; l.onload = ok; l.onerror = no; document.head.append(l); });
  window.MX_GAMES_OPEN = async () => {
    if (document.querySelector(".mxgm")) return;
    await Promise.all([css1("milk-lab.css"), window.MX_LAB || load("milk-lab.js")]); if (document.querySelector(".mxgm")) return;
    const d = document.createElement("div"), prima = document.activeElement; d.className = "mxgm mxlab"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "MILKeX Games");
    d.innerHTML = `<div class="lab-bar"><button class="lab-ic x" type="button" aria-label="Torna a MILKeX" title="Torna a MILKeX (Esc)">${window.MX_HOME_ICON}</button><h1>MIL<span class="lxk">K</span><span class="lxe">e</span>X Games<small>giochi di fisica per le pause</small></h1><button class="lab-btn tp" type="button">Classifiche</button></div><div class="lab-box"></div><div class="lab-cl" hidden><div></div></div>`;
    const $ = q => d.querySelector(q), tp = $(".tp"), cl = $(".lab-cl"), box = $(".lab-box"), close = back => { d.remove(); removeEventListener("keydown", tasti, true); if (back && prima && prima.focus) prima.focus({ preventScroll: true }); };
    const mostra = on => { cl.hidden = !on; box.hidden = on; $(".lab-striscia").hidden = on; tp.textContent = on ? "Torna ai giochi" : "Classifiche"; if (on) window.MX_BOARD(cl.firstChild, { pic: id => { const g = document.createElement("div"), i = window.MX_LAB.figura(id); g.className = "gpic"; if (i) g.append(i); return g; } }); };
    // sotto a un gioco la stanza resta aperta e ferma: uscendo dal gioco la si ritrova
    const tasti = e => { if (document.documentElement.classList.contains("mxplaying") || document.querySelector(".lab-volo")) return; if (e.key === "Escape") { e.stopPropagation(); if (!cl.hidden) { mostra(false); tp.focus(); } else close(true); } else if (e.key === "Tab") { const q = [...d.querySelectorAll("button")].filter(b => b.offsetParent && !b.disabled), k = q.indexOf(document.activeElement); if (k < 0 || !e.shiftKey && k === q.length - 1 || e.shiftKey && !k) { e.preventDefault(); q[e.shiftKey ? q.length - 1 : 0].focus(); } } };
    d.indietro = () => cl.hidden ? close(true) : mostra(false);
    tp.onclick = () => mostra(!box.hidden); $(".x").onclick = () => close(true); addEventListener("keydown", tasti, true); document.body.append(d); window.MX_LAB.casa(box); $(".lab-ogg")?.focus({ preventScroll: true });
  };
  /* Mimì e Mumù nel mondo della fisica, sul computer: il menu comune e, sotto, il laboratorio da solo (laboratorio.html), senza la home attorno.
     Sta in una cornice perché nella home la mucca vive nel paesaggio dei progetti (milk-scene.js). Sul telefono c'è labScreen, in mobile/app.js */
  let chiudiLab = null;
  if (!window.MX_PLAYGROUND) window.MX_LAB_GO = async () => {
    if (chiudiLab) return; await lab(); await chest(); if (chiudiLab) return;
    const R = document.documentElement, d = document.createElement("div"), f = document.createElement("iframe"); d.className = "mxlb"; d.style.cssText = "position:fixed;inset:0;z-index:8000;background:var(--cream)"; f.title = "Il laboratorio di Mimì e Mumù"; f.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0";
    let M = null, dentro = false, pronta = false; const via = () => { if (M) { M.via(); M = null; } };
    const apri = () => { if (dentro && pronta) { f.contentWindow.MX_ENTRA(); f.contentWindow.focus(); } }, entra = () => { via(); dentro = true; apri(); }, pri = n => ({ n, pri: 1, k: "go", go: entra });
    const menuLab = () => { M = window.MX_LAB.menu(d, { id: "lab", t: "Mimì e Mumù nel mondo della fisica", casse: "lab", esci: fuori, tasti: [pri("Entra"), { n: "Che cosa si può fare", k: "help", go: () => M.foglio({ t: "Che cosa si può fare", html: window.MX_LAB.regole(), tasti: [pri("Entra")] }) }] }); };
    const fuori = () => { if (chiudiLab !== fuori) return; chiudiLab = null; veil(() => { via(); d.remove(); R.classList.remove("mxplaying"); }); };
    // chiamate da laboratorio.html
    d.pronta = () => { pronta = true; apri(); }; d.esci = fuori;
    d.tema = () => { const cambia = () => { settings.theme = settings.theme === "dark" ? "light" : "dark"; saveSettings(); }; window.MX_PIX && MX_PIX.tema ? MX_PIX.tema(cambia, settings.theme !== "dark") : cambia(); };
    // dal laboratorio aperto si torna al suo menu, dal menu si esce
    fuori.indietro = () => { if (!dentro) return false; const w = f.contentWindow; if (w && w.MX_INDIETRO && w.MX_INDIETRO()) return true; dentro = false; menuLab(); return true; };
    chiudiLab = fuori; d.append(f); const carica = () => { if (d.isConnected && !f.src) f.src = BASE + "laboratorio.html"; }; veil(() => {
      document.body.append(d); R.classList.add("mxplaying");
      menuLab();
      window.MX_LAB.dopo(carica);   // a volo finito: caricarsi prima lo farebbe andare a scatti
    });
  };
  // nell'attesa si sceglie il gioco
  function chooser() {
    document.getElementById("mxchoose")?.remove();
    const d = document.createElement("div"); d.id = "mxchoose";
    d.innerHTML = `<div class="mxc"><div class="k">Gioca nell'attesa</div><h3>Quale gioco?</h3>
      <button data-g="f"><b>Quantum <em>Mimì</em></b><span>Mimì vola nel campo quantistico e attraversa le barriere di potenziale per effetto tunnel</span></button>
      <button data-g="n"><b class="gth">Nightmare</b><span>before the exam: difendi Mumù, la mucca astronauta, dai concetti che fanno paura</span></button>
      <button data-g="s"><b>Sidereus Muuncius</b><span>gioco incrementale: la storia della scienza con Mimì e Mumù, dalla preistoria a oggi</span></button>
      <button data-g="k"><b>Muurtal Kombat</b><span>picchiaduro: mucche scienziate, combo e mosse speciali</span></button>
      <button data-g="c"><b>Muu-Chess</b><span>scacchi con effetto tunnel, entanglement e altre otto abilità</span></button>
      <button data-g="u"><b>Muulecole</b><span>144 rompicapo con atomi, prismi, uranio ed entanglement</span></button>
      <button data-g="m"><b>Mimì e Mumù nel Muultiverso</b><span>platform a rompicapi: una mucca quantistica e una astronomica fra gli universi</span></button>
      <button data-g="v"><b>Muurvivor</b><span>sparatutto a ondate contro i concetti di matematica, anche in due</span></button>
      <button data-g="r"><b>Mumù Kart</b><span>corse in kart fra le due fenditure e il buco nero, anche online fino a 10</span></button>
      <button data-g="x" class="no">Annulla</button></div>`;
    d.onclick = e => { const b = e.target.closest("button"); if (!b && e.target !== d) return; d.remove(); if (!b) return;
      if (b.dataset.g === "f") window.MX_FLAPPY(); else if (b.dataset.g === "n") openNight(); else if (b.dataset.g === "s") window.MX_SIDEREUS(); else if (b.dataset.g === "k") window.MX_FIGHT(); else if (b.dataset.g === "c") window.MX_CHESS(); else if (b.dataset.g === "u") window.MX_MUULE(); else if (b.dataset.g === "m") window.MX_MONDI(); else if (b.dataset.g === "v") window.MX_SURV(); else if (b.dataset.g === "r") window.MX_KART(); };
    document.body.append(d);
  }
  window.MX_GAME_OPEN = opts => {
    if (opts && opts.wait) return chooser();
    if (opts && opts.full) { if (box.hidden) { mini = false; btn.click(); } return; }   // dal laboratorio: a tutto schermo
    openNight();
  };
  window.MX_GAME_CLOSE = () => { if (window.MX_CHEST) window.MX_CHEST.close(); if (window.MX_FLAPPY_CLOSE) window.MX_FLAPPY_CLOSE(); if (window.MX_SIDEREUS_CLOSE) window.MX_SIDEREUS_CLOSE(); if (window.MX_FIGHT_CLOSE) window.MX_FIGHT_CLOSE(); if (window.MX_CHESS_CLOSE) window.MX_CHESS_CLOSE(); if (window.MX_MUULE_CLOSE) window.MX_MUULE_CLOSE(); if (window.MX_MONDI_CLOSE) window.MX_MONDI_CLOSE(); if (window.MX_SURV_CLOSE) window.MX_SURV_CLOSE(); if (window.MX_KART_CLOSE) window.MX_KART_CLOSE(); if (chiudiLab) chiudiLab(); if (!box.hidden) btn.click(); };
  // un passo indietro (freccia del telefono, scorrimento su iPad): true se il gioco è andato alla sua schermata precedente, false se era già al menu e quindi si chiude
  window.MX_INDIETRO = () => {
    const L = window.MX_LAB; if (L && L.inVolo() || busy) return true;
    if (window.MX_CHEST && window.MX_CHEST.isOpen()) { window.MX_CHEST.indietro(); return true; }
    if (!document.querySelector(".mdleg")) { const g = [...document.querySelectorAll(".gm")].filter(x => x.getClientRects().length).pop(); if (g && g.indietro && g.indietro()) return true; }
    for (const k of ["FLAPPY", "SIDEREUS", "FIGHT", "CHESS", "MUULE", "MONDI", "SURV", "KART"]) { const f = window["MX_" + k + "_BACK"], r = f && f(); if (r !== undefined) return r; }
    if (chiudiLab) return chiudiLab.indietro();
    if (box.hidden || menuN || mini || !window.MX_LAB) return false;
    box.querySelectorAll(".mxcd").forEach(x => x.remove()); newGame(); G.over = true; start(); return true;
  };
  // mentre si gioca nell'attesa: una pillola in alto dice a che punto è la compilazione e avvisa quando ha finito
  let pill = null;
  window.MX_WAIT_STATUS = (text, done, ok = true) => {
    if (!pill) { pill = document.createElement("div"); pill.className = "mxwait"; document.body.append(pill); }
    if (text == null) { pill.remove(); pill = null; return; }
    pill.className = "mxwait" + (done ? (ok ? " done" : " ko") : "");
    { const l = box.querySelector(".mxhud"); if (l) pill.style.setProperty("--mxwt", (l.getBoundingClientRect().bottom + 6) + "px"); }   // subito sotto le vite
    pill.innerHTML = (done ? "" : "<i></i>") + "<span></span>" + (done ? "<button>Vedi</button>" : "");
    pill.querySelector("span").textContent = text;
    if (done) {
      pill.querySelector("button").onclick = () => { window.MX_GAME_CLOSE(); window.MX_WAIT_STATUS(null); };
      if (!box.hidden) try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch { }
      const me = pill; setTimeout(() => { if (pill === me && box.hidden) window.MX_WAIT_STATUS(null); }, 4000);
    }
  };
  // apertura e chiusura con lo stesso passaggio a pixel delle schermate (milk-veil.js)
  let busy = false;
  const veil = swap => { busy = true; if (!window.MX_PIX) { swap(); busy = false; return; } MX_PIX.swap(swap, "mxveil", () => { busy = false; }); };
  window.MX_VEIL = swap => veil(swap);
  btn.onclick = () => {
    if (box.hidden && !window.MX_LAB && !btn.senza) { lab().catch(() => { btn.senza = true; }).then(() => { if (box.hidden) btn.onclick(); }); return; }
    if (busy) { mini = false; return; }
    const open = box.hidden;
    if (!open && box.contains(document.activeElement)) document.activeElement.blur();
    btn.classList.toggle("on", open); document.documentElement.classList.toggle("mxplaying", open);
    veil(() => {
      box.classList.toggle("mini", open && mini); document.documentElement.classList.toggle("mxmini", open && mini);
      box.hidden = !open; document.documentElement.style.overflow = open && !mini ? "hidden" : "";
      if (!open) { mini = false; viaMenu(); }
      if (open) { night3(); box.querySelector(".mxhome span").textContent = mini ? "Esci" : "Home"; size(); newGame(); G.over = true; start(); requestAnimationFrame(frame); }
    });
  };
  addEventListener("keydown", e => {
    if (box.hidden || !G) return;
    if (e.key === "Escape") { btn.click(); return; }
    G.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true;
    if ([" ", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
  });
  addEventListener("keyup", e => { if (G) G.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
  // la posizione della finestra si misura al tocco, non a ogni movimento (su iPad misurarla di continuo rallentava)
  let boxL = 0;
  box.addEventListener("pointerdown", e => { if (e.target.closest(".mxover>div")) return; boxL = box.getBoundingClientRect().left; G.ptr = e.clientX - boxL; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointermove", e => { if (!G || G.ptr == null) return; const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; G.ptr = (ev.length ? ev[ev.length - 1].clientX : e.clientX) - boxL; }, { passive: true });
  box.addEventListener("pointerup", () => { if (G) G.ptr = null; });
})();
