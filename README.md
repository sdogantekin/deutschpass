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
| `npm run validate:content` | Checks the question catalog in `content/` and lists every problem |
| `npm run typecheck` | Generates the route types and checks TypeScript |
| `npm run build` | Checks types, then writes the static site to `build/client` |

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
| `node scripts/merge-translations.ts <batch file> [--replace]` | Adds draft translations from a batch file in `.sources/translations/` to `questions.json`. Never changes German text or correct answers, and stops at reviewed questions. Also stops at questions that already have a draft, unless `--replace` is given. Needs no source files |

## Environment variables

Analytics are off by default. `VITE_ANALYTICS_ENABLED=true` turns them on, which for now only logs events to the browser console. See `.env.example`.

## Preview

Previews are made with the Vercel CLI. Link the folder once, then deploy:

```
npx vercel link --project deutschpass
npx vercel deploy
```

Anyone with a preview link can open it. Vercel sends `X-Robots-Tag: noindex` on preview URLs, so search engines should not list them. Do not set `VITE_ANALYTICS_ENABLED` in Vercel.

Production is off on purpose until launch, because the legal pages are only placeholders. `git.deploymentEnabled` in `vercel.json` stops automatic deployments from `main`, in case the GitHub repository is connected later. It does not stop manual ones, so do not use "Promote" in the Vercel dashboard or `vercel --prod`.

Vercel always treats a project's first deployment as production, so two things in the dashboard are intentional:

- The Build Command override is `exit 1`, which makes that first deployment fail. Keep it until launch. `buildCommand` in `vercel.json` overrides it for branches that have the file.
- Do not delete the failed first deployment. If no deployments are left, the next one counts as the first and goes to production.

## More

- [Factory guide](docs/factory-guide.md): how this project is built with a team of agents
- [Requirements](requirements.md)
- [Decisions](docs/decisions.md): architecture, routing, and package choices
