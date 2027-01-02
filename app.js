// MILKeX Mobile: i PDF dei progetti LaTeX su telefono e tablet, anche con il computer spento.
// Tutto passa da GitHub: i progetti stanno nei repository (privati) e i PDF nel ramo "milkex-pdf".
"use strict";
const GH = "https://api.github.com";
const PDF_BRANCH = "milkex-pdf";
// progetti personali: tutti nel repository unico milkex-progetti, un ramo per progetto (p/<nome>, PDF in pdf/<nome>)
const HUB_NAME = "milkex-progetti";
const pdfRef = p => p.pdfRef || PDF_BRANCH;
// ramo con la barra (p/<nome>): per l'albero dei file serve il commit
const treeRef = async p => p.hub ? (await gh(`/repos/${p.full}/branches/${p.branch}`)).commit.sha : p.branch;
const pk = p => p.hub ? p.full + "@" + p.branch : p.full;   // chiave del progetto (nel repository unico non basta il nome)
const WF = "milkex.yml";
// intermediario per «Accedi con GitHub» (Cloudflare Worker, codice in auth-worker/worker.js); vuoto = pulsante nascosto
const AUTH_URL = "https://milkex-auth.gabrieletucci05.workers.dev";
const TEXT = /\.(tex|bib|sty|cls|txt|md|bst|def|cfg)$/i;
const LETTORE = ROOT + "vendor/pdfjs/pdf.worker.min.js";
if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = LETTORE;   // MILKeX Games non carica il lettore PDF
// il motore del lettore si legge qui e si avvia dalla memoria: avviato dal suo indirizzo, con una rete che non risponde resterebbe in attesa anche se è già salvato
let motore = null;
const lettore = () => motore = motore || fetch(LETTORE).then(async r => { if (!r.ok) throw 0; pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: "text/javascript" })); }).catch(() => { motore = null; });

// Il pittore: le pagine del PDF si disegnano in un worker, così chi scorre non aspetta mai un disegno.
// Dentro c'è lo stesso pdf.js, con le lettere tracciate come forme (nel worker i font del documento non servono).
// Dove non si può (Safari vecchi) o se non parte, si disegna nella pagina come prima.
const PITTORE = `const nuovo=(w,h)=>{const canvas=new OffscreenCanvas(Math.max(1,w),Math.max(1,h));return{canvas,context:canvas.getContext("2d")}};
const tele={create:nuovo,reset(c,w,h){c.canvas.width=Math.max(1,w);c.canvas.height=Math.max(1,h)},destroy(c){c.canvas.width=c.canvas.height=0;c.canvas=c.context=null}};
const filtri={addFilter:()=>"none",addHCMFilter:()=>"none",addHighlightHCMFilter:()=>"none",destroy(){}};
let doc=null,ora=null,via=new Set();const ch=new MessageChannel();let poi=null;ch.port1.onmessage=()=>{const f=poi;poi=null;f&&f()};
let coda=Promise.resolve();onmessage=e=>{const m=e.data;if(m.t==="via"){via.add(m.id);if(ora&&ora.id===m.id)ora.r.cancel()}else if(m.t==="apri"||m.n)coda=coda.then(()=>lavora(m))};
const lavora=async m=>{
if(m.t==="apri"){try{doc=await pdfjsLib.getDocument({data:m.data,disableFontFace:true,isEvalSupported:false,canvasFactory:tele,filterFactory:filtri}).promise;postMessage({t:"pronto"})}catch(x){postMessage({t:"rotto",e:String(x)})}return}
let c=null;try{const p=await doc.getPage(m.n),v=p.getViewport({scale:1}),vp=p.getViewport({scale:m.w/v.width});if(via.has(m.id))throw 0;
c=new OffscreenCanvas(Math.floor(vp.width+.01),Math.floor(vp.height+.01));const r=p.render({canvasContext:c.getContext("2d",{alpha:false}),viewport:vp});ora={id:m.id,r};r.onContinue=f=>{poi=f;ch.port2.postMessage(0)};
await r.promise;p.cleanup();let b=null;
if(m.mini){let k=c;if(c.width>600){k=new OffscreenCanvas(560,Math.round(560*c.height/c.width));const x=k.getContext("2d",{alpha:false});x.imageSmoothingQuality="high";x.drawImage(c,0,0,k.width,k.height)}b=await k.convertToBlob({type:"image/jpeg",quality:.72})}
const bmp=m.solo?null:c.transferToImageBitmap();postMessage({id:m.id,b,bmp},bmp?[bmp]:[])}
catch(x){postMessage({id:m.id,no:via.has(m.id)?"via":String(x)})}finally{ora=null;via.delete(m.id);if(c)c.width=c.height=0}};`;
let pittoreUrl = null, pittoreNo = !(window.Worker && window.OffscreenCanvas && window.ImageBitmapRenderingContext && OffscreenCanvas.prototype.convertToBlob);
async function pittore(dati) {
  if (pittoreNo || dati.byteLength > 4e7) return null;   // i PDF enormi resterebbero in memoria due volte
  try {
    pittoreUrl = pittoreUrl || (async () => URL.createObjectURL(new Blob([...(await Promise.all(["pdf.min.js", "pdf.worker.min.js"].map(async f => { const r = await fetch(ROOT + "vendor/pdfjs/" + f); if (!r.ok) throw 0; return r.text(); }))).flatMap(t => [t, "\n;"]), PITTORE], { type: "text/javascript" })))();
    const w = new Worker(await pittoreUrl), att = new Map(); let id = 0;
    const chiudi = () => { w.terminate(); att.forEach(a => a.ko(Object.assign(new Error("chiuso"), { name: "RenderingCancelledException" }))); att.clear(); };
    await new Promise((ok, ko) => {
      const t = setTimeout(() => ko(new Error("tempo")), 15000);
      w.onerror = ko;
      w.onmessage = ({ data: m }) => {
        if (m.t) { clearTimeout(t); return m.t === "pronto" ? ok() : ko(new Error(m.e)); }
        const a = att.get(m.id); att.delete(m.id); if (!a) return m.bmp?.close();
        m.no ? a.ko(m.no === "via" ? Object.assign(new Error("annullato"), { name: "RenderingCancelledException" }) : new Error(m.no)) : a.ok(m);
      };
      const d = new Uint8Array(dati.slice(0)); w.postMessage({ t: "apri", data: d }, [d.buffer]);
    }).catch(e => { chiudi(); throw e; });
    return { chiudi, fai: o => { const n = ++id; return { promise: new Promise((ok, ko) => { att.set(n, { ok, ko }); w.postMessage({ ...o, id: n }); }), cancel: () => w.postMessage({ t: "via", id: n }) }; } };
  } catch { pittoreNo = true; pittoreUrl = null; return null; }
}

// ---------------------------------------------------------------- piccoli aiuti
const $ = (s, r = document) => r.querySelector(s);
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e[k] = v; else if (k === "html") e.innerHTML = v; else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
const icon = n => { const t = document.createElement("span"); t.innerHTML = ic(n); return t.firstChild; };
const backIcon = () => { const s = icon("right"); s.style.transform = "rotate(180deg)"; return s; };
// MILKeX Games sta sullo stesso sito di MILKeX Mobile: l'accesso ai giochi ha chiavi sue, così uno non scollega l'altro
const TK = window.MX_GAMES ? "gtoken" : "token", MEK = window.MX_GAMES ? "gme" : "me";
const MOB = !window.MX_GAMES;   // MILKeX Mobile: comandi sotto il pollice e fogli come sul computer (MILKeX Games resta com'è)
const store = {
  get(k, d = null) { try { const v = localStorage.getItem("mx." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { v == null ? localStorage.removeItem("mx." + k) : localStorage.setItem("mx." + k, JSON.stringify(v)); } catch { } },
};
function toast(msg, ms = 2600) {
  document.querySelectorAll(".toast2").forEach(t => t.remove());
  const t = h("div", { class: "toast2" }, msg); document.body.append(t);
  setTimeout(() => { t.style.transition = "opacity .3s"; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, ms);
}
const ago = t => {
  if (!t) return "";
  const s = (Date.now() / 1000 - t) | 0;
  if (s < 60) return "adesso";
  if (s < 3600) return `${(s / 60) | 0} min fa`;
  if (s < 86400) return `${(s / 3600) | 0} h fa`;
  const d = new Date(t * 1000);
  return d.toLocaleDateString("it-IT", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
};
// un errore senza risposta del server è la rete che manca: lo si dice così, non con le parole del browser
const noNet = e => e instanceof TypeError || !navigator.onLine;
const why = e => MOB && noNet(e) ? "manca la rete" : e.message;
const b64utf8 = s => { const b = new TextEncoder().encode(s); let r = ""; for (let i = 0; i < b.length; i += 0x8000) r += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(r); };
const utf8b64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), c => c.charCodeAt(0)));
const enc = p => p.split("/").map(encodeURIComponent).join("/");

// logo animato (lo stesso dell'avvio di MILKeX)
function logo(cls = "") {
  const src = $("#splash svg") || $("#logoTpl svg");
  const s = src.cloneNode(true); s.setAttribute("class", cls); s.removeAttribute("style");
  // id univoci, altrimenti più copie del logo si rubano sfumature e maschere
  const n = (logo.n = (logo.n || 0) + 1);
  s.innerHTML = s.innerHTML.replace(/\b(mx[gmr])\b/g, "$1" + n);
  return s;
}

// ---------------------------------------------------------------- GitHub
const PK = "gpass";   // MILKeX Games: il permesso rilasciato dal server di MILKeX al posto della chiave di GitHub
const token = () => window.MX_GAMES && store.get(PK) || store.get(TK);
async function gh(path, opt = {}) {
  // GitHub che non risponde (VPN, rete che va e viene): dopo 20 secondi vale come «manca la rete», invece di aspettare per sempre. I PDF e i salvataggi no: possono metterci di più
  const stop = opt.raw && !opt.attesa || opt.method && opt.method !== "GET" ? null : new AbortController(), scade = stop && setTimeout(() => stop.abort(), opt.attesa || 20000);
  try { return await ghVai(path, opt, stop); }
  catch (e) { throw stop && stop.signal.aborted ? new TypeError("GitHub non risponde") : e; }
  finally { clearTimeout(scade); }
}
async function ghVai(path, opt, stop) {
  const r = await fetch(path.startsWith("http") ? path : GH + path, {
    method: opt.method || "GET", cache: "no-store",
    headers: { Authorization: "Bearer " + token(), Accept: opt.accept || "application/vnd.github+json", ...(opt.body ? { "Content-Type": "application/json" } : {}) },
    body: opt.body ? JSON.stringify(opt.body) : undefined, signal: stop ? stop.signal : undefined,
  });
  if (r.status === 401) { store.set(TK, null); store.set(MEK, null); throw Object.assign(new Error(window.MX_GAMES ? "L'accesso a GitHub è scaduto: rientra con GitHub dalle impostazioni." : "L'accesso a GitHub è scaduto: ricollega il telefono dal computer."), { auth: true }); }
  if (opt.raw) return r;
  if (r.status === 204) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.message || "GitHub ha risposto " + r.status), { status: r.status });
  return j;
}
const isLatex = r => (r.language || "").toLowerCase() === "tex" || /progetto latex|milkex/i.test(r.description || "") && !/^milkex(-[a-z]+)?$/i.test(r.name);

// MILKeX Games: il permesso si chiede dopo l'accesso e si rinnova da solo, al massimo una volta a settimana.
// L'accesso si toglie soltanto se il server lo rifiuta due volte di fila: senza rete, o con GitHub fermo, resta dov'è
let rinnovo = null;
function permesso(forza) {
  if (rinnovo) return rinnovo;
  if (!token() || !forza && store.get(PK) && Date.now() - (store.get("gpassat") || 0) < 7 * 864e5) return Promise.resolve(true);
  rinnovo = (async () => {
    for (let i = 0; ; i++) {
      const r = await fetch(AUTH_URL + "/pass", { headers: { Authorization: "Bearer " + token() }, cache: "no-store" }), j = await r.json().catch(() => ({}));
      if (r.ok && j.pass) { store.set(PK, j.pass); store.set("gpassat", Date.now()); store.set(TK, null); store.set("gperso", null); store.set(MEK, { ...store.get(MEK), login: j.login, name: j.login }); return true; }
      if (r.status !== 401) throw new TypeError(j.error || "server non raggiungibile");
      if (i) { fuori(); throw Object.assign(new Error(j.error || "accesso non valido"), { auth: true }); }
      await new Promise(k => setTimeout(k, 2500));
    }
  })().finally(() => { rinnovo = null; dispatchEvent(new Event("mxconto")); });
  return rinnovo;
}
// accesso perso senza volerlo: ci si ricorda di chi era, così la stanza dei giochi lo dice
function fuori() { store.set("gperso", (store.get(MEK) || {}).login || "1"); for (const k of [PK, TK, MEK, "gpassat"]) store.set(k, null); }
const entraGitHub = () => { location.href = AUTH_URL + "/login?r=" + encodeURIComponent(location.origin + location.pathname); };

async function loadMe() {
  const me = await gh("/user", { attesa: 12000 });
  // come sul computer: MILKeX è solo per gli account invitati al repository delle versioni
  try {
    await gh("/repos/GabryTucci/MILKeX-app");
  }
  catch (e) { if (e.status === 404 || e.status === 403) { store.set(TK, null); throw Object.assign(new Error(`L'account GitHub ${me.login} non è invitato a MILKeX: chiedi al proprietario di aggiungerti.`), { auth: true }); } }
  store.set(MEK, { login: me.login, name: me.name || me.login, avatar: me.avatar_url });
  return me;
}
// PDF appena compilati da qui: GitHub può restituire per un po' le informazioni vecchie, quindi si ricordano
function rememberPdf(full, info) { const f = store.get("fresh") || {}; f[full] = info; store.set("fresh", f); }
function withFresh(p) {
  const f = (store.get("fresh") || {})[pk(p)];
  return f && (!p.info || (f.compiledAt || 0) > (p.info.compiledAt || 0)) ? { ...p, info: f } : p;
}
const when = t => {
  if (!t) return "";
  const d = new Date(t * 1000);
  return d.toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" }) + " alle " + d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
};
async function listProjects() {
  // se la rete cade a metà elenco restano le informazioni di prima: senza, i PDF già salvati non si aprirebbero più
  const noti = store.get("projects") || [], prima = k => (noti.find(p => pk(p) === k) || {}).info || null;
  let repos = [];
  for (let p = 1; p < 6; p++) {
    const page = await gh(`/user/repos?per_page=100&page=${p}&sort=pushed&affiliation=owner,collaborator,organization_member`);
    repos = repos.concat(page); if (page.length < 100) break;
  }
  repos = repos.filter(r => !/^milkex(-[a-z]+)?$/i.test(r.name) || r.name.toLowerCase() === HUB_NAME);
  const me = store.get(MEK) || {};
  const hubs = repos.filter(r => r.name.toLowerCase() === HUB_NAME && r.owner.login === me.login);
  repos = repos.filter(r => !hubs.includes(r));
  // un progetto ha il PDF se esiste il ramo milkex-pdf: lo leggiamo (piccolo milkex.json)
  const out = await Promise.all(repos.map(async r => {
    let info = null;
    try {
      const res = await gh(`/repos/${r.full_name}/contents/milkex.json?ref=${PDF_BRANCH}`, { accept: "application/vnd.github.raw", raw: true });
      if (res.ok) info = await res.json();
    } catch { info = prima(r.full_name); }
    return { full: r.full_name, name: r.name, owner: r.owner.login, branch: r.default_branch, pushed: r.pushed_at, latex: isLatex(r) || !!info, info,
      perm: r.permissions || {} };
  }));
  // repository unico: ogni ramo p/<nome> è un progetto
  for (const r of hubs) {
    let brs = [];
    for (let pg = 1; pg < 6; pg++) {
      const page = await gh(`/repos/${r.full_name}/branches?per_page=100&page=${pg}`);
      brs = brs.concat(page); if (page.length < 100) break;
    }
    const names = new Set(brs.map(b => b.name));
    out.push(...await Promise.all(brs.filter(b => b.name.startsWith("p/")).map(async b => {
      const slug = b.name.slice(2), ref = "pdf/" + slug;
      let info = null;
      if (names.has(ref)) try {
        const res = await gh(`/repos/${r.full_name}/contents/milkex.json?ref=${encodeURIComponent(ref)}`, { accept: "application/vnd.github.raw", raw: true });
        if (res.ok) info = await res.json();
      } catch { info = prima(r.full_name + "@" + b.name); }
      return { full: r.full_name, name: info?.name || slug.replace(/-[0-9a-f]{6}$/, ""), owner: r.owner.login, branch: b.name, defBranch: r.default_branch,
        pdfRef: ref, hub: true, pushed: r.pushed_at, latex: true, info, perm: r.permissions || {} };
    })));
  }
  // lo stesso progetto può stare sia nel repository unico (ramo vecchio) sia in un suo repository: si tiene una copia sola,
  // quella del repository (riconosciuta dall'id del progetto o, per i PDF più vecchi, dal nome), altrimenti la più recente
  const key = p => p.info?.id || (p.owner + "/" + (p.info?.name || p.name)).toLowerCase();
  // progetti tolti da MILKeX sul computer: elenco nascosti.json nel repository unico
  let hidden = new Set();
  for (const r of hubs) try {
    const res = await gh(`/repos/${r.full_name}/contents/nascosti.json`, { accept: "application/vnd.github.raw", raw: true });
    if (res.ok) hidden = new Set((await res.json()).map(s => String(s).toLowerCase()));
  } catch { }
  const isHidden = p => hidden.has(p.full.toLowerCase()) || (p.hub && hidden.has((p.full + "#" + p.branch.slice(2)).toLowerCase()));
  const best = new Map();
  for (const p of out.filter(p => p.latex && !isHidden(p))) {
    const k = key(p), o = best.get(k);
    const t = x => x.info?.compiledAt || Date.parse(x.pushed || 0) / 1000 || 0;
    if (!o || (o.hub && !p.hub) || (o.hub === p.hub && t(p) > t(o))) best.set(k, p);
  }
  const list = [...best.values()].map(withFresh);
  store.set("projects", list);
  return list;
}

