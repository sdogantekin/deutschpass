import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, MemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { DeckFile } from "../../src/b1/card";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";

vi.mock("../../src/analytics");

const KEY = "deutschpass.progress";
const TODAY = "2026-03-10";
const MIXED_PAGE = "routes/b1-mixed.tsx";
const BAMF =
  "https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html";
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
const events = () => vi.mocked(track).mock.calls;
const answers = () => within(main()).getAllByRole("button", { name: /gesetz/i });
/** The texts of the box for returning users, with its button. */
const box = () =>
  [...main().querySelector("h2")!.parentElement!.children].map((part) => part.textContent);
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
const examFrom = (startedAt: number): Progress["exam"] => ({
  ...fullProgress().exam!,
  startedAt,
});
const yesterday = { day: "2026-03-09", newCards: 10, streak: 3 };
const WAITING = { state: "be", results: results(120), cards: cards(57, 4), cardDay: yesterday } as const;

// --- New users ---

const NEW_USER = {
  tr: [
    "Alman vatandaşlığına hazırlan",
    "Ücretsiz, üyeliksiz, Türkçe destekli",
    "Gerçek bir sınav sorusu dene",
    "Alman anayasasının adı nedir?",
    "Başvuru için genellikle ikisi de gerekir:",
    "Başka şartlar ve muafiyetler de var.",
  ],
  en: [
    "Prepare for German citizenship",
    "Free, no sign-up, with help in English",
    "Try a real exam question",
    "What is the German constitution called?",
    "To apply, you usually need both:",
    "There are also other requirements and exemptions.",
  ],
} as const;

test.each([
  ["tr", /^Vatandaşlık testi Einbürgerungstest$/, /^Deutsch B1 Kelime kartları$/, "Resmî bilgi: BAMF (Almanca)"],
  ["en", /^Citizenship test Einbürgerungstest$/, /^Deutsch B1 Vocabulary flashcards$/, "Official information: BAMF (in German)"],
] as const)("/%s shows a new user a question, both sections, and the note", async (language, ...names) => {
  await open(`/${language}`);
  for (const text of NEW_USER[language]) expect(within(main()).getByText(text)).toBeDefined();
  expect(within(main()).getByText("Wie heißt die deutsche Verfassung?").lang).toBe("de");
  expect(answers().map((answer) => answer.querySelector("[lang=de]")!.textContent)).toEqual([
    "Volksgesetz", "Bundesgesetz", "Deutsches Gesetz", "Grundgesetz",
  ]);
  expect(names.map((name) => link(name).getAttribute("href"))).toEqual([
    `/${language}/test`,
    `/${language}/b1`,
    BAMF,
  ]);
  expect(main().textContent).not.toMatch(/doğru cevap|correct answer|Grundgesetz 23|proclaimed/i);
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
    for (const text of NEW_USER[language]) expect(page.textContent).toContain(text);
    expect(page.textContent).toContain("Einbürgerungstest");
    expect(page.textContent).not.toMatch(/57|120|bekliyor|waiting/);
    expect(page.querySelectorAll("a")).toHaveLength(3);
    // app.css hides it from users with saved progress.
    expect(page.firstElementChild!.className).toBe("until-progress");
  }
});

test.each<[string, Partial<Progress>, string]>([
  ["a new user", {}, "Prepare for German citizenship"],
  ["a returning user", WAITING, "Today"],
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
  expect(h2()).toBe("14 cards are waiting");
});

// --- The first question ---

const answered = (correct: boolean, translation: string) => [
  "question_answered",
  { scope: "general", question_id: "gen-006", correct, source: "home", translation },
];

test.each([
  ["/en", 3, true, "Your answer is correct.", "en", /^The Grundgesetz was proclaimed/, "Next question"],
  ["/tr", 0, false, "Cevabın yanlış. Doğru cevap: Grundgesetz", "tr", /^Grundgesetz 23 Mayıs 1949/, "Sıradaki soru"],
] as const)("on %s answer %i gets feedback, an explanation, and one way to go on", async (...args) => {
  const [url, index, correct, feedback, translation, explanation, next] = args;
  await open(url);
  await user.click(answers()[index]);

  expect(document.activeElement!.textContent).toBe(feedback);
  expect(within(main()).getByText(explanation)).toBeDefined();
  // The button comes into view, and then the feedback, which matters more.
  const scrolled = vi.mocked(Element.prototype.scrollIntoView).mock.contexts;
  expect(scrolled.slice(-2)).toEqual([link(next), document.activeElement]);
  // The view stays, although the user is not new any more.
  expect(within(main()).getByText(NEW_USER[translation][0])).toBeDefined();
  expect(saved().results).toEqual({
    "gen-006": { correct: Number(correct), wrong: Number(!correct), streak: Number(correct) },
  });
  expect(events()).toEqual([answered(correct, translation)]);
});

