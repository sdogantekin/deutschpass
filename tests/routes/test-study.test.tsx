import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import catalogJson from "../../content/citizenship/questions.json";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";

vi.mock("../../src/analytics");

const KEY = "deutschpass.progress";
const CATALOG = "../../content/citizenship/questions.json";

let track: typeof import("../../src/analytics").track;
const scrollIntoView = vi.fn();

beforeEach(() => {
  localStorage.clear();
  scrollIntoView.mockClear();
  // jsdom has neither of these.
  Element.prototype.scrollIntoView = scrollIntoView;
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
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
const german = (id: string) => catalogJson.find((q) => q.id === id)!.text.de;
/** The question on screen: its label and its German text. */
const shown = async () =>
  [...(await screen.findByRole("heading", { level: 2 })).children].map(
    (part) => part.textContent,
  );
const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>("button", { name });
const goTo = () =>
  screen.getByRole<HTMLSelectElement>("combobox", { name: "Go to question" });

async function jump(user: ReturnType<typeof userEvent.setup>, number: string) {
  await user.selectOptions(goTo(), number);
  await user.click(button("Go"));
}

test("the buttons go through the questions and move focus to the new one", async () => {
  const user = userEvent.setup();
  await open("/en/test/study");
  expect(await shown()).toEqual(["Question 1 of 300", german("gen-001")]);
  expect(document.activeElement).toBe(document.body);
  expect(button("Previous").disabled).toBe(true);

  await user.click(button("Next"));
  expect(await shown()).toEqual(["Question 2 of 300", german("gen-002")]);
  expect(document.activeElement).toBe(
    screen.getByRole("heading", { level: 2 }),
  );
  expect(scrollIntoView).toHaveBeenCalledOnce();

  await user.click(button("Previous"));
  expect(await shown()).toEqual(["Question 1 of 300", german("gen-001")]);
});

test("a jump to a question also moves focus to it", async () => {
  const user = userEvent.setup();
  await open("/en/test/study");
  await shown();
  expect(goTo().options).toHaveLength(300);

  // Choosing alone changes nothing, so arrow keys can go through the numbers.
  await user.selectOptions(goTo(), "300");
  expect(await shown()).toEqual(["Question 1 of 300", german("gen-001")]);
  await user.click(button("Go"));
  expect(await shown()).toEqual(["Question 300 of 300", german("gen-300")]);
  expect(goTo().selectedOptions[0].textContent).toBe("300");
  expect(document.activeElement).toBe(
    screen.getByRole("heading", { level: 2 }),
  );
  expect(scrollIntoView).toHaveBeenCalledOnce();
  expect(button("Next").disabled).toBe(true);
});

test("without a state, the state can be chosen here", async () => {
  const user = userEvent.setup();
  await open("/en/test/study");
  await shown();
  await user.click(screen.getByRole("radio", { name: /your state/ }));
  expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
  expect(screen.getByText("Choose your state to see its questions.")).toBeDefined();

  const select = screen.getByRole("combobox", { name: "Your state" });
  await user.selectOptions(select, "Bavaria");
  expect(await shown()).toEqual(["Question 1 of 10", german("by-001")]);
  expect(track).toHaveBeenCalledExactlyOnceWith("state_selected", {
    state: "by",
  });

  await user.click(button("Next"));
  expect(await shown()).toEqual(["Question 2 of 10", german("by-002")]);

  await user.selectOptions(select, "Hesse");
  expect(await shown()).toEqual(["Question 1 of 10", german("he-001")]);
});

test("the place is kept per scope, on other pages, and in the other language", async () => {
  save({ state: "be" });
  const user = userEvent.setup();
  await open("/en/test/study");
  await shown();
  await jump(user, "137");
  await user.click(screen.getByRole("radio", { name: /your state/ }));
  await user.click(button("Next"));
  expect(await shown()).toEqual(["Question 2 of 10", german("be-002")]);

  await user.click(screen.getByRole("link", { name: "Back to the citizenship test" }));
  await user.click(screen.getByRole("link", { name: "Read questions with answers" }));
  expect(await shown()).toEqual(["Question 2 of 10", german("be-002")]);

  await user.click(screen.getByRole("radio", { name: "General questions" }));
  await user.click(screen.getByRole("link", { name: "Türkçe" }));
  expect(await shown()).toEqual(["Soru 137 / 300", german("gen-137")]);
});

test("a reload opens the same scope and question", async () => {
  save({ state: "be" });
  const user = userEvent.setup();
  await open("/en/test/study");
  await shown();
  await jump(user, "137");
  await open("/en/test/study");
  expect(await shown()).toEqual(["Question 137 of 300", german("gen-137")]);
  expect(goTo().selectedOptions[0].textContent).toBe("137");
  expect(document.activeElement).toBe(document.body);

  await user.click(screen.getByRole("radio", { name: /your state/ }));
  await user.click(button("Next"));
  await open("/en/test/study");
  expect(await shown()).toEqual(["Question 2 of 10", german("be-002")]);

  await user.click(screen.getByRole("radio", { name: "General questions" }));
  expect(await shown()).toEqual(["Question 137 of 300", german("gen-137")]);
});

test("a saved position after the last question shows the last one and is not changed", async () => {
  const study = { scope: "state", positions: { general: 300, state: 99 } } as const;
  save({ state: "be", study });
  const before = localStorage.getItem(KEY);
  const user = userEvent.setup();
  await open("/en/test/study");
  expect(await shown()).toEqual(["Question 10 of 10", german("be-010")]);
  expect(button("Next").disabled).toBe(true);
  expect(localStorage.getItem(KEY)).toBe(before);

  await user.click(button("Previous"));
  expect(await shown()).toEqual(["Question 9 of 10", german("be-009")]);
});

test.each([
  ["en", null],
  ["en", "de_en"],
  ["en", "de_tr"],
  ["tr", null],
  ["tr", "de_en"],
  ["tr", "de_tr"],
] as const)("on a page in %s, the saved value %s shows that language", async (language, contentLanguage) => {
  save({ contentLanguage });
  await open(`/${language}/test/study`);
  await shown();
  const { text, explanation } = catalogJson[0];
  expect(screen.getByText(text[language]).lang).toBe(language);
  expect(screen.getByText(explanation[language])).toBeDefined();
  const other = language === "tr" ? "en" : "tr";
  expect(document.querySelector(`article [lang="${other}"]`)).toBeNull();
});

test.each(["en", "tr"] as const)("a saved German only stays hidden in %s, except for the explanation", async (language) => {
  save({ contentLanguage: "de" });
  await open(`/${language}/test/study`);
  await shown();
  const { text, explanation } = catalogJson[0];
  expect(screen.queryByText(text[language])).toBeNull();
  expect(screen.getByText(explanation[language])).toBeDefined();
  await userEvent.click(button(language === "tr" ? "Çeviriyi göster" : "Show translation"));
  expect(screen.getByText(text[language])).toBeDefined();
});

test("a question can be bookmarked, and only adding sends an event", async () => {
  save({ bookmarks: ["gen-005"] });
  const user = userEvent.setup();
  await open("/en/test/study");
  await shown();
  const bookmark = () =>
    screen.getByRole<HTMLInputElement>("checkbox", {
      name: /^Bookmark this question/,
    });
  const saved = () => JSON.parse(localStorage.getItem(KEY)!).bookmarks;

  await user.click(bookmark());
  expect(bookmark().checked).toBe(true);
  expect(saved()).toEqual(["gen-005", "gen-001"]);
  await user.click(button("Next"));
  expect(bookmark().checked).toBe(false);
  await user.click(button("Previous"));
  await user.click(bookmark());
  expect(bookmark().checked).toBe(false);
  expect(saved()).toEqual(["gen-005"]);
  expect(track).toHaveBeenCalledExactlyOnceWith("question_bookmarked", {
    question_id: "gen-001",
  });
});

test("the second click of a double click does not bookmark", async () => {
  const user = userEvent.setup();
  await open("/en/test/study");
  await shown();
  const box = screen.getByRole<HTMLInputElement>("checkbox");

  // On the box and on its text.
  fireEvent.click(box, { detail: 2 });
  fireEvent.click(box.closest("label")!, { detail: 2 });
  expect(box.checked).toBe(false);
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(track).not.toHaveBeenCalled();

  await user.click(box);
  expect(box.checked).toBe(true);
  await user.keyboard(" ");
  expect(box.checked).toBe(false);
  await user.keyboard(" ");
  expect(box.checked).toBe(true);
  expect(track).toHaveBeenCalledTimes(2);
});

test("reading saves only the place and sends no event", async () => {
  save(fullProgress());
  const user = userEvent.setup();
  await open("/en/test/study");
  await shown();
  await user.click(screen.getByRole("radio", { name: "General questions" }));
  await user.click(button("Next"));
  await jump(user, "21");
  await user.click(button("Enlarge image"));

  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({
    ...fullProgress(),
    study: { scope: "general", positions: { general: 20, state: 4 } },
  });
  expect(track).not.toHaveBeenCalled();
});

test("the picture can be enlarged and closed again", async () => {
  const user = userEvent.setup();
  await open("/en/test/study");
  await shown();
  expect(screen.queryByRole("button", { name: "Enlarge image" })).toBeNull();
  await jump(user, "130");

  // The second click of a double click on another button.
  fireEvent.click(button("Enlarge image"), { detail: 2 });
  expect(screen.queryByRole("dialog")).toBeNull();

  await user.click(button("Enlarge image"));
  const dialog = screen.getByRole("dialog", { name: "Image for question 130" });
  expect(
    within(dialog).getByRole("img").getAttribute("src"),
  ).toBe("/images/questions/gen-130.webp");
  await user.click(button("Close"));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("the prerendered page has nothing from storage and no questions", async () => {
  save(fullProgress());
  const read = vi.spyOn(Storage.prototype, "getItem");
  vi.resetModules();
  const { default: Study } = await import("../../src/routes/test-study");
  const page = document.createElement("div");
  page.innerHTML = renderToString(
    <MemoryRouter initialEntries={["/en/test/study/"]}>
      <Study />
    </MemoryRouter>,
  );

  expect(read).not.toHaveBeenCalled();
  expect(page.querySelector("h1")!.textContent).toBe("Read questions with answers");
  expect(page.textContent).toContain("Loading questions…");
  expect(page.querySelector("h2, input, select")).toBeNull();
});

test("hydration starts with the placeholder, then opens the saved place", async () => {
  save(fullProgress());
  vi.resetModules();
  const { default: Study } = await import("../../src/routes/test-study");
  // The store is already filled, so only the hydration value can match the HTML.
  const { updateProgress } = await import("../../src/progress");
  updateProgress((progress) => progress);
  const page = (
    <MemoryRouter initialEntries={["/en/test/study/"]}>
      <Study />
    </MemoryRouter>
  );
  const container = document.body.appendChild(document.createElement("div"));
  container.innerHTML = renderToString(page);
  expect(container.textContent).toContain("Loading questions…");
  const headings: (string | null)[] = [];
  const observer = new MutationObserver(() => {
    headings.push(container.querySelector("h2")?.textContent ?? null);
  });
  observer.observe(container, { childList: true, subtree: true });
  const onRecoverableError = vi.fn();
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});

  render(page, { container, hydrate: true, onRecoverableError });

  expect(await shown()).toEqual(["Question 5 of 10", german("be-005")]);
  observer.disconnect();
  // Question 1 was never on screen before.
  expect(headings.filter((text) => text?.startsWith("Question 1 "))).toEqual([]);
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(logged).not.toHaveBeenCalled();
});

test("if the questions cannot be loaded, the page offers a reload", async () => {
  vi.doMock(CATALOG, () => {
    throw new Error("offline");
  });
  await open("/en/test/study");
  expect(
    await screen.findByRole("button", { name: "Reload the page" }),
  ).toBeDefined();
  expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
});
