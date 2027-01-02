# Deutschpass: Requirements

Working name: **Deutschpass**
Status: v1 scope, ready for implementation with Claude Code
Owner: Serkan

## 1. Overview

Deutschpass is a free web app that helps people prepare for German citizenship. It has two modules in v1:

1. **Einbürgerungstest**: practice for the official German naturalization test (fixed question catalog, state selection, study and exam modes).
2. **Deutsch B1**: vocabulary flashcards and tips and tricks for passing a German B1 exam, whichever provider the user chooses (for example telc or Goethe).

The product owner has personally passed both the telc B1 exam and the citizenship test, so practical, experience-based tips are a core differentiator.

### Target users (v1)
- Turkish speakers and English speakers living in Germany who are on the path to citizenship.
- UI languages: Turkish and English. Learning content is German with TR/EN support.

### Goals
- Let a user start studying within 10 seconds, with no sign-up.
- Be clearly better than existing citizenship test apps on one thing: **TR/EN translations and explanations** for every question.
- Make B1 prep feel practical: short, usable content, not textbook theory.
- Keep the architecture simple so the product can grow (more exams, accounts, audio, AI feedback) without a rewrite.

### Non-goals for v1
- No user accounts, no backend, no payments.
- No AI features yet.
- No native mobile apps in v1 (a responsive web app that works well on phones is enough). Changed by the human on 2026-12-31: M5 adds one app for iPhone and Android, see D76 in `docs/decisions.md`.
- No copying of official telc or Goethe exam materials.

### Important disclaimers (must be visible in the app)
- Deutschpass is an independent preparation platform and is **not** affiliated with BAMF, any exam provider, or any government body.
- Translations and explanations are unofficial and for learning purposes. The official German text is the only binding version.

## 2. Tech stack (default, open to change)

- Vite + React + TypeScript
- Tailwind CSS (plus a small set of accessible components, for example shadcn/ui or Radix)
- React Router
- State: React state plus a small store (Zustand or similar). Persistence in `localStorage` behind a thin storage interface, so it can be swapped for a backend later.
- i18n: `react-i18next` or similar, for UI strings in `tr` and `en`
- Static build, deployable to Vercel, Netlify, or Cloudflare Pages
- Tests: Vitest for logic (exam engine, spaced repetition, data validation)
- Content lives in the repo as JSON files, not in a database

## 3. Information architecture

Routes:

- `/` Home: one real exam question to try (new users) or today's next step (returning users), both sections with progress, language switcher
- `/test` Citizenship test home: state selector, mode selection, stats
- `/test/study` Study mode (browse and learn)
- `/test/practice` Practice mode (instant feedback)
- `/test/exam` Exam simulation
- `/test/review` Review mistakes and bookmarks
- `/b1` B1 home: streak and week, mixed deck, deck list
- `/b1/mixed` Mixed session
- `/b1/cards/:deckId` Flashcard session
- `/b1/lessons` Mini lessons list ("tips" in the code)
- `/b1/lessons/:slug` Single mini lesson
- `/b1/texts` Texts to read and to listen to (D82)
- `/b1/texts/:slug` Single text with questions
- `/about`, `/impressum`, `/datenschutz` (legal pages, see section 8)

## 4. Module A: Einbürgerungstest

### 4.1 Background (verify against the official BAMF source before relying on it)
- Official catalog: 300 general questions (for all states) plus 10 questions per federal state (16 states, 160 state questions). Total 460.
- Real exam: 33 questions, made up of 30 general questions and 3 questions for the chosen state. Passing score: 17 correct answers. Time limit: 60 minutes.
- Each question has 4 answer options, exactly one correct. Some questions include an image.

### 4.2 Data requirements
- Source the questions from the official BAMF question catalog. Write a script in `/scripts` to parse the source (PDF or other official format) into JSON. Do not type questions by hand.
- Store in `/content/citizenship/questions.json`.
- Data model:

```ts
type Question = {
  id: string;               // e.g. "gen-001" or "bw-001"
  scope: "general" | "state";
  state?: StateCode;        // required when scope === "state"
  number: number;           // number in the official catalog
  topic?: string;           // official category if available
  text: { de: string; tr?: string; en?: string };
  answers: Array<{ de: string; tr?: string; en?: string }>; // length 4
  correctIndex: number;     // 0..3
  explanation?: { tr?: string; en?: string };
  image?: string;           // file name in /public/images/questions
  imageAlt?: { tr: string; en: string }; // image description, required with image once translated
  translationStatus: "none" | "draft" | "reviewed";
};
```

