// Puts src/ together into the published index.html.
//   node tools/build.js          write it
//   node tools/build.js --check  fail if the committed file is out of date
const fs = require('fs');
const path = require('path');
const { modules, tables } = require('../src/modules');

const SRC = path.join(__dirname, '..', 'src');
const OUT = path.join(__dirname, '..', 'index.html');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8').trimEnd();

function build() {
  const parts = {
    styles: read('shell/styles.css'),
    data: tables.map(t => `<script type="text/plain" id="${t}">\n${read(`data/${t}.txt`)}\n</script>`).join('\n'),
    code: [
      '<script>',
      read('shell/crash-guard.js'),
      '{',
      ...modules.map(m => `// ==== ${m.file}\n${read(m.file)}`),
      '}',
      '</script>',
    ].join('\n'),
  };
  if (/<\/script/i.test(modules.map(m => read(m.file)).join('')))
    throw new Error('"</script" inside a module would end the page script');
  const page = read('shell/page.html').replace(/<!--@(\w+)-->/g, (_, k) => parts[k]);
  return page.replace(/(<html[^>]*>)/, '$1\n<!-- Generated from src/ by tools/build.js. Do not edit here. -->') + '\n';
}

module.exports = { build };
if (require.main === module) {
  const html = build();
  if (!process.argv.includes('--check')) fs.writeFileSync(OUT, html);
  else if (fs.readFileSync(OUT, 'utf8') !== html) {
    console.error('index.html is out of date. Run: npm run build');
    process.exit(1);
  }
}
