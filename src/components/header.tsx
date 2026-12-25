import { Link } from "react-router";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { LanguageSwitcher } from "./language-switcher";

export function Header({ language }: { language: Language }) {
  const t = useT();

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
        <Link
          to={`/${language}`}
          className="flex min-h-11 items-center gap-[min(0.5rem,3vw)] text-lg font-bold"
        >
          <span aria-hidden="true" className="flex gap-0.5">
            <span className="size-2 rounded-full bg-ink" />
            <span className="size-2 rounded-full bg-red" />
            <span className="size-2 rounded-full bg-gold" />
          </span>
          {t("appName")}
        </Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
