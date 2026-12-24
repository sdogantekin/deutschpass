import type { Tip } from "../../src/b1/tip";

/** An invented tip with every part that a tip page can have. */
export function createTip(slug: string, order: number): Tip {
  return {
    slug,
    group: "verbs",
    order,
    status: "draft",
    title: { tr: `Başlık ${slug}`, en: `Title ${slug}` },
    description: { tr: `Açıklama & ${slug}`, en: `About & ${slug}` },
    trick: { tr: "Önce [Hallo] de.", en: "Say [Hallo] first." },
    rules: [
      {
        title: { tr: "Kural bir", en: "Rule one" },
        text: { tr: "Hep [ja] de.", en: "Always say [ja]." },
        table: {
          columns: ["", { tr: "Soru", en: "Question" }, "Akk."],
          rows: [
            ["ich", { tr: "[wer]?", en: "[wer]?" }, "mich"],
            [{ tr: "Kişi", en: "Person" }, "wen?", "dich"],
          ],
        },
        examples: [{ de: "Ich [rufe] dich [an].", tr: "[an] sonda.", en: "[an] is last." }],
      },
      {
        title: { tr: "Kural iki", en: "Rule two" },
        text: { tr: "Kısa konuş.", en: "Be short." },
        examples: [{ de: "[Nein].", tr: "Hayır.", en: "No." }],
      },
    ],
    mistake: {
      wrong: "Morgen [ich gehe].",
      right: "Morgen [gehe ich].",
      why: { tr: "Önce [gehe].", en: "[gehe] comes first." },
    },
    phrases: [
      {
        title: { tr: "Selam", en: "Greetings" },
        items: [
          { de: "Guten Tag!", tr: "İyi günler!", en: "Good day!" },
          { de: "Bis bald!", tr: "Görüşürüz!", en: "See you soon!" },
        ],
      },
    ],
    decks: ["arbeit"],
    exercises: [],
  };
}
