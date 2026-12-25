# M4-06 product analyst review (round 1)

Verdict: `APPROVE`

Scope: `src/analytics/send.ts`, `events.ts`, `src/lib/visit.ts`, `src/root.tsx` (uncommitted), compared with `docs/tracking-plan.md` and D73. No code change is needed. No request was sent to PostHog.

| Point | Result | Checked by |
|-------|--------|------------|
| Events | every event of the plan that is not retired is in the types and is sent somewhere, and the code has no other event | script, type check |
| Properties and moments of the older events | the calls were not changed in this task; they were checked in the reviews before | code, repo tests |
| `visit_started` | once per page load, on the first page with a language, also in StrictMode; `/` counts as `home` after it has led on; all kinds of page; `installed` on Android and iPhone | repo tests |
| `progress_exported` | after a finished share or a started download, not after a closed share sheet | repo tests |
| `progress_imported` | only if the progress was saved; undo sends nothing | repo tests |
| Request | exactly the key, the event, the random id, the properties, and the two PostHog settings. No page address, no referrer, no time | repo test |
| Id | same within a page load, new in the next one, no cookie, no storage | repo tests |
| Off | without the flag nothing happens; without the key only the console | repo tests |
| Failure | no error, no second try | repo tests |
| Robots | nothing is sent | repo tests |

## Changed documents

- `docs/tracking-plan.md`: the three new events are `implemented`, which now says "built, but off". Known gaps and a checklist for the day of activation are new.
- `docs/legal-facts.md`: section 2 says that the code exists and was compared.

## Not covered

- Nothing was tried with the real project: whether the browser may send there, `keepalive`, and what PostHog adds to an event itself. This is in the checklist.
- The other tests replace `useVisitStarted` with an empty function, so only `tests/lib/visit.test.ts` covers it.
- The tests in `tests/analytics`, `tests/lib`, and `tests/routes`, of the menu, and of the backup box (651) and the type check pass. I did not run the full test suite, ESLint, or `build`, and I did not test in a real browser.
