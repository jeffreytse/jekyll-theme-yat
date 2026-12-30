// Helpers for driving the search UI in a page.
const { sleep } = require('./browser');

const POST = '/markdown/2018/12/05/an-exhibit-of-markdown.html';
// Longer than the 150 ms debounce plus rendering
const SETTLE_MS = 450;

// Type a query into a search box (the dialog's by default) and wait for results.
async function search(page, query, input = '#search-dialog-input') {
  await page.$eval(input, (el) => { el.value = ''; });
  await page.type(input, query);
  await sleep(SETTLE_MS);
}

// What the user and assistive technology can see of a search panel.
function panelState(page, root = '#search-dialog') {
  return page.evaluate((rootSel) => {
    const root = document.querySelector(rootSel);
    const input = root.querySelector('[data-search-input]');
    const options = Array.from(root.querySelectorAll('[role="option"]'));
    const suggest = root.querySelector('[data-search-suggest]');
    return {
      open: rootSel === '#search-dialog' ? root.open : null,
      focused: document.activeElement && (document.activeElement.id || document.activeElement.className),
      expanded: input.getAttribute('aria-expanded'),
      activeDescendant: input.getAttribute('aria-activedescendant'),
      status: root.querySelector('[data-search-status]').textContent,
      count: options.length,
      titles: options.map((o) => (o.querySelector('.search-result-title') || o).textContent.trim()),
      meta: options.map((o) => (o.querySelector('.search-result-meta') || {}).textContent || null),
      marks: root.querySelectorAll('mark').length,
      emptyShown: !root.querySelector('[data-search-empty]').hidden,
      recentShown: !root.querySelector('[data-search-recent-head]').hidden,
      suggestion: suggest && !suggest.hidden ? root.querySelector('[data-search-suggest-button]').textContent : null,
      scrollY: window.scrollY,
    };
  }, root);
}

async function openWithSlash(page) {
  await page.keyboard.press('/');
  await sleep(150);
}

async function pressCtrlK(page) {
  await page.keyboard.down('Control');
  await page.keyboard.press('k');
  await page.keyboard.up('Control');
  await sleep(150);
}

module.exports = { POST, SETTLE_MS, search, panelState, openWithSlash, pressCtrlK };
