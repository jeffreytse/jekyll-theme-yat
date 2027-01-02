// Layout of the banner info text on desktop and phone screens.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { serve } = require('../support/server');
const { launch, openPage, closePage, sleep } = require('../support/browser');

const PLAIN_POST = '/markdown/2018/12/05/an-exhibit-of-markdown.html';

let server;
let browser;

before(async () => {
  server = await serve('options');
  browser = await launch();
});
after(async () => {
  await browser.close();
  await server.close();
});

describe('banner info', () => {
  for (const [name, width, height, gap] of [['desktop', 1280, 800, 20], ['phone', 375, 700, 10]]) {
    it(`sits in the banner's corner, clear of the title, on a ${name}`, async () => {
      const page = await openPage(browser);
      await page.setViewport({ width, height });
      await page.goto(server.url + PLAIN_POST, { waitUntil: 'domcontentloaded' });
      await sleep(400); // the banner's height is animated
      const box = (selector) => page.$eval(selector, (el) => {
        const { top, right, bottom, left } = el.getBoundingClientRect();
        return { top, right, bottom, left };
      });
      const banner = await box('.page-banner');
      const info = await box('.page-banner-info');
      const title = await box('.page-banner-inner > :first-child');
      const clickable = await page.$eval('.page-banner-info', (el) => {
        const r = el.getBoundingClientRect();
        // The middle, and the tap area 9px above and below the label
        return [r.top + r.height / 2, r.top - 9, r.bottom + 9]
          .every((y) => document.elementFromPoint(r.left + r.width / 2, y) === el);
      });
      const underline = await page.$eval('.page-banner-info', (el) => getComputedStyle(el).textDecorationLine);
      await closePage(page);

      assert.ok(info.left >= banner.left && info.top >= banner.top, 'inside, top left');
      assert.ok(Math.abs(banner.right - info.right - gap) < 1, 'near the right edge');
      assert.ok(Math.abs(banner.bottom - info.bottom - gap) < 1, 'near the bottom edge');
      assert.ok(info.top >= title.bottom, 'below the title');
      assert.ok(clickable, 'easy to tap');
      assert.equal(underline, 'underline', 'looks like a link');
    });
  }

  it('marks a link to another site with an arrow instead of an underline', async () => {
    const page = await openPage(browser);
    await page.goto(server.url + PLAIN_POST, { waitUntil: 'domcontentloaded' });
    const look = () => page.$eval('.page-banner-info', (el) => ({
      line: getComputedStyle(el).textDecorationLine,
      arrow: getComputedStyle(el, '::after').content !== 'none',
    }));
    const inside = await look();
    await page.$eval('.page-banner-info', (el) => { el.href = 'https://example.com/photo'; });
    const outside = await look();
    await closePage(page);

    assert.deepEqual(inside, { line: 'underline', arrow: false });
    assert.deepEqual(outside, { line: 'none', arrow: true });
  });

  const SMALL = [['small phone', 320, 568], ['phone on its side', 740, 360], ['screen at 400% zoom', 320, 256]];
  for (const [name, width, height] of SMALL) {
    it(`makes the banner grow for long text on a ${name}`, async () => {
      const page = await openPage(browser);
      await page.setViewport({ width, height });
      await page.goto(server.url + PLAIN_POST, { waitUntil: 'domcontentloaded' });
      const boxes = await page.evaluate(async () => {
        document.querySelector('.page-banner').style.height = '200px';
        document.querySelector('.page-banner .post-title').textContent = 'A long title that needs a few lines on a phone';
        document.querySelector('.page-banner-info').textContent = 'A longer text that explains where this picture was taken, by whom, and under which licence it is shared';
        await new Promise((r) => setTimeout(r, 400)); // the height is animated
        const box = (selector) => {
          const { top, right, bottom, left } = document.querySelector(selector).getBoundingClientRect();
          return { top, right, bottom, left };
        };
        return {
          brand: box('.site-brand-inner'),
          title: box('.page-banner-inner > :first-child'),
          info: box('.page-banner-info'),
          banner: box('.page-banner'),
          pageWidth: document.documentElement.scrollWidth,
        };
      });
      await closePage(page);

      const { brand, title, info, banner, pageWidth } = boxes;
      assert.ok(title.top >= brand.bottom, 'title below the site name');
      assert.ok(info.top >= title.bottom, 'info below the title');
      assert.ok(info.bottom <= banner.bottom, 'info inside the banner');
      assert.ok(info.left >= 0 && info.right <= width, 'info inside the screen');
      assert.ok(pageWidth <= width, 'no sideways scrolling');
    });
  }
});
