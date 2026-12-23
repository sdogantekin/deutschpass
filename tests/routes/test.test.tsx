import { act, cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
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
const mode = (name: string) =>
  screen.getByRole<HTMLInputElement>("radio", { name });

const ANSWERED = { "gen-001": { correct: 1, wrong: 0, streak: 1 } };
/** The scopes with progress, once the questions are loaded. */
async function scopes() {
  const general = await screen.findByText(/ (of|\/) 300$/);
  return [...general.parentElement!.parentElement!.querySelectorAll("h3")].map(
    (h3) => h3.textContent,
  );
}

test.each([
  ["/tr/test", "Eyaletin", "Eyaletini seç", "Bayern", "Genel sorular"],
  ["/en/test", "Your state", "Choose your state", "Bavaria", "General questions"],
])("on %s a state can be chosen", async (...args) => {
  const [url, label, none, bavaria, general] = args;
  save({ results: ANSWERED });
  const user = userEvent.setup();
  await open(url);

  const select = screen.getByRole<HTMLSelectElement>("combobox", { name: label });
  expect(select.selectedOptions[0].textContent).toBe(none);
  expect(select.options).toHaveLength(17);
  expect(await scopes()).toEqual([general]);

  await user.selectOptions(select, bavaria);

  expect(saved().state).toBe("by");
  expect(select.selectedOptions[0].textContent).toBe(bavaria);
  expect(await scopes()).toEqual([general, bavaria]);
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

test("loading is announced, the progress is not", async () => {
  save({ results: ANSWERED });
  await open("/en/test");
  const region = screen.getByText("Loading questions…").closest(
    '[role="status"]',
  )!;
  await scopes();

  expect(region.isConnected).toBe(true);
  expect(region.textContent).toBe("");
  expect(screen.getByText(/ of 300$/).closest('[role="status"]')).toBeNull();
});

test("a saved state is there after a reload, and can be changed", async () => {
  save(fullProgress());
  const user = userEvent.setup();
  await open("/en/test");
  expect(stateSelect().value).toBe("be");
  expect(await scopes()).toEqual(["General questions", "Berlin"]);

  await user.selectOptions(stateSelect(), "Hesse");
  expect(await scopes()).toEqual(["General questions", "Hesse"]);
  expect(saved()).toEqual({
    ...fullProgress(),
    state: "he",
    study: { scope: "state", positions: { general: 136, state: 0 } },
  });

  await open("/en/test");
  expect(stateSelect().value).toBe("he");
  expect(track).not.toHaveBeenCalled();
});

test("the content language follows the page until the user chooses one", async () => {
  const user = userEvent.setup();
  await open("/tr/test");
  expect(mode("Almanca ve Türkçe").checked).toBe(true);

  await user.click(screen.getByRole("link", { name: "English" }));
  expect(mode("German and English").checked).toBe(true);
  await user.click(mode("German and English"));
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(track).toHaveBeenCalledExactlyOnceWith("ui_language_changed", {
    from: "tr",
    to: "en",
  });

  vi.mocked(track).mockClear();
  await user.click(mode("German only"));
  expect(mode("German only").checked).toBe(true);
  expect(saved().contentLanguage).toBe("de");
  expect(track).toHaveBeenCalledExactlyOnceWith(
    "content_language_mode_changed",
    { mode: "de" },
  );

  await open("/tr/test");
  expect(mode("Yalnızca Almanca").checked).toBe(true);
  expect(track).not.toHaveBeenCalled();
});

test("a choice in another tab shows up without an event", async () => {
  await open("/en/test");
  save({ state: "hh", contentLanguage: "de" });
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });

  expect(stateSelect().value).toBe("hh");
  expect(mode("German only").checked).toBe(true);
  expect(track).not.toHaveBeenCalled();
});

test("all modes are links", async () => {
  await open("/en/test");
  const main = within(screen.getByRole("main"));
  expect(
    main.getAllByRole("heading", { level: 3 }).map((h3) => h3.textContent),
  ).toEqual(["Study", "Practice", "Exam simulation", "Review"]);
  expect(main.queryByText("Coming soon")).toBeNull();
  const links = main.getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/en",
    "/en/test/study",
    "/en/test/practice",
    "/en/test/exam",
    "/en/test/review",
  ]);
});

