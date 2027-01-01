import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";
import { GENERAL_COUNT, isPassed, PASS_SCORE, STATE_COUNT } from "../../../src/citizenship/exam";
import { CHART_EXAMS } from "../../../src/citizenship/stats";
import { useLanguage, useT } from "../../../src/i18n";
import { formatDate } from "../../../src/lib/format-time";
import type { ExamAttempt } from "../../../src/progress";
import { ALWAYS, markShown, OPEN_MS, useIsNew, useOnceInFront } from "../movement";
import { tint, useTheme } from "../theme";
import { useTextWidth } from "../word-width";
import { IN_BOX } from "./box";
import { Text } from "./text";

const TOTAL = GENERAL_COUNT + STATE_COUNT;
const HEIGHT = 160;
const TEXT_SIZE = 14;
const LINE_HEIGHT = 18;
const MAX_SCALE = 2; // the chart has a fixed height, and the screen reader gets a text
const MIN_BAR = 20; // room for two digits, at the normal text size
const MAX_BAR = 48;
const GAP = 4;
const NARROW = 368; // all exams fit on a narrow screen too, as on the site
const RISE_MS = 600;
const CHART = "exam chart"; // it rises once
const heightOf = (score: number) => (score / TOTAL) * HEIGHT;

/**
 * The last exams, the oldest on the left. Passed bars are full and reach the line. With
 * large text, the oldest ones are only in the text for the screen reader.
 */
export function ExamChart({ attempts }: { attempts: ExamAttempt[] }) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const scale = Math.min(fontScale, MAX_SCALE);
  const pass = t("pages.progress.pass");
  const passWidth = Math.ceil(useTextWidth()(pass, TEXT_SIZE) * scale);

  const isNew = useIsNew(CHART);
  const rise = useSharedValue(isNew ? 0 : 1);
  useOnceInFront(() => {
    if (!isNew) return;
    markShown(CHART);
    const risen = withTiming(1, { ...ALWAYS, duration: RISE_MS, easing: Easing.out(Easing.cubic) });
    rise.set(withDelay(OPEN_MS, risen, ALWAYS.reduceMotion));
  });

  const last = attempts.slice(-CHART_EXAMS);
  const gap = width < NARROW ? GAP / 2 : GAP; // between the bars
  const room = width - IN_BOX - passWidth - 2 * GAP + gap;
  const fitting = Math.max(1, Math.floor(room / (MIN_BAR * scale + gap)));
  const shown = last.slice(-fitting);
  const barWidth = Math.min(MAX_BAR, Math.floor(room / shown.length) - gap);

  const spoken = last.map(({ startedAt, score }) =>
    t("pages.progress.exam", {
      date: formatDate(startedAt, language),
      score: t("pages.results.score", { score, total: TOTAL }),
      result: t(isPassed(score) ? "pages.results.passed" : "pages.results.failedShort"),
    }),
  );

  return (
    <View
      testID="exam-chart"
      accessible
      role="img"
      aria-label={spoken.join("\n")}
      style={[styles.chart, { gap, borderColor: muted }]}
    >
      {shown.map(({ startedAt, score }) => (
        <Bar
          key={startedAt}
          score={score}
          width={barWidth}
          textHeight={LINE_HEIGHT * scale}
          rise={rise}
        />
      ))}
      <View style={[styles.line, { right: passWidth + GAP }]}>
        <Svg width="100%" height={2}>
          <Line x1={0} y1={1} x2="100%" y2={1} stroke={ink} strokeWidth={2} strokeDasharray="5 4" />
        </Svg>
      </View>
      <Text
        maxFontSizeMultiplier={MAX_SCALE}
        style={[
          styles.text,
          styles.pass,
          // The line stands between the word and the number.
          { width: passWidth, bottom: heightOf(PASS_SCORE) - LINE_HEIGHT * scale, color: ink },
        ]}
      >
        {`${pass}\n${PASS_SCORE}`}
      </Text>
    </View>
  );
}

function Bar({
  score,
  width,
  textHeight,
  rise,
}: {
  score: number;
  width: number;
  textHeight: number;
  rise: SharedValue<number>; // from 0 to 1, out of the ground
}) {
  const { page, ink, correct, wrong } = useTheme();
  const passed = isPassed(score);
  const height = heightOf(score);
  const isAbove = height < textHeight + 4; // too low for the number

  const wholeHeight = isAbove ? height + textHeight : height;
  const risen = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - rise.get()) * wholeHeight }],
  }));

  return (
    <View style={[styles.place, { width }]}>
      <Animated.View testID="exam-bar" style={[styles.rising, risen]}>
        <View
          style={[
            styles.bar,
            { height },
            passed
              ? { borderColor: correct, backgroundColor: correct }
              : { borderColor: wrong, backgroundColor: tint(wrong) },
          ]}
        />
        <Text
          maxFontSizeMultiplier={MAX_SCALE}
          numberOfLines={1}
          style={[
            styles.text,
            styles.score,
            { bottom: isAbove ? height : 2, color: passed ? page : ink },
          ]}
        >
          {score}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    height: HEIGHT + 2,
    flexDirection: "row",
    marginVertical: 8,
    borderBottomWidth: 2,
  },
  place: { height: HEIGHT, overflow: "hidden" },
  rising: { height: "100%" },
  bar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  text: { fontSize: TEXT_SIZE, lineHeight: LINE_HEIGHT, fontWeight: "700" },
  score: { position: "absolute", left: 0, right: 0, textAlign: "center" },
  line: { position: "absolute", left: 0, bottom: heightOf(PASS_SCORE) - 1 },
  pass: { position: "absolute", right: 0 },
});
