// The recordings are in content/b1/audio and load only when they are played. They keep their
// names: the browser asks each time whether its copy is still the newest. See
// scripts/serve-audio.ts (D82).

// Vite puts the value here. See scripts/content-facts.ts.
declare const __MISSING_AUDIO__: string[];

/** "cards/wohnen-001-word" */
export const hasAudio = (name: string) => !__MISSING_AUDIO__.includes(name);

export const audioPath = (name: string) => `/audio/${name}.m4a`;
