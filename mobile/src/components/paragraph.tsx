import { StyleSheet } from "react-native";
import { useTheme } from "../theme";
import { WholeWords } from "./text";

/** A text on a screen that is only read. */
export function Paragraph({ language, children }: { language?: string; children: string }) {
  const { ink } = useTheme();

  return (
    <WholeWords inset={32} accessibilityLanguage={language} style={[styles.text, { color: ink }]}>
      {children}
    </WholeWords>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
});