- The German text and the correct answer must match the official catalog exactly.
- TR/EN question translations and explanations are **draft** content. Generate drafts in batches with a script, mark them `draft`, and keep a review workflow so the owner can mark them `reviewed`. The About page says that they are unofficial (human, 2026-12-24: no hints at questions and cards, and not in the footer).
- Add a data validation script (`npm run validate:content`) that checks: 300 general questions, 10 per state, 4 answers each, valid `correctIndex`, no duplicate ids, images exist.

### 4.3 Features
1. **State selection**
   - User picks one of the 16 states. Persist the choice. Changeable at any time.
   - State questions are only shown for the selected state.
2. **Study mode**
   - Browse questions by scope (general, state) and topic.
   - Each question shows the correct answer highlighted plus the explanation.
3. **Practice mode**
   - Random or sequential questions with instant feedback after each answer.
   - Options: general only, state only, or mixed. Option to practice only unseen, only wrong, or only bookmarked questions.
4. **Exam simulation**
   - 33 questions: 30 random general plus 3 random from the selected state.
   - 60 minute timer, question navigator, ability to flag and revisit questions, submit at the end.
   - Result screen: score, pass or fail (17 or more correct), list of wrong answers with the correct ones and explanations.
   - Save each attempt to history (date, score, duration).
5. **Review**
   - Wrong answers list (a question leaves the list after it was answered correctly a set number of times in a row, default 2).
   - Bookmarks.
6. **Translation of the content**
   - In the page language. The user can hide it at every question. Persist the choice.
7. **Progress**
   - Per-topic accuracy, number of questions seen, exam history, readiness indicator (for example, average of the last 3 exams).

### 4.4 Acceptance criteria
- All 460 questions load, and a state switch changes the state questions immediately.
- An exam always contains exactly 33 questions with the 30/3 split, and no duplicate questions.
- Scoring and the pass threshold are covered by unit tests.
- Everything works offline after the first load (see section 7).

## 5. Module B: Deutsch B1

### 5.1 Vocabulary flashcards

**Content**
- Decks by topic (for example: Arbeit, Wohnen, Gesundheit, Behörden, Alltag, Reisen, Bildung, Freizeit, Einkaufen).
- Write original content. Do **not** copy the official telc or Goethe word lists or exam texts.
- Data model:

```ts
type Card = {
  id: string;
  deckId: string;
  de: string;               // lemma
  pos: "noun" | "verb" | "adj" | "adv" | "phrase" | "other";
  article?: "der" | "die" | "das";   // nouns
  plural?: string;                    // nouns
  tr: string;
  en: string;
  exampleDe: string;
  exampleTr?: string;
  exampleEn?: string;
  exampleMarked: string; // exampleDe with [brackets] around the word
  tags?: string[];
};
type Deck = { id: string; title: { tr: string; en: string; de: string }; description?: {...}; order: number };
```

- Store in `/content/b1/decks/*.json`. Start with 8 to 10 decks of 30 to 50 cards each. Claude Code can draft cards, the owner reviews them.

**Features**
- Flip card (German on front, translation and example on back). For nouns always show the article and plural.
- Self-rating after each card: No, Yes (D64).
- Spaced repetition: start with a simple Leitner system (5 boxes) or a simplified SM-2. Keep the algorithm in one isolated, tested module so it can be changed.
- Daily session: due cards first, then a limited number of new cards (10, the same for everybody, D62).
- Deck progress (new, learning, known) and a streak counter.
- Keyboard shortcuts on desktop (space to flip, 1 and 2 to rate).
- Optional later: audio pronunciation (see section 9).

**Acceptance criteria**
- Rating a card updates its next due date according to the chosen algorithm, covered by unit tests.
- Progress survives a page reload.

### 5.2 Mini lessons (tips and tricks)

The user sees "Mini dersler" / "Mini lessons". In the code, the content, and the events they are called tips.

**Content**
- 20 topics from the owner's own topic sheets, one tip per topic. Topics and rules come from the sheets, example sentences and exercises are original.
- One structured JSON file per tip in `/content/b1/tips/*.json`. German is written once, explanations in TR and EN. The data model is in `docs/decisions.md`.
- Five groups: building sentences, verbs and tenses, cases with adjectives and prepositions, everyday topics, writing and speaking.
- Each tip has: one key trick, two to four short rules with examples (German, TR, EN), one typical mistake, and 5 exercises. Writing and speaking tips also have ready phrases.
- Language of the page: explanations in TR and EN (user-selectable), German phrases always in German.

**Exercises**
- Four kinds: fill the gap, build the sentence, find the mistake, choose the right reply. Tap only, no typing.
- An explanation after each answer. Each exercise accepts every right answer.

**Features**
- Tips list with a heading per group.
- Copy button for ready phrases.
- A tip is done after its exercises. Progress is saved and shown.

