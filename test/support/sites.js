// Site variants the tests build and serve. Each is the demo site built with
// _config.yml plus a fixture that changes one thing.
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, '.test-sites');

const SITES = {
  default: { configs: [] },
  pages: { configs: ['pages.yml'] },
  // Built under /blog, so it is served from <root>/blog
  blog: { configs: ['blog-fuzzy.yml'], subdir: 'blog' },
  disabled: { configs: ['disabled.yml'] },
  'no-processor': { configs: ['no-processor.yml'] },
  options: { configs: ['options.yml'] },
};

// Directory the server serves for a site
function siteRoot(name) {
  return path.join(OUT, name);
}

// Directory Jekyll builds into
function siteDest(name) {
  const site = SITES[name];
  return site.subdir ? path.join(siteRoot(name), site.subdir) : siteRoot(name);
}

module.exports = { ROOT, OUT, SITES, siteRoot, siteDest };
