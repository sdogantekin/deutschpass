import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalogJson from "../../content/citizenship/questions.json";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";

vi.mock("../../src/analytics");

const KEY = "deutschpass.progress";
const WRONG = { correct: 0, wrong: 1, streak: 0 };

let track: typeof import("../../src/analytics").track;
let user: UserEvent;

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
  const realUser = userEvent.setup();
  user = {
    ...realUser,
    click(element) {
      wait();
      return realUser.click(element);
    },
  };
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url = "/en/test/practice") {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  const router = openApp(url);
  await screen.findByRole("heading", { level: 2 });
  return router;
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
/** Not a double tap: the clock moves on. */
const wait = (ms = 1000) => vi.setSystemTime(Date.now() + ms);
const question = (id: string) => catalogJson.find((q) => q.id === id)!;
const heading = () => screen.getByRole("heading", { level: 2 });
const press = (name: string) =>
  user.click(screen.getByRole("button", { name }));
const pick = (name: string) => user.click(screen.getByRole("radio", { name }));
const answers = () =>
  [...document.querySelectorAll<HTMLButtonElement>("article li button")];

/** Chooses the correct answer of the question, or the one after it. */
async function answer(id: string, correct: boolean) {
  await user.click(
    answers()[(question(id).correctIndex + (correct ? 0 : 1)) % 4],
  );
}

test("a session in catalog order: feedback, one record and one event per question", async () => {
  await open();
  await pick("As in the catalog");
  await press("Start");
  expect(heading().textContent).toBe(
    `Question 1 of 300${question("gen-001").text.de}`,
  );
  expect(document.activeElement).toBe(heading());
  expect(track).not.toHaveBeenCalled();

  await answer("gen-001", false);
  const feedback = document.activeElement!;
  const { answers: texts, correctIndex } = question("gen-001");
  expect(feedback.textContent).toBe(
    `Your answer is wrong. Correct answer: ${texts[correctIndex].de}`,
  );
  expect(feedback.querySelector('[lang="de"]')!.textContent).toBe(
    texts[correctIndex].de,
  );
  expect(screen.getByText("Your answer is wrong")).toBeDefined();
  expect(screen.getByText(question("gen-001").explanation.en)).toBeDefined();
  expect(saved().results).toEqual({ "gen-001": WRONG });
  expect(track).toHaveBeenCalledExactlyOnceWith("question_answered", {
    scope: "general",
    question_id: "gen-001",
    correct: false,
    source: "practice",
    translation: "en",
  });

  await press("Next");
  expect(document.activeElement).toBe(heading());
  await answer("gen-002", true);
  expect(document.activeElement!.textContent).toBe("Your answer is correct.");
  expect(track).toHaveBeenLastCalledWith("question_answered", {
    scope: "general",
    question_id: "gen-002",
    correct: true,
    source: "practice",
    translation: "en",
  });

  // Going back shows the answer and offers no second one.
  await press("Previous");
  expect(screen.getByText("Your answer is wrong")).toBeDefined();
  expect(answers()).toEqual([]);
  expect(saved().results["gen-001"]).toEqual(WRONG);
  expect(track).toHaveBeenCalledTimes(2);
});

test("before the answer, the solution is not on the page", async () => {
  await open();
  await pick("As in the catalog");
  await press("Start");
  const article = document.querySelector("article")!;
  expect(answers()).toHaveLength(4);
  expect(article.innerHTML).not.toContain(question("gen-001").explanation.en);
  expect(article.textContent).not.toMatch(/correct answer|explanation/i);
});

test("the second click of a double click on Next does not answer", async () => {
  await open();
  await press("Start");
  fireEvent.click(answers()[0], { detail: 2 });
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(track).not.toHaveBeenCalled();

  answers()[0].focus();
  await user.keyboard("{Enter}");
  expect(Object.keys(saved().results)).toHaveLength(1);
  expect(track).toHaveBeenCalledOnce();
});

test("a double click on Start does not skip the first question", async () => {
  await open();
  wait();
  fireEvent.click(screen.getByRole("button", { name: "Start" }), { detail: 1 });
  const next = () => screen.getByRole("button", { name: "Next" });
  fireEvent.click(next(), { detail: 2 });
  expect(heading().textContent).toContain("Question 1 of 300");

  // Some phones report both taps as single clicks.
  wait(399);
  fireEvent.click(next(), { detail: 1 });
  expect(heading().textContent).toContain("Question 1 of 300");

  // Fast clicks on the same button count.
  wait(400);
  fireEvent.click(next(), { detail: 1 });
  fireEvent.click(next(), { detail: 2 });
  expect(heading().textContent).toContain("Question 3 of 300");
});

test("two choices in quick succession both count, but a double tap on Start is still safe", async () => {
  await open();
  wait();
  const option = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });
  const tap = (element: Element) => fireEvent.click(element, { detail: 1 });
  tap(option("Only general questions").closest("label")!);
  tap(option("As in the catalog").closest("label")!);
  expect(option("Only general questions").checked).toBe(true);
  expect(option("As in the catalog").checked).toBe(true);

  wait();
  tap(screen.getByRole("button", { name: "Start" }));
  tap(screen.getByRole("button", { name: "Next" }));
  expect(heading().textContent).toContain("Question 1 of 300");
});

