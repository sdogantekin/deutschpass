import type { MetaDescriptor } from "react-router";
import { getT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import type en from "../i18n/locales/en.json";

/** `values` fills placeholders in the texts, for example the title of a deck. */
export function pageMeta(
  pathname: string,
  page: keyof typeof en.pages,
  values: { deck?: string; tip?: string; description?: string } = {},
): MetaDescriptor[] {
  const t = getT(languageFromPath(pathname) ?? "en");
  return [
    { title: t(`pages.${page}.title`, values) },
    { name: "description", content: t(`pages.${page}.description`, values) },
  ];
}
