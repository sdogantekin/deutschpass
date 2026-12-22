import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import LanguageRedirect from "../../src/routes/language-redirect";

test("the index page shows the app name", () => {
  render(<LanguageRedirect />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Deutschpass" }),
  ).toBeDefined();
});
