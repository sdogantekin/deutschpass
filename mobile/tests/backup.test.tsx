import { act, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AccessibilityInfo, Dimensions } from "react-native";
import { updateProgress, type Progress, type RunningExam } from "../../src/progress";
import { MAX_BACKUP_BYTES, toBackup } from "../../src/progress/backup";
import { emptyProgress } from "../../src/progress/progress";
import saved from "../../tests/fixtures/progress-v4.json";
import { createFakeStorage } from "./fake-storage";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

const mockFiles = new Map<string, string>();
jest.mock("expo-file-system", () => ({
  Paths: { cache: "file:///cache" },
  File: class {
    uri: string;
    constructor(...parts: string[]) {
      this.uri = parts.join("/");
    }
    get size() {
      return mockFiles.get(this.uri)?.length ?? 0;
    }
    write(text: string) {
      mockFiles.set(this.uri, text);
    }
    async text() {
      const text = mockFiles.get(this.uri);
      if (text === undefined) throw new Error("No such file");
      return text;
    }
    delete() {
      if (!mockFiles.delete(this.uri)) throw new Error("No such file");
    }
  },
}));
const mockShare = jest.fn<Promise<void>, [string, object]>();
jest.mock("expo-sharing", () => ({ shareAsync: (...all: [string, object]) => mockShare(...all) }));
const mockPick = jest.fn();
jest.mock("expo-document-picker", () => ({ getDocumentAsync: () => mockPick() }));

const KEY = "deutschpass.progress";
const TODAY = "2026-12-25";
const PICKED = "file:///cache/DocumentPicker/1.json";
/** Made by the site, see tests/progress/backup-file.test.ts there. */
const SITE_FILE = readFileSync(join(__dirname, "../../tests/fixtures/backup.json"), "utf8");

const full = saved as unknown as Progress;
const own: Progress = {
  ...emptyProgress(),
  results: { "gen-001": { correct: 1, wrong: 0, streak: 1 } },
};
const running: RunningExam = {
  startedAt: new Date(`${TODAY}T11:50`).getTime(),
  state: "be",
  questionIds: Array.from({ length: 33 }, (_, index) => `gen-${index + 1}`),
  answers: Array(33).fill(null),
  flagged: [],
  position: 0,
};

const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");
const user = userEvent.setup();

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ["setImmediate"], now: new Date(`${TODAY}T12:00`) });
  mockStorage.isBroken = false;
  mockStorage.fullFor = null;
  mockFiles.clear();
  mockShare.mockReset().mockResolvedValue();
  mockPick.mockReset();
  announce.mockReset();
});

afterEach(() => jest.useRealTimers());

const stored = () => JSON.parse(mockStorage.saved.get(KEY)!) as Progress;
const button = (name: string) => screen.getByRole("button", { name });
const press = (name: string) => user.press(button(name));
/** Without waiting, so that nothing is drawn before the next step. */
const tapNow = ({ props }: ReturnType<typeof button>) =>
  props.onClick({ stopPropagation() {}, nativeEvent: {} });
const spoken = () => announce.mock.calls.map(([text]) => text);

// For "firstTap": every tap is later than a double tap. renderRouter starts the clock again
// at 0 each time, a phone does not.
let clock = 0;

/** Opens "My progress" with this progress on the phone. */
async function open(progress: object | null) {
  if (progress) mockStorage.saved.set(KEY, JSON.stringify(progress));
  else mockStorage.saved.delete(KEY);
  updateProgress((current) => current); // reads the storage again
  await renderRouter("./app", { initialUrl: "/progress" });
  jest.spyOn(performance, "now").mockImplementation(() => (clock += 1000));
}

/** Presses the button and chooses a file with this text. */
async function load(text: string, name = "Load from a file") {
  mockFiles.set(PICKED, text);
  mockPick.mockResolvedValue({ canceled: false, assets: [{ uri: PICKED, name: "a.json" }] });
  await press(name);
}

test("a backup of the site loads on a new phone at once, and undo takes it back", async () => {
  await open(null);
  expect(screen.queryByText("Backup")).toBeNull();
  expect(screen.queryByRole("button", { name: "Save to a file" })).toBeNull();

  await load(SITE_FILE, "Load a backup file");

  screen.getByText("Your progress is loaded.");
  screen.getByRole("heading", { name: "Backup" });
  screen.getByText(`${Object.keys(full.tips).length} / 26 done`);
  expect(stored()).toEqual({ ...full, exam: null });
  expect(mockFiles.size).toBe(0); // the copy is gone

  await press("Undo");
  screen.getByText("Your earlier progress is back.");
  expect(stored()).toEqual(emptyProgress());
  button("Load a backup file");
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  expect(spoken()).toEqual(["Your progress is loaded.", "Your earlier progress is back."]);
});

