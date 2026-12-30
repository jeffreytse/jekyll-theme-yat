// The header search dialog: opening, searching, keyboard use, focus,
// recent searches and safety. Desktop size, default site.
const { describe, it, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { serve } = require('../support/server');
const { launch, openPage, closePage, sleep } = require('../support/browser');
const { POST, SETTLE_MS, search, panelState, openWithSlash, pressCtrlK } = require('../support/search-ui');

let server;
let browser;
let page;

before(async () => {
  server = await serve('default');
  browser = await launch();
});
after(async () => {
  await browser.close();
  await server.close();
});

beforeEach(async () => {
  page = await openPage(browser);
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(server.url + POST, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
});
afterEach(async () => {
  const errors = page.errors;
  await closePage(page);
  assert.deepEqual(errors, [], 'no page or console errors');
});

describe('opening and closing', () => {
  it('opens with "/" and puts focus in the input', async () => {
    await openWithSlash(page);
    const s = await panelState(page);
    assert.equal(s.open, true);
    assert.equal(s.focused, 'search-dialog-input');
  });

  it('opens with Ctrl+K', async () => {
    await pressCtrlK(page);
    assert.equal((await panelState(page)).open, true);
  });

  it('does not open when "/" is typed into another field', async () => {
    await page.evaluate(() => {
      const i = document.createElement('input');
      i.id = 'other';
      document.body.appendChild(i);
      i.focus();
    });
    await page.keyboard.press('/');
    assert.equal((await panelState(page)).open, false);
    assert.equal(await page.$eval('#other', (i) => i.value), '/');
  });

  it('closes with one Esc, even with text in the field', async () => {
    await openWithSlash(page);
    await search(page, 'markdown');
    await page.keyboard.press('Escape');
    assert.equal((await panelState(page)).open, false);
  });

  it('returns focus to the button that opened it', async () => {
    await page.click('[data-search-open]');
    await sleep(150);
    assert.equal((await panelState(page)).focused, 'search-dialog-input');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.matches('[data-search-open]')), true);
  });

  it('closes with the close button and with a click on the backdrop', async () => {
    await openWithSlash(page);
    await page.click('#search-dialog .search-close');
    assert.equal((await panelState(page)).open, false);
    await openWithSlash(page);
    await page.mouse.click(5, 790);
    await sleep(100);
    assert.equal((await panelState(page)).open, false);
  });

  it('stops the page scrolling while open', async () => {
    await openWithSlash(page);
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('search-open')), true);
    await page.keyboard.press('Escape');
    await sleep(50); // the dialog's close event fires after the key press
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('search-open')), false);
  });
});

describe('searching', () => {
  beforeEach(() => openWithSlash(page));

  it('shows results with a count, highlights and an expanded combobox', async () => {
    await search(page, 'markdown');
    const s = await panelState(page);
    assert.ok(s.count >= 3);
    assert.match(s.status, /^\d+ results for “markdown”$/);
    assert.ok(s.marks > 0);
    assert.equal(s.expanded, 'true');
    assert.equal(s.titles[0], 'An exhibit of Markdown');
  });

  it('waits for two characters before searching', async () => {
    await search(page, 'm');
    const s = await panelState(page);
    assert.equal(s.count, 0);
    assert.equal(s.status, '');
  });

  it('shows date and tags, without repeating a tag that is also a category', async () => {
    await search(page, 'exhibit');
    const [meta] = (await panelState(page)).meta;
    assert.match(meta, /^2018-12-05/);
    assert.equal(meta.split('#markdown').length - 1, 1);
  });

  it('tolerates a typo and ignores accents and case', async () => {
    await search(page, 'markdwon');
    assert.ok((await panelState(page)).count > 0);
    await search(page, 'JÉKYLL');
    assert.ok((await panelState(page)).count > 0);
  });

  it('matches simple word endings', async () => {
    await search(page, 'demonstrated');
    assert.ok((await panelState(page)).count > 0);
  });

  it('explains no results, suggests a fix and links browse pages', async () => {
    await search(page, 'mrakdwon');
    const s = await panelState(page);
    assert.equal(s.count, 0);
    assert.equal(s.expanded, 'false');
    assert.equal(s.status, 'No results for “mrakdwon”. Did you mean “markdown”?');
    assert.equal(s.suggestion, 'markdown');
    assert.equal(s.emptyShown, true);
  });

  it('runs the suggestion when it is chosen', async () => {
    await search(page, 'mrakdwon');
    await page.click('#search-dialog [data-search-suggest-button]');
    await sleep(SETTLE_MS);
    const s = await panelState(page);
    assert.ok(s.count > 0);
    assert.equal(s.focused, 'search-dialog-input');
    assert.equal(await page.$eval('#search-dialog-input', (i) => i.value), 'markdown');
  });

  it('offers no suggestion when nothing is close', async () => {
    await search(page, 'qqqzzzxxx');
    const s = await panelState(page);
    assert.equal(s.suggestion, null);
    assert.equal(s.status, 'No results for “qqqzzzxxx”');
  });

  it('never runs markup typed into the query', async () => {
    await page.evaluate(() => { window.__xss = 0; });
    await search(page, '<img src=x onerror="window.__xss=1"> markdown');
    await search(page, '<b>markdown</b>');
    assert.equal(await page.evaluate(() => window.__xss), 0);
    assert.equal(await page.$$eval('#search-dialog img, #search-dialog b', (els) => els.length), 0);
  });

  it('handles regular-expression characters in the query', async () => {
    await search(page, 'c++ (a|b) [x');
    assert.match((await panelState(page)).status, /^No results for/);
  });
});

