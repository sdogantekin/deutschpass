# M3d-05 code review, round 1

**Verdict: APPROVE**

The two buttons and the rule for a new card follow D64. No blocking findings. The state of the review includes the changed report texts.

## Findings

1. `suggestion`, `docs/decisions.md`, D64: the line above the cards of a practice round is gone too ("This is only practice...", with "Its repeat day did not change" in the report). D41 (line 950) still asks for the line, and D64 does not mention it. Fix: one sentence in D64 that it replaces this point of D41.
2. `suggestion`, `src/b1/card-session.ts:13`: "a round with the hard words" is a leftover of the four ratings. `hardIds`, `hardCount`, `hardCards`, and the text key `hardWords` have the same old name. Fix: change the comment now. The names can stay, or become `againIds` and so on in one step.

## Checked

- Gates in a copy of the working tree, run again after the report texts changed: lint, content, build, 1734 tests, all pass.
- New card: "Yes" gives box 3 and 7 days. "No" and then "Yes" in the same session stays in box 1, due the next day, and goes to box 2 then.
- After a reload, or in a new session on the same day, a card with "No" is not offered again, because it is neither new nor due. So it cannot reach box 3 that way. A second tab with the same card cannot move it up either.
- Old saved progress: version 3 with boxes 2, 4 and 5 loads in Chromium. Box 2 goes to 3, box 5 stays 5, a card that is not due is untouched.
- Numbers in the journeys: I worked out the two long ones ("five weeks", "a week with everything") and the days of the single card by hand from D34 and D64. Due cards, learned words, and streaks are all right. The visits moved to other days where the old ones no longer had due cards, and still cover the gap, midnight, and the change to summer time.
- Leftovers: no `hard` or `easy` in types, styles, colors, texts, or requirements. The orange and blue colors were used only by the old buttons.
- Chromium: "Hayır" and "Evet" have the same size at 320 x 568 and 844 x 390. The keys 3 and 4 do nothing.
- 6 deliberate breaks: all fail a test.
