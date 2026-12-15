// Offline-Speicher der Handy-Seite: immer zuerst das Netz (neue Wochendaten), ohne Netz die letzte Kopie.
// Ersetzt den Service Worker der alten Seite (gleicher Pfad sw.js) und räumt dessen Speicher auf.
const CACHE = "angebote-20261215184645"; // Deploy-Skript ersetzt v1 durch einen Zeitstempel
const FILES = ["./", "index.html", "data/at-noe.json", "data/de-bielefeld.json", "manifest.webmanifest",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => {
  // einzelne fehlende Dateien dürfen die Installation nicht verhindern
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/")) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match("index.html"))));
});
