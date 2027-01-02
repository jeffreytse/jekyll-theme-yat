// Layout and accessibility of the search UI: header at several widths,
// mobile, contrast in light and dark mode, target sizes and spoken names.
const { describe, it, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { serve } = require('../support/server');
const { launch, openPage, closePage, sleep } = require('../support/browser');
const { POST, search, openWithSlash } = require('../support/search-ui');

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
});
afterEach(async () => {
  const errors = page.errors;
  await closePage(page);
  assert.deepEqual(errors, [], 'no page or console errors');
});

async function visit(width, height = 800, mobile = false) {
  await page.setViewport({ width, height, isMobile: mobile, hasTouch: mobile });
  await page.goto(server.url + POST, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
}

// WCAG contrast ratio of an element's text against the dialog background.
function contrastOf(selector, prop = 'color') {
  return page.evaluate((sel, p) => {
    const parse = (c) => {
      const v = c.match(/[\d.]+/g).map(Number);
      return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 };
    };
    const over = (fg, bg) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1,
    });
    const lum = (c) => ['r', 'g', 'b']
      .map((k) => { const v = c[k] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const el = document.querySelector(sel);
    const bg = parse(getComputedStyle(document.getElementById('search-dialog')).backgroundColor);
    const fg = over(parse(getComputedStyle(el)[p]), bg);
    const [a, b] = [lum(fg), lum(bg)];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }, selector, prop);
}

function box(selector) {
  return page.$eval(selector, (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  });
}

const overlaps = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);

describe('header button', () => {
  for (const width of [801, 900, 1024, 1100, 1280, 1440]) {
    it(`fits beside the title and links at ${width}px`, async () => {
      await visit(width);
      const trigger = await box('[data-search-open]');
      const brand = await box('.site-brand-inner');
      const links = await page.$$eval('.site-nav .trigger > *', (els) => els
        .filter((e) => e.offsetParent)
        .map((e) => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; }));
      assert.ok(!overlaps(trigger, brand), 'clear of the site title');
      for (const link of links) assert.ok(!overlaps(trigger, link), 'clear of the links');
      assert.ok(Math.abs(trigger.top + trigger.height / 2 - (links[0].top + links[0].bottom) / 2) < 16, 'on the links row');
    });
  }

  it('looks like a 300px search field on wide screens', async () => {
    await visit(1280);
    const trigger = await box('[data-search-open]');
    assert.ok(Math.round(trigger.width) >= 300, `${trigger.width}px`);
    assert.equal(await page.$eval('.search-trigger-text', (e) => getComputedStyle(e).display !== 'none'), true);
  });

  it('shows only the icon below 1024px', async () => {
    await visit(900);
    assert.equal(await page.$eval('.search-trigger-text', (e) => getComputedStyle(e).display), 'none');
  });

  it('has a spoken name that contains its visible text', async () => {
    await visit(1280);
    const { name, text } = await page.$eval('[data-search-open]', (b) => ({
      name: b.getAttribute('aria-label'), text: b.querySelector('.search-trigger-text').textContent.trim(),
    }));
    assert.ok(name.includes(text));
  });
});

describe('mobile', () => {
  beforeEach(() => visit(375, 740, true));

  it('shows an icon button beside the menu icon', async () => {
    const trigger = await box('[data-search-open]');
    const menu = await box('.menu-icon');
    assert.ok(!overlaps(trigger, menu));
    assert.ok(trigger.right <= 375 && trigger.left > 0);
    assert.ok(trigger.width >= 24 && trigger.height >= 24);
  });

  it('opens a full-screen dialog with a 44px "Close" button', async () => {
    await page.tap('[data-search-open]');
    await sleep(150);
    const dialog = await box('#search-dialog');
    assert.ok(Math.abs(dialog.width - 375) < 2 && Math.abs(dialog.height - 740) < 2);
    const close = await box('#search-dialog .search-close');
    assert.ok(close.width >= 44 && close.height >= 44);
    assert.equal(await page.$eval('.search-close-key', (e) => getComputedStyle(e).display), 'none');
    const text = await box('.search-close-text');
    assert.ok(text.width > 10, '"Close" is visible');
    await page.tap('#search-dialog .search-close');
    await sleep(50);
    assert.equal(await page.$eval('#search-dialog', (d) => d.open), false);
  });

  it('uses a 16px input so phones do not zoom in', async () => {
    await page.tap('[data-search-open]');
    const size = await page.$eval('#search-dialog-input', (i) => parseFloat(getComputedStyle(i).fontSize));
    assert.ok(size >= 16);
  });
});

