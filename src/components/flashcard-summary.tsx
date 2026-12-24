import type { Ref } from "react";
import { PrefetchPageLinks, useLocation } from "react-router";
import { MIXED, type Card } from "../b1/card";
import type { CardSession } from "../b1/card-session";
import { newCardsLeft } from "../b1/daily";
import { ALL_CARDS } from "../b1/decks";
import { cardsForToday } from "../b1/selection";
import { nextStep, sessionReport } from "../b1/session-view";
import { deckStats } from "../b1/stats";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { addDays } from "../lib/day";
import type { Progress } from "../progress";
import { ButtonLink } from "./button-link";
import { offerText } from "./offer-text";
import { ProgressBar } from "./progress-bar";

/** The report after a session or a practice round, with exactly one next step (D41). */
export function FlashcardSummary({
  session,
  title,
  cards,
  progress,
  today,
  headingRef,
  onPractice,
  onMoreCards,
}: {
  session: CardSession; // finished
  title: string; // of the deck or of the mixed session
  cards: Card[]; // of the deck, or all cards
  progress: Progress;
  today: string;
  headingRef: Ref<HTMLHeadingElement>;
  onPractice: (cardIds: string[]) => void;
  onMoreCards: (newCount: number) => void;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const { practice } = session;
  const report = sessionReport(session);
  const offer = cardsForToday(ALL_CARDS, progress, today);
  // A round never leads to another one.
  const step = nextStep(practice ? 0 : report.hardIds.length, offer);
  // The goal is about new cards, so there can still be cards to repeat.
  const isDayDone =
    offer.due === 0 &&
    newCardsLeft(progress.cardDay, progress.newCardLimit, today) === 0;
  const dueTomorrow = deckStats(ALL_CARDS, progress.cards, addDays(today, 1)).due;
  const isOnlyNewTomorrow =
    step === "tomorrow" && dueTomorrow === 0 && offer.unseen > 0;

  return (
    <div className="@container wrap-break-word">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold outline-none"
      >
        {t(practice ? "pages.deck.practice.done" : "pages.deck.report.heading")}
      </h2>
      {/* A result, so it is here, whatever the next step is. */}
      {isDayDone && !practice && (
        <p className="mt-1 font-bold">{t("pages.b1.done")}</p>
      )}
      {practice ? (
        <p className="mt-1">
          {t("pages.deck.practice.words", { count: report.cards })}
        </p>
      ) : (
        <SessionResult
          report={report}
          isMixed={session.deckId === MIXED}
          title={title}
          cards={cards}
          progress={progress}
          today={today}
        />
      )}
      {/* With cards left for today, the number would be true only without them. */}
      {step !== "more_cards" && !isOnlyNewTomorrow && (
        <p className="mt-4">
          {t(
            practice && dueTomorrow > 0
              ? "pages.deck.practice.tomorrow"
              : "pages.deck.report.tomorrow",
            { count: dueTomorrow },
          )}
        </p>
      )}
      {/* After a round, the number of cards says enough. */}
      {step === "tomorrow" && !(practice && dueTomorrow > 0) && (
        <p className={`font-bold ${isOnlyNewTomorrow ? "mt-4" : "mt-2"}`}>
          {isOnlyNewTomorrow
            ? t("pages.deck.report.onlyNewTomorrow")
            : t(
                offer.unseen > 0
                  ? "pages.deck.report.comeBack"
                  : "dailyGoal.allStarted",
              )}
        </p>
      )}
      {step === "more_cards" && (
        <>
          <p className="mt-4">
            {t("pages.deck.report.moreCards", { cards: offerText(t, offer) })}
          </p>
          <PrefetchPageLinks page={`/${language}/b1/mixed`} />
        </>
      )}
      {step !== "tomorrow" && (
        // Always in view on a phone, also with a long list of words.
        <div className="sticky-bar mt-4 border-t border-line bg-page py-3">
          <button
            type="button"
            onClick={() =>
              step === "practice"
                ? onPractice(report.hardIds)
                : onMoreCards(offer.fresh)
            }
            className="min-h-12 w-full rounded-xl border-2 border-link bg-link px-6 py-2 font-bold text-page sm:w-auto"
          >
            {step === "practice"
              ? t("pages.deck.practice.start", { count: report.hardIds.length })
              : t("pages.deck.report.toMixed")}
          </button>
        </div>
      )}
      <ButtonLink page="b1" quiet>
        {t("pages.deck.toDecks")}
      </ButtonLink>
    </div>
  );
}

function SessionResult({
  report,
  isMixed,
  title,
  cards,
  progress,
  today,
}: {
  report: ReturnType<typeof sessionReport>;
  isMixed: boolean;
  title: string;
  cards: Card[];
  progress: Progress;
  today: string;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const total = cards.length;
  const started = total - cardsForToday(cards, progress, today).unseen;
  const hardCards = report.hardIds.flatMap(
    (id) => cards.find((card) => card.id === id) ?? [],
  );

  return (
    <>
      <p className="mt-1 text-muted">
        {t("pages.deck.report.cards", { deck: title, count: report.cards })}
      </p>
      {/* One below the other with large text. No word is broken. */}
      <dl className="mt-3 grid gap-2 @min-[17rem]:grid-cols-[repeat(3,minmax(min-content,1fr))]">
        {(["remembered", "hard", "again"] as const).map((result) => (
          <div
            key={result}
            className="flex flex-col-reverse justify-end rounded-xl border-2 border-line bg-card px-1 py-2 text-center"
          >
            <dt className="text-sm">{t(`pages.deck.report.${result}`)}</dt>
            <dd className="text-2xl font-bold">{report[result]}</dd>
          </div>
        ))}
      </dl>
      {hardCards.length > 0 && (
        <>
          <h3 className="mt-4 text-lg font-bold">
            {t("pages.deck.report.hardWords")}
          </h3>
          <ul className="mt-1 divide-y divide-line">
            {hardCards.map((card) => (
              <li key={card.id} className="py-1.5">
                <span lang="de" className="font-bold hyphens-auto">
                  {card.article ? `${card.article} ${card.de}` : card.de}
                </span>
                {": "}
                <span lang={language}>{card[language]}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4">
        {t(
          isMixed
            ? "pages.deck.report.startedInAll"
            : "pages.deck.report.startedInDeck",
          { number: started, total },
        )}
      </p>
      <ProgressBar value={started} max={total} />
    </>
  );
}
