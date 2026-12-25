import { act, cleanup, fireEvent, renderHook, within } from "@testing-library/react";
import { beforeEach, expect, vi } from "vitest";
import { RATINGS, type Card, type DeckFile, type Rating } from "../../src/b1/card";
import { addDays, localDay } from "../../src/lib/day";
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

/** The goal of new cards, the same for everybody (D62). */
const GOAL = 10;

// How the numbers are labelled on the pages.
const LABELS = {
  en: {
    newUser: "Prepare for German citizenship in English",
    streak: /You practiced (?:on )?(\d+) days?/,
    waiting: /^(\d+) cards?(?: left)?: (.+)$/,
    practiced: /(\d+) \/ \d+ words/,
    started: /You have started (\d+) of \d+ words/,
    known: /words and learned (\d+)/,
    due: /(\d+) to repeat/,
    today: /Today: (?:(\d+) \/ )?(\d+) (?:cards?|new words?)/,
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    week: { today: "today", done: "practiced", open: "no cards or lessons" },
  },
  tr: {
    newUser: "Alman vatandaşlığına kendi dilinde hazırlan",
    streak: /(\d+) gün çalıştın/,
    waiting: /^(\d+) kart(?: kaldı)?: (.+)$/,
    practiced: /(\d+) \/ \d+ kelime/,
    started: /kelimeden (\d+) tanesine başladın/,
    known: /, (\d+) tanesini öğrendin/,
    due: /(\d+) tekrar/,
    today: /Bugün: (?:(\d+) \/ )?(\d+) (?:kart|yeni kelime)/,
    days: ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"],
    week: { today: "bugün", done: "çalıştın", open: "boş" },
  },
};

// By day, the different cards that were rated in this test, in all tabs. The bar of
// today must say the same (D43).
let rated: Record<string, Set<string>> = {};
/** For a reload that loses the progress. */
export const forgetRated = () => {
  rated = {};
};
beforeEach(forgetRated);

export const saved = (): Progress => JSON.parse(localStorage.getItem(KEY)!);

/** The German texts on the front, in their order, by the rules of D38. */
export const frontOf = ({ article, de, feminine, plural }: Card) => [
  article ? `${article} ${de}` : de,
  ...(feminine ? [`die ${feminine}`] : []),
  ...(plural ? [`die ${plural}`] : []),
];

/** The same on the back, where the past forms of a verb follow after their names (D63). */
export function backOf(card: Card) {
  const [preterite, perfect] = card.forms?.split(", ") ?? [];
  return [
    ...frontOf(card),
    ...(card.forms ? ["Präteritum", preterite, "Perfekt", perfect] : []),
  ];
}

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

/** What a screen reader reads, with a space after each element. */
function spokenText(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll("[aria-hidden]").forEach((part) => part.remove());
  copy.querySelectorAll("*").forEach((part) => part.append(" "));
  return copy.textContent!;
}

