import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { getT } from "../../src/i18n";
import { LANGUAGES } from "../../src/i18n/language";
import About from "../../src/routes/about";
import Datenschutz from "../../src/routes/datenschutz";
import Impressum from "../../src/routes/impressum";

test.each(LANGUAGES)("About shows both disclaimers in %s", (language) => {
  const t = getT(language);
  render(<About />, {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[`/${language}/about`]}>
        {children}
      </MemoryRouter>
    ),
  });

  expect(screen.getByText(t("disclaimers.independence"))).toBeDefined();
  expect(screen.getByText(t("disclaimers.translations"))).toBeDefined();
});

test.each(
  LANGUAGES.flatMap((language) => [
    { language, name: "impressum", Page: Impressum },
    { language, name: "datenschutz", Page: Datenschutz },
  ]),
)("/$language/$name shows the notice and only placeholders", ({ language, name, Page }) => {
  const t = getT(language);
  render(
    <MemoryRouter initialEntries={[`/${language}/${name}`]}>
      <Page />
    </MemoryRouter>,
  );

  const [notice, ...sections] = screen.getAllByRole("heading", { level: 2 });
  expect(notice?.textContent).toBe(t("legalPlaceholder.title"));
  expect(sections.length).toBeGreaterThan(0);
  expect(screen.getAllByText(t("legalPlaceholder.section"))).toHaveLength(
    sections.length,
  );
});
