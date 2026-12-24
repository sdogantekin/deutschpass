# M3-10: UI and accessibility review, round 1

**Verdict: APPROVE**, no blocking finding.

## How I reviewed

Fresh build of the uncommitted work, in my own copy, Playwright (Chromium), TR. "Satzbau" 5 and 2, "Vergangenheit" 4, "Konjunktiv II" 4, and also "Modalverben" 2, "Zukunft" 5 and "Sprechen" 4. In each I built every right order and one completely wrong one, and measured after every word. 320 x 568 light, 375 x 629 dark, 200% text at 375px light and 320px dark. axe with the full sentence and after the answer: no findings. The words were placed by script, on "Satzbau" 5 also with the keyboard. Not tested: a real iPhone or Safari, Firefox, a real screen reader.

## Result

- **It looks right without a note.** "Wenn | der Bus | nicht kommt, | nehme | ich | ein Taxi." reads like a normal sentence. The comma belongs to the word before it, as in print.
- **Place of the comma:** right in all right orders, also with two commas ("Ich | nehme, | wenn | der Bus | nicht kommt, | ein Taxi."). It appears as soon as the second of the two neighbours is placed. The completely wrong orders got no comma.
- **Readable:** same size and color as the word, 9px away from the frame of the tile. At the end of a line it stays inside the tile ("wärmer wäre," at 375px, "draußen essen," in the second order).
- **200% text:** if a part breaks into two lines, the comma stays at its last word ("nicht / kommt,").
- **No jump at normal text size:** at 320 and 375px no placed word moved, and the box and the words below kept their place, in all orders.
- **Keyboard:** the focus goes on as before. The status says the capital letter ("Ich: 1. yere kondu"). If the first word is taken back, the next one gets the capital letter ("Nehme ein Taxi, wenn"), and the focus is on the word in the list.

## Optional

1. **With 200% text, the box can still grow by up to one row** (32 to 112px) when the fifth word is placed, on "Vergangenheit" 4, "Konjunktiv II" 4, "Modalverben" 2 and "Satzbau" 5. The hidden words that keep the height stand in alphabetical order and break into lines differently. It does not come from the comma, and nothing is lost. I would leave it.
2. **Screen readers do not get the comma** in the name of a tile (`aria-hidden`), because it is only decoration there. That is fine: after the answer, the right sentence is read with its commas.
