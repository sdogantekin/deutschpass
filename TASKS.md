# Tasks

Maintained by the orchestrator. Status values: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `CHANGES_REQUESTED`, `DONE`, `BLOCKED`.

## Current milestone: M2 B1 flashcards

Two checkpoints: **pilot deck**, then **the finished module**. The app code is built with the pilot deck while the human reads it. The other decks are written only after the human approves the pilot.

"Gates" means `npm run lint`, `npm run test`, `npm run validate:content`, and `npm run build`. Reviewers named in a task must all return `APPROVE`.

### Decisions P6 to P11 (approved by the human on 2026-12-23, see D29)

| ID | Question | Decision |
|----|----------|----------------|
| P6 | Leitner or SM-2 (requirements 5.1 and 12)? | Leitner with 5 boxes and intervals of 1, 3, 7, 14, and 30 days. Again: back to box 1, and the card comes back in the same session. Hard: stays in its box. Good: one box up. Easy: two boxes up. Easy to explain and to test, and it stays in one module, so it can be changed later. |
| P7 | The `Card` model has no status, but machine-written content must be marked `draft`. Add a field? | Yes, a data model change: `status: "draft" \| "reviewed"` on each card, so that decks can be reviewed bit by bit. Also make `exampleTr` and `exampleEn` required. |
| P8 | How many decks and cards? | 9 decks, one for each topic in requirements 5.1, with 40 cards each (360 cards). |
| P9 | Does the daily limit of new cards (default 10) count per deck or for all decks together? | All decks together. With a limit per deck, 9 decks could add 90 new cards a day, and all of them come back for review. The user can choose 5, 10, 20, or 30. |
| P10 | Save the study place and the flashcard progress in one storage change? | Yes: one step from version 1 to 2, designed in M2-01. Existing progress is kept. |
| P11 | Show the past forms of verbs? | Yes, an optional field `forms` for verbs, for example "ging, ist gegangen". It is part of the same data model change as P7. |

### Checkpoint 1: foundation and pilot deck

#### Batch 1

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M2-01 | Architecture for M2 | `architect` | DONE | 0 | `docs/decisions.md` covers: `Progress` version 2 with its migration (study place, card progress, daily new cards, limit, streak); what happens to the study position when the state changes (D28); card ids that never change; loading decks so that a new file needs no code change; prerendering `/b1/cards/:deckId`, and what an unknown deck shows; the session in memory; the SRS module interface; what "new", "learning", and "known" mean; when a day starts. No feature code. | Needs P6, P7, P9, P10, P11. Follows D13, D18, D21, D23, D24. Reviewed by the human through the decision log. Result: D30 to D36. |
| M2-02 | Storage version 2 and study place | `frontend-dev` | DONE | 1 | After a reload, study mode opens at the same scope and question. Progress saved with version 1 is kept in full, proven by a test. Damaged new fields fall back to their defaults without touching the others. Reading a question still does not count as seen. D17 is updated. | Depends on M2-01. First code task of M2 (D28). Reviewer: `code-reviewer`. Approved in round 1. A check in a real browser follows in M2-12. |
| M2-03 | Tracking events for M2 | `product-analyst` | DONE | 1 | `docs/tracking-plan.md` says exactly when `flashcard_session_started`, `flashcard_rated`, and `flashcard_session_completed` fire and when they must not, also for a session that is left early, reloaded, or empty, and for a card that comes back after "Again". | Can run beside M2-02. Checked by the orchestrator. `flashcard_rated` gets a new property `is_new`. For M2-08: read `is_new` before `rateCard`, and check for the last card before `nextCard`. For M2-09: a link in the home summary sends no `module_selected`. |
| M2-04 | Deck types and validation | `content-engineer` | DONE | 1 | `validate:content` also checks the decks and fails on: a duplicate card or deck id, a `deckId` that does not fit the file, a noun without article, an article on another word type, an empty required field, an unknown `pos` or `status`, `forms` on a word that is not a verb, the same word twice, fewer than 30 or more than 50 cards, and an em dash. Tests with invented cards prove each rule. The README says how to add a deck. | Depends on M2-01. Nouns without a plural must be possible, but only on purpose. Creates the shared type file in `src/b1/`, as M1-03 did (exception to "do not edit `/src`"). Reviewer: `code-reviewer`. The new field `only` for nouns (D31) was approved by the human on 2026-12-23. Approved in round 1, suggestions applied. |
| M2-05 | Pilot deck | `content-engineer` | DONE | 2 | One deck (Behörden) with 40 original cards, all `draft`, with articles, plurals, TR and EN meanings, and examples at B1 level. `docs/sources.md` says that the decks are original, how they were written, and that the human's own word list was used. A short report lists uncertain cards. | Depends on M2-04. Uses the human's word list where it fits (see the assumptions), but it has few words for this topic. No official word list is used as a source. Terms follow `docs/glossary.md`. Reviewer: `content-verifier`, all 40 cards. Approved in round 2. The human reads it in `reviews/M2-checkpoint-1.md`. |
| M2-14 | Feminine forms on cards | `content-engineer` | DONE | 1 | `Card` has `feminine` as in D37. `validate:content` allows it only on nouns with "der", without an article in the text, and reports a card whose `de` is the feminine form of another card. Tests prove each rule. behoerden-032 has its feminine form. The README names the field. | Added 2026-12-23 after checkpoint 1. The card view shows it (M2-08). Reviewer: `code-reviewer`; the new form on the card is checked with M2-10. Approved in round 1, suggestions applied. |

**Checkpoint 1, stop for the human.** The human reads the pilot deck: choice of words, level, tone, and examples. Batch 2 goes on meanwhile, batch 3 waits.

### Checkpoint 2: the finished module

#### Batch 2: app

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M2-06 | SRS and session logic | `frontend-dev` | DONE | 1 | Pure, tested functions in `src/b1/`: rating a card sets its next due date by P6; due cards come first, then new cards up to the daily limit; the limit also holds over several sessions and decks; deck progress; streak. Time comes in as a parameter. Tests cover midnight and the change to summer time. | Depends on M2-02 and M2-04. Reviewer: `code-reviewer`. Approved in round 1, suggestions applied. |
| M2-07 | B1 home and deck list | `frontend-dev` | DONE | 1 | `/b1` leads to the cards and says that tips come later. `/b1/cards` lists all decks in order with new, learning, known, and due cards. A new deck file appears without code changes. The limit of new cards can be set and persists. "Coming soon" is gone for the cards, also on the home page. Focus after Back and 200% text size are checked here already (lesson from M1). | Depends on M2-06. Reviewers: `code-reviewer`, `ui-a11y-reviewer`. Approved in round 1 by both, suggestions applied. |
| M2-08 | Flashcard session | `frontend-dev` | DONE | 2 | `/b1/cards/:deckId` shows German first, then translation and example. Nouns always show article and plural, and the feminine form if there is one (D37). Four rating buttons, also with the keys 1 to 4, and space flips the card. The keys do not break buttons, links, or screen readers. Each rating is saved at once and survives a reload. A double tap never rates a card by accident. Clear texts for "nothing due" and "limit reached", and a summary at the end. The draft hint is visible. Opening the link directly works, and an unknown deck shows the not-found page. Events as in M2-03. | Depends on M2-03 and M2-07. The buttons stay in view on an iPhone 12 mini (M1-23). Reviewers: `code-reviewer`, `ui-a11y-reviewer`, `product-analyst`. From M2-06: check `session.flipped` before `rateCard`, and do not start a session if `selectCards` returns no cards. A flipped card does not turn back; its back also shows the German side. Approved in round 2 by `code-reviewer` and `ui-a11y-reviewer`, in round 1 by `product-analyst`. Accepted: at 320px with only the page text at 200%, part of the meaning needs a short scroll. |
| M2-09 | Streak and progress on the home page | `frontend-dev` | DONE | 1 | `/b1` shows the streak and the cards due today. The home page shows a short B1 summary next to the one for the test, without loading the decks. | Depends on M2-08. Reviewers: `code-reviewer`, `ui-a11y-reviewer`. Also remove "The B1 part is still being built" from About. Approved in round 1 by `code-reviewer` and `ui-a11y-reviewer`; their suggestions are applied. |

