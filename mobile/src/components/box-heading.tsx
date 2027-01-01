import type { Ref } from "react";
import { StyleSheet, type View } from "react-native";
import { useTheme } from "../theme";
import { WholeWords } from "./text";

/** The name of a box or of a part of a screen, or the question of a dialog. */
export function BoxHeading({
  ref,
  inset = 32,
  children,
}: {
  ref?: Ref<View>;
  inset?: number;
  children: string;
}) {
  const { ink } = useTheme();

  return (
    <WholeWords
      ref={ref}
      inset={inset}
      role="heading"
      dynamicTypeRamp="title3"
      style={[styles.heading, { color: ink }]}
    >
      {children}
    </WholeWords>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
});
