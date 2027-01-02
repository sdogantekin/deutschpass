import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
// eslint-disable-next-line no-restricted-imports -- nobody sees these texts
import { Text, View } from "react-native";
import { createStore } from "../../src/lib/store";

const LETTERS = [
  ..."abcdefghijklmnopqrstuvwxyzäöüßçğıéâîû",
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜÇĞİŞş",
  ..."0123456789.,:;!?()'\"“”„’…/-+=→%€\u2011",
];
const SIZE = 28;
const REPEATS = 10; // the phone rounds each width up
const MARGIN = 1.08; // on an iPhone, bold words at 14 and 16 are 3 to 7% wider than at SIZE
const UNKNOWN = 0.65; // of a letter that is not measured

/** The width of each bold letter, as a part of the text size. */
const store = createStore<Record<string, number>>({});

/**
 * Measures the letters of the font of this phone once, before the first screen is drawn.
 * Nobody sees it. After that, the width of every word is known without a second layout.
 */
export function LetterRuler() {
  const texts = useRef<Record<string, Text | null>>({});
  const isDone = Object.keys(useWidths()).length > 0;

  useLayoutEffect(() => {
    const widths: Record<string, number> = {};
    for (const [letter, text] of Object.entries(texts.current)) {
      text?.measure((_x, _y, width) => {
        if (width > 0) widths[letter] = width / REPEATS / SIZE;
        if (Object.keys(widths).length === LETTERS.length) store.set(widths);
      });
    }
  }, []);

  if (isDone) return null;
  return (
    <View
      aria-hidden
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={{ position: "absolute", width: 1000, alignItems: "flex-start", opacity: 0 }}
    >
      {LETTERS.map((letter) => (
        <Text
          key={letter}
          ref={(text) => void (texts.current[letter] = text)}
          allowFontScaling={false}
          style={{ fontSize: SIZE, fontWeight: "700" }}
        >
          {letter.repeat(REPEATS)}
        </Text>
      ))}
    </View>
  );
}

const useWidths = () => useSyncExternalStore(store.subscribe, store.get);

/** The width of a text in one line, if it is bold. */
export function useTextWidth(): (text: string, fontSize: number) => number {
  const widths = useWidths();
  return (text, fontSize) =>
    [...text].reduce((sum, letter) => sum + (widths[letter] ?? UNKNOWN), 0) * fontSize * MARGIN;
}