test("a double click on Next does not finish the session", async () => {
  save({ bookmarks: ["gen-001", "gen-002"] });
  await open();
  await pick("Bookmarked");
  await press("Start");
  const button = (name: string) => screen.getByRole("button", { name });
  wait();
  fireEvent.click(button("Next"), { detail: 1 });
  fireEvent.click(button("Finish"), { detail: 2 });
  expect(heading().textContent).toContain("Question 2 of 2");

  button("Finish").focus();
  await user.keyboard("{Enter}");
  expect(heading().textContent).not.toContain("Question");
});

test("random order is not the catalog order", async () => {
  await open();
  vi.spyOn(Math, "random").mockReturnValue(0);
  await press("Start");
  expect(heading().textContent).toContain("Question 1 of 300");
  expect(heading().textContent).not.toContain(question("gen-001").text.de);
});

test("the saved content language is used", async () => {
  save({ contentLanguage: "de" });
  await open();
  await pick("As in the catalog");
  await press("Start");
  const article = document.querySelector("article")!;
  expect(article.textContent).toContain(question("gen-001").text.de);
  expect(article.querySelector('[lang="en"]')).toBeNull();
});

test("a practice goes on after a look at the home page", async () => {
  await open();
  await pick("As in the catalog");
  await press("Start");
  await answer("gen-001", true);
  await press("Next");
  const place = heading().textContent;
  await user.click(screen.getByRole("link", { name: "Home" }));
  await user.click(screen.getByRole("link", { name: "Continue" }));
  await waitFor(() => expect(heading().textContent).toBe(place));
});

test("a session is over for good when the state changes", async () => {
  save({ state: "be" });
  const router = await open();
  await press("Start");
  // On the test home, so the practice page does not see Bavaria at all.
  await user.click(screen.getByRole("link", { name: "Citizenship test" }));
  await press("Change");
  await user.selectOptions(screen.getByRole("combobox"), "Bavaria");
  await user.selectOptions(screen.getByRole("combobox"), "Berlin");
  await user.click(screen.getByRole("link", { name: "Read questions with answers" }));
  await act(() => router.navigate("/en/test/practice"));
  expect(heading().textContent).toBe("Choose your questions");
});

test("a second answer in the same moment does not count", async () => {
  await open();
  await pick("As in the catalog");
  await press("Start");
  const [first, second] = answers();
  act(() => {
    first.click();
    second.click();
  });
  const { correct, wrong } = saved().results["gen-001"];
  expect(correct + wrong).toBe(1);
  expect(track).toHaveBeenCalledOnce();
});

