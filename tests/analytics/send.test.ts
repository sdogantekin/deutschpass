import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import vercel from "../../vercel.json";

const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
const onRejection = vi.fn<() => void>();

beforeEach(() => {
  vi.resetModules(); // each test is a new page load
  vi.stubEnv("VITE_ANALYTICS_ENABLED", "true");
  vi.stubEnv("VITE_POSTHOG_KEY", "test-key");
  vi.stubGlobal("fetch", fetch.mockReset().mockResolvedValue(new Response()));
  debug.mockClear();
  onRejection.mockClear();
  process.on("unhandledRejection", onRejection);
});

afterEach(() => {
  process.off("unhandledRejection", onRejection);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

/** The real track() and send(). */
async function load() {
  const { track } = await import("../../src/analytics");
  return () => track("state_selected", { state: "be" });
}
const bodies = () => fetch.mock.calls.map(([, init]) => JSON.parse(init.body as string));

test("an event is one request with exactly this content", async () => {
  (await load())();
  expect(fetch).toHaveBeenCalledOnce();
  const [url, { body, ...init }] = fetch.mock.calls[0];
  expect(url).toBe("https://eu.i.posthog.com/i/v0/e/");
  expect(init).toEqual({
    method: "POST",
    keepalive: true,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
  });
  expect(JSON.parse(body as string)).toEqual({
    api_key: "test-key",
    event: "state_selected",
    distinct_id: expect.stringMatching(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/),
    properties: { state: "be", $process_person_profile: false, $geoip_disable: true },
  });
});

test("the pages may send to this address", () => {
  const policy = vercel.headers
    .flatMap(({ headers }) => headers)
    .find(({ key }) => key === "Content-Security-Policy")!.value;
  const address = /const ADDRESS = "([^"]+)"/.exec(readFileSync("src/analytics/send.ts", "utf8"))![1];
  expect(policy).toContain(`connect-src 'self' ${new URL(address).origin};`);
});

test("the id is the same within a page load and new in the next one", async () => {
  const send = await load();
  send();
  send();
  vi.resetModules();
  (await load())();
  const [first, second, next] = bodies().map((body) => body.distinct_id);
  expect(second).toBe(first);
  expect(next).not.toBe(first);
});

test("nothing is written to cookies or storage", async () => {
  const setItem = vi.spyOn(Storage.prototype, "setItem");
  const setCookie = vi.spyOn(Document.prototype, "cookie", "set");
  (await load())();
  expect(fetch).toHaveBeenCalledOnce();
  expect(setItem).not.toHaveBeenCalled();
  expect(setCookie).not.toHaveBeenCalled();
  setItem.mockRestore();
  setCookie.mockRestore();
});

test.each<[string, () => Promise<Response>]>([
  ["is rejected", () => Promise.reject(new TypeError("Failed to fetch"))],
  ["is never answered", () => new Promise(() => {})],
  ["throws", () => { throw new Error("blocked"); }],
  ["answers with an error", async () => new Response("", { status: 500 })],
])("a request that %s does not disturb the app, and there is no second try", async (_, answer) => {
  fetch.mockImplementation(answer);
  const send = await load();
  expect(send()).toBeUndefined();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(onRejection).not.toHaveBeenCalled();
  expect(fetch).toHaveBeenCalledOnce();
});

test("a browser without randomUUID does not disturb the app", async () => {
  vi.stubGlobal("crypto", {});
  expect(await load()).not.toThrow();
  expect(fetch).not.toHaveBeenCalled();
});

test.each([
  [{ webdriver: true, userAgent: "Chrome" }],
  [{ webdriver: false, userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1)" }],
  [{ webdriver: false, userAgent: "SomeCrawler" }],
  [{ webdriver: false, userAgent: "Baiduspider/2.0" }],
])("nothing is sent for a robot: %j", async (navigator) => {
  vi.stubGlobal("navigator", navigator);
  (await load())();
  expect(fetch).not.toHaveBeenCalled();
});

test.each([undefined, "", "false"])("with the flag %j, nothing happens, also with a key", async (flag) => {
  vi.stubEnv("VITE_ANALYTICS_ENABLED", flag);
  (await load())();
  expect(fetch).not.toHaveBeenCalled();
  expect(debug).not.toHaveBeenCalled();
});

test.each([undefined, ""])("without a key (%j), the event goes only to the console", async (key) => {
  vi.stubEnv("VITE_POSTHOG_KEY", key);
  (await load())();
  expect(fetch).not.toHaveBeenCalled();
  expect(debug).toHaveBeenCalledExactlyOnceWith("[analytics]", "state_selected", { state: "be" });
});
