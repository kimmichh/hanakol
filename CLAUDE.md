# هناكل ايه انهاردة

Arabic (Egyptian) RTL meal-suggestion PWA. Vanilla JS, no framework, no backend.

- `VISION.md`: why the app exists, its goals and principles. Every feature is judged by it first.
- `ARCHITECTURE.md`: layers, engines, rules and the change cycle.
- `PLAN.md`: phases and what comes next.
- `EXPERIENCE.md`: motion, graphics and delight. Its rules bind any animation.
- `src/modules.js`: which file uses what, and which agent in `.claude/agents` owns it.

**`index.html` is generated.** Edit `src/`, then `npm run build`, and commit both.

## Rules

- Run `npm test` before every commit. A bug fix comes with a test that failed before it.
- Work on a branch, never directly on `main`.
- Never lose user data. Everything lives in `localStorage` under `hnakl.*`; a change of shape needs a migration, and old backup files must still import.
- Recipe ids are `b:` dish, `s:` sweet, `k:` drink + the **first** name. To rename a recipe, write `new name=first name` in its table: the id stays, so favourites, history and ratings survive. Never drop or change the part after `=`. Then update the new name in `engines/feast.js` and `tips` if it is listed there (the data tests tell you).
- To take a recipe out, add its id to `RETIRED` in `engines/catalog.js` and keep its row: history, photos and favourites still need it.
- Text from the user or a backup goes through `esc()` before `innerHTML`.
- When the file list in `CORE` or the caching logic in `sw.js` changes, bump the cache name `C`.
- Engines never touch the page. A new engine, dependency or stored key is declared (`src/modules.js`, `SAVED` in `engines/backup.js`).
- No runtime dependencies. Dev dependencies only for tests.

## Copy

- Egyptian colloquial, short and warm. Write in the feminine; `M()`/`mascify` turn it masculine through the `GM` word map, so every new feminine word needs an entry there.
- Digits shown to the user are Arabic-Indic (`AD(n)`).

## Data tables (`src/data/*.txt`)

Fields split by `|`, ingredients by `، `, steps and quantities by `؛ `.

| id | Fields |
|---|---|
| `dishes` | name, tags (space separated), time 1-3, mood `l`/`h`/`s`, meals (`f` breakfast, `g` lunch, `a` dinner, `s` side dish), ingredients, steps, quantities |
| `sweets` | name, time, ingredients, steps, quantities |
| `drinks` | name, time, flags (`c` cold, `h` hot, `n` natural, `s` healthy), ingredients, steps, quantities |
| `sides` | name, quantities: small dishes that only come with a feast |
| `cat` | ingredient, shop category (`m` meat, `v` veg, `f` fruit, `d` dairy, `g` grocery, `s` spice, `b` bakery, `z` frozen, `x` not shopped), tag |
| `plates` | regex on the name, vessel, filling, pieces (`drum*2 lemon`): how a dish is drawn; first match wins |
| `tips` | regex on name+ingredients, or `=exact name`; question; answer |

Quantities are lines for **4 people**: `2 كوباية رز مصري`; `- ملح` means to taste.

Adding a dish: a row in `dishes`, and a row in `cat` for each new ingredient. `npm run test:data` checks they agree.