test("wrong answers: the list stays when a question leaves the wrong list", async () => {
  save({
    state: "be",
    results: {
      "gen-002": { correct: 1, wrong: 1, streak: 1 },
      "gen-003": { correct: 4, wrong: 1, streak: 4 },
      "be-001": WRONG,
    },
  });
  await open();
  await pick("Answered wrong");
  await pick("As in the catalog");
  expect(screen.getByText("Questions: 2")).toBeDefined();
  await press("Start");
  expect(track).toHaveBeenCalledExactlyOnceWith("review_session_started", {
    type: "wrong",
    count: 2,
  });

  await answer("gen-002", true);
  expect(heading().textContent).toContain("Question 1 of 2");
  await press("Next");
  expect(heading().textContent).toContain(question("be-001").text.de);
  await answer("be-001", false);
  expect(track).toHaveBeenLastCalledWith("question_answered", {
    scope: "state",
    question_id: "be-001",
    correct: false,
    source: "practice",
    translation: "en",
  });

  await press("Finish");
  expect(heading().textContent).toBe("Practice finished");
  expect(document.activeElement).toBe(heading());
  expect(
    [...document.querySelectorAll("dl dd")].map((dd) => dd.textContent),
  ).toEqual(["1", "1", "0"]);

  expect(
    screen
      .getByRole("link", { name: "Mistakes and bookmarks" })
      .getAttribute("href"),
  ).toBe("/en/test/review");

  // The options stay.
  await press("New practice");
  expect(document.activeElement).toBe(heading());
  expect(screen.getByText("Questions: 1")).toBeDefined();
});

test("bookmarks can be added in a session, and practiced", async () => {
  save({ bookmarks: ["gen-007"] });
  await open();
  await pick("Bookmarked");
  await press("Start");
  expect(track).toHaveBeenCalledExactlyOnceWith("review_session_started", {
    type: "bookmarked",
    count: 1,
  });
  const box = screen.getByRole<HTMLInputElement>("checkbox");
  expect(box.checked).toBe(true);
  await user.click(box);
  expect(saved().bookmarks).toEqual([]);
  expect(track).toHaveBeenCalledOnce();
  expect(heading().textContent).toContain(question("gen-007").text.de);
  await user.click(box);
  expect(saved().bookmarks).toEqual(["gen-007"]);
  expect(track).toHaveBeenLastCalledWith("question_bookmarked", {
    question_id: "gen-007",
  });
});

test("a session can be ended early", async () => {
  await open();
  await pick("Not answered yet");
  await press("Start");
  await user.click(answers()[0]);
  await press("End practice");
  expect(document.activeElement).toBe(heading());
  expect(
    [...document.querySelectorAll("dl dd")].at(-1)!.textContent,
  ).toBe("299");
  expect(track).not.toHaveBeenCalledWith(
    "review_session_started",
    expect.anything(),
  );
});

test("empty lists say why, and cannot be started", async () => {
  save({ results: { "gen-001": { correct: 1, wrong: 0, streak: 1 } } });
  await open();
  const start = () => screen.queryByRole("button", { name: "Start" });
  expect(screen.getByText("Choose your state to add its questions.")).toBeDefined();

  await pick("Answered wrong");
  expect(screen.getByText(/^There are no wrong answers/)).toBeDefined();
  expect(start()).toBeNull();
  await pick("Bookmarked");
  expect(screen.getByText(/^You have no bookmarks here/)).toBeDefined();
  await pick("Only questions about your state");
  expect(screen.getByText(/^Choose your state to practice/)).toBeDefined();
  expect(start()).toBeNull();

  await pick("All");
  await user.selectOptions(screen.getByRole("combobox"), "Berlin");
  expect(screen.getByText("Questions: 10")).toBeDefined();
  expect(start()).not.toBeNull();
});

test("when everything is answered, the filter for new questions says so", async () => {
  save({
    results: Object.fromEntries(catalogJson.map(({ id }) => [id, WRONG])),
  });
  await open();
  await pick("Not answered yet");
  expect(screen.getByText(/^You have already answered all/)).toBeDefined();
});

test("a session survives a language switch, but not another state or a reload", async () => {
  save({ state: "be" });
  await open();
  await pick("As in the catalog");
  await press("Start");
  await answer("gen-001", true);
  await user.click(screen.getByRole("link", { name: "TR Türkçe" }));
  expect(heading().textContent).toContain("Soru 1 / 310");
  expect(screen.getByText("Cevabın doğru")).toBeDefined();
  expect(track).toHaveBeenCalledTimes(2); // the answer and the language

  save({ ...saved(), state: "by" });
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
  expect(heading().textContent).toBe("Sorularını seç");

  await open();
  expect(heading().textContent).toBe("Choose your questions");
  expect(track).not.toHaveBeenCalled();
});

