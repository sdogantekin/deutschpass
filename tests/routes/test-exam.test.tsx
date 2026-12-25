import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalogJson from "../../content/citizenship/questions.json";
import {
  emptyProgress,
  type Progress,
  type RunningExam,
} from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";

vi.mock("../../src/analytics");

const KEY = "deutschpass.progress";
const CATALOG = "../../content/citizenship/questions.json";
const MINUTE = 60_000;
const SOLUTION_LABELS = [
  "Correct answer",
  "Your answer is correct",
  "Your answer is wrong",
  "Explanation",
];

let track: typeof import("../../src/analytics").track;
let user: UserEvent;

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ shouldAdvanceTime: true });
  user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  // Not in jsdom.
  Element.prototype.scrollIntoView = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.doUnmock(CATALOG);
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url = "/en/test/exam") {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  const router = openApp(url);
  await waitFor(() => expect(screen.queryByText(/^Loading questions|^Sorular yükleniyor/)).toBeNull());
  return router;
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const question = (id: string) => catalogJson.find((q) => q.id === id)!;
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => user.click(button(name));
const heading = () => document.querySelector("article h2")!;
const radios = () => screen.getAllByRole<HTMLInputElement>("radio");
const path = (router: Awaited<ReturnType<typeof open>>) =>
  router.state.location.pathname;
const examEvents = () =>
  vi.mocked(track).mock.calls.filter(([event]) => event.startsWith("exam_"));

/** 30 general questions and 3 of Berlin, started `minutes` ago. */
function runningExam(minutes = 10, change: Partial<RunningExam> = {}): RunningExam {
  const questionIds = [
    ...catalogJson.slice(0, 30).map(({ id }) => id),
    "be-001",
    "be-002",
    "be-003",
  ];
  return {
    startedAt: Date.now() - minutes * MINUTE,
    state: "be",
    questionIds,
    answers: questionIds.map(() => null),
    flagged: [],
    position: 0,
    ...change,
  };
}

/** Another tab saves this progress. */
function saveInOtherTab(progress: Partial<Progress>) {
  save(progress);
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
}

test("a full exam: start, answer, change, flag, jump, finish", async () => {
  const router = await open();
  expect(screen.queryByRole("button", { name: "Start exam" })).toBeNull();
  await user.selectOptions(screen.getByRole("combobox"), "Berlin");
  await press("Start exam");
  expect(examEvents()).toEqual([["exam_started", { state: "be" }]]);
  expect(document.activeElement).toBe(heading());
  expect(heading().textContent).toContain("Question 1 of 33");

  const { questionIds, startedAt } = saved().exam!;
  const { correctIndex, explanation } = question(questionIds[0]);
  await user.click(radios()[(correctIndex + 1) % 4]);
  await user.click(radios()[correctIndex]);
  expect(radios().map(({ checked }) => checked).indexOf(true)).toBe(correctIndex);
  expect(saved().exam!.answers[0]).toBe(correctIndex);
  expect(saved().results).toEqual({});
  const main = screen.getByRole("main");
  expect(main.innerHTML).not.toContain(explanation.en);
  // Whole labels, because some questions contain a word like "incorrect".
  for (const label of SOLUTION_LABELS) {
    expect(within(main).queryByText(label)).toBeNull();
  }

  await user.click(screen.getByRole("checkbox"));
  expect(screen.getByRole<HTMLInputElement>("checkbox").checked).toBe(true);
  expect(saved().exam!.flagged).toEqual([questionIds[0]]);
  expect(button("Question 1, Answered, Flagged").getAttribute("aria-current")).toBe("true");
  await press("Question 33");
  expect(document.activeElement).toBe(heading());
  expect(heading().textContent).toContain("Question 33 of 33");
  expect(button("Question 33").getAttribute("aria-current")).toBe("true");
  expect(button("Question 1, Answered, Flagged").getAttribute("aria-current")).toBeNull();

  expect(screen.queryByRole("dialog")).toBeNull();
  await press("Finish exam");
  const dialog = screen.getByRole("dialog", { name: "Finish the exam?" });
  expect(dialog.textContent).toContain("Not answered: 32.");
  expect(dialog.textContent).toContain("Flagged questions: 1.");
  expect(document.activeElement!.textContent).toBe("Finish the exam?");
  await user.click(within(dialog).getByRole("button", { name: "Continue exam" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(saved().exam).not.toBeNull();
  expect(examEvents()).toHaveLength(1);

  await press("Finish exam");
  await press("Finish and see the result");
  await waitFor(() => expect(path(router)).toBe("/en/test/results"));
  await waitFor(() => expect(document.activeElement!.textContent).toBe("Your results"));
  expect(saved().exam).toBeNull();
  expect(saved().attempts).toHaveLength(1);
  expect(saved().attempts[0]).toMatchObject({ startedAt, score: 1 });
  expect(examEvents()).toHaveLength(2);
  expect(track).toHaveBeenLastCalledWith("exam_completed", {
    score: 1,
    passed: false,
    duration_sec: saved().attempts[0].durationSec,
    unanswered: 32,
  });
});

test("a reload and a language switch resume the exam with the right time, without an event", async () => {
  save({ state: "by", exam: runningExam(20, { position: 4, answers: [2, ...Array(32).fill(null)] }) });
  await open();
  expect(heading().textContent).toContain("Question 5 of 33");
  expect(screen.getByRole("timer").textContent).toMatch(/^Time left: (40:00|39:5\d)$/);
  expect(screen.getByRole("main").textContent).toContain("State: Berlin");
  expect(button("Question 1, Answered")).toBeDefined();

  await user.click(screen.getByRole("link", { name: "TR Türkçe" }));
  expect(heading().textContent).toContain("Soru 5 / 33");
  expect(examEvents()).toEqual([]);
});

test.each([
  ["Citizenship test", "/en/test", "You have an exam in progress."],
  ["Home", "/en", "Where you left off"],
])("the link %s leaves a running exam as it is, without an event", async (name, url, note) => {
  save({ state: "be", exam: runningExam() });
  const router = await open();
  const before = saved().exam;

  await user.click(screen.getByRole("link", { name }));

  expect(path(router)).toBe(url);
  expect(screen.getByText(note)).toBeDefined();
  expect(saved().exam).toEqual(before);
  expect(track).not.toHaveBeenCalled();
});

test("the code of the results page is loaded early, to finish without internet", async () => {
  save({ state: "be" });
  const router = await open();
  const preloaded = () =>
    [...document.querySelectorAll("link[rel=modulepreload]")].map((link) =>
      link.getAttribute("href"),
    );
  expect(preloaded()).toEqual(["/en-test-results.js"]);

  await act(() => router.navigate("/tr/test/exam"));
  expect(preloaded()).toContain("/tr-test-results.js");
});

test("the timer counts down, and is announced only at 10, 5, and 1 minutes", async () => {
  save({ state: "be", exam: runningExam(0) });
  await open();
  const region = screen.getByRole("timer").nextElementSibling!;
  expect(region.getAttribute("role")).toBe("status");
  const texts = new Set<string>();
  for (let second = 0; second < 59 * 60 + 30; second++) {
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    texts.add(region.textContent!);
  }
  expect([...texts].filter(Boolean)).toEqual([
    "Minutes left: 10",
    "Minutes left: 5",
    "Minutes left: 1",
  ]);
  expect(region.textContent).toBe("");
  expect(screen.getByRole("timer").textContent).toMatch(/00:(30|29|28)$/);
});

test("after sleep, the time is right as soon as the tab is visible", async () => {
  save({ state: "be", exam: runningExam(0) });
  await open();
  vi.setSystemTime(Date.now() + 30 * MINUTE); // no timer runs
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(screen.getByRole("timer").textContent).toMatch(/(30:00|29:5\d)$/);
});

test.each([
  ["within a second", () => vi.advanceTimersByTime(1000)],
  [
    "when the tab becomes visible",
    () => document.dispatchEvent(new Event("visibilitychange")),
  ],
])("an exam that ended during sleep is submitted %s", async (_, wakeUp) => {
  save({ state: "be", exam: runningExam(10) });
  await open("/en/test/study");
  vi.setSystemTime(Date.now() + 60 * MINUTE); // no timer runs
  act(() => void wakeUp());
  expect(saved().attempts).toHaveLength(1);
  expect(examEvents()).toHaveLength(1);
});

test("going back from the results skips the exam page", async () => {
  save({ state: "be", exam: runningExam() });
  const router = await open("/en/test");
  await user.click(screen.getByRole("link", { name: /^Exam simulation/ }));
  await press("Finish exam");
  await press("Finish and see the result");
  await waitFor(() => expect(path(router)).toBe("/en/test/results"));
  await act(() => router.navigate(-1));
  expect(path(router)).toBe("/en/test");
});

test("the exam card says when an exam is running", async () => {
  const note = () => screen.queryByText("You have an exam in progress.");
  save({ state: "be" });
  await open("/en/test");
  expect(note()).toBeNull();

  save({ state: "be", exam: runningExam(59) });
  await open("/en/test");
  expect(note()!.closest("a")!.getAttribute("href")).toBe("/en/test/exam");
  act(() => {
    vi.advanceTimersByTime(MINUTE + 1000);
  });
  expect(note()).toBeNull();

  // Over, but without the questions it cannot be submitted yet.
  save({ state: "be", exam: runningExam(61) });
  vi.doMock(CATALOG, () => {
    throw new Error("offline");
  });
  await open("/en/test");
  expect(saved().exam).not.toBeNull();
  expect(note()).toBeNull();
});

test("at 0:00 the exam is submitted once and the results open", async () => {
  save({ state: "be", exam: runningExam(59) });
  const router = await open();
  await user.click(radios()[question("gen-001").correctIndex]);
  act(() => {
    vi.advanceTimersByTime(MINUTE + 1000);
  });
  await waitFor(() => expect(path(router)).toBe("/en/test/results"));
  expect(track).toHaveBeenCalledExactlyOnceWith("exam_completed", {
    score: 1,
    passed: false,
    duration_sec: 3600,
    unanswered: 32,
  });
  expect(screen.getByText(/^The time ran out/)).toBeDefined();
  expect(saved().attempts).toHaveLength(1);
});

test.each(["/en/test", "/en/test/practice", "/en/test/results", "/en/test/exam"])(
  "an exam that ended while the app was closed is submitted on %s",
  async (url) => {
    save({ state: "be", exam: runningExam(500) });
    const router = await open(url);
    await waitFor(() => expect(saved().exam).toBeNull());
    expect(saved().attempts).toHaveLength(1);
    expect(examEvents()).toEqual([
      ["exam_completed", { score: 0, passed: false, duration_sec: 3600, unanswered: 33 }],
    ]);
    await waitFor(() =>
      expect(path(router)).toBe(url === "/en/test/exam" ? "/en/test/results" : url),
    );

    await open(url);
    expect(saved().attempts).toHaveLength(1);
    expect(examEvents()).toEqual([]);
  },
);

test("an exam that ended while the app was closed is submitted without a delay", async () => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] }); // stands still
  save({ state: "be", exam: runningExam(61) });
  vi.resetModules();
  const { openApp } = await import("../app");
  openApp("/en/test");
  await act(() => vi.dynamicImportSettled()); // the questions
  expect(saved().exam).toBeNull();
  expect(saved().attempts).toHaveLength(1);
});

