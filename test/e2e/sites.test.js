// The search page, a site that also indexes pages, and a site under /blog
// with MiniSearch typo tolerance.
const { describe, it, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { serve } = require('../support/server');
const { launch, openPage, closePage, sleep } = require('../support/browser');
const { search, panelState, openWithSlash, SETTLE_MS } = require('../support/search-ui');

let browser;
let page;

before(async () => { browser = await launch(); });
after(async () => { await browser.close(); });
beforeEach(async () => {
  page = await openPage(browser);
  await page.setViewport({ width: 1280, height: 800 });
});
afterEach(async () => {
  const errors = page.errors;
  await closePage(page);
  assert.deepEqual(errors, [], 'no page or console errors');
});

describe('search page', () => {
  let server;
  before(async () => { server = await serve('default'); });
  after(() => server.close());

  it('searches for ?q= on load', async () => {
    await page.goto(`${server.url}/search/?q=jekyll`, { waitUntil: 'networkidle0' });
    await sleep(SETTLE_MS);
    const s = await panelState(page, '.search-page');
    assert.ok(s.count > 0);
    assert.match(s.status, /for “jekyll”/);
    assert.equal(await page.$eval('#search-page-input', (i) => i.value), 'jekyll');
  });

  it('keeps ?q= in the address as you type, and removes it when cleared', async () => {
    await page.goto(`${server.url}/search/`, { waitUntil: 'networkidle0' });
    await search(page, 'markdown', '#search-page-input');
    assert.match(page.url(), /\/search\/\?q=markdown$/);
    await page.$eval('#search-page-input', (i) => { i.value = ''; i.dispatchEvent(new Event('input')); });
    await sleep(SETTLE_MS);
    assert.match(page.url(), /\/search\/$/);
  });

  it('sends "/" to the page box instead of opening the dialog', async () => {
    await page.goto(`${server.url}/search/`, { waitUntil: 'networkidle0' });
    await page.keyboard.press('/');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'search-page-input');
    assert.equal(await page.$eval('#search-dialog', (d) => d.open), false);
  });

  it('runs the search when the form is submitted with nothing to open', async () => {
    await page.goto(`${server.url}/search/`, { waitUntil: 'networkidle0' });
    await page.type('#search-page-input', 'qqqzzzxxx');
    await page.keyboard.press('Enter');
    await sleep(100);
    const s = await panelState(page, '.search-page');
    assert.match(s.status, /^No results for “qqqzzzxxx”/);
    assert.match(page.url(), /\/search\/\?q=qqqzzzxxx$/, 'did not reload the page');
  });
});

describe('with pages indexed', () => {
  let server;
  before(async () => { server = await serve('pages'); });
  after(() => server.close());
  beforeEach(async () => {
    await page.goto(`${server.url}/`, { waitUntil: 'networkidle0' });
    await openWithSlash(page);
  });

  it('finds a page by its text and labels it "Page"', async () => {
    await search(page, 'elegant writers');
    const s = await panelState(page);
    assert.deepEqual(s.titles, ['About']);
    assert.match(s.meta[0], /^Page/);
  });

  it('does not offer the search page itself', async () => {
    await search(page, 'search');
    assert.ok(!(await panelState(page)).titles.includes('Search'));
  });

  it('opens a page result', async () => {
    await search(page, 'elegant writers');
    await page.keyboard.press('ArrowDown');
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.keyboard.press('Enter')]);
    assert.match(page.url(), /\/about\.html$/);
  });
});

describe('under /blog with MiniSearch', () => {
  let server;
  before(async () => { server = await serve('blog'); });
  after(() => server.close());

  it('loads MiniSearch with its integrity check and finds words with two typos', async () => {
    await page.goto(`${server.url}/blog/`, { waitUntil: 'networkidle0' });
    await openWithSlash(page);
    await page.type('#search-dialog-input', 'mardkown exmaple');
    await page.waitForFunction(() => typeof window.MiniSearch === 'function', { timeout: 15000 });
    await sleep(SETTLE_MS);
    const s = await panelState(page);
    assert.equal(await page.$eval('script[src*="minisearch"]', (el) => el.integrity.startsWith('sha384-')), true);
    assert.equal(s.titles[0], 'Quick markdown example');
    // Two changed letters in one word: only MiniSearch matches this, the
    // built-in engine allows one typo, so this proves MiniSearch is in use
    await search(page, 'quick marxdoxn');
    assert.equal((await panelState(page)).titles[0], 'Quick markdown example');
  });

  it('opens results under the /blog base path', async () => {
    await page.goto(`${server.url}/blog/`, { waitUntil: 'networkidle0' });
    await openWithSlash(page);
    await search(page, 'quick markdown');
    await page.keyboard.press('ArrowDown');
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.keyboard.press('Enter')]);
    assert.match(page.url(), /\/blog\/markdown\/2017\/06\/10\/quick-mardown-example\.html$/);
  });

  it('falls back to the built-in search when MiniSearch cannot load', async () => {
    await page.setRequestInterception(true);
    page.on('request', (req) => (/minisearch/.test(req.url()) ? req.abort() : req.continue()));
    await page.goto(`${server.url}/blog/`, { waitUntil: 'networkidle0' });
    await openWithSlash(page);
    await search(page, 'markdwon');
    await sleep(SETTLE_MS);
    const s = await panelState(page);
    assert.ok(s.count > 0);
    page.errors.length = 0; // the blocked request is expected here
  });
});
