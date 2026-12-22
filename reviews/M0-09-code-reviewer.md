# M0-09 code review (round 1)

Verdict: `APPROVE`

No blocking findings. The workflow is minimal and meets the criteria that can be checked before a push. The green run on GitHub is still open.

## Checked

- **Triggers:** pushes to `main` and all pull requests, as required. Pushes to `m0-setup` alone do not start it; the task notes say so.
- **Permissions and forks:** the token has only `contents: read`. The workflow uses `pull_request`, not `pull_request_target`, so code from a fork gets a read-only token and no secrets. It uses no secrets, and the repo has no Actions secrets. GitHub already asks for approval before running workflows from first-time contributors.
- **Concurrency:** pull requests are grouped by number, so only an older run of the same pull request is cancelled. Pushes to `main` use the unique run id, so they never cancel or wait for each other.
- **Node:** read from `.nvmrc` (26.15.1), the same as local. GitHub's version list has it for Linux x64.
- **Actions:** `checkout@v7` and `setup-node@v7` are the current major versions, and `node-version-file` and `cache` are valid inputs.
- **Install and cache:** `npm ci` is a clean install; `cache: npm` keeps only npm's download cache, not `node_modules`. The lockfile has the Linux packages for Vite, Tailwind and Lightning CSS.
- **Steps:** install, lint, test, build, in the order of the gates. Any failure stops the job. `build` includes the type check.
- **Clean clone:** in a fresh clone of commit 1d27c1f on macOS, all four commands pass with `CI=true`.

Not tested: a run on Linux. The first pull request will show that.

## Findings

1. `suggestion`: `.github/workflows/ci.yml:30`, for M1. `validate:content` is a gate but does not exist yet. Add it as a step in the task that creates the script, otherwise CI will silently skip that gate.
2. `suggestion`: `.github/workflows/ci.yml:22-23`. The actions use major version tags, which can move. For GitHub's own actions, with a read-only token and no secrets, this is a fair choice. Pin to a commit SHA if the workflow later gets secrets, deploy rights or third-party actions.
