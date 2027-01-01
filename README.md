# Deutschpass

A free web app for German citizenship prep: the Einbürgerungstest and the German B1 exam. It is a static site with no backend.

Deutschpass is independent and not affiliated with BAMF, any exam provider, or any government body.

## Setup

You need Node 26 (the exact version is in `.nvmrc`).

```
npm ci
```

## Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the app at http://localhost:5173 |
| `npm run lint` | Runs ESLint |
| `npm run test` | Runs the tests once |
| `npm run audio` | Makes the German recordings in `content/b1/audio/` that are missing or outdated (needs `ffmpeg` and a login of Google Cloud, see `scripts/make-audio.ts`) |
| `npm run validate:content` | Checks the question catalog, the flashcard decks, and the tips in `content/` and lists every problem |
| `npm run preview` | Serves the finished build at http://localhost:4173 with the redirects and headers of `vercel.json`. Run `npm run build` first. For things that `npm run dev` does not have, such as offline use |
| `npm run typecheck` | Generates the route types and checks TypeScript |
| `npm run build` | Checks types, then writes the static site to `build/client` |

The app reads a few facts about the content when Vite starts, for example the number of questions. So restart `npm run dev` after a change in `content/`.

## Question catalog

These scripts need the source files, which are not in the repository. `docs/sources.md` has the URLs. Save them as `.sources/raw/bamf/katalog.pdf` and `.sources/raw/gii/anlage_1.html`. The scripts stop if a checksum is different. The parser also needs `pdftotext` (`brew install poppler`).

Always run `compare-ordinance.ts` after the parser. The parser checks the structure, but only the comparison notices a changed or missing word.

| Command | What it does |
|---------|--------------|
| `node scripts/parse-bamf-pdf.ts` | Writes the 460 German questions from the PDF to `.sources/questions-without-answers.json` |
| `node scripts/compare-ordinance.ts` | Compares them with the ordinance and fails on any unexplained difference. Takes another questions file as an argument. `--list` prints the explained differences |
| `node scripts/fetch-test-centre.ts` | Saves the 460 pages of the BAMF online test centre to `.sources/`, slowly (about 40 minutes). Continues where it stopped |
| `node scripts/merge-answers.ts` | Adds the correct answers to the parsed questions and writes `content/citizenship/questions.json`. Stops if the file already has images or translations |
| `node scripts/extract-images.ts` | Cuts the pictures of the 43 image questions out of the PDF, writes them to `public/images/questions/`, and sets `image` in `questions.json`. Keeps translations. Also needs `cwebp` (`brew install webp`) |
| `node scripts/preview-image.ts` | Makes `public/preview-tr.png` and `public/preview-en.png`, the pictures for shared links, from the texts in the locale files. Needs Google Chrome, but no source files |
| `node scripts/make-icons.ts` | Makes the app icons in `public/icons/` from `scripts/icon.svg` and `scripts/tab-icon.svg`. Needs Google Chrome, but no source files |
| `node scripts/merge-translations.ts <batch file> [--replace]` | Adds draft translations from a batch file in `.sources/translations/` to `questions.json`. Never changes German text or correct answers, and stops at reviewed questions. Also stops at questions that already have a draft, unless `--replace` is given. Needs no source files |

## Flashcard decks

Each deck is one file, `content/b1/decks/<deck id>.json`. The types in `src/b1/card.ts` describe all fields. To add a deck:

1. Choose a deck id with only `a` to `z` and single hyphens (write ä, ö, ü, ß as ae, oe, ue, ss). The file name is the id plus `.json`.
2. Add `id`, `title` (`tr`, `en`, `de`), `order` (a positive whole number that no other deck has), and 30 to 50 `cards`. A `description` (`tr`, `en`) is optional: one sentence of at most 90 characters that says when the words are useful, without the number of words. New cards are introduced in file order, so put useful words first.
3. Give every card the `deckId` and an `id` made of the deck id, a hyphen, and three digits. Set `status` to `draft`. Only the project owner marks cards as `reviewed`.
4. Run `npm run validate:content`.

```json
{
  "id": "behoerden-001",
  "deckId": "behoerden",
  "de": "Antrag",
  "pos": "noun",
  "article": "der",
  "plural": "Anträge",
  "tr": "başvuru",
  "en": "application",
  "exampleDe": "Ich muss den Antrag bis Freitag abgeben.",
  "exampleMarked": "Ich muss den [Antrag] bis Freitag abgeben.",
  "exampleTr": "Başvuruyu cumaya kadar teslim etmem gerekiyor.",
  "exampleEn": "I have to hand in the application by Friday.",
  "status": "draft"
}
```

`exampleMarked` is a copy of `exampleDe` with square brackets around the word of the card, which the app shows in bold; a separated verb has two marks: `[tut] mir der Nacken [weh]`.

A noun without a plural has `"only": "singular"` instead of `plural`. A noun that exists only in the plural has `"only": "plural"` and the article `die`. A noun for a person with the article `der` also has `feminine`, if a common feminine form exists (not for `Gast`): the singular without article, for example `"feminine": "Kollegin"`. It can be the same as `de` (der/die Angestellte), and the feminine form gets no card of its own. Verbs can have `forms`, for example `"ging, ist gegangen"`.

**Never reuse a card id**, because learners' progress is stored under it in their browser. The validation cannot see this, so check it yourself:

