# M0-10 code review (round 1, preparation only)

Verdict: `APPROVE`

No blocking findings. This covers only the changes to `vercel.json` and `README.md`. Nothing is deployed, so the live criteria (deep links, status 404, `noindex`, analytics off) are still open. I checked the plan against Vercel's current documentation, not in a real project.

## Checked

- **`vercel.json`:** valid against the official schema. `git.deploymentEnabled` with `"main": false` is the documented way to stop automatic deployments for one branch; other branches stay on.
- **`exit 1` plan:** the documentation supports it. The first deployment of a project is always production, a failed one still counts as the first, and later branches then get previews. `buildCommand` in `vercel.json` takes precedence over the dashboard for deployments from that commit.
- **Why it works now:** `main` on GitHub holds only the first commit, without `vercel.json`, so the dashboard's `exit 1` applies there.
- **Node:** Vercel supports 26.x and reads it from `engines.node`.
- **README:** correct and short. Preview deployments do get `X-Robots-Tag: noindex`.

## Ways the site could still be published by accident

1. `suggestion`, settle before the import: **merging first.** If `m0-setup` is merged into `main` before the import, `main` has the real `buildCommand`, which overrides `exit 1`. The first deployment could then succeed and go live. Import first, check that the deployment failed, and merge only after that.
2. `suggestion`, `README.md:35`: **deleting the failed deployment.** Vercel ignores deleted deployments when it decides which one is the first. If the failed one is deleted while it is the only one, the next push to any branch becomes production and builds successfully. Add to the README: "Do not delete the failed first deployment."
3. `suggestion`, `README.md:35`: **removing the override.** Keep `exit 1` in the dashboard until launch. It also protects commits without `vercel.json`, for example if someone redeploys the first one. The README does not mention the override, so a later reader may remove it as a mistake. Name it in the same sentence as finding 2.

"Promote" and `vercel --prod` are already covered in the README.

## Other notes

4. `suggestion`: Vercel can protect previews with a login (Deployment Protection), depending on the project settings. A login page would then answer instead of the app, so check deep links and the 404 status while logged in, or with protection off.
5. `suggestion`: `TASKS.md`, for M4. Add a follow-up to remove `git.deploymentEnabled`, the `exit 1` override and the README paragraph at launch. Otherwise production stays off without an error.
