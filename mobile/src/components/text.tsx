import { Text as SystemText, useWindowDimensions, type TextProps } from "react-native";

/**
 * Every text of the app. When the text size of the phone changes, React Native draws a
 * text that is already there larger, but keeps its old height. So only the text itself
 * is replaced, and everything around it stays, also a running exercise.
 */
export function Text(props: TextProps) {
  return <SystemText key={useWindowDimensions().fontScale} {...props} />;
}