/** The button of a deck in which a card was started. */
export function startText(language: Language, due: number, fresh: number): string {
  const count = Math.min(due, 40) + fresh;
  if (language === "tr") {
    if (due === 0) return `${fresh} yeni kelime çalış`;
    if (due > 40) return `${count} kart çalış`;
    return count === 1 ? "Bugünkü kartı çalış" : `Bugünkü ${count} kartı çalış`;
  }
  if (due === 0) return `Study ${fresh} new ${fresh === 1 ? "word" : "words"}`;
  if (due > 40) return `Study ${count} cards`;
  return count === 1 ? "Study today's card" : `Study today's ${count} cards`;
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
  const { useProgress } = await import("../../src/progress");
  const router = openApp(url);
  const root = document.body.lastElementChild as HTMLElement;
  const main = () => root.querySelector("main")!; // faster than by role
  const text = () => main().textContent!;

  async function goTo(next: string) {
    await act(() => router.navigate(next));
    expect(router.state.location.pathname).toBe(next);
  }

  let inPractice = false; // a round after a report, which does not count

  /** A click of a pointer, one second after the last one, so no double click. */
  function click(element: Element) {
    vi.setSystemTime(Date.now() + 1000);
    // The word game has more buttons.
    const isRating = ratingButtons().length === 2 && ratingButtons().includes(element);
    if (isRating && !inPractice) {
      (rated[localDay(Date.now())] ??= new Set()).add(cardId());
    }
    // Every other button starts something, except the one for the answer.
    if (!isRating && !/^(Show answer|Cevabı göster)$/.test(element.textContent!)) {
      inPractice = /^(Practice the|Bilemediğin) /.test(element.textContent!);
    }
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
      (card) => backOf(card).join(", ") === front && card.exampleDe === example,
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

  /** The texts and the button in the box of the mixed deck, on the B1 page. */
  function box() {
    const box = main().querySelector("section")!;
    const texts = [...box.querySelectorAll("p")].map((p) => p.textContent!);
    return {
      status: texts.find((text) => !/^(Today|Bugün): /.test(text)),
      button: box.querySelector("button")?.textContent,
      hasMaxDue: /Up to 40 repeats|en fazla 40 tekrar/.test(box.textContent!),
    };
  }

  /** How full the bar in the box of the mixed deck is, in percent. Null without a bar. */
  const barWidth = () => {
    const bar = main().querySelector("section")!.querySelector<HTMLElement>("[style]");
    return bar && parseFloat(bar.style.width);
  };

  /** The days of the week on the home page, by their text for screen readers. */
  const week = () =>
    [...main().querySelectorAll("ul:has(svg):not(:has(a)) li .sr-only")].map(
      (day) => day.textContent!,
    );

  /** The report on screen: every text below its heading, in order. */
  const report = () =>
    [...main().querySelectorAll("h2 ~ :is(p, dl, ul, div, a)")].flatMap((element) =>
      element.matches("dl, ul, div:has(button)")
        ? [...element.querySelectorAll("dl > div, li, button")].map((part) => {
            const [label, number] = ["dt", "dd"].map((name) => part.querySelector(name));
            if (label) return `${label.textContent}: ${number!.textContent}`;
            return spokenText(part).trim().replace(/\s+/g, " ").replace(" :", ":");
          })
        : spokenText(element).trim() || [],
    );

  /**
   * Every number about the cards on the pages. Checks on the way that the streak,
   * the week, the bar, and the numbers next to it fit together.
   */
  async function numbers(language: Language = "en") {
    const labels = LABELS[language];
    const numberIn = (text: string, label: RegExp) => Number(label.exec(text)?.[1] ?? 0);
    await goTo(`/${language}`);
    const streakOnHome = numberIn(spokenText(main()), labels.streak);
    const weekOnHome = week();
    // Only for returning users. The box shows the cards unless an exam is running.
    const isReturning = main().querySelector("h1")!.textContent !== labels.newUser;
    const practiced = numberIn(spokenText(main()), labels.practiced);
    const [, waiting = 0, offered] =
      labels.waiting.exec(main().querySelector(".dark-box h2 + p")?.textContent ?? "") ?? [];

    await goTo(`/${language}/b1`);
    const page = spokenText(main());
    const streak = numberIn(page, labels.streak);
    if (isReturning) expect(streakOnHome).toBe(streak);
    const today = localDay(Date.now());
    // From the app, because the page does not show the new cards of today alone.
    const { result, unmount } = renderHook(() => useProgress());
    unmount();
    const { cardDay, tips } = result.current!.progress;
    const newToday = cardDay?.day === today ? cardDay.newCards : 0;
    const goal = `${newToday} / ${GOAL}`;

    const items = [...main().querySelectorAll("li:has(a)")].map((item) => {
      const text = spokenText(item);
      const [, started, total] = /(\d+) \/ (\d+)/.exec(text)!.map(Number);
      return {
        title: item.querySelector("a")!.textContent!,
        started,
        total,
        due: numberIn(text, labels.due),
      };
    });
    const due = items.reduce((sum, item) => sum + item.due, 0);
    expect(numberIn(box().status ?? "", labels.due)).toBe(due);

    const done = rated[today]?.size ?? 0;
    const unseen = items.reduce((sum, { started, total }) => sum + total - started, 0);
    const fresh = Math.min(unseen, Math.max(GOAL - newToday, 0));
    expect(practiced).toBe(items.reduce((sum, { started }) => sum + started, 0));
    if (practiced > 0 && !result.current!.progress.exam) {
      expect(Number(waiting)).toBe(due + fresh);
      if (offered) {
        // Only new cards are in the line about today (D53).
        const { status = main().querySelector("section p")!.textContent! } = box();
        expect(offered).toBe(status.replace(/^(Left|Kalan|Today|Bugün): /, ""));
      }
    }
    const [, doneOnPage = "0", total] = labels.today.exec(page) ?? [];
    expect([Number(doneOnPage), Number(total ?? 0)]).toEqual([done, done + due + fresh]);
    // No bar before the first card of the day (D53).
    if (done === 0) expect(barWidth()).toBeNull();
    else expect(barWidth()).toBeCloseTo((done / Number(total)) * 100);

    // The last days of the streak are done, and no other day without a rated card
    // or a lesson (D60).
    const weekday = (new Date(today).getUTCDay() + 6) % 7;
    const lessonDays = Object.values(tips);
    const last =
      cardDay?.day === today || lessonDays.includes(today) ? today : addDays(today, -1);
    const isDone = labels.days.map((_, index) => {
      const day = addDays(today, index - weekday);
      return day in rated || lessonDays.includes(day) || (day <= last && day > addDays(last, -streak));
    });
    // The home page shows the week once a card was rated or a lesson done.
    const hasWeek = isReturning && (!!cardDay || lessonDays.length > 0);
    expect(weekOnHome).toEqual(
      !hasWeek ? [] : labels.days.map((name, index) =>
        [
          name,
          ...(index === weekday ? [labels.week.today] : []),
          ...(isDone[index] ? [labels.week.done] : []),
          ...(index !== weekday && !isDone[index] ? [labels.week.open] : []),
        ].join(", "),
      ),
    );
    const keepStreak = streak > 0 && !isDone[weekday];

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
        const text = spokenText(main());
        const known = numberIn(text, labels.known);
        expect(numberIn(text, labels.started)).toBe(item.started);
        const bar = main().querySelector<HTMLElement>("[aria-hidden] > [style]")!;
        expect(parseFloat(bar.style.width)).toBeCloseTo((item.started / item.total) * 100);
        const left = Math.min(item.total - item.started, Math.max(GOAL - newToday, 0));
        if (item.due + left > 0) {
          expect(main().querySelector(".sticky-bar button")!.textContent).toBe(
            startText(language, item.due, left),
          );
        }
        decks[id] = [item.started - known, known, item.due];
      }
      await goTo(`/${language}/b1`);
    }
    return { streak, keepStreak, practiced, due, goal, decks };
  }

  return { router, root, main, text, goTo, click, press, showAnswer, cardId, rate, ratingButtons, box, barWidth, week, report, numbers };
}
