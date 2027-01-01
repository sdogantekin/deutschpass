import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";
import { MarkIcon } from "./mark-icon";

/** What is beside the text of a tile, also in the box of a sentence. */
export const TILE_INSET = 76;

/** Words of a sentence beside each other. */
export const TILES = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  tile: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 2,
    borderRadius: 12,
  },
  text: { fontSize: 18, lineHeight: 26 },
});

/** On the corner, so that the word does not get wider. The text beside it says the same. */
export function CornerMark({ isRight }: { isRight: boolean }) {
  const { page, correct, wrong } = useTheme();
  const color = isRight ? correct : wrong;

  return (
    <View style={[styles.corner, { backgroundColor: page, borderColor: color }]}>
      <MarkIcon isWrong={!isRight} color={color} size={16} />
    </View>
  );
}

const styles = StyleSheet.create({
  corner: {
    position: "absolute",
    top: -12,
    right: -8,
    padding: 2,
    borderWidth: 2,
    borderRadius: 12,
  },
});
