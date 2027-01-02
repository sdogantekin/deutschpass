import questions from "../../content/citizenship/questions.json";
import type { Question } from "./question";

// The app has all content in memory anyway, so nothing loads and nothing can fail (D76).
const READY = {
  status: "ready",
  questions: questions as Question[], // validate:content guarantees the shape
} as const;

export const useCatalog = () => READY;
