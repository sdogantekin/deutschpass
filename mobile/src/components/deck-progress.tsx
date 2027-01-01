import { StyleSheet, View } from "react-native";
import type { Card } from "../../../src/b1/card";
import { deckStats } from "../../../src/b1/stats";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { useTheme } from "../theme";
import { ProgressBar } from "./progress-bar";
import { WholeWords } from "./text";

/** The started words of a deck or of all decks, and how many are learned (D53). */
export function DeckProgress({
  cards,
  progress,
  today,
  isResult,
}: {
  cards: Card[];
  progress: Progress;
  today: string;
  isResult?: boolean; // see ProgressBar
}) {
  const t = useT();
  const { ink } = useTheme();
  const { learning, known } = deckStats(cards, progress.cards, today);
  const numbers = { number: learning + known, total: cards.length, known };
  const key = known > 0 ? "startedAndKnown" : "started";

  return (
    <View style={styles.progress}>
      <ProgressBar value={numbers.number} max={numbers.total} isResult={isResult} />
      <WholeWords
        inset={32}
        aria-label={t(`pages.deck.progress.${key}Spoken`, numbers)}
        style={[styles.text, { color: ink }]}
      >
        {t(`pages.deck.progress.${key}`, numbers)}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  progress: { gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
});
