import { cleanup, configure } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Only a limit for failures. The defaults (5 and 1 seconds) are too short for
// the tests of whole pages when the computer is busy. The longest ones take 2
// seconds, but took more than 30 when other programs used every core. `vi.waitFor`
// has its own limit of 1 second, so use `waitFor` of Testing Library.
vi.setConfig({ testTimeout: 120_000 });
configure({ asyncUtilTimeout: 10_000 });

// It sends one event in the first test of each file. tests/lib/visit.test.ts tests it.
vi.mock("../src/lib/visit", () => ({ useVisitStarted: () => {} }));

// jsdom has no layout. Here, pages are never scrolled, so the h1 is in view.
document.elementFromPoint = () => document.querySelector("h1");
window.scrollTo = vi.fn();
window.scrollBy = vi.fn();
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

afterEach(() => {
  cleanup();
});
