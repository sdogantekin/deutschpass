import { router } from "expo-router";
import { MIXED } from "../../src/b1/card";
import { useCardSession } from "../../src/b1/card-session";
import { mixDecks } from "../../src/b1/selection";
import { startSession } from "../../src/b1/start-session";
import { FACTS } from "../../src/content-facts";
import { useLearner } from "./use-learner";

/** Opens the mixed deck with a new session. One that is running goes on (D46). */
export function useMixed() {
  const session = useCardSession(MIXED);
  const { progress, today } = useLearner();
  // A practice round ends, so that it never hides due cards (D41).
  const isRunning = !!session && !session.practice && session.position < session.cardIds.length;

  function openMixed(newCount: number) {
    const cards = mixDecks(FACTS.decks, progress.cards);
    if (isRunning || startSession(MIXED, cards, progress, today, newCount)) {
      router.navigate("/mixed");
    }
  }

  return { isRunning, openMixed };
}
