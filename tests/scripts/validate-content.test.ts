import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { createDeck } from "../fixtures/cards";
import { createCatalog, IMAGE_FILES } from "../fixtures/questions";

const SCRIPT = resolve("scripts/validate-content.ts");
let folder: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "validate-content-"));
});

afterEach(() => {
  rmSync(folder, { recursive: true });
});

function write(path: string, content: string) {
  mkdirSync(join(folder, path, ".."), { recursive: true });
  writeFileSync(join(folder, path), content);
}

const run = () => spawnSync(process.execPath, [SCRIPT], { cwd: folder, encoding: "utf8" });

test("fails when questions.json is missing", () => {
  const { status, stderr } = run();
  expect(status).toBe(1);
  expect(stderr).toContain("content/citizenship/questions.json is missing");
});

test("fails when questions.json is not JSON", () => {
  write("content/citizenship/questions.json", "[");
  const { status, stderr } = run();
  expect(status).toBe(1);
  expect(stderr).toContain("content/citizenship/questions.json cannot be read");
});

test("looks for images in public/images/questions", () => {
  write("content/citizenship/questions.json", JSON.stringify(createCatalog()));
  const [first, ...others] = IMAGE_FILES;
  others.forEach((file) => write(`public/images/questions/${file}`, ""));

  const missing = run();
  expect(missing.status).toBe(1);
  expect(missing.stderr).toContain('gen-021: image file "gen-021.png" does not exist');

  write(`public/images/questions/${first}`, "");
  const valid = run();
  expect(valid.status).toBe(0);
  expect(valid.stdout).toContain("Content is valid.");
});

describe("decks", () => {
  beforeEach(() => {
    write("content/citizenship/questions.json", JSON.stringify(createCatalog()));
    IMAGE_FILES.forEach((file) => write(`public/images/questions/${file}`, ""));
  });

  test("a valid deck passes, and other files in the folder are ignored", () => {
    write("content/b1/decks/eins.json", JSON.stringify(createDeck("eins", 1)));
    write("content/b1/decks/.DS_Store", "x");
    const { status, stdout } = run();
    expect(status).toBe(0);
    expect(stdout).toContain("Content is valid.");
  });

  test("an empty folder passes", () => {
    mkdirSync(join(folder, "content/b1/decks"), { recursive: true });
    expect(run().status).toBe(0);
  });

  test("all problems are listed at once", () => {
    write("content/citizenship/questions.json", "[");
    write("content/b1/decks/eins.json", "{");
    write("content/b1/decks/zwei.json", JSON.stringify({ ...createDeck("zwei", 2), order: 0 }));
    const { status, stderr } = run();
    expect(status).toBe(1);
    expect(stderr).toContain("content/citizenship/questions.json cannot be read");
    expect(stderr).toContain("content/b1/decks/eins.json cannot be read");
    expect(stderr).toContain("zwei.json: order must be a positive whole number");
    expect(stderr).toContain("Problems: 3");
  });
});

describe("tips", () => {
  const satzbau = JSON.parse(readFileSync("content/b1/tips/satzbau.json", "utf8"));

  beforeEach(() => {
    write("content/citizenship/questions.json", JSON.stringify(createCatalog()));
    IMAGE_FILES.forEach((file) => write(`public/images/questions/${file}`, ""));
    write("content/b1/decks/eins.json", JSON.stringify(createDeck("eins", 1)));
  });

  test("a valid tip with a deck that exists passes", () => {
    write("content/b1/tips/satzbau.json", JSON.stringify({ ...satzbau, decks: ["eins"] }));
    expect(run().status).toBe(0);
  });

  test("all problems are listed at once", () => {
    write("content/b1/tips/kaputt.json", "{");
    write("content/b1/tips/satzbau.json", JSON.stringify({ ...satzbau, decks: ["zwei"] }));
    const { status, stderr } = run();
    expect(status).toBe(1);
    expect(stderr).toContain("content/b1/tips/kaputt.json cannot be read");
    expect(stderr).toContain('satzbau.json: decks 1: the deck "zwei" does not exist');
    expect(stderr).toContain("Problems: 2");
  });
});

test("recordings: a text to listen to needs one, and it must be up to date", () => {
  write("content/citizenship/questions.json", JSON.stringify(createCatalog()));
  IMAGE_FILES.forEach((file) => write(`public/images/questions/${file}`, ""));
  const text = JSON.parse(readFileSync("content/b1/texts/radiotipp-fenster.json", "utf8"));
  text.words = text.words.filter((word: object) => !("card" in word));
  write("content/b1/texts/radiotipp-fenster.json", JSON.stringify(text));
  expect(run().stderr).toContain("audio/texts/radiotipp-fenster: the recording is missing");

  const index = JSON.parse(readFileSync("content/b1/audio/texts.json", "utf8"));
  const two = ["radiotipp-fenster", "durchsage-am-bahnhof"].map((slug) => [slug, index[slug]]);
  write("content/b1/audio/texts.json", JSON.stringify(Object.fromEntries(two)));
  write("content/b1/audio/texts/radiotipp-fenster.m4a", "");
  const { stderr } = run();
  expect(stderr).toContain("audio/texts/durchsage-am-bahnhof: the recording belongs to nothing");
  expect(stderr).toContain("Problems: 1");
});
