import { expect, test } from "vitest";
import { problemsIn, readPage, robots, sitemap } from "../../scripts/search-files";

const SITE = "https://deutschpass.serkandogantekin.com";

/** Like the build writes it, with the React spelling of "hrefLang". */
function html(
  path: string,
  change: { canonical?: string; tr?: string; en?: string; rest?: string; robots?: string } = {},
) {
  const { canonical = path, tr = path, en = path, robots = "" } = change;
  const rest = change.rest ?? (en === "/en" ? "/" : en);
  return `<head><link rel="canonical" href="${SITE}${canonical}"/>
    <link rel="alternate" hrefLang="tr" href="${SITE}${tr}"/>
    <link rel="alternate" hrefLang="en" href="${SITE}${en}"/>
    <link rel="alternate" hrefLang="x-default" href="${SITE}${rest}"/>
    <link rel="stylesheet" href="/a.css"/>${robots && `<meta name="robots" content="${robots}"/>`}</head>`;
}
const pair = (page: string, change = {}) =>
  ["/tr", "/en"].map((language) =>
    readPage(language + page, html(language + page, { tr: `/tr${page}`, en: `/en${page}`, ...change })),
  );
const START = readPage("/", html("/", { tr: "/tr", en: "/en" }));
const GOOD = [START, ...pair(""), ...pair("/about"), ...pair("/progress", { robots: "noindex" })];

test("good pages have no problems", () => {
  expect(problemsIn(GOOD)).toEqual([]);
});

test("a build without the start page is a problem, also an empty one", () => {
  expect(problemsIn([])).toEqual(["The start page is missing."]);
  expect(problemsIn(GOOD.slice(1))).toEqual(["The start page is missing."]);
});

test("the sitemap has every page without noindex, with its languages, and no other", () => {
  const xml = new DOMParser().parseFromString(sitemap(GOOD), "application/xml");
  expect(xml.querySelector("parsererror")).toBeNull();
  expect([...xml.querySelectorAll("loc")].map((loc) => loc.textContent!.replace(SITE, ""))).toEqual([
    "/", "/tr", "/en", "/tr/about", "/en/about",
  ]);
  const about = [...xml.querySelectorAll("url")][3];
  expect(
    [...about.getElementsByTagName("xhtml:link")].map((link) => [
      link.getAttribute("hreflang"), link.getAttribute("href"),
    ]),
  ).toEqual([
    ["tr", `${SITE}/tr/about`], ["en", `${SITE}/en/about`], ["x-default", `${SITE}/en/about`],
  ]);
});

const [TR, EN] = pair("/about");
test.each([
  ["no canonical", [{ ...TR, canonicals: [] }, EN], "/tr/about: canonical is missing"],
  ["two canonicals", [{ ...TR, canonicals: [...TR.canonicals, ...TR.canonicals] }, EN], "/tr/about: canonical is"],
  ["the canonical of another page", [TR, { ...EN, canonicals: TR.canonicals }], "/en/about: canonical is"],
  ["no other language", [TR], '/tr/about: the page in "en" does not exist'],
  ["an alternate that does not point back", [TR, { ...EN, alternates: { ...EN.alternates, tr: `${SITE}/tr` } }], '/tr/about: the page in "en" does not point back'],
  ["no alternates", [{ ...TR, alternates: {} }, EN], "/tr/about: alternates are missing"],
  ["an inner page that leads to the start page", pair("/about", { rest: "/" }), "/tr/about: wrong x-default"],
  ["noindex in one language", [TR, { ...EN, isHidden: true }], "/tr/about: only one language has noindex"],
])("%s is a problem", (_, pages, problem) => {
  const found = problemsIn([START, ...pair(""), ...pages]);
  expect(found.some((text) => text.startsWith(problem)), found.join("\n")).toBe(true);
});

test("robots.txt lets everybody read and names the sitemap", () => {
  expect(robots()).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
});
