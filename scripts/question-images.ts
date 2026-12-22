// Finds the pictures of the image questions in the XML from `pdftohtml -xml`, puts four pictures
// into one image, and sets `image` in the questions.
import type { Question } from "../src/citizenship/question.ts";
import { IMAGE_QUESTION_IDS } from "./parse-catalog.ts";

export type Box = { left: number; top: number; width: number; height: number };
type Picture = { box: Box; label?: Box };
export type QuestionPictures = { id: string; page: number; pictures: Picture[] };

// Pixels in RGB, 3 bytes each.
export type Bitmap = { width: number; height: number; data: Buffer };

function boxOf(attributes: string): Box {
  const value = (name: string) => {
    const match = new RegExp(`\\b${name}="(-?\\d+)"`).exec(attributes);
    if (!match) throw new Error(`No ${name} in "${attributes}"`);
    return Number(match[1]);
  };
  return { left: value("left"), top: value("top"), width: value("width"), height: value("height") };
}

function plainText(xml: string): string {
  return xml
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

const withoutSpaces = (text: string) => text.replace(/\s/g, "");

// The order of the pictures in the PDF is not used: a label belongs to the picture above it.
function addLabels(id: string, boxes: Box[], texts: { box: Box; text: string }[]): Picture[] {
  const pictures = [1, 2, 3, 4].map((number) => {
    // The answers have the same texts, further down.
    const label = texts.find(({ text }) => text.trim() === `Bild ${number}`)?.box;
    if (!label) throw new Error(`${id}: no label "Bild ${number}"`);
    const center = label.left + label.width / 2;
    const above = boxes.filter(
      (box) =>
        box.left < center && center < box.left + box.width && box.top + box.height <= label.top,
    );
    if (above.length !== 1) throw new Error(`${id}: ${above.length} pictures above "Bild ${number}"`);
    return { box: above[0], label };
  });
  if (new Set(pictures.map(({ box }) => box)).size !== 4) {
    throw new Error(`${id}: two labels belong to the same picture`);
  }
  if (new Set(pictures.map(({ label }) => label.top)).size !== 1) {
    throw new Error(`${id}: the labels are not in one line`);
  }
  return pictures;
}

export function findPictures(xml: string, questions: Question[]): QuestionPictures[] {
  const found: QuestionPictures[] = [];
  for (const [, page, content] of xml.matchAll(/<page number="(\d+)"[^>]*>(.*?)<\/page>/gs)) {
    const texts = [...content.matchAll(/<text ([^>]*)>(.*?)<\/text>/gs)].map((match) => ({
      box: boxOf(match[1]),
      text: plainText(match[2]),
    }));
    const heading = texts.find(({ text }) => text.startsWith("Aufgabe "));
    // The logo is above the first question.
    const boxes = [...content.matchAll(/<image ([^>]*)>/g)]
      .map((match) => boxOf(match[1]))
      .filter((box) => heading && box.top > heading.box.top);
    if (boxes.length === 0) continue;

    // The questions come in catalog order, and the question text must be on the page.
    const id = IMAGE_QUESTION_IDS[found.length];
    const question = questions.find((candidate) => candidate.id === id);
    if (!question) throw new Error(`Page ${page}: a picture, but no question for it`);
    const textAbove = texts
      .filter(({ box }) => box.top < Math.min(...boxes.map(({ top }) => top)))
      .map(({ text }) => text)
      .join("");
    if (!withoutSpaces(textAbove).endsWith(withoutSpaces(question.text.de))) {
      throw new Error(`Page ${page}: the text above the picture is not the question of ${id}`);
    }

    const hasLabels = question.answers[0].de === "Bild 1";
    if (boxes.length !== (hasLabels ? 4 : 1)) throw new Error(`${id}: ${boxes.length} pictures`);
    const pictures = hasLabels ? addLabels(id, boxes, texts) : [{ box: boxes[0] }];
    found.push({ id, page: Number(page), pictures });
  }
  if (found.length !== IMAGE_QUESTION_IDS.length) {
    throw new Error(`Pictures for ${found.length} instead of ${IMAGE_QUESTION_IDS.length} questions`);
  }
  return found;
}

// Reads the binary PPM format that pdftoppm writes.
export function readPpm(file: Buffer): Bitmap {
  const header = /^P6\n(\d+) (\d+)\n255\n/.exec(file.subarray(0, 50).toString("latin1"));
  if (!header) throw new Error("Not a PPM file");
  const data = file.subarray(header[0].length);
  const [width, height] = [Number(header[1]), Number(header[2])];
  if (data.length !== width * height * 3) throw new Error("The PPM file has the wrong length");
  return { width, height, data };
}

export function writePpm({ width, height, data }: Bitmap): Buffer {
  return Buffer.concat([Buffer.from(`P6\n${width} ${height}\n255\n`), data]);
}

function copy(from: Bitmap, box: Box, to: Bitmap, left: number, top: number) {
  if (
    box.left < 0 ||
    box.left + box.width > from.width ||
    box.top < 0 ||
    box.top + box.height > from.height
  ) {
    throw new Error("The box is outside the page");
  }
  if (left < 0 || left + box.width > to.width || top < 0 || top + box.height > to.height) {
    throw new Error("The picture does not fit");
  }
  for (let y = 0; y < box.height; y++) {
    const start = ((box.top + y) * from.width + box.left) * 3;
    from.data.copy(to.data, ((top + y) * to.width + left) * 3, start, start + box.width * 3);
  }
}

function whiteBitmap(width: number, height: number): Bitmap {
  return { width, height, data: Buffer.alloc(width * height * 3, 255) };
}

export function crop(page: Bitmap, box: Box): Bitmap {
  const result = whiteBitmap(box.width, box.height);
  copy(page, box, result, 0, 0);
  return result;
}

const MARGIN = 20;
const LABEL_GAP = 10;
const ROW_GAP = 40;

// 1 and 2 in the first row, 3 and 4 in the second. Each label is copied from the page together
// with its picture and stands right below it.
export function twoByTwo(page: Bitmap, pictures: Required<Picture>[]): Bitmap {
  const rows = [pictures.slice(0, 2), pictures.slice(2)].map((row) => ({
    row,
    pictureHeight: Math.max(...row.map(({ box }) => box.height)),
    labelHeight: Math.max(...row.map(({ label }) => label.height)),
  }));
  const column = Math.max(...pictures.map(({ box }) => box.width)) + 2 * MARGIN;
  const height =
    rows.reduce((sum, row) => sum + row.pictureHeight + LABEL_GAP + row.labelHeight, 0) +
    ROW_GAP +
    2 * MARGIN;
  const result = whiteBitmap(2 * column, height);

  let top = MARGIN;
  for (const { row, pictureHeight, labelHeight } of rows) {
    const bottom = top + pictureHeight;
    row.forEach(({ box, label }, i) => {
      const left = (width: number) => i * column + Math.floor((column - width) / 2);
      copy(page, box, result, left(box.width), bottom - box.height);
      copy(page, label, result, left(label.width), bottom + LABEL_GAP);
    });
    top = bottom + LABEL_GAP + labelHeight + ROW_GAP;
  }
  return result;
}

// Changes nothing but `image`, also in a file that already has translations.
export function setImages(json: string, files: Record<string, string>): string {
  const questions = JSON.parse(json) as Question[];
  const format = (value: Question[]) => `${JSON.stringify(value, null, 2)}\n`;
  if (format(questions) !== json) throw new Error("The questions file has another format");
  return format(
    questions.map((question) => {
      const image = files[question.id];
      if (!image || question.image === image) return question;
      const { imageAlt, translationStatus, ...rest } = question;
      return { ...rest, image, ...(imageAlt && { imageAlt }), translationStatus };
    }),
  );
}
