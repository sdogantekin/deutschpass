import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { Linking } from "react-native";
import { getT, setLanguage } from "../../src/i18n";
import { LANGUAGES } from "../../src/i18n/language";
import en from "../../src/i18n/locales/en.json";
import tr from "../../src/i18n/locales/tr.json";
import { BAMF_URL, CATALOG_URL } from "../../src/lib/sources";
import { createFakeStorage } from "./fake-storage";
import { button, press, wait } from "./taps";

type TestInstance = ReturnType<typeof screen.getByTestId>;

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());

async function open(initialUrl: string) {
  const app = renderRouter("./app", { initialUrl });
  await app;
  // For "firstTap": renderRouter starts this clock again at 0 each time, a phone does not.
  jest.spyOn(performance, "now").mockImplementation(() => Date.now());
  await wait(); // after the last tap of the test before
  return { getPathname: () => app.getPathname() };
}

test.each(LANGUAGES)("both notices and the source (%s)", async (language) => {
  setLanguage(language);
  const t = getT(language);
  await open("/about");
  for (const key of ["independence", "translations"] as const) {
    screen.getByText(t(`disclaimers.${key}`));
  }
  for (const key of ["intro", "modules", "requirements", "source"] as const) {
    screen.getByText(t(`pages.about.${key}`));
  }

  const openUrl = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
  await press(screen.getByRole("link", { name: t("pages.about.bamf") }));
  expect(openUrl).toHaveBeenLastCalledWith(BAMF_URL);
  const catalog = screen.getByRole("link", { name: t("pages.about.sourceTitle") });
  expect(catalog.props.accessibilityLanguage).toBe("de");
  await press(catalog);
  expect(openUrl).toHaveBeenLastCalledWith(CATALOG_URL);
});

const pages = [
  ["About", "/about"],
  ["Legal notice (Impressum)", "/imprint"],
  ["Privacy (Datenschutz)", "/privacy"],
];
test.each(pages)("Home has the way to %s, and back", async (name, page) => {
  setLanguage("en");
  const app = await open("/");
  screen.getByText(getT("en")("disclaimers.independence"));
  await press(button(name));
  expect(app.getPathname()).toBe(page);
  await act(() => router.back());
  expect(app.getPathname()).toBe("/");
});

test.each(["/test", "/b1", "/progress"])("%s does not have these links (D78)", async (path) => {
  setLanguage("en");
  await open(path);
  for (const [name] of pages) expect(screen.queryByRole("button", { name })).toBeNull();
});

describe.each(LANGUAGES)("the legal screens (%s)", (language) => {
  const texts = { en, tr }[language].app;

  /** All texts on the screen, without line breaks: some parts of a text have their own line. */
  function shown(): string {
    const textsIn = (part: TestInstance): string[] =>
      part.children.flatMap((child) => (typeof child === "string" ? [child] : textsIn(child)));
    return textsIn(screen.getByTestId("screen")).join(" ").replace(/\s+/g, " ");
  }

  test.each(["privacy", "imprint"] as const)("%s shows exactly its own text", async (name) => {
    setLanguage(language);
    await open(`/${name}`);
    const sections = Object.values(texts[name].sections);
    for (const { heading } of sections) screen.getByRole("heading", { name: heading });
    const updated = name === "privacy" ? [texts.privacy.updated] : [];
    const expected = [...updated, ...sections.flatMap(({ heading, text }) => [heading, text])];
    expect(shown()).toBe(expected.join(" ").replace(/\s+/g, " "));
    expect(shown()).not.toMatch(/[—[\]]/);
  });

  test("the email address opens, and a phone without an email app does not crash", async () => {
    setLanguage(language);
    await open("/imprint");
    const openUrl = jest.spyOn(Linking, "openURL").mockRejectedValue(new Error("no app"));
    await press(screen.getByRole("link", { name: "info@serkandogantekin.com" }));
    expect(openUrl).toHaveBeenLastCalledWith("mailto:info@serkandogantekin.com");
  });

  test("the German name of the authority is read in German", async () => {
    setLanguage(language);
    await open("/privacy");
    const name = screen.getByText("Berliner Beauftragte für Datenschutz und Informationsfreiheit.");
    expect(name.props.accessibilityLanguage).toBe("de");
  });
});