#### Batch 3: content and check of the whole

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M2-10 | The other 8 decks | `content-engineer` | DONE | 2 | Same style as the pilot deck. Every noun for a person has its feminine form (D37). Arbeit, Wohnen, Gesundheit, Alltag, Reisen, Bildung, Freizeit, and Einkaufen, with 40 cards each, all `draft`, one commit per deck. No word appears in two decks with the same meaning. A report lists uncertain cards. | Depends on the approval of M2-05. Can run beside batch 2, because it changes only `content/b1/`. Starts from the human's word list (see the assumptions). Reviewer: `content-verifier`: article, plural, and meaning of every card, and at least 15 examples per deck. Written in two parts of 4 decks: first Arbeit, Wohnen, Gesundheit, Alltag, then the rest. Both parts were approved in round 2. Turkish wordings for the human: `reviews/M2-10-uncertain.md` and `reviews/M2-10-uncertain-2.md`. |
| M2-11 | Tests for M2 behavior | `qa-tester` | DONE | 1 | Covers SRS due dates and daily limits (`PROJECT.md`), migration from version 1 with real M1 data, several days in a row with a fake clock, two tabs, broken and full storage, and both acceptance criteria of requirements 5.1. Deliberate breaking changes make tests fail. Bugs are reported, not fixed. | Depends on batch 2. Reviewer: `code-reviewer`. On deck pages, move a frozen clock forward by at least 400 ms before the first click. From the M2-08 review: tests that the double-click guard covers links, and that "Präteritum" and "Perfekt" are marked as German. |
| M2-12 | Full browser check | `ui-a11y-reviewer` | DONE | 2 | The B1 module works in TR and EN, light and dark, at 375px, 768px, and 1280px, and by keyboard only. The longest cards fit. The citizenship test still works, including the study place after a reload. | Depends on M2-10 and M2-11. Findings go to `frontend-dev`. Also try the select for new cards by keyboard. Round 1 found that an old summary hid due cards; fixed and approved in round 2. Not tested: Safari, Firefox, a real phone, a real screen reader, arrow keys in the new-card select. |
| M2-13 | Preview for the human | `frontend-dev` | DONE | 0 | A preview built from the final commit passes the M0-10 checks. One session works on it, and a deck link opened directly returns status 200. | Depends on M2-12. Human approval to deploy: given 2026-12-23. Result: https://deutschpass-eomi1qzrp-yoshi-f34b.vercel.app, built from f2c9b95, all live checks pass. The first dry run showed that git-ignored files (`.sources/`) would be uploaded; `.vercelignore` now keeps them out. The two M1 previews of 2026-12-23 contained 827 files of `.sources/` each; deleted with human approval on 2026-12-23. The other previews do not contain it. |
| M2-15 | New card design and rating names | `frontend-dev` | DONE | 1 | The card and the ratings follow D38 in TR and EN. On 375 x 629px the buttons stay in view for all 360 cards. Saved progress and events do not change. A new preview shows it. | From the human's try of the preview (2026-12-23). Reviewers: `code-reviewer`, `ui-a11y-reviewer`. The new preview is approved by the human. Approved in round 1 by both; their suggestions are applied. Accepted: at 320 x 568 in English the rating bar covers up to 56px at the end of about 98 backs, never the meaning. Preview: https://deutschpass-r2hj8avg2-yoshi-f34b.vercel.app, built from b958631, all live checks pass. |

**Checkpoint 2, stop for the human.** Run all gates, check requirements 5.1 point by point, fill in `docs/factory-metrics.md`, and report.

### M2 assumptions

