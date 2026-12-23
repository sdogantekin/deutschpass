import type { ComponentProps } from "react";

/** With its own arrow, because Safari ignores the height of a select in the system style. */
export function Select(props: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        {...props}
        className="min-h-12 w-full min-w-24 appearance-none rounded-xl border-2 border-muted bg-card pr-10 pl-3 text-base text-ink"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 12 8"
        className="pointer-events-none absolute top-1/2 right-4 w-3 -translate-y-1/2 fill-none stroke-current stroke-2"
      >
        <path d="m1 1.5 5 5 5-5" />
      </svg>
    </div>
  );
}
