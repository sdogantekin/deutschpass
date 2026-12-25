import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import en from "../../src/i18n/locales/en.json";
import tr from "../../src/i18n/locales/tr.json";
import { pageMeta } from "../../src/lib/page-meta";
import { metaOf } from "../app";

const SITE = "https://deutschpass.serkandogantekin.com"; // D15

type Tag = Record<string, string>;
const tags = (pathname: string, page: Parameters<typeof pageMeta>[1]) =>
  pageMeta(pathname, page) as Tag[];
const links = (all: Tag[]) =>
  all
    .filter(({ tagName }) => tagName === "link")
    .map(({ rel, hrefLang, href }) => [hrefLang ?? rel, href.replace(SITE, "")]);
const contentOf = (all: Tag[], key: string) =>
  all.filter(({ name, property }) => (name ?? property) === key).map(({ content }) => content);

test.each([
  ["/tr/about/", tr],
  ["/en/about", en],
  ["/about", en],
])("the title and description of %s are in its language", (pathname, texts) => {
  const { title, description } = texts.pages.about;
  const all = tags(pathname, "about");
  expect(all.slice(0, 2)).toEqual([{ title }, { name: "description", content: description }]);
  expect(contentOf(all, "og:title")).toEqual([title]);
  expect(contentOf(all, "og:description")).toEqual([description]);
});

test.each(["/tr/about/", "/tr/about"])("the addresses of %s have no slash at the end", (pathname) => {
  const all = tags(pathname, "about");
  expect(links(all)).toEqual([
    ["canonical", "/tr/about"],
    ["tr", "/tr/about"],
    ["en", "/en/about"],
    ["x-default", "/en/about"],
  ]);
  expect(contentOf(all, "og:url")).toEqual([`${SITE}/tr/about`]);
});

test.each([
  ["/", "languageRedirect"],
  ["/tr/", "home"],
  ["/en", "home"],
] as const)("%s belongs to the start pages, with / for all other languages", (pathname, page) => {
  expect(links(tags(pathname, page))).toEqual([
    ["canonical", pathname.replace("tr/", "tr")],
    ["tr", "/tr"],
    ["en", "/en"],
    ["x-default", "/"],
  ]);
});

test.each([
  ["tr", "tr_TR", "en_US", "Deutschpass: Alman vatandaşlığına hazırlan"],
  ["en", "en_US", "tr_TR", "Deutschpass: prepare for German citizenship"],
])("the preview card in %s has a large picture that exists", (language, locale, other, alt) => {
  const all = tags(`/${language}/b1`, "b1");
  expect(contentOf(all, "og:locale")).toEqual([locale]);
  expect(contentOf(all, "og:locale:alternate")).toEqual([other]);
  expect(contentOf(all, "og:image:alt")).toEqual([alt]);
  expect(contentOf(all, "twitter:card")).toEqual(["summary_large_image"]);

  const [image] = contentOf(all, "og:image");
  expect(image).toBe(`${SITE}/preview-${language}.png`);
  const file = readFileSync(`public${image.replace(SITE, "")}`);
  expect([file.readUInt32BE(16), file.readUInt32BE(20)].map(String)).toEqual([
    ...contentOf(all, "og:image:width"),
    ...contentOf(all, "og:image:height"),
  ]);
});

const isHidden = (path: string) =>
  contentOf(metaOf(path) as Tag[], "robots").includes("noindex");

test("only the pages about one person are hidden from search engines", () => {
  const pages = [
    "", "/test", "/test/study", "/test/practice", "/test/exam", "/test/results", "/test/review",
    "/b1", "/b1/mixed", "/b1/game", "/b1/lessons", "/b1/lessons/zukunft", "/b1/cards/arbeit",
    "/progress", "/about", "/impressum", "/datenschutz",
  ];
  for (const language of ["/tr", "/en"]) {
    expect(pages.filter((page) => isHidden(language + page))).toEqual([
      "/test/results", "/test/review", "/b1/mixed", "/progress",
    ]);
  }
  expect(isHidden("/")).toBe(false);
});

test.each(["/tr/no-such-page", "/no-such-page", "/en/b1/cards/no-such-deck"])(
  "%s is hidden and has no address of its own",
  (path) => {
    expect(isHidden(path)).toBe(true);
    expect(links(metaOf(path) as Tag[])).toEqual([]);
  },
);
