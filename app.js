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
if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = ROOT + "vendor/pdfjs/pdf.worker.min.js";   // MILKeX Games non carica il lettore PDF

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
const token = () => store.get(TK);
async function gh(path, opt = {}) {
  const r = await fetch(path.startsWith("http") ? path : GH + path, {
    method: opt.method || "GET", cache: "no-store",
    headers: { Authorization: "Bearer " + token(), Accept: opt.accept || "application/vnd.github+json", ...(opt.body ? { "Content-Type": "application/json" } : {}) },
    body: opt.body ? JSON.stringify(opt.body) : undefined,
  });
  if (r.status === 401) { store.set(TK, null); store.set(MEK, null); throw Object.assign(new Error(window.MX_GAMES ? "L'accesso a GitHub è scaduto: rientra con GitHub dalle impostazioni." : "L'accesso a GitHub è scaduto: ricollega il telefono dal computer."), { auth: true }); }
  if (opt.raw) return r;
  if (r.status === 204) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.message || "GitHub ha risposto " + r.status), { status: r.status });
  return j;
}
const isLatex = r => (r.language || "").toLowerCase() === "tex" || /progetto latex|milkex/i.test(r.description || "") && !/^milkex(-[a-z]+)?$/i.test(r.name);

async function loadMe() {
  const me = await gh("/user");
  // come sul computer: MILKeX è solo per gli account invitati al repository delle versioni
  // La chiave di MILKeX Games legge solo il profilo e non vede quel repository: lì l'invito lo controlla il server
  try {
    if (!window.MX_GAMES) await gh("/repos/GabryTucci/MILKeX-app");
    else { const r = await fetch(AUTH_URL + "/saves", { headers: { Authorization: "Bearer " + token() }, cache: "no-store" }); if (r.status === 401) throw Object.assign(new Error("non invitato"), { status: 403 }); }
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
    } catch { }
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
      } catch { }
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
  const c = await pdfCache();
  const info = p.info;
  const saved = store.get("pdfAt:" + pk(p) + "/" + p.info.pdf);
  if (c && !fresh && saved && info && saved >= info.compiledAt) {
    const hit = await c.match(key); if (hit) return { data: await hit.arrayBuffer(), cached: true };
  }
  try {
    const r = await gh(`/repos/${p.full}/contents/${enc(info.pdf)}?ref=${encodeURIComponent(pdfRef(p))}`, { accept: "application/vnd.github.raw", raw: true });
    if (!r.ok) throw new Error("PDF non trovato (" + r.status + ")");
    const data = await r.arrayBuffer();
    if (c) { await c.put(key, new Response(data.slice(0), { headers: { "Content-Type": "application/pdf" } })); store.set("pdfAt:" + pk(p) + "/" + p.info.pdf, info.compiledAt); }
    return { data };
  } catch (e) {
    const hit = c && await c.match(key);
    if (hit) return { data: await hit.arrayBuffer(), cached: true, offline: true };
    throw e;
  }
}

// ---------------------------------------------------------------- schermate
let current = null;
const stack = [];
function show(screen, back = false) {
  const app = $("#app"), old = current;
  current = screen; app.append(screen);
  screen.classList.add(back ? "back-enter" : "enter");
  if (old) { old.classList.add(back ? "back-leave" : "leave"); setTimeout(() => old.remove(), 320); }
  setTimeout(() => screen.classList.remove("enter", "back-enter"), 420);
}
function go(make) { stack.push(make); show(make()); history.pushState({ d: stack.length }, ""); }
function goBack() { if (stack.length > 1) { stack.pop(); show(stack[stack.length - 1](), true); } }
let SHEET_CLOSE = null;   // un pannello aperto: la freccia indietro chiude quello, non la schermata
// un gioco aperto ha la sua voce nella cronologia: la freccia del telefono lo chiude e torna dove eri (senza uscire dal sito)
let gameEntry = false, skipPop = false;
new MutationObserver(() => {
  const playing = document.documentElement.classList.contains("mxplaying");
  if (playing && !gameEntry) { gameEntry = true; history.pushState({ game: 1, d: stack.length }, ""); }
  else if (!playing && gameEntry) { gameEntry = false; if (history.state?.game) { skipPop = true; history.back(); } }   // chiuso dalla casetta: togli la voce
}).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
addEventListener("popstate", () => {
  if (skipPop) { skipPop = false; return; }
  if (SHEET_CLOSE) return SHEET_CLOSE();
  if (window.MX_GAME_CLOSE && document.documentElement.classList.contains("mxplaying")) { gameEntry = false; window.MX_GAME_CLOSE(); return; }
  goBack();
});

function sheet(title, text, buttons) {
  return new Promise(res => {
    const back = h("div", { class: "sheet-back" }), sh = h("div", { class: "sheet" });
    const close = v => { sh.classList.add("out"); back.classList.add("out"); setTimeout(() => { sh.remove(); back.remove(); }, 280); res(v); };
    back.onclick = () => close(null);
    sh.append(h("div", { class: "grab" }), h("h3", {}, title), typeof text === "string" ? h("p", {}, typeof text === "function" ? text() : text) : text,
      h("div", { class: "row" }, buttons.map(b => h("button", { class: "cta" + (b.ghost ? " ghost" : ""), onclick: () => close(b.value) }, b.label))));
    document.body.append(back, sh);
  });
}

