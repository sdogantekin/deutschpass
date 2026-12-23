// The downloaded source files. They are not in the repository: see docs/sources.md for the URLs.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export const BAMF_PDF = {
  path: ".sources/raw/bamf/katalog.pdf",
  sha256: "edd3ed5e56a35241b6cc61aa0630482dc9e64498db508a7d6892ccee2ec707a9",
};

export const ORDINANCE_HTML = {
  path: ".sources/raw/gii/anlage_1.html",
  sha256: "ad855f9fbc60cb60f00ddc72bd3e27c23af56389b26e0aa82c40198f0add38bf",
};

// The parser output. It has no `correctIndex` yet, so it is not in content/.
export const PARSED_QUESTIONS = ".sources/questions-without-answers.json";

export function readSource(source: { path: string; sha256: string }): Buffer {
  const data = readFileSync(source.path);
  const sha256 = createHash("sha256").update(data).digest("hex");
  if (sha256 !== source.sha256) {
    throw new Error(`${source.path} is not the file in docs/sources.md. Its SHA-256 is ${sha256}`);
  }
  return data;
}
