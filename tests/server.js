// Minimal static server for local use and tests. `state.failing` makes every reply a 500,
// `state.delay` holds replies back (ms) and `state.extra` is added to the page, as a new version would be.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.scriptable': 'application/octet-stream',
  '.webmanifest': 'application/manifest+json',
};

function startServer(port = 0) {
  const state = { failing: false, delay: 0, extra: '' };
  const server = http.createServer(async (req, res) => {
    if (state.delay) await new Promise(r => setTimeout(r, state.delay));
    if (state.failing) {
      res.writeHead(500, { 'content-type': 'text/html' });
      return res.end('SERVER ERROR');
    }
    const name = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html';
    const file = path.join(ROOT, name);
    // only the published files at the top level
    if (path.dirname(file) !== ROOT || !TYPES[path.extname(file)] || !fs.existsSync(file)) {
      res.writeHead(404, { 'content-type': 'text/html' });
      return res.end('NOT FOUND');
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)], 'cache-control': 'no-store' });
    res.end(name === 'index.html' ? fs.readFileSync(file) + state.extra : fs.readFileSync(file));
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =>
      resolve({
        state,
        url: `http://localhost:${server.address().port}/`,
        stop: () =>
          new Promise(done => {
            server.close(done);
            server.closeAllConnections();
          }),
      }),
    );
  });
}

module.exports = { startServer };
if (require.main === module) startServer(+process.env.PORT || 8080).then(s => console.log(s.url));
