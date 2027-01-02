import type { CSSProperties } from "react";
import { PICTURES } from "../b1/deck-pictures";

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
