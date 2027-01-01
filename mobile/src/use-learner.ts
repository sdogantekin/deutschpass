import { useToday } from "../../src/lib/use-today";
import { useProgress } from "../../src/progress";

/** The progress and the day. On the site, both can still be unknown, but not here (D76). */
export function useLearner() {
  return { progress: useProgress()!.progress, today: useToday()! };
}
