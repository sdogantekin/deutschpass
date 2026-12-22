import { expect, test } from "vitest";
import { normalizePath } from "../../src/lib/path";

test.each([
  ["/", "/"],
  ["/tr", "/tr"],
  ["/tr/", "/tr"],
  ["/tr/about/", "/tr/about"],
  ["/tr/about", "/tr/about"],
])("normalizePath(%s) is %s", (input, expected) => {
  expect(normalizePath(input)).toBe(expected);
});
