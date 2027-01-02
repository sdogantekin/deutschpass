import { offsetForEnd } from "../src/scroll";

// A screen with 500 of height, scrolled down by 100.
const at = (end: number, keptTop: number) =>
  offsetForEnd({ top: 100, height: 500, end, keptTop });

test("after an answer, the screen stays if the whole solution is in view", () => {
  expect(at(580, 300)).toBeNull();
});

test("else it goes down to the end of the explanation", () => {
  expect(at(700, 300)).toBe(216);
});

test("but never so far that the chosen or the right answer leaves the top", () => {
  expect(at(900, 300)).toBe(284);
  expect(at(900, 110)).toBeNull();
});
