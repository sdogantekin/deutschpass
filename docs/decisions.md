# Decisions

Format for each entry: Context, Decision, Consequences, Date.

## D1: HTML is generated at build time

- Context: Tips pages must be indexable, and this is costly to add later.
- Decision: Use React Router prerendering instead of a browser-only app.
- Consequences: The site stays static. Code that runs at build time cannot use browser APIs such as `localStorage`.
- Date: 2026-12-22 (decided by the human)

## D2: Language in the URL

- Context: TR and EN pages should both be indexable.
- Decision: Pages live under `/tr/...` and `/en/...`.
- Consequences: The routes in `requirements.md` section 3 get a language prefix.
- Date: 2026-12-22 (decided by the human)

## D3: Default UI language

- Context: First-time visitors have no saved choice.
- Decision: Turkish if the browser language is Turkish, otherwise English. A saved choice wins.
- Consequences: `/` needs language detection in the browser.
- Date: 2026-12-22 (decided by the human)

## D4: PostHog package is added at M4

- Context: Analytics stay off until launch.
- Decision: M0 contains only the typed `track()` wrapper.
- Consequences: No analytics dependency before M4.
- Date: 2026-12-22 (decided by the human)

## D5: D1/D7 return rate is dropped for v1

- Context: Cookieless, in-memory analytics cannot recognize returning visitors.
- Decision: Drop the metric and keep the privacy setup.
- Consequences: `product-analyst` updates `docs/tracking-plan.md` in M0-04.
- Date: 2026-12-22 (decided by the human)

## D6: Public GitHub repository

- Context: CI needs a GitHub repository.
- Decision: Public repo named `deutschpass`.
- Consequences: Everything pushed is public, including git history. The BAMF reuse terms must be checked before the question catalog is pushed in M1.
- Date: 2026-12-22 (decided by the human)

## D7: Vercel for the preview

- Context: The owner already uses Vercel for all projects.
- Decision: Host the preview on Vercel.
- Consequences: The production host and domain are still open. Each deploy needs human approval until agreed otherwise.
- Date: 2026-12-22 (decided by the human)

## D8: README split

- Context: `README.md` holds the owner's guide, but a developer README is required.
- Decision: Move the guide to `docs/factory-guide.md`.
- Consequences: `README.md` becomes the developer README in M0-02.
- Date: 2026-12-22 (decided by the human)

## D9: Folder structure

- Context: Content must be editable without touching code. React Router framework mode expects an app folder (default `app/`).
- Decision: Set `appDirectory: "src"`. Create folders only when their first file exists.

  ```
  content/                  data only, no code (from M1): citizenship/, b1/decks/, b1/tips/
  public/                   favicon, later images/questions/
  scripts/                  content parsing and validation (from M1)
  src/
    root.tsx                html document, app shell (header, main, footer)
    routes.ts               route config
    app.css                 Tailwind entry and theme colors
    routes/                 one file per page: language-redirect, home, test, b1, about,
                            impressum, datenschutz, not-found
    components/             shared UI: header, footer, language-switcher, ...
    i18n/                   see D11
    lib/                    small shared helpers, for example page-meta.ts
    analytics/              see D14
  tests/                    all tests, mirroring src/ (tests/i18n/language.test.ts)
  react-router.config.ts  vite.config.ts  vitest.config.ts  eslint.config.js
  tsconfig.json  vercel.json  .nvmrc  .env.example
  ```

- Consequences: `qa-tester` owns `tests/`, apart from tests a developer adds with a feature. Feature logic (exam engine, SRS) gets its own folder under `src/` in its milestone. UI strings are code and live in `src/i18n`, not in `content/`. Imports are relative, with no path aliases. Add `.react-router/` (generated types) to `.gitignore` and to the ESLint ignores.
- Date: 2026-12-22 (architect)

## D10: Routing, prerendering, and not-found

