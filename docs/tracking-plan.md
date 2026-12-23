# Tracking plan

Single source of truth for analytics events. Maintained by `product-analyst`. Implemented by `frontend-dev` through the `track()` wrapper only.

Tool: PostHog (EU cloud), cookieless and anonymous. See `requirements.md` section 14.

## Rules
- Event names: `snake_case`, object first, past-tense action.
- No personal data in properties. No names, emails, free text, or user ids.
- Content ids (question id, deck id, tip slug) are allowed.
- Every event must answer a question or support a decision.
- Status values: `planned`, `implemented`, `verified`, `retired`.

## Core metrics (define precisely before reporting)
**What the setup can count.** Analytics identity lives in memory only, so it is lost on every full page load. PostHog will count each page load as a new visitor. In this plan, a **visit** is one page load, up to the next reload or close. We can count events and visits, but not people.

| Metric | Definition | Events | Measurable as defined? |
|--------|------------|--------|------------------------|
| Home activation rate | Visits with `module_selected` followed by at least one `question_answered` or `flashcard_rated`, divided by visits with `module_selected`, per week | `module_selected`, `question_answered`, `flashcard_rated` | Yes, per visit |
| Exam completion rate | `exam_completed` divided by `exam_started` | `exam_started`, `exam_completed`, `exam_abandoned` | Yes, per attempt |
| Simulation pass rate | `exam_completed` with `passed = true` divided by all `exam_completed` | `exam_completed` | Yes, per attempt |
| Flashcard session completion rate | `flashcard_session_completed` divided by `flashcard_session_started`, per week, reported with the weekly number of completed sessions | `flashcard_session_started`, `flashcard_session_completed` | Yes, per session |
| Tip read rate | `tip_completed` divided by `tip_opened` | `tip_opened`, `tip_completed` | Yes, per tip opening |

Removed for v1: return rate (D1, D7), because cookieless in-memory analytics cannot recognize returning visitors (decision D5).

Replaced on 2026-12-22 (approved by the human): "Activation" and "Weekly flashcard sessions per active visitor", because both needed to recognize people across page loads.

Limits of the measurable metrics:
- They count visits, attempts, sessions, or openings, not people. Someone who takes 10 exams counts 10 times.
- Exam completion rate uses event totals from the same time window. Do not join the events by visitor, because a reload during an exam breaks the link. Do not calculate it from `exam_abandoned`, which misses everyone who leaves without cancelling. An exam that expires while the app is closed is counted when the user comes back, possibly in a later week, or never.
- Exam completion rate and simulation pass rate include exams that ended because the time ran out, also those the user had left. Always report the share with `duration_sec` = 3600 next to them.
- Simulation pass rate covers finished exams only, not cancelled ones. It cannot show first-attempt results or improvement per person.
- Home activation rate covers only visits that start a module from home, new and returning users together. Visits with only study mode or only an exam do not count as activated, because neither sends `question_answered`. The progress link on the home page sends no event and appears only for people with progress, so the rate leans towards new users. For the same reason, `module_selected` undercounts returning users of the citizenship test, so do not compare the two modules by this event alone.
- Flashcard session completion rate does not show how often one person studies. "Completed" needs a precise definition in M2.

## Events

### Navigation and settings
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `module_selected` | User activates a module card on the home page (see M0 event details) | `module`: `citizenship_test` or `b1` | implemented |
| `state_selected` | User picks a state other than the saved one (see M1 event details) | `state`: one of the 16 state codes | implemented |
| `ui_language_changed` | User switches to the other language in the header switcher (see M0 event details) | `from`, `to`: `tr` or `en`, always different | implemented |
| `content_language_mode_changed` | User picks a mode other than the active one (see M1 event details) | `mode`: `de`, `de_tr`, `de_en` | implemented |
| `progress_exported` | User exports progress | none | planned |
| `progress_imported` | User imports progress | none | planned |
| `pwa_installed` | App is installed to the home screen | none | planned |

### Einbürgerungstest
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `question_answered` | User answers a question in a practice or review session, not in study mode or an exam | `scope`: `general` or `state`, `question_id`, `correct` | implemented |
| `question_bookmarked` | User adds a bookmark | `question_id` | implemented |
| `review_session_started` | User starts a session with only wrong or only bookmarked questions | `type`: `wrong` or `bookmarked`, `count` | implemented |
| `exam_started` | User starts a new exam simulation, once per attempt | `state`: one of the 16 state codes | implemented |
| `exam_completed` | An exam is submitted by the user or because the time is over, once per attempt | `score`, `passed`, `duration_sec`, `unanswered` | implemented |
| `exam_abandoned` | User cancels the running exam and confirms | `answered_count`, `elapsed_sec` | implemented |

