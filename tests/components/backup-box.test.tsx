import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { toBackup } from "../../src/progress/backup";
import { emptyProgress, type Progress, type RunningExam } from "../../src/progress/progress";
import saved from "../fixtures/progress-v4.json";

const track = vi.hoisted(() => vi.fn());
vi.mock("../../src/analytics", () => ({ track }));

const KEY = "deutschpass.progress";
const TODAY = "2026-12-25";
const NOW = new Date(`${TODAY}T12:00`).getTime();

const full = saved as unknown as Progress;
const own: Progress = {
  ...emptyProgress(),
  results: { "gen-001": { correct: 1, wrong: 0, streak: 1 } },
};
const running: RunningExam = {
  startedAt: NOW,
  state: "be",
  questionIds: Array.from({ length: 33 }, (_, index) => `gen-${String(index + 1).padStart(3, "0")}`),
  answers: Array(33).fill(null),
  flagged: [],
  position: 0,
};

const createObjectURL = vi.fn((blob: Blob) => `blob:${blob.size}`);
const downloads: string[] = [];

beforeEach(() => {
  localStorage.clear();
  track.mockReset();
  downloads.length = 0;
  createObjectURL.mockClear();
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  // Missing in jsdom.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  Element.prototype.scrollIntoView = vi.fn();
  URL.createObjectURL = createObjectURL as typeof URL.createObjectURL;
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    downloads.push(this.download);
  });
  finger(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "canShare");
});

function finger(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: matches && query === "(pointer: coarse)",
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof matchMedia;
}

async function open(progress: Progress | null, language = "en") {
  cleanup();
  vi.resetModules();
  if (progress) localStorage.setItem(KEY, JSON.stringify(progress));
  const { openApp } = await import("../app");
  openApp(`/${language}/progress`);
}

const stored = () => JSON.parse(localStorage.getItem(KEY)!) as Progress;
const button = (name: string) => screen.getByRole("button", { name });
const dialog = () => document.querySelector<HTMLDialogElement>("dialog")!; // only there once asked

function choose(text: string) {
  const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
  fireEvent.change(input, { target: { files: [new File([text], "a.json")] } });
}

test("a new user sees only the quiet button and loads at once, with undo", async () => {
  await open(null);
  expect(screen.queryByText("Backup")).toBeNull();
  expect(screen.queryByRole("button", { name: "Save to a file" })).toBeNull();
  expect(button("Load a backup file")).toBeDefined();

  choose(toBackup(full, TODAY));

  const message = await screen.findByText("Your progress is loaded.");
  expect(document.activeElement).toBe(message);
  expect(dialog()).toBeNull();
  expect(stored()).toEqual(full);
  expect(screen.getByRole("heading", { name: "Backup" })).toBeDefined();
  expect(track.mock.calls).toEqual([["progress_imported", {}]]);

  fireEvent.click(button("Undo"));

  expect(document.activeElement).toBe(screen.getByText("Your earlier progress is back."));
  expect(stored()).toEqual(emptyProgress());
  expect(button("Load a backup file")).toBeDefined();
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  expect(track).toHaveBeenCalledTimes(1);
});

test("with own progress, the question shows both sides, and Keep changes nothing", async () => {
  await open(own);
  const before = localStorage.getItem(KEY);
  choose(toBackup(full, "2026-12-24"));

  await waitFor(() => expect(dialog()?.open).toBe(true));
  expect(document.activeElement).toBe(dialog().querySelector("h2"));
  const words = Object.keys(full.cards).length;
  const answered = Object.keys(full.results).length;
  const lines = [...dialog().querySelectorAll("h3, h3 + p, li")].map((line) => line.textContent);
  expect(lines).toEqual([
    ...["On this device", "Now", "0 words", "1 question", "0 exams"],
    ...["In the file", "24 Dec 2026", `${words} words`, `${answered} questions`, "1 exam"],
  ]);

  fireEvent.click(within(dialog()).getByText("Keep what is here"));
  expect(dialog().open).toBe(false);
  expect(localStorage.getItem(KEY)).toBe(before);
  expect(track).not.toHaveBeenCalled();
});

