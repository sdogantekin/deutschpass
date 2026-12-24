import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { tilesOf, type Exercise } from "../b1/tip";
import {
  buildAnswer,
  endMarkOf,
  isRight,
  placedParts,
  shownParts,
} from "../b1/tip-answer";
import { useT } from "../i18n";
import { ExerciseBar, MAIN_BUTTON } from "./exercise-bar";
import { Sign } from "./sign";

const TILE = "min-h-12 min-w-12 rounded-xl border-2 px-3 text-lg";
const ROW = "flex flex-wrap items-center gap-2";
const GUARD_MS = 400;

type Build = Extract<Exercise, { kind: "build" }>;

/** Parts to put in order. After the answer, the user's sentence stays. */
export function ExerciseBuild({
  exercise,
  answer,
  onAnswer,
}: {
  exercise: Build;
  answer: string | undefined;
  onAnswer: (answer: string) => void;
}) {
  const t = useT();
  if (answer === undefined) {
    return <Builder exercise={exercise} onAnswer={onAnswer} />;
  }

  const right = isRight(exercise, answer);
  return (
    <div
      className={`relative mt-4 rounded-2xl border-2 p-2 ${right ? "border-correct" : "border-wrong"}`}
    >
      <p className={ROW}>
        <span className="sr-only">{t("pages.tip.exercise.sentence")}:</span>
        {shownParts(exercise, placedParts(answer)).map((part, index) => (
          <span key={index} lang="de" className={`${TILE} grid place-items-center border-line bg-card`}>
            <Part>{part}</Part>{" "}
          </span>
        ))}
        <EndMark>{endMarkOf(exercise)}</EndMark>
      </p>
      <span
        className={`absolute -top-3 -right-2 rounded-full border-2 bg-page p-0.5 ${right ? "border-correct text-correct" : "border-wrong text-wrong"}`}
      >
        <Sign isRight={right} />
      </span>
    </div>
  );
}

function Builder({
  exercise,
  onAnswer,
}: {
  exercise: Build;
  onAnswer: (answer: string) => void;
}) {
  const t = useT();
  const tiles = tilesOf(exercise.right);
  const [placed, setPlaced] = useState<number[]>([]); // indexes of tiles
  const [message, setMessage] = useState("");
  const pool = useRef<HTMLUListElement>(null);
  const check = useRef<HTMLButtonElement>(null);
  const placedAt = useRef(0);
  const isFull = placed.length === tiles.length;

  /** The sentence so far. */
  function shown(indexes: number[]) {
    return shownParts(exercise, indexes.map((tile) => tiles[tile]));
  }

  /**
   * The used button is gone, so the focus moves to the next thing to do. The page
   * scrolls to it only for the keyboard: nothing should move under a finger.
   */
  function focusTile({ detail }: MouseEvent, index?: number) {
    const selector = index === undefined ? "button" : `[data-tile="${index}"]`;
    const next = pool.current?.querySelector<HTMLElement>(selector) ?? check.current;
    next?.focus({ preventScroll: true });
    if (detail === 0) next?.scrollIntoView({ block: "nearest" });
  }

  function place(tile: number, event: MouseEvent) {
    placedAt.current = event.timeStamp;
    flushSync(() => {
      setPlaced([...placed, tile]);
      setMessage(
        t("pages.tip.exercise.placed", {
          word: shown([...placed, tile]).at(-1),
          number: placed.length + 1,
        }),
      );
    });
    focusTile(event);
  }

  function handleCheck(event: MouseEvent) {
    // With the last part, the bar can come up under the finger. Ignores a second tap.
    if (event.detail > 0 && event.timeStamp - placedAt.current < GUARD_MS) return;
    onAnswer(buildAnswer(placed.map((tile) => tiles[tile])));
  }

  function takeBack(tile: number, event: MouseEvent) {
    flushSync(() => {
      setPlaced(placed.filter((other) => other !== tile));
      setMessage(t("pages.tip.exercise.takenBack", { word: tiles[tile] }));
    });
    focusTile(event, tile);
  }

  return (
    <>
      {/* The hidden words keep the height that the sentence will need. */}
      <div className="mt-4 grid rounded-2xl border-2 border-line p-2">
        <div aria-hidden="true" className={`invisible col-start-1 row-start-1 ${ROW}`}>
          {tiles.map((tile, index) => (
            <span key={index} className={TILE}>
              {tile}
            </span>
          ))}
          <EndMark>{endMarkOf(exercise)}</EndMark>
        </div>
        <div className={`col-start-1 row-start-1 content-start ${ROW}`}>
          <ol aria-label={t("pages.tip.exercise.sentence")} className="contents">
            {placed.map((tile, index) => (
              <li key={tile}>
                <button
                  type="button"
                  onClick={(event) => takeBack(tile, event)}
                  className={`${TILE} cursor-pointer border-ink bg-card hover:ring-2 hover:ring-ink`}
                >
                  <span lang="de">
                    <Part>{shown(placed)[index]}</Part>
                  </span>{" "}
                  <span className="sr-only">
                    {t("pages.tip.exercise.place", { number: index + 1 })}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {tiles.slice(placed.length).map((_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="min-h-12 min-w-12 rounded-xl border-2 border-dashed border-muted"
            />
          ))}
          <EndMark>{endMarkOf(exercise)}</EndMark>
        </div>
      </div>
      <ul
        ref={pool}
        aria-label={t("pages.tip.exercise.words")}
        className={`mt-4 ${ROW}`}
      >
        {tiles.map((tile, index) =>
          // A placed part leaves its place empty, so that the others do not move.
          placed.includes(index) ? (
            <li key={index} aria-hidden="true" className={`${TILE} invisible`}>
              {tile}
            </li>
          ) : (
            <li key={index}>
              <button
                type="button"
                lang="de"
                data-tile={index}
                onClick={(event) => place(index, event)}
                className={`${TILE} cursor-pointer border-muted bg-card hover:border-ink hover:ring-2 hover:ring-ink`}
              >
                {tile}
              </button>
            </li>
          ),
        )}
      </ul>
      <p role="status" className="sr-only">
        {message}
      </p>
      <ExerciseBar isSticky={isFull}>
        <button
          ref={check}
          type="button"
          disabled={!isFull}
          onClick={handleCheck}
          className={MAIN_BUTTON}
        >
          {t("pages.tip.exercise.check")}
        </button>
      </ExerciseBar>
    </>
  );
}

/** A comma takes no room, so that no part moves when it comes or goes. */
function Part({ children }: { children: string }) {
  if (!children.endsWith(",")) return children;
  return (
    <span>
      {children.slice(0, -1)}
      <span aria-hidden="true" className="inline-block w-0">
        ,
      </span>
    </span>
  );
}

function EndMark({ children }: { children: string }) {
  return (
    <span lang="de" className="text-2xl font-bold">
      {children}
    </span>
  );
}
