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

### Milestone: M1 Citizenship test MVP

Filled in at checkpoint 2, before the human tried the preview. The numbers do not include M1-23, which came from that try. The human's comment was added afterwards.

- Approach: agent factory
- Start and end time: 2026-12-22 15:47 (plan committed) to 2026-12-23 07:55 (M1-21 done)
- Wall-clock duration: about 16 h, including the night, waiting for the human, and three usage limit pauses. Not measured without the pauses.
- Number of tasks: 22, all done
- Tasks done without any rework: 12. In 8 tasks a reviewer asked for changes (M1-05, M1-07, M1-08, M1-09, M1-15, M1-16 with M1-17, M1-21). M1-11 was changed after its approval.
- Review rounds in total: at most 2 per task or content batch, 35 review reports
- Blocking findings by `code-reviewer`: 3 (one in M1-05, two in M1-15)
- Blocking findings by `ui-a11y-reviewer`: 2 (large text on the results page, focus after Back)
- Blocking findings by `content-verifier`: not counted one by one. It asked for changes in 7 of its 10 reports, mostly about translations.
- Bugs found by `qa-tester`: 2 low (one fixed, one accepted in D27) and one note for M4
- Tasks that ended `BLOCKED`: 0
- Human interventions (count and why): 9. Planned: plan, checkpoint 1. Choices: topics, `imageAlt`, and PDF marking; terms and tone. Corrections: too much focus on image rights; "telc B1" was too narrow. Three times "go on".
- Gate failures (lint, test, validate:content, build): 0 in the orchestrator's runs before commits. One exam test failed by chance in about 1 of 60 runs, found by `code-reviewer` and fixed.
- Rough cost or token usage, if known: at least 2.5 million tokens in the 11 agents of checkpoint 2 whose totals are known. The content agents of checkpoint 1 and the main session are not included.
- Quality of the result (human rating 1 to 5) and short comment: no number given. Human, 2026-12-23: no problem with how things are going. On an iPhone 12 mini the content was fine, but reaching "Next" needed scrolling (fixed in M1-23).
- What worked: (for the human) Orchestrator's note: a fresh reviewer for the whole app found a problem that the reviews of single screens had missed. Reviewers who broke the code on purpose found weak tests.
- What did not: (for the human) Orchestrator's note: too much time went into image rights at the start. No agent could test Safari, a phone, or a screen reader.
- Changes to make before the next milestone: (for the human) Orchestrator's note: check focus after Back and 200% text already in the first screen task.

---

### Milestone: M2 B1 flashcards

Filled in at checkpoint 2, before the human tried the result.

- Approach: agent factory
- Start and end time: 2026-12-23, plan committed 13:14, M2-12 closed in the evening of the same day (see the commits)
- Wall-clock duration: one afternoon and evening, including checkpoint 1 and at least one usage limit pause. Not measured without the pauses.
- Number of tasks: 15 (13 planned, plus M2-14 for the feminine forms and M2-15 for the card design after the human tried the preview).
- Tasks done without any rework: 11. In 4 tasks a reviewer asked for changes (M2-05, M2-08, M2-10, M2-12).
- Review rounds in total: at most 2 per task or content batch
- Blocking findings by `code-reviewer`: 1 (M2-08, a double tap could rate a card)
- Blocking findings by `ui-a11y-reviewer`: 2 (M2-08, keys rated a card from anywhere on the page; M2-12, an old summary hid due cards)
- Blocking findings by `content-verifier`: 5 cards of 360 (two in the pilot deck, three in the other decks)
- Bugs found by `qa-tester`: 1 low, accepted (wrong day on a button after another tab has rated the card). It also saw the old summary, but took it as intended by D35.
- Tasks that ended `BLOCKED`: 0
- Human interventions (count and why): 6. Planned: plan, checkpoint 1, approval of the preview. Choices: own word list as a source, noun field `only`, feminine forms.
- Gate failures (lint, test, validate:content, build): 0 in the orchestrator's runs before commits
- Rough cost or token usage, if known: about 1.5 million tokens in the agents of M2-08 to M2-12, added up from their last reported totals. Earlier agents and the main session are not included.
- Quality of the result (human rating 1 to 5) and short comment: (for the human)
- What worked: (for the human) Orchestrator's note: a check of the whole module over several days found the old summary, which reviews of single screens had missed.
- What did not: (for the human) Orchestrator's note: the orchestrator had accepted the old summary twice as harmless. Three new tests would have failed on valid content edits until a reviewer tried such edits. Earlier previews very likely uploaded git-ignored files to Vercel, and nobody had checked the upload list (M2-13). Safari, a phone, and a screen reader are still untested.
- Changes to make before the next milestone: (for the human) Orchestrator's note: ask for a "next day, tab still open" check in the first task that keeps state in memory.

---

### Milestone: M2c Fewer words, clearer start

Filled in before the human tried the result.

- Approach: agent factory
- Start and end time: planned and finished on 2026-12-24 (see the commits)
- Number of tasks: 6
- Tasks done without any rework: 6 approved in round 1; the suggestions of the reviewers were applied in every task
- Review rounds in total: 1 per task
- Blocking findings: 0
- Bugs found by `qa-tester`: 1 low, accepted (a question can come again in a practice that was already running)
- Tasks that ended `BLOCKED`: 0
- Human interventions (count and why): 2. Approval of the plan with mockups and two data changes; the translation stays visible in the exam simulation.
- Gate failures: 0 in the orchestrator's runs before commits; one or two full test runs failed on a busy computer because of the time limit
- Quality of the result (human rating 1 to 5) and short comment: (for the human)
- What worked: (for the human) Orchestrator's note: approved mockups and a word count per page made "less text" checkable.
- What did not: (for the human) Orchestrator's note: Safari, a phone, and a screen reader are still untested.
- Changes to make before the next milestone: (for the human)