test("the app writes the same file as the site, and shares it", async () => {
  await open(full);
  await press("Save to a file");
  const uri = `file:///cache/deutschpass-${TODAY}.json`;
  expect(mockFiles.get(uri)).toBe(SITE_FILE);
  expect(mockShare.mock.calls).toEqual([
    [uri, { mimeType: "application/json", UTI: "public.json" }],
  ]);
});

test("with own progress, the question shows both sides, and Keep changes nothing", async () => {
  await open(own);
  const before = mockStorage.saved.get(KEY);
  await load(toBackup(full, "2026-12-24"));

  screen.getByText("Replace the progress on this device with the one in the file?");
  for (const text of ["On this device", "Now", "0 words", "1 question", "0 exams"]) {
    screen.getByText(text);
  }
  const answered = Object.keys(full.results).length;
  const words = Object.keys(full.cards).length;
  const exams = full.attempts.length;
  for (const text of [
    "In the file",
    "24 Dec 2026",
    `${words} word${words === 1 ? "" : "s"}`,
    `${answered} questions`,
    `${exams} exam${exams === 1 ? "" : "s"}`,
  ]) {
    screen.getByText(text);
  }

  await press("Keep what is here");
  expect(screen.queryByText(/^Replace the progress/)).toBeNull();
  expect(mockStorage.saved.get(KEY)).toBe(before);
  expect(screen.queryByText("Your progress is loaded.")).toBeNull();
});

test("replacing, and undo gives back every byte", async () => {
  await open(own);
  const before = mockStorage.saved.get(KEY);
  await load(SITE_FILE);
  await press("Use the file");
  expect(screen.queryByText(/^Replace the progress/)).toBeNull();
  expect(stored()).toEqual({ ...full, exam: null });

  await press("Undo");
  expect(mockStorage.saved.get(KEY)).toBe(before);
});

test("the exam that is running stays, also after undo", async () => {
  await open({ ...own, exam: running });
  await load(SITE_FILE);
  await press("Use the file");
  expect(stored()).toEqual({ ...full, exam: running });
  await press("Undo");
  expect(stored()).toEqual({ ...own, exam: running });
});

test("a later change ends the undo", async () => {
  await open(null);
  await load(SITE_FILE, "Load a backup file");
  await act(() => updateProgress((progress) => ({ ...progress, bookmarks: ["gen-001"] })));
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  expect(stored().bookmarks).toEqual(["gen-001"]);
});

test("undo drops nothing if the progress changed a moment ago", async () => {
  await open(null);
  await load(SITE_FILE, "Load a backup file");
  const undo = button("Undo");
  await act(async () => {
    updateProgress((progress) => ({ ...progress, bookmarks: ["gen-001"] }));
    tapNow(undo); // still there, because nothing is drawn in between
  });
  expect(stored()).toEqual({ ...full, exam: null, bookmarks: ["gen-001"] });
  expect(screen.queryByText("Your earlier progress is back.")).toBeNull();
});

test("two taps on the answer at once load once, and undo gives back the own progress", async () => {
  await open(own);
  const before = mockStorage.saved.get(KEY);
  await load(SITE_FILE);
  const replace = button("Use the file");
  await act(async () => {
    tapNow(replace);
    tapNow(replace);
  });
  expect(stored()).toEqual({ ...full, exam: null });
  await press("Undo");
  expect(mockStorage.saved.get(KEY)).toBe(before);
});

test("the question does not stay or appear over another tab", async () => {
  const question = /^Replace the progress/;
  await open(own);
  const before = mockStorage.saved.get(KEY);
  await load(SITE_FILE);
  screen.getByText(question);
  await act(() => router.navigate("/"));
  expect(screen.queryByText(question)).toBeNull();
  await press("Progress");
  expect(screen.queryByText(question)).toBeNull();

  // The file is read only after the user has left.
  let choose!: (picked: object) => void;
  mockPick.mockReturnValue(new Promise((resolve) => (choose = resolve)));
  await press("Load from a file");
  await act(() => router.navigate("/"));
  mockFiles.set(PICKED, SITE_FILE);
  await act(async () => choose({ canceled: false, assets: [{ uri: PICKED }] }));
  expect(screen.queryByText(question)).toBeNull();
  await press("Progress");
  expect(screen.queryByText(question)).toBeNull();
  expect(mockStorage.saved.get(KEY)).toBe(before);
});

