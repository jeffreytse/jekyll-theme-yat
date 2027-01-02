// Checks the HTML of the banner info text (banner.info in the front matter
// or _config.yml). Run after `npm run build:test-sites`.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { siteDest } = require('../support/sites');

const read = (site, file) => fs.readFileSync(path.join(siteDest(site), file), 'utf8');
const label = (html) => (html.match(/<(a|p) class="page-banner-info"[^>]*>.*?<\/\1>/s) || [null])[0];

const VIDEO_POST = 'yat/2026/12/10/banners-that-set-the-mood.html';
const IMAGE_POST = 'spaceship/2026/12/20/a-tour-of-jekyll-spaceship.html';
const PLAIN_POST = 'markdown/2018/12/05/an-exhibit-of-markdown.html';

describe('banner info', () => {
  it('links the text when the banner has an info_link', () => {
    assert.equal(
      label(read('default', VIDEO_POST)),
      '<a class="page-banner-info" href="https://videojs.com">Sample video from Video.js</a>',
    );
  });

  it('is left out when the banner has no info', () => {
    for (const file of ['index.html', IMAGE_POST]) {
      const html = read('default', file);
      assert.match(html, /<section class="page-banner">/);
      assert.equal(label(html), null);
    }
  });

  it('comes from the default banner, escaped, on pages without their own', () => {
    const html = read('options', PLAIN_POST);
    assert.equal(
      label(html),
      '<a class="page-banner-info" href="/about.html">Photo by Jane &amp; John &lt;3</a>',
    );
    assert.match(html, /\.page-banner-info \{\s*color: gold\s*\}/);
  });

  it('is not inherited by pages with their own image or video', () => {
    assert.equal(label(read('options', 'index.html')), null);
    assert.equal(label(read('options', IMAGE_POST)), null);
    assert.match(label(read('options', VIDEO_POST)), /Sample video from Video\.js/);
  });
});

describe('banner sound button', () => {
  const SOUND_POST = 'jekyll/2015/01/01/welcome-to-jekyll.html';

  it('is there by default', () => {
    assert.match(read('no-processor', PLAIN_POST), /class="page-banner-sound"/);
  });

  it('can be hidden with mute_button: false', () => {
    const html = read('options', SOUND_POST);
    assert.match(html, /<video[^>]*\smuted\b/);
    assert.doesNotMatch(html, /page-banner-sound/);
  });

  it('is there when the video has a volume', () => {
    const html = read('default', SOUND_POST);
    assert.match(html, /<button type="button" class="page-banner-sound" aria-label="Turn sound on"/);
    assert.match(html, /<video[^>]*\smuted\b/);
  });

  it('is left out for silent videos and images', () => {
    for (const file of [VIDEO_POST, IMAGE_POST, 'index.html']) {
      assert.doesNotMatch(read('default', file), /page-banner-sound/);
    }
  });
});
