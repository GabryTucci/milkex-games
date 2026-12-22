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
  try { await gh("/repos/GabryTucci/MILKeX-app"); }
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
    h("p", {}, window.MX_GAMES ? "Arriva direttamente allo sviluppatore di MILKeX. Se hai scelto un nome per la classifica, lo vede anche lui."
      : "Arriva allo sviluppatore come segnalazione privata su GitHub, con il tuo nome utente GitHub.")),
    [{ label: "Invia", value: "go" }, { label: "Annulla", ghost: true }]);
  if (v !== "go") return;
  const text = ta.value.trim();
  if (text.length < 5) { toast("Scrivi qualche parola in più nel feedback"); return feedbackSheet(); }
  if (window.MX_GAMES) {   // MILKeX Games: niente account GitHub, passa dal Worker
    let name = ""; try { name = localStorage.getItem("milkex.games.name") || ""; } catch { }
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
    const add = (items, lvl) => items.forEach(o => { const l = o.lvl ?? lvl; box.append(h("button", { class: "oitem" + (l === 0 ? " ochap" : " osub"), style: `padding-left:${0.9 + l * 1.1}rem`, onclick: () => { history.back(); jump(o.dest); } }, o.title)); if (lvl < 1) add(o.items || [], lvl + 1); });
    add(out, 0);
    const back = h("div", { class: "sheet-back" }), sh = h("div", { class: "sheet" }, h("div", { class: "grab" }), h("h3", {}, "Indice"), box);
    const close = () => { SHEET_CLOSE = null; sh.classList.add("out"); back.classList.add("out"); setTimeout(() => { sh.remove(); back.remove(); }, 280); };
    back.onclick = () => history.back();
    SHEET_CLOSE = close; history.pushState({ sheet: 1 }, "");
    document.body.append(back, sh);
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
// accesso scaduto o revocato su GitHub: il dispositivo si scollega invece di dire «collegato» per sempre
window.MX_GH_EXPIRED = () => { store.set(TK, null); store.set(MEK, null); };
async function checkToken() {
  if (!token() || !navigator.onLine) return;
  try { await gh("/user"); }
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
  cow.innerHTML = `<svg viewBox="0 0 200 170" aria-hidden="true">
<ellipse cx="96" cy="160" rx="44" ry="5" fill="#000" opacity=".18"/>
<path d="M54 74c-14-4-24-12-22-20 10-1 20 5 26 13M138 74c14-4 24-12 22-20-10-1-20 5-26 13" fill="#fffdf8" stroke="#231c2e" stroke-width="2.2" stroke-linejoin="round"/>
<circle cx="96" cy="104" r="52" fill="#f6efe3" stroke="#231c2e" stroke-width="2.2"/>
<clipPath id="wnFace"><circle cx="96" cy="104" r="50.5"/></clipPath>
<g clip-path="url(#wnFace)">
<path d="M44 92l9-4 4 5 6-2-1 7 3 5-5 3 2 7-7 1-3 6-5-4-6 2z" fill="#a184ec"/>
<path d="M124 126l7-3 3 4 7-3 1 6 6 3-4 5 2 6-7-1-4 5-4-5-6 1 1-6-4-4z" fill="#f2914f"/>
</g>
<ellipse cx="96" cy="130" rx="20" ry="12" fill="#f2c3cc" stroke="#231c2e" stroke-width="2"/>
<ellipse cx="89" cy="130" rx="2.2" ry="3" fill="#231c2e"/><ellipse cx="103" cy="130" rx="2.2" ry="3" fill="#231c2e"/>
<path d="M74 100q7-8 14 0M104 100q7-8 14 0" fill="none" stroke="#231c2e" stroke-width="2.6" stroke-linecap="round"/>
<path d="M84 146q12 9 24 0" fill="none" stroke="#231c2e" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="70" cy="114" r="5" fill="#f2a0b0" opacity=".55"/><circle cx="122" cy="114" r="5" fill="#f2a0b0" opacity=".55"/>
<path d="M44 74c0-30 24-48 52-48s52 18 52 48z" fill="#f5c518" stroke="#231c2e" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M36 74h120c3 0 3 8 0 8H36c-3 0-3-8 0-8z" fill="#e0ad0c" stroke="#231c2e" stroke-width="2.2"/>
<path d="M96 28v44M80 32c-4 12-5 26-5 40M112 32c4 12 5 26 5 40" fill="none" stroke="#c99a08" stroke-width="3" stroke-linecap="round"/>
<circle cx="96" cy="52" r="13" fill="#fffdf8" stroke="#231c2e" stroke-width="2"/>
${mimi
  ? '<g fill="none" stroke="#7a4fd0" stroke-width="1.6"><ellipse cx="96" cy="52" rx="10" ry="3.8"/><ellipse cx="96" cy="52" rx="10" ry="3.8" transform="rotate(60 96 52)"/><ellipse cx="96" cy="52" rx="10" ry="3.8" transform="rotate(-60 96 52)"/></g><circle cx="96" cy="52" r="2.2" fill="#f2914f"/>'
  : '<circle cx="96" cy="52" r="5.6" fill="#f2914f" stroke="#231c2e" stroke-width="1.2"/><path d="M90.5 50.5q5.5 2.5 11 0" fill="none" stroke="#c96a2a" stroke-width="1"/><ellipse cx="96" cy="52" rx="11" ry="3.2" fill="none" stroke="#7a4fd0" stroke-width="1.8" transform="rotate(-18 96 52)"/><path d="M90.6 48.6a5.6 5.6 0 0 1 10.8 0" fill="#f2914f" stroke="#231c2e" stroke-width="1.2" transform="rotate(-18 96 52)"/>'}
<g transform="rotate(-28 160 118)"><rect x="156" y="96" width="8" height="52" rx="3" fill="#a9744a" stroke="#231c2e" stroke-width="2"/>
<rect x="142" y="86" width="36" height="16" rx="3" fill="#8b8f99" stroke="#231c2e" stroke-width="2"/></g>
<path d="M170 64l6-8M178 76l9-3M164 56l1-9" stroke="#f2914f" stroke-width="2.4" stroke-linecap="round"/>
</svg><i>${cowName} ha montato l'aggiornamento: tutto in ordine!</i>`;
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
// classifica unica di Nightmare e Quantum Mimì, consultabile in qualunque momento
function trophyButton() {   // coppa (il percorso è qui dentro: la schermata dei giochi può nascere prima che il resto del file sia letto)
  return h("button", { class: "round", "aria-label": "Classifica", title: "Classifica", onclick: () => leaderboardSheet() }, icSvg("M8 4h8v3a4 4 0 0 1-8 0zM8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4M12 11v4M9 20h6M10 15h4l1 5H9z"));
}
// podio della classifica: i primi tre su tre caselle della tavola periodica (Au, Ag, Cu), gli altri come livelli energetici
function podium(ol, game) {
  const rows = [...ol.querySelectorAll("li")].map(li => {
    const mx = !!li.querySelector(".mxu"), t = li.textContent, k = t.lastIndexOf(" — ");
    return { name: t.slice(0, k).replace(/\s*μ\s*$/, "").trim(), score: +(li.dataset.s || t.slice(k + 3)) || 0, mx, me: li.classList.contains("me") };
  }).filter(r => r.name);
  if (!rows.length) return;
  const E = [["79", "Au", "Oro", "196,97"], ["47", "Ag", "Argento", "107,87"], ["29", "Cu", "Rame", "63,546"]];
  const who = r => h("div", { class: "pwho" + (r.me ? " me" : "") }, h("b", {}, r.name), r.mx ? h("i", { class: "mxu", title: "utente di MILKeX" }, "μ") : null);
  const step = (r, i) => {
    if (!r) return h("div", { class: "pstep empty p" + (i + 1) });
    const [z, sym, nm, A] = E[i];
    const el = h("div", { class: "pstep p" + (i + 1) + (r.me ? " me" : "") },
      who(r),
      h("div", { class: "pscore" }, window.MX_FMT_SCORE ? window.MX_FMT_SCORE(r.score) : r.score.toLocaleString("it-IT"), h("small", {}, game === "elo" || game.startsWith("chess") ? " Elo" : " pt")),
      h("div", { class: "ptile" },
        h("span", { class: "pz" }, z), h("span", { class: "pA" }, A),
        h("span", { class: "psym" }, sym), h("span", { class: "pnm" }, nm)));
    return el;
  };
  const top = rows[0].score || 1;
  const pod = h("div", { class: "podium" },
    h("div", { class: "pgrid", "aria-hidden": "true" }),
    h("div", { class: "pcap", "aria-hidden": "true" }, { mimi: "|ψ⟩ = Σ cₙ|n⟩", fight: "F = m·a", elo: "ΔR = K·(S − E)", chess: "ΔR = K·(S − E)", chesselo: "ΔR = K·(S − E)", muule: "S = k ln Ω", surv: "∀ε>0 ∃δ>0", surv2: "|ψ⟩ = |↑↓⟩ + |↓↑⟩", kart: "a = v²/r" }[game] || "ΔE · Δt ≥ ħ/2"),
    step(rows[1], 1), step(rows[0], 0), step(rows[2], 2));
  const rest = h("ol", { class: "plev", start: 4 }, rows.slice(3).map((r, k) =>
    h("li", { class: r.me ? "me" : "" },
      h("span", { class: "pn" }, "n=" + (k + 4)),
      h("span", { class: "pnm2" }, r.name, r.mx ? h("i", { class: "mxu", title: "utente di MILKeX" }, " μ") : null),
      h("span", { class: "pbar" }, h("i", { style: `width:${Math.max(4, 100 * r.score / top)}%` })),
      h("span", { class: "psc" }, window.MX_FMT_SCORE ? window.MX_FMT_SCORE(r.score) : r.score.toLocaleString("it-IT")))));
  const wrap = h("div", { class: "lbpod" }, pod, rows.length > 3 ? rest : null);
  ol.replaceWith(wrap);
}
const LBS = { nightmare: "Night", mimi: "Mimì", sid: "Sidereus", chess: "Chess", muule: "Muulecole", surv: "Vivor", surv2: "Vivor in 2", kart: "Kart" };   // nomi corti sui telefoni
async function leaderboardSheet(game = "nightmare") {
  const list = h("ol", { class: "lbl" }, h("li", {}, "classifica in arrivo…"));
  const tabs = h("div", { class: "seg lbseg" }, [["nightmare", "Nightmare"], ["mimi", "Quantum Mimì"], ["sid", "Sidereus"], ["fight", "Kombat"], ["chess", "Muu-Chess"], ["muule", "Muulecole"], ["surv", "Muurvivor"], ["surv2", "Muurvivor in due"], ["kart", "Mumù Kart"]].map(([g, l]) => [g, innerWidth < 430 && LBS[g] || l]).map(([g, l]) =>
    h("button", { class: g === game || (g === "fight" && game === "elo") || (g === "chess" && game === "chesselo") ? "on" : "", onclick: e => { tabs.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === e.currentTarget)); load(g); } }, l)));
  // Muurtal Kombat ha due classifiche: la scalata contro i bot (punti) e il 1 contro 1 online (punteggio Elo)
  const sub = h("div", { class: "seg lbsub", hidden: true }, [["fight", "Scalata contro i bot"], ["elo", "1 contro 1 online"], ["chess", "Contro i bot"], ["chesselo", "Online"]].map(([g, l]) =>
    h("button", { "data-g": g, onclick: () => load(g) }, l)));   // Muu-Chess: miglior Elo contro i bot ed Elo online
  const foot = h("p", { class: "lbfoot" });
  const FOOT = "I migliori 10 di tutti: utenti di MILKeX (con la μ) e giocatori di MILKeX Games. Entri in classifica a fine partita.";
  const load = g => {
    const ol = h("ol", { class: "lbl" }, h("li", {}, "classifica in arrivo…"));
    box.querySelector(".lbpod, ol.lbl, small, .lbnone")?.replaceWith(ol);
    const kb = g === "fight" || g === "elo", ch = g === "chess" || g === "chesselo";
    sub.hidden = !kb && !ch; sub.querySelectorAll("button").forEach(b => { b.classList.toggle("on", b.dataset.g === g); b.hidden = b.dataset.g.startsWith("chess") !== ch; });
    foot.textContent = g === "chess" ? "Il miglior Elo raggiunto contro i bot, in partite senza mosse annullate. Si parte da 800." : g === "elo" || g === "chesselo" ? "Chi vince gli incontri online sale, chi perde scende: si parte da 1000 e battere chi è più in alto fa guadagnare di più." : FOOT;
    if (g === "elo" || g === "chesselo") {   // classifica degli incontri online, dalla sala di Muurtal Kombat o di Muu-Chess
      const url = (window.MX_SCORES_URL || "https://milkex-auth.gabrieletucci05.workers.dev/scores").replace(/scores$/, ch ? "chess/rank" : "fight/rank");
      let me = ""; try { me = ((token() && (store.get(MEK) || {}).login) || localStorage.getItem(window.MX_NAME_KEY || "milkex.games.name") || "").toLowerCase(); } catch { }
      fetch(url, { cache: "no-store" }).then(r => r.json()).then(j => {
        if (!ol.isConnected) return;
        if (!j.top || !j.top.length) { ol.innerHTML = '<li class="none">Ancora nessuna partita online: giocane una per entrare in classifica.</li>'; return; }
        ol.replaceChildren(...j.top.slice(0, 10).map(x => h("li", { class: x.name.toLowerCase() === me ? "me" : "", "data-s": x.elo },
          x.name, x.mx ? h("i", { class: "mxu" }, " μ") : null, ` — ${x.elo}`)));
        podium(ol, g);
      }).catch(() => { if (ol.isConnected) ol.innerHTML = "<li>classifica non raggiungibile</li>"; });
      return;
    }
    if (!window.MX_SCORE_UI) { ol.innerHTML = "<li>classifica non disponibile</li>"; return; }
    Promise.resolve(window.MX_SCORE_UI(ol, g, 0)).then(() => {
      if (!ol.isConnected) return;
      if (ol.textContent.trim() === "sei il primo!") { ol.innerHTML = '<li class="none">Ancora nessun punteggio: gioca una partita per entrare in classifica.</li>'; return; }
      podium(ol, g);
    });
  };
  const box = h("div", { class: "lbbox" }, tabs, sub, list, foot);
  setTimeout(() => load(game), 0);
  const v = await sheet("Classifica", box, [{ label: "Segnala un nome", value: "rep", ghost: true }, { label: "Chiudi", ghost: true }]);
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
  const me = token() && store.get(MEK);
  const acct = h("div", { class: "gacct" },
    h("b", {}, "Utente di MILKeX?"),
    me ? h("p", {}, `Sei collegato come @${me.login}: Sidereus, Quantum Mimì, Nightmare, Muu-Chess e Muulecole hanno gli stessi progressi di MILKeX sul computer e sul telefono, e in classifica compari col tuo account.`)
       : h("p", {}, "Se hai accesso a MILKeX, entra con GitHub per ritrovare qui gli stessi progressi del computer e del telefono. Per giocare non serve."),
    me ? h("button", { class: "cta ghost", type: "button", onclick: () => { store.set(TK, null); store.set(MEK, null); toast("Account scollegato: i progressi restano su questo dispositivo"); document.querySelector(".sheet-back")?.click(); } }, "Scollega l'account")
       : h("button", { class: "cta ghbtn", type: "button", onclick: () => { location.href = AUTH_URL + "/login?r=" + encodeURIComponent(location.origin + location.pathname); } }, "Accedi con GitHub"),
    me ? syncBox() : null);
  const mydata = h("div", { class: "gacct" }, h("b", {}, "I tuoi dati"),
    h("p", {}, "Progressi e impostazioni stanno su questo dispositivo; in rete ci sono solo soprannome, punteggi e, con l'account, i salvataggi. ", h("a", { href: "privacy.html" }, "Privacy, cookie e regole")),
    h("div", { class: "pvb" }, h("button", { class: "cta ghost", type: "button", onclick: saveMyData }, "Scarica i miei dati"), h("button", { class: "cta ghost", type: "button", onclick: () => wipeMyData() }, "Cancella i miei dati")));
  const v = await sheet("Impostazioni", h("div", {},
    h("p", {}, "Il nome con cui compari nelle classifiche e nelle partite online, insieme agli utenti di MILKeX (quelli con la μ). Lo vedono tutti: meglio un soprannome che il tuo nome vero."), inp, fxControl(), acct, mydata),
    [{ label: "Salva", value: "ok" }, { label: "Chiudi", ghost: true }]);
  if (v !== "ok") return;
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
  const card = (cls, title, sub, text, onclick, art, cows) => h("button", { class: "gcard " + cls, onclick }, svgEl(art, cows), h("div", { class: "gtx" }, h("small", {}, sub), h("b", {}, title), h("p", {}, typeof text === "function" ? text() : text)));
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
        () => go(labScreen), labArt(), true),
      card("gnight", "Nightmare before the exam", "minigioco", "La notte prima dell'esame i concetti che fanno paura attaccano Mumù nella sua navicella. Difendila, raccogli gli aiuti, entra in classifica.",
        () => window.MX_GAME_OPEN && window.MX_GAME_OPEN(), nightArt(), "ship"),
      card("gflap", "Quantum Mimì", "minigioco", "Mimì vola nel campo quantistico tra le barriere di potenziale: prendi la ψ e le attraversa per effetto tunnel. Attenta agli alieni.",
        () => window.MX_FLAPPY && window.MX_FLAPPY(), flapArt(), "mimi"),
      card("gsid", "Sidereus Muuuuncius", "incrementale", "La storia della scienza dalla preistoria a oggi: Mimì e Mumù hanno intuizioni, assumono studiosi e conquistano le scoperte rispondendo alle domande.",
        () => window.MX_SIDEREUS && window.MX_SIDEREUS(), sidArt(), "sid"),
      card("gfight", "Muurtal Kombat", "picchiaduro", "Otto mucche scienziate sul ring: pugni, calci, combo e mosse speciali, dalla bomba atomica di Muppenheimer alle mele di Muuton.",
        () => window.MX_FIGHT && window.MX_FIGHT(), fightArt(), ""),
      card("gchess", "Muu-Chess", "scacchi", "Scacchi con le leggi della fisica: effetto tunnel, entanglement, pezzi in sovrapposizione. Contro otto bot, online o in due.",
        () => window.MX_CHESS && window.MX_CHESS(), chessArt(), ""),
      card("gmuule", "Muulecole", "rompicapo", "Rompicapo a combinazioni con atomi, beute e pianeti: 144 livelli in 12 mondi, fra prismi, uranio, entanglement e gravità che gira.",
        () => window.MX_MUULE && window.MX_MUULE(), muuleArt(), ""),
      card("gsurv", "Muurvivor", "sparatutto", "Di notte i concetti di matematica escono dalle lavagne: resisti alle ondate con armi prese dai laboratori. Da soli o in due online.",
        () => window.MX_SURV && window.MX_SURV(), survArt(), ""),
      card("gkart", "Mumù Kart", "corsa", "Dieci mucche, dieci veicoli da laboratorio e piste dalle due fenditure al buco nero. Coppe, prove a tempo e gare online fino a 10.",
        () => window.MX_KART && window.MX_KART(), kartArt(), ""),
      window.MX_GAMES ? h("p", { class: "gpv" }, h("a", { href: "privacy.html" }, "Privacy, cookie e regole")) : null)));
}

