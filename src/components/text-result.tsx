import { useState, type ReactNode, type Ref } from "react";
import { Link } from "react-router";
import { praiseOf } from "../b1/praise";
import { rightOption, type B1Text, type Word } from "../b1/text";
import { nextText, wordsOf } from "../b1/texts";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { MAIN_BUTTON } from "./exercise-bar";
import { GermanText, Proof } from "./german-text";
import { ListenBox } from "./listen-box";
import { MainLink } from "./main-link";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";
import { ScoreBox } from "./score-box";
import { Sign } from "./sign";
import type { Slow } from "./text-start";
import { Toggle } from "./toggle";

const QUIET =
  "inline-flex min-h-11 cursor-pointer items-center text-link underline underline-offset-4";
const LIST = "space-y-3 rounded-2xl border-2 border-line bg-card p-5";

/** After the last question: the score, the whole text, and its words. */
export function TextResult({
  text,
  answers,
  language,
  slow,
  headingRef,
  onAgain,
}: {
  text: B1Text;
  answers: string[];
  language: Language;
  slow: Slow;
  headingRef: Ref<HTMLHeadingElement>;
  onAgain: () => void;
}) {
  const t = useT();
  const [isTranslated, setTranslated] = useState(false);
  const signs = text.questions.map((question, index) => rightOption(question) === answers[index]);
  const praise = praiseOf(signs.filter(Boolean).length, signs.length);
  const isFew = praise === "few";
  const next = nextText(text);
  const isListening = text.kind === "listen";
  const again = t("pages.tip.result.again");

  return (
    <div className="wrap-break-word">
      <PagePath section="b1" page="texts" />
      <PageHeading>{text.title[language]}</PageHeading>
      <ScoreBox
        signs={signs}
        praise={t(isFew ? "pages.text.few" : `pages.tip.result.${praise}`)}
        headingRef={headingRef}
      />
      <div className="mt-5 text-center">
        {isFew ? (
          <button type="button" onClick={onAgain} className={MAIN_BUTTON}>
            {again}
          </button>
        ) : (
          <MainLink to={next ? `b1/texts/${next.slug}` : "texts"}>
            {t(next ? "pages.text.next" : "pages.texts.toList")}
          </MainLink>
        )}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-x-8">
        {!isFew && (
          <button type="button" onClick={onAgain} className={QUIET}>
            {again}
          </button>
        )}
        {isFew && next && (
          <TextLink to={`/${language}/b1/texts/${next.slug}`}>{t("pages.text.next")}</TextLink>
        )}
        {(isFew || next) && (
          <TextLink to={`/${language}/b1/texts`}>{t("pages.texts.toList")}</TextLink>
        )}
      </div>
      <Part heading={t("pages.text.text")}>
        {isListening && <ListenBox {...slow} slug={text.slug} />}
        <Toggle
          label={t("question.showTranslation")}
          checked={isTranslated}
          onChange={setTranslated}
        />
        <GermanText text={text} language={isTranslated ? language : undefined} />
      </Part>
      {isListening && (
        <Part heading={t("pages.text.answers")}>
          <ul className={`mt-3 ${LIST}`}>
            {text.questions.map((question) => (
              <li key={question.id}>
                <p lang="de" className="font-bold">
                  {question.de}
                </p>
                <p className="mt-1 flex items-center gap-2">
                  <span className="text-correct">
                    <Sign isRight />
                  </span>
                  <span lang="de">{rightOption(question)}</span>
                </p>
                <Proof>{question.proof}</Proof>
              </li>
            ))}
          </ul>
        </Part>
      )}
      <Part heading={t("pages.text.words")}>
        <ul className={`mt-3 ${LIST}`}>
          {wordsOf(text).map((word) => (
            <WordEntry key={word.de} word={word} language={language} />
          ))}
        </ul>
      </Part>
    </div>
  );
}

function TextLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} onClickCapture={ignoreSecondClick} className={QUIET}>
      {children}
    </Link>
  );
}

function Part({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold">{heading}</h2>
      {children}
    </section>
  );
}

function WordEntry({
  word: { article, de, plural, forms, ...word },
  language,
}: {
  word: Word;
  language: Language;
}) {
  const more = plural ? `die ${plural}` : forms;

  return (
    <li>
      <p lang="de" className="font-bold">
        {article ? `${article} ${de}` : de}
      </p>
      {more && (
        <p lang="de" className="text-muted">
          {more}
        </p>
      )}
      <p>{word[language]}</p>
    </li>
  );
}
