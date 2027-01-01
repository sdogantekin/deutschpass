import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { Linking } from "react-native";
import { getT, setLanguage } from "../../src/i18n";
import { LANGUAGES } from "../../src/i18n/language";
import { BAMF_URL, CATALOG_URL } from "../../src/lib/sources";
import { createFakeStorage } from "./fake-storage";
import { button, press, wait } from "./taps";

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

test.each(["/", "/test", "/b1", "/progress"])("%s has the way to it, and back", async (path) => {
  setLanguage("en");
  const app = await open(path);
  screen.getByText(getT("en")("disclaimers.independence"));
  await press(button("About"));
  expect(app.getPathname()).toBe("/about");
  await act(() => router.back());
  expect(app.getPathname()).toBe(path);
});
