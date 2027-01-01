import { render, screen, userEvent } from "@testing-library/react-native";
import questions from "../../content/citizenship/questions.json";
import type { Question } from "../../src/citizenship/question";
import { QuestionView } from "../src/components/question-view";
import { ScrollProvider } from "../src/scroll";
import { createFakeStorage } from "./fake-storage";

const mockStorage = createFakeStorage();
jest.mock("expo-sqlite/kv-store", () => ({ __esModule: true, default: mockStorage }));

const question = (questions as Question[])[0];

test("an answer that can be changed has radio buttons, and nothing gives the solution away", async () => {
  const onChoose = jest.fn();
  await render(
    <ScrollProvider>
      <QuestionView question={question} chosen={1} onChoose={onChoose} />
    </ScrollProvider>,
  );
  const options = screen.getAllByRole("radio");
  expect(options).toHaveLength(4);
  for (const [index, option] of options.entries()) {
    expect(option).toHaveAccessibleName(question.answers[index].de);
    if (index === 1) expect(option).toBeChecked();
    else expect(option).not.toBeChecked();
  }
  expect(screen.queryByText("Correct answer")).toBeNull();
  expect(screen.queryByText("Explanation")).toBeNull();

  // Two different answers right after each other both count.
  const user = userEvent.setup();
  await user.press(options[2]);
  await user.press(options[3]);
  expect(onChoose.mock.calls).toEqual([[2], [3]]);
});
