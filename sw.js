// MILKeX Mobile e MILKeX Games: l'app si apre anche senza rete (file dell'app in cache); i PDF li salva app.js.
// MILKeX Games ha in più un pacco con tutti i giochi, di una sola versione (tieniGiochi in app.js): senza rete si gioca da lì.
const CACHE = "milkex-mobile-shell", PACCO = "milkex-games-", DA = "milkex-dalpacco", FINITO = "__finito";
let stuck = false;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
// il file dal pacco finito, se c'è. Le cartelle valgono la loro index.html
async function dalPacco(url) {
  const u = new URL(url); u.search = u.hash = ""; if (u.pathname.endsWith("/")) u.pathname += "index.html";
  for (const n of await caches.keys()) if (n.startsWith(PACCO)) { const c = await caches.open(n); if (await c.match(new URL(FINITO, self.registration.scope).href)) { const r = await c.match(u.href); if (r) return r; } }
}
// l'audio si chiede a pezzi (Safari non lo suona se riceve il file intero)
async function aPezzi(req, r) {
  const m = r && r.status === 200 && /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || ""); if (!m || !m[1] && !m[2]) return r;
  const b = await r.arrayBuffer(), n = b.byteLength, da = m[1] ? +m[1] : Math.max(0, n - m[2]), a = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (da > a) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + n } });
  return new Response(b.slice(da, a + 1), { status: 206, headers: { "Content-Type": r.headers.get("Content-Type") || "", "Content-Range": `bytes ${da}-${a}/${n}`, "Content-Length": String(a - da + 1), "Accept-Ranges": "bytes" } });
}
// chi si è aperto dal pacco continua dal pacco, anche se intanto torna la rete: mai file di due versioni insieme
const segno = id => new URL("__da/" + id, self.registration.scope).href;
async function segna(id) {
  if (!id) return; const c = await caches.open(DA);
  for (const k of await c.keys()) if (k.url.startsWith(self.registration.scope) && !await self.clients.get(k.url.split("/").pop())) await c.delete(k);
  await c.put(segno(id), new Response(""));
}
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== "GET" || u.origin !== location.origin) return;   // GitHub: sempre dalla rete
  if (/\/(version\.txt|novita\.json|offline\.json)$/.test(u.pathname)) return;   // che versione c'è in rete: una copia vecchia direbbe il falso
  if (u.searchParams.has("h")) return;   // tieniGiochi sta riempiendo il pacco: niente seconda copia
  const apre = q.mode === "navigate", saved = async () => {
    const p = await dalPacco(q.url); if (p) { if (apre) await segna(e.resultingClientId); return aPezzi(q, p); }
    return aPezzi(q, await caches.match(q, { ignoreSearch: true }));
  };
  // prima la rete (versione aggiornata); se non risponde entro 4 secondi, o non c'è, la copia salvata
  // dopo il primo file rimasto in attesa gli altri aspettano poco, finché la rete non torna a rispondere
  const vai = async () => {
    if (!apre && e.clientId && await caches.match(segno(e.clientId))) { const p = await dalPacco(q.url); if (p) return aPezzi(q, p); }
    const net = fetch(q, { cache: "no-cache" }).then(r => {
      stuck = false; if (r.status === 200) { const c = r.clone(); dalPacco(q.url).then(p => p || caches.open(CACHE).then(k => k.put(q, c))).catch(() => { }); }
      return r;
    });
    const slow = new Promise(res => setTimeout(() => { stuck = true; saved().then(r => { if (r) res(r); }); }, stuck ? 250 : 4000));
    return Promise.race([net, slow]).catch(async () => await saved() || apre && await caches.match("./") || Response.error());
  };
  e.respondWith(vai());
});
