import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, test } from "vitest";
import { PagePath } from "../../src/components/page-path";

const rules = document.createElement("style");
document.head.append(rules);
afterEach(() => {
  rules.textContent = "";
});

/** The rules that the classes have in the built CSS, for the two layouts. */
const PHONE = ".hidden { display: none } .md\\:hidden { display: inline !important }";
const WIDE = ".hidden { display: none } .md\\:flex { display: flex } .md\\:inline { display: inline }";

function open(layout: string, language: string, page?: "tips") {
  rules.textContent = layout;
  render(
    <MemoryRouter initialEntries={[`/${language}/b1/lessons`]}>
      <PagePath section="b1" page={page} />
    </MemoryRouter>,
  );
  return within(screen.getByRole("navigation"))
    .getAllByRole("link")
    .map((link) => link.getAttribute("href"));
}

test.each([
  ["tr", undefined, "/tr/b1", /^Geri: ?Almanca B1$/],
  ["en", undefined, "/en/b1", /^Back: ?German B1$/],
  ["tr", "tips", "/tr/b1/lessons", /^Geri: ?Mini dersler$/],
  ["en", "tips", "/en/b1/lessons", /^Back: ?Mini lessons$/],
] as const)("on a phone, only the way back to the page above (%s, %s)", (language, page, url, name) => {
  expect(open(PHONE, language, page)).toEqual([url]);
  expect(screen.getByRole("link", { name })).toBeDefined();
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
});

test("on a larger screen, the whole path without a word about going back", () => {
  expect(open(WIDE, "en", "tips")).toEqual(["/en", "/en/b1", "/en/b1/lessons"]);
  for (const name of ["Home", "German B1", "Mini lessons"]) {
    expect(screen.getByRole("link", { name })).toBeDefined();
  }
});
