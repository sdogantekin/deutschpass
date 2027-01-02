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
  - **Focus after navigation (M0-06):** `usePageFocus()` in `root.tsx` moves focus to the `h1` when the page changes, but not on first load, on the redirect from `/`, or on a language switch. Every page must use `PageHeading` for its `h1`, because a plain `<h1>` cannot receive focus. After Back or Forward to a scrolled page, the `h1` can be out of view, and the next Tab would jump to the top. Then the focus goes, without scrolling, to the link the user left through. If that link is gone or not in view, it goes to the first link, button, list item that opens (`summary`), or heading in view inside `<main>`, otherwise to the `h1`. The hook remembers the last clicked link per history entry (its `href`, and its place among the links with the same `href`), in memory only. So after a reload it is forgotten. If the questions are still loading then, usually only the `h1` is left (amended 2026-12-23, M1-21).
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
- Consequences: Content becomes separate hashed files, which the M4 service worker can cache. No content API and no runtime fetch URLs. Details are decided in each milestone. For decks, see D32: they are loaded together with the B1 pages.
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

- Context: The repo and the previews are public (D6, M0-10). M1 needs fixed rules for how official data is sourced.
- Decision:
  - The current BAMF PDF is binding for the German text. The ordinance (EinbTestV, Anlage 1) is used for comparison.
  - Raw source files are downloaded into a git-ignored folder.
  - A script reads the correct answers from the BAMF online test centre, once and slowly, and stores only which answer is correct.
  - Offline use stays in M4, although requirements 4.4 names it.
- Consequences: Rights and reuse questions are handled by the human (revised 2026-12-22).
- Date: 2026-12-22 (decided by the human)

## D17: Folders and routes for M1

- Context: Extends D9 and D10 for the citizenship test.
- Decision:

  ```
  content/citizenship/questions.json   all 460 questions
  public/images/questions/             question images
  scripts/                             validate-content.ts, validate-questions.ts, parsers
  src/
    citizenship/
      question.ts                      types and state codes, no imports (D18)
      catalog.ts                       the only module that imports from content/ (D18)
      questions.ts exam.ts practice.ts results.ts stats.ts    pure logic (D23)
      actions.ts                       all writes to progress by this module (D23)
      practice-session.ts              the practice session, in memory (D24)
    progress/                          progress.ts, storage.ts, index.ts (D21)
    lib/store.ts  lib/shuffle.ts
    routes/                            test-layout, test, test-study, test-practice,
                                       test-exam, test-results, test-review
  tests/fixtures/                      invented questions
  ```

  - **Routes:** In `pages()`, `test` becomes `route("test", "routes/test-layout.tsx", { id }, [...])` with the children index (`test.tsx`), `study`, `practice`, `exam`, `results`, and `review`. Every id has the language prefix, as before. Route files stay flat in `src/routes/`.
  - **Layout:** `test-layout.tsx` renders the storage notice (D21) and an `<Outlet />`, and handles exam expiry (D22). It has no `h1` and no `meta`.
  - **Results get their own page, `/test/results`.** It shows the newest attempt in detail, then the history as a list of date, score, and duration. Older attempts have no detail page. With no attempts, it shows an empty state with a link to the exam.
  - **URL and state:** The URL holds only the language and the page: no search parameters, no `:id` routes. A dynamic path could not be prerendered, and the language switcher keeps only the path. The exam is in storage, and the practice session is in memory. The study place (scope and position) is in storage as part of the progress, so it survives navigation, a language switch, and a reload (amended 2026-12-23, M2-02; see D33).
  - **Prerendering:** All test pages are static, so `prerender: true` covers them (23 pages in total). The HTML contains the heading, intro, and a loading placeholder. It contains no question and nothing from storage.
  - **Focus:** Each page renders `PageHeading` at once, never behind a loading state, because `usePageFocus` looks for the `h1` right after navigation. When the question changes on the same page, focus moves to the question's `h2` (`tabIndex={-1}`), but not on first mount. So a language switch leaves focus on the switcher.
- Consequences: `/test/results` is not in `requirements.md` section 3, so the human should confirm it. `tests/app.tsx` maps a flat route list; M1-13 makes `openApp` and `metaOf` handle children. New pages need title and description in both locale files.
- Date: 2026-12-22 (architect)

## D18: Content loading, shared types, and scripts

- Context: Implements D13. The app and the scripts need the same question types.
- Decision:
  - **Types:** `src/citizenship/question.ts` holds `STATE_CODES`, `StateCode`, and `Question` (exactly as in requirements 4.2). It imports nothing, so Node can load it. M1-03 creates it.
  - **Loader:** `catalog.ts` loads `questions.json` with `import()` and casts it to `Question[]`, because `validate:content` guarantees the shape. It exports one hook:

    ```ts
    type CatalogState =
      | { status: "loading" }
      | { status: "error" }
      | { status: "ready"; questions: Question[] };
    function useCatalog(): CatalogState; // starts loading in an effect, once per page load
    ```

  - **States:** Prerendering and the first browser render always give `loading`. `error` shows a message and a button that reloads the page. Do not retry `import()`: some browsers may remember the failure, and after a new deploy the old file name is gone. Exam and progress survive the reload.
  - **Scripts:** TypeScript files run directly with `node scripts/<name>.ts`, without a new runner. Relative imports in `scripts/` need the `.ts` ending, types need `import type`, and enums, namespaces, and parameter properties are not allowed. A script may import from `src/` only files without imports of their own. Scripts read JSON with `fs`, not with `import`.
  - **Config (M1-03):** In `tsconfig.json`, add `scripts` to `include`, and set `allowImportingTsExtensions` and `erasableSyntaxOnly` to `true`. ESLint already covers `scripts/`. Add the npm script `validate:content` = `node scripts/validate-content.ts` and a CI step.
  - **Validation:** `scripts/validate-questions.ts` holds the pure check. It returns all problems, and an empty list means valid. `scripts/validate-content.ts` reads the files, prints the problems, and exits with 1 if there are any or `questions.json` is missing. Tests go in `tests/scripts/`.

    ```ts
    function validateQuestions(
      questions: unknown,
      imageFiles: string[], // file names in public/images/questions
    ): string[];
    ```

  - **Translation status:** `draft` and `reviewed` need TR and EN for the question, all 4 answers, and the explanation. `none` must have no translations, so that no unmarked draft is shown.
- Consequences: Types are code and stay in `src/`; `content/` holds only JSON. Questions become a separate hashed file that loads only on pages that call `useCatalog`. From M1-03 until M1-04 `validate:content` fails, because there is no content yet. That is expected; do not open a pull request in that time. If a parser needs a PDF package, `content-engineer` names it to the orchestrator before installing it.
- Date: 2026-12-22 (architect)

## D19: Question ids, state codes, and topics

- Context: Ids are stored in the user's browser, so they must stay stable.
- Decision:
  - **State codes:** `bw`, `by`, `be`, `bb`, `hb`, `hh`, `he`, `mv`, `ni`, `nw`, `rp`, `sl`, `sn`, `st`, `sh`, `th`. `STATE_CODES` keeps this order. State names are UI strings in the locale files.
  - **Ids:** `gen-001` to `gen-300`, and `<state>-001` to `<state>-010`. The id is always the prefix plus `number` with three digits, and the validation checks this.
  - **`number`:** 1 to 300 for general questions and 1 to 10 within each state. It is unique within its scope and state, not across the file. If the PDF numbers state questions differently, stop and report it.
  - **Order in the file:** general questions by number, then the states in the order above.
  - **Topics:** `topic` is filled only from an official source that assigns a topic to each question, with the official German wording. If M1-01 finds none, the field is left out everywhere, M1 builds no topic filter, and accuracy is shown per scope (general, state). Nobody groups questions by their own judgment.
- Consequences: Without official topics, "browse by topic" and "per-topic accuracy" in requirements 4.3 are not met in M1. The human accepted that on 2026-12-22. If a later catalog replaces a question under the same number, old results stay attached to it; decide that when it happens.
- Date: 2026-12-22 (architect)

## D20: Question images

- Context: Some questions include an image. The model in requirements 4.2 has no field for alt text, but M1-06 asks for it.
- Decision:
  - Image questions are ordinary questions in study, practice, and exams.
  - `image` holds the file name only, for example `gen-021.webp`. The file is in `public/images/questions/`, and the app adds `/images/questions/`. `validate:content` fails if the file is missing.
  - **Approved by the human on 2026-12-22:** add `imageAlt?: { tr: string; en: string }` to `Question`, required when `image` is set, covered by `translationStatus`, and shown in the UI language. While the status is `none`, the app uses a general UI string such as "Image for question 21".
- Consequences: Screen reader users can answer questions that depend on the image. The PDF underlines some words for emphasis; this is not kept, so the model needs no field for it (decided by the human on 2026-12-22).
- Date: 2026-12-22 (architect)

## D21: Progress storage

- Context: Requirements 7 asks for versioned progress. M2 adds flashcards. An exam must be saved exactly once.
- Decision: One `localStorage` key, `deutschpass.progress`, with one JSON object. One object makes "remove the exam and add the attempt" a single write.

  ```ts
  // src/progress/progress.ts
  type ContentLanguage = "de" | "de_tr" | "de_en";
  type QuestionResult = { correct: number; wrong: number; streak: number };
  type RunningExam = {
    startedAt: number;              // ms since epoch, also the identity of the exam
    state: StateCode;
    questionIds: string[];          // 33
    answers: (number | null)[];     // same order, index into Question.answers
    flagged: string[];              // question ids
    position: number;               // question on screen, 0..32
  };
  type ExamAttempt = {
    startedAt: number;
    state: StateCode;
    questionIds: string[];
    answers: (number | null)[];
    score: number;
    durationSec: number;
  };
  type Progress = {
    version: 1;
    state: StateCode | null;
    contentLanguage: ContentLanguage | null;   // null: not chosen yet
    results: Record<string, QuestionResult>;   // by question id
    bookmarks: string[];
    attempts: ExamAttempt[];                   // oldest first
    exam: RunningExam | null;
  };
  ```

  - **Content language not chosen:** `de_tr` on Turkish pages and `de_en` on English pages.
  - **Interface:** `storage.ts` is the only file that touches `localStorage` for progress, and a backend would replace it. `index.ts` is what the app uses:

    ```ts
    type Snapshot = { progress: Progress; status: "saved" | "unsaved" | "newer" };
    function useProgress(): Snapshot | null;   // null while prerendering and hydrating
    function updateProgress(change: (progress: Progress) => Progress): void;
    ```

  - **Updates:** `updateProgress` reads storage again, calls `change` exactly once, and writes. If `change` returns the same object, nothing is written. If the last write failed (`unsaved`), it starts from memory instead, but only while storage still holds exactly the text this tab last read or wrote (at the start: nothing). Otherwise storage wins and the unsaved changes of this tab are dropped, also when a `storage` event arrives (amended 2026-12-23, M1-11).
  - **Migration:** `migrate(data, steps, targetVersion)` runs `steps[n]` to go from version n to n + 1. It runs on reading, and the result is saved with the next update. Version 1 has no steps, so tests pass their own. Every change of the shape raises the version; M2 adds its fields as version 2 (D33).
  - **Damaged data:** Each top-level field is checked. An invalid field falls back to its default and the others are kept. If the JSON or the version is unreadable, everything falls back. Before the first write over damaged data, the raw text is copied to `deutschpass.progress.backup`.
  - **Blocked or full storage:** The app goes on in memory with status `unsaved`, and each update tries to write again.
  - **Data from a newer version:** Status `newer`. The app starts empty, keeps changes in memory, and never writes, so the newer data stays intact.
  - **Notice:** For `unsaved` and `newer`, the test layout shows a short message. For `newer` it asks the user to reload.
  - **Two tabs:** A `storage` event for the key, or for a cleared storage, makes the tab read storage again, with the rule above. There are no locks. If both tabs write at the same moment, one change can be lost, which is accepted.
- Consequences: `deutschpass.uiLanguage` stays as it is (D11). About 460 results and hundreds of attempts fit easily, so old attempts are not deleted. Export and import (M4) can use this object and `migrate`.
- Date: 2026-12-22 (architect)

## D22: The running exam

- Context: An exam must survive a reload, end on time, and be counted once.
- Decision:
  - **Time:** Remaining time is `startedAt` + 60 minutes - now, limited to 0 to 60 minutes. Ticks only refresh the display. A device clock that is changed during an exam is not handled.
  - **Start:** `startExam` creates the exam only if none is running, and returns whether it did. The click handler calls `track("exam_started")` only on `true`. A reload never calls `startExam`. If an exam is running, the start screen is replaced by that exam.
  - **Submit:** `submitExam` does everything in one `updateProgress`: it scores the exam, adds the attempt, records the answered questions in `results`, and sets `exam` to `null`. It returns the attempt, or `null` if no exam with that `startedAt` was running. Only a caller that gets an attempt may send `exam_completed`. So a second click, a second tab, or a reload saves and sends nothing.
  - **Expiry:** Only `test-layout.tsx` handles it: a timeout until the deadline, plus a check on mount and when the tab becomes visible. While an exam is running, the check also runs at least once a second, because one long timeout stands still while the device sleeps (amended 2026-12-23, M1-16). If the time is over, it waits for the catalog and calls `submitExam`. If the tab was closed, this happens on the next visit to any test page. The duration is then 60 minutes. Answers after the deadline are ignored.
  - **To the results:** When the running exam disappears and the newest attempt has the same `startedAt`, the exam page navigates to `/test/results` with `replace`. This covers both submit and expiry. The other test pages stay where they are.
  - **Cancel:** `discardExam` removes the exam without an attempt, after a confirmation. Leaving the page does not end an exam, so this is the only clear moment for `exam_abandoned`. M1-10 makes the final call on that event.
  - **State change:** The exam keeps the state it started with and shows its name. The new state applies to the next exam.
  - **Content change:** Questions are looked up by id and scored with the current catalog. No content version is stored. If a question no longer exists, the exam page says that the exam cannot continue and offers to discard it. No attempt is saved; if such an exam expires, `submitExam` removes it and returns `null`. Old attempts keep their stored score, and the results page skips questions that no longer exist.
  - **Finishing offline (added 2026-12-23, M1-21):** The exam page loads the code of the results page in advance with `PrefetchPageLinks`, because otherwise finishing without internet ends on the browser's error page. The price: if this loading fails, React Router reloads the page. A practice session in memory is then lost, a page without internet can end on the error page (the exam is saved), and a file that always fails causes repeated reloads. All of this is rare. Remove the prefetch when the service worker of M4 stores the pages.
- Consequences: The exam shows general questions first, then the state questions. This is our choice, not an official rule. Unanswered questions count as wrong in the score, but do not change `results`.
- Date: 2026-12-22 (architect)

## D23: Pure logic, actions, and rules

- Context: The rules must be testable without React, storage, or a real clock.
- Decision: The logic files in `src/citizenship/` are pure. Time comes in as `now: number` and randomness as `random: () => number`. Only `actions.ts` passes the real clock and `Math.random` to them for changes. The timer display and the expiry check read the clock in effects.

  ```ts
  // questions.ts
  questionsFor(all: Question[], state: StateCode | null): Question[]  // general + that state

  // exam.ts: GENERAL_COUNT = 30, STATE_COUNT = 3, PASS_SCORE = 17, DURATION_MS = 3_600_000
  createExam(all: Question[], state: StateCode, now: number, random: () => number): RunningExam
  remainingMs(exam: RunningExam, now: number): number
  isIntact(exam: RunningExam, all: Question[]): boolean               // all questions exist
  finishExam(exam: RunningExam, all: Question[], now: number): ExamAttempt
  isPassed(score: number): boolean

  // practice.ts
  type PracticeOptions = {
    order: "random" | "sequential";
    scope: "general" | "state" | "mixed";
    filter: "all" | "unseen" | "wrong" | "bookmarked";
  };
  selectPractice(
    all: Question[],
    progress: Pick<Progress, "state" | "results" | "bookmarks">,
    options: PracticeOptions,
    random: () => number,
  ): string[]                                                        // question ids

  // results.ts: STREAK_TO_LEAVE = 2
  recordAnswer(result: QuestionResult | undefined, correct: boolean): QuestionResult
  isOnWrongList(result: QuestionResult | undefined): boolean

  // stats.ts
  statsOf(questions: Question[], results: Progress["results"]):
    { total: number; seen: number; correct: number; wrong: number }
  readiness(attempts: ExamAttempt[]): { averageScore: number; exams: number } | null

  // src/lib/shuffle.ts
  shuffle<T>(items: readonly T[], random: () => number): T[]
  ```

  - **Wrong list:** A correct answer adds 1 to `streak`, and a wrong one sets it to 0. A question is on the list if `wrong > 0` and `streak < 2`.
  - **Seen** means answered at least once in practice or in a submitted exam. Reading a question in study mode does not count and writes nothing.
  - **Accuracy** is all correct answers divided by all answers.
  - **Readiness** is the average score of the last 3 attempts, or of 1 or 2 if there are no more, always shown with the number of exams. It is `null` without attempts.
  - **State:** Practice, review, and progress use general questions plus the chosen state. Results of other states are kept and come back if the user switches back. Readiness covers exams of all states.
  - **Answer order** stays as in the catalog.
  - **`actions.ts`** is the only file in this module that calls `updateProgress`:

    ```ts
    chooseState(state: StateCode): void
    chooseContentLanguage(mode: ContentLanguage): void
    toggleBookmark(questionId: string): void
    recordPracticeAnswer(questionId: string, correct: boolean): void
    startExam(all: Question[], state: StateCode): boolean
    answerExam(startedAt: number, position: number, answerIndex: number): void
    toggleExamFlag(startedAt: number, questionId: string): void
    goToExamQuestion(startedAt: number, position: number): void
    submitExam(all: Question[], startedAt: number): ExamAttempt | null
    discardExam(): void
    ```

    The three functions that change a running exam take its `startedAt`, and do nothing if another exam is running (amended 2026-12-23, M1-16).

  - **Events** are sent by the components that call these functions, not by the functions.
- Consequences: M1-11 builds `src/progress/` with its types, and M1-12 builds the logic files and `actions.ts`. The summary on the home page uses only `useProgress`, so that the home page does not load the questions: it counts results whose id starts with `gen-` or the chosen state's code. It therefore also counts answers to questions that were removed from the catalog, which `/test` does not (amended 2026-12-23, M1-19).
- Date: 2026-12-22 (architect)

## D24: No store package

- Context: Requirements 2 suggests Zustand or similar. Pages are prerendered, and the pages of the two languages are separate routes, so a language switch can discard component state.
- Decision:
  - No Zustand. `src/lib/store.ts` has `createStore<T>(initial): { get(): T; set(value: T): void; subscribe(listener: () => void): () => void }`. Three modules use it: progress, catalog, and practice session. M1-11 creates it. A fourth, `src/citizenship/study-place.ts`, uses it for the study place (amended 2026-12-23, M1-14; removed again with M2-02, see D33).
  - Components read the stores through `useSyncExternalStore`. Its third argument returns the prerendered value: `null` for progress and for the practice session, `loading` for the catalog. React uses it for the first browser render and then switches to the real value, so there is no hydration mismatch.
  - While `useProgress()` is `null`, show a neutral placeholder, not "no state chosen".
  - **Practice session:** `practice-session.ts` keeps it in memory, outside React:

    ```ts
    type PracticeSession = {
      questionIds: string[];         // fixed at the start
      answers: (number | null)[];
      position: number;
      state: StateCode | null;       // chosen state at the start
    };
    ```

    It survives a language switch and in-app navigation, but not a reload. The answers are already saved by then. If its `state` differs from the chosen state, the session counts as ended and the start screen is shown.
  - The review page starts a session by setting this store and navigating to `/test/practice`.
- Consequences: No new dependency in M1. D12 left Zustand open for M1; this closes it. Never read the clock or a random number while rendering, and read storage only through `useProgress`.
- Date: 2026-12-22 (architect)

## D25: The B1 module is not tied to telc

- Context: The app and the project files named the module "telc Deutsch B1". The cards and tips are meant to help with any German B1 exam.
- Decision: The module is called "Deutsch B1". User-facing text does not present it as telc preparation. The independence disclaimer says "any exam provider" instead of telc.
- Consequences: Tips (M3) are general. Where formats differ between providers, a tip names the exam it is about. The rule against copying telc or Goethe material stays.
- Date: 2026-12-22 (decided by the human)

## D26: Terms and tone of the translations

- Context: The pilot (M1-07) needed choices that shape all 460 translations.
- Decision:
  - Bundeskanzler is "federal şansölye" in Turkish, not "başbakan".
  - The states keep their German names in Turkish.
  - Institutions are translated, with the German name at the first mention: "Federal Meclis (Bundestag)", "Federal Konsey (Bundesrat)", "Federal Kurul (Bundesversammlung)".
  - Turkish questions use "siz", explanations use "sen".
