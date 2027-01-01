// npm run audio: makes the recordings that are missing or outdated (D82), for the texts to listen
// to and for the decks that have recordings. "npm run audio -- menschen gesundheit" adds decks.
// "--dry" only counts. Needs ffmpeg and the login of Google Cloud: "gcloud auth login", and a
// project with the Text-to-Speech API. Each character that is read costs money above the free part.
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DeckFile } from "../src/b1/card.ts";
import {
  cardRecordings,
  deckOf,
  isOutdated,
  textRecordings,
  type AudioIndex,
  type Kind,
  type Recording,
} from "./audio.ts";

const FOLDER = "content/b1/audio";
const AT_ONCE = 4;
const WAIT_MS = 20_000; // when the limit of Google for a minute is reached
const TRIES = 10;
// Without the silence around the voice.
const TRIM =
  "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse," +
  "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15,areverse";
const LOUDNESS = -20; // on average, in dB
const PEAK = -1.5; // never louder than this

const run = (command: string, ...args: string[]) =>
  execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();

const readAll = <T>(folder: string) =>
  readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .map((name) => JSON.parse(readFileSync(join(folder, name), "utf8")) as T);

async function speak(
  { text, voice }: Recording,
  token: string,
  project: string,
  tries = TRIES,
): Promise<Buffer> {
  const response = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "x-goog-user-project": project,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: "de-DE", name: `de-DE-Chirp3-HD-${voice}` },
      audioConfig: { audioEncoding: "LINEAR16", sampleRateHertz: 24_000 },
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (response.status === 429 && tries > 1) {
    await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
    return speak({ text, voice }, token, project, tries - 1);
  }
  if (!response.ok) throw new Error(`Google Cloud: ${response.status} ${await response.text()}`);
  const { audioContent } = (await response.json()) as { audioContent: string };
  return Buffer.from(audioContent, "base64");
}

/**
 * How much louder a recording has to be. The same from its start to its end: "loudnorm" changes
 * it on the way, and that flattens the intonation.
 */
function gainOf(file: string): number {
  const args = ["-i", file, "-af", `${TRIM},volumedetect`, "-f", "null", "-"];
  const { stderr } = spawnSync("ffmpeg", args, { encoding: "utf8" });
  const valueOf = (name: string) => Number(new RegExp(`${name}_volume: (\\S+) dB`).exec(stderr)?.[1]);
  const gain = Math.min(LOUDNESS - valueOf("mean"), PEAK - valueOf("max"));
  if (!Number.isFinite(gain)) throw new Error(`${file}: the recording is silent`);
  return gain;
}

/** Returns the length. The file gets its name only when it is complete. */
function save(sound: Buffer, file: string, temporary: string, name: string): number {
  const [raw, small] = [join(temporary, `${name}.wav`), join(temporary, `${name}.m4a`)];
  writeFileSync(raw, sound);
  const sizes = ["-ar", "24000", "-ac", "1", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart"];
  run("ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", `${TRIM},volume=${gainOf(raw)}dB`, ...sizes, small);
  const length = run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", small);
  if (!(Number(length) > 0)) throw new Error(`${name}: the recording is silent`);
  writeFileSync(`${file}.new`, readFileSync(small));
  renameSync(`${file}.new`, file);
  return Math.round(Number(length) * 100) / 100;
}

async function make(kind: Kind, wanted: Record<string, Recording>, isDry: boolean) {
  const folder = join(FOLDER, kind);
  const indexFile = `${folder}.json`;
  const index: AudioIndex = existsSync(indexFile)
    ? (JSON.parse(readFileSync(indexFile, "utf8")) as AudioIndex)
    : {};
  const pathOf = (name: string) => join(folder, `${name}.m4a`);
  const open = Object.entries(wanted).filter(
    ([name, recording]) =>
      !existsSync(pathOf(name)) ||
      isOutdated(index[name], recording) ||
      !(index[name].seconds > 0),
  );
  const characters = open.reduce((sum, [, { text }]) => sum + text.length, 0);
  console.log(`${kind}: ${open.length} recordings to make, ${characters} characters`);
  if (isDry || open.length === 0) return;

  const token = run("gcloud", "auth", "print-access-token");
  const project = run("gcloud", "config", "get-value", "project");
  const temporary = mkdtempSync(join(tmpdir(), "audio-"));
  mkdirSync(folder, { recursive: true });
  const work = async () => {
    for (let next = open.pop(); next; next = open.pop()) {
      const [name, recording] = next;
      const seconds = save(await speak(recording, token, project), pathOf(name), temporary, name);
      index[name] = { ...recording, seconds };
      // At once, so that nothing is made and paid twice after a stop.
      const sorted = Object.keys(index).sort().map((key) => [key, index[key]]);
      writeFileSync(indexFile, `${JSON.stringify(Object.fromEntries(sorted), null, 2)}\n`);
    }
  };
  const results = await Promise.allSettled(Array.from({ length: AT_ONCE }, work));
  rmSync(temporary, { recursive: true });
  for (const result of results) if (result.status === "rejected") throw result.reason;
}

const args = process.argv.slice(2);
const isDry = args.includes("--dry");
const decks = readAll<DeckFile>("content/b1/decks");
const added = args.filter((arg) => arg !== "--dry");
const unknown = added.filter((id) => !decks.some((deck) => deck.id === id));
if (unknown.length > 0) throw new Error(`No such deck: ${unknown.join(", ")}`);

const recorded = existsSync(join(FOLDER, "cards")) ? readdirSync(join(FOLDER, "cards")) : [];
const withAudio = new Set([...added, ...recorded.map((file) => deckOf(file.replace(".m4a", "")))]);
const cards = decks.filter(({ id }) => withAudio.has(id)).flatMap((deck) => deck.cards);
await make("texts", textRecordings(readAll("content/b1/texts")), isDry);
await make("cards", cardRecordings(cards), isDry);
