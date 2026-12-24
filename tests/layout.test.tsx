import { cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, expect, test, vi } from "vitest";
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

const originalHtml = document.documentElement;

afterEach(() => {
  // Unmount first, because React must not lose the document it rendered into.
  cleanup();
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
