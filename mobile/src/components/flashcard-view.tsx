import type { Ref } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { Card } from "../../../src/b1/card";
import { useLanguage, useT } from "../../../src/i18n";
import type { Language } from "../../../src/i18n/language";
import { useTheme } from "../theme";
import { Motion } from "./motion";
import { Text, WholeWords } from "./text";

const INSET = 68; // screen and card
const EXAMPLES = { tr: "exampleTr", en: "exampleEn" } as const;

/** One card (D38, D63). The back also shows the German side. */
export function FlashcardView({
  card,
  deckTitle,
  isRepeat,
  flipped,
  onPress,
  cardRef,
  headingRef,
  backRef,
}: {
  card: Card;
  deckTitle: string | undefined; // only in a mixed session
  isRepeat: boolean; // the text above the card says it too, for screen readers
  flipped: boolean;
  onPress: () => void; // only an extra: the button below does the same
  cardRef: Ref<View>;
  headingRef: Ref<View>; // the German word, to move the focus to a new card (D35)
  backRef: Ref<View>; // the meaning
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted, line, card: ground } = useTheme();
  const small = [styles.small, { color: muted }];

  return (
    // As high as the screen allows, so that the buttons stay in place.
    <Motion kind="turn" isOn={flipped} style={styles.fill}>
      <Pressable
        ref={cardRef}
        accessible={false}
        focusable={false} // else TalkBack takes the whole card as one element
        disabled={flipped}
        onPress={onPress}
        style={[styles.card, { backgroundColor: ground, borderColor: line }]}
      >
        <View style={styles.labels}>
          {/* "Other" would say nothing. */}
          {card.pos !== "other" && (
            <View style={[styles.pos, { borderColor: muted }]}>
              <Text style={small}>{t(`pages.deck.pos.${card.pos}`)}</Text>
            </View>
          )}
          {deckTitle && (
            <WholeWords inset={INSET} style={small}>
              {deckTitle}
            </WholeWords>
          )}
          {isRepeat && (
            <View aria-hidden style={styles.repeat}>
              <WholeWords inset={INSET} style={small}>
                {t("pages.deck.repeat")}
              </WholeWords>
            </View>
          )}
        </View>
        <GermanSide card={card} flipped={flipped} headingRef={headingRef} />
        {flipped && (
          <View style={[styles.back, { borderColor: line }]}>
            <WholeWords
              ref={backRef}
              inset={INSET}
              isLarge
              role="heading"
              accessibilityLanguage={language}
              aria-label={`${t("pages.deck.meaning")}: ${card[language]}`}
              style={[styles.meaning, { color: ink }]}
            >
              {card[language]}
            </WholeWords>
            <Example marked={card.exampleMarked} language={language}>
              {card[EXAMPLES[language]]}
            </Example>
            <Example marked={card.second.marked} language={language}>
              {card.second[language]}
            </Example>
          </View>
        )}
      </Pressable>
    </Motion>
  );
}

/** The word with its forms. The past forms are only on the back, with their German names. */
function GermanSide({
  card: { article, de, plural, only, feminine, forms },
  flipped,
  headingRef,
}: {
  card: Card;
  flipped: boolean;
  headingRef: Ref<View>;
}) {
  const t = useT();
  const { ink, muted } = useTheme();
  const [preterite, perfect] = forms?.split(", ") ?? [];
  const word = [styles.word, !flipped && styles.centered, { color: ink }];

  return (
    <View style={!flipped && styles.front}>
      <WholeWords
        ref={headingRef}
        inset={INSET}
        isLarge
        role="heading"
        accessibilityLanguage="de"
        style={word}
      >
        {article ? `${article} ${de}` : de}
      </WholeWords>
      {feminine && (
        <WholeWords inset={INSET} isLarge accessibilityLanguage="de" style={word}>
          {`die ${feminine}`}
        </WholeWords>
      )}
      {plural && (
        <WordForm label={t("pages.deck.plural")} isCentered={!flipped}>
          {`die ${plural}`}
        </WordForm>
      )}
      {only && (
        <WholeWords
          inset={INSET}
          style={[styles.small, !flipped && styles.centered, { color: muted }]}
        >
          {t(`pages.deck.only.${only}`)}
        </WholeWords>
      )}
      {flipped && preterite && (
        <WordForm label={t("pages.deck.forms.preterite")} isGerman>
          {preterite}
        </WordForm>
      )}
      {flipped && perfect && (
        <WordForm label={t("pages.deck.forms.perfect")} isGerman>
          {perfect}
        </WordForm>
      )}
    </View>
  );
}

/** Another German form of the word, after a small label. */
function WordForm({
  label,
  isGerman = false,
  isCentered = false,
  children,
}: {
  label: string;
  isGerman?: boolean; // the label
  isCentered?: boolean;
  children: string;
}) {
  const { ink, muted } = useTheme();

  return (
    <View style={[styles.form, isCentered && styles.formCentered]}>
      <Text
        accessibilityLanguage={isGerman ? "de" : undefined}
        style={[styles.small, { color: muted }]}
      >
        {label}
      </Text>
      <WholeWords inset={INSET} accessibilityLanguage="de" style={[styles.text, { color: ink }]}>
        {children}
      </WholeWords>
    </View>
  );
}

/** The word of the card is bold and gold (D44, D65). */
function Example({
  marked,
  language,
  children,
}: {
  marked: string;
  language: Language;
  children: string; // the translation
}) {
  const { ink, muted, goldInk } = useTheme();

  return (
    <View style={styles.example}>
      <WholeWords
        inset={INSET}
        marks={{ color: goldInk }}
        accessibilityLanguage="de"
        style={[styles.text, { color: ink }]}
      >
        {marked}
      </WholeWords>
      <WholeWords
        inset={INSET}
        accessibilityLanguage={language}
        style={[styles.small, { color: muted }]}
      >
        {children}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flexGrow: 1 },
  card: { flexGrow: 1, gap: 12, padding: 16, borderWidth: 2, borderRadius: 16 },
  labels: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 8, rowGap: 4 },
  pos: { paddingHorizontal: 8, borderWidth: 1, borderRadius: 16 },
  repeat: { marginLeft: "auto" },
  front: { flexGrow: 1, justifyContent: "center" },
  centered: { textAlign: "center" },
  word: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
  form: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 12, marginTop: 4 },
  formCentered: { justifyContent: "center" },
  text: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
  back: { gap: 12, paddingTop: 12, borderTopWidth: 1 },
  meaning: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
  example: { gap: 2 },
});
