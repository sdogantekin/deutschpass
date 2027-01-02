import type { ContentFacts } from "./content-facts";

// Vite puts the value here. See scripts/content-facts.ts (D46).
declare const __CONTENT_FACTS__: ContentFacts;

export const CONTENT_FACTS: ContentFacts = __CONTENT_FACTS__;
