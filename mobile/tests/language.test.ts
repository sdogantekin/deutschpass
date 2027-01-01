import { act, renderHook } from "@testing-library/react-native";
import * as React from "react";
import { createFakeStorage } from "./fake-storage";

const mockStorage = createFakeStorage();
jest.mock("expo-sqlite/kv-store", () => ({ __esModule: true, default: mockStorage }));

let mockPhone: { languageTag: string }[] = [];
jest.mock("expo-localization", () => ({ getLocales: () => mockPhone }));

/** Starts the app again and returns the language of its first screen. */
function start(...languages: string[]) {
  mockPhone = languages.map((languageTag) => ({ languageTag }));
  jest.resetModules();
  jest.doMock("react", () => React); // the one that renderHook has
  const { setLanguage, useLanguage, useT } =
    jest.requireActual<typeof import("../../src/i18n/index.native")>("../../src/i18n");
  return {
    read: async () => (await renderHook(() => `${useLanguage()} ${useT()("menu.home")}`)).result,
    choose: (language: "tr" | "en") => act(() => setLanguage(language)),
  };
}

beforeEach(() => {
  mockStorage.saved.clear();
  mockStorage.isBroken = false;
});

test.each([
  [["tr-TR", "de-DE"], "tr Ana sayfa"],
  [["tr"], "tr Ana sayfa"],
  [["de-DE", "tr-TR"], "en Home"],
  [["en-US"], "en Home"],
  [[], "en Home"],
])("the first start with %j", async (languages, expected) => {
  expect((await start(...languages).read()).current).toBe(expected);
  expect(mockStorage.saved.size).toBe(0);
});

test("a choice changes the texts at once and survives a restart", async () => {
  const app = start("de-DE");
  const shown = await app.read();
  await app.choose("tr");
  expect(shown.current).toBe("tr Ana sayfa");
  expect(mockStorage.saved.get("deutschpass.uiLanguage")).toBe("tr");

  expect((await start("de-DE").read()).current).toBe("tr Ana sayfa");
});

test("an unknown saved language is ignored", async () => {
  mockStorage.saved.set("deutschpass.uiLanguage", "de");
  expect((await start("tr-TR").read()).current).toBe("tr Ana sayfa");
});

test("without a database, the choice still works until the app closes", async () => {
  mockStorage.isBroken = true;
  const app = start("en-US");
  const shown = await app.read();
  await app.choose("tr");
  expect(shown.current).toBe("tr Ana sayfa");
});
