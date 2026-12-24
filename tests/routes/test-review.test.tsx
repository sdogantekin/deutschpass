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

// gen-003 has left the list, and gen-004 was never wrong.
const RESULTS = {
  "gen-001": WRONG,
  "gen-002": { correct: 1, wrong: 1, streak: 1 },
  "gen-003": { correct: 2, wrong: 1, streak: 2 },
  "gen-004": { correct: 1, wrong: 0, streak: 1 },
  "be-002": WRONG,
  "by-003": WRONG,
};

let track: typeof import("../../src/analytics").track;
let user: UserEvent;

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
  user = userEvent.setup();
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(progress: Partial<Progress>, url = "/en/test/review") {
  cleanup();
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  const router = openApp(url);
  await screen.findByRole("heading", { level: 2 });
  return router;
}

const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const question = (id: string) => catalogJson.find((q) => q.id === id)!;
const main = () => screen.getByRole("main");
const heading = () => screen.getByRole("heading", { level: 2 });
const items = () => [...document.querySelectorAll("summary")];
const names = () =>
  items().map((item) => item.querySelector("strong")!.textContent);
const pick = (name: string) => user.click(screen.getByRole("radio", { name }));
const button = (name: string) => screen.getByRole("button", { name });

/** Opens an item. jsdom reports it a moment later, like browsers. */
async function openItem(index: number) {
  await user.click(items()[index]);
  await waitFor(() =>
    expect(document.querySelector("details[open] article")).not.toBeNull(),
  );
}

test("lists the wrong answers and the bookmarks of the chosen state", async () => {
  await open({
    state: "be",
    results: RESULTS,
    bookmarks: ["be-001", "by-001", "gen-300", "gen-010"],
  });
  expect(screen.getByRole("radio", { name: "Answered wrong (3)" })).toBeDefined();
  expect(names()).toEqual([
    "General question 1",
    "General question 2",
    "State question 2",
  ]);
  expect(items()[0].querySelector('[lang="de"]')!.textContent).toBe(
    question("gen-001").text.de,
  );
  expect(main().textContent).toContain("correctly 2 times in a row");

  await pick("Bookmarked (3)");
  expect(heading().textContent).toBe("Bookmarked");
  expect(names()).toEqual([
    "General question 10",
    "General question 300",
    "State question 1",
  ]);
  expect(main().textContent).not.toContain("times in a row");
  expect(track).not.toHaveBeenCalled();
});

test("without a state, only general questions are listed", async () => {
  await open({ results: RESULTS });
  expect(names()).toEqual(["General question 1", "General question 2"]);
  expect(
    screen.getByRole("link", { name: "Choose your state" }).getAttribute("href"),
  ).toBe("/en/test");
});

test("an open item shows the solution and can be bookmarked", async () => {
  await open({ state: "be", results: RESULTS });
  const { explanation, text } = question("be-002");
  // Closed items have no content, because there can be 310.
  expect(document.querySelector("article")).toBeNull();

  await openItem(2);
  expect(screen.getByRole("heading", { level: 3 }).textContent).toBe(
    `Question 2 of 10${text.de}`,
  );
  expect(screen.getByText("Correct answer")).toBeDefined();
  expect(screen.getByText(explanation.en)).toBeDefined();
  await user.click(button("Hide translation"));
  expect(screen.queryByText(text.en)).toBeNull();
  expect(screen.getByText(explanation.en)).toBeDefined();

  await user.click(screen.getByRole("checkbox"));
  expect(saved().bookmarks).toEqual(["be-002"]);
  expect(track).toHaveBeenCalledExactlyOnceWith("question_bookmarked", {
    question_id: "be-002",
  });
});

test("an open item is closed after switching lists", async () => {
  await open({ results: RESULTS, bookmarks: ["gen-001"] });
  await openItem(0);
  await pick("Bookmarked (1)");
  expect(names()).toEqual(["General question 1"]);
  expect(document.querySelector("details[open]")).toBeNull();
});

