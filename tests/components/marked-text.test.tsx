import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { MarkedText } from "../../src/components/marked-text";

afterEach(cleanup);

/** The text on the screen, the parts that do not break, and the marked words. */
function show(text: string) {
  const { container } = render(<MarkedText>{text}</MarkedText>);
  const texts = (selector: string) =>
    [...container.querySelectorAll(selector)].map(({ textContent }) => textContent);
  return { text: container.textContent, whole: texts(".whitespace-nowrap"), marked: texts("b") };
}

test.each<[string, string[]]>([
  ["-ung, -heit; un- ve -los.", ["-ung", "-heit", "-los"]], // no marks, as in the list
  ["“-siz” gibidir (-ebilir).", ["-siz", "-ebilir"]],
  ["“-dığı” ve ein/-e", ["-dığı", "-e"]],
  ["E-Mail, S-Bahn, 30-Tage-Ticket - und un-", []], // these may break
])("an ending stays in one piece, and the text does not change: %s", (text, whole) => {
  expect(show(text)).toEqual({ text, whole, marked: [] });
});

test("endings in marked words, next to normal words", () => {
  expect(show("[-ung] and [der -e], but [E-Mail]: [-s-]")).toEqual({
    text: "-ung and der -e, but E-Mail: -s-",
    whole: ["-ung", "-e", "-s"],
    marked: ["-ung", "der -e", "E-Mail", "-s-"],
  });
});
