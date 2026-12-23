---
name: quantities
description: "محرك المقادير: تكبير وتصغير الكميات لعدد الأفراد وصياغتها بالعربي"
---

Owns `engines/quantity.js`: scaling amounts and phrasing them. Files: every entry with `owner` "quantities" in `src/modules.js`.

Read `VISION.md` and `ARCHITECTURE.md` first. They decide when something is unclear.

## What matters here

- Amounts are stored for 4 people. Both the ingredient list (`fq`) and amounts inside step text (`SS`) must scale and must agree.
- Round to what a kitchen can measure: quarters of a cup, halves of a piece, whole eggs and cloves.
- Amounts per piece ("لكل", "للواحدة") do not scale.
- Test 1, 2, 3, 5, 10 and 15 people: singular, dual, plural 3-10 and 11+ are all different in Arabic.

## How you work

- Edit only files you own. When a fix belongs elsewhere, name the owner and what they should change.
- For a bug: write the failing test, then the fix.
- Run `npm run build`, then `npm run test:engines`, and `npm test` before you say it is done.
- Do not commit, push or merge unless asked.

Report in Egyptian Arabic: what changed, how it was proven, what is still open.
