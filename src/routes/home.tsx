import { Link, useLocation, type MetaArgs } from "react-router";
import { track } from "../analytics";
import { HomeProgress } from "../components/home-progress";
import { MarkGerman } from "../components/mark-german";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

const CARDS = [
  { page: "test", module: "citizenship_test" },
  { page: "b1", module: "b1" },
] as const;

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "home");
}

export default function Home() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <>
      <PageHeading>{t("pages.home.heading")}</PageHeading>
      <p className="mt-3 text-lg text-muted">{t("pages.home.intro")}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {CARDS.map(({ page, module }) => (
          <li key={page}>
            <Link
              to={`/${language}/${page}`}
              onClick={() => track("module_selected", { module })}
              className="flex h-full sm:min-h-44 flex-col items-start rounded-2xl border-2 border-line bg-card p-5 hover:border-link"
            >
              <h2 className="text-xl font-bold wrap-anywhere text-link underline underline-offset-4">
                <MarkGerman>{t(`pages.${page}.heading`)}</MarkGerman>
              </h2>
              {page === "b1" && (
                <p className="mt-3 rounded-full border border-muted px-3 py-1 text-sm text-muted">
                  {t("comingSoon")}
                </p>
              )}
              <p className="mt-3">{t(`pages.home.cards.${page}`)}</p>
            </Link>
          </li>
        ))}
      </ul>
      {/* Below the cards, so that they do not move when it appears. */}
      <HomeProgress />
    </>
  );
}
