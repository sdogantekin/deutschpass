import type { MetaDescriptor } from "react-router";
import { getT } from "../i18n";
import {
  LANGUAGES,
  languageFromPath,
  switchLanguagePath,
  type Language,
} from "../i18n/language";
import type en from "../i18n/locales/en.json";
import { normalizePath } from "./path";
import { SITE_URL } from "./site";

type Page = keyof typeof en.pages;

// Search engines see these pages empty, because they show the progress of one person.
// The mixed deck has the same cards as the decks, chosen for one person.
const NOT_FOR_SEARCH: Page[] = ["results", "review", "progress", "mixed"];
const NO_INDEX: MetaDescriptor = { name: "robots", content: "noindex" };

const LOCALES: Record<Language, string> = { tr: "tr_TR", en: "en_US" };

/** `values` fills placeholders in the texts, for example the title of a deck. */
export function pageMeta(
  pathname: string,
  page: Page,
  values: { deck?: string; tip?: string; text?: string; description?: string } = {},
): MetaDescriptor[] {
  const pathLanguage = languageFromPath(pathname);
  const language = pathLanguage ?? "en";
  const t = getT(language);
  const title = t(`pages.${page}.title`, values);
  const description = t(`pages.${page}.description`, values);
  const texts = [{ title }, { name: "description", content: description }];
  if (page === "notFound") return [...texts, NO_INDEX];

  // React Router also opens "/TR", but the address of the page is "/tr".
  const path = pathLanguage ? switchLanguagePath(pathname, pathLanguage) : normalizePath(pathname);
  const url = SITE_URL + path;
  const english = switchLanguagePath(pathname, "en");
  // For all other languages. Only the start page has a version for everybody.
  const fallback = english === "/en" ? "/" : english;
  return [
    ...texts,
    ...(NOT_FOR_SEARCH.includes(page) ? [NO_INDEX] : []),
    { tagName: "link", rel: "canonical", href: url },
    ...LANGUAGES.map((one) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: one,
      href: SITE_URL + switchLanguagePath(pathname, one),
    })),
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: SITE_URL + fallback },
    { property: "og:site_name", content: t("appName") },
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:locale", content: LOCALES[language] },
    ...LANGUAGES.filter((one) => one !== language).map((one) => ({
      property: "og:locale:alternate",
      content: LOCALES[one],
    })),
    // Made by scripts/preview-image.ts, with the texts of the alt text.
    { property: "og:image", content: `${SITE_URL}/preview-${language}.png` },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: t("pages.home.title") },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

/** For 404.html, which is built once for all addresses, so its title has both languages. */
export function fallbackMeta(): MetaDescriptor[] {
  const headings = LANGUAGES.map((one) => getT(one)("pages.notFound.heading"));
  return [
    { title: [...headings, getT("en")("appName")].join(" | ") },
    NO_INDEX,
  ];
}
