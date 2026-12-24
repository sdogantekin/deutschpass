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
  ["tr", /için sorular, .* B1 için kelime kartları var\. Pratik ipuçları yakında\.$/],
  ["en", /^It has questions for .* and word cards for .* B1\. Practical tips are coming soon\.$/],
])("About says in %s that the cards exist and the tips do not", (language, status) => {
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

const BACK = { tr: "Ana sayfaya dön", en: "Back to the home page" };
const NOTICE = {
  tr: [
    "Bu sayfa henüz hazır değil",
    "Asıl metin henüz eklenmedi. Site sahibi metni yayından önce ekleyecek. Aşağıdaki başlıklar yalnızca taslaktır ve değişebilir.",
  ],
  en: [
    "This page is a placeholder",
    "The real text is missing. The site owner will add it before launch. The headings below are only a draft and may change.",
  ],
};
const PLACEHOLDER = {
  tr: "[Yayından önce doldurulacak]",
  en: "[Placeholder: to be completed before launch]",
};

// The texts are written out on purpose: only the site owner may add legal content,
// so any other text must fail here, even if it is added to the locale files.
test.each([
  {
    language: "tr",
    page: "impressum",
    title: "Künye (Impressum)",
    sections: ["Ad ve adres", "İletişim", "İçerikten sorumlu kişi"],
  },
  {
    language: "en",
    page: "impressum",
    title: "Legal notice (Impressum)",
    sections: ["Name and address", "Contact", "Responsible for the content"],
  },
  {
    language: "tr",
    page: "datenschutz",
    title: "Gizlilik (Datenschutz)",
    sections: [
      "Sorumlu kişi",
      "Barındırma (hosting)",
      "Tarayıcıda saklama",
      "Kullanım analizi",
      "Hakların",
    ],
  },
  {
    language: "en",
    page: "datenschutz",
    title: "Privacy (Datenschutz)",
    sections: [
      "Who is responsible",
      "Hosting",
      "Storage in the browser",
      "Analytics",
      "Your rights",
    ],
  },
] as const)(
  "/$language/$page contains only a link back, the notice, headings and placeholders",
  ({ language, page, title, sections }) => {
    openApp(`/${language}/${page}`);
    const main = screen.getByRole("main");
    const expected = [
      BACK[language],
      title,
      ...NOTICE[language],
      ...sections.flatMap((section) => [section, PLACEHOLDER[language]]),
    ];

    expect(main.textContent).toBe(expected.join(""));
  },
);