- Consequences: `docs/glossary.md` holds these terms and applies to M1-08 and M1-09. All translations stay `draft` until the human reviews them.
- Date: 2026-12-22 (decided by the human)

## D27: Tracking rules for the citizenship test

- Context: M1-10 had to settle study mode, the end of an exam, and the chosen state.
- Decision:
  - `question_answered` fires only in practice and review sessions. Its `mode` property is removed.
  - An attempt sends `exam_started` once and at most one end event: `exam_completed` (submitted or time over, also after a reload) or `exam_abandoned` (cancelled and confirmed). Leaving the page sends nothing.
  - `durationSec` is rounded down, so 3600 always means the time ran out.
  - `discardExam(startedAt)` returns the removed exam, or `null` if no exam with that `startedAt` was running, which changes D23.
  - The state is sent as a code only and is treated as not personal. The human confirms this before analytics are switched on.
- Consequences: Study mode is not measured. Exams that are never reopened have a start without an end. If the browser storage is full, an exam whose time is over cannot be removed, so `exam_completed` is sent again on each page load. This is accepted as rare (amended 2026-12-23, M1-20). Exact rules are in `docs/tracking-plan.md`.
- Date: 2026-12-23 (product-analyst, checked by the orchestrator)

## D28: The study place survives a reload

- Context: D17 keeps the study place in memory only, so a reload starts study mode at question 1 again. With 300 general questions that is a long way back.
- Decision: The study place (scope and position in each scope) is saved in the browser and restored after a reload. Built as the first task of M2. The `architect` decides the storage format before that, following D21 (versioning and migration), and what happens to the position in the state questions when the state changes.
- Consequences: The stored data changes, so existing progress must be kept. Until the task is done, D17 describes the real behavior. Reading a question still does not count as seen (D23).
- Date: 2026-12-23 (human)

## D29: Rules for the B1 flashcards

- Context: M2 needs an algorithm (open in requirements 12), a way to mark draft cards, and limits.
- Decision:
  - Leitner with 5 boxes and intervals of 1, 3, 7, 14, and 30 days. Again: box 1, and the card comes back in the same session. Hard: same box. Good: one box up. Easy: two boxes up.
  - `Card` gets `status: "draft" | "reviewed"` and, for verbs only, an optional `forms` (for example "ging, ist gegangen"). `exampleTr` and `exampleEn` are required.
  - 9 decks with 40 cards each, one for each topic in requirements 5.1.
  - The daily limit of new cards counts for all decks together: 10 by default, or 5, 20, or 30.
  - The study place (D28) and the flashcard progress come in one storage change, from version 1 to 2.
  - The word list that the human compiled for an earlier app may be used as raw material.
- Consequences: The data model in requirements 5.1 is extended. The `architect` works out the details in M2-01.
- Date: 2026-12-23 (decided by the human)

## D30: Folders and routes for M2

- Context: Extends D9, D10, and D17 for the flashcards.
- Decision:

  ```
  content/b1/decks/<deck id>.json      one file per deck (D31)
  scripts/validate-decks.ts            the pure check, called by validate-content.ts
  src/
    b1/
      card.ts                          types and constants, no imports (D31)
      decks.ts                         the only module that imports from content/b1/decks (D32)
      srs.ts                           the algorithm (D34), pure
      daily.ts                         daily limit and streak (D34), pure
      selection.ts                     the cards of a session (D35), pure
      stats.ts                         counts per deck (D36), pure
      card-session.ts                  the running session, in memory (D35)
      actions.ts                       all writes to progress by this module (D36)
    lib/day.ts  lib/use-today.ts       calendar days (D34)
    components/not-found-message.tsx   the body of not-found.tsx, now used twice (D32)
    routes/                            b1-layout, b1 (exists), b1-cards, b1-deck
  ```

  - **Routes:** In `pages()`, `b1` becomes `route("b1", "routes/b1-layout.tsx", { id }, [...])` with the children index (`b1.tsx`), `cards` (`b1-cards.tsx`), and `cards/:deckId` (`b1-deck.tsx`). Ids: `<lang>-b1-layout`, `<lang>-b1`, `<lang>-b1-cards`, `<lang>-b1-deck`.
  - **Layout:** `b1-layout.tsx` renders only `<StorageNotice />` and `<Outlet />`. It has no `h1` and no `meta`. M3 adds the tips under it.
  - **URL and state:** As in D17, the URL holds only the language, the page, and the deck id. Deck ids are the same in both languages, so the language switcher works unchanged.
  - **Focus:** As in D17: `PageHeading` is there at once, and when the card changes, focus moves to the card's `h2`, but not on first mount.
- Consequences: `validateDecks(files: { name: string; data: unknown }[]): string[]` returns all problems, like `validateQuestions`. `validate-content.ts` reads the folder and passes the file names and the parsed data. No deck files at all is not a problem, so that M2-04 can pass before M2-05. `tests/app.tsx` must also pass `params` to `meta`, because the deck page needs them (M2-08).
- Date: 2026-12-23 (architect)

## D31: Cards, decks, and their ids

- Context: Implements D29. Card ids are stored in the user's browser. Some nouns have no plural (Verkehr) or no singular (Eltern), and that must not look like a forgotten field.
- Decision: M2-04 creates `src/b1/card.ts`. Like `question.ts`, it imports nothing, so that Node can load it.

  ```ts
  export const PARTS_OF_SPEECH = ["noun", "verb", "adj", "adv", "phrase", "other"] as const;
  export const ARTICLES = ["der", "die", "das"] as const;
  export const CARD_STATUSES = ["draft", "reviewed"] as const;
  export const RATINGS = ["again", "hard", "good", "easy"] as const;
  export const NEW_CARD_LIMITS = [5, 10, 20, 30] as const;
  export type Rating = (typeof RATINGS)[number];
  export type NewCardLimit = (typeof NEW_CARD_LIMITS)[number];

  export type Card = {
    id: string;                                  // "behoerden-001"
    deckId: string;
    de: string;                                  // without article: "Antrag", "sich anmelden"
    pos: (typeof PARTS_OF_SPEECH)[number];
    article?: (typeof ARTICLES)[number];         // every noun, and only nouns
    plural?: string;                             // nouns: full form without article, "Anträge"
    only?: "singular" | "plural";                // nouns: exists only in this number
    forms?: string;                              // verbs: "ging, ist gegangen"
    tr: string;
    en: string;
    exampleDe: string;
    exampleTr: string;
    exampleEn: string;
    tags?: string[];                             // not used in M2, leave it out
    status: (typeof CARD_STATUSES)[number];
  };
  export type Deck = {
    id: string;
    title: { tr: string; en: string; de: string };
    description?: { tr: string; en: string };
    order: number;
  };
  export type DeckFile = Deck & { cards: Card[] };
  ```

  - **Nouns:** Every noun has an `article` and exactly one of `plural` and `only`. A noun with neither is an error, so a missing plural is always on purpose.

    | Case | Fields | The card shows |
    |------|--------|----------------|
    | Normal | `de: "Antrag", article: "der", plural: "Anträge"` | der Antrag, die Anträge |
    | No plural | `de: "Verkehr", article: "der", only: "singular"` | der Verkehr (no plural) |
    | Plural only | `de: "Eltern", article: "die", only: "plural"` | die Eltern (plural only) |

    The two notes are UI strings. With `only: "plural"` the article is always `die`.
  - **`only` is a new field that D29 does not name.** Approved by the human on 2026-12-23.
  - **Deck file:** One JSON object of type `DeckFile`. The file name is the deck id plus `.json`. Deck ids use only `a` to `z` and single hyphens, with ä, ö, ü, ß written as ae, oe, ue, ss: `arbeit`, `wohnen`, `gesundheit`, `behoerden`, `alltag`, `reisen`, `bildung`, `freizeit`, `einkaufen`. `order` is a positive whole number, unique among the decks. New cards are introduced in file order, so useful words come first.
  - **Card ids:** The deck id, a hyphen, and three digits. Gaps and any order are allowed. The id belongs to the word:
    - Corrections of a translation, an example, or a typo keep the id.
    - Another word is a new card with a new id.
    - A removed id is never used again, and neither is the id of a removed deck. New cards get the number after the highest one ever used in that deck; check the git history if cards were removed.
    - A card that moves to another deck gets a new id and loses its progress.
  - **Validation, in addition to the list in M2-04:** file name, deck id, and card id fit together; `order` is unique; the noun rules above; `plural` and `only` appear only on nouns; unknown fields are errors, which catches typos in optional fields. "The same word twice" means the same `de`, `pos`, `article`, and `plural`, over all decks. This also blocks one word with two meanings, because the front of the two cards would be the same.
- Consequences: The script cannot see that a removed id is used again. This stays a rule for people and agents, and belongs in the README.
- Date: 2026-12-23 (architect)

## D32: Loading decks, prerendering, and unknown decks

- Context: A new deck file must appear without code changes. The deck list needs titles and counts, and a deck page needs its title while prerendering. 360 cards are roughly 130 KB of JSON, about 35 KB compressed (estimate).
- Decision:
  - **Loading:** `decks.ts` imports all deck files with an eager glob. There is no loading or error state.

    ```ts
    const files = import.meta.glob<DeckFile>("../../content/b1/decks/*.json", {
      eager: true,
      import: "default",
    });
    export const DECKS: DeckFile[];                  // sorted by order
    export function findDeck(id: string | undefined): DeckFile | undefined;
    ```

  - **Still lazy:** The build puts the decks in a file of their own or in the files of the pages that import them. Only `b1.tsx`, `b1-cards.tsx`, `b1-deck.tsx`, and components used only there may import `decks.ts`. The home page, the test pages, `root.tsx`, and all other files in `src/b1/` must not; the pure functions get cards as parameters. M2-07 checks in the build that opening `/tr` and `/tr/test` loads no deck.
  - **Why not one file per deck on demand:** The list needs the totals of all decks, so it would load them all anyway, or need a second file with titles and counts that must be kept in step. A route `loader` would add data files that fail for unknown decks.
  - **Prerendering:** `prerender` becomes a function. `getStaticPaths()` returns what `prerender: true` gave until now, and leaves out paths with parameters and `*` (checked in the code of `@react-router/dev` 8.5.5).

    ```ts
    async prerender({ getStaticPaths }) {
      const decks = readdirSync("content/b1/decks")
        .filter((name) => name.endsWith(".json"))
        .map((name) => name.slice(0, -".json".length));
      return [
        ...getStaticPaths(),
        ...decks.flatMap((id) => [`/tr/b1/cards/${id}`, `/en/b1/cards/${id}`]),
      ];
    }
    ```

    With 9 decks this gives 43 pages: the 23 from M1, 2 deck lists, and 18 deck pages. M2-08 changes the config together with the deck route, because a path without a route fails the build.
  - **HTML:** The pages contain titles, descriptions, and the number of cards, but no cards and nothing from storage.
  - **Titles:** The `h1` of a deck page is the deck title in the UI language, and `meta` uses it too: `pageMeta(pathname, page, values?)` gets an optional third parameter that it passes to `t()`. i18next escapes inserted values by default, which would show `&amp;` in a title. Set `interpolation: { escapeValue: false }` in `src/i18n/index.ts`; React already escapes text.
  - **Unknown deck:** `b1-deck.tsx` calls `findDeck(params.deckId)`. Without a deck it renders `NotFoundMessage`, and `meta` returns `pageMeta(pathname, "notFound")`. Do not throw and do not redirect.
    - Direct load: there is no such file, so Vercel serves `404.html` with status 404. After hydration the deck route shows the not-found message in the language of the URL.
    - In-app navigation: the same message, without an HTTP status, because there is no request.
    - Ids are compared exactly, so `/b1/cards/Behoerden` is unknown.
- Consequences: Replaces the direction in D13 for decks. A fix in one card changes the hashed file for all decks, which is fine at this size. If the decks grow to several times this size, look at this again. A new deck needs a restart of the dev server only for its prerendered HTML.
- Date: 2026-12-23 (architect)

## D33: Progress version 2 and the study place

- Context: D28 and D29 need new stored data. D21 sets the rules for versions, migration, and damaged data.
- Decision: The key stays `deutschpass.progress`. All fields of version 1 stay as they are.

  ```ts
  // src/progress/progress.ts, additions
  type StudyPlace = {
    scope: "general" | "state";
    positions: { general: number; state: number };  // index of the question on screen
  };
  type CardProgress = {
    box: 1 | 2 | 3 | 4 | 5;
    due: string;                                    // calendar day, "2026-12-23"
  };
  type CardDay = {
    day: string;                                    // last day with a rated card
    newCards: number;                               // new cards introduced on that day
    streak: number;                                 // days in a row, up to and with that day
  };
  type Progress = {
    version: 2;
    // ... all fields of version 1 ...
    study: StudyPlace;
    cards: Record<string, CardProgress>;            // by card id; no entry: new card
    newCardLimit: NewCardLimit;
    cardDay: CardDay | null;                        // null: no card rated yet
  };
  ```

  - **Defaults:** `study` is `general` with both positions 0, `cards` is `{}`, `newCardLimit` is 10, `cardDay` is `null`.
  - **Migration:** `steps[1]` returns the data with these four defaults added, and touches nothing else. As in D21, it runs on reading and is saved with the next update.
  - **Validation:** Per top-level field, as in D21, so a damaged new field never affects another field.

    | Field | Valid if |
    |-------|----------|
    | `study` | `scope` is one of the two values, both positions are whole numbers from 0 |
    | `cards` | an object in which every entry has a whole `box` from 1 to 5 and a valid `due` day |
    | `newCardLimit` | one of `NEW_CARD_LIMITS` |
    | `cardDay` | `null`, or a valid `day`, `newCards` a whole number from 0, and `streak` a whole number from 1 |

    One damaged entry resets all of `cards`, as with `results`. The raw text goes to the backup first (D21).
  - **An older tab:** A tab that still runs the M1 code sees version 2 as `newer`. It writes nothing and asks for a reload.
  - **Study place:** `study-place.ts` is removed. `StudyQuestions` reads `progress.study`. `chooseStudyScope(scope)` and `goToStudyQuestion(position)` move to `src/citizenship/actions.ts` with the same signatures, and return the same object if nothing changes.
  - **When the state changes:** `chooseState` also sets `positions.state` to 0 in the same update. The general position and the scope stay. Choosing the state that is already chosen changes nothing.
  - **Position out of range:** The reader uses `Math.min(position, questions.length - 1)`. This does not count as damaged, and nothing is written until the user moves on.
- Consequences: Two tabs in study mode now share one place: a step in one moves the other. This is accepted, as for the exam. Reading a question still changes no `results`. Every step in study mode writes the whole object, which is small enough. M2-02 builds the types and the migration, so it also creates `src/lib/day.ts` (D34). If M2-04 has not created `card.ts` yet, M2-02 creates it with `NEW_CARD_LIMITS` only, and M2-04 completes it.
- Date: 2026-12-23 (architect)

## D34: SRS rules and calendar days

- Context: D29 sets boxes, intervals, and ratings. Open were the first rating of a new card, repeats, and when a day starts.
- Decision:
  - **Days, not timestamps:** A due date is a calendar day in the time zone of the device. A day starts at local midnight. So a card rated "Good" in the evening is due in the morning three days later, not only in the evening.

    ```ts
    // src/lib/day.ts, days are strings like "2026-12-23" and compare with <
    localDay(now: number): string               // the only function that uses the time zone
    addDays(day: string, days: number): string  // calculates in UTC, so summer time has no effect
    isDay(value: unknown): value is string      // format check, and the day exists (not 2026-02-30)

    // src/lib/use-today.ts
    useToday(): string | null                   // null while prerendering and hydrating
    ```

    `useToday` uses `useSyncExternalStore`. It checks again once a minute and when the tab becomes visible. Components take the day only from there. `actions.ts` calls `localDay(Date.now())` when something is rated.
  - **The algorithm:** `srs.ts` is the only file that knows boxes and intervals.

    ```ts
    // INTERVALS = [1, 3, 7, 14, 30], days for box 1 to 5
    rate(card: CardProgress | undefined, rating: Rating, today: string): CardProgress
    isDue(card: CardProgress | undefined, today: string): boolean    // due <= today; new: false
    stageOf(card: CardProgress | undefined): "new" | "learning" | "known"
    ```

  - **Rating:** The new box is 1 for Again, the same for Hard, one up for Good, and two up for Easy, at most 5. `due` is today plus the interval of the new box, counted from today, not from the old due date.
  - **New cards** are treated as if they were in box 1:

    | First rating | Box | Due in |
    |--------------|-----|--------|
    | Again | 1 | 1 day, and again in this session |
    | Hard | 1 | 1 day |
    | Good | 2 | 3 days |
    | Easy | 3 | 7 days |

  - **Repeats:** A card that comes back after Again stays in box 1 and is due tomorrow, whatever the next rating is. The next rating only decides whether it comes back once more: Again brings it back, the other three finish it. The session page therefore saves every repeat as `again` (D35). Someone who forgot a word sees it again tomorrow, not in three days.
  - **Daily limit and streak:** `daily.ts` works on `cardDay`.

    ```ts
    afterRating(last: CardDay | null, isNew: boolean, today: string): CardDay
    newCardsLeft(last: CardDay | null, limit: NewCardLimit, today: string): number  // never below 0
    streakOn(last: CardDay | null, today: string): number
    ```

    - **A new card counts** when it is rated for the first time, with any rating. A card that was only shown or flipped does not count, and a repeat does not count again.
    - **`newCardsLeft`** is the limit minus `newCards` if `last.day` is today, otherwise the whole limit. A changed limit applies at once to the same day.
    - **`afterRating`:** `newCards` goes on if `last.day` is today, otherwise it starts at 0; then 1 is added for a new card. `streak` stays the same if `last.day` is today or later, goes up by 1 if it was yesterday, and is 1 otherwise. `day` becomes today.
    - **`streakOn`** is `last.streak` if `last.day` is yesterday or later, otherwise 0. So the streak is still shown in the morning before the first card.
  - **Time zones and the clock:** No special handling beyond these rules. After a flight to the west, or if the clock is set back, the day can be earlier than `last.day`: the streak stays and the user gets a new daily allowance. Cards keep their due day. If the clock was wrong and far in the future, cards rated in that time stay away until that day comes. This is accepted as rare.
- Consequences: All functions here except `localDay` give the same result in every time zone. Tests of `localDay` set the time zone and cover midnight, both changes of summer time, and the end of a year. From new to known takes three times Good (after 0, 3, and 10 days). Another algorithm would replace `srs.ts` and need a migration of `cards`.
- Date: 2026-12-23 (architect)

## D35: The flashcard session

- Context: One session covers one deck. Ratings must survive a reload, and the daily limit holds for all decks together.
- Decision:
  - **Selecting cards:**

    ```ts
    // selection.ts
    selectCards(
      cards: Card[],                                                  // one deck
      progress: Pick<Progress, "cards" | "cardDay" | "newCardLimit">,
      today: string,
      random: () => number,
    ): { due: string[]; fresh: string[] }                             // card ids
    ```

    `due` has all due cards of the deck, the longest overdue first, shuffled within the same day. `fresh` has the first new cards in file order, at most `newCardsLeft`. A session is `due` followed by `fresh`. Due cards have no limit.
  - **Start:** The deck page first shows the counts and a start button, and the click starts the session. It never starts by itself, also not after a reload. To show the counts, use `deckStats` and `newCardsLeft` (D36), not `selectCards`, which needs a random number. With no due cards and no new cards allowed, there is no start button: the text says either that the limit for today is reached, or that nothing is due.
  - **The session in memory:** `card-session.ts` uses `createStore`, like the practice session (D24). There is at most one.

    ```ts
    type CardSession = {
      deckId: string;
      startedAt: number;     // ms, only for the duration in events
      cardIds: string[];     // grows by one with every Again
      position: number;      // cardIds.length: the session is over
      flipped: boolean;
    };
    useCardSession(deckId: string): CardSession | null   // null for another deck
    startCardSession(deckId: string, cardIds: string[]): void
    flipCard(): void                  // one way: a flipped card stays flipped
    nextCard(rating: Rating): void    // again: adds the card at the end. Then position + 1, unflipped
    isRepeat(session: CardSession): boolean   // the card on screen appears earlier in cardIds
    closeCardSession(): void
    ```

  - **Rating a card:** The click or key handler calls `rateCard(cardId, isRepeat(session) ? "again" : rating)`, then `nextCard(rating)`. A card can be rated only when it is flipped: `nextCard` does nothing before that, but `rateCard` does not know the session, so the handler checks `flipped` first. The keys work only while the focus is on the deck title, the card, or the buttons, because WCAG 2.1.4 does not allow single-key shortcuts everywhere on a page (M2-08).
  - **The end:** After the last card, the page shows a summary. The number of cards is the number of different ids in `cardIds`, not `cardIds.length`. It stays until the user closes it or starts again. Opening a deck from the deck list also closes a finished session, so that an old summary never hides cards that are due (revised 2026-12-23, M2-12).

    | What happens | Result |
    |--------------|--------|
    | Language switch | The session goes on with the same card, also if it is flipped |
    | Leave and come back to the same deck | The session goes on. There is no "end session" button |
    | Start a session in another deck | It replaces the old session. Its ratings are already saved |
    | Reload | The session is gone, the ratings are saved. The start screen shows what is left. Cards rated Again come back tomorrow, not in the next session today |
    | Midnight during a session | The cards stay. Each rating counts for the day on which it is made |
    | The limit is changed during a session | It applies from the next start |

  - **Two tabs:** Both have their own session. A card that was already rated in the other tab and is no longer due is not changed by a second rating (D36). Two sessions started at the same time can go over the limit of new cards, because the limit is checked at the start. This is accepted.
