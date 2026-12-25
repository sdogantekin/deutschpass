import { waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Tip } from "../../src/b1/tip";
import { emptyProgress } from "../../src/progress/progress";
import progressV1 from "../fixtures/progress-v1.json";
import progressV2 from "../fixtures/progress-v2.json";
import { firstCards, KEY, openTab, reload, saved, setTime, tellOtherTabs, type Language, type Tab } from "./cards";

// The mini lessons with the real content, on the way through the real pages. The
// expected answers come from the content files, and no test names a lesson.

vi.mock("../../src/analytics");

const DAY = "2026-12-23";

beforeEach(() => {
  localStorage.clear();
  vi.stubEnv("TZ", "Europe/Berlin");
  // The clock stands still until a test moves it. Timers are real.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${DAY}T19:10`) });
  vi.spyOn(console, "error");
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  expect(console.error).not.toHaveBeenCalled();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const LESSONS = Object.values(
  import.meta.glob<Tip>("../../content/b1/tips/*.json", { eager: true, import: "default" }),
).sort((a, b) => a.order - b.order);
const [FIRST, SECOND, THIRD] = LESSONS;

const TEXTS = {
  en: {
    b1: /^German B1/, lessons: "Mini lessons", first: "Your first mini lesson", next: "Your next mini lesson",
    open: "Start the lesson", start: "Try 5 questions", check: "Check", right: "Right!",
    result: "See the result", all: "5 / 5 right", allDone: "You have finished all mini lessons!",
    list: "All mini lessons", done: "done", switch: "TR Türkçe",
  },
  tr: {
    b1: /^Almanca B1/, lessons: "Mini dersler", first: "İlk mini ders", next: "Sıradaki mini ders",
    open: "Derse başla", start: "5 soruyla dene", check: "Kontrol et", right: "Doğru!",
    result: "Sonucu gör", all: "5 / 5 doğru", allDone: "Bütün mini dersleri tamamladın!",
    list: "Tüm mini dersler", done: "tamamlandı", switch: "EN English",
  },
};
const NEXT = /^(Next|Devam)$/;

const path = (tab: Tab) => tab.router.state.location.pathname;
const without = (text: string, marks: RegExp) => text.replace(marks, "");

async function follow(tab: Tab, name: string | RegExp, to: string, root: Element = tab.main()) {
  tab.click(within(root as HTMLElement).getByRole("link", { name }));
  await waitFor(() => expect(path(tab)).toBe(to));
}

/** Answers the exercise on screen as the file says, and checks what the page says. */
function solve(tab: Tab, lesson: Tip, index: number, language: Language) {
  const exercise = lesson.exercises[index];
  const texts = TEXTS[language];
  const tap = (text: string) =>
    tab.click(
      [...tab.main().querySelectorAll("ul button")].find((button) => button.textContent === text)!,
    );
  expect(tab.text()).toContain(`${index + 1} / 5`);
  expect(tab.text()).not.toContain(texts.right);

  if (exercise.kind === "gap" || exercise.kind === "reply") {
    tap(exercise.answer);
  } else if (exercise.kind === "mistake") {
    const word = exercise.wrong.split(" ").find((word) => word.includes("["))!;
    tap(without(word, /[[\]]/g));
  } else {
    expect(tab.text()).toContain(exercise.meaning[language]);
    const order = exercise.right.at(-1)!; // not the model answer, if there are more
    order.split(" | ").forEach((part) => tap(without(part, /[,.!?]/g)));
    tab.press(texts.check);
    const sentence = [...tab.main().querySelectorAll("p > [lang=de]")]
      .map((part) => part.textContent).join("");
    expect(sentence.replace(/ (?=[.!?])/, "")).toContain(
      order[0].toUpperCase() + order.slice(1).replaceAll(" | ", " "),
    );
  }
  expect(tab.text()).toContain(texts.right);
  expect(tab.text()).toContain(without(exercise.explanation[language], /[[\]]/g));
}

/** Starts the exercises of the lesson on screen and solves all five. */
function finish(tab: Tab, lesson: Tip, language: Language) {
  tab.press(TEXTS[language].start);
  lesson.exercises.forEach((_, index) => {
    solve(tab, lesson, index, language);
    if (index < 4) tab.press(NEXT);
  });
}

test.each<[Language, Language]>([["tr", "en"], ["en", "tr"]])(
  "from the home page in %s through the lessons, with a reload and %s in between",
  async (language, other) => {
    const texts = TEXTS[language];
    const base = `/${language}/b1/lessons`;
    let tab = await reload(`/${language}`);
    await follow(tab, texts.b1, `/${language}/b1`);
    expect(tab.text()).toContain(texts.first);
    await follow(tab, texts.open, `${base}/${FIRST.slug}`);

    // A reload in the middle saves nothing and starts nothing.
    tab.press(texts.start);
    solve(tab, FIRST, 0, language);
    tab = await reload(path(tab));
    expect(localStorage.getItem(KEY)).toBeNull();

    // The other language shows the same answer, and the round goes on in it.
    tab.press(texts.start);
    solve(tab, FIRST, 0, language);
    await follow(tab, texts.switch, `/${other}/b1/lessons/${FIRST.slug}`, tab.root);
    expect(tab.text()).toContain(TEXTS[other].right);
    expect(tab.text()).toContain(without(FIRST.exercises[0].explanation[other], /[[\]]/g));
    tab.press(NEXT);
    solve(tab, FIRST, 1, other);
    tab.press(NEXT);
    await follow(tab, TEXTS[other].switch, `${base}/${FIRST.slug}`, tab.root);
    solve(tab, FIRST, 2, language);
    tab.press(NEXT);
    solve(tab, FIRST, 3, language);
    tab.press(NEXT);
    expect(localStorage.getItem(KEY)).toBeNull();
    solve(tab, FIRST, 4, language);
    tab.press(texts.result);

    // Three lessons in one language, all of them in the other.
    const lessons = language === "tr" ? LESSONS.slice(0, 3) : LESSONS;
    for (const lesson of lessons.slice(1)) {
      expect(tab.main().querySelector("h2")!.textContent).toBe(texts.all);
      expect(tab.text()).toContain(lesson.title[language]);
      await follow(tab, texts.open, `${base}/${lesson.slug}`);
      finish(tab, lesson, language);
      tab.press(texts.result);
    }
    const isAll = lessons === LESSONS;
    expect(tab.text().includes(texts.allDone)).toBe(isAll);
    expect(saved()).toEqual({
      ...emptyProgress(),
      tips: Object.fromEntries(lessons.map(({ slug }) => [slug, DAY])),
    });

    // The list, German B1, and the home page say the same, also after a reload.
    const count = `${lessons.length} / ${LESSONS.length}`;
    tab = await reload(base);
    expect(tab.text()).toContain(`${count} ${texts.done}`);
    const done = [...tab.main().querySelectorAll("ul li:has(svg) a")].map((link) => link.textContent);
    expect([...done].sort()).toEqual(lessons.map(({ title }) => title[language]).sort());
    await tab.goTo(`/${language}/b1`);
    expect(tab.text()).toContain(`${count} ${texts.done}`);
    await tab.goTo(`/${language}`);
    const row = within(tab.main()).getByRole("link", { name: new RegExp(`^${texts.lessons}`) });
    expect(row.textContent).toContain(count);
    if (!isAll) {
      const box = tab.main().querySelector(".dark-box")!;
      expect(box.textContent).toContain(texts.next);
      expect(box.textContent).toContain(LESSONS[3].title[language]);
    }
  },
);

test.each([
  ["1, with a running exam", progressV1, 1],
  ["2, with cards and a streak that has today", progressV2, 2],
])("a lesson on progress of version %s changes only the streak", async (_, old, streak) => {
  localStorage.setItem(KEY, JSON.stringify(old));
  const tab = await reload("/en");
  const before = await tab.numbers();
  await tab.goTo("/en/test/results");
  await waitFor(() => expect(tab.text()).toContain("22 of 33"));
  const results = tab.text();

  await tab.goTo(`/en/b1/lessons/${FIRST.slug}`);
  finish(tab, FIRST, "en");
  expect(saved()).toEqual({
    ...emptyProgress(), ...old, version: 4, tips: { [FIRST.slug]: DAY },
  });
  expect(localStorage.getItem(`${KEY}.backup`)).toBeNull();
  expect(await tab.numbers()).toEqual({ ...before, streak });
  await tab.goTo("/en/test/results");
  await waitFor(() => expect(tab.text()).toBe(results));
});

test("days with a lesson and days with cards are one streak", async () => {
  let tab = await openTab(`/en/b1/lessons/${FIRST.slug}`);
  finish(tab, FIRST, "en");
  expect(await tab.numbers()).toMatchObject({ streak: 1, keepStreak: false });

  setTime("2026-12-24T19:10");
  tab = await reload("/en/b1/cards/arbeit");
  expect(await tab.numbers()).toMatchObject({ streak: 1, keepStreak: true });
  await tab.goTo("/en/b1/cards/arbeit");
  tab.press("Start with the first 10 words");
  tab.rate("good");
  expect(await tab.numbers()).toMatchObject({ streak: 2, keepStreak: false });

  // The same lesson again is not a new day of practice.
  setTime("2026-12-25T19:10");
  tab = await reload(`/en/b1/lessons/${FIRST.slug}`);
  finish(tab, FIRST, "en");
  expect(await tab.numbers()).toMatchObject({ streak: 2, keepStreak: true });
  await tab.goTo(`/en/b1/lessons/${SECOND.slug}`);
  finish(tab, SECOND, "en");
  expect(await tab.numbers()).toMatchObject({ streak: 3, keepStreak: false });

  setTime("2026-12-27T19:10");
  tab = await reload("/en");
  expect(await tab.numbers()).toMatchObject({ streak: 0, keepStreak: false });
});

test("lessons in two tabs and cards in a third lose nothing, and the first day stays", async () => {
  const one = await openTab(`/en/b1/lessons/${FIRST.slug}`);
  const two = await openTab(`/en/b1/lessons/${SECOND.slug}`);
  const cards = await openTab("/en/b1/cards/arbeit");
  const home = await openTab("/en");
  cards.press("Start with the first 10 words");

  // Nobody hears of the others until the end.
  finish(one, FIRST, "en");
  cards.rate("good");
  finish(two, SECOND, "en");
  cards.rate("good");
  const [first, second] = firstCards("arbeit", 2);
  const all = {
    ...emptyProgress(),
    cards: { [first]: { box: 3, due: "2026-12-30" }, [second]: { box: 3, due: "2026-12-30" } },
    cardDay: { day: DAY, newCards: 2, streak: 1 },
    cardsByDay: { [DAY]: 2 },
    tips: { [FIRST.slug]: DAY, [SECOND.slug]: DAY },
  };
  expect(saved()).toEqual(all);

  tellOtherTabs();
  one.press("See the result");
  expect(one.text()).toContain(THIRD.title.en); // the other tab did the second
  expect(home.text()).toContain(`Mini lessons 2 / ${LESSONS.length}`);

  // The next day, the same lesson again in a tab that was open all the time.
  setTime("2026-12-24T09:00");
  await two.goTo(`/en/b1/lessons/${FIRST.slug}`);
  finish(two, FIRST, "en");
  expect(saved()).toEqual(all);
});

test("after a lesson in the middle, the next one by order is offered, not an earlier open one", async () => {
  const tab = await reload(`/en/b1/lessons/${SECOND.slug}`);
  finish(tab, SECOND, "en");
  tab.press("See the result");
  expect(tab.text()).toContain(THIRD.title.en);
  expect(tab.text()).not.toContain(FIRST.title.en);
  await follow(tab, "Start the lesson", `/en/b1/lessons/${THIRD.slug}`);
});