// ---------- benvenuto: collega il telefono
function welcomeScreen(err) {
  const tok = h("input", { class: "field", type: "password", placeholder: "Collegamento copiato dal computer o token", autocomplete: "off" });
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
function themeButton() {
  const b = h("button", { class: "round", "aria-label": "Tema chiaro o scuro" });
  const paint = () => { b.innerHTML = document.documentElement.dataset.theme === "light" ? MOON : SUN; };
  b.onclick = () => {
    const t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("mx.theme", t); } catch { }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "light" ? "#f6f1e8" : "#100c1b");
    paint();
  };
  paint(); return b;
}
// ---------- mascotte delle schermate vuote (le stesse del computer, a turno)
function mascot() {
  const w = h("div", { class: "msc" });
  if (typeof mascotPick !== "function") return w;
  let m = mascotPick(), n = 0;
  while (!m.svg && n++ < 8) m = mascotPick();
  if (m.svg) w.innerHTML = m.svg.replace("<svg ", '<svg class="mascot" ') + "<i>" + m.quip + "</i>";
  return w;
}
// ---------- elenco progetti
function homeScreen() {
  const me = store.get(MEK) || {};
  const list = h("div", {}), q = h("input", { type: "search", placeholder: "Cerca un progetto", oninput: () => draw() });
  const refreshBtn = h("button", { class: "round", "aria-label": "Aggiorna", onclick: () => load(true) }, icon("sync"));
  let projects = (store.get("projects") || []).map(withFresh), offline = false, invites = [];
  const draw = () => {
    const f = q.value.trim().toLowerCase();
    const items = projects.filter(p => !f || p.name.toLowerCase().includes(f) || p.owner.toLowerCase().includes(f));
    list.replaceChildren();
    if (offline) list.append(h("div", { class: "offline" }, "Senza rete: si aprono i PDF già scaricati"));
    if (invites.length) {
      list.append(h("div", { class: "sect" }, invites.length === 1 ? "Un invito da accettare" : `${invites.length} inviti da accettare`));
      invites.forEach(i => list.append(inviteCard(i)));
    }
    const mine = items.filter(p => p.owner === me.login), shared = items.filter(p => p.owner !== me.login);
    const sec = (title, arr) => { if (!arr.length) return; list.append(h("div", { class: "sect" }, title)); arr.forEach((p, i) => list.append(card(p, i))); };
    sec("I tuoi progetti", mine); sec("Condivisi con te", shared);
    if (!items.length) list.append(h("div", { class: "empty" }, mascot(), h("div", {}, f ? "Nessun progetto con questo nome." : "Nessun progetto LaTeX su GitHub. Collega un progetto a GitHub da MILKeX sul computer.")));
  };
  const card = (p, i) => h("div", { class: "proj", style: `animation-delay:${Math.min(i, 10) * 45}ms`, onclick: () => go(() => viewerScreen(p)) },
    h("div", { class: "thumb" + (p.info ? "" : " off") }, (p.name[0] || "?").toUpperCase()),
    h("div", { class: "t" }, h("b", {}, p.info?.name || p.name),
      h("small", {}, p.info ? [`PDF ${ago(p.info.compiledAt)}`, p.info.by ? ` · ${p.info.by}` : "",
        h("span", { class: "pill" + (p.info.source === "github" ? " ok" : "") }, p.info.source === "github" ? "da GitHub" : "dal PC"), p.info.summaries ? h("span", { class: "pill" }, "riepiloghi") : ""]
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
      h("div", { class: "thumb" }, (name[0] || "?").toUpperCase()),
      h("div", { class: "t" }, h("b", {}, name), h("small", {}, `${i.inviter?.login || "Un collega"} ti invita a lavorare insieme`)),
      h("button", { class: "invno", "aria-label": "Rifiuta", onclick: async () => {
        const v = await sheet("Rifiutare l'invito?", `Non avrai accesso a ${name}. Il collega potrà invitarti di nuovo.`, [{ label: "Rifiuta", value: true }, { label: "Annulla", ghost: true }]);
        if (v) act(false); } }, icon("close")),
      h("button", { class: "invok", onclick: () => act(true) }, "Accetta"));
    return card;
  };
  const loadInvites = async () => {
    try { invites = (await gh("/user/repository_invitations?per_page=100")).filter(i => i.repository); } catch { invites = []; }
    draw();
  };
  const load = async force => {
    loadInvites();
    refreshBtn.disabled = true; refreshBtn.firstChild.style.animation = "ringSpin 1s linear infinite";
    if (!projects.length) list.replaceChildren(...Array.from({ length: 5 }, () => h("div", { class: "skel" })));
    try { projects = await listProjects(); offline = false; }
    catch (e) { if (e.auth) return start(); offline = true; if (force) toast(e.message); }
    refreshBtn.disabled = false; refreshBtn.firstChild.style.animation = "";
    draw();
  };
  const scr = h("div", { class: "screen s-list" },
    h("div", { class: "bar" }, logo("mini"), h("h1", {}, "Progetti", h("small", {}, "MILKeX Mobile")), h("button", { class: "round", "aria-label": "Giochi", title: "Giochi", onclick: () => go(gamesScreen) }, gameIcon()), simsButton(), chatButton(), themeButton(), refreshBtn,
      me.avatar ? h("img", { class: "avatar", src: me.avatar, alt: "", onclick: () => accountSheet() }) : null),
    h("div", { class: "scroll" }, h("div", { class: "wrapc" }, h("div", { class: "search" }, icon("search"), q), list)));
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
// progressi dei giochi in comune: quando si sono sincronizzati l'ultima volta, o perché no, e un pulsante per riprovare
function syncBox() {
  const txt = h("p", {}), say = () => { const st = window.MX_SYNC_STATE || {};
    txt.textContent = st.at ? `Progressi dei giochi sincronizzati alle ${new Date(st.at).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}.` + (st.err ? ` Ultimo tentativo non riuscito: ${st.err}.` : "")
      : st.err ? `Progressi dei giochi non sincronizzati: ${st.err}.` : "Progressi dei giochi: sincronizzazione in corso…"; };
  say();
  const btn = h("button", { class: "cta ghost", type: "button", onclick: async () => { btn.disabled = true; btn.textContent = "Sincronizzo…"; await (window.MX_SYNC ? window.MX_SYNC() : null); say(); btn.disabled = false; btn.textContent = "Sincronizza ora"; } }, "Sincronizza ora");
  return h("div", { class: "gacct" }, h("b", {}, "Giochi"), txt, btn);
}
async function accountSheet() {
  const me = store.get(MEK) || {};
  const v = await sheet(me.name || "Account", h("div", {}, h("p", {}, `Collegato a GitHub come @${me.login}. Puoi scollegare questo dispositivo: i PDF salvati vengono cancellati.`), fxControl(), syncBox(),
    h("button", { class: "cta ghost fbb", onclick: () => { document.querySelector(".sheet-back")?.click(); setTimeout(feedbackSheet, 320); } }, "Invia un feedback su MILKeX")),
    [{ label: "Scollega", value: "out" }, { label: "Chiudi", ghost: true }]);
  if (v === "out") { store.set(TK, null); store.set("projects", null); try { await caches.delete("milkex-pdf"); } catch { } start(); }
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
  let kind = "bug";
  const kinds = [["bug", "Problema"], ["idea", "Idea"], ["altro", "Commento"]];
  const seg = h("div", { class: "seg" }, kinds.map(([k, l]) => h("button", { class: k === kind ? "on" : "", onclick: e => { kind = k; seg.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === e.currentTarget)); } }, l)));
  const ta = h("textarea", { class: "field", rows: "5", placeholder: "Cosa non va, o cosa vorresti in MILKeX?" });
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
  try { await gh(`/repos/${APP_REPO}/issues`, { method: "POST", body: { title: `[Feedback] ${label}: ` + text.replace(/\s+/g, " ").slice(0, 70) + (text.length > 70 ? "…" : ""), body, labels: ["feedback", kind] } }); toast("Feedback inviato, grazie", 3500); }
  catch (e) { toast("Feedback non inviato: " + e.message, 4500); }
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
  try { const n = (await chatConvs()).reduce((s, c) => s + c.unread, 0); dot.hidden = !n; dot.textContent = n > 9 ? "9+" : String(n || ""); } catch { dot.hidden = true; }
}
function chatButton() {
  const dot = h("span", { class: "cbadge", hidden: true });
  const b = h("button", { class: "round chatb", "aria-label": "Messaggi", title: "Messaggi", onclick: () => go(chatScreen) }, icSvg(IC_CHAT), dot);
  chatBadge(dot); b.refresh = () => chatBadge(dot);
  return b;
}

