import { Pressable, StyleSheet, View } from "react-native";
import { TIP_GROUPS } from "../../../src/b1/tip";
import { tipProgress } from "../../../src/b1/tip-progress";
import { FACTS, type TipSummary } from "../../../src/content-facts";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { openLesson } from "../open";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { BoxHeading } from "./box-heading";
import { MarkIcon } from "./mark-icon";
import { ProgressBar } from "./progress-bar";
import { Screen } from "./screen";
import { WholeWords, withoutMarks } from "./text";

/** All mini lessons in their groups, and which ones are done. */
export function Lessons() {
  const t = useT();
  const { ink, muted, card, line } = useTheme();
  const done = useLearner().progress.tips;
  const { number, total } = tipProgress(done);

  return (
    <Screen>
      {number > 0 ? (
        <View style={styles.done}>
          <WholeWords inset={32} style={[styles.text, { color: ink }]}>
            {t("pages.tips.done", { number, total })}
          </WholeWords>
          <ProgressBar value={number} max={total} />
        </View>
      ) : (
        <WholeWords inset={32} style={[styles.text, { color: muted }]}>
          {t("pages.tips.subtitle")}
        </WholeWords>
      )}
      {TIP_GROUPS.map((group) => {
        const tips = FACTS.tips.filter((tip) => tip.group === group);
        if (tips.length === 0) return null;
        return (
          <View key={group} style={styles.group}>
            <BoxHeading>{t(`pages.tips.groups.${group}`)}</BoxHeading>
            <View style={[styles.list, { backgroundColor: card, borderColor: line }]}>
              {tips.map((tip, index) => (
                <Row key={tip.slug} tip={tip} isDone={!!done[tip.slug]} hasLine={index > 0} />
              ))}
            </View>
          </View>
        );
      })}
    </Screen>
  );
}

function Row({
  tip: { slug, title, description },
  isDone,
  hasLine,
}: {
  tip: TipSummary;
  isDone: boolean;
  hasLine: boolean; // above
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, link, line, correct } = useTheme();
  const name = [title[language], isDone && t("pages.tip.done"), description[language]];

  return (
    <Pressable
      role="button"
      aria-label={withoutMarks(name.filter(Boolean).join(", "))}
      onPress={() => firstTap(() => openLesson(slug))}
      style={({ pressed }) => [
        styles.row,
        hasLine && { borderTopWidth: 2, borderColor: line },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.title}>
        <WholeWords inset={108} style={[styles.text, styles.name, { color: link }]}>
          {title[language]}
        </WholeWords>
        {isDone && (
          <View testID={`done-${slug}`}>
            <MarkIcon color={correct} />
          </View>
        )}
      </View>
      <WholeWords inset={76} marks={{}} style={[styles.text, { color: ink }]}>
        {description[language]}
      </WholeWords>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  done: { gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
  group: { gap: 12 },
  list: { borderWidth: 2, borderRadius: 16 },
  row: { gap: 4, paddingHorizontal: 20, paddingVertical: 12 },
  title: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 12,
  },
  name: { flexShrink: 1, fontWeight: "700", textDecorationLine: "underline" },
  pressed: { opacity: 0.6 },
});
