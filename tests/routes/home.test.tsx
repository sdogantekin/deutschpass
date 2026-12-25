import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, MemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { DeckFile } from "../../src/b1/card";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { FACTS } from "../../src/content-facts";
import { fullProgress } from "../fixtures/progress";

vi.mock("../../src/analytics");

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10";
const MIXED_PAGE = "routes/b1-mixed.tsx";
const LESSONS = FACTS.tips.length;
const WORDS = FACTS.decks.flatMap(({ cards }) => cards).length;
const [LESSON, NEXT] = [...FACTS.tips].sort((a, b) => a.order - b.order);
/** The first lesson is done. */
const tips = { [LESSON.slug]: "2026-03-09" };
const allTips = Object.fromEntries(FACTS.tips.map(({ slug }) => [slug, "2026-03-09"]));
const WRONG = { correct: 0, wrong: 1, streak: 0 };
const RIGHT = { correct: 1, wrong: 0, streak: 1 };

const files = import.meta.glob<DeckFile>("../../content/b1/decks/*.json", {
  eager: true,
  import: "default",
});
const CARD_IDS = Object.values(files).flatMap(({ cards }) => cards.map(({ id }) => id));

let track: typeof import("../../src/analytics").track;
let user: UserEvent;

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
  user = userEvent.setup();
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.doUnmock("../../src/b1/decks");
  vi.doUnmock("../../src/citizenship/catalog");
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url = "/en", slow?: { file: string; until: Promise<null> }) {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  return openApp(url, slow);
}

