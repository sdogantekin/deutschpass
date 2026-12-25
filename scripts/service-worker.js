// Makes the app work offline (D69). scripts/build-service-worker.ts fills in FILES and
// MANIFEST and writes build/client/sw.js. No imports: the browser runs this file alone.
/* global self, caches, fetch, URL, setTimeout */

const FILES = "__FILES__"; // the hash of the content by path, in the order of loading
const MANIFEST = "__MANIFEST__"; // every page of this build names this file
const CACHE = "deutschpass";
const AT_A_TIME = 4;
const PATIENCE_MS = 3000;

const keyOf = (path) => `${path}?v=${FILES[path]}`;
const isFile = (path) => path.startsWith("/assets/") || path.startsWith("/images/questions/");

// Without skipWaiting: a new version waits until all tabs of the old one are closed.
self.addEventListener("install", (event) => event.waitUntil(storeAll()));
self.addEventListener("activate", (event) => event.waitUntil(removeOldFiles()));

/** If one file is missing, this fails, and the next visit goes on from here. */
async function storeAll() {
  await storeFiles();
  // Again, for what the version before this one removed in the meantime.
  await storeFiles();
}

async function storeFiles() {
  const cache = await caches.open(CACHE);
  const paths = Object.keys(FILES);
  await Promise.all(
    Array.from({ length: AT_A_TIME }, async () => {
      while (paths.length > 0) await store(cache, paths.shift());
    }),
  );
}

async function store(cache, path) {
  if (await cache.match(keyOf(path), { ignoreVary: true })) return;
  const isAsset = path.startsWith("/assets/"); // its name changes with its content
  const response = await fetch(path, {
    cache: isAsset ? "default" : "no-cache",
    priority: "low",
  });
  // A browser refuses a redirected answer as a page.
  if (!response.ok || response.redirected) throw new Error(`${path}: ${response.status}`);
  const copy = response.clone();
  if (!isFile(path) && !(await response.text()).includes(MANIFEST)) {
    throw new Error(`${path} belongs to another version`);
  }
  await cache.put(keyOf(path), copy);
}

async function removeOldFiles() {
  try {
    const cache = await caches.open(CACHE);
    const keys = new Set(Object.keys(FILES).map(keyOf));
    for (const request of await cache.keys()) {
      // A newer version is on its way, and its files are in the same cache. It removes
      // the old ones when it becomes active.
      if (self.registration.installing || self.registration.waiting) break;
      const { pathname, search } = new URL(request.url);
      if (!keys.has(pathname + search)) await cache.delete(request);
    }
  } catch {
    // Old files only need space.
  }
  await self.clients.claim();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== "GET" || origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(answerPage(request, pathname));
  else if (isFile(pathname)) event.respondWith(answerFile(request, pathname));
});

/** The newest page, or the stored one if the network is slow, broken, or not there. */
async function answerPage(request, pathname) {
  const network = fetch(request);
  try {
    const timeout = new Promise((resolve) => setTimeout(resolve, PATIENCE_MS));
    const response = await Promise.race([network, timeout]);
    if (response && response.status < 500) return response;
  } catch {
    // No connection.
  }
  const path = pathname.replace(/\/+$/, "") || "/";
  return (await stored(path)) ?? network;
}

async function answerFile(request, path) {
  return (
    (await stored(path)) ??
    // A page of another version asks for its own files.
    (await find(path, { ignoreSearch: true })) ??
    fetch(request)
  );
}

async function stored(path) {
  return Object.hasOwn(FILES, path) ? find(keyOf(path)) : undefined;
}

/** An error of the cache counts as not found, so that the network can answer. */
async function find(key, options) {
  try {
    const cache = await caches.open(CACHE);
    return await cache.match(key, { ignoreVary: true, ...options });
  } catch {
    return undefined;
  }
}
