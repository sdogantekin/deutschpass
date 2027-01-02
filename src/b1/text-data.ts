import type { TextData } from "./text";

// Vite puts the value here, so that the page of a text loads neither all cards nor the
// index of the recordings. See scripts/content-facts.ts (D46).
declare const __TEXT_DATA__: TextData;

export const TEXT_DATA: TextData = __TEXT_DATA__;
