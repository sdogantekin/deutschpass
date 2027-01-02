import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { streakOn } from "../../../src/b1/daily";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { WholeWords } from "./text";

const SIZE = 24;

/**
 * Days in a row with word cards or mini lessons. Nothing without any. "fill": from 0 to 1, for
 * a flame that fills in.
 */
export function Streak({ fill }: { fill?: SharedValue<number> }) {
  const t = useT();
  const { ink, red, line } = useTheme();
  const { progress, today } = useLearner();
  const days = streakOn(progress, today);
  if (days === 0) return null;

  return (
    <View accessible aria-label={t("streak", { count: days })} style={styles.streak}>
      {fill ? (
        <View>
          <Flame color={line} />
          <FillingFlame fill={fill} color={red} />
        </View>
      ) : (
        <Flame color={red} />
      )}
      <WholeWords inset={62} style={[styles.text, { color: ink }]}>
        {t("pages.b1.streak", { count: days })}
      </WholeWords>
    </View>
  );
}

function Flame({ color }: { color: string }) {
  return (
    <Svg width={SIZE} height={SIZE} viewBox="0 0 24 24">
      <Path
        d="M13 2c1 4 6 6.5 6 12a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5 0 2 .7 3 2 3.5C9.5 7.5 11 4.5 13 2Z"
        fill={color}
      />
    </Svg>
  );
}

/** Over the empty one, from the bottom up. */
function FillingFlame({ fill, color }: { fill: SharedValue<number>; color: string }) {
  const filled = useAnimatedStyle(() => ({ height: fill.get() * SIZE }));

  return (
    <Animated.View testID="flame" style={[styles.filling, filled]}>
      <View style={styles.flame}>
        <Flame color={color} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  filling: { position: "absolute", bottom: 0, width: SIZE, overflow: "hidden" },
  flame: { position: "absolute", bottom: 0 },
  streak: { flexDirection: "row", alignItems: "center", gap: 6 },
  text: { flexShrink: 1, fontSize: 18, lineHeight: 26, fontWeight: "700" },
});
