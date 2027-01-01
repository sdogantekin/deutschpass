import { findVoice, play } from "../src/speech";

const mockLoad = jest.fn();
jest.mock("expo", () => ({
  ...jest.requireActual("expo"),
  requireOptionalNativeModule: () => null,
}));
jest.mock("expo-speech", () => mockLoad());

test("an app that was built without the package starts, and reads nothing", () => {
  findVoice();
  play("a", "Hallo");
  expect(mockLoad).not.toHaveBeenCalled();
});