// cache dei PDF per la consultazione senza rete
async function pdfCache() { try { return await caches.open("milkex-pdf"); } catch { return null; } }
async function getPdf(p, fresh) {
  const key = new Request(location.origin + "/__pdf/" + pk(p) + "/" + encodeURIComponent(p.info.pdf));
  const c = await pdfCache(), info = p.info, copia = c && await c.match(key);
  const saved = store.get("pdfAt:" + pk(p) + "/" + p.info.pdf);
  if (copia && !fresh && saved && saved >= info.compiledAt) return { data: await copia.arrayBuffer(), cached: true };
  if (copia && !navigator.onLine) return { data: await copia.arrayBuffer(), cached: true, offline: true };
  try {
    const r = await gh(`/repos/${p.full}/contents/${enc(info.pdf)}?ref=${encodeURIComponent(pdfRef(p))}`, { accept: "application/vnd.github.raw", raw: true, ...(copia ? { attesa: 8000 } : {}) });   // con una copia pronta non si aspetta una rete che non risponde
    if (!r.ok) throw new Error("PDF non trovato (" + r.status + ")");
    const data = await r.arrayBuffer();
    let pieno = false;
    if (c && token()) try { await c.put(key, new Response(data.slice(0), { headers: { "Content-Type": "application/pdf" } })); store.set("pdfAt:" + pk(p) + "/" + p.info.pdf, info.compiledAt); } catch { pieno = true; }
    return { data, pieno };
  } catch (e) {
    if (copia && !e.auth) return { data: await copia.arrayBuffer(), cached: true, offline: true };
    throw e;
  }
}
// PDF sempre sul dispositivo: dopo ogni elenco aggiornato si scaricano, uno alla volta, quelli nuovi o ricompilati, con riepiloghi ed esercizi
const tieni = () => store.get("offline") !== false;
const pdfDi = p => p.info ? [p.info.pdf, p.info.summaries, p.info.exercises].filter(Boolean) : [];
async function salvati() {   // i PDF già qui, come "progetto/file"
  const c = await pdfCache(), out = new Set();
  if (c) for (const r of await c.keys()) out.add(decodeURIComponent(new URL(r.url).pathname.replace(/^\/__pdf\//, "")));
  return out;
}
const scarico = { via: false, n: 0, tot: 0, pieno: false, dillo: null };   // dillo: chi mostra a che punto è
async function tieniPdf(projects) {
  if (scarico.via || !tieni() || !token()) return;
  const con = navigator.connection; if (con && (con.saveData || con.type === "cellular")) return;   // dove il telefono lo dice, niente rete a consumo
  scarico.via = true; scarico.pieno = false;
  try {
    const qui = await salvati(), da = [];
    for (const p of projects) for (const pdf of pdfDi(p)) if (!qui.has(pk(p) + "/" + pdf) || !((store.get("pdfAt:" + pk(p) + "/" + pdf) || 0) >= p.info.compiledAt)) da.push({ ...p, info: { ...p.info, pdf } });
    scarico.n = 0; scarico.tot = da.length; if (!da.length) return;
    navigator.storage?.persist?.().catch(() => { });
    for (const p of da) {
      if (!tieni() || !token()) break;
      scarico.n++; scarico.dillo?.();
      try { if ((await getPdf(p, true)).pieno) { scarico.pieno = true; break; } }
      catch (e) { if (e.auth || noNet(e)) break; }   // un PDF che non c'è non ferma gli altri
    }
  } catch { } finally { scarico.via = false; scarico.dillo?.(); }
}
// l'app stessa deve aprirsi senza rete già dalla prima volta: i suoi file, compreso il lettore dei PDF che altrimenti arriva solo aprendone uno
async function tieniApp() {
  try {
    await navigator.serviceWorker.ready;
    const c = await caches.open("milkex-mobile-shell"), qui = location.origin;
    const file = new Set([location.origin + location.pathname, new URL(LETTORE, location.href).href, ...performance.getEntriesByType("resource").map(e => e.name).filter(u => u.startsWith(qui) && !u.includes("/__pdf/"))]);
    for (const u of file) if (!await c.match(u, { ignoreSearch: true })) await c.add(u).catch(() => { });
  } catch { }
}

// MILKeX Games: tutti i giochi sul dispositivo, per giocare senza rete anche a quelli mai aperti. L'elenco (offline.json, da pubblica.py) ha
// l'impronta di ogni file: si scaricano solo quelli cambiati, e il pacco vale solo quando è completo (lo legge sw.js)
const PACCO = "milkex-games-", FINITO = "__finito", giochi = { via: false, n: 0, tot: 0, stato: "" };   // stato: "" non si sa, "via", "pronti", "no", "pieno", "risparmio"
const giochiDi = (s, n = 0, tot = 0) => { Object.assign(giochi, { stato: s, n, tot }); dispatchEvent(new Event("mxconto")); };
const impronta = async b => { const t = new TextEncoder().encode("blob " + b.byteLength + "\0"), u = new Uint8Array(t.length + b.byteLength); u.set(t); u.set(new Uint8Array(b), t.length); return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1", u)), x => x.toString(16).padStart(2, "0")).join(""); };
async function tieniGiochi(forza) {
  if (giochi.via || !("caches" in window) || !navigator.serviceWorker || !crypto.subtle) return;
  giochi.via = true; const url = f => new URL(f, location.origin + location.pathname.replace(/[^/]*$/, "")).href;
  try {
    const pacchi = (await caches.keys()).filter(k => k.startsWith(PACCO)), finiti = [];
    for (const k of pacchi) if (await (await caches.open(k)).match(url(FINITO))) finiti.push(k);
    if (finiti.length) giochiDi("pronti");
    let L; try { const r = await fetch(url("offline.json") + "?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw 0; L = await r.json(); } catch { if (!finiti.length) giochiDi("no"); return; }
    const nome = PACCO + L.v, butta = async () => { for (const k of pacchi) if (k !== nome) await caches.delete(k); };
    if (finiti.includes(nome)) return void await butta();
    if (!forza && !finiti.length && navigator.connection?.saveData) return giochiDi("risparmio");
    await navigator.serviceWorker.ready; navigator.storage?.persist?.().catch(() => { });
    const c = await caches.open(nome), vecchio = finiti.length ? await caches.open(finiti[0]) : null, file = Object.entries(L.f); let i = 0, fatti = 0, male = null;
    const dice = () => { if (!finiti.length) giochiDi("via", fatti, file.length); }; dice();
    const gioca = () => document.documentElement.classList.contains("mxplaying"), uno = async ([f, h]) => {
      const u = url(f); if ((await c.match(u))?.headers.get("x-mx") === h) return;
      const v = vecchio && await vecchio.match(u); if (v && v.headers.get("x-mx") === h) return c.put(u, v);
      const r = await fetch(u + "?h=" + h.slice(0, 8), { cache: "no-store" }); if (!r.ok) throw new Error(f + " " + r.status);
      const b = await r.arrayBuffer(); if (await impronta(b) !== h) throw new Error(f + " di un'altra versione");
      await c.put(u, new Response(b, { headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream", "x-mx": h } }));
    };
    await Promise.all([0, 1, 2, 3, 4, 5].map(async k => { while (i < file.length && !male) {
      if (gioca()) { if (k) { await new Promise(r => setTimeout(r, 1000)); continue; } await new Promise(r => setTimeout(r, 60)); }   // durante una partita un file alla volta, con calma
      const x = file[i++]; try { await uno(x); fatti++; if (!(fatti % 20)) dice(); } catch (e) { male = male || e; }
    } }));
    if (male) throw male;
    await c.put(url(FINITO), new Response(L.v)); await butta();
    // le copie sparse dei giochi non servono più
    const s = await caches.open("milkex-mobile-shell"); for (const k of await s.keys()) if (k.url.startsWith(url("./"))) await s.delete(k);
    giochiDi("pronti");
  } catch (e) { if (giochi.stato !== "pronti") giochiDi(e.name === "QuotaExceededError" ? "pieno" : "no"); } finally { giochi.via = false; }
}
if (window.MX_GAMES) {
  addEventListener("online", () => setTimeout(tieniGiochi, 4000)); setInterval(() => { if (!document.hidden && navigator.onLine && ["no", "via"].includes(giochi.stato)) tieniGiochi(); }, 120000);
  addEventListener("mxrete", e => { const { progressi, punti } = e.detail; dispatchEvent(new Event("mxconto")); if (punti || progressi) toast(punti ? "Di nuovo in rete: " + (progressi ? "progressi e " : "") + (punti > 1 ? "punteggi caricati" : "punteggio caricato") : "Di nuovo in rete: progressi caricati", 3200); });
}
// nelle impostazioni: se i giochi si aprono anche senza rete
function offlineBox() {
  const p = h("p", { role: "status" }), b = h("button", { class: "cta ghost", type: "button", onclick: () => tieniGiochi(true) }, "Salva i giochi adesso"), box = h("div", { class: "gacct", style: "margin-bottom:1.1rem" }, h("b", {}, "Giocare senza rete"), p, b);
  const di = () => { if (di.visto && !box.isConnected) return removeEventListener("mxconto", di); di.visto = di.visto || box.isConnected; const s = giochi.stato, q = window.MX_CODA ? window.MX_CODA() : 0;
    p.textContent = (s === "pronti" ? "Tutti i giochi sono salvati qui: si aprono anche senza rete." : s === "via" ? `Sto salvando i giochi: ${Math.round(100 * giochi.n / (giochi.tot || 1))}%.` : s === "pieno" ? "Non c'è abbastanza spazio sul dispositivo per salvare i giochi." : s === "risparmio" ? "Il risparmio dati è attivo, quindi i giochi non si salvano da soli. Sono circa 12 MB." : !s ? "Controllo i giochi salvati…" : "I giochi non sono ancora tutti salvati: tieni aperta questa pagina con la rete per un minuto.")
      + (q ? ` In attesa della rete: ${q === 1 ? "un punteggio" : q + " punteggi"} per le classifiche.` : " Progressi e record fatti senza rete si caricano da soli quando torna."); b.hidden = s === "pronti" || s === "via" || !s; };
  di(); addEventListener("mxconto", di); if (!giochi.stato) tieniGiochi(); return box;
}

// ---------------------------------------------------------------- schermate
let current = null;
const stack = [];
// In MILKeX Mobile si passa da una schermata all'altra dietro alla stessa tenda di latte dei giochi: la schermata nuova si prepara
// sotto, invisibile, mentre la tenda scende, e quella vecchia si toglie a tenda chiusa. visto: il gesto «indietro» l'ha già animato il telefono
let coperte = null, visto = false;
function show(screen, back = false, tenda = false) {
  const app = $("#app"), old = current;
  old?.leaving?.();
  current = screen; app.append(screen);
  if (tenda && MOB && old && window.MX_PIX) {
    if (visto || MX_PIX.ferma()) return old.remove();
    screen.classList.add("sotto", "tesa"); old.classList.add("via");
    if (coperte) { coperte.push(old); if (old.classList.contains("sotto")) old.remove(); return; }   // un altro passaggio mentre la tenda scende: vale l'ultimo
    coperte = [old];
    return MX_PIX.swap(() => { const v = coperte; coperte = null; v.forEach(x => x.remove()); current?.classList.remove("sotto"); }, false, null, 800);   // un PDF si apre a tenda chiusa, finché si disegna
  }
  screen.classList.add(back ? "back-enter" : "enter");
  if (old) { old.classList.add(back ? "back-leave" : "leave"); setTimeout(() => old.remove(), 320); }
  setTimeout(() => screen.classList.remove("enter", "back-enter"), 420);
}
function go(make) {
  if (closing) return popChain.then(() => go(make));   // prima si toglie dalla cronologia la voce del foglio appena chiuso
  stack.push(make); show(make(), false, true); scorta = 0; history.pushState({ d: stack.length }, "");
}
function goBack() { if (stack.length > 1) { stack.pop(); show(stack[stack.length - 1](), true, true); } }
// Pannelli aperti (fogli e guida): ognuno ha una voce nella cronologia, così la freccia del telefono chiude quello e non la schermata.
// Se il pannello si chiude con un tasto la voce si toglie, e solo dopo chi aspettava la risposta va avanti.
const layers = [];
let closing = 0, popWait = null, popChain = Promise.resolve();
function openLayer(close, kill) {
  const L = { close, kill, pushed: false };
  const push = () => { if (layers.includes(L)) { L.pushed = true; history.pushState({ sheet: 1, d: stack.length }, ""); } };
  layers.push(L); closing ? popChain = popChain.then(push) : push();
  if (MOB) $("#app").inert = true;
  return L;
}
function closeLayer(L, popped) {   // popped: la voce l'ha già tolta la freccia
  const i = layers.indexOf(L); if (i < 0) return Promise.resolve();
  layers.splice(i, 1);
  if (MOB && !layers.length) $("#app").inert = false;
  if (popped) return Promise.resolve();
  closing++;
  return popChain = popChain.then(() => L.pushed && history.state?.sheet ? new Promise(ok => {
    popWait = ok; history.back(); setTimeout(() => { if (popWait === ok) { popWait = null; ok(); } }, 1000);
  }) : null).then(() => { closing--; });
}
const closeSheet = v => layers[layers.length - 1]?.close(v);
// un gioco aperto ha la sua voce nella cronologia: la freccia del telefono lo chiude e torna dove eri (senza uscire dal sito)
// Dentro un gioco, il laboratorio e il Test la freccia va alla schermata prima (MX_INDIETRO, scr.onBack) e serve un'altra voce per la freccia dopo.
// Android salta le voci aggiunte senza un tocco, quindi se ne tiene qualcuna di scorta, aggiunta mentre si tocca: gameN nei giochi, scorta nelle schermate con scr.scorta
let gameN = 0, scorta = 0, skipPop = false, uscendo = false;
const gioca = () => document.documentElement.classList.contains("mxplaying");
new MutationObserver(() => {
  if (gioca() && !gameN) { gameN = 1; history.pushState({ game: 1, d: stack.length }, ""); }
  else if (!gioca() && gameN) { gameN = 0; const n = history.state?.game; if (n) { skipPop = true; history.go(-n); } }   // chiuso dalla casetta: togli le voci
}).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
for (const t of ["pointerup", "click"]) addEventListener(t, () => setTimeout(() => {
  if (layers.length || closing || skipPop || popWait || uscendo) return;
  if (gioca()) { if (gameN && gameN < 4 && history.state?.game === gameN) history.pushState({ game: ++gameN, d: stack.length }, ""); }
  else if (!gameN && current?.scorta && scorta < 3 && history.state?.d === stack.length && (history.state.res || 0) === scorta) history.pushState({ d: stack.length, res: ++scorta }, "");
}, 0), true);
addEventListener("popstate", e => {
  visto = !!e.hasUAVisualTransition; setTimeout(() => { visto = false; }, 0);
  if (skipPop) { skipPop = false; return; }
  if (popWait) { const ok = popWait; popWait = null; return ok(); }
  if (layers.length) return layers[layers.length - 1].close(null, true);
  const st = history.state, d = st?.d || 0;
  if (window.MX_GAME_CLOSE && gioca()) {
    const n = st?.game || 0; if (n > gameN) { skipPop = true; return history.go(gameN - n); }   // «avanti»: non c'è niente
    gameN = n;
    if (!window.MX_INDIETRO?.()) window.MX_LAB?.torna ? MX_LAB.torna(window.MX_GAME_CLOSE) : window.MX_GAME_CLOSE();
    else if (!gameN) { gameN = 1; history.pushState({ game: 1, d: stack.length }, ""); }
    return;
  }
  // «avanti» verso un foglio chiuso, un gioco chiuso o una schermata che non c'è più: si resta dove si è
  if (st && (st.sheet || st.game || d > Math.max(1, stack.length) || d === stack.length && (st.res || 0) > scorta)) { skipPop = true; return history.back(); }
  // finestre e ricerca aperte sopra al PDF: la freccia chiude quelle
  const sopra = () => { const f = $("#mxhl-sheet"), c = current?.querySelector(".findbar:not([hidden]) .fnav:last-child"); if (f) { f.click(); if (f.isConnected) f.remove(); } else if (c) c.click(); return !!(f || c); };
  // la schermata ha gestito lei la freccia (quiz in corso, laboratorio aperto, modifiche non salvate)
  if (!uscendo && (sopra() || current?.onBack?.())) { if (d === stack.length) scorta = st.res || 0; else { scorta = 0; history.pushState({ d: stack.length }, ""); } return; }
  if (d && d === stack.length) { if (current?.scorta) { uscendo = true; history.go(-1 - (st.res || 0)); } return; }   // si esce davvero: via anche le voci di scorta
  uscendo = false; scorta = st?.res || 0;
  while (d && stack.length - 1 > d) stack.pop();
  window.MX_LAB?.torna ? MX_LAB.torna(goBack) : goBack();   // dal menu del laboratorio si torna alla stanza con lo zoom
});

// Ordine dei tasti in MILKeX Mobile: a sinistra Annulla o Chiudi, a destra la conferma; "far" sta staccato all'estrema sinistra, "danger" toglie qualcosa.
let sheetN = 0;
// Il foglio si chiude anche tirandolo giù dai puntini o dal titolo: segue il dito, e se si lascia prima di un quarto dell'altezza, senza slancio, torna su
function tendina(sh, back, zone, chiudi) {
  let y0 = 0, y = 0, v = 0, t = 0, id = null;
  const giu = e => { if (id !== null || e.button || e.target.closest("button,a,input") || sh.classList.contains("out")) return; id = e.pointerId; y0 = e.clientY; y = v = 0; t = e.timeStamp; e.currentTarget.setPointerCapture(id); sh.style.animation = back.style.animation = "none"; sh.style.transition = back.style.transition = "none"; };
  const muovi = e => { if (e.pointerId !== id) return; const n = e.clientY - y0, d = Math.max(1, e.timeStamp - t); v = v * .6 + (n - y) / d * .4; t = e.timeStamp; y = n; sh.style.transform = `translateY(${n > 0 ? n : n / 8}px)`; back.style.opacity = Math.max(0, 1 - Math.max(0, n) / sh.offsetHeight); };
  const su = e => {
    if (e.pointerId !== id) return; id = null; if (e.timeStamp - t > 90) v = 0;
    if (e.type === "pointerup" && y > 8 && (y > sh.offsetHeight / 4 || v > .5)) { sh.style.animation = back.style.animation = ""; return chiudi(); }   // l'uscita continua da dov'è il foglio
    sh.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)"; back.style.transition = "opacity .22s"; sh.style.transform = "none"; back.style.opacity = "";
  };
  for (const z of zone) { z.classList.add("tira"); z.addEventListener("pointerdown", giu); z.addEventListener("pointermove", muovi); z.addEventListener("pointerup", su); z.addEventListener("pointercancel", su); }
}
function sheet(title, text, buttons) {
  return new Promise(res => {
    const back = h("div", { class: "sheet-back" }), sh = h("div", { class: "sheet" }), from = document.activeElement, id = "sheet-t" + ++sheetN;
    let done = false;
    const gone = () => { sh.remove(); back.remove(); removeEventListener("keydown", key, true); removeEventListener("resize", more); };
    const close = async (v, popped) => {
      if (done) return; done = true;
      sh.classList.add("out"); back.classList.add("out"); if (MOB) sh.inert = true;
      setTimeout(gone, 280);
      await closeLayer(L, popped);
      if (MOB && !layers.length && from && from !== document.body && from.isConnected) from.focus({ preventScroll: true });
      res(v);
    };
    const key = e => {
      if (layers[layers.length - 1] !== L || e.isComposing) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(null); }
      if (e.key !== "Tab") return;
      const f = [...sh.querySelectorAll("button,input,select,textarea,a[href],summary")].filter(x => !x.disabled && x.offsetWidth), i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i < 0 || i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); }
    };
    back.onclick = () => close(null);
    const body = typeof text === "string" ? h("p", {}, text) : text;
    const list = MOB ? [...buttons].reverse().sort((a, b) => !!b.far - !!a.far) : buttons;
    const btns = list.map(b => h("button", { class: "cta" + (b.ghost ? " ghost" : "") + (MOB && b.danger ? " danger" : "") + (MOB && b.far ? " far" : ""), onclick: () => close(b.value) }, b.label));
    const box = h("div", { class: "sbody" }, body);   // anche in MILKeX Games: è la parte che scorre, titolo e tasti restano fermi
    const grab = h("div", { class: "grab" }), tit = h("h3", MOB ? { id } : {}, title); tendina(sh, back, [grab, tit], () => close(null));
    sh.append(grab, tit, box, h("div", { class: "row" }, btns));
    // se il contenuto continua sotto, le ultime righe sfumano: si capisce che si può scorrere
    const more = () => box.classList.toggle("more", box.scrollHeight - box.scrollTop - box.clientHeight > 6);
    const L = openLayer(close, gone);
    document.body.append(back, sh);
    addEventListener("resize", more); box.addEventListener("scroll", more, { passive: true }); new ResizeObserver(more).observe(body); more();
    if (!MOB) return;
    for (const [k, v] of [["role", "dialog"], ["aria-modal", "true"], ["aria-labelledby", id], ["tabindex", "-1"]]) sh.setAttribute(k, v);
    addEventListener("keydown", key, true);
    // il focus entra nel foglio; se un tasto toglie qualcosa parte da Annulla
    (list.some(b => b.danger) ? btns[list.findIndex(b => b.ghost && !b.danger)] || sh : sh).focus({ preventScroll: true });
  });
}
// ciò che è scritto in un foglio o in una risposta resta, se si chiude senza inviare
const drafts = {};
const keepDraft = (el, k) => { el.value = drafts[k] || ""; el.addEventListener("input", () => { drafts[k] = el.value; }); return el; };
// guida e tour (milk-tour.js): anche loro si chiudono con la freccia del telefono
let guideFrom = null;
function openGuide() { if (!window.MXTour) return; guideFrom = document.activeElement; MXTour.guide(); }
if (MOB) {
  let G = null;
  const end = () => { const f = guideFrom; guideFrom = null; if (f?.isConnected && f !== document.body) f.focus({ preventScroll: true }); };
  const shut = () => { $("#mxguide .mxt-row .mxt-b:not(.pri)")?.click(); window.MXTour?.stop(); };
  new MutationObserver(() => {
    const on = !!$("#mxguide,#mxtour-card");
    if (on && !G) G = openLayer((v, popped) => { const L = G; G = null; shut(); closeLayer(L, popped).then(end); }, () => { G = null; shut(); });
    else if (!on && G) { const L = G; G = null; closeLayer(L).then(end); }
  }).observe(document.body, { childList: true });
}
const HELP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.6v.2"/></svg>';
const helpIcon = () => h("span", { html: HELP }).firstChild;
const helpButton = () => h("button", { class: "round", "aria-label": "Guida", title: "Guida: come funziona questa schermata", onclick: openGuide }, helpIcon());

// ---------- benvenuto: collega il telefono
function welcomeScreen(err) {
  const tok = h("input", { class: "field", type: "password", placeholder: "Collegamento copiato dal computer o token", "aria-label": "Collegamento copiato dal computer o token", autocomplete: "off" });
  const msg = h("div", { class: "err" }, err || "");
  const btn = h("button", { class: "cta", onclick: async () => {
    if (!tok.value.trim()) return;
    btn.disabled = true; const v = tok.value.trim(), mm = v.match(/[#&?]t=([^&\s]+)/); store.set(TK, mm ? decodeURIComponent(mm[1]) : v);
    try { await loadMe(); start(); } catch (e) { store.set(TK, null); msg.textContent = e.message; btn.disabled = false; }
  } }, "Collega");
  // accesso diretto con GitHub (pagina «Authorize» di GitHub, tramite l'intermediario MILKeX su Cloudflare)
  const ghLogin = AUTH_URL ? h("div", { class: "ghlogin" },
    h("button", { class: "cta ghbtn", onclick: () => { location.href = AUTH_URL + "/login?r=" + encodeURIComponent(location.origin + location.pathname); } },
      h("span", { html: '<svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>' }),
      "Accedi con GitHub"),
    h("p", { class: "tokhelp" }, "Entra con l'account GitHub invitato a MILKeX e premi ", h("b", {}, "Authorize"), ": torni qui già collegato."),
    err ? h("div", { class: "err" }, err) : null,
    h("div", { class: "or" }, h("span", {}, "oppure, dal computer"))) : null;
  return h("div", { class: "screen" }, h("div", { class: "wtheme" }, themeButton()), h("div", { class: "welcome" },
    logo("big"),
    h("h2", { html: 'MIL<span class="lxk">K</span><span class="lxe">e</span>X' }),
    h("div", { class: "sub" }, "Mobile"),
    ghLogin,
    h("div", { class: "steps" },
      h("div", { class: "step", style: "animation-delay:.25s" }, h("i", {}, "1"), h("div", {}, "Sul computer apri MILKeX e, nella barra a sinistra, scegli ", h("b", {}, "Telefono e tablet"), ".")),
      h("div", { class: "step", style: "animation-delay:.35s" }, h("i", {}, "2"), h("div", {}, "Inquadra il codice QR con la fotocamera di questo dispositivo.")),
      h("div", { class: "step", style: "animation-delay:.45s" }, h("i", {}, "3"), h("div", {}, "Fatto: i PDF dei tuoi progetti sono qui, anche a computer spento. Aggiungi l'app alla schermata Home per averla sempre a portata di mano."))),
    h("details", { class: "tokbox" }, h("summary", {}, "Oppure incolla il collegamento copiato dal computer"), tok, msg, btn),
    // senza MILKeX sul computer: si entra con un token di GitHub dell'account invitato
    h("details", { class: "tokbox" }, h("summary", {}, AUTH_URL ? "Avanzato: accedi con un token di GitHub" : "Non hai MILKeX sul computer? Accedi con GitHub"),
      h("p", { class: "tokhelp" }, "1. Apri la pagina di GitHub qui sotto (entra con l'account invitato a MILKeX)."),
      h("a", { class: "cta ghost", href: "https://github.com/settings/tokens/new?scopes=repo,workflow&description=MILKeX%20Mobile", target: "_blank", rel: "noopener" }, "Crea il token su GitHub"),
      h("p", { class: "tokhelp" }, "2. Scegli la scadenza, lascia spuntati repo e workflow e premi ", h("b", {}, "Generate token"), "."),
      h("p", { class: "tokhelp" }, "3. Copia il token (inizia con ghp_) e incollalo nel campo qui sopra, poi premi ", h("b", {}, "Collega"), "."),
      h("button", { class: "cta ghost", onclick: e => { const d = e.currentTarget.closest(".welcome").querySelector("details"); d.open = true; tok.focus(); } }, "Ho il token: incollalo"))));
}

// ---------- tema chiaro (mondo quantistico) / scuro (spazio): ricordato, vale anche per l'avvio
const SUN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
// fatto: quello che si ridisegna insieme al tema. Il cambio avviene dietro alla tenda col sole o la luna (milk-veil.js)
function setTheme(t, fatto) {
  const cambia = () => {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("mx.theme", t); } catch { }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "light" ? "#f6f1e8" : "#100c1b");
    if (fatto) fatto();
  };
  if (window.MX_PIX?.tema && t !== document.documentElement.dataset.theme) MX_PIX.tema(cambia, t === "dark"); else cambia();
}
function themeButton() {
  const b = h("button", { class: "round", "aria-label": "Tema chiaro o scuro" });
  const paint = () => { b.innerHTML = document.documentElement.dataset.theme === "light" ? MOON : SUN; };
  b.onclick = () => {
    setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light", paint);
  };
  paint(); return b;
}
// ---------- Mimì (tema chiaro) o Mumù (tema scuro) in piedi sul primo riquadro dell'elenco dei progetti. È una sola e segue l'elenco quando si ridisegna;
// si muove piano e solo mentre si vede; con gli effetti al minimo resta ferma. Toccandola muggisce
const mucca = (() => {
  let c = null, x, vista = false, orologio = 0, ultimo = 0, atto = 0, fino = 0, muu = 0;
  const posa = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 }, ATTI = [{}, { graze: 1, chew: 1 }, { lie: 1, chew: 1 }, { lie: 1, closed: 1 }], DOPO = [[1, 1, 2], [0, 2], [3, 0], [2]];
  const R = document.documentElement, ferma = () => R.classList.contains("noanim") || R.classList.contains("bgstill") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const disegna = t => {
    const K = window.MX_COW; if (!K || !K.mumu || !window.MX_COW3) return false;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(1, 0, 0, 1, 36, 58);
    R.dataset.theme === "light" ? K.draw(x, t, posa, false) : K.mumu(x, t, posa); return true;
  };
  const giro = () => {
    clearTimeout(orologio); orologio = 0; if (!c || !vista || document.hidden) return;
    const t = performance.now(), dt = Math.min(200, t - ultimo); ultimo = t;
    if (!ferma()) {
      if (t > fino) { const d = DOPO[atto]; atto = d[Math.floor(Math.random() * d.length)]; fino = t + 7000 + Math.random() * 9000; }
      for (const k of ["lie", "graze", "chew", "closed", "moo"]) { const v = k === "moo" ? +(t < muu) : t < muu && k !== "lie" ? 0 : ATTI[atto][k] || 0, q = dt / (k === "lie" ? 1300 : 550); posa[k] += Math.max(-q, Math.min(q, v - posa[k])); }
    } else Object.assign(posa, { lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 });
    const ok = disegna(ferma() ? 0 : t); if (!ok || !ferma()) orologio = setTimeout(giro, !ok ? 250 : R.classList.contains("mxeco") ? 180 : 90);
  };
  return riga => {
    if (!c) {
      c = h("canvas", { class: "mucca", width: 84, height: 66, "aria-hidden": "true", onclick: () => { muu = performance.now() + 1100; if (atto === 3) { atto = 2; fino = muu + 5000; } giro(); } }); x = c.getContext("2d");
      new IntersectionObserver(l => { vista = l[l.length - 1].isIntersecting; giro(); }).observe(c);
      new MutationObserver(giro).observe(R, { attributes: true, attributeFilter: ["data-theme", "class"] });
      document.addEventListener("visibilitychange", giro);
    }
    riga.classList.add("conmucca"); riga.append(c);
  };
})();
// ---------- mascotte delle schermate vuote (le stesse del computer, a turno)
function mascot() {
  const w = h("div", { class: "msc" });
  if (typeof mascotPick !== "function") return w;
  let m = mascotPick(), n = 0;
  while (!m.svg && n++ < 8) m = mascotPick();
  if (m.svg) w.innerHTML = m.svg.replace("<svg ", '<svg class="mascot" ') + "<i>" + m.quip + "</i>";
  return w;
}
const skels = n => Array.from({ length: n }, () => h("div", { class: "skel" }));
// caricamento non riuscito: cosa è successo e il tasto per riprovare
function retryBox(text, again) { return h("div", { class: "empty", role: "status" }, mascot(), h("div", {}, text), h("button", { class: "cta ghost retry", onclick: again }, icon("sync"), "Riprova")); }
// ---------- barra in basso, sotto il pollice: resta in Progetti e Messaggi; Giochi e Simulazioni sono altri posti
function navBar(here) {
  const item = (k, label, ico, onclick, extra) => h("button", { class: "mn", "data-k": k, "aria-current": k === here ? "page" : null, onclick }, h("span", { class: "mnic" }, ico, extra), h("span", { class: "mnl" }, label));
  const top = () => current?.querySelector(".scroll")?.scrollTo({ top: 0, behavior: "smooth" });
  const dot = h("span", { class: "cbadge", hidden: true, "aria-hidden": "true" });
  const sims = item("sims", "Simulazioni", simsIcon(), openSims, h("span", { class: "ext" }, icon("external")));
  sims.setAttribute("aria-label", "Simulazioni, si apre in una nuova scheda"); sims.title = "Simulazioni, in una nuova scheda";
  const nav = h("nav", { class: "mnav", "aria-label": "Sezioni" },
    item("list", "Progetti", icon("folder"), () => here === "list" ? top() : history.back()),
    item("chat", "Messaggi", icSvg(IC_CHAT), () => here === "chat" ? top() : go(chatScreen), dot),
    sims, item("games", "Giochi", gameIcon(), () => go(gamesScreen)));
  nav.dot = dot; return nav;
}
// ---------- elenco progetti
function homeScreen() {
  const me = store.get(MEK) || {};
  const list = h("div", {}), q = h("input", { type: "search", placeholder: "Cerca un progetto", "aria-label": "Cerca un progetto", oninput: () => draw() });
  const refreshBtn = h("button", { class: "round", "aria-label": "Aggiorna", onclick: () => load(true) }, icon("sync"));
  let projects = (store.get("projects") || []).map(withFresh), offline = false, failed = null, loading = false, invites = [], qui = new Set();
  const stato = h("div", { class: "offline", role: "status", hidden: true });
  const guarda = async () => {
    const attivo = scarico.via && scarico.n > 0;
    stato.hidden = !attivo && !scarico.pieno;
    stato.textContent = attivo ? `Salvo i PDF per leggerli offline: ${scarico.n} di ${scarico.tot}` : "Spazio finito sul dispositivo: non tutti i PDF si leggono offline";
    const s = await salvati(); if (s.size !== qui.size || [...s].some(x => !qui.has(x))) { qui = s; draw(); }
  };
  scarico.dillo = guarda; guarda();
  const draw = () => {
    const f = q.value.trim().toLowerCase();
    const items = projects.filter(p => !f || p.name.toLowerCase().includes(f) || p.owner.toLowerCase().includes(f));
    list.replaceChildren();
    if (offline && projects.length) list.append(h("div", { class: "offline", role: "status" }, "Senza rete: si leggono i progetti con scritto «offline»"));
    list.append(stato);
    if (invites.length) {
      list.append(h("div", { class: "sect" }, invites.length === 1 ? "Un invito da accettare" : `${invites.length} inviti da accettare`));
      invites.forEach(i => list.append(inviteCard(i)));
    }
    const mine = items.filter(p => p.owner === me.login), shared = items.filter(p => p.owner !== me.login);
    const sec = (title, arr) => { if (!arr.length) return; list.append(h("div", { class: "sect" }, title)); arr.forEach((p, i) => list.append(card(p, i))); };
    sec("I tuoi progetti", mine); sec("Condivisi con te", shared);
    const prima = list.querySelector(".sect"); if (prima) mucca(prima);
    if (!projects.length && loading) list.append(...skels(5));
    else if (!projects.length && offline) list.append(retryBox(noNet(failed) ? "Manca la rete: non posso leggere i tuoi progetti da GitHub. Controlla la connessione e riprova." : "Non riesco a leggere i tuoi progetti da GitHub: " + failed.message, () => load(true)));
    else if (!items.length) list.append(h("div", { class: "empty" }, mascot(), h("div", {}, f ? "Nessun progetto con questo nome." : "Nessun progetto LaTeX su GitHub. Collega un progetto a GitHub da MILKeX sul computer.")));
  };
  const card = (p, i) => h("button", { class: "proj", style: `animation-delay:${Math.min(i, 10) * 45}ms`, onclick: () => go(() => viewerScreen(p)) },
    h("div", { class: "thumb" + (p.info ? "" : " off"), "aria-hidden": "true" }, (p.name[0] || "?").toUpperCase()),
    h("div", { class: "t" }, h("b", {}, p.info?.name || p.name),
      h("small", {}, p.info ? [`PDF ${ago(p.info.compiledAt)}`, p.info.by ? ` · ${p.info.by}` : "",
        h("span", { class: "pill" + (p.info.source === "github" ? " ok" : "") }, p.info.source === "github" ? "da GitHub" : "dal PC"), p.info.summaries ? h("span", { class: "pill" }, "riepiloghi") : "", qui.has(pk(p) + "/" + p.info.pdf) ? h("span", { class: "pill" }, "offline") : ""]
        : [p.owner !== me.login ? "di " + p.owner + " · " : "", "nessun PDF: tocca per compilarlo"])),
    h("span", { class: "chev" }, icon("right")));
  // inviti di GitHub ai progetti dei colleghi: si accettano o si rifiutano da qui, come sul computer
  const inviteCard = i => {
    const name = i.repository.name.replace(/-/g, " ");
    const act = async ok => {
      card.classList.add("busy");
      try {
        await gh(`/user/repository_invitations/${i.id}`, { method: ok ? "PATCH" : "DELETE" });
        invites = invites.filter(x => x.id !== i.id);
        toast(ok ? `Ora lavori a ${name} insieme a ${i.inviter?.login || "un collega"}` : "Invito rifiutato", 3000);
        ok ? load(true) : draw();
      } catch (e) { card.classList.remove("busy"); toast(e.message, 4000); }
    };
    const card = h("div", { class: "proj inv" },
      h("div", { class: "thumb", "aria-hidden": "true" }, (name[0] || "?").toUpperCase()),
      h("div", { class: "t" }, h("b", {}, name), h("small", {}, `${i.inviter?.login || "Un collega"} ti invita a lavorare insieme`)),
      h("button", { class: "invno", "aria-label": "Rifiuta l'invito a " + name, title: "Rifiuta", onclick: async () => {
        const v = await sheet("Rifiutare l'invito?", `Non avrai accesso a ${name}. Il collega potrà invitarti di nuovo.`, [{ label: "Rifiuta", value: true, danger: true }, { label: "Annulla", ghost: true }]);
        if (v) act(false); } }, icon("close")),
      h("button", { class: "invok", "aria-label": "Accetta l'invito a " + name, onclick: () => act(true) }, "Accetta"));
    return card;
  };
  const loadInvites = async () => {
    try { invites = (await gh("/user/repository_invitations?per_page=100")).filter(i => i.repository); } catch { invites = []; }
    draw();
  };
  const load = async force => {
    loading = true; loadInvites();
    refreshBtn.disabled = true; refreshBtn.firstChild.style.animation = "ringSpin 1s linear infinite";
    if (!projects.length) list.replaceChildren(...skels(5));
    try { projects = await listProjects(); offline = false; tieniPdf(projects); }
    catch (e) { if (e.auth) return start(); offline = true; failed = e; if (force) toast(noNet(e) ? "Manca la rete" : e.message); }
    loading = false; refreshBtn.disabled = false; refreshBtn.firstChild.style.animation = "";
    draw();
  };
  const nav = navBar("list");
  const scr = h("div", { class: "screen s-list" },
    h("div", { class: "bar" }, logo("mini"), h("h1", {}, "Progetti", h("small", {}, "MILKeX Mobile")), refreshBtn,
      h("button", { class: "round acct", "aria-label": "Account e impostazioni", title: "Account e impostazioni", onclick: () => accountSheet() }, me.avatar ? h("img", { class: "avatar", src: me.avatar, alt: "" }) : icon("user"))),
    h("div", { class: "scroll" }, h("div", { class: "wrapc" }, h("div", { class: "search" }, icon("search"), q), list)),
    nav);
  chatBadge(nav.dot);
  draw(); load();
  scr.refresh = () => load();
  return scr;
}
// Effetti: lo stesso cursore delle altre app di MILKeX (Prestazioni ↔ Qualità)
const FX_NAMES = ["Prestazioni", "Leggero", "Bilanciato", "Qualità"], FX_TIPS = ["niente animazioni", "sfondo fermo", "sfondo più leggero", "tutto attivo"];
function fxGet() { try { const v = localStorage.getItem("mx.fx"); return v == null ? 3 : Math.max(0, Math.min(3, +v || 0)); } catch { return 3; } }
function fxApply(v) {
  const R = document.documentElement.classList;
  R.toggle("noanim", v === 0); R.toggle("bgstill", v === 1); R.toggle("bglite", v === 2);
}
function fxControl() {
  const lab = h("b", {}), list = h("div", { class: "fxls" });
  const sl = h("input", { type: "range", min: "0", max: "3", step: "1", "aria-label": "Prestazioni o qualità" });
  const paint = () => {
    const v = +sl.value; lab.textContent = FX_NAMES[v];
    list.replaceChildren(...FX_NAMES.map((n, i) => h("div", { class: "fxl" + (i === v ? " on" : "") }, h("b", {}, n), h("span", {}, FX_TIPS[i]))));
  };
  sl.value = String(fxGet());
  sl.oninput = () => { const v = +sl.value; try { localStorage.setItem("mx.fx", String(v)); } catch { } fxApply(v); paint(); };
  paint();
  return h("div", { class: "fxbox" }, h("div", { class: "fxtop" }, h("span", {}, "Effetti"), lab),
    h("p", {}, "Più a sinistra l'app è più leggera (e consuma meno batteria), più a destra le animazioni sono al completo."),
    sl, h("div", { class: "fxends" }, h("span", {}, "Prestazioni"), h("span", {}, "Qualità")), list);
}
// risparmio energetico dei giochi: l'interruttore è quello di MX_ECO (milk-game.js), lo stesso dei menu dei giochi
const ecoBox = () => window.MX_ECO ? h("div", { class: "fxbox ecobox" }, window.MX_ECO.row(), h("p", {}, "Meno immagini al secondo e meno effetti nei giochi: la batteria dura di più e il telefono scalda meno.")) : null;
// progressi dei giochi in comune: quando si sono sincronizzati l'ultima volta, o perché no, e un pulsante per riprovare
function syncBox() {
  const txt = h("p", {}), say = () => { const st = window.MX_SYNC_STATE || {};
    txt.textContent = st.at ? `Progressi dei giochi sincronizzati alle ${new Date(st.at).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}.` + (st.err ? ` Ultimo tentativo non riuscito: ${st.err}.` : "")
      : st.err ? `Progressi dei giochi non sincronizzati: ${st.err}.` : "Progressi dei giochi: sincronizzazione in corso…"; };
  say();
  const btn = h("button", { class: "cta ghost", type: "button", onclick: async () => { btn.disabled = true; btn.textContent = "Sincronizzo…"; await (window.MX_SYNC ? window.MX_SYNC() : null); say(); btn.disabled = false; btn.textContent = "Sincronizza ora"; } }, "Sincronizza ora");
  return h("div", { class: "gacct" }, h("b", {}, "Giochi"), txt, btn);
}
// interruttore «PDF offline»: spento non scarica più da solo, ma i PDF già salvati o aperti restano
function tieniBox() {
  const b = h("button", { type: "button", class: "tieni", role: "switch", onclick: () => { store.set("offline", !tieni()); di(); if (tieni()) tieniPdf((store.get("projects") || []).map(withFresh)); } }, h("span", {}, "PDF offline"), h("i", { "aria-hidden": "true" }));
  const di = () => b.setAttribute("aria-checked", String(tieni())); di();
  return h("div", { class: "fxbox tienibox" }, b, h("p", {}, "Salva da solo i PDF di tutti i progetti, con riepiloghi ed esercizi, per leggerli senza rete."));
}
async function accountSheet() {
  const me = store.get(MEK) || {};
  const theme = h("div", { class: "seg", role: "group", "aria-label": "Tema" }, [["light", "Chiaro"], ["dark", "Scuro"]].map(([k, l]) => h("button", { "data-t": k, onclick: () => setTheme(k, paint) }, h("span", { html: k === "light" ? SUN : MOON }).firstChild, l)));
  const paint = () => theme.querySelectorAll("button").forEach(b => { const on = b.dataset.t === document.documentElement.dataset.theme; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  paint();
  const v = await sheet(me.name || "Account", h("div", { class: "acctb" }, h("p", {}, `Collegato a GitHub come @${me.login}. Puoi scollegare questo dispositivo: i PDF salvati vengono cancellati.`),
    theme, tieniBox(), fxControl(), syncBox(),
    h("div", { class: "mlist" },
      h("button", { class: "mitem", onclick: () => closeSheet("feedback") }, icSvg(IC_FB), "Invia un feedback su MILKeX"),
      h("button", { class: "mitem", onclick: () => closeSheet("guide") }, helpIcon(), "Guida"))),
    [{ label: "Chiudi", ghost: true }, { label: "Scollega", value: "out", ghost: true, danger: true, far: true }]);
  if (v === "feedback") return feedbackSheet();
  if (v === "guide") return openGuide();
  if (v !== "out") return;
  if (!await sheet("Scollegare questo dispositivo?", "I PDF salvati qui vengono cancellati. I progetti restano su GitHub e puoi ricollegarti quando vuoi.", [{ label: "Scollega", value: true, danger: true }, { label: "Annulla", ghost: true }])) return;
  for (const k in drafts) delete drafts[k];
  store.set(TK, null); store.set("projects", null); try { await caches.delete("milkex-pdf"); } catch { } start();
}

// ---------------------------------------------------------------- feedback e messaggi
// Come sul computer: sono issue nel repository delle versioni di MILKeX (feedback → etichetta "feedback",
// ogni conversazione → issue "chat" con i partecipanti nel commento nascosto, ogni messaggio → un commento).
const APP_REPO = "GabryTucci/MILKeX-app";
const CHAT_MARK = /<!--\s*milkex-chat:\s*([^>]*?)\s*-->/;
const icSvg = d => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "20"); s.setAttribute("height", "20");
  s.innerHTML = `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`; return s; };
const IC_CHAT = "M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5", IC_FB = "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8-4.3-4.1 5.9-.9z";
const chatTime = s => { const d = new Date(s), t = Date.parse(s) / 1000; return Date.now() / 1000 - t < 86400 ? ago(t) : d.toLocaleDateString("it-IT", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }); };

async function feedbackSheet() {
  let kind = drafts.fbKind || "bug";
  const kinds = [["bug", "Problema"], ["idea", "Idea"], ["altro", "Commento"]];
  const seg = h("div", { class: "seg" }, kinds.map(([k, l]) => h("button", { class: k === kind ? "on" : "", "aria-pressed": String(k === kind), onclick: e => { kind = drafts.fbKind = k; seg.querySelectorAll("button").forEach(b => { b.classList.toggle("on", b === e.currentTarget); b.setAttribute("aria-pressed", b === e.currentTarget); }); } }, l)));
  const ta = h("textarea", { class: "field", rows: "5", placeholder: "Cosa non va, o cosa vorresti in MILKeX?", "aria-label": "Il tuo feedback" });
  if (MOB) keepDraft(ta, "fb"); else delete drafts.fbKind;
  const v = await sheet("Invia un feedback", h("div", {}, seg, ta,
    h("p", {}, window.MX_GAMES ? "Arriva direttamente allo sviluppatore di MILKeX. Insieme al messaggio vede il nome con cui compari nei giochi."
      : "Arriva allo sviluppatore come segnalazione privata su GitHub, con il tuo nome utente GitHub.")),
    [{ label: "Invia", value: "go" }, { label: "Annulla", ghost: true }]);
  if (v !== "go") return;
  const text = ta.value.trim();
  if (text.length < 5) { toast("Scrivi qualche parola in più nel feedback"); return feedbackSheet(); }
  if (window.MX_GAMES) {   // MILKeX Games: niente account GitHub, passa dal Worker
    const name = window.MX_NAME ? window.MX_NAME() : "";
    try {
      const r = await fetch(AUTH_URL + "/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, text, name }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "invio non riuscito");
      toast("Feedback inviato, grazie", 3500);
    } catch (e) { toast("Feedback non inviato: " + e.message, 4500); }
    return;
  }
  const me = store.get(MEK) || {}, label = { bug: "🐞 Problema", idea: "💡 Idea", altro: "💬 Commento" }[kind];
  const body = `${text}\n\n---\n**Da:** @${me.login}  \n**Versione:** MILKeX Mobile  \n**Sistema:** ${navigator.userAgent}  \n**Inviato:** ${new Date().toLocaleString("it-IT")}`;
  try { await gh(`/repos/${APP_REPO}/issues`, { method: "POST", body: { title: `[Feedback] ${label}: ` + text.replace(/\s+/g, " ").slice(0, 70) + (text.length > 70 ? "…" : ""), body, labels: ["feedback", kind] } }); delete drafts.fb; delete drafts.fbKind; toast("Feedback inviato, grazie", 3500); }
  catch (e) { toast("Feedback non inviato: " + why(e), 4500); }
}

// messaggi letti: uguali su computer e telefono (chat_letti.json nel repository unico dell'utente, unito prendendo il massimo)
const chatSeen = () => store.get("chatSeen") || {};
const LETTI = () => `/repos/${(store.get(MEK) || {}).login}/${HUB_NAME}/contents/chat_letti.json`;
let lettiCache = null;
async function chatRemote(force) {
  if (lettiCache && !force && Date.now() - lettiCache.t < 60000) return lettiCache;
  try { const c = await gh(LETTI()); lettiCache = { t: Date.now(), sha: c.sha, v: JSON.parse(utf8b64(c.content || "") || "{}") }; }
  catch (e) { lettiCache = { t: Date.now(), sha: null, v: {}, none: e.status !== 404 }; }
  return lettiCache;
}
async function chatSeenAll() {
  const loc = chatSeen(), rem = (await chatRemote()).v, out = { ...rem };
  for (const k in loc) out[k] = Math.max(+loc[k] || 0, +out[k] || 0);
  return out;
}
async function markRead(n, count) {
  const seen = chatSeen(); seen[n] = Math.max(count, seen[n] || 0); store.set("chatSeen", seen);
  try {
    const r = await chatRemote(true); if (r.none || (+r.v[n] || 0) >= count) return;
    const v = { ...r.v, [n]: count };
    const res = await gh(LETTI(), { method: "PUT", body: { message: "MILKeX: messaggi letti", content: b64utf8(JSON.stringify(v, null, 1)), ...(r.sha ? { sha: r.sha } : {}) } });
    lettiCache = { t: Date.now(), sha: res.content.sha, v };
  } catch { }
}
// il titolo automatico è il nome degli altri visto da chi ha creato la chat: qui mostra i propri interlocutori
function chatTitle(title, raw, me) {
  const t = title.replace(/^💬\s*/, "");
  if (raw.includes("*")) return t;
  const names = t.split(",").map(x => x.trim().toLowerCase()).filter(Boolean), low = raw.map(p => p.toLowerCase());
  if (names.length && names.every(x => low.includes(x))) return raw.filter(p => p.toLowerCase() !== me.toLowerCase()).join(", ") || t;
  return t;
}
const chatWho = {};   // autori dei messaggi per conversazione, ricaricati solo se la conversazione è cambiata
async function chatUnread(it, seen, me) {
  const n = it.comments || 0; if (n <= seen) return 0;
  let c = chatWho[it.number];
  if (!c || c.u !== it.updated_at) { c = chatWho[it.number] = { u: it.updated_at, who: (await gh(`/repos/${APP_REPO}/issues/${it.number}/comments?per_page=100`)).map(x => x.user.login.toLowerCase()) }; }
  let start = seen; c.who.forEach((w, i) => { if (w === me.toLowerCase()) start = Math.max(start, i + 1); });
  return c.who.slice(start).filter(w => w !== me.toLowerCase()).length;
}
async function chatConvs() {
  const me = (store.get(MEK) || {}).login || "", seen = await chatSeenAll();
  const issues = await gh(`/repos/${APP_REPO}/issues?labels=chat&state=open&per_page=100&sort=updated`);
  const out = await Promise.all(issues.map(async it => {
    const m = CHAT_MARK.exec(it.body || ""); if (!m) return null;
    const raw = m[1].split(",").map(p => p.trim()).filter(Boolean), people = raw.map(p => p.toLowerCase());
    if (!people.includes("*") && !people.includes(me.toLowerCase())) return null;
    let unread; try { unread = await chatUnread(it, seen[it.number] || 0, me); } catch { unread = Math.max(0, (it.comments || 0) - (seen[it.number] || 0)); }
    return { number: it.number, title: chatTitle(it.title, raw, me), people, all: people.includes("*"), updated: it.updated_at, comments: it.comments || 0, unread };
  }));
  return out.filter(Boolean);
}
// pallino dei messaggi non letti sul pulsante Messaggi
async function chatBadge(dot) {
  try { setDot(dot, await chatConvs()); } catch { setDot(dot, []); }
}
function setDot(dot, convs) {
  const n = convs.reduce((s, c) => s + c.unread, 0); dot.hidden = !n; dot.textContent = n > 9 ? "9+" : String(n || "");
  const b = dot.closest("button"); n ? b?.setAttribute("aria-label", `Messaggi, ${n} da leggere`) : b?.removeAttribute("aria-label");
}

function chatScreen() {
  const list = h("div", {}), nav = navBar("chat");
  const draw = convs => {
    list.replaceChildren(); setDot(nav.dot, convs);
    if (!convs.length) { list.append(h("div", { class: "empty" }, mascot(), h("div", {}, "Nessuna conversazione. Scrivi tu il primo messaggio"))); return; }
    convs.forEach((c, i) => list.append(h("button", { class: "proj", style: `animation-delay:${Math.min(i, 10) * 45}ms`, onclick: () => go(() => convScreen(c)) },
      h("div", { class: "thumb" + (c.all ? "" : " off"), "aria-hidden": "true" }, (c.title[0] || "?").toUpperCase()),
      h("div", { class: "t" }, h("b", {}, c.title), h("small", {}, `${c.comments} messaggi · ${chatTime(c.updated)}`)),
      c.unread ? h("span", { class: "cbadge in", role: "img", "aria-label": c.unread + " da leggere" }, String(c.unread)) : h("span", { class: "chev" }, icon("right")))));
  };
  const load = async () => {
    if (!list.querySelector(".proj")) list.replaceChildren(...skels(4));
    try { draw(await chatConvs()); }
    catch (e) {
      if (e.auth) return start();
      if (e.status === 404 || e.status === 403) return list.replaceChildren(h("div", { class: "empty" }, "Questo account non può usare i messaggi di MILKeX."));
      if (list.querySelector(".proj")) return toast(noNet(e) ? "Manca la rete: i messaggi potrebbero non essere aggiornati" : "Messaggi non aggiornati: " + e.message);
      list.replaceChildren(retryBox(noNet(e) ? "Manca la rete: non posso caricare i messaggi. Controlla la connessione e riprova." : "Messaggi non disponibili: " + e.message, load));
    }
  };
  const scr = h("div", { class: "screen s-chat" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()),
      h("h1", {}, "Messaggi", h("small", {}, "tra gli utenti di MILKeX")), helpButton(),
      h("button", { class: "round", "aria-label": "Invia un feedback", title: "Invia un feedback", onclick: feedbackSheet }, icSvg(IC_FB)),
      h("button", { class: "round hot", "aria-label": "Nuova conversazione", title: "Nuova conversazione", onclick: newConv }, icSvg("M12 5v14M5 12h14"))),
    h("div", { class: "scroll" }, h("div", { class: "wrapc" }, list,
      h("p", { class: "cnote" }, "Chi riceve un messaggio ha anche una notifica via email da GitHub."))), nav);
  load(); scr.refresh = load;
  return scr;
}

async function newConv() {
  const me = (store.get(MEK) || {}).login || "";
  const picked = drafts.ncTo || (drafts.ncTo = new Set());
  const users = h("div", { class: "upick" }, h("div", { class: "skel" }));
  const all = h("label", { class: "uall" }, h("input", { type: "checkbox" }), " Tutti gli utenti di MILKeX");
  const ttl = keepDraft(h("input", { class: "field", placeholder: "Titolo (facoltativo)", "aria-label": "Titolo (facoltativo)" }), "ncTitle");
  const ta = keepDraft(h("textarea", { class: "field", rows: "4", placeholder: "Primo messaggio", "aria-label": "Primo messaggio" }), "ncText");
  const cb = all.querySelector("input"); cb.checked = !!drafts.ncAll; cb.onchange = () => { drafts.ncAll = cb.checked; };
  gh(`/repos/${APP_REPO}/collaborators?per_page=100`).then(us => users.replaceChildren(...us.filter(u => u.login.toLowerCase() !== me.toLowerCase()).map(u =>
    h("button", { class: "uchip" + (picked.has(u.login) ? " on" : ""), "aria-pressed": String(picked.has(u.login)), onclick: e => { const on = !picked.has(u.login); on ? picked.add(u.login) : picked.delete(u.login); e.currentTarget.classList.toggle("on", on); e.currentTarget.setAttribute("aria-pressed", on); } },
      h("img", { src: u.avatar_url + "&s=48", alt: "" }), u.login))))
    .catch(() => users.replaceChildren(h("small", {}, "Elenco utenti non disponibile: scegli «Tutti».")));
  const v = await sheet("Nuova conversazione", h("div", { class: "newc" }, h("p", {}, "Con chi vuoi parlare?"), users, all, ttl, ta),
    [{ label: "Invia", value: "go" }, { label: "Annulla", ghost: true }]);
  if (v !== "go") return;
  const text = ta.value.trim(), toAll = all.querySelector("input").checked || !picked.size;
  if (!text) { toast("Scrivi il primo messaggio"); return newConv(); }
  const people = toAll ? ["*"] : [...new Set([me, ...picked])].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  const title = ttl.value.trim() || (toAll ? "Tutti" : people.filter(p => p.toLowerCase() !== me.toLowerCase()).join(", "));
  const mention = toAll ? "tutti gli utenti di MILKeX" : people.map(p => "@" + p).join(" ");
  try {
    const it = await gh(`/repos/${APP_REPO}/issues`, { method: "POST", body: { title: "💬 " + title, body: `Conversazione su MILKeX tra ${mention}.\n\n<!-- milkex-chat: ${people.join(",")} -->`, labels: ["chat"] } });
    await gh(`/repos/${APP_REPO}/issues/${it.number}/comments`, { method: "POST", body: { body: text } });
    for (const k of ["ncTo", "ncTitle", "ncText", "ncAll"]) delete drafts[k];
    go(() => convScreen({ number: it.number, title, people, all: toAll }));
  } catch (e) { toast("Conversazione non creata: " + why(e), 4500); }
}

function convScreen(c) {
  const box = h("div", { class: "msgs" });
  const grow = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight + 2, 140) + "px"; };
  const ta = keepDraft(h("textarea", { rows: "1", placeholder: "Scrivi un messaggio", "aria-label": "Scrivi un messaggio", oninput: grow }), "conv" + c.number);
  if (ta.value) setTimeout(grow, 0);
  const send = h("button", { class: "round hot", "aria-label": "Invia", onclick: () => post() }, icSvg("M4 12l16-8-6 16-3-7z"));
  let known = null;   // messaggi già mostrati: solo i nuovi entrano con l'animazione
  const draw = msgs => {
    const first = !known; known = known || new Set();
    markRead(c.number, msgs.length);
    box.replaceChildren(...(msgs.length ? msgs.map(m => { const k = m.id, fresh = !first && !known.has(k); known.add(k); return h("div", { class: "msg" + (m.mine ? " mine" : "") + (fresh ? " mx-new" : "") },
      m.mine ? null : h("img", { class: "mav", src: m.avatar, alt: "" }),
      h("div", { class: "bub" }, m.mine ? null : h("b", {}, m.login), h("div", { class: "tx" }, m.text), h("small", {}, chatTime(m.time)))); }) :
      [h("div", { class: "empty" }, "Nessun messaggio. Scrivi tu il primo")]));
    const sc = box.closest(".scroll"); if (sc) requestAnimationFrame(() => sc.scrollTop = sc.scrollHeight);
  };
  const me = () => ((store.get(MEK) || {}).login || "").toLowerCase();
  const load = async () => {
    try { const r = await gh(`/repos/${APP_REPO}/issues/${c.number}/comments?per_page=100`);
      draw(r.map(x => ({ id: x.id, login: x.user.login, avatar: x.user.avatar_url, text: x.body || "", time: x.created_at, mine: x.user.login.toLowerCase() === me() }))); }
    catch (e) {
      if (e.auth) return start();
      if (known) return toast(noNet(e) ? "Manca la rete: i messaggi potrebbero non essere aggiornati" : e.message);
      box.replaceChildren(retryBox(noNet(e) ? "Manca la rete: non posso caricare la conversazione. Controlla la connessione e riprova." : "Conversazione non disponibile: " + e.message, () => { box.replaceChildren(...skels(2)); load(); }));
    }
  };
  const post = async () => {
    const text = ta.value.trim(); if (!text) return;
    send.disabled = true;
    try { await gh(`/repos/${APP_REPO}/issues/${c.number}/comments`, { method: "POST", body: { body: text } }); ta.value = ""; delete drafts["conv" + c.number]; ta.style.height = ""; await load(); }
    catch (e) { toast("Messaggio non inviato: " + why(e), 4000); }
    send.disabled = false;
  };
  const who = c.all ? "tutti gli utenti di MILKeX" : (c.people || []).filter(p => p !== me()).join(", ");
  const scr = h("div", { class: "screen s-conv" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()), h("h1", {}, c.title, h("small", {}, who))),
    h("div", { class: "scroll" }, h("div", { class: "wrapc" }, box)),
    h("div", { class: "composer" }, ta, send));
  box.append(h("div", { class: "skel" }), h("div", { class: "skel" }));
  load();
  const timer = setInterval(() => { if (!scr.isConnected) return clearInterval(timer); if (!document.hidden) load(); }, 20000);
  return scr;
}

