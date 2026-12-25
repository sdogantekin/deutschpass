import type { Ref } from "react";
import { Link } from "react-router";
import type { Tip } from "../b1/tip";
import { isRight, praiseFor } from "../b1/tip-answer";
import { nextTip } from "../b1/tip-progress";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { Celebration } from "./celebration";
import { MainLink } from "./main-link";
import { NextLesson } from "./next-lesson";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";
import { Sign } from "./sign";

const QUIET =
  "inline-flex min-h-11 cursor-pointer items-center text-link underline underline-offset-4";

/** After the last exercise, with one main thing to do next (D56). */
export function TipResult({
  tip,
  answers,
  language,
  done,
  headingRef,
  onAgain,
  onBack,
}: {
  tip: Tip;
  answers: string[];
  language: Language;
  done: Record<string, string>; // the tips that are done
  headingRef: Ref<HTMLHeadingElement>;
  onAgain: () => void;
  onBack: () => void;
}) {
  const t = useT();
  const signs = tip.exercises.map((exercise, index) =>
    isRight(exercise, answers[index]),
  );
  const total = signs.length;
  const number = signs.filter(Boolean).length;
  const next = nextTip(done, tip);
  const praise = praiseFor(tip, answers);
  const isFew = praise === "few";

  return (
    <div className="wrap-break-word">
      <PagePath section="b1" page="tips" />
      <PageHeading>{tip.title[language]}</PageHeading>
      <div className="dark-box relative mt-5 rounded-2xl p-5 text-center">
        <Celebration occasion={`lesson ${tip.slug}`} />
        {/* The heading says the same. */}
        <div aria-hidden="true" className="flex flex-wrap justify-center gap-2">
          {signs.map((right, index) => (
            <span
              key={index}
              className={`rounded-full border-2 p-1.5 ${right ? "border-link bg-link text-page" : "border-muted text-muted"}`}
            >
              <Sign isRight={right} />
            </span>
          ))}
        </div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 text-3xl font-bold outline-none"
        >
          {t("pages.tip.result.score", { number, total })}
        </h2>
        <p className="mt-1 text-lg">{t(`pages.tip.result.${praise}`)}</p>
      </div>
      {!next && !isFew && (
        <p className="mt-5 text-center font-bold">{t("pages.tip.result.allDone")}</p>
      )}
      {isFew ? (
        <button
          type="button"
          onClick={onBack}
          className="mt-5 min-h-12 w-full cursor-pointer rounded-xl border-2 border-link bg-link px-6 py-2 font-bold text-page"
        >
          {t("pages.tip.result.toRules")}
        </button>
      ) : (
        <div className="mt-5 text-center">
          {next ? (
            <NextLesson tip={next} />
          ) : (
            <MainLink to="lessons">{t("pages.tip.result.toList")}</MainLink>
          )}
        </div>
      )}
      <div className="mt-3 flex flex-wrap justify-center gap-x-8">
        <button type="button" onClick={onAgain} className={QUIET}>
          {t("pages.tip.result.again")}
        </button>
        {isFew ? (
          <Link
            to={`/${language}/b1/lessons${next ? `/${next.slug}` : ""}`}
            onClickCapture={ignoreSecondClick}
            className={QUIET}
          >
            {t(next ? "pages.tips.next" : "pages.tip.result.toList")}
          </Link>
        ) : (
          <button type="button" onClick={onBack} className={QUIET}>
            {t("pages.tip.back")}
          </button>
        )}
      </div>
    </div>
  );
}
