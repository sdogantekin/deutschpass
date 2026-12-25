import type { CSSProperties } from "react";

/** By deck id: a color for each theme, and an own drawing of 24 x 24 (D65). */
export const PICTURES: Record<string, { light: string; dark: string; path: string }> = {
  // A cup
  alltag: {
    light: "#9c4600",
    dark: "#ffb27a",
    path: "M5 8.5h11V15a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3v2.5M12.5 3v2.5",
  },
  // A briefcase
  arbeit: {
    light: "#1f5fae",
    dark: "#8fbcff",
    path: "M3.5 8h17v11.5h-17zM9 8V4.5h6V8M3.5 13h17M12 12v2.5",
  },
  // A form
  behoerden: {
    light: "#42586a",
    dark: "#b3c8d8",
    path: "M5.5 3h9l4 4v14h-13zM14.5 3v4h4M9 11.5h6M9 15h6",
  },
  // A graduation cap
  bildung: {
    light: "#6b3fa0",
    dark: "#cfb0f7",
    path: "M2 9.5 12 5l10 4.5L12 14zM6.5 11.6V16c2.5 2.7 8.5 2.7 11 0v-4.4M22 9.5V15",
  },
  // A bag
  einkaufen: {
    light: "#a3286a",
    dark: "#ff9ccb",
    path: "M5 8.5h14l1 12H4zM8.5 11.5V7a3.5 3.5 0 0 1 7 0v4.5",
  },
  // A ball
  freizeit: {
    light: "#33691e",
    dark: "#a5d68c",
    path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4zM12 8V3M15.8 10.8l4.8-1.5M14.3 15.2l3 4.1M9.7 15.2l-3 4.1M8.2 10.8 3.4 9.3",
  },
  // A heart
  gesundheit: {
    light: "#b3261e",
    dark: "#ff9a90",
    path: "M12 20.5C5 16 3 12.2 3 9a4.7 4.7 0 0 1 9-2 4.7 4.7 0 0 1 9 2c0 3.2-2 7-9 11.5zM12 10v5M9.5 12.5h5",
  },
  // A train
  reisen: {
    light: "#0a656e",
    dark: "#7ad3dc",
    path: "M6 3.5h12V16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM6 11.5h12M12 3.5v8M9.5 18 8 21M14.5 18l1.5 3M9 14.8h.01M15 14.8h.01",
  },
  // A house
  wohnen: {
    light: "#735300",
    dark: "#f0c75e",
    path: "M3 11.5 12 4l9 7.5M5.5 9.5v11h13v-11M10 20.5V14h4v6.5",
  },
};

/** Sets the color of a deck for the element with this style: "--light" and "--dark". */
export function deckColors(id: string): CSSProperties {
  const { light, dark } = PICTURES[id] ?? { light: "var(--ink)", dark: "var(--ink)" };
  return { "--light": light, "--dark": dark } as CSSProperties;
}

/** In the color of the text. Nothing for a deck without a drawing. */
export function DeckPicture({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-10 shrink-0 stroke-current stroke-[1.5]"
      fill="currentColor"
      fillOpacity={0.15}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PICTURES[id]?.path} />
    </svg>
  );
}
