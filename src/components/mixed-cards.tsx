import { useLocation, useNavigate } from "react-router";
import { MIXED } from "../b1/card";
import { useCardSession } from "../b1/card-session";
import { EXTRA_NEW_CARDS } from "../b1/daily";
import { ALL_CARDS, DECKS } from "../b1/decks";
import { cardsForToday, MAX_DUE, mixDecks } from "../b1/selection";
import { sessionProgress } from "../b1/session-view";
import { startSession } from "../b1/start-session";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

/** The cards of today from all decks, with one button to practice them (D40). */
export function MixedCards() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const navigate = useNavigate();
  const session = useCardSession(MIXED);
  const progress = useProgress()?.progress;
  const today = useToday();

  const offer =
    progress && today ? cardsForToday(ALL_CARDS, progress, today) : null;
  const isRunning =
    session !== null && session.position < session.cardIds.length;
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

  function status(): string {
    if (!offer) return "…";
    if (isRunning) {
      const { finished, total } = sessionProgress(session);
      return t("pages.deck.finished", { number: finished, total });
    }
    if (isDone) {
      return t(extra > 0 ? "pages.deck.done.goalHeading" : "pages.b1.nothingDue");
    }
    return [
      ...(offer.due > 0 ? [t("pages.cards.mixed.due", { number: offer.due })] : []),
      ...(offer.fresh > 0 ? [t("pages.cards.mixed.new", { count: offer.fresh })] : []),
    ].join(", ");
  }

  function buttonText(): string {
    if (isRunning) return t("pages.cards.mixed.continue");
    if (extra > 0) return t("pages.deck.done.more", { count: extra });
    return t("pages.cards.mixed.start");
  }

  return (
    <section className="rounded-2xl border-2 border-line bg-card p-4 wrap-break-word">
      <h2 className="text-xl font-bold">{t("pages.cards.mixed.heading")}</h2>
      <p className="mt-1 text-lg">{status()}</p>
      {!isRunning && offer && offer.due > MAX_DUE && (
        <p className="mt-1">{t("pages.deck.maxDue", { number: MAX_DUE })}</p>
      )}
      {(isRunning || !isDone || extra > 0) && (
        <>
          <p className="mt-1 text-sm text-muted">{t("pages.cards.mixed.text")}</p>
          {/* The only filled button, because it is the main thing to do here. */}
          <button
            type="button"
            disabled={!offer}
            onClick={handleClick}
            className="mt-3 min-h-12 w-full rounded-xl border-2 border-link bg-link px-6 py-2 font-bold text-page sm:w-auto"
          >
            {buttonText()}
          </button>
        </>
      )}
      {/* Below the button, so that the button is in view on a small phone. */}
      {!isRunning && extra > 0 && (
        <p className="mt-3">{t("pages.deck.done.goal")}</p>
      )}
    </section>
  );
}
