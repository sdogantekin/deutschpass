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

/** The question counts, once the questions are loaded: [name, count, ...]. */
async function counts() {
  await screen.findByText("300");
  return [...document.querySelectorAll("dl > *")].map((e) => e.textContent);
}

test.each([
  ["/tr/test", "Eyaletin", "Eyaletini seç", "Bayern", "Genel sorular"],
  ["/en/test", "Your state", "Choose your state", "Bavaria", "General questions"],
])("on %s a state can be chosen", async (...args) => {
  const [url, label, none, bavaria, general] = args;
  const user = userEvent.setup();
  await open(url);

  const select = screen.getByRole<HTMLSelectElement>("combobox", { name: label });
  expect(select.selectedOptions[0].textContent).toBe(none);
  expect(select.options).toHaveLength(17);
  expect(await counts()).toEqual([general, "300"]);

  await user.selectOptions(select, bavaria);

  expect(saved().state).toBe("by");
  expect(select.selectedOptions[0].textContent).toBe(bavaria);
  expect(await counts()).toEqual([general, "300", bavaria, "10"]);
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

test("loading is announced, the counts are not", async () => {
  await open("/en/test");
  const region = screen.getByText("Loading questions…").closest(
    '[role="status"]',
  )!;
  await counts();

  expect(region.isConnected).toBe(true);
  expect(region.textContent).toBe("");
  expect(document.querySelector("dl")!.closest('[role="status"]')).toBeNull();
});

test("a saved state is there after a reload, and can be changed", async () => {
  save(fullProgress());
  const user = userEvent.setup();
  await open("/en/test");
  expect(stateSelect().value).toBe("be");
  expect(await counts()).toEqual(["General questions", "300", "Berlin", "10"]);

  await user.selectOptions(stateSelect(), "Hesse");
  expect(await counts()).toEqual(["General questions", "300", "Hesse", "10"]);
  expect(saved()).toEqual({ ...fullProgress(), state: "he" });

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

test("only the modes with a page are links", async () => {
  await open("/en/test");
  const main = within(screen.getByRole("main"));
  expect(
    main.getAllByRole("heading", { level: 3 }).map((h3) => h3.textContent),
  ).toEqual(["Study", "Practice", "Exam simulation", "Review"]);
  expect(main.getAllByText("Coming soon")).toHaveLength(3);
  const links = main.getAllByRole("link", { name: /^Study/ });
  expect(main.getAllByRole("link")).toEqual(links);
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/en/test/study",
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
  expect(page.textContent).toContain("Loading questions…");
  expect(page.textContent).not.toContain("Choose your state");
});

test("if the questions cannot be loaded, the page says so and offers a reload", async () => {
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
  localStorage.setItem(KEY, JSON.stringify({ version: 2 }));
  await open("/tr/test");
  expect(
    screen.getByText(/daha yeni bir sürümüyle kaydedilmiş.*sayfayı yenile/),
  ).toBeDefined();
});
