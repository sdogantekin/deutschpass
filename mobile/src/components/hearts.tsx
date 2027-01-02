import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { MAX_WRONG } from "../../../src/b1/game";
import { Motion } from "./motion";

/**
 * One full heart for each wrong letter that is still possible, the others are empty.
 * Hidden from screen readers: the text next to it must say the same.
 */
export function Hearts({ left, full, empty }: { left: number; full: string; empty: string }) {
  return (
    <View aria-hidden style={styles.hearts}>
      {Array.from({ length: MAX_WRONG }, (_, index) => (
        <Motion key={index} kind="pop" isOn={index >= left}>
          <Svg width={20} height={20} viewBox="0 0 24 24">
            <Path
              d="M12 20.5C5 15.5 2.5 12 2.5 8.5a5 5 0 0 1 9.5-2.2 5 5 0 0 1 9.5 2.2c0 3.5-2.5 7-9.5 12z"
              fill={index < left ? full : "none"}
              stroke={index < left ? full : empty}
              strokeWidth={2}
            />
          </Svg>
        </Motion>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hearts: { flexDirection: "row", gap: 4 },
});
