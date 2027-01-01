import { useState, type ReactNode, type Ref } from "react";
import { StyleSheet, View } from "react-native";
import { praiseOf } from "../../../src/b1/praise";
import { useLanguage, useT } from "../../../src/i18n";
import { nextText, rightOption, wordsOf, type B1Text, type Word } from "../b1-text";
import { firstTap } from "../first-tap";
import { openNextText, useOpenInTab } from "../open";
import { useGermanVoice } from "../speech";
import { useTheme } from "../theme";
import { Box, IN_BOX } from "./box";
import { BoxHeading } from "./box-heading";
import { Button } from "./button";
import { CheckBox } from "./check-box";
import { GermanText } from "./german-text";
import { ListenBox } from "./listen-box";
import { MarkIcon } from "./mark-icon";
import { Proof } from "./proof";
import { PlainRow, RowBox } from "./rows";
import { ScoreBox } from "./score-box";
import { Screen } from "./screen";
import type { Sound } from "./text-start";
import { WholeWords } from "./text";

/** After the last question: the score, the whole text, and its words. */
export function TextResult({
  text,
  answers,
  sound,
  headingRef,
  onAgain,
}: {
  text: B1Text;
  answers: string[];
  sound: Sound;
  headingRef: Ref<View>;
  onAgain: () => void;
}) {
  const t = useT();
  const { ink, correct } = useTheme();
  const [isTranslated, setTranslated] = useState(false);
  const signs = text.questions.map((question, index) => rightOption(question) === answers[index]);
  const praise = praiseOf(signs.filter(Boolean).length, signs.length);
  const isFew = praise === "few";
  const next = nextText(text, useGermanVoice() !== null);

  const openInTab = useOpenInTab();
  const toList = () => openInTab("/b1/texts");
  const goOn = () => (next ? openNextText(next.slug) : toList());
  const again = t("pages.tip.result.again");
  const onward = t(next ? "app.texts.next" : "app.texts.toList");

  return (
    <Screen
      bar={
        <Button kind="main" onPress={() => firstTap(isFew ? onAgain : goOn)}>
          {isFew ? again : onward}
        </Button>
      }
    >
      <ScoreBox
        signs={signs}
        of={answers}
        headingRef={headingRef}
        praise={t(isFew ? "app.texts.few" : `pages.tip.result.${praise}`)}
      />
      <RowBox>
        <PlainRow onPress={isFew ? goOn : onAgain}>{isFew ? onward : again}</PlainRow>
        {next && (
          <PlainRow hasLine onPress={toList}>
            {t("app.texts.toList")}
          </PlainRow>
        )}
      </RowBox>
      <Part heading={t("app.texts.text")}>
        {text.kind === "listen" && <ListenBox {...sound} text={text} />}
        <CheckBox
          label={t("question.showTranslation")}
          checked={isTranslated}
          onPress={() => setTranslated(!isTranslated)}
        />
        <GermanText text={text} isTranslated={isTranslated} />
      </Part>
      {text.kind === "listen" && (
        <Part heading={t("app.texts.answers")}>
          <Box>
            <View style={styles.list}>
              {text.questions.map((question) => (
                <View key={question.id} style={styles.entry}>
                  <WholeWords
                    inset={IN_BOX}
                    accessibilityLanguage="de"
                    style={[styles.text, styles.bold, { color: ink }]}
                  >
                    {question.de}
                  </WholeWords>
                  <View style={styles.answer}>
                    <MarkIcon color={correct} />
                    <WholeWords
                      inset={IN_BOX + 28}
                      accessibilityLanguage="de"
                      style={[styles.text, styles.beside, { color: ink }]}
                    >
                      {rightOption(question)}
                    </WholeWords>
                  </View>
                  <Proof inset={IN_BOX}>{question.proof}</Proof>
                </View>
              ))}
            </View>
          </Box>
        </Part>
      )}
      <Part heading={t("app.texts.words")}>
        <Box>
          <View style={styles.list}>
            {wordsOf(text).map((word) => (
              <WordEntry key={word.de} word={word} />
            ))}
          </View>
        </Box>
      </Part>
    </Screen>
  );
}

function Part({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <View style={styles.part}>
      <BoxHeading>{heading}</BoxHeading>
      {children}
    </View>
  );
}

function WordEntry({ word }: { word: Word }) {
  const language = useLanguage();
  const { ink, muted } = useTheme();
  const { article, de, plural, forms } = word;
  const more = plural ? `die ${plural}` : forms;

  return (
    <View style={styles.entry}>
      <WholeWords
        inset={IN_BOX}
        accessibilityLanguage="de"
        style={[styles.text, styles.bold, { color: ink }]}
      >
        {article ? `${article} ${de}` : de}
      </WholeWords>
      {more && (
        <WholeWords
          inset={IN_BOX}
          accessibilityLanguage="de"
          style={[styles.text, { color: muted }]}
        >
          {more}
        </WholeWords>
      )}
      <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
        {word[language]}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  part: { gap: 12 },
  list: { gap: 12 },
  entry: { gap: 2 },
  text: { fontSize: 16, lineHeight: 24 },
  answer: { flexDirection: "row", alignItems: "center", gap: 8 },
  beside: { flexShrink: 1 },
  bold: { fontWeight: "700" },
});
