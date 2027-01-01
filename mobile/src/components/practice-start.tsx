import { useEffect, useRef, type Ref } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import {
  countPractice,
  emptyReason,
  FILTERS,
  ORDERS,
  SCOPES,
  type PracticeOptions,
} from "../../../src/citizenship/practice";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { useTheme } from "../theme";
import { Button } from "./button";
import { RadioGroup } from "./radio-group";
import { Screen } from "./screen";
import { SideBySide } from "./side-by-side";
import { StateLine } from "./state-line";
import { Text } from "./text";

export function PracticeStart({
  catalog,
  progress,
  options,
  onOptionsChange,
  headingRef,
  onStart,
}: {
  catalog: Question[];
  progress: Progress;
  options: PracticeOptions;
  onOptionsChange: (options: PracticeOptions) => void;
  headingRef: Ref<View>;
  onStart: () => void;
}) {
  const t = useT();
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

  return (
    <Screen
      bar={
        <SideBySide>
          <Text style={[styles.text, { color: ink }]}>{result}</Text>
          {count > 0 && (
            <Button kind="main" onPress={onStart}>
              {t("pages.practice.start")}
            </Button>
          )}
        </SideBySide>
      }
    >
      <RadioGroup
        legend={t("pages.practice.scope")}
        legendRef={headingRef}
        options={SCOPES.map((value) => ({ value, label: t(`pages.practice.scopes.${value}`) }))}
        value={scope}
        onChange={(value) => onOptionsChange({ ...options, scope: value })}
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
        onChange={(value) => onOptionsChange({ ...options, filter: value })}
      />
      <RadioGroup
        legend={t("pages.practice.order")}
        options={ORDERS.map((value) => ({ value, label: t(`pages.practice.orders.${value}`) }))}
        value={order}
        onChange={(value) => onOptionsChange({ ...options, order: value })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  state: { gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
});
