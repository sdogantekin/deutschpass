import { StyleSheet, View } from "react-native";
import { tipProgress } from "../../../src/b1/tip-progress";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { openLesson, openLessons } from "../open";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { Box, IN_BOX } from "./box";
import { BoxHeading } from "./box-heading";
import { Button, SmallButton } from "./button";
import { NextLesson } from "./next-lesson";
import { ProgressBar } from "./progress-bar";
import { WholeWords } from "./text";

/** The mini lessons on the page German B1, with the next one to do. */
export function LessonsBox() {
  const t = useT();
  const language = useLanguage();
  const { ink } = useTheme();
  const { number, total, next } = tipProgress(useLearner().progress.tips);
  const toList = () => firstTap(openLessons);

  return (
    <Box>
      <BoxHeading inset={IN_BOX}>{t("pages.tips.heading")}</BoxHeading>
      {number > 0 ? (
        <>
          <WholeWords inset={IN_BOX} style={[styles.done, { color: ink }]}>
            {t("pages.tips.done", { number, total })}
          </WholeWords>
          <ProgressBar value={number} max={total} />
        </>
      ) : (
        <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
          {t("pages.tips.subtitle")}
        </WholeWords>
      )}
      {next ? (
        <>
          <NextLesson title={next.title[language]} isFirst={number === 0} inset={IN_BOX} />
          <View style={styles.button}>
            <Button onPress={() => firstTap(() => openLesson(next.slug))}>
              {t("pages.tips.start")}
            </Button>
          </View>
          <View style={styles.link}>
            <SmallButton onPress={toList}>{t("pages.tip.result.toList")}</SmallButton>
          </View>
        </>
      ) : (
        <View style={styles.button}>
          <Button onPress={toList}>{t("pages.tip.result.toList")}</Button>
        </View>
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  done: { fontSize: 18, lineHeight: 26, fontWeight: "700" },
  text: { fontSize: 16, lineHeight: 24 },
  button: { marginTop: 12 },
  link: { marginTop: 4, marginBottom: -4 },
});
