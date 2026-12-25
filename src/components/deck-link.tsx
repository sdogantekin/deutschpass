import { Link, useLocation, useNavigation } from "react-router";
import { closeOldSession } from "../b1/card-session";
import { cardsForToday } from "../b1/selection";
import type { DeckSummary } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { offerText } from "./offer-text";
import { deckColors, DeckPicture } from "./deck-picture";

/** A list item for one deck: its color, drawing, name, and started words. */
export function DeckLink({ deck }: { deck: DeckSummary }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const today = useToday();
  const path = `/${language}/b1/cards/${deck.id}`;
  // On a slow connection, the page can take seconds.
  const isLoading = useNavigation().location?.pathname === path;
  const total = deck.cards.length;
  const offer =
    progress && today ? cardsForToday(deck.cards, progress, today) : null;
  const started = offer ? total - offer.unseen : 0;

  return (
    <li
      style={deckColors(deck.id)}
      className="relative flex min-w-0 flex-col items-start rounded-2xl border-2 border-(--light)/30 bg-(--light)/10 p-3 wrap-break-word hover:border-(--light) dark:border-(--dark)/30 dark:bg-(--dark)/12 dark:hover:border-(--dark)"
    >
      <span className="text-(--light) dark:text-(--dark)">
        <DeckPicture id={deck.id} />
      </span>
      <h3 className="mt-2 max-w-full leading-tight font-bold hyphens-auto">
        {/* The link covers the whole box, but its name is only the title,
            and "Loading" for screen readers, as in main-link.tsx. */}
        <Link
          to={path}
          onClickCapture={ignoreSecondClick}
          // An old report would hide the cards that are due now (D41).
          onClick={closeOldSession}
          className="after:absolute after:inset-0 after:rounded-2xl"
        >
          {deck.title[language]}
          {isLoading && (
            <>
              {" "}
              <span className="sr-only">{t("loading")}</span>
            </>
          )}
        </Link>
      </h3>
      {isLoading ? (
        <p aria-hidden="true" className="mt-1 text-sm">
          {t("loading")}
        </p>
      ) : (
        <p className="mt-1 text-sm">
          <span className="sr-only">{t("pages.b1.started")}</span> {started} / {total}
        </p>
      )}
      {!!offer?.due && (
        <p className="text-sm font-bold">
          {offerText(t, { due: offer.due, fresh: 0 })}
        </p>
      )}
    </li>
  );
}
