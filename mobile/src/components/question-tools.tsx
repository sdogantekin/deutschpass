import { useNavigation } from "expo-router";
import { useLayoutEffect, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { toggleBookmark } from "../../../src/citizenship/actions";
import type { Question } from "../../../src/citizenship/question";
import { hasTranslation } from "../../../src/citizenship/translation";
import { useLanguage, useT } from "../../../src/i18n";
import { useProgress } from "../../../src/progress";
import { laterTap } from "../first-tap";
import { useTheme } from "../theme";
import { useTranslation } from "../use-translation";

/**
 * Puts the translation, and with "canSave" the saving of the question, into the top bar of the
 * screen, as long as it is there (D81).
 */
export function QuestionTools({
  question,
  canSave = false,
}: {
  question: Question;
  canSave?: boolean;
}) {
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.tools}>
          <TranslationToggle question={question} />
          {canSave && <SaveToggle questionId={question.id} />}
        </View>
      ),
    });
    return () => navigation.setOptions({ headerRight: undefined });
  }, [navigation, question, canSave]);

  return null;
}

function TranslationToggle({ question }: { question: Question }) {
  const t = useT();
  const language = useLanguage();
  const { link, page } = useTheme();
  const { translateTo, toggleTranslation } = useTranslation();
  if (!hasTranslation(question, language)) return null;
  const isOn = !!translateTo;

  return (
    <Toggle name={t("app.translation")} isOn={isOn} onPress={toggleTranslation}>
      <Rect x={1} y={1} width={26} height={26} rx={6} stroke={link} fill={isOn ? link : "none"} />
      <Path
        // A sign of another script, and a letter.
        d="M5 8h9M9.5 6v2M12 8c-.8 3-3 5.5-6.5 7M7 8c.8 2.8 2.8 5 5.5 6.3M13.5 22l4.2-10 4.3 10M15 18.7h5.5"
        fill="none"
        stroke={isOn ? page : link}
      />
    </Toggle>
  );
}

function SaveToggle({ questionId }: { questionId: string }) {
  const t = useT();
  const { link } = useTheme();
  const isOn = !!useProgress()?.progress.bookmarks.includes(questionId);

  return (
    <Toggle name={t("question.bookmark")} isOn={isOn} onPress={() => toggleBookmark(questionId)}>
      <Path d="M7 3h14v22l-7-5.5L7 25z" stroke={link} fill={isOn ? link : "none"} />
    </Toggle>
  );
}

/** An icon, filled when it is on. */
function Toggle({
  name,
  isOn,
  onPress,
  children,
}: {
  name: string;
  isOn: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={isOn}
      aria-label={name}
      onPress={() => laterTap(onPress)}
      style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
    >
      <Svg
        width={28}
        height={28}
        viewBox="0 0 28 28"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tools: { flexDirection: "row" },
  toggle: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.6 },
});
