import { useRef, type Ref, type RefObject } from "react";
import { StyleSheet, View } from "react-native";
import type { Card } from "../../../src/b1/card";
import { gameWord, MAX_WRONG, stateOf } from "../../../src/b1/game";
import { useLanguage, useT } from "../../../src/i18n";
import { useShowSolution } from "../scroll";
import { useTheme } from "../theme";
import { Button } from "./button";
import { Hearts } from "./hearts";
import { LetterBoxes } from "./letter-boxes";
import { LetterKeys } from "./letter-keys";
import { IN_RESULT, ResultBox } from "./result-box";
import { Screen } from "./screen";
import { SessionProgress } from "./session-progress";
import { Text, WholeWords } from "./text";

/** One word of the round: first with the keys, after its end with an example (D61). */
export function GameWord({
  card,
  position,
  total,
  guesses,
  headingRef,
  endRef,
  onGuess,
  onNext,
}: {
  card: Card;
  position: number;
  total: number;
  guesses: string[];
  headingRef: RefObject<View | null>; // the meaning, to move the focus to a new word (D17)
  endRef: Ref<View>;
  onGuess: (letter: string) => void;
  onNext: () => void;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted, red } = useTheme();
  const word = gameWord(card.de)!;
  const { wrong, end } = stateOf(word, guesses);
  const left = MAX_WRONG - wrong;
  const result = useRef<View>(null);
  useShowSolution(!!end, position, result, headingRef);

  return (
    <Screen
      fills
      bar={
        end && (
          <Button kind="main" onPress={onNext}>
            {t(position === total - 1 ? "pages.tip.exercise.toResult" : "pages.tip.exercise.next")}
          </Button>
        )
      }
    >
      {/* New for every word, so that nothing is left of the last one. */}
      <View key={position} style={styles.word}>
        <SessionProgress
          name={t("pages.game.position", { number: position + 1, total })}
          value={position + (end ? 1 : 0)}
          max={total}
          text={`${position + 1} / ${total}`}
          isNeutral
        />
        <View style={styles.state}>
          {card.pos !== "other" && (
            <View style={[styles.pos, { borderColor: muted }]}>
              <Text style={[styles.small, { color: muted }]}>{t(`pages.deck.pos.${card.pos}`)}</Text>
            </View>
          )}
          <View accessible aria-label={t("pages.game.left", { number: left })} style={styles.hearts}>
            <Hearts left={left} full={red} empty={muted} />
          </View>
        </View>
        <View style={styles.meaning}>
          <WholeWords
            ref={headingRef}
            inset={32}
            isLarge
            role="heading"
            accessibilityLanguage={language}
            style={[styles.heading, { color: ink }]}
          >
            {card[language]}
          </WholeWords>
        </View>
        <LetterBoxes
          word={word}
          isReflexive={word !== card.de}
          guesses={guesses}
          isOver={!!end}
        />
        {end ? (
          <ResultBox
            ref={result}
            resultRef={endRef}
            isRight={end === "solved"}
            result={t(end === "solved" ? "pages.tip.exercise.right" : "pages.game.lost")}
          >
            <WholeWords
              inset={IN_RESULT}
              isLarge
              accessibilityLanguage="de"
              style={[styles.solution, { color: ink }]}
            >
              {card.article ? `${card.article} ${card.de}` : card.de}
            </WholeWords>
            <WholeWords
              inset={IN_RESULT}
              marks={{}}
              accessibilityLanguage="de"
              style={[styles.text, { color: ink }]}
            >
              {card.exampleMarked}
            </WholeWords>
            <WholeWords
              inset={IN_RESULT}
              accessibilityLanguage={language}
              style={[styles.small, { color: muted }]}
            >
              {language === "tr" ? card.exampleTr : card.exampleEn}
            </WholeWords>
          </ResultBox>
        ) : (
          <LetterKeys word={word} guesses={guesses} onGuess={onGuess} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  word: { flexGrow: 1, gap: 10 },
  state: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 16, rowGap: 4 },
  pos: { paddingHorizontal: 8, borderWidth: 1, borderRadius: 16 },
  small: { fontSize: 14, lineHeight: 20 },
  hearts: { marginLeft: "auto" },
  meaning: { flexGrow: 1, justifyContent: "center" },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: "700", textAlign: "center" },
  solution: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
  text: { fontSize: 16, lineHeight: 24 },
});
