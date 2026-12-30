// The theme's shared script, assets/js/main.js: scroll helpers used by the
// back-to-top button and heading links, and the Element.matches polyfill.
const { describe, it, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { serve } = require('../support/server');
const { launch, openPage, closePage, sleep } = require('../support/browser');
const { POST } = require('../support/search-ui');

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
});
afterEach(async () => {
  const errors = page.errors;
  await closePage(page);
  assert.deepEqual(errors, [], 'no page or console errors');
});

describe('scrolling', () => {
  it('reports the scroll position', async () => {
    await page.goto(server.url + POST, { waitUntil: 'networkidle0' });
    await page.evaluate(() => window.scrollTo(0, 400));
    assert.deepEqual(await page.evaluate(() => getScrollPos()), { x: 0, y: 400 });
  });

  it('scrolls back to the top with the back-to-top button', async () => {
    await page.goto(server.url + POST, { waitUntil: 'networkidle0' });
    await page.evaluate(() => window.scrollTo(0, 1500));
    await sleep(100);
    await page.click('#click-to-top');
    await sleep(700); // smoothScrollTo takes 500 ms by default
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  });

  it('cancels a running smooth scroll when a new one starts', async () => {
    await page.goto(server.url + POST, { waitUntil: 'networkidle0' });
    await page.evaluate(() => { smoothScrollTo(2000, 400); smoothScrollTo(300, 100); });
    await sleep(600);
    assert.equal(await page.evaluate(() => window.scrollY), 300);
  });

  it('scrolls to a heading named in the address, below the header', async () => {
    await page.goto(`${server.url}${POST}#h-lists`, { waitUntil: 'networkidle0' });
    await sleep(700);
    const { top, headerBottom } = await page.evaluate(() => ({
      top: document.getElementById('lists').getBoundingClientRect().top,
      headerBottom: document.querySelector('header.site-header').getBoundingClientRect().bottom,
    }));
    assert.ok(top > Math.max(0, headerBottom) - 5 && top < 200, `heading at ${top}px`);
  });
});

describe('Element.matches polyfill', () => {
  it('uses a prefixed matches when the standard one is missing', async () => {
    await page.evaluateOnNewDocument(() => { delete Element.prototype.matches; });
    await page.goto(server.url + POST, { waitUntil: 'networkidle0' });
    assert.equal(await page.evaluate(() => Element.prototype.matches === Element.prototype.webkitMatchesSelector), true);
    assert.equal(await page.evaluate(() => document.body.matches('body')), true);
  });

  it('falls back to querySelectorAll when no matches exists', async () => {
    await page.evaluateOnNewDocument(() => {
      delete Element.prototype.matches;
      delete Element.prototype.webkitMatchesSelector;
    });
    await page.goto(server.url + POST, { waitUntil: 'networkidle0' });
    assert.equal(await page.evaluate(() => document.querySelector('header').matches('header.site-header')), true);
    assert.equal(await page.evaluate(() => document.body.matches('header')), false);
  });
});
