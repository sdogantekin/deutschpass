import { useRef } from "react";
import { AccessibilityInfo, type View } from "react-native";
import { ALL_CARDS } from "../../../src/b1/decks";
import { capital, chooseWords, gameWord, MAX_WRONG } from "../../../src/b1/game";
import {
  currentGame,
  guessLetter,
  lastWords,
  nextWord,
  startGame,
  useGame,
  withGuess,
  wordState,
} from "../../../src/b1/game-session";
import { useT } from "../../../src/i18n";
import { firstTap, laterTap } from "../first-tap";
import { vibrate } from "../haptics";
import { markPractice } from "../reminder";
import { useChangeAndFocus } from "../scroll";
import { useLearner } from "../use-learner";
import { GameResult } from "./game-result";
import { GameStart } from "./game-start";
import { GameWord } from "./game-word";

/** The start, the words, and the result (D61). Saves nothing. */
export function Game() {
  const t = useT();
  const round = useGame();
  const { progress } = useLearner();
  const changeAndFocus = useChangeAndFocus();
  const heading = useRef<View>(null); // of a word or the result
  const end = useRef<View>(null);

  const handleStart = () =>
    firstTap(() => {
      const ids = chooseWords(ALL_CARDS, progress.cards, lastWords(), Math.random);
      const cards = ids.map((id) => ALL_CARDS.find((card) => card.id === id)!);
      changeAndFocus(() => startGame(cards), heading, "top");
    });

  function handleGuess(letter: string) {
    const current = currentGame(); // newer than the last render after very quick taps
    const next = current && withGuess(current, letter);
    if (!next) return;
    const { wrong, end: isEnd } = wordState(next);
    const word = [...gameWord(next.cards[next.position].de)!.toLowerCase()];
    const places = word.flatMap((other, index) => (other === letter ? [index + 1] : []));
    const feel = () => void vibrate(places.length > 0 ? "right" : "wrong");
    if (isEnd) {
      // The button for the next word appears, so a second tap must not count.
      firstTap(() => {
        feel();
        changeAndFocus(() => guessLetter(letter), end, "stay");
      });
      return;
    }
    feel();
    guessLetter(letter);
    AccessibilityInfo.announceForAccessibilityWithOptions(
      places.length > 0
        ? t("pages.game.rightLetter", { letter: capital(letter), places: places.join(", ") })
        : t("pages.game.wrongLetter", { letter: capital(letter), number: MAX_WRONG - wrong }),
      { queue: true },
    );
  }

  function handleNext() {
    if (round && round.position === round.cards.length - 1) markPractice();
    changeAndFocus(nextWord, heading, "top");
  }

  if (!round) return <GameStart onStart={handleStart} />;
  if (round.position === round.cards.length) {
    return <GameResult round={round} headingRef={heading} onAgain={handleStart} />;
  }
  return (
    <GameWord
      card={round.cards[round.position]}
      position={round.position}
      total={round.cards.length}
      guesses={round.guesses[round.position]}
      headingRef={heading}
      endRef={end}
      // Quick taps on two letters both count.
      onGuess={(letter) => laterTap(() => handleGuess(letter))}
      onNext={() => firstTap(handleNext)}
    />
  );
}