function chatScreen() {
  const list = h("div", {});
  const draw = convs => {
    list.replaceChildren();
    if (!convs.length) { list.append(h("div", { class: "empty" }, mascot(), h("div", {}, "Nessuna conversazione. Scrivi tu il primo messaggio"))); return; }
    convs.forEach((c, i) => list.append(h("div", { class: "proj", style: `animation-delay:${Math.min(i, 10) * 45}ms`, onclick: () => go(() => convScreen(c)) },
      h("div", { class: "thumb" + (c.all ? "" : " off") }, (c.title[0] || "?").toUpperCase()),
      h("div", { class: "t" }, h("b", {}, c.title), h("small", {}, `${c.comments} messaggi · ${chatTime(c.updated)}`)),
      c.unread ? h("span", { class: "cbadge in" }, String(c.unread)) : h("span", { class: "chev" }, icon("right")))));
  };
  const load = async () => {
    if (!list.children.length) list.replaceChildren(...Array.from({ length: 4 }, () => h("div", { class: "skel" })));
    try { draw(await chatConvs()); }
    catch (e) { if (e.auth) return start(); list.replaceChildren(h("div", { class: "empty" }, e.status === 404 || e.status === 403 ? "Questo account non può usare i messaggi di MILKeX." : "Messaggi non disponibili: " + e.message)); }
  };
  const scr = h("div", { class: "screen s-chat" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()),
      h("h1", {}, "Messaggi", h("small", {}, "tra gli utenti di MILKeX")),
      h("button", { class: "round", "aria-label": "Invia un feedback", title: "Invia un feedback", onclick: feedbackSheet }, icSvg(IC_FB)),
      h("button", { class: "round hot", "aria-label": "Nuova conversazione", title: "Nuova conversazione", onclick: newConv }, icSvg("M12 5v14M5 12h14"))),
    h("div", { class: "scroll" }, h("div", { class: "wrapc" }, list,
      h("p", { class: "cnote" }, "Chi riceve un messaggio ha anche una notifica via email da GitHub."))));
  load(); scr.refresh = load;
  return scr;
}

async function newConv() {
  const me = (store.get(MEK) || {}).login || "";
  const picked = new Set();
  const users = h("div", { class: "upick" }, h("div", { class: "skel" }));
  const all = h("label", { class: "uall" }, h("input", { type: "checkbox" }), " Tutti gli utenti di MILKeX");
  const ttl = h("input", { class: "field", placeholder: "Titolo (facoltativo)" });
  const ta = h("textarea", { class: "field", rows: "4", placeholder: "Primo messaggio" });
  gh(`/repos/${APP_REPO}/collaborators?per_page=100`).then(us => users.replaceChildren(...us.filter(u => u.login.toLowerCase() !== me.toLowerCase()).map(u =>
    h("button", { class: "uchip", onclick: e => { const on = !picked.has(u.login); on ? picked.add(u.login) : picked.delete(u.login); e.currentTarget.classList.toggle("on", on); } },
      h("img", { src: u.avatar_url + "&s=48", alt: "" }), u.login))))
    .catch(() => users.replaceChildren(h("small", {}, "Elenco utenti non disponibile: scegli «Tutti».")));
  const v = await sheet("Nuova conversazione", h("div", { class: "newc" }, h("p", {}, "Con chi vuoi parlare?"), users, all, ttl, ta),
    [{ label: "Invia", value: "go" }, { label: "Annulla", ghost: true }]);
  if (v !== "go") return;
  const text = ta.value.trim(), toAll = all.querySelector("input").checked || !picked.size;
  if (!text) return toast("Scrivi il primo messaggio");
  const people = toAll ? ["*"] : [...new Set([me, ...picked])].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  const title = ttl.value.trim() || (toAll ? "Tutti" : people.filter(p => p.toLowerCase() !== me.toLowerCase()).join(", "));
  const mention = toAll ? "tutti gli utenti di MILKeX" : people.map(p => "@" + p).join(" ");
  try {
    const it = await gh(`/repos/${APP_REPO}/issues`, { method: "POST", body: { title: "💬 " + title, body: `Conversazione su MILKeX tra ${mention}.\n\n<!-- milkex-chat: ${people.join(",")} -->`, labels: ["chat"] } });
    await gh(`/repos/${APP_REPO}/issues/${it.number}/comments`, { method: "POST", body: { body: text } });
    go(() => convScreen({ number: it.number, title, people, all: toAll }));
  } catch (e) { toast("Conversazione non creata: " + e.message, 4500); }
}

function convScreen(c) {
  const box = h("div", { class: "msgs" });
  const ta = h("textarea", { rows: "1", placeholder: "Scrivi un messaggio", oninput: () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; } });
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
    catch (e) { if (e.auth) return start(); toast(e.message); }
  };
  const post = async () => {
    const text = ta.value.trim(); if (!text) return;
    send.disabled = true;
    try { await gh(`/repos/${APP_REPO}/issues/${c.number}/comments`, { method: "POST", body: { body: text } }); ta.value = ""; ta.style.height = ""; await load(); }
    catch (e) { toast("Messaggio non inviato: " + e.message, 4000); }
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
  const inp = h("input", { type: "search", placeholder: ph, enterkeyhint: "search", autocapitalize: "off", autocomplete: "off", spellcheck: "false" });
  const cnt = h("span", { class: "fcnt" });
  const B = (lab, d, fn) => h("button", { class: "fnav", "aria-label": lab, onclick: fn }, icon(d));
  const up = B("Precedente", "up", () => onStep(-1)), down = B("Successivo", "down", () => onStep(1));
  const bar = h("div", { class: "findbar", hidden: true }, h("div", { class: "fin" }, icon("search"), inp, cnt), up, down, B("Chiudi ricerca", "close", () => api.close()));
  let t = 0;
  inp.oninput = () => { clearTimeout(t); t = setTimeout(() => onQuery(inp.value.trim()), 220); };
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); inp.blur(); onStep(e.shiftKey ? -1 : 1); } if (e.key === "Escape") api.close(); };
  const api = {
    el: bar,
    open() { bar.hidden = false; requestAnimationFrame(() => { inp.focus(); inp.select(); }); if (inp.value.trim()) onQuery(inp.value.trim()); },
    close() { bar.hidden = true; inp.blur(); onClose(); },
    toggle() { bar.hidden ? api.open() : api.close(); },
    count(i, n, busy) { cnt.textContent = busy ? "…" : !inp.value.trim() ? "" : n ? `${i + 1} di ${n}` : "nessuno"; bar.classList.toggle("nomatch", !busy && !!inp.value.trim() && !n); },
  };
  return api;
}

