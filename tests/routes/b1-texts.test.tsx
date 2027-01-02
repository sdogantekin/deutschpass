import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { track } from "../../src/analytics";
import { optionsOf, rightOption, type B1Text } from "../../src/b1/text";
import { endTextSession } from "../../src/b1/text-session";
import { nextText, secondsOf, TEXTS, wordsOf } from "../../src/b1/texts";
import { FACTS } from "../../src/content-facts";
import { silence } from "../../src/lib/audio";
import B1TextPage from "../../src/routes/b1-text";
import { metaOf, openApp } from "../app";
import { fakeAudio, players, playing } from "../fake-audio";

// The real texts. No test names one or counts on their number.

vi.mock("../../src/analytics");

const reading = TEXTS.find(({ kind }) => kind === "read")!;
const listening = TEXTS.find((text) => text.kind === "listen" && nextText(text))!;
const LENGTH = secondsOf(listening.slug);
const SOUND = `/audio/texts/${listening.slug}.m4a`;
const urlOf = ({ slug }: B1Text, language = "en") => `/${language}/b1/texts/${slug}`;

beforeEach(() => {
  localStorage.clear();
  fakeAudio();
  Element.prototype.scrollIntoView = vi.fn(); // not in jsdom
  vi.mocked(track).mockClear();
});

afterEach(() => {
  act(() => {
    silence();
    endTextSession();
  });
  vi.unstubAllGlobals();
});

const main = () => screen.getByRole("main");
const button = (name: string | RegExp) => within(main()).getByRole("button", { name });
const click = (element: Element) => fireEvent.click(element);
const start = () => click(button(/^Try \d questions$/));
const slider = () => screen.getByRole("slider", { name: "Place in the recording" });
const hasText = ({ paragraphs }: B1Text) =>
  paragraphs.filter(({ de }) => main().textContent!.includes(de)).length;

/** Answers the questions, the first ones right. */
function answerAll({ questions }: B1Text, rightCount = questions.length) {
  for (const [index, question] of questions.entries()) {
    const right = rightOption(question);
    const wrong = optionsOf(question).find((option) => option !== right)!;
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(question.de);
    click(button(index < rightCount ? right : wrong));
    expect(main().textContent).toContain(index < rightCount ? "Right!" : "Not quite");
    click(button(index === questions.length - 1 ? "See the result" : "Next"));
  }
}

