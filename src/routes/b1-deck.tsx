import { useRef } from "react";
import { useLocation, useParams, type MetaArgs } from "react-router";
import { findDeck } from "../b1/decks";
import { BackLink } from "../components/back-link";
import { DoubleClickGuard } from "../components/double-click-guard";
import { Flashcards } from "../components/flashcards";
import { NotFoundMessage } from "../components/not-found-message";
import { PageHeading } from "../components/page-heading";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

export function meta({ location, params }: MetaArgs) {
  const deck = findDeck(params.deckId);
  if (!deck) return pageMeta(location.pathname, "notFound");
  const language = languageFromPath(location.pathname) ?? "en";
  return pageMeta(location.pathname, "deck", { deck: deck.title[language] });
}

export default function B1Deck() {
  const deck = findDeck(useParams().deckId);
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const keyArea = useRef<HTMLDivElement>(null);

  if (!deck) return <NotFoundMessage />;

  return (
    <>
      <BackLink to="cards" />
      {/* Focusable, so that the keys also work after a click on the card. With
          the h1, because it gets the focus when the user comes back (D10). */}
      <div ref={keyArea} tabIndex={-1} className="outline-none">
        <PageHeading>{deck.title[language]}</PageHeading>
        <div className="mt-4">
          {/* Phones do not always report the second tap of a double tap as one. */}
          <DoubleClickGuard minGapMs={400}>
            <Flashcards deckId={deck.id} cards={deck.cards} keyArea={keyArea} />
          </DoubleClickGuard>
        </div>
      </div>
    </>
  );
}
