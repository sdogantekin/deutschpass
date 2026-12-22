// Scripts load this file directly in Node, so it must not import anything (D18).

export const STATE_CODES = [
  "bw",
  "by",
  "be",
  "bb",
  "hb",
  "hh",
  "he",
  "mv",
  "ni",
  "nw",
  "rp",
  "sl",
  "sn",
  "st",
  "sh",
  "th",
] as const;

export type StateCode = (typeof STATE_CODES)[number];

export type Question = {
  id: string; // "gen-001" or "bw-001"
  scope: "general" | "state";
  state?: StateCode; // required when scope is "state"
  number: number; // number in the official catalog, or 1 to 10 within a state
  topic?: string; // official category if available
  text: { de: string; tr?: string; en?: string };
  answers: Array<{ de: string; tr?: string; en?: string }>; // length 4
  correctIndex: number; // 0 to 3
  explanation?: { tr?: string; en?: string };
  image?: string; // file name in public/images/questions
  imageAlt?: { tr: string; en: string }; // image description, required with image once translated
  translationStatus: "none" | "draft" | "reviewed";
};
