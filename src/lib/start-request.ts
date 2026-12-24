import { useEffect } from "react";
import { useLocation } from "react-router";

const PAGES = { practice: "/test/practice", cards: "/b1/mixed" };
type What = keyof typeof PAGES;

// In memory, so a reload starts nothing by itself (D46).
let requested: What | null = null;

/** Call it in the click handler of a link to the page that should start at once. */
export function requestStart(what: What): void {
  requested = what;
}

/** True once per request. */
export function takeStartRequest(what: What): boolean {
  if (requested !== what) return false;
  requested = null;
  return true;
}

/** Drops the request if the user goes somewhere else before its page is ready. */
export function useStartRequestExpiry(): void {
  const location = useLocation();

  useEffect(() => {
    if (requested && !location.pathname.endsWith(PAGES[requested])) {
      requested = null;
    }
  }, [location]);
}
