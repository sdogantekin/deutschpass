import type { ReactNode } from "react";

/** Focusable, because usePageFocus moves focus here after navigation. */
export function PageHeading({
  small = false,
  children,
}: {
  small?: boolean; // on phones, where the content below matters more
  children: ReactNode;
}) {
  return (
    <h1
      tabIndex={-1}
      className={`${small ? "text-2xl sm:text-3xl" : "text-3xl"} font-bold text-balance wrap-break-word hyphens-auto outline-none`}
    >
      {children}
    </h1>
  );
}
