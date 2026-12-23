import type { Ref } from "react";
import { MIXED } from "../b1/card";
import type { CardSession } from "../b1/card-session";
import { sessionProgress } from "../b1/session-view";
import { useT } from "../i18n";
import { ButtonLink } from "./button-link";

export function FlashcardSummary({
  session,
  headingRef,
  onClose,
}: {
  session: CardSession;
  headingRef: Ref<HTMLHeadingElement>;
  onClose: () => void;
}) {
  const t = useT();

  return (
    <>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold outline-none"
      >
        {t("pages.deck.summary.heading")}
      </h2>
      <p className="mt-2 font-bold">
        {t("pages.deck.summary.cards", {
          number: sessionProgress(session).total,
        })}
      </p>
      <p className="mt-2">{t("pages.deck.summary.text")}</p>
      <div className="mt-3 flex flex-col sm:items-start">
        <ButtonLink page="cards">{t("pages.deck.toDecks")}</ButtonLink>
        {session.deckId !== MIXED && (
          <button
            type="button"
            onClick={onClose}
            className="mt-3 min-h-11 self-start text-left text-link underline underline-offset-4"
          >
            {t("pages.deck.summary.close")}
          </button>
        )}
      </div>
    </>
  );
}
