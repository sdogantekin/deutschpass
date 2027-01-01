import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useT } from "../../../src/i18n";
import { formatTime } from "../../../src/lib/format-time";
import { ALWAYS, isStill } from "../movement";
import { useExpectedLength, usePlayTime } from "../speech";
import { useTheme } from "../theme";
import { IN_BOX } from "./box";
import { WholeWords } from "./text";

const MOVE_MS = 250; // from one time to the next one, without a stop

/** "0:18" */
const shortTime = (seconds: number) => formatTime(seconds).replace(/^0/, "");

/**
 * How long a text to listen to is, and where the voice is in it. Without a knob, because nobody
 * can move it. A screen reader hears only the length.
 */
export function ListenTime({ id, text, isSlow }: { id: string; text: string; isSlow: boolean }) {
  const t = useT();
  const { ink, link, line } = useTheme();
  const time = usePlayTime(id);
  const expected = useExpectedLength(text, isSlow);
  const about = Math.max(Math.round(expected / 5000) * 5, 5);

  const length = Math.round((time?.length ?? 0) / 1000);
  const isEnd = time?.passed === time?.length;
  const passed = isEnd ? length : Math.floor((time?.passed ?? 0) / 1000);
  const part = !time ? 0 : isEnd ? 1 : time.passed / time.length;
  const percent = Math.round(part * 1000) / 10;

  const shown = useSharedValue(percent);
  useEffect(() => {
    shown.set(
      isStill() || percent === 0
        ? percent
        : withTiming(percent, { ...ALWAYS, duration: MOVE_MS, easing: Easing.linear }),
    );
  }, [percent, shown]);
  const filled = useAnimatedStyle(() => ({ width: `${shown.get()}%` }));

  return (
    <View accessible aria-label={t("app.voice.lengthName", { seconds: about })} style={styles.time}>
      <View style={[styles.bar, { backgroundColor: line }]}>
        <Animated.View testID="time-bar" style={[styles.part, { backgroundColor: link }, filled]} />
      </View>
      <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
        {time
          ? `${shortTime(passed)} / ${shortTime(length)}`
          : t("app.voice.length", { seconds: about })}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  time: { marginTop: 12, gap: 4 },
  bar: { height: 6, overflow: "hidden", borderRadius: 3 },
  part: { height: "100%" },
  text: { fontSize: 16, lineHeight: 24, fontVariant: ["tabular-nums"] },
});
