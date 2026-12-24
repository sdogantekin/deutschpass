import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { FlashcardView } from "../../src/components/flashcard-view";
import { createDeck } from "../fixtures/cards";

function show(exampleDe: string, exampleMarked: string, flipped = true) {
  const [card] = createDeck("eins", 1, 1).cards;
  const { container } = render(
    <MemoryRouter initialEntries={["/tr/b1/cards/eins"]}>
      <FlashcardView
        card={{ ...card, exampleDe, exampleMarked }}
        deckTitle={undefined}
        progressId="progress"
        practice={false}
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
  expect([...card.querySelectorAll("b")].map((b) => b.textContent)).toEqual(words);
  expect(example.querySelectorAll("b")).toHaveLength(words.length);
  expect(card.textContent).not.toMatch(/[[\]]/);
});

test("the front has no example and no marks", () => {
  const card = show("Ich sehe Wolken.", "Ich sehe [Wolken].", false);
  expect(card.textContent).not.toMatch(/Wolken|[[\]]/);
  expect(card.querySelector("b")).toBeNull();
});
