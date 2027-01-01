import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { streakOn } from "../../../src/b1/daily";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { WholeWords } from "./text";

/** Days in a row with word cards or mini lessons. Nothing without any. */
export function Streak() {
  const t = useT();
  const { ink, red } = useTheme();
  const { progress, today } = useLearner();
  const days = streakOn(progress, today);
  if (days === 0) return null;

  return (
    <View accessible aria-label={t("streak", { count: days })} style={styles.streak}>
      <Svg width={24} height={24} viewBox="0 0 24 24">
        <Path
          d="M13 2c1 4 6 6.5 6 12a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5 0 2 .7 3 2 3.5C9.5 7.5 11 4.5 13 2Z"
          fill={red}
        />
      </Svg>
      <WholeWords inset={62} style={[styles.text, { color: ink }]}>
        {t("pages.b1.streak", { count: days })}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  streak: { flexDirection: "row", alignItems: "center", gap: 6 },
  text: { flexShrink: 1, fontSize: 18, lineHeight: 26, fontWeight: "700" },
});
