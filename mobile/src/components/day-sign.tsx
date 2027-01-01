import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useTheme } from "../theme";

/** A practiced day, today, or another day. A missed one looks like one still to come. */
export function DaySign({ sign, size }: { sign: "done" | "today" | "open"; size: number }) {
  const { correct, page, link, muted } = useTheme();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {sign === "done" && (
        <>
          <Circle cx={12} cy={12} r={12} fill={correct} />
          <Path d="m7 12.5 3.5 3.5L17 9" fill="none" stroke={page} strokeWidth={3} />
        </>
      )}
      {sign === "today" && (
        <>
          <Circle cx={12} cy={12} r={11} fill="none" stroke={link} strokeWidth={2} />
          <Circle cx={12} cy={12} r={4} fill={link} />
        </>
      )}
      {sign === "open" && (
        <Circle cx={12} cy={12} r={11.5} fill="none" stroke={muted} strokeWidth={1} />
      )}
    </Svg>
  );
}

/** Today, which turns from open to practiced. "fill": from 0 to 1. */
export function FillingDaySign({ fill, size }: { fill: SharedValue<number>; size: number }) {
  const filled = useAnimatedStyle(() => ({ transform: [{ scale: fill.get() }] }));
  const open = useAnimatedStyle(() => ({ opacity: fill.get() < 1 ? 1 : 0 })); // no edge of it

  return (
    <View>
      <Animated.View style={open}>
        <DaySign sign="today" size={size} />
      </Animated.View>
      <Animated.View testID="today" style={[StyleSheet.absoluteFill, filled]}>
        <DaySign sign="done" size={size} />
      </Animated.View>
    </View>
  );
}