test.each([
  [320, 1, "row"],
  [375, 1.35, "row"],
  [320, 1.35, undefined],
  [375, 3.1, undefined],
  [430, 3.1, undefined],
])("at a width of %d and text size %d, the two sides are in a %s", async (width, fontScale, row) => {
  const window = Dimensions.get("window");
  await act(() => Dimensions.set({ window: { ...window, width, fontScale } }));
  await open(own);
  await load(SITE_FILE);
  const sides = screen.getByTestId("sides");
  if (row) expect(sides).toHaveStyle({ flexDirection: "row" });
  else expect(sides).not.toHaveStyle({ flexDirection: "row" });
  await act(() => Dimensions.set({ window }));
});

test("leaving the screen ends the message and the undo", async () => {
  await open(null);
  await load(SITE_FILE, "Load a backup file");
  await press("Home");
  await press("Progress");
  expect(screen.queryByText("Your progress is loaded.")).toBeNull();
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
});

const INVALID = "This file is not a valid Deutschpass backup.";
test.each([
  ["no JSON", "nonsense", INVALID],
  ["an empty file", "", INVALID],
  ["JSON of another app", '{"format":"other","progress":{}}', INVALID],
  ["saved progress, but no backup", JSON.stringify(saved), INVALID],
  ["one broken value", toBackup({ ...full, bookmarks: [5] as never }, TODAY), INVALID],
  ["too large", " ".repeat(MAX_BACKUP_BYTES) + SITE_FILE, INVALID],
  [
    "a newer version",
    toBackup({ ...full, version: 5 as never }, TODAY),
    "This file is from a newer version of Deutschpass. Update the app.",
  ],
])("a bad file changes nothing: %s", async (_, text, message) => {
  await open(own);
  const before = mockStorage.saved.get(KEY);
  await load(text);
  screen.getByText(message);
  expect(mockStorage.saved.get(KEY)).toBe(before);
  expect(screen.queryByText(/^Replace the progress/)).toBeNull();
  expect(mockFiles.size).toBe(0);

  // The same message again is announced again.
  await load(text);
  expect(spoken()).toEqual([message, message]);
});

test("a file that cannot be read", async () => {
  await open(own);
  mockPick.mockRejectedValue(new Error("gone"));
  await press("Load from a file");
  screen.getByText(INVALID);
});

test("closing the file picker or the share sheet does nothing", async () => {
  await open(own);
  const before = mockStorage.saved.get(KEY);
  const texts = () => JSON.stringify(screen.toJSON());
  const shown = texts();

  mockPick.mockResolvedValue({ canceled: true, assets: null });
  await press("Load from a file");
  await press("Save to a file"); // a phone answers the same for "saved" and "closed"
  expect(mockPick).toHaveBeenCalledTimes(1);
  expect(mockShare).toHaveBeenCalledTimes(1);
  expect(texts()).toBe(shown);
  expect(mockStorage.saved.get(KEY)).toBe(before);
  expect(spoken()).toEqual([]);

  // Both still work.
  await load(SITE_FILE);
  await press("Use the file");
  screen.getByText("Your progress is loaded.");
});

test("a failed share says so", async () => {
  await open(own);
  mockShare.mockRejectedValue(new Error("no app"));
  await press("Save to a file");
  screen.getByText("The backup file could not be created.");
});

test("a second tap while the share sheet is open does nothing", async () => {
  await open(own);
  let close!: () => void;
  mockShare.mockReturnValue(new Promise((resolve) => (close = resolve)));
  await press("Save to a file");
  await press("Save to a file");
  await press("Load from a file");
  expect(mockShare).toHaveBeenCalledTimes(1);
  expect(mockPick).not.toHaveBeenCalled();
  await act(async () => close());
  await press("Save to a file");
  expect(mockShare).toHaveBeenCalledTimes(2);
});

test("if the phone cannot save, the notice says so, and nothing says that it worked", async () => {
  await open(null);
  mockStorage.fullFor = KEY;
  await load(SITE_FILE, "Load a backup file");
  const notice = /^Your progress cannot be saved on this phone\./;
  screen.getByText(notice);
  expect(screen.queryByText("Your progress is loaded.")).toBeNull();
  button("Undo");
  expect(spoken()).toEqual([expect.stringMatching(notice)]);
  expect(mockStorage.saved.has(KEY)).toBe(false);

  // On the other start screens too, but on "Home" only a newer version matters.
  await press("German B1");
  screen.getByText(notice);
  await press("Home");
  expect(screen.queryByText(notice)).toBeNull();
});

test("nothing to save or load while a newer version wrote the progress", async () => {
  await open({ ...full, version: 5 });
  screen.getByText(/Update the app to see it/);
  expect(screen.queryByRole("button", { name: /file/ })).toBeNull();
  await press("Home");
  screen.getByText(/Update the app to see it/);
});
