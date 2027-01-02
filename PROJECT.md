# PROJECT.md: Deutschpass

Project-specific rules. The scope, data models, and milestones are in `requirements.md`.

## Summary

Deutschpass is a free web app for German citizenship prep: the Einbürgerungstest (fixed official question catalog) and the German B1 exam in general, not one provider (flashcards and tips). Static site, no backend in v1. UI languages: Turkish and English.

## Commands and quality gates

A task is done only if all of these pass and the required reviewers return `APPROVE`:
- `npm run lint`
- `npm run test`
- `npm run validate:content` (once it exists)
- `npm run build`

For the app in `mobile/` (D76), run in that folder: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run bundle`. A change in `src/` or `content/` needs the gates of both.

If a script does not exist yet, the task that creates it comes first.

## Project-specific agents

- `content-engineer`: parsing scripts, content files, the validation script, draft translations, decks, tips
- `content-verifier`: independent check of content (read-only)

Use `content-verifier` for every content task, in addition to the standard reviewers.

## Project rules

- **Official data:** never invent questions, answers, or exam rules. German text and the correct answer must match the official source exactly. If something cannot be verified, stop and flag it. Record sources in `docs/sources.md`.
- **Translations and vocabulary:** anything machine-generated has status `draft`. Only the human marks content `reviewed`.
- **No copied exam material:** do not copy telc or Goethe exam texts, tasks, or official word lists. B1 content is original.
- **Separation:** content lives in `/content`, code in `/src`. Content must be editable without touching components.
- **i18n:** all UI strings go through i18n (`tr` and `en`). No hard-coded UI text.
- **Copy:** no em dashes in user-facing text.
- **Analytics:** only through the `track()` wrapper in `src/analytics`, only events from `docs/tracking-plan.md`, never personal data. Analytics stay off in production until the human enables them at M4. Keys live in environment variables and are never committed.
- **Disclaimers:** the "independent, not official" notice (footer and About page) and the "unofficial translation" notice (About page) must be visible as described in `requirements.md`.

## Extra checks for agents

- `qa-tester`, critical logic to cover: exam always has 33 questions (30 general plus 3 from the selected state) with no duplicates; pass threshold is 17; timer behavior; unanswered questions; practice filters (unseen, wrong, bookmarked); SRS due dates and daily limits; storage versioning, migration, export and import; content validation catches broken data.
- `code-reviewer`, additions: content and code kept apart, no hard-coded UI strings, machine-generated content marked `draft`, analytics events match the tracking plan and carry no personal data, no em dashes in user-facing text.
- `ui-a11y-reviewer`, additions: TR and EN strings fit without breaking layout, German umlauts and Turkish characters render correctly, the disclaimers are visible, the UI does not look like an official government site.
- `product-analyst`: tool is PostHog (EU cloud), cookieless and anonymous. Follow section 14 of `requirements.md`.

## Extra items to escalate

- Marking any content as `reviewed`
- Filling in or changing the Impressum or the privacy policy
- Choosing the domain or hosting
- Any change to how official data is sourced or parsed
