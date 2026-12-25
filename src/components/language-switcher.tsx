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
    <nav aria-label={t("languageSwitcher.label")} className="-mr-2 flex items-center">
      {LANGUAGES.map((language) => (
        <Link
          key={language}
          to={switchLanguagePath(pathname, language)}
          lang={language}
          hrefLang={language}
          aria-current={language === current ? "true" : undefined}
          onClick={() => handleClick(language)}
          className="group relative grid min-h-11 min-w-11 place-items-center not-first:before:absolute not-first:before:left-0 not-first:before:h-6 not-first:before:border-l not-first:before:border-line"
        >
          {/* Both parts are the name: what speech input sees, and the word. */}
          <span className="rounded-lg border-2 border-transparent px-1.5 text-sm font-bold text-muted group-hover:text-ink group-aria-[current]:border-ink group-aria-[current]:bg-ink group-aria-[current]:text-page forced-colors:border-[Canvas] forced-colors:group-aria-[current]:forced-color-adjust-none forced-colors:group-aria-[current]:border-[Highlight] forced-colors:group-aria-[current]:bg-[Highlight] forced-colors:group-aria-[current]:text-[HighlightText]">
            {language.toUpperCase()}
          </span>{" "}
          <span className="sr-only">{t(`languageSwitcher.${language}`)}</span>
        </Link>
      ))}
    </nav>
  );
}
