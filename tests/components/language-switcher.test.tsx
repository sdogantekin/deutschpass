import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";
import { track } from "../../src/analytics";
import { LanguageSwitcher } from "../../src/components/language-switcher";
import { readSavedLanguage } from "../../src/i18n/language";

vi.mock("../../src/analytics");

beforeEach(() => {
  vi.mocked(track).mockClear();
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

test("clicking the active language saves and tracks nothing", async () => {
  const user = userEvent.setup();
  renderAt("/en");

  await user.click(screen.getByRole("link", { name: "English" }));

  expect(readSavedLanguage()).toBeUndefined();
  expect(track).not.toHaveBeenCalled();
});

test.each([
  ["/tr/about", "English", { from: "tr", to: "en" }],
  ["/en/about", "Türkçe", { from: "en", to: "tr" }],
])("switching on %s to %s tracks once", async (path, name, properties) => {
  const user = userEvent.setup();
  renderAt(path);

  await user.click(screen.getByRole("link", { name }));

  expect(track).toHaveBeenCalledExactlyOnceWith(
    "ui_language_changed",
    properties,
  );
});
