import { Link, useLocation } from "react-router";
import type { DeckFile } from "../b1/card";
import { closeOldSession } from "../b1/card-session";
import { cardsForToday } from "../b1/selection";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { offerText } from "./offer-text";
import { ProgressBar } from "./progress-bar";

/** A list item for one deck, with its progress once a card is started. */
export function DeckLink({ deck }: { deck: DeckFile }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const today = useToday();
  const total = deck.cards.length;
  const offer =
    progress && today ? cardsForToday(deck.cards, progress, today) : null;
  const started = offer ? total - offer.unseen : 0;

  return (
    // Always as high as with a bar.
    <li className="relative flex min-h-18.5 flex-col justify-center px-5 py-3 wrap-break-word">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-bold">
          {/* The link covers the whole row, but its name is only the title. */}
          <Link
            to={`/${language}/b1/cards/${deck.id}`}
            onClickCapture={ignoreSecondClick}
            // An old report would hide the cards that are due now (D41).
            onClick={closeOldSession}
            className="text-link underline underline-offset-4 after:absolute after:inset-0"
          >
            {deck.title[language]}
          </Link>
        </h3>
        <p>
          {started === 0 ? (
            t("pages.deck.words", { count: total })
          ) : (
            <>
              <span className="sr-only">{t("pages.b1.started")}</span>{" "}
              {started} / {total}
            </>
          )}
        </p>
      </div>
      {started > 0 && <ProgressBar value={started} max={total} />}
      {!!offer?.due && (
        <p className="mt-1 text-sm">{offerText(t, { due: offer.due, fresh: 0 })}</p>
      )}
    </li>
  );
}
