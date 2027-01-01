import { renderHook } from "@testing-library/react-native";
import { Platform } from "react-native";
import { useHeaderOptions } from "../src/header-options";

const mockScheme = jest.fn();
jest.mock("react-native/Libraries/Utilities/useColorScheme", () => ({
  __esModule: true,
  default: () => mockScheme(),
}));

afterEach(() => jest.restoreAllMocks());

test.each([
  ["android", "dark", "light"],
  ["android", "light", "dark"],
  ["ios", "dark", undefined], // there, StatusBar does it
] as const)("the clock on %s in the %s mode", async (os, mode, style) => {
  jest.replaceProperty(Platform, "OS", os);
  mockScheme.mockReturnValue(mode);
  const { result } = await renderHook(useHeaderOptions);
  expect(result.current.statusBarStyle).toBe(style);
});
