import { useT } from "../i18n";
import { MarkGerman } from "./mark-german";

const EMAIL = /([\w.]+@[\w.]+\w)/;

type Name =
  | `impressum.sections.${"owner" | "contact" | "responsible" | "independent"}`
  | `datenschutz.sections.${"summary" | "controller" | "hosting" | "storage" | "analytics" | "rights" | "changes"}`;

/** A part of a legal page. In the text, an empty line starts a new paragraph. */
export function LegalSection({ name }: { name: Name }) {
  const t = useT();

  return (
    <section className="mt-8 space-y-4">
      <h2 className="text-xl font-bold">{t(`pages.${name}.heading`)}</h2>
      {t(`pages.${name}.text`).split("\n\n").map((paragraph) => (
        <p key={paragraph} className="wrap-break-word whitespace-pre-line">
          {/* split() with one capture group puts the email address at the odd positions. */}
          {paragraph.split(EMAIL).map((part, index) =>
            index % 2 === 1 ? (
              <a key={index} href={`mailto:${part}`} className="text-link underline underline-offset-4">
                {part}
              </a>
            ) : (
              <MarkGerman key={index}>{part}</MarkGerman>
            ),
          )}
        </p>
      ))}
    </section>
  );
}
