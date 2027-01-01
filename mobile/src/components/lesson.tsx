import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { Example, Tip } from "../../../src/b1/tip";
import {
  endOtherTipSession,
  startTipSession,
  useTipSession,
} from "../../../src/b1/tip-session";
import { FACTS } from "../../../src/content-facts";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { openDeck } from "../open";
import { useChangeAndFocus, useScroll } from "../scroll";
import { tint, useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { BoxHeading } from "./box-heading";
import { Button, TextButton } from "./button";
import { CopyButton } from "./copy-button";
import { DarkBox } from "./dark-box";
import { DoneSign } from "./done-sign";
import { LessonTable } from "./lesson-table";
import { MarkIcon } from "./mark-icon";
import { Screen } from "./screen";
import { WholeWords } from "./text";

const INSET = 68; // screen and box

/** The text of a mini lesson (D56). Its questions are on a screen of their own. */
export function Lesson({ tip }: { tip: Tip }) {
  const t = useT();
  const language = useLanguage();
  const { ink, darkBox } = useTheme();
  const { slug, title, trick, rules, mistake, phrases, decks, exercises } = tip;
  const session = useTipSession(slug);
  const isDone = !!useLearner().progress.tips[slug];
  const changeAndFocus = useChangeAndFocus();
  const phrasesHeading = useRef<View>(null);

  useEffect(() => endOtherTipSession(slug), [slug]);

  // After a round, the user comes back to read again from the top.
  const { toTop } = useScroll();
  const isOver = session?.position === exercises.length;
  useEffect(() => {
    if (isOver) toTop(false);
  }, [isOver, toTop]);

  function openQuestions() {
    if (!session) startTipSession(slug, exercises.length);
    router.navigate({ pathname: "/lesson/[slug]/questions", params: { slug } });
  }

  return (
    <Screen
      bar={
        <View style={styles.bar}>
          {isDone && <DoneSign />}
          <Button kind="main" onPress={() => firstTap(openQuestions)}>
            {session && !isOver
              ? t("pages.tip.continue", { number: session.position + 1 })
              : t("pages.tip.start", { count: exercises.length })}
          </Button>
        </View>
      }
    >
      <WholeWords inset={32} isLarge role="heading" style={[styles.title, { color: ink }]}>
        {title[language]}
      </WholeWords>
      <DarkBox>
        <WholeWords
          inset={72}
          role="heading"
          style={[styles.text, styles.bold, { color: darkBox.link }]}
        >
          {t("pages.tip.trick")}
        </WholeWords>
        <WholeWords
          inset={72}
          marks={{ color: darkBox.link }}
          style={[styles.trick, { color: darkBox.ink }]}
        >
          {trick[language]}
        </WholeWords>
      </DarkBox>
      {phrases && (
        <TextButton
          name={t("pages.tip.phrases")}
          onPress={() => changeAndFocus(() => {}, phrasesHeading)}
        >
          {`${t("pages.tip.phrases")} ↓`}
        </TextButton>
      )}
      {rules.map((rule, index) => (
        <Rule key={index} rule={rule} />
      ))}
      <Mistake mistake={mistake} />
      {phrases && (
        <View style={styles.part}>
          <BoxHeading ref={phrasesHeading}>{t("pages.tip.phrases")}</BoxHeading>
          {phrases.map((group, index) => (
            <View key={index} style={styles.group}>
              <WholeWords
                inset={32}
                marks={{}}
                role="heading"
                style={[styles.text, styles.bold, { color: ink }]}
              >
                {group.title[language]}
              </WholeWords>
              <Phrases items={group.items} />
            </View>
          ))}
        </View>
      )}
      {decks && (
        <View style={styles.part}>
          <BoxHeading>{t("pages.tip.decks")}</BoxHeading>
          <Decks ids={decks} />
        </View>
      )}
    </Screen>
  );
}

function Rule({ rule: { title, text, table, examples } }: { rule: Tip["rules"][number] }) {
  const language = useLanguage();
  const { ink, muted, card, line, gold } = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: card, borderColor: line }]}>
      <View style={styles.inBox}>
        <WholeWords inset={INSET} marks={{}} role="heading" style={[styles.name, { color: ink }]}>
          {title[language]}
        </WholeWords>
        <WholeWords inset={INSET} marks={{}} style={[styles.text, { color: ink }]}>
          {text[language]}
        </WholeWords>
      </View>
      {table && <LessonTable table={table} />}
      <View style={[styles.examples, { borderColor: line }]}>
        {examples.map((example) => (
          <View key={example.de}>
            <WholeWords
              inset={INSET}
              marks={{ backgroundColor: tint(gold, 0.25) }}
              accessibilityLanguage="de"
              style={[styles.german, { color: ink }]}
            >
              {example.de}
            </WholeWords>
            <WholeWords inset={INSET} marks={{}} style={[styles.text, { color: muted }]}>
              {example[language]}
            </WholeWords>
          </View>
        ))}
      </View>
    </View>
  );
}

