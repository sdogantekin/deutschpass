// \b keeps the brand name "Deutschpass" out.
const GERMAN_WORDS =
  /\b(Einbürgerungstest|Erstwohnsitz|Impressum|Datenschutz|Deutsch|Präteritum|Perfekt)\b/;

/** Marks German words in Turkish or English text, so screen readers pronounce them in German. */
export function MarkGerman({ children }: { children: string }) {
  // split() with one capture group puts the German words at the odd positions.
  return children.split(GERMAN_WORDS).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} lang="de">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
