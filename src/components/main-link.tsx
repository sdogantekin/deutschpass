import type { ReactNode, Ref } from "react";
import { Link, useLocation, useNavigation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick, opensHere } from "../lib/double-click";
import { requestStart } from "../lib/start-request";

const PATHS = {
  exam: "test/exam",
  practice: "test/practice",
  review: "test/review",
  cards: "b1/mixed",
};

/** The main thing to do on a page: a filled button. Practice and cards start at once. */
export function MainLink({
  to,
  onClick,
  linkRef,
  children,
}: {
  to: keyof typeof PATHS;
  onClick?: () => void;
  linkRef?: Ref<HTMLAnchorElement>;
  children: ReactNode;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const path = `/${language}/${PATHS[to]}`;
  // On a slow connection, the page can take seconds.
  const isLoading = useNavigation().location?.pathname === path;

  return (
    <Link
      ref={linkRef}
      to={path}
      // So that the button reacts at once, also on a slow connection. The page
      // of the cards brings all decks, so it waits for the finger (D32).
      prefetch={to === "cards" ? "intent" : "render"}
      onClickCapture={ignoreSecondClick}
      onClick={(event) => {
        const startsAtOnce = to === "practice" || to === "cards";
        if (startsAtOnce && opensHere(event)) requestStart(to);
        onClick?.();
      }}
      className="mt-4 inline-flex min-h-12 w-full scroll-mb-4 items-center justify-center rounded-xl border-2 border-link bg-link px-1 py-2 text-center font-bold text-page sm:w-auto sm:px-6"
    >
      {isLoading ? t("loading") : children}
    </Link>
  );
}
