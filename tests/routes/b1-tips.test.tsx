import { screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { FACTS } from "../../src/content-facts";
import { LANGUAGES } from "../../src/i18n/language";
import { openApp } from "../app";

test.each(LANGUAGES)("the list in %s has every tip under its group", (language) => {
  openApp(`/${language}/b1/lessons`);
  const main = within(screen.getByRole("main"));

  const groups = [...new Set(FACTS.tips.map(({ group }) => group))];
  expect(main.getAllByRole("heading", { level: 2 })).toHaveLength(groups.length);

  const lists = main.getAllByRole("list").slice(1); // the first one is the path
  expect(
    lists.map((list) =>
      within(list)
        .getAllByRole("listitem")
        .map((row) => [
          within(row).getByRole("link").getAttribute("href"),
          row.textContent,
        ]),
    ),
  ).toEqual(
    groups.map((group) =>
      FACTS.tips
        .filter((tip) => tip.group === group)
        .map(({ slug, title, description }) => [
          `/${language}/b1/lessons/${slug}`,
          title[language] + description[language],
        ]),
    ),
  );
});

test("a group without a tip is not shown", async () => {
  const tips = [...FACTS.tips];
  vi.spyOn(FACTS, "tips", "get").mockReturnValue(tips.slice(0, 1));
  openApp("/en/b1/lessons");

  expect(
    within(screen.getByRole("main")).getAllByRole("heading", { level: 2 }),
  ).toHaveLength(1);
  vi.restoreAllMocks();
});
