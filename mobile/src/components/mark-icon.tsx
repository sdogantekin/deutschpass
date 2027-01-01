import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";

/** A check mark or a cross, as on the site. The text beside it says the same. */
export function MarkIcon({
  isWrong = false,
  color,
  size = 20,
}: {
  isWrong?: boolean;
  color: ColorValue;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path
        d={isWrong ? "M4 4l12 12M16 4L4 16" : "M3 11l5 5 9-12"}
        fill="none"
        stroke={color}
        strokeWidth={3}
      />
    </Svg>
  );
}
