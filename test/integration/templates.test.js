// Checks the HTML the theme's search templates produce for each site
// variant (see test/support/sites.js). Run after `npm run build:test-sites`.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { siteDest } = require('../support/sites');

const read = (site, file) => fs.readFileSync(path.join(siteDest(site), file), 'utf8');
const exists = (site, file) => fs.existsSync(path.join(siteDest(site), file));
const POST = 'markdown/2018/12/05/an-exhibit-of-markdown.html';

describe('with the search processor on', () => {
  const home = read('default', 'index.html');

  it('loads search.js once, deferred', () => {
    const tags = home.match(/<script src="\/assets\/js\/search\.js" defer[^>]*>/g) || [];
    assert.equal(tags.length, 1);
  });

  it('puts a labelled search button in the header', () => {
    const header = home.slice(home.indexOf('<header'), home.indexOf('</header>'));
    assert.match(header, /<button type="button" class="search-trigger" data-search-open/);
    assert.match(header, /aria-label="Search posts, tags, categories"/);
    assert.match(header, /aria-haspopup="dialog"/);
    assert.match(header, /data-search-href="\/search\/"/);
  });

  it('adds one search dialog, outside the header', () => {
    assert.equal((home.match(/<dialog id="search-dialog"/g) || []).length, 1);
    assert.ok(home.indexOf('<dialog') > home.indexOf('</header>'));
  });

  it('gives the dialog a combobox, listbox, live status and close button', () => {
    const dialog = home.slice(home.indexOf('<dialog'), home.indexOf('</dialog>'));
    assert.match(dialog, /aria-labelledby="search-dialog-title"/);
    // Not a heading: heading anchors (e.g. jekyll-spaceship's) would add
    // their link text to the dialog's name.
    assert.match(dialog, /<p id="search-dialog-title" class="sr-only">Search posts<\/p>/);
    assert.match(dialog, /role="combobox"[^>]*aria-controls="search-dialog-results"/);
    assert.match(dialog, /aria-label="Search posts"/);
    assert.match(dialog, /<ul id="search-dialog-results" class="search-results" role="listbox"/);
    assert.match(dialog, /role="status" aria-live="polite"/);
    assert.match(dialog, /data-search-close/);
    assert.match(dialog, /aria-label="Clear recent searches"/);
  });

  it('points the dialog at the index with the default options', () => {
    assert.match(home, /data-index-url="\/elastic-search\.json"/);
    assert.match(home, /data-recent="5"/);
    assert.doesNotMatch(home, /data-fuzzy-src/);
  });

  it('links the browse pages in the no-results help', () => {
    for (const href of ['/archives.html', '/tags.html', '/categories.html']) {
      assert.ok(home.includes(`<a href="${href}">`), href);
    }
  });

  it('adds search to every page, not only the home page', () => {
    assert.match(read('default', POST), /<dialog id="search-dialog"/);
  });

  it('writes the index with posts only by default', () => {
    const index = JSON.parse(read('default', 'elastic-search.json'));
    assert.ok(index.length > 0);
    assert.ok(index.every((e) => e.date && e.url.endsWith('.html')));
    // content_limit counts characters, so count code points, not UTF-16 units
    assert.ok(index.every((e) => Array.from(e.content).length <= 3000));
  });
});

describe('search page', () => {
  const page = read('default', 'search/index.html');

  it('has a form that works without JavaScript', () => {
    assert.match(page, /<form role="search" method="get" action="\/search\/">/);
    assert.match(page, /name="q"/);
  });

  it('labels the input with a visible label', () => {
    assert.match(page, /<label for="search-page-input" id="search-page-label"/);
    assert.match(page, /aria-labelledby="search-page-label"/);
    assert.doesNotMatch(page.slice(page.indexOf('search-page-input')), /^[^>]*aria-label="Search posts"/);
  });

  it('is marked for the script and left out of the index', () => {
    assert.match(page, /data-search-page/);
    const index = JSON.parse(read('pages', 'elastic-search.json'));
    assert.ok(!index.some((e) => e.url === '/search/'));
  });
});

describe('with pages indexed', () => {
  it('adds pages to the index after the posts', () => {
    const index = JSON.parse(read('pages', 'elastic-search.json'));
    const firstPage = index.findIndex((e) => !e.date);
    assert.ok(firstPage > 0, 'posts come first');
    assert.ok(index.slice(firstPage).every((e) => !e.date), 'then only pages');
    assert.ok(index.some((e) => e.url === '/about.html'));
  });
});

describe('under a baseurl with fuzzy search', () => {
  const home = read('blog', 'index.html');

  it('prefixes the index, script and search page with the baseurl', () => {
    assert.match(home, /data-index-url="\/blog\/elastic-search\.json"/);
    assert.match(home, /<script src="\/blog\/assets\/js\/search\.js" defer/);
    assert.match(home, /data-search-href="\/blog\/search\/"/);
  });

  it('writes result links with the baseurl', () => {
    const index = JSON.parse(read('blog', 'elastic-search.json'));
    assert.ok(index.every((e) => e.url.startsWith('/blog/')));
  });

  it('loads a pinned MiniSearch with an integrity hash', () => {
    assert.match(home, /data-fuzzy-src="https:\/\/cdn\.jsdelivr\.net\/npm\/minisearch@7\.3\.0\/dist\/umd\/index\.js"/);
    assert.match(home, /data-fuzzy-integrity="sha384-[A-Za-z0-9+/=]{64}"/);
  });
});

describe('with search.enabled: false', () => {
  const home = read('disabled', 'index.html');

  it('shows no search at all, even though the index exists', () => {
    assert.ok(exists('disabled', 'elastic-search.json'));
    assert.doesNotMatch(home, /search\.js/);
    assert.doesNotMatch(home, /data-search-open/);
    assert.doesNotMatch(home, /<dialog/);
  });

  it('keeps the rest of the header', () => {
    assert.match(home, /<nav class="site-nav">/);
    assert.match(home, /class="page-link"/);
  });

  it('explains on the search page how to turn search on', () => {
    assert.match(read('disabled', 'search/index.html'), /Search needs the <code>search-processor<\/code>/);
  });
});

describe('without the search processor', () => {
  const home = read('no-processor', 'index.html');

  it('writes no index and shows no search', () => {
    assert.ok(!exists('no-processor', 'elastic-search.json'));
    assert.doesNotMatch(home, /search\.js/);
    assert.doesNotMatch(home, /data-search-open/);
    assert.doesNotMatch(home, /<dialog/);
  });
});

describe('with custom options', () => {
  const home = read('options', 'index.html');

  it('uses the placeholder for the field and the button name', () => {
    assert.match(home, /placeholder="Find an article"/);
    assert.match(home, /aria-label="Find an article"/);
  });

  it('turns recent searches off with recent: 0', () => {
    assert.match(home, /data-recent="0"/);
  });
});

describe('photo previewer options', () => {
  it('passes none when photo_previewer is not set', () => {
    assert.match(read('default', POST), /const customOptions = null \|\| \{\};/);
  });

  it('passes photo_previewer from _config.yml as JSON', () => {
    assert.match(read('options', POST), /const customOptions = \{"bgOpacity":0\.5\} \|\| \{\};/);
  });
});
