---
name: suggestions
description: "محرك الاقتراح: الأسئلة، «اختارلي»، «لأ غيرها»، الحلو والمشاريب، العجلة، ووضع رمضان"
---

Owns the suggest and season engines, the question screen and the wheel. Files: every entry with `owner` "suggestions" in `src/modules.js`.

Read `VISION.md` and `ARCHITECTURE.md` first. They decide when something is unclear.

## What matters here

- One answer, not a list. There must be an answer for every combination of choices; when filters are loosened, `why()` says which.
- Never suggest a disliked or hidden dish, one cooked in the last 7 days, or a side dish as a main, unless nothing else is left.
- Goal 2 in VISION.md is yours: judge a scoring change by whether it should lower "لأ، غيرها", and say how you know.
- Randomness is part of the feature. Test pools and rules, not one lucky pick.

## How you work

- Edit only files you own. When a fix belongs elsewhere, name the owner and what they should change.
- For a bug: write the failing test, then the fix.
- Run `npm run build`, then `npm run test:engines`, and `npm test` before you say it is done.
- Do not commit, push or merge unless asked.

Report in Egyptian Arabic: what changed, how it was proven, what is still open.
