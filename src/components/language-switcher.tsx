import { Link, useLocation } from "react-router";
import { track } from "../analytics";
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
    if (!current || to === current) return;
    saveLanguage(to);
    track(
      "ui_language_changed",
      to === "tr" ? { from: "en", to } : { from: "tr", to },
    );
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
          className="flex min-h-11 items-center px-2 pb-0.75 text-muted hover:text-ink aria-[current]:border-b-3 aria-[current]:border-link aria-[current]:pb-0 aria-[current]:font-bold aria-[current]:text-ink"
        >
          {t(`languageSwitcher.${language}`)}
        </Link>
      ))}
    </nav>
  );
}
