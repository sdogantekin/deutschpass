import { act } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";
import { AccessibilityInfo, Linking } from "react-native";
import { getT, setLanguage } from "../../src/i18n";
import { LANGUAGES } from "../../src/i18n/language";
import config from "../app.config";
import { feedbackUrl } from "../src/feedback";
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
jest.mock("expo-constants", () => {
  const actual = jest.requireActual("expo-constants");
  const expoConfig = jest.requireActual("../app.config").default;
  return { ...actual, __esModule: true, default: { ...actual.default, expoConfig } };
});
const mockCopy = jest.fn(async (_text: string) => true);
jest.mock("expo-clipboard", () => ({ setStringAsync: (text: string) => mockCopy(text) }));

const ADDRESS = "info@serkandogantekin.com";
const TEXTS = {
  tr: { name: "Görüş bildir", subject: "Deutschpass: Görüş", noApp: /^E-posta uygulaması açılamadı/ },
  en: { name: "Send feedback", subject: "Deutschpass: Feedback", noApp: /^No email app/ },
};

beforeAll(() => jest.useFakeTimers({ doNotFake: ["setImmediate"] }));
afterAll(() => jest.useRealTimers());
beforeEach(() => jest.clearAllMocks());

describe.each(LANGUAGES)("feedback (%s)", (language) => {
  const { name, subject, noApp } = TEXTS[language];

  async function open() {
    setLanguage(language);
    await renderRouter("./app", { initialUrl: "/progress" });
    jest.spyOn(performance, "now").mockImplementation(() => Date.now());
    await wait();
  }

  test("an email with the address, the subject, and only the version of the app", async () => {
    const openUrl = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    await open();
    await press(button(name));
    expect(openUrl.mock.calls).toEqual([[feedbackUrl(getT(language))]]);

    const url = openUrl.mock.calls[0][0];
    expect(url).toMatch(/^[\x21-\x7e]+$/); // also the Turkish letters are encoded, and spaces
    expect(url).not.toContain("+"); // which an email app does not read as a space
    const [address, query] = url.replace("mailto:", "").split("?");
    expect(address).toBe(ADDRESS);
    const parts = query.split("&").map((part) => part.split("=").map(decodeURIComponent));
    expect(parts).toEqual([
      ["subject", subject],
      ["body", `\r\n\r\n\r\nDeutschpass ${config.version}`],
    ]);
    expect(screen.queryByText(noApp)).toBeNull();
  });

  test("without an email app, the address is there to copy, until the user leaves", async () => {
    jest.spyOn(Linking, "openURL").mockRejectedValue(new Error("No app"));
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions");
    await open();
    await press(button(name));
    const text = screen.getByText(noApp);
    screen.getByText(ADDRESS);
    expect(announce.mock.calls).toEqual([[`${text.children[0]} ${ADDRESS}`, { queue: true }]]);
    await press(button(language === "tr" ? "Kopyala" : "Copy"));
    expect(mockCopy).toHaveBeenLastCalledWith(ADDRESS);

    await act(() => router.navigate("/b1"));
    await act(() => router.navigate("/progress"));
    expect(screen.queryByText(ADDRESS)).toBeNull();
  });
});
