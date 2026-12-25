import { cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, expect, test, vi } from "vitest";
import { keepSavedData, startOffline } from "../src/lib/offline";
import { emptyProgress } from "../src/progress/progress";
import { MARK_SAVED_PROGRESS } from "../src/progress/storage";
import { Layout } from "../src/root";

// These only work inside the framework build, which adds the page's assets.
vi.mock("react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router")>()),
  Links: () => null,
  Meta: () => null,
  Scripts: () => null,
  ScrollRestoration: () => null,
}));

vi.mock("../src/lib/offline", () => ({ keepSavedData: vi.fn(), startOffline: vi.fn() }));

const originalHtml = document.documentElement;

afterEach(() => {
  // Unmount first, because React must not lose the document it rendered into.
  cleanup();
  localStorage.clear();
  vi.clearAllMocks();
  if (document.documentElement !== originalHtml) {
    document.replaceChild(originalHtml, document.documentElement);
  }
});

const page = (url: string) => (
  <MemoryRouter initialEntries={[url]}>
    <Layout>Page</Layout>
  </MemoryRouter>
);

test.each([
  ["/tr/about/", "tr"],
  ["/en", "en"],
  ["/", "en"],
])("the generated HTML of %s has lang %s", (url, lang) => {
  expect(renderToString(page(url))).toContain(`<html lang="${lang}"`);
});

test("404.html is built without a language, and gets the one in the URL in the browser", () => {
  const html = renderToString(page("/"));
  const built = new DOMParser().parseFromString(html, "text/html");
  document.replaceChild(built.documentElement, document.documentElement);
  expect(document.documentElement.lang).toBe("en");

  render(page("/tr/no-such-page"), {
    // Layout renders <html>, so the document itself is the container.
    container: document as unknown as HTMLElement,
    hydrate: true,
  });

  expect(document.documentElement.lang).toBe("tr");
});

test("the script that marks saved progress runs before the page is shown (D47)", () => {
  const html = renderToString(page("/tr"));
  const built = new DOMParser().parseFromString(html, "text/html");
  expect(built.head.querySelector("script")!.textContent).toBe(MARK_SAVED_PROGRESS);
});

test("every page has the icon, the colors, and the manifest in its language", () => {
  const head = (url: string) =>
    new DOMParser().parseFromString(renderToString(page(url)), "text/html").head;
  const manifest = (url: string) =>
    head(url).querySelector("link[rel=manifest]")!.getAttribute("href");
  expect(manifest("/tr/test")).toBe("/tr.webmanifest");
  expect(manifest("/en/test")).toBe("/en.webmanifest");
  expect(head("/tr").querySelector("link[rel=apple-touch-icon]")).not.toBeNull();
  expect(head("/tr").querySelectorAll("meta[name=theme-color]")).toHaveLength(2);
});

test.each([
  ["a new user", {}, 0],
  ["a user with a chosen state only", { state: "be" }, 0],
  ["a returning user", { tips: { zukunft: "2026-09-01" } }, 1],
])("the browser is asked to keep the data of %s: %j, %i times", (_, saved, times) => {
  localStorage.setItem("deutschpass.progress", JSON.stringify({ ...emptyProgress(), ...saved }));
  // The app reads the storage only once, so it hears of the change like from another tab.
  window.dispatchEvent(new StorageEvent("storage", { key: "deutschpass.progress" }));
  const options = { container: document as unknown as HTMLElement };
  const { rerender } = render(page("/en"), options);
  rerender(page("/en/about"));
  expect(startOffline).toHaveBeenCalledTimes(1);
  expect(keepSavedData).toHaveBeenCalledTimes(times);
});
