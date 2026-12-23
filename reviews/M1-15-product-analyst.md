# M1-15 product analyst review (round 1)

Verdict: `APPROVE`

Scope: analytics only. `question_answered`, `question_bookmarked`, and `review_session_started` match "M1 event details" in `docs/tracking-plan.md`. No code change is needed.

## Checked

- **Event map:** `src/analytics/events.ts` has the planned properties and values. In a temporary file, wrong values, missing properties, and extra properties (also the removed `mode`) failed type checking.
- **Where they fire:** one `track()` call each, all in click or change handlers: two in `practice.tsx`, one in `bookmark-toggle.tsx`. Study mode uses the same bookmark component.
- **Personal data:** none. Only question ids, the scope, correct or not, the list type, and a count are sent. The chosen answer is not sent.

| Situation | Events | Tested by |
|-----------|--------|-----------|
| First answer to a question | 1 `question_answered`, right scope and `correct` | repo test |
| Double click, or two answers in the same moment | 1 | repo and temporary test |
| Same question in a later session | 1 more | temporary test |
| Going back to an answered question | 0 | repo test |
| Question skipped, or session ended early | 0 | temporary test |
| Browsing in study mode | 0 | temporary test |
| Bookmark added, in study and practice | 1 `question_bookmarked` | repo test |
| Bookmark removed | 0 | repo test |
| Bookmark added in another tab | 0 | temporary test |
| Start with the filter `wrong` or `bookmarked`, also by double click | 1 `review_session_started`, right type and count | repo and temporary test |
| Start with the filter `all` or `unseen` | 0 | repo and temporary test |
| Empty list | cannot be started, so 0 | repo test |
| Return to an open session, or language switch | 0 of these three | repo and temporary test |
| Page load or reload | 0 | repo and temporary test |
| Storage blocked | `question_answered` and `question_bookmarked` still sent once | temporary test |

The type check, ESLint on `src`, and the tests in `tests/routes` pass in a temporary copy, including my temporary tests, which are not in the repo. I did not run the full test suite or `build`. The tests ran in jsdom, not in a real browser.

## Findings

None that need a change.

Note for M1-18: `review_session_started` is sent by the start handler in `practice.tsx`, not by `startPracticeSession`. The review page starts its own sessions, so it must send the event itself, once per start.

## Plan status

- `question_answered` and `question_bookmarked` are now `implemented`.
- `review_session_started` is `implemented` in practice mode. The review page follows in M1-18.
- Added to `content_language_mode_changed`: the arrow key gap from the M1-13 review.
