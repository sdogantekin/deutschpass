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
| Metric | Definition | Events |
|--------|------------|--------|
| Activation | Visitors who answer a question or rate a card in their first session, divided by all first-session visitors | `question_answered`, `flashcard_rated` |
| Exam completion rate | `exam_completed` divided by `exam_started` | `exam_started`, `exam_completed`, `exam_abandoned` |
| Simulation pass rate | `exam_completed` with `passed = true` divided by all `exam_completed` | `exam_completed` |
| Return rate (D1, D7) | Visitors seen again 1 and 7 days after their first visit | any event |
| Weekly flashcard sessions per active visitor | `flashcard_session_completed` per weekly active visitor | `flashcard_session_completed` |
| Tip read rate | `tip_completed` divided by `tip_opened` | `tip_opened`, `tip_completed` |

## Events

### Navigation and settings
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `module_selected` | User opens a module from home | `module`: `citizenship_test` or `b1` | planned |
| `state_selected` | User picks or changes the state | `state` | planned |
| `ui_language_changed` | User changes the UI language | `from`, `to` | planned |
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
