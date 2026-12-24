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
    exercises: [
      {
        id: `${slug}-1`,
        kind: "gap",
        de: "Heute ___ ich zu Hause.",
        hint: "bleiben",
        answer: "bleibe",
        distractors: ["bleibt", "Bleiben"],
        meaning: { tr: "Bugün evdeyim.", en: "I am at home today." },
        explanation: { tr: "[ich] ile [bleibe].", en: "[ich] goes with [bleibe]." },
      },
      {
        id: `${slug}-2`,
        kind: "build",
        right: [
          "wenn | es | regnet, | bleibe | ich.",
          "ich | bleibe, | wenn | es | regnet.",
        ],
        meaning: { tr: "Yağarsa kalırım.", en: "If it rains, I stay." },
        explanation: { tr: "Fiil, virgül, fiil.", en: "Verb, comma, verb." },
      },
      {
        id: `${slug}-3`,
        kind: "mistake",
        wrong: "Ich denke [für] dich.",
        right: "Ich denke [an] dich.",
        meaning: { tr: "Seni düşünüyorum.", en: "I think of you." },
        explanation: { tr: "Hep [denken an].", en: "Always [denken an]." },
      },
      {
        id: `${slug}-4`,
        kind: "reply",
        de: "Wie geht es dir?",
        answer: "Danke, gut.",
        distractors: ["Am Montag.", "Ja, bitte."],
        meaning: { tr: "Nasılsın?", en: "How are you?" },
        explanation: { tr: "Kısa cevap.", en: "A short answer." },
      },
      {
        id: `${slug}-5`,
        kind: "gap",
        de: "___ kommst du?",
        answer: "Wann",
        distractors: ["Wer", "Wen"],
        meaning: { tr: "Ne zaman geliyorsun?", en: "When are you coming?" },
        explanation: { tr: "Zaman: [wann].", en: "Time: [wann]." },
      },
    ],
  };
}
