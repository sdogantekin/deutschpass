import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import en from "../src/i18n/locales/en.json";
import tr from "../src/i18n/locales/tr.json";

test.each([["tr", tr], ["en", en]])("the manifest in %s is complete, and its icons have their real size", (language, texts) => {
  const manifest = JSON.parse(readFileSync(`public/${language}.webmanifest`, "utf8"));
  expect(manifest).toMatchObject({
    id: "/", // one app in both languages
    name: texts.appName,
    short_name: texts.appName,
    description: texts.pages.languageRedirect.text,
    lang: language,
    start_url: `/?lang=${language}`,
    scope: "/",
    display: "standalone",
  });
  const icons = manifest.icons as { src: string; sizes: string; purpose?: string }[];
  expect(icons.map(({ sizes, purpose }) => [sizes, purpose])).toEqual([
    ["192x192", undefined], ["512x512", undefined], ["512x512", "maskable"],
  ]);
  for (const { src, sizes } of icons) expect(sizeOf(src)).toBe(sizes);
  expect(sizeOf("/icons/apple-touch-icon.png")).toBe("180x180");
});

function sizeOf(path: string) {
  const file = readFileSync(`public${path}`);
  return `${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`;
}