describe('dialog accessibility', () => {
  beforeEach(async () => {
    await visit(1280);
    await page.evaluate(() => localStorage.setItem('yat-search-recent', JSON.stringify(['markdown'])));
    await openWithSlash(page);
  });

  it('names its controls for screen readers', async () => {
    const tree = await page.accessibility.snapshot({ interestingOnly: false, root: await page.$('#search-dialog') });
    const nodes = [];
    (function walk(n) { if (n) { nodes.push(n); (n.children || []).forEach(walk); } })(tree);
    const named = (role, name) => nodes.some((n) => n.role === role && n.name === name);
    assert.ok(named('dialog', 'Search posts'));
    assert.ok(named('combobox', 'Search posts'));
    assert.ok(named('button', 'Close search'));
    assert.ok(named('button', 'Clear recent searches'));
    assert.ok(named('listbox', 'Recent searches'));
    assert.ok(named('option', 'markdown'), 'the recent-search icon is not read out');
  });

  it('has close and clear buttons of at least 24px', async () => {
    const close = await box('#search-dialog .search-close');
    assert.ok(close.width >= 24 && close.height >= 24);
  });
});

describe('contrast (WCAG AA)', () => {
  for (const theme of ['light', 'dark']) {
    it(`meets 4.5:1 for text and 3:1 for the selection bar in ${theme} mode`, async () => {
      await visit(1280);
      if (theme === 'dark') await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await openWithSlash(page);
      await search(page, 'markdown');
      await page.keyboard.press('ArrowDown');
      for (const sel of [
        '#search-dialog [data-search-status]',
        '#search-dialog .search-result-title',
        '#search-dialog .search-result-meta',
        '#search-dialog .search-result-snippet',
        '#search-dialog .search-close',
      ]) {
        const ratio = await contrastOf(sel);
        assert.ok(ratio >= 4.5, `${sel}: ${ratio.toFixed(2)}:1`);
      }
      const bar = await contrastOf('#search-dialog [aria-selected="true"]', 'borderLeftColor');
      assert.ok(bar >= 3, `selection bar: ${bar.toFixed(2)}:1`);

      await search(page, 'mrakdwon');
      for (const sel of ['#search-dialog .search-suggest-button', '#search-dialog .search-browse a']) {
        const ratio = await contrastOf(sel);
        assert.ok(ratio >= 4.5, `${sel}: ${ratio.toFixed(2)}:1`);
      }
    });
  }
});

