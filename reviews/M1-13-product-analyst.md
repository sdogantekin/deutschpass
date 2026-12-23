# M1-13 product analyst review (round 1)

Verdict: `APPROVE`

Scope: analytics only. `state_selected` and `content_language_mode_changed` match "M1 event details" in `docs/tracking-plan.md`. No code change is needed.

## Checked

- **Event map:** `src/analytics/events.ts` adds these two events, with the planned properties and values. `ContentLanguage` is `de`, `de_tr`, `de_en`. In a temporary file, a wrong value, a missing property, and an extra property failed type checking for both events.
- **Where they fire:** one `track()` call each, in the change handler of `state-choice.tsx` and `content-language-choice.tsx`. There is none in effects, rendering, or `actions.ts`.
- **Personal data:** none. Only the state code or the mode is sent.

| Situation | Events | Tested by |
|-----------|--------|-----------|
| First choice, or a change of state | 1, with the new state | repo test |
| Each of the 16 states chosen in turn | 1 each, with the right code | temporary test |
| Change of mode, also by double click | 1, with the new mode | repo and temporary test |
| Page load or reload with saved choices | 0 | repo test |
| Click on the active mode, default or saved | 0 | repo and temporary test |
| UI language switch, with or without a saved choice | only `ui_language_changed` | repo and temporary test |
| Choice made in another tab | 0 | repo test |
| Storage cannot be written or read | 0 on load, 1 per change | repo test (writing, state only) and temporary test |

`lint` and the tests in `tests/routes` pass in a temporary copy, including 4 temporary tests that are not in the repo. I did not run the full test suite or `build`. The tests ran in jsdom, not in a real browser. Not firing for an unchanged value relies on the browser, as the code comments say.

## Findings

1. `suggestion` (plan, not code): the arrow keys select each radio button they pass, so going from `de` to `de_en` by keyboard also sends `de_tr`. The plan accepts this gap for the state field but does not mention it for the modes. I can add one sentence with the next change to the plan.

## Plan status

Both events are now `implemented`.
