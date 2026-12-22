import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { languageFromPath, switchLanguagePath } from "../i18n/language";
import { normalizePath } from "./path";

// The same for "/tr/about" and "/en/about", so a language switch is not a new page.
function pageOf(pathname: string): string {
  return languageFromPath(pathname)
    ? switchLanguagePath(pathname, "en")
    : normalizePath(pathname);
}

/** After navigation to another page, moves focus to its heading so screen readers announce it. */
export function usePageFocus(): void {
  const page = pageOf(useLocation().pathname);
  const previousPage = useRef(page);

  useEffect(() => {
    const previous = previousPage.current;
    previousPage.current = page;
    // Leaving "/" is the automatic language redirect, which is part of the first load.
    if (previous === page || previous === "/") return;
    // ScrollRestoration decides the scroll position, not the focus.
    document.querySelector("h1")?.focus({ preventScroll: true });
  }, [page]);
}
