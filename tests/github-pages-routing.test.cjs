const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const index = read('index.html');
const productions = read('productions.html');

test('the editor uses relative local assets so it works below a GitHub Pages project path', () => {
  const absoluteLocalAssets = ['src="/', 'href="/'].filter(marker => index.includes(marker));
  assert.deepEqual(absoluteLocalAssets, []);
});

test('the GitHub Pages editor and production hub redirect to the Vercel app', () => {
  const requiredFragments = [
    'perfectmodels.github.io',
    '/TvPlus-Studio-',
    'tvplusstudio-gray.vercel.app',
    'location.replace',
    'location.search',
    'location.hash'
  ];
  for (const [name, html] of [['index.html', index], ['productions.html', productions]]) {
    for (const fragment of requiredFragments) {
      assert.ok(html.includes(fragment), name + ' is missing ' + fragment);
    }
  }
});

test('the production hub loads its own resources with relative paths', () => {
  assert.ok(productions.includes('href="productions.css"'));
  assert.ok(productions.includes('src="production-store.js"'));
  assert.ok(productions.includes('src="production-home.js"'));
});
