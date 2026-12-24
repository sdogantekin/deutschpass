import type { ReactNode } from "react";

export const MAIN_BUTTON =
  "min-h-12 w-full rounded-xl border-2 border-link bg-link px-6 py-2 font-bold text-page disabled:border-line disabled:bg-transparent disabled:text-muted";

/**
 * The main button of an exercise, always in view on a phone, but with large text,
 * it would cover the exercise. See "sticky-bar" in app.css.
 */
export function ExerciseBar({
  isSticky = true,
  children,
}: {
  isSticky?: boolean; // false: the button cannot be used yet, so it covers nothing
  children: ReactNode;
}) {
  return (
    <div
      className={`mt-auto bg-page py-3 ${isSticky ? "sticky-bar @max-[15.5rem]:static!" : ""}`}
    >
      {children}
    </div>
  );
}
