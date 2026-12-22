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
| Activation | Visitors who answer a question or rate a card in their first session, divided by all first-session visitors | `question_answered`, `flashcard_rated` | **No**, see P1 |
| Exam completion rate | `exam_completed` divided by `exam_started` | `exam_started`, `exam_completed`, `exam_abandoned` | Yes, per attempt |
| Simulation pass rate | `exam_completed` with `passed = true` divided by all `exam_completed` | `exam_completed` | Yes, per attempt |
| Weekly flashcard sessions per active visitor | `flashcard_session_completed` per weekly active visitor | `flashcard_session_completed` | **No**, see P2 |
| Tip read rate | `tip_completed` divided by `tip_opened` | `tip_opened`, `tip_completed` | Yes, per tip opening |

Removed for v1: return rate (D1, D7), because cookieless in-memory analytics cannot recognize returning visitors (decision D5).

Limits of the measurable metrics:
- They count attempts or openings, not people. Someone who takes 10 exams counts 10 times.
- Exam completion rate uses event totals from the same time window. Do not join the events by visitor, because a reload during an exam breaks the link. Do not calculate it from `exam_abandoned`, which can be lost when the tab closes.
- Simulation pass rate covers submitted exams only. It cannot show first-attempt results or improvement per person.

### Proposed replacements (PROPOSAL, needs a human decision)

The original definitions stay in the table above until the human decides.

| ID | Replaces | Why the original fails | Proposed metric |
|----|----------|------------------------|-----------------|
| P1 | Activation | "First session" cannot be recognized: returning users and reloads look new. No planned event counts all visits, so the denominator is missing too. | **Home activation rate:** visits with `module_selected` followed by at least one `question_answered` or `flashcard_rated`, divided by visits with `module_selected`, per week. Covers only visits that start a module from home, new and returning users together. |
| P2 | Weekly flashcard sessions per active visitor | The denominator would count page loads, not people. | **Flashcard session completion rate:** `flashcard_session_completed` divided by `flashcard_session_started`, per week, reported with the weekly number of completed sessions. Does not show how often one person studies. Needs a precise definition of "completed" in M2. |

## Events

### Navigation and settings
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `module_selected` | User activates a module card on the home page (see M0 event details) | `module`: `citizenship_test` or `b1` | planned |
| `state_selected` | User picks or changes the state | `state` | planned |
| `ui_language_changed` | User switches to the other language in the header switcher (see M0 event details) | `from`, `to`: `tr` or `en`, always different | planned |
| `content_language_mode_changed` | User changes the content language mode | `mode`: `de`, `de_tr`, `de_en` | planned |
| `progress_exported` | User exports progress | none | planned |
| `progress_imported` | User imports progress | none | planned |
| `pwa_installed` | App is installed to the home screen | none | planned |

### Einbürgerungstest
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `question_answered` | User answers a question in study or practice mode | `mode`: `study` or `practice`, `scope`: `general` or `state`, `question_id`, `correct` | planned |
| `question_bookmarked` | User bookmarks a question | `question_id` | planned |
| `review_session_started` | User starts reviewing mistakes or bookmarks | `type`: `wrong` or `bookmarked`, `count` | planned |
| `exam_started` | User starts an exam simulation | `state` | planned |
| `exam_completed` | User submits an exam | `score`, `passed`, `duration_sec`, `unanswered` | planned |
| `exam_abandoned` | User leaves an exam before submitting | `answered_count`, `elapsed_sec` | planned |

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
- **Not the same as** `content_language_mode_changed`, which is about question content.

Both events lead to a new URL. Use client-side navigation: a full page load would start a new visit and could lose the event. Nothing may fire during prerendering.
