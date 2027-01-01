import { StyleSheet, View } from "react-native";
import { Easing, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { streakOn } from "../../../src/b1/daily";
import { vibrate } from "../haptics";
import { ALWAYS, isStill, OPEN_MS, useOnceInFront } from "../movement";
import { GOOD_STREAK, startGoodMoment } from "../rating";
import { endStreakMoment, useStreakMoment } from "../streak-moment";
import { useLearner } from "../use-learner";
import { Streak } from "./streak";
import { Week } from "./week";

const FILL_MS = 600;

/** On the first result of a day that counts: the flame and the mark of today fill in (D77). */
export function StreakMoment() {
  return useStreakMoment() && <Moment />;
}

function Moment() {
  const { progress, today } = useLearner();
  const fill = useSharedValue(isStill() ? 1 : 0);

  useOnceInFront(() => {
    endStreakMoment(today);
    if (streakOn(progress, today) === GOOD_STREAK) startGoodMoment();
    void vibrate("success");
    fill.set(
      withDelay(
        OPEN_MS,
        withTiming(1, { ...ALWAYS, duration: FILL_MS, easing: Easing.inOut(Easing.quad) }),
        ALWAYS.reduceMotion,
      ),
    );
  });

  return (
    <View testID="streak-moment" style={styles.moment}>
      <Streak fill={fill} />
      {/* The text of the streak says enough. */}
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        <Week fill={fill} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  moment: { gap: 12 },
});
