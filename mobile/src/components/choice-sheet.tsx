import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { BoxHeading } from "./box-heading";
import { TextButton } from "./button";
import { RadioMark } from "./radio-mark";
import { Text, WholeWords } from "./text";

const GAP = 8;

/** A list to choose one thing from, above the screen. A tap chooses and closes it. */
export function ChoiceSheet<T extends string | number>({
  heading,
  options,
  value,
  isGrid = false,
  onChoose,
  onClose,
}: {
  heading: string;
  options: { value: T; label: string; language?: string }[];
  value: T | null;
  isGrid?: boolean; // for many short numbers
  onChoose: (value: T) => void;
  onClose: () => void;
}) {
  const t = useT();
  const { page, card, ink, line, link } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const columns = isGrid
    ? Math.max(1, Math.min(5, Math.floor((width - 32 + GAP) / (44 * fontScale + GAP))))
    : 1;
  const cellWidth = (width - 32 - GAP * (columns - 1)) / columns;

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
    <Modal
      testID="sheet"
      animationType="slide"
      presentationStyle="pageSheet"
      allowSwipeDismissal
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View
        aria-modal
        style={[
          styles.sheet,
          // On an iPhone, the sheet begins below the status bar.
          { paddingTop: Platform.OS === "android" ? top : 8, backgroundColor: page },
        ]}
      >
        <View style={[styles.header, { borderColor: line }]}>
          <View style={styles.heading}>
            <BoxHeading>{heading}</BoxHeading>
          </View>
          <TextButton onPress={onClose}>{t("question.image.close")}</TextButton>
        </View>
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
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1 },
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  heading: { flexShrink: 1 },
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