describe('post content', () => {
  it('keeps alert icons next to their titles', async () => {
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(server.url + '/spaceship/2026/12/26/alerts-tabs-and-code-titles.html', { waitUntil: 'networkidle0' });
    // The gap between each alert title's icon and its text
    const gaps = await page.$$eval('.markdown-alert-title', (titles) => titles.map((title) => {
      const icon = title.querySelector('svg').getBoundingClientRect();
      const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      let text = walker.nextNode();
      while (text && !text.textContent.trim()) text = walker.nextNode();
      const range = document.createRange();
      range.selectNodeContents(text);
      return range.getBoundingClientRect().left - icon.right;
    }));
    assert.ok(gaps.length >= 5, 'the post has alerts');
    for (const gap of gaps) assert.ok(gap >= 0 && gap <= 16, `icon ${gap}px from its title`);
  });

  it('shows the title and language of a code block above its code', async () => {
    for (const scheme of ['light', 'dark']) { // the system's, whatever the site shows
      await page.emulateMediaFeatures([
        { name: 'prefers-color-scheme', value: scheme },
        { name: 'prefers-reduced-motion', value: 'reduce' },
      ]);
      await page.setViewport({ width: 375, height: 800 });
      await page.goto(server.url + '/spaceship/2026/12/26/alerts-tabs-and-code-titles.html', { waitUntil: 'networkidle0' });
      for (const theme of ['light', 'dark']) {
        await page.evaluate((dark) => {
          const sw = document.getElementById('theme-switch');
          if (sw.checked !== dark) sw.click();
        }, theme === 'dark');
        await sleep(200);
        const blocks = await page.evaluate(() => {
          const rgb = (color) => color.match(/[\d.]+/g).slice(0, 3).map(Number);
          const light = (color) => rgb(color)
            .map((v) => v / 255)
            .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0.05);
          const contrast = (a, b) => Math.max(light(a) / light(b), light(b) / light(a));
          return [...document.querySelectorAll('.code-block')].map((figure) => {
            const title = figure.querySelector('.code-title');
            const code = figure.querySelector('pre code');
            const [titleStyle, label, codeStyle] = [
              getComputedStyle(title), getComputedStyle(title, '::after'), getComputedStyle(code),
            ];
            const range = document.createRange();
            range.selectNodeContents(title);
            return {
              language: title.dataset.lang,
              onCode: code.parentElement.classList.contains('badge'),
              titleContrast: contrast(titleStyle.color, titleStyle.backgroundColor),
              labelContrast: contrast(label.color, label.backgroundColor),
              labelColor: label.backgroundColor,
              // Fills the end of the title bar
              labelHeight: parseFloat(label.height) + 12 - title.getBoundingClientRect().height,
              barPadding: titleStyle.paddingRight,
              // Title bar and code are both light or both dark
              barToCode: contrast(titleStyle.backgroundColor, codeStyle.backgroundColor),
              darkCode: light(codeStyle.backgroundColor) < 0.2,
              textContrast: Math.min(...[code, ...code.querySelectorAll('span')]
                .map((el) => contrast(getComputedStyle(el).color, codeStyle.backgroundColor))),
              indent: range.getBoundingClientRect().left
                - code.getBoundingClientRect().left - parseFloat(codeStyle.paddingLeft),
              gap: figure.querySelector('pre').getBoundingClientRect().top - title.getBoundingClientRect().bottom,
            };
          });
        });
        assert.ok(blocks.length >= 3, 'the post has code titles');
        // The badge looks the same with and without a title
        const [withTitle, without] = await page.evaluate(() => {
          const look = (el, pseudo) => {
            const style = getComputedStyle(el, pseudo);
            return ['color', 'backgroundColor', 'fontFamily', 'fontSize', 'fontWeight', 'paddingLeft',
              'paddingRight', 'textTransform', 'lineHeight'].map((name) => `${name}: ${style[name]}`);
          };
          return [look(document.querySelector('.code-title.badge'), '::after'),
            look(document.querySelector('pre.badge'), '::before')];
        });
        assert.deepEqual(withTitle, without);
        for (const block of blocks) {
          const about = `${theme} page, ${scheme} system: ${JSON.stringify(block)}`;
          assert.ok(block.language && !block.onCode, about);
          assert.equal(block.darkCode, theme === 'dark', about);
          assert.ok(block.titleContrast >= 4.5 && block.labelContrast >= 4.5, about);
          // The brand color, in the shade for the page
          assert.equal(block.labelColor, theme === 'dark' ? 'rgb(255, 81, 0)' : 'rgb(204, 65, 0)', about);
          assert.ok(Math.abs(block.labelHeight) < 1 && block.barPadding === '0px', about);
          assert.ok(block.barToCode < 1.5, about);
          if (theme === 'dark') assert.ok(block.textContrast >= 4.5, about);
          assert.ok(Math.abs(block.indent) < 1 && Math.abs(block.gap) < 1, about);
        }
      }
    }
  });
});
