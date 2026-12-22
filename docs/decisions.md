# Decisions

Format for each entry: Context, Decision, Consequences, Date.

## D1: HTML is generated at build time

- Context: Tips pages must be indexable, and this is costly to add later.
- Decision: Use React Router prerendering instead of a browser-only app.
- Consequences: The site stays static. Code that runs at build time cannot use browser APIs such as `localStorage`.
- Date: 2026-12-22 (decided by the human)

## D2: Language in the URL

- Context: TR and EN pages should both be indexable.
- Decision: Pages live under `/tr/...` and `/en/...`.
- Consequences: The routes in `requirements.md` section 3 get a language prefix.
- Date: 2026-12-22 (decided by the human)

## D3: Default UI language

- Context: First-time visitors have no saved choice.
- Decision: Turkish if the browser language is Turkish, otherwise English. A saved choice wins.
- Consequences: `/` needs language detection in the browser.
- Date: 2026-12-22 (decided by the human)

## D4: PostHog package is added at M4

- Context: Analytics stay off until launch.
- Decision: M0 contains only the typed `track()` wrapper.
- Consequences: No analytics dependency before M4.
- Date: 2026-12-22 (decided by the human)

## D5: D1/D7 return rate is dropped for v1

- Context: Cookieless, in-memory analytics cannot recognize returning visitors.
- Decision: Drop the metric and keep the privacy setup.
- Consequences: `product-analyst` updates `docs/tracking-plan.md` in M0-04.
- Date: 2026-12-22 (decided by the human)

## D6: Public GitHub repository

- Context: CI needs a GitHub repository.
- Decision: Public repo named `deutschpass`.
- Consequences: Everything pushed is public, including git history. The BAMF reuse terms must be checked before the question catalog is pushed in M1.
- Date: 2026-12-22 (decided by the human)

## D7: Vercel for the preview

- Context: The owner already uses Vercel for all projects.
- Decision: Host the preview on Vercel.
- Consequences: The production host and domain are still open. Each deploy needs human approval until agreed otherwise.
- Date: 2026-12-22 (decided by the human)

## D8: README split

- Context: `README.md` holds the owner's guide, but a developer README is required.
- Decision: Move the guide to `docs/factory-guide.md`.
- Consequences: `README.md` becomes the developer README in M0-02.
- Date: 2026-12-22 (decided by the human)
