// Checks the page head, and what the theme's package holds.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ROOT, siteDest } = require('../support/sites');

const read = (site, file) => fs.readFileSync(path.join(siteDest(site), file), 'utf8');
const canonical = (html) => [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);

describe('head', () => {
  it('names each page as its own canonical address, once', () => {
    const post = 'markdown/2018/12/05/an-exhibit-of-markdown.html';
    assert.deepEqual(canonical(read('options', 'index.html')), ['https://example.com/']);
    for (const file of ['about.html', 'tags.html', post]) {
      assert.deepEqual(canonical(read('options', file)), [`https://example.com/${file}`]);
    }
  });

  it('has no canonical address when the site has no url', () => {
    assert.deepEqual(canonical(read('default', 'about.html')), []);
  });
});

describe('package', () => {
  it('holds the theme without the demo videos', () => {
    const script = 'puts Gem::Specification.load("jekyll-theme-yat.gemspec").files';
    const files = spawnSync('ruby', ['-e', script], { cwd: ROOT, encoding: 'utf8' }).stdout.split('\n');
    for (const file of ['assets/css/main.scss', 'assets/js/main.js', '_layouts/default.html', 'LICENSE.txt']) {
      assert.ok(files.includes(file), file);
    }
    assert.deepEqual(files.filter((file) => file.startsWith('assets/videos/')), []);
  });
});
