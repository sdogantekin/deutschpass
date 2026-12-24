import { useLocation, type MetaArgs } from "react-router";
import { MIXED } from "../b1/card";
import { ALL_CARDS, DECKS, findDeck } from "../b1/decks";
import { mixDecks } from "../b1/selection";
import { Flashcards } from "../components/flashcards";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";
import { useProgress } from "../progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "mixed");
}

export default function B1Mixed() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;

  return (
    <Flashcards
      deckId={MIXED}
      title={t("pages.mixed.heading")}
      description={t("pages.mixed.intro")}
      cards={progress ? mixDecks(DECKS, progress.cards) : ALL_CARDS}
      deckTitle={({ deckId }) => findDeck(deckId)?.title[language]}
    />
  );
}
