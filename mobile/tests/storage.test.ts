import { emptyProgress, type Progress } from "../../src/progress/progress";
import v1 from "../../tests/fixtures/progress-v1.json";
import v2 from "../../tests/fixtures/progress-v2.json";
import v3 from "../../tests/fixtures/progress-v3.json";
import v4 from "../../tests/fixtures/progress-v4.json";
import { createFakeStorage } from "./fake-storage";

const mockStorage = createFakeStorage();
jest.mock("expo-sqlite/kv-store", () => ({ __esModule: true, default: mockStorage }));

const KEY = "deutschpass.progress";

/** Starts the app again. */
function start() {
  jest.resetModules();
  return {
    ...jest.requireActual<typeof import("../../src/progress/storage.native")>(
      "../../src/progress/storage",
    ),
    ...jest.requireActual<typeof import("../../src/progress")>("../../src/progress"),
  };
}

beforeEach(() => {
  mockStorage.saved.clear();
  mockStorage.isBroken = false;
  mockStorage.fullFor = null;
});

/** The progress that the screens get after a start. */
function readProgress(): Progress {
  let current!: Progress;
  start().updateProgress((progress) => (current = progress));
  return current;
}

test("nothing is stored at the first start", () => {
  expect(start().readStored()).toBeNull();
});

test("what was written is there after a restart, and the backup under its own key", () => {
  expect(start().writeStored("new", "damaged")).toBe(true);
  expect(start().readStored()).toBe("new");
  expect(mockStorage.saved.get(`${KEY}.backup`)).toBe("damaged");
});

test("without a backup, the one before stays", () => {
  const { writeStored } = start();
  writeStored("first", "damaged");
  writeStored("second", null);
  expect(mockStorage.saved.get(`${KEY}.backup`)).toBe("damaged");
});

test("a broken database is told apart from an empty one", () => {
  mockStorage.isBroken = true;
  const { readStored, writeStored } = start();
  expect(readStored()).toBeUndefined();
  expect(writeStored("new", null)).toBe(false);
});

test("a change of the progress is in the database at once, in the version of the site", () => {
  start().updateProgress((progress) => ({ ...progress, state: "be" }));
  expect(JSON.parse(mockStorage.saved.get(KEY)!)).toMatchObject({ version: 4, state: "be" });
});

test("if the backup cannot be written, the damaged progress is not written over", () => {
  mockStorage.saved.set(KEY, "damaged");
  mockStorage.fullFor = `${KEY}.backup`;
  expect(start().writeStored("new", "damaged")).toBe(false);
  expect(mockStorage.saved.get(KEY)).toBe("damaged");
});

test.each([v1, v2, v3, v4])("progress of version $version loads and is saved as version 4", (old) => {
  mockStorage.saved.set(KEY, JSON.stringify(old));
  const { exam, attempts, results, bookmarks, state } = old;
  const expected = { ...emptyProgress(), ...old, version: 4 };
  expect(readProgress()).toEqual(expected);
  expect(readProgress()).toMatchObject({ exam, attempts, results, bookmarks, state });

  start().updateProgress((progress) => ({ ...progress, bookmarks: ["gen-001"] }));
  expect(JSON.parse(mockStorage.saved.get(KEY)!)).toEqual({ ...expected, bookmarks: ["gen-001"] });
  expect(mockStorage.saved.has(`${KEY}.backup`)).toBe(false);
});

test("damaged progress is kept under the second key before the first write", () => {
  const damaged = JSON.stringify({ ...v4, bookmarks: [5] });
  mockStorage.saved.set(KEY, damaged);
  expect(readProgress()).toEqual({ ...v4, bookmarks: [] }); // the rest is still there
  expect(mockStorage.saved.get(KEY)).toBe(damaged);

  start().updateProgress((progress) => ({ ...progress, state: "be" }));
  expect(mockStorage.saved.get(`${KEY}.backup`)).toBe(damaged);
});

test("progress of a newer version is never written over", () => {
  const newer = JSON.stringify({ ...v4, version: 5 });
  mockStorage.saved.set(KEY, newer);
  start().updateProgress((progress) => ({ ...progress, state: "be" }));
  expect([...mockStorage.saved]).toEqual([[KEY, newer]]);
});