// ---------- barra di ricerca (PDF e codice LaTeX): campo, «3 di 12», precedente / successivo, chiudi
function findBar(ph, onQuery, onStep, onClose) {
  const inp = h("input", { type: "search", placeholder: ph, "aria-label": ph, enterkeyhint: "search", autocapitalize: "off", autocomplete: "off", spellcheck: "false" });
  const cnt = h("span", { class: "fcnt", role: "status" });
  const B = (lab, d, fn) => h("button", { class: "fnav", "aria-label": lab, title: lab, onclick: fn }, icon(d));
  const up = B("Precedente", "up", () => onStep(-1)), down = B("Successivo", "down", () => onStep(1));
  const bar = h("div", { class: "findbar", hidden: true }, h("div", { class: "fin" }, icon("search"), inp, cnt), up, down, B("Chiudi ricerca", "close", () => api.close()));
  let t = 0;
  inp.oninput = () => { clearTimeout(t); t = setTimeout(() => onQuery(inp.value.trim()), 220); };
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); inp.blur(); onStep(e.shiftKey ? -1 : 1); } if (e.key === "Escape") { api.close(); api.btn?.focus(); } };
  const api = {
    el: bar,
    open() { bar.hidden = false; requestAnimationFrame(() => { inp.focus(); inp.select(); }); if (inp.value.trim()) onQuery(inp.value.trim()); },
    close() { bar.hidden = true; inp.blur(); onClose(); },
    toggle() { bar.hidden ? api.open() : api.close(); },
    count(i, n, busy) { cnt.textContent = busy ? "…" : !inp.value.trim() ? "" : n ? `${i + 1} di ${n}` : "nessuno"; bar.classList.toggle("nomatch", !busy && !!inp.value.trim() && !n); },
  };
  return api;
}

