const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const index = read('index.html');
const productions = read('productions.html');

test('the editor uses relative local assets so it works below a GitHub Pages project path', () => {
  const absoluteLocalAssets = [...index.matchAll(/\\b(?:src|href)=["']\\/(?!\\/)[^"']+["']/g)].map(match => match[0]);
  assert.deepEqual(absoluteLocalAssets, []);
});

test('the GitHub Pages editor and production hub redirect to the Vercel app', () => {
  for (const [name, html] of [['index.html', index], ['productions.html', productions]]) {
    assert.match(html, /perfectmodels\\.github\\.io/, name);
    assert.match(html, /TvPlus-Studio-/, name);
    assert.match(html, /tvplusstudio-gray\\.vercel\\.app/, name);
    assert.match(html, /location\\.replace/, name);
    assert.match(html, /location\\.search/, name);
    assert.match(html, /location\\.hash/, name);
  }
});

test('the production hub loads its own resources with relative paths', () => {
  assert.match(productions, /href="productions\\.css"/);
  assert.match(productions, /src="production-store\\.js"/);
  assert.match(productions, /src="production-home\\.js"/);
});
