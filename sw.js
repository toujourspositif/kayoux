/* Service worker Kayoux : l'appli s'ouvre même sans réseau.
 * Réseau d'abord (toujours la dernière version), cache en secours hors ligne.
 * Supabase et tout ce qui vient d'ailleurs passent directement par le réseau : jamais mis en cache.
 * Pour forcer une mise à jour chez tout le monde, change le numéro de VERSION. */
const VERSION = "v4";
const CACHE = "kayoux-" + VERSION;
const CORE = ["./", "index.html", "style.css", "data.js", "app.js", "tp.js", "install.js", "manifest.webmanifest", "vendor/supabase.js"];
const EXTRA = ["icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).then(() => Promise.all(EXTRA.map((u) => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("kayoux-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy));}
      return res;
    }).catch(() => caches.match(req, {ignoreSearch: true}).then((r) => r || caches.match("index.html")))
  );
});
