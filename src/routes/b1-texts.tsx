import { Link, useLocation, type MetaArgs } from "react-router";
import { TEXT_KINDS } from "../b1/text";
import { endTextSession } from "../b1/text-session";
import { PageHeading } from "../components/page-heading";
import { PagePath } from "../components/page-path";
import { LineIcon, LISTEN } from "../components/speaker";
import { FACTS } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { pageMeta } from "../lib/page-meta";

const ICONS = {
  read: "M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5zM12 6.5V20",
  listen: LISTEN,
};

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "texts");
}

/** All texts to read and to listen to (D82). */
export default function B1Texts() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <>
      <PagePath section="b1" />
      <PageHeading>{t("pages.texts.heading")}</PageHeading>
      <p className="mt-1 text-muted">{t("pages.texts.subtitle")}</p>
      {TEXT_KINDS.map((kind) => (
        <section key={kind} className="mt-8">
          <h2 className="text-xl font-bold">{t(`pages.texts.kinds.${kind}`)}</h2>
          <ul className="mt-3 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card [&>:first-child_a]:after:rounded-t-[0.875rem] [&>:last-child_a]:after:rounded-b-[0.875rem]">
            {FACTS.texts
              .filter((text) => text.kind === kind)
              .map(({ slug, title }) => (
                <li key={slug} className="relative flex items-center gap-4 px-5 py-3">
                  <span className="shrink-0 rounded-xl bg-link/10 p-2 text-link">
                    <LineIcon path={ICONS[kind]} />
                  </span>
                  <h3 className="min-w-0 font-bold wrap-break-word">
                    {/* The link covers the whole row, but its name is only the title. */}
                    <Link
                      to={`/${language}/b1/texts/${slug}`}
                      onClickCapture={ignoreSecondClick}
                      // The text comes first, not its questions or an old result.
                      onClick={endTextSession}
                      className="text-link underline underline-offset-4 after:absolute after:inset-0"
                    >
                      {title[language]}
                    </Link>
                  </h3>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
