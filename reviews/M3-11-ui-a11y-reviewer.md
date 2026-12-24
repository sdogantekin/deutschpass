# M3-11: UI and accessibility review, round 1

**Verdict: APPROVE**

## How reviewed
Production build of the uncommitted work, Playwright (Chromium), clock fixed on Thursday 24 December. Home and `/b1` at TR 320 and 375 px (light), EN 320 px (light and dark), EN 375 px with 200% text. Selected screenshots looked at.

States: new; cards and lessons mixed; mixed with today still open; one lesson today; lessons only (2 days); a lesson on Monday, then a gap; cards only; a mixed streak that began in the week before.

## Results
- **Streak and week agree** in every state, on both pages. Mixed Monday to Thursday: 4 marks, "4 gün üst üste". A streak across the week border (Saturday to Wednesday): 5 days, 3 marks in this week. After a gap the flame is hidden and the mark of Monday stays.
- **Visible and screen reader texts fit together**: "4 gün üst üste" / "Üst üste 4 gün çalıştın", "4 days in a row" / "You practiced 4 days in a row"; for one day "1 gün" / "1 gün çalıştın", "1 day" / "You practiced on 1 day". Nothing speaks of cards only any more. Days read as "Salı, çalıştın" / "Tuesday, practiced"; today while open reads only "Perşembe, bugün" / "Thursday, today".
- **Layout as before**: no sideways scrolling, also with 200% text. The first heading on `/b1` is at the same height as in M3-08 (263 px at 375 px TR). On home, users with lessons only now see the week above the dark box, as intended. New users see no week on home, as before.
- axe: no findings in any run. Marks differ by check, dot and empty circle, not by color alone.

## Findings
No blocking findings.

- `suggestion` (optional, `week.open`): TR says "boş", EN "not practiced". Both are correct; "çalışmadın" would be the exact counterpart. For days still to come (Friday to Sunday), "boş" is the better word, so I would leave TR as it is.

## Not tested
Real iPhone and Safari, Firefox, a real screen reader (texts were read from the page). 768 and 1280 px were not repeated.
