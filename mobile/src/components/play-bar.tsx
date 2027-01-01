import { useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useT } from "../../../src/i18n";
import { formatTime } from "../../../src/lib/format-time";
import { ALWAYS, isStill } from "../movement";
import { isScreenReaderOn } from "../screen-reader";
import { useTheme } from "../theme";
import { IN_BOX } from "./box";
import { SmallButton } from "./button";
import { WholeWords } from "./text";

const BAR = 6;
const KNOB = 20;
const SLOP = 8; // as for a card: then it is a drag, or the screen scrolls
const STEP = 10; // seconds, as the button says
const MOVE_MS = 250; // from one place to the next one, without a stop

/** "0:18" */
const shortTime = (seconds: number) => formatTime(seconds).replace(/^0/, "");

/**
 * Where a recording is, to drag or to tap, and a button for those who cannot. In seconds as the
 * user hears them. "children" stand beside the button. While it plays, a screen reader hears the place only after a change of its own.
 */
export function PlayBar({
  at,
  length,
  isPlaying,
  onSeek,
  children,
}: {
  at: number;
  length: number;
  isPlaying: boolean;
  onSeek: (at: number) => void;
  children: ReactNode;
}) {
  const t = useT();
  const { ink, link, line, muted } = useTheme();
  const width = useSharedValue(0);
  const [dragged, setDragged] = useState<number | null>(null);
  const whole = Math.round(length);
  const place = dragged ?? at;
  const isEnd = place >= length;
  const seconds = isEnd ? whole : Math.min(Math.floor(place), whole);
  const nameAt = (number: number) => t("app.voice.time", { at: number, length: whole });

  const percent = Math.round((isEnd ? 1 : place / length) * 1000) / 10;
  const isMoving = isPlaying && dragged === null;
  const shown = useSharedValue(percent);
  useEffect(() => {
    shown.set(
      isMoving && !isStill()
        ? withTiming(percent, { ...ALWAYS, duration: MOVE_MS, easing: Easing.linear })
        : percent,
    );
  }, [percent, isMoving, shown]);
  const filled = useAnimatedStyle(() => ({ width: `${shown.get()}%` }));
  const moved = useAnimatedStyle(() => ({ left: `${shown.get()}%` }));

  const placeOf = (x: number) => {
    "worklet";
    return Math.max(0, Math.min(1, (x - KNOB / 2) / (width.get() - KNOB))) * length;
  };
  function finish(next: number) {
    setDragged(null);
    onSeek(next);
  }
  const drag = Gesture.Pan()
    .withTestId("play bar")
    .activeOffsetX([-SLOP, SLOP])
    .failOffsetY([-SLOP, SLOP])
    .maxPointers(1)
    .onUpdate(({ x }) => scheduleOnRN(setDragged, placeOf(x)))
    .onEnd(({ x }, isDone) => {
      if (isDone) scheduleOnRN(finish, placeOf(x));
    })
    .onFinalize((_event, isDone) => {
      if (!isDone) scheduleOnRN(setDragged, null);
    });
  const tap = Gesture.Tap()
    .withTestId("play bar tap")
    .maxDistance(SLOP)
    .onEnd(({ x }, isDone) => {
      if (isDone) scheduleOnRN(finish, placeOf(x));
    });

  function move(by: number) {
    const next = Math.max(0, Math.min(length, Math.min(at, length) + by));
    onSeek(next);
    if (isPlaying && isScreenReaderOn()) {
      AccessibilityInfo.announceForAccessibility(nameAt(Math.round(next)));
    }
  }

  return (
    <View style={styles.part}>
      <GestureDetector gesture={Gesture.Exclusive(drag, tap)}>
        <View
          collapsable={false}
          accessible
          role="slider"
          aria-label={t("app.voice.place")}
          // Not undefined: then Android would forget the name too.
          aria-valuetext={isPlaying ? "" : nameAt(seconds)}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={({ nativeEvent }) =>
            move(nativeEvent.actionName === "increment" ? STEP : -STEP)
          }
          onLayout={({ nativeEvent }) => width.set(nativeEvent.layout.width)}
          style={styles.touch}
        >
          <View style={[styles.bar, { backgroundColor: line, borderColor: muted }]}>
            <Animated.View
              testID="play-bar-value"
              style={[styles.value, { backgroundColor: link }, filled]}
            />
            <Animated.View style={[styles.knob, { backgroundColor: link }, moved]} />
          </View>
        </View>
      </GestureDetector>
      <WholeWords
        inset={IN_BOX}
        aria-label={nameAt(seconds)}
        style={[styles.time, { color: ink }]}
      >
        {`${shortTime(seconds)} / ${shortTime(whole)}`}
      </WholeWords>
      <View style={styles.row}>
        <SmallButton name={t("app.voice.backName")} onPress={() => move(-STEP)}>
          {t("app.voice.back")}
        </SmallButton>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  part: { marginTop: 4 },
  touch: { height: 48, justifyContent: "center", paddingHorizontal: KNOB / 2 },
  bar: { height: BAR + 2, borderWidth: 1, borderRadius: BAR / 2 + 1 },
  value: { height: "100%", borderRadius: BAR / 2 },
  knob: {
    position: "absolute",
    top: (BAR - KNOB) / 2,
    width: KNOB,
    height: KNOB,
    marginLeft: -KNOB / 2,
    borderRadius: KNOB / 2,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 8,
  },
  time: { fontSize: 16, lineHeight: 24, fontVariant: ["tabular-nums"] },
});
