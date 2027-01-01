import { useEffect, useState } from "react";
import { isPracticed } from "../../src/b1/daily";
import { useLearner } from "./use-learner";

// In memory, and not saved: after a new start of the app on a practiced day, the streak has
// not grown in front of the user. So it can never be shown twice.
let openOn: string | null = null; // the last day that was seen without practice
let shownOn: string | null = null;

/** For the whole app. Only so it is known later that the streak has grown today. */
export function useOpenDay(): void {
  const { progress, today } = useLearner();
  const isOpen = !isPracticed(progress, today);

  useEffect(() => {
    if (isOpen) openOn = today;
  }, [isOpen, today]);
}

/** Whether a result is the first one since the streak has grown today. Stays while it is open. */
export function useStreakMoment(): boolean {
  const { progress, today } = useLearner();
  const [isNew] = useState(
    () => openOn === today && shownOn !== today && isPracticed(progress, today),
  );
  return isNew;
}

export const endStreakMoment = (today: string): void => void (shownOn = today);
