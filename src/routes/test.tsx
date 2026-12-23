import { Link, useLocation, type MetaArgs } from "react-router";
import { ContentLanguageChoice } from "../components/content-language-choice";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { QuestionCounts } from "../components/question-counts";
import { RunningExamNote } from "../components/running-exam-note";
import { StateChoice } from "../components/state-choice";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

// Review becomes a link when its page exists (M1-18).
const MODES = ["study", "practice", "exam"] as const;
const COMING_MODES = ["review"] as const;

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "test");
}

export default function Test() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <>
      <PageHeading>
        <MarkGerman>{t("pages.test.heading")}</MarkGerman>
      </PageHeading>
      <p className="mt-3 text-lg text-muted">{t("pages.test.intro")}</p>
      <div className="mt-8 space-y-8">
        <StateChoice />
        <ContentLanguageChoice />
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-bold">
          {t("pages.test.questions.heading")}
        </h2>
        <div className="mt-3 min-h-14">
          <QuestionCounts />
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-bold">{t("pages.test.modes.heading")}</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {MODES.map((mode) => (
            <li key={mode}>
              <Link
                to={`/${language}/test/${mode}`}
                className="block h-full rounded-2xl border-2 border-line bg-card p-5 hover:border-link"
              >
                <h3 className="text-lg font-bold text-link underline underline-offset-4">
                  {t(`pages.test.modes.${mode}.name`)}
                </h3>
                <p className="mt-3">{t(`pages.test.modes.${mode}.text`)}</p>
                {mode === "exam" && <RunningExamNote />}
              </Link>
            </li>
          ))}
          {COMING_MODES.map((mode) => (
            <li
              key={mode}
              className="flex flex-col items-start rounded-2xl border-2 border-line bg-card p-5"
            >
              <h3 className="text-lg font-bold">
                {t(`pages.test.modes.${mode}.name`)}
              </h3>
              <p className="mt-3 rounded-full border border-muted px-3 py-1 text-sm text-muted">
                {t("comingSoon")}
              </p>
              <p className="mt-3">{t(`pages.test.modes.${mode}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
