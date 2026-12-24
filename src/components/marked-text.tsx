/**
 * Shows the [brackets] of a tip in bold. They are always around German words,
 * in Turkish and English texts too (D54).
 */
export function MarkedText({
  className = "",
  children,
}: {
  className?: string; // of the marked words
  children: string;
}) {
  // split() with one capture group puts the marks at the odd positions.
  // An ending like "-en" must not break after its hyphen.
  return children.split(/\[([^\]]*)\]/).map((part, index) =>
    index % 2 === 1 ? (
      <b key={index} lang="de" className={`font-bold ${part.startsWith("-") ? "whitespace-nowrap" : ""} ${className}`}>
        {part}
      </b>
    ) : (
      part
    ),
  );
}
