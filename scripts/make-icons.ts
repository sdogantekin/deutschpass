// Makes the app icons in public/icons/ from scripts/icon.svg (D70), and the one of the
// browser tab, which is tiny, from scripts/tab-icon.svg. Run it by hand after a change:
// node scripts/make-icons.ts
// Everything in icon.svg is in the middle circle of 80%, so Android may cut it round.
import { mkdirSync, readFileSync } from "node:fs";
import { writePicture } from "./chrome.ts";

const SIZES = {
  "icon-192": 192,
  "icon-512": 512,
  "maskable-512": 512,
  "apple-touch-icon": 180,
  tab: 64,
};

mkdirSync("public/icons", { recursive: true });
for (const [name, size] of Object.entries(SIZES)) {
  const drawing = name === "tab" ? "tab-icon" : "icon";
  const svg = readFileSync(`scripts/${drawing}.svg`, "utf8");
  // Chrome has a smallest window, so the picture is cut out at the top left.
  const html = `<!doctype html><style>*{margin:0}svg{display:block;width:${size}px}</style>${svg}`;
  writePicture(`public/icons/${name}.png`, html, size, size);
}
