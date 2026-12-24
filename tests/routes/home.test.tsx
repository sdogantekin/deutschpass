import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { track } from "../../src/analytics";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { useCatalog } from "../../src/citizenship/catalog";
import Home from "../../src/routes/home";
import { fullProgress } from "../fixtures/progress";

vi.mock("../../src/analytics");
// Only this module loads the questions (D18), and the home page must not (D23).
vi.mock("../../src/citizenship/catalog", () => ({
  useCatalog: vi.fn(() => ({ status: "loading" })),
}));

// The home page must not load the decks either (D32).
vi.mock("../../src/b1/decks", () => {
  throw new Error("The home page imports the decks");
});

const KEY = "deutschpass.progress";

beforeEach(() => {
  save(null);
  vi.mocked(track).mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

test.each([
  ["/tr", /^Vatandaşlık testi/, "/tr/test", "citizenship_test"],
  ["/tr", /^Deutsch B1/, "/tr/b1", "b1"],
  ["/en", /^Citizenship test/, "/en/test", "citizenship_test"],
  ["/en", /^Deutsch B1/, "/en/b1", "b1"],
] as const)("on %s the card %s opens %s and tracks once", async (...args) => {
  const [home, name, target, module] = args;
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[home]}>
      <Routes>
        <Route path={home} element={<Home />} />
        <Route path={target} element={<p>Module page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  const card = screen.getByRole("link", { name });
  expect(card.getAttribute("href")).toBe(target);

  card.focus();
  expect(track).not.toHaveBeenCalled();
  await user.keyboard("{Enter}");

  expect(screen.getByText("Module page")).toBeDefined();
  expect(track).toHaveBeenCalledExactlyOnceWith("module_selected", { module });
});

/** Saves progress like another tab, so that the app reads it again. */
function save(progress: Partial<Progress> | null) {
  if (progress) {
    localStorage.setItem(KEY, JSON.stringify({ ...emptyProgress(), ...progress }));
  } else {
    localStorage.removeItem(KEY);
  }
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  });
}

const home = (url: string) => (
  <MemoryRouter initialEntries={[url]}>
    <Home />
  </MemoryRouter>
);

test.each([
  ["/tr", "Konulara göre kelime kartları. Pratik ipuçları yakında eklenecek."],
  ["/en", "Vocabulary flashcards by topic. Practical tips are coming soon."],
])("on %s only the tips are coming soon", (url, text) => {
  render(home(url));
  expect(screen.getAllByText(/coming soon|yakında/i)).toEqual([
    screen.getByText(text),
  ]);
});

test("a first visit has no progress summary", () => {
  render(home("/en"));
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
});

test("only answers for another state are no progress", () => {
  save({ state: "be", results: { "by-001": { correct: 1, wrong: 0, streak: 1 } } });
  render(home("/en"));
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
});

test("the summary has the answered questions, the exam average, and a link", async () => {
  const { results, attempts } = fullProgress();
  save({ state: "be", results, attempts: [{ ...attempts[0], score: 21 }] });
  render(home("/tr"));

  const name = "Vatandaşlık testindeki ilerlemen";
  const summary = screen.getByRole("heading", { name }).closest("section")!;
  expect([...summary.querySelectorAll("p")].map((p) => p.textContent)).toEqual([
    "Cevapladığın sorular: 1",
    "Şimdiye kadar 1 sınav simülasyonu: 33 sorudan 21 doğru.",
  ]);
  expect(useCatalog).not.toHaveBeenCalled();
  const link = within(summary).getByRole("link");
  expect(link.getAttribute("href")).toBe("/tr/test");
  // Only the cards count as choosing a module.
  await userEvent.click(link);
  expect(track).not.toHaveBeenCalled();
});

test("an exam without answers is progress, and the average has the page's number format", () => {
  const [attempt] = fullProgress().attempts;
  save({ attempts: [16, 17, 17].map((score) => ({ ...attempt, score })) });
  render(home("/tr"));
  expect(screen.getByText("Cevapladığın sorular: 0")).toBeDefined();
  expect(
    screen.getByText(
      "Son 3 sınav simülasyonunun ortalaması: 33 sorudan 16,7 doğru.",
    ),
  ).toBeDefined();
});

test("the prerendered page has no summary", () => {
  save(fullProgress());
  expect(renderToString(home("/en"))).not.toContain("Your progress");
});

/** Two cards, last practiced on 23 December, for the third day in a row. */
const CARDS_ONLY = (({ cards, cardDay }) => ({ cards, cardDay }))(fullProgress());

const setDay = (day: string) =>
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${day}T12:00`) });

const textsOf = (heading: string) =>
  [
    ...screen
      .getByRole("heading", { name: heading })
      .closest("section")!
      .querySelectorAll("p"),
  ].map((p) => p.textContent);

test.each([
  ["/tr", "2026-12-23", ["Kelime kartlarıyla üst üste 3 gün", "Çalıştığın kart sayısı: 2"]],
  ["/en", "2026-12-23", ["3 days in a row with word cards", "Cards practiced: 2"]],
  ["/en", "2026-12-24", ["3 days in a row with word cards", "Cards practiced: 2"]],
  ["/en", "2026-12-25", ["Cards practiced: 2"]],
])("on %s the B1 summary on %s has the texts %j", (url, day, texts) => {
  setDay(day);
  save(CARDS_ONLY);
  render(home(url));
  expect(
    textsOf(url === "/tr" ? "Deutsch B1 bölümündeki ilerlemen" : "Your progress in Deutsch B1"),
  ).toEqual(texts);
  expect(
    screen.getByRole("heading", { name: /ilerlemen|progress/ }).querySelector("[lang=de]")
      ?.textContent,
  ).toBe("Deutsch");
  // No summary for the test, which was not used.
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
});

test("a streak of one day is singular", () => {
  setDay("2026-12-23");
  save({ ...CARDS_ONLY, cardDay: { day: "2026-12-23", newCards: 2, streak: 1 } });
  render(home("/en"));
  expect(screen.getByText("1 day with word cards")).toBeDefined();
});

test("the B1 summary leads to the cards and is not tracked", async () => {
  save(CARDS_ONLY);
  render(home("/tr"));
  const link = screen.getByRole("link", { name: "Kelime kartlarına devam et" });
  expect(link.getAttribute("href")).toBe("/tr/b1");
  await userEvent.click(link);
  expect(track).not.toHaveBeenCalled();
});

test("with both modules, both summaries are shown", () => {
  save(fullProgress());
  render(home("/en"));
  const names = screen
    .getAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent);
  expect(names.slice(2)).toEqual([
    "Your progress in the citizenship test",
    "Your progress in Deutsch B1",
  ]);
});

test("without cards there is no B1 summary", () => {
  save({ ...fullProgress(), cards: {} });
  render(home("/en"));
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
  expect(screen.queryByText(/with word cards/)).toBeNull();
});
