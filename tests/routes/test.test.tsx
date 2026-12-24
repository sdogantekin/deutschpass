import { act, cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  emptyProgress,
  type Progress,
} from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";

vi.mock("../../src/analytics");

const KEY = "deutschpass.progress";
const CATALOG = "../../content/citizenship/questions.json";

let track: typeof import("../../src/analytics").track;

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.doUnmock(CATALOG);
});

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url: string) {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  return openApp(url);
}

const save = (progress: Partial<Progress>) =>
  localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);
const stateSelect = () => screen.getByRole<HTMLSelectElement>("combobox");
const change = () => screen.getByRole("button", { name: "Change" });
const box = () => screen.getByRole("link", { name: /practicing$/ }).parentElement!;
const RIGHT = { correct: 1, wrong: 0, streak: 1 };
const WRONG = { correct: 0, wrong: 1, streak: 0 };

test.each([
  ["/tr/test", "Eyaletin", "Eyaletini seç", "Bayern", "Cevapladığın: 0 / 300 soru", "Cevapladığın: 0 / 310 soru"],
  ["/en/test", "Your state", "Choose your state", "Bavaria", "Answered: 0 of 300 questions", "Answered: 0 of 310 questions"],
])("on %s a state can be chosen", async (...args) => {
  const [url, label, none, bavaria, without, withState] = args;
  const user = userEvent.setup();
  await open(url);

  const select = screen.getByRole<HTMLSelectElement>("combobox", { name: label });
  expect(select.selectedOptions[0].textContent).toBe(none);
  expect(select.options).toHaveLength(17);
  expect(screen.getByText(without)).toBeDefined();

  await user.selectOptions(select, bavaria);

  expect(saved().state).toBe("by");
  // Still there: with a keyboard, every arrow key is a choice.
  expect(stateSelect()).toBe(select);
  expect(select.selectedOptions[0].textContent).toBe(bavaria);
  expect(screen.getByText(withState)).toBeDefined();
  expect(track).toHaveBeenCalledExactlyOnceWith("state_selected", {
    state: "by",
  });
});

test("the states are in alphabetical order in English too", async () => {
  await open("/en/test");
  const names = [...stateSelect().options].slice(1).map((o) => o.textContent);
  expect(names).toHaveLength(16);
  expect(names).toEqual([...names].sort());
  expect(names[1]).toBe("Bavaria");
});

test.each([
  ["a new user", {}],
  ["a user with a state", { state: "be", results: { "gen-001": RIGHT } }],
] as const)("%s sees practice first, then the state, then the exam", async (_, progress) => {
  save(progress);
  await open("/en/test");
  const parts = [
    screen.getByText(/^Answered: /),
    screen.getByRole("link", { name: /practicing$/ }),
    screen.getByText(/^Your state/),
    screen.getByRole("link", { name: /^Exam simulation/ }),
  ];
  const inOrder = [...parts].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
  expect(inOrder).toEqual(parts);
});

test("a saved state is one line, and Change opens the select", async () => {
  save(fullProgress());
  const user = userEvent.setup();
  await open("/en/test");
  expect(screen.queryByRole("combobox")).toBeNull();
  expect(change().previousElementSibling!.textContent).toBe("Your state: Berlin");

  await user.click(change());
  expect(document.activeElement).toBe(stateSelect());
  expect(stateSelect().value).toBe("be");
  expect(localStorage.getItem(KEY)).toBe(JSON.stringify(fullProgress()));

  await user.selectOptions(stateSelect(), "Hesse");
  expect(saved()).toEqual({
    ...fullProgress(),
    state: "he",
    study: { scope: "state", positions: { general: 136, state: 0 } },
  });

  await open("/en/test");
  expect(change().previousElementSibling!.textContent).toBe("Your state: Hesse");
  expect(track).not.toHaveBeenCalled();
});

test("a choice in another tab shows up without an event", async () => {
  await open("/en/test");
  save({ state: "hh" });
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });

  expect(stateSelect().value).toBe("hh");
  expect(track).not.toHaveBeenCalled();
});