- Context: Implements D1 to D3 with static files only.
- Decision:
  - **Config:** `react-router.config.ts` has `appDirectory: "src"`, `ssr: false`, `prerender: true` (all static routes). Output is `build/client`.
  - **Routes:** `routes.ts` has an index route (`language-redirect`), then the same page list for each language with `prefix("tr", ...)` and `prefix("en", ...)`, then a top-level `*`. Each language list also ends with `*`. Both `*` routes use `not-found.tsx`. Use fixed prefixes, not a `:lang` parameter, so `/foo` can never match as a language. Route files used twice need unique ids, for example `{ id: "tr-about" }`.
  - **Prerendered in M0 (13):** `/`, and under both `/tr` and `/en`: the home page, `/test`, `/b1`, `/about`, `/impressum`, `/datenschutz`.
  - **Shell:** Header, main, and footer live in the default component of `root.tsx`, not in a language layout route. The header then stays mounted when the language changes, and the switcher keeps keyboard focus. If the URL has no language, `root.tsx` renders only the page, without the shell.
  - **`/`:** A small bilingual page with links to `/tr` and `/en`, which also works without JavaScript. After hydration, an effect calls `navigate("/<lang>", { replace: true })`. The language is the saved choice, else `tr` if `navigator.language` starts with `tr`, else `en`. In-app links to home use `/tr` or `/en`, never `/`.
  - **Unprefixed paths** such as `/about` are not found. There are no redirects, because no such URL was ever published.
  - **Not found:** With `/` prerendered, the build also writes `__spa-fallback.html`, a shell that can hydrate on any URL. The build script copies it to `build/client/404.html`, which Vercel serves with status 404. `HydrateFallback` in `root.tsx` shows a bilingual not-found message with links to `/tr` and `/en`. After hydration, `not-found.tsx` shows the URL's language inside the shell, or the bilingual message if the URL has none. Never copy another prerendered page to `404.html`: it would not match the URL when it hydrates.
  - **Vercel:** `vercel.json` sets `framework: null`, `buildCommand: "npm run build"`, `outputDirectory: "build/client"`, `trailingSlash: false`, and `cleanUrls: true` (M0-10), which redirects `/tr/index.html` to `/tr`; both were tested on a live preview, including status 404. Do not add a catch-all rewrite, because it would turn 404s into 200s.
  - **`<html lang>`:** The root `Layout` sets it from the URL path, with `en` when there is none. Because `404.html` is built once for all URLs, `<html>` also has `suppressHydrationWarning`, and an effect sets `document.documentElement.lang`.
  - **Title and description:** Every page exports `meta` and calls one helper, `pageMeta(location.pathname, page)`, which reads both texts from the locale files. The root `meta` is only the app name, used by the fallback. Canonical, hreflang, sitemap, and Open Graph tags wait for M4, because they need the final domain.
  - **Trailing slash (M0-11):** `location.pathname` is `/tr/about/` during prerendering but `/tr/about` in the browser. Rendering a value taken from the raw path causes a hydration error (React 418). `normalizePath(pathname)` in `src/lib/path.ts` strips the trailing slash, except for `/`. `languageFromPath`, `switchLanguagePath`, and `pageMeta` call it on their input, so callers can pass `location.pathname` as it is. The switcher's `aria-current` compares languages from `languageFromPath`, not paths. Any other code that compares or renders the path must call `normalizePath` first.
  - **Focus after navigation (M0-06):** `usePageFocus()` in `root.tsx` moves focus to the `h1` when the page changes, but not on first load, on the redirect from `/`, or on a language switch. Every page must use `PageHeading` for its `h1`, because a plain `<h1>` cannot receive focus.
- Consequences: Pages must render without browser APIs; use those only in effects and event handlers. Route `loader`s run at build time and are allowed only on prerendered routes. A route that later uses a hydrating `clientLoader` needs its own `HydrateFallback`, or the not-found message would flash. `/b1/tips/:slug` (M3) needs `prerender` to become a function that adds the slugs. With React Router 8, `build/server` stays after the build; it is git-ignored and outside `outputDirectory`, so it is not deployed. If a `meta` function needs loader data, it uses `loaderData`, because v8 removed `data`. `frontend-dev` confirmed on v8: the config options, `prefix()` with reused route files, the `__spa-fallback.html` name, the fallback in `404.html`, `meta` receiving `location`, `*` routes being skipped in prerendering, and focus staying on the switcher.
- Date: 2026-12-22 (architect), revised 2026-12-22 (M0-11)