Exact rules and allowed values are in "M1 event details".

### B1 flashcards
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `flashcard_session_started` | User starts a session | `deck_id`, `due_count`, `new_count` | planned |
| `flashcard_rated` | User rates a card | `deck_id`, `rating`: `again`, `hard`, `good`, `easy` | planned |
| `flashcard_session_completed` | A session ends | `deck_id`, `cards_reviewed`, `duration_sec` | planned |

### B1 tips
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `tip_opened` | User opens a tip page | `slug`, `section` | planned |
| `tip_completed` | User reaches the end of a tip or marks it read | `slug` | planned |
| `phrase_copied` | User copies a phrase block | `slug` | planned |

## M0 event details

All properties are required, and no others are allowed.

```ts
type M0Events = {
  module_selected: { module: "citizenship_test" | "b1" };
  ui_language_changed: { from: "tr"; to: "en" } | { from: "en"; to: "tr" };
};
```

### `module_selected`
- **Decision it supports:** which module gets the next investment, and which card comes first on the home page.
- **Fires:** once per activation of a home page card, by click, tap, or Enter, in the link's click handler. The card to `/{lang}/test` sends `citizenship_test`. The card to `/{lang}/b1` sends `b1`.
- **Must not fire:** when a module page loads or renders; on direct URLs, reloads, or browser back and forward; from links outside the two cards (header, footer, not-found page); when a card is only shown, hovered, or focused.
- **Accepted gap:** opening a card with a middle click or the context menu is not counted.

### `ui_language_changed`
- **Decision it supports:** whether the default language rule (D3) is right. Many `en` to `tr` switches would suggest that Turkish speakers land on English.
- **Fires:** once when the user picks the other language in the header switcher, in the switcher's own handler. `from` is the language before the switch, `to` is the one chosen.
- **Must not fire:** on the automatic language choice at `/` (browser language or saved choice); on opening a `/tr/...` or `/en/...` URL directly; on browser back and forward between languages; on initial i18n setup or reload; when the user picks the language that is already active. Do not attach it to a general "language changed" listener or to route changes.
- **New tab or window:** a Cmd, Ctrl, or Shift click on the other language counts once, although the current page keeps its language. The user chose that language and the choice is saved. A middle click or the context menu is not counted (accepted gap, as for `module_selected`).
- **Not the same as** `content_language_mode_changed`, which is about question content.

Both events lead to a new URL. Use client-side navigation: a full page load would start a new visit and could lose the event. Nothing may fire during prerendering.

## M1 event details

All properties are required, and no others are allowed. Numbers are whole numbers. `StateCode` is the type in `src/citizenship/question.ts`: `bw`, `by`, `be`, `bb`, `hb`, `hh`, `he`, `mv`, `ni`, `nw`, `rp`, `sl`, `sn`, `st`, `sh`, `th`.

```ts
type M1Events = {
  state_selected: { state: StateCode };
  content_language_mode_changed: { mode: "de" | "de_tr" | "de_en" };
  question_answered: {
    scope: "general" | "state";
    question_id: string; // catalog id, "gen-001" or "bw-001"
    correct: boolean;
  };
  question_bookmarked: { question_id: string };
  review_session_started: { type: "wrong" | "bookmarked"; count: number }; // count: 1 to 310
  exam_started: { state: StateCode };
  exam_completed: {
    score: number; // 0 to 33
    passed: boolean; // score is 17 or more
    duration_sec: number; // 0 to 3600, and 3600 only when the time ran out
    unanswered: number; // 0 to 33
  };
  exam_abandoned: {
    answered_count: number; // 0 to 33
    elapsed_sec: number; // 0 to 3600
  };
};
```

### Rules for all M1 events
- Nothing fires during prerendering, on page load, on reload, on a UI language switch, or when saved progress is read. The one exception is `exam_completed` for an expired exam.
- A change that arrives from another tab sends nothing in this tab.
- Events fire also when progress cannot be saved (D21).
- **The chosen state may be sent.** `requirements.md` section 14 forbids personal data and does not mention the state. The state is one of 16 values, picked for practice, and is not linked to a person or a lasting id, so this plan treats it as not personal. Send only the code, never a location from the browser or the network. The id of a state question also reveals the state.
- Never send answer texts, the chosen answer, or `startedAt`, which identifies one attempt.

