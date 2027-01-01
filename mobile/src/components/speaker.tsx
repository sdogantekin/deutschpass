import { Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import type { ReactNode } from "react";
import { useT } from "../../../src/i18n";
import { laterTap } from "../first-tap";
import { play, silence, useGermanVoice, useIsPlaying } from "../speech";
import { tint, useTheme } from "../theme";
import { LineIcon } from "./tab-icon";
import { withoutMarks } from "./text";

const SIZE = 48;
const GAP = 4;
const MIN_WIDTH = 160; // of the text beside it, at the normal text size

/** A loudspeaker, for LineIcon. */
export const LISTEN =
  "M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9.3a4 4 0 0 1 0 5.4M18 6.8a7.5 7.5 0 0 1 0 10.4";
const STOP = "M6.5 6.5h11v11h-11z";

/**
 * Reads a German text of a card, and stops with the next tap. Its gesture is inside the one of
 * the card, so a tap here does not turn the card, but a drag still moves it.
 */
function Speaker({ id, children }: { id: string; children: string }) {
  const t = useT();
  const { link } = useTheme();
  const isPlaying = useIsPlaying(id);
  const text = withoutMarks(children);
  const toggle = () => laterTap(() => (isPlaying ? silence() : play(id, text)));

  const tap = Gesture.Tap()
    .withTestId(`speaker ${id}`)
    .onEnd((_event, isDone) => {
      if (isDone) scheduleOnRN(toggle);
    });

  return (
    <GestureDetector gesture={tap}>
      <View
        collapsable={false}
        accessible
        role="button"
        aria-label={`${t(isPlaying ? "app.voice.stop" : "app.voice.listen")}: ${text}`}
        // The double tap of VoiceOver and of TalkBack.
        onAccessibilityTap={toggle}
        accessibilityActions={Platform.OS === "android" ? [{ name: "activate" }] : undefined}
        onAccessibilityAction={toggle}
        style={styles.button}
      >
        <View style={[styles.ground, { backgroundColor: tint(link) }]}>
          <LineIcon path={isPlaying ? STOP : LISTEN} color={link} />
        </View>
      </View>
    </GestureDetector>
  );
}

/**
 * A German text with its speaker beside it, or below it if there is no room. "isWord": short and
 * large, so the speaker moves before the text gets smaller or a line more.
 */
export function WithSpeaker({
  id,
  text,
  inset,
  isWord = false,
  isCentered = false,
  children,
}: {
  id: string;
  text: string; // with or without [brackets], which are not read
  inset: number;
  isWord?: boolean;
  isCentered?: boolean;
  children: (inset: number) => ReactNode;
}) {
  const { width, fontScale } = useWindowDimensions();
  if (!useGermanVoice()) return children(inset);
  const room = SIZE + GAP;
  const isBeside = !isWord && width - inset - room >= MIN_WIDTH * fontScale;

  return (
    <View
      style={[
        (isBeside || isWord) && styles.beside,
        isWord && styles.wraps,
        isCentered && styles.centered,
      ]}
    >
      <View style={isWord ? styles.word : isBeside && styles.text}>
        {children(isBeside ? inset + room : inset)}
      </View>
      <Speaker id={id}>{text}</Speaker>
    </View>
  );
}

const styles = StyleSheet.create({
  beside: { flexDirection: "row", alignItems: "center", columnGap: GAP },
  wraps: { flexWrap: "wrap" },
  centered: { justifyContent: "center" },
  word: { flexShrink: 1 },
  text: { flex: 1 },
  button: { width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" },
  ground: { padding: 8, borderRadius: 12 },
});
