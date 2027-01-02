import { expect, test } from "vitest";
import config from "../vercel.json";

test("the old address of the cards leads to the B1 page, but not for good (D49)", () => {
  expect(config.redirects).toEqual(
    ["tr", "en"].map((language) => ({
      source: `/${language}/b1/cards`,
      destination: `/${language}/b1`,
      permanent: false,
    })),
  );
});

/** The headers for a path at the address of the public. */
const headersOf = (path: string) =>
  Object.fromEntries(
    config.headers
      .filter(({ source, has }) => !has && new RegExp(`^${source}$`).test(path))
      .flatMap(({ headers }) => headers.map(({ key, value }) => [key, value])),
  );

// Vercel would send a long time with a missing file in assets/ too, and a browser would
// then keep the 404. The service worker keeps the files anyway.
test("nothing has a long time in the cache of the browser (D74)", () => {
  expect(headersOf("/sw.js")["Cache-Control"]).toBe("no-cache");
  for (const path of ["/", "/tr/test", "/assets/home-1.js", "/images/questions/gen-021.webp", "/audio/cards/wohnen-001-word.m4a", "/tr.webmanifest"]) {
    expect(headersOf(path), path).not.toHaveProperty("Cache-Control");
  }
});

test("every address has the security headers, and only PostHog is another host (D74)", () => {
  for (const path of ["/", "/tr/test", "/assets/home-1.js", "/sw.js"]) {
    const headers = headersOf(path);
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(headers["Content-Security-Policy"].match(/https?:\S+/g)).toEqual([
      "https://eu.i.posthog.com;",
    ]);
  }
});
