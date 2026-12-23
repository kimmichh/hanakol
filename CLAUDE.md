# هناكل ايه انهاردة

Arabic (Egyptian) RTL meal-suggestion PWA. Vanilla JS, no framework, no backend, no build step: the root files are what gets published.

## Rules

- Run `npm test` before every commit. A bug fix comes with a test that failed before it.
- Work on a branch, never directly on `main`.
- Never lose user data. Everything lives in `localStorage` under `hnakl.*`; a change of shape needs a migration, and old backup files must still import.
- Recipe ids are derived from names (`b:` dish, `s:` sweet, `k:` drink + name). **Renaming a recipe orphans favourites, history and ratings**: add the old/new pair to `RN` in `index.html` until stable ids land.
- Text from the user or a backup goes through `esc()` before `innerHTML`.
- When the file list in `CORE` or the caching logic in `sw.js` changes, bump the cache name `C`.
- No runtime dependencies. Dev dependencies only for tests.

## Copy

- Egyptian colloquial, short and warm. Write in the feminine; `M()`/`mascify` turn it masculine through the `GM` word map, so every new feminine word needs an entry there.
- Digits shown to the user are Arabic-Indic (`AD(n)`).

## Data tables (in `index.html`, `<script type="text/plain">`)

Fields split by `|`, ingredients by `، `, steps and quantities by `؛ `.

| id | Fields |
|---|---|
| `data` | name, tags (space separated), time 1-3, mood `l`/`h`/`s`, meals (`f` breakfast, `g` lunch, `a` dinner, `s` side dish), ingredients, steps |
| `sweets` | name, time, ingredients, steps |
| `drinks` | name, time, flags (`c` cold, `h` hot, `n` natural, `s` healthy), ingredients, steps |
| `qty` | name, quantity lines for **4 people** (`2 كوباية رز مصري`; `- ملح` means to taste) |
| `cat` | ingredient, shop category (`m` meat, `v` veg, `f` fruit, `d` dairy, `g` grocery, `s` spice, `b` bakery, `z` frozen, `x` not shopped), tag |
| `tips` | regex on name+ingredients, or `=exact name`; question; answer |

Adding a dish: a row in `data`, a row in `qty`, and a row in `cat` for each new ingredient. `npm run test:data` checks they agree.
