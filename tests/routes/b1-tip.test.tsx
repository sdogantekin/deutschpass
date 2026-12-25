import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Tip } from "../../src/b1/tip";
import { createTip } from "../fixtures/tips";

const { tips } = vi.hoisted(() => ({
  tips: [] as import("../../src/b1/tip").Tip[],
}));

vi.mock("../../src/analytics");
vi.mock("../../src/b1/card-session", { spy: true });
vi.mock("../../src/b1/tips", () => ({
  TIPS: tips,
  findTip: (slug: string) => tips.find((tip) => tip.slug === slug),
}));

let track: typeof import("../../src/analytics").track;
const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  localStorage.clear();
  tips.splice(0, tips.length, createTip("eins", 1), createTip("zwei", 2));
  writeText.mockReset().mockResolvedValue();
  vi.stubGlobal("navigator", Object.create(navigator, { clipboard: { value: { writeText } } }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Opens the page with a new copy of the app, like a new visit. */
async function open(url = "/en/b1/lessons/eins") {
  cleanup();
  vi.resetModules();
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { openApp } = await import("../app");
  return openApp(url);
}

const main = () => screen.getByRole("main");
const events = () => vi.mocked(track).mock.calls;
const copyButtons = () => within(main()).getAllByRole("button");
const marks = (element: Element) =>
  [...element.querySelectorAll('b[lang="de"]')].map((mark) => mark.textContent);

test.each([
  ["tr", ["Püf noktası", "Kural bir", "Kural iki", "Sık yapılan hata", "Hazır cümleler", "Bu konunun kelimeleri"]],
  ["en", ["Key trick", "Rule one", "Rule two", "Common mistake", "Ready phrases", "Words for this topic"]],
] as const)("the page in %s has all parts and no brackets", async (language, headings) => {
  await open(`/${language}/b1/lessons/eins`);

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(tips[0].title[language]);
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
  ).toEqual(headings);
  expect(main().textContent).not.toMatch(/[[\]]/);
  expect(marks(main())).toEqual([
    "Hallo", "ja", "wer", "rufe", "an", "an", "Nein", "ich gehe", "gehe ich", "gehe",
  ]);
  const hrefs = within(main())
    .getAllByRole("link")
    .map((link) => link.getAttribute("href"));
  expect(hrefs).toEqual([
    `/${language}`,
    `/${language}/b1`,
    `/${language}/b1/lessons`,
    "#phrases",
    `/${language}/b1/cards/arbeit`,
  ]);
  expect(
    [...main().querySelectorAll('p[lang="de"]')].map((text) => text.textContent),
  ).toEqual([
    "Ich rufe dich an.", "Nein.", "Morgen ich gehe.", "Morgen gehe ich.", "Guten Tag!", "Bis bald!",
  ]);
});

test("the link under the trick moves focus to the ready phrases", async () => {
  const scroll = vi.fn();
  Element.prototype.scrollIntoView = scroll; // not in jsdom
  const router = await open();
  fireEvent.click(screen.getByRole("link", { name: "Ready phrases" }));

  expect(document.activeElement).toBe(
    screen.getByRole("heading", { name: "Ready phrases" }),
  );
  expect(scroll).toHaveBeenCalledWith({ block: "start" });
  expect(router.state.location.hash).toBe("");
});

test("a link to a deck ends an old session", async () => {
  await open();
  const { closeOldSession } = await import("../../src/b1/card-session");
  vi.mocked(closeOldSession).mockClear();
  const section = screen.getByRole("heading", { name: "Words for this topic" }).parentElement!;
  fireEvent.click(within(section).getByRole("link"));
  expect(closeOldSession).toHaveBeenCalledOnce();
});

test("a table is a tab stop only while it is wider than its box", async () => {
  let resize = () => {};
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: () => void) {
      resize = callback;
    }
    observe() {}
    disconnect() {}
  });
  await open();
  const box = screen.getByRole("table").parentElement!;
  expect(box.hasAttribute("tabindex")).toBe(false);

  const width = vi.spyOn(box, "scrollWidth", "get").mockReturnValue(100);
  act(() => resize());
  expect(screen.getByRole("region", { name: "Rule one" })).toBe(box);
  expect(box.tabIndex).toBe(0);

  width.mockReturnValue(0);
  act(() => resize());
  expect(box.hasAttribute("tabindex")).toBe(false);
});

test("the wrong and the right sentence are named in text", async () => {
  await open();
  const box = screen.getByRole("heading", { name: "Common mistake" }).parentElement!;
  expect(box.textContent).toMatch(/Wrong.*Morgen ich gehe\..*Right.*Morgen gehe ich\./);
});

test("the table has headers for columns and rows, and German is marked as German", async () => {
  await open();
  const table = within(screen.getByRole("table", { name: "Rule one" }));

  const cells = (role: "columnheader" | "rowheader" | "cell") =>
    table.getAllByRole(role).map((cell) => [cell.textContent, cell.lang]);
  expect(cells("columnheader")).toEqual([["Question", ""], ["Akk.", "de"]]);
  expect(cells("rowheader")).toEqual([["ich", "de"], ["Person", ""]]);
  expect(cells("cell")).toEqual([
    ["", ""], ["wer?", ""], ["mich", "de"], ["wen?", "de"], ["dich", "de"],
  ]);
});

