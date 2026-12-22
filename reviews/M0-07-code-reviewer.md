# M0-07 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The pages meet the acceptance criteria, and every changed line traces to the task or its notes.

## Checked

In a copy outside the repo, with headless Chromium on the static build at 375px.

- **Gates:** `npm ci`, `lint`, `test` (59 tests) and `build` exit 0. `validate:content` does not exist yet.
- **Legal pages:** only the notice, neutral section headings and "[Placeholder: ...]" lines, in TR and EN. No names, addresses, contact data, legal text or claims about data processing. The notice says the headings are only a draft. All three footer links work in both languages.
- **About:** both disclaimers in TR and EN. The rest (free, target users, two modules, not ready yet) matches `requirements.md` sections 1 and 5.
- **Disclaimers:** the footer and About use the same two keys, so they cannot drift apart. The Turkish sentence is the one from the task notes. No unused `footer.*` keys are left.
- **`MarkGerman`:** marks all German words in the visible page text, including before a Turkish suffix with an apostrophe ("Einbürgerungstest'in"). "Deutschpass" stays unmarked. A small word list is simpler here than splitting the strings into separate keys, and it needs no new package.
- **Hydration:** no console or hydration errors on the 13 prerendered pages or on `/tr/zzz`, `/en/zzz` and `/zzz`. 11 edge strings, such as a German word at the start or end and an empty string, also hydrate cleanly.
- **Home cards:** both changes from the M0-06 review are in.
- **Copy:** keys match in both languages, no hard-coded text, no em dashes.

## Findings

I removed or changed parts of the code to see whether tests fail. Dropping a disclaimer from About, the notice title, or the word boundary is caught. These are not:

1. `suggestion`: `src/components/footer.tsx:14-15, 17-32`. Removing a disclaimer or the Impressum and Datenschutz links from the footer breaks no test. Both are requirements (section 8 and this task). Fix: add a footer test in M0-08, for both languages.
2. `suggestion`: `tests/routes/about-legal.test.tsx:24-41`. The test name says "only placeholders", but adding `<p>Max Mustermann</p>` to a legal page passes, and so does removing the explanation text (`legalPlaceholder.text`). Fix: compare the page's full list of paragraphs with the expected ones: title, text, then one placeholder per heading.
3. `suggestion`: `tests/routes/about-legal.test.tsx:20-21`. The test reads its expected text from the locale file, so replacing the Turkish disclaimer with "x" passes. Fix: for these required notices, check a fixed key phrase per language, for example "BAMF" and "bağlayıcıdır" or "binding".
4. `suggestion`: `src/components/mark-german.tsx:2`. A German word that is not in the list stays unmarked without any warning, and JavaScript's `\b` does not treat ü, ç or ş as letters, so a listed word followed directly by such a letter would still match. No current text is affected. Fix: none now. In M1, set `lang="de"` on the whole element for German question text, and do not grow this list.
5. `suggestion`: `about.status` in both locale files. "You cannot practice yet" becomes wrong when M1 ships. Add an M1 follow-up in `TASKS.md` to update it, together with "coming soon".