test("the first answer is final, also on a double tap", async () => {
  await open();
  await user.dblClick(answers()[0]);
  expect(within(main()).queryAllByRole("button", { name: /gesetz/i })).toEqual([]);
  expect(saved().results["gen-006"]).toEqual({ correct: 0, wrong: 1, streak: 0 });
  expect(events()).toHaveLength(1);
});

test("a hidden translation stays hidden, and the event says so", async () => {
  await open();
  await user.click(screen.getByRole("button", { name: "Hide translation" }));
  expect(main().textContent).not.toContain("What is the German constitution called?");
  // This choice alone does not make a returning user.
  await open();
  expect(h1()).toBe("Prepare for German citizenship");
  expect(main().textContent).not.toContain("What is the German constitution called?");
  await user.click(answers()[3]);
  expect(events()).toEqual([answered(true, "hidden")]);
  expect(within(main()).getByText(/^The Grundgesetz was proclaimed/)).toBeDefined();
});

test("after the answer, a language switch and a reload show the page for returning users", async () => {
  await open();
  await user.click(answers()[3]);
  await user.click(screen.getByRole("link", { name: "Türkçe" }));
  await waitFor(() => expect(h1()).toBe("Bugün"));
  expect(box()).toEqual(["299 soru kaldı", "Alıştırmaya devam et"]);
  await user.click(screen.getByRole("link", { name: "English" }));
  await waitFor(() => expect(h1()).toBe("Today"));
  await open();
  expect(h1()).toBe("Today");
  expect(saved().results["gen-006"]).toEqual(RIGHT);
  expect(events()).toEqual([]);
});

test("without an answer, a language switch keeps the question", async () => {
  await open();
  await user.click(screen.getByRole("link", { name: "Türkçe" }));
  await waitFor(() => expect(h1()).toBe("Alman vatandaşlığına hazırlan"));
  expect(answers()).toHaveLength(4);
});

test("the question goes on into practice at once, without the same question again", async () => {
  const router = await open();
  await user.click(answers()[3]);
  vi.setSystemTime(Date.now() + 1000);
  await user.click(link("Next question"));
  await waitFor(() => expect(h2()).toContain("Question 1 of 299"));
  expect(router.state.location.pathname).toBe("/en/test/practice");
  expect(events().slice(1)).toEqual([
    ["module_selected", { module: "citizenship_test", source: "first_question" }],
  ]);
  await act(() => router.navigate(-1));
  expect(h1()).toBe("Today");
});

// --- Returning users ---

const [attempt] = fullProgress().attempts;

test.each<[string, Partial<Progress>, boolean]>([
  ["nothing", {}, false],
  ["a state", { state: "be" }, false],
  ["a hidden translation", { contentLanguage: "de" }, false],
  ["a bookmark", { bookmarks: ["gen-001"] }, false],
  ["a study place", { study: { scope: "state", positions: { general: 9, state: 2 } } }, false],
  ["an answer", { results: results(1) }, true],
  ["an answer for another state", { state: "be", results: { "by-001": RIGHT } }, true],
  ["a card", { cards: cards(1, 0) }, true],
  ["a finished exam", { attempts: [attempt] }, true],
  ["a running exam", { exam: examFrom(Date.now()) }, true],
])("with %s saved, the user is returning: %#", async (_, progress, isReturning) => {
  save(progress);
  await open();
  expect(h1()).toBe(isReturning ? "Today" : "Prepare for German citizenship");
});

const examStart = new Date(`${TODAY}T11:30`).getTime();
const ALL_CARDS = cards(CARD_IDS.length, 0);