/** A page that opens only after the call of `finish`. */
function slowPage(file: string) {
  let finish = () => {};
  const until = new Promise<null>((resolve) => {
    finish = () => resolve(null);
  });
  return { slow: { file, until }, finish: () => act(async () => finish()) };
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const main = () => screen.getByRole("main");
const h1 = () => screen.getByRole("heading", { level: 1 }).textContent;
const h2 = () => screen.getAllByRole("heading", { level: 2 })[0].textContent;
const link = (name: string | RegExp) => within(main()).getByRole("link", { name });
const answersList = () => main().querySelector("article ul")!;
const events = () => vi.mocked(track).mock.calls;
const answers = () => within(main()).getAllByRole("button", { name: /gesetz/i });
/** The texts of the dark box for returning users: label, name, text, button. */
const box = () =>
  [...document.querySelector(".dark-box")!.children].map((part) => part.textContent);
/** The rows of both sections, each with its two texts. */
const rows = () =>
  [...main().querySelectorAll(".divide-y-2 > *")].map((row) => row.textContent);
/** Started cards. The first `due` of them are due. */
const cards = (count: number, due: number): Progress["cards"] =>
  Object.fromEntries(
    CARD_IDS.slice(0, count).map((id, index) => [
      id,
      { box: 2, due: index < due ? TODAY : "2026-03-15" },
    ]),
  );
const results = (count: number): Progress["results"] =>
  Object.fromEntries(
    Array.from({ length: count }, (_, index) => [
      `gen-${String(index + 1).padStart(3, "0")}`,
      RIGHT,
    ]),
  );
/** The tenth question of an exam is on screen. */
const examFrom = (startedAt: number): Progress["exam"] => ({
  ...fullProgress().exam!,
  questionIds: Object.keys(results(33)),
  answers: Array(33).fill(null),
  flagged: [],
  position: 9,
  startedAt,
});
const yesterday = { day: "2026-03-09", newCards: 10, streak: 3 };
const WAITING = { state: "be", results: results(120), cards: cards(57, 4), cardDay: yesterday } as const;

test.each([
  ["a returning user", WAITING, "Home page"],
  ["a new user", {}, "Prepare for German citizenship in English"],
])("the menu on the About page gives %s the focus on the heading", async (_, progress, title) => {
  save(progress);
  await open("/en/about"); // a page that needs neither the progress nor the day
  expect(document.activeElement).toBe(document.body);
  await user.click(screen.getByRole("link", { name: "Home" }));
  expect(h1()).toBe(title);
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
});

// --- New users ---

/** Every text of the page in its order, without the answers. */
const NEW_USER = {
  tr: [
    "Alman vatandaşlığına kendi dilinde hazırlan",
    "Vatandaşlık testinin resmî sorularını Türkçe açıklamalarıyla çöz, B1 Almancanı güçlendir.",
    "Ücretsiz. Üyelik gerekmez.",
    "Vatandaşlık testi",
    "Resmî sorular, Türkçe açıklamalar. 33 soruda 17 doğru yeter.",
    "Almanca B1",
    "Kelimeleri kartlarla, kuralları mini derslerle öğren.",
    "Bir soruyla bilgini ölç",
    "Wie heißt die deutsche Verfassung?",
    "Alman anayasasının adı nedir?",
  ],
  en: [
    "Prepare for German citizenship in English",
    "Practice the official citizenship test questions with explanations in English, and improve your B1 German.",
    "Free. No sign-up needed.",
    "Citizenship test",
    "Official questions, explained in English. You pass with 17 of 33.",
    "German B1",
    "Learn words with cards, and rules with mini lessons.",
    "Try a question",
    "Wie heißt die deutsche Verfassung?",
    "What is the German constitution called?",
  ],
} as const;

/** The texts are on the page, one after the other. */
function expectInOrder(page: Element, texts: readonly string[]) {
  const places = texts.reduce<number[]>(
    (found, text) => [...found, page.textContent!.indexOf(text, found.at(-1) ?? 0)],
    [],
  );
  expect(places, page.textContent!).not.toContain(-1);
}

test.each(["tr", "en"] as const)("/%s shows a new user what it is, both sections, then a question", async (language) => {
  await open(`/${language}`);
  expectInOrder(main(), NEW_USER[language]);
  expect(h1()).toBe(NEW_USER[language][0]);
  expect(within(main()).getByText("Wie heißt die deutsche Verfassung?").lang).toBe("de");
  expect(answers().map((answer) => answer.querySelector("[lang=de]")!.textContent)).toEqual([
    "Volksgesetz", "Bundesgesetz", "Deutsches Gesetz", "Grundgesetz",
  ]);
  const links = within(main()).getAllByRole("link");
  expect(links.map((element) => element.getAttribute("href"))).toEqual([
    `/${language}/test`,
    `/${language}/b1`,
  ]);
  // The whole box is the link.
  expect(links.map((element) => element.textContent)).toEqual([
    NEW_USER[language].slice(3, 5).join(" "),
    NEW_USER[language].slice(5, 7).join(" "),
  ]);
  expect(main().textContent).not.toMatch(/doğru cevap|correct answer:|answer is|Grundgesetz 23|proclaimed/i);
  // No notes, and no other requirements (D51).
  expect(main().textContent).not.toMatch(/taslak|draft|resmî değil|unofficial|not official|muafiyet|exemption|BAMF/i);
  expect(events()).toEqual([]);
});

test("the prerendered page has everything for new users, and nothing from storage", async () => {
  save(WAITING);
  await open();
  const { default: Home } = await import("../../src/routes/home");
  for (const language of ["tr", "en"] as const) {
    const html = renderToString(
      <MemoryRouter initialEntries={[`/${language}`]}>
        <Home />
      </MemoryRouter>,
    );
    const page = new DOMParser().parseFromString(html, "text/html").body;
    expectInOrder(page, NEW_USER[language]);
    expect(page.textContent).not.toMatch(/57|120|Devam et|Continue/);
    expect(page.querySelectorAll("a")).toHaveLength(2);
    // app.css hides it from users with saved progress.
    expect(page.firstElementChild!.className).toContain("until-progress");
  }
});

test.each<[string, Partial<Progress>, string]>([
  ["a new user", {}, NEW_USER.en[0]],
  ["a returning user", WAITING, "Home page"],
])("the page starts for %s without an error, and nothing stays hidden", async (_, progress, heading) => {
  save(progress);
  await open();
  cleanup();
  vi.resetModules();
  const { default: Home } = await import("../../src/routes/home");
  const routes = [{ path: "/en", element: <Home /> }];
  const router = createMemoryRouter(routes, { initialEntries: ["/en"] });
  const page = <RouterProvider router={router} />;
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const container = document.body.appendChild(document.createElement("div"));
  container.innerHTML = renderToString(page);
  render(page, { container, hydrate: true });
  expect(h1()).toBe(heading);
  expect(container.querySelector(".until-progress")).toBeNull();
  expect(error).not.toHaveBeenCalled();
});

test("the home page loads neither the questions nor the decks", async () => {
  save(WAITING);
  vi.resetModules();
  vi.doMock("../../src/b1/decks", () => {
    throw new Error("The home page imports the decks");
  });
  vi.doMock("../../src/citizenship/catalog", () => {
    throw new Error("The home page imports the catalog");
  });
  const { default: Home } = await import("../../src/routes/home");
  render(<RouterProvider router={createMemoryRouter([{ path: "/", element: <Home /> }])} />);
  expect(box()[2]).toBe("14 cards: 10 new words, 4 to repeat");
});

// --- The first question ---

const answered = (correct: boolean, translation: string) => [
  "question_answered",
  { scope: "general", question_id: "gen-006", correct, source: "home", translation },
];

test.each([
  ["/en", 3, true, "Your answer is correct.", "en", /^The Grundgesetz was proclaimed/, ["Prepare for the citizenship test", "Prepare for German B1"]],
  ["/tr", 0, false, "Cevabın yanlış. Doğru cevap: Grundgesetz", "tr", /^Grundgesetz 23 Mayıs 1949/, ["Vatandaşlık testine hazırlan", "B1 Almancaya hazırlan"]],
] as const)("on %s answer %i gets feedback, an explanation, and two ways to go on", async (...args) => {
  const [url, index, correct, feedback, translation, explanation, next] = args;
  await open(url);
  const write = vi.spyOn(Storage.prototype, "setItem");
  await user.click(answers()[index]);
  expect(write).not.toHaveBeenCalled();

  expect(document.activeElement!.textContent).toBe(feedback);
  expect(within(main()).getByText(explanation)).toBeDefined();
  const question = answersList().closest("section")!;
  expect(within(question).getAllByRole("link").map(({ textContent }) => textContent)).toEqual(next);
  // The buttons come into view, and then the feedback, which matters more.
  const scrolled = vi.mocked(Element.prototype.scrollIntoView).mock.contexts;
  expect(scrolled.slice(-2)).toEqual([link(next[0]).closest(".scroll-mb-4"), document.activeElement]);
  // Only to try: the view stays, and nothing is saved (D53).
  expect(h1()).toBe(NEW_USER[translation][0]);
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(events()).toEqual([answered(correct, translation)]);
});

test("the first answer is final, also on a double tap", async () => {
  await open();
  await user.dblClick(answers()[0]);
  expect(within(main()).queryAllByRole("button", { name: /gesetz/i })).toEqual([]);
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(events()).toHaveLength(1);
});

test("a hidden translation stays hidden, and the event says so", async () => {
  await open();
  await user.click(screen.getByRole("button", { name: "Hide translation" }));
  expect(main().textContent).not.toContain("What is the German constitution called?");
  // This choice alone does not make a returning user.
  await open();
  expect(h1()).toBe(NEW_USER.en[0]);
  expect(main().textContent).not.toContain("What is the German constitution called?");
  await user.click(answers()[3]);
  expect(events()).toEqual([answered(true, "hidden")]);
  expect(within(main()).getByText(/^The Grundgesetz was proclaimed/)).toBeDefined();
});

test("after the answer, a language switch and a reload show the open question again", async () => {
  await open();
  await user.click(answers()[3]);
  await user.click(screen.getByRole("link", { name: "TR Türkçe" }));
  await waitFor(() => expect(h1()).toBe(NEW_USER.tr[0]));
  expect(answers()).toHaveLength(4);
  await open();
  expect(h1()).toBe(NEW_USER.en[0]);
  expect(answers()).toHaveLength(4);
  expect(saved()?.results ?? {}).toEqual({});
});

test("the answer leaves saved choices as they are, and stays on screen when another tab saves", async () => {
  save({ state: "be", bookmarks: ["gen-001"] });
  const before = localStorage.getItem(KEY);
  await open();
  await user.click(answers()[0]);
  expect(localStorage.getItem(KEY)).toBe(before);
  act(() => {
    save({ results: results(1) });
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(h1()).toBe(NEW_USER.en[0]);
  expect(document.activeElement!.textContent).toMatch(/^Your answer is wrong/);
});

test("after the answer, the citizenship test starts at 0", async () => {
  await open();
  await user.click(answers()[3]);
  vi.setSystemTime(Date.now() + 1000);
  await user.click(link("Prepare for the citizenship test"));
  expect(await screen.findByText("Answered: 0 of 300 questions")).toBeDefined();
  expect(link("Start practicing")).toBeDefined();
});

test("without an answer, a language switch keeps the question", async () => {
  await open();
  await user.click(screen.getByRole("link", { name: "TR Türkçe" }));
  await waitFor(() => expect(h1()).toBe(NEW_USER.tr[0]));
  expect(answers()).toHaveLength(4);
});

test.each([
  ["Prepare for the citizenship test", "/en/test", "citizenship_test", "Citizenship test"],
  ["Prepare for German B1", "/en/b1", "b1", "German B1"],
])("after the answer, %s leads to %s, and nothing starts by itself", async (name, url, module, title) => {
  const router = await open();
  expect(within(main()).queryByRole("link", { name })).toBeNull();
  await user.click(answers()[3]);
  vi.setSystemTime(Date.now() + 1000);
  await user.click(link(name));
  await waitFor(() => expect(router.state.location.pathname).toBe(url));
  expect(h1()).toBe(title);
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  expect(events().slice(1)).toEqual([["module_selected", { module, source: "first_question" }]]);

  // Also not on the pages where practice and cards run.
  await act(() => router.navigate("/en/test/practice"));
  await waitFor(() => expect(h2()).toBe("Choose your questions"));
  await act(() => router.navigate("/en/b1/mixed"));
  expect(main().querySelector("article")).toBeNull();
  expect(events()).toHaveLength(2);

  // Still a new user, with the open question.
  await act(() => router.navigate("/en"));
  expect(h1()).toBe(NEW_USER.en[0]);
  expect(answers()).toHaveLength(4);
});

test("after the answer, the page of the cards with all decks loads only once it is touched", async () => {
  await open();
  await user.click(answers()[3]);
  await waitFor(() => expect(inAdvance()).toContain("/en-test.js"));
  expect(inAdvance().join()).not.toContain("b1");
  fireEvent.touchStart(link("Prepare for German B1"));
  await waitFor(() => expect(inAdvance()).toContain("/en-b1.js"));
});

// --- Returning users ---

const attempt = {
  ...fullProgress().attempts[0],
  questionIds: Object.keys(results(33)),
  answers: Array(33).fill(null),
};

test.each<[string, Partial<Progress>, boolean]>([
  ["nothing", {}, false],
  ["a state", { state: "be" }, false],
  ["a hidden translation", { contentLanguage: "de" }, false],
  ["a bookmark", { bookmarks: ["gen-001"] }, false],
  ["a study place", { study: { scope: "state", positions: { general: 9, state: 2 } } }, false],
  ["an answer", { results: results(1) }, true],
  ["an answer for another state", { state: "be", results: { "by-001": RIGHT } }, true],
  ["a card", { cards: cards(1, 0) }, true],
  ["a tip", { tips: { satzbau: "2026-12-23" } }, true],
  ["a finished exam", { attempts: [attempt] }, true],
  ["a running exam", { exam: examFrom(Date.now()) }, true],
])("with %s saved, the user is returning: %#", async (_, progress, isReturning) => {
  save(progress);
  await open();
  expect(h1()).toBe(isReturning ? "Home page" : NEW_USER.en[0]);
});

const examStart = new Date(`${TODAY}T11:30`).getTime();
const ALL_CARDS = cards(CARD_IDS.length, 0);
const QUESTIONS = "Citizenship test questions";

test.each<[string, Partial<Progress>, string[], string, "b1" | "citizenship_test"]>([
  [
    "a running exam, before the cards",
    { ...WAITING, exam: examFrom(examStart) },
    ["Where you left off", "Exam simulation", "Question 10 of 33, 30 min left", "Continue"],
    "/en/test/exam", "citizenship_test",
  ],
  [
    "an exam whose time is over",
    { exam: examFrom(examStart - 3_600_000) },
    ["Your result is ready", "Exam simulation", "The time for your exam is over.", "See your result"],
    "/en/test/exam", "citizenship_test",
  ],
  [
    "cards, before the first one of the day",
    WAITING,
    ["Your cards for today", "Mixed deck", "14 cards: 10 new words, 4 to repeat", "Continue"],
    "/en/b1/mixed", "b1",
  ],
  [
    "one card",
    { cards: cards(9, 1), cardDay: { ...yesterday, day: TODAY } },
    ["Your cards for today", "Mixed deck", "1 card: 1 to repeat", "Continue"],
    "/en/b1/mixed", "b1",
  ],
  [
    "some cards done today",
    { ...WAITING, cardDay: { day: TODAY, newCards: 5, streak: 4 }, cardsByDay: { [TODAY]: 5 } },
    ["Where you left off", "Mixed deck", "9 cards left: 5 new words, 4 to repeat", "Continue"],
    "/en/b1/mixed", "b1",
  ],
  [
    "no card left today",
    { cards: cards(57, 0), cardDay: { day: TODAY, newCards: 10, streak: 4 }, cardsByDay: { [TODAY]: 10 } },
    ["You have finished today's cards!", QUESTIONS, "300 questions left", "Start"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "all cards started, the last ones today",
    { cards: ALL_CARDS, cardDay: { day: TODAY, newCards: 2, streak: 4 }, cardsByDay: { [TODAY]: 2 } },
    ["You have finished today's cards!", QUESTIONS, "300 questions left", "Start"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "all cards started, and none due",
    { cards: ALL_CARDS, cardDay: yesterday },
    ["You have no cards to repeat today.", QUESTIONS, "300 questions left", "Start"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "only the test used",
    { state: "be", results: results(120) },
    ["Where you left off", QUESTIONS, "190 questions left", "Continue"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "one question left",
    { results: results(299) },
    ["Where you left off", QUESTIONS, "1 question left", "Continue"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "all questions answered",
    { results: results(300) },
    ["You have answered all questions!", "Exam simulation", "33 questions, 60 min", "Start"],
    "/en/test/exam", "citizenship_test",
  ],
  [
    "all questions answered, and no card left today",
    { results: results(300), cards: ALL_CARDS, cardDay: yesterday },
    ["You have answered all questions!", "Exam simulation", "33 questions, 60 min", "Start"],
    "/en/test/exam", "citizenship_test",
  ],
  [
    "all questions answered, some of them wrong",
    { results: { ...results(300), "gen-007": WRONG, "gen-008": WRONG } },
    ["You have answered all questions!", "Your mistakes", "2 questions", "Review them"],
    "/en/test/review", "citizenship_test",
  ],
  [
    "one answer",
    { results: results(1) },
    ["Where you left off", QUESTIONS, "1 question answered, good start!", "Continue"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "29 answers",
    { results: results(29) },
    ["Where you left off", QUESTIONS, "29 questions answered, good start!", "Continue"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "30 answers",
    { results: results(30) },
    ["Where you left off", QUESTIONS, "270 questions left", "Continue"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "only lessons",
    { tips },
    ["Your next mini lesson", NEXT.title.en, NEXT.description.en, "Start the lesson"],
    `/en/b1/lessons/${NEXT.slug}`, "b1",
  ],
  [
    "lessons, and no card left today",
    { tips, cards: cards(57, 0), cardDay: { day: TODAY, newCards: 10, streak: 4 }, cardsByDay: { [TODAY]: 10 } },
    ["You have finished today's cards!", NEXT.title.en, NEXT.description.en, "Start the lesson"],
    `/en/b1/lessons/${NEXT.slug}`, "b1",
  ],
  [
    "lessons, and cards for today",
    { ...WAITING, results: {}, tips },
    ["Your cards for today", "Mixed deck", "14 cards: 10 new words, 4 to repeat", "Continue"],
    "/en/b1/mixed", "b1",
  ],
  [
    "lessons and an answer",
    { tips, results: results(1) },
    ["Where you left off", QUESTIONS, "1 question answered, good start!", "Continue"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "lessons and a finished exam, but no practice",
    { tips, attempts: [attempt] },
    ["Your next step", QUESTIONS, "300 questions left", "Start"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "all lessons done, and nothing else",
    { tips: allTips },
    ["Your next step", QUESTIONS, "300 questions left", "Start"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "an exam without a single answer",
    { attempts: [attempt] },
    ["Your next step", QUESTIONS, "300 questions left", "Start"],
    "/en/test/practice", "citizenship_test",
  ],
])("the box with %s", async (_, progress, texts, url, module) => {
  save(progress);
  const router = await open();
  expect(box()).toEqual(texts);
  const button = link(texts.at(-1)!);
  expect(button.getAttribute("href")).toBe(url);
  expect(events()).toEqual([]);

  await user.click(button);
  await waitFor(() => expect(router.state.location.pathname).not.toBe("/en"));
  expect(events()[0]).toEqual(["module_selected", { module, source: "continue" }]);
  expect(events().filter(([event]) => event === "module_selected")).toHaveLength(1);
});

test("the time of an exam runs out while the page is open", async () => {
  save({ exam: examFrom(examStart) });
  await open("/tr");
  expect(box()).toEqual(["Kaldığın yer", "Sınav simülasyonu", "Soru 10 / 33, 30 dakika kaldı", "Devam et"]);
  vi.setSystemTime(examStart + 3_600_000);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(box()).toEqual(["Sonucun hazır", "Sınav simülasyonu", "Sınavının süresi doldu.", "Sonucu gör"]);
});

test.each([
  ["/tr", "Alıştırma 120 / 310 soru", "Vatandaşlık testi", "Cevapladığın: 120 / 310 soru", `Kelime kartları 57 / ${WORDS} kelime`, "10 yeni kelime, 4 tekrar", "14 kart", "Bugün: 14 kart"],
  ["/en", "Practice 120 / 310 questions", "Citizenship test", "Answered: 120 of 310 questions", `Vocabulary flashcards 57 / ${WORDS} words`, "10 new words, 4 to repeat", "14 cards", "Today: 14 cards"],
])("on %s the numbers are those of the sections", async (url, practice, test, onTest, b1, offer, waiting, onB1) => {
  save(WAITING);
  const router = await open(url);
  expect(box()[2]).toBe(`${waiting}: ${offer}`);
  expect(link(practice)).toBeDefined();
  const widths = [...main().querySelectorAll<HTMLElement>("[style]")].map((bar) => parseFloat(bar.style.width));
  expect(widths).toEqual([expect.closeTo((120 / 310) * 100), expect.closeTo((57 / WORDS) * 100), 0]);

  await user.click(link(test));
  await waitFor(() => expect(router.state.location.pathname).toBe(`${url}/test`));
  expect(screen.getByText(onTest)).toBeDefined();
  await act(() => router.navigate(url));
  await user.click(link(b1));
  await waitFor(() => expect(router.state.location.pathname).toBe(`${url}/b1`));
  expect(screen.getByText(onB1)).toBeDefined();
  expect(screen.getByText(offer)).toBeDefined();
  // 40 cards of the first deck and 17 of the second. The others show only their size.
  const started = [...main().querySelectorAll("li:has(a)")].map((item) => Number(/(\d+) \/ \d+/.exec(item.textContent!)?.[1] ?? 0));
  expect(started.filter((number) => number > 0)).toHaveLength(2);
  expect(started.reduce((sum, number) => sum + number, 0)).toBe(57);

  expect(events()).toEqual([
    ["module_selected", { module: "citizenship_test", source: "section" }],
    ["module_selected", { module: "b1", source: "section" }],
  ]);
});

test.each<[string, Partial<Progress>, string[]]>([
  [
    "/tr",
    { ...WAITING, results: { ...results(112), "gen-200": WRONG, "gen-201": WRONG }, attempts: [{ ...attempt, score: 16 }, { ...attempt, score: 17 }] },
    ["Alıştırma 114 / 310 soru", "Yanlışların 2 soru", "Sınav simülasyonu Son: 17 / 33, geçtin", `Kelime kartları 57 / ${WORDS} kelime`, `Mini dersler 0 / ${LESSONS}`],
  ],
  [
    "/en",
    { results: { "gen-200": WRONG }, attempts: [{ ...attempt, score: 17 }, { ...attempt, score: 16 }] },
    ["Practice 1 / 300 questions", "Your mistakes 1 question", "Exam simulation Last: 16 / 33, goal 17", `Vocabulary flashcards 0 / ${WORDS} words`, `Mini lessons 0 / ${LESSONS}`],
  ],
  [
    "/en",
    { results: results(3) },
    ["Practice 3 / 300 questions", "Exam simulation 33 questions, 60 min", `Vocabulary flashcards 0 / ${WORDS} words`, `Mini lessons 0 / ${LESSONS}`],
  ],
])("on %s the sections show the last exam and their parts: %#", async (url, progress, texts) => {
  save(progress);
  await open(url);
  expect(rows()).toEqual(texts);
  expect(within(main()).getAllByRole("link").slice(1).map((element) => element.textContent)).toEqual([
    url === "/tr" ? "Vatandaşlık testi" : "Citizenship test",
    ...texts.slice(0, -2),
    url === "/tr" ? "Almanca B1" : "German B1",
    ...texts.slice(-2),
  ]);
});

test.each([
  ["Citizenship test", "/en/test", "citizenship_test"],
  [/^Practice/, "/en/test/practice", "citizenship_test"],
  [/^Your mistakes/, "/en/test/review", "citizenship_test"],
  [/^Exam simulation/, "/en/test/exam", "citizenship_test"],
  ["German B1", "/en/b1", "b1"],
  [/^Vocabulary flashcards/, "/en/b1", "b1"],
  [/^Mini lessons/, "/en/b1/lessons", "b1"],
] as const)("%s leads to %s, with one event", async (name, url, module) => {
  save({ ...WAITING, results: { "gen-200": WRONG } });
  const router = await open();
  await user.click(link(name));
  await waitFor(() => expect(router.state.location.pathname).toBe(url));
  expect(events()).toEqual([["module_selected", { module, source: "section" }]]);
});

test("the dark box opens the lesson, not its running exercises", async () => {
  save({ tips });
  await open();
  const { startTipSession } = await import("../../src/b1/tip-session");
  act(() => startTipSession(NEXT.slug, 5));
  await user.click(link("Start the lesson"));
  expect(await screen.findByRole("button", { name: "Go on with question 1" })).toBeDefined();
});

test("the row of the lessons counts the ones that exist", async () => {
  save({ tips: { ...tips, gone: "2026-03-09" } });
  await open();
  expect(link(`Mini lessons 1 / ${LESSONS}`)).toBeDefined();
});

test("the days of the week show only once a card was rated or a lesson done", async () => {
  const week = () => within(main()).queryByRole("list");
  save({ results: results(3) });
  await open();
  expect(week()).toBeNull();
  // Also a lesson that does not exist any more.
  save({ tips: { ...tips, gone: "2026-03-08" } });
  await open();
  expect(within(week()!).getAllByRole("listitem")[0].textContent).toBe("MonMonday, practiced");
  expect(screen.getByText("2 days in a row")).toBeDefined();
  save(WAITING);
  await open();
  expect(within(week()!).getAllByRole("listitem")).toHaveLength(7);
  expect(week()!.compareDocumentPosition(main().querySelector(".dark-box")!)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
});

test("a card that no deck has any more does not count", async () => {
  save({ cards: { ...cards(2, 1), "gone-001": { box: 1, due: TODAY } }, cardDay: { ...yesterday, day: TODAY } });
  await open();
  expect(box()[2]).toBe("1 card: 1 to repeat");
  expect(link(`Vocabulary flashcards 2 / ${WORDS} words`)).toBeDefined();
});

test("a new user can open a section too, once per double click", async () => {
  const { slow, finish } = slowPage("routes/b1.tsx");
  await open("/en", slow);
  await user.dblClick(link(/^German B1/));
  await finish();
  await waitFor(() => expect(h1()).toBe("German B1"));
  expect(events()).toEqual([["module_selected", { module: "b1", source: "section" }]]);
});

test.each([
  [TODAY, "3 days in a row"],
  ["2026-03-09", "3 days in a row"],
  ["2026-03-08", undefined],
])("the streak with the last card on %s is %s", async (day, text) => {
  save({ ...WAITING, cardDay: { ...yesterday, day } });
  await open();
  expect(screen.queryByText("3 days in a row")?.textContent).toBe(text);
});

test("a new day and another tab change the box in the open page", async () => {
  save({ cards: cards(3, 0), cardDay: { day: TODAY, newCards: 10, streak: 1 }, cardsByDay: { [TODAY]: 10 } });
  await open();
  expect(box()[0]).toBe("You have finished today's cards!");
  vi.setSystemTime(new Date("2026-03-11T00:00"));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(box()[2]).toBe("10 cards: 10 new words");
  save({ results: results(5) });
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(box()[2]).toBe("5 questions answered, good start!");
});

/** The files that the page asks for in advance. */
const inAdvance = () =>
  [...document.querySelectorAll("link[href$='.js']")].map((file) => file.getAttribute("href"));

test("the home page loads the page of the cards, with all decks, only once it is touched", async () => {
  save(WAITING);
  await open();
  await new Promise((resolve) => setTimeout(resolve, 200)); // it may start a bit later
  expect(inAdvance()).toEqual([]);
  fireEvent.touchStart(link("Continue"));
  await waitFor(() => expect(inAdvance()).toContain("/en-b1-mixed.js"));
});

test("the home page loads the page of the questions in advance, but no page with decks", async () => {
  save({ results: results(5) });
  await open();
  await waitFor(() => expect(inAdvance()).toContain("/en-test-practice.js"));
  expect(inAdvance().join()).not.toContain("b1");
});

test("a double click on the main button counts once", async () => {
  save(WAITING);
  const { slow, finish } = slowPage(MIXED_PAGE);
  await open("/en", slow);
  await user.dblClick(link("Continue"));
  expect(link("Loading…")).toBeDefined();
  expect(events()).toEqual([["module_selected", { module: "b1", source: "continue" }]]);
  await finish();
});

test("only progress of a newer version has a notice", async () => {
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...WAITING, version: 99 }));
  await open();
  expect(within(main()).getByRole("status").textContent).toMatch(/newer version of Deutschpass/);
  expect(answers()).toHaveLength(4);
});

test.each([
  ["full", ["setItem"]],
  ["blocked", ["setItem", "getItem"]],
] as const)("with %s storage, there is no notice, also after an answer", async (_, methods) => {
  for (const method of methods) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error("no storage");
    });
  }
  await open();
  await user.click(answers()[3]);
  expect(document.activeElement!.textContent).toBe("Your answer is correct.");
  expect(events()).toHaveLength(1);
  expect(within(main()).queryByRole("status")).toBeNull();
});

// --- The start request for cards ---

const started = [
  "flashcard_session_started",
  { deck_id: "mixed", due_count: 4, new_count: 10, beyond_goal: false },
];
const CONTINUE = ["module_selected", { module: "b1", source: "continue" }];
const card = () => main().querySelector("article");

test("the cards start at once, with one event, and only once per tap", async () => {
  save(WAITING);
  const router = await open();
  await user.click(link("Continue"));
  await waitFor(() => expect(card()).not.toBeNull());
  expect(router.state.location.pathname).toBe("/en/b1/mixed");
  expect(events()).toEqual([CONTINUE, started]);

  // A reload has no request, so nothing starts by itself.
  await open("/en/b1/mixed");
  expect(card()).toBeNull();
  expect(events()).toEqual([]);
});

test("on a slow connection, the cards start when the page is ready", async () => {
  save(WAITING);
  const { slow, finish } = slowPage(MIXED_PAGE);
  await open("/en", slow);
  await user.click(link("Continue"));
  await user.click(link("Loading…")); // it takes long, so once more
  expect(events().map(([event]) => event)).toEqual(["module_selected", "module_selected"]);
  expect(h1()).toBe("Home page");
  await finish();
  await waitFor(() => expect(card()).not.toBeNull());
  expect(events().filter(([event]) => event === started[0])).toEqual([started]);
});

test.each([
  [/^Citizenship test/, "Citizenship test"],
  [/^German B1/, "German B1"],
])("a start is forgotten if the user goes to %s first", async (name, heading) => {
  save(WAITING);
  const { slow, finish } = slowPage(MIXED_PAGE);
  const router = await open("/en", slow);
  await user.click(link("Continue"));
  await user.click(link(name));
  await waitFor(() => expect(h1()).toBe(heading));
  await finish();
  await act(() => router.navigate("/en/b1/mixed"));
  expect(card()).toBeNull();
  expect(events().map(([event]) => event)).not.toContain(started[0]);
});

test("nothing starts if another tab did the last card before the page is ready", async () => {
  save({ ...WAITING, cards: cards(57, 1), cardDay: { ...yesterday, day: TODAY } });
  const { slow, finish } = slowPage(MIXED_PAGE);
  await open("/en", slow);
  await user.click(link("Continue"));
  save({ ...WAITING, cards: cards(57, 0), cardDay: { ...yesterday, day: TODAY } });
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  await finish();
  await waitFor(() => expect(h1()).toBe("Mixed deck"));
  expect(card()).toBeNull();
  expect(events()).toEqual([CONTINUE]);
});

test("a running session goes on, and a practice round or a report does not", async () => {
  save(WAITING);
  const router = await open();
  const { startCardSession } = await import("../../src/b1/card-session");
  const cardOnScreen = () => card()!.textContent;

  await act(async () => startCardSession("mixed", CARD_IDS.slice(0, 2)));
  await act(() => router.navigate("/en/b1/mixed"));
  const first = cardOnScreen();
  await act(() => router.navigate("/en"));
  await user.click(link("Continue"));
  await waitFor(() => expect(card()).not.toBeNull());
  expect(cardOnScreen()).toBe(first);
  expect(events()).toEqual([CONTINUE]);

  for (const session of [[CARD_IDS.slice(0, 2), true], [[], false]] as const) {
    await act(() => router.navigate("/en"));
    await act(async () => startCardSession("mixed", [...session[0]], session[1]));
    vi.mocked(track).mockClear();
    await user.click(link("Continue"));
    await waitFor(() => expect(events()).toEqual([CONTINUE, started]));
    expect(card()).not.toBeNull();
  }
});

test("a click for a new tab starts nothing in this one", async () => {
  save(WAITING);
  const router = await open();
  // jsdom cannot open tabs.
  document.addEventListener("click", (event) => event.preventDefault(), { once: true });
  fireEvent.click(link("Continue"), { metaKey: true });
  await act(() => router.navigate("/en/b1/mixed"));
  expect(card()).toBeNull();
  expect(events()).toEqual([CONTINUE]);
});

test("a request for the cards starts nothing in a single deck", async () => {
  save(WAITING);
  const router = await open();
  const { requestStart, takeStartRequest } = await import("../../src/lib/start-request");
  requestStart("cards");
  await act(() => router.navigate("/en/b1/cards/wohnen"));
  expect(card()).toBeNull();
  expect(takeStartRequest("cards")).toBe(false); // dropped
  expect(events()).toEqual([]);
});
