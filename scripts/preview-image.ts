// Makes public/preview-tr.png and public/preview-en.png, the pictures for shared links.
// Run it by hand after a change of the name or the line, on a Mac with Google Chrome:
//   node scripts/preview-image.ts
import { readFileSync } from "node:fs";
import { writePicture } from "./chrome.ts";

// The light colors of app.css, and the logo of the header.
const page = (language: string, name: string, line: string) => `<!doctype html>
<html lang="${language}"><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box }
  body { width: 1200px; height: 630px; padding: 0 80px; background: #fdfcf9; color: #211f1c;
    display: flex; flex-direction: column; justify-content: center; gap: 44px;
    font-family: "Helvetica Neue", Arial, sans-serif; font-weight: 700; letter-spacing: -0.02em }
  div { display: flex; align-items: center; gap: 36px; font-size: 136px; line-height: 1 }
  span { display: flex; gap: 10px }
  i { width: 44px; height: 44px; border-radius: 50% }
  p { font-size: 84px; line-height: 1.12; color: #a3262a; text-wrap: balance }
</style>
<div><span><i style="background:#211f1c"></i><i style="background:#c8322f"></i><i style="background:#e0a100"></i></span>${name}</div>
<p>${line}</p></html>`;

for (const language of ["tr", "en"]) {
  const texts = JSON.parse(readFileSync(`src/i18n/locales/${language}.json`, "utf8"));
  const html = page(language, texts.appName, texts.pages.languageRedirect.heading);
  writePicture(`public/preview-${language}.png`, html, 1200, 630);
}
