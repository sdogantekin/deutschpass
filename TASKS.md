# Tasks

Maintained by the orchestrator. Status values: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `CHANGES_REQUESTED`, `DONE`, `BLOCKED`.

## Current milestone: M0 Setup (done and approved, M1 not started)

"Gates" means `npm run lint`, `npm run test`, and `npm run build`. `validate:content` joins in M1, when content exists.

### Batch 1: foundation

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M0-01 | Architecture and folder structure | `architect` | DONE | 0 | `docs/decisions.md` records: folder structure with `/content` and `/src` separate; routing and rendering approach (D1); language in URLs (D2); i18n library; package list with a reason for each; how content will be loaded later. No feature code. Other agents can build from it without further questions. | Follows D1 to D3. Result: D9 to D14. Package versions and fallback file are checked in M0-02. Reviewed by the human through the decision log. |
| M0-02 | Project scaffold and quality gates | `frontend-dev` | DONE | 1 | Vite, React, TypeScript (strict), and Tailwind run with `npm run dev`. `lint`, `test`, and `build` scripts exist and pass, with one smoke test. `.gitignore` covers `node_modules`, build output, `.env*`, and `.DS_Store`. No unused starter files. Developer instructions (run, test, build) are documented. | Depends on M0-01. Orchestrator first runs `git init`, commits the existing files as a baseline, and moves the owner's guide to `docs/factory-guide.md` (D8). Reviewer: `code-reviewer`. Approved in round 1. Versions held back by Node 22.14.0: React Router 7, jsdom 29, eslint ~10.9.1 (2 moderate dev-only audit entries). |
| M0-11 | Move to Node 26 and current packages | `frontend-dev` | DONE | 1 | `.nvmrc`, `engines`, and `@types/node` use Node 26. React Router 8 and current stable majors of the other packages are installed without `--force` or `--legacy-peer-deps`. The static build still gives prerendered HTML and `404.html`. `npm audit` is clean or explained. D10 and D12 match what is installed. Gates pass. | Added 2026-12-22: the human installed Node 26 LTS. `architect` updates D10 and D12 afterwards. Reviewer: `code-reviewer`. Approved in round 1. |
| M0-03 | Routing, i18n, and app layout | `frontend-dev` | DONE | 1 | Layout has header, main, and footer. The TR/EN switcher works by keyboard, persists after reload, and updates `<html lang>`. Default language follows D3. Every UI string is in the `tr` and `en` files. `/test` and `/b1` show a simple "coming soon" page, and unknown URLs show a not-found page. The footer shows both disclaimers and links to the legal pages. Light and dark mode follow the system. No horizontal scroll at 375px. Gates pass. | Depends on M0-02. The language switcher must use client-side navigation (see the tracking plan). Reviewers: `code-reviewer`, `ui-a11y-reviewer`. Also depends on M0-11. Add a test setup file that calls `cleanup()` after each test, and install `i18next` and `user-event`. Approved by both reviewers in round 1. Open for the human: disclaimer wording, legal page names, and the informal "sen" form. |
| M0-04 | Confirm tracking events for M0 | `product-analyst` | DONE | 0 | `docs/tracking-plan.md` states exactly where `module_selected` and `ui_language_changed` fire and with which properties. Metrics that cookieless tracking cannot measure are flagged, with a proposed replacement. No new events without a decision they support. | Can run beside M0-02. Follows D5. Open for the human, not blocking M0: a possible `visit_started` event (decide before M4). Replacement metrics accepted by the human on 2026-12-22. |
| M0-05 | Typed `track()` wrapper | `frontend-dev` | DONE | 1 | `track(event, properties)` lives in `src/analytics`. An event name or property that is not in the tracking plan fails type checking. It does nothing unless the environment flag is on. It never throws. `ui_language_changed` is wired. No keys in the repo; `.env.example` documents the flag. Gates pass. | Depends on M0-03 and M0-04. Follows D4. Reviewers: `code-reviewer`, `product-analyst`. Approved by both reviewers in round 1. |

