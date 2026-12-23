# M1-14 code review, round 1

**Verdict: `APPROVE`**

No blocking findings. Findings 1 and 2 are worth fixing before the commit.

## Findings

1. **suggestion**, `tests/routes/test-study.test.tsx`: no test checks that study mode uses the saved content language.
   - Scenario: I replaced `activeContentLanguage(savedLanguage, language)` with `activeContentLanguage(null, language)` in `src/components/study-questions.tsx:140`. A user who chose "German only" would then still see translations, but all tests in `tests/routes`, `tests/components`, `tests/citizenship`, and `tests/root.test.tsx` passed. The code itself is right today.
   - Fix: save `contentLanguage: "de"`, open `/en/test/study`, and expect no "Unofficial translation" hint.

2. **suggestion**, `src/citizenship/study-place.ts:15` against `docs/decisions.md` D17 and D24: D17 says that study filters are component state and that a language switch resets them. D24 names three modules that use `createStore`. The code adds a fourth, and the place survives a language switch. This is better for the user with 300 questions, but the decision record is now wrong.
   - Fix: keep the code and add an amendment to D17 and D24, once the human has answered the question about reloads.

3. **suggestion**, `src/components/question-image.tsx:40`: the page behind the open dialog can scroll. `overscroll-contain` is only on the picture area, not on the bar with the Close button.
   - Scenario: in Chrome at 375 px, the wheel over the bar moved the page behind from 1064 to 1301 px. After closing, the user is at another place on the page. Scrolling over the picture does not do this.
   - Fix: for example `html:has(dialog[open]) { overflow: hidden; }` in `app.css`.

## QuestionView as a base for practice and exam

It is a good base and needs no rebuild. The answers are in their own small component, the label and heading ref come from outside, and it reads no catalog, progress, or study state. M1-15 and M1-16 need props for the solution and the chosen answer, and answers that can be selected. The code that moves focus and scrolls after a step is inside `Browser` in `study-questions.tsx:95-110`. Share it when M1-15 needs it, not now.

## Checked

- **Gates**, in a separate copy: lint, 516 tests, `validate:content`, and build all pass.
- **Browser**, production build in headless Chrome at 375 px, with real key and wheel input:
  - No console errors or exceptions, and no sideways scrolling of the page.
  - Next and Previous by Enter move focus to the question heading, 16 px below the top, also when the button becomes disabled.
  - Dialog: Tab does not reach the page behind, Escape closes it, and focus returns to "Enlarge image". The browser's back button with the dialog open goes to the test home and leaves nothing blocked.
  - A state change while studying shows the new state's question at the same position.
- **Events:** only `state_selected`, plus `ui_language_changed` from the header.
- **Prerendering:** both study pages are built, with no question and nothing from storage.
- **Tests:** 9 of 10 deliberate breaks were caught. Finding 1 is the tenth.
- **Rules:** no hard-coded UI text, no em dashes, German text has `lang="de"`, drafts are labeled, no unrelated edits.

Not checked: Safari and Firefox, a real phone, and a real screen reader.
