"use strict";

// Keep the cache tied to this Pages project, not to the shared GitHub Pages origin.
const SCOPE = new URL(self.registration.scope);
const PREFIX = `holy-family-rehearsal:${SCOPE.pathname}:`;
const CACHE = PREFIX + "v1";
const urlFor = path => new URL(path, SCOPE).href;
const HOME = urlFor("index.html");
const FILES = new Set([
  "index.html", "style.css", "polish.css", "content.js", "routes.js",
  "camera.js", "nave.js", "art.js", "game.js", "chapter-content.js", "chapter.js",
  "girm.js", "discover.js", "favicon.svg", "manifest.webmanifest", "icon-192.png",
  "icon-512.png", "icon-maskable-512.png",
].map(urlFor));

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...FILES].map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("Range")) return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin) return;
  const homeNavigation = request.mode === "navigate" &&
    (url.pathname === SCOPE.pathname || url.pathname === new URL(HOME).pathname);
  const key = homeNavigation ? HOME : url.href;
  if (!FILES.has(key)) return;
  // Prefer fresh releases online. Cache only the playable shell, never external references.
  const network = fetch(request, { cache: "no-cache" });
  event.waitUntil(network.then(async response => {
    if (response.ok && response.type === "basic" && !response.redirected) {
      const copy = response.clone();
      await (await caches.open(CACHE)).put(key, copy);
    }
  }).catch(() => {}));
  event.respondWith(network.catch(async () => {
    return (await (await caches.open(CACHE)).match(key)) || Response.error();
  }));
});
