import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zip, crc32 } from './zip.mjs';
import { appPackage } from './app-package.mjs';

/** The entries of a stored (uncompressed) zip: name -> bytes, checking each CRC. */
function unzip(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), out = new Map(), dec = new TextDecoder();
  for (let at = 0; v.getUint32(at, true) === 0x04034b50; ) {
    const crc = v.getUint32(at + 14, true), size = v.getUint32(at + 18, true), nameLength = v.getUint16(at + 26, true);
    const name = dec.decode(bytes.subarray(at + 30, at + 30 + nameLength)), data = bytes.subarray(at + 30 + nameLength, at + 30 + nameLength + size);
    assert.equal(crc32(data), crc, name);
    out.set(name, data);
    at += 30 + nameLength + size;
  }
  return out;
}

test('crc32 and zip round trip', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const files = unzip(zip([['a.txt', 'hello'], ['b/c.bin', new Uint8Array([1, 2, 3])]]));
  assert.equal(new TextDecoder().decode(files.get('a.txt')), 'hello');
  assert.deepEqual([...files.get('b/c.bin')], [1, 2, 3]);
});

test('OmniSD packages point at the site, in app mode', () => {
  const icons = { 56: new Uint8Array([1]), 112: new Uint8Array([2]) };
  for (const variant of ['frame', 'open']) {
    const outer = unzip(appPackage(variant, { site: new URL('https://example.org/wiki/'), icons }));
    const meta = JSON.parse(new TextDecoder().decode(outer.get('metadata.json')));
    assert.match(meta.manifestURL, /^app:\/\/[a-z-]+\/manifest\.webapp$/);
    const app = unzip(outer.get('application.zip')), text = (n) => new TextDecoder().decode(app.get(n));
    const manifest = JSON.parse(text('manifest.webapp'));
    assert.equal(manifest.launch_path, '/index.html');
    assert.equal(manifest.type, variant === 'frame' ? 'privileged' : 'web');
    assert.ok(app.has('icons/56.png') && app.has('icons/112.png'));
    const where = variant === 'frame' ? text('index.html') : text('app.js');
    assert.ok(where.includes(`https://example.org/wiki/?app=${variant === 'frame' ? 'frame' : '1'}`), variant);
    assert.ok(!/<script>/.test(text('index.html')), 'no inline script (packaged-app CSP)');
  }
});
