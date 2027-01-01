import { useLayoutEffect, useState } from "react";
import { onVisibilityChange } from "../lib/on-visibility-change";
import type { RunningExam } from "../progress";
import { remainingMs } from "./exam";

/** Changes every second. Null only until the first effect. */
export function useRemainingSeconds(exam: RunningExam): number | null {
  const [seconds, setSeconds] = useState<number | null>(null);

  // Before the first paint, so that the time does not pop in.
  useLayoutEffect(() => {
    let timeout: number | undefined;

    function update() {
      window.clearTimeout(timeout);
      const left = remainingMs(exam, Date.now());
      setSeconds(Math.ceil(left / 1000));
      // Until the shown second is over.
      if (left > 0) timeout = window.setTimeout(update, left % 1000 || 1000);
    }

    update();
    const stopListening = onVisibilityChange(update);
    return () => {
      window.clearTimeout(timeout);
      stopListening();
    };
  }, [exam]);

  return seconds;
}
