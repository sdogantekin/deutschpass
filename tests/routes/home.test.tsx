import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";
import { track } from "../../src/analytics";
import Home from "../../src/routes/home";

vi.mock("../../src/analytics");

beforeEach(() => {
  vi.mocked(track).mockClear();
});

test.each([
  ["/tr", /^Vatandaşlık testi/, "/tr/test", "citizenship_test"],
  ["/tr", /^telc Deutsch B1/, "/tr/b1", "b1"],
  ["/en", /^Citizenship test/, "/en/test", "citizenship_test"],
  ["/en", /^telc Deutsch B1/, "/en/b1", "b1"],
] as const)("on %s the card %s opens %s and tracks once", async (...args) => {
  const [home, name, target, module] = args;
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[home]}>
      <Routes>
        <Route path={home} element={<Home />} />
        <Route path={target} element={<p>Module page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  const card = screen.getByRole("link", { name });
  expect(card.getAttribute("href")).toBe(target);

  card.focus();
  expect(track).not.toHaveBeenCalled();
  await user.keyboard("{Enter}");

  expect(screen.getByText("Module page")).toBeDefined();
  expect(track).toHaveBeenCalledExactlyOnceWith("module_selected", { module });
});
