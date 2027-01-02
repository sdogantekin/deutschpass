import { StyleSheet, View } from "react-native";
import type { Mistake } from "../../../src/citizenship/attempt";
import { useT } from "../../../src/i18n";
import { BoxHeading } from "./box-heading";
import { QuestionDetails } from "./question-details";
import { QuestionView } from "./question-view";

/** Closed at first, because there can be 33. Open one to see the solution. */
export function MistakeList({
  heading,
  mistakes,
  total,
}: {
  heading: string;
  mistakes: Mistake[];
  total: number;
}) {
  const t = useT();
  if (mistakes.length === 0) return null;

  return (
    <View style={styles.list}>
      <BoxHeading>{`${heading} (${mistakes.length})`}</BoxHeading>
      {mistakes.map(({ question, position, chosen }) => (
        <QuestionDetails
          key={question.id}
          name={t("pages.exam.question", { number: position + 1 })}
          text={question.text.de}
        >
          <QuestionView
            question={question}
            label={t("question.position", { number: position + 1, total })}
            chosen={chosen}
          />
        </QuestionDetails>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
});
