# M5-07j and M5-07k code review

Uncommitted changes, compared with `453f995`. Round 1. Verdict: **CHANGES_REQUESTED**. Two small findings are blocking.

## Blocking

1. **`mobile/src/speech.ts:69-79`, the voice can start after the user has left.** When a voice fails, `onError` clears `playing`, looks for the voices again, and then plays the text with the next one. If the user leaves the card, the screen, or the app during that look, `silence()` returns at once because `playing` is already null. `lastPlay` stays the same, so the text is read on a screen that is gone. Reproduced with a test in a scratch copy: fault, `silence()`, and the text was still spoken a second time. Leaving out the network voices makes this rarer, but it stays possible with two German voices on the phone.
   Fix: in `silence()`, move `lastPlay++` above the early return. Add a test for it.
2. **`scripts/validate-texts.ts`, a text without `words` passes.** `listOf` turns a missing or wrong `words` into an empty list, and nothing is reported. In the app, `wordsOf` in `b1-text.ts` calls `flatMap` on it, so the result screen would stop with a fault. Tried with `words` missing and with a string: no problem reported. The four texts of today are fine.
   Fix: report it if `words` is not a list, and add a test.

## Known change to come

The voices with "network" in the name are still the last choice (`voice.ts`). When they go, two tests change with them: "one that needs the internet only if there is no other" in `voice.test.ts`, and "gives way to the next one" in `speech.test.tsx`, which needs a second local voice. Keep in mind: `expo-speech` does not pass on whether a voice needs the internet, so the name is the only sign. It fits the voices of Google. For the voices of other makers it proves nothing, which matters for what the privacy text promises.

## Suggestions

1. `validate-texts.ts`: `plural`, `only`, and `forms` of a word, and the value of `article`, are not checked (`plural: 5` and `article: "xyz"` pass). The same paragraph twice passes too, but the app uses the paragraph as its key.
2. Android, to try on the phone: `expo-speech` shuts its voice down when the activity ends and never starts it again. If the app itself lives on, as can happen after the back button on older Android versions, the speakers could be gone until a full restart. Found by reading the package, not tried.

## Checked, no finding

- **Stopping:** next card, leaving the screen, background, second tap, and a new text all stop the voice. Late news about an older text changes nothing. Two fast taps start and stop, or start again, and never read two texts at once.
- **Listening text:** it and its proofs are not on the screen at all before the result, so a screen reader cannot find them either. The button says only "Listen". The explanations after an answer do not give away a later question.
- **Order of the answers:** not shuffled, but sorted by the alphabet as in the lessons (D54), so it never changes.
- **Package missing:** it is not loaded, there are no speakers, and only the texts to read are listed.
- **Saved data and site:** no progress, no streak, no reminder. In `src/` only new texts under `app` changed, and the site does not load the new folder.
- **Lessons:** the shared score box and the choice of answers keep what they showed and did.

Run: 119 tests in 7 files of `mobile/`, the 16 tests of the new validator, tsc, `validate:content`. Not run by me: the other tests, lint, bundle, site build. No sound heard and nothing tried on a phone, so also not that a tap on the speaker leaves the card unturned.

---

# Round 2

Verdict: **APPROVE**. Nothing blocking is open.

- **Voice after leaving:** fixed, `silence()` now always ends what is still to come. With the old order put back in a scratch copy, exactly one of the speech tests fails; with the fix all pass.
- **Text without `words`:** fixed. With the new check taken out in the copy, the two new tests for it fail.
- **Network voices:** filtered out before the choice, so never used, also not as the only one or after a fault. As said in round 1, only the name tells, so this is sure only for voices that are named like those of Google.
- **New changes:** the right answer with its proof stands only in the result, so nothing shows too early. The recording stops before the result, and with a screen reader also before each question; without one it goes on with the questions as before. `wordProblems` is only exported, the check of the decks is the same. The validator now also finds wrong word fields and a paragraph that is there twice.

Suggestion, not needed now: "Try again" on the result does not stop a recording that is playing there (`handleAgain` in `text-session.tsx`). With a screen reader, both would talk at once. Found by reading.

Run: 28 tests in 4 files of `mobile/`, the 602 tests in `tests/scripts`, tsc, `validate:content`, all pass. Not run by me: the other tests, lint, bundle, site build. Nothing tried on a phone.
