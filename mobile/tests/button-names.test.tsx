import { act } from "@testing-library/react-native";
import { renderRouter, screen } from "expo-router/testing-library";
import questions from "../../content/citizenship/questions.json";
import { TIPS } from "../../src/b1/tips";
import { CARD_IDS, FACTS } from "../../src/content-facts";
import { setLanguage } from "../../src/i18n";
import { addDays, localDay } from "../../src/lib/day";
import { emptyProgress } from "../../src/progress/progress";
import { createFakeStorage } from "./fake-storage";

const mockStorage = createFakeStorage();
// A getter, because the imports above need it before it is there.
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  get default() {
    return mockStorage;
  },
}));

jest.mock("expo-speech", () => jest.requireActual("./fake-speech").fakeSpeech);

type Part = ReturnType<typeof screen.getByTestId>;

const partsIn = (part: Part): Part[] =>
  part.children.flatMap((child) => (typeof child === "string" ? [] : [child, ...partsIn(child)]));

const canFocus = ({ props }: Part) => props.accessible === true || props.focusable === true;

// TalkBack makes the name of a button from what is in it, but not from parts that can have
// the focus themselves (getTalkbackDescription in React Native).
test.each([
  "/",
  "/test",
  "/test/results",
  "/test/review",
  "/b1",
  "/b1/lessons",
  "/b1/texts",
  "/progress",
  "/about",
  "/imprint",
  "/privacy",
  "/practice",
  "/practice-choice",
  "/study",
  "/exam",
  "/mixed",
  "/game",
  `/cards/${FACTS.decks[0].id}`,
  `/lesson/${TIPS[0].slug}`,
  `/lesson/${TIPS[0].slug}/questions`,
  "/text/termin-heizung",
  "/text/durchsage-am-bahnhof",
])("%s: TalkBack finds a name for every button", async (initialUrl) => {
  setLanguage("en");
  const today = localDay(Date.now());
  const wrong = { correct: 0, wrong: 1, streak: 0 };
  const progress = {
    ...emptyProgress(),
    results: { [questions[0].id]: wrong, [questions[1].id]: wrong },
    bookmarks: [questions[2].id],
    attempts: [
      {
        startedAt: Date.now() - 86_400_000,
        state: "be",
        questionIds: questions.slice(0, 33).map(({ id }) => id),
        answers: Array(33).fill(0),
        score: 20,
        durationSec: 600,
      },
    ],
    cards: { [CARD_IDS[0].id]: { box: 2, due: addDays(today, 1) } },
    tips: { [TIPS[0].slug]: today },
  };
  mockStorage.saved.set("deutschpass.progress", JSON.stringify(progress));
  await renderRouter("./app", { initialUrl });
  await act(async () => {}); // the German voice is found

  const buttons = (["button", "link", "radio", "checkbox"] as const).flatMap((role) =>
    screen.queryAllByRole(role),
  );
  expect(buttons.length).toBeGreaterThan(0);
  const withoutName = buttons.filter(
    (part) =>
      !(part.props.accessibilityLabel ?? part.props["aria-label"]) && partsIn(part).some(canFocus),
  );
  const textOf = (part: Part) =>
    partsIn(part)
      .flatMap(({ children }) => children.filter((child) => typeof child === "string"))
      .join(" ");
  expect(withoutName.map(textOf)).toEqual([]);
});
