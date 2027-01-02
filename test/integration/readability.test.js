// Checks the settings and styles that keep the theme easy to read.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { siteDest } = require('../support/sites');

const read = (site, file) => fs.readFileSync(path.join(siteDest(site), file), 'utf8');
const count = (html, text) => html.split(text).length - 1;

// Contrast of two hex colors, as WCAG defines it
function contrast(a, b) {
  const [x, y] = [a, b].map((hex) => {
    const full = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex;
    const [r, g, bl] = [1, 3, 5]
      .map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl + 0.05;
  }).sort((m, n) => n - m);
  return x / y;
}

describe('readability', () => {
  it('gives links and grey text enough contrast, whatever the brand color', () => {
    for (const site of ['default', 'pages']) { // orangered and greatgold
      const css = read(site, 'assets/css/main.css');
      for (const name of ['link-color', 'grey-color']) {
        const [light, dark] = [...css.matchAll(new RegExp(`--${name}: *(#\\w+)`, 'g'))].map((m) => m[1]);
        assert.ok(contrast(light, '#ffffff') >= 4.5, `${name} ${light} of ${site}`);
        assert.ok(contrast(dark, '#0e0e0e') >= 4.5, `dark ${name} ${dark} of ${site}`);
      }
    }
  });

  it('marks the current page in the menu', () => {
    assert.match(read('default', 'tags.html'), /href="\/tags\.html" aria-current="page">TAGS</);
    assert.match(read('default', 'index.html'), /href="\/" aria-current="page">HOME</);
    assert.match(read('blog', 'tags.html'), /href="\/blog\/tags\.html" aria-current="page">TAGS</);
    for (const file of ['tags.html', 'index.html']) {
      assert.equal(count(read('default', file), 'aria-current='), 1);
    }
  });

  it('shows the title on pages without a banner', () => {
    assert.match(read('default', 'tags.html'), /<h1 class="page-heading"[^>]*>Tags/);
    assert.doesNotMatch(read('options', 'tags.html'), /class="page-heading"/);
  });

  it('shows NEW only on posts of the last days', () => {
    const posts = count(read('default', 'archives.html'), 'class="post-link"');
    const badges = (site) => count(read(site, 'archives.html'), 'badge-new');
    assert.ok(badges('default') < posts);
    assert.equal(badges('pages'), posts);
    assert.equal(badges('options'), 0);
  });
});