test("an exam that ends on another test page does not move the user", async () => {
  save({ state: "be", exam: runningExam(59) });
  const router = await open("/en/test/study");
  act(() => {
    vi.advanceTimersByTime(MINUTE + 1000);
  });
  expect(examEvents()).toHaveLength(1);
  expect(path(router)).toBe("/en/test/study");
});

test("cancelling asks first, then removes the exam without an attempt", async () => {
  // An earlier attempt must not lead to its results.
  const attempts = [{ ...runningExam(200), score: 0, durationSec: 60 }];
  save({
    state: "be",
    attempts,
    exam: runningExam(2, { answers: [0, 1, ...Array(31).fill(null)] }),
  });
  const router = await open();
  await press("Cancel exam");
  await user.click(
    within(screen.getByRole("dialog", { name: "Cancel the exam?" })).getByRole("button", { name: "Continue exam" }),
  );
  expect(saved().exam).not.toBeNull();
  expect(examEvents()).toEqual([]);

  await press("Cancel exam");
  await press("Cancel and delete");
  expect(saved().exam).toBeNull();
  expect(saved().attempts).toEqual(attempts);
  expect(examEvents()).toEqual([
    ["exam_abandoned", { answered_count: 2, elapsed_sec: expect.any(Number) }],
  ]);
  const [[, properties]] = examEvents() as unknown as [[string, { elapsed_sec: number }]];
  expect(properties.elapsed_sec).toBeGreaterThanOrEqual(120);
  expect(properties.elapsed_sec).toBeLessThan(130);
  expect(document.activeElement!.textContent).toBe("What to expect");
  expect(path(router)).toBe("/en/test/exam");
});

