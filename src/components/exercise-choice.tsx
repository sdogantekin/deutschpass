import { useT } from "../i18n";
import { Sign } from "./sign";

const OPTION =
  "relative block min-h-12 w-full rounded-xl border-2 bg-card py-2.5 pr-11 pl-4 text-left";

/** German answers to choose from. The first tap is the answer. */
export function ExerciseChoice({
  options,
  right,
  answer,
  onAnswer,
}: {
  options: string[];
  right: string;
  answer: string | undefined;
  // By key: with the keyboard or a screen reader.
  onAnswer: (answer: string, isByKey: boolean) => void;
}) {
  const t = useT();

  return (
    <ul className="mt-4 space-y-2">
      {options.map((option) => {
        if (answer === undefined) {
          return (
            <li key={option}>
              <button
                type="button"
                lang="de"
                onClick={({ detail }) => onAnswer(option, detail === 0)}
                className={`${OPTION} cursor-pointer border-muted hover:border-ink hover:ring-2 hover:ring-ink`}
              >
                {option}
              </button>
            </li>
          );
        }
        const isRight = option === right;
        const isMarked = isRight || option === answer;
        const color = isRight ? "border-correct" : "border-wrong";
        return (
          <li
            key={option}
            className={`${OPTION} ${isMarked ? `font-bold ${color}` : "border-line text-muted"}`}
          >
            <span lang="de">{option}</span>
            {isMarked && (
              <span
                className={`absolute inset-y-0 right-3 grid place-items-center ${isRight ? "text-correct" : "text-wrong"}`}
              >
                <Sign isRight={isRight} />
                <span className="sr-only">
                  {t(isRight ? "pages.tip.right" : "pages.tip.wrong")}
                </span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
