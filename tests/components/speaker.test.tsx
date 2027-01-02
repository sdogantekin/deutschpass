import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DECKS } from "../../src/b1/decks";
import { Speaker } from "../../src/components/speaker";
import { hasAudio } from "../../src/lib/audio-files";
import { silence } from "../../src/lib/audio";
import { openApp } from "../app";
import { fakeAudio, players, playing } from "../fake-audio";

vi.mock("../../src/analytics");
vi.mock("../../src/lib/audio-files", { spy: true });

// Another deck for each test, because a session stays in memory.
let next = 0;
let first = DECKS[0].cards[0];
const fileOf = (part: string) => `/audio/cards/${first.id}-${part}.m4a`;

beforeEach(() => {
  localStorage.clear();
  fakeAudio();
});
afterEach(() => {
  act(silence);
  vi.unstubAllGlobals();
});

const main = () => screen.getByRole("main");
const article = () => main().querySelector("article")!;
const speakers = () => within(article()).queryAllByRole("button");
const names = () => speakers().map((speaker) => speaker.textContent!.split(":")[0]);
const isTurned = () => article().querySelector("h3") !== null;

/** The first card of a new deck. */
function openCard() {
  const deck = DECKS[next++];
  [first] = deck.cards;
  const router = openApp(`/en/b1/cards/${deck.id}`);
  fireEvent.click(within(main()).getAllByRole("button")[0]);
  expect(article().textContent).toContain(first.de);
  return router;
}

test("the word and both examples have a speaker, one plays at a time, and none by itself", () => {
  openCard();
  expect(names()).toEqual(["Listen"]);
  fireEvent.click(speakers()[0]);
  expect(isTurned()).toBe(false); // only the sound
  expect(playing()).toEqual([fileOf("word")]);

  fireEvent.click(screen.getByRole("button", { name: "Show answer" }));
  expect(players).toHaveLength(1);
  expect(names()).toEqual(["Stop", "Listen", "Listen"]);
  fireEvent.click(speakers()[1]);
  expect(playing()).toEqual([fileOf("example")]);
  fireEvent.click(speakers()[2]);
  expect(playing()).toEqual([fileOf("second")]);
  expect(names()).toEqual(["Listen", "Listen", "Stop"]);
  fireEvent.click(speakers()[2]);
  expect(playing()).toEqual([]);

  fireEvent.click(speakers()[1]);
  players.at(-1)!.ends();
  expect(names()).toEqual(["Listen", "Listen", "Listen"]);
  expect(players).toHaveLength(4);
});

test("a click on a speaker leaves the focus, so that the keys go on, and the next card is silent", () => {
  openCard();
  const word = document.activeElement!;
  // False: the browser does not move the focus.
  expect(fireEvent.mouseDown(speakers()[0])).toBe(false);
  fireEvent.click(speakers()[0]);
  expect(playing()).toHaveLength(1);
  fireEvent.keyDown(word, { key: " " });
  expect(isTurned()).toBe(true);
  expect(playing()).toHaveLength(1); // the same card
  fireEvent.keyDown(document.activeElement!, { key: "2" });
  expect(isTurned()).toBe(false);
  expect(playing()).toEqual([]);
});

test("the space key on a speaker plays, and does not turn the card", () => {
  openCard();
  speakers()[0].focus();
  fireEvent.keyDown(speakers()[0], { key: " " });
  expect(isTurned()).toBe(false);
});

test("leaving the cards stops the sound, and a failed one says so", async () => {
  const router = openCard();
  fireEvent.click(speakers()[0]);
  await players[0].fails();
  expect(screen.getByRole("alert").textContent).toMatch(/could not be loaded/);
  fireEvent.click(speakers()[0]);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(playing()).toHaveLength(1);
  await act(() => router.navigate("/en/b1"));
  expect(playing()).toEqual([]);
});

test("no speaker without a recording", () => {
  expect(hasAudio(`cards/${first.id}-word`)).toBe(true);
  vi.mocked(hasAudio).mockReturnValueOnce(false);
  render(<Speaker name="cards/new-word" text="neu" />, { wrapper: MemoryRouter });
  expect(screen.queryByRole("button")).toBeNull();
});
