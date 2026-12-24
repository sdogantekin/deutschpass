/** A check mark or a cross in the color of the text. Text next to it must say the same. */
export function Sign({ isRight }: { isRight: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-5 shrink-0 fill-none stroke-current stroke-3"
    >
      <path d={isRight ? "M3 11l5 5 9-12" : "M4 4l12 12M16 4L4 16"} />
    </svg>
  );
}
