const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('PWA starts at the Mind and Movement dashboard inside its scope', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.name, 'Head Exercise Application');
  assert.equal(manifest.start_url, './dashboard.html');
  assert.equal(manifest.scope, './');
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512'));
});
test('dashboard loads local assets and exposes four accessible sections', () => {
  const html = read('dashboard.html');
  for (const asset of ['app.css', 'app-core.js', 'app-storage.js', 'app.js', 'manifest.webmanifest']) assert.ok(html.includes(asset));
  for (const view of ['home', 'mind', 'movement', 'progress']) {
    assert.ok(html.includes('data-view="' + view + '"'));
    assert.ok(html.includes('data-panel="' + view + '"'));
  }
  assert.match(html, /role="tablist"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /noindex, nofollow/);
});
test('offline shell contains dashboard and its modules', () => {
  const sw = read('sw.js');
  for (const asset of ['./dashboard.html', './app.css', './app-core.js', './app-storage.js', './app.js']) assert.ok(sw.includes(asset));
  assert.match(sw, /v3\.0\.0/);
  assert.match(sw, /same-origin/);
  assert.match(sw, /camera frames|session data/i);
});
test('dashboard and privacy policy describe local history controls', () => {
  const html = read('dashboard.html');
  const privacy = read('privacy.html');
  assert.match(html, /Clear local history/);
  assert.match(html, /Export CSV/);
  assert.match(privacy, /local storage on this device/i);
  assert.match(privacy, /not sent to a server/i);
  assert.match(read('app-storage.js'), /HISTORY_KEY/);
});
test('existing tracker remains available from the new dashboard', () => {
  assert.match(read('index.html'), /id="start-session-btn"/);
  assert.match(read('index.html'), /id="manual-panel"/);
  assert.match(read('index.html'), /href="dashboard\.html"/);
  assert.match(read('dashboard.html'), /href="index\.html#tracker"/);
});
test('Windows release guide requires account-specific Partner Center identity', () => {
  const guide = read('docs/windows-store-release.md');
  assert.match(guide, /Package ID/i);
  assert.match(guide, /Publisher ID/i);
  assert.match(guide, /PWABuilder/i);
  assert.match(guide, /do not infer or hand-create/i);
});
