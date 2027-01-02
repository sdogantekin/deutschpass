const files = require.context("../../content/b1/audio", true, /\.m4a$/);
const names = new Set(files.keys());

/** The recording with this name, like "cards/wohnen-001-word", for expo-audio. */
export function audioFile(name: string): number | undefined {
  const file = `./${name}.m4a`;
  return names.has(file) ? files<number>(file) : undefined;
}
