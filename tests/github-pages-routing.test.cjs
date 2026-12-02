const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const index = read('index.html');
const productions = read('productions.html');

test('the editor uses relative local assets and keeps the GitHub Pages storage origin', () => {
  const absoluteLocalAssets = ['src="/', 'href="/'].filter(marker => index.includes(marker));
  assert.deepEqual(absoluteLocalAssets, []);
  assert.ok(index.includes('window.tvplusApiUrl'));
  assert.ok(index.includes('perfectmodels.github.io'));
  assert.ok(!index.includes('location.replace(destination.href)'));
  assert.ok(!productions.includes('location.replace(destination.href)'));
});

test('the production hub loads its scripts and styles from the project path', () => {
  assert.ok(productions.includes('href="productions.css"'));
  assert.ok(productions.includes('src="production-store.js"'));
  assert.ok(productions.includes('src="production-home.js"'));
});

test('server APIs allow only the official GitHub Pages origin for cross-origin calls', () => {
  const cors = read('lib/cors.js');
  assert.ok(cors.includes('https://perfectmodels.github.io'));
  assert.ok(cors.includes('Access-Control-Allow-Origin'));
  for (const file of ['api/editorial-ai.js', 'api/article.js', 'api/shorten.js']) {
    const source = read(file);
    assert.ok(source.includes('applyCors(req,res)'), file);
    assert.ok(source.includes('isPagesOrigin(req)'), file);
  }
});