## D11: i18n

- Context: The URL decides the language. A global "current language" can leak between pages during prerendering and cause hydration mismatches.
- Decision: Use `i18next` alone, without `react-i18next` or a language detector.
  - `src/i18n/locales/tr.json` and `en.json`: one namespace, nested keys grouped by page or component.
  - `src/i18n/language.ts`: `type Language = "tr" | "en"`, `languageFromPath(pathname): Language | undefined`, `switchLanguagePath(pathname, to)`, `detectLanguage(saved, browserLanguage)`, and reading and saving the choice. All but the last are pure functions.
  - `src/i18n/index.ts`: one i18next instance with both files imported directly. `getT(lang)` returns `i18n.getFixedT(lang)`. The hook `useT()` calls it with the language from `useLocation()`, with `en` as the fallback. Never call `changeLanguage`. Keys are typed from `en.json`. To verify on i18next 27 in M0-03 (revised 2026-12-22, M0-11): `init` with imported resources is ready synchronously, `getFixedT(lang)` works without `changeLanguage`, and typed keys work with TypeScript 6. If one fails, report it before working around it.
  - **URL and saved choice:** The URL alone decides the language of the page shown. The saved choice is read only on `/`, and written only when the user uses the switcher. Opening an `/en` link does not change it.
  - **Storage:** `localStorage` key `deutschpass.uiLanguage`, value `tr` or `en`. Any other value counts as no choice. Reads and writes are wrapped in try/catch.
  - **Switcher:** Two links to the same page in each language, with `lang`, `hreflang`, and `aria-current` on the active one. A click on the other language saves the choice and calls `track()`.
- Consequences: The first browser render always equals the prerendered HTML, because both depend only on the URL after `normalizePath` (D10). The fallback shell behind `404.html` is the one exception (D10). Both languages ship in the bundle, which is fine for UI strings. There is no `<Trans>` component; add `react-i18next` only if texts with inline markup need it. The M1 storage layer can leave this key as it is.
- Date: 2026-12-22 (architect)

## D12: Packages

- Context: Keep the list minimal. Node is 26.15.1. `frontend-dev` installed and checked the versions below, except the two marked "M0-03".
- Decision: Use these versions. Do not use `--force` or `--legacy-peer-deps`.

  | Package | Version | Reason |
  |---------|---------|--------|
  | `react`, `react-dom` | 19.3.1 | UI |
  | `react-router` | 8.5.5 | Routing |
  | `@react-router/node` | 8.5.5 | Selects the Node renderer for the build; imported by the generated server file |
  | `isbot` | 5.2.6 | Imported by the generated server file |
  | `i18next` | 27 (M0-03) | UI strings (D11) |
  | `@react-router/dev` (dev) | 8.5.5 | Vite plugin, build, prerendering, route types |
  | `vite` (dev) | 8.4.5 | Build tool |
  | `tailwindcss`, `@tailwindcss/vite` (dev) | 4.3.5 | Styling; follows the system dark mode by default |
  | `typescript` (dev) | 6.0.3 | Strict type checking; `typescript-eslint` needs a version below 6.1 |
  | `@types/react`, `@types/react-dom`, `@types/node` (dev) | 19, 19, 26 | Types |
  | `eslint`, `@eslint/js` (dev) | 10.17.0, 10.0.1 | Linting |
  | `typescript-eslint` (dev) | 8.77.0 | TypeScript rules for ESLint |
  | `eslint-plugin-react-hooks` (dev) | 7.1.1 | Catches hook mistakes |
  | `vitest`, `jsdom` (dev) | 5.1.2, 31.3.0 | Test runner and browser environment |
  | `@testing-library/react`, `@testing-library/dom` (dev) | 16.3.3, 10.4.2 | Component tests |
  | `@testing-library/user-event` (dev) | 14 (M0-03) | Keyboard and click tests |

  Keep `@react-router/node` and `isbot` as direct dependencies, although `@react-router/dev` 8 also brings them: the generated server file imports both, this is the setup that was tested, and they add nothing to the browser bundle.

  Scripts: `dev` = `react-router dev`; `typecheck` = `react-router typegen && tsc --noEmit`; `lint` = `eslint .`; `test` = `vitest run`; `build` = `npm run typecheck && react-router build && cp build/client/__spa-fallback.html build/client/404.html`.

