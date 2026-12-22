import type { MetaDescriptor } from "react-router";
import { getT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import type en from "../i18n/locales/en.json";

export function pageMeta(
  pathname: string,
  page: keyof typeof en.pages,
): MetaDescriptor[] {
  const t = getT(languageFromPath(pathname) ?? "en");
  return [
    { title: t(`pages.${page}.title`) },
    { name: "description", content: t(`pages.${page}.description`) },
  ];
}
