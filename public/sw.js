/* The 4:04 to Nowhere — minimal offline service worker.
   Side quest 04. Caches the app shell, tunnel archive, and a
   self-contained offline 404. Online HTTP 404s are untouched;
   this only kicks in when the network itself is gone. */

const CACHE = "t404-v1";
const PRECACHE = [
  "/",
  "/_not-found",
  "/offline-404.html",
  "/icon.svg",
  "/tunnel/photos.json",
  "/tunnel/01.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        Promise.all(
          PRECACHE.map((url) =>
            fetch(url)
              .then((res) => {
                // cache whatever we got; /_not-found may answer 404
                return c.put(url, res.clone()).catch(() => {});
              })
              .catch(() => {}),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

const ASSET = /\/(tunnel|_next|icon\.svg)(\/|$|\?)/;

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // ---- assets: cache-first, refresh in background ----
  if (ASSET.test(url.pathname) || req.destination === "image") {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        const network = fetch(req)
          .then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => null);
        return hit || (await network) || new Response("", { status: 504 });
      }),
    );
    return;
  }

  // ---- pages: network-first; offline → cached → offline 404 ----
  event.respondWith(
    (async () => {
      try {
        return await fetch(req);
      } catch {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(req);
        if (cached) return cached;
        const offline = await cache.match("/offline-404.html");
        if (offline) {
          return new Response(await offline.text(), {
            status: 404,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }
        const home = await cache.match("/");
        if (home) return home;
        return new Response("You are offline.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })(),
  );
});
