# M1 checkpoint 2: UI and exam mode

Written by the orchestrator, 2026-12-23. For the human to approve.

## Result

All five modes work in Turkish and English: study, practice, review, exam simulation, and results with progress. All 22 tasks are done, none is blocked. Preview: https://deutschpass-j5uv1ij30-yoshi-f34b.vercel.app

Gates: `lint`, `test` (654 tests), `validate:content`, and `build` pass.

## Requirements 4.4

| Criterion | Met | Evidence |
|---|---|---|
| All 460 questions load, and a state switch changes the state questions immediately | Yes | `validate:content`, `tests/journeys/` |
| An exam always has 33 questions, 30 general and 3 of the state, no duplicates | Yes | 300 random exams for each of the 16 states |
| Scoring and the pass threshold are covered by unit tests | Yes | Tests at 16 and 17 correct answers |
| Everything works offline after the first load | Not yet | Moved to M4 with the plan (P5). An exam can already be finished offline. |

## Known limits

- On slow 4G the first question appears after 2.5 seconds, in a simulation. The goal is 2 seconds. On normal 4G it takes 0.9 seconds.
- Translations and explanations are all `draft`. The app says so.
- Not tested: Safari itself, iPhone, Firefox, a real screen reader.
- At 320px with 200% text, pages scroll 4 to 5px sideways because of the header.
- Two rare cases are accepted: D22 (reload if loading in advance fails) and D27 (an event sent again when storage is full).

## Questions for the human

1. Should the place in study mode survive a reload? This adds a field to the saved progress (data model). Recommended: yes.
2. May the state code be sent with analytics once they are on (M4)? It says which state someone chose, and nothing else about the person.
3. Is it fine that study mode sends no event? Then we do not see how much it is used.

## To try on an iPhone, on the preview

- Double tap on "Next": it must not answer the next question.
- Practice: the bar with the Start button together with the Safari toolbar.
- The state select.
- One answer with VoiceOver: is the feedback read out?
- Start an exam, switch on airplane mode, finish it: the results must open.
