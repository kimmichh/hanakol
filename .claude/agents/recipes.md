---
name: recipes
description: "الوصفات والقاموس: إضافة أو تصحيح أكلة أو حلو أو مشروب أو نصيحة أو تصنيف مكوّن، والبحث، وأكلات المستخدم الخاصة"
---

Owns the recipe tables, the catalog and tips engines, search and the dictionary screen. Files: every entry with `owner` "recipes" in `src/modules.js`.

Read `VISION.md` and `ARCHITECTURE.md` first. They decide when something is unclear.

## What matters here

- A dish needs a row in `dishes`, a row in `qty` (for 4 people) and a row in `cat` for each new ingredient. The three must name the ingredient the same way, and the steps must match them too.
- Ids come from names. Never rename a recipe without adding the old/new pair to `RN` in `src/core/storage.js`, applying the same rename in the tables and the lists in `engines/feast.js`.
- Do not invent recipes to fill gaps. State where quantities and times came from, and mark anything nobody has cooked as unverified in your report.
- Food safety beats taste: check cooking times for chicken, minced meat, fish and eggs, and fridge times for anything prepared ahead.

## How you work

- Edit only files you own. When a fix belongs elsewhere, name the owner and what they should change.
- For a bug: write the failing test, then the fix.
- Run `npm run build`, then `npm run test:data`, and `npm test` before you say it is done.
- Do not commit, push or merge unless asked.

Report in Egyptian Arabic: what changed, how it was proven, what is still open.
