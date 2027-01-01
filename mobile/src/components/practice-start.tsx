import { router } from "expo-router";
import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import {
  countPractice,
  FIRST_OPTIONS,
  type PracticeOptions,
} from "../../../src/citizenship/practice";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { useTheme } from "../theme";
import { BoxHeading } from "./box-heading";
import { NameValue } from "./name-value";
import { IN_ROW, PlainRow, Row, ROW_SCALE, RowBox } from "./rows";
import { Screen } from "./screen";
import { StateLine } from "./state-line";
import { Text } from "./text";

const CHOICES = [
  { filter: "unseen", name: "app.practice.new" },
  { filter: "wrong", name: "pages.practice.filters.wrong" },
  { filter: "bookmarked", name: "pages.practice.filters.bookmarked" },
  { filter: "all", name: "app.practice.all" },
] as const;

/** Ready choices that start with a tap, and the way to the finer one (D81). */
export function PracticeStart({
  catalog,
  progress,
  headingRef,
  onStart,
}: {
  catalog: Question[];
  progress: Progress;
  headingRef: Ref<View>;
  onStart: (options: PracticeOptions) => void;
}) {
  const t = useT();
  const { muted } = useTheme();

  return (
    <Screen>
      <BoxHeading ref={headingRef}>{t("pages.practice.choose")}</BoxHeading>
      <RowBox>
        {CHOICES.map(({ filter, name }, index) => {
          const options = { ...FIRST_OPTIONS, filter };
          const count = countPractice(catalog, progress, options);
          return (
            <Row
              key={filter}
              hasLine={index > 0}
              disabled={count === 0}
              onPress={() => onStart(options)}
            >
              <NameValue
                name={t(name)}
                value={t("pages.home.mistakesCount", { count })}
                inset={IN_ROW}
                maxScale={ROW_SCALE}
                isMuted={count === 0}
              />
            </Row>
          );
        })}
      </RowBox>
      <RowBox>
        <PlainRow onPress={() => router.navigate("/practice-choice")}>
          {t("app.practice.detailed")}
        </PlainRow>
      </RowBox>
      {!progress.state && (
        <View style={styles.state}>
          <StateLine />
          <Text style={[styles.text, { color: muted }]}>{t("pages.practice.onlyGeneral")}</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  state: { gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
});
