import { Link, useLocation } from "react-router";
import { track } from "../analytics";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { ignoreSecondClick } from "../lib/double-click";
import { currentTab, TABS, type Tab } from "../lib/menu";
import { SectionIcon } from "./section-icon";

/**
 * The four main pages (D65). One <nav> for all sizes, see "tabs-bottom" and
 * "tabs-row" in app.css: at the bottom of a phone, else in the header. With very
 * large text, it is a part of the header that scrolls away.
 */
export function Menu({ language }: { language: Language }) {
  const t = useT();
  const current = currentTab(useLocation().pathname);

  function handleClick(tab: Tab) {
    if (tab === current || tab === "home") return;
    track(
      "module_selected",
      tab === "progress"
        ? { module: "progress", source: "menu" }
        : { module: tab === "test" ? "citizenship_test" : "b1", source: "menu" },
    );
  }

  return (
    <nav
      aria-label={t("menu.label")}
      className="order-last -mx-2 basis-full md:mx-0 md:order-none md:basis-auto tabs-bottom:fixed tabs-bottom:mx-0 tabs-bottom:inset-x-0 tabs-bottom:bottom-0 tabs-bottom:z-20 tabs-bottom:border-t tabs-bottom:border-line tabs-bottom:bg-page tabs-bottom:pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-[auto_auto] tabs-bottom:mx-auto tabs-bottom:max-w-lg tabs-bottom:grid-cols-4 tabs-row:flex tabs-row:justify-between">
        {(Object.keys(TABS) as Tab[]).map((tab) => (
          <li key={tab}>
            <Link
              to={`/${language}${TABS[tab]}`}
              aria-current={tab === current ? "page" : undefined}
              onClickCapture={ignoreSecondClick}
              onClick={() => handleClick(tab)}
              // A line marks the current tab too, not only its color.
              className="relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center text-xs font-bold text-muted after:absolute after:inset-x-1 tabs-bottom:after:inset-x-3 after:bottom-0 after:border-link hover:text-ink aria-[current]:text-link aria-[current]:after:border-b-3 tabs-bottom:min-h-(--menu-height) tabs-bottom:justify-start tabs-bottom:px-0 tabs-bottom:after:top-0 tabs-bottom:after:bottom-auto tabs-row:min-h-11 tabs-row:flex-row tabs-row:gap-1 tabs-row:px-1.5 tabs-row:text-sm tabs-row:after:inset-x-1.5"
            >
              <SectionIcon name={tab} className="hidden size-6 tabs-bottom:block tabs-row-tall:block tabs-row-tall:size-5" />
              <span>{t(`menu.${tab}`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
