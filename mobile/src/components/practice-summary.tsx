import type { Ref } from "react";
import type { View } from "react-native";
import { summaryOf, type PracticeSession } from "../../../src/citizenship/practice-session";
import type { Question } from "../../../src/citizenship/question";
import { useT } from "../../../src/i18n";
import { useOpenInTab } from "../open";
import { useReminderQuestion } from "../use-reminders";
import { BoxHeading } from "./box-heading";
import { Button } from "./button";
import { PlainRow, RowBox } from "./rows";
import { Screen } from "./screen";
import { ValueRows } from "./value-rows";

const ROWS = ["correct", "wrong", "unanswered"] as const;

export function PracticeSummary({
  catalog,
  session,
  headingRef,
  onRestart,
}: {
  catalog: Question[];
  session: PracticeSession;
  headingRef: Ref<View>;
  onRestart: () => void;
}) {
  const t = useT();
  useReminderQuestion();
  const openInTab = useOpenInTab();
  const summary = summaryOf(session, catalog);

  return (
    <Screen
      bar={
        <Button kind="main" onPress={onRestart}>
          {t("pages.practice.restart")}
        </Button>
      }
    >
      <BoxHeading ref={headingRef}>{t("pages.practice.summary.heading")}</BoxHeading>
      <ValueRows
        rows={ROWS.map((row) => ({
          label: t(`pages.practice.summary.${row}`),
          value: summary[row],
          countOf: session,
        }))}
      />
      {/* Review belongs to the tab, so this screen closes and review opens there. */}
      <RowBox>
        <PlainRow onPress={() => openInTab("/test/review")}>{t("pages.review.heading")}</PlainRow>
      </RowBox>
    </Screen>
  );
}