test("when the time is over, cancelling submits the exam", async () => {
  save({ state: "be", exam: runningExam(59) });
  const router = await open();
  await press("Cancel exam");
  vi.setSystemTime(Date.now() + 5 * MINUTE); // before any timer runs
  fireEvent.click(button("Cancel and delete"));
  expect(examEvents()).toEqual([
    ["exam_completed", { score: 0, passed: false, duration_sec: 3600, unanswered: 33 }],
  ]);
  expect(saved().attempts).toHaveLength(1);
  await waitFor(() => expect(path(router)).toBe("/en/test/results"));
});

test("an exam with a missing question can only be deleted, without an event", async () => {
  const exam = runningExam();
  exam.questionIds[20] = "gen-999";
  save({ state: "be", exam });
  await open();
  expect(screen.getByText(/^This exam cannot continue/)).toBeDefined();
  expect(screen.queryByRole("radio")).toBeNull();
  await press("Delete this exam");
  expect(document.activeElement!.textContent).toBe("What to expect");
  expect(saved().exam).toBeNull();
  expect(examEvents()).toEqual([]);

  // Expired: removed, no attempt, no event.
  save({ state: "be", exam: { ...exam, startedAt: Date.now() - 100 * MINUTE } });
  await open();
  await waitFor(() => expect(saved().exam).toBeNull());
  expect(saved().attempts).toEqual([]);
  expect(examEvents()).toEqual([]);
});

