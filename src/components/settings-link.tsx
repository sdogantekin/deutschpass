import { Link, useLocation } from "react-router";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";

/** To the test home, where the state and the content language are chosen. */
export function SettingsLink({ onlyLanguage }: { onlyLanguage?: boolean }) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  return (
    <Link
      to={`/${language}/test`}
      className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
    >
      {t(onlyLanguage ? "question.languageSettings" : "question.settings")}
    </Link>
  );
}
