import { describe, expect, test } from "vitest";
import { IMAGE_QUESTION_IDS } from "../../scripts/parse-catalog";
import { crop, findPictures, setImages, twoByTwo } from "../../scripts/question-images";
import type { Bitmap, Box } from "../../scripts/question-images";
import type { Question } from "../../src/citizenship/question";

const FOUR = /^gen-(021|209|226)$|-001$/;

const questions = IMAGE_QUESTION_IDS.map((id) => ({
  id,
  text: { de: `Welches Bild & "${id}"?` },
  answers: [1, 2, 3, 4].map((n) => ({ de: FOUR.test(id) ? `Bild ${n}` : `${n}` })),
  translationStatus: "none",
})) as Question[];

const image = (left: number, top: number) =>
  `<image top="${top}" left="${left}" width="80" height="90" src="x.png"/>`;
const text = (left: number, top: number, content: string) =>
  `<text top="${top}" left="${left}" width="40" height="10" font="1">${content}</text>`;

// The images are in another order than the labels, as a PDF is free to do.
function page(id: string, lefts = [300, 100, 400, 200]): string {
  const four = FOUR.test(id);
  return [
    `<page number="7" top="0" left="0" height="1000" width="600">`,
    image(0, 10),
    ...(four ? lefts.map((left) => image(left, 100)) : [image(100, 100)]),
    text(100, 50, "<b>Aufgabe 1 </b>"),
    text(100, 70, "Welches Bild &amp; "),
    text(100, 80, `&quot;${id}&quot;? `),
    ...(four ? [1, 2, 3, 4].map((n) => text(n * 100 + 20, 200, `Bild ${n} `)) : []),
    ...[1, 2, 3, 4].map((n) => text(120, 230 + n * 20, `Bild ${n} `)),
    "</page>",
  ].join("\n");
}

const pages = (change: (id: string) => string = (id) => page(id)) =>
  IMAGE_QUESTION_IDS.map(change).join("\n");

describe("findPictures", () => {
  test("gives each label the picture above it and skips the logo", () => {
    const found = findPictures(pages(), questions);
    expect(found.map(({ id }) => id)).toEqual(IMAGE_QUESTION_IDS);
    expect(found[0].pictures.map(({ box }) => box.left)).toEqual([100, 200, 300, 400]);
    expect(found[0].pictures.map(({ label }) => label?.left)).toEqual([120, 220, 320, 420]);
    expect(found[1].pictures).toEqual([{ box: { left: 100, top: 100, width: 80, height: 90 } }]);
  });

  test("stops if a label has no picture above it", () => {
    const xml = pages((id) => page(id, [100, 200, 300, 500]));
    expect(() => findPictures(xml, questions)).toThrow('0 pictures above "Bild 4"');
  });

  test("stops if the label line is missing", () => {
    const xml = pages((id) =>
      id === "gen-021" ? page(id).replace(/<text top="200".*\n/g, "") : page(id),
    );
    expect(() => findPictures(xml, questions)).toThrow("gen-021: two labels belong to the same picture");
  });

  test("stops if a page with one picture has a second one", () => {
    const xml = pages((id) =>
      id === "gen-055" ? page(id).replace("</page>", `${image(300, 100)}</page>`) : page(id),
    );
    expect(() => findPictures(xml, questions)).toThrow("gen-055: 2 pictures");
  });

  test("stops if a page has another question", () => {
    const xml = pages((id) => page(id === "gen-055" ? "gen-056" : id));
    expect(() => findPictures(xml, questions)).toThrow("not the question of gen-055");
  });

  test("stops if a page is missing", () => {
    const xml = pages((id) => (id === "th-008" ? "" : page(id)));
    expect(() => findPictures(xml, questions)).toThrow("42 instead of 43");
  });
});

test("twoByTwo puts 1 and 2 above 3 and 4, each above its own label", () => {
  // Picture n has the color n, its label the color n + 10.
  const source: Bitmap = { width: 80, height: 40, data: Buffer.alloc(80 * 40 * 3, 255) };
  const fill = (box: Box, color: number) => {
    for (let y = box.top; y < box.top + box.height; y++) {
      const start = (y * 80 + box.left) * 3;
      source.data.fill(color, start, start + box.width * 3);
    }
    return box;
  };
  const pictures = [1, 2, 3, 4].map((n) => ({
    box: fill({ left: (n - 1) * 20, top: 0, width: 10, height: 10 + n }, n),
    label: fill({ left: (n - 1) * 20, top: 30, width: 8, height: 5 }, n + 10),
  }));

  const { width, data } = twoByTwo(source, pictures);
  const colorsIn = (column: number) => {
    const colors: number[] = [];
    for (let i = (Math.floor(width / 4) + column * (width / 2)) * 3; i < data.length; i += width * 3) {
      if (data[i] !== 255 && data[i] !== colors.at(-1)) colors.push(data[i]);
    }
    return colors;
  };
  expect(colorsIn(0)).toEqual([1, 11, 3, 13]);
  expect(colorsIn(1)).toEqual([2, 12, 4, 14]);
});

test.each([
  { left: 5, top: 0, width: 6, height: 5 },
  { left: 0, top: 5, width: 5, height: 6 },
  { left: -1, top: 0, width: 5, height: 5 },
  { left: 0, top: -1, width: 5, height: 5 },
])("crop stops if the box is outside the page: %j", (box) => {
  const source: Bitmap = { width: 10, height: 10, data: Buffer.alloc(300) };
  expect(() => crop(source, box)).toThrow("outside the page");
});

describe("setImages", () => {
  const format = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
  const draft = {
    id: "gen-021",
    text: { de: "Frage?", tr: "Soru?", en: "Question?" },
    explanation: { tr: "a", en: "b" },
    imageAlt: { tr: "c", en: "d" },
    translationStatus: "draft",
  };

  test("adds only `image` and keeps translations", () => {
    const { imageAlt, translationStatus, ...rest } = draft;
    const result = setImages(format([draft, { id: "gen-022" }]), { "gen-021": "a.webp" });
    expect(result).toBe(
      format([{ ...rest, image: "a.webp", imageAlt, translationStatus }, { id: "gen-022" }]),
    );
    expect(setImages(result, { "gen-021": "a.webp" })).toBe(result);
  });

  test("stops if the file is formatted differently", () => {
    expect(() => setImages(JSON.stringify([draft]), {})).toThrow("another format");
  });
});
