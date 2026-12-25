import { Link } from "react-router";
import { getT } from "../i18n";
import type { Language } from "../i18n/language";
import { MarkGerman } from "./mark-german";

const PAGES = ["about", "impressum", "datenschutz"] as const;

/** With more than one language on a page without a language. */
export function Footer({ languages }: { languages: readonly Language[] }) {
  return (
    <footer className="border-t border-line text-sm text-muted">
      {languages.map((language) => (
        <FooterTexts key={language} language={language} />
      ))}
    </footer>
  );
}

function FooterTexts({ language }: { language: Language }) {
  const t = getT(language);

  return (
    <div lang={language} className="mx-auto w-full max-w-3xl space-y-3 px-4 py-6">
      <p>{t("disclaimers.independence")}</p>
      <nav aria-label={t("footer.linksLabel")}>
        <ul className="flex flex-wrap gap-x-6">
          {PAGES.map((page) => (
            <li key={page}>
              <Link
                to={`/${language}/${page}`}
                className="flex min-h-11 items-center text-link underline underline-offset-4"
              >
                {/* One flex item, so the spaces around German words stay. */}
                <span>
                  <MarkGerman>{t(`pages.${page}.heading`)}</MarkGerman>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
