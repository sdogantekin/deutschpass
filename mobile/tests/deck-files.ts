import type { DeckFile } from "../../src/b1/card";
import { readFolder } from "./read-folder";

export const DECK_FILES = readFolder<DeckFile>("decks");
