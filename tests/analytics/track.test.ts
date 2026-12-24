import { afterEach, expect, test, vi } from "vitest";
import { track } from "../../src/analytics";
import { send } from "../../src/analytics/send";

vi.mock("../../src/analytics/send");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.mocked(send).mockReset();
});

test.each([undefined, "", "false", "1", "TRUE"])(
  "track does nothing when the flag is %s",
  (flag) => {
    vi.stubEnv("VITE_ANALYTICS_ENABLED", flag);

    track("module_selected", { module: "b1", source: "section" });

    expect(send).not.toHaveBeenCalled();
  },
);

test("track sends the event and its properties when the flag is on", () => {
  vi.stubEnv("VITE_ANALYTICS_ENABLED", "true");

  track("ui_language_changed", { from: "tr", to: "en" });

  expect(send).toHaveBeenCalledExactlyOnceWith("ui_language_changed", {
    from: "tr",
    to: "en",
  });
});

test("track does not throw when sending fails", () => {
  vi.stubEnv("VITE_ANALYTICS_ENABLED", "true");
  vi.mocked(send).mockImplementation(() => {
    throw new Error("send failed");
  });

  expect(() => track("module_selected", { module: "b1", source: "section" })).not.toThrow();
  expect(send).toHaveBeenCalledOnce();
});