### `state_selected`
- **Decision it supports:** which state's questions get their translations reviewed first.
- **Fires:** once when the user picks a state that differs from the saved one, including the first choice. `state` is the new state.
- **Must not fire:** when the saved state is loaded or shown, or when the user picks the same state again.
- **Accepted gap:** in some browsers the arrow keys change a select field step by step, and each step counts. Returning users who keep their state send nothing, so use `exam_started` to see which states are in active use.

### `content_language_mode_changed`
- **Decision it supports:** whether the default mode is right, and whether the Turkish or the English translations get more work.
- **Fires:** once when the user picks a mode that differs from the active one. The active mode is the saved choice, or the default for the page language if there is none (D21). `mode` is the new mode.
- **Must not fire:** when the user confirms the active mode, or when the default changes because the user switched the UI language.
- **Accepted gap:** the arrow keys select each mode they pass, and each step counts.
- **Limit:** it counts changes. It does not show how many people use each mode.

### `question_answered`
- **Decision it supports:** which questions need a better explanation or translation (low share of `correct`), and it feeds the home activation rate.
- **Fires:** once when the user answers a question in a session on `/test/practice`, including sessions started from the review page. Only the first answer to that question in that session counts. The same question in a later session counts again.
- **Must not fire:**
  - in study mode. It shows the correct answer from the start, so there is no answer to record, and D23 does not count reading as seen. An event per viewed question would be noisy and would distort `correct`.
  - in an exam. Answers can change until the exam is submitted, and `exam_completed` reports the result.
  - when a question is shown, skipped, or left, or when the user goes back to an answered question.
- **Change to the plan:** the property `mode` is removed, because only one value was left.

### `question_bookmarked`
- **Decision it supports:** which questions people find hard or important, as a second signal for reviewing explanations.
- **Fires:** once when the user adds a bookmark, on any page that offers it.
- **Must not fire:** when a bookmark is removed, or when a question is flagged in an exam.

### `review_session_started`
- **Decision it supports:** whether reviewing mistakes and bookmarks is used enough to invest in it.
- **Fires:** once when a session with only wrong or only bookmarked questions is created. This covers both ways in: the review page, and practice mode with the filter `wrong` or `bookmarked`. `count` is the number of questions in the session.
- **Must not fire:** when `/test/review` is opened, when there are no matching questions, for the filters `all` and `unseen`, or when the user returns to a session that is already open.

### Exam events: one start, at most one end
| Situation | Event |
|-----------|-------|
| User starts an exam and none is running | `exam_started` |
| Reload, return to the page, language switch, or second tab while an exam runs | none |
| User submits and confirms | `exam_completed` |
| Time runs out while the app is open | `exam_completed` with `duration_sec` 3600 |
| Time ran out while the app was closed, and the user reloads or returns to any test page | `exam_completed` with `duration_sec` 3600, sent at that moment |
| Reload of the results page, or a second submit | none |
| User cancels and confirms | `exam_abandoned` |
| User leaves the page or closes the tab | none, the exam keeps running |
| User never comes back | none, the attempt has a start without an end |
| Exam cannot continue because a question no longer exists (D22), whether discarded or expired | none |

Exception: if the browser storage is full, an exam whose time is over cannot be removed, so `exam_completed` is sent again on each page load (D27).

If two tabs act at the same moment, an event can be sent twice (accepted in D21).

### `exam_started`
- **Decision it supports:** whether the exam mode is used, and for which states. It is the denominator of the exam completion rate.
- **Fires:** in the click handler, only when `startExam` returns `true`. `state` is the state stored in the new exam.
- **Must not fire:** when a running exam is resumed. Do not attach it to the exam page being shown.

### `exam_completed`
- **Decision it supports:** whether the preparation works (pass rate), and whether 60 minutes is a real problem for users (share of 3600, `unanswered`).
- **Fires:** only in the caller that gets an attempt back from `submitExam`: the submit handler on the exam page, or the expiry check in `test-layout.tsx`. All values come from that attempt.
- **Must not fire:** when `submitExam` returns `null`, or when the results page is shown.
- **Values:** `duration_sec` is the time from start to submit, including time away from the app. Round it down, so that 3600 always means the time ran out. No extra property for the reason is needed.

### `exam_abandoned`
- **Decision it supports:** whether people give up early or late, and so whether a shorter exam is worth testing.
- **Fires:** once after the user confirms the cancellation and a running exam was really removed. `elapsed_sec` is the time since the start, rounded down and at most 3600.
- **Must not fire:** when the confirmation is opened or closed without cancelling, on leaving the page or closing the tab, when the time ran out and the exam was already submitted, or when a broken exam is discarded.
- **Limit:** it counts only deliberate cancellations, so it is lower than the real number of abandoned exams.
