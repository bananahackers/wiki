// Minimal ZIP writer (stored, no compression): enough for the small KaiOS app packages, without a
// dependency. Fixed timestamps, so the same input gives the same bytes.
const TABLE = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
export function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** @param {[string, Uint8Array | string][]} files path -> content; returns the zip as a Uint8Array */
export function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = [];
  let offset = 0;
  const DATE = (2026 - 1980) << 9 | 1 << 5 | 1, TIME = 0; // 2026-01-01 00:00
  for (const [name, content] of files) {
    const data = typeof content === 'string' ? enc.encode(content) : content, path = enc.encode(name), crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 10, true); local.setUint16(6, 0x0800, true); // UTF-8 names
    local.setUint16(8, 0, true); local.setUint16(10, TIME, true); local.setUint16(12, DATE, true);
    local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
    local.setUint16(26, path.length, true); local.setUint16(28, 0, true);
    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true); central.setUint16(4, 20, true); central.setUint16(6, 10, true); central.setUint16(8, 0x0800, true);
    central.setUint16(10, 0, true); central.setUint16(12, TIME, true); central.setUint16(14, DATE, true);
    central.setUint32(16, crc, true); central.setUint32(20, data.length, true); central.setUint32(24, data.length, true);
    central.setUint16(28, path.length, true); central.setUint32(42, offset, true);
    parts.push(new Uint8Array(local.buffer), path, data);
    dir.push(new Uint8Array(central.buffer), path);
    offset += 30 + path.length + data.length;
  }
  const size = dir.reduce((n, p) => n + p.length, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, size, true); end.setUint32(16, offset, true);
  const all = [...parts, ...dir, new Uint8Array(end.buffer)], out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of all) { out.set(p, at); at += p.length; }
  return out;
}
