// Headless Chrome for the browser tests. Pages record JavaScript coverage of
// the theme's scripts and save it where c8 collects coverage, so `npm test`
// reports one coverage figure for unit and browser tests together.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer-core');
const { ROOT } = require('./sites');

const CHROME_PATHS = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

function chromePath() {
  const found = CHROME_PATHS.find((p) => p && fs.existsSync(p));
  if (!found) throw new Error('Chrome not found: set CHROME_PATH to a Chrome or Chromium binary');
  return found;
}

function launch() {
  return puppeteer.launch({ executablePath: chromePath(), headless: true });
}

let saved = 0;

// A page that collects errors (page.errors) and script coverage.
async function openPage(browser) {
  const page = await browser.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => {
    // The demo site has no favicon.ico; that 404 is not a test failure.
    const url = (m.location() && m.location().url) || '';
    if (m.type() === 'error' && !/favicon/.test(url)) page.errors.push(m.text());
  });
  await page.coverage.startJSCoverage({ resetOnNavigation: false, includeRawScriptCoverage: true });
  return page;
}

// Stop coverage and save the theme's scripts' part of it for c8.
async function closePage(page) {
  const entries = await page.coverage.stopJSCoverage();
  await page.close();
  const dir = process.env.NODE_V8_COVERAGE;
  if (!dir) return;
  const result = [];
  for (const entry of entries) {
    if (!entry.rawScriptCoverage) continue;
    const match = new URL(entry.url, 'http://x').pathname.match(/\/assets\/js\/([\w.-]+\.js)$/);
    if (!match) continue;
    const file = path.join(ROOT, 'assets', 'js', match[1]);
    if (!fs.existsSync(file)) continue;
    result.push({ ...entry.rawScriptCoverage, url: pathToFileURL(file).href });
  }
  if (!result.length) return;
  fs.mkdirSync(dir, { recursive: true });
  saved += 1;
  fs.writeFileSync(path.join(dir, `coverage-browser-${process.pid}-${saved}.json`), JSON.stringify({ result }));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = { launch, openPage, closePage, sleep };