test("a new user sees one main button and three links, and no zero or results", async () => {
  await open("/en/test");
  const main = within(screen.getByRole("main"));
  expect(
    main.getAllByRole("link").map((link) => [
      link.textContent!.trim(),
      link.getAttribute("href"),
    ]),
  ).toEqual([
    ["Back to the home page", "/en"],
    ["Start practicing", "/en/test/practice"],
    ["Exam simulation 33 questions, 60 minutes, 17 correct to pass", "/en/test/exam"],
    ["Read questions with answers", "/en/test/study"],
    ["Mistakes and bookmarks", "/en/test/review"],
  ]);
  expect(main.getByText("Einbürgerungstest").lang).toBe("de");
  // The page language decides, so there is no question about it (D45).
  expect(main.queryByRole("radio")).toBeNull();
});

test("a returning user sees how far they are, and how many wrong answers there are to review", async () => {
  save({
    state: "be",
    results: { "gen-001": RIGHT, "gen-002": WRONG, "be-001": WRONG, "by-001": WRONG },
    bookmarks: ["gen-002", "gen-300", "by-002"],
  });
  await open("/en/test");
  expect(within(box()).getByText("Answered: 3 of 310 questions")).toBeDefined();
  expect(within(box()).getByRole("link", { name: "Continue practicing" })).toBeDefined();
  expect(within(box()).getByRole("link", { name: "Choose the questions" })).toBeDefined();
  expect(
    within(box()).getByRole("link", { name: "Detailed results" }).getAttribute("href"),
  ).toBe("/en/test/results");
  // As on the next page: bookmarks have their own number there, and Bavaria does not count.
  expect(screen.getByRole("link", { name: "Mistakes and bookmarks 2 wrong" })).toBeDefined();
});

test("a finished exam without answers leads to the results too", async () => {
  save({ attempts: fullProgress().attempts });
  await open("/en/test");
  expect(screen.getByRole("link", { name: "Start practicing" })).toBeDefined();
  expect(screen.getByRole("link", { name: "Detailed results" })).toBeDefined();
});

test("a running exam is mentioned at its link", async () => {
  save({ exam: { ...fullProgress().exam!, startedAt: Date.now() } });
  await open("/en/test");
  expect(
    screen.getByRole("link", { name: /^Exam simulation.*You have an exam in progress\.$/ }),
  ).toBeDefined();
});

test("the prerendered page has nothing from storage", async () => {
  save(fullProgress());
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Test } = await import("../../src/routes/test");
  const router = createMemoryRouter([{ path: "/en/test", element: <Test /> }], {
    initialEntries: ["/en/test/"],
  });
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <RouterProvider router={router} />,
  );

  // The router reads a key of its own.
  expect(read.mock.calls.filter(([key]) => key.startsWith("deutschpass"))).toEqual([]);
  expect(page.textContent).toContain("Your state: Loading…");
  expect(page.querySelector("select")).toBeNull();
  expect(page.querySelector("button")!.disabled).toBe(true);
  expect(page.querySelector(".invisible")!.textContent).toContain("questions");
  expect(page.textContent).not.toContain("Detailed results");
});

test("the page works without the questions", async () => {
  save({ results: { "gen-001": RIGHT } });
  vi.doMock(CATALOG, () => {
    throw new Error("offline");
  });
  await open("/en/test");
  expect(screen.getByText("Answered: 1 of 300 questions")).toBeDefined();
  // One answer is enough to continue.
  expect(screen.getByRole("link", { name: "Continue practicing" })).toBeDefined();
  await userEvent.selectOptions(stateSelect(), "Berlin");
  expect(screen.getByText("Answered: 1 of 310 questions")).toBeDefined();
  expect(screen.queryByRole("button", { name: "Reload the page" })).toBeNull();
});

test("a notice appears when progress cannot be saved", async () => {
  await open("/en/test");
  const notice = /^Your progress cannot be saved in this browser/;
  expect(screen.queryByText(notice)).toBeNull();

  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  await userEvent.selectOptions(stateSelect(), "Berlin");

  expect(screen.getByText(notice).closest('[role="status"]')).not.toBeNull();
  expect(stateSelect().value).toBe("be");
  expect(track).toHaveBeenCalledExactlyOnceWith("state_selected", {
    state: "be",
  });
});

test("a notice asks for a reload when a newer version saved the progress", async () => {
  localStorage.setItem(KEY, JSON.stringify({ version: 5 }));
  await open("/tr/test");
  expect(
    screen.getByText(/daha yeni bir sürümüyle kaydedilmiş.*sayfayı yenile/),
  ).toBeDefined();
});
