# M1-16 and M1-17 UI and accessibility review (round 1)

Verdict: `CHANGES_REQUESTED`

One blocking finding, on the results page (M1-17). The exam page (M1-16) has only suggestions. Of these, 2 to 5 are the ones most worth fixing now.

## How reviewed

Headless Chromium already installed on this Mac, against the production build of the frozen copy, plus a read of the source.

- **Sizes:** both pages in TR and EN at 320x568, 375x667, 768x1024, 1280x800 and 667x375. Each size ran in one theme per language, so light and dark were both covered at every width. I looked at screenshots of a selection and measured the rest.
- **States:** start with and without a state; gen-001 (text), gen-021 (picture), gen-178 and gen-268 (longest in TR and EN), and the last question; results empty and with 0, 5, 17 and 33 mistakes, passed, failed and time over; history with 3 and 15 attempts.
- **Behavior at 375px:** start, answer, flag, next, jump, reload, language switch, both dialogs, Esc, finish, cancel, double click, a broken exam, and expiry on screen, behind an open dialog and while away.
- **Large text:** browser default font size at 200% (320, 375, 1280px), and spot checks at 125, 137 and 150%. Also forced colors.

## Blocking

1. `blocking`: `attempt-summary.tsx`, the list of numbers under the result. **With large text on a phone, the labels break into one letter per line and cannot be read.** `*:wrap-anywhere` with `grid-cols-[1fr_auto]` lets the date and state take all the width.
   - At 200% text, the label column is 0px wide at 320 and 375px, for the short state name Berlin too. "Cevaplanmayanlar" is then 768px high.
   - With Mecklenburg-Vorpommern it already happens at 150% text at 375px, and at 125% at 320px.
   - It is visible at normal text size too: at 375px "Cevaplanmayan / lar", at 320px "Not / answere / d".
   - Fix: one wrapping row per pair, so that a long value moves below its label.

     ```tsx
     <dl className="mt-4 max-w-md space-y-2">
       <div className="flex flex-wrap justify-between gap-x-4">
         <dt>...</dt>
         <dd className="min-w-0 font-bold">...</dd>
       </div>
     ```

     I tried this layout in the browser at 320 and 375px with 100, 125, 150 and 200% text, in both languages. All labels were whole words, with no new sideways scroll.

## Suggestions

2. `suggestion`: `exam-navigator.tsx`. **"Answered" uses the same check mark that means "correct" everywhere else in the app.** A first-time user can read a row of check marks as right answers. The legend explains it, but it sits below the grid. Fix: a filled dot for "answered", in the grid and in the legend. The flag stays.
3. `suggestion`: `exam-session.tsx`, finish dialog. It does not mention flagged questions, which is what someone wants to know at that moment. Fix: if there are any, add a line: "İşaretlediğin sorular: {{number}}." / "Flagged questions: {{number}}."
4. `suggestion`: `question-view.tsx`, hover on `AnswerOption`. After "Start" or "Next", the mouse pointer often rests on an answer, which then gets a thick black frame and looks chosen. Only the empty radio button says otherwise. Fix: for the radio version use `hover:border-ink` without the ring, so that the thick frame always means "chosen".
5. `suggestion`: `app.css`, timer bar. At 150% text at 375x780 the bar takes two rows (121px), and going back with Shift+Tab it covers 30px of a focused number or of "Finish exam". Part of the control stays visible. Fix: `scroll-padding-top: 5.5rem`. I tried it, and nothing was covered.
6. `suggestion`: `results.tsx`, history. It comes after all mistakes, and with 33 mistakes the page is about 5000px long at 375px. "See your earlier results" on the start screen leads to the top of this page, so the user must scroll past everything. Keep the order, but add a button below the two main buttons that moves focus to the history heading, like "All questions" in the exam: "Sınav geçmişine git" / "Go to exam history".
7. `suggestion`: `tr.json` and `en.json`, `results.failed`. "Geçemedin" / "Not passed" is clear and not rude, but it is hard next to a big red cross. Fix: "Bu sefer geçemedin" / "Not passed this time". In the history list the short form is better, so this needs a second key.
8. `suggestion`: `attempt-summary.tsx`, time over. The page changes by itself in the middle of a question, but the reason comes only after the result and score. Fix: put the `timeOver` sentence first, above "Passed" or "Not passed".
9. `suggestion`: `confirm-dialog.tsx`. At 200% text at 375x667 the dialog opens scrolled down to the focused button, and the question itself is out of view. Fix: put `tabIndex={-1}` and the first focus on the dialog heading. Enter then does nothing, which is just as safe. Not tried.
10. `suggestion`: `exam-navigator.tsx`, forced colors. The current question is marked only by bold and underline, and the legend shows an empty square that matches nothing. Fix: `forced-colors:outline-2` on the current number and on the legend square. Not tried.
11. `suggestion`: `exam-start.tsx`, `ready`. "Süre hemen başlar." / "The time starts at once." can sound as if the time is already running. Fix: "Süre, sınavı başlatınca işler." / "The time starts when you start the exam."