test("another tab: an exam that ended there sends nothing here", async () => {
  const exam = runningExam();
  save({ state: "be", exam });
  const router = await open();
  const attempt = {
    startedAt: exam.startedAt,
    state: exam.state,
    questionIds: exam.questionIds,
    answers: exam.answers,
    score: 0,
    durationSec: 600,
  };
  saveInOtherTab({ state: "be", attempts: [attempt] });
  await waitFor(() => expect(path(router)).toBe("/en/test/results"));
  expect(examEvents()).toEqual([]);

  // Cancelled there.
  save({ state: "be", exam });
  const second = await open();
  saveInOtherTab({ state: "be" });
  expect(button("Start exam")).toBeDefined();
  expect(path(second)).toBe("/en/test/exam");
  expect(examEvents()).toEqual([]);
});

test("a start in another tab is not replaced", async () => {
  save({ state: "be" });
  await open();
  const exam = runningExam(5);
  save({ state: "be", exam }); // the event has not arrived yet
  await press("Start exam");
  expect(saved().exam!.startedAt).toBe(exam.startedAt);
  expect(examEvents()).toEqual([]);
});

test("with blocked storage, an exam still runs and is counted", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  const router = await open();
  await user.selectOptions(screen.getByRole("combobox"), "Berlin");
  await press("Start exam");
  await user.click(radios()[1]);
  expect(radios()[1].checked).toBe(true);
  await press("Finish exam");
  await press("Finish and see the result");
  await waitFor(() => expect(path(router)).toBe("/en/test/results"));
  expect(examEvents().map(([event]) => event)).toEqual(["exam_started", "exam_completed"]);
});

test("controls that can appear under the pointer ignore a second click", async () => {
  save({ state: "be" });
  const router = await open();
  const second = (element: HTMLElement) => fireEvent.click(element, { detail: 2 });
  second(button("Start exam"));
  expect(saved().exam).toBeNull();
  await press("Start exam");
  const before = saved();
  second(button("Next"));
  second(radios()[0]);
  second(radios()[0].closest("label")!);
  second(screen.getByRole("checkbox"));
  second(button("Question 7"));
  second(button("Finish exam"));
  second(button("Cancel exam"));
  expect(screen.queryByRole("dialog")).toBeNull();
  await press("Finish exam");
  second(button("Finish and see the result"));
  second(button("Continue exam"));
  expect(screen.getByRole("dialog")).toBeDefined();
  expect(saved()).toEqual(before);
  await user.click(button("Continue exam"));

  // Fast clicks on the same button count.
  fireEvent.click(button("Next"), { detail: 1 });
  second(button("Next"));
  expect(saved().exam!.position).toBe(2);
  await press("Finish exam");
  await press("Finish and see the result");
  await waitFor(() => expect(path(router)).toBe("/en/test/results"));
  second(screen.getByRole("link", { name: "New exam" }));
  second(screen.getByRole("link", { name: "Go to practice" }));
  expect(path(router)).toBe("/en/test/results");
});

test("the start says that the real test is in German, and can hide the translation", async () => {
  save({ state: "be" });
  await open();
  expect(screen.getByText("The real test is only in German.")).toBeDefined();
  await press("Hide the translation of the questions");
  expect(document.activeElement).toBe(button("Show the translation of the questions"));
  await press("Start exam");
  expect(document.querySelector("article [lang=en]")).toBeNull();
});

test("the translation stays visible in the exam until the user hides it, and answers stay", async () => {
  save({ exam: runningExam(), state: "be" });
  await open();
  expect(document.querySelectorAll("article [lang=en]").length).toBeGreaterThan(0);
  await user.click(radios()[2]);
  await press("Hide translation");
  expect(document.activeElement).toBe(button("Show translation"));
  expect(document.querySelector("article [lang=en]")).toBeNull();
  expect(radios()[2].checked).toBe(true);
  expect(saved().exam!.answers[0]).toBe(2);
  await press("Next");
  expect(document.querySelector("article [lang=en]")).toBeNull();
  await press("Show translation");
  expect(document.querySelectorAll("article [lang=en]").length).toBeGreaterThan(0);
  expect(track).not.toHaveBeenCalled();
});

test("the prerendered page has nothing from storage and no questions", async () => {
  save(fullProgress());
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Page } = await import("../../src/routes/test-exam");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <MemoryRouter initialEntries={["/en/test/exam/"]}>
      <Page />
    </MemoryRouter>,
  );
  expect(read).not.toHaveBeenCalled();
  expect(page.querySelector("h1")!.textContent).toBe("Exam simulation");
  expect(page.textContent).toContain("Loading questions…");
  expect(page.querySelector("h2, input, select")).toBeNull();
});
