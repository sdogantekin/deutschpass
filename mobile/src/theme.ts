import { useColorScheme } from "react-native";

// The colors of src/app.css under the same names. tests/theme.test.ts compares them.
// "darkBox" is the box for the most important thing on a screen: dark in both modes.

const light = {
  page: "#fdfcf9",
  card: "#ffffff",
  ink: "#211f1c",
  muted: "#5c5750",
  line: "#e5e0d6",
  link: "#a3262a",
  red: "#c8322f",
  gold: "#e0a100",
  goldInk: "#7a5600",
  correct: "#1d6b3c",
  wrong: "#b3261e",
  darkBox: {
    page: "#2a2623",
    ink: "#faf6ee",
    muted: "#d6cdc0",
    link: "#f3c04b",
    edge: "#2a2623",
  },
};

export type Theme = typeof light;

const dark: Theme = {
  page: "#1b1a18",
  card: "#262421",
  ink: "#f3f0ea",
  muted: "#bab3a8",
  line: "#3d3a35",
  link: "#f3c04b",
  red: "#e5574f",
  gold: "#f3c04b",
  goldInk: "#f3c04b",
  correct: "#7fd19b",
  wrong: "#ff9a90",
  darkBox: {
    ...light.darkBox,
    page: "#322c26",
    edge: "#83735f",
  },
};

export const THEMES = { light, dark };

/** The colors for the light or dark mode of the phone. */
export function useTheme(): Theme {
  return useColorScheme() === "dark" ? dark : light;
}

/** A weak version of a color, for the ground behind text. "part": from 0 to 1. */
export function tint(color: string, part = 0.1): string {
  return color + Math.round(part * 255).toString(16).padStart(2, "0");
}