- Corrections (a typo, a translation, an example) keep the id. Another word is a new card with a new id.
- The ids of removed cards and removed decks are never used again. A new card gets the number after the highest one ever used in its deck. If cards were removed, check the git history.
- A card that moves to another deck gets a new id and loses its progress.

## Mini lessons

The code and the content call them tips. Each one is a file, `content/b1/tips/<slug>.json`. The types in `src/b1/tip.ts` describe all fields, and D54 and D55 in `docs/decisions.md` have the rules. To add a tip, copy an existing file, choose a new `slug` (also the file name) and `order`, and set `status` to `draft`. German words in Turkish and English texts stand in `[square brackets]`. Never change or reuse a slug. Then run `npm run validate:content` and restart `npm run dev`.

## App for iPhone and Android

The app is an Expo project of its own in `mobile/`, with its own packages. It shares `content/` and the logic in `src/` with the site (D76). Where a shared file needs the browser, a file with the ending `.native.ts` beside it is for the app. So a change in `src/` or `content/` needs the checks of both.

Run these in `mobile/`, after `npm ci` there:

| Command | What it does |
|---------|--------------|
| `npm start` | Starts the app for development. Press `i` for the iPhone simulator, `a` for Android |
| `npm run android:dev` | Builds the app "Deutschpass Dev" on this Mac, installs it on the connected Android phone beside the real app, and starts Metro. Changes in the code then show on the phone at once. Needs JDK 17 and the Android SDK. Before `npm run android`, delete the folder `mobile/android` that it made |
| `npm run lint` | Runs ESLint for the app |
| `npm run typecheck` | Checks TypeScript, also the `.native.ts` files |
| `npm run test` | Runs the tests of the app once |
| `npm run bundle` | Bundles the app for both systems into `mobile/dist` and fails if a file is missing |

Expo makes the folders `mobile/ios` and `mobile/android`. Never edit them: settings belong in `mobile/app.config.ts`.

## Environment variables

Analytics are off by default. `ANALYTICS_ENABLED=true` turns them on, which only logs events to the browser console. With `POSTHOG_KEY` too, they go to PostHog in the EU, without cookies or storage (D73). Use both only for production, never on your machine or for previews. See `.env.example`.

## Offline use

The build writes `build/client/sw.js`, a service worker that stores the whole app in the browser (D69). A new version replaces the stored one after all tabs of the app are closed.

If it ever causes trouble, set `OFFLINE = false` in `scripts/build-service-worker.ts` and deploy. The next visit then removes the worker and its files from the browser. Saved progress stays. Never remove `sw.js` itself, or old workers stay in place. To try offline use, run `npm run preview`, open the app once, wait a few seconds, and stop the server.

## Preview

Previews are made with the Vercel CLI. You need access to the Vercel team and `jq`. Link the folder once (it asks for a login first), then deploy:

```
npx vercel link --project deutschpass
npx vercel deploy --dry --json | jq -r '.files[].path' | sort | comm -23 - <(git ls-files | sort)
npx vercel deploy
```

The second command is a check and uploads nothing. It prints every file that would be uploaded but is not in git, so it must print nothing, not even an error. If it prints something, do not deploy, and fix `.vercelignore` first. The CLI did not follow `.gitignore` (M2-13), so add every new entry of `.gitignore` to `.vercelignore` too.

Every deployment gets its own new URL. After every deploy, point the fixed address, https://deutschpass-onizleme.vercel.app, to the URL that `npx vercel deploy` printed, or it keeps showing the old version. Then check the header:

```
npx vercel alias set <preview url> deutschpass-onizleme.vercel.app --scope yoshi-f34b
curl -sI https://deutschpass-onizleme.vercel.app/tr | grep -i x-robots-tag
```

The last command must print `x-robots-tag: noindex`. If it does not, remove the address with `npx vercel alias rm deutschpass-onizleme.vercel.app --scope yoshi-f34b` until the rule works. Use the fixed address for trying things out: the browser stores progress per address, so there it survives new previews.

Anyone with a preview link can open it. Search engines should not list previews: Vercel sends `X-Robots-Tag: noindex` on the generated URLs, but not on the fixed address, so a rule in `vercel.json` sends it there. The rule is only for this host and does not affect a production domain. Do not set `ANALYTICS_ENABLED` or `POSTHOG_KEY` for previews in Vercel.

## Production

The public address is https://deutschpass.serkandogantekin.com. Upload only from a clean `main`, after the check with `--dry` above:

```
git switch main && git pull && git status --short
npx vercel deploy --prod
```

`git status` must print nothing. Uploads happen only by hand, as long as the GitHub repository is not connected in Vercel.

- **Analytics:** `ANALYTICS_ENABLED=true` and `POSTHOG_KEY` belong in Vercel, only for the environment "Production". They are built into the site, so a change needs a new upload.
- **Back to the version before:** `npx vercel ls --environment production` lists the uploads, and `npx vercel rollback <url of the older one>` makes it public again, without a new build. After that, a new upload can need `npx vercel promote <url>` to become public.
- **Trouble with offline use:** the switch `OFFLINE`, see "Offline use".
- **Build Command `exit 1` in the dashboard:** a leftover that stopped the first deployment. It does no harm, because `buildCommand` in `vercel.json` wins.

## More

- [Factory guide](docs/factory-guide.md): how this project is built with a team of agents
- [Requirements](requirements.md)
- [Decisions](docs/decisions.md): architecture, routing, and package choices
