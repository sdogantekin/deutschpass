import type { ReactNode } from "react";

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
  return children.split(/\[([^\]]*)\]/).map((part, index) =>
    index % 2 === 1 ? (
      <b key={index} lang="de" className={`font-bold ${className}`}>
        {withEndings(part)}
      </b>
    ) : (
      withEndings(part)
    ),
  );
}

/**
 * An ending like "-ung" must not break after its hyphen, but "E-Mail" may. The text
 * itself stays the same, also for screen readers and for copying.
 */
function withEndings(text: string): ReactNode {
  // Two capture groups: what is before the hyphen, and the ending.
  const parts = text.split(/(^|[^\p{L}\p{N}])(-\p{L}+)/u);
  if (parts.length === 1) return text;
  return parts.map((part, index) =>
    index % 3 === 2 ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
