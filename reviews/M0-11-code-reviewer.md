# M0-11 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The change is limited to versions, the README line and the decision log.

## Checked

Run in clean copies outside the repo, on Node 26.15.1 and npm 11.21.3:

- `npm ci --engine-strict` exits 0. Regenerating the lockfile from `package.json` leaves it byte-identical.
- `lint`, `test` (1 test) and `build` exit 0. `npm audit` reports 0 vulnerabilities.
- The build prerenders `/` and writes `404.html` as a copy of `__spa-fallback.html`. The dev server returns 200 for `/`.
- TypeScript is the only outdated package (6.0.3, latest 7.1.2). The reason in D12 holds: `typescript-eslint` 8.77.0 needs <6.1.0.
- Every version in D12 matches the installed one, except the two marked M0-03, which are not installed yet as stated.

## D10 to D12

- **`normalizePath`:** the reason is real. In a throwaway app with the D10 route layout, prerendered HTML contained `/tr/about/`, `/tr/`, `/en/about/` and `/en/`. The rule agrees with D9 (`src/lib`), with `trailingSlash: false`, and with the function signatures in D11. I did not reproduce the React 418 error in a browser.
- **`localStorage` note in D12:** in a temporary jsdom test, reading and writing through `localStorage` and `window.localStorage` worked and gave the same value. The M0-03 check can be short.

## Findings

1. `suggestion`: `docs/decisions.md`, D11. It says the first browser render always equals the prerendered HTML because both depend only on the URL. The new D10 rule shows this holds only for normalized paths, and D11 does not mention `normalizePath`. Fix: add "after `normalizePath` (D10)" to that sentence. M0-03 builds from D11, so do this before it starts.

## M0-02 suggestions

- Test cleanup: carried into the M0-03 notes in `TASKS.md`.
- Version reasons: settled. The eslint hold is gone, and D12 lists installed versions and the TypeScript reason.
