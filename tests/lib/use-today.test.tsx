import { act, render, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

let useToday: typeof import("../../src/lib/use-today").useToday;

beforeEach(async () => {
  vi.stubEnv("TZ", "Europe/Berlin");
  vi.useFakeTimers({ now: new Date("2026-12-23T23:59:30") });
  // A new copy of the module is like a new page load.
  vi.resetModules();
  ({ useToday } = await import("../../src/lib/use-today"));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

const changeVisibility = () =>
  act(() => document.dispatchEvent(new Event("visibilitychange")));

test("the day is null while prerendering and hydrating", () => {
  const seen: (string | null)[] = [];
  function Probe() {
    const today = useToday();
    seen.push(today);
    return <p>{today ?? "placeholder"}</p>;
  }
  // The store is already filled, so only the hydration value can match the HTML.
  renderHook(() => useToday());
  const container = document.createElement("div");
  container.innerHTML = renderToString(<Probe />);
  expect(container.textContent).toBe("placeholder");

  seen.length = 0;
  const onRecoverableError = vi.fn();
  render(<Probe />, { container, hydrate: true, onRecoverableError });
  expect(seen[0]).toBeNull();
  expect(container.textContent).toBe("2026-12-23");
  expect(onRecoverableError).not.toHaveBeenCalled();
});

test("the day changes within a minute after midnight", () => {
  const { result } = renderHook(() => useToday());
  expect(result.current).toBe("2026-12-23");
  act(() => vi.advanceTimersByTime(60_000));
  expect(result.current).toBe("2026-12-24");
});

test("the day is checked when the tab becomes visible", () => {
  const { result } = renderHook(() => useToday());
  vi.setSystemTime(new Date("2026-12-27T08:00")); // timers did not run
  changeVisibility();
  expect(result.current).toBe("2026-12-27");
});

test("a component that leaves does not stop the checks of another one", () => {
  const { result } = renderHook(() => useToday());
  renderHook(() => useToday()).unmount();
  vi.setSystemTime(new Date("2026-12-24T08:00"));
  changeVisibility();
  expect(result.current).toBe("2026-12-24");
  act(() => vi.advanceTimersByTime(24 * 3_600_000));
  expect(result.current).toBe("2026-12-25");
});

test("without components, nothing keeps running", () => {
  const add = vi.spyOn(document, "addEventListener");
  const remove = vi.spyOn(document, "removeEventListener");
  const listenersOf = (spy: typeof add | typeof remove) =>
    spy.mock.calls
      .filter(([type]) => type === "visibilitychange")
      .map(([, listener]) => listener);

  const { unmount } = renderHook(() => useToday());
  expect(listenersOf(add)).toHaveLength(1);
  unmount();
  expect(listenersOf(remove)).toEqual(listenersOf(add));
  expect(vi.getTimerCount()).toBe(0);
});
