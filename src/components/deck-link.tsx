import { Link, useLocation } from "react-router";
import type { DeckFile } from "../b1/card";
import { closeFinishedSession } from "../b1/card-session";
import { languageFromPath } from "../i18n/language";
import { DeckCounts } from "./deck-counts";

/** A list item for one deck, with its progress. */
export function DeckLink({ deck }: { deck: DeckFile }) {
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <li className="relative min-w-0 rounded-2xl border-2 border-line bg-card p-5 hover:border-link">
      <h3 className="text-lg font-bold">
        {/* The link covers the whole box, but its name is only the title. */}
        <Link
          to={`/${language}/b1/cards/${deck.id}`}
          // An old summary would hide the cards that are due now (D35).
          onClick={closeFinishedSession}
          className="text-link underline underline-offset-4 after:absolute after:inset-0"
        >
          {deck.title[language]}
        </Link>
      </h3>
      <DeckCounts deck={deck} />
    </li>
  );
}
