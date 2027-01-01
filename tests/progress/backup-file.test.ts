import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { readBackup, toBackup } from "../../src/progress/backup";
import type { Progress } from "../../src/progress/progress";
import saved from "../fixtures/progress-v4.json";

// mobile/tests/backup.test.tsx does the same with this file, so it goes from the site
// to the app and back (D76).
const file = readFileSync("tests/fixtures/backup.json", "utf8");
const progress = saved as unknown as Progress;

test("the site writes this backup and loads it", () => {
  expect(toBackup(progress, "2026-12-25")).toBe(file);
  expect(readBackup(file, new Date("2026-12-25T12:00").getTime())).toEqual({
    status: "ok",
    savedAt: "2026-12-25",
    progress: { ...progress, exam: null },
  });
});
