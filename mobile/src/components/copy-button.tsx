import { setStringAsync } from "expo-clipboard";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useT } from "../../../src/i18n";
import { laterTap } from "../first-tap";
import { useTheme } from "../theme";
import { Text, WholeWords } from "./text";

const SHOW_COPIED_MS = 3000;

/** Copies a German sentence. Its parent is a wrapping row, so that the error gets its own. */
export function CopyButton({ text }: { text: string }) {
  const t = useT();
  const { link, correct, ink } = useTheme();
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const isCopied = result === "copied";
  const color = isCopied ? correct : link;

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setResult(null), SHOW_COPIED_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  async function copy() {
    const isDone = await setStringAsync(text).catch(() => false);
    setResult(isDone ? "copied" : "failed");
    AccessibilityInfo.announceForAccessibilityWithOptions(
      t(isDone ? "pages.tip.copied" : "app.copyFailed"),
      { queue: true },
    );
  }

  return (
    <>
      <Pressable
        role="button"
        accessibilityHint={text}
        onPress={() => laterTap(() => void copy())}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Svg width={20} height={20} viewBox="0 0 20 20">
          <Path
            d={isCopied ? "M3 11l5 5 9-12" : "M7 7h10v10H7zM4 13H3V3h10v1"}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
        <Text style={[styles.text, isCopied && styles.bold, { color }]}>
          {t(isCopied ? "pages.tip.copied" : "pages.tip.copy")}
        </Text>
      </Pressable>
      {result === "failed" && (
        <WholeWords inset={60} style={[styles.failed, { color: ink }]}>
          {t("app.copyFailed")}
        </WholeWords>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  // As wide as its longest text at the normal size, so that the sentence beside it stays.
  button: { minWidth: 88, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 4 },
  pressed: { opacity: 0.6 },
  text: { fontSize: 14, lineHeight: 20 },
  bold: { fontWeight: "700" },
  failed: { flexBasis: "100%", fontSize: 16, lineHeight: 24 },
});
