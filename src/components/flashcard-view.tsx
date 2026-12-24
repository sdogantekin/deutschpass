import type { ReactNode, Ref } from "react";
import { useLocation } from "react-router";
import type { Card } from "../b1/card";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";

const EXAMPLES = { tr: "exampleTr", en: "exampleEn" } as const;

/** One card (D38). The back also shows the German side. */
export function FlashcardView({
  card,
  deckTitle,
  progressId,
  practice,
  flipped,
  onClick,
  headingRef,
  backRef,
}: {
  card: Card;
  deckTitle: string | undefined; // only in a mixed session
  progressId: string; // of the text above the card
  practice: boolean; // then there is more text above the card
  flipped: boolean;
  onClick: () => void; // only an extra: the button below does the same
  headingRef: Ref<HTMLHeadingElement>; // to move focus to a new card (D35)
  backRef: Ref<HTMLHeadingElement>; // to move focus to the back
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    // The height of most backs, so that the buttons stay in place on a phone.
    // Only where they are always in view, as in flashcard-session.tsx.
    <article
      onClick={onClick}
      className={`flex ${practice ? "scroll-mt-24" : "scroll-mt-11"} scroll-mb-16 flex-col rounded-2xl border-2 border-line bg-card p-4 wrap-break-word [@media(min-height:30rem)]:@min-[15.5rem]:min-h-80 ${flipped ? "" : "cursor-pointer"}`}
    >
      {/* Starts at the top of the card, so that scrolling to it also shows the
          progress above the card. */}
      <h2
        ref={headingRef}
        tabIndex={-1}
        aria-describedby={progressId}
        className={`flex ${practice ? "scroll-mt-29" : "scroll-mt-16"} flex-col outline-none ${flipped ? "" : "flex-1"}`}
      >
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          <span className="rounded-full border border-muted px-2">
            {t(`pages.deck.pos.${card.pos}`)}
          </span>
          {deckTitle && (
            <>
              {" "}
              <span className="min-w-0">{deckTitle}</span>
            </>
          )}
        </span>{" "}
        <GermanSide card={card} />
      </h2>
      {flipped && (
        <div className="mt-3 border-t border-line pt-3">
          <h3
            ref={backRef}
            tabIndex={-1}
            className="scroll-mb-24 text-xl font-bold outline-none"
          >
            <span className="sr-only">{t("pages.deck.meaning")}:</span>{" "}
            <span lang={language}>{card[language]}</span>
          </h3>
          {card.forms && (
            <p className="mt-1">
              <WordForm label={t("pages.deck.past")}>{card.forms}</WordForm>
            </p>
          )}
          <p lang="de" className="mt-3">
            <Example>{card.exampleMarked}</Example>
          </p>
          <p lang={language} className="mt-1 text-sm text-muted">
            {card[EXAMPLES[language]]}
          </p>
          <p className="mt-3 text-xs text-muted">
            {card.status === "draft"
              ? t("question.draft.translation")
              : t("question.unofficial.translation")}
          </p>
        </div>
      )}
    </article>
  );
}

/** Only spans, because it is part of a heading. */
function GermanSide({ card }: { card: Card }) {
  const t = useT();
  const { article, de, plural, only, feminine } = card;

  return (
    <span className="flex flex-1 flex-col justify-center pt-2">
      <span
        lang="de"
        className="text-2xl font-bold hyphens-auto sm:text-3xl"
      >
        {article ? `${article} ${de}` : de}
      </span>{" "}
      {feminine && (
        <span
          lang="de"
          className="text-2xl font-bold hyphens-auto sm:text-3xl"
        >
          die {feminine}
        </span>
      )}{" "}
      {plural && (
        <span className="mt-1">
          <WordForm label={t("pages.deck.plural")}>{`die ${plural}`}</WordForm>
        </span>
      )}
      {only && (
        <span className="mt-1 text-sm text-muted">
          {t(`pages.deck.only.${only}`)}
        </span>
      )}
    </span>
  );
}

/** The word of the card stands in square brackets and is shown in bold (D44). */
function Example({ children }: { children: string }) {
  // split() with one capture group puts the marks at the odd positions.
  return children
    .split(/\[([^\]]*)\]/)
    .map((part, index) => (index % 2 === 1 ? <b key={index}>{part}</b> : part));
}

/** Another German form of the word, after a small label. */
function WordForm({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="mr-1 text-sm text-muted">{label}</span>{" "}
      <span lang="de" className="hyphens-auto">
        {children}
      </span>
    </>
  );
}
