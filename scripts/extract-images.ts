// Run with `node scripts/extract-images.ts`. Paths are relative to the project folder.
// Needs the PDF from docs/sources.md, `pdftohtml` and `pdftoppm` (`brew install poppler`), and
// `cwebp` (`brew install webp`). Other versions of these tools can give slightly different files.
// Writes one WebP file per image question and sets `image` in content/citizenship/questions.json.
// The pictures are cut out of the rendered page, because the raw images in the PDF have no
// transparency and no labels.
// The PDF also has a German description of each picture (pdfinfo -struct-text). They can help with
// `imageAlt`, but some may give away the answer.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Question } from "../src/citizenship/question.ts";
import type { Box } from "./question-images.ts";
import { crop, findPictures, readPpm, setImages, twoByTwo, writePpm } from "./question-images.ts";
import { BAMF_PDF, readSource } from "./sources.ts";

const QUESTIONS_FILE = "content/citizenship/questions.json";
const IMAGES_FOLDER = "public/images/questions";

const ZOOM = 3; // the largest value of pdftohtml
const XML_DPI = 72 * ZOOM;
const FOUR_PICTURES_DPI = 240; // makes the images 750 to 850 pixels wide
const SINGLE_PICTURE_WIDTH = 800;
// Five photos and a flag. They have no white background of their own.
const NO_BACKGROUND = ["gen-055", "gen-070", "gen-181", "gen-187", "gen-216", "gen-235"];

readSource(BAMF_PDF); // checks the checksum
const json = readFileSync(QUESTIONS_FILE, "utf8");
const folder = mkdtempSync(join(tmpdir(), "question-images-"));
try {
  execFileSync("pdftohtml", ["-q", "-xml", "-zoom", `${ZOOM}`, BAMF_PDF.path, join(folder, "pdf")]);
  const xml = readFileSync(join(folder, "pdf.xml"), "utf8");
  const found = findPictures(xml, JSON.parse(json) as Question[]);

  mkdirSync(IMAGES_FOLDER, { recursive: true });
  const files: Record<string, string> = {};
  let total = 0;
  for (const { id, page, pictures } of found) {
    const single = pictures.length === 1;
    const dpi = single
      ? Math.round((SINGLE_PICTURE_WIDTH / pictures[0].box.width) * XML_DPI)
      : FOUR_PICTURES_DPI;
    // Cut a thin edge off these, so that no white line is left. Add one to the others, so that
    // no outline is cut off.
    const edge = NO_BACKGROUND.includes(id) ? -2 : 2;
    const scaled = (box: Box, extra: number): Box => {
      const left = Math.round((box.left * dpi) / XML_DPI) - extra;
      const top = Math.round((box.top * dpi) / XML_DPI) - extra;
      const right = Math.round(((box.left + box.width) * dpi) / XML_DPI) + extra;
      const bottom = Math.round(((box.top + box.height) * dpi) / XML_DPI) + extra;
      return { left, top, width: right - left, height: bottom - top };
    };

    const bitmap = readPpm(
      execFileSync("pdftoppm", ["-r", `${dpi}`, "-f", `${page}`, "-l", `${page}`, BAMF_PDF.path], {
        maxBuffer: 200_000_000,
      }),
    );
    const image = single
      ? crop(bitmap, scaled(pictures[0].box, edge))
      : twoByTwo(
          bitmap,
          pictures.map(({ box, label }) => {
            if (!label) throw new Error(`${id}: a picture has no label`);
            return { box: scaled(box, edge), label: scaled(label, 0) };
          }),
        );

    const ppm = join(folder, "image.ppm");
    writeFileSync(ppm, writePpm(image));
    files[id] = `${id}.webp`;
    const target = join(IMAGES_FOLDER, files[id]);
    // "-sharp_yuv" keeps the edges between strong colors clean.
    execFileSync("cwebp", ["-quiet", "-m", "6", "-q", "72", "-sharp_yuv", ppm, "-o", target]);
    const { size } = statSync(target);
    total += size;
    console.log(`${files[id]} page ${page} ${image.width}x${image.height} ${Math.ceil(size / 1024)} KB`);
  }
  writeFileSync(QUESTIONS_FILE, setImages(json, files));
  console.log(`Wrote ${found.length} images, ${Math.ceil(total / 1024)} KB in total`);
} finally {
  rmSync(folder, { recursive: true });
}