/** The text of the progress section. */
async function progressText(name: string) {
  const heading = await screen.findByRole("heading", { level: 2, name });
  return [...heading.closest("section")!.querySelectorAll("h3, p, a")]
    .map((element) => element.textContent);
}

test("the progress shows answers and accuracy per scope, and readiness", async () => {
  const [attempt] = fullProgress().attempts;
  save({
    state: "be",
    results: {
      "gen-001": { correct: 2, wrong: 1, streak: 1 },
      "gen-002": { correct: 0, wrong: 3, streak: 0 },
      "be-001": { correct: 4, wrong: 0, streak: 4 },
      "by-001": { correct: 0, wrong: 9, streak: 0 },
    },
    attempts: [33, 16, 17, 17].map((score, index) => ({
      ...attempt,
      startedAt: index,
      score,
    })),
  });
  await open("/en/test");
  await scopes();
  expect(await progressText("Your progress")).toEqual([
    "This counts your answers in practice and in exams you have finished.",
    "General questions",
    "Questions answered: 2 of 300",
    "Correct answers (including repeats): 2 of 6 (33%)",
    "Berlin",
    "Questions answered: 1 of 10",
    "Correct answers (including repeats): 4 of 4 (100%)",
    "Exam simulations",
    // Not 17, which would be a pass.
    "Average of your last 3 exam simulations: 16.7 of 33 correct.",
    expect.stringContaining("does not predict the result of the real test"),
    "Exam results and history",
  ]);
  expect(
    screen
      .getByRole("link", { name: "Exam results and history" })
      .getAttribute("href"),
  ).toBe("/en/test/results");
});

test("without answers and exams, one sentence stands for the progress", async () => {
  await open("/tr/test");
  expect(await progressText("İlerlemen")).toEqual([
    "Alıştırma yaptıkça ilerlemeni burada görürsün.",
  ]);
  // Nothing else says that state questions are missing.
  expect(screen.getByRole("main").textContent).toContain(
    "Eyalet seçmezsen yalnızca genel soruları görürsün.",
  );
});

test("without exams, the progress has no average", async () => {
  save({ results: { "gen-001": { correct: 0, wrong: 0, streak: 0 } } });
  await open("/en/test");
  await scopes();
  expect((await progressText("Your progress")).slice(1)).toEqual([
    "General questions",
    "Questions answered: 1 of 300",
    "Exam simulations",
    "You have not finished an exam yet. After your first exam, you will see your average here.",
  ]);
});

test("the prerendered page has nothing from storage and no questions", async () => {
  save(fullProgress());
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Test } = await import("../../src/routes/test");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <MemoryRouter initialEntries={["/en/test/"]}>
      <Test />
    </MemoryRouter>,
  );

  expect(read).not.toHaveBeenCalled();
  expect(page.querySelector("select")!.disabled).toBe(true);
  expect(page.querySelector("select")!.selectedOptions[0].textContent).toBe(
    "Loading…",
  );
  expect(page.querySelector("fieldset")!.disabled).toBe(true);
  expect(page.querySelector("input:checked")).toBeNull();
  expect(page.textContent).not.toContain("Your progress");
  expect(page.querySelector("select")!.textContent).not.toContain("Choose your state");
});

test("if the questions cannot be loaded, the page says so and offers a reload", async () => {
  save({ results: ANSWERED });
  vi.doMock(CATALOG, () => {
    throw new Error("offline");
  });
  await open("/en/test");

  expect(
    await screen.findByRole("button", { name: "Reload the page" }),
  ).toBeDefined();
  const error = screen.getByText(/^The questions could not be loaded/);
  expect(error.closest('[role="status"]')).not.toBeNull();
  expect(screen.queryByText("Loading questions…")).toBeNull();
  // The choices still work.
  await userEvent.selectOptions(stateSelect(), "Berlin");
  expect(saved().state).toBe("be");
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
  localStorage.setItem(KEY, JSON.stringify({ version: 3 }));
  await open("/tr/test");
  expect(
    screen.getByText(/daha yeni bir sürümüyle kaydedilmiş.*sayfayı yenile/),
  ).toBeDefined();
});