describe('keyboard selection', () => {
  beforeEach(async () => {
    await openWithSlash(page);
    await search(page, 'markdown');
  });

  it('moves through results with the arrow keys without scrolling the page', async () => {
    const before = await panelState(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    const s = await panelState(page);
    assert.equal(s.activeDescendant, 'search-dialog-results-1');
    assert.equal(s.focused, 'search-dialog-input');
    assert.equal(s.scrollY, before.scrollY);
    const selected = await page.$$eval('#search-dialog [aria-selected="true"]', (els) => els.map((e) => e.id));
    assert.deepEqual(selected, ['search-dialog-results-1']);
  });

  it('wraps from the first result to the last', async () => {
    await page.keyboard.press('ArrowUp');
    const s = await panelState(page);
    assert.equal(s.activeDescendant, `search-dialog-results-${s.count - 1}`);
  });

  it('opens the selected result with Enter', async () => {
    await search(page, 'welcome');
    await page.keyboard.press('ArrowDown');
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.keyboard.press('Enter')]);
    assert.match(page.url(), /welcome-to-jekyll\.html$/);
  });

  it('opens a result with a click', async () => {
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
      page.click('#search-dialog-results-0'),
    ]);
    assert.match(page.url(), /an-exhibit-of-markdown\.html$/);
  });

  it('keeps Tab inside the dialog', async () => {
    await search(page, 'qqqzzzxxx'); // shows the browse links too
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement.closest('#search-dialog')), true);
    }
    for (let i = 0; i < 4; i++) {
      await page.keyboard.down('Shift');
      await page.keyboard.press('Tab');
      await page.keyboard.up('Shift');
      assert.equal(await page.evaluate(() => !!document.activeElement.closest('#search-dialog')), true);
    }
  });
});

describe('recent searches', () => {
  it('remembers an opened search and offers it on an empty field', async () => {
    await openWithSlash(page);
    await search(page, 'welcome');
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.keyboard.press('Enter')]);
    await openWithSlash(page);
    const s = await panelState(page);
    assert.equal(s.recentShown, true);
    assert.deepEqual(s.titles, ['↺welcome']);
    const name = await page.$eval('#search-dialog [role="option"]', (li) => li.lastChild.textContent);
    assert.equal(name, 'welcome');
  });

  it('runs a recent search when it is chosen', async () => {
    await page.evaluate(() => localStorage.setItem('yat-search-recent', JSON.stringify(['jekyll'])));
    await openWithSlash(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await sleep(SETTLE_MS);
    const s = await panelState(page);
    assert.ok(s.count > 0);
    assert.match(s.status, /for “jekyll”/);
  });

  it('keeps at most five, newest first, and clears them', async () => {
    await page.evaluate(() => localStorage.setItem('yat-search-recent', JSON.stringify(['a1', 'a2', 'a3', 'a4', 'a5', 'a6'])));
    await openWithSlash(page);
    assert.equal((await panelState(page)).count, 5);
    await page.click('#search-dialog [data-search-recent-clear]');
    const s = await panelState(page);
    assert.equal(s.count, 0);
    assert.equal(s.recentShown, false);
    assert.equal(await page.evaluate(() => localStorage.getItem('yat-search-recent')), null);
  });

  it('ignores broken saved data', async () => {
    await page.evaluate(() => localStorage.setItem('yat-search-recent', '{not json'));
    await openWithSlash(page);
    assert.equal((await panelState(page)).count, 0);
  });
});

describe('when the index cannot be loaded', () => {
  it('says search is unavailable instead of failing silently', async () => {
    await page.setRequestInterception(true);
    page.on('request', (req) => (req.url().endsWith('elastic-search.json') ? req.respond({ status: 404, body: '' }) : req.continue()));
    await page.reload({ waitUntil: 'networkidle0' });
    await openWithSlash(page);
    await search(page, 'markdown');
    assert.equal((await panelState(page)).status, 'Search is not available right now.');
    page.errors.length = 0; // the 404 itself is expected here
  });
});