- Consequences: Undo is not planned. For M2-03: a session starts with the start button, and it is completed when the last card is rated without coming back. Leaving has no clear moment, so it cannot send an event.
- Date: 2026-12-23 (architect)

## D36: Counts, actions, and what the home page reads

- Context: The deck list, `/b1`, and the home page show progress. The home page must not load the decks.
- Decision:
  - **Stages:** Every card has exactly one stage.

    | Stage | Meaning |
    |-------|---------|
    | New | never rated, no entry in `cards` |
    | Learning | box 1 to 3 |
    | Known | box 4 or 5, so the next interval was 14 days or more |

    **Due** is not a stage. It means rated before and due today or earlier, so a known card can also be due. New cards are never due.
  - **Streak:** Days in a row with at least one rated card, for all decks together (D34). The citizenship test does not count.
  - **Counts:** `stats.ts` has one function. New, learning, and known add up to the number of cards in the deck.

    ```ts
    deckStats(cards: Card[], saved: Progress["cards"], today: string):
      { new: number; learning: number; known: number; due: number }
    ```

  - **`/b1` and `/b1/cards`** use `DECKS`, so entries of removed cards never count. The due cards on `/b1` are the sum over all decks.
  - **Home page:** It reads only `useProgress` and `useToday`: the streak, and the number of cards studied so far, which is the number of entries in `cards`. It shows no due count: a card that was removed from its deck would stay due there forever. Without any entry in `cards`, the B1 summary is not shown.
  - **`src/b1/actions.ts`** is the only file in this module that calls `updateProgress`. It sends no events (D23).

    ```ts
    rateCard(cardId: string, rating: Rating): void
    chooseNewCardLimit(limit: NewCardLimit): void
    ```

    `rateCard` sets `cards[cardId]` and `cardDay` in one update. If the card has an entry, is not due today, and the rating is not Again, it changes nothing. So a second tab or a doubled click cannot move a card up twice. Again always counts, which repeats need.
- Consequences: The limits of the stages are ours and can change without a migration. While `useProgress()` or `useToday()` is `null`, show a neutral placeholder (D24).
- Date: 2026-12-23 (architect)

## D37: Feminine forms and the level of the cards

- Context: The pilot deck showed people only in the masculine form (der Sachbearbeiter), and it has six words above B1.
- Decision:
  - Cards for people also show the feminine form (decided by the human). `Card` gets the optional field `feminine?: string`: the singular without article, for example "Sachbearbeiterin". The card shows "der Sachbearbeiter, die Sachbearbeiter" and below it, after a small label, "die Sachbearbeiterin". The label is needed because plural and feminine form can look alike (die Auszubildenden, die Auszubildende). Its plural is not shown, because it nearly always ends in "-innen". Words without a common feminine form (Mensch, Gast) leave the field out.
  - Only nouns with the article "der" can have it. For words like "der/die Angestellte" it is the same as `de`. One card covers both forms, so "Kollege" and "Kollegin" are not two cards.
  - `tr` and `en` stay the same for both forms, unless the language has two words.
  - Words above B1 may stay in a deck if people really meet them in daily life (decided by the human).
- Consequences: Extends D31. The script cannot know which nouns are people, so writers and `content-verifier` check that no feminine form is missing.
- Date: 2026-12-23 (human, details by the orchestrator)

## D38: The look of a card and the names of the ratings

- Context: The human tried the M2 preview. The card did not say whether a word is a noun or a verb, or which form is the plural. "How easily did you remember it?" with "Good" was unclear, and nothing said what to press if the word was not remembered. The page did not look like a card, and the font sizes did not show what matters.
- Decision (approved by the human with a mockup):
  - The card has a border and round corners. A click or tap on it shows the answer, in addition to the button.
  - Order and size: a small label for the part of speech; the German word, largest; its other forms, smaller, each after a label; the meaning, second largest; the example; its translation, small and muted.
  - Nouns: the word with its article stands alone. For people, the feminine form stands below it in the same size. The plural follows on its own line after "Plural". This replaces "der Antrag, die Anträge" in D31 and the label for the feminine form in D37. The front still shows article and plural (requirements 5.1).
  - Verbs: the past forms stay on the back, after "Past tense" / "Geçmiş zaman". The time under each rating ends in "tekrar" or starts with "again", so that name and time do not read as one sentence.
  - The question is "Did you remember the meaning?" / "Anlamını hatırladın mı?".

    | Rating | EN | TR |
    |---|---|---|
    | `again` | Not remembered | Hatırlamadım |
    | `hard` | Hard to remember | Zor hatırladım |
    | `good` | Remembered | Hatırladım |
    | `easy` | Very easy | Çok kolaydı |

- Consequences: Only the display changes. The rating values, the intervals (D34), the saved progress, the content files, and the analytics events stay the same.
- Date: 2026-12-23 (human, details by the orchestrator)

## D39: A daily goal instead of a limit

- Context: The human tried M2. "New cards left today: 0" was not clear, and a finished deck blocked all other decks. The plan and mockups for M2b are approved.
- Decision:
  - **A goal blocks nothing.** The saved data keeps its shape and stays at version 2. `newCardLimit` now holds the goal, and `cardDay.newCards` counts all new cards of the day, also those beyond the goal. The key `newCardLimit` keeps its name, with a comment in `progress.ts` that says why.
  - **Names:** `NEW_CARD_LIMITS`, `NewCardLimit`, and `chooseNewCardLimit` become `NEW_CARD_GOALS`, `NewCardGoal`, and `chooseNewCardGoal`. In the locales, `newCardLimit` becomes `dailyGoal`, and `pages.deck.done.limit` becomes `pages.deck.done.goal`. `new-card-limit-choice.tsx` and `new-cards-left.tsx` are replaced by one `daily-goal.tsx`.
  - **Pure functions:**

    ```ts
    // daily.ts
    EXTRA_NEW_CARDS = 10
    newCardsOn(last: CardDay | null, today: string): number     // 0 if last.day is not today
    newCardsLeft(last, goal, today): number                     // unchanged: up to the goal, never below 0

    // selection.ts
    cardsForToday(cards: Card[], progress: Pick<Progress, "cards" | "cardDay" | "newCardLimit">, today: string):
      { due: number; fresh: number; unseen: number }
      // fresh: min(unseen, newCardsLeft). unseen: all cards that were never rated
    selectCards(cards: Card[], saved: Progress["cards"], newCount: number, today: string, random: () => number):
      { due: string[]; fresh: string[] }                        // the caller decides how many new cards
    ```

  - **Goal on the page:** "Today's goal: 4 / 10 new cards" with a bar, then the choice of 5, 10, 20, 30 (the existing `Select`). Beyond the goal the text shows the real number ("20 / 10") and the bar stays full. The bar is `aria-hidden`, because the text says the same. If no deck has a new card left, "You have started all cards" replaces the goal and the choice.
  - **Start screens** (a deck and the mixed session) follow `cardsForToday`:

    | State | The screen shows |
    |-------|------------------|
    | `due + fresh > 0` | the counts and "Start", as before |
    | nothing, but `unseen > 0` | "You have reached today's goal!", why every new card means later reviews, and the button "10 more new cards" |
    | nothing, and `unseen` is 0 | the existing text `nothingDue`, no button |

    So cards that are due come before extra cards. The button shows `min(10, unseen)`. It starts a normal session with `newCount = EXTRA_NEW_CARDS`, as often as the user wants. After a reload in such a session, it offers a full 10 again.
  - **A changed goal** applies at once to the bar, the start screens, and the report. A running session keeps its cards.
  - **Deck list:** Each deck shows "Cards started: 10 / 40" and, as before, the cards to repeat today. New, Learning, and Known stay on the deck page, and the text that explains them (`pages.cards.stages`) moves there.
  - **`/b1`:** `CardsToday` no longer looks at the goal. It shows `onlyNew` whenever nothing is due and new cards exist.
- Consequences: Replaces the daily limit in D29 and D34 (`newCardsLeft` is now only the distance to the goal), and in D35 the signature of `selectCards`, "at most `newCardsLeft`", and the text about the limit. Two tabs can still go over the number, which no longer matters. More new cards mean more reviews later. The page says so, and nothing prevents it.
- Date: 2026-12-23 (goal and mockups: human, details: architect)

## D40: The mixed session

- Context: The user wants to practice without choosing a deck. D35 knows only sessions of one deck.
- Decision:
  - **Route:** `/b1/mixed`, file `routes/b1-mixed.tsx`, id `<lang>-b1-mixed`, a child of `b1-layout`. It is not under `/b1/cards/`, so it can never clash with a deck. The path has no parameter, so `getStaticPaths()` prerenders it without a change in the config: 45 pages instead of 43. The HTML has the title and the explanation, but no counts.
  - **Session id:** `CardSession.deckId` is a deck id or `MIXED = "mixed"` (in `card.ts`), the same value as in the events. `validate-decks.ts` rejects a deck with this id.
  - **Selecting:** `selectCards` and `cardsForToday` stay the only functions for this. A mixed session passes other cards to them:

    ```ts
    // selection.ts
    mixDecks(decks: DeckFile[], saved: Progress["cards"]): Card[]   // all cards of all decks
    // decks.ts
    ALL_CARDS: Card[]                                               // for counts
    ```

    - `mixDecks` sorts the decks by the number of started cards, fewest first, and equal ones by `order`. Then it takes the first new card of each deck, then the second of each, and so on, always in file order. The started cards follow at the end, because `selectCards` sorts the due ones itself.
    - So 10 new cards come from all 9 decks, and with a goal of 5 the other decks get their turn the next day. Nothing has to be saved for this.
    - The due cards come first, the longest overdue first over all decks, then the new ones.
  - **At most 40 due cards in one session:** `MAX_DUE = 40` in `selection.ts`, applied by `selectCards` to every session. 40 is a whole deck today, so it changes nothing for a deck. After a long break, a mixed session could have hundreds of cards, and the user would never reach the new cards or the report. The cards that waited longest come first, and the report offers the rest at once (D41). The box and the start screen show the real number of due cards. Above 40 they add "One session has up to 40 cards to repeat."
  - **Starting:** `src/b1/start-session.ts` is used by the box, the start screen, and the report. It selects, calls `startCardSession`, and sends `flashcard_session_started`. It is the one file in `src/b1` that sends an event, because three components would repeat this code. It gets the cards as a parameter, so it does not import `decks.ts`.

    ```ts
    startSession(deckId: string, cards: Card[], progress: Progress, today: string, newCount: number): boolean
    // false: nothing selected, for example because another tab was faster. No session, no event
    ```

  - **The box "Today's cards"** (`mixed-cards.tsx`) on `/b1/cards` follows the table in D39. Its button is a real button: it starts the session and then navigates to `/b1/mixed`, so one tap is enough. It is disabled while the progress is `null`. If a mixed session is running and is not a practice round, it only navigates, and the session goes on.
  - **Opening `/b1/mixed` directly** shows the start screen. It never starts by itself (D35).
  - **Components:** `Flashcards` gets `deckId`, `cards`, and `keyArea` instead of `deck`. `FlashcardStart` and `DeckCounts` get `cards`. `FlashcardView` gets an optional `deckTitle`, shown next to the part of speech in the UI language, only in mixed sessions.

  | What happens | Result |
  |--------------|--------|
  | Reload | The session is gone, the ratings are saved. The start screen shows what is left |
  | Language switch | The session goes on, because the path is the same in both languages |
  | Two tabs | Each has its own session. A card rated in both is saved once (D36) |
  | Midnight | The cards stay. Each rating counts for the day on which it is made |
  | A deck session is started while a mixed one is open, or the other way round | The new one replaces the old one, as in D35 |
  | No new cards left anywhere | The session has only due cards. Without due cards there is no button |

- Consequences: Replaces "one session covers one deck" and "due cards have no limit" in D35, and extends the files in D32 that may import `decks.ts` by `b1-mixed.tsx` and `mixed-cards.tsx`. A session has at most 70 cards (40 due, 30 new).
- Date: 2026-12-23 (mixed session: human, details: architect)

## D41: The report and the practice round

- Context: After a session, nothing showed the result or what to do next. The history by day is not saved, and the shape of the progress must not change.
- Decision:
  - **In memory only:** `CardSession` gets two fields. Both are gone after a reload, like the session.

    ```ts
    ratings: Partial<Record<string, Rating>>;   // by card id, the FIRST rating in this session, as the user chose it
    practice: boolean;                           // true: nothing is saved

    startCardSession(deckId: string, cardIds: string[], practice = false): void
    // nextCard stores the rating if the card is not a repeat

    // session-view.ts
    sessionReport(session): { cards: number; remembered: number; hard: number; again: number; hardIds: string[] }
    // remembered: good and easy. hardIds: again and hard, in the order of the session
    nextStep(hardCount: number, today: { due: number; fresh: number }): "practice" | "more_cards" | "tomorrow"
    ```

  - **The report** (`flashcard-summary.tsx`) shows, in this order: the number of cards; remembered, hard, not remembered; the hard words with article and meaning, if there are any; the cards started, "10 / 40" for a deck and the sum of all decks ("57 / 360") for a mixed session; the cards due tomorrow; the next step; the quiet link "See all decks". The button of the next step is in the sticky bar, so a long list of words does not hide it.
  - **Due tomorrow** counts all decks, also after a deck session: `deckStats(ALL_CARDS, cards, addDays(today, 1)).due`. Cards still due today are included, so it is the number the box will show tomorrow if the user stops now. With the step `more_cards` this line is left out, because it would count the cards that are still due today a second time. With the step `tomorrow`, nothing due tomorrow, and new cards left, one line replaces it: come back for new cards.
  - **Goal reached:** if today's goal is reached, every report says so below the heading, also with hard words. The step `tomorrow` then only says to come back. (Changed in M2c-06: the report says "You have finished today's cards!", only if no repeats are left either, and the short report after a round does not say it.)
  - **Exactly one next step,** the first that fits, from `cardsForToday(ALL_CARDS, ...)`:

    | Step | When | What it does |
    |------|------|--------------|
    | `practice` | there are hard words | starts the practice round |
    | `more_cards` | `due + fresh > 0` over all decks | starts a mixed session, from a deck page with navigation to `/b1/mixed` |
    | `tomorrow` | otherwise | text only: today's goal is reached, or all cards are started |

    `more_cards` also covers due cards that are left, in other decks or above the 40 of D40. Otherwise the report would say "come back tomorrow" while the box says "12 to repeat". The text names both numbers. The step follows the current progress, so it is right after midnight, after a changed goal, and after ratings in another tab. "10 more new cards" is not in the report. It is on the start screens and in the box.
  - **The event needs the same step** at the last rating. `rateCard` therefore returns the progress after the rating (`Progress`), and the handler passes it to `nextStep`.
  - **The practice round** has the same `deckId` and the hard words in the order of the report. It replaces the finished session, so its report is gone.
    - The handler does not call `rateCard`: no ratings, due dates, streak, or goal. It sends no `flashcard_rated` and no `flashcard_session_completed`.
    - **Two buttons:** "Not remembered" (`again`, "again in this round") and "Remembered" (`good`, "done for this round"). The four ratings differ only in the due date, and nothing is saved here. The keys are 1 and 2, and the hint about the keys says so.
    - A line above the card says that this is practice and changes no dates.
    - **Not remembered again:** the word comes back at the end of the round until it is remembered.
    - **At the end** a short report shows the number of words, that nothing was saved, the cards due tomorrow, and the next step. It is computed with `hardCount` 0, so it never offers another round. Every word was remembered once by then, and it comes back on its due day anyway.
    - **Leaving:** opening a deck from the list or pressing the button in the box ends a practice round, so that it never hides cards that are due. `closeFinishedSession` becomes `closeOldSession` and also closes a practice round. After a reload the round is gone, and nothing is lost. A language switch keeps it.
  - "Back to the start of this deck" is removed from the summary, and with it `closeCardSession`, because the report has one step and one quiet link.
- Consequences: Replaces the summary in D35. A report cannot be opened again after a reload, a new session, or a practice round. A history needs saved data and comes after M3 with its own decision. The user can never lose a due date through practice.
- Date: 2026-12-23 (report and practice round: human, details: architect)

## D42: How M2b is split

- Context: M2b-02 to M2b-04 change the same files, so they are built one after the other, in this order.
- Decision: Each task also changes `tr.json`, `en.json`, the existing tests that its change breaks, and `src/analytics/events.ts` as marked in the tracking plan.

  | Task | New files | Changed files |
  |------|-----------|---------------|
  | M2b-02 (D39) | `components/daily-goal.tsx` | `b1/`: `card.ts`, `daily.ts`, `selection.ts`, `actions.ts`. `progress/progress.ts` (type names and a comment only). `components/`: `flashcards.tsx`, `flashcard-start.tsx`, `deck-link.tsx`, `cards-today.tsx`. `routes/`: `b1-cards.tsx`, `b1-deck.tsx`. Removed: `new-card-limit-choice.tsx`, `new-cards-left.tsx` |
  | M2b-03 (D40) | `routes/b1-mixed.tsx`, `components/mixed-cards.tsx`, `b1/start-session.ts` | `routes.ts`, `scripts/validate-decks.ts`. `b1/`: `card.ts`, `decks.ts`, `selection.ts`. `components/`: `flashcards.tsx`, `flashcard-start.tsx`, `flashcard-session.tsx`, `flashcard-view.tsx`, `deck-counts.tsx`. `routes/`: `b1-cards.tsx`, `b1-deck.tsx` |
  | M2b-04 (D41) | none | `b1/`: `card-session.ts`, `session-view.ts`, `actions.ts`. `components/`: `flashcards.tsx`, `flashcard-session.tsx`, `flashcard-summary.tsx`, `rating-buttons.tsx`, `deck-link.tsx`, `mixed-cards.tsx` |

  - M2b-02 puts the goal at the top of the cards page. M2b-03 adds the box above it and the heading "Or choose a deck".
  - `flashcard_rated` always sends `card.deckId`. The other events send the `deckId` of the session.
- Consequences: Each task can be released alone. After M2b-02, extra cards work in every deck. After M2b-03, the mixed session ends with the old summary.
- Date: 2026-12-23 (architect)

## D43: Progress version 3, the week, and the bar of today

- Context: The B1 page shows the days of this week and one bar for today. Version 2 knows only the last day, its new cards, and the streak. Data change A is approved by the human.
- Decision: One new field. All other fields stay, also `cardDay`.

  ```ts
  // progress.ts
  version: 3;
  cardsByDay: Record<string, number>;   // "2026-12-24": different cards rated on that day. No entry: none, or not known
  ```

  - **What counts:** `rateCard` adds 1 for today if the card is new or due just before the rating. After any rating a card is due tomorrow at the earliest, so a repeat in the same session or a second tab never counts twice. A practice round does not call `rateCard`, so it does not count. After midnight, a card that comes back after Again is due again and counts for the new day.
  - **Default and migration:** The default is `{}`, and `steps[2]` adds `cardsByDay: {}`. Version 1 runs through both steps. No number is made up for earlier days: which days were practiced is still known from `cardDay` (below). On the day of the update, cards rated before it are missing in the bar.
  - **Validation:** an object in which every key is a valid day and every value a whole number from 1. As in D21, a damaged field falls back alone.
  - **No limit on the history.** One day is about 20 bytes, so ten years are about 75 KB. The page "My progress" after M3 can use it.
  - **An older open tab** sees version 3 as `newer`: it writes nothing and asks for a reload (D21). The same happens if an older version of the app is deployed again: the progress looks empty there, but is not lost.
  - **Pure functions:**

    ```ts
    // lib/day.ts
    weekOf(day: string): string[]          // the 7 days from Monday to Sunday
    // daily.ts
    isPracticed(progress: Pick<Progress, "cardsByDay" | "cardDay">, day: string): boolean
      // has an entry, or is one of the last `cardDay.streak` days up to `cardDay.day`
    todayBar(cards: Pick<Card, "id">[], progress, today: string): { done: number; total: number }
      // done = cardsByDay[today] ?? 0, total = done + due + fresh, from cardsForToday
    ```

  - **The bar never jumps back.** Rating a due card or a new card within the goal moves 1 from the rest to `done`, and `total` stays. A new card beyond the goal adds 1 to both. Only a new day or a higher goal lowers the bar, and the user chooses the goal.
  - **The streak still counts only cards** (D36), and the text says so: "3 days in a row with word cards". The goal, the week, and the bar are also about cards, and the days of earlier test answers are not known. Counting both would silently change the meaning of saved numbers.