**Acceptance criteria**
- Adding a new file in `/content/b1/tips` makes it appear in the list without code changes.
- `npm run validate:content` catches broken tips and exercises.
- Tips render correctly on mobile.
- Progress saved before M3 survives.

**Later, from the owner's exam experience:** Lesen and Hören, time management, exam day checklist, how to practice at home.

Note: Tips are for the B1 exam in general. Exam formats and timings differ between providers. If a tip depends on them, verify them on the official website of the provider and say which exam the tip is about.

## 6. UX and design requirements

- Mobile-first, clean, calm, and friendly. Large tap targets. Most users will study on their phone.
- One main action on every page. Both sections are easy to reach from the home page. No clutter, few words.
- Clear visual feedback for correct and wrong answers, not relying on color alone (icons and text as well).
- Accessible: keyboard navigation, visible focus, proper labels, sufficient contrast, support for screen readers.
- Light and dark mode (follow system setting).
- UI language switcher (TR, EN) in the header, persisted.
- Typography that handles German umlauts and Turkish characters well.
- Suggested design direction: simple and trustworthy, with a subtle German flag inspired accent color, but avoid anything that looks like an official government site.

## 7. Non-functional requirements

- **Performance:** first load under 2 seconds on a mid-range phone on 4G. Load question and deck data lazily where possible.
- **Offline:** PWA with a service worker so the app works offline after the first visit. Installable on the home screen.
- **Privacy:** no accounts. All progress stays in the browser. Product analytics use PostHog (EU cloud) in a cookieless, anonymous setup, and are switched on only at launch (M4). See section 14. The privacy page must describe the analytics.
- **SEO:** static, indexable pages with proper titles and meta descriptions, a sitemap, and Open Graph tags. Tips pages should be indexable. (Later idea: individual question pages.)
- **Browser support:** latest two versions of Chrome, Safari, Firefox, and Edge, including iOS Safari.
- **Data safety:** progress data is versioned in `localStorage` with a simple migration mechanism. Provide an export and import of progress as a JSON file.

## 8. Legal and compliance (Germany)

- The site is public and aimed at users in Germany, so it needs an **Impressum** and a **Datenschutzerklärung** page before launch. Leave clearly marked placeholders for the owner to fill in.
- Show the independence and unofficial-translation disclaimers (section 1) on the About page. The footer shows only the independence disclaimer.
- Check and document the reuse terms for the BAMF question catalog in `/docs/sources.md`.
- Do not include any copyrighted telc or Goethe exam material.

## 9. Future ideas (out of scope for v1, keep the architecture ready)

- Optional accounts and cloud sync of progress
- Audio pronunciation for cards (TTS or recorded)
- B1 mock exams written by the owner (reading, writing prompts, speaking scenarios)
- AI feedback on writing tasks (for example, emails scored against B1 criteria) using the Claude API
- More languages for UI and translations (Arabic, Ukrainian, Russian, Persian)
- Other exams and levels (A2, B2, DTZ, Leben in Deutschland test)
- Community or sharing features, email reminders

## 10. Milestones

**M0: Setup**
- Repo, Vite + React + TS, Tailwind, routing, i18n skeleton, lint, test runner, CI, deployment preview
- Layout, header with language switcher, home page, legal page placeholders
- Analytics wrapper `track()` in `src/analytics` (no-op unless enabled by an environment flag)

**M1: Citizenship test MVP**
- Parse and validate the BAMF catalog
- State selection, study mode, practice mode, exam simulation, results, history
- TR/EN draft translations for as many questions as possible, with the translation status in the data

**M2: B1 flashcards**
- Deck data model, first 8 to 10 decks, flashcard session, SRS, progress

**M3: B1 tips**
- Tips list and page, 20 tips with exercises, progress

**M3b: Word game**
- Guess the German word of a flashcard letter by letter, from its meaning. 6 tries, no hanging figure. Does not change the repeat days of the cards.

**M4: Polish and launch**
- PWA and offline, SEO, accessibility pass, Lighthouse check, legal pages filled in (including the analytics description), analytics activation, domain and launch

**M5: Apps for iPhone and Android**
- One Expo app in `mobile/` with the same content, rules, and saved progress as the site, plus a daily reminder. Plan in `TASKS.md`, structure in D76

## 11. Working agreements for Claude Code

- Plan first: before writing code, propose the folder structure and the task breakdown for the current milestone and wait for confirmation if anything is unclear.
- Keep content (`/content`) strictly separate from code (`/src`). Content must be editable without touching components.
- Never invent official data. If the official question text, answers, or rules cannot be verified from the source, stop and flag it.
- Anything machine-generated (translations, explanations, vocabulary) must be marked as `draft` in the data and listed in a review report.
- Write unit tests for the exam engine, scoring, SRS logic, and content validation.
- Keep components small and accessible. Avoid heavy dependencies.
- Commit in small steps with clear messages.
- Maintain a short `README.md` (how to run, build, validate content, add a tip, add a deck) and a `/docs/sources.md` for data provenance.
- Never use em dashes in user-facing copy.

