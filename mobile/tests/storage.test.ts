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
});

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