### Batch 2: pages and delivery

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M0-06 | Home page | `frontend-dev` | DONE | 1 | Two large entry cards link to `/test` and `/b1`. TR and EN texts fit at 375px, 768px, and 1280px. Each card is one accessible link with visible focus. `module_selected` fires through `track()`. The design does not look like a government site. No em dashes. Gates pass. | Depends on M0-03 and M0-05. Progress summary moves to M1, because there is no progress data yet. Reviewers: `code-reviewer`, `ui-a11y-reviewer`. From the M0-03 UI review: after in-app navigation, move focus to the new page content, except on first load and on a language switch; in forced colors mode, mark only the active language with an underline. Approved by both reviewers in round 1. |
| M0-07 | About page and legal placeholders | `frontend-dev` | DONE | 1 | `/about` shows both disclaimers in TR and EN. `/impressum` and `/datenschutz` exist, are reachable from the footer, and contain only clearly marked placeholders. No invented legal text, names, or addresses. Gates pass. | Depends on M0-03. The human fills in legal text by M4. Reviewers: `code-reviewer`, `ui-a11y-reviewer`. From the M0-03 UI review: mark German words in TR and EN text with `lang="de"` where practical. Change the Turkish translation disclaimer to "Yalnızca resmî Almanca metin bağlayıcıdır." unless the human objects. Also two small home page changes from the M0-06 review: put "coming soon" directly under the card title, and drop the exam name from the B1 card text. Approved by both reviewers in round 1; four small wording and layout suggestions applied afterwards. |
| M0-08 | Tests for M0 behavior | `qa-tester` | DONE | 1 | Tests cover: language switch, persistence, and default; a corrupted stored language value; matching keys in `tr` and `en`; all M0 routes and not-found; `track()` when off, on, and when the underlying call throws. All tests are deterministic. Bugs are reported, not fixed. Gates pass. | Depends on M0-05 to M0-07. Reviewer: `code-reviewer`. Include the root shell, the not-found page, and the first-visit redirect (from the M0-03 review). Add a Ctrl click and a middle click test for the language switcher (from the M0-05 review). Test the focus rule through the real `Root`, and assert `preventScroll` (from the M0-06 review). From the M0-07 review: test the footer disclaimers and legal links in both languages; check that legal pages contain only the notice, headings, and placeholders; check a fixed key phrase per language for each disclaimer. Approved in round 1. |
| M0-09 | CI workflow | `frontend-dev` | DONE | 1 | A GitHub Actions workflow runs a clean install and all gates on pushes to `main` and on pull requests. The Node version matches local development. No secrets needed. One green run is confirmed on GitHub. | Depends on M0-02. Repo: public `deutschpass` (D6). Before the first push, check that no secrets or private data are in the files or the git history. Creating the repo and pushing need human approval. Reviewer: `code-reviewer`. A pull request is needed to start CI on `m0-setup`. Approved in round 1. First green run on 2026-12-22 (pull request 1, 34 seconds). |
| M0-10 | Deployment preview | `frontend-dev` | DONE | 1 | A preview URL serves the app. Opening or reloading a deep link such as `/tr/about` works, and an unknown URL returns status 404. The preview is not indexed by search engines. Analytics are off. Setup is documented. | Depends on M0-09. Host: Vercel, preview only (D7). Do not deploy before the human approves. Reviewer: `code-reviewer`. Check whether `cleanUrls: true` fixes `/tr/index.html` (React 418 error) without breaking the 404 page; if added, record it in D10. Preparation approved in round 1. Order matters: the human imports the repo first with Build Command `exit 1` and confirms that the first (production) deployment fails, and never deletes it; only then push, and merge after that. 2026-12-22: Vercel project created. Login protection was turned off later the same day at the request of the human, so anyone with a preview link can open it; the first production deployment failed as planned; a preview made with the CLI passed the status, redirect, noindex, and analytics checks. Checked in a browser on the live preview: language switch, `/` redirect, and not-found page, with no React errors. GitHub is not connected to Vercel; previews are made with the CLI. |

### Milestone wrap-up (orchestrator)

Run all gates, fill in `docs/factory-metrics.md`, report to the human, and stop.

## Follow-ups for later milestones

- M1: decide whether study mode fires `question_answered`, because it shows the answer straight away (requirements 4.3).
- M1: `exam_started` must not fire again if an exam is resumed after a reload.
- M1: set `escapeValue: false` in i18next when the first UI string uses an inserted value, because React already escapes.
- M1: remove "you cannot practice yet" from About and "coming soon" from the citizenship test when the module ships.
- M1: set `lang="de"` on whole elements for German question text, instead of `MarkGerman`.
- M1: the task that creates `validate:content` also adds it as a step in the CI workflow.
- M1: check focus after going back to a long, scrolled page, because the focused `h1` is then outside the visible area.
- M2: define exactly when `flashcard_session_completed` fires, for example when a session is left early.
- M3: `tip_completed` fires at most once per tip opening.
- M4: reconsider the title of `404.html` without JavaScript, and disclaimers and legal links on the bilingual pages (`/` and not-found).
- M4, at launch: remove `git.deploymentEnabled` from `vercel.json`, the `exit 1` override in Vercel, and the "Production is off" text in the README.
- M4, at launch: connect `deutschpass.serkandogantekin.com` (D15). Another product called "DeutschPass" (telc Deutsch B2 and C1) exists, so the human may want to check the name before launch.
- M4: the legal page tests hold the exact placeholder text, so update them together with the real legal text.
- M4: test with a real screen reader, Safari, Firefox, a phone, and 200% text size.
- M4: the PostHog code in `send.ts` must handle rejected promises itself, because the `try/catch` in `track()` does not cover them. Pass event properties as literals, so that extra properties fail type checking.

## Assumptions

- npm and Node 26 LTS.
- Placeholder pages only for `/test` and `/b1`. Their subroutes arrive with their features.
- PWA, sitemap, and Open Graph tags stay in M4. The progress storage layer starts in M1.
- Plain Tailwind components in M0. An accessible component library is added only when a feature needs one.

## Human decisions (2026-12-22)

D1 to D8 are answered. See `docs/decisions.md`.

## Blocked items (need the human)

None.

## Human checkpoints

- [x] M0 plan approved (2026-12-22)
- [x] M0 result approved (2026-12-22)
