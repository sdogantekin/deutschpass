import { act, cleanup, createEvent, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import progressV3 from "../fixtures/progress-v3.json";
import { createTip } from "../fixtures/tips";

const { tips } = vi.hoisted(() => ({
  tips: [] as import("../../src/b1/tip").Tip[],
}));

vi.mock("../../src/analytics");
vi.mock("../../src/b1/tips", () => ({
  TIPS: tips,
  findTip: (slug: string) => tips.find((tip) => tip.slug === slug),
}));

const KEY = "deutschpass.progress";
const URL = "/en/b1/lessons/eins";
const DAY = "2026-12-28";

let track: typeof import("../../src/analytics").track;

beforeEach(() => {
  localStorage.clear();
  tips.splice(0, tips.length, createTip("eins", 1), createTip("zwei", 2));
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${DAY}T12:00`) });
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Opens the page with a new copy of the app, like a new visit. */
async function open(url = URL) {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { FACTS } = await import("../../src/content-facts");
  FACTS.tips = tips.map(({ slug, group, order, title, description }) => ({
    slug, group, order, title, description,
  }));
  const { openApp } = await import("../app");
  return openApp(url);
}

const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const main = () => screen.getByRole("main");
const click = (name: string | RegExp) =>
  fireEvent.click(within(main()).getByRole("button", { name }));
const task = () => screen.getByRole("heading", { level: 2 });
const events = () =>
  vi.mocked(track).mock.calls.filter(([name]) => name !== "tip_opened");
const hasConfetti = () => !!main().querySelector("[class*=confetti]");
const build = (...parts: string[]) => {
  for (const part of parts) click(part);
  click("Check");
};

/** All five exercises, right or wrong, up to the result. */
function finish(right: boolean) {
  click(right ? "bleibe" : "bleibt");
  click("Next");
  build(...(right ? ["wenn", "es", "regnet", "bleibe", "ich"] : ["es", "wenn", "regnet", "bleibe", "ich"]));
  click("Next");
  click(right ? "für" : "denke");
  click("Next");
  click(right ? "Danke, gut." : "Am Montag.");
  click("Next");
  click(right ? "Wann" : "Wer");
}

test("a round of five right answers is saved at the fifth answer, and sends two events", async () => {
  localStorage.setItem(KEY, JSON.stringify(progressV3));
  await open();
  click("Try 5 questions");
  expect(events()).toEqual([["tip_exercises_started", { slug: "eins" }]]);
  finish(true);

  expect(events().slice(1)).toEqual([["tip_completed", { slug: "eins", wrong: [] }]]);
  // Nothing else of the older version has changed.
  expect(saved()).toEqual({ ...progressV3, version: 4, tips: { eins: DAY } });

  click("See the result");
  expect(document.activeElement).toBe(task());
  expect(task().textContent).toBe("5 / 5 right");
  expect(main().textContent).toContain("Great, you got them all!");
  expect(screen.getByRole("heading", { level: 3 }).textContent).toBe("Title zwei");
  const next = screen.getByRole("link", { name: "Start the lesson" });
  expect(next.getAttribute("href")).toBe("/en/b1/lessons/zwei");
  expect(events()).toHaveLength(2);
});

test("a round with wrong answers also counts as done, and names the wrong exercises", async () => {
  await open();
  click("Try 5 questions");
  finish(false);
  expect(events()[1]).toEqual([
    "tip_completed",
    { slug: "eins", wrong: ["eins-1", "eins-2", "eins-3", "eins-4", "eins-5"] },
  ]);
  expect(saved().tips).toEqual({ eins: DAY });
  click("See the result");
  expect(task().textContent).toBe("0 / 5 right");
  expect(hasConfetti()).toBe(false); // the rules come first
  expect(main().textContent).not.toContain("Back to the lesson");
  expect(screen.getByRole("link", { name: "Your next mini lesson" })).toBeDefined();

  // A new round starts at the beginning and keeps the first day.
  vi.setSystemTime(new Date("2026-12-30T12:00"));
  click("Try again");
  expect(task().textContent).toContain("Fill the gap");
  finish(true);
  expect(saved().tips).toEqual({ eins: DAY });
  expect(events().map(([name]) => name)).toEqual([
    "tip_exercises_started", "tip_completed", "tip_exercises_started", "tip_completed",
  ]);
  click("See the result");
  expect(hasConfetti()).toBe(false); // only the first time
});

test("a gap: the answer is final, and focus goes to the result with the right answer", async () => {
  await open();
  click("Try 5 questions");
  expect(document.activeElement).toBe(task());
  expect(main().textContent).not.toMatch(/I am at home today|goes with/);
  expect(within(main()).queryByRole("button", { name: "Next" })).toBeNull();

  click("bleibt");
  expect(document.activeElement!.textContent).toBe("Not quite Right sentence: bleibe");
  expect(main().textContent).toContain("I am at home today.");
  expect(main().textContent).toContain("ich goes with bleibe.");
  expect(within(main()).queryByRole("button", { name: "bleibe" })).toBeNull();
  const marked = within(main()).getAllByRole("listitem").map((item) => item.textContent);
  expect(marked).toEqual(["bleibeRight", "Bleiben", "bleibtWrong"]);

  click("Next");
  expect(document.activeElement).toBe(task());
  expect(task().textContent).toBe("Build the sentence If it rains, I stay.");
});

test("a build: place, take back, check, and see all right orders", async () => {
  await open();
  click("Try 5 questions");
  click("bleibe");
  click("Next");

  const check = screen.getByRole<HTMLButtonElement>("button", { name: "Check" });
  const sentence = () =>
    within(screen.getByRole("list", { name: "Your sentence" }))
      .queryAllByRole("button")
      .map((button) => button.textContent);
  const words = () =>
    within(screen.getByRole("list", { name: "Words" }))
      .queryAllByRole("button")
      .map((button) => button.textContent);
  expect(words()).toEqual(["bleibe", "es", "ich", "regnet", "wenn"]);
  expect(sentence()).toEqual([]);
  expect(check.disabled).toBe(true);

  click("ich");
  expect(screen.getAllByRole("status").at(-1)!.textContent).toBe("Ich: put in place 1");
  expect(document.activeElement!.textContent).toBe("bleibe");
  click("es");
  expect(sentence()).toEqual(["Ich place 1, take back", "es place 2, take back"]);
  click(/^Ich place 1/);
  expect(screen.getAllByRole("status").at(-1)!.textContent).toBe("ich: taken back");
  expect(document.activeElement!.textContent).toBe("ich");
  expect(sentence()).toEqual(["Es place 1, take back"]);
  expect(words()).toEqual(["bleibe", "ich", "regnet", "wenn"]);

  for (const word of ["wenn", "regnet", "bleibe"]) click(word);
  // The comma comes and goes with the part after it.
  expect(sentence()[2]).toBe("regnet, place 3, take back");
  click(/^bleibe place 4/);
  expect(sentence()[2]).toBe("regnet place 3, take back");
  click("bleibe");
  expect(check.disabled).toBe(true);
  click("ich");
  expect(check.disabled).toBe(false);
  expect(document.activeElement).toBe(check);
  click("Check");

  expect(main().textContent).toContain("Your sentence:Es wenn regnet, bleibe ich .");
  expect(document.activeElement!.textContent).toBe(
    "Not quite Right sentence: Wenn es regnet, bleibe ich.",
  );
  expect(main().textContent).toContain("This works tooIch bleibe, wenn es regnet.");
});

test("a mistake: the word to find and the right sentence are shown", async () => {
  await open();
  click("Try 5 questions");
  click("bleibe");
  click("Next");
  build("ich", "bleibe", "wenn", "es", "regnet");
  expect(main().textContent).toContain("Your sentence:Ich bleibe, wenn es regnet .");
  expect(document.activeElement!.textContent).toBe(
    "Right! Right sentence: Ich bleibe, wenn es regnet.",
  );
  click("Next");
  click("denke");

  expect(within(main()).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
    "Ich", "denke your choice", "für this was the wrong word", "dich.",
  ]);
  // Signs only for the user's own word.
  const [, chosen, searched] = within(main()).getAllByRole("listitem");
  expect(chosen.querySelectorAll("svg")).toHaveLength(1);
  expect(searched.querySelector("svg")).toBeNull();
  expect(document.activeElement!.textContent).toBe("Not quite Right sentence: Ich denke an dich.");
  expect(document.activeElement!.querySelector("b")!.textContent).toBe("an");
});

test("back to the tip keeps the round, and a language switch too", async () => {
  const router = await open();
  click("Try 5 questions");
  click("bleibe");
  click("Next");
  click("Back to the lesson");
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  expect(main().textContent).toContain("Say Hallo first.");

  await act(() => router.navigate("/tr/b1/lessons/eins"));
  click("Devam et: 2. soru");
  expect(task().textContent).toContain("Yağarsa kalırım.");
  await act(() => router.navigate(URL));
  expect(task().textContent).toContain("If it rains, I stay.");
  expect(events()).toHaveLength(1);
  expect(localStorage.getItem(KEY)).toBeNull();
});

test("another tip ends the round, and the list leads to the tip", async () => {
  const router = await open();
  click("Try 5 questions");
  click("bleibe");
  await act(() => router.navigate("/en/b1/lessons"));
  await act(async () => fireEvent.click(screen.getByRole("link", { name: "Title eins" })));
  click("Go on with question 1");
  expect(document.activeElement).toBe(task());
  expect(main().textContent).toContain("Right!");

  await act(() => router.navigate("/en/b1/lessons/zwei"));
  expect(screen.getByRole("button", { name: "Try 5 questions" })).toBeDefined();
  await act(() => router.navigate(URL));
  expect(screen.getByRole("button", { name: "Try 5 questions" })).toBeDefined();
});

test("after a result, the list opens the tip again, and the sign shows that it is done", async () => {
  const router = await open("/en/b1/lessons");
  expect(main().textContent).toContain("Short rules, examples, and questions");
  await act(() => router.navigate(URL));
  expect(main().textContent).not.toContain("Done");
  click("Try 5 questions");
  finish(true);
  click("See the result");
  await act(() => router.navigate("/en/b1/lessons"));

  expect(main().textContent).toContain("1 / 2 done");
  expect(
    within(main()).getAllByRole("listitem").slice(2).map((row) => row.textContent),
  ).toEqual(["Title einsDoneAbout & eins", "Title zweiAbout & zwei"]);
  await act(async () => fireEvent.click(screen.getByRole("link", { name: "Title eins" })));
  expect(main().textContent).toContain("Try 5 questionsDone");
});

test("if all tips are done, the result leads to the list, and unknown slugs do not count", async () => {
  localStorage.setItem(
    KEY,
    JSON.stringify({ ...emptyProgress(), tips: { zwei: DAY, gone: DAY } }),
  );
  await open();
  click("Try 5 questions");
  finish(true);
  click("See the result");
  expect(main().textContent).toContain("You have finished all mini lessons!");
  expect(screen.getByRole("link", { name: "All mini lessons" }).getAttribute("href")).toBe("/en/b1/lessons");

  // Not next to a bad result.
  click("Try again");
  finish(false);
  click("See the result");
  expect(main().textContent).not.toContain("You have finished all mini lessons!");
  expect(screen.getByRole("link", { name: "All mini lessons" })).toBeDefined();
});

test("the list counts only tips that exist", async () => {
  localStorage.setItem(
    KEY,
    JSON.stringify({ ...emptyProgress(), tips: { zwei: DAY, gone: DAY } }),
  );
  await open("/en/b1/lessons");
  expect(main().textContent).toContain("1 / 2 done");
});

test.each([
  [2, ["eins-2", "eins-3", "eins-5"], "Look at the rules"],
  [3, ["eins-2", "eins-5"], "Back to the lesson"],
])("%i right answers: the event names the wrong ones, and the way back fits", async (number, wrong, back) => {
  await open();
  click("Try 5 questions");
  click("bleibe");
  click("Next");
  build("es", "wenn", "regnet", "bleibe", "ich");
  click("Next");
  click(wrong.includes("eins-3") ? "denke" : "für");
  click("Next");
  click("Danke, gut.");
  click("Next");
  click("Wer");
  expect(events()[1]).toEqual(["tip_completed", { slug: "eins", wrong }]);

  click("See the result");
  expect(task().textContent).toBe(`${number} / 5 right`);
  expect(main().textContent!.includes("Take a quick look at the rules")).toBe(number < 3);
  expect(hasConfetti()).toBe(number >= 3);
  click(back);
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  expect(screen.getByRole("button", { name: "Try 5 questions" })).toBeDefined();
});

test("back to the tip after the last answer: the tip is not completed twice", async () => {
  await open();
  click("Try 5 questions");
  finish(true);
  click("Back to the lesson");
  click("Go on with question 5");
  expect(within(main()).queryByRole("button", { name: "Wer" })).toBeNull();
  click("See the result");
  expect(events().map(([name]) => name)).toEqual(["tip_exercises_started", "tip_completed"]);
});

test("a build with the same part twice: placing one leaves the other", async () => {
  const exercise = tips[0].exercises[1];
  if (exercise.kind !== "build") throw new Error("not a build");
  exercise.right = ["heute | kommt | sie | wie | sie."];
  await open();
  click("Try 5 questions");
  click("bleibe");
  click("Next");
  click("wie");
  fireEvent.click(screen.getAllByRole("button", { name: "sie" })[0]);
  expect(screen.getAllByRole("button", { name: "sie" })).toHaveLength(1);
});

test("the check button ignores a tap right after the last word, but not a key", async () => {
  await open();
  click("Try 5 questions");
  click("bleibe");
  click("Next");
  const check = () => screen.queryByRole("button", { name: "Check" });
  const isSticky = () => check()!.parentElement!.className.includes("sticky-bar");
  const start = new Event("now").timeStamp + 500;
  function tap(button: HTMLElement, afterMs: number) {
    const event = createEvent.click(button, { detail: 1 });
    Object.defineProperty(event, "timeStamp", { value: start + afterMs });
    fireEvent(button, event);
  }
  for (const word of ["wenn", "es", "regnet", "bleibe"]) click(word);
  expect(isSticky()).toBe(false);
  tap(screen.getByRole("button", { name: "ich" }), 0);
  expect(isSticky()).toBe(true);
  tap(check()!, 200);
  expect(check()).not.toBeNull();
  tap(check()!, 450);
  expect(check()).toBeNull();

  click("Next");
  click("für");
  click("Next");
  click("Danke, gut.");
  click("Next");
  click("Wann");
  click("See the result");
  click("Try again");
  click("bleibe");
  click("Next");
  build("wenn", "es", "regnet", "bleibe", "ich"); // keyboard clicks, at once
  expect(check()).toBeNull();
});

test("placing and taking back scroll to the focus only for the keyboard", async () => {
  await open();
  click("Try 5 questions");
  click("bleibe");
  click("Next");
  const scroll = vi.mocked(Element.prototype.scrollIntoView);
  function use(name: string | RegExp, detail: number) {
    const button = within(main()).getByRole("button", { name });
    const event = createEvent.click(button, { detail });
    Object.defineProperty(event, "timeStamp", { value: new Event("now").timeStamp + 500 });
    scroll.mockClear();
    fireEvent(button, event);
    expect(scroll.mock.contexts).toEqual(detail > 0 ? [] : [document.activeElement]);
  }
  use("ich", 1);
  use(/^Ich place 1/, 1);
  use("ich", 0);
  use(/^Ich place 1/, 0);
});

test("without storage, the exercises still work", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  await open();
  click("Try 5 questions");
  finish(true);
  expect(events()[1]).toEqual(["tip_completed", { slug: "eins", wrong: [] }]);
  click("See the result");
  expect(task().textContent).toBe("5 / 5 right");
  expect(screen.getByRole("link", { name: "Start the lesson" })).toBeDefined();
});

test("a tap right after something new has appeared is ignored, but not a quick one later", async () => {
  await open();
  const placed = () =>
    within(screen.getByRole("list", { name: "Your sentence" })).queryAllByRole("button");
  function tap(name: string, afterMs: number, shownAt = new Event("now").timeStamp) {
    const button = within(main()).getByRole("button", { name });
    const event = createEvent.click(button, { detail: 1 });
    Object.defineProperty(event, "timeStamp", { value: shownAt + afterMs });
    fireEvent(button, event);
  }
  click("Try 5 questions");
  tap("bleibt", 100);
  expect(screen.getByRole("button", { name: "bleibt" })).toBeDefined();
  tap("bleibe", 500);
  tap("Next", 100);
  expect(screen.getByRole("button", { name: "Next" })).toBeDefined();
  // Later than the lock of the first screen. In jsdom, events use the faked date.
  vi.advanceTimersByTime(1000);
  tap("Next", 500);

  const shownAt = new Event("now").timeStamp;
  // The lock starts again with every new screen.
  tap("wenn", 100, shownAt);
  expect(placed()).toHaveLength(0);
  tap("wenn", 500, shownAt);
  tap("es", 550, shownAt);
  expect(placed()).toHaveLength(2);
});
