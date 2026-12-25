import { expect, test } from "vitest";
import { DECKS } from "../../src/b1/decks";
import { PICTURES } from "../../src/components/deck-picture";

type Rgb = number[];
const rgb = (hex: string): Rgb => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const mix = (top: Rgb, below: Rgb, part: number) =>
  top.map((value, index) => value * part + below[index] * (1 - part));
function luminance(color: Rgb) {
  const [r, g, b] = color
    .map((value) => value / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(one: Rgb, two: Rgb) {
  const [low, high] = [luminance(one), luminance(two)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

test("every deck has its own colors and its own drawing", () => {
  // Pictures can be there before their deck (D67).
  expect(Object.keys(PICTURES)).toEqual(expect.arrayContaining(DECKS.map(({ id }) => id)));
  for (const part of ["light", "dark", "path"] as const) {
    expect(new Set(Object.values(PICTURES).map((picture) => picture[part])).size).toBe(Object.keys(PICTURES).length);
  }
});

// The colors of the page and the text in app.css, and the tint in deck-link.tsx.
test.each([
  ["light", "#fdfcf9", "#211f1c", 0.1],
  ["dark", "#1b1a18", "#f3f0ea", 0.12],
] as const)("drawing and text are readable on the tint in %s mode", (theme, page, ink, part) => {
  for (const [id, picture] of Object.entries(PICTURES)) {
    const color = rgb(picture[theme]);
    const tint = mix(color, rgb(page), part);
    expect(contrast(color, tint), id).toBeGreaterThan(4.5);
    expect(contrast(rgb(ink), tint), id).toBeGreaterThan(7);
  }
});
