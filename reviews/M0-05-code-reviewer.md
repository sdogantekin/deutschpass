# M0-05 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The change is small and follows D14 and the event details in the tracking plan.

## Checked

My first scratch copy was shared by accident with another agent, so I redid all checks in a fresh copy. The results below come only from that copy.

- **Gates:** `npm ci`, `lint`, `test` (43 tests) and `build` exit 0.
- **Types:** an unknown event, `tr` to `tr`, a missing property, an extra property, a wrong value, another event's properties and missing properties all fail type checking.
- **Off by default:** a build without the flag contains neither the event name nor the console call. Tests cover unset, empty, `false`, `1` and `TRUE`.
- **Never throws:** with a throwing `console.debug` in the browser, the language still changed and no error appeared.
- **When it fires** (headless Chromium, flag on): switching by keyboard sent one event with the right `from` and `to`. Nothing fired on the automatic choice at `/` (browser language or saved), a direct URL, a click on the active language, back, forward or reload.
- **Privacy and secrets:** the events hold only fixed values, with no personal data. `.env.example` has only the flag, set to `false`; `.env` and `.env.local` stay ignored.

## Findings

1. `suggestion`: `src/components/language-switcher.tsx:17`. Two clicks with no gap send `ui_language_changed` twice, because the second click runs before the page has re-rendered. With 30 ms or more between clicks, there was always one event, even with the CPU slowed 6 times. A person is very unlikely to trigger this, so I would accept it and add no code.
2. `suggestion`: `src/analytics/index.ts:10`, for M4. Two limits to handle when `send.ts` gets PostHog:
   - The `try/catch` catches only errors thrown directly. If the new code uses promises, it must handle rejections itself.
   - TypeScript rejects extra properties only in object literals. An object stored in a variable first can carry an extra field (I confirmed this with an `email` field). Keep passing literals, as the switcher does, and check this in review.
