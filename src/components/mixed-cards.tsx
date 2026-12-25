import { useState } from "react";
import { useLocation, useNavigate, useNavigation } from "react-router";
import { MIXED } from "../b1/card";
import { useCardSession } from "../b1/card-session";
import { EXTRA_NEW_CARDS } from "../b1/daily";
import { cardsForToday, MAX_DUE, mixDecks, todayBar } from "../b1/selection";
import { startSession } from "../b1/start-session";
import { CARD_IDS, FACTS } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { extraCards, todayText } from "./offer-text";
import { ProgressBar } from "./progress-bar";

/** The cards of today from all decks, with one button to practice them (D40, D49). */
export function MixedCards() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const navigate = useNavigate();
  const path = `/${language}/b1/mixed`;
  // On a slow connection, the page can take seconds.
  const isLoading = useNavigation().location?.pathname === path;
  const [wasRunning, setWasRunning] = useState(false);
  const session = useCardSession(MIXED);
  const progress = useProgress()?.progress;
  const today = useToday();

  const offer =
    progress && today ? cardsForToday(CARD_IDS, progress, today) : null;
  const bar = progress && today ? todayBar(CARD_IDS, progress, today) : null;
  // The button ends a practice round, so that it never hides due cards (D41).
  const hasSession =
    session !== null &&
    !session.practice &&
    session.position < session.cardIds.length;
  // The click starts a session, but until the page is there, nothing else changes.
  const isRunning = isLoading ? wasRunning : hasSession;
  const isDone = offer !== null && offer.due + offer.fresh === 0;
  const extra = offer ? extraCards(offer) : 0;
  // One line says it all (D53).
  const isOnlyNew =
    !!offer && offer.due === 0 && offer.fresh > 0 && bar?.done === 0;

  function handleClick() {
    if (!progress || !today || !offer || isLoading) return;
    setWasRunning(isRunning);
    const started =
      isRunning ||
      startSession(
        MIXED,
        mixDecks(FACTS.decks, progress.cards),
        progress,
        today,
        isDone ? EXTRA_NEW_CARDS : offer.fresh,
      );
    if (started) void navigate(path);
  }

  function buttonText(): string {
    if (isRunning) return t("pages.b1.continue");
    if (extra > 0) return t("pages.deck.done.more", { count: extra });
    // As on the home page, once a card is done today.
    return t(bar && bar.done > 0 ? "pages.b1.continue" : "start");
  }

  function todayLine(): string {
    if (isOnlyNew) return t("pages.b1.todayNew", { count: offer.fresh });
    if (bar && bar.done > 0) {
      return t("pages.b1.todayDone", { number: bar.done, total: bar.total });
    }
    return t("pages.b1.today", { count: bar?.total ?? 0, number: bar?.total ?? "…" });
  }

  return (
    <section className="rounded-2xl border-2 border-line bg-card p-5 wrap-break-word">
      <h2 className="text-xl font-bold">{t("pages.mixed.heading")}</h2>
      {/* No cards at all: all are started and none is due, or the goal was reached
          before the days were counted (D43). */}
      {bar?.total !== 0 && (
        <>
          <p className="mt-1 text-lg font-bold">
            {todayLine()}
          </p>
          {/* Not empty: from the first card of the day on (D53). */}
          {bar && bar.done > 0 && <ProgressBar value={bar.done} max={bar.total} />}
        </>
      )}
      {/* About the day, not about a running session, so that it fits the bar. */}
      {offer && bar && !isOnlyNew && (
        <p className="mt-2">{todayText(t, offer, bar.done)}</p>
      )}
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
          // The hidden second text keeps the size: there is room for both.
          data-other={isLoading ? buttonText() : t("loading")}
          className="mt-4 inline-grid min-h-12 w-full place-items-center rounded-xl border-2 border-link bg-link px-4 py-2 font-bold text-page *:[grid-area:1/1] after:invisible after:[grid-area:1/1] after:content-[attr(data-other)] sm:w-auto sm:px-6"
        >
          <span>{isLoading ? t("loading") : buttonText()}</span>
        </button>
      )}
    </section>
  );
}