function Mistake({ mistake }: { mistake: Tip["mistake"] }) {
  const t = useT();
  const language = useLanguage();
  const { ink, card, line, correct, wrong } = useTheme();

  return (
    <View style={styles.part}>
      <BoxHeading>{t("pages.tip.mistake")}</BoxHeading>
      <View style={[styles.box, styles.inBox, { backgroundColor: card, borderColor: line }]}>
        {(["wrong", "right"] as const).map((kind) => {
          const color = kind === "right" ? correct : wrong;
          return (
            <View key={kind}>
              <View style={styles.sign}>
                <MarkIcon isWrong={kind === "wrong"} color={color} />
                <WholeWords inset={INSET + 28} style={[styles.small, { color }]}>
                  {t(`pages.tip.${kind}`)}
                </WholeWords>
              </View>
              <WholeWords
                inset={INSET}
                marks={{ backgroundColor: tint(color, 0.2) }}
                accessibilityLanguage="de"
                style={[styles.german, { color: ink }]}
              >
                {mistake[kind]}
              </WholeWords>
            </View>
          );
        })}
        <WholeWords inset={INSET} marks={{}} style={[styles.text, { color: ink }]}>
          {mistake.why[language]}
        </WholeWords>
      </View>
    </View>
  );
}

function Phrases({ items }: { items: Example[] }) {
  const language = useLanguage();
  const { ink, muted, card, line } = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: card, borderColor: line }]}>
      {items.map((item, index) => (
        <View key={item.de} style={[styles.phrase, index > 0 && styles.line, { borderColor: line }]}>
          {/* With large text, the button moves below. */}
          <View style={styles.sentence}>
            <WholeWords
              inset={INSET}
              accessibilityLanguage="de"
              style={[styles.german, { color: ink }]}
            >
              {item.de}
            </WholeWords>
            <WholeWords inset={INSET} style={[styles.text, { color: muted }]}>
              {item[language]}
            </WholeWords>
          </View>
          <CopyButton text={item.de} />
        </View>
      ))}
    </View>
  );
}

function Decks({ ids }: { ids: string[] }) {
  const language = useLanguage();
  const { link, card, line } = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: card, borderColor: line }]}>
      {ids.map((id, index) => (
        <Pressable
          key={id}
          role="button"
          onPress={() => firstTap(() => openDeck(id))}
          style={({ pressed }) => [
            styles.deck,
            index > 0 && styles.line,
            { borderColor: line },
            pressed && styles.pressed,
          ]}
        >
          <WholeWords inset={INSET} style={[styles.text, styles.link, { color: link }]}>
            {FACTS.decks.find((deck) => deck.id === id)!.title[language]}
          </WholeWords>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 8 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  small: { fontSize: 14, lineHeight: 20, fontWeight: "700" },
  trick: { marginTop: 8, fontSize: 20, lineHeight: 28 },
  german: { fontSize: 18, lineHeight: 26 },
  name: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
  part: { gap: 12 },
  group: { gap: 8 },
  box: { overflow: "hidden", borderWidth: 2, borderRadius: 16 },
  inBox: { gap: 12, padding: 16 },
  examples: { gap: 16, padding: 16, borderTopWidth: 2 },
  sign: { flexDirection: "row", alignItems: "center", gap: 8 },
  line: { borderTopWidth: 2 },
  phrase: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 8,
    paddingLeft: 16,
    paddingRight: 4,
    paddingVertical: 12,
  },
  sentence: { flexGrow: 1, flexShrink: 1, flexBasis: 144, gap: 4 },
  deck: { minHeight: 48, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 8 },
  link: { fontWeight: "700", textDecorationLine: "underline" },
  pressed: { opacity: 0.6 },
});
