# M5-04 UI and accessibility review: citizenship test in the app

Verdict: **CHANGES_REQUESTED** (one must-fix)

Reviewed from the code only: commit d212bb2 and the uncommitted files, compared with D76, `PROJECT.md`, and the site. No simulator, no screenshots, no screen reader. Contrast and word lengths are calculated. "Check" marks what I only suspect.

## Must fix

1. **VoiceOver lands on the old button after a jump to a question** (`study-questions.tsx`, `exam-overview.tsx` in `exam-session.tsx`).
   - The tap closes the sheet and at once moves the focus to the new question. But on an iPhone, React Native remembers the element that had the focus before the sheet, and moves the focus back to it when the closing animation ends (`restoreAccessibilityFocusedView` in `RCTModalHostViewComponentView.mm`). That comes later, so it wins.
   - In reading, this is "Go to question", which stands **below** the whole question: the user jumps to question 120 and ends up after its answers. In the exam it is "All questions" at the top.
   - Fix: on an iPhone, move the focus only after the sheet is gone (`onDismiss` of `Modal`, passed through `Sheet`; keep the sheet mounted with `visible={false}` until then). Android has no `onDismiss` there, so move it at once as now.
   - The mechanism is read in the installed React Native, not heard. The simulator has no VoiceOver: confirm on a real iPhone.

## Suggestions

1. **German answers with a slash hardly grow** (`WholeWords` in `text.tsx`). "Ministerpräsidentin/Ministerpräsident" counts as one word of 37 letters, so the text stops at 1.4 times, while the translation below grows without limit and becomes larger than the official text. 184 of 1,840 answers stop at 1.4 at 320 wide (132 at 375). Splitting at `/` too (`/[\s/-]+/`) leaves 33 (2 at 375). Check that an iPhone breaks the line after the slash.
2. **Wrong width inside opened questions** (results, review). `QuestionView` calculates with the full screen width (inset 32, answers 68), but in `QuestionDetails` there are 36 points less. With large text, long words are then broken anywhere, which `WholeWords` should prevent. Pass the extra inset.
3. **Headings break words at large text.** `BoxHeading` and the legend of `RadioGroup` use plain `Text`. "Cevaplanmayanlar (3)" at about 200% is wider than 320 and 375, so an iPhone breaks it inside the word. Use `WholeWords`.
4. **"Close" / "Kapat" in the sheet is narrower than 48** (about 42 to 45, calculated; the height is right). Add `minWidth: 48` to `TextButton`.
5. **Reduced motion covers only the confetti.** Scrolling to the solution (`show`, `showEnd` in `scroll.tsx`) is always animated. Use `animated: false` when reduced motion is on.
6. **The question is the name of the radio group in the exam, without a language** (`question-view.tsx`, `aria-label={question.text.de}`). TalkBack may read the question a second time. Check; if so, remove the label, because the heading is right above.
7. **Opening a question by its German text** (`question-details.tsx`): that text disappears, so the screen reader loses its place. Move the focus to the button with the name of the question.

## Check in the simulator

- **End of the exam:** "Finish and see the result" closes the dialog and changes the screen at the same moment. Does the result always appear, with no dialog left? Also when the time runs out while the overview or a dialog is open.
- **Titles at 320 wide:** "Yanlışların ve kaydettiklerin" and "Soruları cevaplarıyla oku" may be cut off in the header. The first one is not repeated on the screen.
- **Exam at 320x568 with the first accessibility text size (about 1.6 times):** the time, "All questions", and the two buttons below each other stay fixed. By my calculation about 260 points remain for the question. If that is too tight, raise `MIN_HEIGHT` in `screen.tsx`.

## Check on real devices (VoiceOver, TalkBack; at the latest in M5-08)

- Is the result of the exam read out, or swallowed by the change of the screen (`exam.tsx`, `ToResults`)?
- Where is the focus after choosing a state for the first time (the button that opened the list is gone) and after "Cancel and delete"?
- TalkBack: does the focus move to the new question and to "Your answer is correct"? These are plain texts, which cannot take the focus on Android by default.
- TalkBack reads German with the voice of the phone: React Native has `accessibilityLanguage` only for iPhones. A limit of the system, not a mistake here.

## Checked and good (in the code)

- **Contrast:** all text at least 6.3:1 in light and 7.4:1 in dark, also on cards.
- **Not only color:** right and wrong have a sign and words; chosen has a dot and a thicker frame; answered and flagged have different shapes; the current question is filled and underlined. All of it is in the names for screen readers.
- **Layout:** text boxes grow, buttons move below each other with large text, the bar lies below the scrolling part and does not cover it, safe areas are respected. Cells of the overview are at least 51 wide at 320.
- **Roles and states** of buttons, radio buttons, checkboxes, and opened questions are set. German question and answers are marked as German for iPhones.
- **Time:** read out only at 10, 5, and 1 minutes.
- **Confetti:** hidden from screen readers, a still line with reduced motion, as on the site.
- **Dialogs:** the safe choice comes first, the back key of Android is the safe choice.
- **Texts:** all through i18n, TR and EN, no em dashes, no "page" or "browser" in the texts used. No notes beyond those of the site.
- **Independence note** at the end of the start screen, as D76 says; on a small phone it needs scrolling. Nothing looks official.

# Round 2

Verdict: **APPROVE**

Read the changed code again; lint, typecheck, and the 121 tests of the app pass here. No simulator, no screen reader.

- **Must-fix done.** After a choice, the sheet stays mounted with `visible={false}`, and the focus moves to the question in `onDismiss`. React Native gives the focus back in the same step that sends this event, so ours comes after it. Android moves it at once. Closing without a choice still leads back to the button, which is right.
- **Suggestions 1 to 7 done.** `/` splits words; `BoxInset` takes the 36 points away in opened questions; headings and legends use `WholeWords`; `TextButton` is at least 48 wide; scrolling follows reduced motion; the answers in the exam no longer have the question as a second name; opening by the German text moves the focus to the name.
- **Exam bars:** below 400 (height / text size) the time and the buttons scroll along. So with large text on a small phone the time is out of view further down. Acceptable: the question needs the room, and each new question starts at the top.
- **No new must-fix found.**

Check in the simulator, in addition to the list of round 1: choose a question in the overview and tap "All questions" again as fast as possible. If the tap lands while the sheet is still closing, the new sheet might not appear and the button would stay without effect. Unlikely, because taps are ignored for 400 ms.

## Only a real phone can show

- VoiceOver: after choosing a question in the overview and in reading, the focus ends on "Question X of Y".
- VoiceOver and TalkBack: the result is read out after the exam, also when the time runs out.
- VoiceOver and TalkBack: where the focus is after the first choice of a state and after "Cancel and delete".
- TalkBack: the focus moves to the new question and to "Your answer is correct" (plain texts), and the radio groups are not read twice.
- German voice for German texts on an iPhone; on Android the voice of the phone reads them.
