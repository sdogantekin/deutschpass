import { expect, test } from "vitest";
import en from "../../src/i18n/locales/en.json";
import tr from "../../src/i18n/locales/tr.json";
import { pageMeta } from "../../src/lib/page-meta";

test.each([
  ["/tr/about/", tr],
  ["/en/about", en],
  ["/about", en],
])("pageMeta uses the language of %s", (pathname, texts) => {
  expect(pageMeta(pathname, "about")).toEqual([
    { title: texts.pages.about.title },
    { name: "description", content: texts.pages.about.description },
  ]);
});
