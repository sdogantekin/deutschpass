# M3-02: code review of the types and the validation, round 1

Verdict: `APPROVE`

Reviewed: `src/b1/tip.ts`, `scripts/marks.ts`, `scripts/validate-tips.ts`, `scripts/validate-content.ts`, `scripts/validate-decks.ts`, and their tests, uncommitted on `m3-b1-tips` on top of 8485e8c. Not the content. No blocking findings, but finding 1 is best fixed now, before 17 more tips are written.

## Findings

1. **suggestion**, `scripts/validate-tips.ts:244`: the script crashes on some file names. The file name goes into a regular expression unchecked, so `satz(bau.json` gives a `SyntaxError`, and no other problem of any file is shown. The content still fails, and normal names or `satzbau (1).json` work. Fix: check the ids only if the file name is valid, as `validate-decks.ts` does with `deckId`. This also avoids five follow-up messages.
2. **suggestion**, `scripts/validate-tips.ts:336`: a wrong place of several words passes in a `mistake` exercise, for example `Ich [muss abholen heute] mein Paket.`, although the message says "exactly one word". D55 only asks for one bracket, but in D54 the user taps one wrong word. All three pilots mark one word. Fix: also report a space in the mark.
3. **suggestion**, `scripts/validate-tips.ts:290`: some typing errors in `build` pass.
   - An end mark in the middle: `wann | kannst. | du? | die Kinder | abholen?`. `partsOf` removes it from the parts, so only the finished sentence would look wrong. Fix: report a part that ends with `.`, `!`, or `?`, except the last one.
   - `abholen?!` and `abholen,?`. The same check could ask for exactly one mark at the end.
4. **suggestion**, `scripts/validate-tips.ts:292`: the limit of 90 characters counts the separators ` | ` too. With 8 parts, only 69 characters are left for the sentence. The longest pilot has 61 with separators, so this is not urgent. Fix: count without the separators.
5. **suggestion**, `tests/scripts/validate-tips.test.ts`: two of 13 deliberate breaks were not noticed.
   - The check that `wrong` and `right` of the tip's own mistake differ (line 123 of the script). Only the exercise is tested.
   - Several marks at the end of a part (`+` in `partsOf`). If finding 3 is fixed, it is not needed any more.

## The questions

- **The 10 points of D55:** each is caught, in the tests and with my own broken data.
- **Crashes:** 60,000 random changes of the three pilots caused none that a JSON file could cause. Only the file name in finding 1 does.
- **Decks:** the same messages as before. I compared the old and the new version on 26,000 broken decks, 20,000 of them with broken brackets, without a difference.
- **`tip.ts`:** has no imports. Node 26 and Vite both load it, and the type check has no complaints about it.
- **`tilesOf`, `inOrder`, `partsOf`:** correct. "Sie" and "sie" always have the same order, and the same part twice stays twice. Umlauts and "ß" come after "z" ("ab, zu, Äpfel, über"). This follows from the plain comparison in D54. Commas inside a part ("du, Anna,") stay, only those at its end go.
- **Stricter rules:** all reasonable.
  - No brackets in title and description: they also stand in the head of the page.
  - No brackets in the hint and in `build`: nothing is marked there.
  - 90 characters for every German sentence: the same width applies everywhere, apart from finding 4.
  - The tip's mistake must differ: otherwise it shows nothing.
  - D55 should name them, because the writers of the next 17 tips read it.
- **Not checked, and D55 does not ask for it:** `meaning` has no limit of length, and a capital letter at the start of a `build` order ("Wann | kannst") passes, although it gives the first place away. The script cannot know nouns, so this is for `content-verifier`.
- **Simplicity:** fine. The file is long because the model has many fields. The small helpers are shared with the decks. `isOrder` and the pattern for the slug exist in both scripts and could be exported too.

## Checked

- `validate:content`, eslint on these files, the type check, and 506 tests in `tests/scripts` pass in a copy outside the repository.

# Round 2

Verdict: `APPROVE`, no new findings that need a change.

- **The five findings** are fixed. `satz(bau.json` now gives one clear message and no crash. The 60,000 random changes again caused no crash that a JSON file could cause, and the decks still give the same messages as before.
- **`meaning`** has the limit of 120 characters, with a test.
- **The list of small words** is worth its 13 lines: a capital "Wann" gives the first place away, and it is an easy mistake to make. It only looks at the first word of a part, so nouns with an article ("das Heute") and "Ein-Euro-Jobs" pass. "Sie", "Ihr", "Du", and "Morgen" are rightly missing.
  - False alarms are rare: a name that starts with an article ("Die Zeit"). The message is clear, and another sentence avoids it.
  - A capital verb at the start ("Habe | ich") still passes. The comment and D55 say that the list is not complete, so `content-verifier` must keep looking.
- **End marks:** a part that ends with an ordinal number (`am 3. | Mai`) is reported too. Writing `am 3. Mai` as one part avoids it, and `bei Dr. Kaya` passes.
- **D55:** the new line matches the code.
- **Tests:** 517 tests in `tests/scripts`, `validate:content`, eslint and the type check for these files pass in a copy. 9 of 10 new deliberate breaks were noticed. The tenth (`.trim()` in `findMistakeProblems`) would only add a second message to a problem that is reported anyway.
