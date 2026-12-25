import { Link, useLocation, useNavigation } from "react-router";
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
  const { pathname } = useLocation();
  const current = currentTab(pathname);
  // On a slow connection, a tapped tab looks current before its page is there.
  const shown = currentTab(useNavigation().location?.pathname ?? pathname);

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
          // On narrow phones, the third name needs a little room beside the long one.
          <li key={tab} className="tabs-bottom:nth-2:z-1 tabs-bottom:max-[23rem]:nth-3:translate-x-1 tabs-bottom:flex tabs-bottom:justify-center">
            <Link
              to={`/${language}${TABS[tab]}`}
              aria-current={tab === current ? "page" : undefined}
              data-shown={tab === shown || undefined}
              onClickCapture={ignoreSecondClick}
              onClick={() => handleClick(tab)}
              // A line marks the current tab too, not only its color. At the bottom, a
              // long name makes its link wider than the tab, equally on both sides and in
              // front of the next tab. It breaks only with wider letter spacing.
              className="group relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center text-xs font-bold text-muted after:absolute after:inset-x-1 tabs-bottom:after:inset-x-3 after:bottom-0 after:border-link hover:text-ink data-shown:text-link data-shown:after:border-b-3 tabs-bottom:min-h-(--menu-height) tabs-bottom:min-w-full tabs-bottom:shrink-0 tabs-bottom:pb-1 tabs-bottom:outline-none tabs-bottom:max-[22.5rem]:text-[0.6875rem]/4 tabs-bottom:max-[22.5rem]:tracking-[-0.01em] tabs-bottom:after:top-0 tabs-bottom:after:bottom-auto tabs-row:min-h-11 tabs-row:flex-row tabs-row:gap-1 tabs-row:px-1.5 tabs-row:text-sm tabs-row:after:inset-x-1.5"
            >
              {/* At the bottom, the focus ring is here, so that it does not cross the
                  long name of the next tab. */}
              <span className="contents tabs-bottom:flex tabs-bottom:flex-col tabs-bottom:items-center tabs-bottom:gap-0.5 tabs-bottom:rounded-sm tabs-bottom:px-0.5 tabs-bottom:outline-link tabs-bottom:group-focus-visible:outline-3">
                <SectionIcon name={tab} className="hidden size-6 tabs-bottom:block tabs-row-tall:block tabs-row-tall:size-5" />
                <span className="tabs-bottom:max-w-[calc(min(25vw,8rem)+1rem)]">{t(`menu.${tab}`)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
