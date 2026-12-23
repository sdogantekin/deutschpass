# M2-08 product analyst review (round 1)

Verdict: `APPROVE`

Scope: analytics only. The three flashcard events match "M2 event details" in `docs/tracking-plan.md`. No code change is needed.

## Situations

"Temporary test" means a test in a copy of the project. It passed and is not in the repo.

| Situation | Events | Checked by |
|-----------|--------|------------|
| Start with cards | 1 `flashcard_session_started`, with the counts of the selection | repo test |
| Nothing due, limit reached, or empty selection at the click | none | repo test |
| First rating of a card, by button or key | 1 `flashcard_rated` | repo test |
| Rating of a card that came back after "Again" | no `flashcard_rated` | repo test |
| Last card rated Hard, Good, or Easy | `flashcard_rated` if it is the first rating, then `flashcard_session_completed` | repo test |
| Last card rated "Again" | no completion | repo test |
| Key before the flip, held key, key with a modifier, keys on the summary | none | repo test |
| Double click or double tap on start or on a rating | 1 | repo and temporary test |
| Page load, reload, unknown deck | none | repo test |
| Language switch in a session | only `ui_language_changed` | repo test |
| Language switch on the summary, leaving it and coming back, closing it | no flashcard event | temporary test (closing: repo test) |
| Leaving a session and coming back, opening another deck | none | repo test |
| Starting another deck during a session | 1 start for the new deck, none for the old one | temporary test |
| Starting the same deck again after the summary | 1 more start | temporary test |
| Change from another tab | none | repo test |
| Midnight or a new daily limit during a session | no extra event | temporary test |
| Progress cannot be saved | events still fire | repo test |

## Properties

- **Types:** names, properties, and types are the same as in the plan. I compared the type blocks in the type checker, and a deliberate difference made the check fail.
- **`is_new`:** comes from the progress shown before the rating, so `rateCard` cannot change it. A card already rated in another tab sends `false`, as planned.
- **`rating`:** the button the user chose.
- **`cards_reviewed`:** different cards, the same number as in the summary.
- **`duration_sec`:** rounded down, and 0 if the clock was set back.
- **Ranges:** all 9 decks have 40 cards, so the counts stay within 50. The limit of new cards keeps `new_count` within 30.
- **Personal data:** none. `deck_id` comes from the deck file, not from the URL. No word, date, streak, or `startedAt` is sent.

## Off by default

`track()` returns at once unless `VITE_ANALYTICS_ENABLED` is exactly `true`. It is `false` in `.env.example`, and this task does not change the wrapper. The components use only `track()`.

## Findings

1. `suggestion` (tests, not blocking): add repo tests for starting another deck during a session and for starting the same deck again after the summary. Both affect the denominator of the session completion rate.

## Not covered

The repo tests for the deck page, `tests/b1`, and `tests/analytics` pass, as do ESLint on `src` and the type check. I did not run the full test suite, `validate:content`, or `build`. The tests ran in jsdom, not in a real browser or on a phone.

## Plan status

The three events are now `implemented`.
