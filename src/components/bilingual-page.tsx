import { Link } from "react-router";
import { getT } from "../i18n";
import { LANGUAGES } from "../i18n/language";
import { Footer } from "./footer";
import { MarkGerman } from "./mark-german";
import { PageHeading } from "./page-heading";

/** For URLs without a language: the same message in every language, outside the app shell. */
export function BilingualPage({
  page,
}: {
  page: "languageRedirect" | "notFound";
}) {
  return (
    // app.css hides the choice from returning users: "/" leads them on, for example at
    // each start of the installed app (D70).
    <div className={page === "languageRedirect" ? "until-progress" : ""}>
      <main className="mx-auto w-full max-w-3xl space-y-8 px-4 py-8">
        <PageHeading>{getT("en")("appName")}</PageHeading>
        {LANGUAGES.map((language) => {
          const t = getT(language);
          return (
            <section key={language} lang={language}>
              <h2 className="text-xl font-bold">{t(`pages.${page}.heading`)}</h2>
              <p className="mt-2">
                <MarkGerman>{t(`pages.${page}.text`)}</MarkGerman>
              </p>
              <Link
                to={`/${language}`}
                className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
              >
                {t(`pages.${page}.link`)}
              </Link>
            </section>
          );
        })}
      </main>
      <Footer languages={LANGUAGES} />
    </div>
  );
}
