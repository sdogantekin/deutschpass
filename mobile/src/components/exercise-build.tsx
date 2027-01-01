import { useEffect, useRef, useState, type RefObject } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View } from "react-native";
import type { Exercise } from "../../../src/b1/tip";
import { endMarkOf, isRight, placedParts, shownParts } from "../../../src/b1/tip-answer";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { Text, WholeWords } from "./text";
import { CornerMark, TILE_INSET, TILES } from "./tiles";

type Build = Extract<Exercise, { kind: "build" }>;

/** Parts to put in order. A tap on a placed part takes it back. */
export function SentenceBuilder({
  exercise,
  tiles,
  placed,
  checkRef,
  onPlace,
  onTakeBack,
}: {
  exercise: Build;
  tiles: string[];
  placed: number[]; // indexes of tiles
  checkRef: RefObject<View | null>;
  onPlace: (tile: number) => void;
  onTakeBack: (tile: number) => void;
}) {
  const t = useT();
  const { ink, muted, card, line } = useTheme();
  const [height, setHeight] = useState<number>(); // that the sentence will need
  const pool = useRef<(View | null)[]>([]);
  const shown = shownParts(exercise, placed.map((tile) => tiles[tile]));

  // The used button is gone, so the focus moves to the next thing to do.
  const before = useRef(placed);
  useEffect(() => {
    const last = before.current;
    if (last === placed) return;
    before.current = placed;
    const isPlaced = placed.length > last.length;
    const takenBack = last.find((tile) => !placed.includes(tile));
    const next = isPlaced ? pool.current.find((tile) => tile) : pool.current[takenBack!];
    AccessibilityInfo.sendAccessibilityEvent((next ?? checkRef.current)!, "focus");
    AccessibilityInfo.announceForAccessibilityWithOptions(
      isPlaced
        ? t("pages.tip.exercise.placed", { word: shown.at(-1), number: placed.length })
        : t("pages.tip.exercise.takenBack", { word: tiles[takenBack!] }),
      { queue: true },
    );
  }, [placed, shown, tiles, checkRef, t]);

  return (
    <>
      <View style={[styles.sentence, { borderColor: line }]}>
        {/* Not visible. It measures the height of the whole sentence, so that nothing moves. */}
        <View
          aria-hidden
          pointerEvents="none"
          onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
          style={[TILES.row, styles.measure]}
        >
          {tiles.map((tile, index) => (
            <Tile key={index}>{tile}</Tile>
          ))}
          <EndMark exercise={exercise} />
        </View>
        <View
          role="list"
          aria-label={t("pages.tip.exercise.sentence")}
          style={[TILES.row, styles.top, { minHeight: height }]}
        >
          {placed.map((tile, index) => (
            <Pressable
              key={tile}
              role="button"
              aria-label={shown[index]}
              accessibilityHint={t("pages.tip.exercise.place", { number: index + 1 })}
              accessibilityLanguage="de"
              onPress={() => onTakeBack(tile)}
              style={[TILES.tile, { backgroundColor: card, borderColor: ink }]}
            >
              <WholeWords inset={TILE_INSET} style={[TILES.text, { color: ink }]}>
                {shown[index]}
              </WholeWords>
            </Pressable>
          ))}
          {tiles.slice(placed.length).map((_, index) => (
            <View
              key={index}
              aria-hidden
              style={[TILES.tile, styles.empty, { borderColor: muted }]}
            />
          ))}
          <EndMark exercise={exercise} />
        </View>
      </View>
      <View role="list" aria-label={t("pages.tip.exercise.words")} style={TILES.row}>
        {tiles.map((tile, index) =>
          // A placed part leaves its place empty, so that the others do not move.
          placed.includes(index) ? (
            <View key={index} aria-hidden style={styles.hidden}>
              <Tile>{tile}</Tile>
            </View>
          ) : (
            <Pressable
              key={index}
              ref={(view) => void (pool.current[index] = view)}
              role="button"
              accessibilityLanguage="de"
              onPress={() => onPlace(index)}
              style={({ pressed }) => [
                TILES.tile,
                { backgroundColor: card, borderColor: pressed ? ink : muted },
              ]}
            >
              <WholeWords inset={TILE_INSET} style={[TILES.text, { color: ink }]}>
                {tile}
              </WholeWords>
            </Pressable>
          ),
        )}
      </View>
    </>
  );
}

/** The user's sentence, after the answer. */
export function BuiltSentence({ exercise, answer }: { exercise: Build; answer: string }) {
  const { correct, wrong } = useTheme();
  const right = isRight(exercise, answer);
  const parts = shownParts(exercise, placedParts(answer));

  return (
    <View
      accessible
      aria-label={parts.join(" ") + endMarkOf(exercise)}
      accessibilityLanguage="de"
      style={[styles.sentence, { borderColor: right ? correct : wrong }]}
    >
      <View style={TILES.row}>
        {parts.map((part, index) => (
          <Tile key={index}>{part}</Tile>
        ))}
        <EndMark exercise={exercise} />
      </View>
      <CornerMark isRight={right} />
    </View>
  );
}

/** A part that cannot be tapped. */
function Tile({ children }: { children: string }) {
  const { ink, card, line } = useTheme();

  return (
    <View style={[TILES.tile, { backgroundColor: card, borderColor: line }]}>
      <WholeWords inset={TILE_INSET} style={[TILES.text, { color: ink }]}>
        {children}
      </WholeWords>
    </View>
  );
}

function EndMark({ exercise }: { exercise: Build }) {
  const { ink } = useTheme();
  return <Text style={[styles.end, { color: ink }]}>{endMarkOf(exercise)}</Text>;
}

const styles = StyleSheet.create({
  sentence: { padding: 8, borderWidth: 2, borderRadius: 16 },
  measure: { position: "absolute", top: 8, left: 8, right: 8, opacity: 0 },
  top: { alignContent: "flex-start" },
  empty: { borderStyle: "dashed" },
  hidden: { opacity: 0 },
  end: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
});
