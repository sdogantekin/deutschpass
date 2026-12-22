# M0-02 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The scaffold is minimal, matches the acceptance criteria and follows D9, D10 and D12, apart from the parts planned for M0-03, M0-05 and M0-09.

## Checked

Run in a clean copy outside the repo, on Node 22.14.0:

- `npm ci`, `lint`, `test` (1 test) and `build` all exit 0. `404.html` is a copy of `__spa-fallback.html`.
- The dev server returns 200 for `/`, with the heading and the generated Tailwind classes.
- A deliberate type error (null to string, implicit any) fails `typecheck`, so strict mode works.
- `.gitignore` covers every item in the criteria. No starter files, secrets or em dashes found.

## Findings

1. `suggestion`: `vitest.config.ts:3`. Vitest globals are off, so Testing Library does not clean up the DOM between tests. I confirmed this with two tests in one file: the second also found the first one's element. The single smoke test is not affected, but M0-03 and M0-08 will be. Fix: when the second component test arrives, add a setup file that calls `cleanup()` in `afterEach`.
2. `suggestion`: `package.json:29` and D12 in `docs/decisions.md`. The reason for `eslint: ~10.9.1` is not recorded in the repo, so a later update could undo it. D12 also still calls its versions unverified and lists older majors for vitest and jsdom. Fix: the orchestrator or architect adds the installed versions and the reasons below to D12.

## Differences from D12

All reasons hold, checked with `npm view`:

| Package | Result |
|---------|--------|
| React Router 7.18.8 | 8.5.5 needs Node >=22.22.0 |
| jsdom 29.1.1 | 31.3.0, and the 30.1.x releases I saw, need Node ^22.22.2 on the 22 line |
| eslint 10.9.1 | 10.10.0, 10.14.0, 10.15.0 and 10.17.0 declare support for 22.14.0, but a strict install fails on `hookified@3.3.1`, which needs >=22.18.0 |
| TypeScript 6.0.3 | typescript-eslint 8.77.0 needs <6.1.0, and React Router dev 7 allows only 5 or 6 |
| vitest 5.1.2 | Current major. Supports Node 22.14.0 and Vite 8 |
| i18next, user-event | Nothing uses them yet, so installing them in M0-03 is right |

No package in the lockfile declares a minimum Node 22 version above 22.14 (text search of the `engines` fields).

## npm audit

Acceptable for now. The 2 moderate entries are one issue: `minimatch` 10.2.6, and `eslint` because it depends on it. It is a lint-only dev dependency, is not in the built site, and only handles patterns from our own config. Do not run `npm audit fix --force`: it installs eslint 10.17.0, which has the Node problem above. Revisit with the Node upgrade.
