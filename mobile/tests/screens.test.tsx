import { userEvent } from "@testing-library/react-native";
import { renderRouter, screen, within } from "expo-router/testing-library";
import { questionTotal } from "../../src/content-facts";
import { createFakeStorage } from "./fake-storage";

const mockStorage = createFakeStorage();
jest.mock("expo-sqlite/kv-store", () => ({ __esModule: true, default: mockStorage }));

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

test("TR and EN change the whole app", async () => {
  await renderRouter("./app");
  const user = userEvent.setup();
  expect(screen.getByRole("radio", { name: "EN, English" })).toBeChecked();

  await user.press(screen.getByRole("radio", { name: "TR, Türkçe" }));
  expect(screen.getByRole("radio", { name: "TR, Türkçe" })).toBeChecked();
  expect(screen.getByRole("radio", { name: "EN, English" })).not.toBeChecked();
  heading("Alman vatandaşlığına kendi dilinde hazırlan");
  for (const name of ["Ana sayfa", "Vatandaşlık testi", "Almanca B1", "İlerlemem"]) tab(name);

  await user.press(screen.getByRole("radio", { name: "EN, English" }));
  heading("Prepare for German citizenship in English");
});
