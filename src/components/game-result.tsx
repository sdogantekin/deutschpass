import type { Ref } from "react";
import { gameCard, wordState, type GameRound } from "../b1/game-session";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";
import { Sign } from "./sign";

/** After the last word: how it went, "Play again", and the words of the round. */
export function GameResult({
  round,
  language,
  headingRef,
  onAgain,
}: {
  round: GameRound;
  language: Language;
  headingRef: Ref<HTMLHeadingElement>;
  onAgain: () => void;
}) {
  const t = useT();
  const words = round.cardIds.map((id, index) => ({
    card: gameCard(id),
    isSolved: wordState(round, index).end === "solved",
  }));
  const total = words.length;
  const number = words.filter(({ isSolved }) => isSolved).length;
  const praise = number === total ? "all" : number > total / 2 ? "most" : "few";

  return (
    <div className="wrap-break-word">
      <PagePath section="b1" />
      <PageHeading>{t("pages.game.heading")}</PageHeading>
      <div className="dark-box mt-5 rounded-2xl p-5 text-center">
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-bold outline-none">
          {t("pages.game.score", { number, total })}
        </h2>
        <p className="mt-1 text-lg text-balance">{t(`pages.game.${praise}`)}</p>
        <button
          type="button"
          onClick={onAgain}
          className="mt-4 min-h-12 w-full cursor-pointer rounded-xl border-2 border-link bg-link px-6 py-2 font-bold text-page sm:w-auto"
        >
          {t("pages.game.again")}
        </button>
      </div>
      <ul className="mt-5 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card">
        {words.map(({ card, isSolved }) => (
          <li key={card.id} className="flex items-center gap-4 px-5 py-3">
            <span className={isSolved ? "text-correct" : "text-wrong"}>
              <Sign isRight={isSolved} />
              <span className="sr-only">
                {t(isSolved ? "pages.tip.right" : "pages.tip.wrong")}
              </span>
            </span>
            <div className="min-w-0">
              <p lang="de" className="font-bold">
                {card.article ? `${card.article} ${card.de}` : card.de}
              </p>
              <p className="text-muted">{card[language]}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
