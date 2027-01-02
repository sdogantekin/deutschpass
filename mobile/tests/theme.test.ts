import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PATHS } from "../src/components/tab-icon";
import { THEMES } from "../src/theme";

const site = join(__dirname, "../../src");
const css = readFileSync(join(site, "app.css"), "utf8");

/** All blocks with this selector: first the one for light mode, then the one for dark mode. */
function colors(selector: string): Record<string, string>[] {
  return css
    .split(`${selector} {`)
    .slice(1)
    .map((rest) =>
      Object.fromEntries(
        [...rest.slice(0, rest.indexOf("}")).matchAll(/--([a-z-]+): (#[0-9a-f]{6});/g)].map(
          ([, name, value]) => [name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase()), value],
        ),
      ),
    );
}

test("the colors are those of the site, in light and dark mode", () => {
  const [light, dark] = colors(":root");
  const { darkBox: lightBox, ...lightColors } = THEMES.light;
  const { darkBox: darkBox, ...darkColors } = THEMES.dark;

  expect(Object.keys(light)).toHaveLength(11);
  expect(lightColors).toEqual(light);
  expect(darkColors).toEqual({ ...light, ...dark });

  const [box, boxInDarkMode] = colors(".dark-box");
  const { boxEdge = box.page, ...inDarkMode } = boxInDarkMode;
  expect(lightBox).toEqual({ ...box, edge: box.page }); // --box-edge: var(--page)
  expect(darkBox).toEqual({ ...box, ...inDarkMode, edge: boxEdge });
});

test("the icons of the tabs are the drawings of the site", () => {
  const drawings = readFileSync(join(site, "components/section-icon.tsx"), "utf8");
  for (const [name, path] of Object.entries(PATHS)) {
    expect(drawings).toContain(`${name}: "${path}"`);
  }
});
