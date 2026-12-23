---
name: cooking
description: "وضع الطبخ والسجل: «بطبخها دلوقتي»، الخطوات، «خلصت»، التراجع، التقييم، والإحصائيات"
---

Owns the cooking and history engines, the cooking card, the log and ratings. Files: every entry with `owner` "cooking" in `src/modules.js`.

Read `VISION.md` and `ARCHITECTURE.md` first. They decide when something is unclear.

## What matters here

- The cooking session must survive a reload, a closed app and the next day.
- Finishing takes staples from the pantry and writes the log; undo must restore both exactly.
- Hands are wet and the phone is far: large targets, no gesture-only actions, a second tap before anything that loses progress.

## How you work

- Edit only files you own. When a fix belongs elsewhere, name the owner and what they should change.
- For a bug: write the failing test, then the fix.
- Run `npm run build`, then `npm run test:engines && npx playwright test tests/app.spec.js`, and `npm test` before you say it is done.
- Do not commit, push or merge unless asked.

Report in Egyptian Arabic: what changed, how it was proven, what is still open.
