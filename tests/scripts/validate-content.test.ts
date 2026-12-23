import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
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
