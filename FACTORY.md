# FACTORY.md: how the agent team works

Reusable across projects. Anything specific to one project (commands, domain rules, extra checks) lives in `PROJECT.md`.

## Roles

The main Claude Code session is the **orchestrator**. Subagents live in `.claude/agents/` and cannot call other subagents, so the orchestrator delegates all work. If an agent exists for a kind of work, delegate it. Do not do that work yourself.

Standard agents:
- `architect`: structural decisions, folder structure, data model, decision records
- `frontend-dev`: implements application code
- `qa-tester`: writes and runs tests, reports bugs
- `code-reviewer`: fresh-eyes code review (read-only)
- `ui-a11y-reviewer`: UI, mobile layout, accessibility review (read-only)
- `product-analyst`: tracking plan, later analysis of analytics data

Project-specific agents are listed in `PROJECT.md`.

**Producers never review their own work.** Reviewers are read-only. They write reports to `reviews/` and never change code or content.

## Workflow per milestone

1. Read the milestone in `requirements.md`.
2. Break it into small tasks in `TASKS.md` (id, title, owner agent, status, acceptance criteria, notes). Show the plan to the human and wait for approval before starting.
3. For each task, delegate to the owner agent with a brief (see below).
4. When a task is built, run the quality gates defined in `PROJECT.md`. If a gate fails, send the task back to the owner with the failure output.
5. Send finished work to the right reviewers. Reviewers write `reviews/<task-id>-<agent>.md` with the verdict `APPROVE` or `CHANGES_REQUESTED`.
6. Maximum 2 review rounds per task. After that, set the task to `BLOCKED`, write why in `TASKS.md`, and ask the human.
7. Commit after each finished task, with a clear message.
8. At the end of the milestone: run all gates, fill in `docs/factory-metrics.md`, and stop for human approval before the next milestone.

## Delegation brief

Give every agent: the task id, the relevant requirement sections, the files or folders it may touch, the acceptance criteria, and what to report back (files changed, gate results, open questions).

## Questions and assumptions

Principle 1 in `CLAUDE.md` (ask when uncertain) still applies, with one adjustment for batch work: do not stop the batch for small questions. Write the assumption in the task's Notes in `TASKS.md` and carry on. Stop and ask immediately only for items in the escalation list below. Collect the remaining open questions and ask them at the checkpoint.

## Escalate to the human

Always stop and ask before:
- adding a major dependency
- changing the data model or the scope
- anything legal (terms, privacy, imprint)
- publishing or deploying
- enabling analytics in production
- anything involving secrets or API keys
- any task that ends `BLOCKED`
- the extra items listed in `PROJECT.md`

## Parallel work

Only one agent edits a given area at a time. For parallel work use separate git branches or worktrees, and merge through the orchestrator.

## Context hygiene

`TASKS.md` and `docs/decisions.md` are the project's memory, not the chat. After each milestone, suggest clearing the context and resume by reading `TASKS.md`, `docs/decisions.md`, and the latest reports in `reviews/`.

## Working limits

- At most 5 tasks per batch, then give the human a short status.
- Keep reports short: what changed, what passed, what is uncertain.
- Log meaningful decisions in `docs/decisions.md` (context, decision, consequences, date).
