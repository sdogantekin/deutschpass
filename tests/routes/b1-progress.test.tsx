import { act, cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { createDeck } from "../fixtures/cards";

const track = vi.hoisted(() => vi.fn());
vi.mock("../../src/analytics", () => ({ track }));
vi.mock("../../src/b1/decks", () => {
  const DECKS = [createDeck("eins", 1, 2), createDeck("zwei", 2, 2)];
  return { DECKS, ALL_CARDS: DECKS.flatMap(({ cards }) => cards) };
});

const TODAY = "2026-03-10";
const YESTERDAY = "2026-03-09";

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T12:00`) });
  track.mockClear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function save(progress: Partial<Progress>) {
  localStorage.setItem(
    "deutschpass.progress",
    JSON.stringify({ ...emptyProgress(), ...progress }),
  );
}

/** Opens the page with a new copy of the app, like a real page load. */
async function open(url: string) {
  vi.resetModules();
  const { openApp } = await import("../app");
  return openApp(url);
}

/** The texts in the box of the cards, without the title and the description. */
const texts = () =>
  [
    ...within(screen.getByRole("main"))
      .getByRole("heading", { level: 2 })
      .parentElement!.querySelectorAll("p"),
  ]
    .slice(1)
    .map((p) => p.textContent);

const due = (day: string) => ({ box: 1 as const, due: day });
const ONE_LATER = { "eins-001": due("2026-03-12") };
const ALL_LATER = {
  ...ONE_LATER,
  "eins-002": due("2026-03-12"),
  "zwei-001": due("2026-03-12"),
  "zwei-002": due("2026-03-12"),
};

test.each([
  ["/tr/b1", ["Henüz hiç kart çalışmadın. Başlamak için bir deste seç."]],
  ["/en/b1", ["You have not practiced any cards yet. Choose a deck to start."]],
])("%s has a text for the first visit", async (url, expected) => {
  await open(url);
  expect(texts()).toEqual(expected);
});

test.each([
  ["/tr/b1", ["Bugün tekrar edilecek: 2", "Üst üste çalıştığın gün sayısı: 3"]],
  ["/en/b1", ["To repeat today: 2", "Practice streak: 3 days"]],
])("%s adds up the due cards of all decks, but not removed cards", async (...args) => {
  const [url, expected] = args;
  save({
    cards: {
      "eins-001": due(TODAY),
      "zwei-001": due("2026-03-01"),
      "zwei-002": due("2026-03-11"),
      "removed-001": due(TODAY),
    },
    cardDay: { day: TODAY, newCards: 1, streak: 3 },
  });
  const router = await open(url);
  expect(texts()).toEqual(expected);

  // The way to the due cards. It is not a choice of a module.
  const link = screen.getByRole("link", { name: /^(Kelime kartları|Vocabulary flashcards)$/ });
  await userEvent.click(link);
  expect(router.state.location.pathname).toBe(`${url}/cards`);
  expect(track).not.toHaveBeenCalled();
});

test.each([
  ["/tr/b1", TODAY, 1, ["Bugün tekrar edilecek kartın yok, ama yeni kartlar öğrenebilirsin.", "Üst üste çalıştığın gün sayısı: 1"]],
  ["/en/b1", TODAY, 1, ["You have no cards to repeat today, but you can learn new ones.", "Practice streak: 1 day"]],
  [
    "/tr/b1",
    YESTERDAY,
    2,
    [
      "Bugün tekrar edilecek kartın yok, ama yeni kartlar öğrenebilirsin.",
      "Üst üste çalıştığın gün sayısı: 2",
      "Ara vermemek için bugün de en az bir kart çalış.",
    ],
  ],
  [
    "/en/b1",
    YESTERDAY,
    2,
    [
      "You have no cards to repeat today, but you can learn new ones.",
      "Practice streak: 2 days",
      "Practice at least one card today to keep your streak.",
    ],
  ],
  ["/en/b1", "2026-03-08", 2, ["You have no cards to repeat today, but you can learn new ones."]],
])("%s, last practiced on %s, streak %i", async (url, day, streak, expected) => {
  save({ cards: ONE_LATER, cardDay: { day, newCards: 1, streak } });
  await open(url);
  expect(texts()).toEqual(expected);
});

test.each([
  ["/tr/b1", "Bugün tekrar edilecek kartın yok, ama yeni kartlar öğrenebilirsin."],
  ["/en/b1", "You have no cards to repeat today, but you can learn new ones."],
])("%s still offers new cards after the daily goal", async (url, text) => {
  save({
    cards: ONE_LATER,
    newCardLimit: 5,
    cardDay: { day: TODAY, newCards: 5, streak: 1 },
  });
  await open(url);
  expect(texts()[0]).toBe(text);
});

test("without any card to practice, nobody is asked to keep the streak", async () => {
  save({ cards: ALL_LATER, cardDay: { day: YESTERDAY, newCards: 1, streak: 2 } });
  await open("/en/b1");
  expect(texts()).toEqual([
    "You have no cards to repeat today.",
    "Practice streak: 2 days",
  ]);
});

test("a due card can keep the streak when no new cards are left", async () => {
  save({
    cards: { ...ALL_LATER, "eins-001": due(TODAY) },
    cardDay: { day: YESTERDAY, newCards: 1, streak: 2 },
  });
  await open("/en/b1");
  expect(texts()).toEqual([
    "To repeat today: 1",
    "Practice streak: 2 days",
    "Practice at least one card today to keep your streak.",
  ]);
});

test("the texts change at midnight", async () => {
  vi.setSystemTime(new Date(`${TODAY}T23:59`));
  save({
    cards: { "eins-001": due("2026-03-11") },
    cardDay: { day: TODAY, newCards: 1, streak: 2 },
  });
  await open("/en/b1");
  expect(texts()).toEqual([
    "You have no cards to repeat today, but you can learn new ones.",
    "Practice streak: 2 days",
  ]);

  const goTo = (time: string) => {
    vi.setSystemTime(new Date(time));
    act(() => document.dispatchEvent(new Event("visibilitychange")));
  };
  goTo("2026-03-11T00:00");
  expect(texts()).toEqual([
    "To repeat today: 1",
    "Practice streak: 2 days",
    "Practice at least one card today to keep your streak.",
  ]);
  goTo("2026-03-12T00:00");
  expect(texts()).toEqual(["To repeat today: 1"]);
});

test("the prerendered page has placeholders, not a wrong text", async () => {
  save({ cards: ONE_LATER, cardDay: { day: TODAY, newCards: 1, streak: 2 } });
  const { default: B1 } = await import("../../src/routes/b1");
  const html = renderToString(
    <MemoryRouter initialEntries={["/en/b1"]}>
      <B1 />
    </MemoryRouter>,
  );
  expect(html).toContain("To repeat today: …");
  expect(html).not.toMatch(/not practiced|no cards|streak/);
});