## Passed

- **Timer bar:** calm. No red, no blinking, and no change of style near the end. It is 53px high at normal text size and covered no heading and no focused control there, apart from the edge of one answer box at 768px whose radio button stayed visible. On low screens it is not sticky.
- **Spoken time:** the visible time is a `timer` without a live region. The status text appears only at 10, 5 and 1 minutes and disappears after 10 seconds. I watched the one at 10 minutes; the other two are from the code.
- **Selected answer without color:** a filled radio button plus a thicker frame. Clear in forced colors through the radio button.
- **No hints in the interface:** no feedback, explanation or color shows the right answer during the exam. Finding 2 is a possible misunderstanding, not a leak.
- **Finishing:** "All questions" in the bar brings the grid and "Finish exam" into view with one tap at 375x667. On question 33 the button takes the place of "Next". A double click on "Next" at question 32 does not open the dialog. Finishing always asks first, and focus starts on "Continue exam".
- **Dialogs:** 0 and many unanswered questions have fitting texts. Esc closes and returns focus to the button.
- **Flow for a first-time user:** the start screen says what happens, without a state it says what is missing, and Start is always in view on a phone.
- **German only, and only practice:** the start screen says that the real test is in German only. The results say that this is only practice and does not predict the real result. Both disclaimers are in the footer, and nothing looks like an official site.
- **Reload, language switch, expiry:** exam, place, answers and time survive. On expiry the results open with focus on the heading, also from an open dialog, and the attempt is saved once.
- **Results on a phone:** result first, then next steps, then mistakes. Closed items with the German question are the right choice: 5 mistakes are easy to scan, and an open item clearly shows the wrong and the correct answer.
- **Layout:** no sideways scroll at normal text size, no console errors on page load, all controls at least 44px high, and heading order is correct.
- **Language:** the Turkish uses "sen" throughout and reads naturally. "İşaretlemek" is used for flags only. Umlauts and Turkish characters are correct. No em dashes in the texts of these two pages.

## Not checked

- A real screen reader. What is spoken, including the time, is an expectation from the markup. Please try one exam with VoiceOver on an iPhone.
- Safari, Firefox, Windows and a physical phone. The sticky bars need a look in iOS Safari, whose toolbar changes the screen height.
- The text size settings of iOS and Android. A larger browser default font only imitates them.
- Pages offline, and blocked storage during an exam.
- Whether picture descriptions or translations give an answer away. That is content, not part of this review.
- A full 60 minute exam in real time. I moved `startedAt` instead.

# Round 2

Verdict: `APPROVE`

The blocking finding and suggestions 2 to 11 are resolved. No new findings that need a change.

Checked only what changed, in the same headless Chromium, against the new frozen build, in TR (light) and EN (dark). Forced colors in both themes.

- **Numbers under the result:** at 100, 125, 150 and 200% text, at 320 and 375px, with Mecklenburg-Vorpommern, every label is made of whole words. Long values move below their label. No new sideways scroll.
- **Navigator:** the filled dot no longer looks like "correct", and dot and flag are easy to tell apart, also together on the current question. The legend matches.
- **Finish dialog:** shows "İşaretlediğin sorular: 3." / "Flagged questions: 3." Focus starts on the heading, which is in view at all these text sizes. Enter does nothing there, the next Tab goes to "Continue exam", and Esc returns focus to "Finish exam". At 200% text the buttons are below the visible part of the dialog, which scrolls.
- **Hover:** only a slightly darker thin border. The thick frame now always means "chosen".
- **Timer bar:** going forward and back with Tab, it covered no focused control at 100 to 200% text at 320 and 375px, or at 768px with normal text.
- **History button:** moves focus to the history heading, which is in view. The list uses the short "Geçemedin" / "Not passed".
- **Texts:** "Bu sefer geçemedin", the time-over sentence above the result, and "Süre, sınavı başlatınca işler." read naturally in both languages. The start bar still fits at 320px, in two lines.
- **Forced colors:** the current question has a clearly thicker border, and the legend square matches it.
- **Note on `/test`:** "Bir sınavın devam ediyor." / "You have an exam in progress." is easy to see in the exam card at 320 and 375px. In EN I also checked that it is absent without an exam and disappears when the time runs out.

Minor, no change needed: at 320px with 200% text, the Turkish finish dialog can scroll sideways by 16px. This was already so in round 1.

Still not checked: a real screen reader (including how the dialog is read with focus on its heading), iOS Safari, Firefox, Windows, a physical phone, and the text size settings of iOS and Android.
