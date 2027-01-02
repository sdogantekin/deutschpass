import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { ALWAYS, isStill } from "../movement";
import { useTheme } from "../theme";

const FILL_MS = 400;

/**
 * Hidden from screen readers: the text next to it must say the same. Fills to a new value, and
 * with "isResult" also to the first one.
 */
export function ProgressBar({
  value,
  max,
  isNeutral = false,
  isResult = false,
}: {
  value: number;
  max: number;
  isNeutral?: boolean; // where green would mean "right"
  isResult?: boolean;
}) {
  const { muted, card, correct, ink } = useTheme();
  const percent = Math.min((value / max) * 100, 100);
  const [first] = useState(() => (isResult && !isStill() ? 0 : percent));
  const shown = useSharedValue(first);
  const last = useRef(first);

  useEffect(() => {
    if (last.current === percent) return;
    last.current = percent;
    shown.set(
      isStill()
        ? percent
        : withTiming(percent, { ...ALWAYS, duration: FILL_MS, easing: Easing.out(Easing.quad) }),
    );
  }, [percent, shown]);

  const filled = useAnimatedStyle(() => ({ width: `${shown.get()}%` }));

  return (
    <View aria-hidden style={[styles.bar, { backgroundColor: card, borderColor: muted }]}>
      <Animated.View
        testID="bar-value"
        style={[styles.value, { backgroundColor: isNeutral ? ink : correct }, filled]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 16, overflow: "hidden", borderWidth: 2, borderRadius: 8 },
  value: { height: "100%" },
});