test.each<[string, Partial<Progress>, string[], string, "b1" | "citizenship_test"]>([
  [
    "a running exam, before the cards",
    { ...WAITING, exam: examFrom(examStart) },
    ["You have an exam in progress.", "Continue exam"],
    "/en/test/exam", "citizenship_test",
  ],
  [
    "an exam whose time is over",
    { exam: examFrom(examStart - 3_600_000) },
    ["The time for your exam is over.", "See your result"],
    "/en/test/exam", "citizenship_test",
  ],
  [
    "cards",
    WAITING,
    ["14 cards are waiting", "10 new words, 4 to repeat", "Continue"],
    "/en/b1/mixed", "b1",
  ],
  [
    "one card",
    { cards: cards(9, 1), cardDay: { ...yesterday, day: TODAY } },
    ["1 card is waiting", "1 to repeat", "Continue"],
    "/en/b1/mixed", "b1",
  ],
  [
    "some cards done today",
    { ...WAITING, cardDay: { day: TODAY, newCards: 5, streak: 4 }, cardsByDay: { [TODAY]: 5 } },
    ["9 cards are waiting", "5 new words, 4 to repeat", "Continue"],
    "/en/b1/mixed", "b1",
  ],
  [
    "no card left today",
    { cards: cards(57, 0), cardDay: { day: TODAY, newCards: 10, streak: 4 }, cardsByDay: { [TODAY]: 10 } },
    ["You have finished today's cards!", "Practice questions"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "all cards started, the last ones today",
    { cards: ALL_CARDS, cardDay: { day: TODAY, newCards: 2, streak: 4 }, cardsByDay: { [TODAY]: 2 } },
    ["Done for today", "Practice questions"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "all cards started, and none due",
    { cards: ALL_CARDS, cardDay: yesterday },
    ["You have no cards to repeat today.", "Practice questions"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "only the test used",
    { state: "be", results: results(120) },
    ["190 questions left", "Continue practicing"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "one question left",
    { results: results(299) },
    ["1 question left", "Continue practicing"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "all questions answered",
    { results: results(300) },
    ["You have answered all questions!", "Continue practicing"],
    "/en/test/practice", "citizenship_test",
  ],
  [
    "an exam without a single answer",
    { attempts: [attempt] },
    ["300 questions left", "Start practicing"],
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
  expect(box()).toEqual(["Bir sınavın devam ediyor.", "Sınava devam et"]);
  vi.setSystemTime(examStart + 3_600_000);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(box()).toEqual(["Sınavının süresi doldu.", "Sonucu gör"]);
});

test.each([
  ["/tr", /^Vatandaşlık testi 120 \/ 310 soru$/, "Cevapladığın: 120 / 310 soru", /^Deutsch B1 57 \/ 360 kelime$/, "10 yeni kelime, 4 tekrar", "14 kart seni bekliyor", "Bugün: 14 kart"],
  ["/en", /^Citizenship test 120 \/ 310 questions$/, "Answered: 120 of 310 questions", /^Deutsch B1 57 \/ 360 words$/, "10 new words, 4 to repeat", "14 cards are waiting", "Today: 14 cards"],
])("on %s the numbers are those of the sections", async (url, test, onTest, b1, offer, waiting, onB1) => {
  save(WAITING);
  const router = await open(url);
  expect(box().slice(0, 2)).toEqual([waiting, offer]);
  const widths = [...main().querySelectorAll<HTMLElement>("[style]")].map((bar) => parseFloat(bar.style.width));
  expect(widths).toEqual([expect.closeTo((120 / 310) * 100), expect.closeTo((57 / 360) * 100)]);

  await user.click(link(test));
  await waitFor(() => expect(router.state.location.pathname).toBe(`${url}/test`));
  expect(screen.getByText(onTest)).toBeDefined();
  await act(() => router.navigate(url));
  await user.click(link(b1));
  await waitFor(() => expect(router.state.location.pathname).toBe(`${url}/b1`));
  expect(screen.getByText(onB1)).toBeDefined();
  expect(screen.getByText(offer)).toBeDefined();
  const started = [...main().querySelectorAll("li:has(a)")].map((item) => parseInt(/(\d+) \/ \d+/.exec(item.textContent!)![1]));
  expect(started.reduce((sum, number) => sum + number, 0)).toBe(57);

  expect(events()).toEqual([
    ["module_selected", { module: "citizenship_test", source: "section" }],
    ["module_selected", { module: "b1", source: "section" }],
  ]);
});

test("a card that no deck has any more does not count", async () => {
  save({ cards: { ...cards(2, 1), "gone-001": { box: 1, due: TODAY } }, cardDay: { ...yesterday, day: TODAY } });
  await open();
  expect(h2()).toBe("1 card is waiting");
  expect(link("Deutsch B1 2 / 360 words")).toBeDefined();
});

test("a new user can open a section too, once per double click", async () => {
  const { slow, finish } = slowPage("routes/b1.tsx");
  await open("/en", slow);
  await user.dblClick(link(/^Deutsch B1/));
  await finish();
  await waitFor(() => expect(h1()).toBe("Deutsch B1"));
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
  expect(h2()).toBe("You have finished today's cards!");
  vi.setSystemTime(new Date("2026-03-11T00:00"));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(h2()).toBe("10 cards are waiting");
  save({ results: results(5) });
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(h2()).toBe("295 questions left");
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
  expect(h1()).toBe("Today");
  await finish();
  await waitFor(() => expect(card()).not.toBeNull());
  expect(events().filter(([event]) => event === started[0])).toEqual([started]);
});

test.each([
  [/^Citizenship test/, "Citizenship test"],
  [/^Deutsch B1/, "Deutsch B1"],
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
