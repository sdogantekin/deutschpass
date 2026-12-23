import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import type { Question } from "../../src/citizenship/question";
import { QuestionView } from "../../src/components/question-view";
import type { ContentLanguage } from "../../src/progress";
import { createCatalog, withTranslations } from "../fixtures/questions";

const catalog = createCatalog();
const plain = catalog.find(({ id }) => id === "gen-002")!; // correct: answer C
const picture = catalog.find(({ id }) => id === "gen-021")!;

function show(question: Question, mode: ContentLanguage, url = "/en/test") {
  cleanup();
  render(
    <MemoryRouter initialEntries={[url]}>
      <QuestionView question={question} label="Label" contentLanguage={mode} />
    </MemoryRouter>,
  );
}

const langOf = (text: string) =>
  screen.getByText(text).closest("[lang]")?.getAttribute("lang");

test("German and the translation are marked with their language", () => {
  show(withTranslations(plain, "draft"), "de_tr");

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
    screen.getByText("Unofficial draft translation, not reviewed yet."),
  ).toBeDefined();
  expect(
    screen.getByText("Unofficial draft explanation, not reviewed yet."),
  ).toBeDefined();

  show(withTranslations(plain, "reviewed"), "de_en");
  expect(screen.getByText("Unofficial translation.")).toBeDefined();
  expect(screen.getByText("Unofficial explanation.")).toBeDefined();
  expect(screen.queryByText(/draft/)).toBeNull();
});

test("German only has no translation, and explains in the page language", () => {
  show(withTranslations(plain, "draft"), "de", "/tr/test");

  expect(screen.queryByText(/^Uydurma cevap/)).toBeNull();
  expect(screen.queryByText(/çeviri/)).toBeNull();
  expect(screen.getAllByText("Uydurma metin")).toHaveLength(1);
  expect(langOf("Uydurma metin")).toBe("tr");
  expect(screen.getByText("Resmî olmayan taslak açıklama, henüz kontrol edilmedi.")).toBeDefined();
});

test("without translations there is no hint and no empty explanation", () => {
  show(plain, "de_en");
  expect(screen.queryByText(/Unofficial/)).toBeNull();
  expect(screen.queryByText("Explanation")).toBeNull();
});

test("the picture is described in the page language, or by its number", () => {
  const src = "/images/questions/gen-021.png";

  show(withTranslations(picture, "draft"), "de_en", "/tr/test");
  expect(
    screen.getByRole("img", { name: "Uydurma metin" }).getAttribute("src"),
  ).toBe(src);

  show(picture, "de_en");
  expect(
    screen.getByRole("img", { name: "Image for question 21" }),
  ).toBeDefined();
});
