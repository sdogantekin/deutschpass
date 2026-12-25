# M3e product analyst review (round 1)

Verdict: `APPROVE`

Scope: the events of the menu, `/progress`, and the celebrations (D65, uncommitted on `m3e-menu`). They match `docs/tracking-plan.md`, and no code change is needed.

| Point | Result | Checked by |
|-------|--------|------------|
| Tabs "Citizenship test", "German", "Progress", from outside their section | 1 `module_selected` with `menu` and the right `module`, also with a double click | repo tests |
| A tab inside its own section, the tab "Home", the logo, Back | none | repo tests |
| `progress` with another `source` than `menu` | not possible | type check |
| `/progress` opened, and its links and buttons | none | code: they call no `track()` |
| Celebrations | none. `tip_completed`, `flashcard_*`, and `exam_completed` are sent as before | code, repo tests |
| Removed links back to the home page | none. They never sent an event | code |
| "TR \| EN" | 1 `ui_language_changed` for the other language, none for the current one | repo tests |
| Personal data | none, no scores and no saved numbers | code |

Plan: the changes of M3e are now `implemented`, and "Deutsch B1" is "German B1".

## Not covered

- **Accepted gap:** a double tap that a phone reports as two single taps can count twice, if the new page is still loading. This is the same for the links on the home page.
- My first run had 2 failed tests about confetti and a failed type check, while another agent was changing these files. After that, the tests in `tests/routes`, `tests/b1`, and `tests/components`, the menu, and the celebrations (688) and the type check passed. Test files were still changing at that time.
- I did not run the full test suite, ESLint, or `build`, and I did not test in a real browser.
