import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test, vi } from "vitest";
import { Layout } from "../src/root";

// These only work inside the framework build, which adds the page's assets.
vi.mock("react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router")>()),
  Links: () => null,
  Meta: () => null,
  Scripts: () => null,
  ScrollRestoration: () => null,
}));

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
