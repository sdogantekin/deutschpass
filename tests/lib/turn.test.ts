import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { startTurn } from "../../src/lib/turn";

type Fake = { element: Element; onfinish?: () => void; oncancel?: () => void };
let animations: Fake[];
let card: HTMLElement;

const setReducedMotion = (matches: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches }));

beforeEach(() => {
  animations = [];
  setReducedMotion(false);
  // Not in jsdom.
  Element.prototype.animate = function (this: Element) {
    const animation: Fake = { element: this };
    animations.push(animation);
    return animation as unknown as Animation;
  };
  document.body.innerHTML = "<main><article>front</article></main>";
  card = document.querySelector("article")!;
});

afterEach(() => {
  delete (Element.prototype as Partial<Element>).animate;
  vi.unstubAllGlobals();
});

test.each(["onfinish", "oncancel"] as const)("the picture of the front goes away, %s", (end) => {
  const turn = startTurn(card)!;
  card.textContent = "back";
  expect(document.querySelectorAll("article")).toHaveLength(1);
  turn();
  const [, picture] = document.querySelectorAll("article");
  expect(picture.textContent).toBe("front");
  expect(picture.ariaHidden).toBe("true");
  expect(picture.inert).toBe(true);
  expect(picture.style.pointerEvents).toBe("none");
  expect(animations.map(({ element }) => element)).toEqual([picture, card]);

  animations[0][end]!();
  expect([...document.querySelectorAll("article")]).toEqual([card]);
  expect(card.textContent).toBe("back");
});

test("no turn with reduced motion, or in a browser without animations", () => {
  setReducedMotion(true);
  expect(startTurn(card)).toBeUndefined();
  setReducedMotion(false);
  delete (Element.prototype as Partial<Element>).animate;
  expect(startTurn(card)).toBeUndefined();
  expect(document.querySelectorAll("article")).toHaveLength(1);
});
