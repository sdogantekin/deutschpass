import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { offlineFiles, workerCode } from "../../scripts/build-service-worker";
import { offlineProblems } from "../../scripts/check-build";

// The real worker with a cache and a network of our own (D69).

const SITE = "https://app.test";
const MANIFEST = "assets/manifest-1.js";
const FILES = {
  "/assets/a.js": "a1",
  "/assets/b.js": "b1",
  "/": "s1",
  "/tr/test": "t1",
  "/images/questions/x.webp": "x1",
};
const pageText = (name: string, manifest = MANIFEST) => `<p>${name}</p><script src="/${manifest}">`;

let stored: Map<string, Response>; // by address, like "/tr/test?v=t1"
let network: Map<string, () => Promise<Response>>;
let fetched: string[];

const pathOf = (key: string | Request) => {
  const { pathname, search } = new URL(typeof key === "string" ? key : key.url, SITE);
  return pathname + search;
};
const cache = {
  match: async (key: string | Request, { ignoreSearch = false } = {}) => {
    const path = pathOf(key);
    const found = [...stored].find(([one]) => (ignoreSearch ? one.split("?")[0] : one) === path);
    return found?.[1].clone();
  },
  put: async (key: string, response: Response) => void stored.set(pathOf(key), response),
  delete: async (request: Request) => stored.delete(pathOf(request)),
  keys: async () => [...stored.keys()].map((key) => new Request(SITE + key)),
};
const caches = { open: vi.fn(async () => cache), delete: vi.fn(async () => stored.clear()) };
const broken = async () => {
  throw new DOMException("Broken", "UnknownError");
};

const ok = (text: string) => async () => new Response(text);
const fails = async () => {
  throw new TypeError("No connection");
};

beforeEach(() => {
  stored = new Map();
  fetched = [];
  network = new Map([
    ["/assets/a.js", ok("a")],
    ["/assets/b.js", ok("b")],
    ["/", ok(pageText("start"))],
    ["/tr/test", ok(pageText("test"))],
    ["/images/questions/x.webp", ok("x")],
  ]);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  caches.open.mockImplementation(async () => cache);
});

function startWorker(files: Record<string, string> = FILES, manifest = MANIFEST, isOn = true) {
  type Listener = (event: object) => void;
  const listeners: Record<string, Listener> = {};
  const self = {
    addEventListener: (name: string, listener: Listener) => (listeners[name] = listener),
    location: { origin: SITE },
    clients: { claim: vi.fn() },
    skipWaiting: vi.fn(),
    registration: { unregister: vi.fn(), installing: null as object | null, waiting: null as object | null },
  };
  const fetch = (target: string | { url: string }) => {
    const path = pathOf(typeof target === "string" ? target : target.url);
    fetched.push(path);
    return (network.get(path) ?? (async () => new Response("", { status: 404 })))();
  };
  new Function("self", "caches", "fetch", workerCode(files, manifest, isOn))(self, caches, fetch);

  async function run(name: "install" | "activate") {
    let work: Promise<unknown> | undefined;
    listeners[name]({ waitUntil: (promise: Promise<unknown>) => (work = promise) });
    await work;
  }
  /** The answer of the worker, or undefined if it leaves the request to the browser. */
  function ask(path: string, { mode = "no-cors", method = "GET" } = {}) {
    let answer: Promise<Response> | undefined;
    listeners.fetch?.({
      request: { url: new URL(path, SITE).href, mode, method },
      respondWith: (promise: Promise<Response>) => (answer = promise),
    });
    return answer;
  }
  const open = async (path: string) => (await ask(path, { mode: "navigate" })!).text();
  return { self, run, ask, open };
}

const keys = () => [...stored.keys()].sort();
const ALL_KEYS = Object.entries(FILES).map(([path, hash]) => `${path}?v=${hash}`).sort();

test("the first visit stores every file, scripts first, and serves the open page at once", async () => {
  const worker = startWorker();
  await worker.run("install");
  expect(fetched).toEqual(Object.keys(FILES));
  expect(keys()).toEqual(ALL_KEYS);
  await worker.run("activate");
  expect(keys()).toEqual(ALL_KEYS);
  expect(worker.self.clients.claim).toHaveBeenCalled();
  expect(worker.self.skipWaiting).not.toHaveBeenCalled();
});