// ---------- ritorno da un'altra app: su iPad la finestra può restare nera, ferma alla fotografia fatta dal sistema.
// Si fa ricalcolare la misura e ridipingere tutto; se dopo qualche secondo lo schermo non si aggiorna ancora, si riapre l'app
// (mai mentre si modifica un file: lì potrebbe esserci del testo non salvato)
if (/iP(ad|hone|od)/.test(navigator.userAgent) || navigator.maxTouchPoints > 1) {
  let turno = 0, dal = 0, battito = Date.now();
  // toglie e rimette tutta la pagina in un istante: Safari butta i livelli grafici persi e li ricrea da capo (gli scorrimenti si rimettono a posto)
  const rifai = () => {
    const b = document.body, fuoco = document.activeElement; if (b.style.display === "none" || fuoco?.matches?.("input,textarea,[contenteditable]")) return;
    const su = [...document.querySelectorAll(".viewer,.scroll,.sheet,.sheet *")].filter(e => e.scrollTop || e.scrollLeft).map(e => [e, e.scrollTop, e.scrollLeft]);
    b.style.display = "none"; void document.documentElement.offsetHeight; b.style.display = ""; void b.offsetHeight;
    su.forEach(([e, y, x]) => { e.scrollTop = y; e.scrollLeft = x; });
  };
  const sveglia = () => {
    if (document.hidden) { turno++; dal = dal || Date.now(); return; }
    const via = dal ? Date.now() - dal : 0; dal = 0; battito = Date.now();
    if (via > 1500) { rifai(); setTimeout(() => document.hidden || rifai(), 450); }
    const io = ++turno, m = document.querySelector('meta[name="viewport"]'), v = m?.content; let vivo = 0;
    const colpo = () => {
      if (io !== turno || document.hidden) return;
      if (m) m.content = v + ", minimum-scale=1";
      document.body.style.opacity = ".999"; void document.body.offsetWidth;
      const torna = () => { if (m) m.content = v; document.body.style.opacity = ""; };
      requestAnimationFrame(() => { vivo = 1; torna(); }); setTimeout(torna, 300);
    };
    colpo(); setTimeout(colpo, 700);
    let volte = 0, q = Date.now(); const guarda = () => {
      if (io !== turno || document.hidden || vivo) return;
      const p = Date.now() - q; q = Date.now(); if (p < 2500) volte++;   // un salto nell'orologio vuol dire che l'app era sospesa: si ricomincia a contare
      if (volte >= 4 && !document.querySelector(".editor,.sheet textarea,.sheet input")) location.reload(); else setTimeout(guarda, 1000);
    };
    setTimeout(guarda, 1000);
  };
  document.addEventListener("visibilitychange", sveglia); addEventListener("pageshow", e => { if (e.persisted) sveglia(); });
  // a volte l'iPad sospende l'app senza dirlo: se l'orologio ha fatto un salto, si ridipinge lo stesso
  setInterval(() => { const p = Date.now() - battito; battito = Date.now(); if (p > 8000 && !document.hidden) { dal = dal || Date.now() - p; sveglia(); } }, 2000);
}

