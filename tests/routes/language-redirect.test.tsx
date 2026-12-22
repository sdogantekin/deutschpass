import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, expect, test } from "vitest";
import { saveLanguage } from "../../src/i18n/language";
import LanguageRedirect from "../../src/routes/language-redirect";

beforeEach(() => {
  localStorage.clear();
});

test("the index page forwards to the saved language", async () => {
  saveLanguage("tr");

  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<LanguageRedirect />} />
        <Route path="/tr" element={<p>Turkish home</p>} />
      </Routes>
    </MemoryRouter>,
  );

  expect(await screen.findByText("Turkish home")).toBeDefined();
});
