import { MIXED } from "../../src/b1/card";
import { DECKS, findDeck } from "../../src/b1/decks";
import { mixDecks } from "../../src/b1/selection";
import { useLanguage, useT } from "../../src/i18n";
import { Flashcards } from "../src/components/flashcards";
import { ScrollProvider } from "../src/scroll";
import { useLearner } from "../src/use-learner";

export default function MixedScreen() {
  const t = useT();
  const language = useLanguage();
  const { progress } = useLearner();

  return (
    <ScrollProvider>
      <Flashcards
        deckId={MIXED}
        title={t("pages.mixed.heading")}
        description={t("pages.mixed.intro")}
        cards={mixDecks(DECKS, progress.cards)}
        deckTitle={({ deckId }) => findDeck(deckId)?.title[language]}
      />
    </ScrollProvider>
  );
}