test.each([
  ["no connection", fails],
  ["an error of the server", async () => new Response("", { status: 500 })],
  ["a redirect", async () => Object.defineProperty(new Response(pageText("test")), "redirected", { value: true })],
  ["a page of another build", ok(pageText("test", "assets/manifest-2.js"))],
])("%s: the worker does not become active, and the next try goes on from there", async (_, answer) => {
  const good = network.get("/tr/test")!;
  network.set("/tr/test", answer);
  await expect(startWorker().run("install")).rejects.toThrow();
  await vi.waitFor(() => expect(keys()).toEqual(ALL_KEYS.filter((key) => !key.startsWith("/tr"))));

  fetched = [];
  network.set("/tr/test", good);
  await startWorker().run("install");
  expect(fetched).toEqual(["/tr/test"]);
  expect(keys()).toEqual(ALL_KEYS);
});

test("a missing file is never stored, neither by the download nor by a page", async () => {
  network.delete("/assets/b.js");
  await expect(startWorker().run("install")).rejects.toThrow("/assets/b.js: 404");
  const worker = startWorker();
  expect((await worker.ask("/assets/b.js")!).status).toBe(404);
  expect((await worker.ask("/assets/none.js")!).status).toBe(404);
  expect((await worker.ask("/none", { mode: "navigate" })!).status).toBe(404);
  await vi.waitFor(() => expect(stored.size).toBe(ALL_KEYS.length - 1));
  expect(keys()).toEqual(ALL_KEYS.filter((key) => !key.startsWith("/assets/b")));
});

test("an update loads only what changed, and removes old files only when it becomes active", async () => {
  const old = startWorker();
  await old.run("install");
  fetched = [];
  network = new Map([
    ["/assets/c.js", ok("c")],
    ["/tr/test", ok(pageText("new test", "assets/manifest-2.js"))],
  ]);
  const files = { "/assets/a.js": "a1", "/assets/c.js": "c1", "/": "s1", "/tr/test": "t2" };
  const next = startWorker(files, "assets/manifest-2.js");
  await next.run("install");
  expect(fetched).toEqual(["/assets/c.js", "/tr/test"]);

  // The open tabs still have the old worker, now without internet.
  network = new Map([["/tr/test", fails]]);
  expect(await old.open("/tr/test")).toContain("<p>test</p>");
  expect(await (await old.ask("/assets/b.js")!).text()).toBe("b");

  await next.run("activate");
  expect(keys()).toEqual(["/?v=s1", "/assets/a.js?v=a1", "/assets/c.js?v=c1", "/tr/test?v=t2"]);
  expect(await next.open("/tr/test")).toContain("new test");
});

test.each(["installing", "waiting"] as const)(
  "a version that becomes active leaves the files of a newer one that is %s",
  async (state) => {
    await startWorker().run("install");
    const two = startWorker({ "/assets/a.js": "a1" });
    await two.run("install");
    await startWorker({ "/assets/b.js": "b3" }).run("install");
    two.self.registration[state] = {};
    await two.run("activate");
    expect(keys()).toEqual([...ALL_KEYS, "/assets/b.js?v=b3"].sort());
    expect(two.self.clients.claim).toHaveBeenCalled();
  },
);

test("it stops removing as soon as a newer version starts", async () => {
  await startWorker().run("install");
  const two = startWorker({ "/assets/a.js": "a1" });
  const remove = vi.spyOn(cache, "delete").mockImplementation(async (request) => {
    two.self.registration.installing = {};
    return stored.delete(pathOf(request));
  });
  await two.run("activate");
  expect(remove).toHaveBeenCalledTimes(1);
});

test("a version loads again what an older one removed during the download", async () => {
  await startWorker({ "/assets/a.js": "a1" }).run("install"); // it is in the cache already
  network.set("/images/questions/x.webp", async () => {
    stored.delete("/assets/a.js?v=a1");
    return new Response("x");
  });
  await startWorker().run("install");
  expect(keys()).toEqual(ALL_KEYS);
});

test.each(["open", "match"])("if the cache fails (%s), the network answers", async (part) => {
  const worker = startWorker();
  await worker.run("install");
  if (part === "open") caches.open.mockImplementation(broken);
  else vi.spyOn(cache, "match").mockImplementation(broken);
  expect(await (await worker.ask("/assets/a.js")!).text()).toBe("a");
  expect(await worker.open("/tr/test")).toContain("<p>test</p>");
  network.set("/tr/test", async () => new Response("server error", { status: 500 }));
  expect(await worker.open("/tr/test")).toBe("server error");
});

test("a failure while removing old files does not stop the new version", async () => {
  const worker = startWorker();
  await worker.run("install");
  caches.open.mockImplementation(broken);
  await worker.run("activate");
  expect(worker.self.clients.claim).toHaveBeenCalled();
});

test("the off switch removes the worker, also if the files cannot be removed", async () => {
  const off = startWorker(FILES, MANIFEST, false);
  caches.delete.mockImplementationOnce(broken);
  await off.run("activate");
  expect(off.self.registration.unregister).toHaveBeenCalled();
});