function cowArt(x, y, s, spots, flip, rot = 0, helmet = false) {
  // mucca di profilo che guarda a destra (flip: a sinistra); spots = [macchia grande, macchia piccola]
  const ink = "#2a2236", milk = "#fbf7ef";
  const leg = (lx, a) => `<g transform="rotate(${a} ${lx} 8)"><path d="M${lx} 8v13" stroke="${ink}" stroke-width="6.5" stroke-linecap="round"/><path d="M${lx} 8v12" stroke="${milk}" stroke-width="4" stroke-linecap="round"/><rect x="${lx - 3.2}" y="19" width="6.4" height="4" rx="1.5" fill="${ink}"/></g>`;
  const k = helmet ? 14 : 0;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})">
    <path d="M-25 -4q-9 4-8 16" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-33 12q-3 3 0 6q3-2 0-6z" fill="${ink}"/>
    ${leg(-16, helmet ? 18 : 0)}${leg(-8, helmet ? -10 : 0)}${leg(8, helmet ? 14 : 0)}${leg(16, helmet ? -16 : 0)}
    <ellipse cx="0" cy="0" rx="26" ry="14" fill="${milk}" stroke="${ink}" stroke-width="2"/>
    <path d="M-12 -8q6-8 14-3q4 6-3 10q-9 4-12-2q-2-3 1-5z" fill="${spots[0]}"/>
    <path d="M9 2q5-4 10 0q2 5-4 6q-6 0-6-6z" fill="${spots[1]}"/>
    <path d="M-4 12q3 5 6 0" fill="#f0b3bd" stroke="${ink}" stroke-width="1.4"/>
    <g transform="translate(26 -12)">
      <path d="M-5 -9q-4-6 0-8M6 -9q4-6 0-8" stroke="#d8c9a8" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="-9" cy="-6" rx="5" ry="2.6" transform="rotate(-25 -9 -6)" fill="${milk}" stroke="${ink}" stroke-width="1.6"/>
      <ellipse cx="0" cy="0" rx="10" ry="11" fill="${milk}" stroke="${ink}" stroke-width="2"/>
      <path d="M-3 -10q4 3 8-1" fill="${spots[1]}"/>
      <circle cx="3" cy="-3" r="2" fill="${ink}"/><circle cx="3.7" cy="-3.6" r=".7" fill="#fff"/>
      <ellipse cx="4" cy="6.5" rx="7.5" ry="5.5" fill="#f0b3bd" stroke="${ink}" stroke-width="1.6"/>
      <circle cx="2" cy="6" r="1.1" fill="${ink}"/><circle cx="7" cy="6" r="1.1" fill="${ink}"/>
      ${helmet ? `<circle cx="1" cy="0" r="${k + 3}" fill="rgba(196,168,255,.16)" stroke="#c4a8ff" stroke-width="1.8"/><path d="M-8 -10q4-5 10-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>` : ""}
    </g></g>`;
}
function atomDots(cx, cy, R) {
  let s = "";
  [0, 60, -60].forEach((rot, i) => {
    const col = i ? "#7a4fd0" : "#db6a2c", c = Math.cos(rot * Math.PI / 180), sn = Math.sin(rot * Math.PI / 180);
    const P = a => { const x = Math.cos(a) * R, y = Math.sin(a) * R * .32; return [cx + x * c - y * sn, cy + x * sn + y * c]; };
    for (let k = 0; k < 34; k++) { const [x, y] = P(k / 34 * 2 * Math.PI); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r=".75" fill="${col}" opacity=".45"/>`; }
    // elettrone: una cometa che percorre l'orbita (animateMotion lungo l'ellisse, la coda segue la direzione)
    const orbit = Array.from({ length: 49 }, (_, k) => P(k / 48 * 2 * Math.PI).map(v => v.toFixed(1)).join(" ")).join("L");
    let tail = "";
    for (let j = 0; j < 9; j++) tail += `<circle cx="${(-j * 1.5).toFixed(1)}" cy="0" r="${(1.9 - j * .17).toFixed(2)}" fill="${col}" opacity="${(1 - j * .1).toFixed(2)}"/>`;
    const dur = (3.2 + i * .7).toFixed(1);
    s += `<g class="gel">${tail}<animateMotion dur="${dur}s" begin="-${(i * 1.3).toFixed(1)}s" repeatCount="indefinite" rotate="auto" path="M${orbit}Z"/></g>`;
  });
  return s;
}
function labArt() {
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="gq" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="rgba(29,23,38,.09)"/></pattern>
      <clipPath id="gcl"><path d="M0 0H120L0 120Z"/></clipPath></defs>
    <rect width="120" height="120" fill="#120d20"/>
    <circle cx="51.5" cy="96.6" r="0.6" fill="#fff" opacity="0.85"/><circle cx="56.1" cy="107.4" r="1" fill="#ffe6c4" opacity="0.70"/><circle cx="103.3" cy="42.9" r="1.2" fill="#ffe6c4" opacity="0.67"/><circle cx="110.7" cy="81.3" r="1.6" fill="#fff" opacity="0.78"/><circle cx="64.1" cy="110.3" r="1.6" fill="#fff" opacity="0.63"/><circle cx="88.0" cy="86.9" r="1.2" fill="#fff" opacity="0.81"/><circle cx="63.7" cy="91.3" r="1" fill="#fff" opacity="0.85"/><circle cx="104.8" cy="98.1" r="1.2" fill="#ffe6c4" opacity="0.92"/><circle cx="105.3" cy="94.3" r="0.8" fill="#d9ccff" opacity="0.86"/><circle cx="105.9" cy="43.6" r="1.2" fill="#d9ccff" opacity="0.93"/><circle cx="40.5" cy="113.0" r="1.6" fill="#fff" opacity="0.88"/><circle cx="79.2" cy="52.0" r="0.8" fill="#ffe6c4" opacity="0.91"/>
    <g clip-path="url(#gcl)"><rect width="120" height="120" fill="#f6f1e8"/><rect width="120" height="120" fill="url(#gq)"/>${atomDots(37, 40, 30)}</g>
    <path class="gdash" d="M0 120L120 0" stroke="#db6a2c" stroke-width="1.5" stroke-dasharray="3 4"/>
  </svg>`.replace(/<circle (cx="[\d.]+" cy="[\d.]+" r="[\d.]+" fill="#(?:fff|ffe6c4)")/g, (m, rest) => `<circle class="tw" style="animation-delay:-${(Math.random() * 3).toFixed(1)}s" ${rest}`);   // le stelle brillano
}
function sidArt() {   // Sidereus: il cielo di Galileo (la Luna col terminatore, Giove e i suoi quattro satelliti) e la mucca che pascola accanto al cannocchiale
  const st = Array.from({ length: 26 }, (_, i) => { const x = (i * 37 + 11) % 120, y = (i * 23 + 5) % 70;
    return `<circle class="${i % 3 ? "" : "tw"}" style="animation-delay:-${(i % 5) * .5}s" cx="${x}" cy="${y}" r="${.45 + (i % 3) * .3}" fill="${i % 4 ? "#efe6ff" : "#ffe6c4"}" opacity="${.35 + (i % 4) * .14}"/>`; }).join("");
  // Luna di Galileo: metà illuminata, crateri lungo il terminatore
  const moon = `<g transform="translate(98 26)"><circle r="15" fill="#2b2245"/><path d="M0 -15A15 15 0 0 1 0 15Q-5 0 0 -15z" fill="#f3e6c6"/>
    <path d="M0 -15Q-5 0 0 15Q-3 0 0 -15z" fill="#d9c79c"/>${[[-1, -8, 2.2], [1.5, -2, 1.6], [-.5, 5, 2.4], [3, 10, 1.3], [6, -6, 1.8], [8, 4, 1.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cdb98a"/>`).join("")}
    <circle r="15" fill="none" stroke="#f3e6c6" stroke-opacity=".25"/></g>`;
  // Giove con i satelliti medicei che oscillano avanti e indietro, ciascuno col suo periodo
  const jove = `<g transform="translate(30 30)"><circle r="4.6" fill="#f0d6a8"/><path d="M-4.4 -1.4h8.8M-4.2 1.6h8.4" stroke="#c99a62" stroke-width="1"/>
    ${[[-13, 2.6, 3.4], [-7.5, 1.6, 2.2], [8.5, 2, 2.8], [16, 3.4, 4.6]].map(([x, a, d]) => `<circle class="sjm" style="--a:${a};animation-duration:${d}s" cx="${x}" cy="0" r="1.15" fill="#fff6dc"/>`).join("")}</g>`;
  const cons = `<g class="scon" fill="none" stroke="#b18cff" stroke-opacity=".5" stroke-width=".8"><path pathLength="100" d="M50 52L60 44L72 48L80 38"/></g>${[[50, 52], [60, 44], [72, 48], [80, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#fff"/>`).join("")}`;
  const shoot = `<g class="sshoot"><path d="M84 8l14 -7" stroke="url(#sdsh)" stroke-width="1.4" stroke-linecap="round"/><circle cx="84" cy="8" r="1.2" fill="#fff"/></g>`;
  // cannocchiale di Galileo: tubo in cuoio con anelli dorati, su un treppiede
  const scope = `<g><path d="M102 82l-7 20M102 82l7 20M102 82v20" stroke="#6b4426" stroke-width="1.8" stroke-linecap="round"/>
    <g transform="translate(102 82) rotate(-50)"><rect x="-14" y="-3.2" width="36" height="6.4" rx="2" fill="#8a5a33"/><rect x="-14" y="-3.2" width="36" height="2" rx="1" fill="#b07a48"/>
    ${[-10, 4, 18].map(x => `<rect x="${x}" y="-3.6" width="2.2" height="7.2" fill="#e0b25a"/>`).join("")}<rect x="21" y="-4" width="3.6" height="8" rx="1" fill="#e0b25a"/><rect x="-17" y="-2" width="3.4" height="4" rx="1" fill="#5a3a22"/></g></g>`;
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="sdbg" cx=".3" cy=".1" r="1.1"><stop offset="0" stop-color="#2c1a5c"/><stop offset=".7" stop-color="#120c26"/><stop offset="1" stop-color="#0a0714"/></radialGradient>
    <linearGradient id="sdsh" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect width="120" height="120" fill="url(#sdbg)"/>${st}${cons}${shoot}${moon}${jove}
    <path d="M0 120V102Q22 94 52 99T120 96V120z" fill="#1d1534"/><path d="M0 120V110Q40 104 80 108T120 106V120z" fill="#150f27"/>
    ${[[10, 101], [20, 99], [88, 98], [114, 97]].map(([x, y]) => `<path d="M${x} ${y}l-1.5 -3.5M${x} ${y}l0 -4M${x} ${y}l1.5 -3.5" stroke="#3b2c5e" stroke-width=".9" stroke-linecap="round"/>`).join("")}
    ${scope}</svg>`;
}
function flapArt() {   // Quantum Mimì: campo quantistico, barriere di energia e la ψ
  const wall = (x, top, bot) => `<rect x="${x}" y="-4" width="18" height="${top + 4}" rx="3" fill="url(#qw)" stroke="#d9c6ff" stroke-opacity=".6"/><rect x="${x - 3}" y="${top - 2}" width="24" height="4" rx="2" fill="#ff9a5c"/>
    <rect x="${x}" y="${bot}" width="18" height="${124 - bot}" rx="3" fill="url(#qw)" stroke="#d9c6ff" stroke-opacity=".6"/><rect x="${x - 3}" y="${bot - 2}" width="24" height="4" rx="2" fill="#ff9a5c"/>`;
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="qbg" cx=".65" cy=".3" r=".9"><stop offset="0" stop-color="#2a1858"/><stop offset="1" stop-color="#07050f"/></radialGradient>
      <linearGradient id="qw" x1="0" x2="1"><stop offset="0" stop-color="#7a4fd0" stop-opacity=".75"/><stop offset=".5" stop-color="#7a4fd0" stop-opacity=".3"/><stop offset="1" stop-color="#7a4fd0" stop-opacity=".75"/></linearGradient>
      <radialGradient id="qpsi"><stop offset="0" stop-color="#fff0be"/><stop offset=".45" stop-color="#ff9a5c" stop-opacity=".5"/><stop offset="1" stop-color="#7a4fd0" stop-opacity="0"/></radialGradient></defs>
    <rect width="120" height="120" fill="url(#qbg)"/>
    <g stroke="#b18cff" stroke-opacity=".22">${[78, 86, 96, 108].map(y => `<path d="M0 ${y}H120"/>`).join("")}${[-60, -30, 0, 30, 60].map(d => `<path d="M${60 + d * .15} 72L${60 + d * 1.6} 120"/>`).join("")}</g>
    <path class="qwave" d="M0 60C20 48 40 72 60 60S100 48 120 60" fill="none" stroke="#b18cff" stroke-opacity=".3" stroke-dasharray="4 3"/>
    <g class="qwalls">${wall(64, 36, 84)}${wall(100, 54, 102)}</g>
    <g class="qpsi"><circle class="qglow" cx="84" cy="22" r="14" fill="url(#qpsi)"/><ellipse cx="84" cy="22" rx="12" ry="4" fill="none" stroke="#b18cff" transform="rotate(-25 84 22)"/>
    <circle cx="84" cy="22" r="7" fill="#fffaf0" stroke="#7a4fd0"/><text x="84" y="25.5" text-anchor="middle" font-family="Latin Modern,Georgia,serif" font-style="italic" font-size="10" fill="#6a3fd0">ψ</text></g>
  </svg>`;
}
function fightArt() {   // Muurtal Kombat: Albert Muinstein carica e tira un diretto a Marie Murie, che incassa (pose disegnate dal gioco)
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><image class="fkbg" href="data:image/webp;base64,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" width="120" height="120"/><g class="fkb"><image class="fkf fki" href="data:image/webp;base64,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" width="120" height="120"/><image class="fkf fkh" href="data:image/webp;base64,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" width="120" height="120"/></g><g class="fka"><image class="fkf fki" href="data:image/webp;base64,UklGRpgfAABXRUJQVlA4WAoAAAAwAAAAZwEAZwEASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIuQcAAA3wRmvbIYvZtu2xk04us4/YNuu8bJt91mXbqqrLvq7YqarLtrXOivPrsnX0xdh2slb3qhM9er/YETEBWPh/4f+F/xf+X/h/4f+F/xf+X/h/4f//cJaRmKbil9QCwDQAtn3Ibne45nfOUeqAZj0sd8BO5R4ANtjObP6ez9Jpt3feCSvf8fInvg4Td3/jBS8l08uejckPPxpTv2SXF1DpLXfCtHedDs+/+UTAZBijIdBTdoLPoi0sgCEMmoo867wLXu9xOlYWWOd4M9hhk8sPQ7AK2tp8N2BTBKsVa3Y8FmFrBdLu80GEffnLQdqNTkDgm+54DmnejeDfe+IfKXOnp4SHFxxHmUchwkd8nTL7xrD9X65hzN1jwCZXMObmNWO4BIwdDyP4KRi784/XjeDLhHnzsxHjlR+jyz6nIM5Xgq27vR9xngi6HodIH/B7JcuzEasUOVmeHg2MNFRZ89B4ULTKlHshYhlVTLlljYhg1RFlzVvWiAhZxxNTI2rb0ERqxC3iWFIj9qIiiUH0oiQZ0Uzig3EcSaEoR9pRfMMxR5xIdKIc0XwpOprqfQrLMWjlzPCQ+0ekNAHUjU9/xwHxsPU1H4xnTJYzPvjxjWOh61fe9kq7RhyOLfjzOz63352vuvS08IpWyQJcfc75wI0mODvKlS3RSp0rY6oiPEidK2EUEh4kaxnjbAQoG+UL2lEMKCpeiGSCrpkgEBkO7vm3n0L17ANisE45IaMSyzOrTSUvf7Rg5XvuDkGkxlHCFpgstkBKRQTqaCA1UjwcQ0ZGAIjRpuJAjUSbGhPFju6jBCiQ5nFhMK3Urpr7jEnUyzfH9GLUzXsF0nzh/bFaKfI5zyDRa2P1UuTznSTqUukBVt1clyVqgF6zbq4zafrKo/sxbp4TJLnc81H9iM5zKim6D2r0BJ3j4Ex6blwbpico5nmV9Kx9YvWTQT8KMkEKRb9uvuuyBMGgZ53vVFLUezffzdIG872qmRnVnDdDS8z7zsyI33x27uuyGfEQzP0qM4KAqmY26PyHqpgJCgLqnTaaBY4CV+w6CzoG4PCXzwIOnn3ALHAUUJkBCg7+ZI/0ORI4k76OBF99VPocCVTSpyy4dI/UNWDhJ5+WuooGX3h84hxoqINB2loeQCVtjgjOJK0BES8dRNdYHxUTuiy2nxzuTrtnbzmYqBLZT3LoM47co6dzv8OFwSCqcx8CQF/55Z5eCS6qxHThS7Fcm7Kfz5DhD9tEdO6uWLm6peyjARn/ds94vvBSTK5uKVf3k8PZ8NVHxXLpR3+JaasrP7CaS+8DNqpE8tEKq/zgV0+b7twdQaIcqz/9GV/ac9J17zkehPzNDlG4HqCPvaQ4dGsA5x73XlDy2vVj+A361eq0mxS8dCaG9/UEQEHMSwcxuP6o2WURfAeUVYngs5yJsuGMDgbBfQekVQnus6yJsGGNM6F9B6z96e6hfZY2KqE5lp0Olp/MG5XAHG9w6SAsJY5KUF8Ay48mjvlVWI41MioR9hfAWRlZhP5NztgC4TvGSI0IL7ySMLKEGB34KkuI8ot8kSXEuf1v2SI1Ii0bJUuNaEctV2rEWzrHFCMRoa6UKAVilqzliUXcZaM0qSNDnbOkRuxGGpLY6DBqOWIRv4GjSJEAjFqGWKTQOiVIlgSMWoKYNNiGHxZpFCg9skRg1NLDpMI29JBUCJQcFsk0jhxZOrKOHCYd1ik3JB3stEiocdTIUpJ11JCUiFLDTPrDNvEZVWZMuTa4baeQFBhHjMRmHTGytIgSw0w6967UWjKYvDmYZTHtekmAKCmGUyWSFhKYCm9MYPcZWX/DMSkkrBLtSLyJcsIiaG2hznpjpUpQOYDqltLXDr/hRNgOy6uR0CtfAXkhfgYDpYRKQCVWdmr94OWHUyJk101ANbR+DjibO5pjyrwQP+cqI9TZUHJMfZ9afEAogaoIpMH06qwXUqqaILRaBapbSrrgnP2DyLHq6lF7eBClhDwJIeZYvQzgcdRSokaIp/+hD/g0qoRYQpCHosfMCyULBPkF9Fn6EaWDMWEc3YeAK1IjyAbh8bFGkBe+tpfM03BMhgJhPgG9iic2GhNGA/4UCLPtiaoFwnTo2RDFmEDyvnyPqVAgzBI9iy9lQoEwXdeXdyaIDUMr0KdGmDkiVfDQIMz7gD91GDmidTwoEGSOeMc0EBtEjoiVBksIMYdfFS9Kg1cgxBwElpcHoDmibljwffjXCv5VfHQs2MafyxG3KgksvJcdQlTxARI+yZfmCNOLY4F4cjnib1lQFV7KDqF2WX8KFp59gAeXI4UNDVRNb2WHgFX662jQ/7kHImhnelPlQV73dO0OGhRU+mrAQ63qfqTI0/DoR3UNC9CI6QUiLgl77JGZqiEB8mHZC4oqCQCkMFuSQNtbyl4MXEjjoQdAipwDQNWMjFld4CpeYIcVCaCtc/KC18fkjB/YhgXL9bhzliLyLlAiAC7/83SaEggXoPdZkikahH3uXT1lHRegeS2T8sDe93pPY7BR81pWug8C/8qjPTk6QPPCLLsPQtevvMKP8gFaZRaaI/zDN37Sxh4aMFJbHbaIUN953pEyVQNAILJCSwmoGyNOVxUiE8oKABSqEIgDmTVXKUQVWmFahYLQrlIs/P+fnABWUDgg6BUAAHBvAJ0BKmgBaAE+SSSPRiKiISEiFVkIUAkJaW7hdp4AGcnIap6Vnyr4/ePue3y/9h6vvMK533mT/Yr9lfd0/5PrV9AD+4dTJ6Fvl0+zn/ev+V+3eIef078cfAj/CeI/jb8e+0PHM6x8Sf2k+7fmb/ffnJ/Vd9Pql9QL8Z/l/+B3wMAX5v/Yv9X/fP3G5lPsj/x/cB/k/9S/4Xrb/uvBF/B/772Av6B/fP+n6jf/H/o/3S/5Ptr+m/+x/pvgJ/mn9h/4/9/9tL//+3r92PY//Yv/2iL53yie/x84FE9/j5wKJ7/HzgUT3+PnAonv8fOBRPf4+cCie/x84FE9/j5wKJ7/HzgUT3+PnAonv8fOBRPf4+cCie/x84FE9/j5wKJ7/DwzXFcdCrCQQT0iwc7cPL4TH5VEM1+T3+PnAonv8d/XnO1FCImz2npWrZgBwTSaasiFlvZcNKjnR2hTmRx5cNo+cCie/x82GAJDWKYAK5j9mf8xCldBtlZUDZ8PWBD3i73KPL+51QwP8+0fOBRPfyCDfbqwgo3VDJTHtMNRLlnn4Ix13+f9j/bV1EYvp86RLfV5Zj9gw2CQYu6gzaPly2j5wKJ7/D10dTSkl5Uu3+gyQMBRNEy2aTJaLWF4sossliKuRSFx1CvmcDOL6D+WtTaHEiEPkLx3yie/x82RqxS6T/SRQrsCWMV8g6GflS7Tfvdzx+b8slLb9he/XGfToqY7lyeGrNzImgynd0XoFHzgUT3+PAyt3vkJOuO/17Y/EW3GfS4IFfFm4R87c22roXVN5KM0mUcJnHFMUonv8fOBQh+8aehHNKhM4/5yFa/CLaHebjxGehUvlE9/j5v4c5QIXTnh1/cTfT0D+cPOvQ148lLanY6M7Sie/x84FE8zqwy8V6ycyOjEUeALzFO104vzZLOtC7QO2il6VaG/w4oKJ7/HzgUF5QW7cCan680wvsCa9Xes6JPyxyvp2KGNkGg1J/RzOtEp9qudZvbY2qmBDJxzIGLMYtJoSlac9RsF95H9GLGup6WgHWiU+1XOs48xRhcaZprfSFmgATYSYmp25MFkt0HosRjXGbgoKJ7/Hzfy5M2ZP4xaCRU/v0nffnetda6/OhEUDqD43rKLtXE3QgpKfarnWiU1+SBNA9NAD6mRwa8PkWIuWSSRrTaeupPsxCitVzrRKfarkcg4zrRKfarjgAD+/oL4AAAAAAAAAP9iSJobumLBhmNdCVjL5w8z541MkYKnNoPRuQO/G154dOZwhhn+PrM55+TyJsZaOHSz7+0OWXvn+Wle3Lu9DI9I9LaoLT6l2+L2tKWCJhF0cUrcJ9/SPzQFMSvW+K0ZHS0p9RW7cPNZDOvd90inc6Lc0vqPEM+O7D4taY2eIYj7himT6piPZTBWIt+r85TBOJXlKFt/mpaUHT3wn/25RliIUaoWSBykF0aQ3/5mIeJUv91PFUD/qjARCpbK30zyheGVP5A/ndX1StzBi0y+B3lSSBV+r2f9TM+v6WhTEQJhTgx6CSwfSNaQoQx/itUJ+L80hBnnrs1PDYdorS8Mxt74GtwmFn51xnTLMhET5/ZnU8ZimIo9SvXpSJO+SMjViybjk6lZN8mj+HFp3GQ7p36PFpPhL9e1xIZAgATGOEWpzsXN7GKNE3t36Q1k5Ij2FtK2NP9bxHme8W2fNDZXpAvhpx4VNTqX8Ek505fOGv4YCmPB/8bH60oBYmSBakf9sk4RLlNiRN6x8LFjZqTOFfGkE8gYle5ueroUflSTcUBak/JD76JaTbEAFds+jKTUC5EyRw/r6Xs47fsLReSA0HWM1f4t6g+ez18RIUNnGNQ4c0eMisqf8o/eDFq9DpG2qOsYOTF/1Z3Yg3P154nP/iGLSWPn9dZ35ORq4bOz4dxjQkc0wKuEyYDb/kZ185eI9QQG8AQq4oHUbM9R6HNHoDfIyk9hsB9WX5J8psXa8q2v8AYBBlGHwtYyii57LsV2YC9Fu/S969VkSiolIrsJcYZDe8VPVR2Rkutn7XozGZj/STbhXi+5qR1VWPiBnASv7VR6QxPxNRI1U4PopUvveoZxTvsFWFHAzN5NgWPmKZCX8Aj9FuNVY1+Ba776FHPqIyISMtSAnUn3GzmC2fAfufb6PPKGx1R7jOC/RoclUzrTKauCGU0jvb/Sxy8ESuL9pqipnjhu3GbHITXvni7VmDqu156rKsDFaOFbId3qpiyQBhDfoWU1OORraTYKRq1f/6/FwYSFnzeNfrMLqo4B0gCArLuW+LsSWI5u897BmfZkUYEtJXUPXQl/cV6DzMhZeMMAF3sFBQxnJHpqcC3kdTViHXF4gNu56uskRbRaewARaKuI841VlY2Wtd5BhpUeGteo9o+icMAZEl+tfu/b/j/jkjmVkzZg0BF5Z2IMP8CN8c3cx+GL2BI688fwjHRjyd8YcqnjvgpN8d4dGaH0DMzDctDfIz8YfuixTuJv6Bo61/g1+b2QT/IJWiTXfPrld/uGd6YKufECWsD35b/kSgPv67b6BvN5Em8f9g6ojVFZbTwxyFIKzyDcNGjz1P+JZ0KiSgrrzurg1DgbLpfWvRB3SJ03QfsZ0W0/pzlXbByA3eDQCwcKEYFYVWBTZ+jBp//uBWb8jBsccycpeJDR4XHBgz4ZW3MLp3mIMLptBF6c7kFQ9XorkpXv/Taor/iQ92nGt+yOlctxxY0aE7y4/fBoDageErRiw/6EJFsp0jHzrq78sCr+WtlaJHd8P0nEPOO8jXJGHKQqZHPipd2s/t18iKbwdfdKZlwACBilCf6ru89rzmMzrVtizl0gFswKpFYJM0b3rG089IvxG5Ug2HrSr4v4FnEho2io/HvwxtbiFu9ciiZfmJQ9oxyq3SoRZg0j0wF5UQo4KGyhAvevXYo01FV4xGQb09kC7Jvb7U2ypOgRkmEWQuIyEFOcw6DuBvtOuX9gxprYiiFAqTtUmoHXndT1hTcSCJYBRzQ1/5VbpiiIyghZinXl1ZN6WRkFYjGPL0qjIon9jwkEP/hKL9CefASAs679F2Z+Do+F/PIAwhfV5PYG7wcQ2QciT7m6XjCWlnWlj36B02Ur+qz885QHUkNjY3UNdtuzJakIjRBSad67sLq+8uF6hXluw2NKLa2twZPF5QKdjqEGJsSKEBbVgT8IT+vHRIMCgbei2SIFniaaAANVCIdH/WRNYQ95SIynjk2Yhuvc4P89GHbO2eNKQ66ljr1hrPGFx6xrLmGVtYiwl5SUt2kNmO0wq/Yq0MbiZMyyJZH0Cu6BVENnEr5Z1GmmhKks+YLnNhsBdqYaNiYm73eTXuS9L98SQwKvOwqjYoN8JkIynkFAUT8szglvWEnudZgGrfHntcne7ss6xmZGQ23738QrCj2/shyHn5pgUo/eREh1wggqUaykHeFw+Rde97rmBJ/RYcm3+ZuUBO78AZT3uUcsqrZ0Sscsz0MrT2jWLiZzDRxvHNcHQlrUZTqD4E8UxhxBG/veS66iG+wKj/B+WolP2xmlnrg8f8cfm0i9u1kdvJO1jcy4DWgPrET808q0PU2dcCe/4c19d/8Z7nFsH2bj7ZfFL2EeqCKUSGkwNLU3bLQ/j0lgoqQ/2pXTQs3eErql7WZYXkC/W3JG97nZvDE21nmlqSpkotLAERoFnCeE5Ved4Gw/Ykl2D1lfBoc5nqL2yyCQczHmUE+oosepCBYCliEH7XmyYQA/ajlRa7TwaKVqrGCDC2HlNN8S9XdzGDoppnSfjIFuhSkn/+abCIZ5dA/fOD+ErT6VyNy56j1tRA47y98KzcchgGkAKVEHnhOSDyF1oFui2QUhIXqHqaSySnmDIO1pbfDrYVZb8zwHfsAF/f2ccD33Vm9oYpo+F0EgvawNLDFBsIPif4kfHZ8JTujGKQ874nllpsGBBbYF198yzP6bFGlmxVUbNgAwqbop6p/J/f/2W7LsLa5OdedntMDkg805V9IQn5pJWrqOToAQAEdP+ZQ2N3vb3dWXHCabwxRkNoIBt8szs+POpJg7TsoWtjpVVAr0UGQHToSnPPR/9R/0N//ngAExqcgcTZBzCYAl5jCB0OMu6UhOQ/3CY6lg+rsr6bTDIHk3BFQNiT0XPSJWt5CtvyWzwtNfQftqr3c6Qn3MCebjmB6VjqMC6/nGU5QrZm4Dx28ep5NDgWVBefBkQ56+Ldamkm7Y9b+tt6Xg3wakJy/s6lGdAzbi4IZ2F1AN47/ze3uUBF2Jalz3mVhh5R1Tan+U8DX+S/cWni19rTMwMyWS5NY515qdwNqf4Y0MBIL9D/9Yp8+knzZW6mc7/4pELZ8fZ27W28xXf+DnnI8T8PJGFKnb/Kg2uT1qeXf+rz398l1Ig4+nVJtC+M2++TdC52E0ajVKEOUEYcj8ALO5mJGVXWaaa3GsHxBBFFjSkBVPqSKSYl+SiL5i3SPNx4+UcVvZgf/Yn2OR5y6yF34o2eW8eB7dW6Ovu5g2IUyfjadalwVsFziDtfxQPQOtiXs0uHkuKxwaNX3iNodCWDUv3YGPkSToENxSGbTA7i8uJDit6evgm77hPY3U65W0RAt3TTBTbDaC8RBE6OHUNgazQ0CTxT7DoNaj4SinsFLwd6P+Puv3WlhhQ5Fxp8uWAtALNABVR4JEUdkrytysaRvCAfIcUHGAtgblAgxvrRMnhX4E1ekS5Aaii5nTUfa/3v8K+J7YfIvH3Zvta5CObHxNN+9vql90Wi4AVSPfY1X5FdnZmTUhGtTV34B/eFnvvTdLbxp6lPvYqtMec378DZqmdx8J/PgMl0AwpuYxozpQwG3lW/van5qjYpNiUSZwciO1r80RW8nfl2jg4LSxwvLHDEIILK3awBgi1ToBoKni0bO2Jgc+m3U0D1yKkI49FR6v2F4rmbQ1RJMMba1oB+0OMDO3wN475DnUr+mc6UzjhxE8VTJLqjs4mOP39B61l0ovqK4h2T6Ii8AOp5/9LhsrIsFK6Mmhs6vSHPAVD2ROYY5MevIMmwSLfocxLf8FufTafLvwDx4J9Eg+CHmy18/xDFub7euCEAdISx6+a1Rol0kc4qwDKN0QkhCwufasexMciCtPN2JT1eN42SDApbqb9yXLB1XubqMcdYwqNIUMYD3VnIui01COgidWrSIgxIKe2t3hMZ0jW5jdCZjnGyEmm/o0S0vv7+H0/fEx8g191o3r5AFizMx4lVWySjfFMByJzlYWLwU3JNgMAACeT951qx6VT4L16dUSoooZG2YDD4U7pbRiNXy6xN1iZR1Ghq3e0euYQAQ2PSSLNNCTL20yaDbbuhfz2lI/8PHhGiobECgAB+B/qipWzA2ek5kuoHWxOhwQ0nupGTVH4e1TcJyL26yhN+6Lgzh0uwMq61uFq687jMfOr4FQ7NKHS17qisOqXY4T1A0Zwvq4Y6ABGoJsVgAYzBIyNGUU9FmvJRZeGmOQhSkiUNjG+90H65BiLP558MBEWl6woS4/v63fcwAPbZl0KUPexVxSeVCt7sTa9r4mr82xf34UJ1snyXtNMPNNIAUXoTuDSgh4v7be4AIOoMsa9aB/vurR+b61GMbXO1d8Uajk7MShH/Q084rkPPYHtgD36hNRDElw19tqBiCPj1AUPeGq9FTzjGUpoTvjL0zLYVjJcnVg6coVqTZhggqjg+WlMAKnWvmEfHOhEKj+1zjONuPMCgUZsCstB+qf5Ru4bhsFJz2j4Wk2HmE7eCBmlRq5Q6ZnvvywHgADrqVeuGc0TdSIzW9l2MAEKAdjgQt/pOewYm4YgFVlXm6ANmcHpkLUvcr9dEwVSD4kSckXkS7vgxphhuna7pMhhF/PSFtkGkuEz+/wZ/pU23k2ILdV9MmyYEGaRXN4ZR5Vy6s2yd6k83cew0IrEt6vQIh5zjTg5UlKOVSG9sGr4D5HbC334f/RYuEwh50b5whuByfmk4cu52ZZGbKEYgLueXUtWcir5yFn0HrZ5WOf5YV+2BFcmzus0IuUVB6nxtK0mEc+ILcQDtGBcsRq+Xjne0y4QsrU+gwPWkzUS0wJgyrjXRqitzubfp8GUqPvvXrsvdwY4QRYKPyUNgxyycv9OcxyD5RUqgfb5Tk1+Q4yVF+UYfqqH0rGEk4J9IFUxCm6lzsImu65KhYWvhMiKv7z621mZQW6t7+jdaFPkeJH+G6jGCAa93gi0Yux6QekKYfwjUMmGPql9UpciwE6hzTnygMq67/Ex8nPmkb5VRupWN9mWhyQxd7E4c/7DHkrqNTFqfaRtKqnHcpE63A2cQixVh8Cujp2omqHW8AuHGRIVv4UYuOdg72ZZnNkzP/TQYQuuBnQ9JLTCTj9DqMHXTez18QFAZdWrdeglT+1XehiUnxpJaNGcogUBVvhSLM6OZ8jpSEbh/esxPywIM8FtuGjmYyOiK33jTgw1QuMXlUwq9Hzao/xj8MVXKrweJzv1egWxEL3U4ur64IupYoNS3PnRrssMqhaQJFAp2n2I52KW0a6Nc8aGkOOjyN0L3fQX5LZUfVkwsduD6frLb7lYNc3yGhgYITyxqgYr3N/aerygb0RQmBbnUu6HnXosaUxWemqzdnmFRbU/4tTMYn7t7fE6a/yfouLhCoqnV9zrbQP2TLpf5FnIxdLyDmzjB3VIephxFWcS9VsjxX/IDNNEYWUMblOsJyPkMK/A2vyH92nuuLX7U+VMNdmD8cZ+eAPBQumLHqBCq7uuMg8ymRt5RC1NBvGsjSHTY4IaQuB2N2jXZ8EaWvjHwGGNAmQQWr+XNtySMeh4fdH5GOic8b5LxB2zP8DA/3rbQ7foJpatBR177SJa1OIah/bOosl9dTA9G2OrWqmJFFbboad7i1L/1XiophN7Ny31FT88VxXAb9Oi4/nkGlmdejjjxFdZgn1On2zj3v45QZoFZd2ttrAScY2sjzH616JDnqYJ8rit0AWxm61MzwRbXVrvRgsd6uf3wyqZSmiXH1VO9clKB62L0oBmi2QX8XoB14IO300bkys9pW067OzYSWvQWOcWW4eA+p/siGK75fqYa0KWvnRJ9OSH/jJDwdmIoSnANhiG252JRgvc5z9iNSS4XAMAaW76rAqc1Bdo/6uluIyOBb6oTjnMsLMk/uFveTpbk5Z0RF8BolPdBXh8nHIO+/P5NiY35nCrYq1zRHaha23pZ64VWSeCNPuqCrksk90dJP7+nPT+lXgcOmPR73fkLcQ0gWR2uvPOy1xYzzsI4l+l4I+D5Xl0VfJUflbAKUf8PltpAoa5FwEJ50wP9yEW/2ebLkdYP3Y+Am5EiIuAmWqpEPsK2prixsPkC+Gs72B9/6o6+JEdWtvGV9vsAt1c9msE0PEr0iqMO2GiVygiW6UWlMyGsKgPwCm0+ut9BZfPSMqwZhcCcESwDVFcxpectpdw2EfhwN/OG6xSjiWK0+ZWszIikWNr170MRwjybQXsPDsSCzon17TZcvr540LHMpk5oLAEt2SKlEX9PAAAAAAAAA=" width="120" height="120"/><image class="fkf fkw" href="data:image/webp;base64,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" width="120" height="120"/><image class="fkf fkh" href="data:image/webp;base64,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" width="120" height="120"/></g><g class="fkfx"><path d="M72.0 55.2L76.7 58.6L70.9 57.7L71.8 63.5L68.4 58.8L65.0 63.5L65.9 57.7L60.1 58.6L64.8 55.2L60.1 51.8L65.9 52.7L65.0 46.9L68.4 51.6L71.8 46.9L70.9 52.7L76.7 51.8Z" fill="#fff3b0"/><circle cx="68.4" cy="55.2" r="2.6" fill="#ffd36b"/></g></svg>`;
}
function chessArt() {   // Muu-Chess: la mucca-cavallo e la donna sulla scacchiera, con la torre che attraversa la barriera (pezzi del gioco)
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="120" fill="#f5ecdc"/><path d="M30 0h30v30h-30zM90 0h30v30h-30zM0 30h30v30h-30zM60 30h30v30h-30zM30 60h30v30h-30zM90 60h30v30h-30zM0 90h30v30h-30zM60 90h30v30h-30z" fill="#ab96d8"/><path class="chw" d="M20 24q5-7 10 0t10 0 10 0 10 0 10 0 10 0 10 0" fill="none" stroke="#db6a2c" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 4"/><g class=""><g transform="translate(-4 40) scale(0.78)"><g fill="none" stroke="#e9defc" stroke-opacity=".55" stroke-width="7.5" stroke-linejoin="round"><path d="M28 83C29 68 42 63 45 52C38 57 32 60 26 60C17 60 14 51 19 45C25 38 28 31 34 25C41 18 50 17 57 20C73 27 77 52 73 83z"/><path d="M61 36c7 1 9 9 6 14s-10 4-11-3 1-11 5-11z"/><path d="M52 66c6-3 13 0 12 7s-12 7-15 3 0-9 3-10z"/>
      <path d="M17.500 47C22 42 31 47 31 53S22 61 18 57s-4-7-.5-10z"/><circle cx="20.500" cy="51" r="1.7"/><circle cx="25.500" cy="54.500" r="1.7"/>
      <path d="M36 25C30 20 30 12 34 8c1 5 5 9 9 12zM50 18c-1-6 2-11 7-13 0 6 2 9 1 15z"/><path d="M57 22c7-5 14-4 17-1-3 6-10 8-15 6z"/><ellipse cx="38" cy="35" rx="2.900" ry="3.700"/><path d="M25 92h50q4 0 4-4.5T75 83H25q-4 0-4 4.5t4 4.5z"/></g><path d="M28 83C29 68 42 63 45 52C38 57 32 60 26 60C17 60 14 51 19 45C25 38 28 31 34 25C41 18 50 17 57 20C73 27 77 52 73 83z" fill="#43306f" stroke="#150c2a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M61 36c7 1 9 9 6 14s-10 4-11-3 1-11 5-11z" fill="#cdb6ff"/><path d="M52 66c6-3 13 0 12 7s-12 7-15 3 0-9 3-10z" fill="#ffa467"/>
      <path d="M17.500 47C22 42 31 47 31 53S22 61 18 57s-4-7-.5-10z" fill="#f0b3bd" stroke="#150c2a" stroke-width="2.6"/><circle cx="20.500" cy="51" r="1.7" fill="#5b2a3a"/><circle cx="25.500" cy="54.500" r="1.7" fill="#5b2a3a"/>
      <path d="M36 25C30 20 30 12 34 8c1 5 5 9 9 12zM50 18c-1-6 2-11 7-13 0 6 2 9 1 15z" fill="#e9dcc0" stroke="#150c2a" stroke-width="2.6" stroke-linejoin="round"/><path d="M57 22c7-5 14-4 17-1-3 6-10 8-15 6z" fill="#43306f" stroke="#150c2a" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="38" cy="35" rx="2.900" ry="3.700" fill="#fff"/><path d="M25 92h50q4 0 4-4.5T75 83H25q-4 0-4 4.5t4 4.5z" fill="#43306f" stroke="#150c2a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></g></g><g class="cht"><g transform="translate(68 -8) scale(0.5)"><path d="M34 42h32l4 41H30z" fill="#fffaf0" stroke="#2a2236" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 20v22h48V20H63v9h-7.500v-9h-11v9H37v-9z" fill="#fffaf0" stroke="#2a2236" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M38 53h6.500v17h11V53H62" fill="none" stroke="#d8621f" stroke-width="3.800" stroke-linejoin="round" stroke-linecap="round"/><path d="M45.500 62h9" stroke="#7a4fd0" stroke-width="2.600"/><path d="M25 92h50q4 0 4-4.5T75 83H25q-4 0-4 4.5t4 4.5z" fill="#fffaf0" stroke="#2a2236" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></g></g><g class=""><g transform="translate(54 42) scale(0.76)"><path d="M27 62l3 21h40l3-21z" fill="#fffaf0" stroke="#2a2236" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 63L18 29l18 17 1-27 13 25 13-25 1 27 18-17-8 34z" fill="#fffaf0" stroke="#2a2236" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="17" cy="26" r="5" fill="#7a4fd0" stroke="#2a2236" stroke-width="2.600"/><circle cx="37" cy="16" r="5" fill="#d8621f" stroke="#2a2236" stroke-width="2.600"/><circle cx="63" cy="16" r="5" fill="#7a4fd0" stroke="#2a2236" stroke-width="2.600"/><circle cx="83" cy="26" r="5" fill="#d8621f" stroke="#2a2236" stroke-width="2.600"/><text x="50" y="78" text-anchor="middle" font-family="'Latin Modern','CMU Serif',Georgia,serif" font-style="italic" font-size="25" fill="#d8621f" stroke="#d8621f" stroke-width=".9">ψ</text><path d="M25 92h50q4 0 4-4.5T75 83H25q-4 0-4 4.5t4 4.5z" fill="#fffaf0" stroke="#2a2236" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></g></g></svg>`;
}
function survArt() {   // Muurvivor: la mucca a pixel, il laser e i concetti che arrivano
  const C = { h: "#e8d9b0", k: "#140c1e", m: "#fbf7ef", s: "#e7dccb", a: "#f0884a", b: "#7b4fd6", p: "#f2a3b0", w: "#fff", c: "#fbf7ef", d: "#e7dccb", g: "#9be36f", o: "#ffb45c", v: "#c59bff", r: "#ff4a5e", e: "#5a4a66" };
  const px = (rows, X, Y, s) => rows.map((r, j) => [...r].map((c, i) => C[c] ? `<path fill="${C[c]}" d="M${X + i * s} ${Y + j * s}h${s + .15}v${s + .15}h-${s + .15}z"/>` : "").join("")).join("");
  const cow = ["....hk..kh......", "....hhkkhhkk....", "..kkkmmmaaamk...", "..kppkmmaaammk..", "...kkmmmmawkmk..", "....kmmmmmwkppk.", "....kmmmmmmpppkk", "....ksmmmmmppppk", "....kssmmmmkppk.", ".....kkkkkkkkk..", "....kcccccck....", "..kkcccdccck....", ".k.kccmmccckrr..", ".a.kccmmccck....", "...kccccccck....", "...kmmkkmmk.....", "...keekkeek....."];
  const I = ["...kkkk.", "..kgggk.", "kkkwkwkk", "kgkwkwk.", "..kggk..", "..kggk..", "kggggk..", "kgggk...", "kkkkkk..", ".kk.kk.."], S = I.map(r => r.replace(/g/g, "v")), D = I.map(r => r.replace(/g/g, "o"));
  let fl = ""; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) fl += `<path fill="${(x + y) % 2 ? "#4a3f6b" : "#423861"}" d="M${x * 20} ${y * 20}h20v20h-20z"/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true" shape-rendering="crispEdges">${fl}<path d="M0 0h120v16H0z" fill="#2a2145"/><path d="M0 14h120v3H0z" fill="#6a5a94"/><path d="M22 2h50v10H22z" fill="#1f4a3c"/><path d="M28 6h18M50 6h14M28 9h10" stroke="#dff3e6" stroke-width="1.500"/>
<g class="sz1">${px(I, 84, 26, 3)}</g><g class="sz2">${px(S, 92, 58, 3)}</g><g class="sz3">${px(D, 74, 88, 3)}</g><path class="szl" d="M60 65h26v3H60z" fill="#ff4a5e"/><g class="szc">${px(cow, 6, 34, 3.200)}</g></svg>`;
}
function kartArt() {   // Mumù Kart: il rover di Mumù sulla pista dell'anello di Ginevra
  return `<svg viewBox="0 0 120 120" aria-hidden="true" shape-rendering="crispEdges"><path fill="#120c28" d="M0 0h120v120H0z"/><path fill="#2c1f5c" d="M0 16h120v14H0z"/><path fill="#6a3fae" d="M0 30h120v16H0z"/><path fill="#fff" d="M8 8h2v2h-2z"/><path fill="#ffd35c" d="M30 5h2v2h-2z"/><path fill="#8fe3ff" d="M52 12h2v2h-2z"/><path fill="#fff" d="M98 7h2v2h-2z"/><path fill="#ffd35c" d="M110 18h2v2h-2z"/><path fill="#8fe3ff" d="M74 20h2v2h-2z"/><path fill="#fff" d="M18 22h2v2h-2z"/><path fill="#1b1338" d="M6 32h13v14h-13z"/><path fill="#7be3c4" d="M8 38h3v8h-3zM14 40h3v6h-3z"/><path fill="#1b1338" d="M20 32h13v14h-13z"/><path fill="#ff9a4c" d="M22 35h3v11h-3zM28 39h3v7h-3z"/><path fill="#1b1338" d="M34 32h13v14h-13z"/><path fill="#c59bff" d="M36 38h3v8h-3zM42 38h3v8h-3z"/><path fill="#1b1338" d="M82 32h13v14h-13z"/><path fill="#5ab4ff" d="M84 35h3v11h-3zM90 40h3v6h-3z"/><path fill="#1b1338" d="M96 32h13v14h-13z"/><path fill="#ffd35c" d="M98 38h3v8h-3zM104 39h3v7h-3z"/><path fill="#241a45" d="M0 46h120v74H0z"/><path fill="#6f6694" d="M35 46h16v2h-16z"/><path fill="#ff9a4c" d="M33 46h2v2h-2zM51 46h2v2h-2z"/><path fill="#7a719f" d="M34 48h20v2h-20z"/><path fill="#fff3dc" d="M32 48h2v2h-2zM54 48h2v2h-2z"/><path fill="#6f6694" d="M33 50h24v2h-24z"/><path fill="#ff9a4c" d="M31 50h2v2h-2zM57 50h2v2h-2z"/><path fill="#6f6694" d="M32 52h28v2h-28z"/><path fill="#ff9a4c" d="M30 52h2v2h-2zM60 52h2v2h-2z"/><path fill="#7a719f" d="M31 54h32v2h-32z"/><path fill="#fff3dc" d="M29 54h2v2h-2zM63 54h2v2h-2z"/><path fill="#6f6694" d="M30 56h36v2h-36z"/><path fill="#ff9a4c" d="M28 56h2v2h-2zM66 56h2v2h-2z"/><path fill="#7a719f" d="M29 58h39v2h-39z"/><path fill="#fff3dc" d="M27 58h2v2h-2zM68 58h2v2h-2z"/><path fill="#7a719f" d="M28 60h43v2h-43z"/><path fill="#fff3dc" d="M26 60h2v2h-2zM71 60h2v2h-2z"/><path fill="#6f6694" d="M27 62h47v2h-47z"/><path fill="#ff9a4c" d="M25 62h2v2h-2zM74 62h2v2h-2z"/><path fill="#6f6694" d="M26 64h51v2h-51z"/><path fill="#ff9a4c" d="M24 64h2v2h-2zM77 64h2v2h-2z"/><path fill="#6f6694" d="M24 66h55v2h-55z"/><path fill="#ff9a4c" d="M21 66h3v2h-3zM79 66h3v2h-3z"/><path fill="#6f6694" d="M23 68h59v2h-59z"/><path fill="#ff9a4c" d="M20 68h3v2h-3zM82 68h3v2h-3z"/><path fill="#7a719f" d="M22 70h63v2h-63z"/><path fill="#fff3dc" d="M19 70h3v2h-3zM85 70h3v2h-3z"/><path fill="#6f6694" d="M21 72h66v2h-66z"/><path fill="#ff9a4c" d="M18 72h3v2h-3zM87 72h3v2h-3z"/><path fill="#7a719f" d="M19 74h71v2h-71z"/><path fill="#fff3dc" d="M15 74h4v2h-4zM90 74h4v2h-4z"/><path fill="#6f6694" d="M18 76h74v2h-74z"/><path fill="#ff9a4c" d="M14 76h4v2h-4zM92 76h4v2h-4z"/><path fill="#7a719f" d="M17 78h78v2h-78z"/><path fill="#fff3dc" d="M13 78h4v2h-4zM95 78h4v2h-4z"/><path fill="#6f6694" d="M15 80h83v2h-83z"/><path fill="#ff9a4c" d="M11 80h4v2h-4zM98 80h4v2h-4z"/><path fill="#6f6694" d="M14 82h86v2h-86z"/><path fill="#ff9a4c" d="M9 82h5v2h-5zM100 82h5v2h-5z"/><path fill="#7a719f" d="M13 84h89v2h-89z"/><path fill="#fff3dc" d="M8 84h5v2h-5zM102 84h5v2h-5z"/><path fill="#7a719f" d="M11 86h94v2h-94z"/><path fill="#fff3dc" d="M6 86h5v2h-5zM105 86h5v2h-5z"/><path fill="#6f6694" d="M10 88h97v2h-97z"/><path fill="#ff9a4c" d="M5 88h5v2h-5zM107 88h5v2h-5z"/><path fill="#6f6694" d="M8 90h102v2h-102z"/><path fill="#ff9a4c" d="M3 90h5v2h-5zM110 90h5v2h-5z"/><path fill="#7a719f" d="M7 92h105v2h-105z"/><path fill="#fff3dc" d="M1 92h6v2h-6zM112 92h6v2h-6z"/><path fill="#7a719f" d="M5 94h109v2h-109z"/><path fill="#fff3dc" d="M-1 94h6v2h-6zM114 94h6v2h-6z"/><path fill="#7a719f" d="M3 96h114v2h-114z"/><path fill="#fff3dc" d="M-3 96h6v2h-6zM117 96h6v2h-6z"/><path fill="#6f6694" d="M2 98h117v2h-117z"/><path fill="#ff9a4c" d="M-4 98h6v2h-6zM119 98h6v2h-6z"/><path fill="#6f6694" d="M0 100h121v2h-121z"/><path fill="#ff9a4c" d="M-7 100h7v2h-7zM121 100h7v2h-7z"/><path fill="#6f6694" d="M-2 102h125v2h-125z"/><path fill="#ff9a4c" d="M-9 102h7v2h-7zM123 102h7v2h-7z"/><path fill="#6f6694" d="M-3 104h129v2h-129z"/><path fill="#ff9a4c" d="M-10 104h7v2h-7zM126 104h7v2h-7z"/><path fill="#7a719f" d="M-5 106h133v2h-133z"/><path fill="#fff3dc" d="M-12 106h7v2h-7zM128 106h7v2h-7z"/><path fill="#7a719f" d="M-7 108h137v2h-137z"/><path fill="#fff3dc" d="M-15 108h8v2h-8zM130 108h8v2h-8z"/><path fill="#7a719f" d="M-9 110h141v2h-141z"/><path fill="#fff3dc" d="M-17 110h8v2h-8zM132 110h8v2h-8z"/><path fill="#7a719f" d="M-10 112h144v2h-144z"/><path fill="#fff3dc" d="M-18 112h8v2h-8zM134 112h8v2h-8z"/><path fill="#7a719f" d="M-12 114h148v2h-148z"/><path fill="#fff3dc" d="M-20 114h8v2h-8zM136 114h8v2h-8z"/><path fill="#6f6694" d="M-14 116h152v2h-152z"/><path fill="#ff9a4c" d="M-23 116h9v2h-9zM138 116h9v2h-9z"/><path fill="#6f6694" d="M-16 118h156v2h-156z"/><path fill="#ff9a4c" d="M-25 118h9v2h-9zM140 118h9v2h-9z"/><g class="ktda" fill="#e9e2ff"><path d="M59 52h2v4h-2zM60 62h3v6h-3zM61 78h4v10h-4zM62 102h6v14h-6z"/></g><g class="ktbo b2"><g transform="translate(64 40) scale(.62)"><g fill="none"><path stroke="#787878" d="M50 12.5h1.1M46 13.5h1.1M45 15.5h1.1M49 15.5h1.1M44 16.5h1.1M44 17.5h1.1M44 18.5h1.1M28 20.5h1.1M43 20.5h1.1M27 21.5h1.1M42 22.5h1.1M41 23.5h1.1M29 30.5h1.1"/><path stroke="#969678" d="M42 1.5h1.1M42 2.5h1.1M42 3.5h1.1M30 4.5h1.1M42 4.5h1.1M30 5.5h1.1M30 6.5h1.1M49 17.5h1.1M49 19.5h1.1M49 20.5h1.1M48 21.5h1.1M47 22.5h1.1M29 23.5h1.1M28 24.5h2.1M28 25.5h1.1M27 26.5h1.1M25 27.5h1.1"/><path stroke="#1e001e" d="M38 0.5h5.1M37 1.5h1.1M43 1.5h1.1M26 2.5h4.1M37 2.5h1.1M43 2.5h1.1M25 3.5h1.1M30 3.5h1.1M32 3.5h6.1M43 3.5h1.1M25 4.5h1.1M31 4.5h1.1M43 4.5h1.1M25 5.5h1.1M43 5.5h1.1M25 6.5h1.1M44 6.5h2.1M24 7.5h2.1M46 7.5h1.1M23 8.5h2.1M46 8.5h4.1M22 9.5h2.1M50 9.5h1.1M22 10.5h2.1M51 10.5h1.1M22 11.5h2.1M51 11.5h1.1M22 12.5h2.1M51 12.5h1.1M20 13.5h2.1M50 13.5h1.1M18 14.5h2.1M50 14.5h1.1M17 15.5h1.1M50 15.5h1.1M17 16.5h1.1M49 16.5h1.1M16 17.5h1.1M50 17.5h1.1M17 18.5h1.1M50 18.5h1.1M18 19.5h1.1M50 19.5h1.1M19 20.5h2.1M50 20.5h1.1M19 21.5h1.1M50 21.5h1.1M55 21.5h2.1M19 22.5h1.1M49 22.5h1.1M52 22.5h3.1M57 22.5h1.1M19 23.5h1.1M50 23.5h2.1M58 23.5h1.1M19 24.5h1.1M42 24.5h1.1M46 24.5h1.1M49 24.5h1.1M58 24.5h1.1M19 25.5h1.1M41 25.5h1.1M47 25.5h1.1M58 25.5h1.1M18 26.5h2.1M41 26.5h1.1M57 26.5h1.1M17 27.5h1.1M19 27.5h1.1M41 27.5h1.1M56 27.5h1.1M16 28.5h1.1M19 28.5h1.1M41 28.5h1.1M55 28.5h1.1M16 29.5h1.1M19 29.5h1.1M41 29.5h1.1M54 29.5h1.1M16 30.5h1.1M19 30.5h1.1M41 30.5h1.1M52 30.5h2.1M15 31.5h1.1M41 31.5h1.1M50 31.5h1.1M53 31.5h1.1M14 32.5h1.1M47 32.5h1.1M54 32.5h1.1M13 33.5h1.1M47 33.5h1.1M55 33.5h1.1M12 34.5h1.1M56 34.5h1.1M12 35.5h1.1M57 35.5h1.1M11 36.5h1.1M57 36.5h1.1M11 37.5h1.1M58 37.5h1.1M11 38.5h1.1M58 38.5h1.1M10 39.5h1.1M58 39.5h1.1M10 40.5h1.1M59 40.5h1.1M7 41.5h4.1M59 41.5h1.1M3 42.5h4.1M59 42.5h1.1M2 43.5h1.1M59 43.5h1.1M61 43.5h4.1M1 44.5h1.1M59 44.5h2.1M65 44.5h1.1M1 45.5h1.1M66 45.5h1.1M0 46.5h1.1M67 46.5h1.1M0 47.5h1.1M67 47.5h1.1M0 48.5h1.1M68 48.5h1.1M0 49.5h1.1M68 49.5h1.1M0 50.5h1.1M56 50.5h1.1M68 50.5h1.1M0 51.5h1.1M69 51.5h1.1M0 52.5h1.1M55 52.5h1.1M69 52.5h1.1M1 53.5h1.1M16 53.5h1.1M18 53.5h1.1M54 53.5h1.1M69 53.5h1.1M1 54.5h1.1M16 54.5h2.1M53 54.5h1.1M69 54.5h1.1M1 55.5h1.1M15 55.5h2.1M51 55.5h2.1M54 55.5h1.1M69 55.5h1.1M2 56.5h1.1M15 56.5h2.1M49 56.5h2.1M54 56.5h1.1M69 56.5h1.1M3 57.5h1.1M14 57.5h1.1M16 57.5h1.1M31 57.5h1.1M47 57.5h2.1M54 57.5h1.1M69 57.5h1.1M4 58.5h1.1M11 58.5h3.1M16 58.5h1.1M31 58.5h1.1M44 58.5h3.1M55 58.5h1.1M68 58.5h1.1M5 59.5h6.1M16 59.5h1.1M32 59.5h12.1M56 59.5h1.1M67 59.5h1.1M16 60.5h1.1M32 60.5h1.1M57 60.5h1.1M64 60.5h3.1M16 61.5h1.1M32 61.5h1.1M58 61.5h6.1M16 62.5h1.1M32 62.5h1.1M17 63.5h1.1M32 63.5h1.1M17 64.5h1.1M31 64.5h1.1M17 65.5h1.1M31 65.5h1.1M18 66.5h1.1M31 66.5h1.1M19 67.5h1.1M30 67.5h1.1M20 68.5h2.1M25 68.5h5.1M22 69.5h3.1"/><path stroke="#f0f0b4" d="M38 1.5h4.1M39 2.5h2.1M26 3.5h4.1M39 3.5h2.1M27 4.5h2.1M39 4.5h2.1M27 5.5h2.1M27 6.5h2.1M27 7.5h2.1M27 8.5h1.1M37 25.5h3.1M35 26.5h5.1M35 27.5h5.1M35 28.5h4.1M36 29.5h3.1M36 30.5h2.1"/><path stroke="#ffffd2" d="M38 2.5h1.1M38 3.5h1.1M26 4.5h1.1M26 5.5h1.1M26 6.5h1.1M26 7.5h1.1M26 8.5h1.1"/><path stroke="#d2d296" d="M41 2.5h1.1M41 3.5h1.1M29 4.5h1.1M41 4.5h1.1M29 5.5h1.1M29 6.5h1.1M40 27.5h1.1M39 28.5h2.1M39 29.5h2.1"/><path stroke="#f0f0d2" d="M32 4.5h7.1M35 5.5h6.1M37 6.5h4.1M37 7.5h5.1M37 8.5h5.1M24 9.5h1.1M37 9.5h5.1M37 10.5h5.1M35 11.5h6.1M47 11.5h1.1M35 12.5h6.1M47 12.5h1.1M23 13.5h1.1M33 13.5h7.1M47 13.5h1.1M33 14.5h6.1M46 14.5h1.1M26 15.5h2.1M29 15.5h9.1M46 15.5h1.1M26 16.5h10.1M25 17.5h2.1M28 17.5h6.1M24 18.5h3.1M21 19.5h5.1M21 20.5h3.1M46 23.5h2.1M47 24.5h1.1M20 26.5h1.1M26 27.5h2.1M25 28.5h3.1M24 29.5h3.1M20 30.5h2.1M24 30.5h3.1M21 31.5h5.1"/><path stroke="#fffff0" d="M31 5.5h4.1M31 6.5h6.1M29 7.5h8.1M25 8.5h1.1M28 8.5h9.1M25 9.5h12.1M47 9.5h1.1M24 10.5h13.1M24 11.5h11.1M24 12.5h11.1M24 13.5h9.1M23 14.5h10.1M22 15.5h4.1M28 15.5h1.1M22 16.5h4.1M21 17.5h4.1M21 18.5h3.1M31 19.5h6.1M31 20.5h5.1M32 21.5h3.1M32 22.5h1.1M43 23.5h3.1M20 27.5h4.1M20 28.5h5.1M20 29.5h4.1M22 30.5h2.1"/><path stroke="#d2d2b4" d="M41 5.5h2.1M41 6.5h3.1M42 7.5h3.1M42 8.5h3.1M42 9.5h3.1M42 10.5h3.1M47 10.5h2.1M41 11.5h4.1M48 11.5h1.1M41 12.5h3.1M48 12.5h1.1M40 13.5h4.1M48 13.5h2.1M39 14.5h4.1M47 14.5h2.1M38 15.5h4.1M47 15.5h1.1M36 16.5h5.1M45 16.5h3.1M27 17.5h1.1M34 17.5h6.1M27 18.5h11.1M26 19.5h2.1M24 20.5h3.1M23 21.5h3.1M48 23.5h1.1M48 24.5h1.1M28 27.5h1.1M28 28.5h1.1M27 29.5h2.1M27 30.5h1.1M26 31.5h2.1M22 32.5h5.1"/><path stroke="#b49696" d="M45 7.5h1.1M45 8.5h1.1M45 9.5h2.1M45 10.5h2.1M45 11.5h2.1M49 11.5h1.1M44 12.5h3.1M49 12.5h1.1M44 13.5h2.1M43 14.5h3.1M49 14.5h1.1M42 15.5h3.1M48 15.5h1.1M41 16.5h3.1M48 16.5h1.1M40 17.5h3.1M45 17.5h2.1M38 18.5h3.1M28 19.5h1.1M27 20.5h1.1M26 21.5h1.1M49 23.5h1.1M29 28.5h1.1M29 29.5h1.1M28 30.5h1.1M28 31.5h1.1M27 32.5h1.1"/><path stroke="#f0d2d2" d="M48 9.5h2.1M49 10.5h1.1M37 19.5h1.1M40 19.5h1.1M36 20.5h4.1M35 21.5h5.1M33 22.5h5.1M32 23.5h5.1M32 24.5h4.1M31 25.5h3.1"/><path stroke="#b4b4b4" d="M50 10.5h1.1M50 11.5h1.1M43 18.5h1.1M41 19.5h3.1M40 20.5h3.1M40 21.5h3.1M38 22.5h4.1M37 23.5h4.1M36 24.5h4.1M34 25.5h3.1"/><path stroke="#785ad2" d="M22 13.5h1.1M17 17.5h1.1M18 18.5h3.1M29 19.5h2.1M29 20.5h2.1M29 21.5h3.1M29 22.5h3.1"/><path stroke="#965aff" d="M20 14.5h3.1M18 15.5h4.1M18 16.5h4.1M18 17.5h3.1"/><path stroke="#785a1e" d="M43 17.5h1.1M42 18.5h1.1"/><path stroke="#f0d2b4" d="M47 17.5h1.1M46 18.5h2.1M45 19.5h3.1M44 20.5h3.1M43 21.5h3.1M26 22.5h2.1M24 23.5h3.1M20 24.5h1.1M24 24.5h3.1M21 25.5h5.1M22 26.5h1.1"/><path stroke="#d2b496" d="M48 17.5h1.1M48 18.5h2.1M48 19.5h1.1M47 20.5h2.1M28 21.5h1.1M46 21.5h2.1M28 22.5h1.1M43 22.5h4.1M27 23.5h2.1M27 24.5h1.1M20 25.5h1.1M26 25.5h2.1M21 26.5h1.1M23 26.5h4.1M24 27.5h1.1"/><path stroke="#b4781e" d="M41 18.5h1.1M38 19.5h2.1"/><path stroke="#fff0d2" d="M45 18.5h1.1M44 19.5h1.1M20 21.5h3.1M20 22.5h6.1M20 23.5h4.1M21 24.5h3.1"/><path stroke="#783cb4" d="M19 19.5h2.1M30 23.5h2.1M30 24.5h2.1"/><path stroke="#785a5a" d="M49 21.5h1.1M48 22.5h1.1M28 26.5h1.1"/><path stroke="#78d25a" d="M55 22.5h2.1M55 23.5h2.1M56 24.5h1.1M55 25.5h2.1M55 26.5h2.1M54 27.5h1.1M53 28.5h1.1M52 29.5h1.1M50 30.5h1.1M48 31.5h2.1"/><path stroke="#5a1e3c" d="M42 23.5h1.1"/><path stroke="#78f05a" d="M52 23.5h3.1M53 24.5h3.1M53 25.5h2.1M52 26.5h3.1M51 27.5h3.1M51 28.5h2.1M48 29.5h4.1M46 30.5h4.1M46 31.5h2.1"/><path stroke="#5a963c" d="M57 23.5h1.1M57 24.5h1.1M57 25.5h1.1M55 27.5h1.1M54 28.5h1.1M53 29.5h1.1M51 30.5h1.1"/><path stroke="#781e3c" d="M40 24.5h2.1M40 25.5h1.1M40 26.5h1.1"/><path stroke="#965a3c" d="M43 24.5h3.1M42 25.5h3.1M42 26.5h3.1M42 27.5h3.1M42 28.5h3.1M42 29.5h3.1M42 30.5h3.1M42 31.5h3.1M42 32.5h3.1M42 33.5h3.1M42 34.5h3.1M42 35.5h3.1M42 36.5h3.1M42 37.5h3.1M43 38.5h2.1"/><path stroke="#96ff78" d="M50 24.5h3.1M48 25.5h5.1M47 26.5h5.1M47 27.5h4.1M47 28.5h4.1M47 29.5h1.1"/><path stroke="#b43c3c" d="M29 25.5h2.1M29 26.5h6.1M29 27.5h5.1M18 28.5h1.1M30 28.5h4.1M17 29.5h2.1M30 29.5h4.1M17 30.5h2.1M30 30.5h3.1M19 31.5h1.1"/><path stroke="#785a3c" d="M45 25.5h1.1M45 26.5h1.1M45 27.5h1.1M45 28.5h1.1M45 29.5h1.1M45 30.5h1.1M45 31.5h1.1M45 32.5h1.1M45 33.5h1.1M45 34.5h1.1M45 35.5h1.1M45 36.5h1.1M45 37.5h1.1M45 38.5h1.1"/><path stroke="#5a3c3c" d="M46 25.5h1.1M46 26.5h1.1M46 27.5h1.1M46 28.5h1.1M46 29.5h1.1M46 32.5h1.1M46 33.5h1.1M46 34.5h1.1M46 35.5h1.1M46 36.5h1.1M46 37.5h1.1"/><path stroke="#963c3c" d="M18 27.5h1.1M34 27.5h1.1M17 28.5h1.1M34 28.5h1.1M34 29.5h2.1M33 30.5h3.1"/><path stroke="#f03c3c" d="M38 30.5h3.1M38 31.5h3.1M39 32.5h3.1M39 33.5h3.1M48 33.5h1.1M13 34.5h1.1M39 34.5h3.1M47 34.5h2.1M40 35.5h2.1M47 35.5h3.1M40 36.5h2.1M47 36.5h3.1M39 37.5h3.1M47 37.5h3.1M39 38.5h4.1M46 38.5h4.1M11 39.5h1.1M39 39.5h10.1M11 40.5h1.1M39 40.5h10.1M11 41.5h1.1M41 41.5h8.1M11 42.5h1.1M42 42.5h6.1M11 43.5h1.1M42 43.5h6.1M11 44.5h2.1M42 44.5h6.1M12 45.5h1.1M42 45.5h5.1M12 46.5h3.1M42 46.5h4.1M12 47.5h3.1M41 47.5h4.1M13 48.5h4.1M29 48.5h2.1M41 48.5h4.1M13 49.5h8.1M24 49.5h8.1M40 49.5h4.1M14 50.5h19.1M39 50.5h4.1M15 51.5h26.1M16 52.5h5.1M28 52.5h11.1M29 53.5h9.1M30 54.5h5.1M30 55.5h1.1"/><path stroke="#ff3c3c" d="M16 31.5h3.1M20 31.5h1.1M29 31.5h9.1M15 32.5h7.1M28 32.5h11.1M14 33.5h25.1M14 34.5h25.1M13 35.5h27.1M12 36.5h28.1M12 37.5h27.1M12 38.5h27.1M12 39.5h27.1M12 40.5h23.1M12 41.5h21.1M12 42.5h20.1M12 43.5h20.1M13 44.5h18.1M13 45.5h18.1M15 46.5h16.1M15 47.5h16.1M17 48.5h12.1M21 49.5h3.1"/><path stroke="#d23c3c" d="M51 31.5h2.1M48 32.5h6.1M49 33.5h5.1M49 34.5h6.1M50 35.5h5.1M50 36.5h5.1M50 37.5h6.1M50 38.5h6.1M49 39.5h7.1M49 40.5h7.1M49 41.5h7.1M48 42.5h7.1M48 43.5h7.1M48 44.5h7.1M47 45.5h8.1M46 46.5h8.1M45 47.5h8.1M45 48.5h8.1M44 49.5h8.1M43 50.5h8.1M41 51.5h9.1M39 52.5h11.1M17 53.5h1.1M38 53.5h10.1M35 54.5h12.1M31 55.5h14.1M31 56.5h12.1M32 57.5h8.1M32 58.5h4.1"/><path stroke="#961e3c" d="M54 33.5h1.1M55 34.5h1.1M55 35.5h2.1M55 36.5h2.1M56 37.5h2.1M56 38.5h2.1M56 39.5h2.1M56 40.5h3.1M56 41.5h3.1M55 42.5h4.1M55 43.5h4.1M55 44.5h3.1M55 45.5h3.1M54 46.5h4.1M53 47.5h4.1M53 48.5h4.1M52 49.5h4.1M51 50.5h5.1M50 51.5h5.1M50 52.5h4.1M48 53.5h5.1M47 54.5h5.1M45 55.5h5.1M43 56.5h6.1M40 57.5h7.1M36 58.5h7.1"/><path stroke="#ff9678" d="M35 40.5h3.1M37 41.5h2.1M37 42.5h2.1M37 43.5h2.1M36 44.5h3.1M36 45.5h2.1M35 46.5h3.1M31 47.5h6.1M31 48.5h4.1M33 49.5h1.1"/><path stroke="#f07878" d="M38 40.5h1.1M39 41.5h2.1M39 42.5h2.1M39 43.5h2.1M39 44.5h2.1M38 45.5h3.1M38 46.5h2.1M37 47.5h2.1M35 48.5h3.1M32 49.5h1.1M34 49.5h3.1M33 50.5h2.1"/><path stroke="#ffb496" d="M33 41.5h4.1M32 42.5h5.1M32 43.5h5.1M31 44.5h5.1M31 45.5h5.1M31 46.5h4.1"/><path stroke="#3c1e1e" d="M7 42.5h4.1M3 43.5h8.1M2 44.5h9.1M61 44.5h3.1M2 45.5h10.1M59 45.5h6.1M1 46.5h11.1M58 46.5h8.1M1 47.5h11.1M58 47.5h9.1M1 48.5h2.1M5 48.5h8.1M58 48.5h9.1M1 49.5h2.1M6 49.5h7.1M57 49.5h10.1M1 50.5h2.1M6 50.5h8.1M58 50.5h10.1M1 51.5h2.1M6 51.5h9.1M59 51.5h9.1M1 52.5h2.1M6 52.5h10.1M21 52.5h6.1M59 52.5h9.1M2 53.5h2.1M6 53.5h10.1M19 53.5h10.1M55 53.5h1.1M59 53.5h9.1M2 54.5h2.1M6 54.5h10.1M18 54.5h11.1M54 54.5h2.1M59 54.5h10.1M2 55.5h10.1M17 55.5h13.1M55 55.5h1.1M59 55.5h10.1M3 56.5h5.1M17 56.5h13.1M55 56.5h2.1M59 56.5h10.1M4 57.5h3.1M17 57.5h13.1M55 57.5h10.1M5 58.5h2.1M17 58.5h2.1M21 58.5h10.1M56 58.5h5.1M17 59.5h2.1M22 59.5h9.1M57 59.5h3.1M17 60.5h2.1M22 60.5h9.1M58 60.5h1.1M17 61.5h2.1M22 61.5h9.1M17 62.5h2.1M22 62.5h10.1M18 63.5h2.1M22 63.5h10.1M18 64.5h13.1M18 65.5h8.1M19 66.5h5.1M20 67.5h3.1"/><path stroke="#b45a5a" d="M41 42.5h1.1M41 43.5h1.1M41 44.5h1.1M41 45.5h1.1M40 46.5h2.1M39 47.5h2.1M38 48.5h2.1M37 49.5h2.1M35 50.5h3.1"/><path stroke="#781e1e" d="M58 44.5h1.1M58 45.5h1.1M57 47.5h1.1M57 48.5h1.1M56 49.5h1.1M55 51.5h1.1M54 52.5h1.1M53 53.5h1.1M52 54.5h1.1M50 55.5h1.1M43 58.5h1.1"/><path stroke="#d2965a" d="M64 44.5h1.1M65 45.5h1.1M66 46.5h1.1M67 48.5h1.1M67 49.5h1.1M68 51.5h1.1M27 52.5h1.1M68 52.5h1.1M29 54.5h1.1M30 56.5h1.1M30 57.5h1.1M31 59.5h1.1"/><path stroke="#f0b45a" d="M3 48.5h2.1M3 49.5h3.1M3 50.5h3.1M57 50.5h1.1M3 51.5h3.1M56 51.5h3.1M3 52.5h3.1M56 52.5h3.1M4 53.5h2.1M56 53.5h3.1M4 54.5h2.1M56 54.5h3.1M56 55.5h3.1M57 56.5h2.1M19 58.5h2.1M19 59.5h3.1M19 60.5h3.1M19 61.5h3.1M19 62.5h3.1M20 63.5h2.1"/><path stroke="#783c3c" d="M40 48.5h1.1M39 49.5h1.1M38 50.5h1.1"/><path stroke="#b4783c" d="M68 53.5h1.1M31 60.5h1.1M31 61.5h1.1"/><path stroke="#1e1e1e" d="M12 55.5h3.1M8 56.5h7.1M7 57.5h7.1M65 57.5h4.1M7 58.5h4.1M61 58.5h7.1M60 59.5h7.1M59 60.5h5.1M26 65.5h5.1M24 66.5h7.1M23 67.5h7.1M22 68.5h3.1"/></g></g></g><g class="ktbo"><g transform="translate(12 46) scale(1.02)"><g fill="none"><path stroke="#787878" d="M57 33.5h1.1M56 34.5h1.1M55 35.5h1.1M53 36.5h1.1M48 38.5h1.1"/><path stroke="#967896" d="M40 29.5h1.1M40 30.5h1.1M40 31.5h1.1M40 32.5h1.1M40 33.5h1.1M40 34.5h1.1M40 35.5h1.1M40 36.5h1.1M40 37.5h1.1M40 38.5h1.1M40 39.5h1.1M40 40.5h1.1M40 41.5h1.1"/><path stroke="#969696" d="M53 23.5h1.1M53 24.5h1.1M52 25.5h1.1M50 26.5h2.1M49 27.5h2.1M47 28.5h2.1M43 29.5h3.1"/><path stroke="#1e001e" d="M33 0.5h4.1M32 1.5h1.1M37 1.5h1.1M45 1.5h2.1M32 2.5h1.1M38 2.5h1.1M44 2.5h1.1M47 2.5h1.1M32 3.5h1.1M38 3.5h1.1M43 3.5h1.1M48 3.5h1.1M32 4.5h1.1M38 4.5h1.1M43 4.5h1.1M49 4.5h1.1M32 5.5h1.1M38 5.5h1.1M42 5.5h1.1M49 5.5h1.1M32 6.5h1.1M38 6.5h5.1M48 6.5h1.1M32 7.5h1.1M47 7.5h1.1M27 8.5h6.1M47 8.5h1.1M26 9.5h1.1M47 9.5h4.1M25 10.5h1.1M49 10.5h3.1M25 11.5h1.1M50 11.5h3.1M26 12.5h1.1M50 12.5h4.1M26 13.5h1.1M36 13.5h1.1M39 13.5h1.1M51 13.5h3.1M27 14.5h1.1M34 14.5h1.1M42 14.5h1.1M51 14.5h1.1M53 14.5h1.1M28 15.5h2.1M33 15.5h1.1M43 15.5h1.1M54 15.5h1.1M29 16.5h1.1M33 16.5h1.1M44 16.5h1.1M52 16.5h1.1M54 16.5h1.1M29 17.5h1.1M33 17.5h1.1M44 17.5h1.1M53 17.5h2.1M29 18.5h1.1M33 18.5h1.1M45 18.5h1.1M54 18.5h1.1M29 19.5h1.1M32 19.5h1.1M45 19.5h1.1M54 19.5h1.1M28 20.5h1.1M32 20.5h1.1M45 20.5h1.1M54 20.5h1.1M27 21.5h1.1M33 21.5h1.1M46 21.5h1.1M53 21.5h2.1M26 22.5h2.1M33 22.5h1.1M46 22.5h1.1M54 22.5h1.1M25 23.5h1.1M33 23.5h1.1M46 23.5h1.1M54 23.5h1.1M25 24.5h1.1M34 24.5h1.1M46 24.5h1.1M54 24.5h2.1M25 25.5h1.1M34 25.5h1.1M45 25.5h1.1M54 25.5h1.1M56 25.5h3.1M25 26.5h1.1M35 26.5h1.1M45 26.5h1.1M53 26.5h1.1M59 26.5h2.1M25 27.5h1.1M36 27.5h1.1M44 27.5h1.1M52 27.5h1.1M61 27.5h3.1M25 28.5h1.1M37 28.5h1.1M43 28.5h1.1M50 28.5h1.1M64 28.5h1.1M8 29.5h6.1M25 29.5h1.1M37 29.5h1.1M41 29.5h1.1M50 29.5h2.1M65 29.5h1.1M6 30.5h2.1M14 30.5h3.1M20 30.5h6.1M37 30.5h1.1M41 30.5h1.1M65 30.5h1.1M5 31.5h1.1M17 31.5h3.1M25 31.5h1.1M37 31.5h1.1M41 31.5h1.1M65 31.5h6.1M4 32.5h1.1M37 32.5h1.1M41 32.5h1.1M65 32.5h1.1M71 32.5h2.1M3 33.5h1.1M37 33.5h1.1M41 33.5h1.1M63 33.5h1.1M73 33.5h3.1M2 34.5h1.1M37 34.5h1.1M41 34.5h1.1M62 34.5h1.1M76 34.5h2.1M2 35.5h1.1M37 35.5h1.1M41 35.5h1.1M61 35.5h1.1M78 35.5h1.1M1 36.5h1.1M37 36.5h1.1M41 36.5h1.1M79 36.5h1.1M1 37.5h1.1M41 37.5h1.1M79 37.5h1.1M0 38.5h1.1M41 38.5h1.1M80 38.5h1.1M0 39.5h1.1M41 39.5h1.1M80 39.5h1.1M0 40.5h1.1M41 40.5h1.1M81 40.5h1.1M0 41.5h1.1M45 41.5h1.1M81 41.5h1.1M0 42.5h1.1M48 42.5h1.1M81 42.5h1.1M0 43.5h1.1M51 43.5h1.1M81 43.5h1.1M0 44.5h1.1M53 44.5h1.1M81 44.5h1.1M0 45.5h1.1M54 45.5h1.1M57 45.5h1.1M81 45.5h1.1M0 46.5h1.1M54 46.5h4.1M80 46.5h1.1M0 47.5h1.1M16 47.5h1.1M55 47.5h1.1M57 47.5h1.1M80 47.5h1.1M1 48.5h1.1M18 48.5h1.1M55 48.5h1.1M58 48.5h1.1M80 48.5h1.1M2 49.5h1.1M20 49.5h2.1M56 49.5h1.1M58 49.5h1.1M79 49.5h1.1M3 50.5h1.1M19 50.5h1.1M22 50.5h3.1M56 50.5h1.1M58 50.5h1.1M79 50.5h1.1M4 51.5h2.1M18 51.5h1.1M25 51.5h3.1M56 51.5h1.1M59 51.5h1.1M78 51.5h1.1M6 52.5h3.1M17 52.5h1.1M28 52.5h3.1M56 52.5h1.1M60 52.5h1.1M78 52.5h1.1M9 53.5h3.1M13 53.5h4.1M31 53.5h2.1M56 53.5h1.1M61 53.5h1.1M77 53.5h1.1M12 54.5h1.1M32 54.5h1.1M55 54.5h1.1M62 54.5h3.1M75 54.5h2.1M32 55.5h1.1M55 55.5h1.1M65 55.5h3.1M73 55.5h2.1M32 56.5h1.1M55 56.5h1.1M68 56.5h5.1M32 57.5h1.1M55 57.5h1.1M33 58.5h1.1M54 58.5h1.1M33 59.5h1.1M54 59.5h1.1M34 60.5h1.1M53 60.5h1.1M35 61.5h1.1M52 61.5h1.1M36 62.5h1.1M51 62.5h1.1M37 63.5h3.1M50 63.5h1.1M40 64.5h3.1M48 64.5h2.1M43 65.5h5.1"/><path stroke="#f0f0b4" d="M33 1.5h4.1M34 2.5h2.1M34 3.5h2.1M34 4.5h2.1M34 5.5h2.1M43 5.5h1.1M34 6.5h2.1M34 7.5h2.1M44 7.5h1.1M34 8.5h1.1M44 8.5h1.1M44 9.5h1.1M44 10.5h1.1M44 11.5h1.1M44 12.5h1.1M44 13.5h1.1"/><path stroke="#ffffd2" d="M33 2.5h1.1M33 3.5h1.1M33 4.5h1.1M33 5.5h1.1M33 6.5h1.1M43 6.5h1.1M33 7.5h1.1M43 7.5h1.1M33 8.5h1.1M43 8.5h1.1M43 9.5h1.1M43 10.5h1.1M43 11.5h1.1M43 12.5h1.1"/><path stroke="#d2d296" d="M36 2.5h1.1M36 3.5h1.1M36 4.5h1.1M36 5.5h1.1M36 6.5h1.1M36 7.5h1.1M45 7.5h1.1M45 8.5h1.1M45 9.5h1.1M45 10.5h1.1M45 11.5h1.1M45 12.5h1.1M45 13.5h2.1"/><path stroke="#785a5a" d="M37 2.5h1.1M37 3.5h1.1M37 4.5h1.1M37 5.5h1.1M37 6.5h1.1"/><path stroke="#ffb45a" d="M45 2.5h2.1M44 3.5h4.1M44 4.5h5.1M44 5.5h5.1M44 6.5h4.1"/><path stroke="#fffff0" d="M37 7.5h1.1M39 7.5h4.1M42 8.5h1.1M42 9.5h1.1M47 12.5h1.1M44 14.5h3.1M44 15.5h3.1M48 15.5h2.1M45 16.5h1.1M50 16.5h2.1M45 17.5h1.1M51 17.5h2.1M30 18.5h1.1M51 18.5h2.1M30 19.5h2.1M46 19.5h1.1M50 19.5h3.1M30 20.5h2.1M47 20.5h5.1M31 21.5h2.1M46 29.5h1.1M52 29.5h3.1M42 30.5h5.1M53 30.5h3.1M42 31.5h4.1M53 31.5h2.1M42 32.5h2.1M52 32.5h3.1M51 33.5h3.1M51 34.5h2.1M49 35.5h3.1"/><path stroke="#ffffff" d="M38 7.5h1.1M35 8.5h7.1M33 9.5h9.1M32 10.5h4.1M38 10.5h5.1M32 11.5h4.1M32 12.5h3.1M31 13.5h3.1M31 14.5h3.1M36 14.5h4.1M30 15.5h3.1M35 15.5h6.1M47 15.5h1.1M30 16.5h3.1M34 16.5h7.1M46 16.5h4.1M30 17.5h3.1M34 17.5h7.1M46 17.5h5.1M31 18.5h2.1M34 18.5h8.1M46 18.5h5.1M34 19.5h8.1M47 19.5h3.1M35 20.5h1.1M38 20.5h3.1M38 21.5h3.1M27 24.5h2.1M27 25.5h2.1M27 26.5h2.1M27 27.5h2.1M27 28.5h2.1M27 29.5h2.1M27 30.5h2.1M50 30.5h3.1M27 31.5h2.1M50 31.5h3.1M27 32.5h2.1M50 32.5h2.1M27 33.5h2.1M49 33.5h2.1M27 34.5h2.1M49 34.5h2.1M13 41.5h1.1M13 42.5h2.1M13 43.5h4.1M13 44.5h7.1M13 45.5h10.1M14 46.5h12.1M17 47.5h12.1M19 48.5h13.1M22 49.5h11.1M25 50.5h8.1M28 51.5h6.1M31 52.5h2.1"/><path stroke="#9696b4" d="M46 7.5h1.1M46 8.5h1.1M46 9.5h1.1M46 10.5h1.1M46 11.5h1.1M46 12.5h1.1M36 29.5h1.1M39 29.5h1.1M36 30.5h1.1M39 30.5h1.1M36 31.5h1.1M39 31.5h1.1M36 32.5h1.1M39 32.5h1.1M36 33.5h1.1M39 33.5h1.1M36 34.5h1.1M39 34.5h1.1M39 35.5h1.1M39 36.5h1.1M39 37.5h1.1M39 38.5h1.1M39 39.5h1.1M39 40.5h1.1M39 41.5h1.1"/><path stroke="#ff963c" d="M27 9.5h5.1M27 10.5h5.1M27 11.5h4.1M28 12.5h4.1M30 14.5h1.1M36 20.5h2.1M35 21.5h3.1M35 22.5h4.1M35 23.5h4.1M54 36.5h3.1"/><path stroke="#f0783c" d="M32 9.5h1.1M26 10.5h1.1M26 11.5h1.1M31 11.5h1.1M27 12.5h1.1M27 13.5h4.1M55 25.5h1.1M54 26.5h5.1M53 27.5h8.1M51 28.5h13.1M56 29.5h7.1M57 30.5h6.1M58 31.5h2.1"/><path stroke="#b478ff" d="M36 10.5h2.1M36 11.5h7.1M35 12.5h8.1M34 13.5h2.1M40 13.5h2.1M14 34.5h1.1M14 35.5h2.1M19 35.5h1.1M14 36.5h5.1M20 36.5h2.1M14 37.5h10.1M14 38.5h11.1M14 39.5h14.1M30 39.5h1.1M14 40.5h17.1M14 41.5h19.1M15 42.5h18.1M17 43.5h15.1M20 44.5h12.1M23 45.5h10.1M26 46.5h7.1M29 47.5h3.1"/><path stroke="#f0d2d2" d="M47 10.5h2.1M47 11.5h3.1M48 12.5h2.1M47 13.5h3.1M47 14.5h3.1M53 18.5h1.1M53 19.5h1.1M46 20.5h1.1M52 20.5h2.1M47 21.5h5.1M47 29.5h2.1M55 29.5h1.1M47 30.5h2.1M56 30.5h1.1M46 31.5h3.1M55 31.5h2.1M46 32.5h3.1M55 32.5h1.1M46 33.5h3.1M54 33.5h2.1M46 34.5h2.1M53 34.5h2.1M46 35.5h2.1M52 35.5h2.1M46 36.5h1.1M49 36.5h3.1M46 37.5h1.1M45 38.5h1.1"/><path stroke="#fff0ff" d="M37 13.5h2.1M35 14.5h1.1M40 14.5h2.1M34 15.5h1.1M41 15.5h2.1M41 16.5h3.1M41 17.5h3.1M42 18.5h2.1M33 19.5h1.1M42 19.5h2.1M33 20.5h2.1M41 20.5h4.1M34 21.5h1.1M41 21.5h3.1M34 22.5h1.1M39 22.5h4.1M34 23.5h1.1M39 23.5h4.1M35 24.5h7.1M37 25.5h4.1"/><path stroke="#965af0" d="M42 13.5h2.1M43 14.5h1.1M20 31.5h5.1M17 32.5h9.1M44 32.5h2.1M14 33.5h12.1M42 33.5h4.1M15 34.5h12.1M42 34.5h3.1M16 35.5h3.1M20 35.5h10.1M34 35.5h3.1M42 35.5h2.1M19 36.5h1.1M22 36.5h15.1M42 36.5h1.1M24 37.5h14.1M25 38.5h11.1M28 39.5h2.1M31 39.5h2.1M34 39.5h1.1M31 40.5h1.1"/><path stroke="#b4b4b4" d="M50 13.5h1.1M50 14.5h1.1M50 15.5h2.1M45 21.5h1.1M52 21.5h1.1M45 22.5h1.1M47 22.5h3.1M45 23.5h1.1M47 23.5h1.1M45 24.5h1.1M43 26.5h2.1M41 27.5h3.1M38 28.5h5.1M49 29.5h1.1M49 30.5h1.1M49 31.5h1.1M57 31.5h1.1M49 32.5h1.1M56 32.5h2.1M56 33.5h1.1M48 34.5h1.1M55 34.5h1.1M48 35.5h1.1M54 35.5h1.1M47 36.5h2.1M52 36.5h1.1M47 37.5h2.1M46 38.5h2.1M45 39.5h3.1"/><path stroke="#d2783c" d="M28 14.5h2.1M63 29.5h2.1M63 30.5h2.1M60 31.5h5.1M58 32.5h7.1M58 33.5h5.1M57 34.5h5.1M56 35.5h5.1M57 36.5h3.1"/><path stroke="#00001e" d="M52 14.5h1.1M52 15.5h1.1"/><path stroke="#783c5a" d="M53 15.5h1.1"/><path stroke="#b47878" d="M53 16.5h1.1"/><path stroke="#d2d2f0" d="M44 18.5h1.1M44 19.5h1.1M30 21.5h1.1M44 21.5h1.1M43 22.5h2.1M50 22.5h3.1M43 23.5h2.1M48 23.5h4.1M42 24.5h3.1M47 24.5h3.1M35 25.5h2.1M41 25.5h4.1M46 25.5h3.1M50 25.5h1.1M36 26.5h7.1M46 26.5h2.1M37 27.5h4.1M36 28.5h1.1"/><path stroke="#f0f0ff" d="M29 20.5h1.1M28 21.5h2.1"/><path stroke="#f0d2f0" d="M28 22.5h5.1M26 23.5h7.1M26 24.5h1.1M29 24.5h5.1M26 25.5h1.1M29 25.5h4.1M26 26.5h1.1M29 26.5h4.1M26 27.5h1.1M29 27.5h4.1M26 28.5h1.1M29 28.5h4.1M26 29.5h1.1M29 29.5h4.1M26 30.5h1.1M29 30.5h4.1M26 31.5h1.1M29 31.5h4.1M26 32.5h1.1M29 32.5h4.1M13 33.5h1.1M26 33.5h1.1M29 33.5h4.1M12 34.5h2.1M29 34.5h4.1M11 35.5h2.1M30 35.5h3.1M72 35.5h1.1M10 36.5h2.1M60 36.5h1.1M70 36.5h2.1M10 37.5h1.1M49 37.5h12.1M69 37.5h2.1M9 38.5h1.1M49 38.5h9.1M69 38.5h1.1M9 39.5h1.1M48 39.5h7.1M56 39.5h1.1M68 39.5h1.1M8 40.5h2.1M13 40.5h1.1M43 40.5h8.1M52 40.5h2.1M67 40.5h1.1M8 41.5h1.1M46 41.5h5.1M67 41.5h1.1M8 42.5h1.1M66 42.5h1.1M8 43.5h1.1M66 43.5h1.1M8 44.5h1.1M46 44.5h2.1M66 44.5h1.1M8 45.5h1.1M45 45.5h2.1M65 45.5h1.1M33 46.5h2.1M44 46.5h2.1M65 46.5h1.1M33 47.5h2.1M43 47.5h1.1M65 47.5h1.1M42 48.5h2.1M42 49.5h1.1M41 50.5h2.1M41 51.5h1.1M41 52.5h1.1M40 53.5h1.1M40 54.5h1.1M40 55.5h1.1M40 56.5h1.1"/><path stroke="#b4b4d2" d="M53 22.5h1.1M52 23.5h1.1M50 24.5h3.1M49 25.5h1.1M51 25.5h1.1M48 26.5h2.1M45 27.5h4.1M44 28.5h3.1M38 29.5h1.1M42 29.5h1.1M38 30.5h1.1M38 31.5h1.1M38 32.5h1.1M38 33.5h1.1M38 34.5h1.1M38 35.5h1.1M38 36.5h1.1M38 37.5h1.1M38 38.5h1.1M38 39.5h1.1M38 40.5h1.1M38 41.5h1.1M38 42.5h1.1"/><path stroke="#d2b4d2" d="M33 25.5h1.1M33 26.5h2.1M33 27.5h3.1M33 28.5h3.1M33 29.5h3.1M33 30.5h3.1M33 31.5h3.1M15 32.5h2.1M33 32.5h3.1M33 33.5h3.1M33 34.5h3.1M33 35.5h1.1M73 35.5h3.1M58 38.5h2.1M55 39.5h1.1M57 39.5h3.1M51 40.5h1.1M54 40.5h5.1M51 41.5h8.1M49 42.5h10.1M49 43.5h2.1M52 43.5h6.1M48 44.5h1.1M50 44.5h1.1M54 44.5h4.1M55 45.5h2.1M33 48.5h1.1M33 49.5h1.1M33 50.5h1.1"/><path stroke="#5a5a78" d="M53 25.5h1.1M52 26.5h1.1M51 27.5h1.1M49 28.5h1.1M8 30.5h1.1M6 31.5h6.1M5 32.5h10.1M4 33.5h9.1M64 33.5h4.1M3 34.5h9.1M63 34.5h8.1M3 35.5h8.1M62 35.5h10.1M2 36.5h8.1M61 36.5h9.1M2 37.5h8.1M61 37.5h8.1M1 38.5h8.1M60 38.5h9.1M1 39.5h8.1M60 39.5h8.1M1 40.5h7.1M59 40.5h8.1M1 41.5h7.1M59 41.5h8.1M1 42.5h7.1M39 42.5h4.1M59 42.5h7.1M1 43.5h7.1M38 43.5h8.1M58 43.5h8.1M2 44.5h6.1M37 44.5h9.1M58 44.5h8.1M5 45.5h3.1M36 45.5h9.1M58 45.5h7.1M35 46.5h9.1M58 46.5h7.1M35 47.5h8.1M62 47.5h3.1M34 48.5h8.1M64 48.5h2.1M34 49.5h8.1M34 50.5h7.1M34 51.5h7.1M33 52.5h8.1M33 53.5h7.1M33 54.5h7.1M34 55.5h6.1M36 56.5h4.1M39 57.5h2.1"/><path stroke="#5a3c5a" d="M9 30.5h5.1M12 31.5h5.1M66 32.5h4.1M68 33.5h5.1M71 34.5h5.1M41 41.5h4.1M43 42.5h5.1M46 43.5h3.1M1 44.5h1.1M1 45.5h4.1M1 46.5h8.1M1 47.5h8.1M58 47.5h4.1M4 48.5h5.1M59 48.5h5.1M6 49.5h3.1M59 49.5h7.1M60 50.5h6.1M62 51.5h5.1M65 52.5h2.1M33 55.5h1.1M33 56.5h3.1M33 57.5h6.1M34 58.5h7.1M34 59.5h7.1M38 60.5h4.1M40 61.5h2.1"/><path stroke="#3c3c5a" d="M70 32.5h1.1M13 35.5h1.1M12 36.5h2.1M72 36.5h7.1M11 37.5h3.1M71 37.5h8.1M10 38.5h4.1M70 38.5h10.1M10 39.5h4.1M69 39.5h11.1M10 40.5h3.1M68 40.5h13.1M9 41.5h4.1M68 41.5h4.1M76 41.5h5.1M9 42.5h4.1M67 42.5h4.1M77 42.5h4.1M9 43.5h3.1M67 43.5h4.1M77 43.5h4.1M9 44.5h3.1M49 44.5h1.1M67 44.5h3.1M77 44.5h4.1M9 45.5h3.1M47 45.5h7.1M66 45.5h4.1M77 45.5h4.1M9 46.5h4.1M46 46.5h8.1M66 46.5h4.1M77 46.5h3.1M9 47.5h5.1M44 47.5h11.1M66 47.5h4.1M76 47.5h4.1M2 48.5h2.1M9 48.5h9.1M44 48.5h11.1M66 48.5h4.1M76 48.5h4.1M3 49.5h3.1M9 49.5h11.1M43 49.5h13.1M66 49.5h5.1M75 49.5h4.1M4 50.5h15.1M43 50.5h4.1M51 50.5h5.1M59 50.5h1.1M66 50.5h13.1M6 51.5h12.1M42 51.5h4.1M52 51.5h4.1M60 51.5h2.1M67 51.5h11.1M9 52.5h8.1M42 52.5h4.1M52 52.5h4.1M61 52.5h4.1M67 52.5h11.1M12 53.5h1.1M41 53.5h4.1M52 53.5h4.1M62 53.5h15.1M41 54.5h4.1M52 54.5h3.1M65 54.5h10.1M41 55.5h4.1M52 55.5h3.1M68 55.5h5.1M41 56.5h4.1M51 56.5h4.1M41 57.5h4.1M50 57.5h5.1M41 58.5h5.1M50 58.5h4.1M41 59.5h13.1M35 60.5h3.1M42 60.5h11.1M36 61.5h4.1M42 61.5h10.1M37 62.5h14.1M40 63.5h10.1M43 64.5h5.1"/><path stroke="#785ad2" d="M45 34.5h1.1M44 35.5h2.1M43 36.5h3.1M42 37.5h4.1M36 38.5h2.1M42 38.5h3.1M33 39.5h1.1M35 39.5h3.1M42 39.5h3.1M32 40.5h6.1M42 40.5h1.1M33 41.5h5.1M33 42.5h5.1M32 43.5h6.1M32 44.5h5.1M33 45.5h3.1M32 47.5h1.1M32 48.5h1.1"/><path stroke="#b496b4" d="M76 35.5h2.1M72 41.5h4.1M71 42.5h6.1M12 43.5h1.1M71 43.5h6.1M12 44.5h1.1M51 44.5h2.1M70 44.5h7.1M12 45.5h1.1M70 45.5h7.1M13 46.5h1.1M70 46.5h7.1M14 47.5h2.1M70 47.5h6.1M70 48.5h6.1M71 49.5h4.1M47 50.5h4.1M46 51.5h6.1M46 52.5h6.1M45 53.5h7.1M45 54.5h7.1M45 55.5h7.1M45 56.5h6.1M45 57.5h5.1M46 58.5h4.1"/></g></g></g></svg>`;
}
function muuleArt() {   // Muulecole: gli oggetti del gioco sulla griglia
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="120" fill="#251a45"/><rect x="4" y="4" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu0"><g transform="translate(6 6) scale(.32)"><defs><linearGradient id="mu00" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a67cf5"/><stop offset="1" stop-color="#6a3bc4"/></linearGradient></defs><circle cx="50" cy="50" r="39" fill="url(#mu00)" stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-width="4"><ellipse cx="50" cy="50" rx="33" ry="12" transform="rotate(30 50 50)"/><ellipse cx="50" cy="50" rx="33" ry="12" transform="rotate(-30 50 50)"/><ellipse cx="50" cy="50" rx="12" ry="33"/></g><circle cx="50" cy="50" r="9.500" fill="#ffab5e" stroke="#241b38" stroke-width="3"/><circle cx="79" cy="66" r="4.500" fill="#ffe3b8"/><circle cx="21" cy="66" r="4.500" fill="#ffe3b8"/><circle cx="50" cy="17" r="4.500" fill="#ffe3b8"/></g></g><rect x="42" y="4" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu1"><g transform="translate(44 6) scale(.32)"><defs><linearGradient id="mu01" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62d894"/><stop offset="1" stop-color="#1f8a50"/></linearGradient></defs><path d="M39 10h22M42 10v26L15 80q-5 11 8 11h54q13 0 8-11L58 36V10" fill="#eafff3" stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M31 57L18 80q-4 8 6 8h52q10 0 6-8L69 57q-10 6-19 0t-19 0z" fill="url(#mu01)"/><circle cx="40" cy="74" r="5.500" fill="#d9ffe9"/><circle cx="58" cy="68" r="4" fill="#d9ffe9"/><circle cx="62" cy="80" r="3" fill="#d9ffe9"/><circle cx="50" cy="48" r="3" fill="#35a86a"/><ellipse cx="47" cy="28" rx="9" ry="2.6" transform="rotate(90 47 28)" fill="#fff" opacity=".6"/></g></g><rect x="80" y="4" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu2"><g transform="translate(82 6) scale(.32)"><defs><linearGradient id="mu02" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd15c"/><stop offset="1" stop-color="#e07c14"/></linearGradient></defs><path d="M12 66C4 60 20 44 50 33s46-10 41-1" fill="none" stroke="#241b38" stroke-width="13" stroke-linecap="round"/><circle cx="50" cy="50" r="31" fill="url(#mu02)" stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M21 44q30 9 57-7M20 56q32 12 60-6M29 71q22 6 41-4" fill="none" stroke="#b95a08" stroke-width="4" opacity=".55"/><path d="M11 67c4 7 30 1 55-11s31-24 24-27" fill="none" stroke="#241b38" stroke-width="13" stroke-linecap="round"/><path d="M11 67c4 7 30 1 55-11s31-24 24-27" fill="none" stroke="#ffe9bd" stroke-width="6" stroke-linecap="round"/><ellipse cx="39" cy="32" rx="11" ry="5" transform="rotate(-30 39 32)" fill="#fff" opacity=".6"/></g></g><rect x="4" y="42" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu2"><g transform="translate(6 44) scale(.32)"><defs><linearGradient id="mu10" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d9bff"/><stop offset="1" stop-color="#1f48b8"/></linearGradient></defs><rect x="12" y="12" width="76" height="76" rx="20" fill="url(#mu10)" stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M27 40q4-9 13-9h33M42 32c0 17-2 29-9 39M59 32v27q0 12 11 9" fill="none" stroke="#fff" stroke-width="8.500" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="31" cy="21" rx="9" ry="3.4" transform="rotate(-8 31 21)" fill="#fff" opacity=".6"/></g></g><rect x="42" y="42" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu0"><g transform="translate(44 44) scale(.32)"><defs><linearGradient id="mu11" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a67cf5"/><stop offset="1" stop-color="#6a3bc4"/></linearGradient></defs><circle cx="50" cy="50" r="39" fill="url(#mu11)" stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-width="4"><ellipse cx="50" cy="50" rx="33" ry="12" transform="rotate(30 50 50)"/><ellipse cx="50" cy="50" rx="33" ry="12" transform="rotate(-30 50 50)"/><ellipse cx="50" cy="50" rx="12" ry="33"/></g><circle cx="50" cy="50" r="9.500" fill="#ffab5e" stroke="#241b38" stroke-width="3"/><circle cx="79" cy="66" r="4.500" fill="#ffe3b8"/><circle cx="21" cy="66" r="4.500" fill="#ffe3b8"/><circle cx="50" cy="17" r="4.500" fill="#ffe3b8"/></g></g><rect x="80" y="42" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu1"><g transform="translate(82 44) scale(.32)"><defs><linearGradient id="mu12" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff86ad"/><stop offset="1" stop-color="#cf2a65"/></linearGradient></defs><g fill="none" stroke-linecap="round"><path d="M27 10C27 38 73 36 73 52S27 66 27 90M73 10C73 38 27 36 27 52S73 66 73 90" stroke="#241b38" stroke-width="21"/><path d="M34 20h32M36 74h28M32 83h36" stroke="#ffe0ea" stroke-width="5"/><path d="M73 10C73 38 27 36 27 52S73 66 73 90" stroke="#ffb3cb" stroke-width="12.500"/><path d="M27 10C27 38 73 36 73 52S27 66 27 90" stroke="url(#mu12)" stroke-width="12.500"/></g></g></g><rect x="4" y="80" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu1"><g transform="translate(6 82) scale(.32)"><defs><linearGradient id="mu20" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5f3f7"/><stop offset="1" stop-color="#1b9aae"/></linearGradient></defs><path d="M50 7l25 21 9 33-20 31H36L16 61l9-33z" fill="url(#mu20)" stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M50 7L40 40l10 52 10-52zM25 28l15 12-4 52M75 28L60 40l4 52M16 61l24-21h20l24 21" fill="none" stroke="#0d6373" stroke-width="2.600" opacity=".65"/><path d="M50 9L41 39 26 29z" fill="#fff" opacity=".65"/></g></g><rect x="42" y="80" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu2"><g transform="translate(44 82) scale(.32)"><defs><linearGradient id="mu21" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd15c"/><stop offset="1" stop-color="#e07c14"/></linearGradient></defs><path d="M12 66C4 60 20 44 50 33s46-10 41-1" fill="none" stroke="#241b38" stroke-width="13" stroke-linecap="round"/><circle cx="50" cy="50" r="31" fill="url(#mu21)" stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M21 44q30 9 57-7M20 56q32 12 60-6M29 71q22 6 41-4" fill="none" stroke="#b95a08" stroke-width="4" opacity=".55"/><path d="M11 67c4 7 30 1 55-11s31-24 24-27" fill="none" stroke="#241b38" stroke-width="13" stroke-linecap="round"/><path d="M11 67c4 7 30 1 55-11s31-24 24-27" fill="none" stroke="#ffe9bd" stroke-width="6" stroke-linecap="round"/><ellipse cx="39" cy="32" rx="11" ry="5" transform="rotate(-30 39 32)" fill="#fff" opacity=".6"/></g></g><rect x="80" y="80" width="36" height="36" rx="8" fill="#a184ec" opacity=".17"/><g class="mu0"><g transform="translate(82 82) scale(.32)"><defs><linearGradient id="mu22" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62d894"/><stop offset="1" stop-color="#1f8a50"/></linearGradient></defs><path d="M39 10h22M42 10v26L15 80q-5 11 8 11h54q13 0 8-11L58 36V10" fill="#eafff3" stroke="#241b38" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M31 57L18 80q-4 8 6 8h52q10 0 6-8L69 57q-10 6-19 0t-19 0z" fill="url(#mu22)"/><circle cx="40" cy="74" r="5.500" fill="#d9ffe9"/><circle cx="58" cy="68" r="4" fill="#d9ffe9"/><circle cx="62" cy="80" r="3" fill="#d9ffe9"/><circle cx="50" cy="48" r="3" fill="#35a86a"/><ellipse cx="47" cy="28" rx="9" ry="2.6" transform="rotate(90 47 28)" fill="#fff" opacity=".6"/></g></g></svg>`;
}
function nightArt() {
  const alien = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-12 4q0-18 12-18t12 18l-3 6-3-5-3 6-3-6-3 6-3-6-3 5z" fill="${c}"/>
    <circle cx="0" cy="-4" r="5.5" fill="#fff"/><circle cx="1" cy="-3.5" r="2.6" fill="#140c1c"/>
    <path d="M-7-12l-4-6M7-12l4-6" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="-11" cy="-18" r="2" fill="${c}"/><circle cx="11" cy="-18" r="2" fill="${c}"/></g>`;
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="gnr" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#7a1424"/><stop offset="1" stop-color="#140c1c"/></radialGradient>
      <linearGradient id="gbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2914f" stop-opacity=".5"/><stop offset="1" stop-color="#f2914f" stop-opacity="0"/></linearGradient></defs>
    <rect width="120" height="120" fill="url(#gnr)"/>
    <circle cx="14" cy="60" r="1" fill="#fff" opacity=".6"/><circle cx="104" cy="56" r="1.2" fill="#fff" opacity=".7"/><circle cx="60" cy="10" r="1" fill="#fff" opacity=".5"/>
    <path d="M6 44C14 44 16 12 23 12S32 44 40 44Z" fill="#a98bf0"/><circle cx="19" cy="30" r="3.4" fill="#fff"/><circle cx="27" cy="30" r="3.4" fill="#fff"/><circle cx="19.6" cy="30.6" r="1.6" fill="#140c1c"/><circle cx="27.6" cy="30.6" r="1.6" fill="#140c1c"/><path d="M44 22q4-10 8 0t8 0 8 0 8 0" fill="none" stroke="#9fd0ff" stroke-width="5" stroke-linecap="round"/><circle cx="56" cy="20" r="3.4" fill="#fff"/><circle cx="64" cy="20" r="3.4" fill="#fff"/><circle cx="56.6" cy="20.6" r="1.6" fill="#140c1c"/><circle cx="64.6" cy="20.6" r="1.6" fill="#140c1c"/><path d="M86 8h28l-11 16 11 16H86l11-16Z" fill="#8a6ae0"/><circle cx="96" cy="24" r="3.4" fill="#fff"/><circle cx="104" cy="24" r="3.4" fill="#fff"/><circle cx="96.6" cy="24.6" r="1.6" fill="#140c1c"/><circle cx="104.6" cy="24.6" r="1.6" fill="#140c1c"/>
    <path d="M60 68l-6 14M60 68l6 14" stroke="#ff5a6e" stroke-width="2.5" stroke-linecap="round" opacity=".0"/>
    <circle cx="44" cy="58" r="2.5" fill="#ff5a6e"/><circle cx="80" cy="54" r="2.5" fill="#c46bff"/>
    <path d="M36 120l14-28h20l14 28z" fill="url(#gbeam)"/>
  </svg>`;
}
function svgEl(markup, cows) {
  const d = document.createElement("div"); d.className = "gpic"; d.innerHTML = markup;
  const addCows = () => {
  if (cows && (window.MILK_COW_PIC || cows === "ship" || cows === "sid")) {
    // le stesse mucche dell'app: Mimì in alto a sinistra, Mumù in basso a destra
    const pic = (astro, css) => { const c = document.createElement("canvas"); c.width = c.height = astro ? 260 : 200; c.className = "gcow" + (astro ? " big" : ""); c.style.cssText = css;
      // il telefono può svuotare le tele quando l'app va in secondo piano: si ridisegnano quando torna visibile
      const draw = () => { if (c.isConnected || !d.isConnected) window.MILK_COW_PIC(c, astro, astro ? 2.1 : 2.3); };
      draw(); d.append(c); c.addEventListener("contextrestored", draw);
      const again = () => { if (!c.isConnected && d.dataset.on) { removeEventListener("pageshow", again); document.removeEventListener("visibilitychange", again); return; } d.dataset.on = 1; if (!document.hidden) draw(); };
      addEventListener("pageshow", again); document.addEventListener("visibilitychange", again); requestAnimationFrame(again); };
    if (cows === "ship") {   // Nightmare: la navicella di Mumù, la stessa del gioco (con la lucina dell'antenna che lampeggia)
      const c = document.createElement("canvas"), R = Math.min(3, devicePixelRatio || 1);
      c.width = c.height = 120 * R; c.className = "gcow"; c.style.cssText = "left:0;top:0;width:100%;height:100%"; d.append(c);
      let last = 0; const tick = t => { if (!c.isConnected && last) return; requestAnimationFrame(tick); if (t - last < 100) return; last = t;
        if (!window.MX_DRAW_SHIP) return; const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); window.MX_DRAW_SHIP(c, 60 * R, 84 * R, 1.5 * R, t); };
      requestAnimationFrame(tick);
    } else if (cows === "sid") {   // Sidereus: la mucca dell'app che pascola sulla collina, alza la testa, mastica e sbatte le palpebre
      const c = document.createElement("canvas"), R = Math.min(3, devicePixelRatio || 1);
      c.width = c.height = 120 * R; c.className = "gcow"; c.style.cssText = "left:0;top:0;width:100%;height:100%"; d.append(c);
      const pose = { p: 0, walk: 0, crouch: 0, lie: 0, graze: 0, chew: 0, closed: 0, moo: 0 };
      let last = 0; const tick = t => { if (!c.isConnected && last) return; requestAnimationFrame(tick);
        const still = document.documentElement.classList.contains("noanim") || matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (t - last < 80 || (still && last)) return; last = t; if (!window.MX_COW) { last = 0; return; }
        const k = (t % 9000) / 9000, g = still ? .9 : k < .45 ? Math.min(1, k / .08) : k < .55 ? 1 - (k - .45) / .1 : 0;   // pascola, poi alza la testa e guarda il cielo
        pose.graze = g; pose.chew = g > .9 ? 1 : 0; pose.closed = !still && (t % 4300) < 140 ? 1 : 0;
        const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.translate(50 * R, 104 * R); x.scale(1.12 * R, 1.12 * R);
        window.MX_COW.draw(x, still ? 1200 : t, pose, false); };
      requestAnimationFrame(tick);
    } else if (cows === "mimi") pic(false, "left:-6%;top:22%;transform:rotate(-12deg)");
    else { pic(false, "left:0;top:-4%"); pic(true, "right:-6%;bottom:-8%"); }
  }
  };
  // in MILKeX Games la lista dei giochi compare prima che milk-cow.js sia caricato: le mucche arrivano appena c'è
  if (cows && cows !== "ship" && cows !== "sid" && !window.MILK_COW_PIC) addEventListener("load", addCows, { once: true }); else addCows();
  return d;
}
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
