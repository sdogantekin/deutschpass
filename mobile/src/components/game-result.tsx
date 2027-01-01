import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import { wordState, type GameRound } from "../../../src/b1/game-session";
import { praiseOf } from "../../../src/b1/praise";
import { useLanguage, useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { useReminderQuestion } from "../use-reminders";
import { Button } from "./button";
import { DarkBox } from "./dark-box";
import { MarkIcon } from "./mark-icon";
import { Screen } from "./screen";
import { WholeWords } from "./text";

/** After the last word: how it went, and the words of the round. */
export function GameResult({
  round,
  headingRef,
  onAgain,
}: {
  round: GameRound;
  headingRef: Ref<View>;
  onAgain: () => void;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted, card: ground, line, correct, wrong, darkBox } = useTheme();
  useReminderQuestion();
  const words = round.cards.map((card, index) => ({
    card,
    isSolved: wordState(round, index).end === "solved",
  }));
  const total = words.length;
  const number = words.filter(({ isSolved }) => isSolved).length;

  return (
    <Screen
      bar={
        <Button kind="main" onPress={onAgain}>
          {t("pages.game.again")}
        </Button>
      }
    >
      <DarkBox>
        <WholeWords
          ref={headingRef}
          inset={72}
          isLarge
          role="heading"
          style={[styles.score, { color: darkBox.ink }]}
        >
          {t("pages.game.score", { number, total })}
        </WholeWords>
        <WholeWords inset={72} style={[styles.praise, { color: darkBox.ink }]}>
          {t(`pages.game.${praiseOf(number, total)}`)}
        </WholeWords>
      </DarkBox>
      <View style={[styles.words, { backgroundColor: ground, borderColor: line }]}>
        {words.map(({ card, isSolved }, index) => (
          <View key={card.id} style={[styles.word, index > 0 && styles.line, { borderColor: line }]}>
            <View
              accessible
              aria-label={t(isSolved ? "pages.tip.right" : "pages.tip.wrong")}
            >
              <MarkIcon isWrong={!isSolved} color={isSolved ? correct : wrong} />
            </View>
            <View style={styles.texts}>
              <WholeWords
                inset={112}
                isLarge
                accessibilityLanguage="de"
                style={[styles.text, styles.bold, { color: ink }]}
              >
                {card.article ? `${card.article} ${card.de}` : card.de}
              </WholeWords>
              <WholeWords
                inset={112}
                accessibilityLanguage={language}
                style={[styles.text, { color: muted }]}
              >
                {card[language]}
              </WholeWords>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  score: { fontSize: 30, lineHeight: 36, fontWeight: "700", textAlign: "center" },
  praise: { marginTop: 4, fontSize: 18, lineHeight: 26, textAlign: "center" },
  words: { borderWidth: 2, borderRadius: 16 },
  word: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  line: { borderTopWidth: 2 },
  texts: { flex: 1 },
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
});
