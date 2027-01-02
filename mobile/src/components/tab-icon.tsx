import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";

export type Tab = "home" | "test" | "b1" | "progress";

/** The drawings of the site, see src/components/section-icon.tsx there. */
export const PATHS: Record<Tab, string> = {
  home: "M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6",
  test: "M5 3h14v18H5zM8 8.5l1.2 1.2L11.5 7M14 8.5h2M8 14.5l1.2 1.2 2.3-2.7M14 14.5h2",
  b1: "M8 7V4h12v13h-3M4 7h13v13H4zM8 16l2.5-6 2.5 6M8.9 14h3.2",
  progress: "M4 20v-6h4v6zM10 20V9h4v11zM16 20V4h4v16z",
};

export function TabIcon({ name, color }: { name: Tab; color: ColorValue }) {
  return <LineIcon path={PATHS[name]} color={color} />;
}

/** A drawing of lines, 24 x 24. */
export function LineIcon({ path, color }: { path: string; color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
