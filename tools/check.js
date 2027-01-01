// Architecture and governance rules. Fails with a list of what is broken.
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const { analyze } = require('eslint-scope');
const { modules, tables, paths, reviewers } = require('../src/modules');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
// Writes from ui into engine state that predate the rule. The number may only go down.
const MAX_FOREIGN_WRITES = 0;

const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

const LANGUAGE = new Set(
  'Array Boolean Date Error Infinity Intl JSON Map Math NaN Number Object Promise RegExp Set String Symbol WeakMap decodeURIComponent encodeURIComponent isNaN parseFloat parseInt undefined'.split(
    ' ',
  ),
);
const CORE_ONLY = new Set(['localStorage', 'indexedDB', 'document']); // storage and the embedded tables

// 1. Every source file is in the map, and every mapped file exists.
const onDisk = ['core', 'engines', 'ui'].flatMap(d => fs.readdirSync(path.join(SRC, d)).map(f => `${d}/${f}`));
onDisk.filter(f => !modules.some(m => m.file === f)).forEach(f => fail(f, 'not listed in src/modules.js'));
fs.readdirSync(path.join(SRC, 'data'))
  .filter(f => !tables.includes(f.replace('.txt', '')))
  .forEach(f => fail(f, 'table not listed in src/modules.js'));

// 2. Names: what each file declares and what it takes from elsewhere.
const home = new Map();
const parsed = modules.map(m => {
  const code = fs.readFileSync(path.join(SRC, m.file), 'utf8');
  const ast = acorn.parse(code, { ecmaVersion: 2023, ranges: true, locations: true });
  const scope = analyze(ast, { ecmaVersion: 2023 }).globalScope;
  scope.variables.forEach(v => {
    if (home.has(v.name)) fail(m.file, `"${v.name}" is already declared in ${home.get(v.name).file}`);
    home.set(v.name, m);
  });
  return { m, refs: scope.through };
});

const order = new Map(modules.map((m, i) => [m.file, i]));
let foreignWrites = 0;
for (const { m, refs } of parsed) {
  const used = new Set();
  for (const r of refs) {
    const { name, loc } = r.identifier;
    const at = `src/${m.file}:${loc.start.line}`;
    const from = home.get(name);
    if (from === m) continue;
    if (!from) {
      if (LANGUAGE.has(name) || m.layer === 'ui') continue;
      if (m.layer === 'core' && CORE_ONLY.has(name)) continue;
      fail(at, `${m.layer} may not use "${name}"`);
      continue;
    }
    // 3. Direction: core < engines < ui, and engines only call engines they declare.
    if (m.layer === 'core' && from.layer !== 'core') fail(at, `core may not use "${name}" from ${from.file}`);
    if (m.layer === 'engines') {
      if (from.layer === 'ui') fail(at, `an engine may not use "${name}" from ${from.file}`);
      if (from.layer === 'engines') {
        const dep = path.basename(from.file, '.js');
        used.add(dep);
        if (!m.uses.includes(dep)) fail(at, `uses "${name}" but src/modules.js does not list "${dep}"`);
      }
    }
    // 4. Ownership of state: only the file that declares a variable reassigns it.
    if (r.isWrite()) {
      if (m.layer === 'ui' && from.layer === 'engines') {
        foreignWrites++;
        if (process.argv.includes('--writes')) console.log(`${at} reassigns ${name}`);
      } else if (m.layer !== from.layer) fail(at, `reassigns "${name}" from ${from.file}`);
    }
  }
  (m.uses || []).forEach(dep => {
    const i = order.get(`engines/${dep}.js`);
    if (i === undefined) fail(m.file, `unknown engine "${dep}"`);
    else if (i >= order.get(m.file)) fail(m.file, `"${dep}" must come before it`);
    else if (!used.has(dep)) fail(m.file, `lists "${dep}" but does not use it`);
  });
}
if (foreignWrites > MAX_FOREIGN_WRITES)
  fail(
    'ui',
    `${foreignWrites} direct writes to engine state, the limit is ${MAX_FOREIGN_WRITES} (npm run check -- --writes)`,
  );
if (foreignWrites < MAX_FOREIGN_WRITES) fail('tools/check.js', `lower MAX_FOREIGN_WRITES to ${foreignWrites}`);

// 5. Every file has an owner, and every agent has a job.
const agents = fs.readdirSync(path.join(ROOT, '.claude/agents')).map(f => f.replace('.md', ''));
const owners = new Set([...modules.map(m => m.owner), ...Object.values(paths)]);
owners.forEach(o => agents.includes(o) || fail('src/modules.js', `owner "${o}" has no file in .claude/agents`));
reviewers.forEach(o => agents.includes(o) || fail('src/modules.js', `reviewer "${o}" has no file in .claude/agents`));
agents.forEach(a => owners.has(a) || reviewers.includes(a) || fail(`.claude/agents/${a}.md`, 'owns nothing'));
Object.keys(paths).forEach(
  p => fs.existsSync(path.join(ROOT, p)) || fail('src/modules.js', `path "${p}" does not exist`),
);

errors.length ? (console.error(errors.join('\n')), process.exit(1)) : console.log(`ok: ${modules.length} modules`);
