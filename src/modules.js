// The app's module map, in load order. tools/check.js enforces it.
//   core    helpers and storage; know nothing about food
//   engines decisions and calculations; no page access
//   ui      everything on screen; calls engines, never the reverse
// `uses` lists the engines an engine may call. It may only name engines above it.
// `owner` is the agent in .claude/agents that maintains the file.
const engine = (name, owner, uses = []) => ({ file: `engines/${name}.js`, layer: 'engines', owner, uses });
const core = (name, owner) => ({ file: `core/${name}.js`, layer: 'core', owner });
const ui = (name, owner) => ({ file: `ui/${name}.js`, layer: 'ui', owner });

const modules = [
  core('text', 'language'),
  core('storage', 'user-data'),
  core('dates', 'user-data'),
  core('photos', 'user-data'),

  engine('profile', 'user-data'),
  engine('device', 'platform'),
  engine('language', 'language', ['profile']),
  engine('catalog', 'recipes'),
  engine('plate', 'recipes'),
  engine('quantity', 'quantities', ['profile']),
  engine('history', 'cooking'),
  engine('season', 'suggestions', ['profile']),
  engine('tips', 'recipes'),
  engine('memory', 'cooking', ['catalog', 'history']),
  engine('feedback', 'sharing', ['profile', 'history', 'quantity']),
  engine('challenge', 'suggestions', ['catalog', 'history']),
  engine('suggest', 'suggestions', ['catalog', 'history', 'season', 'challenge']),
  engine('pantry', 'kitchen', ['profile']),
  engine('planner', 'week-planner', ['catalog', 'history', 'suggest']),
  engine('stock', 'kitchen', ['planner']),
  engine('shopping', 'shopping', ['profile', 'catalog', 'quantity', 'pantry', 'planner', 'stock']),
  engine('kitchen', 'kitchen', ['catalog', 'suggest', 'pantry', 'planner', 'stock', 'shopping']),
  engine('feast', 'feast', ['catalog', 'shopping']),
  engine('ramadan', 'week-planner', [
    'profile',
    'catalog',
    'history',
    'season',
    'planner',
    'stock',
    'shopping',
    'feast',
  ]),
  engine('cooking', 'cooking', ['profile', 'catalog', 'history', 'suggest', 'pantry']),
  engine('share', 'sharing', ['catalog', 'cooking', 'profile', 'quantity', 'suggest', 'shopping', 'feast']),
  engine('backup', 'user-data'),

  ui('dom', 'interface'),
  ui('art-pieces', 'interface'),
  ui('art', 'interface'),
  ui('motion', 'interface'),
  ui('scene', 'interface'),
  ui('card', 'interface'),
  ui('home', 'interface'),
  ui('ask', 'suggestions'),
  ui('cook', 'cooking'),
  ui('cook-live', 'cooking'),
  ui('wheel', 'suggestions'),
  ui('mine', 'recipes'),
  ui('settings', 'user-data'),
  ui('tabs', 'interface'),
  ui('feast', 'feast'),
  ui('ask-adapt', 'suggestions'),
  ui('week', 'week-planner'),
  ui('log', 'cooking'),
  ui('vote', 'suggestions'),
  ui('search', 'recipes'),
  ui('pantry', 'kitchen'),
  ui('shop', 'shopping'),
  ui('kitchen', 'kitchen'),
  ui('ramadan', 'week-planner'),
  ui('backup', 'user-data'),
  ui('share-image', 'sharing'),
  ui('memory', 'cooking'),
  ui('feedback', 'sharing'),
  ui('review', 'sharing'),
  ui('rating', 'cooking'),
  ui('state', 'user-data'),
  ui('announce', 'interface'),
  ui('update', 'platform'),
  ui('boot', 'platform'),
  ui('install', 'platform'),
  ui('onboarding', 'interface'),
  ui('count', 'platform'),
  ui('dialogs', 'interface'),
];

// Recipe tables, in the order they are embedded in the page.
const tables = ['tips', 'drinks', 'sweets', 'cat', 'sides', 'plates', 'dishes'];

// Owners of everything outside the modules.
const paths = {
  'src/data': 'recipes',
  'src/shell': 'interface',
  'src/modules.js': 'platform',
  'sw.js': 'platform',
  'manifest.webmanifest': 'platform',
  tools: 'platform',
  tests: 'platform',
  '.github': 'platform',
};
// Agents that review and own no files.
const reviewers = ['chef', 'end-user', 'governor'];

module.exports = { modules, tables, paths, reviewers };
