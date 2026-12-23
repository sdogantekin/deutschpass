import { useRef } from "react";
import { useLocation, type MetaArgs } from "react-router";
import { MIXED } from "../b1/card";
import { ALL_CARDS, DECKS, findDeck } from "../b1/decks";
import { mixDecks } from "../b1/selection";
import { BackLink } from "../components/back-link";
import { DoubleClickGuard } from "../components/double-click-guard";
import { Flashcards } from "../components/flashcards";
import { PageHeading } from "../components/page-heading";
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
  const keyArea = useRef<HTMLDivElement>(null);

  return (
    <>
      <BackLink to="cards" />
      {/* As in b1-deck.tsx. */}
      <div ref={keyArea} tabIndex={-1} className="outline-none">
        <PageHeading>{t("pages.mixed.heading")}</PageHeading>
        <div className="mt-4">
          <DoubleClickGuard minGapMs={400}>
            <Flashcards
              deckId={MIXED}
              cards={progress ? mixDecks(DECKS, progress.cards) : ALL_CARDS}
              deckTitle={({ deckId }) => findDeck(deckId)?.title[language]}
              keyArea={keyArea}
            />
          </DoubleClickGuard>
        </div>
      </div>
    </>
  );
}
