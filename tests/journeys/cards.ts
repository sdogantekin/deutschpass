import { act, cleanup, fireEvent, within } from "@testing-library/react";
import { expect, vi } from "vitest";
import { RATINGS, type Card, type DeckFile, type Rating } from "../../src/b1/card";
import type { Progress } from "../../src/progress/progress";

// What a user does and sees on the flashcard pages, with the real decks. The
// checks use the deck files, never single words, so the content can change.

export const KEY = "deutschpass.progress";

const files = import.meta.glob<DeckFile>("../../content/b1/decks/*.json", {
  eager: true,
  import: "default",
});
export const DECKS = Object.values(files);
const CARDS = DECKS.flatMap(({ cards }) => cards);

/** The ids of the first cards of a deck, in the order of the file. */
export const firstCards = (deckId: string, count: number) =>
  DECKS.find(({ id }) => id === deckId)!.cards.slice(0, count).map(({ id }) => id);

export const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);

/** The German texts on the front, in their order, by the rules of D38. */
export const frontOf = ({ article, de, feminine, plural }: Card) => [
  article ? `${article} ${de}` : de,
  ...(feminine ? [`die ${feminine}`] : []),
  ...(plural ? [`die ${plural}`] : []),
];

/** Browsers tell only the other tabs. The tab that wrote ignores it. */
export const tellOtherTabs = () =>
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });

/**
 * Sets the clock and tells open tabs that they are visible again. That they
 * notice a new day by this is tested in use-today.test.tsx, not here: a journey
 * that goes to another page would also see the new day without it.
 */
export function setTime(time: string) {
  vi.setSystemTime(new Date(time));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

export type Tab = Awaited<ReturnType<typeof openTab>>;

/** Closes all tabs and opens a new one, like a reload. */
export async function reload(url: string): Promise<Tab> {
  cleanup();
  return openTab(url);
}

/** A new copy of the app, like a new tab. Other tabs stay open. */
export async function openTab(url: string) {
  vi.resetModules();
  const { openApp } = await import("../app");
  const router = openApp(url);
  const root = document.body.lastElementChild as HTMLElement;
  const main = () => root.querySelector("main")!; // faster than by role
  const text = () => main().textContent!;

  async function goTo(next: string) {
    await act(() => router.navigate(next));
    expect(router.state.location.pathname).toBe(next);
  }

  /** A click of a pointer, one second after the last one, so no double click. */
  function click(element: Element) {
    vi.setSystemTime(Date.now() + 1000);
    fireEvent.click(element, { detail: 1 });
  }
  const press = (name: string | RegExp) =>
    click(within(root).getByRole("button", { name }));

  const ratingButtons = () => [
    ...main().querySelectorAll("[role=group] button"),
  ];

  const showAnswer = () => click(main().querySelector(".sticky-bar button")!);

  /**
   * The id of the card on screen. The answer must be shown: two cards can have
   * the same front, for example an adjective and an adverb, but not the same
   * example as well.
   */
  function cardId(): string {
    const front = [...main().querySelectorAll("article h2 [lang=de]")]
      .map((part) => part.textContent)
      .join(", ");
    const example = main().querySelector("article p[lang=de]")!.textContent;
    const cards = CARDS.filter(
      (card) => frontOf(card).join(", ") === front && card.exampleDe === example,
    );
    expect(cards, `cards with "${front}" and "${example}"`).toHaveLength(1);
    return cards[0].id;
  }

  /** Shows the answer and rates, once for each rating. Returns the card ids. */
  function rate(...ratings: Rating[]): string[] {
    return ratings.map((rating) => {
      expect(ratingButtons()).toHaveLength(0);
      showAnswer();
      const id = cardId();
      click(ratingButtons()[RATINGS.indexOf(rating)]);
      return id;
    });
  }

  /** Every number about the cards on the pages in English. */
  async function numbers() {
    const numberAfter = (label: string, element: Element = main()) => {
      const lines = [...element.querySelectorAll("p")].map((p) => p.textContent!);
      const line = lines.find((line) => line.startsWith(`${label}: `));
      return line ? parseInt(line.slice(label.length + 2)) : 0;
    };
    await goTo("/en");
    const streak = numberAfter("Practice streak");
    const practiced = numberAfter("Cards practiced");

    await goTo("/en/b1");
    expect(numberAfter("Practice streak")).toBe(streak);
    const due = numberAfter("To repeat today");
    const keepStreak = text().includes("to keep your streak");

    await goTo("/en/b1/cards");
    const left = numberAfter("New cards left today");
    const items = [...main().querySelectorAll("li")];
    const counts = items.map((item) =>
      ["New", "Learning", "Known", "To repeat today"].map((label) =>
        numberAfter(label, item),
      ),
    );
    expect(counts.reduce((sum, [, , , ofDeck]) => sum + ofDeck, 0)).toBe(due);

    // Learning, known, and due cards of each deck that was started. The number of
    // new cards depends on the size of the deck, so it is only checked in the sum.
    const decks: Record<string, number[]> = {};
    items.forEach((item, index) => {
      const url = item.querySelector("a")!.getAttribute("href")!;
      const [fresh, learning, known, dueInDeck] = counts[index];
      expect(fresh + learning + known).toBe(numberAfter("Cards", item));
      if (learning + known > 0) decks[url.split("/").at(-1)!] = [learning, known, dueInDeck];
    });
    return { streak, keepStreak, practiced, due, left, decks };
  }

  return { router, root, main, text, goTo, click, press, showAnswer, cardId, rate, ratingButtons, numbers };
}