test("a tip without phrases and decks has no headings for them", async () => {
  delete tips[0].phrases;
  delete tips[0].decks;
  await open();
  expect(screen.queryByText("Ready phrases")).toBeNull();
  expect(screen.queryByText("Words for this topic")).toBeNull();
});

test("copying a phrase shows and announces it, and sends one event", async () => {
  await open();
  vi.useFakeTimers();
  vi.mocked(track).mockClear();
  const [first, second] = copyButtons();

  await act(async () => fireEvent.click(second));
  await act(async () => fireEvent.click(second, { detail: 2 }));

  expect(writeText.mock.calls).toEqual([["Bis bald!"]]);
  expect(second.textContent).toBe("Copied");
  expect(first.textContent).toBe("Copy");
  expect(screen.getAllByRole("status").map((status) => status.textContent)).toContain("Copied");
  expect(events()).toEqual([["phrase_copied", { slug: "eins" }]]);

  act(() => vi.advanceTimersByTime(5000));
  expect(second.textContent).toBe("Copy");
});

test("copying again shows it for the whole time again", async () => {
  await open();
  vi.useFakeTimers();
  const [button] = copyButtons();
  await act(async () => fireEvent.click(button));
  act(() => vi.advanceTimersByTime(2400));

  let finish = () => {};
  writeText.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  fireEvent.click(button);
  expect(button.textContent).toBe("Copy");
  await act(async () => finish());
  act(() => vi.advanceTimersByTime(2400));
  expect(button.textContent).toBe("Copied");
});

test.each([
  ["is refused", () => writeText.mockRejectedValue(new Error("refused"))],
  ["does not exist", () => vi.stubGlobal("navigator", Object.create(navigator, { clipboard: { value: undefined } }))],
])("if the clipboard %s, the phrase is selected and nothing is sent", async (_, prepare) => {
  prepare();
  await open();
  vi.mocked(track).mockClear();

  fireEvent.click(copyButtons()[0]);

  await waitFor(() => expect(main().textContent).toContain("Copying did not work."));
  expect(getSelection()!.toString()).toBe("Guten Tag!");
  expect(copyButtons()[0].textContent).toBe("Copy");
  expect(track).not.toHaveBeenCalled();
});

test("tip_opened is sent once per tip and visit, also after a language switch", async () => {
  const router = await open();
  expect(events()).toEqual([["tip_opened", { slug: "eins" }]]);

  await act(() => router.navigate("/tr/b1/lessons/eins"));
  await act(() => router.navigate("/tr/b1/lessons/zwei"));
  await act(() => router.navigate("/tr/b1/lessons"));
  await act(() => router.navigate("/tr/b1/lessons/eins"));
  expect(events()).toEqual([
    ["tip_opened", { slug: "eins" }],
    ["tip_opened", { slug: "zwei" }],
  ]);

  await open();
  expect(events()).toEqual([["tip_opened", { slug: "eins" }]]);
});

test("the list and an unknown slug send nothing", async () => {
  await open("/en/b1/lessons");
  expect(track).not.toHaveBeenCalled();
  await open("/en/b1/lessons/Eins");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Page not found");
  expect(track).not.toHaveBeenCalled();
});

test("the title and the description of the page come from the tip", async () => {
  const { metaOf } = await import("../app");
  expect(metaOf("/tr/b1/lessons/eins").slice(0, 2)).toEqual([
    { title: "Başlık eins | Almanca B1 | Deutschpass" },
    { name: "description", content: "Açıklama & eins" },
  ]);
});

test("every tip of the app can be prerendered in both languages, without an event", async () => {
  vi.resetModules();
  const real = await vi.importActual<{ TIPS: Tip[] }>("../../src/b1/tips");
  tips.splice(0, tips.length, ...real.TIPS);
  ({ track } = await import("../../src/analytics"));
  vi.mocked(track).mockClear();
  const { default: B1Tip } = await import("../../src/routes/b1-tip");

  for (const language of ["tr", "en"] as const) {
    for (const tip of real.TIPS) {
      const page = document.createElement("div");
      page.innerHTML = renderToString(
        <RouterProvider
          router={createMemoryRouter(
            [{ path: `/${language}/b1/lessons/:slug`, Component: B1Tip }],
            { initialEntries: [`/${language}/b1/lessons/${tip.slug}`] },
          )}
        />,
      );
      expect(page.querySelector("h1")!.textContent).toBe(tip.title[language]);
      expect(page.querySelectorAll("table")).toHaveLength(
        tip.rules.filter(({ table }) => table).length,
      );
      expect(page.textContent).not.toMatch(/[[\]]/);
    }
  }
  expect(track).not.toHaveBeenCalled();
});
