import type { ReactNode } from "react";

/** Focusable, because usePageFocus moves focus here after navigation. */
export function PageHeading({
  hidden = false,
  children,
}: {
  hidden?: boolean; // only for screen readers
  children: ReactNode;
}) {
  return (
    <h1
      tabIndex={-1}
      className={
        hidden
          ? "sr-only"
          : "text-3xl font-bold text-balance wrap-break-word hyphens-auto outline-none"
      }
    >
      {children}
    </h1>
  );
}
