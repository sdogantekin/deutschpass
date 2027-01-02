import recordings from "../../content/b1/audio/texts.json";
import { ALL_CARDS } from "./decks";
import type { TextData } from "./text";

export const TEXT_DATA: TextData = {
  cards: Object.fromEntries(ALL_CARDS.map((card) => [card.id, card])),
  seconds: Object.fromEntries(
    Object.entries(recordings).map(([slug, { seconds }]) => [slug, seconds]),
  ),
};
