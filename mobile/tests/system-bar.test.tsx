import { render } from "@testing-library/react-native";
import { Platform } from "react-native";

const mockModule = jest.fn();
jest.mock("expo", () => ({ requireOptionalNativeModule: (name: string) => mockModule(name) }));
const mockNavigationBar = jest.fn((_props: object) => null);
jest.mock("expo-navigation-bar", () => ({
  NavigationBar: (props: object) => mockNavigationBar(props),
}));
const mockStatusBar = jest.fn((_props: object) => null);
jest.mock("expo-status-bar", () => ({ StatusBar: (props: object) => mockStatusBar(props) }));

afterEach(() => jest.restoreAllMocks());

async function show(isThere: boolean) {
  mockNavigationBar.mockClear();
  mockStatusBar.mockClear();
  mockModule.mockReturnValue(isThere ? {} : null);
  let SystemBar!: () => React.ReactNode;
  jest.isolateModules(() => {
    ({ SystemBar } = jest.requireActual("../src/components/system-bar"));
  });
  await render(<SystemBar />);
}

// With StatusBar, the buttons of Android 12 to 14 keep the color of the start.
test.each([true, false])("Android: no StatusBar. With the package: %s", async (isThere) => {
  jest.replaceProperty(Platform, "OS", "android");
  await show(isThere);
  expect(mockModule).toHaveBeenCalledWith("ExpoNavigationBar");
  expect(mockNavigationBar.mock.calls).toEqual(isThere ? [[{ style: "auto" }]] : []);
  expect(mockStatusBar).not.toHaveBeenCalled();
});

test("iPhone: StatusBar", async () => {
  await show(false);
  expect(mockStatusBar.mock.calls).toEqual([[{ style: "auto" }]]);
});