test("the prerendered page has nothing from storage and no questions", async () => {
  save(fullProgress());
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Page } = await import("../../src/routes/test-practice");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <MemoryRouter initialEntries={["/en/test/practice/"]}>
      <Page />
    </MemoryRouter>,
  );
  expect(read).not.toHaveBeenCalled();
  expect(page.querySelector("h1")!.textContent).toBe("Practice");
  expect(page.textContent).toContain("Loading questions…");
  expect(page.querySelector("h2, input, select")).toBeNull();
});

const goOn = () =>
  user.click(screen.getByRole("link", { name: /^(Start|Continue) practicing$/ }));
/** Opens the page of the citizenship test, which has no second heading. */
async function openTest(slow?: Promise<null>) {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  return openApp(
    "/en/test",
    slow && { file: "routes/test-practice.tsx", until: slow },
  );
}

test("the main button starts at once with new questions, and without an event", async () => {
  save({ state: "be", results: { "gen-001": WRONG } });
  await openTest();
  await goOn();
  await waitFor(() => expect(heading().textContent).toContain("Question 1 of 309"));
  expect(track).not.toHaveBeenCalled();

  // Only this visit. Afterwards the options are there as before.
  await press("End practice");
  await press("New practice");
  expect(heading().textContent).toBe("Choose your questions");
});

test("with only wrong questions left, the main button starts them, also without an event", async () => {
  const results = Object.fromEntries(
    catalogJson.map(({ id }) => [id, { correct: 1, wrong: 0, streak: 1 }]),
  );
  save({ results: { ...results, "gen-009": WRONG } });
  await openTest();
  await goOn();
  await waitFor(() => expect(heading().textContent).toContain("Question 1 of 1"));
  expect(heading().textContent).toContain(question("gen-009").text.de);
  expect(track).not.toHaveBeenCalled();
});

test("the main button goes on with a running session, and replaces a finished one", async () => {
  save({ bookmarks: ["gen-001", "gen-002"] });
  const router = await open();
  await pick("Bookmarked");
  await pick("As in the catalog");
  await press("Start");
  await press("Next");
  await act(() => router.navigate("/en/test"));
  await goOn();
  await waitFor(() => expect(heading().textContent).toContain("Question 2 of 2"));

  await press("Finish");
  await act(() => router.navigate("/en/test"));
  await goOn();
  await waitFor(() => expect(heading().textContent).toContain("Question 1 of 300"));
});

test("a reload or a visit without the main button starts nothing", async () => {
  await openTest();
  await goOn();
  await waitFor(() => expect(heading().textContent).toContain("Question 1 of 300"));
  await open();
  expect(heading().textContent).toBe("Choose your questions");
});

test("a start is forgotten if the user goes somewhere else before the page is ready", async () => {
  let finishLoading = () => {};
  const router = await openTest(
    new Promise((resolve) => {
      finishLoading = () => resolve(null);
    }),
  );
  await goOn();
  expect(router.state.navigation.location?.pathname).toBe("/en/test/practice");
  await user.click(screen.getByRole("link", { name: "Read questions with answers" }));
  await screen.findByRole("heading", { level: 1, name: "Read questions with answers" });

  finishLoading();
  await act(() => router.navigate("/en/test/practice"));
  await screen.findByRole("heading", { level: 1, name: "Practice" });
  await waitFor(() => expect(heading().textContent).toBe("Choose your questions"));
});

test("a start waits for the slow page, also if the user stays", async () => {
  let finishLoading = () => {};
  await openTest(
    new Promise((resolve) => {
      finishLoading = () => resolve(null);
    }),
  );
  await goOn();
  await act(async () => finishLoading());
  await waitFor(() => expect(heading().textContent).toContain("Question 1 of 300"));
});

