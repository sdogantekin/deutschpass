import { Link, useLocation, type MetaArgs } from "react-router";
import { BackLink } from "../components/back-link";
import { ContentLanguageChoice } from "../components/content-language-choice";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { RunningExamNote } from "../components/running-exam-note";
import { StateChoice } from "../components/state-choice";
import { TestProgress } from "../components/test-progress";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

const MODES = ["study", "practice", "exam", "review"] as const;

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "test");
}

export default function Test() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <>
      <BackLink to="home" />
      <PageHeading>
        <MarkGerman>{t("pages.test.heading")}</MarkGerman>
      </PageHeading>
      <p className="mt-3 text-lg text-muted">{t("pages.test.intro")}</p>
      <div className="mt-8 space-y-8">
        <StateChoice />
        <ContentLanguageChoice />
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-bold">{t("pages.test.modes.heading")}</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {MODES.map((mode) => (
            <li key={mode}>
              <Link
                to={`/${language}/test/${mode}`}
                className="block h-full rounded-2xl border-2 border-line bg-card p-5 wrap-anywhere hover:border-link"
              >
                <h3 className="text-lg font-bold text-link underline underline-offset-4">
                  {t(`pages.test.modes.${mode}.name`)}
                </h3>
                <p className="mt-3">{t(`pages.test.modes.${mode}.text`)}</p>
                {mode === "exam" && <RunningExamNote />}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <TestProgress />
    </>
  );
}
