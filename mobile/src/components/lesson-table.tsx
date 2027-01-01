import { useState } from "react";
import { Animated, StyleSheet, useWindowDimensions, View } from "react-native";
import type { Cell, Table } from "../../../src/b1/tip";
import { useLanguage } from "../../../src/i18n";
import { columnWidths } from "../column-widths";
import { useTheme } from "../theme";
import { useTextWidth } from "../word-width";
import { WholeWords, withEndings, withoutMarks } from "./text";

const AROUND = 36; // the edges of the screen and of the box
const PADDING = 6; // on each side of a cell
const NARROW = 375;

const isGerman = (cell: Cell) => typeof cell === "string";

/** A table in the box of a rule. If its words do not fit, it scrolls sideways in its box. */
export function LessonTable({ table }: { table: Table }) {
  const language = useLanguage();
  const { ink, muted, line } = useTheme();
  const textWidth = useTextWidth();
  const { width, fontScale } = useWindowDimensions();
  const [offset] = useState(() => new Animated.Value(0));
  const room = width - AROUND;
  const fontSize = width < NARROW ? 14 : 16;
  const textOf = (cell: Cell) => (isGerman(cell) ? cell : cell[language]) as string;
  const rows = [table.columns, ...table.rows];
  const widest = (texts: string[]) =>
    Math.max(...texts.map((text) => textWidth(text, fontSize * fontScale))) + 2 * PADDING;
  const widths = columnWidths(
    table.columns.map((_, column) => {
      const texts = rows.map((row) => withoutMarks(withEndings(textOf(row[column]))));
      return { word: widest(texts.flatMap((text) => text.split(/\s+/))), text: widest(texts) };
    }),
    room,
  );
  const total = widths.reduce((sum, value) => sum + value, 0);
  const isWide = total > room;

  /** With the title of its column, because a screen reader does not know that it is a table. */
  function nameOf(cell: Cell, column: number): string | undefined {
    const title = table.columns[column];
    // A text is read in one language only.
    if (column === 0 || cell === title || isGerman(cell) !== isGerman(title)) return undefined;
    return `${textOf(title)}: ${withoutMarks(textOf(cell))}`;
  }

  return (
    <View>
      <Animated.ScrollView
        horizontal
        scrollEnabled={isWide}
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: offset } } }], {
          useNativeDriver: true,
        })}
      >
        <View style={{ minWidth: room }}>
          {rows.map((row, index) => (
            <View
              key={index}
              style={[styles.row, { borderColor: line }, index === 0 && styles.titles]}
            >
              {row.map((cell, column) => (
                <View key={column} style={[styles.cell, { width: widths[column] }]}>
                  {textOf(cell) !== "" && (
                    <WholeWords
                      inset={0}
                      marks={{}}
                      aria-label={nameOf(cell, column)}
                      accessibilityLanguage={isGerman(cell) ? "de" : language}
                      maxFontSizeMultiplier={0} // no limit, because the table can scroll
                      style={[
                        { color: index === 0 ? muted : ink },
                        index === 0 ? styles.title : { fontSize, lineHeight: 1.5 * fontSize },
                        column === 0 && styles.bold,
                      ]}
                    >
                      {textOf(cell)}
                    </WholeWords>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>
      </Animated.ScrollView>
      {/* Always visible. The bar of the phone appears only while the table moves. */}
      {isWide && (
        <View aria-hidden testID="table-scroll-bar" style={[styles.track, { backgroundColor: line }]}>
          <Animated.View
            style={[
              styles.thumb,
              { width: (room * room) / total, backgroundColor: muted },
              { transform: [{ translateX: Animated.multiply(offset, room / total) }] },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", borderTopWidth: 1 },
  titles: { borderTopWidth: 0, borderBottomWidth: 1 },
  cell: { paddingHorizontal: PADDING, paddingVertical: 8 },
  title: { fontSize: 14, lineHeight: 20, fontWeight: "700" },
  bold: { fontWeight: "700" },
  track: { height: 6, overflow: "hidden" },
  thumb: { height: 6, borderRadius: 3 },
});
