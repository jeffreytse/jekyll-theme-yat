// Light and dark mode, and sizes that are easy to read and to tap.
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
const system = (value) => page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value }]);

// The browser may take a moment to tell the page that the system changed
async function expectTheme(theme) {
  await sleep(100);
  const state = () => page.evaluate(() => [
    document.documentElement.dataset.theme,
    document.getElementById('theme-switch').checked,
  ]);
  const expected = [theme, theme === 'dark'];
  for (let i = 0; i < 30 && String(await state()) !== String(expected); i += 1) await sleep(100);
  assert.deepEqual(await state(), expected);
}

describe('dark mode', () => {
  it("follows the visitor's system, also when it changes", async () => {
    await system('dark');
    await open('/');
    await expectTheme('dark');
    await system('light');
    await expectTheme('light');
  });

  it("keeps the visitor's choice until the system changes", async () => {
    // Starts from this computer's own setting: Chrome drops a simulated one
    // while it leaves a page, which looks like a change of the system
    await open('/');
    await sleep(100);
    const [own, other] = await page.evaluate(() => (
      matchMedia('(prefers-color-scheme: dark)').matches ? ['dark', 'light'] : ['light', 'dark']
    ));
    await expectTheme(own);
    await page.evaluate(() => document.getElementById('theme-switch').click());
    await expectTheme(other);
    await open(POST);
    await expectTheme(other);
    await system(other);
    await page.waitForFunction((dark) => JSON.parse(sessionStorage.theme).system === dark,
      { timeout: 5000 }, other === 'dark');
    await system(own);
    await expectTheme(own);
  });
});

describe('sizes', () => {
  it('shows text at 16px or more, in lines that are not too long', async () => {
    for (const width of [1280, 375]) {
      await page.setViewport({ width, height: 800 });
      for (const path of [POST, '/about.html']) {
        await open(path);
        const [size, lineWidth] = await page.$eval('.post-content > p', (el) => [
          parseFloat(getComputedStyle(el).fontSize), el.getBoundingClientRect().width,
        ]);
        assert.ok(size >= 16, `${size}px`);
        assert.ok(lineWidth <= size * 40.1, `${lineWidth}px wide`);
      }
    }
  });

  it('gives the menu button and links room to tap', async () => {
    await page.setViewport({ width: 375, height: 700 });
    await open('/tags.html');
    const size = (selector) => page.$eval(selector, (el) => {
      const { width, height } = el.getBoundingClientRect();
      return Math.min(width, height);
    });
    assert.ok(await size('.menu-icon') >= 44);
    assert.ok(await size('.page-segments .post-link') >= 24);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  });
});
