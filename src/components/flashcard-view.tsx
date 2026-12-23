import type { Ref } from "react";
import { useLocation } from "react-router";
import type { Card } from "../b1/card";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { MarkGerman } from "./mark-german";

const EXAMPLES = { tr: "exampleTr", en: "exampleEn" } as const;

/** One card. The back also shows the German side, which stays in place. */
export function FlashcardView({
  card,
  label,
  flipped,
  headingRef,
  backRef,
}: {
  card: Card;
  label: string; // how far the session is
  flipped: boolean;
  headingRef: Ref<HTMLHeadingElement>; // to move focus to a new card (D35)
  backRef: Ref<HTMLHeadingElement>; // to move focus to the back
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    // The height of most backs, so that the buttons stay in place on a phone.
    // Only where they are always in view. See "sticky-bar" in app.css.
    <article className="wrap-break-word [@media(min-height:30rem)]:min-h-72">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 outline-none"
      >
        <span className="mb-2 block text-muted">{label}</span>{" "}
        <GermanSide card={card} />
      </h2>
      {flipped && (
        <div className="mt-4 border-t border-line pt-4">
          <h3
            ref={backRef}
            tabIndex={-1}
            className="scroll-mb-24 text-xl font-bold outline-none"
          >
            <span className="block text-base font-normal text-muted">
              {t("pages.deck.meaning")}
            </span>{" "}
            <span lang={language}>{card[language]}</span>
          </h3>
          {card.forms && (
            <p className="mt-3">
              <MarkGerman>{t("pages.deck.forms")}</MarkGerman>: <span lang="de">{card.forms}</span>
            </p>
          )}
          <p lang="de" className="mt-3">
            {card.exampleDe}
          </p>
          <p lang={language} className="mt-1 text-muted">
            {card[EXAMPLES[language]]}
          </p>
          <p className="mt-3 text-sm text-muted">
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
    <>
      <span lang="de" className="block text-2xl font-bold hyphens-auto">
        {article ? `${article} ${de}` : de}
        {plural && (
          <>
            , {/* The article moves to the next line together with its noun. */}
            <span className="inline-block">die {plural}</span>
          </>
        )}
      </span>
      {only && (
        <>
          {" "}
          <span className="block text-muted">{t(`pages.deck.only.${only}`)}</span>
        </>
      )}
      {feminine && (
        <>
          {" "}
          <span className="mt-1 block text-xl">
            <span className="text-base text-muted">
              {t("pages.deck.feminine")}:
            </span>{" "}
            <span lang="de" className="hyphens-auto">
              die {feminine}
            </span>
          </span>
        </>
      )}
    </>
  );
}
