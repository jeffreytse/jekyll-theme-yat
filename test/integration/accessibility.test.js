// Checks the HTML that screen readers and the keyboard rely on.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { siteDest } = require('../support/sites');

const read = (site, file) => fs.readFileSync(path.join(siteDest(site), file), 'utf8');

describe('accessibility', () => {
  it('starts every page with a link to the content', () => {
    for (const file of ['index.html', 'about.html', 'tags.html', '404.html']) {
      const html = read('default', file);
      assert.match(html, /<body>\s*<a class="skip-link" href="#main-content">/);
      assert.match(html, /<main id="main-content"/);
    }
  });

  it('gives every kind of page one main heading', () => {
    const post = 'markdown/2018/12/05/an-exhibit-of-markdown.html';
    for (const site of ['default', 'options']) { // without and with a default banner
      for (const file of ['index.html', 'archives.html', 'categories.html', 'tags.html', post]) {
        const count = (read(site, file).match(/<h1[\s>]/g) || []).length;
        assert.equal(count, 1, `${file} of ${site}`);
      }
    }
  });

  it('keeps headings out of the lists of posts', () => {
    const html = read('default', 'tags.html');
    const lists = html.match(/<ul class="page-segments-list">.*?<\/ul>/gs);
    assert.ok(lists.length > 1);
    for (const list of lists) assert.doesNotMatch(list, /<h2/);
  });

  it('hides the image links that repeat the title link', () => {
    const links = read('default', 'index.html').match(/<a class="post-image"[^>]*>/g);
    assert.ok(links.length > 0);
    for (const link of links) assert.match(link, /tabindex="-1" aria-hidden="true"/);
  });
});
