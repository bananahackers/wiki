import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appManifest } from './app-manifest.mjs';

test('app manifest paths include the base path, and there is no cursor', () => {
  const m = appManifest('/wiki/', { launch: '/?app=1' });
  assert.equal(m.launch_path, '/wiki/?app=1');
  assert.equal(m.icons[56], '/wiki/app-56.png');
  assert.equal(m.cursor, undefined);
  assert.deepEqual(m.installs_allowed_from, ['*']);
  assert.deepEqual(appManifest('/', { launch: '/', from: ['https://a.b'] }).installs_allowed_from, ['https://a.b']);
  assert.equal(appManifest('/', { launch: '/x/', start: true }).start_url, '/x/');
});
