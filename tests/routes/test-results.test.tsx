import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalogJson from "../../content/citizenship/questions.json";
import {
  emptyProgress,
  type ExamAttempt,
  type Progress,
} from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";

vi.mock("../../src/analytics");

const KEY = "deutschpass.progress";

let track: typeof import("../../src/analytics").track;

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(
  attempts: ExamAttempt[],
  url = "/en/test/results",
  contentLanguage: Progress["contentLanguage"] = null,
  results: Progress["results"] = {},
) {
  cleanup();
  const progress: Progress = { ...emptyProgress(), state: "be", contentLanguage, attempts, results };
  localStorage.setItem(KEY, JSON.stringify(progress));
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  openApp(url);
  await screen.findByRole("link", { name: /exam|sınav/i });
}

const main = () => screen.getByRole("main");
const section = (name: string) =>
  screen.getByRole("heading", { level: 2, name }).closest("section")!;

/** The first 33 questions: `correct` right, `wrong` wrong, the rest unanswered. */
function attempt(correct: number, wrong: number, change = {}): ExamAttempt {
  const questions = catalogJson.slice(0, 33);
  return {
    startedAt: new Date(2026, 11, 23, 14, 30).getTime(),
    state: "be",
    questionIds: questions.map(({ id }) => id),
    answers: questions.map(({ correctIndex }, position) => {
      if (position < correct) return correctIndex;
      return position < correct + wrong ? (correctIndex + 1) % 4 : null;
    }),
    score: correct,
    durationSec: 1509,
    ...change,
  };
}

test.each([
  [16, "Not passed this time"],
  [17, "Passed"],
])("%i correct answers: %s", async (score, verdict) => {
  await open([attempt(score, 10)]);
  const summary = section(verdict);
  expect(summary.textContent).toContain(`${score} of 33 correct`);
  expect(summary.textContent).toContain("Pass mark: 17. This does not predict the real result.");
  expect(
    [...summary.querySelectorAll("dd")].map((dd) => dd.textContent),
  ).toEqual(["10", `${23 - score}`, "25:09", "23 Dec 2026, 14:30", "Berlin"]);
  expect(main().textContent).not.toContain("The time ran out");
});

test("wrong and unanswered questions have the solution and the explanation", async () => {
  await open([attempt(30, 1)]);
  const [first, second] = catalogJson.slice(30, 32);

  const list = section("Wrong answers (1)");
  const wrong = within(list);
  expect(list.querySelector("details")!.open).toBe(false);
  expect(list.querySelector("summary")!.textContent).toBe(
    `Question 31${first.text.de}`,
  );
  expect(wrong.getByText("Your answer is wrong")).toBeDefined();
  expect(wrong.getByText("Correct answer").closest("li")!.textContent).toContain(
    first.answers[first.correctIndex].de,
  );
  expect(wrong.getByText(first.explanation.en)).toBeDefined();

  const unanswered = within(section("Not answered (2)"));
  expect(unanswered.getAllByText("Correct answer")).toHaveLength(2);
  expect(unanswered.queryByText("Your answer is wrong")).toBeNull();
  expect(unanswered.getByText(second.explanation.en)).toBeDefined();
});

test("the translation can be hidden here too, for all mistakes at once", async () => {
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
  await open([attempt(30, 1)], "/en/test/results", "de_tr");
  const texts = catalogJson.slice(30, 33).map(({ text }) => text.en);
  for (const text of texts) expect(screen.getByText(text)).toBeDefined();

  fireEvent.click(screen.getAllByText("Hide translation")[0]);
  for (const text of texts) expect(screen.queryByText(text)).toBeNull();
  expect(screen.getAllByText("Show translation")).toHaveLength(3);
  expect(screen.getByText(catalogJson[30].explanation.en)).toBeDefined();
});

test("a button leads to the history", async () => {
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
  await open([attempt(0, 33)]);
  fireEvent.click(screen.getByRole("button", { name: "Go to exam history" }));
  expect(document.activeElement!.textContent).toBe("Exam history");
});

test.each([
  ["a wrong answer", { "gen-031": { correct: 0, wrong: 1, streak: 0 } }, true],
  ["only repeated ones", { "gen-031": { correct: 2, wrong: 1, streak: 2 } }, false],
  ["only another state's", { "by-001": { correct: 0, wrong: 1, streak: 0 } }, false],
])("the link to the review page depends on the list now: %s", async (_, results, shown) => {
  await open([attempt(30, 1)], undefined, null, results);
  const link = screen.queryByRole("link", { name: "Repeat your wrong answers" });
  expect(link?.getAttribute("href")).toBe(shown ? "/en/test/review" : undefined);
});

