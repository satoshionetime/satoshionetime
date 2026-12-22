/* Offline support. The page itself is always asked from the network first, so a new version shows up on the next open;
   the cache is only a fallback. Bump C when the file list changes. */
const C = "hibi-v2", X = "hibi-ext-v2";
const SHELL = ["./", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png", "fonts/barlow-sc-600.woff2", "fonts/barlow-sc-700.woff2"];
const keep = (name, req, res) => { if (res.ok) { const copy = res.clone(); caches.open(name).then(c => c.put(req, copy)); } return res; };
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== X).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (req.mode === "navigate") e.respondWith(fetch(req.url, { cache: "no-cache" }).then(r => keep(C, "./", r)).catch(() => caches.match("./")));
    else e.respondWith(fetch(req).then(r => keep(C, req, r)).catch(() => caches.match(req).then(r => r || Response.error())));
  } else if (u.host === "cdn.jsdelivr.net") { /* the receipt reader: versioned files, safe to keep */
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => keep(X, req, res))));
  }
});