- Consequences: Replaces the shape in D33. `todayBar` lives in `selection.ts` if `daily.ts` would otherwise import in a circle. A longer day in another time zone can count a card on two days, which is accepted.
- Date: 2026-12-24 (field: human, details: architect)

## D44: The word marked in the example

- Context: Data change B is approved. The word can be inflected ("Gäste") or separated ("tut ... weh"). A list of word parts would be ambiguous: "Der Schriftsteller liest heute **aus** seinem neuen Buch **vor**" shows that small words can occur in other roles.
- Decision:
  - **Field:** `exampleMarked: string`, required. It is a copy of `exampleDe` with square brackets around the word:

    ```json
    "exampleDe": "Wenn ich lange am Computer sitze, tut mir der Nacken weh.",
    "exampleMarked": "Wenn ich lange am Computer sitze, [tut] mir der Nacken [weh]."
    ```

    A person sees the mark in its sentence, and no rule about positions is needed. `exampleDe` stays unchanged.
  - **What is marked:** the word itself in its form in the sentence. Verbs: the verb and its separated prefix, or the participle, but not "haben", "sein", "werden", or "sich". Nouns: without the article. Phrases: all their words that are fixed.
  - **Validation (errors):**
    - without the brackets, the text is exactly `exampleDe`;
    - at least one mark, brackets in pairs, not empty, not nested, without spaces at the edges;
    - only whole words: no letter directly outside a bracket;
    - if `de` (without "sich "), `plural`, `feminine`, or a part of `forms` stands as whole words in the sentence, at least one mark covers one of them.
  - **Limit:** for inflected forms that no field contains, the script cannot know whether the right word is marked. `content-verifier` reads those (39 cards). The script also accepts half of a separated verb and a mark that is too wide.
  - **Filling it:** `content-engineer` fills the literal matches with a script that is not kept, and the rest by hand.
  - **Display:** `FlashcardView` splits `exampleMarked` at the brackets and shows the marks in `<b>`: bold, in the normal text color, without underline, because underlined words look like links. Screen readers read the sentence as before. The front stays without the example.
- Consequences: Extends the model in D31 and requirements 5.1. A change of `exampleDe` without `exampleMarked` fails the validation. The decks grow by about 25 KB before compression.
- Date: 2026-12-24 (field: human, shape: architect)

## D45: The translation follows the page language

- Context: The user had to choose the language of the questions, although the page language already says it.
- Decision:
  - **The saved shape stays.** `contentLanguage: "de"` now means "translation hidden". `null`, `de_tr`, and `de_en` all mean "shown in the page language". So an old "German only" stays hidden, and `de_tr` on an English page now shows English. `activeContentLanguage(saved, language)` is the only place with this rule.
  - **Button:** `QuestionView` shows "Hide translation" or "Show translation" at the place of the question's translation, with the short note "Draft translation, not official" while it is shown. It is one button whose text changes, so the focus stays on it. It calls `chooseContentLanguage("de")`, or the mode of the page language to show it again. It applies to all questions at once.
  - **Where:** everywhere a question is shown: practice, study, review, results, the running exam, and the home page. One place in the code, and no page without a way back.
  - **Exam simulation:** It follows the same setting, as before. The start screen says in one line that the real test is only in German, and has the same button. Hiding by default would change the exam for users without asking them. The human confirmed this (2026-12-24): the translation stays visible in the simulation until the user hides it.
  - **Explanations** stay in the page language, also when the translation is hidden.
  - `ContentLanguageChoice` is removed. `SettingsLink` stays only on the review page, for the state. The other pages have the state choice themselves or do not need it.
- Consequences: Replaces the content language part of D21. Users can no longer read English pages with Turkish translations; they switch the page language. `requirements.md` 4.3 no. 6 needs a new text. Proposal for the orchestrator: "**Translation of the content**: in the page language. The user can hide it at every question. Persist the choice."
- Date: 2026-12-24 (rule: human, details: architect)

## D46: Facts about the content, and starting from another page

- Context: The home page needs one question, the totals, and today's cards, but must not load the catalog or the decks (D23, D32). "Continue" must start at once, but the session needs the content of the next page.
- Decision:
  - **Content facts:** `scripts/content-facts.ts` reads the content files while Vite starts. `vite.config.ts` and `vitest.config.ts` pass the result through `define`, and `src/content-facts.ts` exports it with types. Nothing is copied by hand, so nothing can get out of date. The dev server needs a restart after a content change.

    ```ts
    export const FACTS: {
      firstQuestion: Question;    // gen-006. The build fails if it is missing
      generalCount: number;       // 300
      stateCount: number;         // 10, the same for every state (validated)
      cardIds: string[];          // of all decks
    }
    questionTotal(state: StateCode | null): number      // 300 without a state, otherwise 310
    ```

    - `cardIds` is about 5 KB before compression. With it, the home page calls the same `cardsForToday` as the B1 page, and the numbers are always equal. Counting only saved entries would keep removed cards due forever (D36). `cardsForToday` and `deckStats` therefore take `Pick<Card, "id">[]`.
    - A generated file in the repository was the alternative, but it needs a command that people can forget. A route `loader` would add a data request to every visit from another page.
  - **Start requests:** `src/lib/start-request.ts` keeps one value in memory:

    ```ts
    requestStart(what: "practice" | "cards"): void    // in the click handler, then navigate
    takeStartRequest(what): boolean                   // true once, then it is empty
    ```

    - `Practice` and `Flashcards` (only for `MIXED`) take it in a layout effect, as soon as they have the content and the progress. If a session is already running, it goes on. A finished session or a practice round of cards is replaced. A reload or a direct visit has no request, so nothing starts by itself (D35). A request is only valid for the navigation it was made for: if the user goes somewhere else before the page is ready, it is dropped.
    - Practice starts with `nextPractice(all, progress, random): string[]` in `practice.ts`: the questions not answered yet, else the wrong ones, else all, always mixed and in random order. Cards start as with the button in the box "Mixed deck".
    - `flashcard_session_started` is then sent from this effect, exactly once per request.
- Consequences: Extends D36: the home page may show due cards now. A few KB of content are part of the code of `/` and `/test`. The options on the start screen of practice stay reachable: "End practice", then "New practice".
- Date: 2026-12-24 (architect)

## D47: The home page

- Context: Mockups for new and returning users are approved. The page is prerendered and cannot know who visits.
- Decision:
  - **Returning** means: at least one entry in `results`, `cards`, or `attempts`, or a running exam (`isReturning(progress)` in `src/progress/progress.ts`). Only a chosen state, a bookmark, or a study place does not count.
  - **New user:** the parts in the order of the mockup. The note about both requirements says "usually", mentions other requirements and exemptions, and links to the BAMF page that is recorded in `docs/sources.md`.
  - **The question** uses `QuestionView` with `FACTS.firstQuestion`.
    - The first answer is final. The page then shows whether it was right, the explanation, and the button "Continue practicing" (`requestStart("practice")`).
    - **It counts** through `recordPracticeAnswer`, like every practice answer. It is a real question, and practice does not show it again as new.
    - The user is now "returning", but the view stays until the page is left. After a reload or a language switch, the view for returning users appears.
  - **Returning user:** one box with one main button. The first case that fits:

    | Case | Box | Button |
    |------|-----|--------|
    | an exam is running | "Your exam is running" | to `/test/exam`, which also handles an exam whose time is over (D22) |
    | cards started, and `due + fresh > 0` | "14 cards are waiting", "10 new words, 4 to repeat" | `requestStart("cards")`, to `/b1/mixed` |
    | cards started, nothing left today | "Today's cards are done" | "Continue practicing" ("Start practicing" if no question was answered yet): `requestStart("practice")`, to `/test/practice` |
    | no cards started | "120 / 310 questions" | `requestStart("practice")`, to `/test/practice` |

    Below it are two bars, each a link to its section: answered questions (`countAnswered`) of `questionTotal(state)`, and started cards of all cards. A section that was not started shows 0. The streak appears only if it is above 0.
  - **No jump on load:** The HTML contains the view for new users, which is right for first visits and search engines. A script of one line in the `<head>` sets `data-saved` on `<html>` if saved progress exists. While `useProgress()` is `null`, CSS hides the content below the header with `visibility: hidden` if this attribute is set. So a returning user never sees the wrong view. Meanwhile the page shows "Loading…" and the footer. If the app is not ready after 10 seconds, CSS shows the view for new users, so the page is never empty. The text of the script is a constant in `storage.ts`, the only file that touches this storage key (D21).
  - The `h1` is one `PageHeading` in both views: "Alman vatandaşlığına hazırlan" or "Bugün".
- Consequences: Replaces `HomeProgress` and `HomeB1Progress`, and the two large cards in requirements 3 and 6. If the JavaScript of the app fails to load, returning users see an empty page between header and footer. A strict Content Security Policy in M4 must allow this script by its hash.
- Date: 2026-12-24 (views: human, details: architect)

## D48: The citizenship test page

- Context: The page had 73 words for a new user, a language question, and four equal boxes.
- Decision:
  - **State:** with a state, one line "State: Berlin" with the button "Change", which shows the select and moves the focus to it. Without a state, the select is there at once. The hint is one short sentence.
  - **Box:** `countAnswered` of `questionTotal(state)`, a bar, and the main button "Start practicing" or, after the first answer, "Continue practicing" (`requestStart("practice")`).
  - **Three links:** exam simulation (33 questions, 60 minutes, and the note if one is running), read with answers, wrong and saved questions with the number of wrong ones ("8 wrong", none at 0). The number is `countWrong(progress)` in `stats.ts`: ids on the wrong list, for general questions and the chosen state, found by the ids like `countAnswered`. So the page needs no catalog.
  - **What the mockup leaves out:** accuracy and the exam average (requirements 4.3 no. 7) have no place on the page. `TestProgress` moves to `/test/results`, and the box gets a quiet link "Detailed results" once something is answered. On the results page it also appears without an attempt.
- Consequences: Extends D17: `/test/results` is no longer only about exams, so its title and texts change.
- Date: 2026-12-24 (page: human, details: architect)

## D49: One Deutsch B1 page

- Context: `/b1` and `/b1/cards` become one page.
- Decision:
  - **Address:** The page is `/b1`. `/b1/cards/:deckId` and `/b1/mixed` stay, so links to decks and the prerendering of the decks do not change. The route `cards` and `b1-cards.tsx` are removed: 43 prerendered pages instead of 45.
  - **Old address:** a temporary redirect in `vercel.json` from `/tr/b1/cards` and `/en/b1/cards` to `/b1` of the same language. It is not permanent, so the address can be used again. The dev server and a local preview have no redirect and show the not-found page. All links in the app change to `/b1`: `back-link.tsx`, `button-link.tsx`, and the back links of the deck and mixed pages. Their text is "Back to Deutsch B1".
  - **Titles:** `pages.b1` gets a title and description that name the flashcards. `pages.cards.title` and `description` are removed.
  - **Order:** `h1`; the streak and the week; the box "Mixed deck"; the decks; the goal; one short line that the translations are drafts.
  - **Week:** a list of 7 days with `weekOf(today)`. Each day is done (`isPracticed`), today, or open, with a sign and a text for screen readers, not only a color. A missed day looks open, without blame. The names come from `Intl.DateTimeFormat`. Before the day is known, 7 empty places keep the height.
  - **Box:** "Today: 14 cards", and after the first card "Today: 5 / 14 cards" with `todayBar`; below it what is left, "10 new words, 4 to repeat"; the button "Start". A running session, nothing left with 10 more new cards, and nothing at all behave as in D40.
  - **Decks:** each with its bar, "10 / 40", and the cards to repeat if there are any.
  - **Goal:** a closed `<details>` below the decks, "New words per day: 10", with the select inside. The separate goal line and bar (D39) are gone. New cards and repeats now share one bar.
- Consequences: Replaces the two pages in requirements 3, D30, D36, and D40, and the goal on the page in D39. `CardsToday` is removed. After the review, the page shows what is left ("Left: 5 new words, 4 to repeat") once a card is done, the streak says "3 days in a row", and "How does it work?" on the start screens disappears after the first rated card. The line that tips are coming soon leaves this page and stays on the About page. M3 adds the tips here. The redirect must be tested on a preview.
- Date: 2026-12-24 (page: human, details: architect)

## D50: How M2c is split

- Context: M2c-02 to M2c-04 share the locale files and `events.ts`.
- Decision: The order is M2c-02, M2c-04, M2c-03. M2c-03 comes last, because it uses the facts and start requests of M2c-02 and links to the page of M2c-04. **M2c-05 shares no file with the others and can run at the same time as any of them,** in its own worktree. Each task also changes the tests that it breaks. M2c-02 to M2c-04 also change `tr.json`, `en.json`, and `events.ts`.

  | Task | New files | Changed files |
  |------|-----------|---------------|
  | M2c-02 (D45, D46, D48) | `scripts/content-facts.ts`, `src/content-facts.ts`, `lib/start-request.ts`, `components/translation-toggle.tsx`, `components/state-line.tsx` | `vite.config.ts`, `vitest.config.ts`. `citizenship/`: `content-language.ts`, `practice.ts`, `stats.ts`. `components/`: `question-view.tsx`, `practice.tsx`, `practice-start.tsx`, `exam-start.tsx`, `review.tsx`, `results.tsx`, `settings-link.tsx`, `state-choice.tsx`, `test-progress.tsx`. `routes/`: `test.tsx`, `test-study.tsx`, `test-results.tsx`. Removed: `content-language-choice.tsx` |
  | M2c-04 (D43, D49) | `components/week.tsx` | `progress/progress.ts`, `lib/day.ts`, `routes.ts`, `vercel.json`. `b1/`: `daily.ts`, `selection.ts`, `stats.ts`, `actions.ts`. `components/`: `mixed-cards.tsx`, `daily-goal.tsx`, `deck-link.tsx`, `back-link.tsx`, `button-link.tsx`, `flashcard-start.tsx`, `flashcard-summary.tsx`. `routes/`: `b1.tsx`, `b1-deck.tsx`, `b1-mixed.tsx`. Removed: `b1-cards.tsx`, `cards-today.tsx` |
  | M2c-03 (D46, D47) | `components/first-question.tsx`, `components/home-today.tsx` | `routes/home.tsx`, `root.tsx`, `app.css`, `progress/progress.ts`, `progress/storage.ts`, `components/flashcards.tsx` (takes the start request), `docs/sources.md`. Removed: `home-progress.tsx`, `home-b1-progress.tsx` |
  | M2c-05 (D44) | none | `content-engineer`: `content/b1/decks/*.json`, `b1/card.ts`, `scripts/validate-decks.ts`. Then `frontend-dev`: `components/flashcard-view.tsx`, `tests/fixtures/cards.ts` |

- Consequences: The saved data changes only in M2c-04, so version 3 appears in one release. `requirements.md` 3, 4.3 no. 6, 5.1, and 6 need small updates by the orchestrator.
- Date: 2026-12-24 (architect)

## D51: Home page that explains itself, cards on one screen, fewer notes

- Context: The human tried M2c. The home page did not say what the app is, its two bars were wrong for whole sections (Deutsch B1 will also have tips), and the notes about drafts disturbed. At 375 x 629px a card session stood 151px down the page from the first card on. A look at other sites (Migrando, IIENSTITU, Duolingo, Babbel, Brilliant, NN/g on home pages) showed: they say what they are before they ask for anything, and good return screens name the exact place to go on.
- Decision:
  - **Home, new user:** a dark box with the heading, one sentence, and "free, no account"; the first question under "Let's start with a question"; one box per section that says why it matters for the application and what to do there. No sentence that the question can appear in the real test. The note about requirements and the BAMF link move to the About page.
  - **Home, returning user:** streak and week; a dark box that names the place to go on; one box per section with a row for each part (practice, mistakes, exam simulation, flashcards, tips) and its own number. No bar for a whole section.
  - **Tips:** "coming soon", not a link, until M3 replaces it.
  - **Card session:** the back link, a bar, and the number are one row, so the card and the four buttons fit on one phone screen. The page does not move between cards.
  - **Rating buttons:** red, orange, green, blue. The words stay, because color alone is not enough.
  - **Notes about drafts and unofficial translations:** only on the About page. `status` and `translationStatus` stay in the data. The footer keeps the independence disclaimer.
  - **About and legal pages:** get a back link to the home page.
- Consequences: Replaces the layouts of the home page in D47, the draft lines in D38, D45 and D49, and the unofficial-translation disclaimer in the footer. Saved data does not change.
- Date: 2026-12-24 (human, details: orchestrator)

## D52: First visit and the way back

- Context: On a first visit the question asked for an action before the two sections were in view (they began one and a half screens down). "Next question" led into a practice of 299 questions without saying so and skipped the page of the citizenship test. From practice, the home page was two steps away through a page that the user may never have seen.
- Decision:
  - **Order on the first visit:** the dark box, both sections as short rows, then the question ("Try a question"). Both sections must be in view on a phone without scrolling.
  - **After the answer:** the explanation stays, then "What would you like to do next?" with two links: the page of the citizenship test (main) and the page Deutsch B1. No practice starts by itself from the home page's first question.
  - **Way back:** pages below a section show the path "Home > German B1 > Mini lessons", and all parts are links. Below 48rem, so on phones and with large text, only the last part is shown, as one link back to the page above: "‹ Mini lessons" (request of the human, 2026-12-25: on a phone the path repeated the lower menu, and one link is easier to hit than three). Where the lower menu is hidden, the home page is reached through the name at the top. CSS decides, so nothing jumps. The pages of the sections keep "Back to home". A running card session keeps its arrow, because it has no room.
  - **State on the citizenship test page:** below the practice box and above the list with the exam. Above it, new users could think that they must choose a state first (after the review).
- Not chosen: a bottom navigation bar. It would sit on top of Safari's own bar and take room from questions and cards.
- Consequences: Replaces the order for new users in D51 and "Next question" in D47. One more tap to the next question, but the user knows where they are. Saved data does not change.
- Date: 2026-12-24 (human, details: orchestrator)

## D53: Start screen of a deck, first question without a trace

- Context: A new user who opened a deck saw "New: 40, Learning: 0, Learned: 0", an explanation of the word "Learned", general instructions, and "10 new words" next to a button. Nothing said what the deck is about or why it is worth starting. And the one question on the home page made a visitor a "returning user" with one answered question, although they only tried it.
- Decision:
  - **Description:** each deck says in one sentence when its words are useful. It is in the deck file (`description`, already planned in the data model). The number of words is not repeated here: the list of decks shows it.
  - **First time in a deck:** the first German words of the session as a preview, then the button. No progress, because there is none yet.
  - **Progress in a started deck:** one bar with one line, "18 / 40 words, 6 learned" (box 4 or 5, D34). The second part appears from the first learned word on. Not "remembered", because the report uses that word for the cards of the session. The mixed deck and the report after a session show the same.
  - **Numbers, not percent:** 40 is small enough to picture, each session visibly moves it by about 10, and "25%" leaves open of what (started or learned). All other progress in the app is also in numbers.
  - **Tried and dropped:** a grid with one box per word. It needed an explanation and a legend, took the place of four lines, and said no more than the bar (human, 2026-12-24).
  - **Button:** filled, and it says what happens ("Start with the first 10 words", "Study today's 14 cards"). The separate text next to it goes.
  - **"How it works" goes:** the card itself says "Show answer", and the rating buttons say when a card comes back.
  - **First question on the home page:** a try. It writes nothing to the saved progress, so the visitor stays a new user, the counts stay at 0, and practice can show the question. The analytics event stays.
  - **List of decks on the B1 page:** a deck that was not started shows only its number of words, without "0 / 40" and an empty bar.
- Consequences: Replaces "It counts" in D47 and the counts on the start screen in D38. The question on the home page can be answered again on the next visit.
- Date: 2026-12-24 (first question: human; details: orchestrator)

## D54: The data model of a tip

