import { createContext, useContext, type Ref } from "react";
import {
  StyleSheet,
  Text as SystemText,
  useWindowDimensions,
  type TextProps,
  type View,
} from "react-native";

// A text on the screen has the same functions as a view. Only their types differ.
type Props = TextProps & { ref?: Ref<View> };

/**
 * Every text of the app. When the text size of the phone changes, React Native draws a
 * text that is already there larger, but keeps its old height. So only the text itself
 * is replaced, and everything around it stays, also a running exercise.
 */
export function Text({ ref, ...props }: Props) {
  return (
    <SystemText
      key={useWindowDimensions().fontScale}
      ref={ref as Ref<SystemText>}
      {...props}
    />
  );
}

const LETTER = 0.55; // width of a bold letter, as a part of the text size
const MIN_SCALE = 1.4;

/** What a box takes away from the width of everything in it. */
export const BoxInset = createContext(0);

/**
 * Grows with the text size of the phone, but only until its longest word fills the line.
 * An iPhone would break the word anywhere. "inset": what is beside the text on the screen,
 * without the box of "BoxInset".
 */
export function WholeWords({
  inset,
  children,
  ...props
}: Omit<Props, "children"> & { inset: number; children: string }) {
  const { width } = useWindowDimensions();
  const boxInset = useContext(BoxInset);
  const { fontSize = 16 } = StyleSheet.flatten(props.style) ?? {};
  const letters = Math.max(...children.split(/[\s/-]+/).map((word) => word.length));
  const scale = (width - inset - boxInset) / (letters * fontSize * LETTER);

  return (
    <Text
      android_hyphenationFrequency="full"
      maxFontSizeMultiplier={Math.max(scale, MIN_SCALE)}
      {...props}
    >
      {children}
    </Text>
  );
}
