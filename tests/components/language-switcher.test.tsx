import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, test } from "vitest";
import { LanguageSwitcher } from "../../src/components/language-switcher";
import { readSavedLanguage } from "../../src/i18n/language";

beforeEach(() => {
  localStorage.clear();
});

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageSwitcher />
    </MemoryRouter>,
  );
}

test("switching by keyboard keeps the page and the focus, and saves the choice", async () => {
  const user = userEvent.setup();
  renderAt("/tr/about");
  const english = screen.getByRole("link", { name: "English" });
  expect(english.getAttribute("href")).toBe("/en/about");
  expect(english.getAttribute("aria-current")).toBeNull();

  await user.tab();
  await user.tab();
  await user.keyboard("{Enter}");

  expect(english.getAttribute("aria-current")).toBe("true");
  expect(document.activeElement).toBe(english);
  expect(readSavedLanguage()).toBe("en");
});

test("clicking the active language saves nothing", async () => {
  const user = userEvent.setup();
  renderAt("/en");

  await user.click(screen.getByRole("link", { name: "English" }));

  expect(readSavedLanguage()).toBeUndefined();
});