// ---------- visualizzatore PDF
function viewerScreen(p) {
  const pages = h("div", { class: "pages" }), view = h("div", { class: "viewer" }, pages), num = h("div", { class: "pgnum" });
  let doc = null, zoom = 1, baseW = 0, timer = 0;
  // punto che si sta leggendo (pagina e punto della pagina a metà schermo): resta lo stesso con lo zoom, girando il telefono,
  // tornando da un'altra app e riaprendo il PDF. Lo cambia solo chi scorre, mai un ridimensionamento
  const posKey = "pos:" + String(p.full || p.name).toLowerCase() + "#" + (p.branch || "main") + (p.isSum ? ":" + String(p.info?.pdf || "") : "");
  let pos = store.get(posKey), messo = -1, posT = 0;
  const pagA = y => {   // le pagine sono in ordine: bastano pochi confronti
    const k = pages.children; if (!k[0]?.dataset.n) return; let a = 0, b = k.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (k[m].offsetTop + k[m].offsetHeight > y) b = m; else a = m + 1; }
    return k[a];
  };
  const leggiPos = () => {
    if (view.scrollTop < 4) return { n: 1, su: 1 };
    const y = view.scrollTop + view.clientHeight / 2, el = pagA(y); if (!el) return pos;
    return { n: +el.dataset.n, y: (y - el.offsetTop) / el.offsetHeight, x: (view.scrollLeft + view.clientWidth / 2 - el.offsetLeft) / el.offsetWidth };
  };
  const vaiPos = (a, cy = view.clientHeight / 2, cx = view.clientWidth / 2) => {
    if (!a) return;
    const el = pages.querySelector(`.pg[data-n="${Math.min(a.n, doc.numPages)}"]`); if (!el) return;
    view.scrollTop = a.su ? 0 : el.offsetTop + a.y * el.offsetHeight - cy;
    view.scrollLeft = a.su ? (view.scrollWidth - view.clientWidth) / 2 : el.offsetLeft + a.x * el.offsetWidth - cx;
    messo = view.scrollTop;
  };
  const salvaPos = () => { clearTimeout(posT); posT = 0; if (pos) store.set(posKey, pos); };
  const sum = !!p.isSum, sumName = p.sumName || "Riepiloghi";
  const title = h("h1", {}, h("span", { class: "tt" }, sum ? sumName : (p.info?.name || p.name)), h("small", {}, p.info ? "PDF " + ago(p.info.compiledAt) : "nessun PDF"));
  const dl = h("button", { class: "round", "aria-label": "Scarica", title: "Scarica", onclick: () => download() }, icon("download"));
  const mine = p.owner?.toLowerCase() === ((store.get(MEK) || {}).login || "").toLowerCase();
  // «Altro»: solo le voci che esistono per questo progetto. Riepiloghi ed esercizi sono i PDF fatti con l'AI sul computer
  const sub = (sumName, pdf) => go(() => viewerScreen({ ...p, isSum: true, ...(sumName ? { sumName } : {}), full: p.full, info: { ...p.info, pdf } }));
  const more = async () => {
    const items = [
      hl && ["markup", hl.on ? "Chiudi gli strumenti" : "Strumenti", "evidenziatore, penna a scomparsa, gomma", tools],
      !sum && p.info?.summaries && ["book", "Riepiloghi", "", () => sub("", p.info.summaries)],
      !sum && p.info?.exercises && ["edit", "Esercizi", "", () => sub("Esercizi", p.info.exercises)],
      !sum && mine && ["users", "Condividi", "", () => shareSheet(p)],
      ["", "Guida", "", openGuide],
    ].filter(Boolean);
    const run = await sheet(sum ? sumName : (p.info?.name || p.name), h("div", {}, h("p", {}, title.lastChild.textContent), h("div", { class: "mlist" },
      items.map(([ic, label, note, fn]) => h("button", { class: "mitem", onclick: () => closeSheet(fn) }, ic ? icon(ic) : helpIcon(), h("span", {}, label, note ? h("small", {}, note) : null))))),
      [{ label: "Chiudi", ghost: true }]);
    run && run();
  };
  const tools = () => { if (!doc) return toast("Il PDF non è ancora aperto"); hl.toggle(); };
  // ricerca nel PDF: i risultati sono rettangoli in proporzione alla pagina, così restano giusti a ogni zoom
  let hits = [], hi = -1, fq = "", ftexts = null;
  const paintHits = d => {
    d.querySelectorAll(".fhit").forEach(x => x.remove());
    const n = +d.dataset.n;
    hits.forEach((x, k) => { if (x.page === n) d.append(h("div", { class: "fhit" + (k === hi ? " cur" : ""), style: `left:${x.l * 100}%;top:${x.t * 100}%;width:${x.w * 100}%;height:${x.h * 100}%` })); });
  };
  const paintAll = () => pages.querySelectorAll(".pg[data-n]").forEach(paintHits);
  const fGo = () => {
    fb.count(hi, hits.length);
    paintAll();
    const x = hits[hi]; if (!x) return;
    const pg = pages.querySelector(`.pg[data-n="${x.page}"]`); if (!pg) return;
    view.scrollTo({ top: pg.offsetTop + x.t * pg.offsetHeight - view.clientHeight / 3, left: Math.max(0, pg.offsetLeft + x.l * pg.offsetWidth - view.clientWidth / 3), behavior: "smooth" });
  };
  const fRun = async q => {
    fq = q.toLocaleLowerCase(); hits = []; hi = -1;
    if (!fq || !doc) { fb.count(0, 0); paintAll(); return; }
    fb.count(0, 0, true);
    if (!ftexts) {
      ftexts = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const pg = await doc.getPage(i), vp = pg.getViewport({ scale: 1 });
        ftexts.push({ vp, items: (await pg.getTextContent()).items.filter(it => it.str).map(it => ({ str: it.str, transform: it.transform, width: it.width, height: it.height })) });
        pg.cleanup();
      }
    }
    if (q.toLocaleLowerCase() !== fq) return;   // nel frattempo l'utente ha scritto altro
    ftexts.forEach(({ vp, items }, k) => items.forEach(it => {
      const s = it.str.toLocaleLowerCase(); let j = s.indexOf(fq);
      while (j >= 0) {
        const fh = Math.hypot(it.transform[2], it.transform[3]) || it.height || 10, x0 = it.transform[4] + it.width * j / s.length;
        const r = vp.convertToViewportRectangle([x0, it.transform[5] - fh * 0.25, x0 + it.width * fq.length / s.length, it.transform[5] + fh * 0.85]);
        hits.push({ page: k + 1, l: Math.min(r[0], r[2]) / vp.width, t: Math.min(r[1], r[3]) / vp.height, w: Math.abs(r[2] - r[0]) / vp.width, h: Math.abs(r[3] - r[1]) / vp.height });
        j = s.indexOf(fq, j + fq.length);
      }
    }));
    const mid = view.scrollTop + view.clientHeight / 3, cur = [...pages.children].findIndex(c => c.offsetTop + c.offsetHeight > mid) + 1;
    hi = hits.length ? Math.max(0, hits.findIndex(x => x.page >= cur)) : -1;
    fGo();
  };
  const fb = findBar("Cerca nel PDF", fRun, d => { if (!hits.length) return; hi = (hi + d + hits.length) % hits.length; fGo(); }, () => { hits = []; hi = -1; paintAll(); place(); });
  // evidenziatore: evidenziazioni personali legate al testo, sincronizzate con l'account (milk-hl.js)
  const hl = window.MX_HL && p.info ? MX_HL.attach({
    key: String(p.full || p.name).toLowerCase() + "#" + (p.branch || "main") + (sum ? ":" + sumName.toLowerCase() : ""),
    getDoc: () => doc,
    pageDiv: n => pages.querySelector(`.pg[data-n="${n}"]`),
    pageNum: d => +d.dataset.n,
    getBytes: async () => { if (!scr.data) throw new Error("il PDF non è ancora aperto"); return scr.data.slice(0); },
    fileName: (sum ? sumName + " " : "") + (p.info?.name || p.name) + ".pdf",
    onMode: on => { hlBtn.hidden = !on; requestAnimationFrame(place); },
    barTop: () => under() + 6 + "px",
  }) : null;
  // ciò che galleggia sta sotto la barra e la ricerca, senza coprirne i comandi: prima gli strumenti, poi lo stato della compilazione
  const under = () => { const e = fb.el.hidden ? scr.querySelector(".bar") : fb.el; return e.offsetTop + e.offsetHeight; };
  const place = () => {
    const t = $("#mxhl-bar"); t?.style.setProperty("--mxhl-top", under() + 6 + "px");
    scr.style.setProperty("--st-top", (t ? Math.max(under(), t.getBoundingClientRect().bottom) : under()) + 8 + "px");
  };
  // si vede solo con gli strumenti attivi: lo dice e li chiude
  const hlBtn = hl ? h("button", { class: "round on", hidden: true, "aria-label": "Chiudi gli strumenti", title: "Strumenti attivi: tocca per chiuderli", onclick: () => hl.off() }, icon("markup")) : null;
  const findBtn = h("button", { class: "round", "aria-label": "Cerca nel PDF", title: "Cerca nel PDF", onclick: () => { if (!doc) return toast("Il PDF non è ancora aperto"); fb.toggle(); place(); } }, icon("search"));
  fb.btn = findBtn;
  const scr = h("div", { class: "screen s-view" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()), title, hlBtn, findBtn, dl,
      h("button", { class: "round", "aria-label": "Altro", title: "Altro", "aria-haspopup": "dialog", onclick: more }, icon("more"))),
    fb.el, view, num,
    h("div", { class: "dock" },
      h("button", { onclick: () => scr.toc() }, icon("list"), "Indice"),
      sum ? null : h("button", { class: "ico", "aria-label": "Test del χ²", title: "Test del χ²", onclick: () => go(() => quizScreen(p)) }, icon("chi")),
      sum ? null : h("button", { class: "ico", "aria-label": "Preparazione all'esame", title: "Preparazione all'esame", onclick: () => go(() => esameScreen(p)) }, icon("esame")),
      sum ? null : h("button", { onclick: () => go(() => filesScreen(p)) }, icon("code"), "Modifica"),
      sum ? null : h("button", { class: "main", onclick: () => compile(p, scr) }, icon("recompile"), "Compila")));
  scr.leaving = () => { hl?.off(); if (posT) salvaPos(); finito = true; ferma(); congeda(); [...live].forEach(freeCanvas); viaMini(); };
  scr.reload = async (fresh = true) => {
    title.lastChild.textContent = p.info ? "Compilato " + when(p.info.compiledAt) + " · " + (p.info.source === "github" ? "su GitHub" : "dal PC") : "nessun PDF";
    if (!p.info) {
      pages.replaceChildren(h("div", { class: "empty", style: "padding-top:3rem;max-width:22rem" }, mascot(), h("p", {},
        "Questo progetto non ha ancora un PDF su GitHub. Premi ", h("b", {}, "Compila"), ": GitHub lo crea in un paio di minuti, senza il computer.")));
      return;
    }
    if (!doc) pages.replaceChildren(h("div", { class: "empty", style: "padding-top:5rem" }, logo("spin"), h("div", {}, "Apro il PDF…")));
    try {
      const r = await getPdf(p, fresh);
      if (r.offline) toast("Senza rete: questo è il PDF salvato sul dispositivo");
      scr.data = r.data;
      await lettore();
      const nd = await pdfjsLib.getDocument({ data: new Uint8Array(r.data.slice(0)), isEvalSupported: false }).promise;
      // un solo PDF aperto alla volta: quello della schermata precedente si chiude (le schermate si ricreano sempre)
      if (window.MX_PDF && window.MX_PDF !== nd) window.MX_PDF.destroy(); window.MX_PDF = doc = nd;
      ftexts = null; congeda();
      await layout();
      hl?.docChanged();
      if (p.jumpTo) { const j = p.jumpTo; p.jumpTo = null; scr.jumpTo = j; jumpToSection(j); }
    } catch (e) {
      pages.replaceChildren(h("div", { class: "empty" }, icon("close"), h("div", {}, noNet(e) ? "Manca la rete e questo PDF non è ancora salvato sul dispositivo. Aprilo una volta con la rete per leggerlo anche offline." : "Non riesco ad aprire il PDF: " + why(e))));
    }
  };
  // pagine: segnaposto della giusta misura, disegnate solo quando entrano nello schermo
  let io = null;
  async function layout() {
    if (!doc) return;
    baseW = Math.min((view.clientWidth > 60 ? view.clientWidth : innerWidth || 400) - 20, 1000);
    io?.disconnect();
    ferma(); [...live].forEach(freeCanvas); viaMini();
    io = new IntersectionObserver(() => chiedi(), { root: view, rootMargin: "600px 0px" });
    const first = await doc.getPage(1), vp = first.getViewport({ scale: 1 }), ratio = vp.height / vp.width;
    const kids = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const d = h("div", { class: "pg", style: `width:${baseW * zoom}px;height:${baseW * zoom * ratio}px;animation-delay:${Math.min(i - 1, 4) * 60}ms` }, h("i", { class: "fg" }));
      d.dataset.n = i; kids.push(d); io.observe(d);
    }
    pages.replaceChildren(...kids); centro = 0;
    vaiPos(pos); intorno();
  }
  // cambia misura alle pagine che ci sono già: i disegni vecchi restano visibili finché non sono pronti quelli nitidi
  function misura() {
    [...pages.children].forEach(d => { if (!d.dataset.n) return; const r = (parseFloat(d.style.height) / parseFloat(d.style.width)) || 1.414;
      d.style.width = baseW * zoom + "px"; d.style.height = baseW * zoom * r + "px"; d.dataset.w = ""; });
  }
  const ridisegna = () => chiedi();
  // Memoria: Safari su iPhone e iPad ha un tetto basso per i canvas e chiude la pagina se lo si supera.
  // Quindi: pagine disegnate una alla volta, pochi canvas vivi (si liberano i più lontani), ognuno con un numero di pixel limitato,
  // e nessuno mentre si è in un'altra app. Sotto resta una miniatura leggera (JPEG), pronta anche per le pagine vicine:
  // scorrendo in fretta si vede quella, mai un vuoto. Il foglio bianco (.fg) è un livello a parte, che Safari mostra senza doverlo dipingere.
  const MAXPX = 4.2e6, MAXP = () => zoom < .9 ? 8 : 5, VICINE = () => op ? 70 : 20;
  const live = new Set(), mini = new Map();
  let op = null, opP = null, centro = 0;
  const congeda = () => { const p = opP; op = opP = null; p?.then(o => o?.chiudi()); };
  const chiama = () => opP = opP || (p => p.then(o => { if (opP !== p) return null; return op = o; }))(pittore(scr.data)) ;
  // solo le pagine intorno tengono il loro livello grafico: con decine di pagine pesava sulla memoria dell'iPad
  const intorno = () => {
    const n = +(pagA(view.scrollTop + view.clientHeight / 2)?.dataset.n || 0); if (!n || Math.abs(n - centro) < 4 && centro) return; centro = n;
    const k = pages.children, su = new Set(); for (let i = Math.max(0, n - 11); i < Math.min(k.length, n + 10); i++) su.add(k[i]);
    pages.querySelectorAll(".pg.qui").forEach(d => su.has(d) || d.classList.remove("qui")); su.forEach(d => d.classList.add("qui"));
  };
  let finito = false, giro = false, compito = null, suo = null, verso = 1, veloce = false, velT = 0, velY = 0, velQ = 0, sospesi = [], quieto = 0, quietoT = 0;
  const freeCanvas = d => { const c = d.querySelector(":scope>.fo"); if (c) { c.width = c.height = 0; } [...d.children].forEach(x => { if (!x.matches(".fg,.mini")) x.remove(); }); delete d.dataset.w; live.delete(d); };
  const viaMini = () => { mini.forEach(u => u && URL.revokeObjectURL(u)); mini.clear(); pages.querySelectorAll(".mini").forEach(x => x.remove()); };
  const near = d => { const t = d.offsetTop - view.scrollTop; return t + d.offsetHeight > -900 && t < view.clientHeight + 900; };
  const lontana = d => Math.abs(d.offsetTop + d.offsetHeight / 2 - view.scrollTop - view.clientHeight / 2);
  const ferma = () => { const t = compito; compito = null; t?.cancel(); sospesi = []; };
  function trim() {
    if (live.size > MAXP()) [...live].sort((a, b) => lontana(b) - lontana(a)).slice(0, live.size - MAXP()).forEach(freeCanvas);
  }
  // il disegno nitido aspetta mentre si scorre in fretta: in quel momento contano le miniature
  async function dipingi(d, page, ctx, vp) {
    const t = compito = page.render({ canvasContext: ctx, viewport: vp }); suo = d;
    t.onContinue = va => veloce && d ? sospesi.push(va) : va();
    try { await t.promise; } finally { if (compito === t) compito = null; }
  }
  const metti = (n, blob) => {
    if (!blob || finito) return; const d = pages.children[n - 1]; if (!d || mini.get(n)) return;
    const u = URL.createObjectURL(blob); mini.set(n, u); d.querySelector(".fg")?.after(h("img", { class: "mini", src: u, alt: "", decoding: "async", draggable: "false" }));
  };
  const inJpeg = c => new Promise(ok => c.toBlob(b => { c.width = c.height = 0; ok(b); }, "image/jpeg", .72));
  async function miniatura(d) {
    const n = +d.dataset.n, suoDoc = doc; mini.set(n, "");
    try {
      if (op) { const t = compito = op.fai({ n, w: 560, mini: 1, solo: 1 }); suo = null; try { const { b } = await t.promise; if (doc === suoDoc) metti(n, b); } finally { if (compito === t) compito = null; } return; }
      const page = await suoDoc.getPage(n), v1 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 560 / v1.width });
      const c = h("canvas", { width: 560, height: Math.round(vp.height) });
      await dipingi(null, page, c.getContext("2d", { alpha: false }), vp); const b = await inJpeg(c); page.cleanup();
      if (doc === suoDoc) metti(n, b);
    } catch (e) { if (e?.name === "RenderingCancelledException" && doc === suoDoc) mini.delete(n); }
  }
  const attiva = () => doc && !finito && scr.isConnected && !document.hidden;
  function prossima() {
    const q = +(pagA(view.scrollTop + view.clientHeight / 2)?.dataset.n || 1), l = [...pages.children].slice(Math.max(0, q - 9), q + 8).filter(d => d.dataset.n && near(d)).sort((a, b) => lontana(a) - lontana(b)).slice(0, MAXP()), w = baseW * zoom;
    return l.find(d => +d.dataset.w !== w);
  }
  // prossima miniatura: in corsa quelle sullo schermo e davanti, da fermi quelle intorno
  function manca() {
    const q = +(pagA(view.scrollTop + view.clientHeight / 2)?.dataset.n || 1), N = doc.numPages, c = [];
    if (veloce) for (let k = 0; k < 7; k++) c.push(q + k * verso); else for (let k = 0; k <= VICINE(); k++) c.push(q + k * verso, q - k * verso);
    const n = c.find(n => n > 0 && n <= N && !mini.has(n)); return n ? pages.children[n - 1] : null;
  }
  function chiedi() {
    if (compito && suo && (veloce || !near(suo))) ferma();
    if (giro || !attiva()) return;
    giro = true;
    (async () => {
      await chiama();
      while (attiva()) {
        const d = !veloce && prossima();
        if (d) { try { await drawNow(d); } catch (e) { if (e?.name === "RenderingCancelledException") delete d.dataset.w; } continue; }
        // ferme le pagine sullo schermo, si preparano le miniature di quelle vicine
        const da = quieto + 250 - performance.now(); if (!veloce && da > 0) { clearTimeout(quietoT); quietoT = setTimeout(chiedi, da + 20); break; }
        const m = manca();
        if (!m?.dataset.n) break;
        await miniatura(m);
      }
    })().finally(() => { giro = false; if (attiva() && !veloce && prossima()) setTimeout(chiedi, 30); });
  }
  const passo = () => {   // a ogni scorrimento: quanto si va in fretta (più di due schermi al secondo circa)
    const t = performance.now(), v = Math.abs(view.scrollTop - velY) / Math.max(8, t - velQ); if (view.scrollTop !== velY) verso = view.scrollTop > velY ? 1 : -1; velY = view.scrollTop; velQ = quieto = t;
    if (v > 2.4) veloce = true; else if (op && veloce && v < 1.6) { veloce = false; chiedi(); }   // la corsa rallenta: si disegna già, senza aspettare che si fermi
    intorno();
    if (veloce) chiedi();
    clearTimeout(velT); velT = setTimeout(() => { veloce = false; const l = sospesi; sospesi = []; if (compito && suo && !near(suo)) ferma(); else l.forEach(va => va()); chiedi(); }, veloce ? 90 : 60);
  };
  async function drawNow(d) {
    const w = baseW * zoom;
    if (+d.dataset.w === w) return; d.dataset.w = w;
    const page = await doc.getPage(+d.dataset.n), v1 = page.getViewport({ scale: 1 });
    const css = w / v1.width, area = v1.width * v1.height * css * css;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAXPX / area));
    const vp = page.getViewport({ scale: css * dpr });
    const alta = w * v1.height / v1.width, prima = d.offsetHeight;
    if (Math.abs(alta - parseFloat(d.style.height)) > 0.5) {   // pagina di formato diverso dalla prima: se sta sopra, quella che si legge non si sposta
      const sopra = d.offsetTop + prima < view.scrollTop + view.clientHeight / 2;
      d.style.height = alta + "px";
      if (sopra) { view.scrollTop += d.offsetHeight - prima; messo = view.scrollTop; }
    }
    const c = h("canvas", { width: Math.floor(vp.width), height: Math.floor(vp.height) }), suoDoc0 = doc;
    c.className = "fo";
    try {
      if (op) {
        const n = +d.dataset.n, t = compito = op.fai({ n, w: vp.width, mini: !mini.get(n) }); suo = d;
        try { const { bmp, b } = await t.promise; if (doc === suoDoc0 && !finito) { c.width = bmp.width; c.height = bmp.height; c.getContext("bitmaprenderer").transferFromImageBitmap(bmp); metti(n, b); } else { bmp.close(); return; } } finally { if (compito === t) compito = null; }
      } else await dipingi(d, page, c.getContext("2d"), vp);
    } catch (e) { c.width = c.height = 0; throw e; }
    if (+d.dataset.w !== w || !d.isConnected) { c.width = c.height = 0; return; }
    const old = d.querySelector(":scope>.fo"); if (old) old.width = old.height = 0;
    [...d.children].forEach(x => { if (!x.matches(".fg,.mini")) x.remove(); });
    (d.querySelector(".mini") || d.querySelector(".fg")).after(c);
    live.add(d); trim();
    { const n = +d.dataset.n; if (!mini.get(n) && c.width) { mini.set(n, ""); const m = h("canvas", { width: 560, height: Math.round(560 * c.height / c.width) }), x = m.getContext("2d", { alpha: false }); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, m.width, m.height); const suoDoc = doc; inJpeg(m).then(b => { if (doc === suoDoc) metti(n, b); }); } }
    page.cleanup();
    paintHits(d);
    hl?.paint(d, +d.dataset.n);
    try {
      const vl = page.getViewport({ scale: w / v1.width });
      for (const a of await page.getAnnotations({ intent: "display" })) {
        if (a.subtype !== "Link" || !(a.dest || a.url)) continue;
        const [x1, y1, x2, y2] = vl.convertToViewportRectangle(a.rect);
        const el = h("a", { class: "lnk", style: `left:${Math.min(x1, x2)}px;top:${Math.min(y1, y2)}px;width:${Math.abs(x2 - x1)}px;height:${Math.abs(y2 - y1)}px` });
        if (a.url) Object.assign(el, { href: a.url, target: "_blank", rel: "noopener" });
        else el.onclick = e => { e.preventDefault(); jump(a.dest); };
        d.append(el);
      }
    } catch { }
  }
  // salta a una destinazione del PDF (voce dell'indice, riferimento…)
  async function jump(dest) {
    try {
      if (typeof dest === "string") dest = await doc.getDestination(dest);
      if (!Array.isArray(dest)) return;
      const idx = typeof dest[0] === "object" ? await doc.getPageIndex(dest[0]) : dest[0];
      const pg = pages.querySelector(`.pg[data-n="${idx + 1}"]`); if (!pg) return;
      let off = 0;
      if (dest[1]?.name === "XYZ" && dest[3] != null) {
        const page = await doc.getPage(idx + 1), v1 = page.getViewport({ scale: 1 });
        off = Math.max(0, page.getViewport({ scale: parseFloat(pg.style.width) / v1.width }).convertToViewportPoint(0, dest[3])[1] - 16);
      }
      view.scrollTo({ top: pg.offsetTop + off - 8, behavior: "smooth" });
      pg.classList.remove("hit"); void pg.offsetWidth; pg.classList.add("hit");
    } catch { }
  }
  // pagina dell'indice: cerca il titolo "Indice" / "Contents" nelle prime pagine
  let tocPage = null;
  async function goToc() {
    if (!doc) return toast("Il PDF non è ancora aperto");
    if (tocPage == null) {
      tocPage = 0;
      const RX = /^(indice( generale)?|sommario|contents|table of contents|inhaltsverzeichnis|table des matières|índice)$/i;
      for (let i = 1; i <= Math.min(doc.numPages, 20) && !tocPage; i++) {
        const tc = await (await doc.getPage(i)).getTextContent();
        const lines = {};
        tc.items.forEach(it => { const y = Math.round(it.transform[5]); lines[y] = (lines[y] || "") + it.str; });
        if (Object.values(lines).some(l => RX.test(l.replace(/\s+/g, " ").trim()))) tocPage = i;
      }
    }
    // prima i segnalibri del PDF (hyperref); altrimenti le voci lette dall'indice stampato
    const out = await doc.getOutline().catch(() => null);
    if (out?.length) return outlineSheet(out);
    const items = tocPage ? await printedToc(tocPage) : [];
    if (items.length) return outlineSheet(items);
    if (tocPage) return jump([tocPage - 1, { name: "Fit" }]);
    toast("Questo PDF non ha un indice");
  }
  // righe del PDF di una pagina: [{ y, s }] dall'alto in basso
  async function pageLines(n) {
    const tc = await (await doc.getPage(n)).getTextContent(), L = {};
    tc.items.forEach(it => { const y = Math.round(it.transform[5]); (L[y] = L[y] || []).push(it); });
    return Object.keys(L).map(Number).sort((a, b) => b - a).map(y => ({ y, s: L[y].sort((p, q) => p.transform[4] - q.transform[4]).map(i => i.str).join(" ").replace(/\s+/g, " ").trim() }));
  }
  let tocItems = null;
  async function printedToc(start) {
    if (tocItems) return tocItems;
    const RX = /^((\d+(\.\d+)*)\s+)?(.+?)[\s.]*?(\d+)$/, items = [];
    // solo il blocco di righe subito dopo il titolo "Indice", finché le righe hanno la forma "1.2 Titolo .... 5"
    const HEAD = /^(indice( generale)?|sommario|contents|table of contents|inhaltsverzeichnis|table des matières|índice)$/i;
    let on = false, done = false;
    for (let n = start; n <= Math.min(doc.numPages, start + 3) && !done; n++) {
      for (const { s } of await pageLines(n)) {
        if (!on) { if (HEAD.test(s)) on = true; continue; }
        const m = s.match(RX);
        if (!m || !/[A-Za-zÀ-ÿ]/.test(m[4]) || m[4].length > 90) { if (items.length && !/^\d+$/.test(s)) { done = true; break; } continue; }
        const title = m[4].replace(/[\s.]+$/, "");
        items.push({ title: (m[2] ? m[2] + "  " : "") + title, num: m[2], name: title, lvl: m[2] ? m[2].split(".").length - 1 : 0 });
      }
      on = on && !done;
    }
    // ogni voce punta alla pagina dove compare il suo titolo (dopo l'indice)
    const norm = s => s.toLowerCase().replace(/[^a-z0-9à-ÿ]/g, "");
    let from = start;
    for (const it of items) {
      const want = norm(it.name);
      for (let n = from; n <= doc.numPages && it.page == null; n++) {
        const ls = await pageLines(n);
        const hit = ls.find(l => { const k = norm(l.s); return k.endsWith(want) && k.length <= want.length + 8 && !(n === start && /\d$/.test(l.s)); });
        if (hit) { it.page = n; it.y = hit.y; from = n; }
      }
      it.dest = it.page ? [it.page - 1, { name: "XYZ" }, 0, it.y + 14] : null;
    }
    return tocItems = items.filter(i => i.dest);
  }
  async function outlineSheet(out) {
    const box = h("div", { class: "outline" });
    const add = (items, lvl) => items.forEach(o => { const l = o.lvl ?? lvl; box.append(h("button", { class: "oitem" + (l === 0 ? " ochap" : " osub"), style: `padding-left:calc(26px + ${l * 1.1}rem)`, onclick: () => closeSheet(o.dest) }, o.title)); if (lvl < 1) add(o.items || [], lvl + 1); });
    add(out, 0);
    const dest = await sheet("Indice", box, [{ label: "Chiudi", ghost: true }]);
    if (dest) jump(dest);
  }
  scr.toc = goToc;
  // dai consigli del Test del χ²: va al paragrafo (segnalibri del PDF, poi indice stampato), altrimenti al capitolo
  async function jumpToSection(j) {
    const norm = s => String(s || "").toLowerCase().replace(/^[\d.\s]+/, "").replace(/[^a-z0-9à-ÿ]/g, "");
    const want = [norm(j.title), norm(j.chapter)];
    const flat = [];
    const walk = (items, lvl) => (items || []).forEach(o => { flat.push({ ...o, lvl }); walk(o.items, lvl + 1); });
    walk(await doc.getOutline().catch(() => null), 0);
    if (!flat.length && tocPage == null) { tocPage = 0; for (let i = 1; i <= Math.min(doc.numPages, 20) && !tocPage; i++) { const ls = await pageLines(i); if (ls.some(l => /^(indice( generale)?|sommario|contents)$/i.test(l.s))) tocPage = i; } }
    if (!flat.length && tocPage) (await printedToc(tocPage)).forEach(o => flat.push({ ...o, title: o.name }));
    const find = (w, from) => w && flat.slice(from).findIndex(o => { const k = norm(o.title); return k && (k === w || (w.length > 12 && (k.startsWith(w) || w.startsWith(k)))); });
    let ci = j.isChapter ? -1 : find(want[1], 0), at = -1;
    if (!j.isChapter) { const k = find(want[0], Math.max(0, ci)); at = k >= 0 ? Math.max(0, ci) + k : find(want[0], 0); }
    if (at < 0) at = ci >= 0 ? ci : find(want[0], 0);
    if (at == null || at < 0) return toast("Non trovo il paragrafo nel PDF: usa l'Indice");
    setTimeout(() => jump(flat[at].dest), 150);
  }
  // numero di pagina mentre si scorre
  view.addEventListener("scroll", () => {
    if (!doc) return;
    passo();
    if (scr.isConnected && !document.hidden && !pinch && !girato() && Math.abs(view.scrollTop - messo) > 1) {
      messo = -1; pos = leggiPos(); clearTimeout(posT); posT = setTimeout(salvaPos, 400);
    }
    const mid = view.scrollTop + view.clientHeight / 2;
    const pg = pagA(mid);
    if (pg?.dataset.n) { const t = `${pg.dataset.n} / ${doc.numPages}`; if (num.textContent !== t) num.textContent = t; num.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => num.classList.remove("on"), 900); }
  }, { passive: true });
  // zoom con due dita: anteprima immediata (CSS), poi pagine ridisegnate nitide
  let pinch = null;
  const lascia = () => { pinch = null; pages.style.transform = ""; };
  view.addEventListener("touchstart", e => {
    if (e.touches.length > 2) return lascia();   // tre o più dita: è un gesto del tablet (per esempio cambiare app), non uno zoom
    if (e.touches.length !== 2 || !doc) return;
    const [a, b] = e.touches, r = view.getBoundingClientRect();
    pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom, s: 1,
      cx: (a.clientX + b.clientX) / 2 - r.left, cy: (a.clientY + b.clientY) / 2 - r.top, sl: view.scrollLeft, st: view.scrollTop };
    // punto della pagina sotto le dita: dopo lo zoom resta lì (gli spazi tra le pagine non si ingrandiscono,
    // quindi moltiplicare lo scorrimento per lo zoom porterebbe su un'altra pagina)
    const y = pinch.st + pinch.cy, x = pinch.sl + pinch.cx;
    const el = pagA(y);
    if (el) pinch.a = { n: +el.dataset.n, y: (y - el.offsetTop) / el.offsetHeight, x: (x - el.offsetLeft) / el.offsetWidth };
  }, { passive: true });
  view.addEventListener("touchmove", e => {
    if (!pinch || e.touches.length !== 2) return;
    e.preventDefault();
    const [a, b] = e.touches;
    pinch.s = Math.min(5 / pinch.z, Math.max(0.6 / pinch.z, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d));
    const ox = pinch.sl + pinch.cx, oy = pinch.st + pinch.cy;
    pages.style.transformOrigin = `${ox}px ${oy}px`; pages.style.transform = `scale(${pinch.s})`;
  }, { passive: false });
  view.addEventListener("touchend", () => {
    if (!pinch) return;
    const p0 = pinch; lascia();
    if (!p0.a || Math.abs(p0.s - 1) < 0.02) return;
    const nz = Math.min(5, Math.max(0.6, p0.z * p0.s));
    zoom = nz;
    misura(); vaiPos(p0.a, p0.cy, p0.cx); pos = leggiPos(); salvaPos();
    ridisegna();
  });
  view.addEventListener("touchcancel", () => lascia());   // gesto interrotto dal sistema: niente zoom a metà
  // La finestra cambia misura: si rifà solo se cambia la larghezza, e mai in secondo piano (l'iPad, cambiando app, gira
  // la pagina per fotografarla): se al ritorno la misura è quella di prima non succede niente
  let giraT = 0;
  const girato = () => view.clientWidth > 60 && Math.min(view.clientWidth - 20, 1000) !== baseW;
  const gira = () => {
    clearTimeout(giraT); if (!scr.isConnected) return;
    place();
    giraT = setTimeout(() => { if (document.hidden || !doc || !scr.isConnected || !girato()) return; lascia(); baseW = Math.min(view.clientWidth - 20, 1000); misura(); vaiPos(pos); ridisegna(); }, 120);
  };
  addEventListener("resize", gira);
  document.addEventListener("visibilitychange", () => { if (!scr.isConnected) return; if (document.hidden) { lascia(); if (posT) salvaPos(); ferma(); congeda(); [...live].forEach(freeCanvas); doc?.cleanup?.().catch?.(() => { }); } else { veloce = false; gira(); chiedi(); } });
  async function download() {
    if (!scr.data) return toast("Nessun PDF da scaricare");
    if (hl && hl.count) return hl.download();   // con le evidenziazioni
    const file = new File([scr.data], ((sum ? sumName + " " : "") + (p.info?.name || p.name)).replace(/[\\/:*?"<>|]/g, "-") + ".pdf", { type: "application/pdf" });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = h("a", { href: URL.createObjectURL(file), download: file.name }); document.body.append(a); a.click(); a.remove();
  }
  // barra per scorrere veloce, con il numero di pagina (milk-scrub.js)
  if (window.MXScrub) MXScrub(view, { page: () => { if (!doc) return null; const mid = view.scrollTop + view.clientHeight / 2;
    const pg = [...pages.children].find(c => c.offsetTop + c.offsetHeight > mid); return pg?.dataset.n ? [pg.dataset.n, doc.numPages] : null; } });
  setTimeout(place, 0);
  setTimeout(() => scr.reload(false), 60);
  return scr;
}

// ---------- compilazione su GitHub (GitHub Actions)
const WF_PATH = ".github/workflows/" + WF;
async function ensureWorkflow(p) {
  const want = await (await fetch("milkex.yml", { cache: "no-store" })).text();
  let cur = null;
  try { cur = await gh(`/repos/${p.full}/contents/${WF_PATH}?ref=${p.branch}`); } catch (e) { if (e.status !== 404) throw e; }
  if (cur && utf8b64(cur.content) === want && !p.hub) return false;
  if (cur && utf8b64(cur.content) === want) {   // repository unico: controlla anche il ramo principale
    let d = null;
    try { d = await gh(`/repos/${p.full}/contents/${WF_PATH}?ref=${encodeURIComponent(p.defBranch)}`); } catch (e) { if (e.status !== 404) throw e; }
    if (d && utf8b64(d.content) === want) return false;
  }
  if (!cur) {
    const ok = await sheet("Compilare su GitHub?", "La prima volta aggiungo al progetto un piccolo file (.github/workflows/milkex.yml) che dice a GitHub come compilarlo. Le compilazioni sono gratuite (fino a circa 2000 minuti al mese).",
      [{ label: "Aggiungi e compila", value: true }, { label: "Annulla", ghost: true }]);
    if (!ok) return null;
  }
  await gh(`/repos/${p.full}/contents/${WF_PATH}`, { method: "PUT", body: { message: "MILKeX Mobile: compilazione su GitHub", content: b64utf8(want), branch: p.branch, ...(cur ? { sha: cur.sha } : {}) } });
  if (p.hub && p.defBranch && p.defBranch !== p.branch) {
    let d = null;
    try { d = await gh(`/repos/${p.full}/contents/${WF_PATH}?ref=${encodeURIComponent(p.defBranch)}`); } catch (e) { if (e.status !== 404) throw e; }
    if (!d || utf8b64(d.content) !== want)
      await gh(`/repos/${p.full}/contents/${WF_PATH}`, { method: "PUT", body: { message: "MILKeX Mobile: compilazione su GitHub", content: b64utf8(want), branch: p.defBranch, ...(d ? { sha: d.sha } : {}) } });
  }
  return true;
}
async function findMain(p) {
  if (p.info?.main) return p.info.main;
  const t = await gh(`/repos/${p.full}/git/trees/${await treeRef(p)}?recursive=1`);
  const tex = t.tree.filter(x => x.type === "blob" && /\.tex$/i.test(x.path)).map(x => x.path).sort((a, b) => a.split("/").length - b.split("/").length);
  for (const f of [...tex.filter(f => /(^|\/)main\.tex$/i.test(f)), ...tex].slice(0, 8)) {
    const c = await gh(`/repos/${p.full}/contents/${enc(f)}?ref=${p.branch}`);
    if (/\\documentclass/.test(utf8b64(c.content))) return f;
  }
  throw new Error("non trovo il documento principale (\\documentclass)");
}
function statusBox(scr) {
  scr.querySelector(".status")?.remove();
  const t = h("div", { class: "t" }), box = h("div", { class: "status", role: "status" }, logo("spin"), t);
  scr.append(box);
  return {
    set(main, sub, bar = true) { window.MX_WAIT_STATUS && window.MX_WAIT_STATUS(main + (sub && /^\d+:\d\d/.test(sub) ? " " + sub.split(" ·")[0] : "")); t.replaceChildren(h("b", {}, main), sub ? h("small", {}, sub) : "", bar ? h("div", { class: "bar2" }, h("i")) : "");
      if (bar && window.MX_GAME_OPEN && !box.querySelector(".waitg")) box.append(h("button", { class: "waitg", onclick: () => window.MX_GAME_OPEN({ wait: true }) }, "Gioca")); },
    end(kind, main, sub, extra) {
      window.MX_WAIT_STATUS && window.MX_WAIT_STATUS(main, true, kind === "ok");
      box.querySelector(".waitg")?.remove(); box.classList.add(kind); box.firstChild.replaceWith(icon(kind === "ok" ? "check" : "close"));
      t.replaceChildren(h("b", {}, main), sub ? h("small", {}, sub) : "", extra || "");
      box.append(h("button", { class: "round x", "aria-label": "Chiudi", title: "Chiudi", onclick: () => close() }, icon("close")));
      const close = () => { box.classList.add("out"); setTimeout(() => box.remove(), 350); };
      if (kind === "ok") setTimeout(close, 3500);
    },
  };
}
let compiling = false;
// ruoli decisi dal proprietario in MILKeX (.milkex/roles.json nel progetto): i visualizzatori leggono soltanto
const _viewerCache = {};
async function isViewer(p) {
  const me = (store.get(MEK) || {}).login || "";
  if (!me || p.full.split("/")[0].toLowerCase() === me.toLowerCase()) return false;
  const k = p.full + "@" + p.branch;
  if (!(k in _viewerCache)) {
    _viewerCache[k] = (async () => {
      try {
        const r = await gh(`/repos/${p.full}/contents/.milkex/roles.json?ref=${encodeURIComponent(p.branch)}`, { accept: "application/vnd.github.raw", raw: true });
        if (!r.ok) return false;
        const j = await r.json();
        return (j.viewers || []).some(u => String(u).toLowerCase() === me.toLowerCase());
      } catch { return false; }
    })();
  }
  return _viewerCache[k];
}
// ---------- condividi: invita un collega (GitHub) e scegli se può modificare o solo leggere
async function shareSheet(p) {
  const me = (store.get(MEK) || {}).login || "";
  if (p.hub) return sheet("Condividi", "Questo progetto sta nel repository unico dei tuoi progetti. La prima volta va condiviso da MILKeX sul computer, che gli crea un repository suo; dopo puoi gestire i collaboratori anche da qui.", [{ label: "Ho capito" }]);
  const path = `/repos/${p.full}/contents/.milkex/roles.json`;
  let viewers = [], sha = null;
  const readRoles = async () => {
    try {
      const j = await gh(`${path}?ref=${encodeURIComponent(p.branch)}`);
      sha = j.sha; viewers = (JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g, "")), c => c.charCodeAt(0)))).viewers || []).map(String);
    } catch (e) { if (e.status !== 404) throw e; viewers = []; sha = null; }
  };
  const setRole = async (user, role) => {
    await readRoles();
    const v = viewers.filter(u => u.toLowerCase() !== user.toLowerCase());
    if (role === "viewer") v.push(user);
    v.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    if (JSON.stringify(v) === JSON.stringify(viewers)) return;
    await gh(path, { method: "PUT", body: { message: `MILKeX: ${user} ${role === "viewer" ? "solo visualizzatore" : "può modificare"}`, branch: p.branch,
      content: b64utf8(JSON.stringify({ viewers: v }, null, 2)), ...(sha ? { sha } : {}) } });
    viewers = v;
  };
  const list = h("div", { class: "shlist" }, h("div", { class: "tokhelp" }, "Carico i collaboratori…"));
  const who = keepDraft(h("input", { class: "field", placeholder: "Username GitHub o email del collega", "aria-label": "Username GitHub o email del collega", autocomplete: "off", autocapitalize: "off" }), "inv:" + pk(p));
  const role = h("select", { class: "field", "aria-label": "Ruolo del collega" }, h("option", { value: "edit" }, "Può modificare"), h("option", { value: "viewer" }, "Solo visualizzatore"));
  const msg = h("div", { class: "tokhelp", role: "status" });
  const roleSel = (user, cur) => {
    const s = h("select", { class: "field small", "aria-label": "Ruolo di " + user }, h("option", { value: "edit" }, "Può modificare"), h("option", { value: "viewer" }, "Solo visualizzatore"));
    s.value = cur;
    s.onchange = async () => { s.disabled = true; try { await setRole(user, s.value); toast("Ruolo aggiornato"); } catch (e) { toast(e.message); s.value = cur; } s.disabled = false; };
    return s;
  };
  const draw = async () => {
    try {
      const [cols, inv] = await Promise.all([gh(`/repos/${p.full}/collaborators?per_page=100`), gh(`/repos/${p.full}/invitations?per_page=100`), readRoles()]);
      const vs = new Set(viewers.map(u => u.toLowerCase()));
      const rows = cols.filter(c => c.login.toLowerCase() !== me.toLowerCase()).map(c =>
        h("div", { class: "shrow" }, h("img", { src: c.avatar_url, alt: "" }), h("b", {}, c.login), roleSel(c.login, vs.has(c.login.toLowerCase()) ? "viewer" : "edit")));
      (inv || []).forEach(i => i.invitee && rows.push(h("div", { class: "shrow" }, h("img", { src: i.invitee.avatar_url, alt: "" }), h("b", {}, i.invitee.login, h("small", {}, " invito in attesa")),
        roleSel(i.invitee.login, vs.has(i.invitee.login.toLowerCase()) ? "viewer" : "edit"))));
      list.replaceChildren(...(rows.length ? rows : [h("div", { class: "tokhelp" }, "Per ora il progetto è solo tuo.")]));
    } catch (e) { list.replaceChildren(h("div", { class: "err" }, e.status === 403 || e.status === 404 ? "Solo il proprietario può gestire chi accede al progetto." : e.message)); }
  };
  const send = h("button", { class: "cta", onclick: async () => {
    let user = who.value.trim().replace(/^@/, "");
    if (!user) return;
    send.disabled = true; msg.textContent = "";
    try {
      if (user.includes("@")) {
        const r = await gh(`/search/users?q=${encodeURIComponent(user + " in:email")}`);
        if (!r.items?.length) throw new Error(`Nessun account GitHub mostra pubblicamente l'email ${user}. Chiedi al collega il suo username GitHub.`);
        user = r.items[0].login;
      }
      const r = await gh(`/repos/${p.full}/collaborators/${encodeURIComponent(user)}`, { method: "PUT", body: { permission: "push" } });
      if (role.value === "viewer") await setRole(user, "viewer");
      msg.textContent = r ? `Invito inviato a ${user}: riceverà un'email da GitHub da accettare.` : `${user} ha già accesso al progetto.`;
      who.value = ""; delete drafts["inv:" + pk(p)]; draw();
    } catch (e) { msg.textContent = e.status === 404 ? `Utente «${user}» non trovato.` : e.message; }
    send.disabled = false;
  } }, "Invita");
  const box = h("div", { class: "share" }, list, h("div", { class: "sect" }, "Invita un collega"), who, role, send, msg);
  draw();
  return sheet("Condividi " + (p.info?.name || p.name), box, [{ label: "Chiudi", ghost: true }]);
}
const RO_MSG = "Sei solo visualizzatore di questo progetto: puoi leggerlo ma non modificarlo né compilarlo.";
async function compile(p, scr) {
  if (compiling) return toast("Compilazione già in corso…");
  if (await isViewer(p)) return toast(RO_MSG);
  compiling = true;
  const st = statusBox(scr);
  try {
    st.set("Preparo la compilazione…", p.full);
    const added = await ensureWorkflow(p);
    if (added === null) { scr.querySelector(".status")?.remove(); return; }
    const main = await findMain(p);
    const me = store.get(MEK) || {};
    const t0 = Date.now();
    for (let i = 0; ; i++) {   // un file appena aggiunto può impiegare qualche secondo a essere visto da GitHub
      try {
        await gh(`/repos/${p.full}/actions/workflows/${WF}/dispatches`, { method: "POST",
          body: { ref: p.branch, inputs: { main, engine: p.info?.compiler || "pdflatex", by: me.name || me.login || "" } } });
        break;
      } catch (e) { if (i >= 6 || e.status !== 404) throw e; await new Promise(r => setTimeout(r, 3000)); }
    }
    st.set("GitHub sta compilando…", "Di solito ci vogliono 1–2 minuti. Puoi intanto leggere il PDF o giocare.");
    let run = null;
    while (true) {
      await new Promise(r => setTimeout(r, 5000));
      const rs = await gh(`/repos/${p.full}/actions/workflows/${WF}/runs?event=workflow_dispatch&per_page=5${p.hub ? "&branch=" + encodeURIComponent(p.branch) : ""}`);
      run = rs.workflow_runs.find(r => new Date(r.created_at).getTime() > t0 - 60000) || run;
      if (!run) continue;
      const sec = ((Date.now() - t0) / 1000) | 0;
      st.set(run.status === "queued" ? "In coda su GitHub…" : "GitHub sta compilando…", `${(sec / 60) | 0}:${String(sec % 60).padStart(2, "0")} · di solito 1–2 minuti`);
      if (run.status === "completed") break;
      if (Date.now() - t0 > 20 * 60000) throw new Error("la compilazione sta impiegando troppo");
    }
    // nuovo PDF e informazioni
    const res = await gh(`/repos/${p.full}/contents/milkex.json?ref=${encodeURIComponent(pdfRef(p))}`, { accept: "application/vnd.github.raw", raw: true });
    const info = res.ok ? await res.json() : null;
    if (info && info.newPdf !== false) {
      p.info = info; rememberPdf(pk(p), info);
      store.set("projects", (store.get("projects") || []).map(x => pk(x) === pk(p) ? { ...x, info } : x));
      await scr.reload(true);
      if (info.ok) st.end("ok", "PDF aggiornato", "Compilato su GitHub " + ago(info.compiledAt));
      else st.end("err", "PDF aggiornato, con errori", "LaTeX ha segnalato degli errori: il PDF potrebbe essere incompleto.", await errorsBox(p));
    } else st.end("err", "Compilazione non riuscita", "Non è stato prodotto un PDF nuovo.", await errorsBox(p));
  } catch (e) {
    if (e.auth) return start();
    st.end("err", "Compilazione non riuscita", e.message);
  } finally { compiling = false; }
}
async function errorsBox(p) {
  try {
    const r = await gh(`/repos/${p.full}/contents/compile.log?ref=${encodeURIComponent(pdfRef(p))}`, { accept: "application/vnd.github.raw", raw: true });
    if (!r.ok) return "";
    const log = await r.text();
    const errs = log.split("\n").filter(l => /^(!|.+:\d+: )/.test(l)).slice(0, 8).join("\n");
    return errs ? h("div", { class: "logs" }, errs) : "";
  } catch { return ""; }
}

