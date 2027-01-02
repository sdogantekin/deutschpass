import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import type { Card } from "../../src/b1/card";
import { FlashcardView } from "../../src/components/flashcard-view";
import { createDeck } from "../fixtures/cards";

function show(exampleDe: string, exampleMarked: string, flipped = true, others: Partial<Card> = {}) {
  const [card] = createDeck("eins", 1, 1).cards;
  const { container } = render(
    <MemoryRouter initialEntries={["/tr/b1/cards/eins"]}>
      <FlashcardView
        card={{ ...card, exampleDe, exampleMarked, ...others }}
        deckTitle={undefined}
        progressId="progress"
        isRepeat={false}
        flipped={flipped}
        onClick={() => {}}
        headingRef={null}
        backRef={null}
      />
    </MemoryRouter>,
  );
  return container;
}

test.each([
  ["one mark", "Ich sehe [Wolken] am Himmel.", ["Wolken"]],
  ["two marks", "Heute [tut] mir der Fuß [weh].", ["tut", "weh"]],
  ["a mark at the start", "[Wolken] ziehen vorbei.", ["Wolken"]],
])("the example shows %s in bold", (_, marked, words) => {
  const plain = marked.replace(/[[\]]/g, "");
  const card = show(plain, marked);

  const example = card.querySelector("p[lang=de]")!;
  expect(example.textContent).toBe(plain);
  expect([...example.querySelectorAll("b")].map((b) => b.textContent)).toEqual(words);
  expect(card.textContent).not.toMatch(/[[\]]/);
});

test("the front has no example and no marks", () => {
  const card = show("Ich sehe Wolken.", "Ich sehe [Wolken].", false);
  expect(card.textContent).not.toMatch(/Wolken|[[\]]/);
  expect(card.querySelector("b")).toBeNull();
});

const VERB: Partial<Card> = {
  pos: "verb", article: undefined, plural: undefined, de: "testen", forms: "testete, hat getestet",
  tr: "denemek", exampleTr: "Bir.",
};

test("only the meaning of a verb has a description", () => {
  const card = show("Wir testen.", "Wir [testen].");
  expect(card.querySelector("h3")!.hasAttribute("aria-describedby")).toBe(false);
});

test("the back of a verb: kind, word, two past forms, meaning, two examples", () => {
  const card = show("Wir testen.", "Wir [testen].", true, {
    ...VERB,
    second: { marked: "Sie [hat] es [getestet].", tr: "İki.", en: "Two." },
  });
  const parts = [...card.querySelectorAll("[lang]:not(button *), h2 > span:first-child")]
    .filter((part) => part.querySelector("[lang]") === null)
    .map((part) => part.textContent);
  expect(parts).toEqual([
    "Fiil", "testen", "Präteritum", "testete", "Perfekt", "hat getestet",
    "denemek", "Wir testen.", "Bir.", "Sie hat es getestet.", "İki.",
  ]);
  expect([...card.querySelectorAll("b")].map((b) => b.textContent)).toEqual([
    "testen", "hat", "getestet",
  ]);
  // The meaning gets the focus, so it brings the forms above it along.
  const forms = card.querySelector("h3")!.getAttribute("aria-describedby")!;
  expect(card.querySelector(`[id="${forms}"]`)!.textContent).toBe(
    "Präteritum testete Perfekt hat getestet",
  );
});
