import { StyleSheet } from "react-native";
import { useTheme } from "../theme";
import { WholeWords } from "./text";

/** The parts of a text that an answer comes from. */
export function Proof({ inset, children }: { inset: number; children: string[] }) {
  const { ink } = useTheme();

  return children.map((part) => (
    <WholeWords
      key={part}
      inset={inset}
      accessibilityLanguage="de"
      style={[styles.text, { color: ink }]}
    >
      {`„${part}“`}
    </WholeWords>
  ));
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24, fontStyle: "italic" },
});
