import { useState, type Ref } from "react";
import { StyleSheet, type View } from "react-native";
import { useLanguage, useT } from "../../../src/i18n";
import type { B1Text } from "../b1-text";
import { useGermanVoice } from "../speech";
import { useTheme } from "../theme";
import { Button } from "./button";
import { GermanText } from "./german-text";
import { ListenBox } from "./listen-box";
import { Paragraph } from "./paragraph";
import { Screen } from "./screen";
import { WholeWords } from "./text";

export type Sound = { isSlow: boolean; onSlow: (isSlow: boolean) => void };

/** The situation, and the text to read or to listen to. */
export function TextStart({
  text,
  sound,
  headingRef,
  onStart,
}: {
  text: B1Text;
  sound: Sound;
  headingRef: Ref<View>;
  onStart: () => void;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink } = useTheme();
  const [isHeard, setHeard] = useState(false);
  const isListening = text.kind === "listen";
  const isMissing = useGermanVoice() === null && isListening;

  return (
    <Screen
      bar={
        !isMissing && (
          <Button kind={isListening && !isHeard ? "normal" : "main"} onPress={onStart}>
            {t("pages.tip.start", { count: text.questions.length })}
          </Button>
        )
      }
    >
      <WholeWords
        ref={headingRef}
        inset={32}
        isLarge
        role="heading"
        style={[styles.title, { color: ink }]}
      >
        {text.title[language]}
      </WholeWords>
      <Paragraph>{text.situation[language]}</Paragraph>
      {isListening ? (
        <ListenBox {...sound} text={text} isMain={!isHeard} onPlay={() => setHeard(true)} />
      ) : (
        <GermanText text={text} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
});
