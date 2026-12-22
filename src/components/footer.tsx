import { Link } from "react-router";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";

const PAGES = ["about", "impressum", "datenschutz"] as const;

export function Footer({ language }: { language: Language }) {
  const t = useT();

  return (
    <footer className="border-t border-line text-sm text-muted">
      <div className="mx-auto w-full max-w-3xl space-y-3 px-4 py-6">
        <p>{t("footer.independence")}</p>
        <p>{t("footer.translations")}</p>
        <nav aria-label={t("footer.linksLabel")}>
          <ul className="flex flex-wrap gap-x-6">
            {PAGES.map((page) => (
              <li key={page}>
                <Link
                  to={`/${language}/${page}`}
                  className="flex min-h-11 items-center text-link underline underline-offset-4"
                >
                  {t(`pages.${page}.heading`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
