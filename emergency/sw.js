// Keeps every file of the app on the phone or laptop, so that it opens with no internet. The version changes whenever a
// file does (command-centre/emergency_site.py writes it), and a phone picks up the new one the next time it's online.
const VERSION = "emergency-4c4ed9d7fb";
const FILES = ["index.html", "app.js", "cards.js", "guides.js", "manual.js", "medical.js", "map.js", "map-view.js", "pdf.min.js", "pdf.worker.min.js",
  "atkinson-hyperlegible-latin-400-normal.woff2", "atkinson-hyperlegible-latin-700-normal.woff2", "icon-192.png", "icon-512.png", "manifest.webmanifest"];

self.addEventListener("install", e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting())));

self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(all => Promise.all(all.filter(k => k.startsWith("emergency-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const wanted = e.request.mode === "navigate" ? "index.html" : e.request;
  e.respondWith(caches.match(wanted, {cacheName: VERSION, ignoreSearch: true}).then(kept => kept || fetch(e.request)));
});