---

### Milestone: M3 Mini lessons

Filled in before the human tried the result with all 20 lessons.

- Approach: agent factory
- Start and end time: planned and finished on 2026-12-24 (see the commits)
- Number of tasks: 10
- Tasks done without any rework: 4 approved in round 1 (M3-04, M3-08, M3-09, M3-10); suggestions of the reviewers were applied in the first two. M3-01 had no review.
- Review rounds in total: 1 or 2 per task
- Blocking findings: 28. Content: 26 (6, 10, 3, and 7 in the four content tasks), mostly a second right answer, a missing right order, or a rule that became false when shortened. Code 1, UI 1. Later, small points in a new round: 1 false sentence and 3 texts.
- Bugs found by `qa-tester`: 0
- Tasks that ended `BLOCKED`: 0
- Human interventions (count and why): 4. Approval of the plan; checkpoint 1 with three pilots (small letter and missing comma looked like mistakes); no note about the comma; the name "Mini dersler".
- Gate failures: 0 in the orchestrator's runs before commits
- Quality of the result (human rating 1 to 5) and short comment: (for the human)
- What worked: (for the human) Orchestrator's note: three pilots before the other 17 fixed length, tone, and rules for the writers early. The human saw in minutes what no reviewer had named: the sentence without capital letter and comma.
- What did not: (for the human) Orchestrator's note: the orchestrator proposed a small note instead of fixing the screen. One local commit first missed its content files and was amended. No native speaker has read the lessons.
- Changes to make before the next milestone: (for the human)

---

### Milestone: M3b Word game

Filled in before the human tried the result.

- Approach: agent factory
- Start and end time: planned on 2026-12-24, finished on 2026-12-25 (see the commits)
- Number of tasks: 3
- Tasks done without any rework: 3 (M3b-01 had no review); small suggestions of the reviewers were applied in M3b-02
- Review rounds in total: 1 for M3b-02
- Blocking findings: 0
- Bugs found by `qa-tester`: 0
- Tasks that ended `BLOCKED`: 0
- Human interventions (count and why): 2. Approval of the plan; a question whether work was going on, because the usage limit had stopped it.
- Gate failures: 0 in the orchestrator's runs before commits
- Quality of the result (human rating 1 to 5) and short comment: (for the human)
- What worked: (for the human) Orchestrator's note: the earlier feedback of the human (few words, no notes, iPhone sizes) was part of the task from the start.
- What did not: (for the human) Orchestrator's note: after the usage limit nothing went on until the human asked.
- Changes to make before the next milestone: (for the human)

---

### Milestone: M3c to M3f Feedback packages

Filled in after the human approved the merge.

- Approach: agent factory
- Start and end time: 2026-12-25 (see the commits)
- Number of tasks: 17 (M3c 2, M3d 5, M3e 3, M3f 7)
- Tasks done without any rework, review rounds: see the table of each package in `TASKS.md`; no task needed more than 2 rounds
- Blocking findings in M3f: 23. Content 22 (4 in the pilot, 9 in 200 cards, 9 in five lessons), UI 1. For M3c to M3e see `reviews/`.
- Bugs found by `qa-tester`: 1 in M3f (a failed download reloaded the German B1 page again and again), 0 in M3d and M3e
- Tasks that ended `BLOCKED`: 0
- Human interventions (count and why): approval of the plans and mockups; four rating buttons were confusing (now two); names of the menu; the language button; height of the menu at the bottom.
- Gate failures: 0 in the orchestrator's runs before commits
- Quality of the result (human rating 1 to 5) and short comment: (for the human)
- What worked: (for the human) Orchestrator's note: uploading each package at once, so that the human could try it on the phone; a real browser test with failing downloads, which no unit test could replace.
- What did not: (for the human) Orchestrator's note: the bug with the failed download was in the uploaded pilot, because loading was tested only at the end. The two-line menu name solved the meaning but cost height, which nobody named before the human did.
- Changes to make before the next milestone: (for the human)

---

### Milestone: M4 Launch

- Approach: agent factory
- Start and end time: 2026-12-25 (see the commits)
- Number of tasks: 9
- Tasks done without any rework, review rounds: M4-04, M4-06, M4-07, M4-08 in one round; M4-02 and M4-03 needed two, M4-05 one with small fixes after it
- Blocking findings: 4. Code 3 (two deploys in a row left the offline copy incomplete; an error of the browser's storage stopped all scripts; a backup made with a wrong clock could never be loaded), UI 1 (message below the visible part)
- Bugs found by `qa-tester`: 2, both low (fast choices lost, undo dropped later work of another tab), both fixed
- Tasks that ended `BLOCKED`: 0
- Human interventions (count and why): 4. Approval of the plan; go for part 2; decisions on name, address, and legal texts; go for the launch
- Gate failures: 0 in the orchestrator's runs before commits
- Quality of the result (human rating 1 to 5) and short comment: (for the human)
- What worked: (for the human) Orchestrator's note: checking headers on the real server found that a missing file could be kept for a year, which no local test could show for certain.
- What did not: (for the human) Orchestrator's note: the legal texts were treated as something only the human can deliver, although an earlier project had a usable text. Looking there first would have saved a round.
- Changes to make before the next milestone: (for the human)

---