- Context: P12 and P14 are approved: one JSON file per tip, 4 kinds of exercises, tap only. One model must fit 20 topics, from tables of endings to ready phrases, at 320px.
- Decision: `src/b1/tip.ts` holds the types, like `card.ts` without imports, so that Node can load it.

  ```ts
  export const TIP_GROUPS = ["sentences", "verbs", "cases", "topics", "writing-speaking"] as const;  // in the order of the list
  export type TipGroup = (typeof TIP_GROUPS)[number];
  export type Text = { tr: string; en: string };              // [brackets]: a German word
  export type Example = { de: string; tr: string; en: string };  // [brackets] in de: the part that matters
  export type Cell = string | Text;                           // string: German
  export type Table = { columns: Cell[]; rows: Cell[][] };    // the first column names the row

  export type Tip = {
    slug: string;                       // "satzbau", also the file name
    group: TipGroup;
    order: number;                      // the number of the topic sheet, 1 to 20, unique over all tips
    status: "draft" | "reviewed";
    title: Text;
    description: Text;                  // one sentence, for the list and the meta description
    trick: Text;                        // "Püf noktası"
    rules: { title: Text; text: Text; table?: Table; examples: Example[] }[];   // 2 to 4 rules, 1 to 3 examples
    mistake: { wrong: string; right: string; why: Text };                       // with brackets
    phrases?: { title: Text; items: Example[] }[];   // no brackets, because the text is copied
    decks?: string[];                   // deck ids
    exercises: Exercise[];              // 5
  };

  type Base = { id: string; meaning: Text; explanation: Text };   // id: "satzbau-1"
  export type Exercise = Base & (
    | { kind: "gap"; de: string; hint?: string; answer: string; distractors: string[] }
    | { kind: "build"; right: string[] }
    | { kind: "mistake"; wrong: string; right: string }
    | { kind: "reply"; de: string; answer: string; distractors: string[] }
  );
  ```

  - **Slug:** `a` to `z` and single hyphens, in German like the deck ids, because both languages share it. It is in the URL, the saved data, and the events, so it never changes and is never used again. Pilots: `satzbau` (01), `verben-mit-praepositionen` (14), `sprechen` (20).
  - **Brackets** work as in D44, but `de` is the only copy, so nothing can drift apart. In TR and EN texts they mark German words. Both are shown in bold, and the German words get `lang="de"` for screen readers.
  - **Tables at 320px:** 2 to 5 columns, and the cells wrap. What does not wrap is a long word, so the longest word per cell is limited: 18 characters with 2 columns, 11 with 3, 8 with 4, 6 with 5. That fits "Nom. der die das die" and "ihnen/Ihnen". Long headers are shortened ("Akk."). Verb lists have two columns: the verb with its preposition, and the meaning. Word order needs no format of its own: a table with up to 3 columns, or marked examples.
  - **Exercises:**

    | Kind | Written as | The user |
    |------|------------|----------|
    | `gap` | `de: "Heute ___ ich zu Hause."`, `hint: "bleiben"` | taps one of 3 or 4 options |
    | `build` | `right: ["ich \| lerne \| heute \| Deutsch.", "heute \| lerne \| ich \| Deutsch."]` | taps parts in order, then "Check". A tap on a placed part puts it back |
    | `mistake` | `wrong: "Ich freue mich [für] den Urlaub."` hidden brackets, `right: "Ich freue mich [auf] den Urlaub."` | taps the wrong word |
    | `reply` | `de`: what the other person says | taps one of 3 replies |

  - **Right answers:** `gap`, `mistake`, and `reply` have exactly one. If a second option is also right, the options must change. `build` lists **all** right orders, and the first is the model answer. Use parts of several words ("zu Hause") to keep the list short. After the answer, the page also shows the other right orders.
  - **Capital letters and punctuation in `build`:** parts are written as in the middle of a sentence, so "ich" is small and only nouns, names, and "Sie" are capital. Commas and the end mark are written in `right`, but are not on the parts and are not checked. The end mark stands behind the empty places from the start, so a question cannot be confused with a statement. The finished sentence is shown with its capital letter and commas. **Changed after checkpoint 1 (human, 2026-12-24):** the small letter and the missing comma looked like mistakes. The part in first place now gets its capital letter as soon as it is placed, and a comma appears between two placed parts as soon as they stand next to each other as in a right order. No note explains this (human). The words to choose from stay small, so nothing is given away.
  - **`meaning`** is the translation of the German sentence. For `build` it is the task and shown at once. For the others it appears after the answer, because it could give the answer away.
  - **Order of options and parts:** alphabetical, ignoring capital letters, with a plain comparison instead of `localeCompare`. Nothing is random, so prerendering, hydration, a reload, and tests always agree. The price: a repeated exercise looks the same. `tilesOf(right)` and `inOrder(texts)` live in `tip.ts`, and the script and the app both use them.
  - **For writers (UI review of M3-03):** a rule text has at most two short sentences and leaves out what the table or an example already shows. The marks in an example show the whole pattern: "[weil] ... [hat]", "[freue mich] [auf]".
- Consequences: Extends requirements 5.2. The script cannot judge German: whether a distractor is also right or a right order is missing is checked by `content-verifier` for every exercise.
- Date: 2026-12-24 (format and kinds: human, details: architect)

## D55: Validation of the tips

- Context: Broken data must fail before it reaches a user.
- Decision: `scripts/validate-tips.ts` has `validateTips(files: { name: string; data: unknown }[], deckIds: string[]): string[]`, called by `validate-content.ts`. The bracket check of `validate-decks.ts` moves to `scripts/marks.ts` and is used by both. It reports:
  1. **File:** not an object, unknown or missing fields at any level, `slug` not equal to the file name or with other characters, `group` or `status` not in the list, `order` not a whole number from 1 or used twice.
  2. **Texts:** missing TR or EN, empty, spaces at the edges, an em dash, not NFC, longer than the limit: title 40 characters, description 90, trick 160, rule title 40, rule text 220, German example 90, explanation and `why` 200.
  3. **Brackets:** not in pairs, nested, empty, or around a part of a word; none in `de` of a rule example, or in `mistake.wrong` and `mistake.right`; any in phrases, gaps, options, or replies.
  4. **Numbers:** rules not 2 to 4, examples not 1 to 3, exercises not 5, empty `phrases` or `decks`.
  5. **Tables:** not 2 to 5 columns, no rows, a row of another length, a word over the limit in D54, an empty cell (only the first column title may be empty).
  6. **Decks:** an id that does not exist, or twice.
  7. **Exercise ids:** not the slug, a hyphen, and a number, or used twice.
  8. **`gap` and `reply`:** not exactly one `___` in a gap, none allowed in a reply; not 2 or 3 distractors (`reply`: exactly 2); two equal options, also if only capital letters differ.
  9. **`build`:** not 4 to 8 parts; an order that does not use exactly the parts of the first one; the same order twice; no end mark, or different ones; a part over 20 characters; the alphabetical order is itself a right order.
  10. **`mistake`:** not exactly one bracket in `wrong` and at least one in `right`; both sentences equal without brackets.
  - **Stricter since M3-02:** no brackets in `title`, `description`, `hint`, and `build` orders; the limit of 90 characters holds for every German sentence (`build` without the separators), 120 for `meaning`; `wrong` and `right` of the tip's own mistake differ; the mark in the `wrong` of an exercise is one word; a `build` order has exactly one end mark, only at the end, and small words like "wann" or "am" are not capital (the script knows only a list of them).
- Consequences: Content writers see all problems at once, as with decks.
- Date: 2026-12-24 (architect)

## D56: Loading, routes, and pages of the tips

- Context: A new file must appear without code changes, and the list must not load rules and exercises.
- Decision:
  - **List:** `scripts/content-facts.ts` adds `tips: TipSummary[]` (slug, group, order, title, description) to `FACTS` (D46), sorted by group and order. That is about 5 KB for 20 tips before compression. The home page can count tips with it too. The group names are UI strings. A group without a tip is not shown.
  - **Tip page:** `src/b1/tips.ts` imports all files with an eager glob, like the decks (D32). Only `b1-tip.tsx` and its components may import it. 20 tips are roughly 160 KB, about 45 KB compressed (estimate), loaded once and only when a tip is opened. One file per tip on demand would need route loaders and a loading state. Look at this again above 100 KB compressed.
  - **Routes** under `b1-layout`: `tips` (`b1-tips.tsx`) and `tips/:slug` (`b1-tip.tsx`). `react-router.config.ts` reads the slugs from the folder, as for the decks. An unknown slug shows `NotFoundMessage`, as in D32.
  - **Title and description** of a tip page come from the tip. `pageMeta` gets the values `tip` and `description`.
  - **`/b1/tips`:** one list per group under its heading. Each row has the title, the description, and a sign with text if the tip is done.
  - **`/b1/tips/:slug`:** trick, rules, typical mistake, ready phrases with one copy button each, links to decks, and the main button "Try 5 questions" in the sticky bar. The first part is prerendered completely.
  - **Exercises** replace the tip on the same page, like a card session: no own URL, one row with the arrow back to the tip, the bar, and "2 / 5". One try per exercise. After the answer: right or wrong as text and sign, the right answer, the explanation, "Next". Focus moves as in D17.
  - **Result:** "4 / 5 right". With 0 to 2 right, the main action is the way back to the rules, and the next tip is quiet (after the UI review). Main action: the next tip by `order` that is not done, or the list if all are done. Quiet: try again, back to the tip.
  - **In memory:** `tip-session.ts` uses `createStore` with `{ slug, position, answers: string[] }`. It survives a language switch, but not a reload. Parts already placed in an unfinished `build` are lost with a language switch. Opening another tip or finishing ends it. It starts only with the button. The arrow back to the tip keeps the round open, so that the user can look up a rule; the button then says at which question it goes on (orchestrator).
- Consequences: The dev server needs a restart after a new tip, because of `FACTS`. Tests must not expect a fixed number of tips.
- Date: 2026-12-24 (layout: human, details: architect)

## D57: Progress version 4: tips that are done

- Context: P15 is approved: which tips are done, and when.
- Decision: One new field, `tips: Record<string, string>`: the slug and the day on which the tip was **first** done, `{ "satzbau": "2026-12-28" }`. The default is `{}`, `steps[3]` adds `tips: {}`, and nothing else changes. Valid is an object in which every value is a day.
  - **Done** means that all 5 exercises are answered, right or wrong. The explanations teach also after a wrong answer, and a required score would turn a tip into a test. `completeTip(slug)` in `b1/actions.ts` saves it at the fifth answer, not at the result page.
  - **Repeating** writes nothing, so the first day stays. The number of right answers is not saved, because nothing would use it.
  - **Leaving halfway** saves nothing. Five taps are quickly done again.
  - **A slug that no longer exists** stays in the data and is ignored: every count goes over `FACTS.tips`.
  - **Streak and week:** a tip does not count. Both are about cards and say so (D43), and a tip is done once, so it cannot carry a daily habit.
  - **Returning user:** `isReturning` is also true with at least one tip done.
  - **Export and import** come in M4 and use this object with `parseProgress`, so an export of version 3 gets the new field by the same step. M3 has nothing to build for it.
- Consequences: Replaces the shape in D43. An older open tab writes nothing and asks for a reload, as before.
- Date: 2026-12-24 (field: human, details: architect)

## D58: How M3 is split, and a proposal for the events

- Context: `content-engineer` and `frontend-dev` must not edit the same files.
- Decision: M3-02 delivers `tip.ts` and one valid tip first. Then M3-03 can start while the other pilots are written. M3-04 follows M3-03.

  | Task | New files | Changed files |
  |------|-----------|---------------|
  | M3-02 `content-engineer` | `src/b1/tip.ts`, `scripts/validate-tips.ts`, `scripts/marks.ts`, `content/b1/tips/`: `satzbau.json`, `verben-mit-praepositionen.json`, `sprechen.json`, `tests/scripts/validate-tips.test.ts` | `scripts/validate-content.ts`, `scripts/validate-decks.ts`, `tests/scripts/validate-content.test.ts` |
  | M3-03 `frontend-dev` | `src/b1/tips.ts`, `routes/`: `b1-tips.tsx`, `b1-tip.tsx`, `components/`: `tip-view.tsx`, `tip-table.tsx`, `marked-text.tsx`, `copy-button.tsx`, and tests | `scripts/content-facts.ts`, `src/content-facts.ts`, `routes.ts`, `react-router.config.ts`, `lib/page-meta.ts`, `tr.json`, `en.json`, `analytics/events.ts` |
  | M3-04 `frontend-dev` | `b1/tip-session.ts`, `b1/tip-answer.ts` (checks an answer, pure), `components/`: `tip-exercises.tsx`, `exercise-choice.tsx` (gap, reply), `exercise-build.tsx`, `exercise-mistake.tsx`, `tip-result.tsx`, and tests | `progress/progress.ts`, `b1/actions.ts`, `routes/`: `b1-tips.tsx`, `b1-tip.tsx`, `components/tip-view.tsx`, `tests/fixtures/progress.ts`, `tr.json`, `en.json`, `analytics/events.ts` |
  | M3-05 to M3-07 `content-engineer` | `content/b1/tips/*.json` | none, so they can run at the same time as other tasks |
  | M3-08 `frontend-dev` | none | home page, `routes/b1.tsx`, `routes/about.tsx`, `tr.json`, `en.json` |

  - The three pilots together must use all 4 kinds of exercises, a table with 2 and one with 3 columns, and phrases.
  - Until M3-08 nothing links to the tips. For checkpoint 1 the human gets the address `/tr/b1/tips`.
  - **Proposal for the events** (`product-analyst` decides): `section` becomes `group` with the values of `TIP_GROUPS`. `tip_completed` fires at the fifth answer, also when repeated, with `slug` and `correct` (0 to 5). A new event `tip_exercises_started` with `slug` fires at the button and is a better base for a completion rate than `tip_opened`, which would miss or double-count direct visits and reloads. `phrase_copied` stays.
  - **Decided by `product-analyst`** (2026-12-24): `group` is dropped, and `wrong` (ids of the exercises) replaces `correct`. `docs/tracking-plan.md` counts, not the proposal above.
- Consequences: The saved data changes only in M3-04.
- Date: 2026-12-24 (architect)

## D59: "Mini lessons" instead of "tips"

- Context: At checkpoint 1 the human doubted the name "İpuçları". A tip sounds like one piece of advice, but each page has rules, examples, and 5 exercises.
- Decision: The user sees "Mini dersler" / "Mini lessons". The box with the key trick stays "Püf noktası". The address becomes `/b1/lessons`, now, because nothing is in production yet and a later change would need redirects. Names in code, content folder, saved data (`tips`), and events (`tip_*`) stay, because users do not see them and a change would only cost a migration.
- Consequences: Replaces the addresses in D56. Done in M3-08 together with the entry points.
- Date: 2026-12-24 (name: human, details: orchestrator)

## D60: A finished lesson counts as a day of practice

- Context: The week and the streak stand above cards and lessons, but counted only cards (D43, D57). The human wants a finished lesson to count.
- Decision: A day is practiced if a card was rated on it or a lesson was done for the first time on it. The streak is the number of practiced days in a row up to today, or up to yesterday while today is still open. Both are calculated from what is saved already (`cardsByDay`, `cardDay`, `tips`), so the saved data does not change, and lessons done before this change count too. The texts no longer say "with word cards".
- Consequences: Replaces "Streak and week" in D57 and the last point of D43. Repeating a lesson on a later day does not count, because only the first day is saved. Citizenship test days still do not count, because they are not known.
- Date: 2026-12-24 (human, details: orchestrator)

## D61: The word game

- Context: The plan M3b with P17 to P19 is approved: 5 words per round, letter by letter from the meaning, 6 wrong letters end a word, nothing is saved.
- Decision:
  - **Pure rules** in `src/b1/game.ts`:

    ```ts
    WORDS = 5, MAX_WRONG = 6
    LETTERS: string[]                                  // a to z, ä, ö, ü, ß, in this order
    gameWord(de: string): string | null                // the part to guess: /^(?:sich )?([A-Za-zÄÖÜäöüß]{4,12})$/
    chooseWords(cards: Card[], saved: Progress["cards"], last: string[], random: () => number): string[]   // card ids
    letterOf(key: string): string | null               // from a key of the real keyboard
    capital(letter: string): string                    // for the screen
    stateOf(word: string, guesses: string[]): { wrong: number; end: "solved" | "lost" | null }
    ```

  - **Words that suit:** counted in the decks: 294 single words with 4 to 12 letters and 22 with "sich", together 316 of 360. No field in the content is needed. "sich" is shown before the boxes.
  - **Choice:** all suitable cards are shuffled once and then sorted (the sort keeps the shuffled order) into: started, started but in the last round, new, new but in the last round. The first 5 are the round. No weighting by box or due day. Because new words only fill up (P18), a user with exactly 5 started words gets the same 5 again, in another order. `last` is the round before in memory, so nothing is saved.
  - **State** in `src/b1/game-session.ts`, with `createStore` like `tip-session.ts`:

    ```ts
    type GameRound = { cardIds: string[]; position: number; guesses: string[][] };   // guesses[i]: letters for word i, in order
    startGame(cardIds): void     guessLetter(letter): boolean     nextWord(): void     closeFinishedGame(): void
    ```

    Wrong letters, open boxes, and the end of a word are calculated with `stateOf`, not stored. `guessLetter` returns `false` and changes nothing if the letter was already guessed or the word is over. `nextWord` works only when the word is over. `position` 5 is the result.

    | What happens | Result |
    |--------------|--------|
    | Language switch | The round goes on. The meaning changes, the guesses stay |
    | Leaving (arrow to Deutsch B1) and coming back | A running round goes on. The row on Deutsch B1 calls `closeFinishedGame`, so an old result does not come back |
    | Reload | The round is gone, the start screen appears |

  - **Letters:** Everything is compared in lower case with `toLowerCase()`. Never use `toUpperCase()` or CSS `uppercase` on a whole word: "ß" would become "SS", and on Turkish pages CSS turns "i" into "İ". `capital` makes single letters capital and leaves "ß" as it is, because few learners know "ẞ". Umlauts and ß are letters of their own. A repeated letter costs nothing.
  - **Real keyboard:** a `keydown` handler on the game area, not on the document (WCAG 2.1.4, as in D35). Focus is there after the start and after "Next". It ignores Ctrl, Alt, and Meta, held keys, and everything that is not one of the 30 letters, so Tab, Enter, and Space keep their meaning. "ı" and "İ" of a Turkish keyboard count as "i". Without a German keyboard, umlauts are tapped on the screen.
  - **Keys on the screen:** in alphabetical order, 6 columns and 5 rows on a phone, so each key is about 44px at 320px. QWERTZ would need 10 or more keys in a row. A guessed key gets `aria-disabled` instead of `disabled`, so that the focus is not lost, and shows right or wrong with a sign, not only a color. A status text says the result of each letter and the tries left.
  - **Meanings that look like the word stay in.** The meaning contains the exact word only for "Paket" (TR), "Instrument" and "Patient" (EN). Others are similar: "Garantie", "Formular", "Qualität", "allergisch", "packen", "landen", "Chor". An easy word now and then does no harm, the spelling is still practice, and a list of exceptions would need care with every new card.
  - **Similar meanings:** While reading the cards, no two suitable ones with the same complete meaning were found, but some are close: "absagen" and "ausfallen", "Antrag" and "Bewerbung", "abgeben" and "einreichen". The page shows the complete meaning with its notes in brackets, the kind of word, "sich", and the number of boxes. Together with the first open letters and 6 tries, that is enough. A test checks on the real decks that no two suitable cards share meaning, kind of word, and number of letters in TR or EN. The article is not shown before the end.
  - **Page:** one route `game` under `b1-layout`, `routes/b1-game.tsx`, static, so it is prerendered without a change in the config. Title and description are in `pages.game`. The first screen has the name, one sentence with the rule, and "Start". The words are chosen in the click handler, so nothing random is rendered on the server, and the button waits for the progress. Then the word, its end, and the result replace each other at the same address, as in D56.
  - **Decks:** `b1-game.tsx` imports `decks.ts`, which extends the list in D32. It is the same file that `/b1` has already loaded, so only a few KB of new code are added, and home and the test pages load nothing new.
  - **Files for M3b-02:** new: `b1/game.ts`, `b1/game-session.ts`, `routes/b1-game.tsx`, `components/game-word.tsx` (word, keys, end), `components/game-result.tsx`, `components/new-screen-guard.tsx` (moved out of `b1-tip.tsx`, because both pages need it), and tests. Changed: `routes.ts`, `routes/b1-tip.tsx`, `routes/b1.tsx` (the row below the cards and lessons), `tr.json`, `en.json`, `analytics/events.ts`. The example uses the existing `MarkedText`. `rateCard`, `updateProgress`, and `src/progress/` are not touched.
