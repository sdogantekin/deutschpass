import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import {
  countPractice,
  emptyReason,
  FILTERS,
  FIRST_OPTIONS,
  ORDERS,
  SCOPES,
  selectPractice,
  type PracticeOptions,
} from "../../../src/citizenship/practice";
import { startPracticeSession } from "../../../src/citizenship/practice-session";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { Button } from "./button";
import { RadioGroup } from "./radio-group";
import { Screen } from "./screen";
import { SideBySide } from "./side-by-side";
import { StateLine } from "./state-line";
import { Text } from "./text";

// In memory, so that the next practice starts with the options of the last one.
let lastOptions = FIRST_OPTIONS;

/** Questions, filter, and order of a practice, each to choose on its own (D81). */
export function PracticeChoice({ catalog, progress }: { catalog: Question[]; progress: Progress }) {
  const t = useT();
  const [options, setOptions] = useState<PracticeOptions>(lastOptions);
  const { ink, muted } = useTheme();
  const { scope, filter, order } = options;
  const count = countPractice(catalog, progress, options);
  const result =
    count > 0
      ? t("pages.practice.count", { number: count })
      : t(`pages.practice.empty.${emptyReason(options, progress.state)}`);

  // Read out after a change of the options.
  const lastResult = useRef(result);
  useEffect(() => {
    if (lastResult.current === result) return;
    lastResult.current = result;
    AccessibilityInfo.announceForAccessibilityWithOptions(result, { queue: true });
  }, [result]);

  function handleStart() {
    lastOptions = options;
    startPracticeSession(
      selectPractice(catalog, progress, options, Math.random),
      progress.state,
    );
    router.dismissTo("/practice");
  }

  return (
    <Screen
      bar={
        <SideBySide>
          <Text style={[styles.text, { color: ink }]}>{result}</Text>
          {count > 0 && (
            <Button kind="main" onPress={() => firstTap(handleStart)}>
              {t("pages.practice.start")}
            </Button>
          )}
        </SideBySide>
      }
    >
      <RadioGroup
        legend={t("pages.practice.scope")}
        options={SCOPES.map((value) => ({ value, label: t(`pages.practice.scopes.${value}`) }))}
        value={scope}
        onChange={(value) => setOptions({ ...options, scope: value })}
      />
      {scope !== "general" && (
        <View style={styles.state}>
          <StateLine />
          {scope === "mixed" && !progress.state && (
            <Text style={[styles.text, { color: muted }]}>{t("pages.practice.onlyGeneral")}</Text>
          )}
        </View>
      )}
      <RadioGroup
        legend={t("pages.practice.filter")}
        options={FILTERS.map((value) => ({ value, label: t(`pages.practice.filters.${value}`) }))}
        value={filter}
        onChange={(value) => setOptions({ ...options, filter: value })}
      />
      <RadioGroup
        legend={t("pages.practice.order")}
        options={ORDERS.map((value) => ({ value, label: t(`pages.practice.orders.${value}`) }))}
        value={order}
        onChange={(value) => setOptions({ ...options, order: value })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  state: { gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
});
