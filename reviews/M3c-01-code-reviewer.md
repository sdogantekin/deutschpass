# M3c-01 code review, round 1

**Verdict: APPROVE**

The change does what D62 and the task ask for. No blocking findings.

## Findings

1. `suggestion`, `requirements.md:160`: it still says "default 10, configurable". This file is the source of truth for the scope, so a later milestone could bring the choice back. The human decided the change (D62), so the line should follow: "10 a day, the same for everybody (D62)".
2. `suggestion`, `docs/tracking-plan.md:388`: "Not tracked: changing the daily limit" describes a setting that is gone. It also says that a `new_count` above 10 with `beyond_goal = false` means a goal of 20 or 30. This cannot happen any more. For `product-analyst`: mark the part as ended with M3c.

## Checked

- Gates in a copy of the working tree: lint, content, build, 1721 tests, all pass.
- 10 words a day: with a saved 5 and 30, Chromium offers 10, and the saved value is the same after ratings. Tests cover 5, 10, 20 and 30. The values stay valid, so no saved data falls back.
- Nothing left over: `chooseNewCardGoal`, `DailyGoal`, `GameLink`, and their texts are gone. `NEW_CARD_GOALS` stays only to check saved data and says so. `Select` is still used by the citizenship test.
- Tests: the journeys still check goal, streak, due cards, extra cards, two tabs, midnight, and reports, with new numbers. What was removed belongs to the choice of the goal or the three words. The test of damaged data now writes with an answered question instead of the goal, and still checks every field.
- Keys in Chromium: space, 1 and 4 work without the note. Tests cover all four and the practice round.
- Buttons for screen readers in Chromium: "Bilemedim birazdan tekrar", "Bildim 3 gün sonra tekrar". The short form is not read out as well. Four in one row at 320, 375 and 1280 px, nothing cut off, no sideways scrolling.
- Game box: an old result is still closed on "Play". The code of the game page loads only on touch or hover, not with `/b1`. Home loads nothing of it.
- 7 deliberate breaks: all fail a test.
- Texts in `tr` and `en`, no em dashes, no event changed.
