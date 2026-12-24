import { useLocation, useNavigate } from "react-router";
import { MIXED } from "../b1/card";
import { useCardSession } from "../b1/card-session";
import { EXTRA_NEW_CARDS } from "../b1/daily";
import { ALL_CARDS, DECKS } from "../b1/decks";
import { cardsForToday, MAX_DUE, mixDecks, todayBar } from "../b1/selection";
import { startSession } from "../b1/start-session";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { offerText } from "./offer-text";
import { ProgressBar } from "./progress-bar";

/** The cards of today from all decks, with one button to practice them (D40, D49). */
export function MixedCards() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const navigate = useNavigate();
  const session = useCardSession(MIXED);
  const progress = useProgress()?.progress;
  const today = useToday();

  const offer =
    progress && today ? cardsForToday(ALL_CARDS, progress, today) : null;
  const bar = progress && today ? todayBar(ALL_CARDS, progress, today) : null;
  // The button ends a practice round, so that it never hides due cards (D41).
  const isRunning =
    session !== null &&
    !session.practice &&
    session.position < session.cardIds.length;
  const isDone = offer !== null && offer.due + offer.fresh === 0;
  const extra = isDone ? Math.min(EXTRA_NEW_CARDS, offer.unseen) : 0;

  function handleClick() {
    if (!progress || !today || !offer) return;
    const started =
      isRunning ||
      startSession(
        MIXED,
        mixDecks(DECKS, progress.cards),
        progress,
        today,
        isDone ? EXTRA_NEW_CARDS : offer.fresh,
      );
    if (started) void navigate(`/${language}/b1/mixed`);
  }

  // About the day, not about a running session, so that it fits the bar.
  function status(): string {
    if (!offer || !bar) return "…";
    if (!isDone) {
      const cards = offerText(t, offer);
      // Before the first card, the same numbers explain the total.
      return bar.done > 0 ? t("pages.b1.left", { cards }) : cards;
    }
    if (extra > 0) return t("pages.b1.done");
    return t(bar.done > 0 ? "pages.deck.done.heading" : "pages.b1.nothingDue");
  }

  function buttonText(): string {
    if (isRunning) return t("pages.b1.continue");
    if (extra > 0) return t("pages.deck.done.more", { count: extra });
    return t("pages.deck.start");
  }

  return (
    <section className="rounded-2xl border-2 border-line bg-card p-5 wrap-break-word">
      <h2 className="text-xl font-bold">{t("pages.mixed.heading")}</h2>
      {/* No cards at all: all are started and none is due, or the goal was reached
          before the days were counted (D43). */}
      {bar?.total !== 0 && (
        <>
          <p className="mt-1 text-lg font-bold">
            {bar && bar.done > 0
              ? t("pages.b1.todayDone", { number: bar.done, total: bar.total })
              : t("pages.b1.today", { count: bar?.total ?? 0, number: bar?.total ?? "…" })}
          </p>
          <ProgressBar value={bar?.done ?? 0} max={bar?.total ?? 1} />
        </>
      )}
      <p className="mt-2">{status()}</p>
      {!isRunning && offer && offer.due > MAX_DUE && (
        <p className="mt-1">{t("pages.deck.maxDue", { number: MAX_DUE })}</p>
      )}
      {(isRunning || !isDone || extra > 0) && (
        // The only filled button, because it is the main thing to do here.
        <button
          type="button"
          disabled={!offer}
          onClickCapture={ignoreSecondClick}
          onClick={handleClick}
          className="mt-4 min-h-12 w-full rounded-xl border-2 border-link bg-link px-4 py-2 font-bold text-page sm:w-auto sm:px-6"
        >
          {buttonText()}
        </button>
      )}
    </section>
  );
}
