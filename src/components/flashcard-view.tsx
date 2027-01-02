import { useId, type ReactNode, type Ref } from "react";
import { useLocation } from "react-router";
import type { Card } from "../b1/card";
import { useT } from "../i18n";
import { languageFromPath, type Language } from "../i18n/language";
import { SoundError, Speaker } from "./speaker";

const EXAMPLES = { tr: "exampleTr", en: "exampleEn" } as const;

/** One card (D38, D63). The back also shows the German side. */
export function FlashcardView({
  card,
  deckTitle,
  progressId,
  isRepeat,
  flipped,
  onClick,
  headingRef,
  backRef,
}: {
  card: Card;
  deckTitle: string | undefined; // only in a mixed session
  progressId: string; // of the text above the card
  isRepeat: boolean; // the text above the card says it too, for screen readers
  flipped: boolean;
  onClick: () => void; // only an extra: the button below does the same
  headingRef: Ref<HTMLHeadingElement>; // to move focus to a new card (D35)
  backRef: Ref<HTMLHeadingElement>; // to move focus to the back
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const formsId = useId();
  const wordAudio = `cards/${card.id}-word`;

  return (
    // As high as the screen allows, so that the buttons stay in place.
    <article
      onClick={onClick}
      className={`flex flex-1 flex-col rounded-2xl border-2 border-line bg-card p-4 wrap-break-word low-wide:flex-row low-wide:gap-4 ${flipped ? "" : "cursor-pointer"}`}
    >
      <div className={`relative flex flex-col ${flipped ? "low-wide:flex-1" : "flex-1"}`}>
        <h2
          ref={headingRef}
          tabIndex={-1}
          aria-describedby={progressId}
          className="flex flex-1 flex-col outline-none"
        >
          {/* Room for the speaker, which is outside the heading and in the same place on both
              sides. */}
          <span className="mb-2 flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 pr-13 text-sm text-muted">
            {/* "Other" would say nothing. */}
            {card.pos !== "other" && (
              <span className="rounded-full border border-muted px-2">
                {t(`pages.deck.pos.${card.pos}`)}
              </span>
            )}
            {deckTitle && (
              <>
                {" "}
                <span className="min-w-0">{deckTitle}</span>
              </>
            )}
            {isRepeat && (
              <span aria-hidden="true" className="ml-auto">
                {t("pages.deck.repeat")}
              </span>
            )}
          </span>{" "}
          <GermanSide card={card} flipped={flipped} formsId={formsId} />
        </h2>
        <div className="absolute top-0 right-0">
          <Speaker
            name={wordAudio}
            text={[
              card.article ? `${card.article} ${card.de}` : card.de,
              ...(card.feminine ? [`die ${card.feminine}`] : []),
            ].join(", ")}
          />
        </div>
        <SoundError name={wordAudio} />
      </div>
      {flipped && (
        <div className="mt-3 border-t border-line pt-3 low-wide:mt-0 low-wide:flex-1 low-wide:border-t-0 low-wide:border-l low-wide:pt-0 low-wide:pl-4">
          <h3
            ref={backRef}
            tabIndex={-1}
            // The focus skips the past forms, which are new on the back.
            aria-describedby={card.forms && formsId}
            className="text-xl font-bold outline-none"
          >
            <span className="sr-only">{t("pages.deck.meaning")}:</span>{" "}
            <span lang={language}>{card[language]}</span>
          </h3>
          <Example
            name={`cards/${card.id}-example`}
            marked={card.exampleMarked}
            language={language}
          >
            {card[EXAMPLES[language]]}
          </Example>
          <Example
            name={`cards/${card.id}-second`}
            marked={card.second.marked}
            language={language}
          >
            {card.second[language]}
          </Example>
        </div>
      )}
    </article>
  );
}

/**
 * Only spans, because it is part of a heading. The past forms are only on the back,
 * with their German names.
 */
function GermanSide({
  card,
  flipped,
  formsId,
}: {
  card: Card;
  flipped: boolean;
  formsId: string; // for the past forms
}) {
  const t = useT();
  const { article, de, plural, only, feminine, forms } = card;
  const [preterite, perfect] = forms?.split(", ") ?? [];

  return (
    <span
      className={`flex flex-1 flex-col ${flipped ? "" : "justify-center text-center"}`}
    >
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
        <WordForms isTable={flipped}>
          <WordForm label={t("pages.deck.plural")}>{`die ${plural}`}</WordForm>
        </WordForms>
      )}
      {only && (
        <span className="mt-1 text-sm text-muted">
          {t(`pages.deck.only.${only}`)}
        </span>
      )}
      {flipped && forms && (
        <WordForms isTable id={formsId}>
          <WordForm label={<span lang="de">{t("pages.deck.forms.preterite")}</span>}>{preterite}</WordForm>{" "}
          <WordForm label={<span lang="de">{t("pages.deck.forms.perfect")}</span>}>{perfect}</WordForm>
        </WordForms>
      )}
    </span>
  );
}

function WordForms({
  isTable,
  id,
  children,
}: {
  isTable: boolean;
  id?: string;
  children: ReactNode;
}) {
  return (
    <span
      id={id}
      className={`mt-1 ${isTable ? "grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3" : ""}`}
    >
      {children}
    </span>
  );
}

/** Another German form of the word, after a small label. */
function WordForm({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <>
      <span className="text-sm text-muted">{label}</span>{" "}
      <span lang="de" className="hyphens-auto">
        {children}
      </span>
    </>
  );
}

/** The word of the card stands in square brackets and is shown in bold and gold (D44, D65). */
function Example({
  name,
  marked,
  language,
  children,
}: {
  name: string; // of the recording
  marked: string;
  language: Language;
  children: string; // the translation
}) {
  return (
    <>
      {/* With large text, the speaker moves below. */}
      <div className="mt-3 flex flex-wrap items-center gap-x-2">
        <div className="min-w-0 flex-[1_1_9rem]">
          <p lang="de">
            {/* split() with one capture group puts the marks at the odd positions. */}
            {marked.split(/\[([^\]]*)\]/).map((part, index) =>
              index % 2 === 1 ? (
                <b key={index} className="text-gold-ink">
                  {part}
                </b>
              ) : (
                part
              ),
            )}
          </p>
          <p lang={language} className="mt-0.5 text-sm text-muted">
            {children}
          </p>
        </div>
        <Speaker name={name} text={marked} />
      </div>
      <SoundError name={name} />
    </>
  );
}
