import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { keepSavedData, startOffline } from "../../src/lib/offline";

const register = vi.fn(async () => {});
const persist = vi.fn(async () => true);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("PROD", true);
  vi.stubGlobal("navigator", { serviceWorker: { register }, storage: { persist }, userAgent: "Chrome/140" });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  register.mockClear();
  persist.mockClear();
});

test("the worker starts 2 seconds after the page has loaded", () => {
  const state = vi.spyOn(document, "readyState", "get").mockReturnValue("interactive");
  startOffline();
  vi.advanceTimersByTime(5000);
  expect(register).not.toHaveBeenCalled();
  state.mockReturnValue("complete");
  window.dispatchEvent(new Event("load"));
  vi.advanceTimersByTime(1999);
  expect(register).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(register.mock.calls).toEqual([["/sw.js", { updateViaCache: "none" }]]);
});

// An unhandled rejection would fail the run.
test("an error while registering is ignored", async () => {
  register.mockRejectedValueOnce(new Error("blocked"));
  startOffline();
  await vi.advanceTimersByTimeAsync(2000);
  expect(register).toHaveBeenCalledTimes(1);
});

test("there is no worker while developing or in a browser without workers", () => {
  vi.stubEnv("PROD", false);
  startOffline();
  vi.stubEnv("PROD", true);
  vi.stubGlobal("navigator", {});
  startOffline();
  vi.advanceTimersByTime(5000);
  expect(register).not.toHaveBeenCalled();
});

test("saved data is kept, but Firefox is not asked, because it would ask the user", () => {
  keepSavedData();
  expect(persist).toHaveBeenCalledTimes(1);
  vi.stubGlobal("navigator", { storage: { persist }, userAgent: "Mozilla/5.0 Gecko/20100101 Firefox/150.0" });
  keepSavedData();
  expect(persist).toHaveBeenCalledTimes(1);
  vi.stubGlobal("navigator", { userAgent: "old" });
  expect(keepSavedData).not.toThrow();
});
