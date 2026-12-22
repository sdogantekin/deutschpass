# Agent factory metrics

Fill in one block at the end of each milestone. The goal is to compare approaches later (for example factory vs. a single agent).

## Template

### Milestone: (name)

- Approach: agent factory / single agent / mixed
- Start and end time:
- Wall-clock duration:
- Number of tasks:
- Tasks done without any rework:
- Review rounds in total:
- Blocking findings by `code-reviewer`:
- Blocking findings by `ui-a11y-reviewer`:
- Blocking findings by `content-verifier`:
- Bugs found by `qa-tester`:
- Tasks that ended `BLOCKED`:
- Human interventions (count and why):
- Gate failures (lint, test, validate:content, build):
- Rough cost or token usage, if known:
- Quality of the result (human rating 1 to 5) and short comment:
- What worked:
- What did not:
- Changes to make before the next milestone:

---

### Milestone: M0 Setup

- Approach: agent factory
- Start and end time: 2026-12-22, first commit 13:09, last task closed about 15:30
- Wall-clock duration: about 2 h 20 min, including waiting for the human and one usage limit pause
- Number of tasks: 11 (10 planned, plus M0-11 for the move to Node 26)
- Tasks done without any rework: 11 (no reviewer asked for changes; small suggestions were applied after approval in M0-07 and M0-08)
- Review rounds in total: 9 tasks reviewed, 1 round each, 14 reports. M0-01 and M0-04 had no separate reviewer.
- Blocking findings by `code-reviewer`: 0
- Blocking findings by `ui-a11y-reviewer`: 0
- Blocking findings by `content-verifier`: not used (no content yet)
- Bugs found by `qa-tester`: 0 in the app. Reviewers found gaps in the tests, which were closed in M0-08.
- Tasks that ended `BLOCKED`: 0
- Human interventions (count and why): about 10. Planned: plan and decisions D1 to D8, start of each batch. Permissions: noreply email, public repo, `workflow` scope, pull request, Auto-fix, Vercel login protection. Choices: replacement metrics, Node 26, production domain.
- Gate failures (lint, test, validate:content, build): 0 in the orchestrator's runs and in CI. `validate:content` does not exist until M1.
- Rough cost or token usage, if known: very roughly 1.2 million tokens in subagents, added up from their last reported totals. The main session is not included.
- Quality of the result (human rating 1 to 5) and short comment: (for the human)
- What worked: (for the human) Orchestrator's note: checking the design on the real package versions before building pages found a hydration problem early.
- What did not: (for the human) Orchestrator's note: the human was asked to do Vercel steps by hand before anyone checked for the CLI, and two reviewers once shared a temporary folder.
- Changes to make before the next milestone: (for the human) Orchestrator's note: check the available tools before handing steps to the human, and give each agent its own temporary folder.

---