test("replacing, and undo gives back every byte", async () => {
  await open(own);
  const before = localStorage.getItem(KEY);
  choose(toBackup(full, TODAY));
  await waitFor(() => expect(dialog()?.open).toBe(true));
  fireEvent.click(within(dialog()).getByText("Use the file"));

  expect(dialog().open).toBe(false);
  expect(stored()).toEqual(full);
  fireEvent.click(button("Undo"));
  expect(localStorage.getItem(KEY)).toBe(before);
});

test("the exam that is running stays, also after undo", async () => {
  await open({ ...own, exam: running });
  choose(toBackup(full, TODAY));
  await waitFor(() => expect(dialog()?.open).toBe(true));
  fireEvent.click(within(dialog()).getByText("Use the file"));
  expect(stored()).toEqual({ ...full, exam: running });

  fireEvent.click(button("Undo"));
  expect(stored()).toEqual({ ...own, exam: running });
});

test.each(["another tab", "this tab"])("a later change from %s ends the undo", async (where) => {
  await open(null);
  choose(toBackup(full, TODAY));
  await screen.findByText("Your progress is loaded.");
  // The same text again, as from a tab that changed nothing.
  fireEvent(window, new StorageEvent("storage", { key: KEY }));
  button("Undo").focus();

  const later = { ...full, bookmarks: ["gen-001"] };
  if (where === "another tab") {
    localStorage.setItem(KEY, JSON.stringify(later));
    fireEvent(window, new StorageEvent("storage", { key: KEY }));
  } else {
    const { updateProgress } = await import("../../src/progress");
    act(() => updateProgress(() => later));
  }

  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  expect(document.activeElement).toBe(screen.getByText("Your progress is loaded."));
  expect(stored()).toEqual(later);
});

test("undo drops nothing if another tab saved a moment ago", async () => {
  await open(null);
  choose(toBackup(full, TODAY));
  await screen.findByText("Your progress is loaded.");
  const later = { ...full, bookmarks: ["gen-001"] };
  localStorage.setItem(KEY, JSON.stringify(later)); // its event is still on the way

  fireEvent.click(button("Undo"));

  expect(stored()).toEqual(later);
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  expect(screen.queryByText("Your earlier progress is back.")).toBeNull();
});

test("without focus on Undo, a later change does not move the focus", async () => {
  await open(null);
  choose(toBackup(full, TODAY));
  await screen.findByText("Your progress is loaded.");
  button("Undo").focus();
  button("Save to a file").focus();
  localStorage.setItem(KEY, JSON.stringify({ ...full, bookmarks: ["gen-001"] }));
  fireEvent(window, new StorageEvent("storage", { key: KEY }));
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  expect(document.activeElement).toBe(button("Save to a file"));
});

test.each([
  ["en", "nonsense", "This file is not a valid Deutschpass backup."],
  ["tr", "", "Bu dosya geçerli bir Deutschpass yedeği değil."],
  ["en", " ".repeat(2 * 1024 * 1024) + toBackup(full, TODAY), "This file is not a valid Deutschpass backup."],
  [
    "en",
    toBackup({ ...full, version: 5 } as unknown as Progress, TODAY),
    "This file is from a newer version of Deutschpass. Reload the page.",
  ],
])("a bad file changes nothing and is announced (%s, %#)", async (language, text, message) => {
  await open(own, language);
  const before = localStorage.getItem(KEY);
  choose(text);
  expect((await screen.findByText(message)).getAttribute("role")).toBe("status");
  expect(localStorage.getItem(KEY)).toBe(before);
  expect(dialog()).toBeNull();
  expect(track).not.toHaveBeenCalled();
});

test("if the storage is full, the notice says so, and nothing says that it worked", async () => {
  await open(null);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  choose(toBackup(full, TODAY));

  await screen.findByText(/Your progress can't be saved|cannot be saved/i);
  expect(screen.getByRole("heading", { name: "Backup" })).toBeDefined(); // loaded in memory
  expect(screen.queryByText("Your progress is loaded.")).toBeNull();
  expect(button("Undo")).toBeDefined();
  expect(localStorage.getItem(KEY)).toBeNull();
  expect(track).not.toHaveBeenCalled();
});

test("if the storage is blocked, loading works for this visit", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new DOMException("blocked", "SecurityError");
  });
  await open(null);
  choose(toBackup(full, TODAY));

  await screen.findByRole("heading", { name: "Backup" });
  expect(screen.queryByText("Your progress is loaded.")).toBeNull();
  expect(track).not.toHaveBeenCalled();
});

