import { useEffect, useEffectEvent, useRef } from "react";
import { useLocation, type MetaArgs } from "react-router";
import { track } from "../analytics";
import { ALL_CARDS } from "../b1/decks";
import { chooseWords } from "../b1/game";
import {
  currentGame,
  gameCard,
  guessLetter,
  lastWords,
  nextWord,
  startGame,
  useGame,
  withGuess,
  wordState,
} from "../b1/game-session";
import { GameResult } from "../components/game-result";
import { GameStart } from "../components/game-start";
import { GameWord } from "../components/game-word";
import { NewScreenGuard } from "../components/new-screen-guard";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { pageMeta } from "../lib/page-meta";
import { useProgress } from "../progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "game");
}

/** The start, the words, and the result, all at one address (D61). Saves nothing. */
export default function B1Game() {
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const round = useGame();
  const heading = useRef<HTMLHeadingElement>(null); // of a word or the result
  const end = useRef<HTMLParagraphElement>(null);
  const isWord = !!round && round.position < round.cardIds.length;
  const isEnd = isWord && !!wordState(round).end;

  // After a language switch in a running round, the focus goes back to the game, so
  // that the real keyboard goes on working. On a first load, there is no round.
  const focusWord = useEffectEvent(() => {
    if (isWord) heading.current?.focus({ preventScroll: true });
  });
  useEffect(() => focusWord(), [language]);

  function handleStart() {
    if (!progress) return;
    const cards = chooseWords(ALL_CARDS, progress.cards, lastWords(), Math.random);
    changeAndFocus(() => startGame(cards), heading, "top");
  }

  function handleGuess(letter: string) {
    const current = currentGame();
    const next = current && withGuess(current, letter);
    if (!next) return;
    if (wordState(next).end) changeAndFocus(() => guessLetter(letter), end, "nearest");
    else guessLetter(letter);

    const { cardIds: cards, position, guesses } = next;
    if (position === 0 && guesses[0].length === 1) track("word_game_started", {});
    if (position === cards.length - 1 && wordState(next).end) {
      track("word_game_completed", {
        cards,
        wrong: cards.filter((_, index) => wordState(next, index).end === "lost"),
      });
    }
  }

  function content() {
    if (!round) return <GameStart isReady={!!progress} onStart={handleStart} />;
    if (!isWord) {
      return (
        <GameResult
          round={round}
          language={language}
          headingRef={heading}
          onAgain={handleStart}
        />
      );
    }
    return (
      <GameWord
        // New for every word, so that nothing is left of the last one.
        key={round.position}
        card={gameCard(round.cardIds[round.position])}
        position={round.position}
        total={round.cardIds.length}
        guesses={round.guesses[round.position]}
        language={language}
        headingRef={heading}
        endRef={end}
        onGuess={handleGuess}
        onNext={() => changeAndFocus(nextWord, heading, "top")}
      />
    );
  }

  return (
    <NewScreenGuard
      screen={`${round?.position} ${isEnd}`}
      allowsQuickTaps={isWord && !isEnd}
    >
      {content()}
    </NewScreenGuard>
  );
}
