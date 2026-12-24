import { Link, useLocation, type MetaArgs } from "react-router";
import { TIP_GROUPS } from "../b1/tip";
import { PageHeading } from "../components/page-heading";
import { PagePath } from "../components/page-path";
import { FACTS } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "tips");
}

export default function B1Tips() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const groups = TIP_GROUPS.map((group) => ({
    group,
    tips: FACTS.tips.filter((tip) => tip.group === group),
  })).filter(({ tips }) => tips.length > 0);

  return (
    <>
      <PagePath section="b1" />
      <PageHeading>{t("pages.tips.heading")}</PageHeading>
      <p className="mt-1 text-muted">{t("pages.tips.subtitle")}</p>
      {groups.map(({ group, tips }) => (
        <section key={group} className="mt-8">
          <h2 className="text-xl font-bold">{t(`pages.tips.groups.${group}`)}</h2>
          <ul className="mt-3 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card">
            {tips.map(({ slug, title, description }) => (
              <li key={slug} className="relative px-5 py-3 wrap-break-word">
                <h3 className="font-bold">
                  {/* The link covers the whole row, but its name is only the title. */}
                  <Link
                    to={`/${language}/b1/tips/${slug}`}
                    onClickCapture={ignoreSecondClick}
                    className="text-link underline underline-offset-4 after:absolute after:inset-0"
                  >
                    {title[language]}
                  </Link>
                </h3>
                <p className="mt-1">{description[language]}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