// ---------- file del progetto e modifica
function filesScreen(p) {
  const list = h("div", {}, ...Array.from({ length: 6 }, () => h("div", { class: "skel", style: "height:3.2rem" })));
  const scr = h("div", { class: "screen" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()),
      h("h1", {}, "File", h("small", {}, p.info?.name || p.name))),
    h("div", { class: "scroll" }, h("div", { class: "wrapc" }, list)));
  (async () => {
    try {
      const t = await gh(`/repos/${p.full}/git/trees/${await treeRef(p)}?recursive=1`);
      const files = t.tree.filter(x => x.type === "blob" && TEXT.test(x.path) && !x.path.startsWith(".github/"))
        .sort((a, b) => (a.path.split("/").length - b.path.split("/").length) || a.path.localeCompare(b.path));
      const main = p.info?.main;
      list.replaceChildren(...files.map((f, i) => h("button", { class: "file" + (f.path === main ? " mainf" : ""), style: `animation-delay:${Math.min(i, 12) * 30}ms`,
        onclick: () => go(() => editScreen(p, f.path)) }, icon(/\.tex$/i.test(f.path) ? "page" : "code"), h("span", {}, f.path),
        f.path === main ? h("small", {}, "principale") : h("small", {}, ((f.size || 0) / 1024).toFixed(1) + " KB"))));
      if (!files.length) list.replaceChildren(h("div", { class: "empty" }, mascot(), "Nessun file di testo nel progetto."));
    } catch (e) { list.replaceChildren(h("div", { class: "empty" }, "Non riesco a leggere i file: " + why(e))); }
  })();
  return scr;
}
function editScreen(p, path) {
  const ta = h("textarea", { class: "editor", spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off", "aria-label": "Codice LaTeX di " + path, disabled: true });
  let sha = null, orig = "";
  const save = h("button", { class: "round hot", "aria-label": "Salva", title: "Salva", disabled: true, onclick: () => doSave() }, icon("check"));
  const ins = s => { const a = ta.selectionStart, b = ta.selectionEnd; ta.setRangeText(s, a, b, "end"); if (s.endsWith("}") && s.includes("{}")) { ta.selectionStart = ta.selectionEnd = a + s.indexOf("{}") + 1; } ta.focus(); ta.dispatchEvent(new Event("input")); };
  const keys = h("div", { class: "keys", role: "group", "aria-label": "Simboli LaTeX" }, ["\\", "{}", "$$", "[]", "^", "_", "&", "%", "\\frac{}", "\\begin{}", "\\item "].map(k =>
    // il tasto scrive solo con un tocco fermo: trascinando la barra per scorrerla non inserisce nulla
    h("button", { onclick: e => { if (!e.detail) ins(k); },   // da tastiera
      onpointerdown: e => { e.preventDefault(); e.currentTarget._x = e.clientX; },
      onpointerup: e => { if (Math.abs(e.clientX - (e.currentTarget._x ?? 1e9)) < 10) ins(k); e.currentTarget._x = null; },
      onpointercancel: e => { e.currentTarget._x = null; } }, k.trim())));
  // ricerca nel codice: le occorrenze si colorano su uno strato dietro al testo (stessa impaginazione del campo)
  const hl = h("div", { class: "edhl", "aria-hidden": "true" });
  let fm = [], fi = -1, fq2 = "", ft = 0;
  const escH = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const fPaint = scroll => {
    if (!fm.length) { hl.innerHTML = ""; fb.count(0, 0); return; }
    const v = ta.value; let out = "", at = 0;
    fm.forEach((a, k) => { out += escH(v.slice(at, a)) + `<mark${k === fi ? ' class="cur"' : ""}>` + escH(v.slice(a, a + fq2.length)) + "</mark>"; at = a + fq2.length; });
    hl.innerHTML = out + escH(v.slice(at)) + "\n";
    fb.count(fi, fm.length);
    if (scroll) { const m = hl.querySelector("mark.cur"); if (m) ta.scrollTop = Math.max(0, m.offsetTop - ta.clientHeight / 3); }
    hl.scrollTop = ta.scrollTop;
  };
  const fFind = (q, keep) => {
    fq2 = q; fm = [];
    if (q) { const v = ta.value.toLocaleLowerCase(), k = q.toLocaleLowerCase(); let j = v.indexOf(k); while (j >= 0) { fm.push(j); j = v.indexOf(k, j + k.length); } }
    if (!keep) { const c = ta.selectionStart || 0; fi = fm.length ? Math.max(0, fm.findIndex(a => a >= c)) : -1; } else fi = Math.min(fi, fm.length - 1);
    fPaint(!keep);
  };
  const fb = findBar("Cerca nel codice", q => fFind(q), d => { if (!fm.length) return; fi = (fi + d + fm.length) % fm.length; fPaint(true); }, () => { fm = []; fPaint(); });
  ta.addEventListener("scroll", () => { hl.scrollTop = ta.scrollTop; }, { passive: true });
  ta.oninput = () => { save.disabled = ta.value === orig; if (fq2 && !fb.el.hidden) { clearTimeout(ft); ft = setTimeout(() => fFind(fq2, true), 250); } };
  const findBtn = h("button", { class: "round", "aria-label": "Cerca nel codice", title: "Cerca nel codice", onclick: () => fb.toggle() }, icon("search"));
  fb.btn = findBtn;
  // simboli che continuano a destra: il bordo sfuma finché non si arriva in fondo
  const kmore = () => keys.classList.toggle("more", keys.scrollWidth - keys.scrollLeft - keys.clientWidth > 6);
  keys.addEventListener("scroll", kmore, { passive: true }); new ResizeObserver(kmore).observe(keys);
  const scr = h("div", { class: "screen" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => leave() }, backIcon()),
      h("h1", {}, path.split("/").pop(), h("small", {}, p.info?.name || p.name)), findBtn, save),
    fb.el, keys, h("div", { class: "edwrap" }, hl, ta));
  let left = false;
  const leave = async () => {
    if (ta.value !== orig && !ta.disabled) {
      const v = await sheet("Modifiche non salvate", "Vuoi salvarle su GitHub prima di uscire?", [{ label: "Salva", value: "s" }, { label: "Annulla", ghost: true }, { label: "Esci senza salvare", value: "x", ghost: true, danger: true, far: true }]);
      if (v === "s") { const r = await doSave(); if (!r || r === "gone") return; } else if (v !== "x") return;
    }
    left = true; history.back();
  };
  // anche la freccia del telefono chiede cosa fare delle modifiche
  scr.onBack = () => { if (left || ta.disabled || ta.value === orig) return false; Promise.resolve().then(leave); return true; };   // dopo che la voce della schermata è tornata nella cronologia
  async function doSave() {
    save.disabled = true;
    try {
      const me = store.get(MEK) || {};
      const r = await gh(`/repos/${p.full}/contents/${enc(path)}`, { method: "PUT",
        body: { message: `MILKeX Mobile: modifiche di ${me.name || me.login}`, content: b64utf8(ta.value), sha, branch: p.branch } });
      sha = r.content.sha; orig = ta.value;
      const v = await sheet("Salvato su GitHub", "MILKeX sul computer riceverà la modifica alla prossima sincronizzazione. Vuoi aggiornare il PDF adesso?",
        [{ label: "Compila", value: true }, { label: "Più tardi", ghost: true }]);
      if (v) { left = true; history.go(-2); setTimeout(() => { if (current?.reload) compile(p, current); }, 500); return "gone"; }   // dal codice al PDF: due schermate indietro
      return true;
    } catch (e) {
      save.disabled = false;
      await sheet("Non salvato", e.status === 409 ? "Il file è stato modificato da qualcun altro nel frattempo: riaprilo per vedere la versione aggiornata." : noNet(e) ? "Manca la rete: controlla la connessione e riprova. Il testo resta qui." : e.message, [{ label: "OK" }]);
      return false;
    }
  }
  (async () => {
    try {
      const c = await gh(`/repos/${p.full}/contents/${enc(path)}?ref=${p.branch}`);
      sha = c.sha; orig = ta.value = utf8b64(c.content); ta.disabled = false;
      if (await isViewer(p)) { ta.readOnly = true; save.remove(); keys.remove(); toast(RO_MSG); }
    } catch (e) { ta.value = "Non riesco ad aprire il file: " + why(e); }
  })();
  return scr;
}

