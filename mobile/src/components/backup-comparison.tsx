import { StyleSheet, useWindowDimensions, View } from "react-native";
import { deckStats } from "../../../src/b1/stats";
import { countAnswered } from "../../../src/citizenship/stats";
import { CARD_IDS } from "../../../src/content-facts";
import { useLanguage, useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { useTheme } from "../theme";
import { Text } from "./text";

// What the two sides need beside each other, so that no number and no word breaks.
const LONGEST_WORD = 76; // with normal text
const EDGES = 28; // padding and border of a side
const GAP = 12;
const AROUND = 76; // from the edges of the screen to the sides, in ConfirmDialog

/** What is on the phone and what is in the file, in numbers (D72). */
export function BackupComparison({
  own,
  backup,
  today,
}: {
  own: Progress;
  backup: { progress: Progress; savedAt: string };
  today: string;
}) {
  const t = useT();
  const language = useLanguage();
  const { width, fontScale } = useWindowDimensions();
  const needed = 2 * (LONGEST_WORD * fontScale + EDGES) + GAP;
  const isBeside = width - AROUND >= needed;
  const day = new Intl.DateTimeFormat(language === "en" ? "en-GB" : language, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(backup.savedAt));

  return (
    <View testID="sides" style={[styles.sides, isBeside && styles.beside]}>
      <Side
        name={t("pages.progress.backup.here")}
        day={t("pages.progress.backup.now")}
        progress={own}
        today={today}
        isBeside={isBeside}
      />
      <Side
        name={t("pages.progress.backup.inFile")}
        day={day}
        progress={backup.progress}
        today={today}
        isBeside={isBeside}
      />
    </View>
  );
}

function Side({
  name,
  day,
  progress,
  today,
  isBeside,
}: {
  name: string;
  day: string;
  progress: Progress;
  today: string;
  isBeside: boolean;
}) {
  const t = useT();
  const { card, line, ink, muted } = useTheme();
  const { known, learning } = deckStats(CARD_IDS, progress.cards, today);
  const numbers = {
    words: known + learning,
    answered: countAnswered(progress),
    exams: progress.attempts.length,
  };

  return (
    <View style={[styles.side, isBeside && styles.half, { backgroundColor: card, borderColor: line }]}>
      <Text style={[styles.text, styles.bold, { color: ink }]}>{name}</Text>
      <Text style={[styles.text, { color: muted }]}>{day}</Text>
      <View style={styles.numbers}>
        {(["words", "answered", "exams"] as const).map((key) => (
          <Text key={key} style={[styles.text, { color: ink }]}>
            <Text style={[styles.number, styles.bold]}>{numbers[key]}</Text>{" "}
            {t(`pages.progress.backup.${key}`, { count: numbers[key] })}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sides: { gap: GAP },
  beside: { flexDirection: "row" },
  side: { padding: 12, borderWidth: 2, borderRadius: 12 },
  half: { flex: 1 },
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  numbers: { marginTop: 8 },
  number: { fontSize: 20, lineHeight: 28 },
});
