import type { B1Text } from "../b1/text";
import type { Language } from "../i18n/language";

/** The paragraphs of a text, each with its translation in "language". */
export function GermanText({
  text: { paragraphs },
  language,
}: {
  text: B1Text;
  language?: Language; // none: only German
}) {
  return (
    <div className="mt-5 space-y-3 rounded-2xl border-2 border-line bg-card p-5">
      {paragraphs.map((paragraph) => (
        <div key={paragraph.de}>
          {/* The end of a letter has several lines. */}
          <p lang="de" className="text-lg whitespace-pre-line">
            {paragraph.de}
          </p>
          {language && <p className="mt-1 whitespace-pre-line text-muted">{paragraph[language]}</p>}
        </div>
      ))}
    </div>
  );
}

/** The parts of a text that an answer comes from. */
export function Proof({ children }: { children: string[] }) {
  return children.map((part) => <p key={part} lang="de" className="mt-1 italic">{`„${part}“`}</p>);
}
