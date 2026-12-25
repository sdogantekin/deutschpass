import type { ReactNode } from "react";
import { Link, useLocation, useNavigation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick, opensHere } from "../lib/double-click";
import { requestStart } from "../lib/start-request";

const PATHS = {
  test: "test",
  exam: "test/exam",
  practice: "test/practice",
  review: "test/review",
  b1: "b1",
  cards: "b1/mixed",
  lessons: "b1/lessons",
  game: "b1/game",
};

/** One of the pages above, or a single mini lesson. */
export type MainPage = keyof typeof PATHS | `b1/lessons/${string}`;

/** The main thing to do on a page: a filled button. Practice and cards start at once. */
export function MainLink({
  to,
  onClick,
  outlined = false,
  children,
}: {
  to: MainPage;
  onClick?: () => void;
  outlined?: boolean; // for the second choice
  children: ReactNode;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const path = `/${language}/${to in PATHS ? PATHS[to as keyof typeof PATHS] : to}`;
  // On a slow connection, the page can take seconds.
  const isLoading = useNavigation().location?.pathname === path;

  return (
    <Link
      to={path}
      // So that the button reacts at once, also on a slow connection. The pages
      // of Deutsch B1 bring all decks or lessons, so they wait for the finger (D32).
      prefetch={path.includes("/b1") ? "intent" : "render"}
      onClickCapture={ignoreSecondClick}
      onClick={(event) => {
        const startsAtOnce = to === "practice" || to === "cards";
        if (startsAtOnce && opensHere(event)) requestStart(to);
        onClick?.();
      }}
      className={`mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl border-2 border-link px-1 py-2 text-center font-bold sm:w-auto sm:px-6 ${outlined ? "text-link" : "bg-link text-page"}`}
    >
      {isLoading ? t("loading") : children}
    </Link>
  );
}
