import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { MarkGerman } from "../../src/components/mark-german";

test("marks German words, but not the brand name, and keeps the text", () => {
  const text = "Deutschpass: telc Deutsch B1 (Einbürgerungstest)";
  const { container } = render(<MarkGerman>{text}</MarkGerman>);

  const marked = [...container.querySelectorAll('[lang="de"]')];
  expect(marked.map((element) => element.textContent)).toEqual([
    "Deutsch",
    "Einbürgerungstest",
  ]);
  expect(container.textContent).toBe(text);
});
