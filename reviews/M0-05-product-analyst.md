# M0-05 product analyst review (round 1)

Verdict: `APPROVE`

The implementation matches "M0 event details" in `docs/tracking-plan.md`. No code change is needed.

## Checked

- **Event map:** `src/analytics/events.ts` has the same two events, properties, and values as the plan. In a temporary file, an unknown event, a wrong value, an extra property, a missing property, and `tr` to `tr` all failed type checking.
- **Personal data:** none. The only values are module names and language codes.
- **Where it fires:** the only `track()` call is in the click handler of `src/components/language-switcher.tsx`. It returns early for the active language. The redirect at `/`, i18n setup, and route changes do not call it.
- **Navigation:** the switcher uses `<Link>`, so a normal switch does not reload the page.
- **Flag:** with the flag off, the logging code is not in the built client files. With it on, the build succeeds and logs no events while prerendering.
- **Gates:** `lint` and `test` (43 tests) pass in the repo. `build` passes in a copy.

Temporary component tests in that copy, not added to the repo:

| Action | Events |
|--------|--------|
| Cmd, Ctrl, or Shift click on the other language | 1, choice saved, current page unchanged |
| Middle click | 0, choice not saved |
| Switch, then back and forward | 1 in total |
| Double click | 1 |

These ran in jsdom, not in a real browser.

## Decision: opening the other language in a new tab

A Cmd, Ctrl, or Shift click counts once. A middle click or the context menu does not. The event measures which language people choose, and these clicks are a real choice that is also saved. This is what the code already does, and it follows the `module_selected` rule: the link's click handler decides. The rule is now in the plan.

## Findings

1. `suggestion`: no test in the repo covers the new-tab rule. `qa-tester` could add one Ctrl click and one middle click test in M0-08.

## Plan status

`ui_language_changed` is now `implemented`. `module_selected` stays `planned` until M0-06.
