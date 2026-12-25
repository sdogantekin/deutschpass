import type { Tab } from "../lib/menu";

const PATHS: Record<Tab, string> = {
  // A house
  home: "M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6",
  // A sheet with answers
  test: "M5 3h14v18H5zM8 8.5l1.2 1.2L11.5 7M14 8.5h2M8 14.5l1.2 1.2 2.3-2.7M14 14.5h2",
  // Two cards, one behind the other
  b1: "M8 7V4h12v13h-3M4 7h13v13H4zM8 16l2.5-6 2.5 6M8.9 14h3.2",
  // Bars that grow
  progress: "M4 20v-6h4v6zM10 20V9h4v11zM16 20V4h4v16z",
};

/** The same picture for a section on the home page and in the menu. */
export function SectionIcon({
  name,
  className = "size-6",
}: {
  name: Tab;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 fill-none stroke-current stroke-[1.75] ${className}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
