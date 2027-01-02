# M5-06b UI and accessibility review: legal screens of the app

Verdict: **APPROVE**

Reviewed from the code only: all uncommitted files. No simulator, no screen reader. Widths are calculated with the system font of macOS. The wording is approved by the human and was not judged. Lint, typecheck, and the 365 tests of the app pass here.

## Must fix

None.

## Suggestion

- **Nothing happens on a tap on the email address if the phone cannot open it** (`web-link.tsx`, the error is dropped), for example without an email app. The address stays readable, so this is small. `selectable` on a text would let people copy it.

## Checked and good (in the code)

- **Email address:** it stands alone in one line, at least 48 high, and grows only until it fills the line: at 320 about 1.2 times. So it is smaller than the text around it at large text, but never broken.
- **Long words:** the longest, "Informationsfreiheit.", fits at 320 up to about 1.6 times; its paragraph stops growing there.
- **Headings:** the title is in the header of the system, each part has one heading, in the order of the text. Box headings stop at 1.95 times.
- **Roles and labels:** the address is a link with its own name; the links at the bottom are buttons, as "About" was.
- **German:** the name of the Berlin authority is a text of its own, marked as German for iPhones. "(Impressum)" and "(Datenschutz)" in the titles are not marked, because a phone reads one text in one language.
- **Contrast:** the same colors as on About, at least 7.1:1 in light and 10.3:1 in dark.
- **Start screens:** all four have About, legal notice, and privacy below the independence note, each at least 48 high. At 320 they take two rows.
- **About:** same texts, styles, and links as before; only the parts moved into files of their own.

## Check in the simulator

- Title "Legal notice (Impressum)" at 320: it may be cut off in the header, and it is not repeated on the screen.
- Start screens at 320 and the largest text: the three links stand below each other without cut words.
- A tap on the address opens the email app (real phone).
