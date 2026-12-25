import { useId, useRef, type ReactNode } from "react";
import { Link } from "react-router";
import { track } from "../analytics";
import { closeOldSession } from "../b1/card-session";
import type { Example, Tip } from "../b1/tip";
import { FACTS } from "../content-facts";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { ignoreSecondClick, opensHere } from "../lib/double-click";
import { CopyButton } from "./copy-button";
import { MarkedText } from "./marked-text";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";
import { Sign } from "./sign";
import { TipTable } from "./tip-table";

const BOX = "rounded-2xl border-2 border-line bg-card";
const LIST = `divide-y-2 divide-line ${BOX}`;
const LINK = "text-link underline underline-offset-4";
/** Behind the bold words, also where they wrap. */
const MARK = "rounded-sm box-decoration-clone px-0.5";

/** The page of a tip (D56). */
export function TipView({
  tip,
  language,
  startLabel,
  isDone,
  onStart,
}: {
  tip: Tip;
  language: Language;
  startLabel: ReactNode;
  isDone: boolean | null; // null: not known yet
  onStart: () => void;
}) {
  const t = useT();
  const { slug, title, trick, rules, mistake, phrases, decks } = tip;
  const phrasesRef = useRef<HTMLHeadingElement>(null);

  return (
    <div className="@container">
      <PagePath section="b1" page="tips" />
      <PageHeading>{title[language]}</PageHeading>
      <section className="dark-box mt-5 rounded-2xl p-5 wrap-break-word">
        <h2 className="font-bold text-link">{t("pages.tip.trick")}</h2>
        <p className="mt-2 text-xl">
          <MarkedText className="text-link">{trick[language]}</MarkedText>
        </p>
      </section>
      {phrases && (
        <a
          href="#phrases"
          onClick={(event) => {
            if (!opensHere(event)) return;
            // Without a new history entry, so that Back leaves the tip.
            event.preventDefault();
            changeAndFocus(() => {}, phrasesRef);
          }}
          className={`mt-2 inline-flex min-h-11 items-center gap-2 ${LINK}`}
        >
          {t("pages.tip.phrases")}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 fill-none stroke-current stroke-[2.5]"
          >
            <path d="M12 4v15M5 13l7 7 7-7" />
          </svg>
        </a>
      )}
      {rules.map((rule, index) => (
        <Rule key={index} rule={rule} language={language} />
      ))}
      <section className="mt-8 wrap-break-word">
        <h2 className="text-xl font-bold">{t("pages.tip.mistake")}</h2>
        <div className={`mt-3 p-4 sm:p-5 ${BOX}`}>
          <Sentence isRight={false}>{mistake.wrong}</Sentence>
          <div className="mt-4">
            <Sentence isRight>{mistake.right}</Sentence>
          </div>
          <p className="mt-4">
            <MarkedText>{mistake.why[language]}</MarkedText>
          </p>
        </div>
      </section>
      {phrases && (
        <section className="mt-8">
          <h2
            id="phrases"
            ref={phrasesRef}
            tabIndex={-1}
            className="scroll-mt-4 text-xl font-bold outline-none"
          >
            {t("pages.tip.phrases")}
          </h2>
          {phrases.map((group, index) => (
            <div key={index} className="mt-4">
              <h3 className="font-bold">
                <MarkedText>{group.title[language]}</MarkedText>
              </h3>
              <ul className={`mt-2 ${LIST}`}>
                {group.items.map((item) => (
                  <Phrase
                    key={item.de}
                    phrase={item}
                    language={language}
                    onCopied={() => track("phrase_copied", { slug })}
                  />
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      {decks && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">{t("pages.tip.decks")}</h2>
          <ul className={`mt-3 ${LIST}`}>
            {decks.map((id) => (
              <li key={id}>
                <Link
                  to={`/${language}/b1/cards/${id}`}
                  onClickCapture={ignoreSecondClick}
                  // An old report would hide the cards that are due now (D41).
                  onClick={closeOldSession}
                  className={`flex min-h-12 items-center px-5 py-2 font-bold focus-visible:-outline-offset-4 ${LINK}`}
                >
                  {FACTS.decks.find((deck) => deck.id === id)!.title[language]}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {/* Always in view on a phone, but not with large text. Hidden from users with saved progress until
          it is known whether the tip is done. Then nothing moves. */}
      <div className="sticky-bar mt-6 border-t border-line bg-page py-3 @max-[15.5rem]:static!">
        <div
          className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${isDone === null ? "until-known" : ""}`}
        >
          <button
            type="button"
            onClick={onStart}
            className="min-h-12 flex-auto rounded-xl border-2 border-link bg-link px-2 py-2 font-bold text-page sm:flex-none sm:px-6"
          >
            {startLabel}
          </button>
          {isDone && (
            <p className="flex items-center gap-2 font-bold text-correct">
              <Sign isRight />
              {t("pages.tip.done")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Rule({
  rule: { title, text, table, examples },
  language,
}: {
  rule: Tip["rules"][number];
  language: Language;
}) {
  const headingId = useId();

  return (
    <section className={`mt-5 wrap-break-word ${BOX}`}>
      <div className="p-4 sm:p-5">
        <h2 id={headingId} className="text-xl font-bold">
          <MarkedText>{title[language]}</MarkedText>
        </h2>
        <p className="mt-2">
          <MarkedText>{text[language]}</MarkedText>
        </p>
      </div>
      {table && (
        <TipTable table={table} language={language} labelledBy={headingId} />
      )}
      <ul className="space-y-4 border-t-2 border-line p-4 sm:p-5">
        {examples.map((example) => (
          <li key={example.de}>
            <p lang="de" className="text-lg">
              <MarkedText className={`bg-gold/25 ${MARK}`}>
                {example.de}
              </MarkedText>
            </p>
            <p className="text-muted">
              <MarkedText>{example[language]}</MarkedText>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Phrase({
  phrase,
  language,
  onCopied,
}: {
  phrase: Example;
  language: Language;
  onCopied: () => void;
}) {
  const textId = useId();

  return (
    <li className="flex flex-wrap items-center gap-x-2 py-3 pr-1 pl-4 sm:pr-3 sm:pl-5">
      {/* With large text, the button moves below. */}
      <div className="min-w-0 flex-[1_1_9rem] wrap-break-word">
        <p id={textId} lang="de" className="text-lg">
          {phrase.de}
        </p>
        <p className="mt-1 text-muted">{phrase[language]}</p>
      </div>
      <CopyButton textId={textId} text={phrase.de} onCopied={onCopied} />
    </li>
  );
}

/** The wrong or the right sentence of a typical mistake. */
function Sentence({
  isRight,
  children,
}: {
  isRight: boolean;
  children: string;
}) {
  const t = useT();

  return (
    <>
      <p
        className={`flex items-center gap-2 text-sm font-bold ${isRight ? "text-correct" : "text-wrong"}`}
      >
        <Sign isRight={isRight} />
        {t(isRight ? "pages.tip.right" : "pages.tip.wrong")}
      </p>
      <p lang="de" className="mt-1 text-lg">
        <MarkedText className={`${isRight ? "bg-correct/20" : "bg-wrong/20"} ${MARK}`}>
          {children}
        </MarkedText>
      </p>
    </>
  );
}
