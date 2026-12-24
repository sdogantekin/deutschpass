import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyProgress } from "../../src/progress/progress";
import { MARK_SAVED_PROGRESS } from "../../src/progress/storage";

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.saved;
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** Runs the script like the browser does while it reads the head. */
function isMarked(): boolean {
  new Function(MARK_SAVED_PROGRESS)();
  return document.documentElement.dataset.saved !== undefined;
}

// Not only for returning users: the app decides that once it is there (D47).
test.each<[string, string | null, boolean]>([
  ["nothing saved", null, false],
  ["an empty text", "", false],
  ["saved progress", JSON.stringify(emptyProgress()), true],
  ["damaged data", "{", true],
])("the page is marked with %s: %s", (_, saved, marked) => {
  localStorage.setItem("deutschpass.uiLanguage", "tr");
  if (saved !== null) localStorage.setItem("deutschpass.progress", saved);
  expect(isMarked()).toBe(marked);
});

test("with blocked storage, the page is not marked and nothing breaks", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(isMarked()).toBe(false);
});
