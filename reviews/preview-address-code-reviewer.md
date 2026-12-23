# Review: fixed preview address (`vercel.json`, `README.md`)

**Verdict: `APPROVE`**

No blocking findings.

- **Syntax:** `vercel.json` is valid against the current Vercel schema.
- **Other hosts:** the rule uses `eq` with the full host name, so it does not match a production domain or the generated preview URLs.
- **Existing settings:** `cleanUrls`, `trailingSlash`, `git.deploymentEnabled`, and all others are unchanged.
- **Not tested:** whether Vercel really sends the header. That needs the next deploy, as planned. An older deployment does not have the rule, so do not point the address to one.

## Suggestions for the README

1. **suggestion**, `README.md:94`: say that `<preview url>` is the address that `npx vercel deploy` prints at the end, and that this step is repeated after every deploy. Without it, the fixed address keeps showing the old version.
2. **suggestion**, `README.md:98`: say what to do if the last command prints nothing: do not share the address, and remove it with `npx vercel alias rm deutschpass-onizleme.vercel.app --scope yoshi-f34b` until the rule works.
3. **suggestion**, `README.md:84`: for someone who has never deployed, add that `npx vercel link` asks them to log in first, that they need access to the Vercel team, and that the check needs `jq`.
