import { Linking, Platform, Share } from "react-native";
import { LANGUAGES } from "../../src/i18n/language";
import { SITE_URL } from "../../src/lib/site";
import config from "../app.config";
import { shareText } from "../src/share";
import { openStorePage, storePages } from "../src/store-page";

const PLAY = "https://play.google.com/store/apps/details?id=com.sdogantekin.deutschpass";

describe.each(["ios", "android"] as const)("on %s", (os) => {
  beforeEach(() => void jest.replaceProperty(Platform, "OS", os));
  afterEach(() => jest.restoreAllMocks());

  test.each(LANGUAGES)("the address of the site is there once (%s)", async (language) => {
    const share = jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction" });
    await shareText("Try it:", language);
    const content = share.mock.calls[0][0] as { message: string };
    expect(content.message).toBe(`Try it: ${SITE_URL}/${language}`);
    expect(JSON.stringify(content).split(SITE_URL)).toHaveLength(2);
  });

  test("closing the sheet or a fault is silent", async () => {
    const share = jest.spyOn(Share, "share").mockResolvedValue({ action: "dismissedAction" });
    await shareText("Try it:", "en");
    share.mockRejectedValue(new Error("No sheet"));
    await shareText("Try it:", "en");
    expect(share).toHaveBeenCalledTimes(2);
  });
});

describe("the page in the store", () => {
  afterEach(() => jest.restoreAllMocks());

  test("Android: the store, else the browser, else nothing", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const market = `market://details?id=${config.android!.package}`;
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    await openStorePage();
    expect(open.mock.calls).toEqual([[market]]);
    open.mockClear().mockRejectedValue(new Error("No app"));
    await openStorePage();
    expect(open.mock.calls).toEqual([[market], [PLAY]]);
  });

  test("iPhone: none without the number of the app", () => {
    jest.replaceProperty(Platform, "OS", "ios");
    expect(storePages("")).toEqual([]);
    expect(storePages("123")).toEqual(["https://apps.apple.com/app/id123?action=write-review"]);
  });
});
