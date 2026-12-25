import { useEffect } from "react";
import { useLocation } from "react-router";
import { track } from "../analytics";
import type { AnalyticsEvents } from "../analytics/events";
import { languageFromPath } from "../i18n/language";
import { normalizePath } from "./path";

type Page = AnalyticsEvents["visit_started"]["page"];

// By the address after the language. Not which deck or lesson.
const PAGES: [Page, RegExp][] = [
  ["home", /^$/],
  ["test", /^test(\/|$)/i],
  ["deck", /^b1\/cards\/./i],
  ["lesson", /^b1\/lessons\/./i],
  ["b1", /^b1(\/(lessons|mixed|game))?$/i],
];

export function kindOfPage(pathname: string): Page {
  const page = normalizePath(pathname).split("/").slice(2).join("/");
  return PAGES.find(([, address]) => address.test(page))?.[0] ?? "other";
}

let isSent = false; // once per page load, so not in the component

/** Counts the visit with its first page that has a language, so not "/" itself. */
export function useVisitStarted(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const language = languageFromPath(pathname);
    if (isSent || !language) return;
    isSent = true;
    track("visit_started", {
      language,
      page: kindOfPage(pathname),
      installed: isInstalled(),
    });
  }, [pathname]);
}

function isInstalled(): boolean {
  return (
    matchMedia("(display-mode: standalone)").matches ||
    // Only in Safari on iPhones and iPads.
    ("standalone" in navigator && navigator.standalone === true)
  );
}