// ---------------------------------------------------------------- Test del χ² (quiz a tempo)
// domande in quiz/domande.json del progetto; i risultati di questo telefono in quiz/risultati/<utente>-telefono.json
// (il computer scrive in <utente>-computer.json: file diversi, così non ci sono conflitti alla sincronizzazione)
function quizScreen(p) {
  const me = ((store.get(MEK) || {}).login || "utente").toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
  const path = `quiz/risultati/${me}-telefono.json`, ref = encodeURIComponent(p.branch);
  const pendKey = "quizpend:" + p.full + "#" + p.branch;
  const raw = async f => { const r = await gh(`/repos/${p.full}/contents/${enc(f)}?ref=${ref}`, { accept: "application/vnd.github.raw", raw: true }); if (r.status === 404) return null; if (!r.ok) throw new Error("GitHub ha risposto " + r.status); return r.json(); };
  async function load() {
    const d = await raw("quiz/domande.json").catch(e => { throw e; }) || {};
    let res = [];
    try {
      const ls = await gh(`/repos/${p.full}/contents/quiz/risultati?ref=${ref}`);
      const mine = (Array.isArray(ls) ? ls : []).filter(f => f.name.toLowerCase().startsWith(me + "-") && f.name.endsWith(".json"));
      for (const f of await Promise.all(mine.map(f => raw("quiz/risultati/" + f.name).catch(() => null)))) if (Array.isArray(f)) res = res.concat(f);
    } catch (e) { if (e.status !== 404) throw e; }
    const pend = store.get(pendKey) || [];
    const seen = new Set(); res = res.concat(pend).filter(r => r && !seen.has(r.id) && seen.add(r.id));
    return { questions: d.questions || [], results: res };
  }
  async function saveResult(r) {
    r.device = "telefono";
    const todo = (store.get(pendKey) || []).filter(x => x.id !== r.id).concat([r]);
    store.set(pendKey, todo);
    for (let tries = 0; tries < 3; tries++) {
      let sha, log = [];
      try { const c = await gh(`/repos/${p.full}/contents/${enc(path)}?ref=${ref}`); sha = c.sha; log = JSON.parse(utf8b64(c.content || "") || "[]"); }
      catch (e) { if (e.status !== 404) throw e; }
      const ids = new Set(log.map(x => x.id));
      log = log.concat(todo.filter(x => !ids.has(x.id))).slice(-400);
      try {
        await gh(`/repos/${p.full}/contents/${enc(path)}`, { method: "PUT", body: { message: "MILKeX Mobile: risultato del Test del χ²", content: b64utf8(JSON.stringify(log)), sha, branch: p.branch } });
        store.set(pendKey, []); return;
      } catch (e) { if (e.status !== 409 && e.status !== 422) throw e; }
    }
    throw new Error("salvataggio non riuscito");
  }
  const body = h("div", { class: "scroll" });
  const scr = h("div", { class: "screen" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => { if (!chi?.back?.()) history.back(); } }, backIcon()),
      h("h1", {}, "Test del χ²", h("small", {}, p.info?.name || p.name))), body);
  // sezione Domande: riscrive quiz/domande.json su GitHub (con lo sha del momento, riprovando se nel frattempo è cambiato)
  async function saveQuestions(list) {
    if (await isViewer(p)) throw new Error("hai solo il permesso di lettura su questo progetto");
    for (let tries = 0; tries < 3; tries++) {
      let sha;
      try { sha = (await gh(`/repos/${p.full}/contents/quiz/domande.json?ref=${ref}`)).sha; } catch (e) { if (e.status !== 404) throw e; }
      try {
        await gh(`/repos/${p.full}/contents/quiz/domande.json`, { method: "PUT", body: { message: "MILKeX Mobile: domande del Test del χ²", content: b64utf8(JSON.stringify({ version: 1, questions: list }, null, 1)), sha, branch: p.branch } });
        return { questions: list };
      } catch (e) { if (e.status !== 409 && e.status !== 422) throw e; }
    }
    throw new Error("salvataggio non riuscito");
  }
  const openSection = x => go(() => viewerScreen({ ...p, jumpTo: x }));
  let chi = null;
  scr.scorta = true; scr.onBack = () => !!chi?.back?.();   // la freccia del telefono fa come quella in alto: prima esce dal quiz, poi dal Test
  const run = () => window.MX_CHI ? chi = MX_CHI(body, { load, saveResult, saveQuestions, key: p.full + "#" + p.branch, openSection }) : body.replaceChildren(h("div", { class: "empty" }, "Aggiorna MILKeX Mobile per usare il Test."));
  setTimeout(run, 0);
  return scr;
}

// ---------------------------------------------------------------- preparazione all'esame
// gli argomenti si leggono dagli appunti su GitHub; le spunte di questo telefono in quiz/esame/<utente>-telefono.json (il computer ha il suo file).
// Restano anche sul dispositivo, così la mappa si apre subito e senza rete; partono insieme quando ci si ferma
function esameScreen(p) {
  const me = ((store.get(MEK) || {}).login || "utente").toLowerCase().replace(/[^a-z0-9._-]+/g, "-"), ref = encodeURIComponent(p.branch);
  const path = `quiz/esame/${me}-telefono.json`, kc = "esame:" + pk(p), kp = "esamepend:" + pk(p), url = f => `/repos/${p.full}/contents/${enc(f)}?ref=${ref}`;
  const testo = async f => { const r = await gh(url(f), { accept: "application/vnd.github.raw", raw: true }); if (r.status === 404) return null; if (!r.ok) throw new Error("GitHub ha risposto " + r.status); return r.text(); };
  const json = async f => { try { return JSON.parse(await testo(f) || "null"); } catch (e) { if (e instanceof SyntaxError) return null; throw e; } };
  const pieno = s => !!(s && (s.data || Object.keys(s.a || {}).length));
  let timer = 0, corsa = null, detto = false;
  async function load(prima) {
    const c = store.get(kc); if (c) prima({ ...c, stato: MX_ESAME.unisci(c.stato, store.get(kp)) });
    const [titoli, pc, tel, ls] = await Promise.all([findMain(p).then(m => MX_ESAME.titoli(m, testo)), json(`quiz/esame/${me}-computer.json`), json(path),
      gh(url("quiz/risultati")).catch(e => { if (e.status === 404) return []; throw e; })]);
    const mine = (Array.isArray(ls) ? ls : []).filter(f => f.name.toLowerCase().startsWith(me + "-") && f.name.endsWith(".json"));
    const risultati = (await Promise.all(mine.map(f => json("quiz/risultati/" + f.name).catch(() => null)))).filter(Array.isArray).flat().sort((a, b) => a.time - b.time).slice(-60)
      .map(r => ({ time: r.time, answers: (r.answers || []).map(a => ({ topic: a.topic, ok: a.ok })) }));
    const D = { titoli, mac: titoli.mac, risultati, stato: MX_ESAME.unisci(pc, tel, store.get(kp)) };
    store.set(kc, D); if (pieno(store.get(kp))) manda().catch(() => { });
    return D;
  }
  // unisce le spunte in attesa al file su GitHub, con lo sha del momento, riprovando se nel frattempo è cambiato
  const manda = () => corsa ||= (async () => {
    clearTimeout(timer); timer = 0; const da = store.get(kp); if (!pieno(da)) return;
    if (await isViewer(p)) { if (!detto) toast("Hai solo il permesso di lettura: le spunte restano su questo dispositivo", 4200); detto = true; return; }
    for (let i = 0; i < 3; i++) {
      let sha, su = null;
      try { const c = await gh(url(path)); sha = c.sha; su = JSON.parse(utf8b64(c.content || "") || "null"); } catch (e) { if (e.status !== 404 && !(e instanceof SyntaxError)) throw e; }
      try { await gh(`/repos/${p.full}/contents/${enc(path)}`, { method: "PUT", body: { message: "MILKeX Mobile: preparazione all'esame", content: b64utf8(JSON.stringify(MX_ESAME.unisci(su, da))), sha, branch: p.branch } }); }
      catch (e) { if (e.status === 409 || e.status === 422) continue; throw e; }
      const ora = store.get(kp) || {}, a = Object.fromEntries(Object.entries(ora.a || {}).filter(([k, v]) => da.a?.[k]?.s !== v.s)), data = ora.data && ora.data.s !== da.data?.s ? ora.data : undefined;   // ciò che è cambiato durante l'invio resta in attesa
      store.set(kp, pieno({ a, data }) ? { a, data } : null); return;
    }
    throw new Error("salvataggio non riuscito");
  })().finally(() => { corsa = null; });
  const invia = () => manda().catch(e => { if (!detto) toast("Le spunte sono salvate qui: partono appena torna la rete", 3600); detto = true; });
  const save = async s => {
    store.set(kp, MX_ESAME.unisci(store.get(kp), s)); const c = store.get(kc); if (c) store.set(kc, { ...c, stato: MX_ESAME.unisci(c.stato, s) });
    clearTimeout(timer); timer = setTimeout(invia, 5000);
  };
  const via = () => { if (document.hidden && timer) invia(); };
  const body = h("div", { class: "scroll" });
  const scr = h("div", { class: "screen s-esame" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()), h("h1", {}, "Preparazione all'esame", h("small", {}, p.info?.name || p.name))), body);
  document.addEventListener("visibilitychange", via);
  scr.leaving = () => { document.removeEventListener("visibilitychange", via); if (timer) invia(); };
  setTimeout(() => window.MX_ESAME ? MX_ESAME(body, { load, save, toast, key: pk(p), katex: ROOT + "vendor/katex/", openSection: x => go(() => viewerScreen({ ...p, jumpTo: x })) })
    : body.replaceChildren(h("div", { class: "empty" }, "Aggiorna MILKeX Mobile per usare la preparazione all'esame.")), 0);
  return scr;
}

