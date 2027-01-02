import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { IN_BOX } from "./box";
import { WholeWords } from "./text";

const ORDER = ["known", "learning"] as const;
type Stage = (typeof ORDER)[number];

// Longer than any bar. What is too much is cut off.
const STRIPES = Array.from({ length: 80 }, (_, index) => `M${index * 8 - 16} 16l16-16`).join("");

/** Learned words, words in progress, and the rest, in one bar. */
export function WordStages({
  total,
  ...numbers
}: Record<Stage, number> & { total: number }) {
  const t = useT();
  const { ink, muted, card, correct } = useTheme();

  return (
    <>
      <View aria-hidden style={[styles.bar, { backgroundColor: card, borderColor: muted }]}>
        {ORDER.map((stage) => (
          <View
            key={stage}
            testID={`stage-${stage}`}
            style={{ width: `${(numbers[stage] / total) * 100}%` }}
          >
            <Ground stage={stage} />
          </View>
        ))}
      </View>
      <View style={styles.names}>
        {ORDER.map((stage) => (
          <View key={stage} style={styles.name}>
            <View aria-hidden style={[styles.sample, { borderColor: correct }]}>
              <Ground stage={stage} />
            </View>
            <WholeWords inset={IN_BOX + 24} style={[styles.text, { color: ink }]}>
              {t(`pages.progress.${stage}`, { number: numbers[stage] })}
            </WholeWords>
          </View>
        ))}
      </View>
    </>
  );
}

/** Stripes for words in progress, so that color is not the only difference. */
function Ground({ stage }: { stage: Stage }) {
  const { correct } = useTheme();
  if (stage === "known") return <View style={[styles.full, { backgroundColor: correct }]} />;
  return (
    <View style={styles.full}>
      <Svg width="100%" height={16}>
        <Path d={STRIPES} stroke={correct} strokeWidth={3} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 16,
    flexDirection: "row",
    overflow: "hidden",
    borderWidth: 2,
    borderRadius: 8,
  },
  full: { height: "100%", overflow: "hidden" },
  names: { flexDirection: "row", flexWrap: "wrap", columnGap: 20, rowGap: 4, marginTop: 4 },
  name: { maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: 8 },
  sample: { width: 16, height: 16, overflow: "hidden", borderWidth: 1, borderRadius: 4 },
  text: { flexShrink: 1, fontSize: 16, lineHeight: 24 },
});
