/** At the end of a row that is a link with the class "group". */
export function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 24"
      className="h-5 w-2.5 shrink-0 fill-none stroke-muted stroke-[2.5] group-hover:stroke-link"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m2 5 7 7-7 7" />
    </svg>
  );
}
