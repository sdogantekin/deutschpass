import { FlatList, Pressable, StyleSheet, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { RadioMark } from "./radio-mark";
import { GRID_GAP as GAP, Sheet, useGrid } from "./sheet";
import { Text, WholeWords } from "./text";

/** A list to choose one thing from, above the screen. A tap chooses and closes it. */
export function ChoiceSheet<T extends string | number>({
  heading,
  options,
  value,
  isGrid = false,
  isClosing,
  onChoose,
  onClose,
  onClosed,
}: {
  heading: string;
  options: { value: T; label: string; language?: string }[];
  value: T | null;
  isGrid?: boolean; // for many short numbers
  isClosing?: boolean; // see Sheet
  onChoose: (value: T) => void;
  onClose: () => void;
  onClosed?: () => void;
}) {
  const { page, card, ink, line, link } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const { columns: gridColumns, cellWidth } = useGrid();
  const columns = isGrid ? gridColumns : 1;

  // All rows of a grid are equally high, so it can open at the current number.
  const rowHeight = Math.max(48, Math.ceil(24 * fontScale) + 16) + GAP;
  const lastStart = Math.ceil(options.length / columns) - Math.ceil((height - 160) / rowHeight);
  const row = Math.floor(options.findIndex((option) => option.value === value) / columns);
  const grid = isGrid && {
    getItemLayout: (_data: unknown, index: number) => ({
      length: rowHeight,
      offset: rowHeight * index,
      index,
    }),
    initialScrollIndex: Math.max(0, Math.min(row - 2, lastStart)),
  };

  return (
    <Sheet heading={heading} isClosing={isClosing} onClose={onClose} onClosed={onClosed}>
      <FlatList
        key={columns}
        role="radiogroup"
        aria-label={heading}
        data={options}
        keyExtractor={(option) => String(option.value)}
        numColumns={columns}
        columnWrapperStyle={columns > 1 && styles.row}
        initialNumToRender={20}
        contentContainerStyle={[styles.list, { paddingBottom: bottom + 16 }]}
        {...grid}
        renderItem={({ item }) => {
          const isChecked = item.value === value;
          return (
            <Pressable
              role="radio"
              aria-checked={isChecked}
              accessibilityLanguage={item.language}
              onPress={() => firstTap(() => onChoose(item.value))}
              style={({ pressed }) => [
                styles.option,
                isGrid && [styles.cell, { width: cellWidth, height: rowHeight - GAP }],
                {
                  backgroundColor: isGrid && isChecked ? link : card,
                  borderColor: isChecked ? link : line,
                },
                pressed && styles.pressed,
              ]}
            >
              {isGrid ? (
                <Text style={[styles.number, { color: isChecked ? page : ink }]}>
                  {item.label}
                </Text>
              ) : (
                <>
                  <RadioMark checked={isChecked} />
                  <WholeWords
                    inset={92}
                    style={[styles.label, isChecked && styles.checked, { color: ink }]}
                  >
                    {item.label}
                  </WholeWords>
                </>
              )}
            </Pressable>
          );
        }}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 16 },
  row: { gap: GAP },
  option: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: GAP,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 12,
  },
  cell: { justifyContent: "center", paddingHorizontal: 0, paddingVertical: 0 },
  pressed: { opacity: 0.6 },
  number: { fontSize: 16, lineHeight: 24, fontWeight: "700" },
  label: { flex: 1, fontSize: 16, lineHeight: 24 },
  checked: { fontWeight: "700" },
});
