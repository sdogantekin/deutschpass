# M3c-02 content verification: German names in the examples

## Round 1

Verdict: `APPROVE`

- **Read:** the whole diff, 19 cards and 4 lessons, field by field.
- **Fits together:** in every card the German sentence, the marked sentence, TR, and EN have the same new name. The gender fits the rest of the sentence ("ihre Tochter" with Sandra, "seine Tasche" with Philipp, "Teamleiterin" with Katharina). No new name has a Turkish case ending, so no suffix can be wrong. All marks are on the same word as before.
- **bildung-027:** "Sarah übersetzt für ihre Mutter oft Briefe ins Englische." is natural. "İngilizceye" is spelled right, without an apostrophe.
- **verben-mit-praepositionen-3:** "Julia nimmt seit März an einem Tanzkurs teil." is natural. Only "in" can reasonably be tapped, and the explanation ("Kursun içinde olsan bile [in] değil [an] denir") still fits.
- **schreiben:** greetings, names, and translations match (Frau and Herr Weber, Anna, Tom, Frau Hoffmann, Schneider). "Max Mustermann" stands only as the name under the sample letter, and "dein Max" in exercise 3 goes with it.
- **No foreign name of a person left:** checked with a search for all the old names and by reading all capitalised words in the English texts. The names that stayed (Lena, Jonas, Maria, Sofia, Mia, and others) are common in Germany. Places and languages stayed.
- **Nothing else changed:** the diff has only these names, plus the language in bildung-027 and the course in verben-mit-praepositionen-3. Words and statuses of all cards are the same as in git HEAD.
- **Form:** no em or en dash, `npm run validate:content` passes.

Not checked: tests and code that may contain the old names.