- Consequences: Card sessions, lesson exercises, and a game round are independent, so one can wait while another is open. New cards join the game without code changes if their word suits.
- Date: 2026-12-24 (rules: human, details: architect)

## D62: Less on the card screens, 10 new words a day for everyone

- Context: Feedback of the human after M3b. The first three words on the start of a deck had no clear meaning, the keyboard note helped nobody, and the choice of the daily number was not needed.
- Decision:
  - The three words, both keyboard notes, and the choice of the daily number go. The keys keep working.
  - Everybody gets 10 new words a day, and can add 10 more after them as before. The app ignores the saved `newCardLimit`. The field stays in the saved data, so no new version is needed.
  - The four rating buttons stand in one row with short names, from "not known" to "easy". The rules of the repeat days stay.
  - The word game becomes a card with its small picture, as visible as the mini lessons.
- Consequences: Replaces the choice of the goal in D39 and the three words in D53. The daily goal part of the page is removed. No event changes, because the goal was never sent.
- Date: 2026-12-25 (human, details: orchestrator)

## D63: The card screen with a second example

- Context: Package M3d. The human approved the mockup, found the rating buttons unequal, doubted the texts under them and the colors of the articles, and left the decision to the orchestrator (2026-12-25).
- Decision:
  - **Rating buttons:** the question is "Bildin mi?" / "Did you know it?", and the buttons answer it: "Hayır, Zor, Evet, Kolay" / "No, Hard, Yes, Easy". All four have exactly the same width and height. The practice round has "Hayır" and "Evet".
  - **No time under the buttons**, also not for screen readers. The user should answer whether the word was known, not plan the repeats. The rules in D34 and D36 stay.
  - **No colors for der, die, das.** There is no common standard, colors need an explanation, and red, green, and blue already mean something on the buttons. The article has the same size and color as the noun.
  - **Second example** on every card, a new field in the content:

    ```ts
    second?: { marked: string; tr: string; en: string };   // "Diese Woche sind alle [Termine] vergeben."
    ```

    The German sentence is `marked` without the brackets. Nouns with a plural: the plural. Verbs: Präteritum or Perfekt, whichever people really say. Nouns without a plural, plural-only nouns, and all others: another common use. The field is optional in the type until all decks have it, then the validation requires it on every card.
  - **Präteritum and Perfekt** on two lines with these German labels. `forms` stays as it is, because all 100 values are "Präteritum, Perfekt" with one comma; the validation checks that from now on.
  - **Turn of the card:** a short real turn, off with `prefers-reduced-motion`.
- Consequences: Replaces the button texts in D62 and D38. Saved data and events do not change.
- Date: 2026-12-25 (mockup: human, details: orchestrator)

## D64: Two rating buttons, No and Yes

- Context: The human tried D63 and found that "Hard" and "Easy" do not answer "Did you know it?". Four buttons mixed two questions: known or not, and how hard. Quizlet sorts with two, and the Anki manual allows using only two of its four. There is no solid proof that two buttons teach better; the reason is that they are clear.
- Decision (human, 2026-12-25):
  - Every card has two buttons: "Hayır, Evet" / "No, Yes" under "Bildin mi?" / "Did you know it?", as in a practice round. Keys 1 and 2.
  - `Rating` is `"again" | "good"`. `hard` and `easy` are removed.
  - **A new card with "Yes" goes to box 3** (back in 7 days instead of 3), because the user knew the word before. This replaces "Easy". "Yes" on a card that was rated before goes up one box, "No" goes to box 1, as in D34. A new card with "No" that is known when it comes back in the same session was not known before, so it keeps the result of "No".
  - The report has two lines, "Bildim, Bilemedim" / "Knew it, Didn't know". A practice round takes the words with "No", which are now called "Bilemediğin kelimeler" / "Words you didn't know". The note that a round does not change the days (D41) is gone, because the buttons show no days.
- Consequences: Replaces the ratings in D29, D34, D38, and D63. Boxes, intervals, and the saved data (version 4) do not change; nothing needs a migration. The event `flashcard_rated` keeps its name and sends only `again` or `good`.
- Date: 2026-12-25

## D65: Menu, "My progress", deck colors, celebrations

- Context: Package M3e. The human approved mockups for phone and desktop on 2026-12-25 and decided the names.
- Decision:
  - **Menu with four tabs:** "Ana sayfa, Vatandaşlık testi, Almanca, İlerlemem" / "Home, Citizenship test, German, Progress". "Test" alone could mean a German test, "Citizenship" alone could mean applications and documents.
    - Phone: fixed at the bottom, four columns of equal width, icon above the name, all names start at the same height. "Vatandaşlık testi" has two lines.
    - From the width where it fits: in the header, between logo and language, one line, icon beside the name. Nothing at the bottom.
    - It is one `<nav>` in the page, moved by CSS, not two.
    - Not shown where the user works through something: deck, mixed deck, game, a single lesson, exam, practice, reading the questions. The route decides, not the state, so nothing jumps. These pages keep their way back.
    - All pages with the menu lose "Back to home", also About and the legal pages.
    - Low screens (sideways phones): a row in the header, names without icons. Very large text: two columns, names only.
  - **Language:** both languages are always visible as "TR | EN", the current one filled. One tap changes. Screen readers hear "Türkçe" and "English". A single "TR" button would hide from English speakers that there is another language.
  - **Name:** "Almanca B1" / "German B1" instead of "Deutsch B1" in all UI texts. Addresses stay.
  - **Marked word** in both examples: bold and gold (`gold-ink` in the light theme). Bold stays, so color is not the only sign.
  - **Page "İlerlemem" / "My progress"** at `/progress`, only from saved data, version 4 stays:
    - Citizenship test: the last exams (at most 8) as bars with the line at 17, the average of the last three as before, number of wrong questions with a link to the review, link to all results.
    - B1: known and learning words of all words (stages of D36), lessons done.
    - "Almanca çalıştığın günler" / "Days you practiced German" in the last 4 weeks, with the same rule as the week on the home page. No box without such days.
    - No "weak topics": the official catalog has no topics (D19).
    - Two columns on wide screens. Without data, a short invitation with a way to start, no empty charts.
    - The week leaves the B1 page and stays on the home page.
  - **Deck colors:** each of the 9 decks has its own color and a small drawing, in `src`, not in `content`. Names stay readable in both themes; the color never carries meaning alone.
  - **Celebrations:** only when the daily goal is reached, a lesson is finished for the first time with at least 3 of 5 right, or an exam is passed. Short, no sound, does not block anything, a still picture with `prefers-reduced-motion`, not read by screen readers.
- Consequences: No new dependency and no change of the saved data. Replaces the header of earlier milestones and the week on the B1 page.
- Date: 2026-12-25 (human; details by the orchestrator)

## D66: Six more decks, six more lessons

- Context: Package M3f. The human approved the plan on 2026-12-25: 600 words now, 1,000 later. Lessons about Lesen, Hören, and the day of the exam wait for the human's own experience.
- Decision:
  - **Decks**, 40 cards each, same model and rules as before (D63), order 10 to 15:

    | Id | TR | EN |
    |---|---|---|
    | `meinung` | Fikir ve tartışma | Opinions and discussion |
    | `menschen` | İnsanlar ve duygular | People and feelings |
    | `essen` | Yemek ve mutfak | Food and cooking |
    | `medien` | Medya ve teknoloji | Media and technology |
    | `umwelt` | Doğa ve çevre | Nature and environment |
    | `gesellschaft` | Toplum ve siyaset | Society and politics |

  - **Lessons:** Trennbare Verben, Reflexive Verben, Imperativ, Genitiv, lassen und brauchen, Wortbildung. Same model as the other 20 (D56 and following). Rules checked with a grammar source, examples and exercises are our own.
  - **Pilot first:** the deck `meinung` and the lesson about separable verbs go to the preview. The human reads them before the other 5 and 5 are written.
  - **No word twice** in all decks. The list from telcwords.com only shows gaps; no translation or sentence comes from it.
  - **First question on the home page:** heading "Bir soruyla bilgini ölç", because "Kendini dene" sounds translated and "Bilgini kontrol et" could mean checking personal data.
- Consequences: Loading of the decks and the daily goal with few words left are decided in D67.
- Date: 2026-12-25 (human; details by the orchestrator)

## D67: Loading 600 to 1,000 cards, the end of the new words, order of the lessons

- Context: The file with all decks is 64 KB compressed with 360 cards, about 107 KB with 600, and 180 KB with 1,000. `/b1` loads it before its buttons and numbers work, although it shows only titles and counts. At 200 KB per second (a slow phone connection) that is 0.3, 0.5, and 0.9 seconds, at 50 KB per second 1.3, 2.1, and 3.6 seconds (calculated, not measured). `isDayDone` needs 10 new cards, which nobody can reach once fewer are left. The lessons get six new ones.
- Decision 1, loading: **`/b1` no longer loads the cards. The deck page, the mixed deck, and the game still load one file with all decks.**
  - **`FACTS.decks`** replaces `cardIds` and `deckTitles`. It is made from the deck files at every build (D46), so nothing is kept in step by hand. It has the shape of a deck, so the same functions work with both:

    ```ts
    // content-facts.ts
    export type DeckSummary = { id: string; order: number; title: Text; cards: { id: string }[] };
    FACTS.decks: DeckSummary[];                                   // sorted by order
    export const CARD_IDS = FACTS.decks.flatMap(({ cards }) => cards);   // { id }[], for all counts over all decks

    // selection.ts: works with ids alone
    mixDecks<C extends { id: string }>(decks: { order: number; cards: C[] }[], saved): C[]
    selectCards(cards: { id: string }[], ...)      startSession(deckId, cards: { id: string }[], ...)
    ```

  - **What each page needs:**

    | Page | Loads |
    |------|-------|
    | Home, "My progress", lessons | `FACTS` only, as before |
    | `/b1`: list, box of today, start of a mixed session | `FACTS` only. This is new |
    | A deck, mixed deck, report, game | `decks.ts`, all decks in one file |

  - **The game must not bring the cards back to `/b1`:** `GameBox` imports `game-session.ts`, which imports `decks.ts` today. So the round holds its cards: `GameRound = { cards: Card[]; position; guesses }`, `startGame(cards: Card[])`. `gameCard` goes, and `b1-game.tsx` turns the ids of `chooseWords` into cards. `lastWords()` still returns ids, and the events do not change.
  - **Loading in advance:** once the progress is known, `/b1` imports `components/flashcards.tsx`, which brings the cards, and ignores a failure. After one, the first tap on a deck can reload `/b1` once, and the second tap opens it. A tap then needs only the small files of the page. The import is not in the prerendered HTML.
  - **Why not `PrefetchPageLinks`:** it also loads the code of the page itself, and if a file fails, React Router reloads the page the user is on, without a tap and in a loop. If the connection drops, the browser shows its error page. Importing the route files instead was tried too: the build then makes four more files, gives warnings, and a tap still needs a request.
  - **No new loading or error state.** If the file is not there yet, React Router keeps the old page until it is. If it cannot be loaded, React Router reloads the page the user is on once after the tap, and the next tap opens the deck if the connection is back (checked in its code and in Chromium). No rating can be lost, because none was made yet. Once loaded, the cards stay in memory, so decks work without a connection until the next reload, as long as the code of the page was loaded too.
  - **Not changed:** prerendering, titles, `findDeck`, unknown decks (D32), and components that are used only on card pages and import `decks.ts`.
  - **Why not one file per deck:** the mixed deck takes cards from all decks, so it would need all files anyway. Only a deck opened directly would gain, and it would need loading and error states, and care that its prerendered text stays.
  - **Limit:** look at this again when the file is over 200 KB compressed, about 1,100 cards. The lessons keep their own limit of 100 KB (D56).
- Decision 2, daily goal: **a day is done when nothing is left for today:** `isDayDone` is `due + fresh === 0` from `cardsForToday`, over all decks. `fresh` is already the smaller of "left to the goal" and "never rated".

  | New cards left in all decks | Done when |
  |---|---|
  | 10 or more | 10 new cards are rated and none is due, as before |
  | 4, none rated today | these 4 are rated and none is due |
  | 0 | the last due card is rated |

  Confetti still comes only when a rating changes the day from open to done, so a day without any cards has none. Extra cards after the goal give no second one. The saved data and the texts stay.
- Decision 3, lessons: **`order` is the way to learn, 1 to 26, and no longer the number of the topic sheet.** The existing files get new numbers, once, together with the pilot. The other five then only take their free number; gaps are allowed until then.

  | Order | Slug | Group | | Order | Slug | Group |
  |---|---|---|---|---|---|---|
  | 1 | `satzbau` | sentences | | 14 | `infinitiv-mit-zu` | sentences |
  | 2 | `vergangenheit` | verbs | | 15 | **`lassen-und-brauchen`** | verbs |
  | 3 | **`trennbare-verben`** | verbs | | 16 | `saetze-verbinden` | sentences |
  | 4 | `zukunft` | verbs | | 17 | `praepositionen` | cases |
  | 5 | `modalverben` | verbs | | 18 | **`genitiv`** | cases |
  | 6 | **`imperativ`** | verbs | | 19 | `verben-mit-praepositionen` | verbs |
  | 7 | `konjunktiv-ii` | verbs | | 20 | **`wortbildung`** | cases |
  | 8 | `passiv` | verbs | | 21 | `arbeit-und-bewerbung` | topics |
  | 9 | `faelle-und-pronomen` | cases | | 22 | `gesundheit-und-alltag` | topics |
  | 10 | **`reflexive-verben`** | verbs | | 23 | `wohnen-umwelt-verkehr` | topics |
  | 11 | `adjektive` | cases | | 24 | `reisen-medien-beziehungen` | topics |
  | 12 | `relativsaetze` | sentences | | 25 | `schreiben` | writing-speaking |
  | 13 | `nebensaetze` | sentences | | 26 | `sprechen` | writing-speaking |

  - **Reasons:** separable verbs after the past, because of "angerufen"; the imperative before the polite Konjunktiv II; reflexive verbs after the cases ("mich", "mir") and before "sich freuen auf"; lassen and brauchen after the infinitive with "zu"; the genitive after the prepositions ("wegen", "trotz"). The existing lessons keep their order among themselves.
  - **Wortbildung** goes to `cases`, because endings like "-ung" and "-keit" decide the article. A group of its own would have one lesson. So the heading of `cases` is now "Nouns, adjectives, prepositions" (TR "İsimler, sıfatlar, edatlar"); the key stays.
  - **Users with finished lessons** keep all of them, because they are saved by slug. The next lesson on the home and B1 pages is the first open one, so it can be a new one further up. Who has done all 20 sees "20 / 26" and "Trennbare Verben". No migration.
- **Fixed numbers:** `src` and `scripts` have none for 9 decks, 360 cards, or 20 lessons. `validate-decks.ts` allows 30 to 50 cards per deck and any number of decks. `validate-tips.ts` allows any unique `order` from 1. Only these must be touched:
  - `deck-picture.tsx`: a color and a drawing per deck. `deck-picture.test.tsx` fails for every deck without one, so they come in the same commit as the deck, or before it with a changed test.
  - Tests: `game.test.ts` (360, 316, 22), `home.test.tsx` ("/ 360" and the width), `daily-goal.test.tsx` (counts on 9 decks). They should calculate from the content, because the number changes with the pilot and again with the last decks.
  - `game.test.ts` also fails if two words of the game share meaning, kind of word, and length. With 600 cards that is more likely. Then the meaning gets a short addition in brackets, the test stays.
- **Tests must prove:**
  1. `/b1` works while `decks.ts` throws on import, like the test for the home page, including the list, the box, and starting a mixed session.
  2. In the build, neither `b1/index.html` in both languages nor any file it loads at the start contains a card's example sentence.
  3. `FACTS.decks` equals `DECKS` in ids, order, titles, and card ids, and a mixed session chosen from either has the same cards.
  4. `isDayDone` with 10, 4, and 0 new cards left, with and without due cards; confetti once, and none for extra cards or for opening the page.
  5. The next lesson for nobody done, some done, and the old 20 done; `order` unique.
- Files:
  - `frontend-dev`: `scripts/content-facts.ts`; `src/content-facts.ts`; `src/b1/`: `selection.ts`, `start-session.ts`, `game-session.ts`, `decks.ts` (comment), `tip.ts` (comment on `order`); `src/components/`: `mixed-cards.tsx`, `deck-link.tsx`, `game-result.tsx`, `home-today.tsx`, `my-progress.tsx`, `tip-view.tsx`, `deck-picture.tsx`; `src/routes/`: `b1.tsx`, `b1-game.tsx`; the tests that this breaks.
  - `content-engineer`: `order` in 18 existing lessons as in the table (only `satzbau` and `vergangenheit` keep theirs), the new decks and lessons, nothing in `src`.
- Consequences: Replaces "Loading" in D32 for `/b1`, the shape of the round in D61, and the meaning of `order` in D54. The first opening of `/b1` no longer grows with the number of cards, apart from their ids. A deck opened directly does grow, up to the limit above.
- Date: 2026-12-25 (architect)

## D68: Lower menu on phones

- Context: The human finds the menu at the bottom too high since "Vatandaşlık testi" has two lines (72px).
- Decision:
  - All names have one line. The four tabs keep equal widths. "Vatandaşlık testi" may be a little wider than its tab, because the names beside it are short. Measured at 375px: 101px in a tab of 94px, 13px free on the left and 17px on the right.
  - Height about 52px instead of 72px, tap area at least 44px. Below 360px the names are a little smaller (11px).
  - The menu moves into the header below 20rem instead of 18rem, so with large text, before the names could touch.
  - Only with wider letter spacing (WCAG 1.4.12) does the long name break into two lines, and the menu is then higher.
  - Not chosen: a shorter name ("Test" and "Vatandaşlık" are unclear, D65), icons without names (hard to guess), tabs of different width (looks uneven), a menu that hides while scrolling (moves, and is harder to find).
  - **"Almanca B1" / "German B1"** instead of "Almanca" / "German" (request of the human, 2026-12-25): the same name as the page heading and the card on the home page. Names start with a capital letter only in the first word, as everywhere in the app. Free space between "Vatandaşlık testi" and "Almanca B1" at 375px: 8px (before: 17px). Below 23rem the third tab stands 4px further right.
- Consequences: Replaces "Vatandaşlık testi has two lines" of D65 for phones. The rest of D65 stays.
- Date: 2026-12-25 (request of the human; solution by the orchestrator)

**Note for D69 to D74:** the architect had no internet access. Points marked **[check]** come from memory, not from a source that was opened. Each one says who checks it. The solutions are chosen so that they also hold if a point is wrong, unless it says otherwise.

## D69: Offline with a small service worker of our own

- Context: Requirements 7: everything works offline after the first visit. The build has 115 prerendered pages, 6.7 MB in total. A new version must not break an open session.
- Decision:
  - **No package.** `vite-plugin-pwa` and Workbox make their list of files from the Vite build, but React Router writes the pages after it, so we would need our own script anyway. What is left is about 100 lines.
  - **`scripts/build-service-worker.ts`** runs last in `npm run build`, before `check-build.ts`. It lists `assets/**`, `images/questions/**`, and every `index.html` with a hash of its content, puts the list into `scripts/service-worker.js`, and writes `build/client/sw.js`. Pages are listed by their public address (`/tr/test`, not `/tr/test/index.html`), because `cleanUrls` redirects the other one, and a browser refuses a stored redirect as a page. Not in the list: `404.html`, `__spa-fallback.html`, sitemap, Open Graph picture, icons.
  - **Everything is stored at the first visit**, in both languages, with all images. Pages about 0.7 MB, scripts about 0.7 MB, images 1.9 MB, so roughly 3.5 MB of data once and 6.7 MB on the device (estimate; the script prints the real compressed size and fails above 5 MB). Loading images or the other language later would save about half, but an exam could then miss a picture without internet, and "works offline" would need an explanation.
    - It starts 2 seconds after the `load` event, with 4 files at a time and low priority, so the first page does not wait. Order: scripts, pages, images.
  - **One cache, keys with the hash:** `deutschpass`, key `<path>?v=<hash>`. A file that did not change is not loaded again after an update, and an interrupted download goes on where it stopped. If one file is missing, the worker does not become active, so there is no half offline state.
    - A page is stored only if it contains the file name of the route manifest of this build. Otherwise a deploy during the download could mix two versions.
  - **Answers:**

    | Request | Answer |
    |---|---|
    | A page (`mode: "navigate"`) | The network. After 3 seconds, at a network error, or at status 5xx: the stored page, found by path without query and without a slash at the end. If there is none, whatever the network gives |
    | `/assets/`, `/images/questions/` | The cache, else the network. Asset names are unique, so the newest stored file with this name is always right |
    | Everything else: other hosts, not GET, `/sw.js` | Not touched |

    Links inside the app need no page from the server, only scripts from the cache. An unknown address without internet shows the browser's own error page.
  - **Updates, without a word to the user:** online, every page load brings the newest page, as today. The new worker loads its files in the background and waits until all tabs of the app are closed. No `skipWaiting`, no message, no forced reload. Files of the old version are deleted only when the new worker becomes active, so an old tab finds all its files even days after a deploy. `clients.claim()` lets the first visit use the cache at once.
  - **No reload loops:** React Router reloads the page when a route file cannot be loaded, also when it only loads in advance. So nothing loads a route in advance through the router any more: `PrefetchPageLinks` goes from `test-exam.tsx` and `flashcard-summary.tsx`, `prefetch` goes from `main-link.tsx`. The label "Loading" in `MainLink` stays for the first visit. The import in `b1.tsx` catches its errors and stays (D67). A real tap can still reload the page once.
  - **Off switch:** a constant `OFFLINE = true` in the build script. With `false`, `sw.js` becomes a worker that activates at once, deletes the cache, and unregisters itself. It does not reload pages. `/sw.js` must always exist: deleting it would leave old workers running.
  - **Registration:** `src/lib/offline.ts`, called from an effect in `root.tsx`, only in the production build, with `updateViaCache: "none"`. Errors are ignored. Preview and production are different addresses, so each has its own worker and cache.
  - **Persistence:** `navigator.storage.persist()` once per page load for returning users (`isReturning`), after the first effect. Not in Firefox, which asks the user with a question that nobody expects. The answer is not used.
  - **Local server:** `scripts/serve-build.ts`, `npm run preview`: serves `build/client` with `cleanUrls`, `404.html` with status 404, gzip, and the headers from `vercel.json`. `localhost` may use service workers, also in the iPhone simulator. Node only, about 60 lines.