test("a perfect exam has no lists", async () => {
  await open([attempt(33, 0)]);
  expect(screen.getByText("All your answers were correct.")).toBeDefined();
  expect(document.querySelector("details")).toBeNull();
  expect(
    screen.queryByRole("link", { name: "Repeat your wrong answers" }),
  ).toBeNull();
});

test("the newest attempt is shown in detail and comes first in the history", async () => {
  await open([
    attempt(30, 0, { startedAt: 1_000_000_000_000 }),
    attempt(5, 2, { durationSec: 3600 }),
  ]);
  expect(section("Not passed this time").textContent).toContain("5 of 33 correct");
  // The reason comes first.
  expect(section("Not passed this time").textContent).toMatch(/^The time ran out/);
  const items = section("Exam history").querySelectorAll("li");
  expect(items).toHaveLength(2);
  expect(items[0].textContent).toBe(
    "23 Dec 2026, 14:30Not passed: 5 of 33 correctTime used (minutes): 60:00",
  );
  expect(items[1].textContent).toContain("Passed: 30 of 33 correct");
});

test("questions that no longer exist are skipped", async () => {
  const old = attempt(0, 33);
  old.questionIds[0] = "gen-999";
  await open([old]);
  expect(document.querySelectorAll("details")).toHaveLength(32);
});

/** The text of the progress section. */
const progressText = (name: string) =>
  [...section(name).querySelectorAll("h3, p")].map((element) => element.textContent);

test("the progress shows answers and accuracy per scope, and readiness", async () => {
  await open(
    [33, 16, 17, 17].map((score, index) => attempt(score, 0, { startedAt: index })),
    "/en/test/results",
    null,
    {
      "gen-001": { correct: 2, wrong: 1, streak: 1 },
      "gen-002": { correct: 0, wrong: 3, streak: 0 },
      "be-001": { correct: 4, wrong: 0, streak: 4 },
      "by-001": { correct: 0, wrong: 9, streak: 0 },
    },
  );
  expect(progressText("Your progress")).toEqual([
    "General questions",
    "Questions answered: 2 of 300",
    "Correct: 33%",
    "Berlin",
    "Questions answered: 1 of 10",
    "Correct: 100%",
    "Exam simulations",
    // Not 17, which would be a pass.
    "Average of your last 3 exam simulations: 16.7 of 33 correct.",
  ]);
});

test("a single exam has no average, because its score is at the top", async () => {
  await open([attempt(20, 5)], "/en/test/results", null, {
    "gen-001": { correct: 1, wrong: 0, streak: 1 },
  });
  expect(screen.getByText("20 of 33 correct")).toBeDefined();
  expect(progressText("Your progress")).toEqual([
    "General questions",
    "Questions answered: 1 of 300",
    "Correct: 100%",
    "Berlin",
    "Questions answered: 0 of 10",
  ]);
});

test("without attempts, the progress is there with a link to the exam", async () => {
  await open([], "/tr/test/results", null, {
    "gen-001": { correct: 0, wrong: 0, streak: 0 },
  });
  expect(progressText("İlerlemen")).toEqual([
    "Genel sorular",
    "Cevapladığın sorular: 1 / 300",
    "Berlin",
    "Cevapladığın sorular: 0 / 10",
    "Sınav simülasyonları",
    "Henüz bir sınavı tamamlamadın. İlk sınavından sonra burada ortalamanı görürsün.",
  ]);
  const link = screen.getByRole("link", { name: "Sınav simülasyonuna git" });
  expect(link.getAttribute("href")).toBe("/tr/test/exam");
});

test("without answers and exams, one sentence stands for the progress", async () => {
  await open([], "/tr/test/results");
  expect(progressText("İlerlemen")).toEqual([
    "Alıştırma yaptıkça ilerlemeni burada görürsün.",
  ]);
});

test("a reload saves and sends nothing", async () => {
  await open([attempt(20, 5)]);
  const before = localStorage.getItem(KEY);
  expect(track).not.toHaveBeenCalled();
  expect(localStorage.getItem(KEY)).toBe(before);
});

test("the prerendered page has nothing from storage", async () => {
  localStorage.setItem(KEY, JSON.stringify(fullProgress()));
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Page } = await import("../../src/routes/test-results");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <MemoryRouter initialEntries={["/en/test/results/"]}>
      <Page />
    </MemoryRouter>,
  );
  expect(read).not.toHaveBeenCalled();
  expect(page.querySelector("h1")!.textContent).toBe("Your results");
  expect(page.querySelector("h2")).toBeNull();
});
