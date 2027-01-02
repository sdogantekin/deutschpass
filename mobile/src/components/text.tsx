import { createContext, useContext, type Ref } from "react";
import {
  StyleSheet,
  Text as SystemText,
  useWindowDimensions,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type View,
} from "react-native";
import { useTextWidth } from "../word-width";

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

const MIN_SCALE = 1.4;

/** What a box takes away from the width of everything in it. */
export const BoxInset = createContext(0);

/** An ending like "-ung" must not be parted from its hyphen, but "E-Mail" may. */
export const withEndings = (text: string) => text.replace(/(^|[\s([“"])-(?=\S)/g, "$1\u2011");

/**
 * Grows with the text size of the phone, but only until its longest word fills the line.
 * An iPhone would break the word anywhere. "inset": what is beside the text on the screen,
 * without the box of "BoxInset". "isLarge": a text that is large anyway, so it grows less,
 * or starts smaller, before a word would break. "maxScale": stops growing there. "marks":
 * the look of words in [brackets], which are always bold.
 */
export function WholeWords({
  inset,
  isLarge = false,
  maxScale = Infinity,
  marks,
  children,
  ...props
}: Omit<Props, "children"> & {
  inset: number;
  isLarge?: boolean;
  maxScale?: number;
  marks?: StyleProp<TextStyle>;
  children: string;
}) {
  const { width, fontScale } = useWindowDimensions();
  const boxInset = useContext(BoxInset);
  const { fontSize = 16, lineHeight } = StyleSheet.flatten(props.style) ?? {};
  const textWidth = useTextWidth();
  // A line can also end after "/" and "-".
  const words = (marks ? withoutMarks(withEndings(children)) : children).split(/\s+|(?<=[/-])/);
  const longest = Math.max(...words.map((word) => textWidth(word, fontSize)));
  const fitting = (width - inset - boxInset) / longest;
  const scale = Math.min(fontScale, maxScale, isLarge ? fitting : Math.max(fitting, MIN_SCALE));

  return (
    <Text
      android_hyphenationFrequency="full"
      // Not "maxFontSizeMultiplier": React Native remembers how high a text is, but not for
      // which limit, so the same text with another limit loses its last line.
      allowFontScaling={false}
      {...props}
      style={[
        props.style,
        { fontSize: fontSize * scale },
        lineHeight !== undefined && { lineHeight: lineHeight * scale },
      ]}
    >
      {marks
        ? // split() with one capture group puts the marks at the odd positions.
          withEndings(children)
            .split(/\[([^\]]*)\]/)
            .map((part, index) =>
              index % 2 === 1 ? (
                <Text key={index} style={[styles.mark, marks]}>
                  {part}
                </Text>
              ) : (
                part
              ),
            )
        : children}
    </Text>
  );
}

/** For a name that the screen reader reads. */
export const withoutMarks = (text: string) => text.replace(/[[\]]/g, "");

const styles = StyleSheet.create({
  mark: { fontWeight: "700" },
});