- Tests must prove:
  1. The worker, run in Vitest with a fake cache and `fetch`: first visit, one failed file, continued download, unchanged file not loaded twice, page of another build refused, each row of the table, query and slash, 3 seconds, old files deleted only at activation, off switch.
  2. The list has every asset, image, and page of the build, and nothing else (`check-build.ts`).
  3. By hand or by `qa-tester` with `npm run preview`: one visit, then server off: every kind of page opens by tap, by address, and after a reload; an exam can be started, finished, and its result seen; a question with a picture shows it. Then a second build while a card session is open: the session goes on, all its links work, and after closing all tabs the new version is there, also offline.
  4. A script that always fails causes at most one reload per tap.
- Consequences: Replaces "Finishing offline" in D22 and the prefetching of D67. Each deploy costs a returning user about 1 to 2 MB, because names of scripts and all pages change. Someone who never closes the app keeps the old offline copy, but is online always on the newest page after a reload.
- Date: 2026-12-25 (architect)

## D70: Install and icons

- Context: The app should be installable. The human wants few words and no explaining notes.
- Decision:
  - **Two manifests**, `public/tr.webmanifest` and `public/en.webmanifest`, linked by the language of the page in `root.tsx`. Same `id` `/`, so it is one app. `name` and `short_name` "Deutschpass", `display: "standalone"`, `scope: "/"`, `lang`, one sentence of description, colors `#fdfcf9`.
  - **Start address** `/?lang=tr` or `/?lang=en`. `language-redirect.tsx` uses: saved language, then `lang`, then the browser. On an iPhone, the installed app may not know the saved language **[check]**, and with only `/` a Turkish user with a German phone would start in English.
  - The choice of language on `/` gets the class `until-progress`, so returning users do not see it for a moment at each start.
  - **Icons:** PNG 192 and 512, 512 maskable, and `apple-touch-icon` 180 without transparency, all in `public/icons/`, made from one SVG in the colors of the app. No flag, no eagle, nothing official. `theme-color` for light and dark.
  - **No hint to install.** Android offers it by itself. On an iPhone it needs three steps that we could only explain with a note, and progress may not come along (D71). Look at it again after launch.
- Tests must prove: start address with and without a saved language; the manifest is valid and its icons exist with their real size; in the installed app, every page has a way back without the browser.
- Consequences: The name in the manifest depends on P22. `pwa_installed` fires only in some browsers **[check: `product-analyst`]**, never on iPhones, so it can only be a lower bound.
- Date: 2026-12-25 (architect)

## D71: Saved data on iPhones

- Context: All progress is in `localStorage`.
- What we assume **[check: orchestrator, before checkpoint 1]**:
  1. Safari deletes data written by scripts, `localStorage` and caches included, after 7 days of using Safari without a tap on this site. Days without Safari do not count. Source to read: WebKit blog, "Full Third-Party Cookie Blocking and More" (March 2020).
  2. An app on the home screen has its own count and is not expected to lose its data this way. Same source.
  3. The installed app has its own storage, so it starts empty, although Safari has progress.
  4. `persist()` works since Safari 17. Whether it stops the 7 days is not clear to us. Source to read: WebKit blog, "Updates to Storage Policy" (August 2023).
- **Checked on 2026-12-25** (webkit.org/tracking-prevention, WebKit posts of March 2020 and August 2023, MDN):
  - Point 1 is right, for all sites. A tap, click, or key counts as use, scrolling does not. The newest source is from 2023, so later changes are possible.
  - Point 2 is right: the site of an app on the home screen is exempt from the 7 days. So on an iPhone, installing protects the progress.
  - Point 3: WebKit says that the data of the app is isolated from Safari. That the app starts empty follows from this, but no source says it. Try it at checkpoint 1.
  - Point 4: `persist()` protects against deletion when storage is short. No source says that it stops the 7 days, so do not count on it.
- Decision: Build for the bad case. `persist()` (D69), and the backup file (D72) as the only sure way, also from Safari into the installed app. So "Load from file" must be on the empty "My progress" page too. No warning in the app until point 1 is confirmed; then the human decides (question below).
- Test: at checkpoint 1 and in M4-08: progress in Safari, install, open the app: is it empty? Save the file in Safari, load it in the app. The 7 days cannot be tested quickly.
- Consequences: Someone who pauses for more than a week can lose everything without a backup. This is the largest open risk of the launch without accounts.
- Date: 2026-12-25 (architect)

## D72: Backup file

- Context: Requirements 7: export and import of the progress as a JSON file.
- Decision:
  - **File:** `deutschpass-2026-12-25.json`:

    ```ts
    { format: "deutschpass-progress", savedAt: "2026-12-25", progress: Progress }   // progress.version stays 4
    ```

    With all answers, bookmarks, exams, cards, lessons, study place, the state, and the shown translation. Without the running exam (`exam: null`), because its time would be over later. The page language is not in it: the address decides it.
  - **Pure functions** in `src/progress/backup.ts`:

    ```ts
    backupName(today: string): string
    toBackup(progress: Progress, today: string): string
    readBackup(text: string, now: number):
      { status: "ok"; progress: Progress; savedAt: string } | { status: "invalid" } | { status: "newer" }
    ```

    `readBackup` checks `format`, then uses `parseProgress`, so older versions migrate by the same steps. It is **strict**: `damaged` means invalid, and nothing is loaded in part. At most 2 MB, checked before reading.
  - **Impossible values** are refused only here, not in `isAttempt`: a stricter `isAttempt` would delete the whole history of a user for one odd saved exam. Checks: an exam has 33 different questions; score not above the number of answers given; duration a whole number from 0 to 3600; `box`, counts, and states as in `parseProgress`; counts, streak, and study places at most 100,000; at most 1000 lessons, with names of a-z, 0-9, and `-`, and at most 1000 bookmarks, so that no made-up file can slow down the app.
  - **A file that the app wrote must always load,** also if the clock of the device was wrong once (found in the code review). So days after today are no reason to refuse: they become today, `due` too if it is more than 31 days ahead, and the start of an exam becomes now. Several exams keep different starts. If several days become today, the highest number of cards counts.
  - **Replace, not merge.** Merging needs rules for each field (which box is right, which wrong count?), and nobody could see the result. The dialog (`ConfirmDialog`) names both sides in numbers: words started, questions answered, exams, and the day of the file. Without own progress (`isReturning` is false), it loads at once.
    - A running exam on this device stays.
    - **Undo:** after loading, "Undo" stands beside the success message, but only while the progress is still exactly what the loading wrote. Any later change, also from another tab, ends it, so that undo never drops later work (M4-08). It is kept in memory only until the user leaves the page, and puts the earlier progress back. A running exam stays.
    - If the snapshot is `newer`, loading is off. If it is `unsaved` afterwards, the existing notice says so, and the success message does not appear.
  - **Place:** a box at the end of "My progress" with two buttons: "Save to a file" and "Load from a file". The empty page has only the second one, quiet, below the ways to start. Errors: "This file is not a Deutschpass backup." and "This file is from a newer version. Reload the page.", in a status region.
  - **Saving:** with a finger (`pointer: coarse`) and if `navigator.canShare({ files })` allows it, the share sheet, where an iPhone offers "Save to Files". Otherwise a download with `<a download>`. The file is made before `share()` in the same click. If the user closes the sheet (`AbortError`), nothing happens; at any other error, the download is tried. The installed app on an iPhone may not handle downloads well **[check: `qa-tester` in the simulator, the human at checkpoint 1]**, so the share sheet comes first. `<input type="file" accept=".json,application/json">` for loading, emptied after each choice, so that the same file can be chosen again. The address of the download stays for 60 seconds, because Safari asks first. Taps while saving do nothing.
  - **Events:** `progress_exported` after a finished share or a started download, `progress_imported` after loading, both without properties. Undo sends nothing.
- Tests must prove: save and load gives the same progress; any progress that the app can write, also with days in the future, can be saved and loaded; files of version 1, 2, and 3; not JSON, other JSON, empty, too large, `newer`, one test for each impossible value, and that storage is then unchanged byte for byte; dialog only with own progress; undo; running exam stays; full and blocked storage; share, closed share, failed share, download; a second open tab shows the new progress.
- Consequences: Answers the note M1-20. The shape of the saved data does not change. A person could still write a false but possible file, which harms only that person.
- Date: 2026-12-25 (architect)

## D73: PostHog without its package

- Context: Requirements 14: EU, anonymous, no cookies or storage. D4 planned the package `posthog-js`.
- Decision:
  - **Own `send.ts`,** about 30 lines. We send named events only. `posthog-js` is about 50 to 60 KB compressed (from memory, not measured), more than most of our pages, and its recording, autocapture, and storage would all have to be switched off.
  - **Request [check: `product-analyst`, with the current PostHog documentation and later with the real project]:**

    ```ts
    POST https://eu.i.posthog.com/i/v0/e/
    { api_key, event, distinct_id, properties: { ...properties, $process_person_profile: false, $geoip_disable: true } }
    fetch(url, { method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer", headers, body }).catch(() => {})
    ```

    Checked on 2026-12-25 (posthog.com/docs/api/capture, data-collection, gdpr-compliance): address, fields, and `$process_person_profile` are right; PostHog calls this address "legacy" but supported. The newer one needs more headers. New projects in the EU discard the IP address by default: check it in the project. `$geoip_disable` stops only the place. Not in the documentation: requests from other origins in a browser and `keepalive`, so try them with the real project.
  - **`distinct_id`** is a random UUID in memory, new at each page load, so a visit is one page load, as in the tracking plan. No page address, no referrer, no screen size, no time from the device.
  - **IP address:** every request carries one, nobody can prevent that. The human switches on "Discard client IP data" in the project, and `$geoip_disable` stops the lookup of the place. The privacy page must say this.
  - **Offline or failed:** the event is dropped. Keeping it would need storage on the device. No retry. So practice without internet is missing in the numbers, and offline support makes this more frequent; the tracking plan must say so.
  - **Search engine robots:** nothing is sent if `navigator.webdriver` is true or the user agent has "bot", "crawl", or "spider". Otherwise `visit_started` would count them.
  - **Switch:** `ANALYTICS_ENABLED=true` and `POSTHOG_KEY` (called `VITE_...` until 2026-12-25; Vercel complained about that prefix). `envPrefix` in `vite.config.ts` lets only names that begin with these two into the build. Without the key, the event goes to the console as today. The key is public by design and may only write events, but stays out of the repository. Both are set only for production in Vercel, at launch.
  - **`visit_started`** once per page load, from an effect in `root.tsx`, as soon as the address has a language, so not on `/` before it leads on. `product-analyst` decides on its properties.
- Tests must prove: off by default; the exact body; same id within a load; no cookie and no storage used; rejected, never answered, and thrown `fetch`; robots; `visit_started` once, also after a language switch and in React's strict mode. With the real project: one event arrives without a person, IP address, or place.
- Consequences: Replaces D4. No new dependency. No session or path reports of PostHog, which the plan does not use. If PostHog changes its address, only `send.ts` and the CSP change.
- Date: 2026-12-25 (architect)

## D74: Headers

- Context: Vercel sends `max-age=0` for all files. There are no security headers. Each prerendered page has several inline scripts, from React Router, React, and D47, and they differ from page to page.
- Decision, in `vercel.json`:

  | For | Header |
  |---|---|
  | `/sw.js` | `Cache-Control: no-cache` |
  | `/(.*)` | `Content-Security-Policy` (below), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` |

  ```
  default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;
  connect-src 'self' https://eu.i.posthog.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
  ```

  - **`'unsafe-inline'` for scripts is on purpose.** Hashes would be different on each of the 115 pages, so they would have to be written into every page after the build, and one mistake stops the whole app. The app shows no text from other people, has no login, and no scripts from others. The policy still stops scripts from other hosts, sending data to other hosts, and showing the app inside another page. Look at it again with accounts or texts from users.
  - Question pictures and pages keep `max-age=0`: their names do not change with their content.
  - No own HSTS header: Vercel sends one **[check: M4-05, on the preview]**, and a wider rule would touch the other sites of the human's domain.
  - The rule `noindex` for the preview stays as it is.
- **No long cache time for `/assets/`:** Vercel sends the header with a missing file too, so a browser could keep a 404 for a year (seen on the preview, 2026-12-25). Vercel's default `max-age=0, must-revalidate` stays, and the service worker keeps the files anyway.
- Tests must prove: `npm run preview` with these headers shows no CSP message in the console on every kind of page, with the copy button, the backup, and the service worker; no address has a long cache time. After the upload: `curl -sI` for one page, one asset, `/sw.js`, and `404`.
- Consequences: The toolbar of Vercel is blocked on previews. A new outside service needs a change here.
- Date: 2026-12-25 (architect)

**Who builds what (D69 to D74).** No new dependency in any task.

| Task | Files |
|---|---|
| M4-02, after M4-04 is merged, because both change `root.tsx` and `package.json` | New: `scripts/service-worker.js`, `scripts/build-service-worker.ts`, `scripts/serve-build.ts`, `src/lib/offline.ts`, `public/*.webmanifest`, `public/icons/`. Changed: `package.json`, `scripts/check-build.ts`, `root.tsx`, `i18n/language.ts`, `routes/language-redirect.tsx`, `components/bilingual-page.tsx`, `routes/test-exam.tsx`, `components/flashcard-summary.tsx`, `components/main-link.tsx`, `README.md` (off switch, preview command) |
| M4-03 | New: `src/progress/backup.ts`, `components/backup-box.tsx`. Changed: `components/my-progress.tsx`, `routes/progress.tsx`, `tr.json`, `en.json`, `analytics/events.ts`. Not `progress.ts` or `storage.ts` |
| M4-05, after M4-02 | `vercel.json`, and what Lighthouse and axe find |
| M4-06 | `product-analyst`: checks in D73, `docs/tracking-plan.md`. `frontend-dev`: `analytics/send.ts`, `analytics/events.ts`, `root.tsx`, `.env.example`, `README.md` |

## D75: Search engines and link previews

- Context: M4-04, domain of D15.
- Decision:
  - The domain is only in `src/lib/site.ts`. `pageMeta` writes canonical, hreflang, and Open Graph. `scripts/search-files.ts` writes `sitemap.xml` and `robots.txt` after the build from the prerendered pages, and the build stops if they do not fit together.
  - `x-default`: `/` for `/`, `/tr`, and `/en`. All other pages use their English version, because `/` cannot point back to all of them.
  - `noindex` and not in the sitemap: results, review, My progress (empty without own data), and the mixed deck (the same cards as the decks). Practice, study, exam, and game are in.
  - Not-found pages have `noindex` and no canonical. `robots.txt` forbids nothing, because a page that may not be read cannot say `noindex`. No change dates in the sitemap, because we do not know them.
  - One preview picture per language, made by `scripts/preview-image.ts` from the texts of the app.
- Consequences: The legal pages are in the sitemap, so they must be filled in before launch (M4-07). Real link previews can be tried only on the live domain.
- Date: 2026-12-25 (frontend-dev, orchestrator)

## D76: The app for iPhone and Android

**[try]** marks what the architect could not run or look up (no shell, no internet). The developer tries these points first, in the order of part 8. "Seen" means read in the installed packages of Rabbit Hole (Expo 57) or of this repository.

- Context: M5. The human decided on 2026-12-31: one Expo project for both systems with its own screens, sharing `content/` and the logic with the site. The site must not change for its visitors.

### 1. Structure and shared code

- Decision: `mobile/` is a project of its own, with its own `package.json`, lockfile, and `node_modules`. It imports the shared files directly, for example `../../src/b1/srs`. **No npm workspaces:** they would put the packages of both into one lockfile and one folder, and change the install of the site on Vercel. No copied files, no package for the shared code.

  ```
  mobile/
    app.config.ts  eas.json  metro.config.js  babel.config.js  tsconfig.json
    eslint.config.js  jest.config.js  package.json  package-lock.json  .gitignore
    assets/        icon, Android icon, splash picture (made from the icon of the site)
    app/           screens (Expo Router), see part 4
    src/           components, theme.ts; only for the app
    tests/
  src/**/*.native.ts   counterparts of shared files, see part 2
  ```

- **Metro** watches only the three shared folders, so never the `node_modules` of the site. Packages that a shared file imports are looked up from `mobile/`:

  ```js
  // mobile/metro.config.js
  const path = require("node:path");
  const { getDefaultConfig } = require("expo/metro-config");

  const shared = ["src", "content", "public/images/questions"].map((folder) =>
    path.resolve(__dirname, "..", folder),
  );
  const config = getDefaultConfig(__dirname);
  config.watchFolders = [...config.watchFolders, ...shared];

  // Shared files must get the packages of the app, above all its one React.
  config.resolver.resolveRequest = (context, name, platform) => {
    const isShared = shared.some((folder) =>
      context.originModulePath.startsWith(folder + path.sep),
    );
    const isPackage = !name.startsWith(".") && !path.isAbsolute(name);
    const from =
      isShared && isPackage
        ? { ...context, originModulePath: path.join(__dirname, "package.json") }
        : context;
    return context.resolveRequest(from, name, platform);
  };
  module.exports = config;
  ```

- **One React:** the app has 19.2.3 from Expo 57, the site 19.3. CI installs only `mobile/` in the job of the app, so a bundle that needs a package of the site cannot be built there.
- **TypeScript** in `mobile/`: extends `expo/tsconfig.base`, `strict`, `allowImportingTsExtensions`, `moduleSuffixes: [".native", ""]` (so that it reads the counterparts, like Metro), and `paths` for the packages that shared files import: `react` to `./node_modules/@types/react`, and `i18next`, `expo-localization`, `expo-sqlite/*` to `./node_modules`. **[try]** with the `node_modules` of the site moved away.
- **Build in the Expo cloud:** EAS packs the whole git repository, not only the folder in which it is started, so `src/` and `content/` come along **[try: first build]**. Run `eas build` in `mobile/`. No `.easignore`: it would replace all `.gitignore` files. If files are missing, look at the package with `eas build:inspect --stage archive`.
- **The tools of the site stay out of `mobile/`:**

  | Tool | Change |
  |---|---|
  | Tailwind | `@source not "../mobile";` in `src/app.css`. It searches the whole repository for class names, so words in the app could add CSS to the site. Also `@source not "./**/*.native.ts";` |
  | ESLint | `"mobile"` in `globalIgnores`. The `*.native.ts` files in `src` are checked by the ESLint of the site |
  | tsc | `"exclude": ["**/*.native.ts"]`, because their packages are only in `mobile/`. `mobile/` is not in `include` |
  | Vitest, Vite | none: tests only from `tests/`, and Vite does not know `.native` |
  | Vercel | `mobile` in `.vercelignore` |
  | Git | `mobile/.gitignore`: `.expo`, `ios`, `android`, `dist`, `expo-env.d.ts`. The folders `ios` and `android` are made by Expo and never edited |

### 2. What is shared, file by file