test("removing a bookmark moves focus to the next item, then to the heading", async () => {
  await open({ bookmarks: ["gen-001", "gen-002", "gen-003"] });
  // No wrong answers, so the page starts with the bookmarks.
  expect(names()).toHaveLength(3);

  await openItem(1);
  await user.click(button("Remove bookmark"));
  expect(names()).toEqual(["General question 1", "General question 3"]);
  expect(document.activeElement).toBe(items()[1]);
  expect(screen.getByText("Questions: 2").getAttribute("role")).toBe("status");

  await openItem(1);
  await user.click(button("Remove bookmark"));
  expect(document.activeElement).toBe(items()[0]);

  await openItem(0);
  await user.click(button("Remove bookmark"));
  expect(document.activeElement).toBe(heading());
  expect(main().textContent).toContain("You have no bookmarks.");
  expect(saved().bookmarks).toEqual([]);
  expect(track).not.toHaveBeenCalled();
});

test.each([
  ["wrong", "Answered wrong (3)", "Repeat your wrong answers", 3],
  ["bookmarked", "Bookmarked (2)", "Repeat your bookmarks", 2],
] as const)("starts one session with the %s questions", async (...args) => {
  const [type, list, start, count] = args;
  const router = await open({
    state: "be",
    results: RESULTS,
    bookmarks: ["gen-007", "be-001", "by-001"],
  });
  await pick(list);
  const element = button(start);
  // Twice before the next page is there.
  act(() => {
    element.click();
    element.click();
  });

  await waitFor(() =>
    expect(router.state.location.pathname).toBe("/en/test/practice"),
  );
  expect(track).toHaveBeenCalledExactlyOnceWith("review_session_started", {
    type,
    count,
  });
  expect((await screen.findByRole("heading", { level: 2 })).textContent).toMatch(
    new RegExp(`^Question 1 of ${count}`),
  );
  expect(document.activeElement).toBe(
    screen.getByRole("heading", { level: 1, name: "Practice" }),
  );
});

test("the session has a random order", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  await open({ results: { "gen-001": WRONG, "gen-002": WRONG } });
  await user.click(button("Repeat your wrong answers"));
  await waitFor(() =>
    expect(heading().textContent).toContain(question("gen-002").text.de),
  );
});

test("a question leaves the list after 2 correct answers in a row", async () => {
  const router = await open({ results: { "gen-001": WRONG } });
  const repeat = async (correct: boolean) => {
    await user.click(button("Repeat your wrong answers"));
    await screen.findByRole("heading", { level: 1, name: "Practice" });
    vi.setSystemTime(Date.now() + 1000); // not a double tap
    const { correctIndex } = question("gen-001");
    const answers = document.querySelectorAll("article li button");
    await user.click(answers[(correctIndex + (correct ? 0 : 1)) % 4]);
    await act(() => router.navigate("/en/test/review"));
  };

  await repeat(true);
  expect(names()).toHaveLength(1);
  await repeat(false);
  await repeat(true);
  expect(names()).toHaveLength(1);
  await repeat(true);
  expect(names()).toHaveLength(0);
  expect(main().textContent).toContain("You have no wrong answers to repeat.");
});

test("the second click of a double click on another page does nothing", async () => {
  await open({ results: RESULTS });
  fireEvent.click(button("Repeat your wrong answers"), { detail: 2 });
  expect(track).not.toHaveBeenCalled();
});

test("empty lists say so and link to practice", async () => {
  await open({}, "/tr/test/review");
  expect(main().textContent).toContain("Tekrar edilecek yanlış cevabın yok.");
  // Nothing to leave the list yet.
  expect(main().textContent).not.toContain("üst üste");
  const link = screen.getByRole("link", { name: "Alıştırmaya git" });
  expect(link.getAttribute("href")).toBe("/tr/test/practice");
  await pick("Kaydettiklerin (0)");
  expect(main().textContent).toContain("Kaydettiğin soru yok.");
  expect(screen.queryByRole("button")).toBeNull();
});

test("the prerendered page has nothing from storage", async () => {
  localStorage.setItem(KEY, JSON.stringify(fullProgress()));
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Page } = await import("../../src/routes/test-review");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <MemoryRouter initialEntries={["/en/test/review/"]}>
      <Page />
    </MemoryRouter>,
  );
  expect(read).not.toHaveBeenCalled();
  expect(page.querySelector("h1")!.textContent).toBe("Mistakes and bookmarks");
  expect(page.querySelector("h2")).toBeNull();
});
