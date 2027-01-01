import { Redirect, useLocalSearchParams } from "expo-router";
import { findDeck } from "../../../src/b1/decks";
import { useLanguage } from "../../../src/i18n";
import { Flashcards } from "../../src/components/flashcards";
import { ScrollProvider } from "../../src/scroll";

export default function DeckScreen() {
  const language = useLanguage();
  const deck = findDeck(useLocalSearchParams<{ deckId: string }>().deckId);
  if (!deck) return <Redirect href="/b1" />;

  return (
    <ScrollProvider>
      <Flashcards
        deckId={deck.id}
        title={deck.title[language]}
        description={deck.description?.[language]}
        cards={deck.cards}
      />
    </ScrollProvider>
  );
}
