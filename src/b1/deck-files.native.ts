import type { DeckFile } from "./card";

const files = require.context("../../content/b1/decks", false, /\.json$/);

export const DECK_FILES: DeckFile[] = files.keys().map((file) => files<DeckFile>(file));