test("nothing to save or load while a newer version wrote the data", async () => {
  await open({ ...full, version: 5 } as unknown as Progress);
  expect(document.querySelector("input[type=file]")).toBeNull();
  expect(screen.queryByRole("button", { name: "Load a backup file" })).toBeNull();
});

test("the file is a download on a computer", async () => {
  await open(full);
  fireEvent.click(button("Save to a file"));

  await screen.findByText("Your backup is ready: deutschpass-2026-12-25.json");
  expect(downloads).toEqual(["deutschpass-2026-12-25.json"]);
  expect(createObjectURL.mock.calls[0][0].size).toBe(new Blob([toBackup(full, TODAY)]).size);
  expect(track.mock.calls).toEqual([["progress_exported", {}]]);
});

test.each<[string, () => Promise<void>, number, boolean]>([
  ["shared", () => Promise.resolve(), 0, true],
  ["closed", () => Promise.reject(new DOMException("", "AbortError")), 0, false],
  ["failed", () => Promise.reject(new DOMException("", "NotAllowedError")), 1, true],
])("the share sheet on a phone: %s", async (_, answer, downloaded, isDone) => {
  finger(true);
  const share = vi.fn(answer);
  Object.assign(navigator, { share, canShare: () => true });
  await open(full);
  fireEvent.click(button("Save to a file"));
  await new Promise((resolve) => setTimeout(resolve, 20));

  expect(share).toHaveBeenCalledOnce();
  expect(downloads).toHaveLength(downloaded);
  expect(!!screen.queryByText(/^Your backup is ready/)).toBe(isDone);
  expect(track).toHaveBeenCalledTimes(isDone ? 1 : 0);
});

test("a second tap while the share sheet is open does nothing, a later one shares again", async () => {
  finger(true);
  let close!: () => void;
  const share = vi.fn(() => new Promise<void>((resolve) => (close = resolve)));
  Object.assign(navigator, { share, canShare: () => true });
  await open(full);
  fireEvent.click(button("Save to a file"));
  fireEvent.click(button("Save to a file"));
  expect(share).toHaveBeenCalledTimes(1);

  close();
  await screen.findByText(/^Your backup is ready/);
  expect(downloads).toEqual([]);
  expect(track).toHaveBeenCalledTimes(1);
  fireEvent.click(button("Save to a file"));
  expect(share).toHaveBeenCalledTimes(2);
});

test("a phone that cannot share this file downloads it", async () => {
  finger(true);
  const share = vi.fn();
  Object.assign(navigator, { share, canShare: () => false });
  await open(full);
  fireEvent.click(button("Save to a file"));
  await screen.findByText(/^Your backup is ready/);
  expect(share).not.toHaveBeenCalled();
  expect(downloads).toHaveLength(1);
});

test("the message scrolls into view, each time, and the focus stays on the button", async () => {
  await open(own);
  const scroll = vi.mocked(Element.prototype.scrollIntoView);
  button("Load from a file").focus();
  for (const times of [1, 2]) {
    choose("nonsense");
    await waitFor(() => expect(scroll).toHaveBeenCalledTimes(times));
    expect(scroll.mock.contexts.at(-1)).toBe(screen.getByText(/not a valid Deutschpass backup/));
    expect(scroll).toHaveBeenLastCalledWith({ block: "nearest" });
  }
  expect(document.activeElement).toBe(button("Load from a file"));

  button("Save to a file").focus();
  fireEvent.click(button("Save to a file"));
  await waitFor(() => expect(scroll).toHaveBeenCalledTimes(3));
  expect(scroll.mock.contexts.at(-1)).toBe(screen.getByText(/^Your backup is ready/));
  expect(document.activeElement).toBe(button("Save to a file"));
});

test("a second open tab shows the loaded progress", async () => {
  await open(null);
  // What the first tab writes.
  localStorage.setItem(KEY, JSON.stringify(full));
  fireEvent(window, new StorageEvent("storage", { key: KEY }));
  expect(await screen.findByRole("heading", { name: "Backup" })).toBeDefined();
});
