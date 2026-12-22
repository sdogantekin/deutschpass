import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import {
  LANGUAGES,
  languageFromPath,
  saveLanguage,
  switchLanguagePath,
  type Language,
} from "../i18n/language";

export function LanguageSwitcher() {
  const t = useT();
  const { pathname } = useLocation();
  const current = languageFromPath(pathname);

  function handleClick(to: Language) {
    if (to === current) return;
    saveLanguage(to);
  }

  return (
    <nav aria-label={t("languageSwitcher.label")} className="flex gap-1">
      {LANGUAGES.map((language) => (
        <Link
          key={language}
          to={switchLanguagePath(pathname, language)}
          lang={language}
          hrefLang={language}
          aria-current={language === current ? "true" : undefined}
          onClick={() => handleClick(language)}
          className="flex min-h-11 items-center border-b-3 border-transparent px-2 text-muted hover:text-ink aria-[current]:border-link aria-[current]:font-bold aria-[current]:text-ink"
        >
          {t(`languageSwitcher.${language}`)}
        </Link>
      ))}
    </nav>
  );
}
