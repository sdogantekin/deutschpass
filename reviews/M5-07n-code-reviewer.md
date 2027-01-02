# M5-07n, code review, round 1

Verdict: `APPROVE`

Uncommitted changes against a6d4c55, without the content, the recordings, and `scripts/audio.ts`. No blocking findings.

1. suggestion, `src/lib/visit.ts` and `docs/tracking-plan.md` (table of `page`): a visit that begins on `/b1/texts` or on a text is sent with `page = "other"`, while the lessons have `lesson` and their list counts as `b1`. No new event, nothing personal. But these pages are in the sitemap and may bring visitors from search, and the plan does not say what they count as. Add a line to the plan, the choice is for the product analyst.
2. suggestion, `requirements.md`, list of pages: `/b1/texts` and `/b1/texts/:slug` are missing beside the lessons.

## To check on the preview (not possible here)

- `curl -sI` and `curl -r 0-1` for one file below `/audio/`: 206 for a part, an `audio/...` type, an ETag. This comes from Vercel itself, `vercel.json` has no rule for it. Without answers in parts, Safari plays nothing.
- A wrong address below `/audio/` gives 404.
- An iPhone with Safari: play, seek, slower, and lock the screen.

## Checked

- Saved progress: no file in `src/progress` changed, a round is only in memory, and a test compares the storage.
- Sound: one player. Another speaker, the next card, leaving, and the result stop it, a hidden tab pauses it. Late events of an old player do not count. A failed load says so, and the next try starts a new player at the same place.
- Listening text: not in the HTML of the 7 listening texts of the build, in both languages, and not on the page before the result. It is in the script of the page, as with the answers of the lessons.
- `/audio/`: same origin, so the CSP allows it. The service worker neither stores nor answers it, so offline the error text comes. No long cache time. The lists with the texts are not copied.
- `scripts/serve-audio.ts`: only names of letters, digits, `_`, and `-` in two folders, no way out of them. Only used by the development server and the build.
- Listening text without a recording: no page, no entry in the list, no "next text". Tried with the 5 that miss one now: `readTexts()` leaves them out without an error. The app has the same rule.
- Canonical, hreflang, and sitemap of the new pages are right in the build. Space and number keys of the cards work with the speakers.
- Shared code: the app uses `src/b1/text*.ts`, no old import or key is left. No new package, no changed legal text, no em dash, same keys in `tr` and `en`.

Run, all pass: 407 site tests (25 files) and after the pause 42 again, 51 mobile tests (3 files), type check and ESLint for both. `validate:content` reports only the 5 recordings that are still missing. I did not build: I looked at the build of 00:36, no code of the site is newer except `scripts/audio.ts`. Not run: full suites, `bundle`, a browser, a phone.
