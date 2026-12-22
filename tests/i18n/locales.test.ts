import { expect, test } from "vitest";
import en from "../../src/i18n/locales/en.json";
import tr from "../../src/i18n/locales/tr.json";

function keys(value: object, path = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null
      ? keys(child, `${path}${key}.`)
      : `${path}${key}`,
  );
}

test("tr.json and en.json have the same keys", () => {
  expect(keys(tr).sort()).toEqual(keys(en).sort());
});
