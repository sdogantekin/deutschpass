import { usePathname } from "expo-router";
import { useEffect, useEffectEvent } from "react";
import { askForRating, isGoodMoment } from "./rating";
import { askAfterPractice } from "./reminder";
import { useLearner } from "./use-learner";
import { afterALook } from "./use-reminders";

// The first screens of these tabs. There, nobody is busy with a result or an exercise.
const CALM = ["/", "/test", "/b1"];

/** After a good moment, once the user has left it. Only for the top layout. */
export function useRatingQuestion(): void {
  const { progress } = useLearner();
  const path = usePathname();

  const ask = useEffectEvent(async (isStillThere: () => boolean) => {
    if (!isGoodMoment()) return;
    await askAfterPractice(); // the reminder goes first, and then this moment is over
    if (isStillThere()) await askForRating(progress);
  });

  useEffect(() => {
    if (!CALM.includes(path)) return;
    let isThere = true;
    const stop = afterALook(() => void ask(() => isThere));
    return () => {
      isThere = false;
      stop();
    };
  }, [path]);
}
