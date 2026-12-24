# M2c-04: code review, round 1

Verdict: `APPROVE`

Reviewed: the uncommitted change on `preview-address` on top of 68e3693. No blocking findings. I found no way to lose saved progress.

## Findings

1. **suggestion**, tests: four breaks were not noticed. The present code is correct in all four cases.
   - `src/components/week.tsx:23`: day names without `timeZone: "UTC"`. West of UTC every name would be one day off. Test the names with `TZ` set to `America/Los_Angeles`, as `tests/lib/day.test.ts` does.
   - `src/components/week.tsx:53`: a day that is both today and practiced shows the dot instead of the check. Add that case to the test of the signs.
   - `src/components/deck-link.tsx:18`: the decks do not change at midnight while the page is open. The old file `b1-cards.test.tsx` checked a deck on the next day, and that case was lost. In the week test, also expect a card of a deck to become due.
   - `src/progress/progress.ts:81`: the migration keeps a `cardsByDay` that is already in version 2 data. No build has written such data, so this one matters least.

## Saved progress

Checked in Chromium with the production builds of this change and of 411f2ee, on the same address and storage:

- **Versions 1 and 2:** opening pages writes nothing. The first rating saves version 3, and all other fields and cards are kept. The version 1 fixture has an exam that ran out long ago, so opening the test pages ends it and saves its result. That is the old behavior, not the migration.
- **Older build on version 3:** it shows the notice about a newer version. Rating a card and starting a practice there changed nothing in storage. With the new build, everything was there again.
- **Two tabs, old and new:** an answer that the old tab saved as version 2 was kept when the new tab saved version 3. After that, the old tab showed the notice and wrote nothing.
- **Damaged values:** a bad `cardsByDay` or bad cards fall back alone. A version that is text, 2.5, 0, or -1, and a text that is cut off, give empty progress, as before. In all these cases opening writes nothing, and the first change saves the old text as the backup.
- **Full storage:** the old text stays whole. Each save is one write, and there is no export yet.

## Also checked

- **Gates:** lint, 1278 tests, `validate:content`, and build pass in my copy.
- **Counting:** each card counts once a day. Repeats, a second tab, and practice rounds do not count again, and after midnight a due card counts for the new day. A change of the time zone can count a card on two days, which D43 accepts.
- **Bar and numbers:** both come from `cardsForToday`, so they always agree. On the day of the update, cards rated before it are missing, and with the goal already reached the bar is left out, as planned.
- **Week:** right over Monday, month, and year. Days from before the update come from the streak.
- **Pages:** 43 prerendered pages, and no link to `/b1/cards` is left. The home page loads no decks.
- **`vercel.json`:** one temporary redirect per language, and the `noindex` rule is unchanged. I could not test the redirect itself. D49 asks for that on a preview.
- **Events:** `events.ts` and the calls are unchanged.
- **Moved tests:** apart from the deck at midnight, I found no lost case. Tests for texts that no longer exist are gone, as they should be.
- **Leftovers:** no unused locale keys, the same keys in TR and EN, no em dashes.
- **Deliberate breaks:** 28 in my copy, 24 noticed. The other four are in finding 1.