## 12. Open decisions for the owner

- Final domain name and hosting provider
- Default UI language (browser language detection, or TR first)
- Final choice of SRS algorithm (Leitner vs SM-2)
- Whether to publish the content under an open license
- Who reviews the TR/EN translations before they are marked `reviewed`

## 13. Agent factory (experiment)

The owner wants to build Deutschpass with a team of specialized agents and treat the build itself as an experiment. The operational instructions for Claude Code are in `CLAUDE.md` (general principles, reusable), `FACTORY.md` (how the agent team works, reusable), and `PROJECT.md` (this project's rules, gates, and extra checks). The agent definitions are in `.claude/agents/`.

### 13.1 Setup
- The main Claude Code session is the **orchestrator**. Subagents cannot call other subagents, so the orchestrator delegates all work.
- Agents: `architect`, `frontend-dev`, `content-engineer`, `content-verifier`, `qa-tester`, `code-reviewer`, `ui-a11y-reviewer`, `product-analyst`.
- Hand-offs happen through files, not chat: `TASKS.md` (task board), `docs/decisions.md` (decisions), `reviews/` (review reports), `docs/sources.md` (data provenance).

### 13.2 Rules
- Each task has an owner agent, acceptance criteria, and a status in `TASKS.md`.
- A task is done only when all quality gates pass (lint, test, `validate:content`, build) and the required reviewers return `APPROVE`.
- Maximum 2 review rounds per task. After that the task is `BLOCKED` and goes to the human.
- The agent that writes something never reviews it. Content is verified by `content-verifier`, code by `code-reviewer`, UI by `ui-a11y-reviewer`.
- Official data is checked by deterministic scripts first, and by an agent second. An agent's opinion never replaces a failing script.
- Parallel work uses separate branches or git worktrees. Only one agent edits an area at a time.
- Work in batches of at most 5 tasks, then report status.

### 13.3 Human checkpoints
- Approve the task plan at the start of each milestone.
- Approve the result at the end of each milestone.
- Decide on: new major dependencies, data model changes, legal pages, deployment, and anything flagged `BLOCKED`.
- Mark translations and explanations as `reviewed` (agents never do this).

### 13.4 First run
- Run the factory on **M0 and M1 only**. Evaluate before continuing.
- Fill in `docs/factory-metrics.md` at the end of each milestone: duration, rework, review findings, human interventions, and quality rating.

### 13.5 Success criteria for the experiment
- The citizenship test MVP meets all acceptance criteria in section 4.4.
- No official question or correct answer differs from the source.
- The human needed to step in only at the planned checkpoints and for a small number of `BLOCKED` items.
- The metrics make it possible to compare this approach with a single-agent run on M2.

## 14. Analytics

### 14.1 Tool and setup
- PostHog, EU cloud region.
- Cookieless and anonymous: no cookies or device storage for analytics (use in-memory persistence), no user identification, no personal data.
- No session recording and no autocapture of text input in v1.
- The owner has already reviewed the legal basis for EU-hosted analytics in a previous project. If the setup changes to use cookies or device storage, revisit this.
- The Datenschutzerklärung must describe the analytics: tool, EU hosting, purpose, and what is collected.

### 14.2 Implementation
- All tracking goes through one wrapper: `track(event, properties)` in `src/analytics`. Components never call PostHog directly.
- The wrapper is a no-op unless an environment flag enables it. It is enabled in production at M4, after the privacy page is filled in.
- The wrapper accepts only event names defined in `docs/tracking-plan.md` (typed), so typos and unplanned events fail at build time.
- The wrapper must never throw. Analytics failures must not break the app.

### 14.3 Process
- `product-analyst` owns `docs/tracking-plan.md`. For every task that adds user-facing behavior, the orchestrator asks `product-analyst` for the events first, then `frontend-dev` implements them.
- `code-reviewer` checks that the events match the plan and carry no personal data.
- Core metrics and event definitions are in `docs/tracking-plan.md`.

### 14.4 Analysis after launch
- `product-analyst` reads PostHog data through the API or connected tools, using a read-only key from an environment variable (never committed).
- Output: a short weekly note in `docs/insights/` with defined metrics, facts separated from hypotheses, and 1 to 3 backlog proposals.
- Small samples: no conclusions from fewer than about 100 users or about 30 events in a segment. Say "not enough data" instead.
