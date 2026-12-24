import { useLocation, useParams, type MetaArgs } from "react-router";
import { findDeck } from "../b1/decks";
import { Flashcards } from "../components/flashcards";
import { NotFoundMessage } from "../components/not-found-message";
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

  if (!deck) return <NotFoundMessage />;

  return (
    <Flashcards
      deckId={deck.id}
      title={deck.title[language]}
      description={deck.description?.[language]}
      cards={deck.cards}
    />
  );
}
