import { useEffect, type ReactNode } from "react";
import { StyleSheet } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { ALWAYS, isStill } from "../movement";

const DURATION_MS = 220;
const WAY = 56;

/**
 * A new question comes from the side it is on, see "useDirection". Needs a key for each
 * question: the old one is gone at once, so that nothing of it is seen with the new one.
 */
export function SlideIn({ from, children }: { from: number; children: ReactNode }) {
  const way = useSharedValue(isStill() ? 0 : from);

  useEffect(() => {
    if (from === 0) return;
    way.set(withTiming(0, { ...ALWAYS, duration: DURATION_MS, easing: Easing.out(Easing.cubic) }));
  }, [way, from]);

  const moved = useAnimatedStyle(() => ({
    opacity: 1 - Math.abs(way.get()),
    transform: [{ translateX: way.get() * WAY }],
  }));

  return (
    <Animated.View testID="slide" style={[styles.content, moved]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 20 }, // as in Screen
});
