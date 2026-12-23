# M1-18 and M1-19 product analyst review (round 1)

Verdict: `APPROVE`

Scope: analytics only. The review page, the new links on the home and results pages, and all event types match `docs/tracking-plan.md`. No code change is needed.

## `review_session_started` from the review page (M1-18)

| Situation | Events | Tested by |
|-----------|--------|-----------|
| Start with the wrong answers or the bookmarks | 1, right `type` and `count` | repo test |
| Two clicks before the next page is there | 1 | repo test |
| Second click of a double click that began elsewhere | 0 | repo test |
| Page opened, list changed | 0 | repo and temporary test |
| Empty list | no start button, so 0 | repo test |
| Return to the open session, language switch | 0 | temporary test |
| A new start later | 1 more | temporary test |
| Bookmark removed on this page | 0 | repo test |
| Bookmark added on this page | 1 `question_bookmarked` | repo test |

The practice page does not send a second event for a session that the review page started.

## New links (M1-19)

- **Home page:** I clicked every internal link of the English home page, with progress saved. Only the two module cards send `module_selected`. The progress link, header, and footer do not.
- **Results page:** the links to review, practice, and a new exam send nothing. The plan counts a started session or exam, not an opened page.

**Is a silent progress link in line with the plan?** Yes. `module_selected` must not fire for links outside the two cards.

**And with the home activation rate?** Yes. A visit that uses only the progress link is in neither the numerator nor the denominator, so the rate stays correct as defined. It has two side effects:
- The link appears only for people with progress, so the rate will lean more towards new users.
- `module_selected` will undercount returning users of the citizenship test. B1 has no such link, so the two modules cannot be compared fairly by this event alone.

## All events and types

All 10 M0 and M1 events in the plan have exactly the same names, properties, and types as `src/analytics/events.ts`. I compared the type blocks of the plan with the file in the type checker. A deliberate difference made the check fail. No personal data is sent.

## Not covered

The type check, ESLint on `src`, and the tests in `tests/routes` and `tests/analytics` pass in a temporary copy, including my temporary tests, which are not in the repo. I did not run the full test suite or `build`. The tests ran in jsdom, not in a real browser.

## Findings

1. `suggestion` (plan, not code): add the two side effects of the progress link to the limits of the home activation rate, so that nobody misreads the numbers after launch. Not done yet, because it was not part of this task.

## Plan status

`review_session_started` is now `implemented`. All M1 events are `implemented`.
