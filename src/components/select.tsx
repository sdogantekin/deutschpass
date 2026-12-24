import type { ComponentProps } from "react";

/**
 * With its own arrow, because Safari ignores the height of a select in the system style.
 * With large text on a small phone, the space at the sides does not grow, so the text fits.
 */
export function Select(props: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        {...props}
        className="min-h-12 w-full min-w-24 appearance-none rounded-xl border-2 border-muted bg-card pr-[min(2.5rem,12.5vw)] pl-[min(0.75rem,3.75vw)] text-base text-ink"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 12 8"
        className="pointer-events-none absolute top-1/2 right-[min(1rem,4vw)] w-3 -translate-y-1/2 fill-none stroke-current stroke-2"
      >
        <path d="m1 1.5 5 5 5-5" />
      </svg>
    </div>
  );
}
