import type { ReactNode, Ref } from "react";
import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { CountUp } from "./count-up";
import { DarkBox } from "./dark-box";
import { MarkIcon } from "./mark-icon";
import { WholeWords } from "./text";

/** How many answers of a round were right. */
export function ScoreBox({
  signs,
  of,
  praise,
  headingRef,
  children,
}: {
  signs: boolean[]; // for each question
  of: unknown; // see CountUp
  praise: string;
  headingRef: Ref<View>;
  children?: ReactNode; // above all
}) {
  const t = useT();
  const { darkBox } = useTheme();
  const total = signs.length;
  const number = signs.filter(Boolean).length;
  const scoreText = (shown: number) => t("pages.tip.result.score", { number: shown, total });

  return (
    <DarkBox>
      {children}
      {/* The heading says the same. */}
      <View aria-hidden style={styles.signs}>
        {signs.map((right, index) => (
          <View
            key={index}
            style={[
              styles.sign,
              right
                ? { borderColor: darkBox.link, backgroundColor: darkBox.link }
                : { borderColor: darkBox.muted },
            ]}
          >
            <MarkIcon isWrong={!right} color={right ? darkBox.page : darkBox.muted} />
          </View>
        ))}
      </View>
      <CountUp value={number} of={of}>
        {(shown) => (
          <WholeWords
            ref={headingRef}
            inset={72}
            isLarge
            role="heading"
            aria-label={scoreText(number)}
            style={[styles.score, { color: darkBox.ink }]}
          >
            {scoreText(shown)}
          </WholeWords>
        )}
      </CountUp>
      <WholeWords inset={72} style={[styles.praise, { color: darkBox.ink }]}>
        {praise}
      </WholeWords>
    </DarkBox>
  );
}

const styles = StyleSheet.create({
  signs: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  sign: { padding: 6, borderWidth: 2, borderRadius: 20 },
  score: { marginTop: 12, fontSize: 30, lineHeight: 36, fontWeight: "700", textAlign: "center" },
  praise: { marginTop: 4, fontSize: 18, lineHeight: 26, textAlign: "center" },
});