// ---------------------------------------------------------------- avvio
async function start() {
  layers.splice(0).forEach(L => L.kill?.()); if (MOB) $("#app").inert = false;
  current?.leaving?.();
  stack.length = 0; scorta = 0; uscendo = false; $("#app").replaceChildren(); current = null;
  // MILKeX Games: solo i giochi, aperti a tutti (niente GitHub, niente progetti)
  if (window.MX_GAMES) {
    // chi ha accesso a MILKeX può entrare con GitHub per ritrovare i progressi; gli altri giocano come sempre
    const t = location.hash.match(/[#&]t=([^&]+)/), le = location.hash.match(/[#&]loginerr=([^&]+)/);
    if (t || le) history.replaceState(null, "", location.pathname);
    stack.push(gamesScreen); show(gamesScreen()); history.replaceState({ d: 1 }, ""); privacyNote();
    if (le) toast(decodeURIComponent(le[1]), 3600);
    codeLink();
    if (t) {
      store.set(PK, null); store.set(TK, decodeURIComponent(t[1]));
      try { await permesso(true); toast(`Collegato come @${store.get(MEK).login}: i progressi dei giochi sono gli stessi di MILKeX`, 4200); window.MX_SYNC && window.MX_SYNC(); }
      catch (e) { toast(e.auth ? "Accesso non riuscito: " + e.message : "Accesso salvato, ma il server non risponde: riprovo da solo", 5000); }
    } else checkToken();
    perso();
    return;
  }
  // collegamento dal codice QR del computer: il token arriva nel frammento (#t=…), che non lascia il dispositivo
  const m = location.hash.match(/[#&]t=([^&]+)/);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const nuova = !!m && decodeURIComponent(m[1]) !== token();   // l'icona sull'iPad riapre ogni volta l'indirizzo con la stessa chiave: non è un accesso nuovo
  if (m) store.set(TK, decodeURIComponent(m[1]));
  // accesso con GitHub annullato o non riuscito: lo si dice nella schermata di benvenuto
  const le = location.hash.match(/[#&]loginerr=([^&]+)/);
  if (le) { history.replaceState(null, "", location.pathname); if (!token()) { stack.push(() => welcomeScreen()); return show(welcomeScreen(decodeURIComponent(le[1]))); } }
  // nell'app installata l'indirizzo si pulisce; nel browser resta, per installarla già collegata
  // solo su iPhone e iPad (l'app installata non vede la memoria di Safari) e solo per dieci minuti dopo l'accesso:
  // un indirizzo con la chiave, se condiviso per sbaglio, aprirebbe l'account a chi lo riceve
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (m) store.set("tokat", Date.now());
  const keep = !standalone && ios && Date.now() - (+store.get("tokat") || 0) < 600000;
  if (!keep) { if (m || /[#&]t=/.test(location.hash)) history.replaceState(null, "", location.pathname); }
  else setTimeout(() => { if (/[#&]t=/.test(location.hash)) history.replaceState(history.state, "", location.pathname); }, 600000);
  if (!token()) { stack.push(() => welcomeScreen()); return show(welcomeScreen()); }
  if (nuova) store.set(MEK, null);
  if (store.get(MEK)) checkToken();   // già collegato: si apre subito, GitHub si controlla intanto
  else {
    const entra = async () => {
      show(h("div", { class: "screen" }, h("div", { class: "scroll" }, h("div", { class: "empty", role: "status" }, "Mi collego a GitHub…"))));
      try { await loadMe(); return true; }
      catch (e) {
        if (!noNet(e)) { store.set(TK, null); show(welcomeScreen(e.message)); return false; }
        // manca solo la rete: l'accesso resta salvato e si riprova
        show(h("div", { class: "screen" }, h("div", { class: "scroll" }, retryBox("GitHub non risponde. Controlla la connessione, e la VPN se è accesa, poi riprova.", () => start()))));
        return false;
      }
    };
    if (!await entra()) return;
  }
  stack.push(homeScreen); show(homeScreen()); history.replaceState({ d: 1 }, "");
}
(function boot() {
  const s = $("#splash");
  if (s) {
    let first = true; try { first = !sessionStorage.getItem("mx.splash"); sessionStorage.setItem("mx.splash", "1"); } catch { }
    $("#logoTpl").append(s.querySelector("svg").cloneNode(true));
    if (first) { s.classList.add("go"); setTimeout(() => { s.classList.add("out"); setTimeout(() => s.remove(), 500); }, 3000); }
    else s.remove();
  }
  start();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { });
  if ("serviceWorker" in navigator && window.pdfjsLib) setTimeout(tieniApp, 4000);
  if (window.MX_GAMES) setTimeout(tieniGiochi, 5000);
  // tornando sull'app aggiorna l'elenco
  document.addEventListener("visibilitychange", () => { if (!document.hidden && current?.refresh) current.refresh(); });
})();

// giochi della mucca: solo nell'elenco dei progetti (non mentre si legge un PDF)
window.MX_PLAYGROUND = () => !!(current && current.classList.contains("lab"));
window.MX_GH_TOKEN = () => token();
window.MX_GH_LOGIN = () => (token() && (store.get(MEK) || {}).login) || "";   // il nome nei giochi di chi ha fatto l'accesso
// accesso scaduto o revocato su GitHub: il dispositivo si scollega invece di dire «collegato» per sempre
window.MX_GH_EXPIRED = () => { if (window.MX_GAMES) return checkToken(true); store.set(TK, null); store.set(MEK, null); };
async function checkToken(forza) {
  if (!token() || !navigator.onLine) return;
  if (window.MX_GAMES) return permesso(forza).then(() => { }, e => { if (e.auth) perso(); });
  try { const me = await gh("/user"); store.set(MEK, { login: me.login, name: me.name || me.login, avatar: me.avatar_url }); }
  catch (e) { if (e.auth) { toast(e.message, 6000); if (!window.MX_GAMES) start(); } }
}

// ---------- nuova versione dell'app: si aggiorna con un tocco, il collegamento resta salvato
async function checkAppUpdate() {
  try {
    const cur = ((document.querySelector('script[src*="app.js"]') || {}).src || "").match(/[?&]v=([\w.]+)/)?.[1];
    if (!cur) return;
    const v = (await (await fetch("version.txt?t=" + Date.now(), { cache: "no-store" })).text()).trim();
    if (!/^[\d.]+$/.test(v) || v === cur || document.getElementById("appupd")) return;
    const bar = document.createElement("div"); bar.id = "appupd";
    bar.innerHTML = `<span>È pronta MILKeX ${window.MX_GAMES ? "Games" : "Mobile"} <b>${v}</b></span><button>Aggiorna ora</button>`;
    bar.querySelector("button").onclick = async () => {
      bar.querySelector("button").textContent = "Aggiorno…";
      try { await caches.delete("milkex-mobile-shell"); } catch { }   // i PDF e i giochi salvati restano: li aggiornano tieniPdf e tieniGiochi
      try { const r = await navigator.serviceWorker?.getRegistration(); await r?.update(); } catch { }
      location.replace(location.pathname + "?v=" + v + location.hash);
    };
    document.body.append(bar);
  } catch { }
}
setTimeout(checkAppUpdate, 2500);
// ---------- novità: una volta sola, alla prima apertura dopo un aggiornamento (come MILKeX sul computer)
async function whatsNew() {
  let w; try { w = await (await fetch("novita.json?t=" + Date.now(), { cache: "no-store" })).json(); } catch { return; }
  if (!w || !w.version) return;
  const seen = store.get("seenVersion");
  if (!seen) { store.set("seenVersion", w.version); return; }   // prima volta su questo dispositivo: niente novità
  if (seen === w.version || !w.notes) { store.set("seenVersion", w.version); return; }
  if (document.querySelector(".sheet") || !current || current.querySelector(".welcome")) return setTimeout(whatsNew, 2000);
  const items = w.notes.split("\n").map(l => l.trim()).filter(Boolean);
  const md = t => { const e = h("span"); e.innerHTML = t.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>"); return e; };
  const mimi = document.documentElement.dataset.theme !== "dark", cowName = mimi ? "Mimì" : "Mumù";
  const cow = h("div", { class: "wncow" });
  cow.innerHTML = `<canvas aria-hidden="true"></canvas><i>${cowName} ha montato l'aggiornamento: tutto in ordine!</i>`;
  setTimeout(() => window.MX_COW && window.MX_COW.site && window.MX_COW.site(cow.firstChild, !mimi), 0);
  const body = h("div", { class: "wn" }, cow,
    h("div", { class: "wnhead" }, h("span", { class: "wnver" }, "v" + w.version), h("span", {}, `Hai aggiornato MILKeX Mobile dalla ${seen}. Ecco cosa c'è di nuovo:`)),
    h("ul", { class: "wnlist" }, items.filter(l => /^[-*]\s/.test(l)).map(l => h("li", {}, md(l.replace(/^[-*]\s+/, ""))))),
    ...items.filter(l => !/^[-*]\s/.test(l) && !/^#/.test(l)).map(l => h("p", {}, md(l))));
  await sheet("Novità di MILKeX " + w.version, body, [{ label: "Ho capito", value: true }]);
  store.set("seenVersion", w.version);
}
setTimeout(whatsNew, 3500);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkAppUpdate(); });

// ---------- sezione Giochi: il laboratorio della mucca e Nightmare before the exam
function gameIcon() {
  const s = document.createElement("span");
  s.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6L14 15h-4l-1 .6A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4z"/><path d="M7 11v3M5.5 12.5h3M16 12h.01M18 13.5h.01"/></svg>';
  return s.firstChild;
}
// sito delle simulazioni: sta accanto a MILKeX Mobile (stesso proprietario su GitHub Pages)
function simsIcon() {
  const s = document.createElement("span");
  s.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="1.8" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>';
  return s.firstChild;
}
function openSims() {
  const url = /github\.io$/.test(location.hostname) ? location.origin + "/milkex-simulazioni/" : "https://gabrytucci.github.io/milkex-simulazioni/";
  const w = window.open(url, "_blank"); if (w) w.opener = null; else location.href = url;
}
// classifiche dei giochi, consultabili in qualunque momento
function trophyButton() {   // coppa (il percorso è qui dentro: la schermata dei giochi può nascere prima che il resto del file sia letto)
  return h("button", { class: "round", "aria-label": "Classifica", title: "Classifica", onclick: () => leaderboardSheet() }, icSvg("M8 4h8v3a4 4 0 0 1-8 0zM8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4M12 11v4M9 20h6M10 15h4l1 5H9z"));
}
// immagine di un gioco nelle classifiche: l'oggetto del laboratorio (milk-lab.js)
function gamePic(cls) { const i = window.MX_LAB && window.MX_LAB.figura(cls); return h("div", { class: "gpic" }, i); }
async function leaderboardSheet() {   // la schermata vera è MX_BOARD, in milk-game.js
  const box = h("div", {});
  if (!window.MX_BOARD) { toast("Classifica non disponibile"); return; }
  window.MX_BOARD(box, { pic: gamePic, me: () => (token() && (store.get(MEK) || {}).login) || "" });
  const v = await sheet("Classifiche", box, [{ label: "Segnala un nome", value: "rep", ghost: true }, { label: "Chiudi", ghost: true }]);
  if (v === "rep") reportSheet([...box.querySelectorAll(".pwho b, .pnm2")].map(x => x.firstChild ? x.firstChild.textContent.trim() : "").filter(Boolean));
}
// soprannomi scorretti: chi gioca li segnala, chi gestisce il sito li può togliere e bloccare
async function reportSheet(names) {
  const own = !!token() && String((store.get(MEK) || {}).login || "").toLowerCase() === "gabrytucci";
  const inp = h("input", { class: "field", maxlength: "18", list: "mxnames", placeholder: "Soprannome", "aria-label": "Soprannome da segnalare" });
  const v = await sheet("Segnala un soprannome", h("div", {}, inp, h("datalist", { id: "mxnames" }, [...new Set(names)].map(n => h("option", { value: n }))),
    h("p", {}, own ? "«Togli e blocca» cancella le sue righe da tutte le classifiche e impedisce di riusare quel nome." : "Per nomi offensivi, che si spacciano per altre persone o con punteggi impossibili. La segnalazione arriva a chi gestisce il sito.")),
    [...(own ? [{ label: "Togli e blocca", value: "ban", danger: true }, { label: "Sblocca", value: "free", ghost: true }] : [{ label: "Segnala", value: "go" }]), { label: "Annulla", ghost: true }]);
  if (!v) return;
  const name = inp.value.trim(); if (name.length < 2) { toast("Scrivi il soprannome"); return reportSheet(names); }
  try {
    const r = await fetch(AUTH_URL + (own ? "/moderate" : "/feedback"), { method: "POST", headers: { "Content-Type": "application/json", ...(own ? { Authorization: "Bearer " + token() } : {}) },
      body: JSON.stringify(own ? { name, ban: v === "ban" } : { kind: "altro", text: "Segnalazione del soprannome «" + name + "» nelle classifiche dei giochi" }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "server non raggiungibile");
    toast(!own ? "Segnalazione inviata, grazie" : v === "free" ? "Nome sbloccato" : `Nome bloccato, righe tolte: ${j.gone || 0}`, 3500);
  } catch (e) { toast("Non riuscito: " + e.message, 4500); }
}
// MILKeX Games: codice personale, per ritrovare i progressi su un altro dispositivo senza account (MX_CODE, in milk-game.js)
let qrLib = null;
const loadQr = () => qrLib = qrLib || new Promise((ok, ko) => { const s = document.createElement("script"); s.src = window.ROOT + "vendor/qrcode/qrcode.min.js"; s.onload = ok; s.onerror = () => { qrLib = null; ko(); }; document.head.append(s); });
function codeBox(dopo) {
  const box = h("div", { class: "gacct" }), draw = () => { const on = window.MX_CODE && window.MX_CODE.get();
    box.replaceChildren(h("b", {}, "Continua su un altro dispositivo"),
      h("p", {}, on ? "Questo dispositivo è collegato al tuo codice: i progressi restano uguali su tutti quelli che lo usano." : "Crea un codice e usalo sul telefono, sul tablet o su un altro computer: i progressi si uniscono. Senza account."),
      h("div", { class: "pvb" }, on ? h("button", { class: "cta ghost", type: "button", onclick: () => codeSheet().then(draw) }, "Mostra il codice") : [
        h("button", { class: "cta ghost", type: "button", onclick: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = "Un momento…"; try { await window.MX_CODE.nuovo(); draw(); await codeSheet(); } catch (x) { toast("Codice non creato: " + (x instanceof TypeError ? "rete non raggiungibile" : x.message), 4200); } draw(); } }, "Crea il codice"),
        h("button", { class: "cta ghost", type: "button", onclick: () => codeAsk().then(() => { draw(); dopo(); }) }, "Ho già un codice")])); };
  draw(); return box;
}
async function codeSheet() {
  const c = window.MX_CODE.get(); if (!c) return;
  const url = location.origin + location.pathname + "#c=" + c, qr = h("div", { class: "cqr", role: "img", "aria-label": "Codice QR per collegare un altro dispositivo" });
  loadQr().then(() => { const q = qrcode(0, "M"); q.addData(url); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 4, scalable: true }); }).catch(() => qr.remove());
  const copia = h("button", { class: "cta ghost", type: "button", onclick: async () => { try { await navigator.clipboard.writeText(window.MX_CODE.mostra(c)); toast("Codice copiato"); } catch { toast("Copia non riuscita: tieni premuto sul codice"); } } }, "Copia il codice");
  const v = await sheet("Il tuo codice", h("div", { class: "cbox" }, qr, h("div", { class: "ccod" }, window.MX_CODE.mostra(c)),
    h("p", {}, "Inquadra il QR con l'altro dispositivo, oppure scrivi lì il codice: Impostazioni, «Ho già un codice». Se apri i giochi dall'icona sulla schermata Home dell'iPhone, scrivilo a mano."),
    h("p", {}, "Tienilo per te: chi ce l'ha vede e cambia i tuoi progressi. Conservane una copia, perché senza codice e senza dispositivi non si recuperano."), copia, syncBox()),
    [{ label: "Cambia codice", value: "new", ghost: true }, { label: "Scollega questo dispositivo", value: "out", ghost: true }, { label: "Chiudi", ghost: true }]);
  if (v === "out") { await window.MX_CODE.togli(); toast("Dispositivo scollegato: i progressi restano anche qui", 3600); }
  if (v !== "new" || !await sheet("Cambiare codice?", "Il codice di adesso smette di valere. Gli altri dispositivi tengono i progressi, ma vanno collegati di nuovo con il codice nuovo.", [{ label: "Cambia codice", value: true }, { label: "Annulla", ghost: true }])) return;
  try { await window.MX_CODE.cambia(); } catch (e) { toast("Codice non cambiato: " + (e instanceof TypeError ? "rete non raggiungibile" : e.message), 4200); }
  return codeSheet();
}
async function codeAsk(val = "") {
  const inp = h("input", { class: "field", maxlength: "24", placeholder: "XXXX-XXXX-XXXX-XXXX", value: val, autocomplete: "off", autocapitalize: "characters", spellcheck: "false", "aria-label": "Codice" });
  if (await sheet("Ho già un codice", h("div", {}, inp, h("p", {}, "Lo trovi sull'altro dispositivo, in Impostazioni. I progressi dei due dispositivi si uniscono.")), [{ label: "Collega", value: "ok" }, { label: "Annulla", ghost: true }]) !== "ok") return;
  const c = window.MX_CODE.pulisci(inp.value); if (!c) { toast("Il codice ha 16 caratteri fra lettere e numeri: controllalo", 3600); return codeAsk(inp.value); }
  if (!await codeJoin(c)) return codeAsk(inp.value);
}
async function codeJoin(c) {
  try { await window.MX_CODE.unisci(c); toast("Collegato: i progressi sono uniti", 3600); return true; }
  catch (e) { toast("Non collegato: " + (e instanceof TypeError ? "rete non raggiungibile" : e.message), 4200); return false; }
}
// aperto dal QR: si chiede sempre conferma, perché un collegamento può arrivare anche da altri
async function codeLink() {
  const m = location.hash.match(/[#&]c=([^&]+)/); if (!m) return;
  history.replaceState(history.state, "", location.pathname);
  for (let i = 0; !window.MX_CODE && i < 100; i++) await new Promise(r => setTimeout(r, 50));
  const c = window.MX_CODE && window.MX_CODE.pulisci(m[1]); if (!c) return toast("Il codice nel collegamento non è valido", 3600);
  if (token()) return toast("Qui sei già collegato con GitHub: il codice non serve", 4200);
  const ora = window.MX_CODE.get(); if (ora === c) return toast("Questo dispositivo è già collegato", 3000);
  if (await sheet("Collegare questo dispositivo?", "I progressi di questo dispositivo si uniscono a quelli del codice. Fallo solo se il codice è tuo." + (ora ? " Prende il posto del codice usato finora qui." : ""), [{ label: "Collega", value: "ok" }, { label: "Annulla", ghost: true }]) === "ok") codeJoin(c);
}
if (window.MX_GAMES) { addEventListener("hashchange", codeLink); addEventListener("mxcodeout", () => toast("Il codice è stato cambiato su un altro dispositivo: qui i progressi restano, ma va collegato di nuovo", 6000)); }
// MILKeX Games: copia e cancellazione dei propri dati (diritti degli articoli 15, 17 e 20 del GDPR)
const myKeys = () => { const k = []; try { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (/^milkex\./.test(n) || /^mx\.(gtoken|gpass|gpassat|gperso|gme|theme|fx|privacy)/.test(n)) k.push(n); } } catch { } return k; };
function saveMyData() {
  const o = {}; for (const k of myKeys()) if (!/token|gpass|games\.code/.test(k)) o[k] = localStorage.getItem(k);   // la chiave di GitHub e il codice personale non vanno in un file
  const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify({ sito: "MILKeX Games", creato: new Date().toISOString(), dati: o }, null, 2)], { type: "application/json" })), download: "milkex-games-dati.json" }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function wipeMyData() {
  const v = await sheet("Cancellare tutto?", "Spariscono record, casse, monete e progressi da questo dispositivo, le tue righe nelle classifiche e i salvataggi in rete. Non si può annullare.", [{ label: "Cancella tutto", value: "ok" }, { label: "Annulla", ghost: true }]);
  if (v !== "ok") return;
  let pid = ""; try { pid = localStorage.getItem("milkex.games.pid") || ""; } catch { }
  const code = window.MX_CODE ? window.MX_CODE.get() : "", nothing = !pid && !token() && !code;
  if (!nothing) try {
    const r = await fetch(AUTH_URL + "/forget", { method: "POST", headers: { "Content-Type": "application/json", ...(token() ? { Authorization: "Bearer " + token() } : {}) }, body: JSON.stringify({ pid, code }) }), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "server non raggiungibile");
  } catch (e) { toast("Non ho cancellato niente: " + (e.message || "server non raggiungibile"), 4200); return; }
  for (const k of myKeys()) try { localStorage.removeItem(k); } catch { }
  toast("Dati cancellati", 1500); setTimeout(() => location.replace(location.pathname), 1200);
}
// l'accesso non vale più: prima si giocava senza saperlo, e i progressi restavano solo qui
function perso() {
  if (token() || !store.get("gperso") || document.querySelector(".pvn.gpr")) return;
  const chiudi = () => { store.set("gperso", null); n.remove(); }, chi = store.get("gperso");
  const n = h("div", { class: "pvn gpr", role: "alert" }, h("span", {}, h("b", {}, chi === "1" ? "Non sei più collegato a GitHub. " : `Non sei più collegato come @${chi}. `), "Finché non rientri, i progressi restano solo su questo dispositivo. Rientrando si uniscono a quelli salvati."),
    h("div", {}, h("button", { type: "button", onclick: entraGitHub }, "Rientra"), h("button", { type: "button", class: "gno", onclick: chiudi }, "Non ora")));
  document.body.append(n);
}
// sotto ai giochi: dove finiscono i progressi, sempre in vista
function statoSalvataggi() {
  const b = h("button", { type: "button", class: "lab-lnk lab-conto", onclick: () => gamesSettings() });
  const di = () => { const me = token() && (store.get(MEK) || {}).login; b.textContent = navigator.onLine === false ? "Senza rete: i progressi restano qui" + (token() || window.MX_CODE && window.MX_CODE.get() || window.MX_CODA && window.MX_CODA() ? " e si caricano dopo" : "") : token() ? "Progressi salvati su " + (me ? "@" + me : "GitHub") : window.MX_CODE && window.MX_CODE.get() ? "Progressi salvati col codice" : "Progressi solo su questo dispositivo"; };
  di(); setTimeout(di, 1500); for (const t of ["mxconto", "online", "offline"]) addEventListener(t, di); return b;
}
// prima visita: solo un'informazione, perché non c'è niente per cui serva un consenso
function privacyNote() {
  try { if (localStorage.getItem("mx.privacy") === "1") return; } catch { return; }
  const n = h("div", { class: "pvn", role: "region", "aria-label": "Informazioni sulla privacy" }, h("span", {}, "Niente pubblicità e nessun tracciamento: il sito usa solo la memoria del dispositivo per salvare le partite. ", h("a", { href: "privacy.html" }, "Privacy e cookie")),
    h("button", { type: "button", onclick: () => { try { localStorage.setItem("mx.privacy", "1"); } catch { } n.remove(); } }, "Ho capito"));
  document.body.append(n);
}
// MILKeX Games: risparmio energetico, nome per la classifica, account e dati. «Effetti» (mx.fx) c'è solo in MILKeX Mobile: qui lo sfondo che regola non si vede
async function gamesSettings() {
  let cur = ""; try { cur = localStorage.getItem("milkex.games.name") || ""; } catch { }
  const inp = h("input", { class: "field", maxlength: "18", placeholder: "Il tuo nome per la classifica", value: cur, autocomplete: "nickname" });
  // account di MILKeX: facoltativo, serve solo a ritrovare gli stessi progressi del computer e del telefono
  const me = token() && (store.get(MEK) || { login: "" });
  const acct = h("div", { class: "gacct" },
    h("b", {}, "Utente di MILKeX?"),
    me ? h("p", {}, `Sei collegato${me.login ? " come @" + me.login : ""}: i giochi hanno gli stessi progressi di MILKeX sul computer e sul telefono.`)
       : h("p", {}, "Se hai accesso a MILKeX, entra con GitHub per ritrovare qui gli stessi progressi del computer e del telefono. Per giocare non serve."),
    me ? h("button", { class: "cta ghost", type: "button", onclick: () => { for (const k of [PK, TK, MEK, "gpassat", "gperso"]) store.set(k, null); dispatchEvent(new Event("mxconto")); toast("Account scollegato: i progressi restano su questo dispositivo"); document.querySelector(".sheet-back")?.click(); } }, "Scollega l'account")
       : h("button", { class: "cta ghbtn", type: "button", onclick: entraGitHub }, "Accedi con GitHub"),
    me ? syncBox() : null);
  const mydata = h("div", { class: "gacct" }, h("b", {}, "I tuoi dati"),
    h("p", {}, "Progressi e impostazioni stanno su questo dispositivo; in rete ci sono solo soprannome, punteggi e, con il codice o l'account, i salvataggi. ", h("a", { href: "privacy.html" }, "Privacy, cookie e regole")),
    h("div", { class: "pvb" }, h("button", { class: "cta ghost", type: "button", onclick: saveMyData }, "Scarica i miei dati"), h("button", { class: "cta ghost", type: "button", onclick: () => wipeMyData() }, "Cancella i miei dati")));
  const nomeB = h("div", {}, inp), F = !me && window.MX_NAME_FIELD && window.MX_NAME_FIELD(inp, cur);
  const v = await sheet("Impostazioni", h("div", {}, ecoBox(), offlineBox(),
    me ? h("p", {}, "Nelle classifiche e nelle partite online compari con il nome del tuo account GitHub", me.login ? h("b", {}, " @" + me.login) : "", ". Lo prendono da soli tutti i giochi e da qui non si cambia.") : h("p", {}, "Il nome con cui compari nelle classifiche e nelle partite online, insieme agli utenti di MILKeX (quelli con la μ). Lo vedono tutti: meglio un soprannome che il tuo nome vero."), me ? null : nomeB, me ? null : codeBox(() => { let n = ""; try { n = localStorage.getItem("milkex.games.name") || ""; } catch { } if (inp.value === cur) inp.value = n; cur = n; if (F) F.dico(""); }), acct, mydata),
    me ? [{ label: "Chiudi", ghost: true }] : [{ label: "Salva", value: "ok" }, { label: "Chiudi", ghost: true }]);
  if (v !== "ok" || me) return;
  const n = inp.value.trim();
  if (n.length < 2) { try { localStorage.removeItem("milkex.games.name"); } catch { } if (cur) window.MX_NAME_FREE?.(); toast("Nome tolto: te lo chiederò alla prossima partita"); return; }
  if (cur.length >= 2 && n !== cur && window.MX_RENAME) {   // la riga in classifica prende il nuovo nome
    try { await window.MX_RENAME(cur, n); }
    catch (e) { toast("Nome non cambiato: " + (e.message || "classifica non raggiungibile"), 3600); return; }
  }
  else if (n !== cur && window.MX_NAME_CLAIM) { const e = await window.MX_NAME_CLAIM(n); if (e) return toast("Nome non salvato: " + e, 4200); }
  try { localStorage.setItem("milkex.games.name", n); } catch { }
  toast(n === cur ? "Nome salvato" : "Nome salvato, anche in classifica");
}
// il laboratorio dei giochi (milk-lab.js): una stanza dove ogni oggetto è un gioco, con sotto l'ultimo aperto
function gamesScreen() {
  const ic = b => { b.className = "lab-ic"; b.title = b.title || b.getAttribute("aria-label"); return b; }, box = h("div", { class: "scroll lab-box" }), ingranaggio = go => ic(h("button", { "aria-label": "Impostazioni", onclick: () => go() }, icon("settings")));
  // MILKeX Games: la schermata dei giochi è la home (logo, tema, impostazioni); in MILKeX Mobile si torna indietro
  const bar = window.MX_GAMES
    ? h("div", { class: "lab-bar" }, logo("mini"), h("h1", {}, h("span", { html: 'MIL<span class="lxk">K</span><span class="lxe">e</span>X Games' }), h("small", {}, "giochi di fisica per le pause")),
        ic(trophyButton()), ic(themeButton()), ingranaggio(gamesSettings))
    : h("div", { class: "lab-bar" }, ic(h("button", { "aria-label": "Indietro", onclick: () => history.back() }, backIcon())), h("h1", { class: "tex" }, "Giochi", h("small", {}, "per le pause dallo studio")), ic(trophyButton()), ingranaggio(() => sheet("Impostazioni dei giochi", ecoBox(), [{ label: "Chiudi", ghost: true }])));
  const piede = () => window.MX_GAMES ? [statoSalvataggi(), h("button", { type: "button", class: "lab-lnk", onclick: feedbackSheet }, "Invia un feedback"), h("a", { class: "lab-lnk", href: "privacy.html" }, "Privacy, cookie e regole")] : null;
  (function put(n) { if (window.MX_LAB && box.parentNode) window.MX_LAB.casa(box, { piede, eco: false, guida: window.MX_GAMES ? h("span", { class: "lab-guida" }) : ic(helpButton()) }); else if (n < 200) setTimeout(put, 50, n + 1); })(0);   // milk-lab.js può arrivare dopo
  return h("div", { class: "screen s-games mxlab" }, bar, box);
}
window.MX_LAB_GO = () => go(labScreen);

// il laboratorio della mucca. Il menu e la guida sono quelli comuni dei giochi (milk-lab.js); la classe «lab» accende
// la mucca e gli strumenti (MX_PLAYGROUND), quindi si mette solo quando si entra davvero
function labScreen() {
  const REGOLE = () => window.MX_LAB.regole();
  const scr = h("div", { class: "screen" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()),
      h("h1", {}, h("span", { class: "hd" }, "Mumù"), h("span", { class: "hl" }, "Mimì"), h("small", {}, h("span", { class: "hd" }, "nel mondo astronomico"), h("span", { class: "hl" }, "nel mondo quantistico"))), MOB ? helpButton() : null, themeButton()),
    h("div", { class: "labhint" }, h("span", { class: "hd" }, "Lancia Mumù sulle stelle, in ordine · ? per la guida"), h("span", { class: "hl" }, "Spara a Mimì e ai suoi fotoni · ? per la guida")));
  let M = null, fuori = false;
  const entra = () => { if (M) { M.via(); M = null; } scr.classList.add("lab"); }, via = n => ({ n, pri: 1, k: "go", go: entra });
  const menu = solo => { scr.classList.remove("lab"); if (M) M.via();
    M = window.MX_LAB.menu(scr, { id: "lab", t: "Mimì e Mumù nel mondo della fisica", casse: "lab", solo, esci: () => { if (solo) return entra(); fuori = true; history.back(); },
      tasti: [via("Entra"), { n: "Che cosa si può fare", k: "help", go: () => M.foglio({ t: "Che cosa si può fare", html: REGOLE(), tasti: [via("Entra")] }) }] }); };
  scr.guida = () => menu({ t: "Che cosa si può fare", html: REGOLE(), tasti: [via("Ho capito")], dietro: entra });   // dal «?» comune, a laboratorio aperto
  // la freccia: dalle casse al menu, da una pagina al menu, dal laboratorio aperto al menu; dal menu si esce
  scr.scorta = true; scr.onBack = () => { if (fuori) return false; if (window.MX_LAB?.inVolo()) return true; if (window.MX_CHEST?.isOpen()) { MX_CHEST.indietro(); return true; } if (M) return M.indietro(); if (!window.MX_LAB) return false; menu(); return true; };
  scr.leaving = () => { if (M) { M.via(); M = null; } };
  if (window.MX_LAB) { menu(); requestAnimationFrame(() => M?.e.querySelector(".pri")?.focus({ preventScroll: true })); } else entra();
  return scr;
}
window.MX_LAB_GUIDA = () => { if (!current?.guida || !window.MX_LAB) return false; current.guida(); return true; };

// tastiera aperta: la schermata si adatta allo spazio visibile, così intestazione e simboli restano sopra la tastiera
if (window.visualViewport) {
  const fit = () => { const vv = visualViewport, ed = document.querySelector(".screen .editor"); if (!ed) { document.documentElement.style.removeProperty("--vvh"); return; }
    document.documentElement.style.setProperty("--vvh", vv.height + "px"); if (scrollY) scrollTo(0, 0); };
  // iPhone: la tastiera copre il fondo della pagina, quindi il foglio sale sopra
  const kb = () => { const vv = visualViewport; if (vv.scale === 1) document.documentElement.style.setProperty("--kb", Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + "px"); };
  if (MOB) { visualViewport.addEventListener("resize", kb); visualViewport.addEventListener("scroll", kb); }
  visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit);
}


// ---------- guida «?» e tour guidato (milk-tour.js), per ogni schermata
(function tours() {
  if (!window.MXTour) return setTimeout(tours, 300);
  const on = c => () => !!document.querySelector(".screen." + c);
  MXTour.define("m-list", "Progetti", [
    { t: "Benvenuto in MILKeX Mobile", d: "Qui leggi i PDF dei tuoi progetti, anche a computer spento, e puoi modificarli: compila GitHub. Ti mostro i comandi in pochi passi." },
    { el: ".s-list .search", t: "Cerca", d: "Trova un progetto per nome." },
    { el: ".s-list .wrapc > :not(.search)", t: "I tuoi progetti", d: "Tocca un progetto per aprire il suo PDF. «dal PC» vuol dire che l'ultimo PDF è stato compilato sul computer; «riepiloghi» che ci sono anche i riepiloghi dell'AI." },
    { el: '.s-list [data-k="chat"]', t: "Messaggi", d: "Le stesse conversazioni di MILKeX sul computer: scrivi agli altri utenti. Il numero indica i messaggi non letti." },
    { el: '.s-list [data-k="sims"]', t: "Simulazioni", d: "Apre in una nuova scheda il sito delle simulazioni interattive dei tuoi appunti." },
    { el: '.s-list [data-k="games"]', t: "Giochi", d: "Il laboratorio della mucca e gli altri giochi, per una pausa." },
    { el: '.s-list [aria-label="Aggiorna"]', t: "Aggiorna", d: "Ricarica l'elenco e i PDF più recenti." },
    { el: ".s-list .acct", t: "Account e impostazioni", d: "Tema chiaro o scuro, effetti, progressi dei giochi, feedback e il tuo account GitHub. Con meno effetti l'app consuma meno batteria." },
    { t: "Pronto", d: "Riapri questa guida quando vuoi: tocca la tua immagine in alto a destra, poi «Guida»." },
  ], { when: on("s-list"), intro: "L'elenco dei progetti di MILKeX Mobile." });
  MXTour.define("m-view", "PDF", [
    { t: "Il PDF del progetto", d: "Scorri per leggere, allarga con due dita per ingrandire." },
    { el: '.s-view [aria-label="Indietro"]', t: "Indietro", d: "Torna alla schermata di prima." },
    { el: '.s-view [aria-label="Cerca nel PDF"]', t: "Cerca", d: "Trova una parola nel PDF e passa da un risultato all'altro." },
    { el: '.s-view [aria-label="Scarica"]', t: "Scarica", d: "Salva una copia del PDF fra i tuoi file. Per leggerlo qui senza rete non serve: ci pensa «PDF offline», nelle impostazioni dell'account." },
    { el: '.s-view [aria-label="Altro"]', t: "Altro", d: "Gli strumenti per evidenziare, la guida e, se il progetto li ha, riepiloghi ed esercizi fatti con l'AI. Nei tuoi progetti da qui inviti un collega." },
    { el: '.s-view .dock button:first-child', t: "Indice", d: "Salta a un capitolo o a un paragrafo." },
    { el: '.s-view [aria-label="Test del χ²"]', t: "Test del χ²", d: "Un quiz a tempo sugli argomenti del progetto." },
    { el: '.s-view [aria-label="Preparazione all\'esame"]', t: "Preparazione all'esame", d: "Segna cosa sai, cosa manca e cosa vuoi rivedere, capitolo per capitolo." },
    { el: '.s-view .dock button:nth-child(4)', t: "Modifica", d: "Apre i file LaTeX del progetto." },
    { el: '.s-view .dock .main', t: "Compila", d: "Crea il PDF nuovo su GitHub, in un paio di minuti." },
  ], { when: on("s-view"), intro: "Il visualizzatore del PDF." });
  MXTour.define("m-games", "Giochi", [
    { t: "Giochi", d: "I giochi per le pause dallo studio: monete, casse e classifiche in ognuno. Muurtal Kombat, Muu-Chess, Muurvivor e Mumù Kart si giocano anche online." },
    { el: ".s-games .lab-scena", t: "Il laboratorio", d: "Ogni oggetto è un gioco: toccalo e si apre. Che cosa si fa e i tuoi record li trovi nel menu di ciascuno." },
    { el: ".s-games .lab-striscia", t: "L'ultimo gioco", d: "Riapre l'ultimo gioco. Una partita a scacchi lasciata a metà si riprende dal menu di Muu-Chess." },
  ], { when: on("s-games"), intro: window.MX_GAMES ? "La schermata iniziale di MILKeX Games." : "La sezione dei giochi di MILKeX Mobile." });
  MXTour.define("m-lab", "Laboratorio", [
    { t: "Il laboratorio della mucca", d: "Prendi la mucca con un dito e lanciala. Gli strumenti sono in basso a destra." },
    { el: '.screen.lab [aria-label="Tema chiaro o scuro"]', t: "Cambia mondo", d: "Col tema chiaro c'è Mimì nel mondo quantistico, col tema scuro Mumù nello spazio, con la gravità delle galassie." },
  ], { when: on("lab"), intro: "Tocca la voce qui sotto per la guida completa del gioco." });
  MXTour.define("m-chat", "Messaggi", [
    { t: "Messaggi", d: "Le stesse conversazioni di MILKeX sul computer: scrivi agli altri utenti." },
    { el: '.s-chat [aria-label="Nuova conversazione"]', t: "Nuova conversazione", d: "Scegli con chi parlare, o «Tutti», e scrivi il primo messaggio." },
    { el: '.s-chat [aria-label="Invia un feedback"]', t: "Feedback", d: "Segnala un problema o proponi un'idea: arriva allo sviluppatore." },
  ], { when: on("s-chat"), intro: "Le conversazioni tra gli utenti di MILKeX." });
})();
