// Runs core + engines in plain Node, with no page at all. Returns a function that evaluates code in their scope.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { modules } = require('../src/modules');

const SRC = path.join(__dirname, '..', 'src');
const code = modules
  .filter(m => m.layer !== 'ui')
  .map(m => fs.readFileSync(path.join(SRC, m.file), 'utf8'))
  .join('\n');

// `edit(table name, text)` can change a recipe table before the app reads it.
function boot({ saved = {}, edit = (id, text) => text, now = '2026-12-26T12:00:00+02:00' } = {}) {
  const store = new Map(
    Object.entries(saved).map(([k, v]) => ['hnakl.' + k, typeof v === 'string' ? v : JSON.stringify(v)]),
  );
  const fixed = new Date(now).getTime();
  const context = vm.createContext({
    Date: class extends Date {
      constructor(...a) {
        a.length ? super(...a) : super(fixed);
      }
      static now() {
        return fixed;
      }
    },
    localStorage: {
      get length() {
        return store.size;
      },
      key: i => [...store.keys()][i] ?? null,
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => void store.set(k, String(v)),
      removeItem: k => void store.delete(k),
    },
    Intl,
    document: {
      getElementById: id => ({ textContent: edit(id, fs.readFileSync(path.join(SRC, 'data', id + '.txt'), 'utf8')) }),
    },
  });
  vm.runInContext(code, context);
  const run = (src, ...args) => {
    context.__args = JSON.stringify(args);
    const out = vm.runInContext(`JSON.stringify((${src})(...JSON.parse(__args)))`, context);
    return out === undefined ? undefined : JSON.parse(out);
  };
  run.saved = k => JSON.parse(store.get('hnakl.' + k) ?? 'null');
  return run;
}
module.exports = { boot };
