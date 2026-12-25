import { useEffect, type ReactNode } from "react";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router";
import "./app.css";
import { BilingualPage } from "./components/bilingual-page";
import { Footer } from "./components/footer";
import { Header } from "./components/header";
import { useT } from "./i18n";
import { languageFromPath } from "./i18n/language";
import { hasMenu } from "./lib/menu";
import { keepSavedData, startOffline } from "./lib/offline";
import { fallbackMeta } from "./lib/page-meta";
import { useStartRequestExpiry } from "./lib/start-request";
import { usePageFocus } from "./lib/use-page-focus";
import { usePendingLinks } from "./lib/use-pending-links";
import { useVisitStarted } from "./lib/visit";
import { useProgress } from "./progress";
import { isReturning } from "./progress/progress";
import { MARK_SAVED_PROGRESS } from "./progress/storage";

// Only for 404.html. Every page has its own.
export const meta = fallbackMeta;

export function Layout({ children }: { children: ReactNode }) {
  const language = languageFromPath(useLocation().pathname) ?? "en";

  // 404.html is built once for all URLs, so its lang can be wrong until this runs (D10).
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <html lang={language} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <script dangerouslySetInnerHTML={{ __html: MARK_SAVED_PROGRESS }} />
        <Meta />
        <Links />
        {/* The colors of the page in app.css. */}
        <meta name="theme-color" content="#fdfcf9" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#1b1a18" media="(prefers-color-scheme: dark)" />
        {/* In 404.html, the language can be wrong. */}
        <link rel="manifest" href={`/${language}.webmanifest`} suppressHydrationWarning />
        <link rel="icon" href="/icons/tab.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body className="bg-page text-ink">
        {children}
        <Background />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** What the app does without showing anything (D69). */
function Background() {
  const progress = useProgress()?.progress;
  const hasProgress = !!progress && isReturning(progress);

  useEffect(startOffline, []);
  useEffect(() => {
    if (hasProgress) keepSavedData();
  }, [hasProgress]);

  return null;
}

// Shown only from 404.html, before the app knows the URL (D10).
export function HydrateFallback() {
  return <BilingualPage page="notFound" />;
}

export default function Root() {
  usePageFocus();
  usePendingLinks();
  useStartRequestExpiry();
  useVisitStarted();
  const t = useT();
  const { pathname } = useLocation();
  const language = languageFromPath(pathname);

  if (!language) return <Outlet />;
  const withMenu = hasMenu(pathname);

  return (
    <div className={`flex min-h-dvh flex-col ${withMenu ? "with-menu" : ""}`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-page focus:px-4 focus:py-3 focus:underline"
      >
        {t("skipLink")}
      </a>
      {/* The cards fill the first screen, up to the size of a large phone (D51).
          Before and after them too, so that the footer does not move while the
          progress is loading. */}
      <div className="flex flex-1 flex-col has-[.first-screen]:min-h-dvh sm:has-[.first-screen]:min-h-[min(100dvh,38rem)]">
        <Header language={language} withMenu={withMenu} />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 outline-none has-[.card-session]:flex has-[.card-session]:flex-col has-[.card-session]:pt-1 has-[.card-session]:pb-0"
        >
          <Outlet />
        </main>
      </div>
      <Footer languages={[language]} />
    </div>
  );
}
