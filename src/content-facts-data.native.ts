import questions from "../content/citizenship/questions.json";
import { DECK_FILES } from "./b1/deck-files";
import { TEXTS } from "./b1/texts";
import { TIP_FILES } from "./b1/tip-files";
import type { Question } from "./citizenship/question";
import type { ContentFacts } from "./content-facts";
import { summarizeContent } from "./summarize-content";

// The app has all content in memory anyway, so it needs no value from a build (D76).
export const CONTENT_FACTS: ContentFacts = summarizeContent(
  questions as Question[], // validate:content guarantees the shape
  DECK_FILES,
  TIP_FILES,
  TEXTS,
);
