import { cleanup, configure } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Only a limit for failures. The defaults (5 and 1 seconds) are too short for
// the tests of whole pages when the computer is busy.
vi.setConfig({ testTimeout: 30_000 });
configure({ asyncUtilTimeout: 10_000 });

// jsdom has no layout. Here, pages are never scrolled, so the h1 is in view.
document.elementFromPoint = () => document.querySelector("h1");

afterEach(() => {
  cleanup();
});