- Decision: Where a file needs the browser, a counterpart with the same exports stands beside it as `name.native.ts`. Metro takes it, Vite does not. This is the usual way in React Native (seen in Metro). The part that differs is moved into a small file first, so that the rules exist only once.

  | File in `src/` | In the app |
  |---|---|
  | `b1/`: `actions`, `card`, `card-session`, `daily`, `game`, `game-session`, `selection`, `session-view`, `srs`, `start-session`, `stats`, `tip`, `tip-answer`, `tip-progress`, `tip-session` | as it is |
  | `citizenship/`: all except `use-remaining-seconds` | as it is, also `catalog` with its `import()` of JSON **[try]** |
  | `progress/`: `progress`, `backup`, `index` | as it is |
  | `lib/`: `celebration`, `day`, `format-time`, `path`, `shuffle`, `site`, `store`; `i18n/language`; `analytics/events`; `components/offer-text` | as it is. From `i18n/language` only `LANGUAGES`, `Language`, and `detectLanguage` |
  | `b1/decks`, `b1/tips` | shared after a change: `import.meta.glob` moves to the new `b1/deck-files.ts` (`DECK_FILES: DeckFile[]`) and `b1/tip-files.ts` (`TIP_FILES: Tip[]`). `.native`: `require.context("../../content/b1/decks", false, /\.json$/)`, so a new file still appears without a change in code |
  | `content-facts` | shared after a change: `__CONTENT_FACTS__` moves to the new `content-facts-data.ts` (`CONTENT_FACTS: ContentFacts`), and `FACTS` is that object. `.native` computes it at the start from the same content |
  | `scripts/content-facts.ts` | the pure part moves to the new `src/summarize-content.ts`: `summarizeContent(questions, decks, tips): ContentFacts` and `compareTips`. The script and `content-facts-data.native.ts` use it. It imports with the ending `.ts`, like the scripts. The script still exports `compareTips` |
  | `progress/storage` | `.native`, see part 3 |
  | `i18n/index` | shared after a change: the i18next instance, its types, and `getT` move to the new `i18n/texts.ts`. `index.ts` keeps `useT` with the address and passes on `getT`. `index.native.ts` has `getT`, `useT`, `useLanguage(): Language`, `setLanguage(language)` |
  | `citizenship/use-remaining-seconds`, `lib/use-today` | shared after a change: the `visibilitychange` listener moves to the new `lib/on-visibility-change.ts`, `onVisibilityChange(listener): () => void`. `.native` uses `AppState`. `window.setTimeout` exists in React Native |
  | `analytics/index` | `.native`: `track()` with the same types that does nothing. So shared files may call it. `send` is not in the app |
  | `lib/menu`, `change-and-focus`, `double-click`, `offline`, `page-meta`, `start-request`, `turn`, `use-page-focus`, `use-pending-links`, `visit`, `routes.ts`, all `.tsx` | not in the app. Instead of a start request, the tap starts the session (`startSession`) and then opens the screen |

- Each `onVisibilityChange` call must add its own listener, as today (see the comment in `use-today.ts`). `test-layout.tsx` may stay as it is.
- `createStore` and `useSyncExternalStore` work unchanged. `useProgress()` and `useToday()` never return `null` in the app, but the type stays.
- The app keeps all content in its bundle, so it always works offline. New content needs a new version in the stores. Updates over the air are not part of M5.

### 3. Progress on the phone

- Decision: **`expo-sqlite/kv-store`**, with its synchronous calls `getItemSync` and `setItemSync` **[try: names and behavior in Expo 57]**. `storage.native.ts` has the same three functions as `storage.ts` and the same two keys. `onOtherTabChange` does nothing. Nothing else changes: same JSON, version 4, same steps for old versions, same rules for damaged, newer, and unsaved data, because they are in `index.ts` and `progress.ts`.
- **Closed right after a change:** `setItemSync` returns only after the change is in the database. So an answer that is visible is also saved, even if the system ends the app at once. There is no queue and no "save when leaving". Only a phone that loses power in that moment could lose the last change, never the whole file.
- **First screen:** it reads in the first render, without a loading screen. The mark in the page head (D47) is not needed.
- **Not chosen:** AsyncStorage. It needs loading before the first screen, a queue for writing, and a second version of the rules in `index.ts`, and the last change could be lost. The `localStorage` that `expo-sqlite` can add: it would hide where data goes, and `storage.ts` would still fail at `window.addEventListener`.
- **Backup:** `backup.ts` is shared, so a file of the site loads in the app and the other way round. Saving: write the file to the cache folder, then the share sheet. Loading: the file picker, size check with `MAX_BACKUP_BYTES`, then the dialog of D72 with the same rules, also undo.
- **Later versions:** when the saved shape changes, people with an old app cannot load a file of the newer site. The app says "Update the app". So release the app first, or together with the site.
- **Copy by the system:** iCloud and Google can copy the data of the app to the account of the user. We keep that, because it brings the progress to a new phone. The privacy text must say so (human).

### 4. Screens and texts

- Decision: Expo Router with its JavaScript tabs, as in Rabbit Hole. The native tabs are still called "unstable" (seen).

  ```
  app/_layout.tsx               Stack
  app/(tabs)/_layout.tsx        four tabs, each with its own Stack
  app/(tabs)/(home)/index
  app/(tabs)/test/index, results, review
  app/(tabs)/b1/index, lessons
  app/(tabs)/progress/index
  app/exam, practice, study, mixed, game, cards/[deckId], lesson/[slug]
  app/about, impressum, datenschutz
  ```

- **Tabs hidden** where the user works through something, as in `menu.ts`: these screens lie above the tabs. One difference: About and the legal pages also lie above them, because they belong to no tab and have a normal way back. `menu.ts` is not used, because the folders decide.
- **Way back:** the back button of the system header, the swipe on iPhones, and the back key of Android. They lead to where the user came from, not always to the page above (D52). A running exam goes on when the user leaves, as on the site. After the exam the results replace it: back leads to the page of the test, never into the finished exam **[try: `dismissTo`]**. A screen opened in another tab must have the first screen of that tab below it **[try: `withAnchor`]**.
- **Exam time** (D22): the check in `test-layout.tsx` gets one counterpart in the top layout, because screens of other tabs stay alive.
- **Texts:** the same `tr.json` and `en.json`. Plural forms work without `Intl.PluralRules`: i18next then uses "one" for 1 and "other" for the rest, right for both languages (seen). Dates need `Intl.DateTimeFormat` **[try on Android]**.
- **Language:** saved choice, else Turkish if the first language of the phone is Turkish, else English (`detectLanguage(saved, "", languageTag)`). Key `deutschpass.uiLanguage`. "TR | EN" stands in the header of the four start screens. `CFBundleLocalizations: ["en", "tr"]`, so that dialogs of iOS are in the language of the phone.
- **What does not fit** gets a text in a new part `app` of both files. The site carries them too, about 1 KB, but never shows them:

  | Text | Problem |
  |---|---|
  | `storageNotice.unsaved`, `.newer` | "in this browser", "reload the page". New: "on this phone", "update the app" |
  | `catalog.error`, `catalog.reload` | internet, "reload". New: "close and open the app again", no button |
  | `pages.exam.facts.time` | "if you close the page". New: "if you close the app" |
  | `pages.progress.backup.newer` | "Reload the page". New: "update the app" |
  | `pages.tip.copyFailed` | the app cannot select the sentence. New: "Copying did not work." |
  | `pages.impressum`, `pages.datenschutz` | legal, **only the human**. See the questions |
  | `skipLink`, `path`, all `title` and `description` of pages, `languageRedirect`, `notFound` | not needed |

  `pages.exam.broken` and `pages.about` fit. Each screen task also looks for "page", "browser", "sayfa", and "tarayıcı" in the texts it uses.
- The independence note stands at the end of the four start screens, like the footer, and both notes on About. Changed by D78.

### 5. Look

- Decision: `StyleSheet` of React Native and one file `mobile/src/theme.ts`. **Without NativeWind:** version 4 needs Tailwind 3 and the site has 4, so classes could not be shared, and the screens are new anyway.
- `app.css` stays the source of the colors. `theme.ts` repeats the colors for light and dark, and those of the dark box, under the same names. A test reads `app.css` and fails if a value differs. `useTheme()` returns the colors for `useColorScheme()`.
- Sizes: 1rem is 16. Tap areas at least 48 high. Font of the system, as on the site, so no font files.
- `userInterfaceStyle: "automatic"`. Android needs `expo-system-ui` for it (seen).
- **Large text:** the text size of the phone always counts, `allowFontScaling` is never off. No fixed heights for boxes with text, every screen scrolls, rows may wrap. Only the names of the tabs stop at 1.3 times, because four must fit beside each other. Check at 200% and with the largest size of iOS, at a width of 320.
- `orientation: "portrait"`, `supportsTablet: false`.

### 6. Packages

Versions from `npx expo install`, Expo 57 as in Rabbit Hole. These are all for M5-02:

| Package | Reason |
|---|---|
| `expo` ~57.0, `react` 19.2.3, `react-native` 0.86.3 | the base |
| `expo-router`, with `expo-constants`, `expo-linking`, `react-native-screens`, `react-native-safe-area-context` | screens and tabs; the other four are required by it |
| `expo-splash-screen`, `expo-status-bar` | start picture; readable status bar in light and dark |
| `expo-system-ui` | dark mode on Android |
| `expo-localization` | language of the phone |
| `expo-sqlite` | saved progress and language |
| `react-native-svg` | icons of the tabs, later deck pictures and charts, from the drawings of the site |
| `i18next`, same version as the site | texts |
| dev: `typescript`, `@types/react`, `eslint`, `eslint-config-expo` | checks |
| dev: `jest`, `jest-expo`, `@types/jest`, `@testing-library/react-native` | tests. They may ask for `@react-native/jest-preset` and a test renderer **[try]** |

Later, each in its own task: `expo-file-system`, `expo-sharing`, `expo-document-picker` (M5-03); `expo-image` only if the `Image` of React Native cannot show WebP on both systems (M5-04); `expo-clipboard` (M5-05); `expo-notifications` (M5-07). Not needed: `react-native-reanimated` and `react-native-gesture-handler` (optional for the router, seen; `Animated` is enough), NativeWind, Zustand, AsyncStorage, `expo-font`, Firebase.

### 7. Tests and gates

- The tests of the shared logic stay in `tests/` and run with Vitest, only once. The app tests what is different: the counterparts, the theme, the screens.
- In `mobile/`:

  | Command | Checks |
  |---|---|
  | `npm run lint` | ESLint for `mobile/` |
  | `npm run typecheck` | `tsc --noEmit`, also the `*.native.ts` files |
  | `npm run test` | Jest with `jest-expo` |
  | `npm run bundle` | `expo export --platform ios --platform android`: Metro finds all files, with one React |

- **CI:** a second job "App gates" beside the one of the site. It runs `npm ci` **only in `mobile/`** and then the four commands. Node from `.nvmrc`. Native builds do not run in CI.
- **Jest** does not know `require.context` **[try]**. The tests replace `deck-files` and `tip-files` by a version that reads the folders with `fs`. That the real ones work is checked on both systems in M5-02. `moduleNameMapper` sends `react` and `i18next` of shared files to `mobile/node_modules`.
- A change in `src/` or `content/` needs the gates of both.

### 8. Order and limits

**M5-02, empty app.** Two commits, so that a mistake on the site is easy to find.

1. Seams in the site. Files: the new and changed ones of part 2 without `.native`, `scripts/content-facts.ts`, `app.css`, `eslint.config.js`, `tsconfig.json`, `.vercelignore`. Existing tests stay unchanged. Done when:
   - all gates of the site are green;
   - a build before and after has the same pages and the same CSS, apart from the hashes in file names.
2. The app. Files: `mobile/`, `src/**/*.native.ts`, the part `app` in `tr.json` and `en.json`, `ci.yml`, `README.md`. `storage.native.ts` belongs here, because the language needs the same storage. Done when:
   - it runs on iPhone and Android, with four tabs, header, "TR | EN", light and dark;
   - each start screen shows its heading, and one number that proves the sharing: questions, words, lessons. The numbers are the same as in `FACTS` on the site;
   - the first start follows the language of the phone, and the choice survives a restart;
   - 200% text and a width of 320 work;
   - tests: theme like `app.css`, facts like `defineContentFacts()`, language, storage counterpart;
   - the four commands of the app pass in CI, and those of the site stay green.

   Try first, before any design: (a) a shared file with `react` in the bundle, (b) `require.context` outside `mobile/`, also in a release build, (c) `getItemSync` and `setItemSync`, (d) Jest with a shared file, (e) a picture from `public/images/questions` in a release build on Android.
   - If (b) fails: a script writes an import list into `deck-files.native.ts` and `tip-files.native.ts`, and a test compares it with the folders.
   - If (e) fails: a script copies the pictures into `mobile/assets/` before the build.
   - If (c) fails: stop and ask the architect.

**M5-03, progress and backup.** Files: `mobile/app/(tabs)/progress/`, `mobile/src/`, `mobile/tests/`, the part `app` of the texts, `mobile/package.json`. Not `progress.ts`, `index.ts`, or `backup.ts`. Done when:
   - the saved files of versions 1 to 4 in `tests/fixtures/` load in the app; damaged data is kept under the second key before the first write; newer data is never written over;
   - a change, then ending the app at once, and the change is there, on both systems;
   - a backup of the live site loads in the app, and one of the app on the site, with the same numbers on both; checked by hand on both systems and in a test;
   - broken, foreign, and too large files change nothing; dialog, undo, and the running exam as in D72;
   - closing the share sheet or the file picker does nothing.

   What can go wrong: the share sheet of Android may have no "save on this phone" **[try]**. Then `expo-file-system` lets the user choose a folder. Some Android apps give JSON files another type, so the picker accepts all types and `readBackup` decides.

- Consequences: Replaces "No native mobile apps" in `requirements.md`. Two React versions are in the repository, but one per product. Who changes a shared file must think of both, and CI tells them. The app starts with all content in memory; if the start on an older Android phone is slow, compute the facts while building.
- Added while building (M5-05, 2027-01-01): the questions of a lesson have their own route `/lesson/[slug]/questions`, so that every way back leads to the text of the lesson. The catalog is `catalog.native.ts` (M5-04): all questions are in memory, so there is no loading or error state. The widths of letters are measured once at the start (`mobile/src/word-width.tsx`), so that no word breaks in tables or with large text.
- Added while building (M5-07, 2027-01-01), the daily reminder: single notifications at 19:00 for today and the next 13 days, planned on the phone, anew when the app opens or comes to the front. None on a day with practice. For the reminder only, practice is also an answered question of the citizenship practice, a finished exam, a repeated lesson, a finished word game; the streak does not change. Own storage key `deutschpass.reminder` (switch, asked or not, last day with practice), not in the progress and not in a backup. iOS removes planned notifications in the background, so wanted days are overwritten and never canceled first (seen in the simulator: the next day got lost). No push token, no push entitlement, no exact alarms, so Android may be late. Check the merged Android manifest in the first build.
- Open for the human: privacy page and legal notice for the apps (copies by iCloud and Google, no hosting by Vercel in the app, later the reminder); analytics in the apps. For analytics, these would be needed: the yes of the human, the privacy page, the privacy answers of both stores, a way to tell app and site apart in `docs/tracking-plan.md`, what counts as a visit in an app that stays open, and a random number without `crypto.randomUUID`.
- Date: 2027-01-01 (architect; kind of app: human, 2026-12-31)

## D77: Movement and vibration in the app

- Context: D76 said that `Animated` is enough. The human wants the app to use what a phone can do, before the stores.
- Decision: `expo-haptics`, `react-native-gesture-handler`, and `react-native-reanimated` (with `react-native-worklets`, which it needs) come in. This replaces "Not needed" for two of them in D76. Cards first (M5-07b), the rest after the human saw them (M5-07c). Every gesture has a button that does the same, except turning a card back, where nothing is lost. Nothing moves with reduced motion. Rules, numbers, and the saved progress do not change.
- Later, after the first version, not decided: widget, German speech by the phone, exam time on the lock screen.
- Date: 2027-01-01 (human)

## D78: Legal links in the app only on Home

- Context: all four tabs of the app ended with the independence note and the links to About, Impressum, and privacy.
- Decision: the three links stand only on Home, at most two taps away from every tab. The independence note stays on Home and on the tab of the citizenship test. The site keeps its footer on every page, because people arrive there from a search on any page.
- Date: 2027-01-01 (human)

## D79: Rating and sharing in the app

- Context: the human wants people to be able to rate and share the app from its first version.
- Decision, rating: the window of Apple and Google (`expo-store-review`), only after a passed exam or when the streak reaches 7 days, not in the first days, at most once in 120 days. No question before it ("Do you like the app?") and no reward, since the stores forbid both. The date of the last time stays on the phone, outside the saved progress. A link "Rate the app" on Home opens the store page.
- Decision, sharing: the share sheet of the phone, without a package. "Recommend to a friend" on Home, and "Share your result" on a passed exam only. Both share the address of the site, which gets buttons for both stores once the apps are there.
- No data is collected about either.
- Date: 2027-01-01 (human)

## D80: Links at the end of My progress

- Context: on a phone, the row of underlined links at the end of Home looks like the footer of a web page and takes the eye from what to practice today.
- Decision: no links on Home. At the end of My progress, below the reminder and the backup, stand two groups of rows over the whole width: first "Rate the app" and "Recommend to a friend" with icons, then About, Impressum, and privacy, plain. Rows and not buttons, since the screen has three buttons already. The independence note stands on the tab of the citizenship test and on About, no longer on Home. This changes the places in D78 and D79, and nothing on the site.
- Date: 2027-01-01 (human)

## D81: The app looks like an app, not like the site

- Context: a review of all screens on a Redmi Note 10S. Many screens carry habits of a web page: underlined links, a form to choose questions, a switch for the language on every tab.
- Decision, app only, no changed rule and no changed progress:
  1. Ways to another screen are rows or small buttons, not underlined links. Underlined text stays for links inside a text and to web pages.
  2. Choosing questions starts with ready choices (new, wrong, saved, all). The finer choice stays behind them.
  3. In a question, saving and the translation are icons in the top bar.
  4. After an exam, one main button: the best next step for this result. The others are quiet.
  5. The switch for the language moves from the top of every tab to My progress. New users also find it on Home, since the app starts in English on every phone that is not in Turkish. The line with the logo stays on Home only, for everybody (human, 2027-01-01).
  6. The start of an exam no longer leads to former results.
  7. `expo-navigation-bar`, so that the bar of Android follows light and dark while the app is open.
  8. The end of My progress has three groups: settings (reminder, language, backup) as equal plain rows, then rate, recommend, and send feedback with coloured icons, then About, Impressum, and privacy. Only the middle group has an accent.
  9. "Send feedback" opens a mail to the address of the Impressum. It names no question, and no question screen gets a link to report a mistake, since it would add load to every question for a rare need.
- The site keeps its look.
- Date: 2027-01-01 (human)

## D82: B1 gets sound, and texts to read and to listen to, before the stores

- Context: a review of the B1 part. It trains words and grammar, but not listening, reading, writing, or speaking. All 600 cards and 26 lessons are still `draft`.
- Decision:
  1. Cards get the voice of the phone (`expo-speech`), first as a trial in the Dev app. Without a German voice on the phone there is no button, since a wrong accent teaches wrong German.
  2. Short original texts to read and to listen to (advertisement, mail, announcement, message on the phone), each with a few questions, come before the stores. No text or task of an exam provider is copied.
- Open: number of texts and words for the first version, data model, recorded or phone voice for the listening texts, and whether the site gets them too.
- After the first try (human, 2027-01-01): the voice of the phone is good enough for now, but weak in intonation. Listening shows length and position. Only local voices of Google are used; the phone may still load a German voice on first use and send the text to its maker meanwhile. The privacy text stays as it is for now (human): look at it again before the stores.
- Recorded voice (human, 2027-01-01): the voices "Chirp 3: HD" of Google Cloud sound much better than the phone. They are made once on the Mac of the human and shipped as files, so that nobody needs the network or a German voice. Trial first: the radio text and the 40 cards of one deck in the Dev app, with `expo-audio` (approved), which then replaces `expo-speech`. In the end for texts and cards, in the app and on the site; each publication of the site needs its own yes.
- All cards (human, 2027-01-01): "Chirp 3: HD" with the voice Kore for all 600 cards and the radio text, with less compression (about 35 MB in the app). Gemini TTS, which takes an instruction of style, is looked at again for conversations of two people.
- Site (human, 2027-01-02): texts and recorded voice go to the site before the apps are in the stores. The publication itself still needs its own yes. Live since 2027-01-02, after a yes of the human for it.
- Later: cards from Turkish or English to German, practice of articles, repeated questions of lessons, writing, speaking, a whole mock exam.
- Date: 2027-01-01 (human)
