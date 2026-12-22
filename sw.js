// MILKeX Mobile: l'app si apre anche senza rete (file dell'app in cache); i PDF li salva app.js.
const CACHE = "milkex-mobile-shell";
let stuck = false;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // GitHub: sempre dalla rete
  // prima la rete (versione aggiornata); se non risponde entro 4 secondi, o non c'è, la copia salvata
  // dopo il primo file rimasto in attesa gli altri aspettano poco, finché la rete non torna a rispondere
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const late = () => { stuck = true; return saved(); };
  const net = fetch(e.request, { cache: "no-cache" }).then(r => {
    stuck = false; if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
    return r;
  });
  const slow = new Promise(res => setTimeout(() => late().then(r => { if (r) res(r); }), stuck ? 250 : 4000));
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(r => r || caches.match("./"))));
});
