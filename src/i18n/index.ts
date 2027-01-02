import { useLocation } from "react-router";
import { languageFromPath } from "./language";
import { getT } from "./texts";

export { getT };

/** The URL decides the language (D11). */
export function useT() {
  return getT(languageFromPath(useLocation().pathname) ?? "en");
}
