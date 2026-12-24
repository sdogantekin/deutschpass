import type { Progress } from "../../src/progress/progress";

/** Progress with a value in every field. The exams are shorter than real ones. */
export function fullProgress(): Progress {
  return {
    version: 4,
    state: "be",
    contentLanguage: "de_tr",
    results: { "gen-001": { correct: 2, wrong: 1, streak: 1 } },
    bookmarks: ["gen-002", "be-001"],
    attempts: [
      {
        startedAt: 1_700_000_000_000,
        state: "by",
        questionIds: ["gen-001", "by-001"],
        answers: [0, null],
        score: 1,
        durationSec: 61,
      },
    ],
    exam: {
      startedAt: 1_800_000_000_000,
      state: "be",
      questionIds: ["gen-003", "be-002"],
      answers: [null, 3],
      flagged: ["gen-003"],
      position: 1,
    },
    study: { scope: "state", positions: { general: 136, state: 4 } },
    cards: {
      "behoerden-001": { box: 1, due: "2026-12-24" },
      "behoerden-002": { box: 5, due: "2027-01-22" },
    },
    newCardLimit: 20,
    cardDay: { day: "2026-12-23", newCards: 2, streak: 3 },
    cardsByDay: { "2026-12-22": 14, "2026-12-23": 5 },
    tips: { satzbau: "2026-12-23" },
  };
}
