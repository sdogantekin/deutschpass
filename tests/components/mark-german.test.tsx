import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { MarkGerman } from "../../src/components/mark-german";

test("marks German words, but not the brand name, and keeps the text", () => {
  const text = "Deutschpass: Einbürgerungstest, Impressum";
  const { container } = render(<MarkGerman>{text}</MarkGerman>);

  const marked = [...container.querySelectorAll('[lang="de"]')];
  expect(marked.map((element) => element.textContent)).toEqual([
    "Einbürgerungstest",
    "Impressum",
  ]);
  expect(container.textContent).toBe(text);
});
