// Pictures from HTML, for the scripts that make files in public/. Needs Google Chrome:
// CHROME=/path/to/chrome for another place or browser.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const CHROME =
  process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** Writes a PNG of exactly this size. */
export function writePicture(file: string, html: string, width: number, height: number): void {
  const folder = mkdtempSync(join(tmpdir(), "picture-"));
  const page = join(folder, "page.html");
  writeFileSync(page, html);
  execFileSync(
    CHROME,
    [
      "--headless",
      `--user-data-dir=${join(folder, "profile")}`,
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${width},${height}`,
      `--screenshot=${resolve(file)}`,
      `file://${page}`,
    ],
    { stdio: "ignore" },
  );
  rmSync(folder, { recursive: true, force: true });
}
