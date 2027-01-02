import { join } from "node:path";
import { defineContentFacts } from "../../scripts/content-facts";
import { FACTS } from "../../src/content-facts";

test("the app has the same facts about the content as the site", () => {
  const folder = process.cwd();
  process.chdir(join(__dirname, "../.."));
  const site = JSON.parse(defineContentFacts().__CONTENT_FACTS__);
  process.chdir(folder);

  expect(site.generalCount).toBeGreaterThan(0);
  expect(FACTS).toEqual(site);
});
