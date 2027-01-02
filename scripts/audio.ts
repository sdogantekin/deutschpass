import type { Card } from "../src/b1/card.ts";
import { withoutBrackets } from "./marks.ts";
import { fieldsOf } from "./validate-decks.ts";

// What the recordings of content/b1/audio say, and in which voice (D82). The voices are
// "Chirp 3: HD" of Google Cloud. After a change here, run "npm run audio".
const CARD_VOICE = "Kore";
const TEXT_VOICES: Record<string, string> = {
  "durchsage-am-bahnhof": "Charon",
  "radiotipp-fenster": "Kore",
  "nachricht-der-arztpraxis": "Orus",
  "sprachnachricht-von-nadia": "Aoede",
  "durchsage-im-supermarkt": "Fenrir",
  "radio-wochenende-ellerbach": "Zephyr",
  "nachricht-der-fahrradwerkstatt": "Leda",
  "fuehrung-im-museum": "Charon",
  "podcast-erste-woche": "Puck",
  "sprachnachricht-von-katrin": "Zephyr",
  "podcast-linsensuppe": "Orus",
  "radio-leben-ohne-auto": "Kore",
};

export type Recording = { text: string; voice: string };
/** Beside the files, by file name without ending: what each one says, and how long it is. */
export type AudioIndex = Record<string, Recording & { seconds: number }>;
export type Kind = "cards" | "texts";

type Spoken = Pick<Card, "id" | "article" | "de" | "feminine" | "exampleDe" | "second">;
type Listening = { slug: string; kind: string; paragraphs: { de: string }[] };

export function cardRecordings(cards: Spoken[]): Record<string, Recording> {
  return Object.fromEntries(
    cards.flatMap(({ id, article, de, feminine, exampleDe, second }) =>
      Object.entries({
        // As the card shows it: "der Vermieter, die Vermieterin". But "einerseits, andererseits".
        word: [article ? `${article} ${de}` : de.replace(" ... ", ", "), feminine && `die ${feminine}`]
          .filter(Boolean)
          .join(", "),
        example: exampleDe,
        second: withoutBrackets(second.marked),
      }).map(([part, text]) => [`${id}-${part}`, { text, voice: CARD_VOICE }]),
    ),
  );
}

export function textRecordings(texts: Listening[]): Record<string, Recording> {
  return Object.fromEntries(
    texts
      .filter(({ kind }) => kind === "listen")
      .map(({ slug, paragraphs }) => {
        const voice = TEXT_VOICES[slug];
        if (!voice) throw new Error(`${slug} has no voice in scripts/audio.ts`);
        return [slug, { text: paragraphs.map(({ de }) => de).join("\n\n"), voice }];
      }),
  );
}

/** Whether the file with this entry in the index says something else than it should. */
export function isOutdated(entry: unknown, { text, voice }: Recording): boolean {
  const found = fieldsOf(entry);
  return found.text !== text || found.voice !== voice;
}

export const deckOf = (name: string) => name.replace(/-\d{3}-[a-z]+$/, "");

/**
 * Returns all problems of the recordings. A deck has all of them or none, and every text to
 * listen to has one. "files": with their ending.
 */
export function validateAudio(
  kind: Kind,
  wanted: Record<string, Recording>,
  index: unknown,
  files: string[],
): string[] {
  const entries = fieldsOf(index);
  const names = new Set(files.filter((file) => file.endsWith(".m4a")).map((file) => file.slice(0, -4)));
  const decks = new Set([...names].map(deckOf));
  const problems: string[] = [];
  const add = (name: string, problem: string) => problems.push(`audio/${kind}/${name}: ${problem}`);

  for (const [name, recording] of Object.entries(wanted)) {
    if (!names.has(name)) {
      if (kind === "texts" || decks.has(deckOf(name))) add(name, "the recording is missing");
    } else if (isOutdated(entries[name], recording)) {
      add(name, "the recording is outdated");
    } else if (!(Number(fieldsOf(entries[name]).seconds) > 0)) {
      add(name, "the recording has no length");
    }
  }
  for (const name of new Set([...names, ...Object.keys(entries)])) {
    if (!(name in wanted)) add(name, "the recording belongs to nothing");
    else if (!names.has(name)) add(name, "is in the index, but has no file");
  }
  return problems;
}
