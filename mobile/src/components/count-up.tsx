import { useState, type ReactNode } from "react";
import { markShown, OPEN_MS, useIsNew, useOnceInFront } from "../movement";

const DURATION_MS = 500;

/**
 * Counts from 0 to a result once, only for the eyes: what it is in needs the true value as its
 * name. "of": the result, so that it stands still when it is seen again. "isOpening": see
 * useOnceInFront. Until then, "isWaiting" is true, so that nobody takes the 0 for the result.
 */
export function CountUp({
  value,
  of,
  isOpening = false,
  children = (number) => number,
}: {
  value: number;
  of: unknown;
  isOpening?: boolean;
  children?: (number: number, isWaiting: boolean) => ReactNode;
}) {
  const isNew = useIsNew(of);
  const [isWaiting, setWaiting] = useState(isNew && isOpening);
  const [counted, setCounted] = useState(isNew ? 0 : null); // null: it is over

  useOnceInFront(() => {
    if (!isNew) return;
    markShown(of);
    setWaiting(false);
    const start = performance.now() + (isOpening ? 0 : OPEN_MS);
    let frame = requestAnimationFrame(function count() {
      const time = Math.max(0, (performance.now() - start) / DURATION_MS);
      if (time >= 1) return setCounted(null);
      setCounted(Math.round(value * (1 - (1 - time) ** 2)));
      frame = requestAnimationFrame(count);
    });
    return () => {
      cancelAnimationFrame(frame);
      setCounted(null);
    };
  }, isOpening);

  return children(counted ?? value, isWaiting);
}
