import { StyleSheet, View } from "react-native";
import type { Card } from "../../../src/b1/card";
import { EXTRA_NEW_CARDS } from "../../../src/b1/daily";
import { ALL_CARDS } from "../../../src/b1/decks";
import { cardsForToday, isDayDone } from "../../../src/b1/selection";
import { deckStats } from "../../../src/b1/stats";
import { extraCards, startText } from "../../../src/components/offer-text";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useOpenInTab } from "../open";
import { useTheme } from "../theme";
import { BoxHeading } from "./box-heading";
import { Button, SmallButton } from "./button";
import { DeckProgress } from "./deck-progress";
import { Screen } from "./screen";
import { WholeWords } from "./text";

/** What a deck or the mixed deck is about, its progress, and a start button (D53). */
export function FlashcardStart({
  isMixed,
  description,
  cards,
  progress,
  today,
  onStart,
}: {
  isMixed: boolean;
  description: string | undefined;
  cards: Card[];
  progress: Progress;
  today: string;
  onStart: (newCount: number) => void;
}) {
  const t = useT();
  const { ink } = useTheme();
  const text = [styles.text, { color: ink }];
  const offer = cardsForToday(cards, progress, today);
  const isFirst = offer.unseen === cards.length;
  const isDone = offer.due + offer.fresh === 0;
  const extra = extraCards(offer);
  const openInTab = useOpenInTab();
  const toDecks = () => firstTap(() => openInTab("/b1"));

  function doneHeading() {
    if (extra === 0) {
      // Often only this deck is done, or the day has no cards at all.
      const isFinished = !!progress.cardsByDay[today] && isDayDone(ALL_CARDS, progress, today);
      return isFinished ? "pages.b1.done" : "pages.deck.done.heading";
    }
    // The goal is reached, but cards of other decks can still be due.
    const { due } = deckStats(ALL_CARDS, progress.cards, today);
    return due > 0 ? "pages.deck.done.newHeading" : "pages.b1.done";
  }

  function doneText() {
    if (extra > 0) return "pages.deck.done.goal";
    return isMixed ? "pages.mixed.allStarted" : "pages.deck.done.nothingDue";
  }

  return (
    <Screen
      bar={
        !isDone || extra > 0 ? (
          <Button kind="main" onPress={() => onStart(isDone ? EXTRA_NEW_CARDS : offer.fresh)}>
            {startText(t, offer, isFirst)}
          </Button>
        ) : (
          <Button onPress={toDecks}>{t("pages.deck.toDecks")}</Button>
        )
      }
    >
      {description && (
        <WholeWords inset={32} style={text}>
          {description}
        </WholeWords>
      )}
      {!isFirst && <DeckProgress cards={cards} progress={progress} today={today} />}
      {isDone && (
        <View style={styles.done}>
          <BoxHeading>{t(doneHeading())}</BoxHeading>
          <WholeWords inset={32} style={text}>
            {t(doneText())}
          </WholeWords>
        </View>
      )}
      {isDone && extra > 0 && (
        <SmallButton onPress={toDecks}>{t("pages.deck.toDecks")}</SmallButton>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  done: { gap: 8 },
});
