import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { LANGUAGES } from "../../src/i18n/language";
import { openApp } from "../app";
import { DISCLAIMER_PHRASES } from "../disclaimers";

test.each(LANGUAGES)("About shows both disclaimers in %s", (language) => {
  openApp(`/${language}/about`);
  const main = within(screen.getByRole("main"));

  for (const phrase of DISCLAIMER_PHRASES[language]) {
    expect(main.getByText(phrase)).toBeDefined();
  }
});

test.each(LANGUAGES)("About names the source of the questions in %s", (language) => {
  openApp(`/${language}/about`);
  const main = within(screen.getByRole("main"));

  expect(main.getByText(/BAMF.*2025/)).toBeDefined();
  expect(
    main.getByRole("link", { name: /^Gesamtfragenkatalog/ }).getAttribute("href"),
  ).toMatch(/^https:\/\/www\.bamf\.de\/.*gesamtfragenkatalog/);
});

test.each([
  ["tr", /için sorular, .* B1 için kelime kartları ve mini dersler var\.$/],
  ["en", /^It has questions for .* and word cards and mini lessons for .* B1\.$/],
])("About says in %s what there is", (language, status) => {
  openApp(`/${language}/about`);
  const main = within(screen.getByRole("main"));

  // The German words in it have their own elements.
  const texts = main.getAllByText(/./, { selector: "p" }).map((p) => p.textContent);
  expect(texts.filter((text) => status.test(text!))).toHaveLength(1);
  expect(main.queryByText(/still being built|yapım aşamasında/)).toBeNull();
});

test.each([
  ["tr", "Başvuru şartları", "Vatandaşlık için test ve B1 Almanca dışında başka şartlar da var. Bazı kişiler için muafiyetler de olabilir. Ayrıntılar BAMF sayfasında.", "Resmî bilgi: BAMF (Almanca)"],
  ["en", "Requirements for citizenship", "The test and B1 German are not the only requirements for citizenship. There are others, and some people may be exempt. See the BAMF page for details.", "Official information: BAMF (in German)"],
])("About in %s names the other requirements, with the official page", (language, title, text, name) => {
  openApp(`/${language}/about`);
  const main = within(screen.getByRole("main"));
  const section = within(main.getByRole("heading", { level: 2, name: title }).parentElement!);

  expect(section.getByText(text)).toBeDefined();
  expect(section.getByRole("link", { name }).getAttribute("href")).toBe(
    "https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html",
  );
});

// The headings are written out on purpose, so that a part that gets lost fails here.
const LEGAL = {
  impressum: {
    tr: ["Künye (Impressum)", "Site sahibi", "İletişim", "İçerikten sorumlu", "Bağımsız bir site"],
    en: ["Legal notice (Impressum)", "Site owner", "Contact", "Responsible for the content", "An independent site"],
  },
  datenschutz: {
    tr: ["Gizlilik (Datenschutz)", "Özet", "Sorumlu kişi", "Barındırma (hosting)", "Cihazında saklananlar", "Kullanım analizi", "Hakların", "Değişiklikler"],
    en: ["Privacy (Datenschutz)", "Summary", "Controller", "Hosting", "Stored on your device", "Usage analytics", "Your rights", "Changes"],
  },
};
const LEGAL_PAGES = LANGUAGES.flatMap((language) =>
  (["impressum", "datenschutz"] as const).map((page) => [language, page] as const),
);

test.each(LEGAL_PAGES)("/%s/%s has every part, and the email link works", (language, page) => {
  openApp(`/${language}/${page}`);
  const main = screen.getByRole("main");

  const headings = within(main).getAllByRole("heading");
  expect(headings.map((heading) => heading.textContent)).toEqual(LEGAL[page][language]);
  for (const heading of headings.slice(1)) {
    expect(heading.parentElement!.querySelector("p")!.textContent).toMatch(/\w{3}.*\.?/);
  }
  const email = within(main).getByRole("link", { name: "info@serkandogantekin.com" });
  expect(email.getAttribute("href")).toBe("mailto:info@serkandogantekin.com");
  // Marks for links, places to fill, and old placeholders.
  expect(main.textContent).not.toMatch(/[[\]{}]|\(link\)|placeholder|draft|taslak|yayından önce/i);
});

test.each(LANGUAGES)("the privacy page in %s has its date and a German name", (language) => {
  openApp(`/${language}/datenschutz`);
  const main = screen.getByRole("main");

  expect(main.querySelector("time")!.dateTime).toBe("2026-12-25");
  expect(
    within(main).getByText("Berliner Beauftragte für Datenschutz und Informationsfreiheit").lang,
  ).toBe("de");
});

test.each([
  ["tr", "Site sahibi", "Serkan Doğantekin\nBerlin, Almanya"],
  ["en", "Site owner", "Serkan Doğantekin\nBerlin, Germany"],
])("the Impressum in %s names the owner and the city", (language, name, text) => {
  openApp(`/${language}/impressum`);
  const section = screen.getByRole("heading", { name }).parentElement!;
  expect(section.querySelector("p")!.textContent).toBe(text);
  expect(screen.getByRole("main").textContent).not.toMatch(/yukarıdaki gibi|as above/);
});
