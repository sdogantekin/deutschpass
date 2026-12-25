import { fireEvent, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { firstCards, KEY, reload, saved, type Tab } from "./cards";

// What a user can do while a card turns (D63). jsdom has no animations, so here they
// run until a test ends them.

vi.mock("../../src/analytics");

const URL = "/en/b1/cards/arbeit";
const IDS = firstCards("arbeit", 4);

let running: { onfinish?: () => void }[];

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-23T14:30") });
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
  running = [];
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Element.prototype.animate = () => {
    const animation = {};
    running.push(animation);
    return animation as Animation;
  };
});

afterEach(() => {
  pictures().forEach((picture) => picture.remove()); // of a turn that no test ended
  delete (Element.prototype as Partial<Element>).animate;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** The fronts that turn away, outside of the page. */
const pictures = () => [...document.querySelectorAll("article")].filter((card) => !card.closest("main"));
const cards = (tab: Tab) => tab.main().querySelectorAll("article");
const isOpen = (tab: Tab) => tab.main().querySelector("article h3") !== null;
const type = (...keys: string[]) =>
  keys.forEach((key) => fireEvent.keyDown(document.activeElement!, { key }));
function endTurns() {
  running.splice(0).forEach((animation) => animation.onfinish?.());
  expect(pictures()).toEqual([]);
}

async function start() {
  const tab = await reload(URL);
  tab.click(tab.main().querySelector(".sticky-bar button")!);
  return tab;
}

test("quick keys during the turn rate each card once and skip none", async () => {
  const tab = await start();
  type(" ");
  expect(isOpen(tab)).toBe(true); // the answer is there before the turn ends
  expect(pictures()).toHaveLength(1);
  expect(pictures()[0].textContent).not.toContain("Meaning");
  type(" ", "2", "2", "1"); // the last two come before the next answer is shown
  expect(cards(tab)).toHaveLength(1);
  expect(isOpen(tab)).toBe(false);
  expect(Object.keys(saved().cards)).toEqual([IDS[0]]);

  type(" ", "2", " ", "1", " ");
  expect(tab.cardId()).toBe(IDS[3]);
  expect(saved().cards).toEqual({
    [IDS[0]]: { box: 3, due: "2026-12-30" },
    [IDS[1]]: { box: 3, due: "2026-12-30" },
    [IDS[2]]: { box: 1, due: "2026-12-24" },
  });
  expect(saved().cardsByDay).toEqual({ "2026-12-23": 3 });
  expect(pictures()).toHaveLength(4);
  endTurns();
  expect(tab.cardId()).toBe(IDS[3]);
  expect(isOpen(tab)).toBe(true);
});

test("quick taps during the turn do nothing, and a slower one rates once", async () => {
  const tab = await start();
  vi.setSystemTime(Date.now() + 1000);
  const tap = (element: Element) => fireEvent.click(element, { detail: 1 });
  tap(cards(tab)[0]);
  expect(isOpen(tab)).toBe(true);
  vi.setSystemTime(Date.now() + 150);
  tab.ratingButtons().forEach(tap);
  tap(cards(tab)[0]);
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(running).toHaveLength(2); // one turn: the front away and the back in

  tab.click(tab.ratingButtons()[1]); // the turn still runs
  expect(Object.keys(saved().cards)).toEqual([IDS[0]]);
  expect(isOpen(tab)).toBe(false);
  endTurns();
  tab.showAnswer();
  expect(tab.cardId()).toBe(IDS[1]);
});

test("leaving during the turn leaves nothing behind, and the card stays open", async () => {
  const tab = await start();
  tab.showAnswer();
  await tab.goTo("/en/b1");
  endTurns();
  expect(document.querySelector("article")).toBeNull();

  await tab.goTo(URL);
  expect(tab.cardId()).toBe(IDS[0]);
  expect(running).toEqual([]); // it does not turn again
  expect(localStorage.getItem(KEY)).toBeNull();
});

test("a language switch during the turn shows the same open card in the other language", async () => {
  const tab = await start();
  tab.showAnswer();
  const german = () =>
    [...tab.main().querySelectorAll("article [lang=de]")].map((part) => part.textContent);
  const before = german();
  const turns = running.length;
  tab.click(within(tab.root).getByRole("link", { name: "TR Türkçe" }));
  await waitFor(() => expect(tab.main().querySelector("article [lang=tr]")).not.toBeNull());
  expect(german()).toEqual(before);
  expect(tab.main().querySelectorAll("article [lang=tr]")).toHaveLength(3); // meaning, two examples
  expect(tab.main().querySelector("article [lang=en]")).toBeNull();
  expect(running).toHaveLength(turns);
  endTurns();
  tab.press("Evet");
  expect(Object.keys(saved().cards)).toEqual([IDS[0]]);
});
