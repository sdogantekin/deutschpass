import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { track } from "../../src/analytics";
import { LanguageSwitcher } from "../../src/components/language-switcher";
import { readSavedLanguage } from "../../src/i18n/language";

vi.mock("../../src/analytics");

beforeEach(() => {
  vi.mocked(track).mockClear();
  localStorage.clear();
});

let stopListening: (() => void) | undefined;

afterEach(() => {
  stopListening?.();
  stopListening = undefined;
});

/** Records mouse events that the app leaves to the browser, which jsdom cannot handle. */
function leftToBrowser(type: "click" | "auxclick") {
  const events: Event[] = [];
  const listener = (event: Event) => {
    if (!event.defaultPrevented) events.push(event);
    event.preventDefault();
  };
  window.addEventListener(type, listener);
  stopListening = () => window.removeEventListener(type, listener);
  return events;
}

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
  const english = screen.getByRole("link", { name: "EN English" });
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

  await user.click(screen.getByRole("link", { name: "EN English" }));

  expect(readSavedLanguage()).toBeUndefined();
  expect(track).not.toHaveBeenCalled();
});

test.each([
  ["/tr/about", "EN English", { from: "tr", to: "en" }],
  ["/en/about", "TR Türkçe", { from: "en", to: "tr" }],
])("switching on %s to %s tracks once", async (path, name, properties) => {
  const user = userEvent.setup();
  renderAt(path);

  await user.click(screen.getByRole("link", { name }));

  expect(track).toHaveBeenCalledExactlyOnceWith(
    "ui_language_changed",
    properties,
  );
});

test.each(["Control", "Meta", "Shift"])(
  "a %s click on the other language saves and tracks once, and leaves this page as it is",
  async (key) => {
    const user = userEvent.setup();
    const clicks = leftToBrowser("click");
    renderAt("/tr/about");

    await user.keyboard(`{${key}>}`);
    await user.click(screen.getByRole("link", { name: "EN English" }));

    expect(track).toHaveBeenCalledExactlyOnceWith("ui_language_changed", {
      from: "tr",
      to: "en",
    });
    expect(readSavedLanguage()).toBe("en");
    expect(clicks).toHaveLength(1);
    expect(
      screen.getByRole("link", { name: "TR Türkçe" }).getAttribute("aria-current"),
    ).toBe("true");
  },
);

test("a middle click on the other language is not tracked", async () => {
  const user = userEvent.setup();
  const clicks = leftToBrowser("auxclick");
  renderAt("/tr/about");

  await user.pointer({
    keys: "[MouseMiddle]",
    target: screen.getByRole("link", { name: "EN English" }),
  });

  expect(clicks).toHaveLength(1);
  expect(track).not.toHaveBeenCalled();
});