test("from German B1 over the list to a text", async () => {
  const router = openApp("/en/b1");
  click(screen.getByRole("link", { name: "All texts" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/en/b1/texts"));
  for (const [name, kind] of [["Reading", "read"], ["Listening", "listen"]]) {
    const group = screen.getByRole("heading", { level: 2, name }).closest("section")!;
    expect([...group.querySelectorAll("li")].map((row) => row.textContent)).toEqual(
      FACTS.texts.filter((text) => text.kind === kind).map(({ title }) => title.en),
    );
  }
  click(screen.getByRole("link", { name: reading.title.en }));
  await waitFor(() => expect(router.state.location.pathname).toBe(urlOf(reading)));
  expect(main().textContent).toContain(reading.situation.en);
  expect(hasText(reading)).toBe(reading.paragraphs.length);
});

test("title and description are those of the text, and a wrong address is not found", () => {
  for (const language of ["tr", "en"] as const) {
    const [{ title }, { content }] = metaOf(urlOf(reading, language)) as Record<string, string>[];
    expect(title).toContain(reading.title[language]);
    expect(content).toContain(reading.situation[language]);
  }
  expect(metaOf("/en/b1/texts/no-such-text")).toContainEqual({ name: "robots", content: "noindex" });
});

test("a text to read: questions, explanation, result, and the text with its words", () => {
  openApp(urlOf(reading));
  const before = JSON.stringify(localStorage);
  start();
  expect(document.activeElement!.textContent).toBe(reading.questions[0].de);
  expect(main().querySelector("details")!.open).toBe(false);
  expect(button("Next")).toHaveProperty("disabled", true);
  answerAll(reading);

  const total = reading.questions.length;
  expect(document.activeElement!.textContent).toBe(`${total} / ${total} right`);
  const next = nextText(reading)!;
  expect(screen.getByRole("link", { name: "Next text" }).getAttribute("href")).toBe(urlOf(next));
  const translations = () =>
    reading.paragraphs.filter(({ en }) => main().textContent!.includes(en)).length;
  expect([hasText(reading), translations()]).toEqual([reading.paragraphs.length, 0]);
  click(screen.getByLabelText("Show translation"));
  expect(translations()).toBe(reading.paragraphs.length);
  for (const word of wordsOf(reading)) expect(main().textContent).toContain(word.en);

  expect(JSON.stringify(localStorage)).toBe(before); // nothing is saved
  expect(track).not.toHaveBeenCalled();
});

test("the list starts a text again, a language switch goes on", async () => {
  const router = openApp(urlOf(reading));
  start();
  click(button(optionsOf(reading.questions[0])[0]));
  await act(() => router.navigate(urlOf(reading, "tr")));
  expect(button("Devam")).toHaveProperty("disabled", false);
  await act(() => router.navigate("/en/b1/texts"));
  click(screen.getByRole("link", { name: reading.title.en }));
  await waitFor(() => expect(button(/^Try/)).toBeDefined());
});

test("few right answers: the same text first", () => {
  openApp(urlOf(reading));
  start();
  answerAll(reading, 0);
  click(button("Try again"));
  expect(document.activeElement!.textContent).toBe(reading.title.en);
  expect(button(/^Try \d/)).toBeDefined();
});

test("a text to listen to is hidden until the end, and the page does not have it either", () => {
  const router = createMemoryRouter([{ path: "/en/b1/texts/:slug", Component: B1TextPage }], {
    initialEntries: [urlOf(listening)],
  });
  const html = renderToString(<RouterProvider router={router} />);
  for (const { de } of listening.paragraphs) expect(html).not.toContain(de.slice(0, 20));

  openApp(urlOf(listening));
  expect(hasText(listening)).toBe(0);
  start();
  for (const [index, question] of listening.questions.entries()) {
    click(button(rightOption(question)));
    for (const proof of question.proof) expect(main().textContent).not.toContain(`„${proof}“`);
    expect(hasText(listening)).toBe(0);
    click(button(index === listening.questions.length - 1 ? "See the result" : "Next"));
  }
  expect(hasText(listening)).toBe(listening.paragraphs.length);
  expect(main().textContent).toContain(`„${listening.questions[0].proof[0]}“`);
});

test("the player: play, pause, go on, back, slower, another place", () => {
  openApp(urlOf(listening));
  expect(players).toEqual([]); // nothing loads before
  click(button("Listen"));
  const [player] = players;
  expect(playing()).toEqual([SOUND]);
  player.loads();
  player.playsTo(18.4);
  expect(main().textContent).toContain("0:18 / ");
  // No new value for a screen reader while it plays.
  const spoken = () => slider().getAttribute("aria-valuetext");
  expect(spoken()).not.toContain("18");

  click(button("Pause"));
  expect(playing()).toEqual([]);
  expect(spoken()).toContain("18");
  click(button("Continue listening"));
  expect([player.paused, player.currentTime]).toEqual([false, 18.4]);

  click(button("Back 10 seconds"));
  expect(player.currentTime).toBeCloseTo(8.4);
  click(screen.getByLabelText("Slower"));
  expect(spoken()).toBe(`10 of ${Math.round(LENGTH / 0.8)} seconds`); // at once
  player.playsTo(12);
  expect(spoken()).toContain("10 of");
  fireEvent.focus(slider());
  expect(spoken()).toContain("15 of");
  player.playsTo(8.4);
  expect(player.playbackRate).toBe(0.8);
  fireEvent.keyDown(slider(), { key: "ArrowRight" });
  expect(player.currentTime).toBeCloseTo(16.4); // 10 seconds as the user hears them
  fireEvent.change(slider(), { target: { value: "20" } });
  expect([player.currentTime, player.paused]).toEqual([20, false]);

  player.ends();
  expect(slider()).toHaveProperty("valueAsNumber", LENGTH);
  click(button("Listen"));
  expect([player.currentTime, player.playbackRate]).toEqual([0, 0.8]);
  expect(players).toHaveLength(1);
});

test("a place that was chosen before the first play counts", () => {
  openApp(urlOf(listening));
  fireEvent.change(slider(), { target: { value: "12" } });
  expect(players).toEqual([]);
  click(button("Continue listening"));
  players[0].loads();
  expect(players[0].currentTime).toBe(12);
});

test("the sound goes on with the questions, and stops with the result and on leaving", async () => {
  const router = openApp(urlOf(listening));
  click(button("Listen"));
  start();
  expect(playing()).toEqual([SOUND]);
  answerAll(listening);
  expect(playing()).toEqual([]);

  click(button("Listen"));
  expect(playing()).toEqual([SOUND]);
  await act(() => router.navigate("/en/b1"));
  expect(playing()).toEqual([]);
});

test("an answer pauses the sound for a screen reader, but not after a tap", async () => {
  openApp(urlOf(listening));
  click(button("Listen"));
  start();
  const [first, second] = listening.questions;
  await new Promise((done) => setTimeout(done, 450)); // the guard against double taps
  fireEvent.click(button(rightOption(first)), { detail: 1 });
  click(button("Next"));
  expect(playing()).toEqual([SOUND]);
  click(button(rightOption(second))); // detail 0
  expect(playing()).toEqual([]);
});

test("a sound that does not load says so, and can be tried again", async () => {
  openApp(urlOf(listening));
  click(button("Listen"));
  await players[0].fails();
  expect(screen.getByRole("alert").textContent).toMatch(/could not be loaded/);
  // To try again is still the main thing to do.
  const isMain = (name: string | RegExp) => button(name).classList.contains("bg-link");
  expect([isMain("Listen"), isMain(/^Try/)]).toEqual([true, false]);
  click(button("Listen"));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(players).toHaveLength(2);
  players[0].tell("error"); // too late
  expect(screen.queryByRole("alert")).toBeNull();
  players[1].tell("error");
  expect(screen.getByRole("alert")).toBeDefined();
});

test("a pause before the sound is loaded is no failure", async () => {
  openApp(urlOf(listening));
  click(button("Listen"));
  click(button("Pause"));
  await players[0].fails("AbortError");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("a hidden tab pauses", () => {
  openApp(urlOf(listening));
  click(button("Listen"));
  const state = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
  act(() => void document.dispatchEvent(new Event("visibilitychange")));
  expect(playing()).toEqual([]);
  state.mockRestore();
});