// ---------- visualizzatore PDF
function viewerScreen(p) {
  const pages = h("div", { class: "pages" }), view = h("div", { class: "viewer" }, pages), num = h("div", { class: "pgnum" });
  let doc = null, zoom = 1, baseW = 0, timer = 0;
  const sum = !!p.isSum, sumName = p.sumName || "Riepiloghi";
  const title = h("h1", {}, sum ? sumName : (p.info?.name || p.name), h("small", {}, p.info ? "PDF " + ago(p.info.compiledAt) : "nessun PDF"));
  const dl = h("button", { class: "round", "aria-label": "Scarica", onclick: () => download() }, icon("download"));
  // PDF dei riepiloghi (fatti con l'AI sul computer): un tocco e si ripassa
  const riep = !sum && p.info?.summaries ? h("button", { class: "round hot", "aria-label": "Riepiloghi", title: "Riepiloghi",
    onclick: () => go(() => viewerScreen({ ...p, isSum: true, full: p.full, info: { ...p.info, pdf: p.info.summaries } })) }, icon("book")) : null;
  // guida agli esercizi, divisa per capitolo (fatta con l'AI sul computer)
  const eser = !sum && p.info?.exercises ? h("button", { class: "round hot", "aria-label": "Esercizi", title: "Esercizi",
    onclick: () => go(() => viewerScreen({ ...p, isSum: true, sumName: "Esercizi", full: p.full, info: { ...p.info, pdf: p.info.exercises } })) }, icon("edit")) : null;
  const mine = p.owner?.toLowerCase() === ((store.get(MEK) || {}).login || "").toLowerCase();
  const shareBtn = !sum && mine ? h("button", { class: "round", "aria-label": "Condividi", title: "Condividi", onclick: () => shareSheet(p) }, icon("users")) : null;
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
  const fb = findBar("Cerca nel PDF", fRun, d => { if (!hits.length) return; hi = (hi + d + hits.length) % hits.length; fGo(); }, () => { hits = []; hi = -1; paintAll(); });
  // evidenziatore: evidenziazioni personali legate al testo, sincronizzate con l'account (milk-hl.js)
  const hl = window.MX_HL && p.info ? MX_HL.attach({
    key: String(p.full || p.name).toLowerCase() + "#" + (p.branch || "main") + (sum ? ":" + sumName.toLowerCase() : ""),
    getDoc: () => doc,
    pageDiv: n => pages.querySelector(`.pg[data-n="${n}"]`),
    pageNum: d => +d.dataset.n,
    getBytes: async () => { if (!scr.data) throw new Error("il PDF non è ancora aperto"); return scr.data.slice(0); },
    fileName: (sum ? sumName + " " : "") + (p.info?.name || p.name) + ".pdf",
    onMode: on => hlBtn?.classList.toggle("on", on),
    barTop: () => (scr.querySelector(".bar").getBoundingClientRect().bottom + 6) + "px",
  }) : null;
  const hlBtn = hl ? h("button", { class: "round", "aria-label": "Strumenti", title: "Strumenti: evidenziatore, penna a scomparsa, gomma", onclick: () => { if (!doc) return toast("Il PDF non è ancora aperto"); hl.toggle(); } }, icon("markup")) : null;
  if (hl) addEventListener("popstate", () => hl.off());
  const findBtn = h("button", { class: "round", "aria-label": "Cerca nel PDF", title: "Cerca nel PDF", onclick: () => { if (!doc) return toast("Il PDF non è ancora aperto"); fb.toggle(); } }, icon("search"));
  const scr = h("div", { class: "screen s-view" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, sum || p.jumpTo ? backIcon() : icon("home")), title, findBtn, hlBtn, shareBtn, riep, eser, dl),
    fb.el, view, num,
    h("div", { class: "dock" },
      h("button", { class: sum ? "main" : "", onclick: () => scr.toc() }, icon("list"), "Indice"),
      sum ? null : h("button", { class: "ico", "aria-label": "Test del χ²", title: "Test del χ²", onclick: () => go(() => quizScreen(p)) }, icon("chi")),
      sum ? null : h("button", { onclick: () => go(() => filesScreen(p)) }, icon("code"), "Modifica"),
      sum ? null : h("button", { class: "main", onclick: () => compile(p, scr) }, icon("recompile"), "Compila")));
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
      const nd = await pdfjsLib.getDocument({ data: new Uint8Array(r.data.slice(0)), isEvalSupported: false }).promise;
      // un solo PDF aperto alla volta: quello della schermata precedente si chiude (le schermate si ricreano sempre)
      if (window.MX_PDF && window.MX_PDF !== nd) window.MX_PDF.destroy(); window.MX_PDF = doc = nd;
      ftexts = null;
      await layout();
      hl?.docChanged();
      if (p.jumpTo) { const j = p.jumpTo; p.jumpTo = null; scr.jumpTo = j; jumpToSection(j); }
    } catch (e) {
      pages.replaceChildren(h("div", { class: "empty" }, icon("close"), h("div", {}, "Non riesco ad aprire il PDF: " + e.message)));
    }
  };
  // pagine: segnaposto della giusta misura, disegnate solo quando entrano nello schermo
  let io = null;
  async function layout() {
    if (!doc) return;
    baseW = Math.min(view.clientWidth - 20, 1000);
    io?.disconnect();
    [...live].forEach(freeCanvas);
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) draw(e.target); }), { root: view, rootMargin: "600px 0px" });
    const first = await doc.getPage(1), vp = first.getViewport({ scale: 1 }), ratio = vp.height / vp.width;
    const kids = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const d = h("div", { class: "pg", style: `width:${baseW * zoom}px;height:${baseW * zoom * ratio}px;animation-delay:${Math.min(i - 1, 4) * 60}ms` });
      d.dataset.n = i; kids.push(d); io.observe(d);
    }
    pages.replaceChildren(...kids);
  }
  // Memoria: Safari su iPhone ha un tetto basso per i canvas e chiude la pagina se lo si supera.
  // Quindi: pagine disegnate una alla volta, al massimo MAXP canvas vivi (si liberano i più lontani),
  // e ogni canvas ha un numero di pixel limitato.
  const MAXP = 8, MAXPX = 4.2e6;
  const live = new Set();
  let queue = Promise.resolve();
  const freeCanvas = d => { const c = d.querySelector("canvas"); if (c) { c.width = c.height = 0; c.remove(); } d.replaceChildren(); delete d.dataset.w; live.delete(d); };
  const near = d => { const r = d.getBoundingClientRect(), v = view.getBoundingClientRect(); return r.bottom > v.top - 900 && r.top < v.bottom + 900; };
  function trim() {
    if (live.size <= MAXP) return;
    const mid = view.scrollTop + view.clientHeight / 2;
    [...live].sort((a, b) => Math.abs(b.offsetTop - mid) - Math.abs(a.offsetTop - mid))
      .slice(0, live.size - MAXP).forEach(freeCanvas);
  }
  function draw(d) { queue = queue.then(() => near(d) ? drawNow(d) : null).catch(() => { }); return queue; }
  async function drawNow(d) {
    const w = baseW * zoom;
    if (+d.dataset.w === w) return; d.dataset.w = w;
    const page = await doc.getPage(+d.dataset.n), v1 = page.getViewport({ scale: 1 });
    const css = w / v1.width, area = v1.width * v1.height * css * css;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAXPX / area));
    const vp = page.getViewport({ scale: css * dpr });
    d.style.height = (w * v1.height / v1.width) + "px";
    const c = h("canvas", { width: Math.floor(vp.width), height: Math.floor(vp.height) });
    await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    if (+d.dataset.w !== w || !d.isConnected) { c.width = c.height = 0; return; }
    const old = d.querySelector("canvas"); if (old) old.width = old.height = 0;
    d.replaceChildren(c);
    live.add(d); trim();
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
  function outlineSheet(out) {
    const box = h("div", { class: "outline" });
    const add = (items, lvl) => items.forEach(o => { const l = o.lvl ?? lvl; box.append(h("button", { class: "oitem" + (l === 0 ? " ochap" : " osub"), style: `padding-left:calc(26px + ${l * 1.1}rem)`, onclick: () => { history.back(); jump(o.dest); } }, o.title)); if (lvl < 1) add(o.items || [], lvl + 1); });
    add(out, 0);
    const back = h("div", { class: "sheet-back" }), sh = h("div", { class: "sheet" }, h("div", { class: "grab" }), h("h3", {}, "Indice"), box);
    const close = () => { SHEET_CLOSE = null; sh.classList.add("out"); back.classList.add("out"); setTimeout(() => { sh.remove(); back.remove(); }, 280); };
    back.onclick = () => history.back();
    SHEET_CLOSE = close; history.pushState({ sheet: 1 }, "");
    document.body.append(back, sh);
    // se l'indice continua sotto, le ultime righe sfumano: si capisce che si può scorrere
    const more = () => box.classList.toggle("more", box.scrollHeight - box.scrollTop - box.clientHeight > 6);
    box.addEventListener("scroll", more, { passive: true }); addEventListener("resize", more); more(); setTimeout(more, 350);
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
    const mid = view.scrollTop + view.clientHeight / 2;
    const pg = [...pages.children].find(c => c.offsetTop + c.offsetHeight > mid);
    if (pg?.dataset.n) { num.textContent = `${pg.dataset.n} / ${doc.numPages}`; num.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => num.classList.remove("on"), 900); }
  }, { passive: true });
  // zoom con due dita: anteprima immediata (CSS), poi pagine ridisegnate nitide
  let pinch = null;
  view.addEventListener("touchstart", e => {
    if (e.touches.length !== 2 || !doc) return;
    const [a, b] = e.touches, r = view.getBoundingClientRect();
    pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: zoom, s: 1,
      cx: (a.clientX + b.clientX) / 2 - r.left, cy: (a.clientY + b.clientY) / 2 - r.top, sl: view.scrollLeft, st: view.scrollTop };
    // punto della pagina sotto le dita: dopo lo zoom resta lì (gli spazi tra le pagine non si ingrandiscono,
    // quindi moltiplicare lo scorrimento per lo zoom porterebbe su un'altra pagina)
    const y = pinch.st + pinch.cy, x = pinch.sl + pinch.cx;
    const el = [...pages.children].find(c => c.dataset.n && c.offsetTop + c.offsetHeight > y) || pages.lastElementChild;
    if (el) Object.assign(pinch, { el, ry: (y - el.offsetTop) / el.offsetHeight, rx: (x - el.offsetLeft) / el.offsetWidth });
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
    const p0 = pinch; pinch = null;
    const nz = Math.min(5, Math.max(0.6, p0.z * p0.s)), k = nz / zoom;
    pages.style.transform = ""; zoom = nz;
    [...pages.children].forEach(d => { if (!d.dataset.n) return; const r = (parseFloat(d.style.height) / parseFloat(d.style.width)) || 1.414;
      d.style.width = baseW * zoom + "px"; d.style.height = baseW * zoom * r + "px"; d.dataset.w = ""; });
    if (p0.el) {
      view.scrollTop = p0.el.offsetTop + p0.ry * p0.el.offsetHeight - p0.cy;
      view.scrollLeft = p0.el.offsetLeft + p0.rx * p0.el.offsetWidth - p0.cx;
    } else { view.scrollLeft = (p0.sl + p0.cx) * k - p0.cx; view.scrollTop = (p0.st + p0.cy) * k - p0.cy; }
    [...pages.children].forEach(d => { const r = d.getBoundingClientRect(); if (r.bottom > -600 && r.top < innerHeight + 600) draw(d); });
  });
  addEventListener("resize", () => { if (scr.isConnected && doc) { zoom = 1; layout(); } });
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
  const t = h("div", { class: "t" }), box = h("div", { class: "status" }, logo("spin"), t);
  scr.append(box);
  return {
    set(main, sub, bar = true) { window.MX_WAIT_STATUS && window.MX_WAIT_STATUS(main + (sub && /^\d+:\d\d/.test(sub) ? " " + sub.split(" ·")[0] : "")); t.replaceChildren(h("b", {}, main), sub ? h("small", {}, sub) : "", bar ? h("div", { class: "bar2" }, h("i")) : "");
      if (bar && window.MX_GAME_OPEN && !box.querySelector(".waitg")) box.append(h("button", { class: "waitg", onclick: () => window.MX_GAME_OPEN({ wait: true }) }, "Gioca")); },
    end(kind, main, sub, extra) {
      window.MX_WAIT_STATUS && window.MX_WAIT_STATUS(main, true, kind === "ok");
      box.querySelector(".waitg")?.remove(); box.classList.add(kind); box.firstChild.replaceWith(icon(kind === "ok" ? "check" : "close"));
      t.replaceChildren(h("b", {}, main), sub ? h("small", {}, sub) : "", extra || "");
      box.append(h("button", { class: "round x", onclick: () => close() }, icon("close")));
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
  const who = h("input", { class: "field", placeholder: "Username GitHub o email del collega", autocomplete: "off", autocapitalize: "off" });
  const role = h("select", { class: "field" }, h("option", { value: "edit" }, "Può modificare"), h("option", { value: "viewer" }, "Solo visualizzatore"));
  const msg = h("div", { class: "tokhelp" });
  const roleSel = (user, cur) => {
    const s = h("select", { class: "field small" }, h("option", { value: "edit" }, "Può modificare"), h("option", { value: "viewer" }, "Solo visualizzatore"));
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
      who.value = ""; draw();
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
      list.replaceChildren(...files.map((f, i) => h("div", { class: "file" + (f.path === main ? " mainf" : ""), style: `animation-delay:${Math.min(i, 12) * 30}ms`,
        onclick: () => go(() => editScreen(p, f.path)) }, icon(/\.tex$/i.test(f.path) ? "page" : "code"), h("span", {}, f.path),
        f.path === main ? h("small", {}, "principale") : h("small", {}, ((f.size || 0) / 1024).toFixed(1) + " KB"))));
      if (!files.length) list.replaceChildren(h("div", { class: "empty" }, mascot(), "Nessun file di testo nel progetto."));
    } catch (e) { list.replaceChildren(h("div", { class: "empty" }, e.message)); }
  })();
  return scr;
}
function editScreen(p, path) {
  const ta = h("textarea", { class: "editor", spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off", disabled: true });
  let sha = null, orig = "";
  const save = h("button", { class: "round hot", "aria-label": "Salva", disabled: true, onclick: () => doSave() }, icon("check"));
  const ins = s => { const a = ta.selectionStart, b = ta.selectionEnd; ta.setRangeText(s, a, b, "end"); if (s.endsWith("}") && s.includes("{}")) { ta.selectionStart = ta.selectionEnd = a + s.indexOf("{}") + 1; } ta.focus(); ta.dispatchEvent(new Event("input")); };
  const keys = h("div", { class: "keys" }, ["\\", "{}", "$$", "[]", "^", "_", "&", "%", "\\frac{}", "\\begin{}", "\\item "].map(k =>
    // il tasto scrive solo con un tocco fermo: trascinando la barra per scorrerla non inserisce nulla
    h("button", { onpointerdown: e => { e.preventDefault(); e.currentTarget._x = e.clientX; },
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
  const scr = h("div", { class: "screen" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => leave() }, backIcon()),
      h("h1", {}, path.split("/").pop(), h("small", {}, p.info?.name || p.name)), findBtn, save),
    fb.el, keys, h("div", { class: "edwrap" }, hl, ta));
  const leave = async () => {
    if (ta.value !== orig) {
      const v = await sheet("Modifiche non salvate", "Vuoi salvarle su GitHub prima di uscire?", [{ label: "Salva", value: "s" }, { label: "Esci senza salvare", value: "x", ghost: true }]);
      if (v === "s") { if (!(await doSave())) return; } else if (v !== "x") return;
    }
    history.back();
  };
  async function doSave() {
    save.disabled = true;
    try {
      const me = store.get(MEK) || {};
      const r = await gh(`/repos/${p.full}/contents/${enc(path)}`, { method: "PUT",
        body: { message: `MILKeX Mobile: modifiche di ${me.name || me.login}`, content: b64utf8(ta.value), sha, branch: p.branch } });
      sha = r.content.sha; orig = ta.value;
      const v = await sheet("Salvato su GitHub", "MILKeX sul computer riceverà la modifica alla prossima sincronizzazione. Vuoi aggiornare il PDF adesso?",
        [{ label: "Compila", value: true }, { label: "Più tardi", ghost: true }]);
      if (v) { history.back(); setTimeout(() => history.back(), 50); setTimeout(() => { if (current?.reload) compile(p, current); }, 500); }
      return true;
    } catch (e) {
      save.disabled = false;
      await sheet("Non salvato", e.status === 409 ? "Il file è stato modificato da qualcun altro nel frattempo: riaprilo per vedere la versione aggiornata." : e.message, [{ label: "OK" }]);
      return false;
    }
  }
  (async () => {
    try {
      const c = await gh(`/repos/${p.full}/contents/${enc(path)}?ref=${p.branch}`);
      sha = c.sha; orig = ta.value = utf8b64(c.content); ta.disabled = false;
      if (await isViewer(p)) { ta.readOnly = true; save.remove(); keys.remove(); toast(RO_MSG); }
    } catch (e) { ta.value = "Non riesco ad aprire il file: " + e.message; }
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
  const run = () => window.MX_CHI ? chi = MX_CHI(body, { load, saveResult, saveQuestions, key: p.full + "#" + p.branch, openSection }) : body.replaceChildren(h("div", { class: "empty" }, "Aggiorna MILKeX Mobile per usare il Test."));
  setTimeout(run, 0);
  return scr;
}

// ---------------------------------------------------------------- avvio
async function start() {
  stack.length = 0; $("#app").replaceChildren(); current = null;
  // MILKeX Games: solo i giochi, aperti a tutti (niente GitHub, niente progetti)
  if (window.MX_GAMES) {
    // chi ha accesso a MILKeX può entrare con GitHub per ritrovare i progressi; gli altri giocano come sempre
    const t = location.hash.match(/[#&]t=([^&]+)/), le = location.hash.match(/[#&]loginerr=([^&]+)/);
    if (t || le) history.replaceState(null, "", location.pathname);
    stack.push(gamesScreen); show(gamesScreen()); history.replaceState({ d: 1 }, ""); privacyNote();
    if (le) toast(decodeURIComponent(le[1]), 3600);
    if (t) {
      store.set(TK, decodeURIComponent(t[1]));
      try { const me = await loadMe(); toast(`Collegato come @${me.login}: i progressi dei giochi sono gli stessi di MILKeX`, 4200); window.MX_SYNC && window.MX_SYNC(); }
      catch (e) { store.set(TK, null); store.set(MEK, null); toast(e.message || "Accesso non riuscito", 5000); }
    } else checkToken();
    return;
  }
  // collegamento dal codice QR del computer: il token arriva nel frammento (#t=…), che non lascia il dispositivo
  const m = location.hash.match(/[#&]t=([^&]+)/);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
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
  if (store.get(MEK) && !m) checkToken();
  if (!store.get(MEK) || m) { try { await loadMe(); } catch (e) { if (e.auth || !store.get(MEK)) { store.set(TK, null); return show(welcomeScreen(e.message)); } } }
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
  // tornando sull'app aggiorna l'elenco
  document.addEventListener("visibilitychange", () => { if (!document.hidden && current?.refresh) current.refresh(); });
})();

// giochi della mucca: solo nell'elenco dei progetti (non mentre si legge un PDF)
window.MX_PLAYGROUND = () => !!(current && current.classList.contains("lab"));
window.MX_GH_TOKEN = () => token();
window.MX_GH_LOGIN = () => (token() && (store.get(MEK) || {}).login) || "";   // il nome nei giochi di chi ha fatto l'accesso
// accesso scaduto o revocato su GitHub: il dispositivo si scollega invece di dire «collegato» per sempre
window.MX_GH_EXPIRED = () => { store.set(TK, null); store.set(MEK, null); };
async function checkToken() {
  if (!token() || !navigator.onLine) return;
  try { const me = await gh("/user"); store.set(MEK, { login: me.login, name: me.name || me.login, avatar: me.avatar_url }); }
  catch (e) { if (e.auth) { toast(e.message, 6000); if (!window.MX_GAMES) start(); } }
}

// ---------- nuova versione dell'app: si aggiorna con un tocco, il collegamento resta salvato
async function checkAppUpdate() {
  try {
    const cur = ((document.querySelector('script[src*="app.js"]') || {}).src || "").match(/[?&]v=([\w.]+)/)?.[1];
    if (!cur) return;
    const v = (await (await fetch("version.txt?t=" + Date.now(), { cache: "no-store" })).text()).trim();
    if (!v || v === cur || document.getElementById("appupd")) return;
    const bar = document.createElement("div"); bar.id = "appupd";
    bar.innerHTML = `<span>È pronta MILKeX Mobile <b>${v}</b></span><button>Aggiorna ora</button>`;
    bar.querySelector("button").onclick = async () => {
      bar.querySelector("button").textContent = "Aggiorno…";
      try { for (const k of await caches.keys()) await caches.delete(k); } catch { }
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
function simsButton() {
  const s = document.createElement("span");
  s.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="1.8" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>';
  const url = /github\.io$/.test(location.hostname) ? location.origin + "/milkex-simulazioni/" : "https://gabrytucci.github.io/milkex-simulazioni/";
  return h("button", { class: "round", "aria-label": "Simulazioni", title: "Simulazioni", onclick: () => { const w = window.open(url, "_blank"); if (w) w.opener = null; else location.href = url; } }, s.firstChild);
}
// classifiche dei giochi, consultabili in qualunque momento
function trophyButton() {   // coppa (il percorso è qui dentro: la schermata dei giochi può nascere prima che il resto del file sia letto)
  return h("button", { class: "round", "aria-label": "Classifica", title: "Classifica", onclick: () => leaderboardSheet() }, icSvg("M8 4h8v3a4 4 0 0 1-8 0zM8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4M12 11v4M9 20h6M10 15h4l1 5H9z"));
}
// immagine di un gioco (milk-home3d.js): la stessa nell'elenco dei giochi e nelle classifiche
function gamePic(cls) { return h("div", { class: "gpic" }, ...((window.MX_HOMEART || {})[cls] || []).map(src => h("img", { src, alt: "", draggable: "false" }))); }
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
    [...(own ? [{ label: "Togli e blocca", value: "ban" }, { label: "Sblocca", value: "free", ghost: true }] : [{ label: "Segnala", value: "go" }]), { label: "Annulla", ghost: true }]);
  if (!v) return;
  const name = inp.value.trim(); if (name.length < 2) { toast("Scrivi il soprannome"); return reportSheet(names); }
  try {
    const r = await fetch(AUTH_URL + (own ? "/moderate" : "/feedback"), { method: "POST", headers: { "Content-Type": "application/json", ...(own ? { Authorization: "Bearer " + token() } : {}) },
      body: JSON.stringify(own ? { name, ban: v === "ban" } : { kind: "altro", text: "Segnalazione del soprannome «" + name + "» nelle classifiche dei giochi" }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "server non raggiungibile");
    toast(!own ? "Segnalazione inviata, grazie" : v === "free" ? "Nome sbloccato" : `Nome bloccato, righe tolte: ${j.gone || 0}`, 3500);
  } catch (e) { toast("Non riuscito: " + e.message, 4500); }
}
// MILKeX Games: copia e cancellazione dei propri dati (diritti degli articoli 15, 17 e 20 del GDPR)
const myKeys = () => { const k = []; try { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (/^milkex\./.test(n) || /^mx\.(gtoken|gme|theme|fx|privacy)/.test(n)) k.push(n); } } catch { } return k; };
function saveMyData() {
  const o = {}; for (const k of myKeys()) if (!/token/.test(k)) o[k] = localStorage.getItem(k);   // la chiave di GitHub non va in un file
  const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify({ sito: "MILKeX Games", creato: new Date().toISOString(), dati: o }, null, 2)], { type: "application/json" })), download: "milkex-games-dati.json" }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function wipeMyData() {
  const v = await sheet("Cancellare tutto?", "Spariscono record, casse, monete e progressi da questo dispositivo, le tue righe nelle classifiche e i salvataggi in rete. Non si può annullare.", [{ label: "Cancella tutto", value: "ok" }, { label: "Annulla", ghost: true }]);
  if (v !== "ok") return;
  let pid = ""; try { pid = localStorage.getItem("milkex.games.pid") || ""; } catch { }
  const nothing = !pid && !token();
  if (!nothing) try {
    const r = await fetch(AUTH_URL + "/forget", { method: "POST", headers: { "Content-Type": "application/json", ...(token() ? { Authorization: "Bearer " + token() } : {}) }, body: JSON.stringify({ pid }) }), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "server non raggiungibile");
  } catch (e) { toast("Non ho cancellato niente: " + (e.message || "server non raggiungibile"), 4200); return; }
  for (const k of myKeys()) try { localStorage.removeItem(k); } catch { }
  toast("Dati cancellati", 1500); setTimeout(() => location.replace(location.pathname), 1200);
}
// prima visita: solo un'informazione, perché non c'è niente per cui serva un consenso
function privacyNote() {
  try { if (localStorage.getItem("mx.privacy") === "1") return; } catch { return; }
  const n = h("div", { class: "pvn", role: "region", "aria-label": "Informazioni sulla privacy" }, h("span", {}, "Niente pubblicità e nessun tracciamento: il sito usa solo la memoria del dispositivo per salvare le partite. ", h("a", { href: "privacy.html" }, "Privacy e cookie")),
    h("button", { type: "button", onclick: () => { try { localStorage.setItem("mx.privacy", "1"); } catch { } n.remove(); } }, "Ho capito"));
  document.body.append(n);
}
// MILKeX Games: nome per la classifica ed effetti
async function gamesSettings() {
  let cur = ""; try { cur = localStorage.getItem("milkex.games.name") || ""; } catch { }
  const inp = h("input", { class: "field", maxlength: "18", placeholder: "Il tuo nome per la classifica", value: cur, autocomplete: "nickname" });
  // account di MILKeX: facoltativo, serve solo a ritrovare gli stessi progressi del computer e del telefono
  const me = token() && (store.get(MEK) || { login: "" });
  const acct = h("div", { class: "gacct" },
    h("b", {}, "Utente di MILKeX?"),
    me ? h("p", {}, `Sei collegato${me.login ? " come @" + me.login : ""}: Sidereus, Quantum Mimì, Nightmare, Muu-Chess e Muulecole hanno gli stessi progressi di MILKeX sul computer e sul telefono.`)
       : h("p", {}, "Se hai accesso a MILKeX, entra con GitHub per ritrovare qui gli stessi progressi del computer e del telefono. Per giocare non serve."),
    me ? h("button", { class: "cta ghost", type: "button", onclick: () => { store.set(TK, null); store.set(MEK, null); toast("Account scollegato: i progressi restano su questo dispositivo"); document.querySelector(".sheet-back")?.click(); } }, "Scollega l'account")
       : h("button", { class: "cta ghbtn", type: "button", onclick: () => { location.href = AUTH_URL + "/login?r=" + encodeURIComponent(location.origin + location.pathname); } }, "Accedi con GitHub"),
    me ? syncBox() : null);
  const mydata = h("div", { class: "gacct" }, h("b", {}, "I tuoi dati"),
    h("p", {}, "Progressi e impostazioni stanno su questo dispositivo; in rete ci sono solo soprannome, punteggi e, con l'account, i salvataggi. ", h("a", { href: "privacy.html" }, "Privacy, cookie e regole")),
    h("div", { class: "pvb" }, h("button", { class: "cta ghost", type: "button", onclick: saveMyData }, "Scarica i miei dati"), h("button", { class: "cta ghost", type: "button", onclick: () => wipeMyData() }, "Cancella i miei dati")));
  const v = await sheet("Impostazioni", h("div", {},
    me ? h("p", {}, "Nelle classifiche e nelle partite online compari con il nome del tuo account GitHub", me.login ? h("b", {}, " @" + me.login) : "", ". Lo prendono da soli tutti i giochi e da qui non si cambia.") : h("p", {}, "Il nome con cui compari nelle classifiche e nelle partite online, insieme agli utenti di MILKeX (quelli con la μ). Lo vedono tutti: meglio un soprannome che il tuo nome vero."), me ? null : inp, fxControl(), acct, mydata),
    me ? [{ label: "Chiudi", ghost: true }] : [{ label: "Salva", value: "ok" }, { label: "Chiudi", ghost: true }]);
  if (v !== "ok" || me) return;
  const n = inp.value.trim();
  if (n.length < 2) { try { localStorage.removeItem("milkex.games.name"); } catch { } toast("Nome tolto: te lo chiederò alla prossima partita"); return; }
  if (cur.length >= 2 && n !== cur && window.MX_RENAME) {   // la riga in classifica prende il nuovo nome
    try { await window.MX_RENAME(cur, n); }
    catch (e) { toast("Nome non cambiato: " + (e.message || "classifica non raggiungibile"), 3600); return; }
  }
  try { localStorage.setItem("milkex.games.name", n); } catch { }
  toast(n === cur ? "Nome salvato" : "Nome salvato, anche in classifica");
}
function gamesScreen() {
  // immagini in pixel 3D (milk-home3d.js): sfondo e, dove c'è, personaggio in primo piano; superfici e titoli sono in milk-gui3d.js
  const card = (cls, title, sub, text, onclick) => h("button", { class: "gcard " + cls, onclick }, gamePic(cls), h("div", { class: "gtx" }, h("small", {}, sub), h("b", {}, title), h("p", {}, typeof text === "function" ? text() : text)));
  const dark = () => document.documentElement.dataset.theme === "dark";
  // MILKeX Games: la schermata dei giochi è la home (logo, tema, impostazioni); in MILKeX Mobile si torna indietro
  const bar = window.MX_GAMES
    ? h("div", { class: "bar" }, logo("mini"), h("h1", {}, h("span", { html: 'MIL<span class="lxk">K</span><span class="lxe">e</span>X Games' }), h("small", {}, "giochi di fisica per le pause")),
        trophyButton(), themeButton(), h("button", { class: "round", "aria-label": "Invia un feedback", title: "Invia un feedback", onclick: feedbackSheet }, icSvg(IC_FB)),
        h("button", { class: "round", "aria-label": "Impostazioni", title: "Impostazioni", onclick: () => gamesSettings() }, icon("settings")))
    : h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()), h("h1", {}, "Giochi", h("small", {}, "per le pause dallo studio")), trophyButton());
  return h("div", { class: "screen s-games" },
    bar,
    h("div", { class: "scroll" }, h("div", { class: "wrapc gwrap" },
      card("glab", "Mimì e Mumù nel mondo della fisica", "laboratorio",
        () => dark() ? "Nel mondo astronomico c'è Mumù: fluttua nello spazio, lanciala e la gravità delle galassie la attira. Col tema chiaro trovi Mimì." : "Nel mondo quantistico c'è Mimì: pietra di uranio che emette raggi gamma, scatola e scanner a raggi X. Col tema scuro trovi Mumù nello spazio.",
        () => go(labScreen)),
      card("gnight", "Nightmare before the exam", "minigioco", "La notte prima dell'esame i concetti che fanno paura attaccano Mumù nella sua navicella. Difendila, raccogli gli aiuti, entra in classifica.",
        () => window.MX_GAME_OPEN && window.MX_GAME_OPEN()),
      card("gflap", "Quantum Mimì", "minigioco", "Mimì vola nel campo quantistico tra le barriere di potenziale: prendi la ψ e le attraversa per effetto tunnel. Attenta agli alieni.",
        () => window.MX_FLAPPY && window.MX_FLAPPY()),
      card("gsid", "Sidereus Muuuuncius", "incrementale", "La storia della scienza dalla preistoria a oggi: Mimì e Mumù hanno intuizioni, assumono studiosi e conquistano le scoperte rispondendo alle domande.",
        () => window.MX_SIDEREUS && window.MX_SIDEREUS()),
      card("gfight", "Muurtal Kombat", "picchiaduro", "Otto mucche scienziate sul ring: pugni, calci, combo e mosse speciali, dalla bomba atomica di Muppenheimer alle mele di Muuton.",
        () => window.MX_FIGHT && window.MX_FIGHT()),
      card("gchess", "Muu-Chess", "scacchi", "Scacchi con le leggi della fisica: effetto tunnel, entanglement, pezzi in sovrapposizione. Contro otto bot, online o in due.",
        () => window.MX_CHESS && window.MX_CHESS()),
      card("gmuule", "Muulecole", "rompicapo", "Rompicapo a combinazioni con atomi, beute e pianeti: 144 livelli in 12 mondi, fra prismi, uranio, entanglement e gravità che gira.",
        () => window.MX_MUULE && window.MX_MUULE()),
      card("gsurv", "Muurvivor", "sparatutto", "Di notte i concetti di matematica escono dalle lavagne: resisti alle ondate con armi prese dai laboratori. Da soli o in due online.",
        () => window.MX_SURV && window.MX_SURV()),
      card("gkart", "Mumù Kart", "corsa", "Dieci mucche, dieci veicoli da laboratorio e piste dalle due fenditure al buco nero. Coppe, prove a tempo e gare online fino a 10.",
        () => window.MX_KART && window.MX_KART()),
      ecoSlot(),
      window.MX_GAMES ? h("p", { class: "gpv" }, h("a", { href: "privacy.html" }, "Privacy, cookie e regole")) : null)));
}

// risparmio energetico di tutti i giochi (MX_ECO, milk-game.js: può arrivare dopo l'elenco)
function ecoSlot() { const d = h("div", {}); const put = n => window.MX_ECO ? d.append(window.MX_ECO.row()) : n < 60 && setTimeout(() => put(n + 1), 250); put(0); return d; }

function labScreen() {
  return h("div", { class: "screen lab" },
    h("div", { class: "bar" }, h("button", { class: "round", "aria-label": "Indietro", onclick: () => history.back() }, backIcon()),
      h("h1", {}, h("span", { class: "hd" }, "Mumù"), h("span", { class: "hl" }, "Mimì"), h("small", {}, h("span", { class: "hd" }, "nel mondo astronomico"), h("span", { class: "hl" }, "nel mondo quantistico"))), themeButton()),
    h("div", { class: "labhint" }, h("span", { class: "hd" }, "Prendi la mucca e lanciala"), h("span", { class: "hl" }, "Strumenti in basso a destra · ? per la guida")));
}

// tastiera aperta: la schermata si adatta allo spazio visibile, così intestazione e simboli restano sopra la tastiera
if (window.visualViewport) {
  const fit = () => { const vv = visualViewport, ed = document.querySelector(".screen .editor"); if (!ed) { document.documentElement.style.removeProperty("--vvh"); return; }
    document.documentElement.style.setProperty("--vvh", vv.height + "px"); if (scrollY) scrollTo(0, 0); };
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
    { el: '.s-list [aria-label="Giochi"]', t: "Giochi", d: "Il laboratorio della mucca e Nightmare before the exam, per una pausa." },
    { el: '.s-list [aria-label="Simulazioni"]', t: "Simulazioni", d: "Apre il sito delle simulazioni interattive dei tuoi appunti." },
    { el: '.s-list [aria-label="Messaggi"]', t: "Messaggi", d: "Le stesse conversazioni di MILKeX sul computer: scrivi agli altri utenti. Il pallino indica i messaggi non letti." },
    { el: '.s-list [aria-label="Tema chiaro o scuro"]', t: "Tema", d: "Chiaro (mondo quantistico) o scuro (spazio)." },
    { el: '.s-list [aria-label="Aggiorna"]', t: "Aggiorna", d: "Ricarica l'elenco e i PDF più recenti." },
    { el: ".s-list .avatar", t: "Account ed effetti", d: "Il tuo account GitHub e il cursore Effetti: più a sinistra l'app è più leggera e consuma meno batteria." },
    { t: "Pronto", d: "Riapri questa guida quando vuoi con il pulsante «?» in basso a destra." },
  ], { when: on("s-list"), intro: "L'elenco dei progetti di MILKeX Mobile." });
  MXTour.define("m-view", "PDF", [
    { t: "Il PDF del progetto", d: "Scorri per leggere, allarga con due dita per ingrandire." },
    { el: '.s-view [aria-label="Indietro"]', t: "Torna ai progetti", d: "Torna all'elenco." },
    { el: '.s-view [aria-label="Condividi"]', t: "Condividi", d: "Invita un collega: può modificare o solo leggere." },
    { el: '.s-view [aria-label="Riepiloghi"]', t: "Riepiloghi", d: "Tutti i riepiloghi creati con l'AI in un solo PDF." },
    { el: '.s-view [aria-label="Scarica"]', t: "Scarica", d: "Salva il PDF sul dispositivo, anche per leggerlo offline." },
    { el: ".s-view .dock", t: "Indice, Modifica, Compila", d: "Indice salta a un capitolo. Modifica apre i file LaTeX. Compila crea il PDF nuovo su GitHub, in un paio di minuti." },
  ], { when: on("s-view"), intro: "Il visualizzatore del PDF." });
  MXTour.define("m-games", "Giochi", [
    { t: "Giochi", d: "I giochi per le pause dallo studio: monete, casse e classifiche in ognuno. Muurtal Kombat, Muu-Chess, Muurvivor e Mumù Kart si giocano anche online." },
    { el: ".s-games .glab", t: "Mimì e Mumù nel mondo della fisica", d: "Il laboratorio della mucca: col tema chiaro c'è Mimì nel mondo quantistico, col tema scuro Mumù nello spazio. Prendi la mucca e lanciala." },
    { el: ".s-games .gnight", t: "Nightmare before the exam", d: "La notte prima dell'esame i concetti che fanno paura attaccano: difendi la mucca, raccogli gli aiuti ed entra in classifica." },
  ], { when: on("s-games"), intro: "La sezione dei giochi di MILKeX Mobile." });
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