- M2 is built with the agent factory, as confirmed after M1. The comparison with a single agent (requirements 13.5) is then not made in M2.
- The human compiled a word list for an earlier app (https://github.com/sdogantekin/german-learning-cards, `data/*.csv`: 200 nouns, 300 verbs, 50 adjectives) and confirmed on 2026-12-23 that it is their own, although its files are named after telc. It is raw material, not finished decks: words that fit a topic and B1 level are taken, very basic ones are left out, and the rest is newly written. Nothing is taken unchecked: the human says the quality may be uneven. The Turkish translations of its example sentences are missing.
- The back of a card shows Turkish on Turkish pages and English on English pages. The content language of the test does not apply, because "German only" makes no sense for cards.
- The streak counts days with at least one rated card, in the time zone of the device. The citizenship test does not count.
- One session covers one deck, as in requirements section 3. There is no session over all decks.
- No audio, no search, no own cards, and no new package.
- All cards stay `draft`. Only the human marks them `reviewed`.
- Progress export and import stay in M4.

## Milestone M1 Citizenship test MVP (done and approved)

Two checkpoints: **data first**, then **UI and exam mode**. No UI task starts before the human approves the data.

"Gates" means `npm run lint`, `npm run test`, `npm run validate:content` (from M1-04, when content exists), and `npm run build`. Reviewers named in a task must all return `APPROVE`.

Rights and reuse questions are handled by the human (2026-12-22). Agents do not research them, and they do not block any task.

### Decisions P1 to P5 (approved by the human on 2026-12-22, see D16)

| ID | Question | Decision |
|----|----------|----------------|
| P1 | Which source is binding for the German text? | The current BAMF PDF. The ordinance is used for comparison. |
| P2 | May `content-engineer` download the PDF (9 MB, from bamf.de) and the ordinance text (from gesetze-im-internet.de)? | Yes, into the git-ignored folder. |
| P3 | May a script read the correct answers from the test centre? | Yes: one slow run over the 460 questions, storing only which answer is correct. |
| P4 | What happens with image questions? | They are ordinary questions: images are extracted and used everywhere (revised by the human on 2026-12-22). |
| P5 | Requirements 4.4 asks for offline use, but the PWA is in M4. | Keep offline in M4. M1 then meets 4.4 except for that point. |

### Checkpoint 1: data

#### Batch 1: official data

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M1-01 | Sources and comparison | `content-engineer` | DONE | 1 | `docs/sources.md` records for each source: URL, retrieval date, version, and checksum. It answers: Does the PDF contain marked answers or official topics? Which questions differ between PDF and ordinance? Which question numbers have images, and what kind? The raw folder is git-ignored. | Needs P1 and P2. Reviewer: `content-verifier`. Approved in round 1. |
| M1-02 | Architecture for M1 | `architect` | DONE | 0 | `docs/decisions.md` covers: content loading (follows D13), question types, versioned progress storage with migration, exam state that survives a reload, store or no store, and subroutes of `/test`. Any data model change is listed for the human. No feature code. | Can run beside M1-01. Result: D17 to D24. Reviewed by the human through the decision log. |
| M1-03 | `validate:content` script | `content-engineer` | DONE | 1 | Fails on: a count other than 300 general and 10 per state, not exactly 4 answers, an invalid `correctIndex`, duplicate ids or numbers, a missing or unknown state, empty German text, a missing image file, an unknown status, and `draft` without both translations and explanations. Tests with invented fixtures prove each rule. CI runs it. | Depends on M1-02 (D18, D19). Also creates `src/citizenship/question.ts` and updates `tsconfig.json`. CI fails until M1-04 adds the content, so open no pull request before that. Reviewer: `code-reviewer`. Approved in round 1. Two small missing tests go to M1-20: 11 questions in one state, and two questions without an id. |
| M1-04 | Parse the German catalog | `content-engineer` | DONE | 1 | A script creates the 460 questions with 4 answers each from the PDF, with no hand-typed text. A second run gives the same file. A second script compares every question with the ordinance, and each difference is explained. Umlauts, quotes, and hyphenation are correct. | Depends on M1-01 and M1-03. The question number repeated inside the text of gen-184 and gen-206 is removed as a listed exception. The spelling mistake in gen-201 stays, because the text must match the source. Parser and data are committed together with M1-05, because `correctIndex` is required. Reviewers: `content-verifier`, `code-reviewer`. Approved by both in round 1. Small follow-ups (gen-044 group, five tests) are done with M1-05. |
| M1-05 | Correct answers from the test centre | `content-engineer` | DONE | 2 | All 460 questions have a `correctIndex` from the test centre, matched by answer text and never by position. Missing or unclear matches stop the script and are reported. No answer comes from an agent's own knowledge. `content-verifier` checks all 460 against the stored source with its own script, and at least 30 by hand on the live site. Gates pass. | Depends on M1-04 and P3. The test centre shows the question text as an image, so match by section and question number, then check the answer texts (20 questions share their question text with another one). The answer order may differ from the PDF. gen-072 and gen-073 depend on current politics: check them with extra care. Reviewers: `content-verifier`, `code-reviewer`. Both approved in round 2: the scripts now detect a page of the wrong state, and 34 answers were checked on the live site. |

#### Batch 2: images and translations

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M1-06 | Question images | `content-engineer` | DONE | 1 | Every image question has its image from the BAMF PDF in `public/images/questions`, sharp enough on a phone and small in file size. Questions with four pictures get one image with the labels "Bild 1" to "Bild 4". | Depends on M1-05. Reviewers: `content-verifier`, `code-reviewer` (script). Approved by both in round 1. Follow-up before M1-08: `validate:content` checks that the image name fits the question id. |
| M1-07 | Translation pilot | `content-engineer` | DONE | 2 | 30 questions (20 general, 10 state) have TR and EN text, answers, and short explanations, all `draft`. A glossary fixes recurring legal and political terms. The German text and `correctIndex` are unchanged, checked by script. Image questions (here and in M1-08 and M1-09) also get a draft `imageAlt` in TR and EN that does not give away the answer. | Depends on M1-05 and M1-06. Include at least 3 image questions. Reviewer: `content-verifier`. The human checks tone and terms before M1-08. |
| M1-08 | Draft translations: general questions | `content-engineer` | DONE | 2 | All 300 general questions are `draft`, in batches of about 50, each with its own commit. The glossary is used. German is unchanged, checked by script. gen-287 has a lower-case "ihr" in the PDF: translate it as "your". A report lists uncertain items. No em dashes. | Depends on M1-07. Reviewer: `content-verifier`, with a sample of at least 10 per batch, plus all questions with a negation or a number. |
| M1-09 | Draft translations: state questions | `content-engineer` | DONE | 2 | Same as M1-08 for the 160 state questions. Names of places, parties, and offices are consistent. | Depends on M1-07, after M1-08. Reviewer: `content-verifier`, with at least 2 per state. |

**Checkpoint 1, stop for the human.** Report: counts, comparison with the official sources, uncertain translations, and a short list of questions to spot-check. Push only after approval.

### Checkpoint 2: UI and exam mode

#### Batch 3: logic and foundation

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M1-10 | Tracking events for M1 | `product-analyst` | DONE | 1 | `docs/tracking-plan.md` defines when each citizenship test event fires and when it must not. Decides whether study mode fires `question_answered`. `exam_started` fires once per attempt, also after a reload. | Can run beside M1-11. Result: D27, checked by the orchestrator. For checkpoint 2, ask the human: may the state code be sent; is study mode without an event fine; should `exam_started` count for home activation. Before M4: how PostHog handles IP addresses. |
| M1-11 | Progress storage | `frontend-dev` | DONE | 2 | One storage module holds state, content language, answers, bookmarks, exam attempts, and the running exam, with a version and migration. Corrupted, blocked, or full storage never breaks the app. Nothing reads storage during prerendering. Tests included. | Depends on M1-02. Reviewer: `code-reviewer`. Approved in round 2. Rule for unsaved changes: see D21 (amended). If newer data appears while the app is open, that tab starts empty and never overwrites it. |
| M1-12 | Exam, practice, and review logic | `frontend-dev` | DONE | 1 | Pure, tested functions: 33 questions as 30 general plus 3 of the chosen state, no duplicates; pass from 17; unanswered counts as wrong; time from start time, not from ticks; practice filters; a question leaves the wrong list after 2 correct answers in a row; readiness is the average of the last 3 exams. | Depends on M1-02. After M1-11. Reviewer: `code-reviewer`. Approved in round 1; both suggestions applied. |
| M1-13 | Test home, state, and content language | `frontend-dev` | DONE | 1 | `/test` has the state choice (16 states), the content language choice (German, plus Turkish, plus English), and links to the modes. Both choices persist and can be changed at any time. A state change changes the state questions at once. Questions load lazily. Events as in M1-10. | Depends on M1-10 and M1-11. Updates `tests/app.tsx` for nested routes (D17). Set `escapeValue: false` in i18next here if a string uses an inserted value. Reviewers: `code-reviewer`, `ui-a11y-reviewer`, `product-analyst`. Approved in round 1 by all three; suggestions applied. "Bookmark" is "kaydetmek" in Turkish UI texts. The mode cards become links in M1-14 to M1-18. |
| M1-14 | Question view and study mode | `frontend-dev` | DONE | 1 | One shared question component shows German with `lang="de"`, the chosen translation, the "unofficial translation" hint, the draft status, and the image. Study mode filters by scope, and shows the correct answer and explanation. Correct and wrong are never shown by color alone. | Depends on M1-13. Consider a way to enlarge images: the small print of gen-130 is not readable on a phone. No topics in M1 (D19), so study mode filters by scope only. Reviewers: `code-reviewer`, `ui-a11y-reviewer`. Approved in round 1 by both; suggestions applied. Open for the human: should the study place survive a reload (new field in `Progress`)? |

#### Batch 4: modes

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M1-15 | Practice mode and bookmarks | `frontend-dev` | DONE | 2 | Random or in order; general, state, or mixed; all, unseen, wrong, or bookmarked. Instant feedback that screen readers announce. Clear empty states. Bookmarks work in study and practice mode. Events as in M1-10. | Depends on M1-12 and M1-14. Reviewers: `code-reviewer`, `ui-a11y-reviewer`, `product-analyst`. Approved in round 2 by all. Controls that appear under "Next" or "Start" ignore the second click of a double click. |
| M1-16 | Exam simulation | `frontend-dev` | DONE | 2 | 33 questions, 60 minute timer, navigator, flags, a confirmation before submitting, and a way to cancel the exam. No feedback on answers during the exam. A reload resumes the same exam with the correct remaining time. At 0:00 the exam is submitted. The timer does not flood screen readers. | Depends on M1-12 and M1-14. Reviewers: `code-reviewer`, `ui-a11y-reviewer`, `product-analyst`. From M1-12: before discarding, check `isIntact` (a broken exam sends no `exam_abandoned`) and `remainingMs` (at 0 the exam is submitted, not discarded). Call `submitExam` and `isIntact` only when the catalog is `ready`: an empty list would remove a good exam. `discardExam` takes the `startedAt` of the shown exam. Built and reviewed together with M1-17, approved in round 2. |
| M1-17 | Results and exam history | `frontend-dev` | DONE | 2 | Shows score, pass or fail, and wrong and unanswered questions with the correct answer and explanation. Each attempt is saved once with date, score, and duration, also after a reload. | Depends on M1-16. Reviewers: `code-reviewer`, `ui-a11y-reviewer`. Built and reviewed together with M1-16, approved in round 2. |
| M1-18 | Review page | `frontend-dev` | DONE | 1 | `/test/review` lists wrong answers and bookmarks, and starts a session with either. The rule of 2 correct answers in a row works. Events as in M1-10. | Depends on M1-15. Reviewers: `code-reviewer`, `ui-a11y-reviewer`, `product-analyst`. The page starts a session with `startPracticeSession` and sends `review_session_started` itself, once per start. It explains the rule of 2 correct answers in a row. Built and reviewed together with M1-19, approved in round 1, suggestions applied. |
| M1-19 | Progress and leftover texts | `frontend-dev` | DONE | 1 | Shows questions seen, accuracy per scope (general, state), exam history, and readiness. The home page has a progress summary. "Coming soon" for the test and "you cannot practice yet" on About are gone. The source is named on About. | Depends on M1-17 and M1-18. Reviewers: `code-reviewer`, `ui-a11y-reviewer`. Built and reviewed together with M1-18, approved in round 1, suggestions applied. |

#### Batch 5: check the whole

| ID | Title | Owner agent | Status | Review round | Acceptance criteria | Notes |
|----|-------|-------------|--------|--------------|---------------------|-------|
| M1-20 | Tests for M1 behavior | `qa-tester` | DONE | 1 | Covers the M1 list in `PROJECT.md`, except SRS and export and import. Runs many random exams for every state. Covers reload during an exam, expired time, broken storage, and migration. Deliberate breaking changes make tests fail. Bugs are reported, not fixed. | Depends on batch 4. Reviewer: `code-reviewer`. Approved in round 1, suggestions applied. Two low bugs found: one fixed, one accepted in D27. |
| M1-21 | Full browser check | `ui-a11y-reviewer` | DONE | 2 | Every mode works in TR and EN, light and dark, at 375px, 768px, and 1280px, and by keyboard only. Focus is right after going back to a long, scrolled page. Load time of the question data is measured. | Depends on M1-20. Findings go to `frontend-dev`. One blocking finding (focus after Back), fixed by `frontend-dev` and approved in round 2. `code-reviewer` approved the fixes. |
| M1-22 | Preview for the human | `frontend-dev` | DONE | 0 | A preview built from the final commit passes the M0-10 checks, and one full exam works on it. | Depends on M1-21. Needs human approval to deploy. Reviewer: `code-reviewer`. For the human to try on an iPhone: a double tap on "Next" must not answer the next question; the Start bar of practice with the Safari toolbar; the feedback once with VoiceOver. Also: the state select, and one exam finished in airplane mode (M1-21). 2026-12-23: deployed from `aef3eaa` with human approval: https://deutschpass-j5uv1ij30-yoshi-f34b.vercel.app. Status codes, redirects, 404, noindex, and one full exam with a reload in the middle checked by the orchestrator. No code changed, so there was nothing for `code-reviewer`. The iPhone checks are with the human. |
| M1-23 | Step buttons always in view | `frontend-dev` | DONE | 1 | On a small phone (iPhone 12 mini, about 375 x 629px visible in Safari), "Previous" and "Next" are in view without scrolling in exam, practice, and study mode. They cover no focused element and no feedback. Fast repeated taps on "Next" keep working as before, and a double tap still never answers a question. | From the human's iPhone test on 2026-12-23: the content is fine, but "Next" needed scrolling. Uses the existing `sticky-bar`. Reviewers: `code-reviewer`, `ui-a11y-reviewer`. Both approved in round 1, suggestions applied. "Finish" in practice now ignores the second click of a double click. In WebKit with simulated touch, both taps have `detail` 1, so the double-tap protection did not work there. 2026-12-23: the human tried a double tap on "Start" on the iPhone 12 mini (preview https://deutschpass-n1hu4ohfy-yoshi-f34b.vercel.app, built from `fdaa1e5`) and it did not answer the first question, so nothing was changed. If it ever happens on a phone, compare `event.timeStamp` instead. |

**Checkpoint 2, stop for the human.** Run all gates, check requirements 4.4 point by point, fill in `docs/factory-metrics.md`, and report.

### M1 assumptions

- Work happens on a branch `m1-citizenship-test`. It is pushed after checkpoint 1.
- Progress export and import (requirements 7) move to M4. They are not in the M1 list of milestones. The storage version and migration are in M1.
- All translations and explanations stay `draft` in M1. Only the human marks them `reviewed`.
- Explanations are written for this project, not taken from the test centre.
- Exams, state practice, and mixed practice need a chosen state. General practice and study do not.
- Each agent gets its own temporary folder (lesson from M0).
- Exam results get their own page, `/test/results` (D17), which is not in requirements section 3.
- Defaults from D21 to D23: content language starts as German plus the UI language; exam answers also feed the wrong list; unanswered exam questions stay unseen.

## Milestone M0 Setup (done and approved)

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
- M3: `tip_completed` fires at most once per tip opening.
- M4: test with a real screen reader, Safari, Firefox, and a phone (Safari's "aA" at 200%: do the names in the lower menu overlap?).

## Assumptions

- npm and Node 26 LTS.
- Placeholder pages only for `/test` and `/b1`. Their subroutes arrive with their features.
- PWA, sitemap, and Open Graph tags stay in M4. The progress storage layer starts in M1.
- Plain Tailwind components in M0. An accessible component library is added only when a feature needs one.

## Human decisions (2026-12-22)

D1 to D8 are answered. See `docs/decisions.md`.

## Blocked items (need the human)

None.

## M2b: Daily goal, mixed session, and report

From the human's try of M2 (2026-12-23): "New cards left today: 0" was not clear, a finished deck blocked the other decks, there was no mixed deck, and nothing showed the result of a session or what to do next. Not in `requirements.md`, so this extends the scope. The plan and the mockups are approved by the human (2026-12-23), and so is the new version on the fixed preview address. It is there since 2026-12-24 (commit 411f2ee). The human tries it next; M2b is not merged to `main` yet.

| ID | Title | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|-------|-------|--------|--------|---------------------|-------|
| M2b-01 | Design and events | `architect`, `product-analyst` | DONE | 0 | Decisions cover: the goal instead of a limit, the mixed session, the practice round, the report. The tracking plan says how existing events count a mixed session, extra cards, and a practice round. | No change of the saved data. If one is needed, stop and ask. |
| M2b-02 | Daily goal and more cards | `frontend-dev` | DONE | 1 | The pages show "Today's goal: 10 / 10". After the goal, every deck still offers 10 more new cards. The choice of 5, 10, 20, or 30 stays, as a goal. | Depends on M2b-01. Approved in round 1 by both; their suggestions are applied. |
| M2b-03 | Mixed session | `frontend-dev` | DONE | 1 | One button starts a session with the due cards of all decks, then new cards from several decks up to the goal. Each card shows its deck. | Depends on M2b-02. Approved in round 1 by both. Not applied, because the human approved the mockup: the button text "Karışık çalışmaya başla", and showing "Nasıl çalışır?" first to a new user. Known: at 320 x 568 in English with more than 40 due cards, the box button ends 15px below the screen. |
| M2b-04 | Report after a session | `frontend-dev` | DONE | 1 | The report shows the results of the first ratings, the words that were hard, the progress of the deck, the cards due tomorrow, and one next step. A practice round with the hard words changes no due dates. | Depends on M2b-03. Approved in round 1 by all three; their suggestions are applied. |
| M2b-05 | Tests and browser check | `qa-tester`, `ui-a11y-reviewer` | DONE | 1 | Several days with goal, extra cards, mixed sessions, and practice rounds work in TR and EN. Existing progress is kept. 375 x 629px fits. | Then a new version on the fixed preview address. No bugs found; approved in round 1 by both reviewers. Not tested: Safari, Firefox, real phones, a real screen reader. |

Reviewers: `code-reviewer` for all code, `ui-a11y-reviewer` for M2b-02 to M2b-04, `product-analyst` for the events.

After M3: a page "My progress" with the history by week. It needs saved daily history, a change of the data model that the human must approve.

## M2c: Fewer words, clearer start

From the human's questions after M2b (2026-12-24): too much text, a dry home page, an unclear daily goal and streak, a language question that the page language already answers. Not in `requirements.md`, so this extends the scope. Comes before M3. The plan, the mockups, the data changes A and B, and a new version on the fixed preview address are approved by the human (2026-12-24).

Measure: at most half of the words on the citizenship test page and the cards page (today about 73 and 123 for a new user, without the header, the footer, and the list of states). Disclaimers stay visible, but short.

| ID | Title | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|-------|-------|--------|--------|---------------------|-------|
| M2c-01 | Design and events | `architect`, `product-analyst` | DONE | 0 | Decisions cover: both data changes with migration, one B1 page instead of two, one question on the home page without loading the whole catalog, old addresses. The tracking plan covers the first question and the hidden translation. | Data changes, approved: (A) saved progress version 3 with the cards rated per day, for the week and the bar of today; (B) a field on each card that marks the word in the example. |
| M2c-02 | Citizenship test without the language question | `frontend-dev` | DONE | 1 | The translation follows the page language. "Hide translation" next to the question, and the choice is kept. The page shows the state, one main button, and three short links. | Changes 4.3 no. 6 in `requirements.md`. A saved "German only" stays as a hidden translation. Approved in round 1 by all three; suggestions applied. /test went from 91 to about 35 words in Turkish (counted without the back link and the list of states). |
| M2c-03 | Home page | `frontend-dev` | DONE | 1 | New user: one real question to answer at once, then the two sections and the note about the requirements. Returning user: today's cards with one button, and a bar for each section. | The note says "usually", mentions exemptions, and links to BAMF. Sources: § 10 StAG and BAMF, read 2026-12-24; add them to `docs/sources.md`. Approved in round 1 by all three; suggestions applied. The human must read the changed note about the requirements. |
| M2c-04 | One Deutsch B1 page | `frontend-dev` | DONE | 1 | Week and streak, "Mixed deck" with today's cards (new and repeats in one number and one bar), then the decks. The page needs no explanation of the goal. | Depends on data change A. The choice of the goal moves out of the way, but stays. Approved in round 1 by both; suggestions applied. The page went from 146 to about 61 words in Turkish for a new user. The redirect of /b1/cards must be tested on the preview. |
| M2c-05 | Word marked in the example | `content-engineer`, `frontend-dev` | DONE | 1 | All 360 examples mark the word, also inflected and separated forms. The validation catches a missing or wrong mark. | Depends on data change B. About 60 examples need marks by hand. Reviewer: `content-verifier`. The German sentences do not change. Approved in round 1 by all three. 39 examples were marked by hand. Shown in bold, not with the colored background of the mockup. |
| M2c-06 | Tests and browser check | `qa-tester`, `ui-a11y-reviewer` | DONE | 1 | Progress from version 1 and 2 is kept. Word counts are measured again. 375 x 629px fits in TR and EN. | Then a new version on the fixed preview address. Approved by both and by code-reviewer for the last fixes. Known and left: a question can come again in a practice that was already running; "Choose your state" is cut in English at 320px with 200% text; with all 360 words started, the report does not always say that the cards are done. |

Order (D50): M2c-02, M2c-04, M2c-03, one after the other. M2c-05 runs at the same time on the branch `m2c-05`.

Reviewers: `code-reviewer` for all code, `ui-a11y-reviewer` for M2c-02 to M2c-05, `product-analyst` for the events.

Later: more cards for B1. Decks do not need the same size (30 to 50 each today).

## M2d: Home page that explains itself

From the human's test of M2c (2026-12-24). The three mockups (home page for new and returning users, card with colored buttons), the notes below, and a new version on the fixed preview address are approved by the human (2026-12-24). Decision: D51.

| ID | Title | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|-------|-------|--------|--------|---------------------|-------|
| M2d-01 | Home page, cards on one screen, About page | `frontend-dev` | DONE | 2 | D51. New user: what the app is, then one question, then what both sections are for. Returning user: where they stopped, then the parts of each section with their own numbers. At 375 x 629px the card and its buttons fit without scrolling, and nothing moves between cards. | Reviewers: `code-reviewer`, `ui-a11y-reviewer`. Round 1: large text cut the home page at the right. Round 2: approved by both. For later: a test for the day changing between two pages; shorter English rating texts at 320px; buttons below the screen at 320 x 454px. The human should read the text about the requirements on the About page. |

M3 must replace "Tips are coming soon" on the home page and the About page with the real tips.

## M2e: First visit and the way back

From the human's three questions after M2d (2026-12-24). The mockup and a new version on the fixed preview address are approved by the human (2026-12-24). Decision: D52. Branch `new-user-flow`.

| ID | Title | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|-------|-------|--------|--------|---------------------|-------|
| M2e-01 | Sections before the question, choice after it, path to the home page | `frontend-dev` | DONE | 1 | D52. At 375 x 629px both sections are completely in view on the first visit. After the answer the user chooses a section. From every page below a section, the home page is one tap away. | Reviewers: `code-reviewer`, `ui-a11y-reviewer`, `product-analyst`. Approved in round 1 by all three; suggestions applied. "Learn B1 words" is freer than the Turkish "B1 kelimelerini dene" on purpose. For later: `BackLink` needs only one of its two properties. |

## M2f: Start screen of a deck, first question without a trace

From the human's feedback after M2e (2026-12-24). The human asked the orchestrator to judge as a designer and to act where needed. Decision: D53. Branch `deck-start`. No upload before the human says so.

| ID | Title | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|-------|-------|--------|--------|---------------------|-------|
| M2f-01 | Descriptions of the 9 decks (TR, EN) | `content-engineer` | DONE | 2 | Optional field `description` as in `requirements.md` 5; one sentence that is true for the words in the deck; checked by the validation script. | Reviewer: `content-verifier`. |
| M2f-02 | New start screen, first question without a trace | `frontend-dev` | DONE | 1 | D53. At 375 x 629px everything up to the button is in view. No zeros and no jargon for new users. The first question on the home page changes nothing in the saved data. | Reviewers: `code-reviewer`, `ui-a11y-reviewer`, `product-analyst`. For later (UI review): once all words are started, the bar is full and no longer shows progress; the list of decks repeats "40 words" nine times. Approved in round 1 by all three. Also for later: "Done for today" on a deck with all cards started can be wrong if other decks still have cards. The human should read the 9 descriptions. |

## M3: B1 tips (plan approved by the human, 2026-12-24)

Source: 20 topic sheets from the human (2026-12-24), one tip each. They are screenshots outside the repository. The app takes over topics and rules; example sentences and exercises are our own.

**Topics in 5 groups:** building sentences (01 word order, 09 relative clauses, 10 subordinating conjunctions, 11 zu / um ... zu / damit, 12 linking sentences); verbs and tenses (02 past, 03 future and assumptions, 04 modal verbs, 05 Konjunktiv II, 06 passive, 14 verbs with prepositions and reflexive verbs); cases, adjectives, prepositions (07, 08, 13); everyday topics (15 work and training, 16 health, 17 home, environment, transport, 18 travel, media, relationships); writing and speaking (19, 20).

**Each tip:** one key trick, two to four short rules with examples (German, TR, EN), one typical mistake, 5 exercises.

**Decisions, approved by the human on 2026-12-24**

| ID | Question | Decision |
|----|----------|----------|
| P12 | Format of the content | One structured JSON file per tip instead of Markdown (requirements 5.2). German is written once, TR and EN cannot drift apart, exercises can be validated, no Markdown library needed. |
| P13 | Groups | The 5 groups above instead of `lesen, hoeren, schreiben, sprechen, allgemein`. A list with headings instead of a filter. |
| P14 | Exercises (new, not in the requirements) | 4 kinds: fill the gap, build the sentence, find the mistake, choose the right reply. Tap only, no typing. 5 per tip, 100 in all. |
| P15 | Saved data | Version 4: which tips are done, and when. Migration from version 3. A tip is done after its exercises, so "mark as read" goes. |
| P16 | Word game | Own milestone M3b after M3, before M4. |

**Tasks**

| ID | Title | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|-------|-------|--------|--------|---------------------|-------|
| M3-01 | Data model, structure, saved data version 4 | `architect` | DONE | 0 | Decision records for P12 to P15; `requirements.md` updated by the orchestrator. | D54 to D58. Assumptions to confirm at checkpoint 1: a finished tip does not count for the streak or the week; a user who only finished a tip counts as a returning user. |
| M3-02 | Validation and 3 pilot tips (01, 14, 20) | `content-engineer` | DONE | 2 | A new file appears without code changes; broken data is caught; every exercise has exactly one right answer or lists all right ones; content is `draft`. | Reviewers: `content-verifier`, `code-reviewer`, both APPROVE in round 2. For the writers of the next tips: a capital verb at the start of a `build` order is not caught; keep "am 3. Mai" in one part. No native speaker has read the texts. |
| M3-03 | List of tips and tip page | `frontend-dev` | DONE | 2 | Prerendered in TR and EN; tables readable at 320px; copy button for ready phrases (19, 20). | Approved by both in round 2. After the UI review the rule texts became shorter (at most two sentences) and the marks show the whole pattern. Not tested: Safari, real iPhone, Firefox, screen reader. |
| M3-04 | Exercises, result, saved progress | `frontend-dev` | DONE | 2 | 4 kinds; explanation after each answer; usable by keyboard and screen reader; version 3 data survives. | Approved by code, UI and `product-analyst`. Four small changes after round 2, proposed by the reviewers, were checked by the gates and by the developer only. Not tested: Safari, real iPhone, Firefox, screen reader. |
| | **Checkpoint 1: the human tries 3 tips on the preview** | | DONE | | | 2026-12-24, also on an iPhone: texts natural and clear, no problems on the phone. Go for the other 17. The section is called "Mini dersler" / "Mini lessons" (human). No stars for now: 20 topics fit in one list and done ones are marked; look again after all 20, perhaps a "look again" sign after 0 to 2 right. |
| M3-10 | Capital letter and comma in "build the sentence" | `frontend-dev` | DONE | 1 | The word in first place is shown with a capital letter as soon as it is placed; the comma appears in the sentence while it is built, without any note. | From checkpoint 1. Approved by code and UI in round 1 |
| M3-05 | Tips 02 to 08 | `content-engineer` | DONE | 2 | As M3-02 | APPROVE by `content-verifier` in round 2. No native speaker has read the texts. |
| M3-06 | Tips 09 to 13 | `content-engineer` | DONE | 1 | As M3-02 | `content-verifier` asked for three small changes and gave the texts; the orchestrator put them in word for word, with two optional ones. |
| M3-07 | Tips 15 to 19 | `content-engineer` | DONE | 2 | As M3-02; 15 to 18 link to the matching decks | Round 2 asked for three small texts, put in word for word by the orchestrator. All 20 lessons were also checked as a whole. New titles ("German term: plain explanation") and plain descriptions for all 20. No native speaker has read the texts. |
| M3-08 | Entry points | `frontend-dev` | DONE | 2 | "Coming soon" is gone on home, B1, and About. The section is called "Mini dersler" / "Mini lessons" everywhere the user sees it, also in page titles and in the address (`/b1/lessons`). Names in code, content, saved data, and events stay `tip`. | Approved by all three. The next lesson goes by the number of the topic sheet, because relative clauses need the cases. For later: a complete letter as one box with one copy button (changes the data model). |
| M3-09 | Tests of the whole flow, metrics | `qa-tester` | DONE | 1 | Migration, exercise logic, flow in both languages. | 11 tests, no bugs. All 100 exercises run through the real checking functions. Not tested: whether a distractor is also right German (only a person can judge), Safari, screen reader. |
| M3-11 | Finished lessons in the week and the streak | `frontend-dev` | DONE | 1 | D60. No change of the saved data. | Asked for by the human at checkpoint 2. Approved by code and UI in round 1; no event changed |
| | **Checkpoint 2: the human approves M3** | | DONE | | | 2026-12-24 |

## M3b: Word game (plan approved 2026-12-24)

Guess the German word of a flashcard letter by letter, from its meaning. Address `/b1/game`, name "Kelime oyunu" / "Word game".

- **Round:** 5 words, then a result with the 5 words, right or not, and "Play again".
- **Word:** the meaning in the UI language, the kind of word, one box per letter. A right letter opens everywhere. 6 wrong letters end the word, shown as 6 marks that go out, no figure. Then always: the word with article, the example sentence and its translation.
- **Keyboard:** A to Z, Ä, Ö, Ü, ß on the screen, and the real keyboard. Capital letters do not matter, umlauts do: "a" does not open "ä".
- **Words:** 316 of 360 cards: 294 single words with 4 to 12 letters, and 22 verbs with "sich", which is shown and not guessed. Phrases and longer words are left out. Words that the user already started come first, new ones only fill up the round.
- **Not touched:** repeat days of the cards, week, streak, saved data. A round lives in memory, like the exercises.

| P | Question | Approved |
|---|----------|----------|
| P17 | Does a round count in the week and the streak? | No. It would need a new saved field, and the game is an extra. |
| P18 | Can new words come up? | Only if there are fewer than 5 started ones. |
| P19 | Where does it stand? | One quiet row on Deutsch B1, below the cards and the mini lessons. Not on home. |

| Id | Task | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|------|-------|--------|--------|---------------------|-------|
| M3b-01 | Rules, choice of words, events | `architect`, `product-analyst` | DONE | 0 | Decision record; events in the tracking plan without personal data | D61. With exactly 5 started words a new round has the same 5 (P18). "Paket", "Instrument", "Patient" stay in, although their meaning shows the word. |
| M3b-02 | Game logic and page, link on Deutsch B1 | `frontend-dev` | DONE | 1 | As above; TR and EN; usable by touch, keyboard, and screen reader; keys fit at 320px; no change of the saved data | Reviewers: code, UI, `product-analyst`. All three approved in round 1. Five small suggestions were applied after that, checked by gates and developer only. |
| M3b-03 | Tests of the whole flow, metrics | `qa-tester` | DONE | 1 | All 316 real words can be solved; a round changes nothing in the saved data | 8 tests, no bugs. Not tested: Safari, a real phone, a screen reader. |
| | **Checkpoint: the human tries it on the preview** | | DONE | | | 2026-12-25, "not bad", merge |

## Feedback packages before M4 (approved 2026-12-25)

At the end of each package: commit, push, and upload to the preview address without asking (human, 2026-12-25). Merges to `main` and production are not part of that.

### M3c: Quick fixes

| Id | Task | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|------|-------|--------|--------|---------------------|-------|
| M3c-01 | Texts, card screens, card for the word game | `frontend-dev` | DONE | 2 | D62. No first three words, no keyboard note, no choice of the daily number; four rating buttons in one row; the word game as a card of the same size as the mini lessons; new home texts | Reviewers: code, UI, `product-analyst` |
| M3c-02 | German names in examples | `content-engineer` | DONE | 1 | Common German names in cards and lessons; Mustermann only in sample forms and letters; marks, answers, and translations still fit | Reviewer: `content-verifier` |

### M3d: Cards (mockup approved 2026-12-25, details left to the orchestrator)

| Id | Task | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|------|-------|--------|--------|---------------------|-------|
| M3d-01 | Field `second`, its validation, first 3 decks | `content-engineer` | DONE | 2 | D63; all 120 cards of `arbeit`, `alltag`, `behoerden` | Reviewers: `content-verifier`, code |
| M3d-02 | Card screen: buttons, two examples, two past forms, turn | `frontend-dev` | DONE | 1 | D63; card and buttons in view at 375 x 629, usable at 320 x 568 | Reviewers: code, UI, `product-analyst` |
| M3d-03 | Second examples for the other 6 decks, field required | `content-engineer` | DONE | 2 | 240 cards | Reviewer: `content-verifier` |
| M3d-04 | Tests of the whole flow | `qa-tester` | DONE | 1 | All 360 cards show both examples; short run time | 7 tests, no bugs. Not tested: Safari, a real phone, a screen reader. |
| M3d-05 | Two rating buttons, new rule for a new card | `frontend-dev` | DONE | 1 | D64; saved progress unchanged | Reviewers: code, UI, `product-analyst` |

### M3e: Menu and "My progress" (mockups approved 2026-12-25)

| Id | Task | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|------|-------|--------|--------|---------------------|-------|
| M3e-01 | Menu, language, "Almanca B1", gold word | `frontend-dev` | DONE | 2 | D65; menu usable at 320px and with 200% text, covers nothing | Reviewers: code, UI, `product-analyst` |
| M3e-02 | "My progress", deck colors, celebrations | `frontend-dev` | DONE | 2 | D65; right numbers from old and new saved data | Reviewers: code, UI, `product-analyst` |
| M3e-03 | Tests of the whole flow | `qa-tester` | DONE | 1 | Menu on every page, numbers, empty state | No bugs. Not tested: a real iPhone, Safari, a screen reader. Open for M3f: with fewer than 10 new words left, the daily goal cannot be reached (`isDayDone`). |

### M3f: Content (plan approved 2026-12-25)

| Id | Task | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|------|-------|--------|--------|---------------------|-------|
| M3f-01 | How decks load with 600 and later 1,000 cards, goal with few words left, place of new lessons | `architect` | DONE | 0 | D67 | |
| M3f-02 | Build D67, colors and drawings for 6 decks, heading of the first question | `frontend-dev` | DONE | 2 | D66, D67; pages load only what they need | Reviewers: code, UI |
| M3f-03 | Pilot: deck `meinung`, lesson on separable verbs | `content-engineer` | DONE | 2 | D66 | `content-verifier` APPROVE round 2; merge approved by the human, content stays `draft` |
| M3f-04 | Decks `menschen`, `essen`, `medien`, `umwelt`, `gesellschaft` | `content-engineer` | DONE | 2 | 200 cards | `content-verifier` APPROVE round 2; merge approved by the human, content stays `draft` |
| M3f-05 | Lessons 2 to 6 | `content-engineer` | DONE | 2 | 5 lessons | `content-verifier` APPROVE round 2; merge approved by the human, content stays `draft` |
| M3f-06 | Tests of the whole flow | `qa-tester` | DONE | 1 | 600 cards, 26 lessons | |
| M3f-07 | Lower menu at the bottom of phones | `frontend-dev` | DONE | 2 | D68; one line, about 52px | Feedback of the human; reviewers: code, UI |

## Later: tips for the exam itself

The 20 topics are about language. Nothing covers Lesen, Hören, time management, or the day of the exam (requirements 5.2). They need the human's own experience.


## M4: Polish and launch (plan approved 2026-12-25)

Requirements 4.4, 7, 8, 10, 14. Nothing goes public before checkpoint 2. The notes "M4:" further up belong to these tasks.

| Id | Task | Owner | Status | Rounds | Acceptance criteria | Notes |
|----|------|-------|--------|--------|---------------------|-------|
| M4-01 | How offline, updates, backup, PostHog, and headers work | `architect` | DONE | 0 | Decisions with reasons; no new dependency if a small own solution is enough | D69 to D74. WebKit and PostHog checked with their own pages by the orchestrator |
| M4-02 | Offline, installable, app icon | `frontend-dev` | DONE | 2 | Every page, deck, lesson, exam works without internet after the first visit; a new version arrives without breaking a session; no reload loops (removes `PrefetchPageLinks`) | Reviewers: code, UI |
| M4-03 | Save progress as a file and load it again | `frontend-dev` | DONE | 2 | On "İlerlemem"; broken, foreign, and impossible files change nothing; old versions load; asks before replacing | Reviewers: code, UI |
| M4-04 | Search engines and link preview | `frontend-dev` | DONE | 1 | Canonical, hreflang, sitemap, Open Graph with picture, `404.html`; preview stays `noindex` | Domain of D15. Reviewer: code |
| M4-05 | Speed, accessibility, security headers | `frontend-dev` | DONE | 1 | Lighthouse and axe without serious findings; first load under 2 s on 4G; 200% text at 320px; long caching of `assets/` | Reviewers: code, UI |
| | **Checkpoint 1: upload to the preview, the human tries offline, install, backup** | | | | | |
| M4-06 | PostHog, still off | `product-analyst`, `frontend-dev` | DONE | 1 | EU, no cookies or storage, no IP, no person profiles; a failure never disturbs the app; `visit_started` if approved | Reviewers: code, `product-analyst`. Project and key come from the human |
| M4-07 | Legal pages | human, `frontend-dev` | DONE | 1 | Text of the human, word for word; the privacy page describes what the app really does | A list of facts and open points is prepared for the human, no legal text is invented |
| M4-08 | Tests of the whole flow | `qa-tester` | DONE | 1 | Offline, update, backup, exam without internet; Safari in the iPhone simulator | |
| | **Checkpoint 2: go for launch** | | | | | |
| M4-09 | Launch | orchestrator | DONE | 0 | Production on, domain connected, analytics on, live check, README, metrics | Each step only after the yes of the human |
| M4-10 | One way back on phones | `frontend-dev` | DONE | 1 | Below 48rem one link to the page above instead of the page path | D52. Asked for by the human after the launch |

Questions to the human:

| Id | Question | Proposal |
|----|----------|----------|
| P20 (yes, 2026-12-25) | Launch while questions, cards, and lessons are still `draft`? | Yes. The About page says that translations are unofficial. The human reads the most used parts first. |
| P21 (yes, 2026-12-25) | One event per visit (`visit_started`), without recognizing anybody? | Yes. Without it, nobody knows how many visits there are. |
| P22 | Keep the name "Deutschpass"? | Yes (human, 2026-12-25). Corrected 2026-12-27: no source found that telc has a product of this name. Small unrelated services use it: a Google Play app by Studio Ekin, mydeutschpass.com, deutschpass-a1.de. No trademark search was made. |

Not in M4: 1,000 words, lessons on Lesen, Hören, and the exam day, accounts, audio.

## M5: Apps for iPhone and Android (plan of 2026-12-31, approved 2027-01-01)

Decision of the human (2026-12-31): one Expo (React Native) project for both, with app screens of its own, like the human's app Rabbit Hole. Not chosen: Swift and Kotlin (every change three times), the site inside an app (the first plan of 2026-12-27; Apple may refuse it). Changes the scope: `requirements.md` says "No native mobile apps".

Shared with the site: `content/` and the logic without a browser (about 2,900 lines in `src/b1`, `src/citizenship`, `src/progress`, `src/lib`, `src/i18n`, `src/analytics`; files that use the browser get a counterpart in the app). Written new: the screens (about 8,600 lines on the site). The app is a folder `mobile/` in this repository with its own `package.json`. The site must not change for its visitors.

| ID | Task | Owner | Status | Rounds | Acceptance criteria |
|----|------|-------|--------|--------|---------------------|
| M5-01 | Structure, storage, sharing of code, list of packages | `architect` | DONE | 0 | Decision in `docs/decisions.md`; same shape of saved progress as the site (version 4) |
| M5-02 | Empty app with the four tabs, TR and EN, light and dark, fonts and colors | `frontend-dev` | DONE | 1 | Runs on both systems; gates of the site stay green; the app has its own gates in CI. Seen on the iPhone 12 mini and SE simulators (Expo Go): tabs, TR and EN, restart, light and dark, largest text at the start. Android and release builds: with the first cloud build, before M5-08 |
| M5-03 | Progress on the phone, backup from and to the site | `frontend-dev` | DONE | 1 | A backup of the site loads in the app and the other way round. Seen on the iPhone 12 mini simulator: load, undo, question, newer file, save to Files (same progress), end of the app right after loading, largest text. Open until M5-08: a real backup of the live site by hand, all of it on Android |
| M5-04 | Citizenship test: practice, reading, exam, results, review | `frontend-dev` | DONE | 2 | Same rules as the site: 33 questions, 17 to pass, timer goes on in the background. Seen on the iPhone 12 mini and SE simulators: practice, reading, pictures, whole exam with the app closed in between, results, review, dark, largest text. Open until M5-08: VoiceOver and TalkBack focus, time over with a dialog or list open, all of it on Android, thin lines beside the answers on a real 12 mini (only seen in its simulator) |
| M5-05 | B1: decks, mixed deck, word game, mini lessons | `frontend-dev` | DONE | 2 | Same rules as the site: due dates and daily limits. Seen on the iPhone 12 mini simulator: B1 page, a deck to its end, mixed deck, leaving and coming back, a word of the game, a lesson to its end, tables, dark, largest text. Not seen: result of the game. Open until M5-08: VoiceOver and TalkBack, all of it on Android. For M5-06: test `closeTo("/b1")` again when Home opens a deck or lesson |
| M5-06 | Home, My progress, About, legal pages | `frontend-dev` | DONE | 2 | Home, My progress, About are done; the legal pages are M5-06b. No deleting of the progress (not on the site). Seen on the 12 mini and the SE: both states of Home, first question, ways to other tabs and back, dark (Home), largest text. Open for M5-08: names of the rows on Home with TalkBack, text sizes from Android 14 on |
| M5-06b | Legal pages of the app: privacy and Impressum | `frontend-dev` | DONE | 1 | Text approved by the human for the app (2027-01-01), TR and EN, in part `app` of the locale files, apart from the texts of the site. It says that the app collects no usage data: analytics in the app need a new text first. Check in the first Android build that Firebase sends nothing. Open for the human: a public web page with this text, which both stores ask for (M5-09) |
| M5-07 | Daily reminder, on by default, can be turned off | `frontend-dev` | DONE | 2 | Made on the phone, no server, rules in D76. The question of the system comes once, after practice, never over an open question; without permission no reminder and no second question. Seen on the 12 mini: question after going back from practice, switch on, off, light, dark; all 13 days planned in 11 of 11 readings. The question also comes after going back from a practice that was not finished (human, 2027-01-01). Open for M5-08: all of it on Android, VoiceOver and TalkBack, switch with the largest text |
| M5-07b | Cards that follow the finger, light vibration | `frontend-dev` | DONE | 2 | Turn by tap, right for "Evet", left for "Hayır"; the buttons stay. The human sees it before M5-07c (human, 2027-01-01). Seen and approved by the human on a Redmi Note 10S, 2027-01-01. Both reviews APPROVE |
| M5-07d | Legal links only on Home of the app, room below the bottom buttons on Android, no unused Android permissions | `frontend-dev` | DONE | 1 | Found on a Redmi Note 10S, 2027-01-01. Links: human, 2027-01-01 (D78). Both reviews APPROVE. To check on the phone in the next build: bars, permissions, backup, reminder after a restart |
| M5-07c | Vibration on answers and successes, smooth ways between questions, filling bars, rising exam chart, counting result, moment for the streak | `frontend-dev` | DONE | 1 | Only after the yes of the human to M5-07b. Nothing moves with reduced motion. Both reviews APPROVE. A passed exam that ends by time does not vibrate, since nobody touched the phone. Seen on the Redmi: slides both ways, right and wrong vibrate differently, two quick swipes count once |
| M5-07e | Ask for a rating at a good moment, share the app and a passed exam | `frontend-dev` | DONE | 1 | D79 (human, 2027-01-01). Store buttons on the site come when the apps are in the stores (M5-10). Both reviews APPROVE. Privacy text of the app: three additions approved by the human, 2027-01-01 |
| M5-07f | Development app "Deutschpass Dev" built on the Mac, beside the real one, for quick tries on the phone | `frontend-dev` | DONE | 1 | Human, 2027-01-01. Last checks and store builds stay at Expo |
| M5-07g | Links as two groups of rows at the end of My progress, none on Home | `frontend-dev` | DONE | 1 | D80 (human, 2027-01-01) |
| M5-07h | Look of the app: rows instead of underlined links, simple choice of questions, icons for saving and translation in the bar, one main button after an exam, language in My progress, dark system bar | `frontend-dev` | DONE | 1 | D81 (human, 2027-01-01). Before the stores |
| M5-07i | Motivation: every practice counts for the streak, rounds of 10 questions, three questions at the first start, readiness and days to the exam on Home, time of the reminder | | PROPOSED | 0 | Changes the saved progress and the rule of the streak, also on the site: needs its own yes of the human first |
| M5-07j | Trial: German words and example sentences read aloud by the voice of the phone, in the Dev app | `frontend-dev` | TRIAL | 2 | D82 (human, 2027-01-01), package `expo-speech` approved. After M5-07h. No German voice on the phone: no button. Never plays by itself. The human listens and decides if it stays. Built and approved by both reviewers, the human has to listen on the phone. Voices that need the network are never used (only the name tells). If it stays: a sentence in the privacy text (human), and the package loses its voice on Android 11 and older when the system closes the screen |
| M5-07k | B1: short original texts to read and to listen to, with questions, and more words | `content-engineer`, then `frontend-dev` | TRIAL | 2 | D82: wanted by the human before the stores. Pilot approved (2027-01-01): 2 texts to read and 2 to listen to, in the Dev app, voice of the phone, results are not saved. Planned after it: 12 and 12, about 750 words. Size, data model, voice for the listening texts, and the site are still open: plan first, then a pilot, as with the lessons. Built and approved, the human has to try it. To decide then: a button to show the text while listening (people who cannot hear, phones without a German voice). 2027-01-01: length and position while listening added, not reviewed yet. Recorded files from a voice service (Google Cloud) for texts and cards are under discussion with the human |
| M5-07l | Recorded German voice: 40 cards of deck `wohnen` and the two listening texts, as a trial in the Dev app | `frontend-dev` | TRIAL | 2 | D82. Voice for cards: Kore (human, 2027-01-01). `expo-audio` replaces `expo-speech`. After the trial: all cards, 12 listening texts, then the site. A line on the made voice on the About page is proposed to the human. Player and script approved by both reviewers. The files are made with Chirp 3 HD; the human heard Gemini 3.1 Flash TTS in the demo first, then Chirp, and chose Chirp with Kore for all cards and the radio text (2027-01-01). All 600 cards recorded (1800 files, 35 MB), one constant gain instead of loudnorm, approved by the code reviewer. Nobody has listened to all of them: 14 doubtful ones are with the human. Open: TalkBack on the bar, music of another app, iPhone |
| M5-07m | B1: 10 more texts to read and 10 more to listen to (then 12 and 12), with recordings | `content-engineer`, then `content-verifier` | DONE | 2 | D82, approved by the human (2027-01-02). In two halves of 10 (orders 3 to 7, then 8 to 12), the second learns from the check of the first. Lessons of the pilot: answers not from general knowledge, title or matching words; true and false mixed, not one of each. Original texts only, all `draft`. The orchestrator makes the recordings with Chirp 3 HD, one speaker per text. Both halves approved in round 2, all 12 listening texts recorded at normal speed (the human may still choose slower ones). A learner has not tried the questions yet; some can be guessed |
| M5-07n | Site: texts to read and to listen to, and the speakers on the word cards, as in the app | `frontend-dev` | DONE | 1 | D82. The human does not want to wait for the stores (2027-01-02). Built beside M5-07m. Results are not saved, as in the app. Sound loads only when played and is not in the offline list. No new analytics events without the tracking plan. Preview for the human, publication needs its own yes. Approved by both reviewers in round 1, suggestions put in. Live since 2027-01-02 (human), pull request 13. Open: Safari and a real iPhone, screen reader, `visit_started` counts a visit that begins on a text as `other`, a button to show the text while listening (human) |
| M5-08 | Tests on both systems, screen reader, large text, offline | `qa-tester`, `ui-a11y-reviewer` | PLANNED | 0 | No open must-fix findings |
| M5-09 | Store pages: texts, pictures, privacy answers | `product-analyst` | PLANNED | 0 | Source (BAMF) and "not official" in the text; the human checks |
| M5-10 | Test versions, then the stores | human | PLANNED | 0 | TestFlight and internal test first; the human sends to review. Fill `APPLE_ID` in `mobile/src/store-page.ts`, so that iPhones show "Rate the app" |

The human sees the app after M5-02, M5-04, M5-05, and M5-07. On 2027-01-01 (night) the human said to go on without waiting, so M5-05 and M5-06 started before they saw the screens. Code and UI review for every task with screens.

Checked: new Android apps must target API 36 (developer.android.com, 2026-12-27); Rabbit Hole's Expo 57 project targets it. Free Expo plan: 15 Android and 15 iOS builds a month (expo.dev, 2026-12-27).

Stop and ask: privacy page (needs a part about the apps), analytics in the apps, everything in the store consoles.

Not in M5: accounts, sync between site and app, payments, ads, audio, tablets.

Questions for the human:

| ID | Question | Recommendation |
|----|----------|----------------|
| P23 | Name in the stores | Human, 2026-12-31: English in general, "Deutschpass: Citizenship & B1", and Turkish where the store shows Turkish, "Deutschpass: Vatandaşlık ve B1". Google Play goes by the language of the user. The App Store offers Turkish only in Türkiye; in Germany and Austria German and English, in Switzerland also French and Italian (developer.apple.com, 2026-12-31). Open for M5-09: a German page for the App Store in Germany |
| P24 | Package name, can never be changed | `com.sdogantekin.deutschpass`, like Rabbit Hole |
| P25 | Which countries | Germany, Austria, Switzerland, and Turkey |
| P26 | Is there an Apple developer account? | Yes, active (human, 2026-12-31) |
| P27 | Daily reminder in the first version? | Yes, on by default, can be turned off (human, 2026-12-31). The phone itself asks for permission first, so the app asks after the first finished practice, not at the start |

## Human checkpoints

- [x] M0 plan approved (2026-12-22)
- [x] M0 result approved (2026-12-22)
- [x] M1 plan and P1 to P5 approved (2026-12-22)
- [x] M1 checkpoint 1: data approved (2026-12-23)
- [x] M1 checkpoint 2: result approved (2026-12-23)
- [x] M1 merged to `main`, way of working confirmed for M2 (2026-12-23)
- [x] M2 plan and P6 to P11 approved (2026-12-23)
- [x] M2 checkpoint 1: pilot deck read, words above B1 may stay, feminine forms wanted, no card changes asked for (2026-12-23)
- [x] M2b, M2c, and M2d tried on the preview, merge to `main` approved (2026-12-24)
- [x] M2e merge to `main` approved (2026-12-24). The M3 plan starts only after the human says so.
- [x] M2f merge to `main` approved (2026-12-24). M3 still waits for the human.
- [x] M3 plan and P12 to P16 approved (2026-12-24)
- [x] M3 checkpoint 1: three pilot tips tried, go for the other 17 (2026-12-24)
- [x] M3 checkpoint 2: result with 20 lessons approved, merge to `main`; a finished lesson counts in the week (2026-12-24)
- [x] M3b plan and P17 to P19 approved (2026-12-24)
- [x] M3b result approved, merge to `main`. M4 does not start yet: the human gives feedback first (2026-12-25)
- [x] M3c, M3d, M3e tried on the preview, M3f plan approved (2026-12-25). Not merged to `main` yet.
- [x] M3c to M3f approved, merge to `main` (2026-12-25). Content stays `draft`. M4 waits for the human.
- [x] M4 plan, P20, and P21 approved, part 1 starts (2026-12-25). The human decides on the name, legal texts, and each step of the launch.
- [ ] M4 checkpoint 1: part 1 is on the preview (2026-12-25). The human tries it on the iPhone (icon, install, backup, offline) and said go for part 2 meanwhile. Open: line about the 7 days of Safari, name.
- [x] M4 checkpoint 2: go for launch (2026-12-25). Name "Deutschpass" stays, the human takes the risk (P22). Impressum with "Berlin" only and info@serkandogantekin.com, privacy text based on the human's earlier project, both decided by the human. Live at https://deutschpass.serkandogantekin.com with analytics on.
- Open after the launch: iPhone, Safari, and Firefox not tried; line about the 7 days of Safari not decided.
