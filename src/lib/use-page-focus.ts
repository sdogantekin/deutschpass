import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";
import { languageFromPath, switchLanguagePath } from "../i18n/language";
import { normalizePath } from "./path";

// Not a reference to the element: React removes it with its page.
type UsedLink = { href: string | null; index: number }; // index: among links with this href

// The same for "/tr/about" and "/en/about", so a language switch is not a new page.
function pageOf(pathname: string): string {
  return languageFromPath(pathname)
    ? switchLanguagePath(pathname, "en")
    : normalizePath(pathname);
}

function linksTo(href: string | null): Element[] {
  return [...document.querySelectorAll("a[href]")].filter(
    (link) => link.getAttribute("href") === href,
  );
}

/** Whether the element is on screen and not covered, for example by a sticky bar. */
function isInView(element: Element): boolean {
  const { left, top, width, height } = element.getBoundingClientRect();
  // Near its top and near its bottom.
  return [0.1, 0.9].every((part) =>
    element.contains(
      document.elementFromPoint(left + width / 2, top + height * part),
    ),
  );
}

/** Back on a scrolled page: the link the user left through, or the first thing in view. */
function findPlace(used: UsedLink | undefined): HTMLElement | undefined {
  const link = used && linksTo(used.href)[used.index];
  // Not in the footer: it moves away if the page is still loading its questions.
  const others = document.querySelectorAll(
    "main :is(a[href], button, summary, h2:not(a *), h3:not(a *))",
  );
  return [...(link ? [link] : []), ...others].find(isInView) as
    | HTMLElement
    | undefined;
}

/**
 * After navigation to another page, moves focus to its heading so screen
 * readers announce it. After Back or Forward to a scrolled page, the heading
 * can be out of view. Then focus stays in view, so that Tab does not jump away.
 */
export function usePageFocus(): void {
  const { pathname, key } = useLocation();
  const navigationType = useNavigationType();
  const page = pageOf(pathname);
  const previousPage = useRef(page);
  const usedLinks = useRef(new Map<string, UsedLink>()); // by history entry

  useEffect(() => {
    function remember(event: MouseEvent) {
      const link = (event.target as Element).closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href");
      usedLinks.current.set(key, { href, index: linksTo(href).indexOf(link) });
    }
    document.addEventListener("click", remember, true);
    return () => document.removeEventListener("click", remember, true);
  }, [key]);

  // ScrollRestoration has already scrolled: it uses a layout effect.
  useEffect(() => {
    const previous = previousPage.current;
    previousPage.current = page;
    // Leaving "/" is the automatic language redirect, which is part of the first load.
    if (previous === page || previous === "/") return;
    const heading = document.querySelector("h1");
    const target =
      navigationType === "POP" && window.scrollY > 0 && heading && !isInView(heading)
        ? (findPlace(usedLinks.current.get(key)) ?? heading)
        : heading;
    if (target?.matches("h2, h3")) target.tabIndex = -1;
    // ScrollRestoration decides the scroll position, not the focus.
    target?.focus({ preventScroll: true });
  }, [page, key, navigationType]);
}
