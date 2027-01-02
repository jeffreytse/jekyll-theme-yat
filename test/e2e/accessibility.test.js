// Using the theme with the keyboard, and with less motion.
const { describe, it, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { serve } = require('../support/server');
const { launch, openPage, closePage, sleep } = require('../support/browser');

const POST = '/markdown/2018/12/05/an-exhibit-of-markdown.html';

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
beforeEach(async () => { page = await openPage(browser); });
afterEach(async () => { await closePage(page); });

const open = (path) => page.goto(server.url + path, { waitUntil: 'domcontentloaded' });
const visible = (selector) => page.$eval(selector, (el) => el.checkVisibility({ visibilityProperty: true }));

// Press Tab until the element has the focus
async function tabTo(selector) {
  for (let i = 0; i < 30; i += 1) {
    await page.keyboard.press('Tab');
    if (await page.evaluate((s) => document.activeElement.matches(s), selector)) return;
  }
  assert.fail(`Tab does not reach ${selector}`);
}

describe('keyboard', () => {
  it('skips to the content with the first Tab', async () => {
    await open(POST);
    await page.keyboard.press('Tab');
    assert.ok(await page.$eval('.skip-link', (el) => el === document.activeElement && el.offsetWidth > 50));
    await page.keyboard.press('Enter');
    await sleep(100);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');
  });

  it('opens and closes the menu on a phone', async () => {
    await page.setViewport({ width: 375, height: 700 });
    await open('/');
    await tabTo('#nav-trigger');
    assert.equal(await visible('.site-nav .page-link'), false);
    await page.keyboard.press('Enter');
    assert.equal(await visible('.site-nav .page-link'), true);
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => document.activeElement.matches('.site-nav .page-link')));
    await page.keyboard.press('Escape');
    assert.equal(await visible('.site-nav .page-link'), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'nav-trigger');
  });

  it('switches between light and dark', async () => {
    await open('/');
    await sleep(100);
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
    const first = await theme();
    await tabTo('#theme-switch');
    await page.keyboard.press('Space');
    await sleep(100);
    assert.notEqual(await theme(), first);
  });

  it('opens the language menu', async () => {
    await page.setViewport({ width: 1280, height: 800 });
    await open('/');
    await tabTo('.ct-language');
    await sleep(300);
    assert.equal(await visible('.ct-language .lang-select'), true);
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => document.activeElement.matches('.lang-select')));
    assert.equal(await visible('.ct-language .lang-select'), true);
  });

  it('reaches the back-to-top button only when it shows', async () => {
    await open(POST);
    assert.equal(await visible('#click-to-top'), false);
    await page.evaluate(() => window.scrollTo(0, 1500));
    await sleep(500);
    assert.equal(await visible('#click-to-top'), true);
    await page.focus('#click-to-top');
    await page.keyboard.press('Enter');
    await sleep(700);
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  });
});

describe('reduced motion', () => {
  beforeEach(() => page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]));

  it('jumps instead of scrolling smoothly', async () => {
    await open(POST);
    const y = await page.evaluate(() => { smoothScrollTo(300); return window.scrollY; });
    assert.equal(y, 300);
  });

  it('does not start the banner video by itself', async () => {
    await open('/yat/2026/12/10/banners-that-set-the-mood.html');
    await sleep(500);
    assert.equal(await page.$eval('.page-banner video', (video) => video.paused), true);
  });
});
