// Builds every test site variant with Jekyll. Run before the integration
// and browser tests: `npm run build:test-sites`.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ROOT, OUT, SITES, siteDest } = require('./sites');

fs.rmSync(OUT, { recursive: true, force: true });

for (const [name, site] of Object.entries(SITES)) {
  const configs = ['_config.yml']
    .concat(site.configs.map((f) => path.join('test', 'fixtures', f)))
    .join(',');
  const args = ['exec', 'jekyll', 'build', '--config', configs, '--destination', siteDest(name)];
  const started = Date.now();
  const result = spawnSync('bundle', args, { cwd: ROOT, encoding: 'utf8' });
  if (result.status !== 0) {
    process.stderr.write(result.stdout + result.stderr);
    console.error(`Building the "${name}" test site failed.`);
    process.exit(result.status || 1);
  }
  console.log(`built ${name} in ${Date.now() - started} ms`);
}
