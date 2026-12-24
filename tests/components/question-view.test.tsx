import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import type { Question } from "../../src/citizenship/question";
import { QuestionView } from "../../src/components/question-view";
import type { ContentLanguage } from "../../src/progress";
import { createCatalog, withTranslations } from "../fixtures/questions";

const catalog = createCatalog();
const plain = catalog.find(({ id }) => id === "gen-002")!; // correct: answer C
const picture = catalog.find(({ id }) => id === "gen-021")!;

function show(
  question: Question,
  mode: ContentLanguage,
  url = "/en/test",
  answer: { chosen?: number | null; onChoose?: (index: number) => void } = {},
) {
  cleanup();
  render(
    <MemoryRouter initialEntries={[url]}>
      <QuestionView question={question} label="Label" contentLanguage={mode} {...answer} />
    </MemoryRouter>,
  );
}

const langOf = (text: string) =>
  screen.getByText(text).closest("[lang]")?.getAttribute("lang");

test("German and the translation are marked with their language", () => {
  show(withTranslations(plain, "draft"), "de_tr", "/tr/test");

  expect(langOf(plain.text.de)).toBe("de");
  expect(langOf("Erfundene Antwort A")).toBe("de");
  expect(langOf("Uydurma cevap 1")).toBe("tr");
  // Question and explanation.
  expect(
    screen.getAllByText("Uydurma metin").map((element) => element.lang),
  ).toEqual(["tr", "tr"]);
  expect(screen.queryByText(/^Invented/)).toBeNull();
});

test("only the correct answer is marked, with text and an icon", () => {
  show(withTranslations(plain, "draft"), "de_en");

  const mark = screen.getByText("Correct answer");
  expect(mark.querySelector("svg")).not.toBeNull();
  const answer = mark.closest("li")!;
  expect(within(answer).getByText("Erfundene Antwort C")).toBeDefined();
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
});

test("a draft says so, a reviewed translation is still unofficial", () => {
  show(withTranslations(plain, "draft"), "de_en");
  expect(
    screen.getByText("Draft translation, not official"),
  ).toBeDefined();
  expect(
    screen.getByText("Draft explanation, not official"),
  ).toBeDefined();

  show(withTranslations(plain, "reviewed"), "de_en");
  expect(screen.getByText("Unofficial translation")).toBeDefined();
  expect(screen.getByText("Unofficial explanation")).toBeDefined();
  expect(screen.queryByText(/draft/)).toBeNull();
});

test("German only has no translation, and explains in the page language", () => {
  show(withTranslations(plain, "draft"), "de", "/tr/test");

  expect(screen.queryByText(/^Uydurma cevap/)).toBeNull();
  expect(screen.queryByText("Taslak çeviri, resmî değil")).toBeNull();
  expect(screen.getByRole("button").textContent).toBe("Çeviriyi göster");
  expect(screen.getAllByText("Uydurma metin")).toHaveLength(1);
  expect(langOf("Uydurma metin")).toBe("tr");
  expect(screen.getByText("Taslak açıklama, resmî değil")).toBeDefined();
});

test("without translations there is no hint and no empty explanation", () => {
  show(plain, "de_en");
  expect(screen.queryByText(/Unofficial/)).toBeNull();
  expect(screen.queryByText("Explanation")).toBeNull();
  // And nothing to hide or to show.
  expect(screen.queryByRole("button")).toBeNull();
  show(plain, "de");
  expect(screen.queryByRole("button")).toBeNull();
});

test("the picture is described in the page language, or by its number", () => {
  const src = "/images/questions/gen-021.png";

  show(withTranslations(picture, "draft"), "de_tr", "/tr/test");
  expect(
    screen.getByRole("img", { name: "Uydurma metin" }).getAttribute("src"),
  ).toBe(src);

  show(picture, "de_en");
  expect(
    screen.getByRole("img", { name: "Image for question 21" }),
  ).toBeDefined();
});

test("answers to choose from give nothing away", async () => {
  const onChoose = vi.fn();
  show(withTranslations(plain, "draft"), "de_en", "/en/test", { onChoose });

  // The same markup for every answer, except for its own text.
  const items = screen.getAllByRole("listitem").map((item) =>
    item.innerHTML.replace(/Antwort [A-D]|answer \d/g, ""),
  );
  expect(items).toHaveLength(4);
  expect(new Set(items).size).toBe(1);
  expect(document.body.textContent).not.toMatch(/correct|explanation/i);
  // The invented explanation has the same text as the question.
  expect(screen.getAllByText("Invented text")).toHaveLength(1);

  await userEvent.click(screen.getByRole("button", { name: /Antwort B/ }));
  expect(onChoose).toHaveBeenCalledExactlyOnceWith(1);
});

test("an answer that can be changed is a radio button, and gives nothing away", async () => {
  const onChoose = vi.fn();
  const draft = withTranslations(plain, "draft");
  show(draft, "de_en", "/en/test", { onChoose, chosen: null });
  const radios = screen.getAllByRole<HTMLInputElement>("radio");
  expect(screen.getByRole("radiogroup", { name: /Erfundene Frage/ })).toBeDefined();
  expect(radios.map(({ checked }) => checked)).toEqual(Array(4).fill(false));
  const markup = radios.map((radio) =>
    radio.closest("label")!.outerHTML.replace(/Antwort [A-D]|answer \d/g, ""),
  );
  expect(new Set(markup).size).toBe(1);
  expect(document.body.textContent).not.toMatch(/correct|explanation/i);

  await userEvent.click(radios[1]);
  expect(onChoose).toHaveBeenCalledExactlyOnceWith(1);

  // Marked in the same way, right or wrong.
  for (const chosen of [1, 2]) {
    show(draft, "de_en", "/en/test", { onChoose, chosen });
    expect(
      screen
        .getAllByRole<HTMLInputElement>("radio")
        .findIndex(({ checked }) => checked),
    ).toBe(chosen);
    expect(document.body.textContent).not.toMatch(/correct|explanation/i);
  }
});

test("the chosen answer is marked in words, next to the solution", () => {
  const itemOf = (text: string) => screen.getByText(text).closest("li")!;

  show(plain, "de", "/en/test", { chosen: 0 });
  expect(itemOf("Your answer is wrong").textContent).toContain("Antwort A");
  expect(itemOf("Correct answer").textContent).toContain("Antwort C");

  show(plain, "de", "/en/test", { chosen: 2 });
  expect(itemOf("Your answer is correct").textContent).toContain("Antwort C");
  expect(screen.queryByText("Correct answer")).toBeNull();
  expect(screen.queryByText("Your answer is wrong")).toBeNull();
});
