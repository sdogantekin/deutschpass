import { Link, useLocation } from "react-router";
import { closeFinishedGame } from "../b1/game-session";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { Chevron } from "./chevron";

/** The quiet row to the word game on the page Deutsch B1. */
export function GameLink() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <Link
      to={`/${language}/b1/game`}
      onClickCapture={ignoreSecondClick}
      onClick={closeFinishedGame}
      className="group mt-5 flex min-h-12 items-center justify-between gap-x-4 rounded-2xl border-2 border-line bg-card px-5 py-3 hover:bg-link/5"
    >
      <span className="min-w-0 font-bold">{t("pages.game.heading")}</span>
      <Chevron />
    </Link>
  );
}
