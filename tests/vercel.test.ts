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

test("only files whose names change with their content are kept for long (D74)", () => {
  expect(headersOf("/assets/home-1.js")["Cache-Control"]).toBe("public, max-age=31536000, immutable");
  expect(headersOf("/sw.js")["Cache-Control"]).toBe("no-cache");
  for (const path of ["/", "/tr/test", "/images/questions/gen-021.webp", "/tr.webmanifest"]) {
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
