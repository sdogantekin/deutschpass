import type { ReactNode, ToggleEvent } from "react";

/** A closed list item with the German question. Open, it shows its children. */
export function QuestionDetails({
  name,
  text,
  onToggle,
  children,
}: {
  name: string; // for example "Question 21"
  text: string;
  onToggle?: (event: ToggleEvent<HTMLDetailsElement>) => void;
  children: ReactNode;
}) {
  return (
    <details
      onToggle={onToggle}
      className="group rounded-xl border-2 border-line bg-card"
    >
      <summary className="min-h-11 cursor-pointer px-4 py-3 wrap-break-word">
        <strong>{name}</strong>
        {/* Open, the whole question is right below. */}
        <span lang="de" className="mt-1 block group-open:hidden">
          {text}
        </span>
      </summary>
      <div className="rounded-b-xl bg-page px-4 py-4">{children}</div>
    </details>
  );
}
