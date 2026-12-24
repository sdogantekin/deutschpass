# M2c-05 UI and accessibility review, round 1

Verdict: `APPROVE`

## How I reviewed

Build of the worktree in my own copy, with Playwright (Chromium) and axe.

- Five cards in the running app (TR): gesundheit-004, einkaufen-016, wohnen-036, bildung-019 (three marks), behoerden-009 (long phrase). 320, 375 and 1280 px, light and dark at 320 and 375 px, 200% page text, forced colors light and dark.
- All 360 example sentences measured inside the card at 320 and 375 px, with 100% and 200% text.
- Bold against the soft background: judged on the developer's comparison (`m2c05-ui/sheet.png`) and the theme colors.

Not tested: a real iPhone or Safari, Firefox, a real screen reader (I read the accessibility tree), English pages (the German example is the same there). I did not run lint or the tests.

## Bold or soft background

**Bold only is the better choice. Keep D44.**

- The bold word is found at once in light and dark. It repeats the look of the bold word at the top, so the eye connects the two.
- The background adds little: its contrast to the card is only 1.32 in light and 1.37 in dark. In dark mode it is hardly visible. In the comparison the bold does the work.
- With separated verbs the background makes two small boxes that look like buttons or keys. Bold keeps the sentence calm.
- Forced colors remove such a background. Bold stays.

The human saw a background in the approved mockup, so tell them about the change in one sentence.

## Findings

No `blocking` findings.

1. `suggestion` **Long words at 200% text break without a hyphen**, for example "Vorstellungsges / präch" (arbeit-004). This happened before too, but bold is wider: 13 marked words instead of 6 at 375 px, 67 instead of 39 at 320 px. At 100% no word breaks. `hyphens-auto` on the example, as on the other German text of the card, gives correct hyphens, but then 35 marked words are also split at 320 px with normal text. I would leave it as it is; whole words at normal size matter more.

## Checks

- **Bold enough:** weight 700 against 400, same text color. Contrast to the card is 16.4 in light and 13.6 in dark. Clear at 320 px, with 200% text, and in forced colors.
- **Separated verbs:** "tut ... weh" and "gebe ... aus" show both parts in bold, also on different lines. "schließt ... Ausbildung ... ab" works with three marks.
- **Phrases:** "wohnen zur Miete" is one bold group, although the front says "zur Miete wohnen". This helps, because it shows the real word order.
- **Line breaks inside a mark:** at 100% this happens only between the words of a phrase (6 cards at 320 px, 4 at 375 px). It looks normal, and no space or punctuation is lost.
- **Layout:** no sentence overflows. Bold adds a line on 11 of 360 cards at 320 px and 6 at 375 px. The 4 px sideways scroll at 320 px with 200% text is the known one from the header.
- **Screen reader:** the accessibility tree has each example as one plain sentence, without brackets or extra roles. The bold itself is not announced, which is fine, because the word is the heading of the card.
- **Not a link:** no underline, no link color.
- **Front:** no example and no brackets.
- axe found nothing on the five cards at 100% text.
