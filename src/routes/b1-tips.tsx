import { Link, useLocation, type MetaArgs } from "react-router";
import { TIP_GROUPS } from "../b1/tip";
import { tipProgress } from "../b1/tip-progress";
import { leaveTipExercises } from "../b1/tip-session";
import { MarkedText } from "../components/marked-text";
import { PageHeading } from "../components/page-heading";
import { PagePath } from "../components/page-path";
import { ProgressBar } from "../components/progress-bar";
import { Sign } from "../components/sign";
import { FACTS } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { pageMeta } from "../lib/page-meta";
import { useProgress } from "../progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "tips");
}

export default function B1Tips() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const done = useProgress()?.progress.tips;
  const { number, total } = tipProgress(done);
  const groups = TIP_GROUPS.map((group) => ({
    group,
    tips: FACTS.tips.filter((tip) => tip.group === group),
  })).filter(({ tips }) => tips.length > 0);

  return (
    <>
      <PagePath section="b1" />
      <PageHeading>{t("pages.tips.heading")}</PageHeading>
      {/* Its height depends on the progress. See "until-known" in app.css. */}
      <div className={done ? "" : "until-known"}>
        {number > 0 ? (
          <div className="mt-2 max-w-md">
            <p>{t("pages.tips.done", { number, total })}</p>
            <ProgressBar value={number} max={total} />
          </div>
        ) : (
          <p className="mt-1 text-muted">{t("pages.tips.subtitle")}</p>
        )}
        {groups.map(({ group, tips }) => (
          <section key={group} className="mt-8">
            <h2 className="text-xl font-bold">{t(`pages.tips.groups.${group}`)}</h2>
            <ul className="mt-3 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card [&>:first-child_a]:after:rounded-t-[0.875rem] [&>:last-child_a]:after:rounded-b-[0.875rem]">
              {tips.map(({ slug, title, description }) => (
                <li key={slug} className="relative px-5 py-3 wrap-break-word">
                  <div className="flex items-center justify-between gap-x-4">
                    <h3 className="min-w-0 font-bold">
                      {/* The link covers the whole row, but its name is only the title. */}
                      <Link
                        to={`/${language}/b1/lessons/${slug}`}
                        onClickCapture={ignoreSecondClick}
                        // The tip comes first, not the exercises or an old result.
                        onClick={leaveTipExercises}
                        className="text-link underline underline-offset-4 after:absolute after:inset-0"
                      >
                        {title[language]}
                      </Link>
                    </h3>
                    {done?.[slug] && (
                      <p className="shrink-0 text-correct">
                        <Sign isRight />
                        <span className="sr-only">{t("pages.tip.done")}</span>
                      </p>
                    )}
                  </div>
                  <p className="mt-1">
                    <MarkedText>{description[language]}</MarkedText>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
