import type { ReactNode, Ref } from "react";
import { StyleSheet, View } from "react-native";
import { tint, useTheme } from "../theme";
import { MarkIcon } from "./mark-icon";
import { WholeWords } from "./text";

/** The "inset" of a text in it. */
export const IN_RESULT = 68;

/** Right or wrong, and why. Its first line gets the focus, and the rest follows. */
export function ResultBox({
  ref,
  resultRef,
  isRight,
  result,
  children,
}: {
  ref: Ref<View>;
  resultRef: Ref<View>; // the first line
  isRight: boolean;
  result: string;
  children: ReactNode;
}) {
  const { correct, wrong } = useTheme();
  const color = isRight ? correct : wrong;

  return (
    <View ref={ref} style={[styles.box, { borderColor: color, backgroundColor: tint(color) }]}>
      <View ref={resultRef} accessible aria-label={result} style={styles.result}>
        <MarkIcon isWrong={!isRight} color={color} />
        <WholeWords inset={96} style={[styles.text, { color }]}>
          {result}
        </WholeWords>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 2, borderRadius: 16 },
  result: { flexDirection: "row", alignItems: "center", gap: 8 },
  text: { flexShrink: 1, fontSize: 18, lineHeight: 26, fontWeight: "700" },
});