test("the translation can be hidden at the question, for all questions, until it is shown again", async () => {
  await open();
  await pick("As in the catalog");
  await press("Start");
  const article = () => document.querySelector("article")!;
  const translation = () => screen.queryByText(question("gen-001").text.en);
  expect(translation()).not.toBeNull();

  await press("Hide translation");
  expect(document.activeElement!.textContent).toBe("Show translation");
  expect(article().querySelector('[lang="en"]')).toBeNull();
  expect(saved().contentLanguage).toBe("de");
  expect(track).not.toHaveBeenCalled();

  // The event says what was visible at the moment of the answer. The
  // explanation stays in the page language.
  await answer("gen-001", true);
  await press("Show translation");
  expect(vi.mocked(track).mock.calls).toEqual([
    [
      "question_answered",
      {
        scope: "general",
        question_id: "gen-001",
        correct: true,
        source: "practice",
        translation: "hidden",
      },
    ],
  ]);
  expect(translation()).not.toBeNull();
  expect(saved().contentLanguage).toBe("de_en");

  await press("Hide translation");
  await press("Next");
  expect(article().querySelector('[lang="en"]')).toBeNull();
  await user.click(screen.getByRole("link", { name: "TR Türkçe" }));
  await press("Çeviriyi göster");
  expect(article().querySelector('[lang="tr"]')).not.toBeNull();
  expect(saved().contentLanguage).toBe("de_tr");
});

test("a double tap on the main button does not answer the first question", async () => {
  // With the page and the questions already loaded, the answers come at once.
  const router = await open();
  await act(() => router.navigate("/en/test"));
  await goOn();
  await waitFor(() => expect(heading().textContent).toContain("Question 1 of 300"));
  wait(200);
  fireEvent.click(answers()[0], { detail: 1 });
  expect(track).not.toHaveBeenCalled();
  wait(400);
  fireEvent.click(answers()[0], { detail: 1 });
  expect(track).toHaveBeenCalledOnce();
});

test.each(["metaKey", "ctrlKey", "shiftKey", "altKey"])(
  "a click with %s leaves no start request and no other change behind",
  async (modifier) => {
    save({ bookmarks: ["gen-001", "gen-002"], results: { "gen-003": WRONG } });
    const router = await open();
    await pick("Bookmarked");
    await press("Start");
    await press("Next");
    await act(() => router.navigate("/en/test"));
    // jsdom cannot open tabs.
    document.addEventListener("click", (event) => event.preventDefault(), { once: true });
    fireEvent.click(screen.getByRole("link", { name: "Choose the questions" }), { [modifier]: true });
    await act(() => router.navigate("/en/test/practice"));
    expect(heading().textContent).toContain("Question 2 of 2");

    await press("Finish");
    await act(() => router.navigate("/en/test"));
    document.addEventListener("click", (event) => event.preventDefault(), { once: true });
    fireEvent.click(screen.getByRole("link", { name: "Continue practicing" }), { [modifier]: true });
    await act(() => router.navigate("/en/test/practice"));
    expect(heading().textContent).toBe("Practice finished");
  },
);

test("choosing the questions ends a running session and opens the start screen", async () => {
  const router = await open();
  await press("Start");
  await user.click(answers()[0]);
  const { results } = saved();
  await act(() => router.navigate("/en/test"));
  await user.click(screen.getByRole("link", { name: "Choose the questions" }));
  await waitFor(() => expect(heading().textContent).toBe("Choose your questions"));
  expect(saved().results).toEqual(results);
});

test("choosing the questions right after the main button starts nothing", async () => {
  save({ results: { "gen-003": WRONG } });
  let finishLoading = () => {};
  await openTest(
    new Promise((resolve) => {
      finishLoading = () => resolve(null);
    }),
  );
  await goOn();
  await user.click(screen.getByRole("link", { name: "Choose the questions" }));
  await act(async () => finishLoading());
  await waitFor(() => expect(heading().textContent).toBe("Choose your questions"));
});

test("the event has the language on screen, not the saved one", async () => {
  save({ contentLanguage: "de_tr" });
  await open();
  await press("Start");
  await user.click(answers()[0]);
  expect(track).toHaveBeenCalledExactlyOnceWith(
    "question_answered",
    expect.objectContaining({ translation: "en" }),
  );
});

test("the second click of a double click does not show the translation again", async () => {
  await open();
  await press("Start");
  const toggle = screen.getByRole("button", { name: "Hide translation" });
  wait();
  fireEvent.click(toggle, { detail: 1 });
  fireEvent.click(toggle, { detail: 2 });
  expect(toggle.textContent).toBe("Show translation");
  expect(saved().contentLanguage).toBe("de");
});