test.each(["/tr/test", "/tr/test/", "/tr/test?x=1", "/tr/test/?x=1"])(
  "without internet, %s is the stored page",
  async (path) => {
    const worker = startWorker();
    await worker.run("install");
    network = new Map([[path, fails]]);
    expect(await worker.open(path)).toContain("<p>test</p>");
  },
);

test("the start address of the installed app works without internet", async () => {
  const worker = startWorker();
  await worker.run("install");
  network = new Map([["/?lang=tr", fails]]);
  expect(await worker.open("/?lang=tr")).toContain("start");
});

test("a page comes from the network, also a not-found page, but not an error of the server", async () => {
  const worker = startWorker();
  await worker.run("install");
  network.set("/tr/test", ok("newest"));
  expect(await worker.open("/tr/test")).toBe("newest");
  network.set("/tr/test", async () => new Response("gone", { status: 404 }));
  expect(await worker.open("/tr/test")).toBe("gone");
  network.set("/tr/test", async () => new Response("broken", { status: 503 }));
  expect(await worker.open("/tr/test")).toContain("<p>test</p>");
});

test("after 3 seconds without an answer, the stored page comes", async () => {
  const worker = startWorker();
  await worker.run("install");
  vi.useFakeTimers();
  network.set("/tr/test", () => new Promise(() => {}));
  const done = vi.fn();
  void worker.open("/tr/test").then(done);
  await vi.advanceTimersByTimeAsync(2999);
  expect(done).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(done).toHaveBeenCalledWith(expect.stringContaining("<p>test</p>"));
});

test("a page that is not stored gets whatever the network gives, however late", async () => {
  const worker = startWorker();
  await worker.run("install");
  network.set("/unknown", async () => new Response("broken", { status: 500 }));
  expect(await worker.open("/unknown")).toBe("broken");
  network.set("/unknown", fails);
  await expect(worker.open("/unknown")).rejects.toThrow("No connection");

  vi.useFakeTimers();
  network.set("/unknown", () => new Promise((resolve) => setTimeout(() => resolve(new Response("late")), 9000)));
  const text = worker.open("/unknown");
  await vi.advanceTimersByTimeAsync(9000);
  expect(await text).toBe("late");
});

test("scripts and pictures come from the cache, else from the network", async () => {
  const worker = startWorker();
  await worker.run("install");
  fetched = [];
  expect(await (await worker.ask("/assets/a.js")!).text()).toBe("a");
  expect(await (await worker.ask("/images/questions/x.webp")!).text()).toBe("x");
  expect(fetched).toEqual([]);
  network.set("/assets/new.js", ok("new"));
  expect(await (await worker.ask("/assets/new.js")!).text()).toBe("new");
});

test("everything else is left to the browser", () => {
  const { ask } = startWorker();
  for (const path of ["https://other.test/assets/a.js", "/sw.js", "/tr.webmanifest", "/preview-tr.png"]) {
    expect(ask(path), path).toBeUndefined();
  }
  expect(ask("https://other.test/", { mode: "navigate" })).toBeUndefined();
  expect(ask("/tr/test", { mode: "navigate", method: "POST" })).toBeUndefined();
});

test("the off switch: active at once, removes the files and itself, and answers nothing", async () => {
  await startWorker().run("install");
  const off = startWorker(FILES, MANIFEST, false);
  await off.run("install").catch(() => {});
  expect(off.self.skipWaiting).toHaveBeenCalled();
  await off.run("activate");
  expect(caches.delete).toHaveBeenCalledWith("deutschpass");
  expect(stored.size).toBe(0);
  expect(off.self.registration.unregister).toHaveBeenCalled();
  expect(off.ask("/tr/test", { mode: "navigate" })).toBeUndefined();
});

const BUILD = [
  "404.html", "__spa-fallback.html", "sw.js", "sitemap.xml", "preview-tr.png", "icons/icon-192.png",
  "index.html", "tr/index.html", "tr/test/index.html", "images/questions/x.webp", "assets/a.js", "assets/root.css",
];

test("the list has the scripts, pages by their address, and pictures, and nothing else", () => {
  const paths = [...offlineFiles([...BUILD, "audio/cards/x-word.m4a"]).keys()];
  expect(paths).toEqual([
    "/assets/a.js", "/assets/root.css", "/", "/tr", "/tr/test", "/images/questions/x.webp",
  ]);
  const hashes = Object.fromEntries(paths.map((path) => [path, "1"]));
  expect(offlineProblems(workerCode(hashes, MANIFEST), BUILD)).toEqual([]);
  delete hashes["/tr"];
  hashes["/404"] = "1";
  expect(offlineProblems(workerCode(hashes, MANIFEST), BUILD)).toEqual(["sw.js misses /tr", "sw.js has /404"]);
});
