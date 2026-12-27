const CACHE_NAME = "clackdeck-v1-20261227";
const PRECACHE = [
  "/",
  "/typing-speed-test",
  "/1-minute-typing-test",
  "/5-minute-typing-test",
  "/10-minute-typing-test",
  "/wpm-test",
  "/typing-practice",
  "/touch-typing",
  "/typing-test-paragraph",
  "/typing-test-mobile",
  "/about",
  "/privacy",
  "/assets/styles.css",
  "/js/passages.js",
  "/js/engine.js",
  "/js/card.js",
  "/js/app.js",
  "/fonts/chakra-petch-latin-700-normal.woff2",
  "/fonts/karla-latin-400-normal.woff2",
  "/fonts/karla-latin-500-normal.woff2",
  "/fonts/karla-latin-700-normal.woff2",
  "/favicon.svg",
  "/manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_vercel/")) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
