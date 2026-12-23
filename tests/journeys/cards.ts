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

export type Language = "en" | "tr";

// How the numbers are labelled on the pages.
const LABELS = {
  en: {
    streak: "Practice streak",
    practiced: "Cards practiced",
    due: "To repeat today",
    started: "Cards practiced",
    stages: ["New", "Learning", "Known", "To repeat today", "Cards"],
    keepStreak: "to keep your streak",
    goal: /Today's goal: (\d+ \/ \d+) new cards/,
  },
  tr: {
    streak: "Üst üste çalıştığın gün sayısı",
    practiced: "Çalıştığın kart sayısı",
    due: "Bugün tekrar edilecek",
    started: "Çalıştığın kart",
    stages: ["Yeni", "Çalışılıyor", "Öğrenildi", "Bugün tekrar edilecek", "Kart sayısı"],
    keepStreak: "Ara vermemek için",
    goal: /Bugünkü hedef: (\d+ \/ \d+) yeni kart/,
  },
};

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
 * Sets the clock and tells open tabs that they are visible again, so they notice
 * a new day. Only a test that then stays on the page proves this. After going to
 * another page, a tab would see the new day anyway.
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

  /** The texts and the button in the box "Today's cards", on the page with all decks. */
  function box() {
    const box = main().querySelector("section")!;
    return {
      status: box.querySelector("h2 + p")!.textContent,
      button: box.querySelector("button")?.textContent,
      hasMaxDue: /up to 40 cards|en fazla 40 kart/.test(box.textContent!),
    };
  }

  /** The report on screen: every text below its heading, in order. */
  const report = () =>
    [...main().querySelectorAll("h2 ~ :is(p, dl, ul, div, a)")].flatMap((element) =>
      element.matches("dl, ul, div:has(button)")
        ? [...element.querySelectorAll("dl > div, li, button")].map((part) => {
            const [label, number] = ["dt", "dd"].map((name) => part.querySelector(name));
            return label ? `${label.textContent}: ${number!.textContent}` : part.textContent!;
          })
        : (element.textContent ?? "") || [],
    );

  /** Every number about the cards on the pages. */
  async function numbers(language: Language = "en") {
    const labels = LABELS[language];
    const numberAfter = (label: string, element: Element = main()) => {
      const lines = [...element.querySelectorAll("p")].map((p) => p.textContent!);
      const line = lines.find((line) => line.startsWith(`${label}: `));
      return line ? parseInt(line.slice(label.length + 2)) : 0;
    };
    await goTo(`/${language}`);
    const streak = numberAfter(labels.streak);
    const practiced = numberAfter(labels.practiced);

    await goTo(`/${language}/b1`);
    expect(numberAfter(labels.streak)).toBe(streak);
    const due = numberAfter(labels.due);
    const keepStreak = text().includes(labels.keepStreak);

    await goTo(`/${language}/b1/cards`);
    const goal = labels.goal.exec(text())?.[1];
    const items = [...main().querySelectorAll("li")].map((item) => ({
      title: item.querySelector("a")!.textContent!,
      started: numberAfter(labels.started, item),
      due: numberAfter(labels.due, item),
    }));
    expect(items.reduce((sum, item) => sum + item.due, 0)).toBe(due);

    // Learning, known, and due cards of each deck that was started. The page of a
    // running session has no counts, so then only the started and due cards.
    const decks: Record<string, number[]> = {};
    for (const item of items.filter(({ started }) => started > 0)) {
      const link = within(main()).getByRole("link", { name: item.title });
      await act(async () => {
        fireEvent.click(link); // by keyboard, so the clock can stand still
      });
      const id = router.state.location.pathname.split("/").at(-1)!;
      if (main().querySelector("article")) {
        decks[id] = [item.started, item.due];
      } else {
        const [fresh, learning, known, dueInDeck, all] = labels.stages.map((label) =>
          numberAfter(label),
        );
        expect(learning + known).toBe(item.started);
        expect(fresh + learning + known).toBe(all);
        expect(dueInDeck).toBe(item.due);
        decks[id] = [learning, known, dueInDeck];
      }
      await goTo(`/${language}/b1/cards`);
    }
    return { streak, keepStreak, practiced, due, goal, decks };
  }

  return { router, root, main, text, goTo, click, press, showAnswer, cardId, rate, ratingButtons, box, report, numbers };
}
