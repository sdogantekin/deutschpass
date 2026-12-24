# M2b product analyst review (round 1)

Verdict: `APPROVE`

Scope: the events of M2b-02 (f1b9a28), M2b-03 (dd2dd34), and M2b-04 (uncommitted). They match "M2 event details" in `docs/tracking-plan.md`. No code change is needed.

## Situations

"Temporary test" means a test in a copy of the project. It passed and is not in the repo.

| Situation | Events | Checked by |
|-----------|--------|------------|
| Mixed session from the box, the start screen, or the report | 1 `flashcard_session_started` with `mixed` | repo test |
| "10 more new cards", also several times | 1 start each, `beyond_goal` is `true` | repo test |
| Start within the goal, or with only due cards after the goal | `beyond_goal` is `false` | repo test |
| Box leads back to a running mixed session, or `/b1/mixed` is opened directly | none | repo test |
| No cards left at the click | none | repo test |
| Rating in a mixed session | `flashcard_rated` with the deck of the card | repo test |
| End of a session | 1 `flashcard_session_completed`, with each of the three values of `next_step` | repo test |
| Next step changes later (midnight, goal, other tab) | none | repo test |
| Start of a practice round, after a deck or a mixed session | 1 `flashcard_practice_started`, no session start | repo test |
| Ratings, repeats, and the end of a round | none | repo test |
| Double click on the practice button, or on "Start mixed practice" after a deck session | 1 | temporary test |
| Language switch on the report and in a round, leaving a round and coming back, reload after a round | no flashcard event | temporary test |
| Progress cannot be saved | events still fire, with `next_step` | temporary test |

## Properties

- **Types:** all four flashcard events have the same names, properties, and types as the plan. I compared them in the type checker, and a deliberate difference made the check fail.
- **`next_step`:** uses the same functions as the report, and the progress that `rateCard` returns. The last rating counts, and a repeat does not replace the first rating.
- **Ranges:** the code takes at most 40 due cards. New cards are at most 30: the rest of the goal, or 10 extra. So a mixed session has at most 70 cards. All 9 decks have 40 cards.
- **Reserved id:** `validate-decks.ts` rejects a deck with the id `mixed`.
- **Personal data:** none. No words, card ids, dates, streak, goal, or number of hard words are sent.
- **Off by default:** the `track()` wrapper is unchanged.

## Findings

1. `suggestion` (tests, not blocking): add repo tests for a double click on the practice button, and for no events on a language switch or a reload during a round. The existing test for both checks the page, not the events.

## Accepted

The page notices a new day within a minute, or when the tab becomes visible. A session that ends or starts in that minute can send `next_step` or `beyond_goal` for the old day. The report shows the same step at that moment, and it is too rare to matter.

## Not covered

The full test suite (1164 tests), the type check, and ESLint on `src` pass. I did not run `validate:content` or `build`. The tests ran in jsdom, not in a real browser or on a phone.

## Plan status

`next_step` and `flashcard_practice_started` are now `implemented`, and so are all M2b events.
