import { Linking, Pressable, StyleSheet } from "react-native";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { WholeWords } from "./text";

/** Opens in another app of the phone: the browser, or the one for email. */
export function WebLink({
  url,
  language,
  isOneWord = false,
  children,
}: {
  url: string;
  language?: string;
  isOneWord?: boolean; // it grows only as far as it fits in one line
  children: string;
}) {
  const { link } = useTheme();

  return (
    <Pressable
      role="link"
      aria-label={children}
      accessibilityLanguage={language}
      onPress={() => firstTap(() => void Linking.openURL(url).catch(() => {}))}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <WholeWords inset={32} isLarge={isOneWord} style={[styles.text, { color: link }]}>
        {children}
      </WholeWords>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 48, justifyContent: "center" },
  text: { fontSize: 16, lineHeight: 24, textDecorationLine: "underline" },
  pressed: { opacity: 0.6 },
});