- Consequences: No major dependency beyond `requirements.md` section 2 and D1. `build` fails on type errors, including in `tests/`. `vitest.config.ts` is separate and does not load the React Router Vite plugin, which is not made for unit tests. `.nvmrc` holds `26.15.1` and CI reads it; `engines.node` is `26.x`, which Vercel supports. Recent Node versions have their own global `localStorage`, so a `typeof localStorage` check does not prove that code runs in a browser, and it may hide the jsdom one in tests; check this in M0-03. Not installed: a Node server package, Zustand (M1 at the earliest), a component library, PostHog, a formatter.
- Date: 2026-12-22 (architect), revised 2026-12-22 (M0-11)

## D13: Direction for loading content

- Context: Question and deck data must load lazily and later work offline. Nothing is built in M0.
- Decision: From M1, a small module in `src/` is the only code that imports from `/content`. It uses Vite dynamic imports: `import()` for `questions.json`, and `import.meta.glob` for decks, so that new files need no code change. Tips are read and rendered at build time during prerendering (M3).
- Consequences: Content becomes separate hashed files, which the M4 service worker can cache. No content API and no runtime fetch URLs. Details are decided in each milestone.
- Date: 2026-12-22 (architect)

## D14: `track()` wrapper

- Context: Implements `requirements.md` section 14.2 and D4.
- Decision:
  - `src/analytics/events.ts`: `type AnalyticsEvents`, which maps each event name to its properties type. It is written by hand from `docs/tracking-plan.md` and holds only events that are in use. In M0 these are `module_selected` and `ui_language_changed`, with the properties the plan gives after M0-04.
  - `src/analytics/send.ts`: `send(event, properties)`, the only place that will know PostHog. In M0 it calls `console.debug`.
  - `src/analytics/index.ts`: `track<E extends keyof AnalyticsEvents>(event: E, properties: AnalyticsEvents[E]): void`. It returns at once unless `import.meta.env.VITE_ANALYTICS_ENABLED === "true"`, read inside the function so tests can change it. The call to `send` is in try/catch.
  - Call `track()` only in event handlers and effects, never while rendering.
- Consequences: Unplanned events and properties fail `npm run build`. Tests mock `send.ts` to cover on, off, and throwing. M4 replaces the body of `send.ts`. `VITE_` variables are visible in the browser, so they must never hold secrets. The flag stays unset on Vercel until M4.
- Date: 2026-12-22 (architect)

## D15: Production domain

- Context: The domain was open in `requirements.md` section 12. `deutschpass.vercel.app` belongs to another product.
- Decision: The app launches first at `deutschpass.serkandogantekin.com`.
- Consequences: Canonical links, hreflang, the sitemap, and Open Graph tags use this domain in M4. Connect it to Vercel only at launch, because production stays off until the legal pages are filled in.
- Date: 2026-12-22 (decided by the human)

## D16: Official data in M1

- Context: The repo and the previews are public (D6, M0-10). Reuse terms are clear for some parts of the BAMF catalog only. Details are in `TASKS.md`, M1.
- Decision:
  - The current BAMF PDF is binding for the German text. The ordinance (EinbTestV, Anlage 1) is used for comparison.
  - Raw source files are downloaded into a git-ignored folder.
  - A script reads the correct answers from the BAMF online test centre, once and slowly, and stores only which answer is correct.
  - Questions whose image is not cleared are shown with a note and a link to BAMF, and are left out of practice and exams. The human confirms this after M1-01 and asks BAMF and IQB for permission.
  - Offline use stays in M4, although requirements 4.4 names it.
- Consequences: No official question text, answers, or images in any commit, push, or preview until the human lifts the publication lock after M1-01.
- Date: 2026-12-22 (decided by the human)
