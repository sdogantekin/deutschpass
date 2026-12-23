import type { ReactNode } from "react";

/** Focusable, because usePageFocus moves focus here after navigation. */
export function PageHeading({ children }: { children: ReactNode }) {
  return (
    <h1
      tabIndex={-1}
      className="text-3xl font-bold text-balance wrap-break-word hyphens-auto outline-none"
    >
      {children}
    </h1>
  );
}
