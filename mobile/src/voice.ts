/** As "expo-speech" reports it. */
export type Voice = { identifier: string; name: string; quality: string; language: string };

/** In the names of an iPhone, the best first. It reports also "premium" as "Default". */
const IPHONE_KINDS = ["premium", "enhanced", ".compact", "super-compact"];

/** Small is good. The first difference counts. */
function ranksOf({ identifier, quality, language }: Voice): number[] {
  const id = identifier.toLowerCase();
  const kind = IPHONE_KINDS.findIndex((name) => id.includes(name));
  return [
    Number(id.includes("eloquence")), // sounds like a robot
    Number(!/^de[-_]de/i.test(language)),
    kind === -1 ? IPHONE_KINDS.length : kind,
    Number(quality !== "Enhanced"),
  ];
}

/** Google calls them so: the text would go to a server. Only the name tells. */
const needsInternet = ({ identifier }: Voice) => /network/i.test(identifier);

/** The voice that reads German, or null: a wrong accent would teach wrong German (D82). */
export function germanVoice(voices: Voice[]): Voice | null {
  const german = voices.filter(
    (voice) => /^(de|deu|ger)([-_]|$)/i.test(voice.language) && !needsInternet(voice),
  );
  const best = german
    .map((voice) => ({ voice, ranks: ranksOf(voice) }))
    .sort((a, b) => {
      const at = a.ranks.findIndex((rank, index) => rank !== b.ranks[index]);
      return at === -1 ? 0 : a.ranks[at] - b.ranks[at];
    });
  return best[0]?.voice ?? null;
}
