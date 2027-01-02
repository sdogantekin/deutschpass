import { act, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";
import { renderRouter, screen, within } from "expo-router/testing-library";
import { TIPS } from "../../src/b1/tips";
import { questionTotal } from "../../src/content-facts";
import { updateProgress } from "../../src/progress";
import { createFakeStorage } from "./fake-storage";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

const button = (name: string) => screen.getByRole("button", { name });
const tab = button;
const heading = (name: string) => screen.getByRole("heading", { name });

test("four tabs with their headings, the numbers of the content, and the note on one", async () => {
  await renderRouter("./app");
  const user = userEvent.setup();
  const note = /not affiliated with BAMF/;

  heading("Prepare for German citizenship in English");
  button("Citizenship test Official questions, explained in English. You pass with 17 of 33.");
  expect(screen.queryByText(note)).toBeNull();
  expect(tab("Home")).toBeSelected();

  await user.press(tab("Citizenship test"));
  heading("Citizenship test");
  screen.getByText(`Answered: 0 of ${questionTotal(null)} questions`);
  screen.getByText(note);
  expect(tab("Citizenship test")).toBeSelected();
  expect(tab("Home")).not.toBeSelected();
  // The line is the only mark besides the color.
  expect(screen.getAllByTestId("current-tab")).toHaveLength(1);
  within(tab("Citizenship test")).getByTestId("current-tab");

  await user.press(tab("German B1"));
  heading("German B1");
  screen.getByText("Today: 10 new words");
  expect(screen.queryByText(note)).toBeNull();

  await user.press(tab("Progress"));
  heading("My progress");
  button("Prepare for the citizenship test");
  expect(screen.queryByText(note)).toBeNull();
});

test("the language changes the whole app, on Home only for new users", async () => {
  await renderRouter("./app");
  const user = userEvent.setup();
  const radio = (name: string) => screen.getByRole("radio", { name });
  expect(radio("EN, English")).toBeChecked();
  await user.press(radio("TR, Türkçe"));
  expect(radio("TR, Türkçe")).toBeChecked();
  expect(radio("EN, English")).not.toBeChecked();
  heading("Alman vatandaşlığına kendi dilinde hazırlan");

  // Later, it is only in the settings.
  await act(() =>
    updateProgress((progress) => ({ ...progress, tips: { [TIPS[0].slug]: "2027-01-01" } })),
  );
  const noChoice = () => expect(screen.queryByRole("radio")).toBeNull();
  noChoice();
  // Only Home has the name of the app, which is no heading.
  const name = () => screen.queryByText("Deutschpass");
  expect(name()).toBeOnTheScreen();
  expect(screen.queryByRole("heading", { name: "Deutschpass" })).toBeNull();
  for (const page of ["/test", "/b1"] as const) {
    await act(() => router.navigate(page));
    noChoice();
    expect(name()).toBeNull();
  }
  await user.press(tab("İlerlemem"));
  heading("Ayarlar");
  expect(radio("Türkçe")).toBeChecked();
  await user.press(radio("English"));
  expect(radio("English")).toBeChecked();
  heading("My progress");
});
