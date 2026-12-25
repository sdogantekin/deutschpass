import { expect, test } from "vitest";
import { filesAtStart, filesWithCards, leftovers } from "../../scripts/check-build";

const SENTENCE = "Ich habe eine Frage.";
const files: Record<string, string> = {
  "/page.html": `<link rel="modulepreload" href="/assets/a.js"/><script type="module">import "/assets/m.js";
    import * as route0 from "/assets/r.js";const later="/assets/later.js"</script>`,
  "/assets/a.js": `import{x as y}from"./b.js";const z=()=>import("./later.js")`,
  "/assets/b.js": `import"./a.js";export const x=1`,
  "/assets/m.js": "",
  "/assets/r.js": "",
  "/assets/later.js": SENTENCE,
};
const read = (path: string) => files[path];

test("the files at the start are those of the page and their imports, not what comes later", () => {
  expect(filesAtStart("/page.html", read).sort()).toEqual([
    "/assets/a.js", "/assets/b.js", "/assets/m.js", "/assets/r.js", "/page.html",
  ]);
  expect(filesWithCards("/page.html", [SENTENCE], read)).toEqual([]);
});

test("a file with a card is found, also behind an import", () => {
  const broken: typeof files = { ...files, "/assets/b.js": SENTENCE };
  expect(filesWithCards("/page.html", ["Nein.", SENTENCE], (path) => broken[path])).toEqual(["/assets/b.js"]);
});

test("text that no visitor may see is found, but not code", () => {
  expect(leftovers(`<script>const status="draft"</script><p class="placeholder:x">Ready</p>`)).toEqual([]);
  expect(leftovers("<p>[Placeholder: later]</p><p>{{address}}</p>")).toEqual(["Placeholder", "{{address}"]);
});
